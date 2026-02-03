#!/usr/bin/env bash
set -euo pipefail

BASE_URL="${BASE_URL:-http://localhost:3333}"

echo "== Criar link"
http POST "$BASE_URL/links" originalUrl="https://example.com" customCode="ex1234"

echo "== Criar link aleatório"
http POST "$BASE_URL/links" originalUrl="https://example.org"

echo "== Listar links"
http GET "$BASE_URL/links" limit==10 offset==0

echo "== Obter link (incrementa acesso)"
http GET "$BASE_URL/links/ex1234"

echo "== Incrementar acesso manualmente"
http POST "$BASE_URL/links/ex1234/access"

echo "== Exportar CSV"
http GET "$BASE_URL/links/export"

echo "== Redirecionar"
http --follow GET "$BASE_URL/ex1234"

echo "== Deletar link"
http DELETE "$BASE_URL/links/ex1234"

