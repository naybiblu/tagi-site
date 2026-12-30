// Opens the pictures of a page in a window over it. The page works without this file: the links then open the pictures alone.
(function () {
  var viewer = document.getElementById('viewer');
  var links = Array.prototype.slice.call(document.querySelectorAll('a.zoom'));
  if (!viewer || !links.length || !window.history.pushState) return;
  var box = viewer.querySelector('.viewer-picture');
  var image = box.querySelector('img');
  var caption = document.getElementById('viewer-caption');
  var count = document.getElementById('viewer-count');
  var button = function (name) { return viewer.querySelector('[data-do="' + name + '"]'); };
  var at = 0;
  var opened = 0; // when
  var from = null; // the picture that was pressed gets the focus back

  function size(big) {
    viewer.classList.toggle('big', big);
    var name = big ? 'Zoom out' : 'Zoom in';
    button('size').setAttribute('aria-label', name);
    button('size').title = name;
    if (big) { box.scrollLeft = (box.scrollWidth - box.clientWidth) / 2; box.scrollTop = 0; }
  }
  function show(n) {
    at = (n + links.length) % links.length;
    size(false);
    image.src = links[at].querySelector('img').src;
    image.alt = caption.textContent = links[at].getAttribute('data-caption');
    count.textContent = links.length > 1 ? at + 1 + ' / ' + links.length : '';
  }
  function open(n) {
    from = links[n];
    show(n);
    viewer.hidden = false;
    document.documentElement.classList.add('viewing');
    button('close').focus();
    opened = performance.now();
    window.history.pushState({ viewer: true }, ''); // so Back on a phone closes the picture, not the page
  }
  function hide() {
    if (viewer.hidden) return;
    viewer.hidden = true;
    document.documentElement.classList.remove('viewing');
    if (from) from.focus({ preventScroll: true });
  }
  function close() { if (window.history.state && window.history.state.viewer) window.history.back(); else hide(); }

  links.forEach(function (link, n) {
    link.addEventListener('click', function (e) { if (e.ctrlKey || e.metaKey || e.shiftKey) return; e.preventDefault(); open(n); });
  });
  if (links.length < 2) { button('back').hidden = true; button('next').hidden = true; }
  window.addEventListener('popstate', hide);
  viewer.addEventListener('click', function (e) {
    if (performance.now() - opened < 400) return; // the second tap of a double tap on the picture
    var pressed = e.target.closest('button');
    if (!pressed) { if (e.target === image) size(!viewer.classList.contains('big')); else if (e.target !== caption) close(); return; }
    var what = pressed.getAttribute('data-do');
    if (what === 'close') close();
    if (what === 'size') size(!viewer.classList.contains('big'));
    if (what === 'back') show(at - 1);
    if (what === 'next') show(at + 1);
  });
  document.addEventListener('keydown', function (e) {
    if (viewer.hidden) return;
    if (e.key === 'Escape') close();
    if (links.length > 1 && e.key === 'ArrowLeft') show(at - 1);
    if (links.length > 1 && e.key === 'ArrowRight') show(at + 1);
    if (e.key !== 'Tab') return;
    var all = Array.prototype.filter.call(viewer.querySelectorAll('button'), function (b) { return !b.hidden; }); // Tab stays inside
    var here = all.indexOf(document.activeElement);
    if (e.shiftKey ? here <= 0 : here === all.length - 1) { e.preventDefault(); all[e.shiftKey ? all.length - 1 : 0].focus(); }
  });
}());
