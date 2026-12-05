/* ============ Sales · المرحلة 2 (2026-11-29): من الصفقة لحد المشروع ============
   Catalog (الخدمات والباقات) · Quotation من جوه الصفقة (نسخ v1/v2 + موافقة على الخصم الكبير + طباعة PDF)
   · Quotes & Orders (الأوردر ودورة الاعتماد: Sales Manager ← Finance ← AM & Ops ← العقد والمشاريع لوحدهم).
   الأسماء بتبدأ بـ sxCat / sxQt / sxOr عشان متتخبطش مع المرحلة 1. */
S.sx2={cat:null,catAt:0,ordTab:'wait'};
const SX_QST={draft:['Draft','p-out'],pending:['Waiting approval','p-absent'],approved:['Approved · ready to send','p-prog'],declined:['Declined','p-bad'],sent:['Sent to client','p-run'],review:['Client review','p-yel'],accepted:['Client accepted','p-in'],rejected:['Client rejected','p-bad'],superseded:['Old version','p-na'],ordered:['Ordered','p-in']};
const SX_OST={open:['In approval','p-prog'],returned:['Returned','p-absent'],rejected:['Rejected','p-bad'],done:['Done','p-in']};
const sxQtPill=q=>{ const x=q.expired?['Expired','p-out']:(SX_QST[q.status]||[q.status,'p-out']); return `<span class="pill ${x[1]}">${esc(x[0])}</span>`; };
const sxOrPill=r=>{ const x=SX_OST[r.status]||[r.status,'p-out']; return `<span class="pill ${x[1]}">${esc(r.status==='open'?r.stepName:x[0])}</span>`; };
async function sxCatGet(force){
  if(!force&&S.sx2.cat&&Date.now()-S.sx2.catAt<120000) return S.sx2.cat;
  const c=await call('salesCatalog'); S.sx2.cat=c; S.sx2.catAt=Date.now(); return c;
}
const sxKindLbl=(C,k)=>(C.kinds||{})[k]||k;
const sxPer=l=>l.k==='monthly'||l.k==='recurring';

/* ================= Catalog ================= */
function viewSxCat(){
  setTop('Catalog','Services and packages we sell, with prices, scope and terms');
  const vt=S.vt;
  sxCatGet(true).then(C=>{ if(S.vt===vt) sxCatRender(C); }).catch(e=>{ $('main').innerHTML=`<div class="card err">${esc(e.message)}</div>`; });
}
function sxCatRender(C){
  const q=(S.sx2.catQ||'').toLowerCase(), L=C.items.filter(c=>!q||(c.name+' '+c.line+' '+c.scope).toLowerCase().includes(q));
  $('main').innerHTML=`<div style="display:flex;gap:10px;flex-wrap:wrap;margin-bottom:14px"><input id="sxCatQ" placeholder="Search services" value="${esc(S.sx2.catQ||'')}" style="flex:1;min-width:200px" oninput="S.sx2.catQ=this.value;clearTimeout(S.sx2.catT);S.sx2.catT=setTimeout(()=>{sxCatRender(S.sx2.cat);const i=$('sxCatQ');i.focus();i.setSelectionRange(i.value.length,i.value.length);},250)">${C.canEdit?`<button class="btn primary" onclick="sxCatEdit()">+ Add service</button>`:''}</div>
  ${L.length?`<div class="sx-cat">${L.map(c=>`<button class="sx-cat-i${c.on?'':' off'}" onclick="${C.canEdit?`sxCatEdit('${esc(c.id)}')`:`sxCatShow('${esc(c.id)}')`}">
    <div class="sx-cat-h"><b dir="auto">${bd(c.name)}</b>${c.addon?'<span class="pill p-out">Add-on</span>':''}${c.on?'':'<span class="pill p-na">Hidden</span>'}</div>
    <div class="sx-cat-p">${c.kind==='custom'?'Price per deal':sxMoney(c.price,C.currency)}${sxPer(c)||c.kind==='monthly'||c.kind==='recurring'?` <span class="muted">/ month · ${c.months} mo</span>`:''}</div>
    <div class="muted" style="font-size:12.5px">${esc([sxKindLbl(C,c.kind),c.line,c.days?c.days+' days':'',c.ptype?'→ '+c.ptype:''].filter(Boolean).join(' · '))}</div>
    ${c.scope?`<div class="sx-cat-s" dir="auto">${bd(c.scope)}</div>`:''}</button>`).join('')}</div>`
  :`<div class="card empty"><b>${C.items.length?'Nothing matches':'The catalog is empty'}</b>${C.canEdit&&!C.items.length?'Add your services and packages so the team can build quotations from them.':''}</div>`}`;
}
function sxCatShow(id){
  const C=S.sx2.cat, c=C.items.find(x=>x.id===id); if(!c) return;
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:560px"><div style="display:flex;gap:10px"><h2 style="margin:0;flex:1" dir="auto">${bd(c.name)}</h2><button class="iconbtn" onclick="closeModal()" aria-label="Close">✕</button></div>
    <div class="sx-info" style="margin-top:12px">${[['Type',sxKindLbl(C,c.kind)],['Price',c.kind==='custom'?'Per deal':sxMoney(c.price,C.currency)+(c.kind==='monthly'||c.kind==='recurring'?' / month':'')],['Months',c.months||''],['Duration',c.days?c.days+' days':''],['Service line',c.line],['Becomes a project',c.ptype]].filter(x=>x[1]).map(x=>`<div><span>${x[0]}</span><b>${esc(x[1])}</b></div>`).join('')}</div>
    ${c.scope?`<h3 style="margin:14px 0 4px">Scope</h3><div dir="auto">${bd(c.scope)}</div>`:''}${c.terms?`<h3 style="margin:14px 0 4px">Terms</h3><div dir="auto">${bd(c.terms)}</div>`:''}</div></div>`;
}
function sxCatEdit(id){
  const C=S.sx2.cat, c=id?C.items.find(x=>x.id===id):{kind:'one',on:true,months:1};
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:640px"><h2>${id?'Edit service':'New service'}</h2>
    <label for="ckN">Name</label><input id="ckN" dir="auto" value="${esc(c.name||'')}">
    <div class="row"><div><label for="ckK">Type</label><select id="ckK" onchange="sxCatKind()">${Object.keys(C.kinds).map(k=>`<option value="${k}"${c.kind===k?' selected':''}>${esc(C.kinds[k])}</option>`).join('')}</select></div>
      <div><label for="ckP">Price <span class="muted" id="ckPu" style="font-weight:400"></span></label><input id="ckP" type="number" min="0" value="${c.price||''}"></div>
      <div id="ckMw"><label for="ckM">Months</label><input id="ckM" type="number" min="1" max="60" value="${c.months||1}"></div></div>
    <div class="row"><div><label for="ckL">Service line</label><select id="ckL">${sxOpts(C.lines,c.line,'—')}</select></div><div><label for="ckT">Becomes a project</label><select id="ckT">${sxOpts(C.ptypes,c.ptype,'No project (service only)')}</select></div><div><label for="ckD">Duration (days)</label><input id="ckD" type="number" min="0" value="${c.days||''}"></div></div>
    <label for="ckS">Scope <span class="muted" style="font-weight:400">· what's included</span></label><textarea id="ckS" rows="4" dir="auto">${esc(c.scope||'')}</textarea>
    <label for="ckTr">Terms <span class="muted" style="font-weight:400">· conditions to deliver it</span></label><textarea id="ckTr" rows="2" dir="auto">${esc(c.terms||'')}</textarea>
    <div style="display:flex;gap:18px;flex-wrap:wrap;margin-top:10px"><label class="check"><input type="checkbox" id="ckA"${c.addon?' checked':''}>Add-on</label><label class="check"><input type="checkbox" id="ckO"${c.on!==false?' checked':''}>Shown to the team</label></div>
    <div class="err sx-e" id="ckE"></div>
    <div class="mfoot"><button class="btn ghost" onclick="closeModal()">Cancel</button><span class="spacer"></span><button class="btn primary" id="ckB" onclick="sxCatSave('${esc(id||'')}')">Save</button></div></div></div>`;
  sxCatKind();
}
function sxCatKind(){ const k=$('ckK').value, per=k==='monthly'||k==='recurring'; $('ckMw').style.display=per?'':'none'; $('ckPu').textContent=per?'· per month':k==='custom'?'· optional, set per deal':''; }
async function sxCatSave(id){
  const item={id,name:$('ckN').value,kind:$('ckK').value,price:Number($('ckP').value)||0,months:Number($('ckM').value)||1,line:$('ckL').value,ptype:$('ckT').value,days:Number($('ckD').value)||0,scope:$('ckS').value,terms:$('ckTr').value,addon:$('ckA').checked,on:$('ckO').checked};
  const done=sxBusy($('ckB'),'Saving...');
  try{ const C=await call('salesCatalogSave',{item}); S.sx2.cat=C; S.sx2.catAt=Date.now(); closeModal(); toast('اتحفظ ✓'); if(S.view==='slk') sxCatRender(C); }catch(e){ done(); $('ckE').textContent=e.message; }
}

