# PropHover — III etapo gyvas gynimas (scenarijus)

**Tikslas:** per **≤ 10 min** parodyti galutinę sistemą, II etapo testus, pagrindinę funkciją (hover → hit rate), vieną naudotojo veiksmą, prieigos / rolių / kliento nustatymo poveikį, kokybės atributo testą ir architektūros dokumentą.

**Paruošimas (ne gynimo dieną):** pilnas aplinkos ir plėtinio sąrašas — [smoke-checklist.md](./smoke-checklist.md). Čia tik **eilės tvarka** ir įrodymų komandos.

**Paruošti failai:**

| Failas | Paskirtis |
| ------ | --------- |
| [scripts/gynimas.sh](../scripts/gynimas.sh) | Vieno paleidimo `curl` scenarijus (prisijungimai, 403, rolės, nustatymai, 401, 429) |
| [docs/gynimas.http](./gynimas.http) | Tos pačios užklausos REST Client (kintamieji `X-PropHover-Key`, `Origin`) |
| [docs/architekturos-dokumentas.md](./architekturos-dokumentas.md) | Moodle architektūra — nuorodos žemiau |

**Demo vartotojai (po `seed:demo`):**

| El. paštas | Slaptažodis | Klientas | Rolė |
| ---------- | ----------- | -------- | ---- |
| `admin-a@prophover.local` | `password-admin-a` | A | admin |
| `member-a@prophover.local` | `password-member-a` | A | member |
| `admin-b@prophover.local` | `password-admin-b` | B | admin |
| `member-b@prophover.local` | `password-member-b` | B | member |

---

## Laiko planas (gynimo diena)

| Min | Žingsnis | Kas parodoma |
| --- | -------- | ------------ |
| 0–2 | Sistema jau paleista (`docker compose up --build`) | Galutinė sistema, Compose (PH-65) |
| 2–3 | `cd apps/web && npm test` | II etapo / regresijos testai žaliai |
| 3–5 | betsson.lt + plėtinys | Pagrindinė funkcija + naudotojo veiksmas (hover, slankiklis) |
| 5–7 | `./scripts/gynimas.sh` (arba rankiniu būdu iš README) | Prieiga, rolės, kliento nustatymas, 401/429 |
| 7–8 | `cd apps/web && npm run perf` | Kokybės atributas (našumas) |
| 8–9 | `/accuracy` + `npm run settle` (jei reikia atnaujinti) | Našumo / prognozių vertinimo sluoksnis |
| 9–10 | Atidaryti architektūros dokumentą | Sąsaja su projektu |

> **Pastaba:** pirmas `docker compose up --build` gali užtrukti ilgiau (seed + CSV). Gynimo metu laikykite stack **jau veikiantį** — tada 10 min pakanka.

---

## 0. Prieš gynimą (vieną kartą)

Detalus checklist: [smoke-checklist.md](./smoke-checklist.md) skyriai 1–3 (`.env`, plėtinio build, `EXTENSION_ALLOWED_ORIGINS`, prisijungimas).

Trumpai:

```bash
cp .env.example .env
# EXTENSION_API_KEY ir EXTENSION_ALLOWED_ORIGINS = jūsų plėtinio ID
docker compose up --build
```

Plėtinys: `npm run build --prefix apps/extension` → Load unpacked iš `apps/extension/dist`.

---

## 1. Galutinė sistema veikia

