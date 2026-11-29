# PropHover — architektūros dokumentas (PSP III etapas)

Šis dokumentas atitinka Moodle šabloną *III-uzduoties-architekturos-dokumento-sablonas* ir fiksuoja **galutinės sistemos** sprendimus su nuorodomis į repozitoriją. I etapo projektavimo dokumentas: [PropHover-projektavimo-dokumetas.md](../PropHover-projektavimo-dokumetas.md).

**Pastaba (2026-11):** dalis skyrių užbaigta prieš sujungiant **PH-33** (web prisijungimo UI) ir **PH-44** (plėtinio prisijungimas). Ten, kur palikta **TODO**, užduotis bus užbaigta po **PH-44**.

---

## 1. Sistema ir kontekstas

**TODO** — trumpas sistemos aprašymas gynimui (nuoroda į [README.md](../README.md); palyginimas su I etapo apimtimi po auth UI užbaigimo).

---

## 2. Pagrindinis kokybės atributas

### 2.1. Pasirinktas atributas ir sprendimas

| Aspektas | Turinys |
| -------- | ------- |
| **Atributas** | **Našumas** — `GET /api/hit-rate` atsako laikas (I etapo tęsinys: [PropHover-projektavimo-dokumetas.md §4](../PropHover-projektavimo-dokumetas.md)). |
| **Sprendimas** | Hit-rate skaičiuojamas **serveryje**: užklausa įkelia žaidėjo rungtynių žurnalus iš Postgres, pritaiko filtrus (`filterGames`), skaičiuoja pataikymus grynomis funkcijomis (`isHit`, `computeHitRate`). Pirmoje versijoje **nėra hit-rate kešo** — kiekviena užklausa perskaičiuoja iš DB. Rungtynių žurnalai indeksuoti `(playerId, gameDate)` — žr. [apps/web/prisma/schema.prisma](../apps/web/prisma/schema.prisma) ir migraciją [apps/web/prisma/migrations/20261016080905_init/migration.sql](../apps/web/prisma/migrations/20261016080905_init/migration.sql). Verslo logika: [apps/web/src/lib/hitRate/getHitRate.ts](../apps/web/src/lib/hitRate/getHitRate.ts), [apps/web/src/lib/gameLogs/getGameLogsByPlayerId.ts](../apps/web/src/lib/gameLogs/getGameLogsByPlayerId.ts). |

### 2.2. Kartojamas testas

1. Paleisti API su paruoštais demo duomenimis: iš repo šaknies `cp .env.example .env && docker compose up --build` — žr. [README.md § Visa sistema konteineriuose](../README.md).
2. Kito terminalo lange: `cd apps/web && npm run perf` — skriptas [apps/web/scripts/runPerf.ts](../apps/web/scripts/runPerf.ts), maršrutas apibrėžtas [apps/web/package.json](../apps/web/package.json).
3. Skriptas prisijungia kaip `admin-a@prophover.local` ([apps/web/src/lib/perf/loginDemoUser.ts](../apps/web/src/lib/perf/loginDemoUser.ts)), tada **nuosekliai** (viena užklausa vienu metu) kviečia hit-rate su žaidėju `203999`, `stat=pts`, `lastN=10`, linija cikluoja ±10 nuo 24.5 žingsniu 0.5 — simuliuoja slankiklio judėjimą ([apps/web/src/lib/perf/measureHitRate.ts](../apps/web/src/lib/perf/measureHitRate.ts), konstantos [apps/web/src/lib/perf/constants.ts](../apps/web/src/lib/perf/constants.ts)).
4. Matuojama `performance.now()` aplink `fetch`; po apšilimo 10 užklausų fiksuojama 200 matavimų; ataskaita rašoma į [docs/performance/hit-rate-response-time.md](performance/hit-rate-response-time.md) ([apps/web/src/lib/perf/formatPerfReport.ts](../apps/web/src/lib/perf/formatPerfReport.ts)).
5. Vienetiniai testai perf moduliui: `cd apps/web && npm test` — pvz. [apps/web/src/lib/perf/compareToTarget.test.ts](../apps/web/src/lib/perf/compareToTarget.test.ts), [apps/web/src/lib/perf/runHitRatePerf.test.ts](../apps/web/src/lib/perf/runHitRatePerf.test.ts).

### 2.3. Sėkmės kriterijus ir faktinis rezultatas

