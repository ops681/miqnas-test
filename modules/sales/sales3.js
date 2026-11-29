/* ============ Sales · المرحلة 3 (2026-11-29): الحملات + العمولات ============
   Campaigns (slg): حملة بمدة وفئة مستهدفة وتارجت وفريق، والليدز بتتعلّم عليها، والأرقام بتتحسب لوحدها.
   Commissions (slw): عمولاتي + الفريق (اعتماد وصرف) + خطط العمولات بنسخ وتاريخ سريان.
   الأسماء بتبدأ بـ sxCg / sxCm / sxPl عشان متتخبطش مع المراحل اللي قبلها. */
S.sx3={cmTab:'',month:''};
const SX_GST={draft:['Draft','p-out'],active:['Active','p-in'],paused:['Paused','p-absent'],done:['Done','p-na'],ended:['Ended','p-na']};
const SX_LST={estimated:['Estimated','p-out'],earned:['Earned','p-prog'],approved:['Approved','p-run'],paid:['Paid','p-in'],void:['Rejected','p-bad']};
const sxCgPill=g=>{ const x=SX_GST[g.live]||[g.live,'p-out']; return `<span class="pill ${x[1]}">${esc(x[0])}</span>`; };
const sxLPill=e=>{ const x=SX_LST[e.status]||[e.status,'p-out']; return `<span class="pill ${x[1]}">${esc(x[0])}</span>`; };
const sxChecks=(cls,L,sel,dis)=>`<div class="sx-ppl" style="max-height:none">${(L||[]).map(x=>{ const k=typeof x==='object'?x.u:x, l=typeof x==='object'?x.name:x; return `<label class="check"><input type="checkbox" class="${cls}" value="${esc(k)}"${(sel||[]).indexOf(k)>=0?' checked':''}${dis||''}>${esc(l)}</label>`; }).join('')}</div>`;
const sxCkd=cls=>[...document.querySelectorAll('.'+cls+':checked')].map(x=>x.value);

