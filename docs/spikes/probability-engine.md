# Spike: probability engine from game logs (PH-47)

**Status:** research only (2026-12-05). **Production today:** `computeHitRate` returns `hits / n` over filtered logs ([`apps/web/src/lib/hitRate/computeHitRate.ts`](../../apps/web/src/lib/hitRate/computeHitRate.ts)). **Goal:** estimate **P(stat > line)** for the hover card instead of (or alongside) the raw fraction.

**Data we have (`game_logs`):** `gameDate`, `opponent`, `venue` (`home` | `away`), `pts`, `reb`, `ast` — see [`schema.prisma`](../../apps/web/prisma/schema.prisma). Same fields in demo CSV [`apps/web/data/PlayerStatistics.csv`](../../apps/web/data/PlayerStatistics.csv). **Not in DB:** minutes, usage, injuries, rest days, opponent defensive ratings. Home/away and opponent strings are enough for light contextual adjustments only.

**Reproduce numbers:** `cd apps/web && npx tsx scripts/spikes/probabilityEngineExample.ts` (throwaway; not imported by app code).

---

## Candidate approaches

### A. Smoothed empirical / Beta prior toward season rate

Treat each past game as Bernoulli(hit @ line). Put a **Beta(α₀, β₀)** prior on the true over-rate, with prior mean = **season** hit rate (all logs in DB for that player/stat/line, or same filters without `lastN`) and **prior strength** m (pseudo-games, e.g. 8).

Posterior after `lastN` games with `hits` successes:

`P(over) = (α₀ + hits) / (α₀ + β₀ + n)` where `α₀ = m × p_season`, `β₀ = m × (1 − p_season)`.

| Pros | Cons |
|------|------|
| Same inputs as today (`lastN`, line, stat); easy to explain (“pull extreme small samples toward season”) | Still discrete hit/not-hit; ignores *how far* over/under |
| Stable when `n` is small; no continuous distribution choice | Season rate drifts; need rule for “season” window |
| Pure functions, no new dependencies | Picking `m` is a product decision |

**Data needs:** everything we already store; optional opponent/venue filters reuse `filterGames`.

### B. Distribution fit → P(X > line)

Take the last `n` **stat values** (e.g. PTS), estimate mean μ and variance σ², choose a count distribution, compute **P(X > line)** with the same rule as the app (`isHit`: strict `>`).

| Model | When | P(X > line) |
|-------|------|-------------|
| **Poisson** | σ² ≈ μ (low counts / stable volume) | `1 − Σ_{k=0}^{⌊line⌋} Poisson(k; μ)` |
| **Neg. binomial** | σ² > μ (over-dispersed) | method-of-moments `r`, `p` from μ, σ² |
| **Normal** | rough heuristic for PTS | `1 − Φ((line − μ) / σ)` |

| Pros | Cons |
|------|------|
| Uses magnitude of stats (35 vs 25 vs miss matters) | Wrong tail if distribution misspecified |
| Natural language: “typical line around μ” | Reb/ast often need NegBin, not Normal |
| Still closed-form, no ML libs | Ties at half-point lines need consistent discrete handling |

**Data needs:** numeric stat columns only; variance needs `n ≥ 2` (fallback to plain rate or Beta when `n` is tiny).

### C. Recency-weighted form + home/away (and opponent) tweaks

**Recency:** weight game *i* by `wᵢ = exp(−λ × days_ago)` (half-life e.g. 14 days);  
`P(over) = Σ wᵢ·𝟙(hit) / Σ wᵢ`.

**Venue:** estimate hit rate on same venue vs other in the window; scale baseline by `rate_same / rate_other` (with caps/shrinkage — see example).

**Opponent:** optional filter or small multiplier from historical hit rate vs that `opponent` (sparse — reuse `filterGames` opponent filter logic).

| Pros | Cons |
|------|------|
| Matches “hot streak” intuition | Many knobs (half-life, caps) |
| Uses `venue` and `opponent` we already log | Splits blow up when `n` is 10 (see worked example) |
| Composable with A or B | Opponent-specific `n` often &lt; 3 |

**Data needs:** `gameDate`, `venue`, `opponent`; knowing **upcoming** venue/opponent on the card is ideal (extension may not have it today — then skip or use unadjusted).

---

## Worked example (seed data)

**Setup:** Nikola Jokic (`playerId` 203999), **PTS**, line **24.5**, `lastN = 10` — same defaults as demo hit-rate calls in README/smoke docs. Output below is **verbatim** from `scripts/spikes/probabilityEngineExample.ts` on committed CSV.

