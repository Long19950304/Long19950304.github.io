"""Integration checks use a temporary database and a real local HTTP server."""
import http.client
import json
import tempfile
import threading
import unittest
from concurrent.futures import ThreadPoolExecutor
from unittest.mock import patch
from pathlib import Path

import app


class SiteViewsAPI(unittest.TestCase):
    def setUp(self):
        self.temp = tempfile.TemporaryDirectory()
        self.db_patch = patch.object(app, 'DB_PATH', str(Path(self.temp.name) / 'visits.sqlite3'))
        self.db_patch.start()
        self.base_patch = patch.object(app, 'VISIT_INITIAL_BASE', 731)
        self.base_patch.start()
        app.db().close()
        self.server = app.ThreadingHTTPServer(('127.0.0.1', 0), app.Handler)
        self.thread = threading.Thread(target=self.server.serve_forever, daemon=True)
        self.thread.start()

    def tearDown(self):
        self.server.shutdown(); self.server.server_close(); self.thread.join()
        self.base_patch.stop(); self.db_patch.stop(); self.temp.cleanup()

    def request(self, event_id=None, method='POST', origin=None):
        con = http.client.HTTPConnection(*self.server.server_address)
        body = json.dumps({'event_id': event_id}) if method == 'POST' else None
        headers = {'Content-Type': 'application/json'}
        if origin: headers['Origin'] = origin
        con.request(method, '/api/v1/site/views', body, headers)
        response = con.getresponse()
        result = response.status, json.loads(response.read())
        con.close()
        return result

    def test_count_persists_and_initial_base_is_never_reapplied(self):
        self.assertEqual(self.request(method='GET')[1]['total'], 731)
        status, first = self.request('a' * 32)
        self.assertEqual((status, first['initial_base'], first['observed'], first['total']), (200, 731, 1, 732))
        self.assertEqual(self.request('a' * 32)[1], first)
        self.assertEqual(self.request(method='GET')[1], first)
        with patch.object(app, 'VISIT_INITIAL_BASE', 999):
            app.db().close()
            self.assertEqual(self.request(method='GET')[1], first)
        self.assertEqual(self.request('b' * 32)[1]['total'], 733)

    def test_parallel_views_and_retries_do_not_lose_or_duplicate_counts(self):
        ids = [f'{number:032x}' for number in range(12)]
        with ThreadPoolExecutor(max_workers=4) as pool:
            results = list(pool.map(self.request, ids + ids))
        self.assertTrue(all(status == 200 for status, _ in results))
        self.assertEqual(self.request(method='GET')[1]['observed'], 12)

    def test_invalid_input_and_foreign_origin_cannot_increment(self):
        for event in [None, '', 123, [], 'x' * 81, '<script>bad</script>']:
            self.assertEqual(self.request(event)[0], 400)
        self.assertEqual(self.request('c' * 32, origin='https://other.example')[0], 403)
        self.assertEqual(self.request('c' * 32, method='DELETE')[0], 404)
        self.assertEqual(self.request(method='GET')[1]['observed'], 0)

    def test_receipt_cleanup_keeps_aggregate_and_existing_showcase_rows(self):
        with app.db() as con:
            con.execute('INSERT INTO likes(game_id,visitor_id) VALUES (?,?)', ('kept', 'visitor'))
            con.execute('INSERT INTO view_receipts VALUES (?,?)', ('old' * 10, 1))
        self.request('d' * 32)
        with app.db() as con:
            self.assertEqual(con.execute('SELECT COUNT(*) FROM likes').fetchone()[0], 1)
            self.assertEqual(con.execute('SELECT COUNT(*) FROM view_receipts').fetchone()[0], 1)
        self.assertEqual(self.request(method='GET')[1]['observed'], 1)


