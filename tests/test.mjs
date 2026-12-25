import { createRequire } from "node:module";
import assert from "node:assert";
const N = createRequire(import.meta.url)("../core.js");
let n = 0; const t = (name, fn) => { fn(); n++; console.log("ok -", name); };
const clean = (a,b) => assert.equal(N.compare(a,b).issues.length, 0, JSON.stringify(N.compare(a,b).issues));

t("clean example: 100, 7/7", () => { const r=N.compare(N.EXAMPLES.clean.source,N.EXAMPLES.clean.translation);
  assert.equal(r.score,100); assert.equal(r.matched,7); assert.equal(r.total,7); });
t("drifted example: 29, 2/7, 5 issues", () => { const r=N.compare(N.EXAMPLES.drifted.source,N.EXAMPLES.drifted.translation);
  assert.equal(r.score,29); assert.equal(r.matched,2); assert.equal(r.issues.length,5); });
t("drifted severities all high except copies number", () => {
  const r=N.compare(N.EXAMPLES.drifted.source,N.EXAMPLES.drifted.translation);
  assert.deepEqual(r.issues.map(i=>i.type+":"+i.status),
    ["amount:changed","date:changed","phone:changed","email:missing","number:changed"]); });
t("amount formats equal", () => { clean("₹5,000","५,००० रुपये"); clean("Rs 1,00,000","100000 rupees");
  clean("₹5 lakh","₹5,00,000"); clean("₹2 crore","20000000 रुपये"); });
t("date formats equal", () => { clean("27 December 2026","27/12/2026"); clean("Dec 27, 2026","२७ दिसंबर २०२६");
  clean("2026-12-27","27-12-2026"); });
t("time/phone/email/url equal", () => { clean("3:30 PM","15:30"); clean("9876543210","+91 98765 43210");
  clean("Help@Example.in","help@example.in"); clean("https://www.example.in/apply/","example.in/apply"); });
t("percent + word numbers", () => { clean("50 percent","५० प्रतिशत"); clean("bring 2 copies","दो प्रतियाँ लाएँ"); });
t("changed/missing/added", () => {
  assert.equal(N.compare("₹5,000","₹500").issues[0].status,"changed");
  assert.equal(N.compare("mail a@b.in","मेल").issues[0].status,"missing");
  assert.equal(N.compare("hello","नमस्ते 99").issues[0].status,"added"); });
t("duplicate facts need duplicate matches", () => {
  assert.equal(N.compare("5 and 5","५").issues.length,1); clean("5 and 5","५ और ५"); });
t("empty / fact-free clean", () => { assert.equal(N.compare("","").score,100); clean("hello","नमस्ते"); });
t("built-in self-test all pass", () => { const r=N.selfTest();
  assert.equal(r.filter(x=>x.pass).length, r.length, JSON.stringify(r)); });
console.log(`\n${n}/${n} tests passed`);
