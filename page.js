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

  // The buttons at the bottom go away while you scroll down, so they do not cover the text. Scroll up a little to see them.
  var buttons = document.querySelector('.fixed-buttons');
  var before = window.pageYOffset;
  function hide() {
    var y = Math.max(0, window.pageYOffset);
    var end = window.innerHeight + y >= page.scrollHeight - 8;
    if (end || y < before - 6) buttons.classList.remove('away');
    else if (y > before + 6) buttons.classList.add('away');
    else return;
    before = y;
  }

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

  var waiting = false;
  function moved() {
    if (waiting) return;
    waiting = true;
    window.requestAnimationFrame(function () { waiting = false; if (buttons) hide(); if (list) mark(); });
  }
  window.addEventListener('scroll', moved, { passive: true });
  window.addEventListener('resize', moved);
  if (list) {
    var choose = function () { links.forEach(function (link, i) { if (link.hash === window.location.hash) chosen = i; }); mark(); };
    links.forEach(function (link, i) { link.addEventListener('click', function () { chosen = i; mark(); }); });
    ['wheel', 'touchmove', 'keydown', 'mousedown'].forEach(function (name) { window.addEventListener(name, function () { chosen = -1; }, { passive: true }); });
    window.addEventListener('hashchange', choose);
    choose();
  }

  // On paper, nothing is closed.
  window.addEventListener('beforeprint', function () { each(document.querySelectorAll('.rare details, .folds details'), function (fold) { fold.open = true; }); });
}());
