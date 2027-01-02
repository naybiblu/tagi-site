// Small helps while you read. Every page works without this file.
(function () {
  var page = document.documentElement;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

  // The year at the bottom of every page follows the calendar, so it turns by itself on January 1. Without this file, the year the
  // site was last built stays. A clock set in the past never takes the year back.
  each(document.querySelectorAll('.rock .year'), function (year) {
    var now = new Date().getFullYear();
    if (now > Number(year.textContent)) year.textContent = now;
  });

  // On a phone, the parts of the guide that few people need are closed until someone opens them.
  if (window.innerWidth < 900) {
    each(document.querySelectorAll('section.rare'), function (part) {
      var fold = document.createElement('details');
      var title = document.createElement('summary');
      fold.className = 'fold';
      title.appendChild(part.firstElementChild);
      fold.appendChild(title);
      while (part.firstChild) fold.appendChild(part.firstChild);
      part.appendChild(fold);
    });
  }

  // A link to something that is closed also opens it.
  function reveal() {
    var id = decodeURIComponent(window.location.hash.slice(1));
    var target = id && document.getElementById(id);
    if (!target) return;
    var fold = target.tagName === 'DETAILS' ? target : target.querySelector(':scope > details') || target.closest('details');
    if (!fold) return;
    if (!fold.open) fold.open = true;
    target.scrollIntoView();
  }
  window.addEventListener('hashchange', reveal);
  // The same link pressed again does not change the address.
  each(document.querySelectorAll('a[href^="#"]'), function (link) { link.addEventListener('click', function () { setTimeout(reveal); }); });
  reveal();

  // The buttons at the bottom right glide to the top or to the list of contents, in half a second on every page. The links still do
  // their own work, so Back returns to the same place. Someone who wants less motion is there at once.
  each(document.querySelectorAll('.fixed-buttons a[href^="#"]'), function (link) {
    link.addEventListener('click', function () {
      if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
      var from = window.pageYOffset;
      var top = document.getElementById(link.hash.slice(1)).getBoundingClientRect().top + from;
      var to = Math.max(0, top - (parseFloat(window.getComputedStyle(page).scrollPaddingTop) || 0));
      var began = 0;
      var stopped = false;
      var stop = function () { stopped = true; };
      var hands = ['wheel', 'touchstart', 'keydown'];
      hands.forEach(function (name) { window.addEventListener(name, stop, { passive: true }); });
      window.requestAnimationFrame(function step(now) {
        began = began || now;
        var done = Math.min(1, (now - began) / 500);
        if (!stopped) window.scrollTo(0, from + (to - from) * (0.5 - Math.cos(Math.PI * done) / 2)); // slow, fast, slow
        if (!stopped && done < 1) window.requestAnimationFrame(step);
        else hands.forEach(function (name) { window.removeEventListener(name, stop); });
      });
    });
  });

  // In the list on the left, the part you are reading is marked.
  var list = document.querySelector('.legal .wide');
  var links = list ? Array.prototype.slice.call(list.querySelectorAll('a')) : [];
  var parts = links.map(function (link) { return document.getElementById(link.getAttribute('href').slice(1)); });
  var now = null;
  var chosen = -1; // the part that was pressed in the list, until the reader scrolls
  function mark() {
    var high = window.innerHeight;
    // The last parts are too short to reach the top of the window, so near the end the line to pass moves down.
    var left = page.scrollHeight - high - window.pageYOffset;
    var line = high * (1 / 3 + (2 / 3) * Math.max(0, 1 - left / high));
    var at = 0;
    parts.forEach(function (part, i) { if (part.getBoundingClientRect().top <= line) at = i; });
    if (chosen >= 0) at = chosen;
    if (links[at] === now) return;
    if (now) now.removeAttribute('aria-current');
    now = links[at];
    now.setAttribute('aria-current', 'true');
    // The list itself scrolls when it is longer than the window.
    var box = list.getBoundingClientRect();
    var row = now.getBoundingClientRect();
    if (row.top < box.top + 16 || row.bottom > box.bottom - 16) list.scrollTop += row.top - box.top - box.height / 2;
  }

  if (list) {
    var waiting = false;
    var moved = function () {
      if (waiting) return;
      waiting = true;
      window.requestAnimationFrame(function () { waiting = false; mark(); });
    };
    window.addEventListener('scroll', moved, { passive: true });
    window.addEventListener('resize', moved);
    var choose = function () { links.forEach(function (link, i) { if (link.hash === window.location.hash) chosen = i; }); mark(); };
    links.forEach(function (link, i) { link.addEventListener('click', function () { chosen = i; mark(); }); });
    ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(function (name) { window.addEventListener(name, function () { chosen = -1; }, { passive: true }); });
    window.addEventListener('hashchange', choose);
    choose();
  }

  // On paper, nothing is closed.
  window.addEventListener('beforeprint', function () { each(document.querySelectorAll('.rare details, .folds details'), function (fold) { fold.open = true; }); });

  // The video opens in full screen when its picture is pressed, and nothing of it loads before. When it ends, or someone leaves full
  // screen, the picture is back. Where full screen is not allowed, the video plays in the place of its picture.
  var film = document.querySelector('a.film');
  if (film) film.addEventListener('click', function (e) {
    if (e.ctrlKey || e.metaKey || e.shiftKey) return;
    e.preventDefault();
    var tall = window.matchMedia('(orientation: portrait)').matches && window.screen.height > window.screen.width;
    var box = document.createElement('div');
    var video = document.createElement('video'); // without playsinline, so an iPhone opens it in full screen by itself
    var words = document.createElement('track');
    var wasFull = false;
    var full = function () { return document.fullscreenElement || document.webkitFullscreenElement; };
    var changed = function () { if (full()) wasFull = true; else if (wasFull) close(); };
    var changes = ['fullscreenchange', 'webkitfullscreenchange'];
    function close() {
      if (!box.parentNode) return;
      changes.forEach(function (name) { document.removeEventListener(name, changed); });
      if (full()) (document.exitFullscreen || document.webkitExitFullscreen).call(document);
      else if (video.webkitDisplayingFullscreen) video.webkitExitFullscreen();
      box.parentNode.replaceChild(film, box);
      video.pause();
      video.removeAttribute('src'); // what is not loaded yet stays unloaded
      video.load();
      page.classList.remove('watching');
      film.focus({ preventScroll: true });
    }
    box.className = tall ? 'film film-tall' : 'film';
    video.width = tall ? 720 : 1280;
    video.height = tall ? 1280 : 720;
    video.controls = true;
    video.setAttribute('aria-label', film.getAttribute('data-name'));
    video.poster = film.querySelector('img').currentSrc;
    video.src = film.getAttribute(tall ? 'data-tall' : 'href');
    words.kind = 'captions';
    words.srclang = 'fil';
    words.label = 'Tagalog';
    words.src = film.getAttribute('data-captions');
    video.appendChild(words);
    box.appendChild(video);
    ['play', 'pause'].forEach(function (name) { video.addEventListener(name, function () { page.classList.toggle('watching', !video.paused); }); });
    ['ended', 'webkitendfullscreen'].forEach(function (name) { video.addEventListener(name, close); });
    changes.forEach(function (name) { document.addEventListener(name, changed); });
    film.parentNode.replaceChild(box, film);
    video.focus({ preventScroll: true });
    var open = video.requestFullscreen || video.webkitRequestFullscreen;
    [video.play(), open && open.call(video)].forEach(function (asked) { if (asked && asked.catch) asked.catch(function () {}); }); // then it is in the page, with its own play button
  });
  // Like "Press start" in an old game, the words on the picture blink a few times when they come into view.
  if (film && window.IntersectionObserver) {
    var eye = new window.IntersectionObserver(function (seen) {
      if (!seen[seen.length - 1].isIntersecting) return;
      film.classList.add('film-seen');
      eye.disconnect();
    }, { threshold: 0.9 });
    eye.observe(film.querySelector('.film-start'));
  }

  // Ko-fi's Tip Me button. It loads last and only with internet, so the page never waits for it.
  // It sits at the bottom left, clear of the buttons on the right, and steps aside while a picture is open.
  var tipParts = '.floatingchat-container-wrap, .floatingchat-container-wrap-mobi, .floating-chat-kofi-popup-iframe, .floating-chat-kofi-popup-iframe-mobi';
  var tipLook = document.createElement('style');
  tipLook.textContent = '.floatingchat-container-wrap, .floatingchat-container-wrap-mobi { pointer-events: none; }'
    + ' .floatingchat-container, .floatingchat-container-mobi { pointer-events: auto; }' // only the button takes clicks, not the strip around it
    + ' @media (min-width: 900px) { .tip .legal .wide { max-height: calc(100vh - 9rem); } }' // the list on the left ends above the button
    + ' .tip .rock { padding-bottom: 6rem; }' // so do the links at the end of the page
    + ' .watching :is(' + tipParts + ') { visibility: hidden !important; }' // and it is not on top of a video that plays
    + ' @media print { ' + tipParts + ' { display: none !important; } }';
  document.head.appendChild(tipLook);
  // In its own rule: a browser that does not know :has() skips the whole rule.
  try { tipLook.sheet.insertRule('html:has(#viewer:not([hidden])) :is(' + tipParts + ') { display: none !important; }', tipLook.sheet.cssRules.length); } catch (e) { /* the button stays */ } // eslint-disable-line no-unused-vars -- old browsers need the name
  var tip = function () {
    var script = document.createElement('script');
    script.src = 'https://storage.ko-fi.com/cdn/scripts/overlay-widget.js';
    script.async = true;
    script.onload = function () {
      if (!window.kofiWidgetOverlay) return;
      window.kofiWidgetOverlay.draw('naybiblu', {
        'type': 'floating-chat',
        'floating-chat.donateButton.text': 'Tip Me',
        'floating-chat.donateButton.background-color': '#794bc4',
        'floating-chat.donateButton.text-color': '#fff'
      });
      page.classList.add('tip');
    };
    document.body.appendChild(script);
  };
  if (navigator.onLine === false) window.addEventListener('online', tip, { once: true });
  else tip();
}());
