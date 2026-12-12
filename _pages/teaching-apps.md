---
layout: page
permalink: /teaching/apps/
title: Learning Apps
description: Student-designed apps from the Modern Educational Technology course.
nav: false
lang: en
translation_key: teaching-apps
---

{% include teaching-navigation.liquid %}

<div class="game-showcase-page" data-game-language="en">
  <p class="lead">These are the <strong>app design projects</strong> from <strong>Modern Educational Technology</strong>. Unlike the learning games, each of these students built a complete application meant to be used: a word explorer, an article trainer and a class-wide English learning system. Open any card to use the app in your browser.</p>
  <p class="small game-showcase-note">Covers are screenshots taken inside each app. Some live features call external services, so a module may show no data depending on the network or on that service's availability.</p>

  <div class="game-showcase-toolbar" data-game-toolbar>
    <input class="game-showcase-search" type="search" placeholder="Search app or student" aria-label="Search apps" data-game-search>
  </div>

  {% include app-showcase-grid.liquid %}
</div>

<script src="{{ '/assets/js/game-showcase.js' | relative_url | bust_file_cache }}"></script>
