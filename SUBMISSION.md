# NoticeTwin — Devpost submission text (GenHacks, deadline 27 Dec 2026 03:30 IST)

## Project name
NoticeTwin

## Tagline (≤200 chars)
Paste a notice and its translation — NoticeTwin catches silent fact drift in dates, amounts, phone numbers, emails and links, deterministically, offline, with no upload.

## Inspiration
Translated notices fail quietly. The Hindi version of an exam notice can read
beautifully while the fee drops from ₹5,000 to ₹500, the last date moves from
27 to 28 December, and one digit of the helpline changes. Proofreaders skim
words; nobody re-checks every digit. That digit check is mechanical — so I
built a tool that does exactly that, and nothing it can't honestly claim.

## What it does
Paste the source notice and its translation (English/Hindi examples built in).
NoticeTwin extracts dates, times, amounts, phone numbers, emails, links,
percents and plain numbers from both sides, normalizes format-equivalent
forms, and diffs them:
- ₹5,000 = ५,००० रुपये = Rs 5000; ₹5 lakh = ₹5,00,000; Indian grouping handled
- 27 December 2026 = 27/12/2026 = २७ दिसंबर २०२६
- 3:30 PM = 15:30; 9876543210 = +91 98765 43210
- Issues are classified changed / missing / added with severity
  (high: date, amount, phone, email, link, time; medium: number, percent)
- Score = % of checked facts matching; click any issue to highlight it in
  both texts side by side

Clean built-in example: 100%, 7/7 facts match despite every format differing.
Drifted example: 29%, 2/7 — fee, date, phone changed, email missing, copies
count changed, each flagged and clickable.

## How I built it
Zero-dependency static app: `core.js` (extraction, normalization, multiset
diff — shared verbatim between browser and Node tests), `app.js` (highlight
rendering + click-to-focus), plain CSS. No model, no API, no server: the
notice never leaves the browser, which matters for sensitive documents, and
the result is deterministic — same input, same verdict, every time.

## Challenges
- Overlap: an email contains a domain that looks like a URL; a date contains
  numbers; a phone contains digits. Extraction runs in priority order and
  claims spans so each character belongs to exactly one fact.
- Equivalence vs. strictness: Devanagari digits, lakh/crore words, DD/MM
  dates and +91 prefixes must count as equal, while a single changed digit
  must not. Normalization canonicalizes value, never approximates it.
- Duplicate facts: two 5s in the source require two ५s in the translation —
  matching is a multiset diff, not a set diff.

## Accomplishments
- 11/11 Node tests pass; 12/12 built-in self-test cases pass in-app.
- Clean vs. drifted examples separate perfectly (100% vs. 29%).
- Fully offline, zero dependencies, no data leaves the page.

## What I learned
The highest-value check on a translation is often not semantic at all.
Canonicalizing Indian number/date/phone formats is a small, exact problem —
and exactness is what makes the verdict trustworthy.

## What's next
More Indic digit blocks and month names, PDF/photo input via on-device OCR,
and a shareable redacted report card for notice publishers. (Not built yet —
listed as future work only.)

## Honest limits
NoticeTwin checks extractable facts only; it cannot judge whether the
surrounding words mean the same thing. Slash dates are read DD/MM. It is a
digit-level safety net under human translation review, not a replacement.

## Built with
HTML, CSS, JavaScript (zero dependencies), Node.js for tests.

## Links to fill at submission
- Repo: <add GitHub URL>
- Live demo: <add deployed URL>
- Video: <add demo video URL — script in DEMO.md>
