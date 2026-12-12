#!/usr/bin/env bash
# Replace moderation.py with the MiniMax-then-DeepSeek reviewer.
#
# Run as root on the existing host:
#   DEEPSEEK_KEY_FILE=/tmp/k bash deploy-moderation.sh REVISION MODERATION_SHA256
#
# REVISION is the commit holding the new moderation.py; MODERATION_SHA256 pins
# its exact bytes. DEEPSEEK_KEY_FILE is optional and only read when the key is
# not configured yet; the file is overwritten before the script exits.
#
# The key never belongs in the repository. This script only ever writes it to
# the root-owned systemd environment file.
set -Eeuo pipefail

revision=${1:?Source revision required}
expected_sha=${2:?moderation.py SHA-256 required}
[[ "$revision" =~ ^[a-f0-9]{40}$ && "$expected_sha" =~ ^[a-f0-9]{64}$ ]]
test "$(id -u)" = 0

api_root=/opt/zhaozhilong-api
env_file=/etc/zhaozhilong-coursework.env
service=zhaozhilong-api
backup_dir="/opt/zhaozhilong-deploy/backups/$(date -u +%Y%m%dT%H%M%SZ)-moderation"
stage_dir=$(mktemp -d)
rollback_needed=0

cleanup() {
  code=$?
  if [[ $rollback_needed = 1 ]]; then
    echo 'Deployment failed; restoring the previous moderation.py' >&2
    cp -a "$backup_dir/moderation.py" "$api_root/moderation.py" || code=1
    systemctl restart "$service" || code=1
  fi
  rm -rf "$stage_dir"
  exit "$code"
}
trap cleanup EXIT

echo "== fetch moderation.py at $revision =="
curl -fsSL --connect-timeout 20 --max-time 120 --retry 2 \
  "https://raw.githubusercontent.com/Long19950304/Long19950304.github.io/$revision/server/api/moderation.py" \
  -o "$stage_dir/moderation.py"
echo "$expected_sha  $stage_dir/moderation.py" | sha256sum -c -
python3 -c "import ast; ast.parse(open('$stage_dir/moderation.py').read())"
grep -q '_deepseek' "$stage_dir/moderation.py"
grep -q 'DEEPSEEK_MODERATION_KEY' "$stage_dir/moderation.py"

echo '== configure the fallback key =='
if grep -q '^DEEPSEEK_MODERATION_KEY=..*' "$env_file" 2>/dev/null; then
  echo 'DEEPSEEK_MODERATION_KEY already present; leaving it alone'
else
  key_file=${DEEPSEEK_KEY_FILE:-}
  if [[ -z "$key_file" || ! -s "$key_file" ]]; then
    echo 'No DEEPSEEK_KEY_FILE supplied; deploying the code without the fallback key' >&2
  else
    key=$(tr -d '\r\n' < "$key_file")
    : > "$key_file"
    [[ ${#key} -ge 20 ]]
    backup_env="$backup_dir/env-before-key"
    install -d -m 0700 "$backup_dir"
    cp -a "$env_file" "$backup_env"
    chmod 0600 "$backup_env"
    printf 'DEEPSEEK_MODERATION_KEY=%s\n' "$key" >> "$env_file"
    unset key
    echo 'DEEPSEEK_MODERATION_KEY added to the environment file'
  fi
fi

echo '== back up and install =='
install -d -m 0700 "$backup_dir"
cp -a "$api_root/moderation.py" "$backup_dir/moderation.py"
install -o zhaozhilong -g zhaozhilong -m 0644 "$stage_dir/moderation.py" "$api_root/moderation.py"
rollback_needed=1
systemctl restart "$service"
for attempt in {1..20}; do
  curl -fsS --max-time 3 "http://127.0.0.1:8080/api/v1/health" > /dev/null 2>&1 && break
  sleep 1
done
systemctl is-active "$service"
curl -fsS --max-time 5 "http://127.0.0.1:8080/api/v1/health"
echo

echo '== which reviewers are configured and answering =='
cd "$api_root"
# The service reads the keys from its systemd environment file, not from the
# shell running this script, so load the same file before probing providers.
python3 - "$env_file" <<'PY'
import json, os, sys
import moderation

with open(sys.argv[1]) as handle:
    for line in handle:
        line = line.strip()
        if not line or line.startswith('#') or '=' not in line:
            continue
        name, value = line.split('=', 1)
        os.environ.setdefault(name.strip(), value.strip())

sample = 'This is a friendly, on-topic comment about the student work.'
used = []
for label, call in (('minimax', moderation._minimax), ('deepseek', moderation._deepseek)):
    if not os.environ.get(label.upper() + '_MODERATION_KEY'):
        print(f'{label}: no key configured')
        continue
    decision = call(sample, moderation.SYSTEM)
    shown = {True: 'ACCEPT', False: 'REJECT', None: 'no usable answer'}[decision]
    print(f'{label}: {shown}')
    if decision is not None:
        used.append(label)
if not used:
    print('no reviewer answered; new comments would be refused', file=sys.stderr)
    sys.exit(1)
PY

echo '== a real comment must pass review and be removable =='
python3 - <<'PY'
import http.client, json
visitor = 'v' * 32
def call(method, path, body=None):
    connection = http.client.HTTPConnection('127.0.0.1', 8080, timeout=25)
    headers = {'Cookie': 'visitor_id=' + visitor, 'Content-Type': 'application/json',
               'Origin': 'https://www.zhaozhilong.com'}
    connection.request(method, path, json.dumps(body) if body is not None else None, headers)
    response = connection.getresponse()
    payload = json.loads(response.read())
    status = response.status
    connection.close()
    return status, payload

created = None
try:
    # A plain, on-topic comment. Text that talks about the reviewer itself is
    # correctly refused as an attempt to steer the decision.
    status, posted = call('POST', '/api/v1/games/game-31/comments',
                          {'text': '这个作品很有意思，玩起来很顺手，学到了新的方法。'})
    assert status == 201, (status, posted)
    created = posted['comment']['id']
    print('comment accepted by review and published as id', created)
finally:
    if created is not None:
        status, removed = call('DELETE', f'/api/v1/games/game-31/comments/{created}')
        assert status == 200 and removed['ok'] is True, (status, removed)
        print('temporary comment removed again')

status, listing = call('GET', '/api/v1/games/game-31/comments')
assert status == 200
assert all(c['id'] != created for c in listing['comments'])
print('game-31 is back to', len(listing['comments']), 'comment(s)')
PY

rollback_needed=0
echo '== DEPLOY OK =='
printf 'Backup retained at %s\n' "$backup_dir"