**Komanda:** stack jau paleistas; naršyklėje [http://localhost:3000](http://localhost:3000).

**Tikėtina:** loguose „Seeding demo data“, API atsako 200.

**Architektūra:** [§3.5](architekturos-dokumentas.md#35-viena-komanda-ir-aplinka-ph-65), [§1](architekturos-dokumentas.md#1-sistema-ir-kontekstas).

---

## 2. II etapo testai (stage II)

```bash
cd apps/web
npm install
npm install --prefix ../extension   # reikalinga extension testams (jsdom)
npm test
```

**Tikėtina:** visi testai praeina (web `src/`, `app/`, `apps/extension/tests`).

**Architektūra:** [§4.4](architekturos-dokumentas.md#44-projektuotas-sprendimas-ir-pagrindimas) (grynos funkcijos + testai), [§6](architekturos-dokumentas.md#6-ai-naudojimas) (tikrinimas).

**Pastaba:** CI gynime gali būti neįjungtas — **vietinis** `npm test` išvestis yra įrodymas.

---

## 3. Pagrindinė funkcija + naudotojo veiksmas

1. Atidarykite [https://www.betsson.lt/](https://www.betsson.lt/) — NBA rungtynės, rinka **Žaidėjo pelnyti taškai**.
2. Užveskite ant žaidėjo eilutės (seed: Nikola Jokič `203999` watchliste).
3. **Veiksmas dėstytojui:** pakeiskite **slankiklį** (liniją) — kortelė perskaičiuoja hit rate.

**Tikėtina:** overlay kortelė, % ir santrauka; Network — `GET /api/hit-rate` su Bearer.

**Architektūra:** [§4.1](architekturos-dokumentas.md#41-naudotojo-veiksmas-užvedimas--hit-rate-su-kliento-nustatymu), [§4.2](architekturos-dokumentas.md#42-duomenų-kelio-diagrama) (mermaid).

Detaliau: [smoke-checklist.md](./smoke-checklist.md) skyriai 4–5.

---

## 4. Prieiga, rolės, kliento nustatymas, saugumas (API)

**Aplinka (curl):**

```bash
export PROPHOVER_API_BASE=http://localhost:3000
export EXTENSION_API_KEY=dev-extension-api-key-change-me
export EXTENSION_ORIGIN=chrome-extension://<jūsų-plėtinio-id>
./scripts/gynimas.sh
```

Arba rankinės komandos — [README § Demo](../README.md), arba [gynimas.http](./gynimas.http).

**Ką paaiškinti gyvai:**

| Demonstracija | Tikėtinas rezultatas |
| ------------- | -------------------- |
| A-admin skaito B watchlist `id` | HTTP **403** |
| `GET /api/client/watchlists` kaip A-member | **403** |
| `PATCH /api/client-settings` kaip A-member | **403** |
| Admin pakeičia `defaultLastN` → 5 | **200** |
| `GET /api/hit-rate` be `lastN`: token A vs B | A `n=5`, B `n=10` |
| Hit-rate tik su Bearer, be plėtinio antraščių | **401** |
| 11× neteisingas login | **429** `rate_limited` |

**Architektūra:** [§3.1](architekturos-dokumentas.md#31-prieigos-tikrinimas-vartotojas-a-su-b-įrašu), [§3.2](architekturos-dokumentas.md#32-rolės-ph-63--ph-64), [§3.3](architekturos-dokumentas.md#33-kliento-nustatymai-a-vs-b-ph-64).

---

## 5. Kokybės atributas (našumas)

**Komanda** (API turi veikti):

```bash
cd apps/web && npm run perf
```

**Tikėtina:** konsolėje p50/p95/max; atnaujinta [performance/hit-rate-response-time.md](./performance/hit-rate-response-time.md); p50 **< 300 ms** (išsaugojimas repozitorijoje: p50 ≈ 4 ms su demo duomenimis).

**Architektūra:** [§2](architekturos-dokumentas.md#2-pagrindinis-kokybės-atributas) (visas skyrius).

---

## 6. Našumas / tikslumas (accuracy)

```bash
cd apps/web && npm run settle
# arba: docker compose exec web npm run settle
```

Naršyklėje: [http://localhost:3000/accuracy](http://localhost:3000/accuracy)  
API: `curl -s http://localhost:3000/api/accuracy | python3 -m json.tool`

**Architektūra:** papildomas III etapo sluoksnis (prognozių žurnalas) — [smoke-checklist.md](./smoke-checklist.md) §8; architektūros šablone pagrindinis akcentas lieka §2 (hit-rate našumas).

---

## 7. Architektūros dokumentas

Atidarykite repozitorijoje: [docs/architekturos-dokumentas.md](./architekturos-dokumentas.md).

Paruoškite paaiškinti bent: §2 (našumas), §3 (SaaS), §4 (komponentai / diagrama), §5 (kas pasikeitė nuo I etapo).

---

## Lentelė: gynimo žingsnis → vertinimo kriterijus → architektūros skyrius

| Gynimo žingsnis | Vertinimo kriterijus (III etapas) | Architektūros dokumentas |
| --------------- | --------------------------------- | ------------------------- |
| `docker compose up --build` | Galutinė sistema veikia | §1, §3.5 |
| `npm test` | II etapo testai / pagrindinė logika patikrinta | §4.3–4.4, §6 |
| Hover + hit rate betsson.lt | Pagrindinė funkcija veikia | §4.1–4.2 |
| Slankiklio judesys | Vienas aiškus naudotojo veiksmas | §4.1, `measureHitRate` / plėtinio UI |
| A žetonas + B watchlist id → 403 | Prieigos tikrinimas (multi-tenant) | §3.1 |
| Admin vs member (`/client/watchlists`, `PATCH /client-settings`) | Rolės | §3.2 |
| `defaultLastN` A vs B hit-rate | Kliento nustatymo poveikis | §3.3, §4.1 (5 žingsnis) |
| 401 be `X-PropHover-Key` / `Origin` | Saugumas (plėtinio API) | §3.4, README + PH-60 |
| 429 ant login | Rate limiting | `apps/web/src/lib/rateLimit.ts` (ne atskiras arch. §; README/smoke) |
| `npm run perf` | Kokybės atributo testas | §2 |
| `/accuracy` | Papildomas našumo vertinimas (prognozės) | smoke §8; impl. `apps/web/src/lib/accuracy/` |
| Atidaryti architektūros `.md` | Dokumentacija pagal Moodle | visas `architekturos-dokumentas.md` |

---

## Galimi „mažo pakeitimo“ prašymai (pasiruošti)

| Prašymas | Kur keisti | Ką paleisti |
| -------- | ---------- | ----------- |
| Sumažinti auth rate limit (pvz. 10 → 5/min) | [apps/web/src/lib/rateLimit.ts](../apps/web/src/lib/rateLimit.ts) — `RATE_LIMIT_AUTH_PER_MIN` | `cd apps/web && npm test -- src/lib/rateLimit.test.ts` |
| Pakeisti numatytą `lastN` naujiems klientams (10 → 5) | [apps/web/src/lib/clientSettings/constants.ts](../apps/web/src/lib/clientSettings/constants.ts) — `DEFAULT_CLIENT_LAST_N` ir `isDefaultLastN` | `npm test -- src/lib/clientSettings/` |
| Hit-rate atsake visada grąžinti `filters.lastN` echo | [apps/web/src/lib/hitRate/handleHitRateRequest.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.ts) (žr. arch. §4.5) | `npm test -- src/lib/hitRate/handleHitRateRequest.test.ts` |
| Accuracy API pridėti lauką (pvz. `settledCount` antraštėje) | [apps/web/src/lib/accuracy/handleAccuracyRequest.ts](../apps/web/src/lib/accuracy/handleAccuracyRequest.ts) + [types/api.ts](../apps/web/src/lib/accuracy/types/api.ts) | `npm test -- src/lib/accuracy/computeAccuracy.test.ts` |
| Member leisti skaityti trending (politikos pakeitimas) | [apps/web/src/lib/clients/handleTrendingWatchlistsRequest.ts](../apps/web/src/lib/clients/handleTrendingWatchlistsRequest.ts) (arba `isAdminAuth`) | `npm test -- src/lib/clients/handleTrendingWatchlistsRequest.test.ts` |

Keiskite tik tai, ką galite **paaiškinti** — po pakeitimo visada trumpas `npm test` (arba susijęs `*.test.ts`).

---

## Jei gynimo metu sugenda (fallback)

| Simptomas | Greitas veiksmas |
| --------- | ---------------- |
| Plėtinys visur 401 | `EXTENSION_ALLOWED_ORIGINS` = tikslus `chrome://extensions` ID; perstartuoti web/Compose ([smoke §1.6](./smoke-checklist.md)) |
| Tuščias hit rate | `docker compose up --build` (migracija + seed) arba `cd apps/web && npm run db:migrate && npm run seed:demo` |
| `npm test` — `jsdom` klaida | `npm install --prefix apps/extension` ir pakartoti |
| Įstrigo 429 | Palaukti ~60 s arba perstartuoti web procesą (in-memory limiter) |
| `npm run perf` nepavyksta | API neveikia — patikrinti `curl -s http://localhost:3000/api/auth/login` |
| betsson.lt neprieinamas | Parodyti tą patį `playerId=203999` per `curl` su plėtinio antraštėmis + arch. diagramą; pažymėti, kad detektorius tikrai veikia tik live DOM |
| Neturite laiko accuracy | Parodyti tik `GET /api/accuracy` JSON arba seed `prediction_logs` mention iš [seedDemoPredictionLogs.ts](../apps/web/prisma/seedDemoPredictionLogs.ts) |

---

## Progymimo (rehearsal) užrašai

**Agento aplinkoje (2026-12-02):**

| Komanda | Rezultatas |
| ------- | ---------- |
| `cd apps/web && npm ci && npm test` | Po `npm ci` extension'e: **306/306** pass |
| `cd apps/web && npm run lint` | OK |
| `docker compose` / `npm run perf` | **Nepaleista** — šioje VM nėra Docker; Rafal privalo progimti su Compose savo mašinoje |
| `./scripts/gynimas.sh` | **Nepaleista** — reikia veikiančio API |

**Ką Rafal turi progymti pats (būtina):**

1. Pilnas kelias [smoke-checklist.md](./smoke-checklist.md) + šis scenarijus laikui.
2. `docker compose up --build` + `npm run perf` + `./scripts/gynimas.sh` vienoje sesijoje.
3. Gyvas betsson.lt hover (internetas + prisijungęs plėtinys).
4. Pasirinkti **vieną** „mažo pakeitimo“ eilutę iš lentelės aukščiau ir pabandyti paleisti atitinkamą testą.

---

## Nuorodos

- [README](../README.md) — Demo curl, env kintamieji
- [smoke-checklist.md](./smoke-checklist.md) — detalus paruošimas
- [auth-extension-handoff.md](./auth-extension-handoff.md) — žetonas į plėtinį
- [architekturos-dokumentas.md](./architekturos-dokumentas.md) — Moodle dokumentas