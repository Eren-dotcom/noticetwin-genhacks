# NoticeTwin

**Did the translation keep the facts?** Paste a notice and its translation.
NoticeTwin extracts the checkable facts from both — dates, times, amounts,
phone numbers, emails, links, percents, plain numbers — normalizes
format-equivalent forms, and diffs them deterministically. Click any issue
to highlight it in both texts.

Built for GenHacks (deadline 27 Dec 2026, 03:30 IST). Zero dependencies,
static HTML/CSS/JS, works offline, text never leaves the browser.

## Why

A translated government/school/bank notice can read perfectly and still be
wrong where it hurts: fee ₹5,000 becomes ₹500, last date 27th becomes 28th,
one digit of the helpline changes. Those errors are mechanical to catch —
no AI model, no API key, no upload of a sensitive notice needed.

## Format-equivalence (counts as equal)

| Source | Translation |
|---|---|
| ₹5,000 | ५,००० रुपये · Rs 5000 |
| ₹5 lakh | ₹5,00,000 · ₹1,00,000 = 100000 |
| 27 December 2026 | 27/12/2026 (DD/MM) · २७ दिसंबर २०२६ · 2026-12-27 |
| 3:30 PM | 15:30 |
| 9876543210 | +91 98765 43210 |
| https://www.example.in/apply/ | example.in/apply |
| 2 copies | दो प्रतियाँ |

## Output

- **Score** = % of checked facts that match (clean example 100%, 7/7;
  drifted example 29%, 2/7).
- **Issues** classified `changed` / `missing` / `added`, severity **high**
  for date, amount, phone, email, link, time; **medium** for plain
  number / percent.
- Duplicate facts must match in count (two 5s need two ५s).

## Honest limits

NoticeTwin checks extractable facts only. It cannot judge whether the
surrounding words mean the same thing, and slash dates are read DD/MM
(Indian convention). A human still reads the translation — this catches
the silent digit-level drift humans skim past.

## Run / test

Open `index.html` in any browser (or serve the folder statically).
Built-in self-test: button in the app (12 cases).
Node suite: `node tests/test.mjs` → 11/11 passed at submission time.

## Files

`index.html` · `style.css` · `app.js` (UI) · `core.js` (extraction +
normalization + diff, shared by browser and Node tests) ·
`tests/test.mjs` · `logo.svg` / `logo.png` · `SUBMISSION.md` · `DEMO.md`

MIT licensed.
