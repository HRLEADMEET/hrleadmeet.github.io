/* LEADMEET site tracking: clicks -> Google Sheet "События" + Telegram (tg_click) */
(function () {
  var U = 'https://script.google.com/macros/s/AKfycbyW7VCHJlMEYMkUILOMjTdTs9J-_qVGXgugsSQyRfR3RXQjvxGPa_xuoEYQ81ZAYU2H/exec';
  var YM = 112489964, sent = 0, last = {};
  // utm_source comes from the URL, so anyone can set it: keep only safe chars (no "=+-@" formulas for Sheets, no markup)
  function clean(v) { return String(v || '').replace(/[^\w.\-]/g, '').replace(/^[-.]+/, '').slice(0, 40); }
  function utm() {
    var s = '';
    try {
      s = clean(new URLSearchParams(location.search).get('utm_source'));
      if (s) sessionStorage.setItem('lm_utm', s); else s = clean(sessionStorage.getItem('lm_utm'));
    } catch (e) {}
    return s || 'direct';
  }
  function send(p) {
    try {
      if (++sent > 40) return;
      var key = p.event + '|' + p.label, now = Date.now();
      if (last[key] && now - last[key] < 3000) return;
      last[key] = now;
      p.page = location.pathname; p.utm = utm(); p.ref = document.referrer || '';
      var b = JSON.stringify(p);
      var ok = navigator.sendBeacon && navigator.sendBeacon(U, new Blob([b], { type: 'text/plain;charset=UTF-8' }));
      if (!ok) fetch(U, { method: 'POST', mode: 'no-cors', keepalive: true, headers: { 'Content-Type': 'text/plain;charset=UTF-8' }, body: b });
    } catch (e) {}
  }
  function goal(g) { try { if (window.ym) ym(YM, 'reachGoal', g); } catch (e) {} }
  window.lmTrack = function (event, extra) {
    extra = extra || {};
    send({ event: event, label: extra.label || event });
    goal('lm_' + event);
  };
  document.addEventListener('click', function (e) {
    var el = e.target.closest && e.target.closest('a,button');
    if (!el || el.closest('[data-lm-skip]') || el.id === 'cfgCta' || el.id === 'submitBtn') return;
    var href = el.getAttribute('href') || '';
    var txt = (el.innerText || el.getAttribute('aria-label') || el.id || '').replace(/\s+/g, ' ').trim().slice(0, 70);
    if (/t\.me\/(vladlev007|hrleadmeet|vladlev1)/i.test(href)) {
      send({ event: 'tg_click', label: txt || href, href: href.split('?')[0] }); goal('lm_tg_click');
    } else if (el.matches('.btn,.hero-cta,.lm-sticky a,.sticky a') || /^#(form|calc)/.test(href) || /claude\.ai\/artifact/.test(href)) {
      send({ event: 'cta_click', label: txt || href, href: href.split('?')[0] }); goal('lm_cta_click');
    }
  }, true);
})();
