#!/usr/bin/env bash
# PropHover — III etapo gynimo API užklausos (curl).
# Paleisti, kai API veikia (docker compose up --build). Jokių slaptų reikšmių faile —
# naudokite aplinką arba .env (nekomituokite).
#
# Naudojimas:
#   export PROPHOVER_API_BASE=http://localhost:3000
#   export EXTENSION_API_KEY=dev-extension-api-key-change-me
#   export EXTENSION_ORIGIN=chrome-extension://<jūsų-32-simbolių-id>
#   ./scripts/gynimas.sh
#
# Žr. docs/gynimas.md ir docs/gynimas.http

set -euo pipefail

PROPHOVER_API_BASE="${PROPHOVER_API_BASE:-http://localhost:3000}"
EXTENSION_API_KEY="${EXTENSION_API_KEY:-dev-extension-api-key-change-me}"
EXTENSION_ORIGIN="${EXTENSION_ORIGIN:-chrome-extension://YOUR_UNPACKED_EXTENSION_ID}"
HIT_RATE_QUERY='playerId=203999&stat=PTS&line=24.5'

json_token() {
  python3 -c 'import json,sys; print(json.load(sys.stdin)["token"])'
}

json_watchlist_first_id() {
  python3 -c 'import json,sys; print(json.load(sys.stdin)["items"][0]["id"])'
}

json_field() {
  local field="$1"
  python3 -c "import json,sys; print(json.load(sys.stdin)${field})"
}

section() {
  printf '\n=== %s ===\n' "$1"
}

login() {
  local email="$1"
  local password="$2"
  curl -s "${PROPHOVER_API_BASE}/api/auth/login" \
    -H 'Content-Type: application/json' \
    -d "{\"email\":\"${email}\",\"password\":\"${password}\"}" \
    | json_token
}

extension_headers=(
  -H "X-PropHover-Key: ${EXTENSION_API_KEY}"
  -H "Origin: ${EXTENSION_ORIGIN}"
)

section "1. Prisijungimai (seed vartotojai)"
TOKEN_A=$(login 'admin-a@prophover.local' 'password-admin-a')
TOKEN_A_MEMBER=$(login 'member-a@prophover.local' 'password-member-a')
TOKEN_B=$(login 'admin-b@prophover.local' 'password-admin-b')
echo "TOKEN_A, TOKEN_A_MEMBER, TOKEN_B gauti."

section "2. Watchlist izoliacija: A-admin su B įrašo id (tikėtina 403)"
B_ITEM_ID=$(curl -s "${PROPHOVER_API_BASE}/api/watchlist" \
  -H "Authorization: Bearer ${TOKEN_B}" \
  "${extension_headers[@]}" \
  | json_watchlist_first_id)

curl -s -w '\nHTTP %{http_code}\n' \
  "${PROPHOVER_API_BASE}/api/watchlist?id=${B_ITEM_ID}" \
  -H "Authorization: Bearer ${TOKEN_A}" \
  "${extension_headers[@]}"

section "3. Rolės: client watchlists — admin 200, member 403"
curl -s -w '\nHTTP %{http_code}\n' \
  "${PROPHOVER_API_BASE}/api/client/watchlists" \
  -H "Authorization: Bearer ${TOKEN_A}" \
  "${extension_headers[@]}"

curl -s -w '\nHTTP %{http_code}\n' \
  "${PROPHOVER_API_BASE}/api/client/watchlists" \
  -H "Authorization: Bearer ${TOKEN_A_MEMBER}" \
  "${extension_headers[@]}"

section "4. Kliento nustatymas: admin PATCH defaultLastN=5, member 403"
curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "${PROPHOVER_API_BASE}/api/client-settings" \
  -H "Authorization: Bearer ${TOKEN_A_MEMBER}" \
  -H 'Content-Type: application/json' \
  "${extension_headers[@]}" \
  -d '{"defaultLastN":5}'

curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "${PROPHOVER_API_BASE}/api/client-settings" \
  -H "Authorization: Bearer ${TOKEN_A}" \
  -H 'Content-Type: application/json' \
  "${extension_headers[@]}" \
  -d '{"defaultLastN":5}'

section "5. Hit-rate be lastN: A naudoja 5, B vis dar 10"
curl -s -w '\nHTTP %{http_code}\n' \
  "${PROPHOVER_API_BASE}/api/hit-rate?${HIT_RATE_QUERY}" \
  -H "Authorization: Bearer ${TOKEN_A}" \
  "${extension_headers[@]}"

curl -s -w '\nHTTP %{http_code}\n' \
  "${PROPHOVER_API_BASE}/api/hit-rate?${HIT_RATE_QUERY}" \
  -H "Authorization: Bearer ${TOKEN_B}" \
  "${extension_headers[@]}"

section "6. Plėtinio apsauga: be X-PropHover-Key / Origin — 401"
curl -s -w '\nHTTP %{http_code}\n' \
  "${PROPHOVER_API_BASE}/api/hit-rate?${HIT_RATE_QUERY}" \
  -H "Authorization: Bearer ${TOKEN_A}"

section "7. Rate limit: 11 neteisingi login → paskutinis 429"
for _ in $(seq 1 11); do
  code=$(curl -s -o /dev/null -w '%{http_code}' -X POST \
    "${PROPHOVER_API_BASE}/api/auth/login" \
    -H 'Content-Type: application/json' \
    -d '{"email":"admin-a@prophover.local","password":"wrong"}')
  echo "login attempt HTTP ${code}"
done

section "8. Atkurti A defaultLastN=10 (kad kiti bandymai nekliudytų)"
curl -s -w '\nHTTP %{http_code}\n' -X PATCH \
  "${PROPHOVER_API_BASE}/api/client-settings" \
  -H "Authorization: Bearer ${TOKEN_A}" \
  -H 'Content-Type: application/json' \
  "${extension_headers[@]}" \
  -d '{"defaultLastN":10}'

section "9. Accuracy (viešas API, be plėtinio antraščių)"
curl -s -w '\nHTTP %{http_code}\n' \
  "${PROPHOVER_API_BASE}/api/accuracy" | head -c 400
echo ""

section "Baigta. Žr. docs/gynimas.md pilnam gynimo scenarijui."