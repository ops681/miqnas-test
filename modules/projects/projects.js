/* ============ المشاريع والتاسكات ============ */
const TSTAT = { 'Not Started':['p-out','Not Started'], 'In Progress':['p-prog','In Progress'], 'Done':['p-in','Done ✓'], 'N/A':['p-na','N/A'] };
const PSTAT = { 'Active':'p-in', 'On Hold':'p-absent', 'Launched':'p-prog', 'Cancelled':'p-out' };
const ROLE_ORDER = ['cp','sm','copy','uiux','designer','dev'];
const CP_TYPE = 'نقل كما هو';
const ROLE_T = { cp:'Store Transfer (Copy-Paste)', sm:'Store Manager', copy:'Copywriter', uiux:'UI/UX', designer:'Designer', dev:'Developer' };
S.skew = 0; S.pFilter = 'Active';

function fmtDay(v){ if(!v) return '—'; const d=new Date(v+'T12:00:00'); return isNaN(d)? v : d.toLocaleDateString('en-GB',{day:'numeric',month:'short'}); }
function liveSpan(t){ return `<span class="ttime" data-live data-total="${t.totalMs}" data-since="${t.running?t.runningSince:0}">${fmtDur(t.liveMs)}</span>`; }
function startTicks(){ tickAll(); }
function pbar(p){ return `<div class="pbar"><i style="width:${p}%"></i></div>`; }

/* ----- Projects list ----- */
S.cache={};
function busyTyping(){ const a=document.activeElement; return a && $('main').contains(a) && (a.tagName==='INPUT'||a.tagName==='TEXTAREA'); }
async function viewProjects(){
  S.proj=null; if(typeof navSave==='function') navSave();
  if(S.cache.plist) renderProjects(S.cache.plist); else $('main').innerHTML=LOADING;
  try{
    const r=await call('projList'); S.skew=Date.now()-r.now; S.cache.plist=r;
    if(S.view!=='projects' || S.proj) return;
    renderProjects(r,true);
  }catch(e){ if(!S.cache.plist) $('main').innerHTML=`<div class="card err">${esc(e.message)}</div>`; else toast(e.message); }
}
function renderProjects(r,keep){
  const y=window.scrollY;
  setTop('Projects', r.projects.length+' projects', (can('projects.manage_all')?'<button class="btn ghost" onclick="go(\'partners\')">Partners</button>':'')+(r.canCreate?'<button class="btn primary" onclick="projForm()">+ New Project</button>':''));
  {
    const P=r.projects, F=S.pFilter;
    const list=P.filter(p=>F==='all'||p.status===F);
    const active=P.filter(p=>p.status==='Active');
    $('main').innerHTML=`<div class="en">
    <div class="grid kpis">
      <div class="kpi"><b>${active.length}</b><span>Active projects</span></div>
      <div class="kpi"><b style="color:${active.some(p=>p.overdue)?'var(--bad)':'var(--brand)'}">${active.filter(p=>p.overdue).length}</b><span>Overdue</span></div>
      <div class="kpi"><b>${P.filter(p=>p.status==='Launched').length}</b><span>Launched</span></div>
      ${r.workload.length||r.running.length?`<div class="kpi"><b>${r.running.length}</b><span>Tasks running now</span></div>`:''}
    </div>
    ${r.running.length?`<div class="card" style="margin-bottom:16px"><h3>Running now</h3><div class="runlist">${r.running.map(x=>`<div class="runit"><b>${bd(x.name)}</b><span class="muted">${esc(x.task)}</span><span class="muted">· ${esc(x.client)}</span><span class="ttime" data-live data-total="0" data-since="${x.since}"></span></div>`).join('')}</div></div>`:''}
    ${r.workload.length?`<div class="card flush" style="margin-bottom:16px"><div class="chead"><h2>Team workload</h2><span class="muted" style="font-size:12.5px">Active projects each person still has work in · click a name for the details</span></div>
      ${r.workload.slice().sort((a,b)=>(b.active||0)-(a.active||0)||b.open-a.open).map(w=>`<button class="tm wl-row" onclick="wlOpen('${esc(w.u)}')"><div class="av" data-u="${esc(w.u)}">${esc(initials(w.name))}</div><div class="tx"><b>${bd(w.name)}</b> <span class="muted" style="font-size:12px">· ${esc(w.job||'')}</span><div>${(w.projects||[]).filter(p=>p.myPct<100).slice(0,3).map(p=>esc(p.client)).join(' · ')||'All parts done'}</div></div>
        <div class="nums"><b>${w.active||0} ${(w.active||0)===1?'project':'projects'}</b>${w.running?'<span style="color:var(--brand2)">● timer running</span>':''}</div></button>`).join('')}</div>`:''}
    <div class="flt">${[['Active','Active'],['On Hold','On Hold'],['Launched','Launched'],['Cancelled','Cancelled'],['all','All']].map(f=>`<button class="${F===f[0]?'on':''}" onclick="S.pFilter='${f[0]}';renderProjects(S.cache.plist)">${f[1]} <span>${f[0]==='all'?P.length:P.filter(p=>p.status===f[0]).length}</span></button>`).join('')}</div>
    ${list.length?`<div class="tbl-wrap"><table>
      <tr><th>Project</th><th>Client</th><th>Type</th><th>Account Manager</th><th>Start</th><th>Target Launch</th><th>Status</th><th style="min-width:150px">Progress</th><th>Hours</th></tr>
      ${list.map(p=>`<tr class="clk" onclick="viewProject('${esc(p.id)}')">
        <td><b>${esc(p.id)}</b></td><td><span class="pi-row">${piTag(p.id,p.client,'pi-sm')}<span>${esc(p.client)}</span></span>${p.blockers&&p.blockers.total?`<div style="margin-top:4px">${blBadge(p.blockers)}</div>`:''}</td><td>${esc(p.type)}</td><td>${esc(p.amName)||'—'}</td>
        <td>${fmtDay(p.start_date)}</td><td>${p.overdue?`<span class="pill p-bad">${fmtDay(p.target_launch)} · Overdue</span>`:fmtDay(p.target_launch)}</td>
        <td><span class="pill ${PSTAT[p.status]||'p-out'}">${esc(p.status)}</span>${leftPill(p.left)}</td>
        <td><div style="display:flex;align-items:center;gap:8px">${pbar(p.progress)}<span class="muted" style="font-size:12px">${p.progress}%</span></div></td>
        <td>${p.hours}</td></tr>`).join('')}
    </table></div>`:`<div class="card muted">No projects here.</div>`}</div>`;
    if(keep) window.scrollTo(0,y);
    startTicks();
  }
}

/* ----- Project page ----- */
async function viewProject(id,keep){
  const k='p:'+id, c=S.cache[k];
  S.proj={id}; if(typeof navSave==='function') navSave();
  if(c) renderProject(c,keep); else if(!keep) $('main').innerHTML=LOADING;
  try{
    const r=await call('projGet',{id}); S.skew=Date.now()-r.now; S.cache[k]=r;
    if(!S.proj || S.proj.id!==id) return;
    if(c && busyTyping()) return;
    renderProject(r,true);
  }catch(e){ if(!c) $('main').innerHTML=`<div class="card err">${esc(e.message)}</div>`; else toast(e.message); }
}
function renderProject(r,keep){
  S.kbTaskMap=(arguments[0]&&arguments[0].sops)||S.kbTaskMap;
  const y=window.scrollY;
  setTop(r.client, r.id+' · '+r.type);
  S.proj=r;
  S.projTeam=['am','sm','copy','uiux','designer','dev','fe','cp','cp2','joker'].map(k=>String((r.data||{})[k]||'').toLowerCase()).filter(Boolean);
  {
    const backTo = r.watching && typeof can==='function' && can('tasks.mine') ? ['viewMyTasks()','My Tasks'] : r.guest ? ["go('tasks')",'Tasks'] : S.view==='mytasks' ? ['viewMyTasks()','My Tasks'] : ['viewProjects()','All Projects'];
    const groups=ROLE_ORDER.map(role=>({role, tasks:r.tasks.filter(t=>t.role===role)})).filter(g=>g.tasks.length && (r.type!==CP_TYPE || g.tasks.some(t=>!t.na)));
    const links=r.tasks.filter(t=>t.link);
    const D=r.data;
    $('main').innerHTML=`<div class="en${r.guest?' pguest':''}">
    <button class="btn ghost small" onclick="${backTo[0]}">← ${backTo[1]}</button>
    ${r.guest?(r.watching?`<div class="notice" style="margin:10px 0" dir="rtl">👁 انت متابع للمشروع ده عشان تتعلم: تقدر تشوف التاسكات والتسليمات والبريف للقراءة بس، ومش بيتحسب عليك شغل.</div>`:`<div class="notice" style="margin:10px 0" dir="rtl">👀 انت فاتح المشروع ده للقراءة بس، عشان عليك تاسك جانبي فيه. أول ما التاسك تخلص المشروع هيتقفل عندك.</div>`):''}
    ${r.contract&&r.contract.status!=='signed'&&r.status==='Active'?`<div class="notice" style="margin:10px 0">${r.contract.status==='none'?'No contract on this project yet.':'The contract is not signed yet ('+esc(r.contract.status)+').'}${typeof canFinance==='function'&&can('finance.manage')||S.user.founder?` <button class="btn ghost small" onclick="${r.contract.id?`go('finance',{id:'${esc(r.contract.id)}'})`:`go('finance')`}">Open in Finance →</button>`:''}</div>`:''}
    <div class="card phead ph2">
      <div class="ph-top">${r.canEdit?`<button type="button" class="pi-btn" title="Change icon" aria-label="Change project icon" onclick="piEdit('${esc(r.id)}','${esc(r.client).replace(/'/g,'')}')">${piTag(r.id,r.client,'pi-lg')}</button>`:piTag(r.id,r.client,'pi-lg')}
        <div class="ph-name"><h2>${esc(r.client)}</h2><div class="ph-sub"><span class="mono">${esc(r.id)}</span> · <bdi>${esc(r.type)}</bdi>${D.cur_platform||D.target_platform?` · ${esc(D.cur_platform||'—')} → ${esc(D.target_platform||'—')}`:''} <span class="pill ${PSTAT[r.status]||'p-out'}">${esc(r.status)}</span>${leftPill(r.left)}${r.blockers&&r.blockers.length?' '+blBadge({open:r.blockers.filter(b=>b.status!=='Resolved').length,total:r.blockers.length,days:r.blockers.reduce((s,b)=>s+b.days,0)}):''}</div></div>
        <div class="ph-acts">
        ${r.canWatch?`<button class="btn ghost small" onclick="pwOpen()">👁 Watchers${(r.watchers||[]).length?' · '+r.watchers.length:''}</button>`:''}
        ${r.canEdit?`<button class="btn ghost small" onclick="cpAdmin('${esc(r.id)}')">Client portal${r.clientPortal&&r.clientPortal.on?' ●':''}</button><button class="btn ghost small" onclick="projForm('${esc(r.id)}')">Edit</button>`:''}
        ${r.isAdmin?`<button class="btn ghost small" style="color:var(--bad)" onclick="projDelete('${esc(r.id)}')">Delete</button>`:''}
        ${r.brief_id?`<button class="btn primary" onclick="openBriefFrom('${esc(r.brief_id)}','${esc(r.id)}')">Open Brief</button>`:''}</div></div>
      <div class="ph-facts">
        <div class="ph-f ph-prog"><span>Progress</span><b>${r.progress}%</b><div class="ph-bar"><i style="width:${Math.max(1,r.progress)}%"></i></div><small>${r.done}/${r.total} tasks · ${r.hours} h</small></div>
        <div class="ph-f${r.overdue?' bad':''}"><span>Target launch</span><b>${fmtDay(r.target_launch)}</b><small>${r.overdue?'Overdue':r.go_live?'Live '+fmtDay(r.go_live):'Started '+fmtDay(r.start_date)}</small></div>
        <div class="ph-f"><span>Brand identity</span><b class="sm"><bdi>${esc(D.identity||"—")}</bdi></b><small>${D.store_url?`<a href="${esc(D.store_url)}" target="_blank" rel="noopener">Open store</a>`:'No store link'}</small></div>
        ${D.partner?`<div class="ph-f"><span>Partner</span><b class="sm">${esc(r.partnerName||D.partner)}</b><small>${esc([D.partner_ref,D.priority,D.delivery_mode].filter(Boolean).join(' · '))||'—'}</small></div>`:''}
      </div>
      <div class="ph-team"><div class="ph-th">Team <span class="muted">· ${r.type===CP_TYPE?'Copy-Paste':esc(r.build_mode)}</span></div>
        <div class="ph-people">${[['Account Manager',r.amName]].concat(r.type===CP_TYPE?[['Transfer',r.team.cp]]:ROLE_ORDER.filter(k=>k!=='cp').map(k=>[ROLE_T[k],r.team[k]])).map(x=>`<div class="ph-p${x[1]?'':' none'}"><div class="av">${x[1]?esc(initials(x[1])):'?'}</div><div><b>${x[1]?bd(x[1]):'Not set'}</b><small>${esc(x[0])}</small></div></div>`).join('')}</div>
      </div>
    </div>
    <div id="pntBox">${projNotesHTML(r)}</div>
    ${projAccessHTML(r)}
    ${projBlockersHTML(r)}
    ${sideTasksHTML(r)}
    ${!r.guest&&(D.partner||r.canEdit||(r.clientPortal&&r.clientPortal.on))?`<div id="pnBox">${pnHTML(r,S.pn&&S.pn[r.id])}</div>`:''}
    ${links.length?`<div class="card" style="margin-top:14px"><h3>Deliverables</h3><div class="links">${links.map(t=>oneUrl(t.link)?`<a href="${esc(t.link)}" target="_blank" rel="noopener" class="lnk"><b>${esc(t.linkLabel||t.title)}</b><span>${bd(t.assigneeName)}</span></a>`:`<div class="lnk lnk-t"><b>${esc(t.linkLabel||t.title)}</b><span>${bd(t.assigneeName)}</span><p dir="auto">${txtLinks(t.link)}</p></div>`).join('')}</div></div>`:''}
    ${groups.map(g=>{ const a=g.tasks.find(t=>t.assigneeName); const live=g.tasks.filter(t=>!t.na); const dn=live.filter(t=>t.status==='Done').length;
      return `<div class="card tgroup"><div class="tghead"><h3 style="margin:0">${ROLE_T[g.role]}</h3><span class="muted">${esc(a?a.assigneeName:'Unassigned')}</span><div class="spacer"></div><span class="muted" style="font-size:13px">${live.length?dn+'/'+live.length:'Not in scope'}</span></div>
      ${g.tasks.map(t=>taskRowHTML(t,r.id,r.me,r.isAdmin,r.canEdit)).join('')}</div>`; }).join('')}</div>`;
    if(keep) window.scrollTo(0,y);
    startTicks();
    if(!r.guest&&(D.partner||r.canEdit)) pnLoad(r);
  }
}

