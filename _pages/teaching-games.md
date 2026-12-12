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
  <p class="lead">A playable showcase of 30 student-created learning games from <strong>Modern Educational Technology</strong>. Five of them keep both the first version and a revision side by side; switch between them on the card. Designed for <strong>primary and lower secondary school students</strong>. Play, leave a like, or share a comment anonymously or with your name.</p>
  <p class="small game-showcase-note">Real gameplay screenshots. Play directly in your browser; use a computer or landscape screen for games with a wide layout.</p>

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
