#!/usr/bin/env bash
# Invoked by yerel-deploy.sh crownpro in the immutable release directory.
set -Eeuo pipefail
umask 077
image=$1
[[ $image =~ ^crownpro:[0-9a-f]{12}$ ]]
export CROWN_IMAGE=$image
docker compose config -q
cms=cms-core-cms-1
caddy=hksbase-caddy-1
config=/opt/hksbase/Caddyfile
prev=$(docker inspect crownpro-web-1 --format '{{index .Config.Labels "com.docker.compose.project.working_dir"}}' 2>/dev/null || true)
old=$(docker inspect crownpro-web-1 --format '{{.Config.Image}}' 2>/dev/null || true)
if [ -n "$old" ]; then
  test -n "$prev"
  test -r "$prev/compose.yml"
  docker image inspect "$old" >/dev/null
  CROWN_IMAGE=$old docker compose -f "$prev/compose.yml" config -q
fi
docker run --rm --network none -v /opt/site-cms/production/crown-key:/run/key:ro "$image" node -e '
  if(require("fs").readFileSync("/run/key","utf8").trim().length < 32) process.exit(1)'
status=$(docker exec "$cms" node --input-type=module -e '
  const r = await fetch("http://127.0.0.1:8787/api/v1/sites/crownpro", { signal: AbortSignal.timeout(5000), redirect: "manual" })
  const content = r.status === 200 ? (await r.json()).content : null
  const ready = content && ["tr","en","ru"].every(lang =>
    ["ui","blog","journal"].every(group => Array.isArray(content[group+"-"+lang])) &&
    content["journal-"+lang][0]?.filters)
  console.log(r.status === 200 && !ready ? 299 : r.status)')
if [ "$status" != 200 ] && [ "$status" != 299 ] && [ "$status" != 404 ]; then
  echo "CMS unavailable ($status), keeping the existing container"
  exit 1
fi
if [ "$status" != 200 ]; then
  if [ "$status" = 404 ] && [ -n "$old" ]; then echo "Missing CMS site, refusing to replace existing content"; exit 1; fi
  docker exec "$cms" node server.mjs backup "/data/before-crownpro-$(date +%s).sqlite"
  docker run --rm --network none "$image" cat seed.json |
    docker exec -i "$cms" node --input-type=module -e "$(cat deploy/import.mjs)"
fi
# Require the tenant-aware CMS before exposing the same-origin panel.
docker exec "$cms" node --input-type=module -e '
  import { get } from "node:http"
  get("http://127.0.0.1:8787/admin/", {headers:{host:"antalyaagacbudama.com"},signal:AbortSignal.timeout(5000)}, async res => {
    let html = ""
    for await (const chunk of res) html += chunk
    if (res.statusCode !== 200 || !html.includes("<title>CrownPro")) process.exit(1)
  })'
changed=0
rollback() {
  trap - ERR
  set +e
  if [ "$changed" = 1 ]; then
    cat "$backup" > "$config"
    docker exec "$caddy" caddy reload --config /etc/caddy/Caddyfile
  fi
  if [ -n "$old" ]; then
    CROWN_IMAGE=$old docker compose -f "$prev/compose.yml" up -d --wait --pull never
  else
    docker compose down
  fi
  exit 1
}
trap rollback ERR
docker compose up -d --no-build --pull never --wait --wait-timeout 150
docker compose exec -T web node --input-type=module < deploy/smoke.mjs
backup="$config.before-crownpro-$(date +%s)"
cp -p "$config" "$backup"
candidate=$(mktemp)
trap 'rm -f "$candidate"' EXIT
python3 - "$backup" > "$candidate" <<'END'
from pathlib import Path
import sys
original = Path(sys.argv[1]).read_bytes()
previous = [Path('deploy/Caddyfile.' + version).read_bytes() for version in ('v1', 'v2')]
matches = [block for block in previous if original.count(block) == 1]
new = Path('deploy/Caddyfile').read_bytes()
if original.count(new) == 1:
    result = original
elif len(matches) == 1:
    result = original.replace(matches[0],new,1)
elif b'antalyaagacbudama.com' not in original and b'# CrownPro' not in original:
    result = original + new
else:
    raise SystemExit('Unexpected CrownPro config')
sys.stdout.buffer.write(result)
END
if ! cmp -s "$candidate" "$backup"; then
  docker exec -i "$caddy" caddy validate --adapter caddyfile --config /dev/stdin < "$candidate"
  cmp "$config" "$backup"
  changed=1
  cat "$candidate" > "$config"
  docker exec "$caddy" caddy reload --config /etc/caddy/Caddyfile
fi
docker exec "$caddy" wget -q -O /dev/null http://crownpro-web:3000/api/health
echo "LIVE $image"