/* ================= Quotation editor ================= */
async function sxQtEdit(oppId,qid){
  let C,Q=null; try{ C=await sxCatGet(); if(qid) Q=await call('salesQuoteGet',{id:qid}); }catch(e){ return sxErr(e); }
  S.sx2.qe={opp:oppId,id:qid||'',lines:Q?Q.lines.map(l=>Object.assign({},l)):[],cur:Q?Q.cur:C.currency};
  const pay=Q?Q.pay:{t:(C.pays[0]||{}).id||''}, valid=Q?Q.valid:new Date(Date.now()+C.quoteDays*864e5).toISOString().slice(0,10);
  const sentNote=Q&&['sent','review','accepted','rejected'].indexOf(Q.status)>=0?`<div class="sx-note">This version was already sent to the client. Saving makes <b>v${Q.ver+1}</b> and keeps v${Q.ver} as it is.</div>`:'';
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:980px">
    <div style="display:flex;gap:10px;align-items:flex-start"><h2 style="margin:0;flex:1">${Q?'Edit '+esc(Q.id):'New quotation'}${Q&&Q.store?` <span class="muted" style="font-weight:400" dir="auto">· ${bd(Q.store)}</span>`:''}</h2><button class="iconbtn" onclick="closeModal()" aria-label="Close">✕</button></div>${sentNote}
    <div class="tbl-wrap" style="margin-top:12px"><table id="qeT" style="min-width:860px"><tr><th>Service</th><th>Qty</th><th>Months</th><th>Price</th><th>Disc %</th><th style="text-align:right">Amount</th><th></th></tr></table></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><select id="qeAdd" style="width:auto;min-width:260px"><option value="">+ Add from the catalog…</option>${C.items.map(c=>`<option value="${esc(c.id)}">${esc(c.name)}${c.kind==='custom'?'':' · '+sxMoney(c.price,C.currency)}${c.addon?' (add-on)':''}</option>`).join('')}<option value="_custom">+ Custom item (type name and price)</option></select></div>
    <div class="row" style="margin-top:12px"><div><label for="qeD">Extra discount on the total %</label><input id="qeD" type="number" min="0" max="100" value="${Q?Q.disc:0}" oninput="sxQtTotals()"></div>
      <div><label for="qeP">Payment terms</label><select id="qeP" onchange="sxQtTotals()">${C.pays.map(t=>`<option value="${esc(t.id)}"${pay.t===t.id?' selected':''}>${esc(t.name)}</option>`).join('')}<option value="custom"${pay.t==='custom'?' selected':''}>Custom terms (needs approval)</option></select></div>
      <div><label for="qeV">Valid until</label><input id="qeV" type="date" value="${esc(valid)}"></div></div>
    <div id="qePc" class="${pay.t==='custom'?'':'hidden'}"><label for="qePt">Custom payment terms</label><textarea id="qePt" rows="2" dir="auto">${esc(pay.txt||'')}</textarea></div>
    <label for="qeN">Note to the client <span class="muted" style="font-weight:400">· shows on the quotation</span></label><textarea id="qeN" rows="2" dir="auto">${esc(Q?Q.note:'')}</textarea>
    <div class="sx-qtot" id="qeTot"></div>
    <div class="err sx-e" id="qeE"></div>
    <div class="mfoot"><button class="btn ghost" onclick="closeModal()">Cancel</button><span class="spacer"></span><button class="btn primary" id="qeB" onclick="sxQtSave()">Save quotation</button></div></div></div>`;
  $('qeAdd').onchange=e=>{ const v=e.target.value; e.target.value=''; if(!v) return; const c=C.items.find(x=>x.id===v);
    S.sx2.qe.lines.push(c?{c:c.id,n:c.name,k:c.kind,q:1,lp:c.price,pr:c.price,mo:c.months||1,d:0,sc:c.scope,pt:c.ptype,ad:c.addon}:{c:'',n:'',k:'custom',q:1,lp:0,pr:0,mo:0,d:0,sc:'',pt:''}); sxQtRows(); };
  sxQtRows();
}
function sxQtRows(){
  const C=S.sx2.cat, L=S.sx2.qe.lines, T=$('qeT'); if(!T) return;
  T.innerHTML=`<tr><th>Service</th><th>Qty</th><th>Months</th><th>Price</th><th>Disc %</th><th style="text-align:right">Amount</th><th></th></tr>`+L.map((l,i)=>`<tr>
    <td>${l.c?`<b dir="auto">${bd(l.n)}</b><div class="muted" style="font-size:12px">${esc(sxKindLbl(C,l.k))}${l.lp?' · list '+sxMoney(l.lp,S.sx2.qe.cur):''}</div>`:`<input dir="auto" placeholder="Item name" value="${esc(l.n)}" oninput="S.sx2.qe.lines[${i}].n=this.value">`}</td>
    <td><input type="number" min="1" style="width:70px" value="${l.q}" oninput="S.sx2.qe.lines[${i}].q=Number(this.value)||1;sxQtTotals()"></td>
    <td>${sxPer(l)?`<input type="number" min="1" max="60" style="width:70px" value="${l.mo||1}" oninput="S.sx2.qe.lines[${i}].mo=Number(this.value)||1;sxQtTotals()">`:'<span class="muted">—</span>'}</td>
    <td><input type="number" min="0" style="width:110px" value="${l.pr}" oninput="S.sx2.qe.lines[${i}].pr=Number(this.value)||0;if(!S.sx2.qe.lines[${i}].c)S.sx2.qe.lines[${i}].lp=S.sx2.qe.lines[${i}].pr;sxQtTotals()"></td>
    <td><input type="number" min="0" max="100" style="width:70px" value="${l.d||0}" oninput="S.sx2.qe.lines[${i}].d=Number(this.value)||0;sxQtTotals()"></td>
    <td style="text-align:right;white-space:nowrap" id="qeA${i}"></td>
    <td><button class="btn small ghost" onclick="S.sx2.qe.lines.splice(${i},1);sxQtRows()" aria-label="Remove">✕</button></td></tr>`).join('')+(L.length?'':'<tr><td colspan="7" class="muted">Add a service from the list below</td></tr>');
  sxQtTotals();
}
function sxQtAmt(l){ return (Number(l.pr)||0)*(Number(l.q)||1)*(sxPer(l)?Math.max(1,Number(l.mo)||1):1)*(1-(Number(l.d)||0)/100); }
function sxQtTotals(){
  const C=S.sx2.cat, E=S.sx2.qe; if(!$('qeTot')) return;
  E.lines.forEach((l,i)=>{ const c=$('qeA'+i); if(c) c.textContent=sxMoney(sxQtAmt(l),E.cur); });
  const sub=E.lines.reduce((s,l)=>s+sxQtAmt(l),0), disc=Number($('qeD').value)||0, net=sub*(1-disc/100), tot=net*(1+C.vat/100);
  const std=E.lines.filter(l=>l.k!=='custom'), list=std.reduce((s,l)=>s+(Number(l.lp)||0)*(Number(l.q)||1)*(sxPer(l)?Math.max(1,Number(l.mo)||1):1),0), got=std.reduce((s,l)=>s+sxQtAmt(l),0)*(1-disc/100);
  const pct=list>0?Math.round((1-got/list)*1000)/10:0, custom=$('qeP').value==='custom';
  $('qePc').classList.toggle('hidden',!custom);
  const warn=[]; if(pct>C.maxDisc) warn.push(`Discount ${pct}% is above ${C.maxDisc}%`); if(custom) warn.push('Custom payment terms');
  $('qeTot').innerHTML=`<div><span>Subtotal</span><b>${sxMoney(sub,E.cur)}</b></div>${disc?`<div><span>Discount ${disc}%</span><b>− ${sxMoney(sub-net,E.cur)}</b></div>`:''}<div><span>Before VAT</span><b>${sxMoney(net,E.cur)}</b></div><div><span>VAT ${C.vat}%</span><b>${sxMoney(net*C.vat/100,E.cur)}</b></div><div class="big"><span>Total</span><b>${sxMoney(tot,E.cur)}</b></div>
    ${warn.length?`<div class="sx-warn">⚠ ${esc(warn.join(' · '))}: the Sales Manager approves it before it goes to the client.</div>`:pct>0?`<div class="muted" style="font-size:12.5px">Total discount ${pct}% · within your limit (${C.maxDisc}%)</div>`:''}`;
}
async function sxQtSave(){
  const E=S.sx2.qe, quote={id:E.id,opp:E.opp,lines:E.lines,disc:Number($('qeD').value)||0,pay:{t:$('qeP').value,txt:$('qePt').value},valid:$('qeV').value,note:$('qeN').value};
  const done=sxBusy($('qeB'),'Saving...');
  try{ const q=await call('salesQuoteSave',{quote}); toast(E.id&&q.id!==E.id?'اتعملت نسخة جديدة v'+q.ver+' ✓':'اتحفظ ✓'); sxPipeReload&&sxPipeReload(); sxQtView(q.id); }catch(e){ done(); $('qeE').textContent=e.message; }
}

/* ================= Quotation view ================= */
async function sxQtView(id){
  let q; try{ q=await call('salesQuoteGet',{id}); }catch(e){ return sxErr(e); }
  // صفقة العرض عشان المتابعة جوه العرض
  S.sx.qOpp=null;
  if(['sent','review'].indexOf(q.status)>=0){ let o=sxOppFind(q.opp); if(!o){ try{ S.cache.sxp=await call('salesMine'); }catch(e){} o=sxOppFind(q.opp); } S.sx.qOpp=o||null; }
  S.sx2.q=q; const F=sxF()||{}, mgr=F.mgr, mine=q.owner===(S.user&&S.user.username)||mgr;
  const C=await sxCatGet().catch(()=>null);
  const acts=[];
  if(mine&&['draft','approved','declined'].indexOf(q.status)>=0) acts.push(`<button class="btn primary" id="qvS" onclick="sxQtAct('send')">${q.needs.length&&q.status!=='approved'&&!mgr?'Send for approval':'Mark as sent to client'}</button>`);
  if(mgr&&q.status==='pending') acts.push(`<button class="btn primary" onclick="sxQtAct('approve')">Approve</button><button class="btn danger" onclick="sxQtAsk('decline','Why are you declining it?')">Decline</button>`);
  if(mine&&(q.status==='sent'||q.status==='review')) acts.push(`<button class="btn" onclick="sxQtReviewAsk()">👀 Client reviewing</button><button class="btn primary" onclick="sxQtAct('accept')">Client accepted ✓</button><button class="btn" onclick="sxQtAsk('reject','Why did the client say no?')">Client rejected</button>`);
  if(mine&&q.status==='accepted') acts.push(`<button class="btn primary" onclick="sxOrNew('${esc(q.id)}')">Create order →</button>`);
  if(mine&&['ordered','superseded'].indexOf(q.status)<0) acts.push(`<button class="btn" onclick="sxQtEdit('${esc(q.opp)}','${esc(q.id)}')">✏️ Edit quotation${['sent','review','accepted','rejected'].indexOf(q.status)>=0?' (v'+(q.ver+1)+')':''}</button>`);
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:860px">
    <div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1"><h2 style="margin:0">${esc(q.id)} <span class="muted" style="font-weight:400" dir="auto">· ${bd(q.store)}</span></h2><div class="sx-tags" style="margin-top:6px">${sxQtPill(q)}<span class="pill p-out">${esc(q.ownerName)}</span>${q.valid?`<span class="pill p-out">Valid until ${fmtD(q.valid)}</span>`:''}</div></div>
      <button class="btn small" onclick="sxQtPrint()">🖨 Print / PDF</button><button class="iconbtn" onclick="closeModal()" aria-label="Close">✕</button></div>
    ${q.needs.length&&['draft','pending','declined'].indexOf(q.status)>=0?`<div class="sx-warn" style="margin-top:12px">Needs the Sales Manager: ${esc(q.needs.join(' · '))}</div>`:''}
    ${q.appr&&q.appr.dec?`<div class="sx-note" style="margin-top:10px">${q.appr.dec==='approved'?'Approved':'Declined'} by ${bd(q.appr.name||q.appr.by)}${q.appr.note?' · '+bd(q.appr.note):''}</div>`:''}
    <div class="tbl-wrap" style="margin-top:12px"><table><tr><th>Service</th><th>Qty</th><th>Months</th><th>Price</th><th>Disc</th><th style="text-align:right">Amount</th></tr>${q.lines.map(l=>`<tr><td><b dir="auto">${bd(l.n)}</b>${l.sc?`<div class="muted" style="font-size:12px;white-space:pre-line" dir="auto">${esc(l.sc)}</div>`:''}</td><td>${l.q}</td><td>${sxPer(l)?l.mo:'—'}</td><td>${sxMoney(l.pr,q.cur)}${l.lp&&l.pr<l.lp?`<div class="muted" style="font-size:11.5px;text-decoration:line-through">${sxMoney(l.lp,q.cur)}</div>`:''}</td><td>${l.d?l.d+'%':'—'}</td><td style="text-align:right">${sxMoney(sxQtAmt(l),q.cur)}</td></tr>`).join('')}</table></div>
    <div class="sx-qtot"><div><span>Subtotal</span><b>${sxMoney(q.sub,q.cur)}</b></div>${q.disc?`<div><span>Discount ${q.disc}%</span><b>− ${sxMoney(q.sub-q.net,q.cur)}</b></div>`:''}<div><span>Before VAT</span><b>${sxMoney(q.net,q.cur)}</b></div><div><span>VAT ${q.vat}%</span><b>${sxMoney(q.total-q.net,q.cur)}</b></div><div class="big"><span>Total</span><b>${sxMoney(q.total,q.cur)}</b></div></div>
    <div class="sx-info" style="margin-top:10px">${[['Payment terms',q.payName],['Note',q.note]].filter(x=>x[1]).map(x=>`<div><span>${x[0]}</span><b dir="auto">${bd(x[1])}</b></div>`).join('')}</div>
    ${q.versions&&q.versions.length>1?`<h3 style="margin:14px 0 6px">Versions</h3><div class="chips">${q.versions.map(v=>`<button class="${v.id===q.id?'on':''}" onclick="sxQtView('${esc(v.id)}')">v${v.ver} · ${esc((SX_QST[v.status]||[v.status])[0])}</button>`).join('')}</div>`:''}
    ${sxQtFuBox(q)}
    <div id="qvAsk"></div><div class="err sx-e" id="qvE"></div>
    <div class="mfoot" style="flex-wrap:wrap"><button class="btn small ghost" onclick="sxOpen('${esc(q.m)}')">Merchant 360</button><span class="spacer"></span>${acts.join('')}</div>
    ${q.hist.length?`<details class="sx-hist" style="margin-top:12px"><summary>History</summary>${q.hist.map(h=>`<div class="sx-hr"><span class="muted">${sxDT(h.at)}</span><b>${esc(h.a)}</b><span dir="auto">${bd(h.name||h.u)}${h.n?' · '+bd(h.n):''}</span></div>`).join('')}</details>`:''}
  </div></div>`;
}
function sxQtAsk(act,label){
  $('qvAsk').innerHTML=`<div class="sx-book" style="margin-top:10px"><label for="qvN">${esc(label)}</label><input id="qvN" dir="auto"><div class="mfoot"><button class="btn ghost small" onclick="$('qvAsk').innerHTML=''">Cancel</button><span class="spacer"></span><button class="btn primary small" onclick="sxQtAct('${act}',$('qvN').value)">Confirm</button></div></div>`;
  $('qvN').focus();
}
async function sxQtAct(act,note){
  try{ const q=await call('salesQuoteAct',{id:S.sx2.q.id,act,note:note||''});
    toast({send:q.status==='pending'?'اتبعت لمدير المبيعات يوافق ✓':'اتعلم إنه اتبعت للعميل ✓',approve:'اتوافق ✓',decline:'اترفض',accept:'مبروك! العميل وافق 🎉',review:'اتسجل إن العميل بيدرس العرض 👀',reject:'اتسجل'}[act]||'✓');
    sxPipeReload&&sxPipeReload(); if(S.view==='slo') viewSxOrd(); sxQtView(q.id); }
  catch(e){ $('qvE').textContent=e.message; }
}
function sxQtPrint(){
  const q=S.sx2.q, w=window.open('','_blank'); if(!w) return toast('اسمح بالـ popups عشان الطباعة');
  const money=n=>sxMoney(n,q.cur);
  w.document.write(`<!doctype html><html><head><meta charset="utf-8"><title>${esc(q.id)} · ${esc(q.store)}</title><style>
    body{font-family:-apple-system,Segoe UI,Tahoma,sans-serif;color:#10231f;margin:40px;font-size:14px}h1{margin:0;font-size:26px}.top{display:flex;justify-content:space-between;align-items:flex-start;border-bottom:3px solid #0f5c4d;padding-bottom:14px;margin-bottom:20px}
    .muted{color:#5b6b67}table{width:100%;border-collapse:collapse;margin-top:14px}th,td{padding:9px 8px;border-bottom:1px solid #e3e8e6;text-align:left;vertical-align:top}th{background:#f3f6f5;font-size:12.5px}td.r,th.r{text-align:right}
    .tot{margin-left:auto;width:320px;margin-top:14px}.tot div{display:flex;justify-content:space-between;padding:5px 0}.tot .big{font-size:18px;font-weight:700;border-top:2px solid #0f5c4d;margin-top:6px;padding-top:9px}
    .box{background:#f7f9f8;border-radius:10px;padding:12px 14px;margin-top:16px;white-space:pre-line}@media print{body{margin:18mm}}</style></head><body>
    <div class="top"><div><h1>${esc(brandName())}</h1><div class="muted">Quotation</div></div><div style="text-align:right"><b style="font-size:18px">${esc(q.id)}</b><div class="muted">Date ${fmtD(new Date(q.updated||Date.now()).toISOString().slice(0,10))}</div>${q.valid?`<div class="muted">Valid until ${fmtD(q.valid)}</div>`:''}</div></div>
    <div><span class="muted">Prepared for</span><div style="font-size:17px;font-weight:600" dir="auto">${esc(q.store)}</div>${q.contact?`<div dir="auto">${esc(q.contact)}</div>`:''}</div>
    <table><tr><th>Service</th><th>Qty</th><th>Months</th><th class="r">Price</th><th class="r">Amount</th></tr>${q.lines.map(l=>`<tr><td><b dir="auto">${esc(l.n)}</b>${l.sc?`<div class="muted" style="white-space:pre-line;font-size:12.5px" dir="auto">${esc(l.sc)}</div>`:''}</td><td>${l.q}</td><td>${sxPer(l)?l.mo:'—'}</td><td class="r">${money(l.pr)}${l.d?`<div class="muted">−${l.d}%</div>`:''}</td><td class="r">${money(sxQtAmt(l))}</td></tr>`).join('')}</table>
    <div class="tot"><div><span>Subtotal</span><b>${money(q.sub)}</b></div>${q.disc?`<div><span>Discount ${q.disc}%</span><b>− ${money(q.sub-q.net)}</b></div>`:''}<div><span>Before VAT</span><b>${money(q.net)}</b></div><div><span>VAT ${q.vat}%</span><b>${money(q.total-q.net)}</b></div><div class="big"><span>Total</span><span>${money(q.total)}</span></div></div>
    ${q.payName?`<div class="box"><b>Payment terms</b>\n${esc(q.payName)}</div>`:''}${q.note?`<div class="box" dir="auto">${esc(q.note)}</div>`:''}
    <script>setTimeout(()=>print(),300)<\/script></body></html>`);
  w.document.close();
}