class ShowcaseAPI(unittest.TestCase):
    @classmethod
    def setUpClass(cls):
        cls.temp = tempfile.TemporaryDirectory()
        app.DB_PATH = str(Path(cls.temp.name) / 'test.sqlite3')
        app.ORIGIN = 'https://www.example.com'
        cls.patches = [
            patch.object(app, 'review', return_value=(200, 'approved')),
            patch.object(app, 'PUBLIC_WORKS', dict.fromkeys(['one','two','validation','likes-test','saved-like','hourly-like','another-game',
                'test-video','pages','other'] + [f'review-{i}' for i in range(27)], 'game')),
        ]
        for p in cls.patches: p.start()
        app.db().close()
        cls.server = app.ThreadingHTTPServer(('127.0.0.1', 0), app.Handler)
        cls.thread = threading.Thread(target=cls.server.serve_forever, daemon=True)
        cls.thread.start()

    @classmethod
    def tearDownClass(cls):
        cls.server.shutdown()
        cls.server.server_close()
        cls.thread.join()
        for p in reversed(cls.patches): p.stop()
        cls.temp.cleanup()

    def test_merged_games_keep_old_threads_and_deduplicate_likes(self):
        visitor, other = 'z' * 32, 'y' * 32
        with (patch.dict(app.WORK_MERGES, {'archived-test': 'combined-test'}),
              patch.dict(app.PUBLIC_WORKS, {'archived-test':'game', 'combined-test':'game'})):
            db = app.db()
            try:
                db.executemany('INSERT INTO likes(game_id,visitor_id) VALUES (?,?)',
                               [('archived-test', visitor), ('combined-test', visitor), ('combined-test', other)])
                parent = db.execute("INSERT INTO comments(game_id,visitor_id,author,body,created_at,client_hash) VALUES (?,?,?,?,?,?)",
                                    ('archived-test', other, '', 'Older version', 1, 'old')).lastrowid
                child = db.execute("INSERT INTO comments(game_id,visitor_id,author,body,created_at,client_hash,parent_id) VALUES (?,?,?,?,?,?,?)",
                                   ('combined-test', visitor, '', 'New version', 2, 'new', parent)).lastrowid
                db.commit()
                self.assertEqual(self.request('GET', 'likes', visitor=visitor)[1]['likes']['combined-test'], 2)
                self.assertEqual(self.request('GET', 'comments', visitor=visitor)[1]['comments']['combined-test'], 2)
                for card in ('combined-test', 'archived-test'):
                    status, payload = self.request('GET', card+'/comments', visitor=visitor)
                    self.assertEqual(status, 200)
                    self.assertEqual([(x['id'], x['parent_id']) for x in payload['comments']], [(child, parent), (parent, None)])
                self.assertEqual(self.request('POST', f'combined-test/comments/{parent}/like', {}, visitor=visitor)[0], 200)
                self.assertEqual(self.request('DELETE', 'archived-test/like', visitor=visitor)[1]['likes'], 1)
                self.assertEqual(db.execute("SELECT COUNT(*) FROM comments WHERE id IN (?,?)",(parent,child)).fetchone()[0], 2)
            finally:
                db.close()

    def request(self, method, path, body=None, visitor='a' * 32, client='test', origin=None):
        con = http.client.HTTPConnection(*self.server.server_address)
        headers = {'Cookie': 'visitor_id=' + visitor, 'X-Real-IP': client}
        if origin:
            headers['Origin'] = origin
        if body is not None:
            headers['Content-Type'] = 'application/json'
        url = path if path.startswith('/api/') else '/api/v1/games/' + path
        con.request(method, url, json.dumps(body) if body is not None else None, headers)
        response = con.getresponse()
        value = response.status, json.loads(response.read())
        con.close()
        return value

    def test_retired_blog_endpoints_return_not_found(self):
        base = '/api/v1/tech-blog/trae-windows-getting-started'
        for method, suffix in [('GET', ''), ('GET', '/comments'), ('POST', '/views'),
                               ('POST', '/like'), ('POST', '/comments'), ('DELETE', '/like')]:
            self.assertEqual(self.request(method, base + suffix, {'event_id': 'v' * 32} if method != 'GET' else None)[0], 404)

    def test_public_game_ids_preserve_stored_reactions_without_exposing_student_ids(self):
        public, stored = 'game-01', 'legacy-game-01'
        with app.db() as con:
            con.execute('INSERT OR IGNORE INTO likes(game_id,visitor_id) VALUES (?,?)', (stored, 'preserved'))
        with patch.dict(app.PUBLIC_WORKS, {public: 'game'}), \
             patch.dict(app.WORK_ALIASES, {public: stored}), patch.dict(app.PUBLIC_IDS, {stored: public}):
            counts = self.request('GET', 'likes')[1]['likes']
            self.assertEqual(counts[public], 1)
            self.assertNotIn(stored, counts)
            self.assertEqual(self.request('GET', public + '/comments')[0], 200)
            status, data = self.request('POST', public + '/like', visitor='u' * 32)
            self.assertEqual((status, data['game_id'], data['likes']), (200, public, 2))
            self.assertEqual(self.request('DELETE', public + '/like', visitor='u' * 32)[1]['likes'], 1)

    def test_anonymous_persistence_and_owner_deletion(self):
        for game, name, visitor in [('one', '', 'a' * 32), ('two', '试玩同学', 'b' * 32)]:
            status, data = self.request('POST', game + '/comments', {'name': name, 'text': '操作顺畅\n建议增加提示'}, visitor, game)
            self.assertEqual(status, 201)
            comment_id = data['comment']['id']
            # Read from a fresh connection; author and content survive.
            _, data = self.request('GET', game + '/comments', visitor=visitor)
            self.assertEqual(data['comments'][0]['name'], '')
            self.assertTrue(data['comments'][0]['own'])
            self.assertEqual(data['comments'][0]['text'], '操作顺畅\n建议增加提示')
            self.assertEqual(self.request('DELETE', game + '/comments/' + str(comment_id), visitor='c' * 32)[0], 403)
            self.assertEqual(self.request('DELETE', game + '/comments/' + str(comment_id), visitor=visitor)[0], 200)
            self.assertEqual(self.request('GET', game + '/comments')[1]['comments'], [])

    def test_validation_origin_and_rate_limit(self):
        for body in [{'text': ' '}, {'text': 'a' * 601}, {'text': []}]:
            self.assertEqual(self.request('POST', 'validation/comments', body)[0], 400)
        self.assertEqual(self.request('POST', 'validation/comments', {'text': 'ok'}, origin='https://other.example')[0], 403)
        self.assertEqual(self.request('POST', 'validation/comments', {'text': 'ok'}, client='rate')[0], 201)
        self.assertEqual(self.request('POST', 'validation/comments', {'text': 'again'}, client='rate')[0], 429)
        # A second student on the classroom network can still post.
        self.assertEqual(self.request('POST', 'validation/comments', {'text': 'another student'}, visitor='d' * 32, client='rate')[0], 201)
        self.assertEqual(self.request('GET', 'validation/comments?before=bad')[0], 400)

    def test_moderation_rejections_and_outages_never_write(self):
        for code,error in [(422,'comment_not_approved'),(503,'review_unavailable')]:
            with patch.object(app, 'review', return_value=(code,error)) as gate:
                self.assertEqual(self.request('POST', 'test-video/comments', {'text':'未发布的示例'})[0], code)
                gate.assert_called_once()
        self.assertEqual(self.request('GET', 'test-video/comments')[1]['comments'], [])
        with patch.object(app, 'review') as gate:
            self.assertEqual(self.request('POST', 'private-work/comments', {'text':'不应审核'})[0],404)
            gate.assert_not_called()

    def test_pagination_isolated_by_game_and_text_kept_as_data(self):
        with app.db() as con:
            for i in range(22):
                con.execute('INSERT INTO comments(game_id,visitor_id,author,body,created_at,client_hash) VALUES (?,?,?,?,?,?)', ('pages', 'a' * 32, '', '<script>alert(1)</script>', i, 'fixture'))
        _, first = self.request('GET', 'pages/comments')
        self.assertEqual(len(first['comments']), 20)
        self.assertEqual(first['comments'][0]['text'], '<script>alert(1)</script>')
        _, second = self.request('GET', 'pages/comments?before=' + str(first['next']))
        self.assertEqual(len(second['comments']), 2)
        self.assertIsNone(second['next'])
        self.assertFalse(set(x['id'] for x in first['comments']) & set(x['id'] for x in second['comments']))
        self.assertEqual(self.request('GET', 'other/comments')[1]['comments'], [])

    def test_likes_remain_idempotent_with_request_bodies(self):
        for _ in range(2):
            status, data = self.request('POST', 'likes-test/like', {})
            self.assertEqual((status, data['likes']), (200, 1))
        self.assertEqual(self.request('DELETE', 'likes-test/like', {})[1]['likes'], 0)

    def test_saved_likes_follow_visitor_cookie(self):
        self.request('POST', 'saved-like/like', {}, visitor='s' * 32)
        _, owner = self.request('GET', 'likes', visitor='s' * 32)
        _, other = self.request('GET', 'likes', visitor='t' * 32)
        self.assertIn('saved-like', owner['liked'])
        self.assertNotIn('saved-like', other['liked'])
        self.assertEqual(owner['likes'], other['likes'])
        self.request('DELETE', 'saved-like/like', {}, visitor='s' * 32)
        self.assertNotIn('saved-like', self.request('GET', 'likes', visitor='s' * 32)[1]['liked'])

    def test_review_all_games_and_cooldown_expires(self):
        visitor = 'r' * 32
        with patch('app.time.time', return_value=2000000000):
            for i in range(27):
                self.assertEqual(self.request('POST', f'review-{i}/comments', {'text': '试玩反馈'}, visitor=visitor, client='shared-classroom')[0], 201)
            status, data = self.request('POST', 'review-0/comments', {'text': '补充'}, visitor=visitor)
            self.assertEqual(status, 429)
            self.assertEqual(data, {'error': 'comment_cooldown', 'retry_after': 20})
        with patch('app.time.time', return_value=2000000020):
            self.assertEqual(self.request('POST', 'review-0/comments', {'text': '等过20秒后的补充'}, visitor=visitor)[0], 201)

    def test_replies_attach_to_parent_and_keep_existing_comments(self):
        visitor = 'p' * 32
        status, data = self.request('POST', 'one/comments', {'text': '这个游戏很好玩'}, visitor=visitor)
        self.assertEqual(status, 201)
        root = data['comment']['id']
        self.assertIsNone(data['comment']['parent_id'])

        status, reply = self.request('POST', 'one/comments', {'text': '同意，音效也不错', 'parent_id': root}, visitor='q' * 32, client='reply')
        self.assertEqual(status, 201)
        self.assertEqual(reply['comment']['parent_id'], root)

        # A reply to that reply attaches to the same top-level comment.
        status, nested = self.request('POST', 'one/comments', {'text': '我也觉得', 'parent_id': reply['comment']['id']}, visitor='r' * 32, client='reply2')
        self.assertEqual(status, 201)
        self.assertEqual(nested['comment']['parent_id'], root)

        items = self.request('GET', 'one/comments')[1]['comments']
        self.assertEqual({x['id'] for x in items}, {root, reply['comment']['id'], nested['comment']['id']})
        self.assertEqual(items[-1]['id'], root)

        for bad in ['abc', 0, -1, 2.5, True]:
            self.assertEqual(self.request('POST', 'one/comments', {'text': '回复', 'parent_id': bad}, visitor='s' * 32, client='bad')[0], 400)
        self.assertEqual(self.request('POST', 'one/comments', {'text': '回复', 'parent_id': 999999}, visitor='s' * 32, client='missing')[0], 404)
        # A parent belonging to another work cannot be replied to from this one.
        _, other = self.request('POST', 'two/comments', {'text': '别的作品'}, visitor='t' * 32, client='other')
        self.assertEqual(self.request('POST', 'one/comments', {'text': '跨作品', 'parent_id': other['comment']['id']}, visitor='u' * 32, client='cross')[0], 404)

    def test_reply_likes_are_per_comment_and_idempotent(self):
        status, data = self.request('POST', 'likes-test/comments', {'text': '值得点赞'}, visitor='l' * 32)
        self.assertEqual(status, 201)
        cid = data['comment']['id']
        for _ in range(2):
            status, liked = self.request('POST', f'likes-test/comments/{cid}/like', {}, visitor='l2' * 16)
            self.assertEqual((status, liked['likes'], liked['liked']), (200, 1, True))
        self.assertEqual(self.request('DELETE', f'likes-test/comments/{cid}/like', {}, visitor='l2' * 16)[1]['likes'], 0)
        self.assertEqual(self.request('POST', f'likes-test/comments/{cid}/like', {}, visitor='l2' * 16)[0], 200)
        item = self.request('GET', 'likes-test/comments', visitor='l2' * 16)[1]['comments'][0]
        self.assertEqual((item['likes'], item['liked']), (1, True))
        # Another visitor sees the count but not the pressed state.
        item = self.request('GET', 'likes-test/comments', visitor='n' * 16)[1]['comments'][0]
        self.assertEqual((item['likes'], item['liked']), (1, False))
        # A work-level like is a separate counter from a comment-level like.
        self.assertEqual(self.request('POST', 'likes-test/like', {})[1]['likes'], 1)
        self.assertEqual(self.request('GET', 'likes-test/comments')[1]['comments'][0]['likes'], 1)
        self.assertEqual(self.request('POST', 'likes-test/comments/999999/like', {})[0], 404)

    def test_deleting_a_parent_removes_its_replies_and_their_likes(self):
        visitor = 'd' * 32
        _, parent = self.request('POST', 'validation/comments', {'text': '初版反馈'}, visitor=visitor)
        pid = parent['comment']['id']
        _, child = self.request('POST', 'validation/comments', {'text': '补充一句', 'parent_id': pid}, visitor='k' * 32, client='kid')
        cid = child['comment']['id']
        self.request('POST', f'validation/comments/{cid}/like', {}, visitor='m' * 32)
        self.assertEqual(self.request('POST', f'validation/comments/{pid}/like', {}, visitor='m' * 32)[0], 200)
        with app.db() as con:
            self.assertEqual(con.execute('SELECT COUNT(*) FROM comment_likes').fetchone()[0], 2)
        self.assertEqual(self.request('DELETE', 'validation/comments/' + str(pid), visitor=visitor)[0], 200)
        self.assertEqual(self.request('GET', 'validation/comments')[1]['comments'], [])
        with app.db() as con:
            self.assertEqual(con.execute('SELECT COUNT(*) FROM comments WHERE id IN (?,?)', (pid, cid)).fetchone()[0], 0)
            self.assertEqual(con.execute('SELECT COUNT(*) FROM comment_likes').fetchone()[0], 0)

    def test_existing_database_gains_parent_column_without_losing_rows(self):
        path = Path(self.temp.name) / 'legacy.sqlite3'
        with app.sqlite3.connect(path) as con:
            con.executescript("""
                CREATE TABLE comments (
                    id INTEGER PRIMARY KEY AUTOINCREMENT,
                    game_id TEXT NOT NULL, visitor_id TEXT NOT NULL,
                    author TEXT NOT NULL, body TEXT NOT NULL,
                    created_at INTEGER NOT NULL, client_hash TEXT NOT NULL);""")
            con.execute('INSERT INTO comments(game_id,visitor_id,author,body,created_at,client_hash) VALUES (?,?,?,?,?,?)',
                        ('one', 'v' * 32, '', '升级前的评论', 100, 'legacy'))
        with patch.object(app, 'DB_PATH', str(path)):
            con = app.db()
            try:
                columns = {r[1] for r in con.execute('PRAGMA table_info(comments)')}
                self.assertIn('parent_id', columns)
                self.assertEqual(con.execute('SELECT body, parent_id FROM comments').fetchall(), [('升级前的评论', None)])
            finally:
                con.close()

    def test_hourly_limit_reports_real_wait_and_expires_without_data_loss(self):
        visitor = 'h' * 32
        now = 2100000000
        with app.db() as con:
            for i in range(app.COMMENTS_PER_HOUR):
                con.execute('INSERT INTO comments(game_id,visitor_id,author,body,created_at,client_hash) VALUES (?,?,?,?,?,?)', ('hourly', visitor, '老师', f'反馈{i}', now - 100, 'fixture'))
        self.request('POST', 'hourly-like/like', {}, visitor=visitor)
        with patch('app.time.time', return_value=now):
            status, data = self.request('POST', 'another-game/comments', {'text': '继续反馈'}, visitor=visitor)
            self.assertEqual(status, 429)
            self.assertEqual(data, {'error': 'comment_hourly_limit', 'retry_after': 3500})
        with patch('app.time.time', return_value=now + 3500):
            self.assertEqual(self.request('POST', 'another-game/comments', {'text': '继续反馈'}, visitor=visitor)[0], 201)
        with app.db() as con:
            self.assertEqual(con.execute('SELECT COUNT(*) FROM comments WHERE visitor_id=?', (visitor,)).fetchone()[0], app.COMMENTS_PER_HOUR + 1)
        self.assertIn('hourly-like', self.request('GET', 'likes', visitor=visitor)[1]['liked'])


if __name__ == '__main__':
    unittest.main()
