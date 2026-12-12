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
  <p class="lead">这里展示《现代教育技术》课程的 <strong>App 设计作业</strong>。与前面的学习小游戏不同，这一组同学做的是可以直接使用的完整应用：查词工具、语法练习和班级英语学习系统。点击画面即可在浏览器里打开。</p>
  <p class="small game-showcase-note">封面均为应用内实景。应用中的部分联网功能依赖服务端接口，打开后如遇某个模块没有数据，属于网络或接口限制。</p>

  <div class="game-showcase-toolbar" data-game-toolbar>
    <input class="game-showcase-search" type="search" placeholder="按应用或同学搜索" aria-label="搜索应用" data-game-search>
  </div>

  {% include app-showcase-grid.liquid %}
</div>

<script src="{{ '/assets/js/game-showcase.js' | relative_url | bust_file_cache }}"></script>
