# Security review 2026-12-13 (13-point checklist)

Scope: hrleadmeet.github.io, calculator, State (code only; no live attack). audit repo read for the form flow.

Site is static (GitHub Pages): no server, no DB, no accounts, no payments, no uploads. Items 1, 2, 4-8, 11 are N/A.
The only write path is the Apps Script webhook in lm-track.js / audit/index.html (leads and click events -> Google Sheet + Telegram).

Fixed in this PR:
- lm-track.js: utm_source from the URL was sent to the Sheet unfiltered (formula injection via `?utm_source==HYPERLINK(...)`). Now whitelisted.
- game/index.html: `?ab=` from the URL was stored and sent to Metrika unfiltered. Now only A or B.

NOT fixable from this repo (do in Apps Script, the doPost behind the /exec URL; the audit repo is outside this project):
```js
function safe_(v){ v = String(v==null?'':v).slice(0,300); return /^[=+\-@\t\r]/.test(v) ? "'" + v : v; }
// wrap EVERY field before sheet.appendRow(...) and before building the Telegram text:
// name, phone, email, tariff, comment, utm, ref, page, label, href
// also: reject bodies > 2 KB, and send Telegram with NO parse_mode (plain text), so injected markup is not rendered
```
audit/index.html guards only the `contact` field (regex on first char); name and company/comment go through raw.
