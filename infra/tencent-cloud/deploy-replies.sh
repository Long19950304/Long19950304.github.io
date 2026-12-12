#!/usr/bin/env bash
# Install the API that supports comment replies and per-comment likes.
#
# Run as root on the existing host:
#   bash deploy-replies.sh
#
# The script never resets the database. It verifies the source revision,
# backs up the application and a consistent copy of SQLite, then refuses to
# finish unless every existing like and comment count is byte-identical to the
# snapshot taken before the migration. Any failure restores app.py.
set -Eeuo pipefail

api_root=/opt/zhaozhilong-api
state_root=/var/lib/zhaozhilong
service=zhaozhilong-api
repository=Long19950304/Long19950304.github.io
revision=b56739665e77e4e0ff7036c29603aae26f46e78e
app_sha256=0172411ed3edcc486d4f76f4b57709423f92698aaa939972422e7f8c9044d92a
database="$state_root/likes.sqlite3"
backup_dir="/opt/zhaozhilong-deploy/backups/$(date -u +%Y%m%dT%H%M%SZ)-replies"
stage_dir=$(mktemp -d)
rollback_needed=0

cleanup() {
  code=$?
  if [[ $rollback_needed = 1 ]]; then
    echo 'Deployment failed; restoring the previous app.py' >&2
    cp -a "$backup_dir/app.py" "$api_root/app.py" || code=1
    systemctl restart "$service" || code=1
  fi
  rm -rf "$stage_dir"
  exit "$code"
}
trap cleanup EXIT

[[ $revision =~ ^[a-f0-9]{40}$ ]]
test "$(id -u)" = 0

echo "== counts before the change =="
curl -fsS --max-time 10 "http://127.0.0.1:8080/api/v1/games/comments" > "$stage_dir/before-comments.json"
curl -fsS --max-time 10 "http://127.0.0.1:8080/api/v1/games/likes" > "$stage_dir/before-likes.json"
python3 - "$stage_dir/before-comments.json" "$stage_dir/before-likes.json" <<'PY'
import json, sys
comments = json.load(open(sys.argv[1]))['comments']
likes = json.load(open(sys.argv[2]))['likes']
print('works with comments:', len(comments), '| total comments:', sum(comments.values()))
print('works with likes:', len(likes), '| total likes:', sum(likes.values()))
for work in ('game-31', 'game-32', 'game-33'):
    print(f'  {work}: comments={comments.get(work, 0)} likes={likes.get(work, 0)}')
PY

echo "== fetch app.py at $revision =="
curl -fsSL --connect-timeout 20 --max-time 120 --retry 2 \
  "https://raw.githubusercontent.com/$repository/$revision/server/api/app.py" -o "$stage_dir/app.py"
echo "$app_sha256  $stage_dir/app.py" | sha256sum -c -
python3 -c "import ast, sys; ast.parse(open('$stage_dir/app.py').read())"
grep -q comment_likes "$stage_dir/app.py"
grep -q parent_id "$stage_dir/app.py"

echo '== back up the application and the database =='
install -d -m 0700 "$backup_dir"
cp -a "$api_root/app.py" "$backup_dir/app.py"
# A plain copy of a live WAL database can miss committed rows, and the sqlite3
# CLI is not installed on this host. sqlite3.Connection.backup() takes the same
# consistent snapshot, and Python already ships on the server.
python3 - "$database" "$backup_dir/likes.sqlite3" <<'PY'
import sqlite3, sys
source = sqlite3.connect(f'file:{sys.argv[1]}?mode=ro', uri=True)
target = sqlite3.connect(sys.argv[2])
source.backup(target)
target.close()
source.close()
PY
echo "database backup: $(stat -c '%s' "$backup_dir/likes.sqlite3") bytes"

echo '== install and restart =='
install -o zhaozhilong -g zhaozhilong -m 0644 "$stage_dir/app.py" "$api_root/app.py"
rollback_needed=1
systemctl restart "$service"
for attempt in {1..20}; do
  curl -fsS --max-time 3 "http://127.0.0.1:8080/api/v1/health" > /dev/null 2>&1 && break
  sleep 1
done
systemctl is-active "$service"
curl -fsS --max-time 5 "http://127.0.0.1:8080/api/v1/health"
echo

