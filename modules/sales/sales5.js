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
// mode: '' = متابعات بعد الميتنج (كارت الـ Follow-up) · qno = متابعات العرض ده بس (شاشة العرض)
function sxDfBox(o,qno){
  const all=((o.data||{}).fus||[]), fus=(qno?all.filter(f=>f.st==='quote'&&f.q===qno):all.filter(f=>f.st!=='quote')).slice().reverse();
  const live=o.fuOpen&&(qno?o.step==='quote':o.step==='fu');
  if(!live) return fus.length?`<details class="sx-hist" style="margin-top:12px"><summary>${qno?'Quotation follow-ups':'Follow-ups after the meeting'} · ${fus.length}</summary>${fus.map(sxDfHist).join('')}</details>`:'';
  const w=sxDfWhen(o.fu);
  return `<div class="sx-df"><div class="muted" style="font-size:12px;font-weight:600;margin-bottom:6px">${qno?'🧾 Quotation follow-ups':'📞 Follow-ups after the meeting'}</div><div class="sx-dfh"><div style="flex:1"><div class="muted" style="font-size:12.5px">Next follow-up${o.fuDays?` · every ${o.fuDays===1?'day':o.fuDays+' days'} in ${esc((SX_STEP[o.step]||[o.stage])[0])}`:''}</div><span class="pill ${w.c}" style="margin-top:4px">${esc(w.t)}</span></div>
    <button class="btn primary small" onclick="sxDfOpen()">📞 Log follow-up</button></div>
    <div id="dfForm" class="hidden"></div>
    ${fus.length?`<details class="sx-hist" style="margin-top:8px"${fus.length<=3?' open':''}><summary>Follow-ups · ${fus.length}</summary>${fus.map(sxDfHist).join('')}</details>`:''}</div>`;
}
function sxDfHist(f){ return `<div class="sx-hr"><span class="muted">${sxDT(f.at)}</span><b>${esc((SX_FUHOW.find(h=>h[0]===f.how)||['',f.how])[1])}</b><span>${esc(f.u)}</span><div class="muted" dir="auto">${bd(f.note)}</div></div>`; }
function sxDfOpen(){
  const o=S.sx.opp, d=o.fuDays, def=new Date(); def.setDate(def.getDate()+(d||1)); def.setHours(11,0,0,0);
  const max=new Date(); max.setDate(max.getDate()+(d||30)); max.setHours(23,59,0,0);
  $('dfForm').innerHTML=`<label>What did you do?</label><div class="sx-res" id="dfHow">${SX_FUHOW.map(h=>`<button type="button" data-k="${h[0]}" onclick="document.querySelectorAll('#dfHow button').forEach(b=>b.classList.toggle('on',b===this))">${h[1]}</button>`).join('')}</div>
    <label for="dfN">What happened?</label><textarea id="dfN" rows="2" dir="auto" placeholder="e.g. Sent the company profile, he will reply tomorrow"></textarea>
    <label for="dfX">Next follow-up${d?` <span class="muted" style="font-weight:400">· at most ${d===1?'1 day':d+' days'} from now in ${esc((SX_STEP[o.step]||[o.stage])[0])}</span>`:' <span class="muted" style="font-weight:400">· optional</span>'}</label>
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
  try{ const o=await call('salesOppFu',{id:S.sx.opp.id,how:how.k,note:$('dfN').value,next:x?new Date(x).getTime():0}); toast('اتسجلت المتابعة ✓');
    const C=S.cache.sxp; if(C&&C.opps){ const i=C.opps.findIndex(y=>y.id===o.id); if(i>=0) C.opps[i]=o; }
    const back=S.sx.dfBack; S.sx.dfBack=''; sxPipeReload(); if(back) sxQtView(back); else sxOpp(o.id,o); }
  catch(e){ done(); $('dfE').textContent=e.message; }
}
// صفوف الديلز في تاب Follow-ups
function sxDfMine(D){ const me=S.user.username; return (D.opps||[]).filter(o=>o.fuOpen&&o.fu&&o.owner===me); }
function sxDfRow(o){ const w=sxDfWhen(o.fu), qid=(o.data||{}).qid; return `<button class="al" onclick="${o.step==='quote'&&qid?`sxQtView('${esc(qid)}')`:`sxOpp('${esc(o.id)}')`}"><span class="tx"><b dir="auto">${bd(o.store)}</b><span><span class="pill ${(SX_STEP[o.step]||['','p-prog'])[1]}" style="font-size:11px;padding:1px 8px;margin-right:6px">${esc(sxStepName(o))}</span>${o.value?sxMoney(o.value,o.cur):'No quotation yet'}${(o.data||{}).fuLast?' · last '+sxDT(o.data.fuLast):''}</span></span><span class="pill ${w.c}">${esc(w.t)}</span></button>`; }
// My Queue: الديلز اللي متابعتها النهاردة
function sxDfQueue(r){
  const L=r.deals||[]; if(!L.length) return '';
  return `<div class="card flush sx-dfq"><div class="chead"><h2>💼 Deals to follow up today</h2><span class="muted" style="font-size:12.5px">${L.filter(x=>x.late).length?`<b style="color:#B42318">${L.filter(x=>x.late).length} late</b> · `:''}${L.length} total</span></div>
    ${L.map(x=>{ const w=sxDfWhen(x.fu); return `<button class="al" onclick="${x.step==='quote'&&x.qid?`sxQtView('${esc(x.qid)}')`:`sxOpp('${esc(x.id)}')`}"><span class="tx"><b dir="auto">${bd(x.store)}</b><span>${esc(sxStepName(x))}</span></span><span class="pill ${w.c}">${esc(w.t)}</span></button>`; }).join('')}</div>`;
}
// Command Center
function sxDfBoard(B){
  const L=B.lateDeals||[];
  return `<div class="card flush"><div class="chead"><h2>Deals with a late follow-up</h2><span class="muted" style="font-size:12.5px">the next follow-up date passed</span></div>
    ${L.length?L.map(x=>`<button class="al" onclick="${x.step==='quote'&&x.qid?`sxQtView('${esc(x.qid)}')`:`sxOpp('${esc(x.id)}')`}"><span class="tx"><b dir="auto">${bd(x.store)}</b><span>${esc(x.ownerName)} · ${esc(sxStepName(x))} · last ${sxDT(x.last)}</span></span><span class="pill p-bad">${esc(sxDfWhen(x.fu).t)}</span></button>`).join(''):'<div class="empty" style="padding:14px">All good</div>'}</div>`;
}

/* ===== 3 خطوات للسيلز (2026-12-05): Follow-up ← Quotation ← Deal ===== */
function sxStepName(o){ return o.step==='quote'?((o.qst||(o.data||{}).qst)==='review'?'Quotation · Client review':'Quotation · Sent'):(SX_STEP[o.step]||[o.stage])[0]; }
const SX_STEP={fu:['Follow-up','p-prog'],quote:['Quotation','p-run'],deal:['Deal','p-in'],lost:['Lost','p-bad']};
function sxStepPill(o){ const won=o.stage==='Closed-Won', x=SX_STEP[o.step]||[o.stage,'p-out']; return `<span class="pill ${won?'p-in':x[1]}">${esc(won?'Won 🎉':x[0])}</span>`; }
function sxDealRow(o){ const d=o.data||{}, won=o.stage==='Closed-Won'; return `<button class="al" onclick="sxOpp('${esc(o.id)}')"><span class="tx"><b dir="auto">${bd(o.store)}</b><span>${o.value?sxMoney(o.value,o.cur):''}${d.order?' · Order '+esc(d.order):''}</span></span><span class="pill ${won?'p-in':'p-prog'}">${won?'Won 🎉':'Order in approval'}</span></button>`; }
async function sxOpp(id,o){
  try{ await sxMeta(); }catch(e){ return sxErr(e); }
  o=o||sxOppFind(id);
  if(!o){ try{ S.cache.sxp=await call('salesMine'); }catch(e){} o=sxOppFind(id); }
  if(!o) return toast('الفرصة دي مش موجودة');
  S.sx.opp=o; S.sx.dfBack=''; S.sx.dfQ=''; const d=o.data||{}, F=sxF()||{}, mine=o.owner===S.user.username||F.mgr, won=o.stage==='Closed-Won';
  const steps=[['fu','Follow-up','📞'],['quote','Quotation','🧾'],['deal','Deal','💼']], ix=steps.findIndex(x=>x[0]===o.step);
  const acts=[];
  if(mine&&o.step==='fu') acts.push(`<button class="btn primary" onclick="sxOppQuote()">🧾 Make quotation</button>`);
  if(o.step==='quote'&&d.qid) acts.push(`<button class="btn primary" onclick="sxQtView('${esc(d.qid)}')">🧾 Open quotation · follow-ups inside</button>`);
  if(mine&&(o.step==='fu'||o.step==='quote')) acts.push(`<button class="btn ghost" onclick="sxOppLostAsk()">✕ Lost</button>`);
  if(o.step==='deal'&&d.order) acts.push(`<button class="btn primary" onclick="closeModal();go('slo',{id:'${esc(d.order)}'})">Open order ${esc(d.order)} →</button>`);
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:680px">
    <div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1;min-width:0"><h2 style="margin:0" dir="auto">${bd(o.store)}</h2><div class="muted" style="margin-top:4px">${esc(o.ownerName)}${o.teleName?' · booked by '+esc(o.teleName):''}${o.value?' · '+sxMoney(o.value,o.cur):''}</div></div><button class="btn small ghost" onclick="sxOpen('${esc(o.m)}')">Merchant 360</button><button class="iconbtn" onclick="closeModal()" aria-label="Close">✕</button></div>
    ${o.step==='lost'?`<div class="sx-warn" style="margin-top:12px">Lost${o.lost?': '+bd(o.lost):''}</div>`:`<div class="sx-3s">${steps.map((s,i)=>`<span class="${i<ix||won?'done':i===ix?'on':''}"><em>${i<ix||won?'✓':s[2]}</em>${s[1]}</span>`).join('<i></i>')}</div>`}
    ${d.need?`<div class="sx-info" style="margin-top:4px"><div><span>Client need</span><b dir="auto">${bd(d.need)}</b></div></div>`:''}
    ${sxDfBox(o)}
    ${1?`<div style="display:flex;align-items:center;margin:14px 0 6px"><h3 style="margin:0;flex:1">Quotations</h3></div><div id="opQs"><div class="muted" style="font-size:12.5px">Loading...</div></div>`:''}
    <div id="opLost"></div><div class="err sx-e" id="opE"></div>
    ${acts.length?`<div class="mfoot" style="flex-wrap:wrap;gap:8px"><span class="spacer"></span>${acts.join('')}</div>`:''}
    ${o.hist&&o.hist.length>1?`<details class="sx-hist" style="margin-top:12px"><summary>History</summary>${o.hist.map(h=>`<div class="sx-hr"><span class="muted">${sxDT(h.at)}</span><b>${esc(h.s)}</b><span>${esc(h.u)}</span></div>`).join('')}</details>`:''}
  </div></div>`;
  sxOppQuotes(o.id);
}
async function sxOppQuote(){
  const o=S.sx.opp;
  try{ const R=await call('salesQuotes',{opp:o.id}); const open=R.quotes.find(q=>['draft','pending','approved','declined'].indexOf(q.status)>=0);
    if(open) return sxQtView(open.id);
    const last=R.quotes.find(q=>q.status!=='superseded');
    sxQtEdit(o.id,last?last.id:''); }catch(e){ sxErr(e); }
}
async function sxOppAccept(){
  const o=S.sx.opp, qid=(o.data||{}).qid; if(!qid) return;
  try{ const q=await call('salesQuoteGet',{id:qid});
    if(q.status==='sent'||q.status==='review'){ await call('salesQuoteAct',{id:qid,act:'accept'}); toast('مبروك! العميل وافق 🎉 كمّل الأوردر'); sxPipeReload(); }
    sxOrNew(qid); }catch(e){ $('opE').textContent=e.message; }
}
function sxOppLostAsk(){
  const M=S.sx.meta;
  $('opLost').innerHTML=`<div class="sx-book" style="margin-top:12px"><label for="opLR">Why did we lose it?</label><select id="opLR">${sxOpts(M.cfg.lost_reasons,'','Pick a reason')}</select><div class="mfoot"><button class="btn ghost small" onclick="$('opLost').innerHTML=''">Cancel</button><span class="spacer"></span><button class="btn danger small" id="opLB" onclick="sxOppLost()">Mark as lost</button></div></div>`;
}
async function sxOppLost(){
  const r=$('opLR').value; if(!r){ $('opE').textContent='اختار السبب'; return; }
  const done=sxBusy($('opLB'));
  try{ const o=await call('salesOppStage',{id:S.sx.opp.id,stage:'Closed-Lost',lost:r}); toast('اتسجلت Lost'); sxPipeReload(); sxOpp(o.id,o); }catch(e){ done(); $('opE').textContent=e.message; }
}

