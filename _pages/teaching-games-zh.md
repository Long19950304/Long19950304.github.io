---
layout: page
permalink: /zh/teaching/games/
title: 学习小游戏作品
description: 现代教育技术课程学生小游戏作品展示。
nav: false
lang: zh
translation_key: teaching-games
---

{% include teaching-navigation.liquid %}

<div class="game-showcase-page" data-game-language="zh">
  <p class="lead">这里展示《现代教育技术》课程 240501 班的 <strong>{{ site.data.game_showcases.modern_education_technology.size }} 件小游戏作品</strong>，每位同学一张卡。已更新的作品使用最新版游戏画面，点击封面即可试玩最新版，也可以用卡片上的「试玩原版」回看原版。</p>
  <p class="small game-showcase-note">卡片的点赞和评论属于原版。曾单独展示的改版保留各自的历史讨论。横向游戏建议用电脑或横屏体验。</p>

  <div class="game-showcase-toolbar" data-game-toolbar>
    <input class="game-showcase-search" type="search" placeholder="按游戏、玩法或学生搜索" aria-label="搜索小游戏" data-game-search>
    <select class="game-showcase-mode" aria-label="游玩人数" data-game-mode>
      <option value="all">全部玩法</option>
      <option value="single">单人游玩</option>
      <option value="multiplayer">双人或多人</option>
    </select>
    <select class="game-showcase-sort" aria-label="排序方式" data-game-sort>
      <option value="order">按课堂序号（新作置顶）</option>
      <option value="likes">按喜欢数</option>
      <option value="title">按作品名</option>
    </select>
  </div>

  {% include game-showcase-grid.liquid %}
</div>

<script src="{{ '/assets/js/game-showcase.js' | relative_url | bust_file_cache }}"></script>
