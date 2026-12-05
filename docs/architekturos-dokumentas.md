# Architektūros dokumentas

**Projektas** **Hoverate** (I etapo kodinis pavadinimas — PropHover; žr. [PropHover-projektavimo-dokumetas.md](../PropHover-projektavimo-dokumetas.md)) — Chrome MV3 plėtinys ir Next.js API, skirta NBA statymų eilutėms (props) ant [betsson.lt](https://betsson.lt): užvedus pelę ant žaidėjo taškų eilutės, naudotojas mato **hit rate** (kiek paskutinių rungtynių statistika buvo **griežtai virš** linijos) pagal filtrus ir slankiklį. Rungtynių duomenys saugomi Postgres; skaičiavimas vyksta serveryje. Keli klientai (tenantai **A** / **B**) dalijasi tą pačią infrastruktūrą, bet duomenys ir nustatymai izoliuoti pagal prisijungusio vartotojo žetoną. Žr. [README.md](../README.md). I etapas: [PropHover-projektavimo-dokumetas.md](../PropHover-projektavimo-dokumetas.md).

**Atitikimas III etapo baziniams kriterijams (5 balai)** — žemiau esantys skyriai atitinka vertinimo lentelę: **Projektavimas galutinėje sistemoje** (pagrindinis hit-rate modulis + kliento `defaultLastN`, SaaS izoliacija); **Pagrindinis kokybės atributas** — tik **našumas** (I etapo §4, ne accuracy); **SaaS veikimas ir paleidimas**; **Architektūros dokumentas ir AI** (schema, pokyčiai nuo I etapo, AI naudojimas kuriant darbą). Pakartojami įrodymai: `cd apps/web && npm test`, [README.md § Demo](../README.md), `docker compose up --build`, `npm run perf` → [hit-rate-response-time.md](performance/hit-rate-response-time.md).

## Projektavimas galutinėje sistemoje

**Naudotojo veiksmas** Prisijungęs **kliento A admin** atidaro NBA renginį betsson.lt, užveda pelę ant **žaidėjo pelnyti taškai** eilutės. Plėtinys iš DOM nuskaito žaidėjo vardą ir liniją, parodo hit-rate kortelę ir kreipiasi į API. **Įvestis:** `playerId`, `stat` (pvz. PTS), `line`, filtrai (`lastN`, varžovas, venue) + **Bearer žetonas** (tenantas ir rolė iš žetono). **III etapo sprendimas:** jei užklausoje **nėra** `lastN`, serveris pagal žetono `clientId` įterpia to kliento **`defaultLastN`** iš DB prieš skaičiavimą. **Rezultatas:** JSON su `hitRate`, `n`, `hits` ir `filters` (įskaitant faktinį `lastN`).

### Sistemos schema

Užvedimo scenarijus — duomenų kelias nuo betsson.lt DOM iki Postgres ir atgal į kortelę. **Taisyklė, lemianti elgesį:** trūkstamas `lastN` → `ClientSettingsStore.getDefaultLastN(clientId)` ([`handleHitRateRequest.ts`](../apps/web/src/lib/domains/hitRate/handleHitRateRequest.ts) `searchParamsWithClientLastN`); pataikymas — stat **>** linijos ([`shared/hitRate/isHit.ts`](../shared/hitRate/isHit.ts), web reeksportas [`isHit.ts`](../apps/web/src/lib/domains/hitRate/isHit.ts)).

```mermaid
flowchart TD
  subgraph ext [Chrome plėtinys]
    BS[betsson.lt DOM]
    DPR[detectPropRows]
    HRC[HitRateCard]
    BG[background.ts]
    ATS[readAuthToken]
  end
  subgraph web [Next.js API]
    RT[GET /api/hit-rate]
    RA[requireAuth]
    HHR[handleHitRateRequest]
    CSS[ClientSettingsStore]
    GHR[getHitRate]
    CHR[filterGames + computeHitRate]
    GL[getGameLogsByPlayerId]
  end
  DB[(Postgres GameLog)]
  BS --> DPR --> HRC --> BG
  BG --> ATS --> BG
  BG -->|playerId stat line lastN Bearer| RT
  RT --> RA --> HHR
  HHR -->|jei trūksta lastN| CSS
  HHR --> GHR --> CHR
  GHR --> GL --> DB
  CHR -->|hitRate n hits| HRC
```

| Komponentas schemoje | Atsakomybė šiame scenarijuje | Vieta galutiniame kode |
| --- | --- | --- |
| betsson.lt DOM + detektorius | Suranda taškų props eilutes, perduoda žaidėją ir liniją UI | [`detectPropRows.ts`](../apps/extension/src/lib/genericProp/detectPropRows.ts) |
| HitRateCard | Rodo % ir slankiklį; formuoja query (dažnai su `lastN` iš filtro) | [`HitRateCard.tsx`](../apps/extension/src/components/hitRateCard/HitRateCard.tsx), [`useHitRateQuery.ts`](../apps/extension/src/components/hitRateCard/requests/useHitRateQuery.ts) |
| background.ts | Skaito žetoną, kviečia API su `Authorization: Bearer` | [`background.ts`](../apps/extension/src/background.ts) |
| requireAuth | Iš žetono nustato `userId`, `clientId`, `role`; atmeta 401 | [`requireAuth.ts`](../apps/web/src/lib/platform/auth/requireAuth.ts) |
| handleHitRateRequest | Įterpia tenant `defaultLastN`, jei query be `lastN` | [`handleHitRateRequest.ts`](../apps/web/src/lib/domains/hitRate/handleHitRateRequest.ts) |
| getHitRate + filterGames | Įkelia žurnalus, filtruoja `lastN`, skaičiuoja hit rate | [`getHitRate.ts`](../apps/web/src/lib/domains/hitRate/getHitRate.ts), [`filterGames.ts`](../apps/web/src/lib/domains/hitRate/filterGames.ts) |
| Postgres GameLog | Rungtynių statistika pagal `playerId` | [`getGameLogsByPlayerId.ts`](../apps/web/src/lib/domains/gameLogs/getGameLogsByPlayerId.ts), [`schema.prisma`](../apps/web/prisma/schema.prisma) |

**Bendri rezultatų helperiai (refaktorinimas)** Ribose (HTTP, JSON parse, kliento `fetch`) naudojami vienodi helperiai, kad handleriai ir parseriai nekartotų `{ ok, error }` / `{ status, body }` struktūrų: `shared/result/okResult` (`okSuccess`, `okFailure`), `shared/http/parseJsonObject`, `shared/auth/parseAuthTokenPairJson`, `apps/web/src/lib/http/jsonHttpResult` (`badRequestJson`, `jsonHttpOk`, `methodNotAllowedJson`), `apps/web/src/lib/apiWeb/fetchJsonGet`. Verslo logika lieka `src/lib/<domain>/`; helperiai tik suformuoja atsakymus ir validacijos rezultatus.

**Pasirinkimas ir jo pagrindimas** **Portų interfeisai** (`ClientSettingsStore`, `GameLogLoader`, `AuthTokenStore`, `WatchlistStore`) atskiria verslo taisykles nuo Prisma: handleriai priklauso nuo interfeisų, produkcijoje — Prisma adapteriai, testuose — atminties implementacijos. Tai palaiko **priklausomybių inversion** (DIP): hit-rate modulį galima testuoti be tikros DB keičiant tik `GameLogLoader` / `ClientSettingsStore` ([`types/clientSettingsStore.ts`](../apps/web/src/lib/domains/clientSettings/types/clientSettingsStore.ts), [`memoryAuthTokenStore.ts`](../apps/web/src/lib/platform/auth/memoryAuthTokenStore.ts)). Papildomai **grynos funkcijos** `isHit`, `computeHitRate`, `filterGames` išlaiko skaičiavimo taisykles atskirai nuo HTTP ([`computeHitRate.test.ts`](../apps/web/src/lib/domains/hitRate/computeHitRate.test.ts)).

**Nedidelis pakeitimas ir testas** Pakeisčiau **kliento A** numatytąjį langą: `PATCH /api/client-settings` su `{"defaultLastN":5}` (admin), tada `GET /api/hit-rate?playerId=203999&stat=PTS&line=24.5` **be** `lastN`. **Kur keisti:** reikšmę saugo [`handleClientSettingsRequest.ts`](../apps/web/src/lib/domains/clientSettings/handleClientSettingsRequest.ts); skaičiavimui pritaiko [`handleHitRateRequest.ts`](../apps/web/src/lib/domains/hitRate/handleHitRateRequest.ts). **Laukiamas rezultatas:** atsakyme `n === 5` ir `filters.lastN === 5` tenantui A; **kliento B** to paties žaidėjo užklausa be `lastN` lieka su savo `defaultLastN` (pvz. 10) — izoliacija. **Testas:** [`handleHitRateRequest.test.ts`](../apps/web/src/lib/domains/hitRate/handleHitRateRequest.test.ts) — „should apply the client defaultLastN when lastN is omitted“ ir „should return the same hit-rate n for client B after A's defaultLastN changes“.

Per gynimą paleisti II etapo testus: `cd apps/web && npm test`. Pagrindinę funkciją ir čia aprašytą tenant `defaultLastN` įrodo hit-rate ir watchlist testai: [`handleHitRateRequest.test.ts`](../apps/web/src/lib/domains/hitRate/handleHitRateRequest.test.ts), [`computeHitRate.test.ts`](../apps/web/src/lib/domains/hitRate/computeHitRate.test.ts), [`isHit.test.ts`](../apps/web/src/lib/domains/hitRate/isHit.test.ts), [`handleWatchlistRequest.*.test.ts`](../apps/web/src/lib/domains/watchlist/handleWatchlistRequest.get.test.ts) (kryžminis klientas → 403), [`apiRouteGuard.test.ts`](../apps/web/src/lib/platform/auth/apiRouteGuard.test.ts). Plėtinys: [`detectPropRows.test.ts`](../apps/extension/tests/detectPropRows.test.ts).

## Pagrindinis kokybės atributas

**Atributas ir įgyvendintas sprendimas** **Našumas** — naudotojui svarbu, kad hit-rate kortelė atsakytų greitai judinant linijos slankiklį (daug nuoseklių `GET /api/hit-rate`). Sprendimas: skaičiavimas **serveryje** be hit-rate kešo; rungtynių žurnalai kraunami iš Postgres su indeksu `(playerId, gameDate)`; filtravimas ir skaičiavimas — grynos funkcijos vienoje užklausoje ([`getHitRate.ts`](../apps/web/src/lib/domains/hitRate/getHitRate.ts), [`schema.prisma`](../apps/web/prisma/schema.prisma)). I etapo atributas: [PropHover-projektavimo-dokumetas.md §4](../PropHover-projektavimo-dokumetas.md).

**Pakartojamas bandymas**

1. Repo šaknyje: `cp .env.example .env && docker compose up --build` — [README.md § Visa sistema konteineriuose](../README.md).
2. Kitame terminale: `cd apps/web && npm run perf` — [`runPerf.ts`](../apps/web/scripts/runPerf.ts).
3. **Aplinka:** API `http://localhost:3000`, auth įjungtas, demo CSV (~26k eilučių). **Duomenys:** žaidėjas `203999`, `stat=pts`, `lastN=10`, linija cikluoja 14.5–34.5 žingsniu 0.5 ([`measureHitRate.ts`](../apps/web/src/lib/tooling/perf/measureHitRate.ts)). Po 10 warm-up — 200 matavimų; ataskaita į [`docs/performance/hit-rate-response-time.md`](performance/hit-rate-response-time.md).

| Sėkmės kriterijus | Faktinis rezultatas | Išvada ir įrodymas |
| --- | --- | --- |
| Tipinis (p50) `GET /api/hit-rate` atsakas **< 300 ms** (vienas žaidėjas, last 10, taškai, linijos keitimas kaip slankikliu) | p50 **4,11 ms**, p95 4,92 ms, max 15,97 ms | **PASS** — rezultatas fiksuotas [`hit-rate-response-time.md`](performance/hit-rate-response-time.md); tikslas [`constants.ts`](../apps/web/src/lib/tooling/perf/constants.ts) `PERF_TARGET_MS = 300`. Pakartoti: `npm run perf`. Vienetiniai testai: [`compareToTarget.test.ts`](../apps/web/src/lib/tooling/perf/compareToTarget.test.ts). |

## SaaS veikimas ir paleidimas

**Prisijungimas ir klientų izoliacija** Tapatybė tik iš **Bearer** žetono po `POST /api/auth/login` — [`requireAuth.ts`](../apps/web/src/lib/platform/auth/requireAuth.ts). Antraštė `X-Client-Id` **nekeičia** tenant (žr. [README.md § Demo](../README.md)). **A admin** su savo žetonu ir **B watchlist** įrašo `id`: **GET** ir **DELETE** grąžina **403**, B sąrašas nesikeičia — logika [`handleWatchlistRequest.ts`](../apps/web/src/lib/domains/watchlist/handleWatchlistRequest.ts); rankinis curl [README.md](../README.md) žingsniai 3–4; testas „client A reads client B's watchlist item id“ [`handleWatchlistRequest.*.test.ts`](../apps/web/src/lib/domains/watchlist/handleWatchlistRequest.get.test.ts).

**Rolės** Veiksmas: **`PATCH /api/client-settings`** (keisti `defaultLastN`). Tikrinimas: [`isAdminAuth.ts`](../apps/web/src/lib/platform/auth/isAdminAuth.ts) + [`handleClientSettingsRequest.ts`](../apps/web/src/lib/domains/clientSettings/handleClientSettingsRequest.ts). **Admin** (`admin-a@hoverate.local`) — **200**. **Member** (`member-a@hoverate.local`, tas pats klientas) — **403**. Testas: [`handleClientSettingsRequest.test.ts`](../apps/web/src/lib/domains/clientSettings/handleClientSettingsRequest.test.ts). Analogiškai **`GET /api/client/watchlists`** — tik admin ([`handleListClientWatchlistsRequest.test.ts`](../apps/web/src/lib/domains/clients/handleListClientWatchlistsRequest.test.ts)).

**Kliento konfigūracija** **A admin** keičia `defaultLastN` į **5** (`PATCH` žemiau). Tada tas pats hit-rate kvietimas **be** `lastN`: su **A** žetonu atsakyme mažesnis `n` (5); su **B** žetonu — vis dar **10** (B seed nustatymas nepakitęs). Įrodymas: [README.md](../README.md) curl #10–12; testas [`handleHitRateRequest.test.ts`](../apps/web/src/lib/domains/hitRate/handleHitRateRequest.test.ts).

**API užklausa** Pavyzdys:

```http
GET /api/hit-rate?playerId=203999&stat=PTS&line=24.5 HTTP/1.1
Host: localhost:3000
Authorization: Bearer <žetonas>
```

Maršrutas [`app/api/hit-rate/route.ts`](../apps/web/app/api/hit-rate/route.ts). Duomenys: žetonas → vartotojas/tenant DB ([`verifyToken.ts`](../apps/web/src/lib/platform/auth/verifyToken.ts)); optional `defaultLastN` → Postgres `client_settings`; žaidėjo logai → `game_logs`. **Būsenos nėra** serverio procese tarp užklausų: nėra cookie sesijos; kiekvienas kvietimas iš naujo tikrina žetoną ir skaito DB. TTL konfigūruojamas `AUTH_TOKEN_TTL_DAYS` ([`.env.example`](../.env.example)).

**Vietinis paleidimas** Viena komanda po paruošimo: `cp .env.example .env`, tada **`docker compose up --build`** — [docker-compose.yml](../docker-compose.yml). Paruošimas ir kintamieji: [README.md § Visa sistema konteineriuose](../README.md). Web konteineris skaita šaknies `.env` (`env_file` Compose); migracija + demo seed + `next start` — [`docker-entrypoint.sh`](../apps/web/docker-entrypoint.sh). Chrome plėtinys buildinamas atskirai (ne konteineryje): [README.md § Chrome plėtinys](../README.md).

## Architektūros dokumentas ir AI

### Kas pasikeitė nuo I etapo ir kodėl

**Pradinis projektas** [PropHover-projektavimo-dokumetas.md](../PropHover-projektavimo-dokumetas.md).

| I etapo planas | Galutinis sprendimas | Pakeitimo priežastis ir pasekmė |
| --- | --- | --- |
| NextAuth / sesijos | Nuosavas **Bearer** žetonas (TTL dienomis, DB saugyklė) | SaaS: tenantas ir rolė žetone; plėtinio handoff be cookie — [`handleLoginRequest.ts`](../apps/web/src/lib/platform/auth/handleLoginRequest.ts) |
| Demonstracija fixture / ESPN puslapyje | **betsson.lt** generinis eilučių detektorius | Realus kursinio demo kontekstas — [`detectPropRows.ts`](../apps/extension/src/lib/genericProp/detectPropRows.ts) |
| Vienas vartotojas / X-Client-Id | Tenantai **A/B**, rolės **admin/member**, tapatybė tik iš žetono | Klientų izoliacija ir admin nustatymai — [`seedDevUsers.ts`](../apps/web/prisma/seedDevUsers.ts) |
| Lokalus `npm run dev` | **Docker Compose** viena komanda + env konfigūracija | Pakartojamas gynimas ir perf bandymas — [`docker-compose.yml`](../docker-compose.yml) |
| Našumo hipotezė < 300 ms | Pakartojamas `npm run perf` + fiksuota ataskaita | Įrodymas su faktiniais skaičiais — [`hit-rate-response-time.md`](performance/hit-rate-response-time.md) |

### AI panaudojimas

AI **nenaudojama** kaip sistemos funkcija (hit-rate skaičiuojamas deterministiškai iš rungtynių žurnalų).

| Įrankis ir užduotis | Kas sugeneruota ir panaudota | Ką atmetėte ar perrašėte ir kodėl | Kaip patikrinote |
| --- | --- | --- | --- |
| Cursor / Cloud Agent (PR įgyvendinimui) | Moduliai: Compose, client settings, betsson detektorius, perf skriptas | Pasiūlymai, laužantys `AGENTS.md` arba plečiantys scope be užduoties — atmesti prieš merge | PR peržiūra; `npm test`, lint, build; CI |
| Grok Bot (koordinacija, Linear) | Užduočių skaidymas, dokumentų struktūra | AI kaip hit-rate branduolys ar scrapinimas — neįgyvendinta | Atitiktis repozitorijos apimčiai ir žmogaus peržiūra |

**AI kaip sistemos funkcija** Netaikoma.

## Papildomų balų įrodymai

**Mobilioji aplikacija** — nėra.

**Diegimas debesyje** — nėra.

**AI pagrįsta pagrindinė funkcija** — nėra (hit-rate deterministinis iš `game_logs`).

**Antras kokybės atributas** — **tikslumas (prognozių patikimumas)**: ar UI parodyta nuoroda (`hitRate ≥ 0.5` ⇒ „over“) sutampa su vėlesniu faktiniu statu. Tai **atskiras** atributas nuo **našumo** (greitis). Repozitorijoje README kartais vadinama „PH-55 / našumo 2/2“ — tai vidinė užduoties etiketė, **ne** I etapo antrasis kokybės atributas.

**Sprendimas:** `prediction_logs` (kas parodyta kortelėje) → `npm run settle` (faktas iš rungtynių) → `computeAccuracyMetrics` + `GET /api/accuracy` / puslapis `/accuracy`. Projektuotas atskyrimas: užrašymas į logą ir settlement **netrukdo** hit-rate atsakui ([`logShownPrediction.ts`](../apps/web/src/lib/predictionLog/logShownPrediction.ts)); skaičiavimas — grynos funkcijos ir `AccuracyReader` portas ([`computeAccuracy.ts`](../apps/web/src/lib/accuracy/computeAccuracy.ts), [`prismaAccuracyReader.ts`](../apps/web/src/lib/accuracy/prismaAccuracyReader.ts)).

**Pakartojamas bandymas:** Compose + `cd apps/web && npm run settle`, tada `GET /api/accuracy?from=2000-01-01&to=2099-12-31` arba [http://localhost:3000/accuracy](http://localhost:3000/accuracy). Detaliau: [docs/accuracy/prediction-accuracy.md](accuracy/prediction-accuracy.md).

| Sėkmės kriterijus | Faktinis rezultatas | Išvada ir įrodymas |
| --- | --- | --- |
| Po demo seed ir settle — **≥ 3** įskaityti įrašai; API grąžina `accuracy` ir `brier` | `settled=3`, `correct=2`, `accuracy≈0,667`, `brier≈0,207` (2026-12-05, lokalus API) | **PASS** — [`prediction-accuracy.md`](accuracy/prediction-accuracy.md) |
| Matavimo formulė pakartojama testais be DB | [`computeAccuracy.test.ts`](../apps/web/src/lib/accuracy/computeAccuracy.test.ts) (rankinis 2/3 ir Brier) | **PASS** — `npm test` |