/* متابعة جوه شاشة العرض + Client review (2026-12-05) */
function sxQtFuBox(q){
  const o=S.sx.qOpp; if(!o||!o.fuOpen) return '';
  S.sx.opp=o; S.sx.dfBack=q.id; S.sx.dfQ=q.no;
  return sxDfBox(o,q.no);
}
function sxQtReviewAsk(){
  const d=new Date(); d.setDate(d.getDate()+2); const v=d.toISOString().slice(0,10);
  $('qvAsk').innerHTML=`<div class="sx-book" style="margin-top:10px"><b>👀 The client is studying the quotation</b><div class="row"><div><label for="qvBy">He will reply by <span class="muted" style="font-weight:400">· optional</span></label><input id="qvBy" type="date" value="${v}" min="${new Date().toISOString().slice(0,10)}"></div><div style="flex:2"><label for="qvN">Note</label><input id="qvN" dir="auto" placeholder="e.g. Studying it with his partner"></div></div>
    <div class="mfoot"><button class="btn ghost small" onclick="$('qvAsk').innerHTML=''">Cancel</button><span class="spacer"></span><button class="btn primary small" onclick="sxQtReview()">Save</button></div></div>`;
}
async function sxQtReview(){
  const by=$('qvBy').value?new Date($('qvBy').value+'T11:00:00').getTime():0;
  try{ const q=await call('salesQuoteAct',{id:S.sx2.q.id,act:'review',by,note:$('qvN').value}); toast('اتسجل إن العميل بيدرس العرض 👀'); try{ S.cache.sxp=await call('salesMine'); }catch(e){} sxPipeReload(); sxQtView(q.id); }
  catch(e){ $('qvE').textContent=e.message; }
}
