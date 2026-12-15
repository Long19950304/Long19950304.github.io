---
layout: page
permalink: /zh/teaching/apps/
title: 学习应用作品
description: 现代教育技术课程学生的 App 设计作品。
nav: false
lang: zh
translation_key: teaching-apps
---

{% include teaching-navigation.liquid %}

<div class="game-showcase-page" data-game-language="zh">
  <p class="lead">这里展示《现代教育技术》课程 240501 班的 <strong>{{ site.data.app_showcases.modern_education_technology.size }} 件学习 APP</strong>。点击封面打开应用；离线配音作品可在电脑上下载。</p>
  <p class="small game-showcase-note">部分听力、语音识别或评分功能需要额外的浏览器权限或服务，具体见作品说明。</p>

  <div class="game-showcase-toolbar" data-game-toolbar>
    <input class="game-showcase-search" type="search" placeholder="按应用或同学搜索" aria-label="搜索应用" data-game-search>
  </div>

  {% include app-showcase-grid.liquid %}
</div>

<script src="{{ '/assets/js/game-showcase.js' | relative_url | bust_file_cache }}"></script>
