// Small helps while you read. Every page works without this file.
(function () {
  var page = document.documentElement;
  var each = function (list, fn) { Array.prototype.forEach.call(list, fn); };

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

  // Ko-fi's Tip Me button. It loads last and only with internet, so the page never waits for it.
  // It sits at the bottom left, clear of the buttons on the right, and steps aside while a picture is open.
  var tipParts = '.floatingchat-container-wrap, .floatingchat-container-wrap-mobi, .floating-chat-kofi-popup-iframe, .floating-chat-kofi-popup-iframe-mobi';
  var tipLook = document.createElement('style');
  tipLook.textContent = '.floatingchat-container-wrap, .floatingchat-container-wrap-mobi { pointer-events: none; }'
    + ' .floatingchat-container, .floatingchat-container-mobi { pointer-events: auto; }' // only the button takes clicks, not the strip around it
    + ' @media (min-width: 900px) { .tip .legal .wide { max-height: calc(100vh - 9rem); } }' // the list on the left ends above the button
    + ' .tip .rock { padding-bottom: 6rem; }' // so do the links at the end of the page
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
