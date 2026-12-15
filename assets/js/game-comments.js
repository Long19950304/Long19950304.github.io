(function () {
  'use strict';
  var dialog = document.querySelector('[data-comments-dialog]');
  if (!dialog) return;
  var kind = dialog.dataset.commentsKind || 'game';
  var video = kind === 'video';
  var zh = document.querySelector('[data-game-language="zh"]') !== null;
  var api = (window.GAME_SHOWCASE_API || window.location.origin).replace(/\/$/, '');
  var form = dialog.querySelector('form');
  var list = dialog.querySelector('[data-comments-list]');
  var status = dialog.querySelector('[data-comments-status]');
  var more = dialog.querySelector('[data-comments-more]');
  var submit = form.querySelector('[type="submit"]');
  var text = form.elements.text;
  var replyBar = dialog.querySelector('[data-comments-replyto]');
  var replyLabel = replyBar ? replyBar.querySelector('[data-replyto-name]') : null;
  var replyCancel = replyBar ? replyBar.querySelector('[data-replyto-cancel]') : null;
  var active = null, next = null, generation = 0, replyTo = null;
  var loadedComments = new Map();
  // Replies and comment likes need the newer API. Detect it from the payload
  // itself so an older deployment hides the controls instead of offering
  // buttons that would fail, and a newer one shows them without a code change.
  var features = { reply: false, commentLikes: false };

  function message(chinese, english) { return zh ? chinese : english; }
  function has(object, key) { return Object.prototype.hasOwnProperty.call(object, key); }
  function detectFeatures(items) {
    if (!items.length) return;
    features.reply = has(items[0], 'parent_id');
    features.commentLikes = has(items[0], 'likes');
  }
  function endpoint(id) { return api + '/api/v1/games/' + encodeURIComponent(id) + '/comments'; }
  function workWord() {
    return video ? message('视频', 'video') : kind === 'app' ? message('应用', 'app') : message('作品', 'work');
  }
  function anonymous() { return message('匿名访客', 'Anonymous'); }
  async function request(url, options) {
    var response = await fetch(url, Object.assign({ credentials: 'same-origin' }, options || {}));
    var data = await response.json();
    if (!response.ok) {
      var error = new Error(data.error || 'request_failed');
      error.status = response.status;
      error.retryAfter = Number(data.retry_after || response.headers.get('Retry-After')) || 20;
      throw error;
    }
    return data;
  }
  function errorText(error) {
    if (error.message === 'comment_not_approved') return message('这条评论未通过审核。请围绕作品，友善表达，并避免透露个人信息。', 'This comment did not pass review. Please keep feedback respectful, relevant and free of personal information.');
    if (error.message === 'review_unavailable') return message('审核暂时不可用，评论未发布，请稍后再试。', 'Review is temporarily unavailable. Your comment was not posted. Please try again later.');
    if (error.message === 'review_rate_limit') return message('评论提交太频繁，请稍后再试。', 'Too many submissions. Please try again shortly.');
    if (error.message === 'invalid_parent') return message('要回复的评论已不存在，请重新打开评论。', 'The comment you replied to is no longer available. Please reopen the comments.');
    if (error.status === 429) {
      var seconds = Math.max(1, Math.ceil(error.retryAfter));
      var wait = seconds < 60 ? message(seconds + ' 秒', seconds + ' seconds') : message(Math.ceil(seconds / 60) + ' 分钟', Math.ceil(seconds / 60) + ' minutes');
      return error.message === 'comment_hourly_limit'
        ? message('本小时评论较多，请约 ' + wait + '后再试。你输入的内容仍保留。', 'Hourly comment limit reached. Try again in about ' + wait + '. Your text has been kept.')
        : message('同一作品评论间隔较短，请等 ' + wait + '后再试。也可以先评论其他作品。', 'Please wait ' + wait + ' before commenting on this ' + workWord() + ' again. You can comment on another one now.');
    }
    return message('暂时未能完成，请检查网络后重试。', 'Unable to complete this request. Please try again.');
  }
  function refreshCounts() {
    request(api + '/api/v1/games/comments').then(function (data) {
      document.querySelectorAll('[data-comments-open]').forEach(function (button) {
        button.querySelector('[data-comment-count]').textContent = data.comments[button.dataset.gameId] || 0;
      });
    }).catch(function () {});
  }
  function setReplyTo(item) {
    replyTo = item ? item.id : null;
    if (!replyBar) return;
    replyBar.hidden = !item;
    if (item && replyLabel) replyLabel.textContent = item.name || anonymous();
    if (item) {
      submit.textContent = message('发布回复', 'Post reply');
      text.focus();
    } else {
      submit.textContent = message('发布评论', 'Post comment');
    }
  }
  function makeLikeButton(item) {
    if (!features.commentLikes) return null;
    var like = document.createElement('button');
    like.type = 'button';
    like.className = 'game-comment__like';
    var count = Number(item.likes || 0);
    var liked = !!item.liked;
    function paint() {
      like.textContent = (liked ? '♥ ' : '♡ ') + (count || message('赞', 'Like'));
      like.setAttribute('aria-pressed', liked ? 'true' : 'false');
      like.setAttribute('aria-label', liked ? message('取消点赞这条评论', 'Unlike this comment') : message('点赞这条评论', 'Like this comment'));
      like.classList.toggle('is-liked', liked);
    }
    paint();
    like.addEventListener('click', async function () {
      var id = active;
      var wanted = !liked;
      liked = wanted;
      count = Math.max(0, count + (wanted ? 1 : -1));
      paint();
      like.disabled = true;
      try {
        var data = await request(endpoint(id) + '/' + item.id + '/like', { method: wanted ? 'POST' : 'DELETE', headers: { 'Content-Type': 'application/json' }, body: '{}' });
        liked = !!data.liked;
        count = Number(data.likes || 0);
        item.liked = liked;
        item.likes = count;
        paint();
      } catch (error) {
        liked = !wanted;
        count = Math.max(0, count + (wanted ? -1 : 1));
        paint();
        if (active === id) status.textContent = message('这条评论的点赞未保存，请重试。', 'The like on this comment was not saved. Please try again.');
      } finally { like.disabled = false; }
    });
    return like;
  }
  function render(item, append, inside) {
    var article = document.createElement('article');
    article.className = 'game-comment';
    article.dataset.commentId = String(item.id);
    var header = document.createElement('div');
    var author = document.createElement('strong');
    author.textContent = item.name || anonymous();
    var date = document.createElement('time');
    var stamp = new Date(item.created_at * 1000);
    date.dateTime = stamp.toISOString();
    date.textContent = stamp.toLocaleString(zh ? 'zh-CN' : 'en-GB', { dateStyle: 'medium', timeStyle: 'short' });
    header.append(author, date);
    var body = document.createElement('p');
    body.textContent = item.text;
    var actions = document.createElement('div');
    actions.className = 'game-comment__actions';
    var like = makeLikeButton(item);
    if (like) actions.append(like);
    if (features.reply) {
      var reply = document.createElement('button');
      reply.type = 'button';
      reply.className = 'game-comment__reply';
      reply.textContent = message('回复', 'Reply');
      reply.addEventListener('click', function () { setReplyTo(item); });
      actions.append(reply);
    }
    if (item.own) {
      var remove = document.createElement('button');
      remove.type = 'button';
      remove.className = 'game-comment__delete';
      remove.textContent = message('删除我的评论', 'Delete my comment');
      remove.addEventListener('click', async function () {
        var id = active;
        remove.disabled = true;
        try {
          await request(endpoint(id) + '/' + item.id, { method: 'DELETE' });
          if (active === id) {
            if (replyTo === item.id) setReplyTo(null);
            await load(false);
            status.textContent = message('已删除。', 'Comment deleted.');
          }
          refreshCounts();
        } catch (error) { status.textContent = errorText(error); remove.disabled = false; }
      });
      actions.append(remove);
    }
    article.append(header, body, actions);
    if (inside) {
      article.classList.add('game-comment--reply');
      var thread = inside.querySelector('[data-comment-replies]');
      if (!thread) {
        thread = document.createElement('div');
        thread.className = 'game-comment__replies';
        thread.dataset.commentReplies = '';
        inside.append(thread);
      }
      thread.append(article);
    } else {
      list.append(article);
    }
    return article;
  }
  async function load(append) {
    var id = active, version = generation;
    more.disabled = true;
    status.textContent = message('正在加载评论…', 'Loading comments…');
    try {
      var data = await request(endpoint(id) + (append && next ? '?before=' + next : ''));
      if (version !== generation) return;
      var items = data.comments.slice();
      detectFeatures(items);
      if (!append) loadedComments.clear();
      items.forEach(function (item) { loadedComments.set(item.id, item); });
      list.replaceChildren();
      items = Array.from(loadedComments.values());
      var roots = Object.create(null);
      var rows = items.filter(function (item) { return !item.parent_id; });
      var replies = items.filter(function (item) { return item.parent_id; });
      rows.forEach(function (item) { roots[String(item.id)] = render(item, false); });
      replies.sort(function (a, b) { return a.id - b.id; }).forEach(function (item) {
        var parent = roots[String(item.parent_id)];
        if (parent) render(item, false, parent);
        else {
          var orphan = render(item, false);
          var note = document.createElement('small');
          note.textContent = message('回复较早的评论', 'Reply to an earlier comment');
          orphan.prepend(note);
        }
      });
      if (replyTo && !loadedComments.has(replyTo)) setReplyTo(null);
      next = data.next;
      more.hidden = !next;
      more.textContent = message('查看更早评论', 'Load earlier comments');
      status.textContent = list.children.length ? '' : message(video ? '还没有评论，欢迎分享你的观看感受。' : '还没有评论，欢迎分享你的试玩感受。', 'No comments yet. Share your experience.');
    } catch (error) {
      if (version !== generation) return;
      status.textContent = errorText(error);
      more.hidden = false;
      more.textContent = message('重新加载', 'Try again');
    } finally { if (version === generation) more.disabled = false; }
  }
  document.querySelectorAll('[data-comments-open]').forEach(function (button) {
    button.addEventListener('click', function () {
      generation++;
      active = button.dataset.gameId;
      next = null;
      form.reset();
      setReplyTo(null);
      list.replaceChildren();
      more.hidden = true;
      dialog.querySelector('[data-comments-title]').textContent = button.dataset.gameTitle;
      dialog.showModal();
      load(false);
    });
  });
  dialog.querySelector('[data-comments-close]').addEventListener('click', function () { dialog.close(); });
  dialog.addEventListener('click', function (event) { if (event.target === dialog) { var r = dialog.getBoundingClientRect(); if (event.clientX < r.left || event.clientX > r.right || event.clientY < r.top || event.clientY > r.bottom) dialog.close(); } });
  dialog.addEventListener('close', function () { generation++; setReplyTo(null); });
  more.addEventListener('click', function () { load(!!next); });
  if (replyCancel) replyCancel.addEventListener('click', function () { setReplyTo(null); });
  form.addEventListener('submit', async function (event) {
    event.preventDefault();
    if (!text.value.trim()) { form.reportValidity(); return; }
    var id = active, version = generation;
    var payload = { text: text.value.trim() };
    if (replyTo) payload.parent_id = replyTo;
    submit.disabled = true;
    status.textContent = replyTo ? message('正在审核回复…', 'Reviewing your reply…') : message('正在审核评论…', 'Reviewing your comment…');
    try {
      await request(endpoint(id), { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(payload) });
      if (version === generation) {
        if (text.value.trim() === payload.text) text.value = '';
        var wasReply = !!payload.parent_id;
        setReplyTo(null);
        await load(false);
        if (version === generation) status.textContent = wasReply ? message('回复已发布。', 'Reply posted.') : message('评论已发布，谢谢你的反馈。', 'Comment posted. Thank you for your feedback.');
      }
      refreshCounts();
    } catch (error) { if (version === generation) status.textContent = errorText(error); }
    finally { submit.disabled = false; }
  });
  function openLinkedComments() {
    var hash = location.hash.slice(1);
    var match = hash.match(/^comment-(\d+)$/);
    var work = hash.match(/^comment-work-((?:app|game)-\d+)$/);
    var id = work ? 'work-' + work[1] : match ? 'game-' + Number(match[1]) : hash;
    var anchor = document.getElementById(id);
    var alias = anchor && anchor.dataset.gameAlias;
    var card = alias ? document.getElementById('game-' + alias) : anchor && anchor.closest('[data-game-card]');
    if (!card && match) {
      var app = document.getElementById('work-game-' + match[1]);
      card = app && app.closest('[data-game-card]');
    }
    if (!card) return;
    if (match || work || alias || id.startsWith('work-')) card.scrollIntoView({ block: 'center' });
    if ((match || work) && !dialog.open) {
      var button = match && alias ? card.querySelector('[data-comments-open][data-game-id="game-' + match[1] + '"]') : null;
      (button || card.querySelector('[data-comments-open]')).click();
    }
  }
  window.addEventListener('hashchange', openLinkedComments);
  openLinkedComments();
  refreshCounts();
})();
