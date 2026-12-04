# Hoverate — architektūros dokumentas (PSP III etapas)

Šis dokumentas atitinka Moodle šabloną *III-uzduoties-architekturos-dokumento-sablonas* ir fiksuoja **galutinės sistemos** sprendimus su nuorodomis į repozitoriją. I etapo projektavimo dokumentas: [PropHover-projektavimo-dokumetas.md](../PropHover-projektavimo-dokumetas.md).

---

## 1. Sistema ir kontekstas

| Aspektas | Aprašymas (galutinė sistema) |
| -------- | ---------------------------- |
| **Paskirtis** | **Hoverate** — Chrome MV3 plėtinys ir Next.js API: ant [betsson.lt](https://betsson.lt) NBA props eilutės užvedus pelę rodoma **hit rate** (kiek rungtynių statistika buvo **virš** linijos) pagal filtrus ir slankiklį. Rungtynių žurnalai — Postgres; skaičiavimas serveryje. Žr. [README.md](../README.md). |
| **Naudotojai** | Žmonės, kurie tiria NBA statymų eilutes (props): užveda pelę, skaito %, naudoja filtrus; prisijungę gali kurti **asmeninį** watchlist. I etape: [PropHover-projektavimo-dokumetas.md §1](../PropHover-projektavimo-dokumetas.md). |
| **Apimtis (III etapas)** | betsson.lt generinis eilučių detektorius ([apps/extension/src/lib/genericProp/detectPropRows.ts](../apps/extension/src/lib/genericProp/detectPropRows.ts)); hit-rate API su tenantais **A/B**, rolėmis **admin/member** ir kliento nustatymais ([apps/web/src/lib/hitRate/](../apps/web/src/lib/hitRate/), [apps/web/src/lib/clientSettings/](../apps/web/src/lib/clientSettings/)); Bearer autentifikacija web + plėtinys ([docs/auth-extension-handoff.md](auth-extension-handoff.md)); vienos komandos Compose paleidimas ([docker-compose.yml](../docker-compose.yml)). |
| **Ne apimtyje** | Kitos sporto šakos, automatinis pelningų linijų ieškojimas, socialinis srautas — kaip I etape: [PropHover-projektavimo-dokumetas.md §2](../PropHover-projektavimo-dokumetas.md). |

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

**Prisijungimas naršyklėje ir plėtinyje (PH-33 / PH-44):**

- Web: [apps/web/app/auth/sign-in/page.tsx](../apps/web/app/auth/sign-in/page.tsx) → `POST /api/auth/login` → [apps/web/app/auth/success/page.tsx](../apps/web/app/auth/success/page.tsx).
- Plėtinys atidaro prisijungimą per [apps/extension/src/background.ts](../apps/extension/src/background.ts) `startSignInFlow` → žetoną gauna per `chrome.runtime.onMessageExternal` ir [apps/extension/src/auth/validateExternalAuthMessage.ts](../apps/extension/src/auth/validateExternalAuthMessage.ts); saugo [apps/extension/src/auth/authTokenStorage.ts](../apps/extension/src/auth/authTokenStorage.ts) (`chrome.storage.local`).
- Sutartis: [docs/auth-extension-handoff.md](auth-extension-handoff.md).

---

## 4. Projektavimas galutinėje sistemoje

### 4.1. Naudotojo veiksmas: užvedimas → hit-rate (su kliento nustatymu)

1. **betsson.lt** — plėtinys per generinį detektorių suranda props eilutę ([apps/extension/src/lib/genericProp/detectPropRows.ts](../apps/extension/src/lib/genericProp/detectPropRows.ts), [apps/extension/src/components/genericPropHover/startGenericPropHover.tsx](../apps/extension/src/components/genericPropHover/startGenericPropHover.tsx)).
2. Užvedus eilutę — [apps/extension/src/components/genericPropHover/useHoverCardController.ts](../apps/extension/src/components/genericPropHover/useHoverCardController.ts) rodo [apps/extension/src/components/hitRateCard/HitRateCard.tsx](../apps/extension/src/components/hitRateCard/HitRateCard.tsx).
3. Kortelė kviečia API per MV3 service worker ([apps/extension/src/background.ts](../apps/extension/src/background.ts) → `GET /api/hit-rate` su query).
4. **Serveris:** `requireAuth` → `handleHitRateRequest`. Jei užklausoje **nėra** `lastN`, į URL įrašomas to tenant `defaultLastN` iš DB (kliento nustatymas, PH-64) — [apps/web/src/lib/hitRate/handleHitRateRequest.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.ts).
5. Plėtinio UI dažniausiai siunčia `lastN` iš filtro (pvz. 10) — [apps/extension/src/components/hitRateCard/requests/useHitRateQuery.ts](../apps/extension/src/components/hitRateCard/requests/useHitRateQuery.ts); kliento numatytasis `lastN` ryškiai pasireiškia, kai parametro nėra (README curl #12: A naudoja 5, B — 10 po admin PATCH).

### 4.2. Duomenų kelio diagrama

Vienas naudotojo veiksmas: **užvedimas** ant props eilutės betsson.lt → hit-rate kortelė (su Bearer žetonu iš plėtinio saugyklos).

```mermaid
flowchart TD
  subgraph ext [Chrome plėtinys]
    BS[betsson.lt DOM]
    DPR[detectPropRows]
    SGPH[startGenericPropHover]
    UHC[useHoverCardController]
    HRC[HitRateCard + useHitRateQuery]
    FH[fetchHitRate sendMessage]
    BG[background.ts service worker]
    ATS[readAuthToken chrome.storage.local]
  end
  subgraph web [Next.js apps/web]
    RT[app/api/hit-rate/route.ts GET]
    RA[requireAuth + verifyToken]
    HHR[handleHitRateRequest]
    CSS[ClientSettingsStore defaultLastN]
    GHR[getHitRate]
    FG[filterGames]
    CHR[computeHitRate + isHit]
    GL[getGameLogsByPlayerId]
  end
  DB[(Postgres GameLog)]
  BS --> DPR --> SGPH --> UHC --> HRC --> FH --> BG
  BG --> ATS
  ATS --> BG
  BG -->|GET Bearer Authorization| RT
  RT --> RA --> HHR
  HHR --> CSS
  HHR --> GHR --> FG --> CHR
  GHR --> GL --> DB
  CHR --> HRC
```

### 4.3. Komponentų lentelė (galutinė sistema — nuo puslapio iki DB)

| Komponentas | Atsakomybė | Failas / funkcija |
| ----------- | ---------- | ----------------- |
| Props eilučių detektorius | Suranda taškų props eilutes betsson.lt | [apps/extension/src/lib/genericProp/detectPropRows.ts](../apps/extension/src/lib/genericProp/detectPropRows.ts) |
| Hover bootstrap | Pririša detektorių ir kortelę prie puslapio | [apps/extension/src/components/genericPropHover/startGenericPropHover.tsx](../apps/extension/src/components/genericPropHover/startGenericPropHover.tsx) |
| Užvedimo būsena | Rodo / slepia kortelę pagal pelės poziciją | [apps/extension/src/components/genericPropHover/useHoverCardController.ts](../apps/extension/src/components/genericPropHover/useHoverCardController.ts) |
| Hit-rate UI | Kortelė, filtrai, slankiklis | [apps/extension/src/components/hitRateCard/HitRateCard.tsx](../apps/extension/src/components/hitRateCard/HitRateCard.tsx) |
| Kliento pusės užklausa | TanStack Query → `sendMessage` į worker | [apps/extension/src/components/hitRateCard/requests/useHitRateQuery.ts](../apps/extension/src/components/hitRateCard/requests/useHitRateQuery.ts), [apps/extension/src/components/hitRateCard/requests/fetchHitRate.ts](../apps/extension/src/components/hitRateCard/requests/fetchHitRate.ts) |
| Service worker API | `readAuthToken`, `apiFetch` su `Authorization: Bearer` | [apps/extension/src/background.ts](../apps/extension/src/background.ts) `fetchHitRateFromApi`, `buildAuthorizedHeaders` |
| Žetonas plėtinyje | Skaitymas / rašymas `chrome.storage.local` | [apps/extension/src/auth/authTokenStorage.ts](../apps/extension/src/auth/authTokenStorage.ts) `readAuthToken`, `writeAuthToken` |
| Web → plėtinio handoff | Išorinis pranešimas po prisijungimo | [apps/extension/src/auth/validateExternalAuthMessage.ts](../apps/extension/src/auth/validateExternalAuthMessage.ts); sutartis [docs/auth-extension-handoff.md](auth-extension-handoff.md) |
| API maršrutas | HTTP riba, CORS, `requireAuth`, JSON | [apps/web/app/api/hit-rate/route.ts](../apps/web/app/api/hit-rate/route.ts) `GET` |
| Autentifikacija | Bearer tikrinimas, `clientId` / rolė iš žetono | [apps/web/src/lib/auth/requireAuth.ts](../apps/web/src/lib/auth/requireAuth.ts), [apps/web/src/lib/auth/verifyToken.ts](../apps/web/src/lib/auth/verifyToken.ts) |
| Užklausos apdorojimas su tenantu | Įterpti `defaultLastN`, jei trūksta `lastN` (PH-64) | [apps/web/src/lib/hitRate/handleHitRateRequest.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.ts) `searchParamsWithClientLastN` |
| Query validacija | URL → `HitRateRequest` | [apps/web/src/lib/hitRate/query/parseHitRateQuery.ts](../apps/web/src/lib/hitRate/query/parseHitRateQuery.ts) |
| Orkestravimas | Įkelti logus, filtruoti, skaičiuoti, suformuoti atsaką | [apps/web/src/lib/hitRate/getHitRate.ts](../apps/web/src/lib/hitRate/getHitRate.ts) |
| Filtravimas | `lastN`, varžovas, venue | [apps/web/src/lib/hitRate/filterGames.ts](../apps/web/src/lib/hitRate/filterGames.ts) |
| Pataikymo taisyklė | Statistika **griežtai &gt;** linijos | [apps/web/src/lib/hitRate/isHit.ts](../apps/web/src/lib/hitRate/isHit.ts) |
| Procentas | `hits` / `n` | [apps/web/src/lib/hitRate/computeHitRate.ts](../apps/web/src/lib/hitRate/computeHitRate.ts) |
| Rungtynių šaltinis | Prisma; testuose — `GameLogLoader` portas | [apps/web/src/lib/gameLogs/getGameLogsByPlayerId.ts](../apps/web/src/lib/gameLogs/getGameLogsByPlayerId.ts) |
| Kliento nustatymų portas | `defaultLastN` pagal `clientId` | [apps/web/src/lib/clientSettings/types/clientSettingsStore.ts](../apps/web/src/lib/clientSettings/types/clientSettingsStore.ts) |
| Žetonų saugyklė (web) | Portas testams / Prisma prod | [apps/web/src/lib/auth/types/authTokenStore.ts](../apps/web/src/lib/auth/types/authTokenStore.ts), [apps/web/src/lib/auth/prismaAuthTokenStore.ts](../apps/web/src/lib/auth/prismaAuthTokenStore.ts) |
| Watchlist saugyklė (web) | Portas izoliacijai ir CRUD | [apps/web/src/lib/watchlist/types/watchlistStore.ts](../apps/web/src/lib/watchlist/types/watchlistStore.ts), [apps/web/src/lib/watchlist/prismaWatchlistStore.ts](../apps/web/src/lib/watchlist/prismaWatchlistStore.ts) |

### 4.4. Projektuotas sprendimas ir pagrindimas

1. **Grynos hit-rate funkcijos** (`filterGames`, `isHit`, `computeHitRate`) — lengva testuoti be DB ([apps/web/src/lib/hitRate/computeHitRate.test.ts](../apps/web/src/lib/hitRate/computeHitRate.test.ts), [apps/web/src/lib/hitRate/isHit.test.ts](../apps/web/src/lib/hitRate/isHit.test.ts)); HTTP maršrutas lieka plonas ir tik kviečia `src/lib`.
2. **Portų interfeisai (`AuthTokenStore`, `WatchlistStore`, `ClientSettingsStore`, `GameLogLoader`)** — produkcijoje Prisma adapteriai ([apps/web/src/lib/auth/prismaAuthTokenStore.ts](../apps/web/src/lib/auth/prismaAuthTokenStore.ts), [apps/web/src/lib/watchlist/prismaWatchlistStore.ts](../apps/web/src/lib/watchlist/prismaWatchlistStore.ts)); vienetiniuose testuose atminties implementacijos ([apps/web/src/lib/auth/memoryAuthTokenStore.ts](../apps/web/src/lib/auth/memoryAuthTokenStore.ts)). Verslo taisyklės neimportuoja Prisma tiesiogiai.
3. **Plėtinio MV3 atskyrimas** — turinio skriptas nelaiko žetono ir nekviečia API tiesiogiai; `background.ts` vienintelis tinklo sluoksnis su Bearer antrašte ([apps/extension/src/background.ts](../apps/extension/src/background.ts)), kad atitiktų CORS ir saugų saugojimą ([apps/extension/src/auth/types/authTokenStorage.ts](../apps/extension/src/auth/types/authTokenStorage.ts) interfeisas, implementacija `authTokenStorage.ts`).
4. **Indeksas `(playerId, gameDate)`** — pagrįstas PH-66 našumo matu ([docs/performance/hit-rate-response-time.md](performance/hit-rate-response-time.md), [apps/web/prisma/schema.prisma](../apps/web/prisma/schema.prisma)).

### 4.5. Vienas nedidelis pakeitimas ir testas, kuris jį patvirtintų

**Pakeitimas:** užklausoje be `lastN` serveris į URL įrašo tenant `defaultLastN` ([apps/web/src/lib/hitRate/handleHitRateRequest.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.ts)); [apps/web/src/lib/hitRate/getHitRate.ts](../apps/web/src/lib/hitRate/getHitRate.ts) `echoFilters` grąžina `filters.lastN` JSON atsakyme. Esami testai tikrina skaičiavimo `n` ([apps/web/src/lib/hitRate/handleHitRateRequest.test.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.test.ts) „should apply the client defaultLastN when lastN is omitted“), bet **ne** `body.filters.lastN`.

**Siūlomas papildymas (regresijai):** tame pačiame test suite pridėti vieną teiginį: užklausa be `lastN`, atminties `defaultLastN: 5` → `status === 200` ir `body.filters.lastN === 5`.

---

## 5. Kas pasikeitė nuo I etapo

I etapo projektavimas: [PropHover-projektavimo-dokumetas.md](../PropHover-projektavimo-dokumetas.md). Žemiau — kas pasikeitė III etape, **kodėl** ir **pasekmė**.

| Pokytis | Priežastis | Pasekmė |
| ------- | ---------- | ------- |
| **NextAuth (planas) → nuosavas Bearer žetonas (14 d.)** (PH-43) | SaaS reikalavimas: serveris valdo tenantą ir rolę; paprastesnis plėtinio handoff be cookie sesijos | `POST /api/auth/login`, žetonas DB per `AuthTokenStore` — [apps/web/src/lib/auth/handleLoginRequest.ts](../apps/web/src/lib/auth/handleLoginRequest.ts); TTL [apps/web/src/lib/auth/parseAuthTokenTtlDays.ts](../apps/web/src/lib/auth/parseAuthTokenTtlDays.ts), [apps/web/src/lib/auth/constants.ts](../apps/web/src/lib/auth/constants.ts) |
| **Web prisijungimo UI** (PH-33) | Vartotojui matomas srautas, ne tik `curl` | [apps/web/app/auth/sign-in/page.tsx](../apps/web/app/auth/sign-in/page.tsx), [apps/web/app/auth/success/page.tsx](../apps/web/app/auth/success/page.tsx) |
| **Plėtinio prisijungimas** (PH-44) | Žetonas į `chrome.storage.local`; API kvietimai su Bearer | [apps/extension/src/background.ts](../apps/extension/src/background.ts) `onMessageExternal`, [docs/auth-extension-handoff.md](auth-extension-handoff.md); [apps/extension/README.md](../apps/extension/README.md) |
| **`X-Client-Id` antraštė nebenaudojama** (PH-59) | Vieninga tapatybė — tik iš žetono (mažiau klaidingų „A su B header“ scenarijų) | [apps/web/src/lib/auth/requireAuth.ts](../apps/web/src/lib/auth/requireAuth.ts); scenarijus [README.md § Demo](../README.md) (token A + `X-Client-Id: B`) |
| **Tenantai A/B + rolės admin/member** (PH-63) | SaaS: vienas žmogus = organizacija; watchlist asmeninis; admin mato kliento agregatus | [apps/web/prisma/seedDevUsers.ts](../apps/web/prisma/seedDevUsers.ts), [README.md](../README.md) demo lentelė; testai [apps/web/src/lib/clients/handleListClientWatchlistsRequest.test.ts](../apps/web/src/lib/clients/handleListClientWatchlistsRequest.test.ts) |
| **Kliento nustatymai ir A/B izoliacija** (PH-64) | Skirtingi `defaultLastN` be kodo keitimo | `PATCH /api/client-settings` (tik admin) — [apps/web/src/lib/clientSettings/handleClientSettingsRequest.ts](../apps/web/src/lib/clientSettings/handleClientSettingsRequest.ts); hit-rate testas [apps/web/src/lib/hitRate/handleHitRateRequest.test.ts](../apps/web/src/lib/hitRate/handleHitRateRequest.test.ts) |
| **Fixtures / ESPN → betsson.lt generinis detektorius** (PH-41) | Tikras demonstracijos tinklapis kursiniui | [apps/extension/src/lib/genericProp/detectPropRows.ts](../apps/extension/src/lib/genericProp/detectPropRows.ts), [apps/extension/tests/detectPropRows.test.ts](../apps/extension/tests/detectPropRows.test.ts) |
| **Docker Compose viena komanda** (PH-65) | Pakartojamas „visa sistema“ paleidimas gynimui ir PH-66 | `docker compose up --build` — [docker-compose.yml](../docker-compose.yml), [README.md § Visa sistema konteineriuose](../README.md) |
| **Našumo testas ir fiksuoti rezultatai** (PH-66) | I etapo hipotezė (&lt; 300 ms) → įrodymas su pakartojamu skriptu | `npm run perf` — [apps/web/scripts/runPerf.ts](../apps/web/scripts/runPerf.ts); **p50 4,11 ms** — [docs/performance/hit-rate-response-time.md](performance/hit-rate-response-time.md) |

Vartotojui matomas pavadinimas yra **Hoverate** (vidiniai identifikatoriai, pvz. `data-prophover-*`, lieka nepakeisti).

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

Neužpildyta — papildomos funkcijos šiame etape nedemonstruojamos (žr. PH-67 out of scope).

---

## 8. Šaltiniai

- Repozitorija: [README.md](../README.md), [AGENTS.md](../AGENTS.md)
- I etapas: [PropHover-projektavimo-dokumetas.md](../PropHover-projektavimo-dokumetas.md)
- Našumo ataskaita: [docs/performance/hit-rate-response-time.md](performance/hit-rate-response-time.md)