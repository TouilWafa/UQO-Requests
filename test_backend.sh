#!/usr/bin/env bash
# Script de test complet pour les fonctionnalités implémentées
# Exécuter : bash test_backend.sh depuis la racine du projet

BASE="http://localhost:8000"
PASS=0
FAIL=0

# Couleurs
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

check() {
  local desc="$1"
  local expected="$2"
  local actual="$3"
  if [[ "$actual" == "$expected" ]]; then
    echo -e "  ${GREEN}PASS${NC}  $desc (HTTP $actual)"
    ((PASS++))
  else
    echo -e "  ${RED}FAIL${NC}  $desc → attendu HTTP $expected, obtenu HTTP $actual"
    ((FAIL++))
  fi
}

check_contains() {
  local desc="$1"
  local needle="$2"
  local haystack="$3"
  if echo "$haystack" | grep -q "$needle"; then
    echo -e "  ${GREEN}PASS${NC}  $desc (contient: $needle)"
    ((PASS++))
  else
    echo -e "  ${RED}FAIL${NC}  $desc → '${needle}' absent dans: ${haystack:0:120}"
    ((FAIL++))
  fi
}

check_not_contains() {
  local desc="$1"
  local needle="$2"
  local haystack="$3"
  if ! echo "$haystack" | grep -q "$needle"; then
    echo -e "  ${GREEN}PASS${NC}  $desc (absent: $needle)"
    ((PASS++))
  else
    echo -e "  ${RED}FAIL${NC}  $desc → '${needle}' présent MAIS ne devrait pas l'être"
    ((FAIL++))
  fi
}

# ─── SETUP : obtenir les tokens ────────────────────────────────────────────────
echo ""
echo -e "${YELLOW}▶ Login et obtention des tokens JWT${NC}"

ALICE_RESP=$(curl -s -X POST $BASE/api/auth/login/ -H "Content-Type: application/json" -d '{"email":"alice@test.com","password":"Test1234!"}')
BOB_RESP=$(curl -s -X POST $BASE/api/auth/login/ -H "Content-Type: application/json" -d '{"email":"bob@test.com","password":"Test1234!"}')
MGR_RESP=$(curl -s -X POST $BASE/api/auth/login/ -H "Content-Type: application/json" -d '{"email":"manager@test.com","password":"Test1234!"}')

ALICE_TOKEN=$(echo "$ALICE_RESP" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('access',''))" 2>/dev/null)
BOB_TOKEN=$(echo "$BOB_RESP" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('access',''))" 2>/dev/null)
MGR_TOKEN=$(echo "$MGR_RESP" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('access',''))" 2>/dev/null)

if [[ -z "$ALICE_TOKEN" || -z "$BOB_TOKEN" || -z "$MGR_TOKEN" ]]; then
  echo -e "${RED}ERREUR: Impossible d'obtenir les tokens. Vérifiez que le serveur tourne sur $BASE${NC}"
  echo "Alice: $ALICE_RESP"
  echo "Bob: $BOB_RESP"
  echo "Manager: $MGR_RESP"
  exit 1
fi
echo -e "  ${GREEN}OK${NC}  Alice token: ${ALICE_TOKEN:0:30}..."
echo -e "  ${GREEN}OK${NC}  Bob token:   ${BOB_TOKEN:0:30}..."
echo -e "  ${GREEN}OK${NC}  Manager token: ${MGR_TOKEN:0:30}..."

# Vérifier que la réponse login contient user + role (pas de mot de passe)
ALICE_USER=$(echo "$ALICE_RESP" | python3 -c "import sys,json; d=json.load(sys.stdin); print(json.dumps(d.get('user',{})))")
MGR_ROLE=$(echo "$MGR_RESP" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('user',{}).get('role',''))")

check_contains "Login retourne les infos user" '"email"' "$ALICE_USER"
check_contains "Login retourne le rôle" '"role"' "$ALICE_USER"
check_not_contains "Login ne retourne PAS le mot de passe" '"password"' "$ALICE_RESP"
check_contains "Manager a le rôle GESTIONNAIRE" "GESTIONNAIRE" "$MGR_ROLE"


