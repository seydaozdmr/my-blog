#!/usr/bin/env bash
# Invoked by yerel-deploy.sh crownpro in the immutable release directory.
set -euo pipefail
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
status=$(docker exec "$cms" node --input-type=module -e '
  const r = await fetch("http://127.0.0.1:8787/api/v1/sites/crownpro", { signal: AbortSignal.timeout(5000), redirect: "manual" })
  console.log(r.status)')
if [ "$status" != 200 ] && [ "$status" != 404 ]; then
  echo "CMS unavailable ($status), keeping the existing container"
  exit 1
fi
if [ "$status" = 404 ]; then
  if [ -n "$old" ]; then echo "Missing CMS site, refusing to replace existing content"; exit 1; fi
  docker exec "$cms" node server.mjs backup "/data/before-crownpro-$(date +%s).sqlite"
  docker run --rm --network none "$image" cat seed.json |
    docker exec -i "$cms" node --input-type=module -e "$(cat deploy/import.mjs)"
fi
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
if ! grep -Fxq '# CrownPro' "$config"; then
  ! grep -q 'antalyaagacbudama[.]com' "$config" || { echo "Domain already configured"; rollback; }
  backup="$config.before-crownpro-$(date +%s)"
  cp -p "$config" "$backup"
  cat "$backup" deploy/Caddyfile | docker exec -i "$caddy" caddy validate --adapter caddyfile --config -
  cmp "$config" "$backup"
  changed=1
  cat deploy/Caddyfile >> "$config"
  docker exec "$caddy" caddy reload --config /etc/caddy/Caddyfile
fi
docker exec "$caddy" wget -q -O /dev/null http://crownpro-web:3000/api/health
echo "LIVE $image"