/* ================= Campaigns ================= */
function viewSxCamp(opts){
  setTop('Campaigns','Each campaign: who we target, for how long, the target and what it brought in');
  const vt=S.vt;
  call('salesCamps').then(D=>{ if(S.vt!==vt) return; S.sx3.cg=D; sxCgRender(); if(opts&&opts.id) sxCg(opts.id); }).catch(e=>{ $('main').innerHTML=`<div class="card err">${esc(e.message)}</div>`; });
}
function sxCgRender(){
  const D=S.sx3.cg;
  $('main').innerHTML=`${D.canEdit?`<div style="display:flex;justify-content:flex-end;margin-bottom:14px"><button class="btn primary" onclick="sxCgEdit()">+ New campaign</button></div>`:''}
  ${D.list.length?`<div class="sx-cat">${D.list.map(g=>{ const s=g.stats; return `<button class="sx-cat-i" onclick="sxCg('${esc(g.id)}')">
    <div class="sx-cat-h"><b dir="auto">${bd(g.name)}</b>${sxCgPill(g)}</div>
    <div class="muted" style="font-size:12.5px">${esc(g.start)}${g.end?' → '+esc(g.end):''}${[].concat(g.platforms,g.sectors,g.cities).length?' · '+esc([].concat(g.platforms,g.sectors,g.cities).join(', ')):''}</div>
    <div class="sx-cg-k"><span><b>${sxN(s.leads)}</b>Leads</span><span><b>${sxN(s.meetings)}</b>Meetings</span><span><b>${sxN(s.deals)}</b>Deals</span><span><b>${s.conv}%</b>Conversion</span></div>
    ${g.t_rev?sxBar(s.revenue,g.t_rev,'Revenue · '+D.currency):`<div class="sx-cat-p">${sxMoney(s.revenue,D.currency)}</div>`}</button>`; }).join('')}</div>`
  :`<div class="card empty"><b>No campaigns yet</b>${D.canEdit?'Create one, then add leads to it from the campaign page.':'The Sales Manager creates campaigns.'}</div>`}`;
}
async function sxCg(id){
  let g; try{ g=await call('salesCampGet',{id}); }catch(e){ return sxErr(e); }
  S.sx3.cur=g; const s=g.stats, C=g.currency;
  const k=(l,v,cls)=>`<div${cls?` class="${cls}"`:''}><span>${l}</span><b>${v}</b></div>`;
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:860px">
    <div style="display:flex;gap:10px;align-items:flex-start"><div style="flex:1"><h2 style="margin:0" dir="auto">${bd(g.name)} ${sxCgPill(g)}</h2>
      <div class="muted" style="margin-top:4px">${esc(g.start)}${g.end?' → '+esc(g.end):''} · by ${esc(g.byName)}</div></div><button class="iconbtn" onclick="closeModal()" aria-label="Close">✕</button></div>
    ${g.goal?`<p dir="auto" style="margin:10px 0 0">${bd(g.goal)}</p>`:''}
    <div class="sx-tags" style="margin-top:10px">${[].concat(g.platforms,g.sectors,g.cities,g.services).map(x=>`<span class="pill p-out">${esc(x)}</span>`).join('')}</div>
    <h3 style="margin:16px 0 6px">Results</h3>
    <div class="sx-money">${k('Leads',sxN(s.leads))}${k('Worked',sxN(s.worked))}${k('Meetings',sxN(s.meetings))}${k('Qualified',sxN(s.qualified))}${k('Quotations',sxN(s.quotes))}${k('Deals',sxN(s.deals))}${k('Revenue',sxMoney(s.revenue,C))}${k('Collected <em class="muted" style="font-style:normal">before VAT</em>',sxMoney(s.collected,C))}${k('Lead → deal',s.conv+'%')}${k('Lead → meeting',s.meetRate+'%')}</div>
    ${g.t_rev||g.t_deals||g.t_meet||g.t_leads?`<h3 style="margin:16px 0 6px">Targets</h3>${sxBar(s.revenue,g.t_rev,'Revenue')}${sxBar(s.deals,g.t_deals,'Deals')}${sxBar(s.meetings,g.t_meet,'Meetings')}${sxBar(s.leads,g.t_leads,'Leads')}`:''}
    <h3 style="margin:16px 0 6px">Team</h3>
    ${s.team.length?`<div class="tbl-wrap"><table><tr><th>Person</th><th>Leads</th><th>Calls</th><th>Meetings booked</th><th>Deals</th><th>Revenue</th><th>Conversion</th></tr>
      ${s.team.map(t=>`<tr><td>${esc(t.name)}</td><td>${sxN(t.leads)}</td><td>${sxN(t.calls)}</td><td>${sxN(t.meetings)}</td><td>${sxN(t.deals)}</td><td>${sxMoney(t.revenue,C)}${t.rev_t?` <span class="muted">/ ${sxN(t.rev_t)}</span>`:''}</td><td>${t.conv}%${t.conv_t?` <span class="muted">/ ${t.conv_t}%</span>`:''}</td></tr>`).join('')}</table></div>`:'<div class="muted">No team set.</div>'}
    <div class="muted" style="font-size:12.5px;margin-top:10px">Leads by status: ${Object.keys(g.counts).map(x=>esc(x)+' '+g.counts[x]).join(' · ')||'none yet'}${s.pool?` · <b>${s.pool} waiting in the pool</b>`:''}</div>
    ${g.note?`<div class="sx-note" dir="auto" style="margin-top:10px">${bd(g.note)}</div>`:''}
    ${g.canEdit?`<div class="mfoot" style="flex-wrap:wrap"><button class="btn" onclick="sxCgEdit('${esc(g.id)}')">Edit</button><button class="btn" onclick="sxCgTag()">+ Add leads</button>${s.pool&&g.team.length?`<button class="btn" id="cgDs" onclick="sxCgDist()">Give pool leads to the team</button>`:''}<span class="spacer"></span><button class="btn ghost" onclick="closeModal();go('sld')">Data Center</button></div>`:''}
  </div></div>`;
}
function sxCgEdit(id){
  const D=S.sx3.cg, g=id?(S.sx3.cur&&S.sx3.cur.id===id?S.sx3.cur:D.list.find(x=>x.id===id)):{status:'active',start:new Date().toISOString().slice(0,10),team:[],sectors:[],platforms:[],cities:[],services:[]};
  S.sx3.team=(g.team||[]).map(t=>({u:t.u,rev:t.rev||0,conv:t.conv||0}));
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:760px"><h2>${id?'Edit campaign':'New campaign'}</h2>
    <label for="cgN">Name</label><input id="cgN" dir="auto" value="${esc(g.name||'')}" placeholder="Salla stores → Zid">
    <label for="cgG">Goal</label><textarea id="cgG" rows="2" dir="auto">${esc(g.goal||'')}</textarea>
    <div class="row"><div><label for="cgS">Start</label><input id="cgS" type="date" value="${esc(g.start||'')}"></div><div><label for="cgE">End</label><input id="cgE" type="date" value="${esc(g.end||'')}"></div>
      <div><label for="cgSt">Status</label><select id="cgSt">${Object.keys(SX_GST).filter(k=>k!=='ended').map(k=>`<option value="${k}"${g.status===k?' selected':''}>${SX_GST[k][0]}</option>`).join('')}</select></div></div>
    <label>Platforms</label>${sxChecks('cgPl',D.platforms,g.platforms)}
    <label>Sectors</label>${sxChecks('cgSe',D.sectors,g.sectors)}
    <label>Cities</label>${sxChecks('cgCi',D.cities,g.cities)}
    <label>Services we push</label>${sxChecks('cgSv',D.lines,g.services)}
    <h3 style="margin:14px 0 4px">Targets</h3>
    <div class="row"><div><label for="cgTr">Revenue (${esc(D.currency)})</label><input id="cgTr" type="number" min="0" value="${g.t_rev||''}"></div><div><label for="cgTd">Deals</label><input id="cgTd" type="number" min="0" value="${g.t_deals||''}"></div><div><label for="cgTm">Meetings</label><input id="cgTm" type="number" min="0" value="${g.t_meet||''}"></div><div><label for="cgTl">Leads</label><input id="cgTl" type="number" min="0" value="${g.t_leads||''}"></div></div>
    <h3 style="margin:14px 0 4px">Team <span class="muted" style="font-weight:400;font-size:12.5px">· each person's targets are used by the campaign commission</span></h3>
    <div id="cgTeam"></div><button class="btn small" style="margin-top:6px" onclick="S.sx3.team.push({u:'',rev:0,conv:0});sxCgTeam()">+ Add person</button>
    <label for="cgNo">Notes</label><textarea id="cgNo" rows="2" dir="auto">${esc(g.note||'')}</textarea>
    <div class="err sx-e" id="cgEr"></div>
    <div class="mfoot"><button class="btn ghost" onclick="${id?`sxCg('${esc(id)}')`:'closeModal()'}">Cancel</button><span class="spacer"></span><button class="btn primary" id="cgB" onclick="sxCgSave('${esc(id||'')}')">Save</button></div></div></div>`;
  sxCgTeam();
}
function sxCgTeam(){
  const P=S.sx3.cg.people;
  $('cgTeam').innerHTML=S.sx3.team.length?`<div class="tbl-wrap"><table><tr><th>Person</th><th>Revenue target</th><th>Conversion target %</th><th></th></tr>${S.sx3.team.map((t,i)=>`<tr>
    <td><select onchange="S.sx3.team[${i}].u=this.value" style="min-width:160px">${sxOpts(P,t.u,'Pick')}</select></td>
    <td><input type="number" min="0" value="${t.rev||''}" onchange="S.sx3.team[${i}].rev=Number(this.value)||0" style="width:130px"></td>
    <td><input type="number" min="0" max="100" value="${t.conv||''}" onchange="S.sx3.team[${i}].conv=Number(this.value)||0" style="width:100px"></td>
    <td><button class="iconbtn" onclick="S.sx3.team.splice(${i},1);sxCgTeam()" aria-label="Remove">✕</button></td></tr>`).join('')}</table></div>`:'<div class="muted" style="font-size:13px">Only people in Sales Settings → Team show here.</div>';
}
async function sxCgSave(id){
  const v=x=>$(x).value;
  const camp={id,name:v('cgN'),goal:v('cgG'),start:v('cgS'),end:v('cgE'),status:v('cgSt'),platforms:sxCkd('cgPl'),sectors:sxCkd('cgSe'),cities:sxCkd('cgCi'),services:sxCkd('cgSv'),
    t_rev:Number(v('cgTr'))||0,t_deals:Number(v('cgTd'))||0,t_meet:Number(v('cgTm'))||0,t_leads:Number(v('cgTl'))||0,team:S.sx3.team.filter(t=>t.u),note:v('cgNo')};
  const done=sxBusy($('cgB'),'Saving...');
  try{ const g=await call('salesCampSave',{camp}); toast('اتحفظ ✓'); if(S.view==='slg'){ S.sx3.cg=await call('salesCamps'); sxCgRender(); } sxCg(g.id); }catch(e){ done(); $('cgEr').textContent=e.message; }
}
function sxCgTag(){
  const g=S.sx3.cur, D=S.sx3.cg;
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:560px"><h2>Add leads to ${esc(g.name)}</h2>
    <p class="muted" style="margin-top:0">Pick which leads join the campaign. Leads already in another campaign are left alone unless you tick "move".</p>
    <div class="row"><div><label for="ctPl">Platform</label><select id="ctPl">${sxOpts(D.platforms,g.platforms[0]||'','Any')}</select></div><div><label for="ctSe">Sector</label><select id="ctSe">${sxOpts(D.sectors,g.sectors[0]||'','Any')}</select></div><div><label for="ctCi">City</label><select id="ctCi">${sxOpts(D.cities,g.cities[0]||'','Any')}</select></div></div>
    <div class="row"><div><label for="ctMx">How many (max)</label><input id="ctMx" type="number" min="1" max="5000" value="200"></div><div></div></div>
    <div style="display:flex;flex-direction:column;gap:6px;margin-top:10px"><label class="check"><input type="checkbox" id="ctAll">Include leads already with someone (not only the pool)</label><label class="check"><input type="checkbox" id="ctMv">Move leads from other campaigns</label></div>
    <div class="err sx-e" id="ctE"></div>
    <div class="mfoot"><button class="btn ghost" onclick="sxCg('${esc(g.id)}')">Back</button><span class="spacer"></span><button class="btn primary" id="ctB" onclick="sxCgTagGo()">Add leads</button></div></div></div>`;
}
async function sxCgTagGo(){
  const g=S.sx3.cur, done=sxBusy($('ctB'),'Adding...');
  try{ const r=await call('salesCampTag',{id:g.id,f:{platform:$('ctPl').value,sector:$('ctSe').value,city:$('ctCi').value,all:$('ctAll').checked},move:$('ctMv').checked,max:Number($('ctMx').value)||200});
    toast(r.n+' leads added'); sxCg(g.id); if(S.view==='slg'){ S.sx3.cg=await call('salesCamps'); sxCgRender(); } }catch(e){ done(); $('ctE').textContent=e.message; }
}
async function sxCgDist(){
  const g=S.sx3.cur, done=sxBusy($('cgDs'),'Giving...');
  try{ const r=await call('salesDistribute',{f:{campaign:g.id,to:g.team.map(t=>t.u)}}); toast(r.given+' leads given to the team'); sxCg(g.id); }catch(e){ done(); sxErr(e); }
}

/* ================= Commissions ================= */
function viewSxComm(opts){
  setTop('Commissions','Your commission, the team approvals and the commission plans');
  if(opts&&opts.month) S.sx3.month=opts.month;
  sxCmLoad();
}
function sxCmTabs(){ const c=S.sx3.can||{}; const t=[]; if(S.sx3.mineOk) t.push(['mine','My commission']); if(c.all) t.push(['team','Team']); if(c.plan) t.push(['plans','Plans']); return t; }
async function sxCmLoad(){
  const vt=S.vt, m=S.sx3.month||new Date().toISOString().slice(0,7), tab=S.sx3.cmTab;
  $('main').innerHTML='<div class="card"><div class="muted">Loading...</div></div>';
  try{
    if(tab==='plans'){ const P=await call('salesPlans'); if(S.vt!==vt) return; S.sx3.pl=P; return sxPlRender(); }
    let D;
    if(tab==='team') D=await call('salesComm',{month:m,team:1});
    else if(tab==='person') D=await call('salesComm',{month:m,u:S.sx3.person});
    else {
      try{ D=await call('salesComm',{month:m}); S.sx3.mineOk=!!(D.plan||(D.entries||[]).length||!D.can.all); }catch(e){ S.sx3.mineOk=false; }
      if(S.sx3.mineOk) S.sx3.cmTab='mine'; else { D=await call('salesComm',{month:m,team:1}); S.sx3.cmTab='team'; }
    }
    if(S.vt!==vt) return;
    S.sx3.cm=D; S.sx3.can=D.can; S.sx3.month=D.month;
    sxCmRender();
  }catch(e){ if(S.vt===vt) $('main').innerHTML=`<div class="card err">${esc(e.message)}</div>`; }
}
function sxCmHead(){
  const tabs=sxCmTabs(), on=S.sx3.cmTab==='person'?'team':S.sx3.cmTab;
  return `<div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin-bottom:14px"><div class="chips" style="flex:1">${tabs.map(t=>`<button class="${on===t[0]?'on':''}" onclick="S.sx3.cmTab='${t[0]}';sxCmLoad()">${t[1]}</button>`).join('')}</div>
    ${on!=='plans'?`<input type="month" value="${esc(S.sx3.month||'')}" onchange="S.sx3.month=this.value;sxCmLoad()" aria-label="Month" style="width:auto">`:''}</div>`;
}
function sxCmNum(v,c){ const n=Math.round((Number(v)||0)*100)/100; return (n<0?'−':'')+sxN(Math.abs(Math.round(n)))+' '+esc(c||''); }
function sxCmRow(e,sel){
  const D=S.sx3.cm;
  return `<tr>${sel?`<td><input type="checkbox" class="cmK" value="${esc(e.key)}"${e.status==='estimated'||e.status==='void'||e.status==='paid'?' disabled':''} aria-label="Select"></td>`:''}${sel==='team'?`<td>${esc(e.name)}</td>`:''}
    <td dir="auto">${bd(e.label)}${e.gone?' <span class="muted">(source changed)</span>':''}</td><td>${e.kind==='fixed'?esc(e.base)+'% reached':e.kind==='meet'?'1 meeting':e.kind==='camp'?'':sxCmNum(e.base,e.cur)}</td>
    <td>${e.rate?e.rate+'%':''}</td><td><b>${sxCmNum(e.amount,e.cur)}</b></td><td>${sxLPill(e)}${e.step?` <span class="muted" style="font-size:12px">· needs ${esc(D.stepNames[e.step]||e.step)}</span>`:''}</td></tr>`;
}
function sxCmRender(){
  const D=S.sx3.cm;
  if(S.sx3.cmTab==='team') return sxCmTeam();
  const T=D.totals||{}, c=T.cur||(D.plan&&D.plan.cur)||'';
  const k=(l,v,col)=>`<div><span>${l}</span><b${col?` style="color:${col}"`:''}>${sxCmNum(v,c)}</b></div>`;
  const P=D.plan, person=S.sx3.cmTab==='person';
  const hints=(D.hints||[]).map(h=>{ const n=h.next; if(h.kind==='tiers') return `${sxCmNum(n.left,h.cur)} more revenue to reach the ${n.pct}% tier`; if(h.kind==='fixed') return `${n.metric==='rev'?sxCmNum(n.left,h.cur)+' more revenue':Math.ceil(n.left)+' more '+(n.metric==='meet'?'qualified meetings':'deals')} to unlock a ${sxCmNum(n.amt,h.cur)} bonus`; if(h.kind==='camp') return `Campaign: you're at ${n.now}%, the next step is ${n.at}%`; return ''; }).filter(Boolean);
  const sel=person&&D.can.all?'one':'';
  $('main').innerHTML=sxCmHead()+`${person?`<button class="btn small ghost" style="margin-bottom:10px" onclick="S.sx3.cmTab='team';sxCmLoad()">← Team</button><h2 style="margin:0 0 10px">${esc(D.name)}</h2>`:''}
    <div class="card" style="margin-bottom:14px"><div class="sx-money">${k('Estimated',T.estimated)}${k('Earned',T.earned)}${k('Approved',T.approved)}${k('Paid',T.paid,'var(--ok)')}</div></div>
    ${hints.length?`<div class="card sx-gaps" style="margin-bottom:14px"><b>🔥 You're close</b>${hints.map(h=>`<div>${h}</div>`).join('')}</div>`:''}
    ${P?`<div class="card" style="margin-bottom:14px"><div style="display:flex;gap:10px;flex-wrap:wrap;align-items:center"><b style="flex:1">Plan v${P.ver} · from ${esc(P.from)}</b><span class="muted">${P.period==='quarter'?'Quarterly':'Monthly'} targets</span></div>
      <div class="sx-info" style="margin-top:8px">${[['Salary',P.salary?sxCmNum(P.salary,P.cur):''],['Allowances',P.allow?sxCmNum(P.allow,P.cur):''],['Revenue target',P.t_rev?sxCmNum(P.t_rev,P.cur):''],['Qualified meetings target',P.t_meet||''],['Deals target',P.t_deals||'']].filter(x=>x[1]).map(x=>`<div><span>${x[0]}</span><b>${x[1]}</b></div>`).join('')}</div>
      <div class="muted" style="font-size:12.5px;margin-top:6px">${P.rules.map(r=>esc(D.rules[r.t]||r.t)).join(' · ')||'No commission rules'}</div></div>`:`<div class="card muted" style="margin-bottom:14px">No commission plan for this month.</div>`}
    <div class="card flush">${(D.entries||[]).length?`<div class="tbl-wrap"><table><tr>${sel?'<th></th>':''}<th>What</th><th>Base</th><th>Rate</th><th>Amount</th><th>Status</th></tr>${D.entries.map(e=>sxCmRow(e,sel)).join('')}</table></div>`:'<div class="empty"><b>Nothing this month yet</b>Commission shows up here as soon as a deal closes, a meeting is qualified or money is collected.</div>'}</div>
    ${sel?sxCmActs():''}`;
}
function sxCmActs(){
  const c=S.sx3.cm.can;
  return `<div class="sx-save set-bar" style="margin-top:12px"><span class="muted" style="flex:1">Select lines, then:</span>${c.sm||c.hr?`<button class="btn" onclick="sxCmDo('void')">Reject</button><button class="btn" onclick="sxCmDo('reopen')">Reopen</button><button class="btn primary" onclick="sxCmDo('approve')">Approve</button>`:''}${c.pay?`<button class="btn primary" onclick="sxCmDo('pay')">Mark paid</button>`:''}</div>`;
}
function sxCmTeam(){
  const D=S.sx3.cm;
  $('main').innerHTML=sxCmHead()+`<div class="card flush" style="margin-bottom:14px">${D.team.length?`<div class="tbl-wrap"><table><tr><th>Person</th><th>Estimated</th><th>Earned</th><th>Approved</th><th>Paid</th><th></th></tr>
    ${D.team.map(t=>`<tr><td>${esc(t.name)}</td><td>${sxCmNum(t.estimated,t.cur)}</td><td>${sxCmNum(t.earned,t.cur)}</td><td>${sxCmNum(t.approved,t.cur)}</td><td>${sxCmNum(t.paid,t.cur)}</td><td><button class="btn small" onclick="S.sx3.cmTab='person';S.sx3.person='${esc(t.u)}';sxCmLoad()">Open</button></td></tr>`).join('')}</table></div>`:'<div class="empty"><b>No commission plans yet</b>Add plans from the Plans tab.</div>'}</div>
    <h3 style="margin:0 0 8px">Waiting for approval or payment</h3>
    <div class="card flush">${D.entries.length?`<div class="tbl-wrap"><table><tr><th><input type="checkbox" aria-label="Select all" onchange="document.querySelectorAll('.cmK:not(:disabled)').forEach(x=>x.checked=this.checked)"></th><th>Person</th><th>What</th><th>Base</th><th>Rate</th><th>Amount</th><th>Status</th></tr>${D.entries.map(e=>sxCmRow(e,'team')).join('')}</table></div>`:'<div class="empty"><b>Nothing waiting</b>Earned commission shows here for approval.</div>'}</div>
    ${D.entries.length?sxCmActs():''}`;
}
async function sxCmDo(act){
  const keys=[...document.querySelectorAll('.cmK:checked')].map(x=>x.value);
  if(!keys.length) return toast('اختار سطور الأول');
  let note='';
  if(act==='void'){ note=prompt('Why is it rejected?'); if(!note) return; }
  if(act==='pay'){ note=prompt('Payment reference (optional)','')||''; }
  try{ const person=S.sx3.cmTab==='person'?S.sx3.person:''; const r=await call('salesCommAct',{month:S.sx3.month,keys,act,note,u:person});
    toast(r.done+' done'+(r.skipped?' · '+r.skipped+' skipped (not your step or not ready)':'')); sxCmLoad(); }catch(e){ sxErr(e); }
}

/* ----- Plans ----- */
function sxPlRender(){
  const D=S.sx3.pl;
  $('main').innerHTML=sxCmHead()+`<div style="display:flex;gap:10px;margin-bottom:12px;flex-wrap:wrap"><p class="muted" style="flex:1;margin:0">A new version starts on its date. Older months keep the plan they were calculated with.</p><button class="btn primary" onclick="sxPlEdit('')">+ Plan for someone</button></div>
  <div class="card flush">${D.list.length?D.list.map(x=>`<button class="al" onclick="sxPlEdit('${esc(x.u)}')"><span class="tx"><b>${esc(x.name)}${x.kind?` <span class="muted" style="font-weight:400">· ${esc(x.kind)}</span>`:''}</b>
    <span>${x.plan?`v${x.plan.ver} from ${esc(x.plan.from)} · ${x.plan.salary?sxCmNum(x.plan.salary,x.plan.cur)+' salary · ':''}${x.plan.rules.length} rules`:'No plan yet'}${x.upcoming?` · ${x.upcoming} upcoming version`:''}</span></span><span class="muted">${x.versions.length?x.versions.length+' versions':''}</span></button>`).join(''):'<div class="empty"><b>Nobody yet</b>Add people in Sales Settings → Team, or press + Plan for someone.</div>'}</div>`;
}
function sxPlEdit(un){
  const D=S.sx3.pl, x=D.list.find(p=>p.u===un), base=x&&x.plan?JSON.parse(JSON.stringify(x.plan)):{cur:'SAR',period:'month',rules:[]};
  S.sx3.rules=base.rules||[];
  const firstOfNext=(()=>{ const d=new Date(); d.setMonth(d.getMonth()+1,1); return d.toISOString().slice(0,10); })();
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:860px"><h2>${x?'New plan version · '+esc(x.name):'New commission plan'}</h2>
    <div class="row">${x?`<input type="hidden" id="plU" value="${esc(un)}">`:`<div><label for="plU">Person</label><select id="plU">${sxOpts(D.people,'','Pick')}</select></div>`}
      <div><label for="plF">Starts on</label><input id="plF" type="date" value="${x&&x.plan?firstOfNext:new Date().toISOString().slice(0,8)+'01'}"></div>
      <div><label for="plC">Currency</label><select id="plC">${sxOpts(['SAR','EGP'],base.cur)}</select></div></div>
    <div class="row"><div><label for="plS">Salary</label><input id="plS" type="number" min="0" value="${base.salary||''}"></div><div><label for="plA">Allowances</label><input id="plA" type="number" min="0" value="${base.allow||''}"></div>
      <div><label for="plP">Targets are</label><select id="plP"><option value="month"${base.period!=='quarter'?' selected':''}>Monthly</option><option value="quarter"${base.period==='quarter'?' selected':''}>Quarterly</option></select></div></div>
    <div class="row"><div><label for="plTr">Revenue target</label><input id="plTr" type="number" min="0" value="${base.t_rev||''}"></div><div><label for="plTm">Qualified meetings target</label><input id="plTm" type="number" min="0" value="${base.t_meet||''}"></div><div><label for="plTd">Deals target</label><input id="plTd" type="number" min="0" value="${base.t_deals||''}"></div></div>
    <h3 style="margin:16px 0 4px">Commission rules</h3><p class="muted" style="margin:0 0 8px;font-size:12.5px">Default for "earned when": ${D.earn==='paid'?'when the money is collected':'when the deal closes'} (Sales Settings → Commissions). Each rule can override it.</p>
    <div id="plR"></div>
    <div style="display:flex;gap:8px;flex-wrap:wrap;margin-top:8px"><select id="plAdd" style="width:auto"><option value="">+ Add a rule…</option>${Object.keys(D.rules).map(k=>`<option value="${k}">${esc(D.rules[k])}</option>`).join('')}</select></div>
    <label for="plN">Notes</label><input id="plN" dir="auto" value="${esc(base.note||'')}">
    ${x&&x.versions.length?`<details style="margin-top:12px"><summary>Versions (${x.versions.length})</summary><div class="sx-list" style="margin-top:6px">${x.versions.map(v=>`<div class="al"><span class="tx"><b>v${v.ver} from ${esc(v.from)}</b><span>${v.salary?sxCmNum(v.salary,v.cur)+' · ':''}${v.rules.map(r=>esc(D.rules[r.t]||r.t)).join(' · ')||'no rules'} · by ${esc(v.byName)}</span></span></div>`).join('')}</div></details>`:''}
    <div class="err sx-e" id="plE"></div>
    <div class="mfoot"><button class="btn ghost" onclick="closeModal()">Cancel</button><span class="spacer"></span><button class="btn primary" id="plB" onclick="sxPlSave()">Save as new version</button></div></div></div>`;
  $('plAdd').onchange=e=>{ const t=e.target.value; if(!t) return; const def={deal:{role:'owner',src:'any',pct:5},tiers:{mode:'step',src:'any',tiers:[{from:0,pct:2},{from:20000,pct:4}]},meet:{amt:50},fixed:{metric:'rev',pct:100,amt:1000},camp:{camp:(D.camps[0]||{}).id||'',basis:'rev',steps:[{at:100,amt:1000,pct:0}]},collect:{role:'owner',pct:1}}[t]; S.sx3.rules.push(Object.assign({t},def)); e.target.value=''; sxPlRules(); };
  sxPlRules();
}
function sxPlRules(){
  const D=S.sx3.pl, R=S.sx3.rules;
  const sel=(i,k,opts,v)=>`<select onchange="S.sx3.rules[${i}].${k}=this.value" style="width:auto">${Object.keys(opts).map(o=>`<option value="${o}"${String(v)===o?' selected':''}>${esc(opts[o])}</option>`).join('')}</select>`;
  const num=(i,k,v,l,w)=>`<label class="sx-pl-f">${l}<input type="number" min="0" value="${v==null?'':v}" onchange="S.sx3.rules[${i}].${k}=Number(this.value)||0" style="width:${w||90}px"></label>`;
  const earn=(i,v)=>`<label class="sx-pl-f">Earned when${sel(i,'earn',{'':'Default','won':'Deal closes','paid':'Money collected'},v||'')}</label>`;
  const rows=(i,k,list,cols)=>`<div class="sx-pl-sub">${list.map((x,j)=>`<div>${cols.map(c=>`<label class="sx-pl-f">${c[1]}<input type="number" min="0" value="${x[c[0]]==null?'':x[c[0]]}" onchange="S.sx3.rules[${i}].${k}[${j}].${c[0]}=Number(this.value)||0" style="width:100px"></label>`).join('')}<button class="iconbtn" onclick="S.sx3.rules[${i}].${k}.splice(${j},1);sxPlRules()" aria-label="Remove">✕</button></div>`).join('')}<button class="btn small" onclick="S.sx3.rules[${i}].${k}.push({});sxPlRules()">+ Add</button></div>`;
  const campOpts={}; D.camps.forEach(g=>{ campOpts[g.id]=g.name; });
  $('plR').innerHTML=R.length?R.map((r,i)=>{
    let f='';
    if(r.t==='deal') f=`<label class="sx-pl-f">For${sel(i,'role',D.roles,r.role)}</label><label class="sx-pl-f">Leads${sel(i,'src',D.srcs,r.src)}</label>${num(i,'pct',r.pct,'% of deal')}${earn(i,r.earn)}`;
    else if(r.t==='tiers') f=`<label class="sx-pl-f">How${sel(i,'mode',{step:'Each slice at its own %',retro:'Higher tier % on the whole revenue'},r.mode)}</label><label class="sx-pl-f">Leads${sel(i,'src',D.srcs,r.src)}</label>${earn(i,r.earn)}${rows(i,'tiers',r.tiers||[],[['from','From revenue'],['pct','%']])}`;
    else if(r.t==='meet') f=num(i,'amt',r.amt,'Amount per qualified meeting',110);
    else if(r.t==='fixed') f=`<label class="sx-pl-f">Target${sel(i,'metric',{rev:'Revenue',meet:'Qualified meetings',deals:'Deals'},r.metric)}</label>${num(i,'pct',r.pct,'At % of target')}${num(i,'amt',r.amt,'Bonus amount',110)}`;
    else if(r.t==='camp') f=D.camps.length?`<label class="sx-pl-f">Campaign${sel(i,'camp',campOpts,r.camp)}</label><label class="sx-pl-f">Based on${sel(i,'basis',{rev:'% of their campaign revenue target',conv:'Lead → deal conversion %'},r.basis)}</label><label class="check sx-pl-f"><input type="checkbox"${r.replace?' checked':''} onchange="S.sx3.rules[${i}].replace=this.checked">Replaces the normal deal commission on campaign deals</label>${rows(i,'steps',r.steps||[],[['at','At %'],['amt','Bonus'],['pct','+ % of campaign revenue']])}`:'<span class="muted">Create a campaign first.</span>';
    else if(r.t==='collect') f=`<label class="sx-pl-f">For${sel(i,'role',{owner:'Deal owner (Sales)',am:'Account Manager'},r.role)}</label>${num(i,'pct',r.pct,'% of collected')}`;
    return `<div class="sx-pl-r"><div class="sx-pl-h"><b>${esc(D.rules[r.t]||r.t)}</b><button class="iconbtn" onclick="S.sx3.rules.splice(${i},1);sxPlRules()" aria-label="Remove rule">✕</button></div><div class="sx-pl-b">${f}</div></div>`;
  }).join(''):'<div class="muted" style="font-size:13px">No rules yet: salary only.</div>';
}
async function sxPlSave(){
  const v=x=>$(x).value;
  const plan={u:v('plU'),from:v('plF'),cur:v('plC'),salary:Number(v('plS'))||0,allow:Number(v('plA'))||0,period:v('plP'),t_rev:Number(v('plTr'))||0,t_meet:Number(v('plTm'))||0,t_deals:Number(v('plTd'))||0,rules:S.sx3.rules,note:v('plN')};
  const done=sxBusy($('plB'),'Saving...');
  try{ S.sx3.pl=await call('salesPlanSave',{plan}); closeModal(); toast('اتحفظ ✓'); sxPlRender(); }catch(e){ done(); $('plE').textContent=e.message; }
}
