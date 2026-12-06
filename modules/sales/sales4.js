/* ============ Sales · المرحلة 4 (2026-11-30): داشبورد المقناص + MIQNAAS Sales Arena ============
   Sales Home: العمولة المتوقعة + ناقصك كام للشريحة / البونص + ترتيبك والـ streak والأرقام القياسية بتاعتك.
   Sales Arena (sla): Leaderboard + الجوايز + أبطال الشهر اللي فات + التحديات + تارجت الفريق + الإنجازات + احتفال الصفقات.
   مفيش رواتب ولا عمولات في الـ Arena. الأسماء بتبدأ بـ sxAr / sxHx / sxCele عشان متتخبطش مع حاجة تانية. */
S.sx4={per:'month'};
const SX_ARK={sales:'Sales',senior:'Senior Sales',tele:'Telesales'};
const SX_ARM={qualified:'Qualified meetings',accepted:'Accepted meetings',quotes:'Quotations',won:'Deals won',rev:'Revenue',self:'Self-generated leads'};
const SX_ARW={crusher:['Target Crusher','🎯'],closer:['Top Closer','🏆'],quality:['Quality Champion','💎'],improved:['Most Improved','🚀'],streak:['Sales Streak','🔥'],player:['Team Player','🤝']};
const sxArTk={rev:'revenue',qualified:'qualified meetings',booked:'meetings booked',won:'deals'};
function sxArAgo(ms){ const m=Math.round((Date.now()-ms)/60000); if(m<60) return m<=1?'just now':m+' min ago'; const h=Math.round(m/60); if(h<24) return h+'h ago'; const d=Math.round(h/24); return d===1?'yesterday':d+' days ago'; }
function sxArMon(m){ const d=new Date(m+'-15T12:00:00'); return isNaN(d)?m:d.toLocaleDateString('en-GB',{month:'long',year:'numeric'}); }
function sxArBar(p,cls){ const w=Math.max(0,Math.min(100,Number(p)||0)); return `<div class="sx-track${cls?' '+cls:''}"><i style="width:${w}%;${w>=100?'background:var(--ok)':''}"></i></div>`; }