# ─── TEST 1 : IsAuthenticated — 401 sans token ─────────────────────────────────
echo ""
echo -e "${YELLOW}▶ TEST 1 : IsAuthenticated — endpoints protégés sans token${NC}"

HTTP=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/requests/)
check "GET /api/requests/ sans token → 401" "401" "$HTTP"

HTTP=$(curl -s -o /dev/null -w "%{http_code}" $BASE/api/requests/1/)
check "GET /api/requests/1/ sans token → 401" "401" "$HTTP"

HTTP=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH $BASE/api/requests/1/status/ -H "Content-Type: application/json" -d '{"status":"EN_COURS"}')
check "PATCH /api/requests/1/status/ sans token → 401" "401" "$HTTP"

HTTP=$(curl -s -o /dev/null -w "%{http_code}" -X POST $BASE/api/auth/logout/)
check "POST /api/auth/logout/ sans token → 401" "401" "$HTTP"


# ─── TEST 2 : Accès avec token valide ──────────────────────────────────────────
echo ""
echo -e "${YELLOW}▶ TEST 2 : Accès avec token valide → 200${NC}"

HTTP=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ALICE_TOKEN" $BASE/api/requests/)
check "GET /api/requests/ avec token Alice → 200" "200" "$HTTP"

HTTP=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $MGR_TOKEN" $BASE/api/requests/)
check "GET /api/requests/ avec token Manager → 200" "200" "$HTTP"


# ─── TEST 3 : Créer des demandes de test ───────────────────────────────────────
echo ""
echo -e "${YELLOW}▶ TEST 3 : Création de demandes${NC}"

ALICE_REQ=$(curl -s -X POST $BASE/api/requests/ \
  -H "Authorization: Bearer $ALICE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Demande Alice","description":"Description test Alice","type":"MATERIEL"}')
ALICE_REQ_ID=$(echo "$ALICE_REQ" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('id',''))" 2>/dev/null)
ALICE_REQ_OWNER=$(echo "$ALICE_REQ" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('owner',''))" 2>/dev/null)

if [[ -n "$ALICE_REQ_ID" ]]; then
  echo -e "  ${GREEN}OK${NC}  Demande Alice créée avec ID=$ALICE_REQ_ID, owner=$ALICE_REQ_OWNER"
  ((PASS++))
else
  echo -e "  ${RED}FAIL${NC}  Erreur création demande Alice: $ALICE_REQ"
  ((FAIL++))
fi

BOB_REQ=$(curl -s -X POST $BASE/api/requests/ \
  -H "Authorization: Bearer $BOB_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Demande Bob","description":"Description test Bob","type":"LOGICIEL"}')
BOB_REQ_ID=$(echo "$BOB_REQ" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('id',''))" 2>/dev/null)

if [[ -n "$BOB_REQ_ID" ]]; then
  echo -e "  ${GREEN}OK${NC}  Demande Bob créée avec ID=$BOB_REQ_ID"
  ((PASS++))
else
  echo -e "  ${RED}FAIL${NC}  Erreur création demande Bob: $BOB_REQ"
  ((FAIL++))
fi


# ─── TEST 4 : Un utilisateur ne voit que ses propres demandes ──────────────────
echo ""
echo -e "${YELLOW}▶ TEST 4 : Restriction — utilisateur ne voit QUE ses demandes${NC}"

ALICE_LIST=$(curl -s -H "Authorization: Bearer $ALICE_TOKEN" $BASE/api/requests/)
ALICE_LIST_IDS=$(echo "$ALICE_LIST" | python3 -c "import sys,json; items=json.load(sys.stdin); print([i['id'] for i in items])" 2>/dev/null)
ALICE_LIST_OWNERS=$(echo "$ALICE_LIST" | python3 -c "import sys,json; items=json.load(sys.stdin); owners=set(i['owner'] for i in items); print(list(owners))" 2>/dev/null)

check_not_contains "Liste Alice ne contient pas ID de Bob ($BOB_REQ_ID)" "$BOB_REQ_ID" "$ALICE_LIST_IDS"
check_contains "Alice ne voit que son email (alice@test.com)" "alice@test.com" "$ALICE_LIST_OWNERS"
check_not_contains "Alice ne voit pas bob@test.com dans sa liste" "bob@test.com" "$ALICE_LIST_OWNERS"