echo '== migration: new columns added in place, existing rows untouched =='
python3 - "$database" "$backup_dir/likes.sqlite3" <<'PY'
import sqlite3, sys
current = sqlite3.connect(sys.argv[1])
previous = sqlite3.connect(sys.argv[2])
columns = {row[1] for row in current.execute('PRAGMA table_info(comments)')}
assert 'parent_id' in columns, 'parent_id column missing'
print('comments columns:', ', '.join(sorted(columns)))
tables = {row[0] for row in current.execute("SELECT name FROM sqlite_master WHERE type='table'")}
assert 'comment_likes' in tables, 'comment_likes table missing'
for table in ('likes', 'comments'):
    before = previous.execute(f'SELECT * FROM {table} ORDER BY rowid').fetchall()
    after = current.execute(f'SELECT rowid, * FROM {table} ORDER BY rowid').fetchall()
    kept = [row[0] for row in after]
    lost = [row[0] for row in previous.execute(f'SELECT rowid FROM {table} ORDER BY rowid') if row[0] not in kept]
    assert not lost, f'{table} lost rows: {lost}'
    print(table, 'rows preserved:', len(before))
assert current.execute('PRAGMA integrity_check').fetchone()[0] == 'ok'
print('integrity check: ok')
PY

echo '== counts must be identical to the snapshot =='
curl -fsS --max-time 10 "http://127.0.0.1:8080/api/v1/games/comments" > "$stage_dir/after-comments.json"
curl -fsS --max-time 10 "http://127.0.0.1:8080/api/v1/games/likes" > "$stage_dir/after-likes.json"
python3 - "$stage_dir" <<'PY'
import json, sys, os
stage = sys.argv[1]
def load(name, key):
    return dict(json.load(open(os.path.join(stage, name)))[key])
before_comments = load('before-comments.json', 'comments')
before_likes = load('before-likes.json', 'likes')
after_comments = load('after-comments.json', 'comments')
after_likes = load('after-likes.json', 'likes')
assert after_comments == before_comments, f'comment counts changed: {before_comments} -> {after_comments}'
assert after_likes == before_likes, f'like counts changed: {before_likes} -> {after_likes}'
print('identical:', sum(after_comments.values()), 'comments,', sum(after_likes.values()), 'likes')
for work in ('game-31', 'game-32', 'game-33'):
    print(f'  {work}: comments={after_comments.get(work, 0)} likes={after_likes.get(work, 0)}')
PY

echo '== reply and comment-like round trip on a real comment =='
python3 - <<'PY'
import http.client, json
visitor = 'z' * 32
def call(method, path, body=None):
    connection = http.client.HTTPConnection('127.0.0.1', 8080, timeout=15)
    headers = {'Cookie': 'visitor_id=' + visitor, 'Content-Type': 'application/json',
               'Origin': 'https://www.zhaozhilong.com'}
    connection.request(method, path, json.dumps(body) if body is not None else None, headers)
    response = connection.getresponse()
    payload = json.loads(response.read())
    status = response.status
    connection.close()
    return status, payload
status, listing = call('GET', '/api/v1/games/game-31/comments')
assert status == 200, status
assert listing['comments'], 'game-31 has no comment to reply to'
comment = listing['comments'][0]
assert 'parent_id' in comment and 'likes' in comment, comment
print('game-31 comment', comment['id'], '-> likes:', comment['likes'], 'parent_id:', comment['parent_id'])
status, liked = call('POST', f"/api/v1/games/game-31/comments/{comment['id']}/like", {})
assert status == 200 and liked['liked'] is True, (status, liked)
status, again = call('POST', f"/api/v1/games/game-31/comments/{comment['id']}/like", {})
assert again['likes'] == liked['likes'], 'liking twice must not count twice'
print('like ->', liked['likes'], '| repeat is idempotent ->', again['likes'])
status, unliked = call('DELETE', f"/api/v1/games/game-31/comments/{comment['id']}/like", {})
assert status == 200 and unliked['liked'] is False, (status, unliked)
assert unliked['likes'] == comment['likes'], 'temporary like was not rolled back'
print('unlike ->', unliked['likes'], '(back to the original count)')
PY

rollback_needed=0
echo "== DEPLOY OK =="
printf 'Backup retained at %s\n' "$backup_dir"