/* ================= Sales Arena ================= */
function viewSxArena(){
  setTop('Sales Arena','Who is leading on results, quality and targets');
  sxArLoad();
}
function sxArLoad(fresh){
  const vt=S.vt;
  if(!S.sx4.D) $('main').innerHTML='<div class="card"><div class="skel"></div></div>';
  call('salesArena',{per:S.sx4.per,fresh:fresh?1:0}).then(D=>{ if(S.vt!==vt) return; S.sx4.D=D; sxArRender(); sxCeleCheck(D.cele); })
    .catch(e=>{ $('main').innerHTML=`<div class="card err">${esc(e.message)}</div>`; });
}
function sxArRender(){
  const D=S.sx4.D, me=D.me, B=D.board, mine=B.find(r=>r.u===me);
  const per=[['week','This week'],['month','This month'],['quarter','This quarter']];
  const cele=D.cele.length?`<div class="sx-ar-cele">${D.cele.slice(0,4).map(c=>`<div><span aria-hidden="true">🎉</span>New deal: <b>${esc(c.store||'—')}</b> · <b>${esc(c.name)}</b>${c.tele&&c.tele!==c.name?` + <b>${esc(c.tele)}</b>`:''}${c.v!=null?` · ${sxMoney(c.v,c.cur)}`:''}<em>${sxArAgo(c.at)}</em></div>`).join('')}</div>`:'';
  const aw=D.awards.map(a=>`<div class="sx-aw${a.u===me?' me':''}${a.u?'':' none'}"><div class="sx-aw-i" aria-hidden="true">${a.i}</div><div><span>${esc(a.t)}</span><b>${a.u?esc(a.name):'Up for grabs'}</b><small>${a.u?esc(a.val):esc(a.d)}</small></div></div>`).join('');
  const champs=D.champs&&D.champs.list.length?`<div class="card"><h3 style="margin:0 0 10px">🏅 Champions of ${esc(sxArMon(D.champs.month))}</h3><div class="sx-champs">${D.champs.list.map(a=>`<div class="${a.u===me?'me':''}"><span aria-hidden="true">${a.i}</span><div><small>${esc(a.t)}</small><b>${esc(a.name)}</b><em>${esc(a.val)}</em></div></div>`).join('')}</div></div>`:'';
  const medal=i=>i===1?'🥇':i===2?'🥈':i===3?'🥉':'#'+i;
  const board=B.length?`<div class="sx-lb">${B.map(r=>`<div class="sx-lb-r${r.u===me?' me':''}">
      <div class="sx-lb-n"><span class="sx-lb-k">${medal(r.rank)}</span><div><b>${esc(r.name)}${r.u===me?' <em>(you)</em>':''}</b><small>${esc(SX_ARK[r.kind]||r.kind)}${r.streak>=2?` · 🔥 ${r.streak} days`:''}${r.badges?` · 🎖 ${r.badges}`:''}</small></div></div>
      <div class="sx-lb-t">${r.pct!=null?`<div class="sx-lb-p"><span>${r.pct}%</span><small>of ${esc(sxArTk[r.tk]||'target')}</small></div>${sxArBar(r.pct)}`:'<small class="muted">No target set</small>'}</div>
      <div class="sx-lb-s"><div><b>${r.won}</b><small>deals</small></div><div><b>${r.qualified}</b><small>qualified</small></div><div><b>${r.qn?r.quality+'%':'—'}</b><small>quality</small></div>${D.amounts&&r.rev!=null?`<div><b>${sxN(r.rev)}</b><small>${esc(D.cur)}</small></div>`:''}</div>
    </div>`).join('')}</div>`:`<div class="empty"><b>No one in the Arena yet</b>The Sales Manager adds the team in Sales Settings → Team & targets.</div>`;
  const T=D.team, tb=(x,l,money)=>x?`<div class="sx-bar"><div class="sx-bar-h"><span>${l}</span><b>${x.v!=null?(money?sxMoney(x.v,D.cur):sxN(x.v))+' / '+(money?sxMoney(x.t,D.cur):sxN(x.t))+' · ':''}${x.pct}%</b></div>${sxArBar(x.pct)}</div>`:'';
  const team=(T.rev||T.qual||T.deals)?`<div class="card"><h3 style="margin:0 0 12px">Team target · ${esc(D.perName.toLowerCase())}</h3>${tb(T.rev,'Revenue',true)}${tb(T.qual,'Qualified meetings')}${tb(T.deals,'Deals')}</div>`:'';
  const ch=D.chals.length?D.chals.map(c=>sxArChal(c,D)).join(''):`<div class="empty"><b>No challenges right now</b>${D.mgr?'Start one with + New challenge.':'The Sales Manager starts them here.'}</div>`;
  const badges=B.filter(r=>(D.badges[r.u]||[]).length).map(r=>`<div class="sx-bd-r${r.u===me?' me':''}"><b>${esc(r.name)}</b><div>${(D.badges[r.u]||[]).map(k=>{ const b=D.defs.badges[k]||[k,'🎖']; return `<span class="sx-bd" title="${esc(b[0])}"><i aria-hidden="true">${b[1]}</i>${esc(b[0])}</span>`; }).join('')}</div></div>`).join('');
  $('main').innerHTML=`
  <div class="sx-ar-hd"><div><h2>MIQNAAS Sales Arena 🏟</h2><p>${mine?`You're <b>#${mine.rank}</b> of ${B.length} ${esc(D.perName.toLowerCase())}${mine.pct!=null?` at <b>${mine.pct}%</b> of your target`:''}.`:'Results, quality and targets. Not who made more calls.'}</p></div>
    <div class="sx-hello-a">${D.mgr?`<button class="btn primary" onclick="sxArChalEdit()">+ New challenge</button>${D.all&&D.all.length?`<button class="btn" onclick="sxArChalList()">Challenges</button>`:''}`:''}<button class="btn ghost" onclick="sxArLoad(1)" aria-label="Refresh">↻</button></div></div>
  ${D.on===false?'<div class="card" style="border-color:var(--warn)">The Arena is turned off for the team. Turn it on in Sales Settings → Arena.</div>':''}
  <div class="chips" style="margin:6px 0 14px">${per.map(x=>`<button class="${S.sx4.per===x[0]?'on':''}" onclick="S.sx4.per='${x[0]}';sxArLoad()">${x[1]}</button>`).join('')}</div>
  ${sxArPodium(D)}
  ${cele}
  <div class="sx-aws">${aw}</div>
  <div class="sx-2col sx-ar-2">
    <div class="card flush"><div class="chead"><h2>Leaderboard</h2><span class="muted" style="font-size:12px">ranked by % of own target</span></div>${board}</div>
    <div>${team}<div class="card"><h3 style="margin:0 0 12px">Challenges</h3>${ch}</div></div>
  </div>
  ${champs}
  ${badges?`<div class="card"><h3 style="margin:0 0 10px">Achievements</h3>${badges}</div>`:''}
  <p class="muted" style="font-size:12px">Salaries, commissions and reviews never show here: each person sees their own in Commissions.${D.amounts?'':' Revenue shows as % of target only.'}</p>`;
}
function sxArChal(c,D){
  const left=c.ended?'Ended':c.live?(()=>{ const d=Math.ceil((new Date(c.end+'T23:59:59')-Date.now())/864e5); return d<=1?'Last day':d+' days left'; })():'Starts '+sxDay(c.start);
  const goal=c.goal!=null?(c.metric==='rev'?sxMoney(c.goal,D.cur):sxN(c.goal)):'';
  const who=c.who==='tele'?'Telesales':c.who==='sales'?'Sales':'Everyone';
  const body=c.scope==='team'?`<div class="sx-bar"><div class="sx-bar-h"><span>Whole team</span><b>${c.total.v!=null?sxN(c.total.v)+(goal?' / '+goal:'')+' · ':''}${c.total.pct}%</b></div>${sxArBar(c.total.pct)}</div>`
    :c.people.map(p=>`<div class="sx-bar${p.u===D.me?' me':''}"><div class="sx-bar-h"><span>${esc(p.name)}${p.pct>=100?' ✅':''}</span><b>${p.v!=null?sxN(p.v)+' · ':''}${p.pct}%</b></div>${sxArBar(p.pct)}</div>`).join('');
  return `<div class="sx-chal${c.ended?' done':''}"><div class="sx-chal-h"><b>${esc(c.title)}</b>${D.mgr?`<button class="btn small ghost" onclick="sxArChalEdit('${esc(c.id)}')">Edit</button>`:''}</div>
    <div class="muted" style="font-size:12.5px;margin-bottom:8px">${esc(c.mName)}${goal?' · goal '+goal+(c.scope==='team'?' together':' each'):''} · ${who} · ${left}${c.prize?` · 🎁 ${esc(c.prize)}`:''}</div>${body}</div>`;
}
function sxArChalList(){
  const D=S.sx4.D;
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:640px"><h2>Challenges</h2>
    ${D.all.map(c=>`<div class="sx-chal-li"><div><b>${esc(c.title)}</b><small class="muted">${esc(SX_ARM[c.metric]||c.metric)} · ${sxDay(c.start)} → ${sxDay(c.end)}${c.status==='off'?' · off':''}</small></div><button class="btn small" onclick="sxArChalEdit('${esc(c.id)}')">Edit</button></div>`).join('')}
    <div class="mfoot"><span class="spacer"></span><button class="btn" onclick="closeModal()">Close</button></div></div></div>`;
}
function sxArChalEdit(id){
  const D=S.sx4.D, today=new Date().toISOString().slice(0,10), wk=new Date(Date.now()+6*864e5).toISOString().slice(0,10);
  const c=id?((D.all||[]).find(x=>x.id===id)||D.chals.find(x=>x.id===id)):{metric:'qualified',scope:'each',who:'all',start:today,end:wk,status:'on'};
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:560px"><h2>${id?'Edit challenge':'New challenge'}</h2>
    <label for="chT">Name</label><input id="chT" dir="auto" value="${esc(c.title||'')}" placeholder="3 qualified meetings this week">
    <div class="row"><div><label for="chM">Measured by</label><select id="chM">${Object.keys(SX_ARM).map(k=>`<option value="${k}"${c.metric===k?' selected':''}>${SX_ARM[k]}</option>`).join('')}</select></div>
      <div><label for="chG">Goal</label><input id="chG" type="number" min="1" value="${c.goal||''}"></div></div>
    <div class="row"><div><label for="chS">Who counts</label><select id="chS"><option value="each"${c.scope!=='team'?' selected':''}>Each person on their own</option><option value="team"${c.scope==='team'?' selected':''}>The team together</option></select></div>
      <div><label for="chW">Who joins</label><select id="chW"><option value="all"${!c.who||c.who==='all'?' selected':''}>Everyone</option><option value="tele"${c.who==='tele'?' selected':''}>Telesales</option><option value="sales"${c.who==='sales'?' selected':''}>Sales</option></select></div></div>
    <div class="row"><div><label for="chA">Start</label><input id="chA" type="date" value="${esc(c.start||today)}"></div><div><label for="chB">End</label><input id="chB" type="date" value="${esc(c.end||wk)}"></div></div>
    <label for="chP">Prize <span class="muted" style="font-weight:400;font-size:12px">· optional</span></label><input id="chP" dir="auto" value="${esc(c.prize||'')}" placeholder="Lunch on the company">
    ${id?`<label class="check" style="margin-top:10px"><input type="checkbox" id="chO"${c.status==='off'?' checked':''}>Turn this challenge off (hide it from the Arena)</label>`:''}
    <p class="muted" style="font-size:12.5px">Calls aren't a choice on purpose: the Arena rewards results. The team gets a notification when you start a challenge.</p>
    <div class="err sx-e" id="chE"></div>
    <div class="mfoot"><button class="btn ghost" onclick="closeModal()">Cancel</button><span class="spacer"></span><button class="btn primary" id="chBt" onclick="sxArChalSave('${esc(id||'')}')">Save</button></div></div></div>`;
}
async function sxArChalSave(id){
  const v=k=>$(k).value, chal={id:id||'',title:v('chT').trim(),metric:v('chM'),goal:Number(v('chG')),scope:v('chS'),who:v('chW'),start:v('chA'),end:v('chB'),prize:v('chP').trim(),status:$('chO')&&$('chO').checked?'off':'on'};
  const done=sxBusy($('chBt'),'Saving...');
  try{ const D=await call('salesChalSave',{chal,per:S.sx4.per}); done(); S.sx4.D=D; closeModal(); toast('اتحفظ التحدي ✓'); sxArRender(); }
  catch(e){ done(); $('chE').textContent=e.message; }
}

/* ================= إضافات Sales Home ================= */
function sxHx(H){
  const X=H.x||{}, out=[];
  if(X.comm){
    const C=X.comm, mt=m=>m==='meet'?'qualified meetings':m==='deals'?'deals':'';
    const hints=C.hints.map(h=>h.k==='tier'?`<li><b>${sxMoney(h.left,h.cur)}</b> more revenue puts you in the <b>${h.pct}%</b> tier</li>`
      :h.k==='bonus'?`<li><b>${h.metric==='rev'||!h.metric?sxMoney(h.left,h.cur):sxN(Math.ceil(h.left))+' '+mt(h.metric)}</b> ${h.metric==='rev'||!h.metric?'more revenue':'more'} unlocks your <b>${sxMoney(h.amt,h.cur)}</b> bonus</li>`
      :`<li>Reach <b>${h.at}%</b> in ${esc(h.label)} (you're at ${h.now}%) for the next campaign step</li>`).join('');
    out.push(`<div class="card sx-hx-c"><div class="sx-hx-h"><div><span>Expected commission this month</span><b>${sxMoney(C.total,C.cur)}</b><small>${sxMoney(C.sure,C.cur)} earned so far${C.paid?' · '+sxMoney(C.paid,C.cur)+' paid':''}</small></div><button class="btn small" onclick="S.sx3.cmTab='mine';go('slw')">My commissions</button></div>
      ${hints?`<ul class="sx-hx-l">${hints}</ul>`:'<p class="muted" style="margin:8px 0 0;font-size:12.5px">You\'re on the top tier of your plan. Keep going 💪</p>'}</div>`);
  }
  if(X.arena){
    const A=X.arena, R=A.rec, rec=[R.rev&&R.rev.v?['Best revenue month',sxMoney(R.rev.v,H.currency),R.rev.m]:null,R.won?['Most deals in a month',R.won.v,R.won.m]:null,R.qualified?['Most qualified meetings',R.qualified.v,R.qualified.m]:null,R.booked?['Most meetings booked',R.booked.v,R.booked.m]:null].filter(Boolean);
    out.push(`<div class="card sx-hx-a"><div class="sx-hx-h"><div><span>Sales Arena · this month</span><b>${A.rank?'#'+A.rank+' <small style="display:inline">of '+A.of+'</small>':'—'}</b><small>${A.streak?`🔥 ${A.streak}-day streak`:'Start a streak today'}${A.best>A.streak?` · best ${A.best}`:''}</small></div><button class="btn small" onclick="go('sla')">Open Arena</button></div>
      ${A.wins.length?`<div class="sx-hx-w">${A.wins.map(w=>`<span>${w.i} ${esc(w.t)}</span>`).join('')}</div>`:''}
      ${A.badges.length?`<div class="sx-hx-b">${A.badges.map(b=>`<span class="sx-bd" title="${esc(b.t)}"><i aria-hidden="true">${b.i}</i>${esc(b.t)}</span>`).join('')}</div>`:''}
      ${rec.length?`<div class="sx-hx-r">${rec.map(r=>`<div><small>${r[0]}</small><b>${typeof r[1]==='number'?sxN(r[1]):r[1]}</b><em>${esc(sxArMon(r[2]))}</em></div>`).join('')}</div>`:''}</div>`);
    sxCeleCheck(A.cele);
  }
  return out.length?`<div class="sx-hx">${out.join('')}</div>`:'';
}
// الفجوات اللي بتسخّن: ناقصك كام للشريحة / البونص (بتتحط جنب فجوات التارجت)
function sxHxGaps(H){
  const C=(H.x||{}).comm; if(!C) return '';
  return C.hints.filter(h=>h.k!=='camp').slice(0,2).map(h=>h.k==='tier'?`<div class="sx-gap hot"><b>${sxMoney(h.left,h.cur)}</b><span>to reach the ${h.pct}% commission tier</span></div>`
    :`<div class="sx-gap hot"><b>${h.metric==='rev'||!h.metric?sxMoney(h.left,h.cur):sxN(Math.ceil(h.left))}</b><span>${h.metric==='meet'?'qualified meetings to unlock':h.metric==='deals'?'deals to unlock':'to unlock'} your ${sxMoney(h.amt,h.cur)} bonus</span></div>`).join('');
}