# GET detail de la demande de Bob par Alice → devrait être 404
HTTP=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ALICE_TOKEN" $BASE/api/requests/$BOB_REQ_ID/)
check "Alice GET demande de Bob → 404" "404" "$HTTP"


# ─── TEST 5 : Gestionnaire voit TOUTES les demandes ────────────────────────────
echo ""
echo -e "${YELLOW}▶ TEST 5 : Gestionnaire voit toutes les demandes${NC}"

MGR_LIST=$(curl -s -H "Authorization: Bearer $MGR_TOKEN" $BASE/api/requests/)
MGR_LIST_IDS=$(echo "$MGR_LIST" | python3 -c "import sys,json; items=json.load(sys.stdin); print([i['id'] for i in items])" 2>/dev/null)

check_contains "Manager voit demande Alice (ID $ALICE_REQ_ID)" "$ALICE_REQ_ID" "$MGR_LIST_IDS"
check_contains "Manager voit demande Bob (ID $BOB_REQ_ID)" "$BOB_REQ_ID" "$MGR_LIST_IDS"

MGR_OWNERS=$(echo "$MGR_LIST" | python3 -c "import sys,json; items=json.load(sys.stdin); owners=set(i['owner'] for i in items); print(list(owners))" 2>/dev/null)
check_contains "Manager voit alice@test.com" "alice@test.com" "$MGR_OWNERS"
check_contains "Manager voit bob@test.com" "bob@test.com" "$MGR_OWNERS"


# ─── TEST 6 : Utilisateur ne peut PAS changer le statut → 403 ─────────────────
echo ""
echo -e "${YELLOW}▶ TEST 6 : Utilisateur interdit de changer le statut → 403${NC}"