// نص فيه لينكات: كل لينك بيبقى قابل للضغط، وكل سطر في مكانه
function txtLinks(v){ const L=String(v||'').split(/\r?\n/); const f=x=>esc(x).replace(/https?:\/\/[^\s<>"']+/gi,u=>`<a href="${u}" target="_blank" rel="noopener" dir="ltr">${u}</a>`); return L.length>1?L.map(x=>`<div ${bdd(x)}>${f(x)||'&nbsp;'}</div>`).join(''):(arDir(L[0])?`<bdi dir="rtl">${f(L[0])}</bdi>`:f(L[0])); }
const oneUrl=v=>/^https?:\/\/\S+$/i.test(String(v||'').trim());
function taskRowHTML(t,pid,me,isAdmin,canEdit){
  if(t.na) return `<div class="trow na"><div class="tmain"><div class="tt">${esc(t.title)}</div></div><div class="tside"><span class="pill p-na">N/A</span></div></div>`;
  const assigned=(t.assignees||[]).length>0;
  // اتنين على نفس التاسك: اللي اختار اسمه هو اللي ماسكها، والتاني بيشوفها بس
  const boss=isAdmin||canEdit, withOther=!!(t.multi && t.claim && t.claim!==me && !boss);
  const mine=assigned && ((t.assignees||[]).indexOf(me)>=0||isAdmin) && !withOther;
  const P=`'${esc(pid)}','${esc(t.key)}'`;
  // المشاركين: كل واحد ليه تايمر بتاعه، ومش بيغيّر الحالة
  const sopL=(S.kbTaskMap||{})[t.key], howTo=sopL&&!t.na?`<button class="abtn sm kb-how" onclick="kbOpen('${esc(sopL.id)}')" title="${esc(sopL.title)}">📘 How to</button>`:'';
  const HL=t.helperList||[], meH=HL.find(h=>h.u===me), helping=!!meH && (t.assignees||[]).indexOf(me)<0;
  const canHelpers=t.status!=='Done' && !(t.locked&&!HL.length) && !(t.multi && t.claim && t.claim!==me && !(isAdmin||canEdit)) && ((t.assignees||[]).indexOf(me)>=0||isAdmin||canEdit);
  const hLive=h=>`<span class="ttime" data-live data-total="${h.ms}" data-since="${h.since||0}">${fmtDur(h.ms+(h.since?Date.now()-(S.skew||0)-h.since:0))}</span>`;
  const helpersLine = HL.length||canHelpers ? `<div class="thelp">${HL.length?`<span class="muted">Helping:</span> ${HL.map(h=>`<span class="hchip${h.since?' on':''}">${bd(h.name)}${h.ms||h.since?' · '+hLive(h):''}</span>`).join('')}`:''}${canHelpers?`<button class="tnbtn" onclick="helpersEdit(${P})">${HL.length?'Edit helpers':'+ Add helpers'}</button>`:''}</div>` : '';
  const st=TSTAT[t.status]||TSTAT['Not Started'];
  const blocked=t.locked&&!isAdmin;
  let status;
  if(mine){
    status = `<select class="tstat ${st[0]}" ${blocked?'disabled title="Locked"':''} onchange="tStatus(${P},this)">${['Not Started','In Progress','Done'].map(o=>`<option value="${o}"${o===t.status?' selected':''}>${o}</option>`).join('')}</select>`;
  } else status = `<span class="pill ${st[0]}">${st[1]}</span>`;
  const lock = t.locked ? `<span class="pill p-lock">🔒 Locked</span>` : '';
  let timer='';
  if(helping && t.status!=='Done' && !(t.locked&&!isAdmin)){
    timer = meH.since ? `<button class="tb pause" onclick="tAct(${P},'hpause')">⏸ Stop my timer</button>` : `<button class="tb play" onclick="tAct(${P},'hstart')">▶ Start my timer</button>`;
  } else if(mine && t.status!=='Done' && !blocked){
    timer = t.running ? `<button class="tb pause" onclick="tAct(${P},'pause')">⏸ Stop Timer</button>` : `<button class="tb play" onclick="tAct(${P},'start')">▶ Start Timer</button>`;
  }
  if(t.noTimer) timer=''; // موافقة العميل: الحالة بس
  const time = t.noTimer ? (t.status!=='Done'&&!t.locked?'<span class="muted" style="font-size:12px">Waiting on the client</span>':'') : helping ? hLive(meH) : (t.liveMs||t.running) ? liveSpan(t) : (mine&&!blocked&&t.status!=='Done'?`<span class="ttime">00:00:00</span>`:'');
  if(helping) status = `<span class="pill p-prog" title="You are helping on this task">Helping</span> `+status;
  const dl = t.noTimer ? '' : mine && t.status!=='Done'
    ? `<input type="date" class="tdl${t.late?' late':''}" value="${esc(t.deadline)}" title="Deadline" aria-label="Deadline" onchange="tAct(${P},'deadline',{deadline:this.value})">`
    : (t.deadline?`<span class="tdue${t.late?' late':''}">${t.late?'Overdue · ':'Due '}${fmtDay(t.deadline)}</span>`:'');
  const nk=pid+'|'+t.key, nOpen=S.openNotes.has(nk), nid='nt_'+(pid+'_'+t.key).replace(/[^a-z0-9_]/gi,'_');
  const notes = `<button class="tnbtn" onclick="toggleNotes('${esc(nk)}')">${nOpen?'▾':'▸'} Revisions${t.notes.length?' ('+t.notes.length+')':''}</button>`+
    (nOpen?`<div class="tnotes">${t.notes.length?t.notes.map(n=>`<div class="tnote"><span>${bd(n.by)} · ${new Date(n.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span><div class="tn-t">${bdl(n.text)}</div></div>`).join(''):'<div class="muted" style="font-size:12.5px">No revisions yet.</div>'}
      <div class="tnadd"><textarea id="${nid}" dir="auto" maxlength="1000" placeholder="اكتب التعديل المطلوب أو اللي اتعمل" rows="1" class="ml"></textarea><button class="tb ghost" onclick="addNote(${P},'${nid}')">Add</button></div></div>`:'');
  // Notes عادية تحت الـ Revisions (أي ملاحظة، مش تعديل مطلوب)
  const tk='n|'+nk, tOpen=S.openNotes.has(tk), tid='tn_'+(pid+'_'+t.key).replace(/[^a-z0-9_]/gi,'_'), TN=t.tnotes||[];
  const tnotes = `<button class="tnbtn" onclick="toggleNotes('${esc(tk)}')">${tOpen?'▾':'▸'} Notes${TN.length?' ('+TN.length+')':''}</button>`+
    (tOpen?`<div class="tnotes tn-n">${TN.length?TN.map(n=>`<div class="tnote"><span>${bd(n.by)} · ${new Date(n.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}${(n.u===me||isAdmin)?` <button type="button" class="tn-del" title="Delete" onclick="tAct(${P},'tnotedel',{id:'${esc(n.id)}'})">✕</button>`:''}</span><div class="tn-t">${bdl(n.text)}</div></div>`).join(''):'<div class="muted" style="font-size:12.5px">No notes yet.</div>'}
      <div class="tnadd"><textarea id="${tid}" dir="auto" maxlength="1000" placeholder="اكتب نوت" onkeydown="if((event.ctrlKey||event.metaKey)&&event.key==='Enter'){event.preventDefault();addTNote(${P},'${tid}');}" rows="1" class="ml"></textarea><button class="tb ghost" onclick="addTNote(${P},'${tid}')">Add</button></div></div>`:'');
  const wl=t.waiting.slice(0,3).map(w=>esc(w.title)+(w.name?' ('+bd(w.name)+')':'')).join(', ')+(t.waiting.length>3?` +${t.waiting.length-3} more`:'');
  const wait = t.locked ? `<div class="twait">Waiting for: ${wl}</div>` : '';
  const P2=`'${esc(pid)}','${esc(t.key)}'`;
  const who = t.multi ? `<div class="tclaim"><span class="muted">${t.claim?'Working on it:':'Who\'s working on it?'}</span> ${(t.people||[]).map(x=>{ const on=t.claim===x.u, can=t.status!=='Done' && !t.running && (boss || (x.u===me && (!t.claim||t.claim===me))) ; return can?`<button type="button" class="cchip${on?' on':''}" title="${on?'Click to clear':'Click to pick'}" onclick="tClaim(${P2},'${on?'':esc(x.u)}')">${on?'✓ ':''}${bd(x.name)}</button>`:`<span class="cchip${on?' on':''}${t.claim&&!on?' off':''}">${on?'✓ ':''}${bd(x.name)}</span>`; }).join('')}</div>`
    : (t.assignees||[]).length>1 ? `<div class="twait">${bd(t.assigneeName)}</div>` : '';
  let link='';
  if(t.linkLabel){
    const id='lk_'+(pid+'_'+t.key).replace(/[^a-z0-9_]/gi,'_');
    link = mine
      ? `<div class="tlink tlink-ed"><span>${esc(t.linkLabel)}</span><div class="tl-box"><textarea id="${id}" rows="3" class="tl-in" dir="auto" placeholder="Links or text · Enter = new line" onkeydown="if((event.metaKey||event.ctrlKey)&&event.key==='Enter'){event.preventDefault();this.closest('.tlink').querySelector('button').click();}">${esc(t.link)}</textarea>${t.link&&/https?:\/\//i.test(t.link)?`<div class="tl-txt tl-prev" dir="auto">${txtLinks(t.link)}</div>`:''}</div><button class="tb ghost" onclick="tAct(${P},'link',{link:$('${id}').value})">Save</button></div>`
      : `<div class="tlink"><span>${esc(t.linkLabel)}</span>${t.link?`<span class="tl-txt" dir="auto">${txtLinks(t.link)}</span>`:'<span class="muted">Not yet</span>'}</div>`;
  }
  const refs=(t.refs||[]).map(r=>`<div class="tlink tref"><span>${esc(r.label)}</span>${r.url?`<a href="${esc(r.url)}" target="_blank" rel="noopener" dir="ltr">${esc(r.text||r.url)}</a>`:`<span class="tl-txt" dir="auto">${txtLinks(r.text||'')}</span>`}${r.copy?`<button type="button" class="btn ghost small tcopy" aria-label="Copy" onclick="event.stopPropagation();navigator.clipboard.writeText(this.dataset.v).then(()=>toast('اتنسخ'))" data-v="${esc(r.text||r.url)}">Copy</button>`:''}</div>`).join('');
  // رجوع للتعديل + توقف (KPIs)
  const RS=t.returns||[], BK=(t.blocks||[]), ob=BK.find(b=>b.status==='open'), isOwner=(t.assignees||[]).indexOf(me)>=0;
  // رجّعها: الـ Account Manager، أو اللي استلم الشغل ده (تاسكته مستنية التاسك دي)
  const canRet=t.status==='Done' && (boss || (!isOwner && (t.receivers||[]).indexOf(me)>=0));
  const retLine=RS.length?`<div class="tret" dir="rtl" title="${esc(RS.map(x=>x.kindLabel+': '+x.reason).join('\n'))}">↩️ رجعت ${RS.length===1?'مرة':RS.length+' مرات'} · آخر مرة: <b>${esc(RS[RS.length-1].kindLabel)}</b> · ${bd(RS[RS.length-1].reason)} <span class="muted">(${esc(RS[RS.length-1].by)})</span></div>`:'';
  const blkLine=ob?`<div class="tblk" dir="rtl">⛔ <b>متوقفة: ${esc(ob.causeLabel)}</b> · ${bd(ob.details)} <span class="muted">· ${esc(ob.by)} · ${new Date(ob.at).toLocaleDateString('en-GB',{day:'numeric',month:'short'})}${ob.promoted?' · اترفعت للبورتال':''}</span>
      <span class="tblk-b">${isOwner||boss?`<button type="button" class="abtn ok" onclick="tAct(${P},'unblk')">✓ اتحلت</button>`:''}${boss&&ob.cause==='client'&&!ob.promoted?`<button type="button" class="abtn" onclick="tBlkUp(${P})">↑ ارفعها للبورتال</button>`:''}${boss?`<button type="button" class="abtn no" onclick="tBlkRej(${P})">✕ رفض التوقف</button>`:''}</span></div>`:'';
  // الـ IBAN بتأكيد شخصين: صاحب التاسك يكتب الاسم وآخر 4 أرقام، والـ Account Manager يأكد
  const bk=t.bank, bankLine=!t.bankTwo&&!bk?'':`<div class="tret" dir="rtl">🏦 ${!bk?'التاسك دي بتخلص بتأكيد شخصين: اسم صاحب الحساب وآخر 4 أرقام، والـ Account Manager يأكدهم.'
      :`<b>${bd(bk.name)}</b> · آخر 4 أرقام <b dir="ltr">${esc(bk.last4)}</b> · ${bk.st==='ok'?`✓ أكّده ${bd(bk.okBy)}`:bk.st==='no'?`🚫 مش مظبوط: ${bd(bk.note)} <span class="muted">(${bd(bk.okBy)})</span>`:`⏳ مستني تأكيد <span class="muted">(كتبه ${bd(bk.by)})</span>`}${bk.st==='wait'&&bk.dup?`<div class="err">⚠️ نفس الأرقام متسجلة عند: ${bd(bk.dup)}</div>`:''}`}
      <span class="tacts">${t.bankTwo&&mine&&!blocked&&t.status!=='Done'?`<button type="button" class="abtn${bk?'':' ok'}" onclick="tBank(${P})">${bk?'عدّل البيانات':'سجّل بيانات الحساب'}</button>`:''}${t.bankTwo&&bk&&bk.st==='wait'&&boss&&bk.byU!==me?`<button type="button" class="abtn ok" onclick="tBankOk(${P})">✓ راجع وأكّد</button>`:''}${t.bankTwo&&t.status!=='Done'&&bankBrief(pid)?`<button type="button" class="abtn" onclick="driveGo('${esc(bankBrief(pid))}','drive')">📁 درايف العميل</button>`:''}${t.bankTwo&&bk&&bk.st==='wait'&&boss&&bk.byU!==me?`<button type="button" class="abtn no" onclick="tBankNo(${P})">✕ مش مظبوط</button>`:''}</span></div>`;
  const kpiBtns=`${isOwner&&t.status!=='Done'&&!ob?`<button type="button" class="abtn no" dir="rtl" onclick="tBlock(${P})">⛔ متوقفة</button>`:''}${canRet?`<button type="button" class="abtn" dir="rtl" onclick="tReturn(${P})">↩️ رجّعها</button>`:''}`;
  return `<div class="trow${withOther?' other':''}${t.locked?' locked':''}${t.running||(meH&&meH.since)?' running':''}${t.status==='Done'?' done':''}${ob?' blocked':''}">
    <div class="tmain"><div class="tt">${esc(t.title)}${howTo}</div>${who}${helpersLine}${wait}${blkLine}${retLine}${bankLine}${refs}${link}${notes}${tnotes}${kpiBtns}</div>
    <div class="tside">${lock}${dl}${status}<span class="tsep"></span>${time}${timer}</div></div>`;
}

/* ----- التاسكات الجانبية المربوطة بالمشروع (من صفحة Tasks) ----- */
/* ----- متابعين المشروع (Watchers): حد بيتابع المشروع للقراءة بس عشان يتعلم ----- */
function pwOpen(){
  const r=S.proj; if(!r||!r.canWatch) return;
  const L=r.watchers||[], C=(r.watchCands||[]).filter(c=>!L.some(w=>w.u===c.u));
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:520px">
    <h2 style="margin:0 0 4px">👁 Watchers · ${esc(r.client)}</h2>
    <p class="muted" dir="rtl" style="margin:0 0 12px;font-size:13px">المتابع بيشوف المشروع والتاسكات والتسليمات والبريف <b>للقراءة بس</b> عشان يتعلم. مش من فريق المشروع، ومش بيتحسب عليه شغل ولا KPIs. الباسوردات بتظهر بس لو وظيفته عليها صلاحية الأكسيس.</p>
    ${L.length?`<div class="pw-list">${L.map(w=>`<div class="pw-row"><div class="tx"><b>${bd(w.name)}</b><span class="muted">${[w.job?esc(w.job):'',w.until?'لحد '+fmtDay(w.until):'من غير تاريخ انتهاء',w.notify?'🔔 تنبيه مع كل تسليم':''].filter(Boolean).map(x=>'<bdi>'+x+'</bdi>').join(' · ')}</span></div><button class="btn ghost small" style="color:var(--bad)" onclick="pwDel('${esc(w.u)}')">Remove</button></div>`).join('')}</div>`:'<div class="muted" dir="rtl" style="margin-bottom:10px">مفيش متابعين على المشروع ده.</div>'}
    <h3 style="margin:14px 0 6px;font-size:15px">Add a watcher</h3>
    <label for="pwU">Employee</label><select id="pwU" dir="auto"><option value="">Choose…</option>${C.map(c=>`<option value="${esc(c.u)}">${esc(c.name)}${c.job?' · '+esc(c.job):''}</option>`).join('')}</select>
    <label for="pwD" style="margin-top:10px">Watching until <span class="muted" style="font-weight:400">(optional)</span></label><input id="pwD" type="date" min="${new Date().toISOString().slice(0,10)}">
    <label class="check" style="margin-top:10px"><input type="checkbox" id="pwN" checked> 🔔 Notify them when a task is handed over</label>
    <div class="err" id="pwE"></div>
    <div class="mfoot"><button class="btn ghost" onclick="closeModal()">Close</button><div class="spacer"></div><button class="btn primary" id="pwGo">Add watcher</button></div></div></div>`;
  $('pwGo').onclick=async()=>{ const u=$('pwU').value; if(!u){ $('pwE').textContent='اختار موظف'; return; }
    const b=$('pwGo'); b.disabled=true; b.textContent='...';
    try{ const out=await call('pwSave',{project:r.id,user:u,until:$('pwD').value,notify:$('pwN').checked}); r.watchers=out.watchers; toast('اتضاف متابع ✓'); renderProject(r,true); pwOpen(); }
    catch(e){ $('pwE').textContent=e.message; b.disabled=false; b.textContent='Add watcher'; } };
}
async function pwDel(u){
  const r=S.proj; if(!r) return;
  try{ const out=await call('pwRemove',{project:r.id,user:u}); r.watchers=out.watchers; toast('اتشال ✓'); renderProject(r,true); pwOpen(); }catch(e){ toast(e.message); }
}
function sideTasksHTML(r){
  const L=r.sideTasks||[], can=!r.guest;
  if(!L.length && !can) return '';
  const open=L.filter(t=>t.status!=='Done'&&t.status!=='Cancelled'), closed=L.length-open.length;
  const row=t=>{ const meta=[esc(t.ownerName)]; if(t.due) meta.push(`<span style="color:${t.late?'var(--bad)':'inherit'}">${t.late?'Late · ':'Due '}${fmtDay(t.due)}</span>`);
    const inner=`<span title="${esc(t.priority)}" style="flex:none;width:10px;height:10px;border-radius:3px;margin-top:6px;background:${(typeof PRIO_COL!=='undefined'&&PRIO_COL[t.priority])||'var(--blue)'}"></span>
      <span class="tx"><b style="${t.status==='Done'||t.status==='Cancelled'?'text-decoration:line-through;color:var(--muted)':''}">${bd(t.title)}</b><span>${meta.join(' · ')}${t.mine?' · <b style="color:var(--brand2)">عليك</b>':''}</span></span>
      <span class="pill ${(typeof GT_PILL!=='undefined'&&GT_PILL[t.status])||''}">${esc(t.status)}</span>`;
    return t.canOpen?`<button class="al" onclick="go('tasks',{id:'${esc(t.id)}'})">${inner}</button>`:`<div class="al">${inner}</div>`; };
  return `<div class="card flush" style="margin-top:14px"><div class="chead"><h3 style="margin:0">📌 Side tasks <span class="muted" style="font-weight:500;font-size:13px">· ${open.length} open${closed?' · '+closed+' finished':''}</span></h3><div class="spacer"></div>${can?`<button class="btn ghost small" onclick="gtEdit('',{project:'${esc(r.id)}'})">+ Side task</button>`:''}</div>
    ${L.length?L.map(row).join(''):'<div class="empty" style="padding:14px 18px" dir="rtl">مفيش تاسكات جانبية على المشروع ده. أي شغل زيادة برا تاسكات المشروع، اعمله تاسك جانبي من هنا.</div>'}</div>`;
}

S.openNotes=new Set();
function toggleNotes(k){ S.openNotes.has(k)?S.openNotes.delete(k):S.openNotes.add(k); rerender(); }
/* ----- Notes على مستوى المشروع (الإدارة والأكاونت مانجر بيكتبوا، والكل بيقرا) ----- */
const pnDate=ts=>new Date(ts).toLocaleString('en-GB',{day:'numeric',month:'short',year:'numeric',hour:'2-digit',minute:'2-digit'});
// كل نوت كارت لوحده: الكلام هو الأساس، وتحته مين كتبها وإمتى في نفس الناحية (اتجاه النوت من لغتها)
function pnItem(n,tools){ const d=arDir(n.text)?'rtl':'ltr';
  return `<div class="pnt" dir="${d}">${tools?`<div class="pnt-tools">${tools}</div>`:''}<div class="pnt-t">${bdl(n.text)}</div><div class="pnt-m">✍️ <b>${bd(n.by)}</b> · <span dir="ltr">${pnDate(n.at)}</span>${n.edited?` · <span class="pnt-ed">✎ ${d==='rtl'?'اتعدلت':'edited'} <span dir="ltr">${pnDate(n.edited.at)}</span></span>`:''}</div></div>`; }
function pnotesRO(list,title){ if(!list||!list.length) return ''; return `<div class="pnt-card"><h3>📝 ${title||'Project notes'}</h3><div class="pnt-list">${list.map(n=>pnItem(n,'')).join('')}</div></div>`; }
function projNotesHTML(r){
  const L=r.pnotes||[], can=!!r.canNote;
  if(!L.length && !can) return '';
  return `<div class="pnt-card" style="margin-top:14px"><h3>📝 Notes <span class="muted" style="font-weight:500;font-size:13px">· shown to the team and on the brief</span></h3>
    <div class="pnt-list">${L.map(n=>S.pnEdit===n.id?`<div class="pnt"><textarea id="pnE_${esc(n.id)}" rows="3" dir="auto">${esc(n.text)}</textarea><div class="row" style="gap:6px;margin-top:6px"><button class="btn small primary" onclick="pnoteSave('${esc(r.id)}','${esc(n.id)}')">Save</button><button class="btn small ghost" onclick="S.pnEdit=null;pnoteRender('${esc(r.id)}')">Cancel</button></div></div>`
      :pnItem(n, can?`<button class="pnt-b" title="Edit" onclick="S.pnEdit='${esc(n.id)}';pnoteRender('${esc(r.id)}')">✏️ Edit</button><button class="pnt-b del" title="Delete" onclick="pnoteDel('${esc(r.id)}','${esc(n.id)}')">🗑 Delete</button>`:'')).join('')}</div>
    ${!L.length?'<div class="muted" style="font-size:13.5px;margin-bottom:8px">No notes yet. Example: the domain won\'t be moved now.</div>':''}
    ${can?`<div class="pnt-add"><textarea id="pnNew" rows="2" dir="auto" placeholder="اكتب نوت للمشروع (هتظهر للفريق وفوق البريف)"></textarea><button class="btn primary small" onclick="pnoteSave('${esc(r.id)}')">Add note</button></div>`:''}</div>`;
}
function pnoteRender(pid){ const r=S.cache['p:'+pid]; if(r && $('pntBox')) $('pntBox').innerHTML=projNotesHTML(r); }
async function pnoteSave(pid,id){
  const el=$(id?'pnE_'+id:'pnNew'); const text=el?el.value.trim():''; if(!text) return toast('اكتب النوت الأول');
  try{ const out=await call('projNoteSave',{project:pid,id:id||'',text}); const r=S.cache['p:'+pid]; if(r) r.pnotes=out.notes; S.pnEdit=null; pnoteRender(pid); toast('اتحفظت النوت ✓'); }catch(e){ alert(e.message); }
}
async function pnoteDel(pid,id){
  if(!confirm('تمسح النوت دي؟')) return;
  try{ const out=await call('projNoteDelete',{project:pid,id}); const r=S.cache['p:'+pid]; if(r) r.pnotes=out.notes; pnoteRender(pid); toast('اتمسحت ✓'); }catch(e){ alert(e.message); }
}
function addTNote(pid,key,id){ const el=$(id); const v=el?el.value.trim():''; if(!v) return; el.value=''; tAct(pid,key,'tnote',{text:v}); }
function addNote(pid,key,id){
  const el=$(id); const v=el?el.value.trim():''; if(!v) return; el.value='';
  // النوت ممكن تستنى لو النت فاصل
  callOrQueue('taskAct',{project:pid,key,act:'note',text:v},'Note on task').then(r=>{
    if(r && r.queued){ toast('النت فاصل. التعديل هيتبعت لوحده أول ما يرجع'); return; }
    toast('اتضاف التعديل ✓'); viewRefresh(pid);
  }).catch(e=>alert(e.message));
}
async function projDelete(id){
  if(!confirm('هيتمسح المشروع '+id+' نهائي، ومعاه كل تاسكاته والوقت المتسجل عليه. متأكد؟')) return;
  try{ await call('projDelete',{id}); toast('اتمسح المشروع ✓'); viewProjects(); }catch(e){ alert(e.message); }
}
async function tStatus(pid,key,sel){
  const v=sel.value;
  if(v==='Done'){
    // لينك التسليم إجباري: لو مكتوب ومش محفوظ نحفظه الأول
    const t=findTask(curData(pid),pid,key);
    if(t&&t.bankTwo){ rerender(); return tBank(pid,key); }
    const box=document.getElementById('lk_'+(pid+'_'+key).replace(/[^a-z0-9_]/gi,'_'));
    const typed=box?box.value.trim():'';
    if(t&&t.linkLabel&&!typed&&!String(t.link||'').trim()){ alert('حط '+t.linkLabel+' الأول وبعدين خليها Done'); rerender(); return; }
    if(!confirm('متأكد إن التاسك دي خلصت؟')){ rerender(); return; }
    if(t&&t.linkLabel&&typed&&typed!==String(t.link||'').trim()) await tAct(pid,key,'link',{link:typed});
  }
  tAct(pid,key,'status',{status:v});
}
/* ----- KPIs: رجّعها للتعديل / متوقفة ----- */
const RET_K={qa:['رفض QA','الشغل ماعدّاش المراجعة'],mistake:['غلطة','غلطة من صاحب التاسك'],client:['تعديل من العميل','العميل غيّر رأيه. مابيتحسبش على صاحب التاسك']};
const TBLK={client:'رد العميل',access:'Access',docs:'أوراق رسمية',platform:'المنصة'};
/* ⛔ متوقفة على إيه: أسباب من الإعدادات، أو "مستني حد جوه الشركة" (قسم + موظف اختياري) */
async function blkOptsGet(){
  if(S.blkOpts && Date.now()-(S.blkOptsAt||0)<600000) return S.blkOpts;
  try{ S.blkOpts=await call('blkOpts'); S.blkOptsAt=Date.now(); }catch(e){ if(!S.blkOpts) S.blkOpts={causes:Object.keys(TBLK).map(k=>({id:k,label:TBLK[k]})),depts:[]}; }
  return S.blkOpts;
}
function blkFormHTML(O,ph){
  return `<label for="kmC">السبب</label><select id="kmC" onchange="blkCauseCh()">${O.causes.map(c=>`<option value="${esc(c.id)}">${esc(c.label)}</option>`).join('')}${O.depts.length?'<option value="int">مستني حد جوه الشركة…</option>':''}</select>
    <div id="kmInt" hidden><label for="kmD">مستني قسم</label><select id="kmD" onchange="blkDeptCh()"><option value="">— اختار القسم —</option>${O.depts.map(d=>`<option value="${esc(d.id)}">${esc(d.name)}</option>`).join('')}</select>
      <label for="kmW">مستني مين؟ (اختياري)</label><select id="kmW"><option value="">— القسم كله —</option></select>
      <div class="muted" style="font-size:12.5px;margin-top:6px">أيام التأخير دي مش هتتحسب عليك. هتتحسب على الموظف اللي هتختاره، ولو اخترت القسم بس هتتسجل على القسم. وهيوصله إشعار إن فيه تاسك مستنياه.</div></div>
    <label for="kmR">التفاصيل</label><textarea id="kmR" rows="3" dir="auto" class="ml" placeholder="${esc(ph||'')}"></textarea>`;
}
function blkCauseCh(){ const i=$('kmInt'); if(i) i.hidden=$('kmC').value!=='int'; }
function blkDeptCh(){
  const d=(S.blkOpts.depts||[]).find(x=>x.id===$('kmD').value), me=(S.user&&S.user.username)||'';
  $('kmW').innerHTML='<option value="">— القسم كله —</option>'+(d?d.people.filter(p=>p.u!==me).map(p=>`<option value="${esc(p.u)}">${esc(p.name)}${p.job?' · '+esc(p.job):''}</option>`).join(''):'');
}
function blkVals(){
  const cause=$('kmC').value, o={cause};
  if(cause==='int'){ o.dept=$('kmD').value; o.who=$('kmW').value; if(!o.dept) return {err:'اختار القسم اللي التاسك مستنياه'}; }
  return o;
}
function kpiModal(title,body,onSave){
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:480px" dir="rtl"><h2 style="margin:0 0 10px">${title}</h2>${body}<div class="err" id="kmE"></div>
    <div class="mfoot"><span class="spacer"></span><button class="btn" type="button" onclick="closeModal()">إلغاء</button><button class="btn primary" type="button" id="kmS">حفظ</button></div></div></div>`;
  $('kmS').onclick=async()=>{ const err=onSave(); if(err){ $('kmE').textContent=err; return; } };
}
function bankProj(pid){ const d=curData(pid)||{}; return d.projects?d.projects.find(p=>p.id===pid)||{}:d; }
function bankBrief(pid){ const p=bankProj(pid); return p.brief_id||(p.data&&p.data.brief_id)||''; }
function tBank(pid,key){
  const t=findTask(curData(pid),pid,key)||{}, b=t.bank||{};
  kpiModal('🏦 الحساب البنكي · '+esc(bankProj(pid).client||''),`<div class="muted" style="font-size:13px;margin-bottom:8px">اكتبهم من شهادة الـ IBAN بتاعة <b>العميل ده</b>، بعد ما تتأكد إن الاسم والسجل التجاري بتوعه.</div>
    <label for="bkN">اسم صاحب الحساب</label><input id="bkN" dir="auto" maxlength="120" value="${esc(b.name||'')}" placeholder="زي ما هو مكتوب في الشهادة">
    <label for="bkL">آخر 4 أرقام من الـ IBAN</label><input id="bkL" dir="ltr" inputmode="numeric" maxlength="4" value="${esc(b.last4||'')}" placeholder="0000">
    <div class="muted" style="font-size:12.5px;margin-top:8px">هيوصلوا للـ Account Manager يأكدهم، والتاسك تبقى Done بعد تأكيده. وقت التسليم بيتحسب من دلوقتي.</div>`,()=>{
    const name=$('bkN').value.trim(), last4=$('bkL').value.trim();
    if(name.length<3) return 'اكتب اسم صاحب الحساب'; if(!/^[0-9٠-٩]{4}$/.test(last4)) return 'اكتب آخر 4 أرقام';
    closeModal(); tAct(pid,key,'bank',{name,last4});
  });
}
function tBankOk(pid,key){
  const t=findTask(curData(pid),pid,key)||{}, b=t.bank; if(!b) return;
  kpiModal('🏦 تأكيد الحساب البنكي',`<div class="muted" style="font-size:13px">الحساب ده اتحط في متجر</div><h2 style="margin:4px 0 10px;font-size:26px">${bd(bankProj(pid).client||'')}</h2>
    <p style="margin:0">اسم صاحب الحساب: <b>${bd(b.name)}</b></p><p style="margin:6px 0">آخر 4 أرقام: <b dir="ltr">${esc(b.last4)}</b></p>
    ${b.dup?`<div class="err">⚠️ نفس الأرقام متسجلة عند: ${bd(b.dup)}. اتأكد إنه نفس صاحب الحساب.</div>`:''}
    <label class="check" style="margin-top:12px"><input type="checkbox" id="bkC"> راجعت الاسم والأرقام من ورق العميل نفسه، وهم بتوعه</label>`,()=>{
    if(!$('bkC').checked) return 'علّم إنك راجعتهم الأول';
    closeModal(); tAct(pid,key,'bankok',{at:b.at});
  });
  $('kmS').textContent='تأكيد';
}
function tBankNo(pid,key){
  const t=findTask(curData(pid),pid,key)||{}, b=t.bank; if(!b) return;
  kpiModal('🚫 الحساب البنكي مش مظبوط',`<label for="kmR">إيه الغلط؟</label><textarea id="kmR" rows="3" dir="auto" class="ml"></textarea>`,()=>{
    const note=$('kmR').value.trim(); if(!note) return 'اكتب إيه الغلط';
    closeModal(); tAct(pid,key,'bankno',{note,at:b.at});
  });
}
function tReturn(pid,key){
  kpiModal('↩️ رجّع التاسك للتعديل',`${Object.keys(RET_K).map((k,i)=>`<label class="check cf-opt"><input type="radio" name="kmK" value="${k}"${i===0?' checked':''}><span><b>${RET_K[k][0]}</b><small>${RET_K[k][1]}</small></span></label>`).join('')}
    <label for="kmR">السبب</label><textarea id="kmR" rows="3" dir="auto" class="ml" placeholder="إيه اللي محتاج يتعدّل؟"></textarea>`,()=>{
    const reason=$('kmR').value.trim(); if(!reason) return 'اكتب السبب';
    const kind=(document.querySelector('input[name="kmK"]:checked')||{}).value||'qa';
    closeModal(); tAct(pid,key,'ret',{kind,reason}).then(()=>toast('التاسك رجعت ✓'));
  });
  setTimeout(()=>{ const r=$('kmR'); if(r) r.focus(); },50);
}
async function tBlock(pid,key){
  const O=await blkOptsGet();
  kpiModal('⛔ التاسك متوقفة',`${blkFormHTML(O,'مثال: العميل مابعتش صور المنتجات من يوم الأحد')}
    <div class="muted" style="font-size:12.5px;margin-top:8px">التايمر هيقف. الـ Account Manager هيشوفها، ولو مش حقيقية هيرفضها والتأخير يتحسب عادي. دوس "اتحلت" لما ترجع تشتغل.</div>`,()=>{
    const details=$('kmR').value.trim(); if(!details) return 'اكتب التفاصيل';
    const b=blkVals(); if(b.err) return b.err;
    closeModal(); tAct(pid,key,'blk',Object.assign(b,{details})).then(()=>toast('اتسجلت إنها متوقفة ✓'));
  });
}
const BLKUP_ASK='هتتسجل في بلوكرز المشروع وتظهر في البورتال. متأكد؟';
function tBlkUp(pid,key){ if(confirm(BLKUP_ASK)) tAct(pid,key,'blkup'); }
function tBlkRej(pid,key){
  kpiModal('رفض التوقف',`<label for="kmR">ليه؟ (اختياري)</label><textarea id="kmR" rows="2" dir="auto" class="ml"></textarea><div class="muted" style="font-size:12.5px;margin-top:8px">التأخير في الفترة دي هيتحسب على صاحب التاسك.</div>`,()=>{
    const note=$('kmR').value.trim(); closeModal(); tAct(pid,key,'blkrej',{note}).then(()=>toast('اترفض ✓'));
  });
}
function viewRefresh(pid){ if(S.view==='mytasks' && !S.proj) viewMyTasks(true); else viewProject(pid,true); }
function curData(pid){ return (S.view==='mytasks' && !S.proj) ? S.cache.my : S.cache['p:'+pid]; }
function rerender(){ if(S.view==='mytasks' && !S.proj){ if(S.cache.my) renderMyTasks(S.cache.my,true); } else if(S.proj && S.cache['p:'+S.proj.id]) renderProject(S.cache['p:'+S.proj.id],true); }
function findTask(d,pid,key){
  if(!d) return null;
  const list = d.projects ? ((d.projects.find(p=>p.id===pid)||{}).tasks||[]) : (d.tasks||[]);
  return list.find(t=>t.key===key)||null;
}
// بيغيّر الشاشة على طول، والسيرفر بيتحدث في الخلفية
function applyLocal(t,action,extra){
  const now=Date.now()-S.skew;
  const stop=()=>{ if(t.running){ t.totalMs=(t.totalMs||0)+(now-t.runningSince); t.running=false; t.runningSince=0; t.liveMs=t.totalMs; } };
  if(action==='claim'){ t.claim=extra.who||''; const p=(t.people||[]).find(x=>x.u===t.claim); t.claimName=p?p.name:''; return; }
  if(action==='start' && t.multi && !t.claim && (t.assignees||[]).indexOf(S.user.username)>=0){ t.claim=S.user.username; }
  if(action==='start'){ if(!t.running){ t.running=true; t.runningSince=now; } if(t.status!=='In Progress') t.status='In Progress'; }
  else if(action==='deadline'){ t.deadline=extra.deadline; }
  else if(action==='pause') stop();
  else if(action==='status'||action==='force'){ t.status=extra.status; if(extra.status!=='In Progress') stop(); }
  else if(action==='link') t.link=extra.link;
  else if(action==='hstart'||action==='hpause'){ const h=(t.helperList||[]).find(x=>x.u===S.user.username); if(h){ if(action==='hstart'&&!h.since) h.since=now; if(action==='hpause'&&h.since){ h.ms+=now-h.since; h.since=0; } } }
}
function tClaim(pid,key,who){ tAct(pid,key,'claim',{who}); }
// إضافة/شيل المشاركين
async function helpersEdit(pid,key){
  const d=curData(pid), t=findTask(d,pid,key); if(!t) return;
  let opts=[]; try{ opts=await call('helperOptions',{project:pid}); }catch(e){ return alert(e.message); }
  let sel=(t.helperList||[]).map(h=>h.u);
  const draw=()=>{ const avail=opts.filter(o=>sel.indexOf(o.u)<0&&(t.assignees||[]).indexOf(o.u)<0);
    $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:480px">
      <h2 style="margin:0 0 4px">Helpers · ${esc(t.title)}</h2>
      <div class="muted" style="font-size:13px;margin-bottom:14px">Helpers see this task in their desk, log their own time and add notes. Only ${bd(t.assigneeName||'the owner')} can finish it.</div>
      <div class="hsel">${sel.length?sel.map(u=>{ const o=opts.find(x=>x.u===u)||{name:u}; return `<span class="hchip on">${bd(o.name)}<button type="button" aria-label="Remove" onclick="S.hsRm('${esc(u)}')">×</button></span>`; }).join(''):'<span class="muted">No helpers yet</span>'}</div>
      <div style="margin-top:12px"><label>Add a helper</label><select id="hsAdd"><option value="">Choose…</option>${avail.map(o=>`<option value="${esc(o.u)}">${esc(o.name)}${o.job?' · '+esc(o.job):''}</option>`).join('')}</select></div>
      <div class="mfoot"><button class="btn ghost" onclick="closeModal()">Cancel</button><div class="spacer"></div><button class="btn primary" id="hsSave">Save</button></div></div></div>`;
    pickify($('hsAdd'), avail);
    $('hsAdd').onchange=()=>{ const v=$('hsAdd').value; if(v&&sel.indexOf(v)<0){ if(sel.length>=6) return toast('أقصى عدد 6 مشاركين'); sel.push(v); draw(); } };
    $('hsSave').onclick=async()=>{ $('hsSave').disabled=true; closeModal(); await tAct(pid,key,'helpers',{helpers:sel}); toast('اتحفظ ✓'); };
  };
  S.hsRm=u=>{ sel=sel.filter(x=>x!==u); draw(); };
  draw();
}
S.pending=0;
async function tAct(pid,key,action,extra){
  extra=extra||{};
  const mode=(S.view==='mytasks' && !S.proj)?'my':'proj';
  const d=curData(pid), t=findTask(d,pid,key);
  if(t){ applyLocal(t,action,extra); rerender(); }
  S.pending++;
  try{
    const r=await call('taskAct',Object.assign({project:pid,key,act:action,ret:mode},extra));
    S.pending--;
    if(action==='link') toast('Link saved ✓');
    if(action==='note') toast('اتضاف التعديل ✓');
    if(action==='tnote') toast('اتضافت النوت ✓');
    if(r && typeof r==='object'){
      S.skew=Date.now()-r.now;
      if(mode==='my') S.cache.my=r; else S.cache['p:'+pid]=r;
      if(S.pending===0 && !busyTyping()) rerender();
    }
  }catch(e){ S.pending--; alert(e.message); viewRefresh(pid); }
}

/* ----- My Tasks ----- */
async function viewMyTasks(keep){
  S.proj=null;
  if(!keep) S.myTab='active'; // بتفتح دايماً على Active
  const c=S.cache.my;
  if(c) renderMyTasks(c,keep); else if(!keep) $('main').innerHTML=LOADING;
  try{
    const r=await call('myTasks'); S.skew=Date.now()-r.now; S.cache.my=r;
    if(S.view!=='mytasks' || S.proj) return;
    if(c && busyTyping()) return;
    renderMyTasks(r,true);
  }catch(e){ if(!c) $('main').innerHTML=`<div class="card err">${esc(e.message)}</div>`; else toast(e.message); }
}
// تبويبين: Active على الشمال و Launched بعيد على اليمين عشان مايتلخبطوش
function mtTabs(r){ const nl=S.cache.myl?S.cache.myl.projects.length:(r.launched||0);
  return `<div class="mt-tabs"><button type="button" class="${S.myTab!=='launched'?'on':''}" onclick="mtTab('active')">⚡ Active <span>${r.projects.length}</span></button><span class="sp"></span><button type="button" class="${S.myTab==='launched'?'on':''}" onclick="mtTab('launched')">🚀 Launched <span>${nl}</span></button></div>`; }
function mtTab(t){ S.myTab=t; window.scrollTo(0,0); if(t==='launched') viewLaunched(); else if(S.cache.my) renderMyTasks(S.cache.my); else viewMyTasks(); }
async function viewLaunched(all){
  const r=S.cache.my||{projects:[],launched:0};
  if(S.cache.myl && !all) renderLaunched(S.cache.myl); else $('main').innerHTML=`<div class="en">${mtTabs(r)}${LOADING}</div>`;
  try{ const d=await call('myLaunched',all?{all:true}:{}); d.all=!!all; S.cache.myl=d; if(S.view==='mytasks' && !S.proj && S.myTab==='launched') renderLaunched(d); }
  catch(e){ toast(e.message); }
}
S.mlOpen=new Set();
function mlToggle(id){ S.mlOpen.has(id)?S.mlOpen.delete(id):S.mlOpen.add(id); renderLaunched(S.cache.myl); }
function renderLaunched(d){
  const r=S.cache.my||{projects:[],launched:0};
  setTop('My Tasks', d.projects.length+' launched projects');
  const hm=ms=>{ const m=Math.round((ms||0)/6e4); return Math.floor(m/60)+'h '+String(m%60).padStart(2,'0')+'m'; };
  const card=p=>{ const open=S.mlOpen.has(p.id);
    return `<div class="lp-c"><div class="lp-h">${piTag(p.id,p.client)}<h3 dir="auto">${esc(p.client)}</h3><span class="pill p-out">${esc(p.id)}</span><span class="muted" style="font-size:13px">${esc(p.type)}</span><span class="sp"></span>
      <span class="pill p-in">🚀 Launched${p.goLive?' '+fmtDay(p.goLive):''}</span>${leftPill(p.left)}<button class="btn small" onclick="viewProject('${esc(p.id)}')">افتح المشروع</button>${p.brief_id?`<button class="btn ghost small" onclick="openBriefFrom('${esc(p.brief_id)}','')">Brief</button>`:''}<button class="btn ghost small" onclick="mlToggle('${esc(p.id)}')">${open?'▾':'▸'} My tasks</button></div>
      <div class="lp-m"><span>My tasks: <b>${p.done} done</b>${p.tasks.length>p.done?` · ${p.tasks.length-p.done} not done`:''}</span><span>My time: <b>${hm(p.ms)}</b></span></div>
      ${open?`<div class="lp-t">${p.tasks.map(t=>`<div><span>${t.status==='Done'?'✓':'·'}</span><span>${esc(t.title)}${t.helping?' <span class="pill p-prog" style="font-size:10.5px">Helping</span>':''}</span><span>${hm(t.ms)}</span></div>`).join('')}</div>`:''}</div>`; };
  $('main').innerHTML=`<div class="en">${mtTabs(r)}
    ${d.projects.length?`<div class="lp">${d.projects.map(card).join('')}</div>`:'<div class="card muted">No launched projects yet.</div>'}
    ${!d.all&&d.older?`<div class="lp-more muted">Showing the last 3 months · <button class="btn ghost small" onclick="viewLaunched(true)">Show older (${d.older})</button></div>`:''}</div>`;
}
function renderMyTasks(r,keep){
  if(S.myTab==='launched'){ if(S.cache.myl) renderLaunched(S.cache.myl); return; }
  const y=window.scrollY; S.kbTaskMap=r.sops||S.kbTaskMap;
  setTop('My Tasks', r.projects.length+' active projects');
  {
    const all=r.projects.flatMap(p=>p.tasks);
    const rank=t=>(t.running||(t.helperList||[]).some(h=>h.u===r.me&&h.since))?0:(t.status==='Done'?4:t.withOther?3:(t.locked?2:1));
    if(!r.projects.some(p=>p.id===S.myProj)){ const run=r.projects.find(p=>p.tasks.some(t=>t.running)); S.myProj=(run||r.projects[0]||{}).id; }
    const sel=S.myProj;
    $('main').innerHTML=`<div class="en">
    <div class="grid kpis">
      <div class="kpi"><b>${all.filter(t=>t.status!=='Done'&&!t.withOther).length}</b><span>Open tasks</span></div>
      <div class="kpi"><b>${all.filter(t=>t.status!=='Done'&&!t.locked&&!t.withOther).length}</b><span>Ready to start</span></div>
      <div class="kpi"><b style="color:var(--accent)">${all.filter(t=>t.helping?(t.helperList||[]).some(h=>h.u===r.me&&h.since):t.running).length}</b><span>Running now</span></div>
    </div>
    ${mtTabs(r)}
    ${r.projects.length?`<div class="psel"><label for="mysel">Project</label><select id="mysel" onchange="S.myProj=this.value;renderMyTasks(S.cache.my)">${r.projects.map(p=>{ const open=p.tasks.filter(t=>t.status!=='Done').length, run=p.tasks.some(t=>t.running); return `<option value="${esc(p.id)}"${p.id===sel?' selected':''}>${run?'⏱ ':''}${p.status==='Launched'?'🚀 ':''}${esc(p.id)} · ${esc(p.client)} — ${open} open</option>`; }).join('')}</select></div>`:''}
    ${r.projects.length? r.projects.filter(p=>p.id===sel).map(p=>`
      <div class="card tgroup">
        <div class="tghead">${piTag(p.id,p.client)}<h3 style="margin:0">${esc(p.client)}</h3><span class="pill p-out">${esc(p.id)}</span>${p.status==='Launched'?`<span class="pill p-in">🚀 Launched</span>${leftPill(p.left)}`:p.status!=='Active'?`<span class="pill p-absent">${esc(p.status)}</span>`:''}<span class="muted" style="font-size:13px">${esc(p.type)} · Target ${fmtDay(p.target_launch)}</span><div class="spacer"></div>
          ${p.brief_id?`<button class="btn ghost small" onclick="openBriefFrom('${esc(p.brief_id)}','')">Brief</button>`:''}
          <button class="btn ghost small" onclick="viewProject('${esc(p.id)}')">Full Project</button></div>
        <div style="display:flex;align-items:center;gap:8px;margin:2px 0 6px">${pbar(p.progress)}<span class="muted" style="font-size:12px">${p.progress}% of project</span></div>
        ${pnotesRO(p.pnotes)}
        ${p.links.length?`<div class="links sm">${p.links.map(l=>oneUrl(l.link)?`<a href="${esc(l.link)}" target="_blank" rel="noopener" class="lnk"><b>${esc(l.title)}</b><span>${bd(l.by)}</span></a>`:`<div class="lnk lnk-t"><b>${esc(l.title)}</b><span>${bd(l.by)}</span><p dir="auto">${txtLinks(l.link)}</p></div>`).join('')}</div>`:''}
        ${p.tasks.slice().sort((a,b)=>rank(a)-rank(b)).map(t=>taskRowHTML(t,p.id,r.me,false)).join('')}
      </div>`).join('') : '<div class="card muted">No tasks assigned to you right now.</div>'}
    ${(r.watching||[]).length?`<div class="card flush" style="margin-top:14px"><div class="chead"><h3 style="margin:0">👁 بتابعها <span class="muted" style="font-weight:500;font-size:13px">· للقراءة بس، مش من شغلك</span></h3></div>
      ${r.watching.map(w=>`<button class="al" onclick="viewProject('${esc(w.id)}')">${piTag(w.id,w.client)}<span class="tx"><b>${esc(w.client)}</b><span>${[esc(w.id),esc(w.type),w.done+'/'+w.total+' tasks',w.until?'لحد '+fmtDay(w.until):''].filter(Boolean).map(x=>'<bdi>'+x+'</bdi>').join(' · ')}</span></span><span style="display:flex;align-items:center;gap:8px;min-width:120px">${pbar(w.progress)}<b style="font-size:12px">${w.progress}%</b></span></button>`).join('')}</div>`:''}</div>`;
    if(keep) window.scrollTo(0,y);
    startTicks();
  }
}

/* ----- Project form ----- */
function platMap(v){ v=String(v||'').toLowerCase().trim(); if(!v) return ''; if(/زد|zid/.test(v)) return 'Zid'; if(/سل[ةه]|salla/.test(v)) return 'Salla'; if(/shopify|شوبي/.test(v)) return 'Shopify'; if(/woo|ووكو/.test(v)) return 'WooCommerce'; return 'Other'; }
// المنصات: قايمة واحدة بتتعدل من السيستم (+ منصة جديدة من الفورم، والأدمن يغيّر الاسم أو يخفي من Settings)
function platOpts(list,v){ const L=list.slice(); if(v&&L.indexOf(v)<0) L.push(v); return `<option value="">—</option>`+L.map(o=>`<option value="${esc(o)}"${o===v?' selected':''}>${esc(o)}</option>`).join('')+`<option value="__new">+ New platform…</option>`; }
function platPick(v,L){ if(!v) return ''; if(L.indexOf(v)>=0) return v; const m=platMap(v); return L.indexOf(m)>=0?m:(L.indexOf('Other')>=0?'Other':''); }
function platBind(el,meta){ let last=el.value; el.addEventListener('change',async e=>{ if(el.value!=='__new'){ last=el.value; return; } e.stopImmediatePropagation();
  const name=(prompt('اسم المنصة الجديدة')||'').trim(); if(!name){ el.value=last; return; }
  try{ const r=await call('platformAdd',{name}); meta.platforms=r.platforms; document.querySelectorAll('#main select[data-plat]').forEach(s2=>{ const keep=s2===el?r.name:s2.value; s2.innerHTML=platOpts(meta.platforms,keep); s2.value=keep; }); last=r.name; el.dispatchEvent(new Event('change')); toast('اتضافت المنصة ✓'); }
  catch(err){ el.value=last; toast(err.message); } },true); }
function typeMap(v){ return v==='نقل متجر كما هو' ? 'نقل كما هو' : v; }
function calcLaunch(s){ const m=String(s||'').match(/^(\d{4})-(\d{2})-(\d{2})$/); if(!m) return ''; const d=new Date(Date.UTC(+m[1],+m[2]-1,+m[3])); d.setUTCDate(d.getUTCDate()-1); let c=0; while(c<7){ d.setUTCDate(d.getUTCDate()+1); if(d.getUTCDay()!==5) c++; } return d.toISOString().slice(0,10); }

async function projForm(id){
  setTop(id?'Edit '+id:'New Project','');
  $('main').innerHTML=LOADING;
  try{
    const meta=await call('projMeta');
    const bySlot=k=>{ const x=meta.team.find(t=>(t.slots||[]).indexOf(k)>=0); return x?x.u:''; };
    let d={ client:'', type:'', identity:'هوية موجودة', cur_platform:'', target_platform:'', store_url:'', store_id:'', start_date:new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'}), status:'Active', build_mode:'UI/UX + Dev', brief_id:'', am:'', go_live:'',
      sm:bySlot('sm'), copy:bySlot('copy'), uiux:bySlot('uiux'), designer:bySlot('designer'), dev:bySlot('dev'), fe:bySlot('fe'), joker:bySlot('joker'), joker_role:'uiux' };
    if(id){ const r=await call('projGet',{id}); d=Object.assign(d,r.data); if(!d.joker) d.joker=bySlot('joker'); if(!d.joker_role) d.joker_role='uiux'; }
    const isAdmin=can('projects.manage_all');
    const PTN=meta.partners&&meta.partners.map?meta.partners.filter(p=>typeof p==='object'):[];
    const opt=(list,v,blank)=>(blank!==undefined?`<option value="">${blank}</option>`:'')+list.map(o=>{ const val=typeof o==='string'?o:o.u, lab=typeof o==='string'?o:o.name+(o.job?' · '+o.job:''); return `<option value="${esc(val)}"${val===v?' selected':''}>${esc(lab)}</option>`; }).join('');
    const teamSel=(k,label)=>{ const list=meta.team.filter(t=>(t.slots||[]).indexOf(k)>=0||t.u===d[k]);
      return `<div><label>${label}</label><select id="pf_${k}">${opt(list,d[k],'—')}</select></div>`; };
    $('main').innerHTML=`<div class="en">
    <button class="btn ghost small" onclick="${id?`viewProject('${esc(id)}')`:'viewProjects()'}">← Back</button>
    <div class="card pform">

      <div class="pfsec">
        <label>Brief</label>
        <select id="pf_brief_id"><option value="">No brief</option>${d.brief_id&&!meta.briefs.some(b=>b.id===d.brief_id)?`<option value="${esc(d.brief_id)}" selected>Current brief · ${esc(d.client)}</option>`:''}${meta.briefs.map(b=>`<option value="${esc(b.id)}"${b.id===d.brief_id?' selected':''}>${esc(b.store||'—')}${b.status==='done'?'':' (draft)'}</option>`).join('')}</select>
        <div class="muted" style="font-size:12.5px;margin-top:6px">Picking a brief fills the client details, and the project team gets access to the brief automatically.</div>
      </div>
      <h3>Project Info</h3>
      <div class="pfgrid">
        <div><label>Client *</label><input id="pf_client" value="${esc(d.client)}"><div class="dupwarn hidden" id="pf_dup"></div></div>
        <div><label>Project Type *</label><select id="pf_type">${opt(meta.types,d.type,'Select...')}</select></div>
        <div><label>Brand Identity</label><select id="pf_identity">${opt(meta.identities,d.identity)}</select></div>
        <div><label>Status</label><select id="pf_status">${opt(meta.statuses,d.status)}</select></div>
        <div><label>Current Platform</label><select id="pf_cur_platform" data-plat>${platOpts(meta.platforms,d.cur_platform)}</select></div>
        <div><label>Target Platform</label><select id="pf_target_platform" data-plat>${platOpts(meta.platforms,d.target_platform)}</select></div>
        <div><label>Current Store URL</label><input id="pf_store_url" value="${esc(d.store_url)}" placeholder="https://"></div>
        <div><label>Store ID</label><input id="pf_store_id" value="${esc(d.store_id)}"></div>
        <div><label>Start Date</label><input type="date" id="pf_start_date" value="${esc(d.start_date)}"><div class="muted" style="font-size:12.5px;margin-top:4px">Target Launch: <b id="pf_tl">${fmtDay(calcLaunch(d.start_date))}</b></div></div>
        ${id?`<div><label>Go Live Date</label><input type="date" id="pf_go_live" value="${esc(d.go_live)}"></div>`:''}
        ${isAdmin?`<div><label>Account Manager</label><select id="pf_am">${opt(meta.ams,d.am,'—')}</select></div>`:''}
      </div>
      <h3>Partner</h3>
      <div class="pfgrid"><div><label>Referred by a partner?</label><select id="pf_partner"><option value="">No partner</option>${PTN.map(p=>`<option value="${esc(p.id)}"${p.id===d.partner?' selected':''}>${esc(p.name)} · ${esc(p.nameEn)}</option>`).join('')}${d.partner&&!PTN.some(p=>p.id===d.partner)?`<option value="${esc(d.partner)}" selected>${esc(d.partner)} (stopped)</option>`:''}</select>
        <div class="ptn-sug hidden" id="pf_ptn_sug"></div></div></div>
      <div class="muted m-partner${d.partner?'':' hidden'}" style="font-size:12.5px;margin:-4px 0 8px">The store shows in this partner's portal.</div>
      <div class="pfgrid m-partner${d.partner?'':' hidden'}">
        <div><label>Partner Project ID</label><input id="pf_partner_ref" value="${esc(d.partner_ref||'')}" placeholder="Auto" dir="ltr"></div>
        <div><label>Referral Date</label><input type="date" id="pf_referral_date" value="${esc(d.referral_date||'')}"></div>
        <div><label>Priority</label><select id="pf_priority">${opt(meta.priorities||[],d.priority||'Normal')}</select></div>
        <div><label>Delivery Mode</label><select id="pf_delivery_mode">${opt(meta.deliveryModes||[],d.delivery_mode||'Professional Build')}</select></div>
        <div><label>Live Domain</label><input id="pf_live_domain" value="${esc(d.live_domain||'')}" placeholder="https://" dir="ltr"></div>
      </div>
      <h3>Team</h3>
      <div class="pfgrid m-cp">
        <div><label>Responsible for the transfer *</label><select id="pf_cp">${opt(meta.team,d.cp,'Select...')}</select></div>
        <div><label>Helper (optional)</label><select id="pf_cp2">${opt(meta.team,d.cp2,'—')}</select></div>
      </div>
      <div class="muted m-cp" style="font-size:12.5px;margin-top:6px">Copy-paste transfer: this person gets every task (store &amp; data, design, content, core dev, domain, tests). All tasks are open from day one, in any order. The helper can work on the same tasks.</div>
      <div class="pfgrid m-team">
        <div><label>Build Mode</label><select id="pf_build_mode">${opt(meta.modes,d.build_mode)}</select></div>
        ${teamSel('sm','Store Manager')}${teamSel('copy','Copywriter')}${teamSel('designer','Designer')}
        <div class="m-split">${teamSel('uiux','UI/UX')}</div><div class="m-split">${teamSel('dev','Developer')}</div>
        <div class="m-fe">${teamSel('fe','Front End (UI/UX + Dev)')}</div>
        <div class="m-joker">${teamSel('joker','Joker')}</div>
        <div class="m-joker"><label>Joker helps with</label><select id="pf_joker_role"><option value="uiux"${d.joker_role==='uiux'?' selected':''}>UI/UX</option><option value="dev"${d.joker_role==='dev'?' selected':''}>Developer</option></select></div>
      </div>
      <div class="muted m-joker m-team" style="font-size:12.5px;margin-top:6px">The Joker shares the selected role's tasks with the main person. Either of them can start and finish them.</div>
      <div class="err" id="pf_err"></div>
      <div class="mfoot"><button class="btn" id="pf_save">${id?'Save':'Create Project'}</button></div>
    </div></div>`;
    const mode=()=>{ const m=$('pf_build_mode').value, cp=$('pf_type').value===CP_TYPE;
      document.querySelectorAll('.m-cp').forEach(e=>e.classList.toggle('hidden',!cp));
      document.querySelectorAll('.m-team').forEach(e=>e.classList.toggle('hidden',cp));
      document.querySelectorAll('.m-split').forEach(e=>e.classList.toggle('hidden',m==='Front End'));
      document.querySelectorAll('.m-fe').forEach(e=>e.classList.toggle('hidden',m!=='Front End'));
      document.querySelectorAll('.m-joker').forEach(e=>e.classList.toggle('hidden',cp||m!=='Joker')); };
    document.querySelectorAll('#main select[data-plat]').forEach(el=>platBind(el,meta));
    $('pf_build_mode').onchange=mode; $('pf_type').addEventListener('change',mode); mode();
    // الشريك: لما يتختار يظهر المرجع الجاي، ولما المنصة المستهدفة تبقى منصة شريك نقترحه (من غير ما نختاره لوحدنا)
    const ptnSet=()=>{ const v=$('pf_partner').value, p=PTN.find(x=>x.id===v);
      document.querySelectorAll('.m-partner').forEach(e=>e.classList.toggle('hidden',!v));
      if(p && !d.partner_ref) $('pf_partner_ref').placeholder=p.nextRef||'Auto';
      if(v && !$('pf_referral_date').value && !id) $('pf_referral_date').value=new Date().toLocaleDateString('en-CA',{timeZone:'Africa/Cairo'});
      ptnSug(); };
    const ptnSug=()=>{ const el=$('pf_ptn_sug'), pl=$('pf_target_platform').value, p=!$('pf_partner').value&&PTN.find(x=>x.platform&&x.platform===pl);
      el.classList.toggle('hidden',!p); el.innerHTML=p?`Is this store referred by <b>${esc(p.name)}</b>? <button type="button" class="btn small" id="pf_ptn_yes">Yes, pick ${esc(p.nameEn)}</button>`:'';
      if(p) $('pf_ptn_yes').onclick=()=>{ $('pf_partner').value=p.id; ptnSet(); }; };
    $('pf_partner').onchange=ptnSet; $('pf_target_platform').addEventListener('change',ptnSug); if(d.partner) ptnSet(); else ptnSug();
    ['cp','cp2','sm','copy','designer','uiux','dev','fe','joker','am'].forEach(k=>pickify($('pf_'+k), k==='am'?meta.ams.map(a=>Object.assign({job:'Account Manager'},meta.team.find(t=>t.u===a.u)||{},a)):meta.team));
    const normName=v=>String(v||'').toLowerCase().replace(/[\u064B-\u065F\u0670\u0640\u200B-\u200F\u202A-\u202E\u2066-\u2069\uFEFF]/g,'').replace(/[\s\-_–—.]+/g,'');
    const dupCheck=()=>{ const v=normName($('pf_client').value), list=(S.cache.plist&&S.cache.plist.projects)||[];
      const hit=v&&list.find(p=>p.id!==(id||'')&&normName(p.client)===v);
      $('pf_dup').textContent=hit?'فيه مشروع بنفس الاسم ده بالفعل ('+hit.id+'). اختار اسم تاني':''; $('pf_dup').classList.toggle('hidden',!hit); };
    $('pf_client').addEventListener('input',dupCheck);
    $('pf_start_date').oninput=()=>{ $('pf_tl').textContent=fmtDay(calcLaunch($('pf_start_date').value)); };
    $('pf_brief_id').onchange=()=>{
      const b=meta.briefs.find(x=>x.id===$('pf_brief_id').value); if(!b) return;
      const set=(k,v)=>{ if(v) $('pf_'+k).value=v; };
      set('client',b.store); dupCheck(); set('type',typeMap(b.f.project_type)); mode(); set('cur_platform',platPick(b.f.current_platform,meta.platforms)); set('target_platform',platPick(b.f.target_platform,meta.platforms));
      set('store_url',b.f.store_url); set('store_id',b.f.zid_id);
      if(b.f.partner){ const p=PTN.find(x=>x.name===b.f.partner||x.nameEn===b.f.partner); if(p){ $('pf_partner').value=p.id; $('pf_partner').onchange(); } }
      $('pf_target_platform').dispatchEvent(new Event('change'));
      if(b.f.logo_plan) $('pf_identity').value = b.f.logo_plan==='لوجو جديد' ? 'هوية جديدة' : 'هوية موجودة';
      if($('pf_am')){ const a=meta.ams.find(x=>x.u===b.owner); if(a) $('pf_am').value=a.u; }
      pkSyncAll(); toast('Filled from the brief');
    };
    $('pf_save').onclick=async()=>{
      $('pf_err').textContent=''; $('pf_save').disabled=true;
      const g=k=>{ const el=$('pf_'+k); return el? el.value : (d[k]||''); };
      const data={ id:id||'', brief_was:d.brief_id||'' }; ['client','type','identity','status','cur_platform','target_platform','store_url','store_id','start_date','go_live','am','brief_id','build_mode','sm','copy','designer','uiux','dev','fe','joker','joker_role','cp','cp2'].forEach(k=>data[k]=g(k)); data.partner=$('pf_partner').value; ['partner_ref','referral_date','priority','delivery_mode','live_domain'].forEach(k=>data[k]=g(k));
      const send=async launch=>{ const r=await call('projSave',{project:data,launch}); if(r.needLaunch) return launchAsk(data.client,r.open,send); closeModal(); S.cache.my=S.cache.myl=null; toast(id?'Saved ✓':'Project '+r.id+' created ✓'); viewProject(r.id); };
      try{ await send({}); $('pf_save')&&($('pf_save').disabled=false); }
      catch(e){ $('pf_err').textContent=e.message; $('pf_save').disabled=false; }
    };
  }catch(e){ $('main').innerHTML=`<div class="card err">${esc(e.message)}</div>`; }
}

// متجر اتعمله Launch ولسه فيه تاسكات مفتوحة
function leftPill(n){ return n?` <span class="pill p-yel lf-pill" dir="rtl">فاضل ${n}</span>`:''; }
// قبل الـ Launch: التاسكات المفتوحة ومين المسؤول عنها، ومابيكملش غير بسبب
function launchAsk(client,open,send){
  const by={}; open.forEach(t=>{ (by[t.who||'']||(by[t.who||'']=[])).push(t); });
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:560px" dir="rtl"><h2>🚀 ${bd(client)} لسه فيه ${open.length} تاسك مفتوحة</h2>
    <p class="muted" style="margin:0 0 10px;font-size:13.5px">لو كمّلت، التاسكات دي هتفضل عند أصحابها في My Tasks لحد ما تتقفل.</p>
    <div class="lq-list">${Object.keys(by).map(w=>`<div class="lq-g"><b>${w?bd(w):'من غير مسؤول'} <span class="muted">· ${by[w].length}</span></b>${by[w].map(t=>`<div><bdi>${esc(t.title)}</bdi>${t.blocked?'<span class="pill p-bad">متوقفة</span>':t.status==='In Progress'?'<span class="pill p-prog">In Progress</span>':''}</div>`).join('')}</div>`).join('')}</div>
    <label for="lqWhy">ليه هنعمل Launch دلوقتي؟</label><textarea id="lqWhy" rows="2" maxlength="500" dir="auto" placeholder="مثلاً: مستنيين العميل يوافق على نقل الدومين"></textarea>
    <div class="err" id="lqE"></div><div class="mfoot"><span class="spacer"></span><button class="btn" type="button" onclick="closeModal()">ارجع</button><button class="btn primary" type="button" id="lqGo">كمّل الـ Launch</button></div></div></div>`;
  $('lqGo').onclick=async()=>{ const reason=$('lqWhy').value.trim(); if(!reason){ $('lqE').textContent='اكتب السبب الأول'; $('lqWhy').focus(); return; }
    $('lqGo').disabled=true; try{ await send({reason}); }catch(e){ if($('lqE')){ $('lqE').textContent=e.message; $('lqGo').disabled=false; } } };
}

/* ----- أكسيس العميل في صفحة المشروع (للي مسموحله بس) ----- */
// الباسورد بيتجاب من السيرفر لما حد يدوس Show أو Copy، وكل مرة بتتسجل
function projAccessHTML(r){
  if(!r.access) return '';
  return `<div class="card flush" style="margin-bottom:20px"><div class="chead"><span style="color:var(--brand2)">${ico('device',18)}</span><h2>Client access</h2><span class="muted" style="font-size:12.5px">Every password you reveal is logged</span></div>
    ${r.access.length?`<div class="tbl-wrap" style="border:0"><table class="pacc" style="min-width:640px"><colgroup><col style="width:26%"><col style="width:37%"><col style="width:37%"></colgroup><tr><th>Account</th><th>Username / email</th><th>Password</th></tr>
    ${r.access.map(a=>`<tr><td><b>${esc(a.label)}</b>${a.l?`<div class="sub2"><a href="${esc(/^https?:/i.test(a.l)?a.l:'https://'+a.l)}" target="_blank" rel="noopener" dir="ltr">${esc(a.l)}</a></div>`:''}</td>
      <td dir="ltr">${a.u?`<div class="pacc-v"><span class="v" title="${esc(a.u)}">${esc(a.u)}</span><button class="btn small ghost" data-cu="${esc(a.u)}" onclick="navigator.clipboard.writeText(this.dataset.cu).then(()=>toast('اتنسخ'))">Copy</button></div>`:'—'}</td>
      <td dir="ltr">${a.pSet?`<div class="pacc-v"><span class="v mono" id="pw_${a.key}">••••••••</span><button class="btn small ghost" onclick="paReveal('${esc(r.data.id)}','${a.key}',false,this)">Show</button><button class="btn small ghost" onclick="paReveal('${esc(r.data.id)}','${a.key}',true)">Copy</button></div>`:'—'}</td></tr>`).join('')}</table></div>`
    :`<div class="empty" style="padding:16px">No access saved in the brief yet.</div>`}</div>`;
}
async function paReveal(pid,key,copyIt,btn){
  const el=$('pw_'+key);
  try{
    if(!el.dataset.v) el.dataset.v=(await call('accessReveal',{project:pid,key})).p||'';
    if(copyIt){ await navigator.clipboard.writeText(el.dataset.v); toast('اتنسخ'); }
    else { const show=el.textContent.startsWith('••'); el.textContent = show ? el.dataset.v : '••••••••'; el.title = show ? el.dataset.v : ''; if(btn) btn.textContent = show ? 'Hide' : 'Show'; }
  }catch(e){ toast(e.message); }
}

// فتح البريف من المشروع أو من My Tasks، وزرار الرجوع في البريف يرجّع لنفس المكان
function openBriefFrom(briefId, projId){
  const back = projId ? { label:'Back to '+projId, go:()=>goTo({view:'project',id:projId}) }
                      : { label:'Back to My Tasks', go:()=>go('mytasks') };
  go('briefs',{id:briefId, back});
}

// تفاصيل شغل الموظف: المشاريع اللي هو فيها، ونسبة الجزء بتاعه ونسبة المشروع كله
function wlOpen(un){
  const w=((S.cache.plist||{}).workload||[]).find(x=>x.u===un); if(!w) return;
  const P=w.projects||[];
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:560px">
    <div class="row" style="align-items:center;gap:12px"><div class="av" data-u="${esc(w.u)}">${esc(initials(w.name))}</div><div><h2 style="margin:0;font-size:18px">${bd(w.name)}</h2><div class="muted" style="font-size:13px">${esc(w.job||'')} · ${w.active||0} active ${(w.active||0)===1?'project':'projects'} · ${w.open} open tasks</div></div><div class="spacer"></div><button class="btn ghost small" onclick="closeModal()">Close</button></div>
    <div style="display:grid;gap:8px;margin-top:16px">${P.length?P.map(p=>`<button class="wl-proj" onclick="closeModal();goTo({view:'project',id:'${esc(p.id)}'})">
      <div class="row" style="align-items:center;gap:8px">${piTag(p.id,p.client,'pi-sm')}<b>${esc(p.client)}</b><span class="muted" style="font-size:12.5px">${esc(p.id)} · ${esc(p.type||'')}</span><div class="spacer"></div>${p.myPct===100?'<span class="pill p-in">Your part done</span>':p.running?'<span class="pill p-prog">Timer running</span>':''}</div>
      <div class="wl-bars"><span class="muted">Their part</span>${pbar(p.myPct)}<b>${p.myPct}%</b><span class="muted">${p.done}/${p.total} tasks</span></div>
      <div class="wl-bars"><span class="muted">Whole project</span>${pbar(p.projPct)}<b>${p.projPct}%</b><span></span></div></button>`).join(''):'<div class="muted">No active projects.</div>'}</div></div></div>`;
}

/* ----- تحديثات الشريك (زد) على المشروع ----- */
// بتظهر في بورتال زد تحت «آخر التحديثات» مع التحديثات التلقائية
const PN_TO={partner:'Partner',client:'Client',both:'Partner + client'};
function pnHTML(r,list){
  const D=r.data||{}, hasP=!!D.partner;
  const who=hasP?`${esc(r.partnerName||'the partner')} and/or the client`:'the client';
  return `<div class="card" style="margin-top:14px"><div class="row" style="align-items:center;gap:8px"><h3 style="margin:0">Updates <span class="muted" style="font-weight:500;font-size:13px">· shown to ${who} in their portal</span></h3></div>
    ${r.canEdit?`<div class="pn-form"><textarea id="pnT" rows="2" placeholder="اكتب تحديث… (مثلاً: تم إرسال التصميم للمراجعة)" dir="auto"></textarea><textarea id="pnN" placeholder="الخطوة الجاية (اختياري)" dir="auto" rows="1" class="ml"></textarea>
      <select id="pnTo" aria-label="Who sees it">${(hasP?['partner','client','both']:['client']).map(k=>`<option value="${k}">${PN_TO[k]}</option>`).join('')}</select><button class="btn primary" onclick="pnAdd('${esc(r.id)}')">Post update</button></div>`:''}
    ${list===undefined?'<div class="muted" style="padding:8px 0">Loading...</div>':list.length?list.map(n=>`<div class="pn-row"><div class="pn-h"><b>${bd(n.by)}</b><span class="pill p-out" style="font-size:11px">${PN_TO[n.to]||'Partner'}</span><span class="muted">${new Date(n.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'numeric',minute:'2-digit'})}</span>${n.mine||can('projects.manage_all')?`<button class="btn ghost small" onclick="pnDel('${esc(n.id)}','${esc(r.id)}')">Delete</button>`:''}</div><div  style="white-space:normal">${bdl(n.text)}</div>${n.next?`<div class="muted" dir="rtl" style="font-size:13px">الخطوة الجاية: ${bd(n.next)}</div>`:''}</div>`).join(''):'<div class="muted" style="padding:8px 0;font-size:13.5px">No updates yet. Stage changes and blockers already show in the portals automatically.</div>'}</div>`;
}
function pnPut(r,list){ S.pn=S.pn||{}; S.pn[r.id]=list; const el=$('pnBox'); if(el && S.proj && S.proj.id===r.id) el.innerHTML=pnHTML(r,list); }
function pnLoad(r){ call('partnerNotes',{project:r.id}).then(l=>pnPut(r,l)).catch(()=>{}); }
async function pnAdd(id){ const t=$('pnT').value.trim(), n=$('pnN').value.trim(); if(t.length<3){ toast('اكتب التحديث'); return; }
  try{ const l=await call('partnerNoteAdd',{project:id,text:t,next:n,to:$('pnTo')?$('pnTo').value:''}); pnPut(S.proj,l); toast('اتنشر ✓'); }catch(e){ alert(e.message); } }

/* ----- بورتال العميل (لينك + يوزر وباسورد للمشروع ده) ----- */
async function cpAdmin(pid,extra){
  try{ const r=await call('clientPortalAdmin',Object.assign({project:pid},extra||{})); S.cpAdm=r; cpAdminRender(); if(extra&&extra.regen) toast('اتعمل لينك جديد'); }catch(e){ alert(e.message); }
}
function cpAdminRender(){
  const r=S.cpAdm, url=location.origin+location.pathname.replace(/[^/]*$/,'')+'client.html?k='+r.key;
  $('modalRoot').innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" style="max-width:580px">
    <h2 style="margin:0 0 6px">Client portal · ${esc(r.client)}</h2>
    <p class="muted" style="margin:0 0 14px;font-size:13.5px">The client sees their store only: stages, what we need from them, updates you post for the client, and their payments. No team names, phone numbers or internal notes.</p>
    <label class="pf-chk"><input type="checkbox" id="cpOn"${r.enabled?' checked':''} onchange="cpAdmin('${esc(r.project)}',{enable:this.checked})"> Portal is on</label>
    <div class="pt-link" style="margin-top:10px"><input readonly value="${esc(url)}" dir="ltr" onclick="this.select()" aria-label="Client portal link"><button class="btn primary" onclick="navigator.clipboard.writeText('${esc(url)}').then(()=>toast('اتنسخ اللينك'))">Copy</button></div>
    <h3 style="margin:18px 0 6px;font-size:15px">Client sign-in</h3>
    <div class="muted" style="font-size:13px;margin-bottom:8px">${r.user&&r.hasPass?`Current username: <b dir="ltr">${esc(r.user)}</b>. Saving a new password signs the client out.`:'<span style="color:var(--bad)">No username yet. The client cannot sign in until you set one.</span>'}</div>
    <div class="row" style="gap:8px;flex-wrap:wrap">
      <input id="cpU" placeholder="Username or client email" dir="ltr" autocomplete="off" value="${esc(r.user||'')}" style="flex:1 1 180px" aria-label="Client username">
      <input id="cpP" type="password" placeholder="Password (8+)" dir="ltr" autocomplete="new-password" style="flex:1 1 150px" aria-label="Client password">
      <button class="btn" onclick="const i=$('cpP');i.type=i.type==='password'?'text':'password'">Show</button>
      <button class="btn primary" onclick="cpCreds()">Save</button>
    </div>
    <div class="mfoot"><button class="btn ghost danger" onclick="if(confirm('اللينك القديم هيقف والعميل محتاج اللينك الجديد. متأكد؟')) cpAdmin('${esc(r.project)}',{regen:true})">New link</button><div class="spacer"></div><a class="btn" href="${esc(url)}" target="_blank" rel="noopener">Open portal</a><button class="btn ghost" onclick="closeModal()">Close</button></div></div></div>`;
}
async function cpCreds(){
  const user=$('cpU').value.trim(), pass=$('cpP').value;
  if(!user||!pass) return alert('اكتب اليوزر والباسورد');
  await cpAdmin(S.cpAdm.project,{setCreds:true,user,pass}); toast('اتحفظ ✓');
}
async function pnDel(nid,id){ if(!confirm('تمسح التحديث ده من البورتال؟')) return; try{ const l=await call('partnerNoteDelete',{id:nid}); pnPut(S.proj,l); }catch(e){ alert(e.message); } }