/* ================= احتفال الصفقة ================= */
function sxCeleCheck(L){
  if(!L||!L.length) return;
  let seen=0; try{ seen=Number(localStorage.getItem('sx_cele_seen'))||0; }catch(e){}
  const fresh=L.filter(c=>c.at>seen&&Date.now()-c.at<3*864e5);
  try{ localStorage.setItem('sx_cele_seen',String(Math.max(seen,...L.map(c=>c.at)))); }catch(e){}
  if(!seen||!fresh.length) return; // أول مرة: منحتفلش بحاجة قديمة
  const c=fresh[0];
  toast('🎉 New deal: '+(c.store||'')+' · '+c.name+(c.tele&&c.tele!==c.name?' + '+c.tele:''));
  if(window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  const box=document.createElement('div'); box.className='sx-conf'; box.setAttribute('aria-hidden','true');
  const col=['#f5b301','#2bb673','#3b82f6','#ef4444','#a855f7','#f97316'];
  box.innerHTML=Array.from({length:70},(_,i)=>`<i style="left:${Math.random()*100}%;background:${col[i%col.length]};animation-delay:${(Math.random()*.6).toFixed(2)}s;animation-duration:${(2.2+Math.random()*1.4).toFixed(2)}s;transform:rotate(${Math.round(Math.random()*360)}deg)"></i>`).join('');
  document.body.appendChild(box); setTimeout(()=>box.remove(),4200);
}

/* ===== Sales Settings ← Arena: الجوايز (الأساسية: تشغيل + اسم + إيموجي · المخصصة: كل حاجة) ===== */
function sxAwTable(C,R,dis){
  R=R||S.cache.sxs; dis=dis||'';
  const D=R.awardDefs||{}, M=R.awardMetrics||{}, on=C.arena_awards||Object.keys(D), N=C.arena_names||{};
  const who=w=>`<select class="aw_w" style="min-width:120px"${dis}>${[['all','Everyone'],['tele','Telesales'],['sales','Sales']].map(x=>`<option value="${x[0]}"${(w||'all')===x[0]?' selected':''}>${x[1]}</option>`).join('')}</select>`;
  const base=Object.keys(D).map(k=>`<tr class="sxAwB" data-k="${k}"><td><input type="checkbox" class="cfAw" value="${k}"${on.indexOf(k)>=0?' checked':''}${dis} aria-label="Show"></td>
    <td><input class="aw_i" value="${esc((N[k]||{}).i||D[k][1])}" style="width:52px;text-align:center"${dis} aria-label="Emoji"></td><td><input class="aw_t" dir="auto" value="${esc((N[k]||{}).t||D[k][0])}" style="min-width:150px"${dis} aria-label="Name"></td>
    <td colspan="3" class="muted" style="font-size:12.5px">${esc(D[k][2])}</td><td></td></tr>`).join('');
  const cus=(C.arena_custom||[]).map(x=>sxAwRow(x,M,dis,who)).join('');
  return `<div class="tbl-wrap"><table style="min-width:760px"><tr><th>On</th><th>Emoji</th><th>Name</th><th>Measured by</th><th>Who</th><th>Minimum</th><th></th></tr>${base}${cus}</table></div>`;
}
function sxAwRow(x,M,dis,who){
  M=M||S.cache.sxs.awardMetrics; dis=dis||'';
  who=who||(w=>`<select class="aw_w" style="min-width:120px">${[['all','Everyone'],['tele','Telesales'],['sales','Sales']].map(y=>`<option value="${y[0]}"${(w||'all')===y[0]?' selected':''}>${y[1]}</option>`).join('')}</select>`);
  return `<tr class="sxAwC" data-id="${esc(x.id||'')}"><td><input type="checkbox" class="aw_on"${x.on!==false?' checked':''}${dis} aria-label="Show"></td>
    <td><input class="aw_i" value="${esc(x.i||'🏅')}" style="width:52px;text-align:center"${dis} aria-label="Emoji"></td><td><input class="aw_t" dir="auto" value="${esc(x.t||'')}" placeholder="Biggest deal" style="min-width:150px"${dis} aria-label="Name"></td>
    <td><select class="aw_m" style="min-width:170px"${dis}>${Object.keys(M).map(k=>`<option value="${k}"${x.m===k?' selected':''}>${esc(M[k])}</option>`).join('')}</select></td><td>${who(x.who)}</td>
    <td><input type="number" min="0" class="aw_n" value="${Number(x.min)||0}" style="width:84px"${dis} aria-label="Minimum"></td>
    <td>${dis?'':`<button class="btn small ghost" onclick="this.closest('tr').remove()" aria-label="Remove">✕</button>`}</td></tr>`;
}
function sxAwAdd(){ const t=document.querySelector('#sxAwT table'); if(!t) return; const b=t.tBodies[0]||t; b.insertAdjacentHTML('beforeend',sxAwRow({i:'🏅',m:'big',who:'all',on:true})); const L=b.querySelectorAll('.sxAwC .aw_t'); if(L.length) L[L.length-1].focus(); }
function sxAwNames(){ const o={}; document.querySelectorAll('.sxAwB').forEach(tr=>{ o[tr.dataset.k]={t:tr.querySelector('.aw_t').value.trim(),i:tr.querySelector('.aw_i').value.trim()}; }); return o; }
function sxAwCustom(){ return [...document.querySelectorAll('.sxAwC')].map(tr=>({id:tr.dataset.id,t:tr.querySelector('.aw_t').value.trim(),i:tr.querySelector('.aw_i').value.trim(),m:tr.querySelector('.aw_m').value,who:tr.querySelector('.aw_w').value,min:Number(tr.querySelector('.aw_n').value)||0,on:tr.querySelector('.aw_on').checked})).filter(x=>x.t); }

/* منصة التتويج (2026-12-06): الأول في النص بصورته وتاج، والتاني والتالت على الجنبين */
function sxArPodium(D){
  const B=(D.board||[]).filter(r=>(r.pct||0)>0||r.won>0||r.qualified>0).slice(0,3); if(!B.length) return '';
  const per=S.sx4.per==='month'?new Date().toLocaleString('en-GB',{month:'long'}):(D.perName||'');
  const card=(r,place)=>{ if(!r) return `<div class="sx-pd sx-pd-${place} empty"><div class="sx-pd-av"><div class="av">?</div></div><b>Up for grabs</b></div>`;
    const mine=r.u===D.me;
    return `<div class="sx-pd sx-pd-${place}${mine?' me':''}">
      ${place===1?'<div class="sx-pd-crown" aria-hidden="true">👑</div>':''}
      <div class="sx-pd-av"><div class="av" data-u="${esc(r.u)}">${esc(initials(r.name))}</div><span class="sx-pd-m" aria-hidden="true">${place===1?'🥇':place===2?'🥈':'🥉'}</span></div>
      ${place===1?`<div class="sx-pd-t">Top Achiever · ${esc(per)}</div>`:''}
      <b class="sx-pd-n" dir="auto">${esc(r.name)}${mine?' <em>(you)</em>':''}</b>
      <small>${esc(SX_ARK[r.kind]||r.kind)}</small>
      <div class="sx-pd-p">${r.pct!=null?r.pct+'%':'—'}<span>${r.pct!=null?'of '+esc(sxArTk[r.tk]||'target'):'no target'}</span></div>
      <div class="sx-pd-s"><div><b>${r.won}</b><small>deals</small></div><div><b>${r.qualified}</b><small>meetings</small></div></div>
      <div class="sx-pd-base">${place}</div></div>`; };
  return `<div class="sx-pdm" aria-label="Top 3">${card(B[1],2)}${card(B[0],1)}${card(B[2],3)}</div>`;
}