```
Plain hit rate (production today):
  hits=4, n=10, hitRate=0.4000 (40.0%)
Season context: hits=38, n=65, rate=0.5846

Approach A — Beta prior toward season rate:
  priorStrength=8, priorHitRate=0.5846
  P(over)≈0.4821 (48.2%)

Approach B — distribution fit on recent window:
  sample mean=25.300, sample var=70.011
  Normal P(X>line)=0.5381 (53.8%)
  Poisson P(X>line)=0.5503 (55.0%)
  NegBin(r=14.316, p=0.361) P(X>line)=0.5022 (50.2%)

Approach C — recency + venue adjustment:
  halfLifeDays=14, recency P(over)=0.3999
  next-game venue=away, venue-adjusted P(over)=0.0000 (0.0%)
```

**Read:**

- Plain **40%** undersells relative to recent scoring **μ = 25.3** and season **58.5%** over 24.5.
- **Beta → 48.2%** pulls the small-window 40% toward season without ignoring the cold last-10.
- **NegBin ~50.2%** is in the same ballpark; Normal/Poisson are slightly higher (~54–55%) — variance choice matters.
- **Recency-only ~40%** (similar to plain — oldest games in the window matter less).
- **Naive venue adjustment → 0%** because only **3** away games sit in the last 10 and **none** cleared 24.5 — illustrates why splits need **shrinkage** or minimum cell size, not raw ratios.

---

## Evaluation (našumas / PH-53, PH-55)

We should compare engines on **settled** rows in `prediction_logs`, not on accuracy of the over/under *classification* alone.

| Metric | Definition (PH-53) | Today in code |
|--------|-------------------|---------------|
| **Accuracy** | % of predictions where `(p ≥ 0.5) ⇔ outcomeOver` | [`computeAccuracy.ts`](../../apps/web/src/lib/accuracy/computeAccuracy.ts) using `hitRate` as `p` |
| **Brier score** | mean of `(p − outcome)²`, `outcome ∈ {0,1}` for under/over | same module; lower is better |
| **Calibration buckets** | group by shown `p`; per bucket: count, mean `p`, empirical over rate | 10 buckets width 0.1 (`0.0–0.1` … `0.9–1.0`) |

**Pipeline:** (1) card shows probability `p` (today: `hitRate`); (2) [`logShownPrediction`](../../apps/web/src/lib/predictionLog/logShownPrediction.ts) persists it; (3) after games import, [`settlePredictions`](../../apps/web/src/lib/predictionLog/settlePredictions.ts) sets `actualValue`, `outcomeOver`; (4) [`GET /api/accuracy`](../../apps/web/app/api/accuracy/route.ts) aggregates via `computeAccuracyMetrics`.

**For a new engine:** add a field (e.g. `shownProbability`) or replace the semantic of `hitRate` in logs; run the **same** Brier/calibration code with the new `p`. Compare **Brier** and bucket gaps `|shownAvg − actualOverRate|` on a date range (e.g. `/accuracy` UI). Optional backtest without logging: replay CSV — for each game *t*, compute `p` from logs strictly before *t*, score against actual PTS at *t* (walk-forward); keep out of production path.

**SQL sketch** (settled rows, Brier vs stored rate):

```sql
SELECT
  AVG(POWER(hit_rate - CASE WHEN outcome_over THEN 1 ELSE 0 END, 2)) AS brier,
  COUNT(*) AS settled
FROM prediction_logs
WHERE settled_at IS NOT NULL;
```

---

## Recommendation

**Try first: Approach A (Beta prior) + Approach B (NegBin tail) as a pair**

1. **Ship Beta-smoothed `P(over)`** as the card’s primary number: minimal UX change, fixes small-`n` noise, reuses season logs already loaded for context. Default `m = 8`, document in code.
2. **Use NegBin** when `n ≥ 5` and sample variance exceeds mean (PTS/reb/ast); if NegBin unavailable, fall back to Beta. Defer Normal/Poisson except as implementation shortcuts.
3. **Defer full recency/venue/opponent** until we have shrinkage (or hierarchical prior) and, for venue, the **upcoming** game context on the card.

**Lean scope fit:** pure functions in `apps/web/src/lib/hitRate/` (or `probability/`), same `filterGames` + `GameLogReader` ports; extend prediction log to store the displayed probability for našumas; **no** new npm packages, **no** ML stack.

### Proposed follow-up ticket (for Rafal)

| Field | Value |
|-------|--------|
| **Title** | PH-?? Implement Beta + NegBin P(over) for hit-rate API and log for našumas |
| **Scope** | `computeProbability({ games, line, stat, priorStrength? })`; wire into `getHitRate` response as `probability` (keep `hitRate` for one release or alias); log to `prediction_logs`; unit tests on fixtures + Jokic CSV snippet; doc “How to test” with `/accuracy` Brier before/after on demo settle. |
| **Size** | **Medium (~1–2 dev days)** — similar surface area to našumas 1/2; no extension UI beyond displaying the new field if already bound to API. |
| **Out of scope** | Recency/venue/opponent multipliers, new DB columns beyond optional `shown_probability`, charting. |

**Go / no-go:** Worth implementing the follow-up if Rafal accepts **Beta + NegBin fallback** as v1; use PH-55 accuracy page to validate improvement once enough settled rows exist (demo settle + real import).