/* ================= Orders ================= */
async function sxOrNew(qid){
  let D; try{ D=await call('salesOrders'); }catch(e){ return sxErr(e); }
  S.sx2.ordMeta=D; S.sx2.docs=(D.needDocs||[]).map(k=>({k,n:'',url:''}));
  const today=new Date().toISOString().slice(0,10);
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:780px">
    <div style="display:flex;gap:10px"><h2 style="margin:0;flex:1">Create order · ${esc(qid)}</h2><button class="iconbtn" onclick="closeModal()" aria-label="Close">✕</button></div>
    <p class="muted" style="margin-top:6px">After you send it: Sales Manager → Finance → Account Manager &amp; Ops. When the last one approves, the contract, payments and projects are created by themselves.</p>
    <h3 style="margin:12px 0 6px">Documents</h3><div id="orDocs"></div>
    <button class="btn small" style="margin-top:6px" onclick="S.sx2.docs.push({k:'other',n:'',url:''});sxOrDocs()">+ Another document</button>
    <div class="row" style="margin-top:12px"><div><label for="orS">Project start date</label><input id="orS" type="date" value="${today}"></div><div style="flex:2"><label for="orN">Note for the reviewers</label><input id="orN" dir="auto" placeholder="Promises made to the client, special requests..."></div></div>
    <div class="err sx-e" id="orE"></div>
    <div class="mfoot"><button class="btn ghost" onclick="closeModal()">Cancel</button><span class="spacer"></span><button class="btn primary" id="orB" onclick="sxOrCreate('${esc(qid)}')">Send for approval</button></div></div></div>`;
  sxOrDocs();
}
function sxOrDocs(){
  const D=S.sx2.ordMeta, need=D.needDocs||[];
  $('orDocs').innerHTML=S.sx2.docs.map((x,i)=>`<div class="sx-doc"><select onchange="S.sx2.docs[${i}].k=this.value" style="width:auto">${Object.keys(D.docs).map(k=>`<option value="${k}"${x.k===k?' selected':''}>${esc(D.docs[k])}${need.indexOf(k)>=0?' *':''}</option>`).join('')}</select>
    <input placeholder="Paste a link (Drive, PDF...)" value="${esc(x.url)}" oninput="S.sx2.docs[${i}].url=this.value.trim()" style="flex:2;min-width:180px">
    <label class="btn small" style="cursor:pointer">⬆ Upload<input type="file" accept=".pdf,.png,.jpg,.jpeg,.webp,.doc,.docx" class="hidden" onchange="sxOrUp(${i},this)"></label>
    ${x.url?`<a class="btn small ghost" href="${esc(x.url)}" target="_blank" rel="noopener">Open</a>`:''}<button class="btn small ghost" onclick="S.sx2.docs.splice(${i},1);sxOrDocs()" aria-label="Remove">✕</button></div>`).join('')+(need.length?`<div class="muted" style="font-size:12px">* required</div>`:'');
}
function sxOrUp(i,inp){
  const f=inp.files&&inp.files[0]; if(!f) return;
  if(f.size>8*1024*1024) return toast('الملف أكبر من 8 ميجا');
  const rd=new FileReader(); toast('بيترفع...');
  rd.onload=async()=>{ try{ const r=await call('salesUpload',{data:rd.result,name:f.name}); S.sx2.docs[i].url=r.url; S.sx2.docs[i].n=r.name; sxOrDocs(); toast('اترفع ✓'); }catch(e){ sxErr(e); } };
  rd.readAsDataURL(f);
}
async function sxOrCreate(qid){
  const done=sxBusy($('orB'),'Sending...');
  try{ const r=await call('salesOrderCreate',{order:{q:qid,docs:S.sx2.docs.filter(x=>x.url),start:$('orS').value,note:$('orN').value}}); toast('الأوردر اتبعت لمدير المبيعات ✓'); go('slo',{id:r.id}); }
  catch(e){ done(); $('orE').textContent=e.message; }
}
function viewSxOrd(opts){
  setTop('Quotes & Orders','Quotations, orders and their approvals until the project starts');
  const vt=S.vt, F=sxF()||{};
  if(opts&&opts.tab) S.sx2.ordTab=opts.tab;
  Promise.all([call('salesOrders'),F.only==='orders'?Promise.resolve({quotes:[]}):call('salesQuotes')]).then(([D,Q])=>{ if(S.vt!==vt) return; S.sx2.ordMeta=D; S.sx2.quotes=Q.quotes; sxOrdRender(); if(opts&&opts.id){ const id=opts.id; opts.id=null; sxOr(id); } })
    .catch(e=>{ if(S.vt===vt) $('main').innerHTML=`<div class="card err">${esc(e.message)}</div>`; });
}
function sxOrdRender(){
  const D=S.sx2.ordMeta, F=sxF()||{}, Q=S.sx2.quotes||[];
  const wait=D.orders.filter(r=>D.wait.indexOf(r.id)>=0);
  const tabs=[['wait','Waiting for me',wait.length+D.quotesWait.length]].concat(F.only==='orders'?[]:[['quotes','Quotations',Q.length]],[['orders','Orders',D.orders.length]]);
  const tab=tabs.some(t=>t[0]===S.sx2.ordTab)?S.sx2.ordTab:'wait';
  const qRow=q=>`<button class="al" onclick="sxQtView('${esc(q.id)}')"><span class="tx"><b><span dir="auto">${bd(q.store)}</span> · ${esc(q.id)}</b><span>${esc(q.ownerName)} · ${sxMoney(q.total,q.cur)}${q.needs.length?' · '+esc(q.needs.join(' · ')):''} · ${sxDT(q.updated)}</span></span>${sxQtPill(q)}</button>`;
  const oRow=r=>`<button class="al" onclick="sxOr('${esc(r.id)}')"><span class="tx"><b><span dir="auto">${bd(r.store)}</span> · ${esc(r.id)}</b><span>${esc(r.ownerName)}${r.quote?' · '+sxMoney(r.quote.total,r.quote.cur):''}${r.amName?' · AM '+esc(r.amName):''} · ${sxDT(r.updated)}</span></span>${sxOrPill(r)}</button>`;
  let body;
  if(tab==='wait') body=(D.quotesWait.length?`<h3 style="margin:0 0 8px">Quotations to approve</h3><div class="card flush" style="margin-bottom:14px">${D.quotesWait.map(qRow).join('')}</div>`:'')+`<div class="card flush">${wait.length?wait.map(oRow).join(''):'<div class="empty"><b>Nothing waiting for you</b>Orders that need your approval show up here.</div>'}</div>`;
  else if(tab==='quotes') body=`<div class="card flush">${Q.length?Q.map(qRow).join(''):'<div class="empty"><b>No quotations yet</b>Open a deal → + New quotation.</div>'}</div>`;
  else body=`<div class="card flush">${D.orders.length?D.orders.map(oRow).join(''):'<div class="empty"><b>No orders yet</b>When a client accepts a quotation, press Create order.</div>'}</div>`;
  $('main').innerHTML=`<div class="chips" style="margin-bottom:14px">${tabs.map(t=>`<button class="${tab===t[0]?'on':''}" onclick="S.sx2.ordTab='${t[0]}';sxOrdRender()">${t[1]} <em class="muted">${t[2]}</em></button>`).join('')}</div>${body}`;
}
async function sxOr(id){
  let D=S.sx2.ordMeta; if(!D){ try{ D=await call('salesOrders'); S.sx2.ordMeta=D; }catch(e){ return sxErr(e); } }
  const r=D.orders.find(x=>x.id===id); if(!r) return toast('الأوردر ده مش موجود');
  S.sx2.or=r; const q=r.quote, c=r.can||{}, steps=['sm','fin','ops','done'], ix=steps.indexOf(r.step);
  const apr=k=>r.appr[k]?`<small>✓ <bdi>${esc(r.appr[k].name)}</bdi> · ${sxDT(r.appr[k].at)}</small>`:'';
  let act='';
  if(c.act==='sm') act=`<div class="row"><div><label for="oaA">Account Manager who takes the client</label><select id="oaA">${sxOpts(D.ams,r.am,'Pick')}</select></div><div style="flex:2"><label for="oaN">Note</label><input id="oaN" dir="auto" placeholder="Checked price, discount and promises"></div></div>`;
  else if(c.act==='fin') act=`<div class="row"><div style="flex:0 0 auto"><label class="check" style="margin-top:28px"><input type="checkbox" id="oaP">First payment received</label></div><div><label for="oaM">Method</label><select id="oaM">${sxOpts(D.methods,'','—')}</select></div><div><label for="oaI">Invoice no.</label><input id="oaI"></div></div><label for="oaN">Note</label><input id="oaN" dir="auto" placeholder="Payments, invoices and remaining amounts checked">`;
  else if(c.act==='ops') act=`<div class="muted" style="font-size:12.5px;margin-bottom:6px">You approve as ${c.am&&c.ops?'Account Manager and Ops':c.am?'the Account Manager':'Ops'}. When both are done the projects start.</div><label for="oaN">Note</label><input id="oaN" dir="auto" placeholder="Team / capacity / handoff notes">`;
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:860px">
    <div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1"><h2 style="margin:0">${esc(r.id)} <span class="muted" style="font-weight:400" dir="auto">· ${bd(r.store)}</span></h2><div class="sx-tags" style="margin-top:6px">${sxOrPill(r)}<span class="pill p-out">${esc(r.ownerName)}</span>${r.amName?`<span class="pill p-out">AM ${esc(r.amName)}</span>`:''}<span class="pill p-out">Start ${fmtD(r.start)}</span></div></div><button class="iconbtn" onclick="closeModal()" aria-label="Close">✕</button></div>
    <div class="sx-flow">${[['sm','Sales Manager'],['fin','Finance'],['ops','AM & Ops'],['done','Projects']].map((s,i)=>`<div class="${r.status==='rejected'&&i===ix?'bad':i<ix||r.step==='done'?'done':i===ix?'on':''}"><b>${s[1]}</b>${s[0]==='ops'?apr('am')+apr('ops'):apr(s[0])}</div>`).join('')}</div>
    ${r.status==='returned'?`<div class="sx-warn">Returned by ${esc(SX_OST.returned&&D.steps[r.ret]||r.ret)}: ${bd((r.hist.slice().reverse().find(h=>h.a==='returned')||{}).n||'')}</div>`:''}
    ${q?`<div class="sx-list" style="margin-top:12px"><button class="al" onclick="sxQtView('${esc(q.id)}')"><span class="tx"><b>Quotation ${esc(q.id)}</b><span>${q.lines.map(l=>esc(l.n)).join(' + ')}${q.payName?' · '+esc(q.payName):''}</span></span><b>${sxMoney(q.total,q.cur)}</b></button></div>`:''}
    <h3 style="margin:14px 0 6px">Documents</h3><div class="sx-list">${r.docs.length?r.docs.map(x=>`<a class="al" href="${esc(x.url)}" target="_blank" rel="noopener"><span class="tx"><b>${esc(D.docs[x.k]||x.k)}</b><span dir="auto">${esc(x.n||x.url)}</span></span><span class="muted">Open ↗</span></a>`).join(''):'<div class="empty" style="padding:12px">No documents</div>'}</div>
    ${r.note?`<div class="sx-note" style="margin-top:10px" dir="auto">${bd(r.note)}</div>`:''}
    ${r.status==='done'?`<h3 style="margin:14px 0 6px">Created</h3><div class="sx-list">${r.projects.map(p=>`<button class="al" onclick="closeModal();go('projects');setTimeout(()=>{try{viewProject('${esc(p)}')}catch(e){}},300)"><span class="tx"><b>Project ${esc(p)}</b><span>Clients &amp; Projects</span></span><span class="muted">Open</span></button>`).join('')}${r.contract?`<button class="al" onclick="closeModal();go('finance')"><span class="tx"><b>Contract and payments</b><span>Finance</span></span><span class="muted">Open</span></button>`:''}</div>`:''}
    ${c.act?`<div class="sx-book" style="margin-top:14px"><b>Your review · ${esc(r.stepName)}</b>${act}<div class="err sx-e" id="oaE"></div><div class="mfoot" style="flex-wrap:wrap"><button class="btn danger" onclick="sxOrDo('reject')">Reject</button><button class="btn" onclick="sxOrDo('return')">Return for revision</button><span class="spacer"></span><button class="btn primary" id="oaB" onclick="sxOrDo('approve')">Approve</button></div></div>`:''}
    ${c.resubmit?`<div class="sx-book" style="margin-top:14px"><b>Fix and send again</b><div id="orDocs"></div><button class="btn small" style="margin-top:6px" onclick="S.sx2.docs.push({k:'other',n:'',url:''});sxOrDocs()">+ Another document</button><label for="oaN">What did you change?</label><input id="oaN" dir="auto"><div class="err sx-e" id="oaE"></div><div class="mfoot"><span class="spacer"></span><button class="btn primary" id="oaB" onclick="sxOrDo('resubmit')">Send again</button></div></div>`:''}
    <details class="sx-hist" style="margin-top:12px"${r.status!=='open'?' open':''}><summary>History</summary>${r.hist.slice().reverse().map(h=>`<div class="sx-hr"><span class="muted">${sxDT(h.at)}</span><b>${esc(h.a)}${h.s&&h.a!=='created'?' · '+esc(D.steps[h.s]||h.s):''}</b><span dir="auto">${esc(h.name)}${h.n?' · '+bd(h.n):''}</span></div>`).join('')}</details>
  </div></div>`;
  if(c.resubmit){ S.sx2.docs=r.docs.map(x=>Object.assign({},x)); sxOrDocs(); }
}
async function sxOrDo(act){
  const r=S.sx2.or, v=id=>$(id)?$(id).value:'';
  const p={id:r.id,act,note:v('oaN')};
  if(act!=='approve'&&act!=='resubmit'&&!p.note.trim()){ $('oaE').textContent='اكتب السبب في الـ Note'; $('oaN').focus(); return; }
  if($('oaA')) p.am=v('oaA');
  if($('oaP')){ p.paid1=$('oaP').checked; p.method=v('oaM'); p.invoice=v('oaI'); }
  if(act==='resubmit') p.docs=S.sx2.docs.filter(x=>x.url);
  const done=sxBusy($('oaB'));
  try{ const x=await call('salesOrderAct',p);
    toast(x.status==='done'?'🎉 الاعتماد خلص: المشروع والعقد اتعملوا':act==='approve'?'اتوافق ✓':act==='return'?'رجع للسيلز':act==='reject'?'اترفض':'اتبعت تاني ✓');
    const D=await call('salesOrders'); S.sx2.ordMeta=D; if(S.view==='slo') sxOrdRender(); sxOr(x.id); }
  catch(e){ done(); $('oaE').textContent=e.message; }
}