RESP=$(curl -s -w "\n%{http_code}" -X PATCH $BASE/api/requests/$ALICE_REQ_ID/status/ \
  -H "Authorization: Bearer $ALICE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"EN_COURS"}')
HTTP=$(echo "$RESP" | tail -1)
BODY=$(echo "$RESP" | head -1)

check "Alice PATCH status → 403" "403" "$HTTP"
check_contains "Message 403 explicite (gestionnaire)" "gestionnaire" "$BODY"


# ─── TEST 7 : Gestionnaire peut changer le statut → 200 ───────────────────────
echo ""
echo -e "${YELLOW}▶ TEST 7 : Gestionnaire peut changer le statut → 200${NC}"

RESP=$(curl -s -w "\n%{http_code}" -X PATCH $BASE/api/requests/$ALICE_REQ_ID/status/ \
  -H "Authorization: Bearer $MGR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"EN_COURS","comment":"Demande prise en charge"}')
HTTP=$(echo "$RESP" | tail -1)
BODY=$(echo "$RESP" | head -1)

check "Manager PATCH status SOUMISE→EN_COURS → 200" "200" "$HTTP"
NEW_STATUS=$(echo "$BODY" | python3 -c "import sys,json; d=json.load(sys.stdin); print(d.get('status',''))" 2>/dev/null)
check_contains "Statut mis à jour → EN_COURS" "EN_COURS" "$NEW_STATUS"


# ─── TEST 8 : Réponses 400 — validation ────────────────────────────────────────
echo ""
echo -e "${YELLOW}▶ TEST 8 : Réponses 400 — validation des données${NC}"

# Titre trop court
RESP=$(curl -s -w "\n%{http_code}" -X POST $BASE/api/requests/ \
  -H "Authorization: Bearer $ALICE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"ab","description":"description ok","type":"MATERIEL"}')
HTTP=$(echo "$RESP" | tail -1)
check "POST demande titre<3 chars → 400" "400" "$HTTP"

# Description vide
RESP=$(curl -s -w "\n%{http_code}" -X POST $BASE/api/requests/ \
  -H "Authorization: Bearer $ALICE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Titre valide","description":"","type":"MATERIEL"}')
HTTP=$(echo "$RESP" | tail -1)
check "POST demande description vide → 400" "400" "$HTTP"

# Type invalide
RESP=$(curl -s -w "\n%{http_code}" -X POST $BASE/api/requests/ \
  -H "Authorization: Bearer $ALICE_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"title":"Titre valide","description":"ok","type":"INVALIDE"}')
HTTP=$(echo "$RESP" | tail -1)
check "POST demande type invalide → 400" "400" "$HTTP"

# Transition de statut invalide (EN_COURS → SOUMISE)
RESP=$(curl -s -w "\n%{http_code}" -X PATCH $BASE/api/requests/$ALICE_REQ_ID/status/ \
  -H "Authorization: Bearer $MGR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"SOUMISE"}')
HTTP=$(echo "$RESP" | tail -1)
BODY=$(echo "$RESP" | head -1)
check "Transition invalide EN_COURS→SOUMISE → 400" "400" "$HTTP"
check_contains "Message transition interdite" "Transition interdite" "$BODY"

# Même statut que l'actuel
RESP=$(curl -s -w "\n%{http_code}" -X PATCH $BASE/api/requests/$ALICE_REQ_ID/status/ \
  -H "Authorization: Bearer $MGR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"EN_COURS"}')
HTTP=$(echo "$RESP" | tail -1)
BODY=$(echo "$RESP" | head -1)
check "Même statut que l'actuel → 400" "400" "$HTTP"
check_contains "Message statut identique" "différent" "$BODY"


# ─── TEST 9 : Réponses 404 ─────────────────────────────────────────────────────
echo ""
echo -e "${YELLOW}▶ TEST 9 : Réponses 404${NC}"

HTTP=$(curl -s -o /dev/null -w "%{http_code}" -H "Authorization: Bearer $ALICE_TOKEN" $BASE/api/requests/99999/)
check "GET demande inexistante → 404" "404" "$HTTP"

HTTP=$(curl -s -o /dev/null -w "%{http_code}" -X PATCH $BASE/api/requests/99999/status/ \
  -H "Authorization: Bearer $MGR_TOKEN" \
  -H "Content-Type: application/json" \
  -d '{"status":"EN_COURS"}')
check "PATCH statut demande inexistante → 404" "404" "$HTTP"


# ─── TEST 10 : Absence d'infos sensibles dans les réponses d'erreur ─────────────
echo ""
echo -e "${YELLOW}▶ TEST 10 : Absence d'informations sensibles dans les erreurs${NC}"

# 401 ne doit pas exposer de token ou de stacktrace
RESP=$(curl -s http://localhost:8000/api/requests/)
check_not_contains "401 ne contient pas 'traceback'" "Traceback" "$RESP"
check_not_contains "401 ne contient pas 'password'" "password" "$RESP"
check_not_contains "401 ne contient pas 'SECRET'" "SECRET_KEY" "$RESP"

# 403 ne doit pas contenir de stacktrace
RESP=$(curl -s -X PATCH $BASE/api/requests/$ALICE_REQ_ID/status/ \
  -H "Authorization: Bearer $ALICE_TOKEN" \
  -H "Content-Type: application/json" -d '{"status":"EN_COURS"}')
check_not_contains "403 ne contient pas de Traceback" "Traceback" "$RESP"


# ─── TEST 11 : Logout ──────────────────────────────────────────────────────────
echo ""
echo -e "${YELLOW}▶ TEST 11 : Logout avec token valide → 200${NC}"

RESP=$(curl -s -w "\n%{http_code}" -X POST $BASE/api/auth/logout/ -H "Authorization: Bearer $ALICE_TOKEN")
HTTP=$(echo "$RESP" | tail -1)
BODY=$(echo "$RESP" | head -1)
check "POST /api/auth/logout/ avec token → 200" "200" "$HTTP"
check_contains "Message logout réussi" "Logout" "$BODY"


# ─── RÉSUMÉ ────────────────────────────────────────────────────────────────────
echo ""
echo "══════════════════════════════════════════════"
TOTAL=$((PASS + FAIL))
if [[ $FAIL -eq 0 ]]; then
  echo -e "${GREEN}  ✔ TOUS LES TESTS PASSÉS : $PASS/$TOTAL${NC}"
else
  echo -e "${RED}  ✘ RÉSULTAT : $PASS/$TOTAL passés, $FAIL ÉCHEC(S)${NC}"
fi
echo "══════════════════════════════════════════════"
echo ""

exit $FAIL
