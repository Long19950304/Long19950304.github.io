"""The review gate tries MiniMax, then DeepSeek, and only publishes explicit approvals."""
import json
import os
import unittest
from unittest.mock import patch

import moderation


def minimax_answer(label, stop='end_turn'):
    return {'stop_reason': stop, 'content': [{'type': 'text', 'text': label}]}


def deepseek_answer(label, finish='stop'):
    return {'choices': [{'finish_reason': finish, 'message': {'content': label}}]}


class ReviewGate(unittest.TestCase):
    def setUp(self):
        moderation._attempts.clear()
        self.environment = patch.dict(
            os.environ, {'MINIMAX_MODERATION_KEY': 'm', 'DEEPSEEK_MODERATION_KEY': 'd'}, clear=True)
        self.environment.start()

    def tearDown(self):
        self.environment.stop()
        moderation._attempts.clear()

    def provider_path(self, url):
        return 'minimax' if 'minimaxi' in url else 'deepseek'

    def fake_post(self, answers):
        """Answer per provider path and record every request that was made."""
        calls = []

        def post(url, payload, headers, timeout=12):
            calls.append({'provider': self.provider_path(url), 'url': url,
                          'payload': payload, 'headers': headers})
            return answers.get(self.provider_path(url))

        return calls, post

    def classify_with(self, answers, blog=False):
        calls, post = self.fake_post(answers)
        with patch.object(moderation, '_post', post):
            decision = moderation.classify('nice work', blog)
        return decision, calls

    def review_with(self, answers):
        calls, post = self.fake_post(answers)
        with patch.object(moderation, '_post', post):
            status, code = moderation.review('nice work', 'net', 'visitor')
        return status, code, calls

    # MiniMax answers are authoritative.

    def test_minimax_approval_is_used_without_calling_deepseek(self):
        decision, calls = self.classify_with({
            'minimax': minimax_answer('ACCEPT'), 'deepseek': deepseek_answer('REJECT')})
        self.assertIs(decision, True)
        self.assertEqual([call['provider'] for call in calls], ['minimax'])

    def test_minimax_rejection_does_not_fall_back(self):
        decision, calls = self.classify_with({
            'minimax': minimax_answer('REJECT'), 'deepseek': deepseek_answer('ACCEPT')})
        self.assertIs(decision, False)
        self.assertEqual([call['provider'] for call in calls], ['minimax'])

    # Any MiniMax failure moves the request to DeepSeek.

    def test_minimax_outage_falls_back_to_deepseek(self):
        decision, calls = self.classify_with({'minimax': None, 'deepseek': deepseek_answer('ACCEPT')})
        self.assertIs(decision, True)
        self.assertEqual([call['provider'] for call in calls], ['minimax', 'deepseek'])

    def test_minimax_rejection_of_the_answer_format_falls_back(self):
        for malformed in (minimax_answer('ACCEPT', stop='max_tokens'),
                          minimax_answer('ACCEPT please'),
                          {'content': []},
                          {}):
            with self.subTest(malformed=malformed):
                moderation._attempts.clear()
                decision, calls = self.classify_with(
                    {'minimax': malformed, 'deepseek': deepseek_answer('ACCEPT')})
                self.assertIs(decision, True)
                self.assertEqual([call['provider'] for call in calls], ['minimax', 'deepseek'])

    def test_deepseek_learns_the_decision_when_minimax_is_out(self):
        status, code, calls = self.review_with({'minimax': None, 'deepseek': deepseek_answer('REJECT')})
        self.assertEqual((status, code), (422, 'comment_not_approved'))
        self.assertEqual([call['provider'] for call in calls], ['minimax', 'deepseek'])

    def test_an_unfinished_deepseek_answer_is_not_trusted(self):
        status, code, _ = self.review_with({'minimax': None, 'deepseek': deepseek_answer('ACCEPT', finish='length')})
        self.assertEqual((status, code), (503, 'review_unavailable'))

    # Both providers down still fails closed.

    def test_both_providers_down_blocks_the_comment(self):
        decision, calls = self.classify_with({'minimax': None, 'deepseek': None})
        self.assertIsNone(decision)
        self.assertEqual([call['provider'] for call in calls], ['minimax', 'deepseek'])

    def test_both_providers_down_reports_the_comment_was_not_posted(self):
        status, code, _ = self.review_with({'minimax': None, 'deepseek': None})
        self.assertEqual((status, code), (503, 'review_unavailable'))

    def test_missing_keys_never_reach_a_provider(self):
        for configured in ({}, {'MINIMAX_MODERATION_KEY': 'm'}, {'DEEPSEEK_MODERATION_KEY': 'd'}):
            with self.subTest(configured=configured):
                with patch.dict(os.environ, configured, clear=True):
                    moderation._attempts.clear()
                    decision, calls = self.classify_with(
                        {'minimax': minimax_answer('ACCEPT'), 'deepseek': deepseek_answer('ACCEPT')})
                if configured:
                    self.assertIs(decision, True)
                    expected = ['minimax'] if 'MINIMAX_MODERATION_KEY' in configured else ['deepseek']
                    self.assertEqual([call['provider'] for call in calls], expected)
                else:
                    self.assertIsNone(decision)
                    self.assertEqual(calls, [])

    # The DeepSeek request must be shaped the way its API expects.

    def test_deepseek_request_asks_for_a_plain_label(self):
        _, calls = self.classify_with({'minimax': None, 'deepseek': deepseek_answer('ACCEPT')})
        request = calls[-1]
        self.assertEqual(request['url'], 'https://api.deepseek.com/v1/chat/completions')
        self.assertEqual(request['payload']['model'], 'deepseek-v4-pro')
        self.assertEqual(request['payload']['thinking'], {'type': 'disabled'})
        self.assertEqual(request['headers']['Authorization'], 'Bearer d')
        system, user = request['payload']['messages']
        self.assertEqual(system, {'role': 'system', 'content': moderation.SYSTEM})
        self.assertEqual(user['role'], 'user')
        self.assertEqual(json.loads(user['content']), {'comment': 'nice work'})

    def test_the_blog_prompt_variant_reaches_the_fallback(self):
        _, calls = self.classify_with({'minimax': None, 'deepseek': deepseek_answer('ACCEPT')}, blog=True)
        system = calls[-1]['payload']['messages'][0]['content']
        self.assertIn('public technology tutorial blog', system)
        self.assertNotIn('public classroom gallery', system)


if __name__ == '__main__':
    unittest.main()
