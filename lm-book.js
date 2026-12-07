/* LEADMEET booking: "Выбрать время" button + slot picker (06:00-13:00 МСК).
   Include on any page: <script src="https://hrleadmeet.github.io/lm-book.js" defer></script>
   Each booking is logged via lmTrack('booking', {label}) -> same Google Sheet "События" as lm-track.js,
   then a prefilled Telegram message opens. Optional: window.LM_BOOK_URL = Google Calendar / Calendly link
   (if set, "Записаться" opens it with the chosen slot in the URL hash instead of Telegram). */
(function () {
  if (window.__lmBook) return; window.__lmBook = 1;
  var TG = 'https://t.me/vladlev007', FIRST = 6, LAST = 12, DAYS = 7; // starts 06:00..12:00, last slot ends 13:00 МСК
  var WD = ['вс', 'пн', 'вт', 'ср', 'чт', 'пт', 'сб'], MO = ['янв', 'фев', 'мар', 'апр', 'мая', 'июн', 'июл', 'авг', 'сен', 'окт', 'ноя', 'дек'];
  function msk() { return new Date(Date.now() + 3 * 3600e3); } // "UTC fields" of this Date = Moscow wall clock
  function pad(n) { return (n < 10 ? '0' : '') + n; }
  function days() {
    var out = [], now = msk(), d = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
    for (var i = 0; out.length < DAYS && i < 21; i++, d = new Date(d.getTime() + 864e5)) {
      if (d.getUTCDay() === 0) continue; // без воскресений
      var hrs = [];
      for (var h = FIRST; h <= LAST; h++) {
        var isToday = i === 0;
        if (isToday && (now.getUTCHours() + 1 > h)) continue; // минимум +1 час
        hrs.push(h);
      }
      if (hrs.length) out.push({ d: new Date(d), hrs: hrs });
    }
    return out;
  }
  function fmt(d) { return WD[d.getUTCDay()] + ' ' + d.getUTCDate() + ' ' + MO[d.getUTCMonth()]; }
  function iso(d) { return d.getUTCFullYear() + '-' + pad(d.getUTCMonth() + 1) + '-' + pad(d.getUTCDate()); }

  var css = '.lmb-fab{position:fixed;left:16px;bottom:16px;z-index:2147483000;background:#fff;color:#0B1F3A;border:2px solid #1A6FDB;border-radius:10px;padding:12px 18px;font:700 15px Manrope,Arial,sans-serif;cursor:pointer;box-shadow:0 4px 16px rgba(11,31,58,.18)}' +
    '.lmb-fab:hover{background:#1A6FDB;color:#fff}' +
    '.lmb-ov{position:fixed;inset:0;z-index:2147483001;background:rgba(11,31,58,.6);display:none;align-items:center;justify-content:center;padding:14px}.lmb-ov.on{display:flex}' +
    '.lmb-m{background:#fff;color:#1E1E1E;border-radius:16px;max-width:560px;width:100%;max-height:90vh;overflow:auto;padding:22px;font:500 15px/1.5 Manrope,Arial,sans-serif}' +
    '.lmb-m h3{margin:0 0 4px;font-size:20px;color:#0B1F3A}.lmb-m p{margin:0 0 12px;color:#5B6575;font-size:14px}' +
    '.lmb-d{font-weight:700;margin:12px 0 6px;color:#0B1F3A}.lmb-s{display:flex;flex-wrap:wrap;gap:8px}' +
    '.lmb-s button{border:1px solid #E3E7EE;background:#F4F6F9;border-radius:8px;padding:9px 14px;font:700 14px Manrope,Arial,sans-serif;cursor:pointer;color:#0B1F3A}' +
    '.lmb-s button:hover,.lmb-s button.sel{background:#1A6FDB;color:#fff;border-color:#1A6FDB}' +
    '.lmb-go{display:block;width:100%;margin-top:16px;background:#1A6FDB;color:#fff;border:0;border-radius:10px;padding:14px;font:700 16px Manrope,Arial,sans-serif;cursor:pointer}.lmb-go[disabled]{opacity:.45;cursor:not-allowed}' +
    '.lmb-x{float:right;background:none;border:0;font-size:24px;line-height:1;cursor:pointer;color:#5B6575}';

  function build() {
    var st = document.createElement('style'); st.textContent = css; document.head.appendChild(st);
    var fab = document.createElement('button'); fab.type = 'button'; fab.className = 'lmb-fab'; fab.setAttribute('data-lm-skip', ''); fab.textContent = 'Выбрать время';
    var ov = document.createElement('div'); ov.className = 'lmb-ov'; ov.setAttribute('data-lm-skip', ''); ov.setAttribute('role', 'dialog'); ov.setAttribute('aria-modal', 'true');
    var tz = ''; try { var z = Intl.DateTimeFormat().resolvedOptions().timeZone; if (z) tz = z; } catch (e) {}
    var html = '<div class="lmb-m"><button type="button" class="lmb-x" aria-label="Закрыть">×</button><h3>Выберите время разговора</h3><p>Слоты по московскому времени (МСК), 06:00–13:00. Разбор воронки занимает 20 минут.</p>';
    days().forEach(function (o) {
      html += '<div class="lmb-d">' + fmt(o.d) + '</div><div class="lmb-s">';
      o.hrs.forEach(function (h) { html += '<button type="button" data-d="' + iso(o.d) + '" data-t="' + pad(h) + ':00">' + pad(h) + ':00</button>'; });
      html += '</div>';
    });
    html += '<button type="button" class="lmb-go" disabled>Выберите слот</button></div>';
    ov.innerHTML = html;
    document.body.appendChild(fab); document.body.appendChild(ov);
    var sel = null, go = ov.querySelector('.lmb-go');
    function open() { ov.classList.add('on'); if (window.lmTrack) lmTrack('book_open', { label: location.pathname }); }
    function close() { ov.classList.remove('on'); }
    fab.addEventListener('click', open);
    ov.addEventListener('click', function (e) {
      if (e.target === ov || e.target.className === 'lmb-x') return close();
      var b = e.target.closest('.lmb-s button'); if (!b) return;
      ov.querySelectorAll('.lmb-s button.sel').forEach(function (x) { x.classList.remove('sel'); });
      b.classList.add('sel'); sel = { d: b.getAttribute('data-d'), t: b.getAttribute('data-t') };
      go.disabled = false; go.textContent = 'Записаться на ' + sel.d.slice(8) + '.' + sel.d.slice(5, 7) + ' в ' + sel.t + ' МСК';
    });
    document.addEventListener('keydown', function (e) { if (e.key === 'Escape') close(); });
    go.addEventListener('click', function () {
      if (!sel) return;
      var slot = sel.d + ' ' + sel.t + ' МСК';
      if (window.lmTrack) lmTrack('booking', { label: slot + ' | ' + location.pathname + (tz ? ' | ' + tz : '') });
      var msg = 'Здравствуйте! Хочу записаться на разбор воронки: ' + slot + '. Мой бизнес: ';
      var url = window.LM_BOOK_URL ? window.LM_BOOK_URL + (window.LM_BOOK_URL.indexOf('#') < 0 ? '#' : '&') + 'slot=' + encodeURIComponent(slot) : TG + '?text=' + encodeURIComponent(msg);
      window.open(url, '_blank', 'noopener'); close();
    });
  }
  if (document.body) build(); else document.addEventListener('DOMContentLoaded', build);
})();