/* ----- جوه الصفقة و Merchant 360 ----- */
async function sxOppQuotes(oppId){
  const box=$('opQs'); if(!box) return;
  try{ const R=await call('salesQuotes',{opp:oppId}); if(!$('opQs')) return;
    const L=R.quotes.filter(q=>q.status!=='superseded');
    box.innerHTML=(L.length?`<div class="sx-list">${L.map(q=>`<button class="al" onclick="sxQtView('${esc(q.id)}')"><span class="tx"><b>${esc(q.id)}</b><span>${sxMoney(q.total,q.cur)} · ${sxDT(q.updated)}</span></span>${sxQtPill(q)}</button>`).join('')}</div>`:'<div class="muted" style="font-size:12.5px">No quotation yet</div>');
  }catch(e){ box.innerHTML=`<div class="muted">${esc(e.message)}</div>`; }
}
function sxM360Money(D){
  const x=D.money, Q=(D.quotes||[]).filter(q=>q.status!=='superseded'), O=D.orders||[];
  let h='';
  if(x) h+=`<h3 style="margin:16px 0 6px">Money</h3><div class="sx-money"><div><span>Contract</span><b>${sxMoney(x.total,x.currency)}</b></div><div><span>Paid</span><b style="color:var(--ok)">${sxMoney(x.paid,x.currency)}</b></div><div><span>Left</span><b>${sxMoney(x.left,x.currency)}</b></div><div><span>Next payment</span><b>${x.next?sxMoney(x.next.amount,x.currency)+' · '+fmtD(x.next.due):'—'}</b></div>${x.late?`<div class="bad"><span>Late</span><b>${x.late} · ${sxMoney(x.lateAmt,x.currency)}</b></div>`:''}</div>`;
  if(Q.length) h+=`<h3 style="margin:16px 0 6px">Quotations</h3><div class="sx-list">${Q.map(q=>`<button class="al" onclick="sxQtView('${esc(q.id)}')"><span class="tx"><b>${esc(q.id)}</b><span>${esc(q.ownerName)} · ${sxMoney(q.total,q.cur)}</span></span>${sxQtPill(q)}</button>`).join('')}</div>`;
  if(O.length) h+=`<h3 style="margin:16px 0 6px">Orders</h3><div class="sx-list">${O.map(r=>`<button class="al" onclick="closeModal();go('slo',{id:'${esc(r.id)}'})"><span class="tx"><b>${esc(r.id)}</b><span>${esc(r.q)}${r.projects.length?' · '+r.projects.length+' project(s)':''}</span></span>${sxOrPill(r)}</button>`).join('')}</div>`;
  return h;
}
