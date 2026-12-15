---
layout: page
permalink: /teaching/games/
title: Learning Games
description: Student-created learning games from the Modern Educational Technology course.
nav: false
lang: en
translation_key: teaching-games
---

{% include teaching-navigation.liquid %}

<div class="game-showcase-page" data-game-language="en">
  <p class="lead">Explore <strong>{{ site.data.game_showcases.modern_education_technology.size }} student projects</strong> from Modern Educational Technology, class 240501. On updated games, the cover shows and opens the latest version. Choose “Play original” to revisit the first version.</p>
  <p class="small game-showcase-note">Card likes and comments belong to the original game. Versions once listed separately keep their own discussions. Use a computer or landscape screen for wide games.</p>

  <div class="game-showcase-toolbar" data-game-toolbar>
    <input class="game-showcase-search" type="search" placeholder="Search title, game type or student" aria-label="Search games" data-game-search>
    <select class="game-showcase-mode" aria-label="Player mode" data-game-mode>
      <option value="all">All modes</option>
      <option value="single">Single player</option>
      <option value="multiplayer">Two or more players</option>
    </select>
    <select class="game-showcase-sort" aria-label="Sort games" data-game-sort>
      <option value="order">Class order (new work first)</option>
      <option value="likes">Most liked</option>
      <option value="title">Title</option>
    </select>
  </div>

  {% include game-showcase-grid.liquid %}
</div>

<script src="{{ '/assets/js/game-showcase.js' | relative_url | bust_file_cache }}"></script>
