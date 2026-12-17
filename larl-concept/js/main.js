/* LARL concept mockup by Navexia LLC. Vanilla JS, no libraries. Everything degrades without it. */
(function () {
  var $ = function (s, r) { return (r || document).querySelector(s); };
  var $$ = function (s, r) { return Array.prototype.slice.call((r || document).querySelectorAll(s)); };
  var reduce = window.matchMedia && matchMedia('(prefers-reduced-motion: reduce)').matches;

  /* Mobile menu */
  var mt = $('.nav-toggle'), nav = $('#nav'), act = $('.actions');
  function setMenu(open) {
    nav.classList.toggle('open', open); if (act) act.classList.toggle('open', open);
    mt.setAttribute('aria-expanded', open); $('.lbl', mt).textContent = open ? 'Close' : 'Menu';
  }
  if (mt && nav) {
    mt.addEventListener('click', function () { setMenu(!nav.classList.contains('open')); });
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape' && nav.classList.contains('open')) { setMenu(false); mt.focus(); }
    });
  }

  /* Unified search: Website | Catalog | Events -> real URL patterns */
  var enc = function (q) { return encodeURIComponent(q).replace(/%20/g, '+'); };
  var TARGET = {
    website: { url: function (q) { return 'https://larl.org/?s=' + enc(q); }, ph: 'Search pages, services and news', hint: 'Searches larl.org pages, services and news.' },
    catalog: { url: function (q) { return 'https://catalog.larl.org/Union/Search?searchSource=local&basicType=Keyword&lookfor=' + enc(q); }, ph: 'Search books, audiobooks, movies and more', hint: 'Searches the library catalog (catalog.larl.org).' },
    events: { url: function (q) { return 'https://larl.libnet.info/events?r=months&n=3' + (q ? '&term=' + enc(q) : ''); }, ph: 'Search events by keyword', hint: 'Searches the event calendar (larl.libnet.info).' }
  };
  $$('form[data-usearch]').forEach(function (f) {
    var q = $('input[type=search]', f), hint = $('.hint-t', f);
    function scope() { var c = $('input[name=scope]:checked', f); return c ? c.value : 'catalog'; }
    function sync() { var t = TARGET[scope()]; q.placeholder = t.ph; if (hint) hint.textContent = t.hint; }
    $$('input[name=scope]', f).forEach(function (r) { r.addEventListener('change', sync); });
    sync();
    f.addEventListener('submit', function (e) { e.preventDefault(); window.location.href = TARGET[scope()].url(q.value.trim()); });
  });

  /* Book rails: native scroll-snap; arrows are an enhancement */
  $$('.rail').forEach(function (rail) {
    var wrap = rail.parentNode, prev = btn(-1), next = btn(1);
    function btn(d) {
      var b = document.createElement('button'); b.type = 'button';
      b.className = 'rail-btn ' + (d < 0 ? 'rail-prev' : 'rail-next');
      b.setAttribute('aria-label', (d < 0 ? 'Previous' : 'Next') + ' titles in ' + rail.getAttribute('data-name'));
      b.innerHTML = '<svg class="i" aria-hidden="true" focusable="false"><use href="#i-' + (d < 0 ? 'cl' : 'cr') + '"/></svg>';
      b.addEventListener('click', function () { rail.scrollBy({ left: d * rail.clientWidth * 0.85, behavior: reduce ? 'auto' : 'smooth' }); });
      wrap.appendChild(b); return b;
    }
    function upd() { prev.disabled = rail.scrollLeft < 4; next.disabled = rail.scrollLeft + rail.clientWidth >= rail.scrollWidth - 4; }
    rail.addEventListener('scroll', upd, { passive: true }); window.addEventListener('resize', upd); upd();
  });
  /* Covers: LARL's own catalog images load only when scrolled into view; the styled cover stays underneath as the fallback */
  var covers = $$('.cover img[data-src]');
  var load = function (i) { i.addEventListener('error', function () { i.remove(); }); i.src = i.getAttribute('data-src'); };
  if ('IntersectionObserver' in window) {
    var io = new IntersectionObserver(function (es) { es.forEach(function (e) { if (e.isIntersecting) { io.unobserve(e.target); load(e.target); } }); }, { rootMargin: '200px' });
    covers.forEach(function (i) { io.observe(i); });
  } else covers.forEach(load);

  /* Today's hours (America/Chicago) */
  var DAYS = ['Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat', 'Sun'];
  function now() {
    var p = new Intl.DateTimeFormat('en-US', { timeZone: 'America/Chicago', weekday: 'short', hour: 'numeric', minute: 'numeric', hour12: false }).formatToParts(new Date());
    var g = function (t) { return p.filter(function (x) { return x.type === t; })[0].value; };
    return { d: DAYS.indexOf(g('weekday')), m: (parseInt(g('hour'), 10) % 24) * 60 + parseInt(g('minute'), 10) };
  }
  function tm(h, m, ap) { return (parseInt(h, 10) % 12 + (ap === 'PM' ? 12 : 0)) * 60 + parseInt(m, 10); }
  function ranges(s) {
    return s.split('&').map(function (x) { return x.trim().match(/(\d+):(\d+)(AM|PM)\s*[\u2013-]\s*(\d+):(\d+)(AM|PM)/); })
      .filter(Boolean).map(function (m) { return [tm(m[1], m[2], m[3]), tm(m[4], m[5], m[6])]; });
  }
  function fmt(m) { var h = Math.floor(m / 60), mi = m % 60, ap = h >= 12 ? 'pm' : 'am'; h = h % 12 || 12; return h + (mi ? ':' + ('0' + mi).slice(-2) : '') + '\u00a0' + ap; }
  var n = now();
  if (n.d > -1) {
    $$('[data-hours]').forEach(function (el) {
      var r = ranges(el.getAttribute('data-hours').split('|')[n.d] || '');
      var open = r.some(function (x) { return n.m >= x[0] && n.m < x[1]; });
      var t = $('[data-today]', el), s = $('[data-status]', el);
      if (t) t.textContent = r.length ? r.map(function (x) { return fmt(x[0]) + '\u2013' + fmt(x[1]); }).join(' & ') : 'Closed today';
      if (s) { s.textContent = open ? 'Open now' : 'Closed now'; s.className = 'pill ' + (open ? 'is-open' : 'is-closed'); s.hidden = false; }
    });
    $$('table.ht tr[data-day]').forEach(function (tr) { if (+tr.getAttribute('data-day') === n.d) tr.classList.add('is-today'); });
  }

  /* Events filters */
  var form = $('#ev-filters');
  if (form) {
    var cards = $$('.ev[data-branch]'), days = $$('.day'), out = $('#ev-count');
    var sel = { b: $('#f-branch'), a: $('#f-age'), t: $('#f-type') };
    var run = function () {
      var shown = 0;
      cards.forEach(function (c) {
        var ok = (!sel.b.value || c.dataset.branch === sel.b.value) &&
          (!sel.a.value || c.dataset.ages.split('|').indexOf(sel.a.value) > -1) &&
          (!sel.t.value || c.dataset.types.split('|').indexOf(sel.t.value) > -1);
        c.hidden = !ok; if (ok) shown++;
      });
      days.forEach(function (d) { d.hidden = !$('.ev:not([hidden])', d); });
      out.textContent = shown + (shown === 1 ? ' event' : ' events') + ' shown';
    };
    [sel.b, sel.a, sel.t].forEach(function (s) { s.addEventListener('change', run); });
    form.addEventListener('submit', function (e) { e.preventDefault(); run(); });
    form.addEventListener('reset', function () { setTimeout(run, 0); });
    run();
  }

  /* Results tabs */
  var tl = $('[role=tablist]');
  if (tl) {
    var tabs = $$('[role=tab]', tl), panels = tabs.map(function (t) { return document.getElementById(t.getAttribute('aria-controls')); });
    var pick = function (i, focus) {
      tabs.forEach(function (t, k) { var on = k === i; t.setAttribute('aria-selected', on); t.tabIndex = on ? 0 : -1; panels[k].hidden = !on; });
      if (focus) tabs[i].focus();
    };
    tl.hidden = false; pick(0);
    tabs.forEach(function (t, i) {
      t.addEventListener('click', function () { pick(i); });
      t.addEventListener('keydown', function (e) {
        var k = { ArrowRight: i + 1, ArrowLeft: i - 1, Home: 0, End: tabs.length - 1 }[e.key];
        if (k === undefined) return; e.preventDefault(); pick((k + tabs.length) % tabs.length, true);
      });
    });
  }
})();
