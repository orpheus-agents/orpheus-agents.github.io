#!/usr/bin/env bash
# Run only against a disposable cluster, without the caller's kubeconfig or credentials.
set -euo pipefail
tmp=$(mktemp -d)
cluster="orpheus-docs-$$-${RANDOM}"
export KUBECONFIG="$tmp/kubeconfig"
cleanup() {
  if [[ -n ${forward_pid:-} ]]; then
    kill "$forward_pid" 2>/dev/null || true
    wait "$forward_pid" 2>/dev/null || true
  fi
  kind delete cluster --name "$cluster"
  rm -rf "$tmp"
}
trap cleanup EXIT
kind create cluster --name "$cluster" --wait 120s \
  --image kindest/node:v1.34.11@sha256:44e222ee2132dab25ff87301682f89eb82c7880ea3a1bf543bfe9708fd08d67d
kubectl create namespace orpheus
k() { kubectl -n orpheus "$@"; }

# Copy only distribution files. Never read a developer's .env, TOML or workflow.
src=examples/quickstart
mkdir -p "$tmp/kubernetes/bot"
cp "$src"/{init.py,orpheus.toml.example,workflow.md.example} "$tmp/"
cp "$src"/kubernetes/{.env.example,*.yaml} "$tmp/kubernetes/"
cp "$src"/kubernetes/bot/*.yaml "$tmp/kubernetes/bot/"
mkdir -p "$tmp/telegram/workflows"
cp examples/telegram/kubernetes/{.env.example,*.yaml} "$tmp/telegram/"
cp examples/telegram/assistant.md.example "$tmp/telegram/workflows/assistant.md"
cd "$tmp"
python3 init.py --kubernetes
cd kubernetes
python3 - <<'PY'
from pathlib import Path
p = Path('.env')
p.write_text(p.read_text().replace('DATABASE_URL=\n', 'DATABASE_URL=postgres://postgres:fixture@pg:5432/postgres?sslmode=disable\n')
    .replace('AGENTBOX_API_KEY=\n', 'AGENTBOX_API_KEY=fixture\n')
    .replace('MATTERMOST_BOT_TOKEN=\n', 'MATTERMOST_BOT_TOKEN=fixture\n'))
PY
images=$(awk '/^ *image: / {print $2}' *.yaml bot/*.yaml ../telegram/*.yaml | sort -u)
for image in postgres:16 $images; do
  docker image inspect "$image" >/dev/null 2>&1 || docker pull "$image"
  kind load docker-image --name "$cluster" "$image"
done

# PostgreSQL is a test fixture, outside the installation manifests.
k run pg --image=postgres:16 --env=POSTGRES_PASSWORD=fixture --port=5432
k expose pod pg --port=5432
# A local PostgreSQL probe can pass before DNS and service routing converge.
k run pg-client --image=postgres:16 --restart=Never --env=PGPASSWORD=fixture --env=PGCONNECT_TIMEOUT=3 \
  --command -- sh -ec '
    for i in $(seq 1 30); do
      if psql -h pg -U postgres -d postgres -c "SELECT 1"; then exit 0; fi
      sleep 1
    done
    exit 1'
k wait --for=jsonpath='{.status.phase}'=Succeeded pod/pg-client --timeout=150s || { k logs pg-client; exit 1; }
k create secret generic orpheus --from-env-file=.env
start_core() {
  k create -f migrate.yaml
  k wait --for=condition=complete job/orpheus-migrate --timeout=90s || { k logs job/orpheus-migrate; exit 1; }
  k apply -k .
  for name in api worker web; do
    k rollout status "deployment/orpheus-$name" --timeout=120s || { k get pods; k logs "deployment/orpheus-$name"; exit 1; }
  done
}
start_core

# Use the actual connector image, Secret references and mounted workflow, without contacting Mattermost.
cat >>bot/kustomization.yaml <<'YAML'
replicas:
  - name: orpheus-mattermost
    count: 0
YAML
k apply -k bot
k get deployment orpheus-mattermost -o json | python3 -c '
import json, sys
pod = json.load(sys.stdin)["spec"]["template"]["spec"]
container = pod["containers"][0]
container["args"] = ["validate"]
del container["livenessProbe"], container["readinessProbe"]
pod["restartPolicy"] = "Never"
json.dump({"apiVersion":"batch/v1", "kind":"Job", "metadata":{"name":"orpheus-mattermost"},
           "spec":{"backoffLimit":0, "template":{"spec":pod}}}, sys.stdout)
' | k create -f -
k wait --for=condition=complete job/orpheus-mattermost --timeout=60s || { k logs job/orpheus-mattermost; exit 1; }
k logs job/orpheus-mattermost

# Telegram uses a separate database. Exercise both migrations and a workflow update
# with the poller scaled to zero. Telegram validation requires a real bot token.
k exec pg -- psql -v ON_ERROR_STOP=1 -U postgres -c "CREATE USER telegram PASSWORD 'fixture'" \
  -c 'CREATE DATABASE telegram OWNER telegram'
(
  cd ../telegram
  sed -e 's|^DATABASE_URL=$|DATABASE_URL=postgres://telegram:fixture@pg:5432/telegram?sslmode=disable|' \
    -e 's/^ORPHEUS_API_KEY=$/ORPHEUS_API_KEY=fixture/' \
    -e 's/^TELEGRAM_BOT_TOKEN=$/TELEGRAM_BOT_TOKEN=fixture/' .env.example >.env
  k create secret generic orpheus-telegram --from-env-file=.env
  k create -f migrate.yaml
  k wait --for=condition=complete job/orpheus-telegram-migrate --timeout=90s || { k logs job/orpheus-telegram-migrate; exit 1; }
  k exec pg -- psql -v ON_ERROR_STOP=1 -U postgres -d telegram -c 'SELECT 1 FROM dialogs LIMIT 1'
  cat >>kustomization.yaml <<'YAML'
replicas:
  - name: orpheus-telegram
    count: 0
YAML
  workflow_config() {
    k get deployment orpheus-telegram -o jsonpath='{.spec.template.spec.volumes[0].configMap.name}'
  }
  k apply -k .
  original=$(workflow_config)
  echo 'Use concise answers.' >>workflows/assistant.md
  k apply -k .
  current=$(workflow_config)
  [[ "$original" != "$current" ]]
  k get configmap "$current" -o jsonpath='{.data.assistant\.md}' | grep -q 'Use concise answers.'
)

# Exercise the documented maintenance sequence before verifying Web.
k scale deployment orpheus-mattermost orpheus-web orpheus-worker orpheus-api --replicas=0
k wait --for=delete pod -l 'app in (orpheus-api,orpheus-worker,orpheus-web)' --timeout=90s
k create secret generic orpheus --from-env-file=.env --dry-run=client -o yaml | k replace -f -
k delete job orpheus-migrate
start_core
kubectl -n orpheus port-forward service/orpheus-web :8080 --address 127.0.0.1 > "$tmp/forward" &
forward_pid=$!
for i in {1..30}; do
  grep -q 'Forwarding from' "$tmp/forward" && break
  sleep 1
done
port=$(sed -n 's/^Forwarding from 127.0.0.1:\([0-9]*\) .*/\1/p' "$tmp/forward")
url="http://127.0.0.1:${port:?port-forward failed}"
curl -fsS "$url/" >/dev/null
curl -fsS "$url/api/v1/sessions" | python3 -c 'import json,sys; assert json.load(sys.stdin)["items"] == []'
k get pods
echo "Kubernetes quick start passed"
