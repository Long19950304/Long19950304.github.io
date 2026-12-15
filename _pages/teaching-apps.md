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
  <p class="lead">Explore <strong>{{ site.data.app_showcases.modern_education_technology.size }} learning apps</strong> from Modern Educational Technology, class 240501. Select a cover to open the app. The offline dubbing app is available as a computer download.</p>
  <p class="small game-showcase-note">Some listening, speech recognition, or scoring features need browser permissions or a separate service. See the individual project notes.</p>

  <div class="game-showcase-toolbar" data-game-toolbar>
    <input class="game-showcase-search" type="search" placeholder="Search app or student" aria-label="Search apps" data-game-search>
  </div>

  {% include app-showcase-grid.liquid %}
</div>

<script src="{{ '/assets/js/game-showcase.js' | relative_url | bust_file_cache }}"></script>