| Kriterijus | Faktinis rezultatas (įrašyta ataskaitoje) | Sprendimas |
| ---------- | ----------------------------------------- | ---------- |
| Tipinis (p50) atsakas **&lt; 300 ms** su paruoštais logais (vienas žaidėjas, paskutinės 10, taškai, linijos keitimas) | **p50 = 4,11 ms**, p95 = 4,92 ms, max = 15,97 ms — [docs/performance/hit-rate-response-time.md](performance/hit-rate-response-time.md) | **PASS** — p50 4,11 ms prieš 300 ms tikslą ([apps/web/src/lib/perf/constants.ts](../apps/web/src/lib/perf/constants.ts) `PERF_TARGET_MS = 300`) |
| Pakartojamumas | Tos pačios sąlygos aprašytos ataskaitos lentelėje „Conditions“ — API `http://localhost:3000` (Compose), auth įjungtas, 26648 CSV eilučių — [docs/performance/hit-rate-response-time.md](performance/hit-rate-response-time.md) | Per paleisti `npm run perf` prieš veikiančią sistemą |

> **Įrodymų šaltinis:** skaičiai imami tik iš [docs/performance/hit-rate-response-time.md](performance/hit-rate-response-time.md) (PH-66). Kitoje mašinoje rezultatai gali skirtis — pakartoti testą pagal skyrių 2.2.

---

## 3. SaaS veikimas ir paleidimas

### 3.1. Prieigos tikrinimas (vartotojas A su B įrašu)

Tapatybė ir tenantas imami iš **Bearer** žetono, ne iš atskiro kliento antraščio (`X-Client-Id` nebe naudojamas API tapatybei — [apps/web/src/lib/auth/requireAuth.ts](../apps/web/src/lib/auth/requireAuth.ts)).

**Watchlist — svetimas įrašo ID grąžina 403:**

- Logika: [apps/web/src/lib/watchlist/handleWatchlistRequest.ts](../apps/web/src/lib/watchlist/handleWatchlistRequest.ts) (`itemBelongsToOwner`, `forbiddenResult()`).
- Testai: „client A reads client B's watchlist item id“ ir „A2 reads A1's watchlist item id“ — [apps/web/src/lib/watchlist/handleWatchlistRequest.test.ts](../apps/web/src/lib/watchlist/handleWatchlistRequest.test.ts).
- Rankinis scenarijus (curl): [README.md § Demo](../README.md) (žingsniai 3–4).

**Visi API maršrutai su `requireAuth`:**

- Guard testas: [apps/web/src/lib/auth/apiRouteGuard.test.ts](../apps/web/src/lib/auth/apiRouteGuard.test.ts).

### 3.2. Rolės (PH-63 / PH-64)

| Rolė | `admin` | `member` |
| ---- | ------- | -------- |
| Tipas | [apps/web/src/lib/auth/types/userRole.ts](../apps/web/src/lib/auth/types/userRole.ts) | tas pats |
| Demo vartotojai | [apps/web/prisma/seedDevUsers.ts](../apps/web/prisma/seedDevUsers.ts), lentelė [README.md](../README.md) | tas pats |
| Watchlist CRUD (tik **savo** eilutės) | taip | taip |
| `GET /api/client/watchlists`, trending | tik **admin** — [apps/web/src/lib/clients/handleListClientWatchlistsRequest.test.ts](../apps/web/src/lib/clients/handleListClientWatchlistsRequest.test.ts) | member → 403 |
| `PATCH /api/client-settings` | tik **admin** — [apps/web/src/lib/clientSettings/handleClientSettingsRequest.test.ts](../apps/web/src/lib/clientSettings/handleClientSettingsRequest.test.ts) | member → 403 |
| Admin tikrinimas | [apps/web/src/lib/auth/isAdminAuth.ts](../apps/web/src/lib/auth/isAdminAuth.ts) | — |

### 3.3. Kliento nustatymai A vs B (PH-64)

