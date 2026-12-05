/* متابعة الصفقات (2026-12-05): المتابعة الجاية لكل Deal + سجّل متابعة + الديلز في Follow-ups و My Queue و Command Center */
const SX_FUHOW=[['call','📞 Call'],['wa','💬 WhatsApp'],['email','✉️ Email'],['meeting','🤝 Meeting'],['visit','🚶 Visit']];
// "Today 11:00 am" / "Late 2 days" / التاريخ
function sxDfWhen(ms){
  if(!ms) return {t:'No follow-up set',c:'p-na',late:false};
  const now=Date.now(), d0=new Date(); d0.setHours(0,0,0,0); const t0=d0.getTime(), days=Math.floor((t0-new Date(ms).setHours(0,0,0,0))/864e5);
  if(ms<now){ return {t:days>=1?'Late '+days+(days===1?' day':' days'):'Late · '+sxDT(ms).split(' · ')[1],c:'p-bad',late:true}; }
  if(ms<t0+864e5) return {t:'Today · '+sxDT(ms).split(' · ')[1],c:'p-yel',late:false};
  return {t:sxDT(ms),c:'p-prog',late:false};
}
function sxDfLocal(ms){ const d=new Date(ms), p=n=>('0'+n).slice(-2); return d.getFullYear()+'-'+p(d.getMonth()+1)+'-'+p(d.getDate())+'T'+p(d.getHours())+':'+p(d.getMinutes()); }
// الجزء اللي جوه نافذة الصفقة
function sxDfBox(o){
  if(!o.fuOpen) return '';
  const w=sxDfWhen(o.fu), fus=((o.data||{}).fus||[]).slice().reverse();
  return `<div class="sx-df"><div class="sx-dfh"><div style="flex:1"><div class="muted" style="font-size:12.5px">Next follow-up${o.fuDays?` · every ${o.fuDays===1?'day':o.fuDays+' days'} in ${esc(o.stage)}`:''}</div><span class="pill ${w.c}" style="margin-top:4px">${esc(w.t)}</span></div>
    <button class="btn primary small" onclick="sxDfOpen()">📞 Log follow-up</button></div>
    <div id="dfForm" class="hidden"></div>
    ${fus.length?`<details class="sx-hist" style="margin-top:8px"${fus.length<=3?' open':''}><summary>Follow-ups · ${fus.length}</summary>${fus.map(f=>`<div class="sx-hr"><span class="muted">${sxDT(f.at)}</span><b>${esc((SX_FUHOW.find(h=>h[0]===f.how)||['',f.how])[1])}</b><span>${esc(f.u)}</span><div class="muted" dir="auto">${bd(f.note)}</div></div>`).join('')}</details>`:''}</div>`;
}
function sxDfOpen(){
  const o=S.sx.opp, d=o.fuDays, def=new Date(); def.setDate(def.getDate()+(d||1)); def.setHours(11,0,0,0);
  const max=new Date(); max.setDate(max.getDate()+(d||30)); max.setHours(23,59,0,0);
  $('dfForm').innerHTML=`<label>What did you do?</label><div class="sx-res" id="dfHow">${SX_FUHOW.map(h=>`<button type="button" data-k="${h[0]}" onclick="document.querySelectorAll('#dfHow button').forEach(b=>b.classList.toggle('on',b===this))">${h[1]}</button>`).join('')}</div>
    <label for="dfN">What happened?</label><textarea id="dfN" rows="2" dir="auto" placeholder="e.g. Sent the company profile, he will reply tomorrow"></textarea>
    <label for="dfX">Next follow-up${d?` <span class="muted" style="font-weight:400">· at most ${d===1?'1 day':d+' days'} from now in ${esc(o.stage)}</span>`:' <span class="muted" style="font-weight:400">· optional</span>'}</label>
    <input id="dfX" type="datetime-local" value="${sxDfLocal(def.getTime())}" min="${sxDfLocal(Date.now())}"${d?` max="${sxDfLocal(max.getTime())}"`:''}>
    <div class="err sx-e" id="dfE"></div>
    <div class="mfoot"><button class="btn ghost" onclick="$('dfForm').classList.add('hidden')">Cancel</button><span class="spacer"></span><button class="btn primary" id="dfB" onclick="sxDfSave()">Save follow-up</button></div>`;
  $('dfForm').classList.remove('hidden'); $('dfN').focus();
}
async function sxDfSave(){
  const how=(document.querySelector('#dfHow button.on')||{}).dataset; const x=$('dfX').value;
  if(!how||!how.k){ $('dfE').textContent='اختار عملت المتابعة إزاي'; return; }
  if(!$('dfN').value.trim()){ $('dfE').textContent='اكتب حصل إيه'; return; }
  const done=sxBusy($('dfB'),'Saving...');
  try{ const o=await call('salesOppFu',{id:S.sx.opp.id,how:how.k,note:$('dfN').value,next:x?new Date(x).getTime():0}); toast('اتسجلت المتابعة ✓'); S.cache.sxb=null; sxPipeReload(); sxOpp(o.id,o); }
  catch(e){ done(); $('dfE').textContent=e.message; }
}
// صفوف الديلز في تاب Follow-ups
function sxDfMine(D){ const me=S.user.username; return (D.opps||[]).filter(o=>o.fuOpen&&o.fu&&o.owner===me); }
function sxDfRow(o){ const w=sxDfWhen(o.fu); return `<button class="al" onclick="sxOpp('${esc(o.id)}')"><span class="tx"><b dir="auto">${bd(o.store)}</b><span><span class="pill p-in" style="font-size:11px;padding:1px 8px;margin-right:6px">Deal · ${esc(o.stage)}</span>${o.value?sxMoney(o.value,o.cur):'No value yet'}${(o.data||{}).fuLast?' · last '+sxDT(o.data.fuLast):''}</span></span><span class="pill ${w.c}">${esc(w.t)}</span></button>`; }
// My Queue: الديلز اللي متابعتها النهاردة
function sxDfQueue(r){
  const L=r.deals||[]; if(!L.length) return '';
  return `<div class="card flush sx-dfq"><div class="chead"><h2>💼 Deals to follow up today</h2><span class="muted" style="font-size:12.5px">${L.filter(x=>x.late).length?`<b style="color:#B42318">${L.filter(x=>x.late).length} late</b> · `:''}${L.length} total</span></div>
    ${L.map(x=>{ const w=sxDfWhen(x.fu); return `<button class="al" onclick="sxOpp('${esc(x.id)}')"><span class="tx"><b dir="auto">${bd(x.store)}</b><span>${esc(x.stage)}</span></span><span class="pill ${w.c}">${esc(w.t)}</span></button>`; }).join('')}</div>`;
}
// Command Center
function sxDfBoard(B){
  const L=B.lateDeals||[];
  return `<div class="card flush"><div class="chead"><h2>Deals with a late follow-up</h2><span class="muted" style="font-size:12.5px">the next follow-up date passed</span></div>
    ${L.length?L.map(x=>`<button class="al" onclick="sxOpp('${esc(x.id)}')"><span class="tx"><b dir="auto">${bd(x.store)}</b><span>${esc(x.ownerName)} · ${esc(x.stage)} · last ${sxDT(x.last)}</span></span><span class="pill p-bad">${esc(sxDfWhen(x.fu).t)}</span></button>`).join(''):'<div class="empty" style="padding:14px">All good</div>'}</div>`;
}
