/* NoticeTwin core: deterministic fact extraction + diff. Browser + Node. */
(function (root) {
  "use strict";
  const DIGITS = "०१२३४५६७८९০১২৩৪৫৬৭৮৯০১২৩৪৫৬৭৮৯";
  function asciiDigits(s) {
    return String(s).replace(/[०-९০-৯૦-૯੦-੯૦-૯]/g, c => {
      const blocks = [[0x966],[0x9e6],[0xae6],[0xa66],[0xb66],[0xbe6],[0xc66],[0xce6],[0xd66]];
      for (const [b] of blocks) { const d = c.codePointAt(0)-b; if (d>=0&&d<=9) return String(d); }
      return c;
    });
  }
  const MONTHS = {jan:1,feb:2,mar:3,apr:4,may:5,jun:6,jul:7,aug:8,sep:9,oct:10,nov:11,dec:12,
    january:1,february:2,march:3,april:4,june:6,july:7,august:8,september:9,october:10,november:11,december:12,
    "जनवरी":1,"फरवरी":2,"मार्च":3,"अप्रैल":4,"मई":5,"जून":6,"जुलाई":7,"अगस्त":8,"सितंबर":9,"अक्टूबर":10,"नवंबर":11,"दिसंबर":12};
  const WORDNUM = {zero:0,one:1,two:2,three:3,four:4,five:5,six:6,seven:7,eight:8,nine:9,ten:10,eleven:11,twelve:12,
    "शून्य":0,"एक":1,"दो":2,"तीन":3,"चार":4,"पाँच":5,"पांच":5,"छह":6,"सात":7,"आठ":8,"नौ":9,"दस":10,"ग्यारह":11,"बारह":12};
  const SCALE = {hundred:100,thousand:1e3,lakh:1e5,crore:1e7,million:1e6,billion:1e9,
    "सौ":100,"हज़ार":1e3,"हजार":1e3,"लाख":1e5,"करोड़":1e7};
  const pad = n => String(n).padStart(2,"0");
  function normNum(raw) {
    let s = asciiDigits(raw).replace(/,/g,"").trim();
    let mult = 1;
    for (const [w,v] of Object.entries(SCALE)) {
      const re = new RegExp("\\s*"+w+"\\b","i");
      if (re.test(s)) { mult = v; s = s.replace(re,"").trim(); }
    }
    if (WORDNUM[s.toLowerCase()] !== undefined) s = String(WORDNUM[s.toLowerCase()]);
    const n = parseFloat(s) * mult;
    if (!isFinite(n)) return s.toLowerCase();
    return String(Math.round(n*100)/100).replace(/\.0+$/,"").replace(/(\.\d*?)0+$/,"$1");
  }
  function isoDate(d,m,y){ y=+y; if(y<100) y+=2000; return y+"-"+pad(+m)+"-"+pad(+d); }

  // Each finder returns {start,end,raw,type,value} on digit-normalized text (same length: Indic digits are 1 code unit each in BMP, so indices map back).
  function extract(text) {
    const t = asciiDigits(String(text||""));
    const found = [], taken = [];
    const free = (a,b)=>!taken.some(([x,y])=>a<y&&b>x);
    const add=(m,type,value)=>{ if(m && free(m.index,m.index+m[0].length)){ taken.push([m.index,m.index+m[0].length]);
      found.push({start:m.index,end:m.index+m[0].length,raw:String(text).slice(m.index,m.index+m[0].length),type,value}); } };
    const scan=(re,type,fn)=>{ let m; re.lastIndex=0; while((m=re.exec(t))!==null){ const v=fn(m); if(v!==null) add(m,type,v); if(m[0].length===0) re.lastIndex++; } };

    scan(/[a-z0-9._%+-]+@[a-z0-9.-]+\.[a-z]{2,}/gi,"email",m=>m[0].toLowerCase());
    scan(/\b(?:https?:\/\/)?(?:www\.)?[a-z0-9-]+(?:\.[a-z0-9-]+)+(?:\/[^\s,;]*)?/gi,"url",m=>{
      const s=m[0].replace(/[.)]+$/,"");
      if(!/\.(com|in|org|net|gov|edu|io|co|ac|nic)\b/i.test(s) && !/^https?:/i.test(s) && !/^www\./i.test(s)) return null;
      return s.toLowerCase().replace(/^https?:\/\//,"").replace(/^www\./,"").replace(/\/$/,"");
    });
    // fix url span if trailing punct trimmed: acceptable, raw may include it; value normalized
    const monAlt = Object.keys(MONTHS).sort((a,b)=>b.length-a.length).join("|");
    scan(new RegExp("\\b(\\d{1,2})(?:st|nd|rd|th)?[\\s-]+("+monAlt+")\\.?[\\s,]+(\\d{4})\\b","gi"),"date",m=>isoDate(m[1],MONTHS[m[2].toLowerCase()],m[3]));
    scan(new RegExp("\\b("+monAlt+")\\.?\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b","gi"),"date",m=>isoDate(m[2],MONTHS[m[1].toLowerCase()],m[3]));
    scan(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g,"date",m=>isoDate(m[3],m[2],m[1]));
    scan(/\b(\d{1,2})[\/.\-](\d{1,2})[\/.\-](\d{2,4})\b/g,"date",m=>{ // DD/MM/YYYY (India); swap only if impossible
      let d=+m[1],mo=+m[2]; if(mo>12&&d<=12){[d,mo]=[mo,d];} return isoDate(d,mo,m[3]); });
    scan(/\b(\d{1,2}):(\d{2})(?::\d{2})?\s*(am|pm|a\.m\.|p\.m\.)?/gi,"time",m=>{
      let h=+m[1]; const ap=(m[3]||"").toLowerCase();
      if(ap.startsWith("p")&&h<12)h+=12; if(ap.startsWith("a")&&h===12)h=0;
      return pad(h)+":"+m[2]; });
    scan(/(?:\+91[\s-]?|91[\s-]?|0)?[6-9]\d{4}[\s-]?\d{5}\b/g,"phone",m=>{
      const d=m[0].replace(/\D/g,""); return d.slice(-10); });
    scan(/(?:₹|rs\.?|inr|रुपये|रुपया)\s*([\d,]+(?:\.\d+)?)\s*(hundred|thousand|lakh|crore|million|billion|सौ|हज़ार|हजार|लाख|करोड़)?|([\d,]+(?:\.\d+)?)\s*(hundred|thousand|lakh|crore|million|billion|सौ|हज़ार|हजार|लाख|करोड़)?\s*(?:₹|rs\.?|inr|rupees?|रुपये|रुपया)/gi,
      "amount",m=>normNum((m[1]||m[3])+" "+(m[2]||m[4]||"")));
    scan(/([\d,]+(?:\.\d+)?)\s*(%|percent|प्रतिशत)/gi,"percent",m=>normNum(m[1])+"%");
    scan(/\b\d[\d,]*(?:\.\d+)?\s*(?:hundred|thousand|lakh|crore|million|billion|सौ|हज़ार|हजार|लाख|करोड़)?\b/gi,"number",m=>normNum(m[0]));
    const wordAlt = Object.keys(WORDNUM).join("|");
    scan(new RegExp("(?:^|\\s)("+wordAlt+")(?=\\s+(?:days?|hours?|minutes?|copies|pages?|दिन|घंटे|मिनट|प्रतियाँ|पृष्ठ))","gi"),"number",m=>{
      // adjust span to the word itself
      const off=m[0].length-m[1].length; m.index+=off; m[0]=m[1]; return normNum(m[1]); });
    return found.sort((a,b)=>a.start-b.start);
  }

  const SEV = {date:"high",amount:"high",phone:"high",email:"high",url:"high",time:"high",percent:"medium",number:"medium"};
  function compare(source, translation) {
    const A=extract(source), B=extract(translation);
    const pool=B.map((b,i)=>({...b,idx:i,used:false}));
    const items=[]; let matched=0;
    for(const a of A){
      const hit=pool.find(b=>!b.used&&b.type===a.type&&b.value===a.value);
      if(hit){ hit.used=true; matched++;
        items.push({status:"matched",type:a.type,severity:"none",source:a,translation:hit,
          label:a.type+" ✓ "+a.value});
      } else {
        const alt=pool.find(b=>!b.used&&b.type===a.type);
        if(alt){ alt.used=true;
          items.push({status:"changed",type:a.type,severity:SEV[a.type],source:a,translation:alt,
            label:a.type+" changed: "+a.value+" → "+alt.value});
        } else items.push({status:"missing",type:a.type,severity:SEV[a.type],source:a,translation:null,
          label:a.type+" missing in translation: "+a.value});
      }
    }
    for(const b of pool) if(!b.used)
      items.push({status:"added",type:b.type,severity:SEV[b.type],source:null,translation:b,
        label:b.type+" added in translation: "+b.value});
    const issues=items.filter(i=>i.status!=="matched");
    const score=items.length?Math.round(100*matched/items.length):100; // % of checked facts that match
    return {items,issues,matched,total:items.length,score,
      verdict:issues.length===0?"CLEAN — every checked fact matches":"DRIFT — "+issues.length+" fact issue(s) to fix"};
  }

  const EXAMPLES = {
    clean:{name:"Clean pair (format differs, facts same)",
      source:"Notice: The exam fee is ₹5,000. Last date to apply is 27 December 2026 by 3:30 PM. Call 9876543210 or email help@example.in. Details at https://www.example.in/apply. Bring 2 copies.",
      translation:"सूचना: परीक्षा शुल्क ५,००० रुपये है। आवेदन की अंतिम तिथि 27/12/2026, समय 15:30 है। कॉल करें +91 98765 43210 या ईमेल help@example.in। विवरण example.in/apply पर। दो प्रतियाँ लाएँ।"},
    drifted:{name:"Drifted pair (facts changed)",
      source:"Notice: The exam fee is ₹5,000. Last date to apply is 27 December 2026 by 3:30 PM. Call 9876543210 or email help@example.in. Details at https://www.example.in/apply. Bring 2 copies.",
      translation:"सूचना: परीक्षा शुल्क ५०० रुपये है। आवेदन की अंतिम तिथि 28/12/2026, समय 15:30 है। कॉल करें +91 98765 43211। विवरण example.in/apply पर। तीन प्रतियाँ लाएँ।"}
  };

  const SELFTESTS = [
    ["clean example is clean",()=>compare(EXAMPLES.clean.source,EXAMPLES.clean.translation).issues.length===0],
    ["drifted example flags drift",()=>compare(EXAMPLES.drifted.source,EXAMPLES.drifted.translation).issues.length>=4],
    ["Indian grouping = plain",()=>compare("Fee ₹1,00,000","शुल्क 100000 रुपये").issues.length===0],
    ["lakh word = digits",()=>compare("Fee ₹5 lakh","शुल्क ५,००,००० रुपये").issues.length===0],
    ["Devanagari digits",()=>compare("Room 42","कमरा ४२").issues.length===0],
    ["date formats equal",()=>compare("on 2026-12-27","दिनांक 27 दिसंबर 2026").issues.length===0],
    ["time 12h = 24h",()=>compare("by 3:30 PM","समय 15:30").issues.length===0],
    ["phone +91 equal",()=>compare("call 9876543210","कॉल +91 98765 43210").issues.length===0],
    ["changed amount flagged high",()=>{const r=compare("₹5,000","५०० रुपये");return r.issues[0].status==="changed"&&r.issues[0].severity==="high";}],
    ["missing email flagged",()=>compare("mail a@b.in","मेल करें").issues[0].status==="missing"],
    ["added number flagged",()=>compare("hello","नमस्ते 99").issues[0].status==="added"],
    ["empty pair clean",()=>compare("","").score===100],
  ];
  function selfTest(){ return SELFTESTS.map(([name,fn])=>{ try{return {name,pass:!!fn()};}catch(e){return {name,pass:false,error:String(e)};} }); }

  const api={extract,compare,selfTest,EXAMPLES,normNum,asciiDigits};
  if(typeof module!=="undefined"&&module.exports) module.exports=api;
  root.NoticeTwin=api;
})(typeof window!=="undefined"?window:globalThis);