- Du testiniai tenantai **A** ir **B** — [apps/web/prisma/seedTestClients.ts](../apps/web/prisma/seedTestClients.ts).
- Kliento `defaultLastN` saugomas per `ClientSettingsStore` — [apps/web/src/lib/clientSettings/types/clientSettingsStore.ts](../apps/web/src/lib/clientSettings/types/clientSettingsStore.ts).
- Jei `GET /api/hit-rate` **neturi** `lastN` query, serveris įrašo tenantui skirtą `defaultLastN` pagal žetono `clientId` — [apps/web/src/lib/hitRate/handleHitRateRequest.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.ts).
- Izoliacija: pakeitus A `defaultLastN`, B hit-rate `n` nesikeičia — testas [apps/web/src/lib/hitRate/handleHitRateRequest.test.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.test.ts) („should return the same hit-rate n for client B after A's defaultLastN changes“).
- **Chrome plėtinys:** parinktis Client A / B saugoma `chrome.storage.local` ([apps/extension/src/settings/useClientId.ts](../apps/extension/src/settings/useClientId.ts), [apps/extension/options.html](../apps/extension/options.html)) — naudojama lokaliai (pvz. watchlist žvaigždutė UI); API tapatybė — tik iš žetono ([apps/extension/README.md](../apps/extension/README.md)).

### 3.4. Kodėl API yra būsenos neturintis (stateless)

- Nėra serverio sesijos (cookie). Kiekviena užklausa: iš `Authorization: Bearer …` išskleidžiamas žetonas, tikrinamas galiojimas ir vartotojas DB — [apps/web/src/lib/auth/verifyToken.ts](../apps/web/src/lib/auth/verifyToken.ts), [apps/web/src/lib/auth/resolveAuthSession.ts](../apps/web/src/lib/auth/resolveAuthSession.ts).
- Žetono TTL dienomis konfigūruojamas per `AUTH_TOKEN_TTL_DAYS` (numatytai 14) — [apps/web/src/lib/auth/parseAuthTokenTtlDays.ts](../apps/web/src/lib/auth/parseAuthTokenTtlDays.ts), [apps/web/src/lib/auth/constants.ts](../apps/web/src/lib/auth/constants.ts), [README.md § Aplinkos kintamieji](../README.md).

**Vienos užklausos pavyzdys (hit-rate):**

```http
GET /api/hit-rate?playerId=203999&stat=PTS&line=24.5&lastN=10 HTTP/1.1
Host: localhost:3000
Authorization: Bearer <token iš POST /api/auth/login>
```

Maršrutas: [apps/web/app/api/hit-rate/route.ts](../apps/web/app/api/hit-rate/route.ts). Atsakas JSON; serveris niekur nekaupia „dabartinės užklausos“ būsenos tarp kvietimų.

### 3.5. Viena komanda ir aplinka (PH-65)

| Veiksmas | Nuoroda |
| -------- | ------- |
| `docker compose up --build` | [docker-compose.yml](../docker-compose.yml), [README.md § Visa sistema konteineriuose](../README.md) |
| Šaknies `.env` pavyzdys | [.env.example](../.env.example) |
| Web konteinerio startas (migracija, seed, `next start`) | [apps/web/docker-entrypoint.sh](../apps/web/docker-entrypoint.sh), [apps/web/Dockerfile](../apps/web/Dockerfile) |

**TODO (PH-33 / PH-44):** galutinis prisijungimo srautas naršyklėje ir plėtinyje (ne tik `curl` / būsimas Bearer iš plėtinio) — bus papildyta po auth UI užduočių.

---

## 4. Projektavimas galutinėje sistemoje

### 4.1. Naudotojo veiksmas: užvedimas → hit-rate (su kliento nustatymu)

1. **betsson.lt** — plėtinys per generinį detektorių suranda props eilutę ([apps/extension/src/lib/genericProp/detectPropRows.ts](../apps/extension/src/lib/genericProp/detectPropRows.ts), [apps/extension/src/components/genericPropHover/startGenericPropHover.tsx](../apps/extension/src/components/genericPropHover/startGenericPropHover.tsx)).
2. Užvedus eilutę — [apps/extension/src/components/genericPropHover/useHoverCardController.ts](../apps/extension/src/components/genericPropHover/useHoverCardController.ts) rodo [apps/extension/src/components/hitRateCard/HitRateCard.tsx](../apps/extension/src/components/hitRateCard/HitRateCard.tsx).
3. Kortelė kviečia API per MV3 service worker ([apps/extension/src/background.ts](../apps/extension/src/background.ts) → `GET /api/hit-rate` su query).
4. **Serveris:** `requireAuth` → `handleHitRateRequest`. Jei užklausoje **nėra** `lastN`, į URL įrašomas to tenant `defaultLastN` iš DB (kliento nustatymas, PH-64) — [apps/web/src/lib/hitRate/handleHitRateRequest.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.ts).
5. Plėtinio UI dažniausiai siunčia `lastN` iš filtro (pvz. 10) — [apps/extension/src/components/hitRateCard/requests/useHitRateQuery.ts](../apps/extension/src/components/hitRateCard/requests/useHitRateQuery.ts); kliento numatytasis `lastN` ryškiai pasireiškia, kai parametro nėra (README curl #12: A naudoja 5, B — 10 po admin PATCH).

### 4.2. Duomenų kelio diagrama

**TODO (užbaigti po PH-44):** mermaid diagrama su pilnu keliu (įskaitant plėtinio autentifikaciją ir žetoną API užklausose). Dabar plėtinio hit-rate kvietimas [apps/extension/src/background.ts](../apps/extension/src/background.ts) dar nesiunčia `Authorization` — tai papildys PH-44.

### 4.3. Komponentų lentelė (hit-rate modulis ir API)

| Komponentas | Atsakomybė | Failas / funkcija |
| ----------- | ---------- | ----------------- |
| API maršrutas | HTTP riba, CORS, `requireAuth`, JSON | [apps/web/app/api/hit-rate/route.ts](../apps/web/app/api/hit-rate/route.ts) `GET` |
| Užklausos apdorojimas su tenantu | Įterpti `defaultLastN`, jei trūksta `lastN` | [apps/web/src/lib/hitRate/handleHitRateRequest.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.ts) |
| Query validacija | Zod / URL → `HitRateRequest` | [apps/web/src/lib/hitRate/query/parseHitRateQuery.ts](../apps/web/src/lib/hitRate/query/parseHitRateQuery.ts) |
| Orkestravimas | Įkelti logus, filtruoti, skaičiuoti, suformuoti atsaką | [apps/web/src/lib/hitRate/getHitRate.ts](../apps/web/src/lib/hitRate/getHitRate.ts) |
| Filtravimas | `lastN`, varžovas, venue | [apps/web/src/lib/hitRate/filterGames.ts](../apps/web/src/lib/hitRate/filterGames.ts) |
| Pataikymo taisyklė | Statistika **griežtai &gt;** linijos | [apps/web/src/lib/hitRate/isHit.ts](../apps/web/src/lib/hitRate/isHit.ts) |
| Procentas | `hits` / `n` | [apps/web/src/lib/hitRate/computeHitRate.ts](../apps/web/src/lib/hitRate/computeHitRate.ts) |
| Rungtynių šaltinis | Prisma adapteris; testuose — portas `GameLogReader` | [apps/web/src/lib/gameLogs/getGameLogsByPlayerId.ts](../apps/web/src/lib/gameLogs/getGameLogsByPlayerId.ts), tipas [apps/web/src/lib/gameLogs/types/getGameLogsByPlayerId.ts](../apps/web/src/lib/gameLogs/types/getGameLogsByPlayerId.ts) |
| Kliento nustatymų portas | `defaultLastN` pagal `clientId` | [apps/web/src/lib/clientSettings/types/clientSettingsStore.ts](../apps/web/src/lib/clientSettings/types/clientSettingsStore.ts), [apps/web/src/lib/clientSettings/memoryClientSettingsStore.ts](../apps/web/src/lib/clientSettings/memoryClientSettingsStore.ts) |
| Plėtinys — užklausa | TanStack Query + service worker fetch | [apps/extension/src/components/hitRateCard/requests/useHitRateQuery.ts](../apps/extension/src/components/hitRateCard/requests/useHitRateQuery.ts), [apps/extension/src/background.ts](../apps/extension/src/background.ts) |

### 4.4. Projektuotas sprendimas ir pagrindimas

1. **Grynos hit-rate funkcijos** (`filterGames`, `isHit`, `computeHitRate`) — lengva testuoti be DB ([apps/web/src/lib/hitRate/computeHitRate.test.ts](../apps/web/src/lib/hitRate/computeHitRate.test.ts), [apps/web/src/lib/hitRate/isHit.test.ts](../apps/web/src/lib/hitRate/isHit.test.ts)); maršrutas lieka plonas.
2. **`ClientSettingsStore` ir `GameLogReader` portai** — produkcijoje Prisma, testuose atminties / mock implementacijos; business logika nepriklauso nuo Prisma importo rankiniame teste.
3. **Indeksas `(playerId, gameDate)`** — pagrįstas našumo matu ([docs/performance/hit-rate-response-time.md](performance/hit-rate-response-time.md)).

### 4.5. Vienas nedidelis pakeitimas ir testas, kuris jį patvirtintų

**Pakeitimas (dar neįgyvendintas):** atsakyme `filters` visada rodyti **faktinį** `lastN`, kurį serveris panaudojo skaičiavimui (įskaitant atvejį, kai reikšmė įrašyta iš `ClientSettingsStore`, o ne iš query).

**Testas, kuris patvirtintų:** naujas arba papildytas testas `handleHitRateRequest` suite — [apps/web/src/lib/hitRate/handleHitRateRequest.test.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.test.ts): užklausa be `lastN`, `defaultLastN: 5` atminties store → 200 atsakymas, `body.filters.lastN === 5`.

**TODO (PH-44):** diagrama ir plėtinio auth sluoksnis komponentų lentelėje.

---

## 5. Kas pasikeitė nuo I etapo

**TODO** — užbaigti po PH-44 ir galutinio auth UI; preliminarios temos:

- NextAuth planas → **nuosavas 14 dienų Bearer žetonas** (`AUTH_TOKEN_TTL_DAYS`) — [apps/web/src/lib/auth/constants.ts](../apps/web/src/lib/auth/constants.ts).
- Vienas globalus klientas → **tenantai A / B** ir **admin / member** rolės — [README.md](../README.md), PH-63/PH-64 PR istorija.
- Fixtures / ESPN → **betsson.lt** generinis detektorius — [apps/extension/src/lib/genericProp/detectPropRows.ts](../apps/extension/src/lib/genericProp/detectPropRows.ts) (PH-41).
- Kokybės atributas: iš hipotezės (&lt; 300 ms) → **išmatuotas** p50 4,11 ms — [docs/performance/hit-rate-response-time.md](performance/hit-rate-response-time.md).
- *(N4)* Galimas vartotojui matomas pavadinimas **PropHover → Hoverate** ir kortelės dizainas (PH-45) — tik jei Rafal patvirtins (žr. Linear PH-67).

---

## 6. AI panaudojimas

**AI nėra sistemos funkcijos** — naudota kuriant dokumentus ir kodą.

| Priemonė / užduotis | Kas naudota | Kas atmesta arba perrašyta | Kaip tikrinta |
| ------------------- | ----------- | -------------------------- | ------------- |
| **Grok Bot** asistentai (koordinacija, Linear užduotys) | Užduočių išskaidymas, apimties ribos, ataskaitų struktūra (kaip I etapo [PropHover-projektavimo-dokumetas.md §6](../PropHover-projektavimo-dokumetas.md)) | AI kaip hit-rate branduolys; išorinių svetainių scrapinimas kaip duomenų šaltinis — neįgyvendinta | Žmogaus peržiūra; atitiktis repozitorijos apimčiai |
| **Cursor Cloud Agent** (`cursor/*` šakos) | PR įgyvendinimui: pvz. PH-66 perf ([git istorija](../README.md)), PH-65 Compose, PH-64 client settings, PH-41 betsson detektorius — `git log` merge `#35`–`#40` | Agentų siūlymai, kurie laužė konvencijas (`AGENTS.md`) arba plėtė scope be Linear užduoties — nepriimti / perrašyta prieš merge | **PR peržiūra** (Rafal); **`cd apps/web && npm test`**; lint/build pagal [AGENTS.md](../AGENTS.md); CI ant merge |
| **AI šiam dokumentui** | Pirminis III etapo šablonas ir nuorodos į failus | Vietoj specifinių nepatvirtintų anekdotų — tik tai, ką galima patvirtinti git / README / testais | Rafal gynimo peržiūra; nuorodos į failus šiame `.md` |

Bendras modelis: agentas atidaro PR → maintaineris peržiūri diff → sujungia į `main` (pvz. `Merge pull request #40` — PH-66).

---

## 7. Papildomi kriterijai (bonus)

**TODO** — užpildyti tik jei demonstruojamos papildomos funkcijos (PH-67 out of scope kol neįgyvendinta).

---

## 8. Šaltiniai

- Repozitorija: [README.md](../README.md), [AGENTS.md](../AGENTS.md)
- I etapas: [PropHover-projektavimo-dokumetas.md](../PropHover-projektavimo-dokumetas.md)
- Našumo ataskaita: [docs/performance/hit-rate-response-time.md](performance/hit-rate-response-time.md)