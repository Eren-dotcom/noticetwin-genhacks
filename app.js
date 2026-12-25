"use strict";
const $=id=>document.getElementById(id), esc=s=>s.replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
let current=null;
function renderPane(el,text,items,side){
  const spans=items.map((it,i)=>({it,i,f:it[side]})).filter(x=>x.f).sort((a,b)=>a.f.start-b.f.start);
  let html="",pos=0;
  for(const {it,i,f} of spans){ if(f.start<pos) continue;
    html+=esc(text.slice(pos,f.start))+`<mark class="${it.status}" data-i="${i}" title="${esc(it.label)}">${esc(text.slice(f.start,f.end))}</mark>`; pos=f.end; }
  el.innerHTML=html+esc(text.slice(pos))||"<em>Nothing here yet.</em>";
}
function focus(i){
  document.querySelectorAll(".focus").forEach(e=>e.classList.remove("focus"));
  document.querySelectorAll(`[data-i="${i}"]`).forEach(e=>e.classList.add("focus"));
  const li=document.querySelector(`#items li[data-i="${i}"]`); if(li){li.classList.add("focus");li.scrollIntoView({block:"nearest"});}
}
function run(){
  const src=$("src").value,trg=$("trg").value;
  current=NoticeTwin.compare(src,trg);
  renderPane($("src-view"),src,current.items,"source");
  renderPane($("trg-view"),trg,current.items,"translation");
  $("score").textContent=(src||trg)?current.score+"%":"—";
  $("verdict").textContent=(src||trg)?current.verdict+" · "+current.matched+"/"+current.total+" facts match":"Paste both texts, or load an example.";
  $("items").innerHTML=current.items.map((it,i)=>
    `<li data-i="${i}"><span class="sev-${it.severity}">${it.status.toUpperCase()}</span> ${esc(it.label)}</li>`).join("")
    ||"<li>No dates, amounts, numbers, phone, email or links found in either text.</li>";
  document.querySelectorAll("[data-i]").forEach(e=>e.onclick=()=>focus(e.dataset.i));
}
for(const id of ["src","trg"]) $(id).addEventListener("input",run);
$("ex-clean").onclick=()=>{const e=NoticeTwin.EXAMPLES.clean;$("src").value=e.source;$("trg").value=e.translation;run();};
$("ex-drifted").onclick=()=>{const e=NoticeTwin.EXAMPLES.drifted;$("src").value=e.source;$("trg").value=e.translation;run();};
$("swap").onclick=()=>{[$("src").value,$("trg").value]=[$("trg").value,$("src").value];run();};
$("clear").onclick=()=>{$("src").value=$("trg").value="";run();};
$("selftest").onclick=()=>{const r=NoticeTwin.selfTest(),p=r.filter(x=>x.pass).length;
  $("selftest-out").textContent=p+"/"+r.length+" passed"+(p<r.length?": "+r.filter(x=>!x.pass).map(x=>x.name).join("; "):" ✓");};
$("ex-drifted").click();
