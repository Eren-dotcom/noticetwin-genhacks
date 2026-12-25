# NoticeTwin demo script (~75 seconds)

1. **Hook (0–10s)** — "This Hindi notice reads perfectly. It's also wrong
   five times." Show the drifted example loaded: score 29%, 2/7 facts match.
2. **The drift (10–35s)** — Click each issue; both texts highlight together:
   fee ₹5,000 → ₹500, date 27 → 28 Dec, helpline last digit changed,
   email missing, 2 copies → 3. "Changed, missing, added — severity high
   where money, dates and contact details move."
3. **Format is not drift (35–55s)** — Load the clean example: 100%, 7/7.
   "₹5,000 equals ५,००० रुपये. 27 December equals 27/12/2026. 3:30 PM
   equals 15:30. +91 spacing, Devanagari digits, lakh words — normalized,
   not flagged."
4. **Trust (55–70s)** — Run the built-in self-test: 12/12. "Deterministic,
   zero dependencies, works offline — your notice never leaves the browser.
   No model guessing whether the fee changed."
5. **Honest close (70–75s)** — "NoticeTwin checks the facts, not the
   meaning. A human still reads the translation. This catches the digits
   humans skim past."
