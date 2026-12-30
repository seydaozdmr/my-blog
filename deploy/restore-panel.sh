#!/usr/bin/env bash
# Run in the CrownPro release directory before rolling back to the pre-panel release.
set -Eeuo pipefail
umask 077
config=/opt/hksbase/Caddyfile
caddy=hksbase-caddy-1
backup="$config.before-panel-rollback-$(date +%s)"
cp -p "$config" "$backup"
candidate=$(mktemp)
trap 'rm -f "$candidate"' EXIT
python3 - "$backup" > "$candidate" <<'END'
from pathlib import Path
import sys
original = Path(sys.argv[1]).read_bytes()
panel = Path('deploy/Caddyfile').read_bytes()
previous = Path('deploy/Caddyfile.v2').read_bytes()
if original.count(panel) != 1 or original.count(b'# CrownPro') != 1:
    raise SystemExit('Unexpected CrownPro config')
sys.stdout.buffer.write(original.replace(panel, previous, 1))
END
docker exec -i "$caddy" caddy validate --adapter caddyfile --config /dev/stdin < "$candidate"
cmp "$config" "$backup"
restore() {
  trap - ERR
  cat "$backup" > "$config"
  docker exec "$caddy" caddy reload --config /etc/caddy/Caddyfile
  exit 1
}
trap restore ERR
cat "$candidate" > "$config"
docker exec "$caddy" caddy reload --config /etc/caddy/Caddyfile
