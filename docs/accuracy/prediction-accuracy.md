# Prognozių tikslumas (antras kokybės atributas)

**Kokybės atributas:** **tikslumas** — ar parodyta hit-rate kortelės nuoroda (≥ 50 % ⇒ „over“, kitaip „under“) sutampa su faktiniu žaidėjo statu po rungtynių. Tai **ne** našumas (atsako laikas); našumą matuoja [`docs/performance/hit-rate-response-time.md`](../performance/hit-rate-response-time.md).

## Sprendimas kode

1. Kiekvienas sėkmingas `GET /api/hit-rate` (su `n > 0`) **upsert** į `prediction_logs` — kas buvo parodyta (`hitRate`, linija, filtrai, data). Užrašymo klaida **nekeičia** hit-rate atsakymo — [`logShownPrediction.ts`](../../apps/web/src/lib/predictionLog/logShownPrediction.ts).
2. `npm run settle` užpildo `actual_value`, `outcome_over` pagal `game_logs` — [`settlePredictions.ts`](../../apps/web/src/lib/predictionLog/settlePredictions.ts).
3. `GET /api/accuracy` ir `/accuracy` agreguoja **gryna funkcija** [`computeAccuracyMetrics`](../../apps/web/src/lib/accuracy/computeAccuracy.ts) (accuracy, Brier, kalibracijos bucket'ai).

## Kaip pakartoti

```bash
cp .env.example .env
docker compose up --build
# kitas terminalas:
cd apps/web
npm run settle
curl.exe "http://localhost:3000/api/accuracy?from=2000-01-01&to=2099-12-31"
# arba naršyklėje http://localhost:3000/accuracy (su datos filtru)
```

Demo seed įrašo keturis pavyzdinius `prediction_logs` ([`seedDemoPredictionLogs.ts`](../../apps/web/prisma/seedDemoPredictionLogs.ts)); vienas lieka **unsettled** (data 2099). Po settle tikėtina **3 settled**.

Vienetiniai testai (matavimo logika be DB): `cd apps/web && npm test` — [`computeAccuracy.test.ts`](../../apps/web/src/lib/accuracy/computeAccuracy.test.ts).

## Sėkmės kriterijus (bonus / antras atributas)

| Kriterijus | Faktinis rezultatas (viena pakartota eiga) | Išvada |
| --- | --- | --- |
| Pipeline pakartojamas: `seed:demo` (Compose entrypoint) + `npm run settle` → bent **3** įskaityti įrašai | `Settle complete: settled=3 still-pending=21` | PASS |
| `GET /api/accuracy` grąžina apskaičiuotą `accuracy` ir `brier` settled eilutėms | `settled=3`, `correct=2`, `accuracy≈0.667`, `brier≈0.207` (plačios datos `from`/`to`) | PASS — demo duomenys deterministiniai iš seed |
| Matavimo taisyklės patvirtintos testais be DB | [`computeAccuracy.test.ts`](../../apps/web/src/lib/accuracy/computeAccuracy.test.ts) — rankinis 2/3 accuracy ir Brier | PASS |

**Pastaba:** Absoliutus accuracy % demo duomenyse nėra „produkto tikslas“ — svarbu, kad **stebėjimas ir vertinimas būtų pakartojami**. Gyvame gynime galima parodyti `/accuracy` ir paaiškinti vieną bucket'ą (pvz. `0.8–0.9`: `actualOverRate=1`).

**Measured at:** 2026-12-05 (lokalus Postgres, API `http://localhost:3000`).