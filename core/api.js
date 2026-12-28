/* ============ الاتصال بالسيرفر ============ */
// الصلاحيات محفوظة جوه الـ closure ده: بتتغير من رد السيرفر على login / me بس.
// تعديل S.user.perms أو الـ localStorage من الـ Console مابيفتحش حاجة. (والسيرفر برضه بيرفض ويسجل المحاولة)
const { call, can, canAny, permSeed, srvFlag } = (() => {
let P = null, F = null;
const take = (action, d) => { if ((action === 'me' || action === 'login' || action === 'firstSetup') && d && d.user && Array.isArray(d.user.perms)) { P = new Set(d.user.perms.map(String)); F = Object.freeze({ founder: !!d.user.founder, clevel: !!d.user.clevel, ceo: !!d.user.ceo, teamAct: !!(d.teamAct || d.user.teamAct), lines: Object.freeze([].concat(d.user.lines || []).map(String)), heads: Object.freeze([].concat(d.user.heads || []).map(String)), hrView: !!d.user.hrView, payView: !!d.user.payView, sales: d.user.sales ? Object.freeze(Object.assign({}, d.user.sales)) : null }); } return d; };
const has = p => !!(P && P.has(p));
function call(action, params){ return call0(action, params).then(d => take(action, d)); }
function call0(action, params){
  params = Object.assign({}, params||{}, {token:S.token, dev:deviceId()});
  if(action==='notifRead') S.ntRead=Date.now();
  const done = r => {
    if(r && r.ok) return r.data;
    if(r && r.error==='AUTH'){ forceLogin(); throw new Error('انتهت الجلسة، سجّل دخول تاني'); }
    if(r && r.error==='KICKED'){ forceLogin('اتعمل دخول بحسابك من جهاز تاني، فالجلسة دي اتقفلت', true); throw new Error('اتعمل دخول من جهاز تاني'); }
    throw new Error((r&&r.error)||'حصل خطأ');
  };
  if(IN_GAS){
    return new Promise((res,rej)=>{
      google.script.run.withSuccessHandler(r=>{ try{res(done(r));}catch(e){rej(e);} })
        .withFailureHandler(e=>rej(new Error(e.message||'مشكلة في الاتصال'))).api(action, params);
    });
  }
  // كل طلب ليه رقم مميز ثابت في كل المحاولات، عشان السيرفر مايسجلهوش مرتين
  params.rid = params.rid || (Date.now().toString(36) + Math.random().toString(36).slice(2,10));
  const WAITS = [1000, 3000, 7000];
  // try = رقم المحاولة، q = الحاجات المستنية في الطابور، cf = طلبات فشلت قبل كده (لصفحة System Health)
  const bodyFor = n => JSON.stringify(Object.assign({action},params,{try:n, q:queueSize(), cf:S.cf||0}));
  const attempt = n => fetch(API_URL,{method:'POST',headers:{'Content-Type':'text/plain;charset=utf-8'},body:bodyFor(n)})
    .then(r=>r.text())
    .then(t=>{ let r; try{ r=JSON.parse(t); }catch(e){ const err=new Error('BAD_REPLY'); err.transient=true; throw err; } return r; },
          e=>{ const err=new Error('NET'); err.transient=true; throw err; })
    .catch(e=>{
      if(!e.transient || n>=WAITS.length) throw e;
      const wait = WAITS[n] + Math.floor(Math.random()*500);
      return new Promise(res=>setTimeout(res, wait)).then(()=>attempt(n+1));
    });
  return attempt(0)
    .then(r=>{ S.cf=0; setOnline(true); return r; })
    .then(done)
    .catch(e=>{
      if(e && e.transient){ S.cf=(S.cf||0)+1; setOnline(false); const x=new Error('مفيش اتصال بالسيرفر دلوقتي. جرّب تاني بعد شوية'); x.offline=true; throw x; }
      throw e.message? e : new Error('مشكلة في الاتصال');
    });
}
// أول فتح من البيانات المتخزنة (للسرعة) لحد ما رد السيرفر ييجي. بتشتغل مرة واحدة بس
const permSeed = u => { if (P) return; u = u || {}; P = new Set((Array.isArray(u.perms) ? u.perms : []).map(String)); F = Object.freeze({ founder: !!u.founder, clevel: !!u.clevel, ceo: !!u.ceo, teamAct: !!u.teamAct, lines: Object.freeze([].concat(u.lines || []).map(String)), heads: Object.freeze([].concat(u.heads || []).map(String)), hrView: !!u.hrView, payView: !!u.payView, sales: u.sales ? Object.freeze(Object.assign({}, u.sales)) : null }); };
// founder / clevel / ceo / teamAct / lines من رد السيرفر (مش من S.user اللي ممكن يتعدل)
const srvFlag = k => F ? F[k] : undefined;
return Object.freeze({ call, can: has, canAny: list => list.some(has), permSeed, srvFlag });
})();
function toast(msg){ const t=document.createElement('div'); t.className='toast'; t.textContent=msg; document.body.appendChild(t); setTimeout(()=>t.remove(),msg.length>40?6000:3200); }
window.erpCall = call;
window.erpToast = toast;
window.ERP_SITE_URL = SITE_URL;

/* ============ كاش (عشان كل صفحة تفتح على طول) ============ */
const PERSIST = ['dash','my','plist','users','board','settings','screen','blockers','desk','gt','mt','rqMeta','rqList','exec','notifs','devices','org','briefs','crm','people'];
function cacheKey(){ return 'erp_c_'+(S.user?S.user.username:''); }
function loadCache(){ try{ S.cache=JSON.parse(load(cacheKey())||'{}')||{}; }catch(e){ S.cache={}; } if(S.cache.notifs){ S.notifs=S.cache.notifs.list; if(S.unread==null) S.unread=S.cache.notifs.unread; } if(S.cache.rqMeta) S.rqMeta=S.cache.rqMeta; if(S.cache.rqList) S.rqList=S.cache.rqList; }
function saveCache(){
  clearTimeout(S.csT);
  S.csT=setTimeout(()=>{ const keep={}; PERSIST.forEach(k=>{ if(S.cache[k]) keep[k]=S.cache[k]; });
    // آخر 6 مشاريع اتفتحت
    Object.keys(S.cache).filter(k=>k.indexOf('p:')===0 && S.cache[k]).slice(-6).forEach(k=>{ keep[k]=S.cache[k]; });
    try{ store(cacheKey(), JSON.stringify(keep)); }catch(e){ try{ delete keep.briefs; store(cacheKey(), JSON.stringify(keep)); }catch(e2){} } },500);
}
function busyTyping(){ const a=document.activeElement; return a && $('main').contains(a) && (a.tagName==='INPUT'||a.tagName==='TEXTAREA'||a.tagName==='SELECT'); }
// بيعرض اللي متخزن فوراً، وبيجيب الجديد في الخلفية
function swr(key, action, params, render){
  const vt=S.vt, c=S.cache[key];
  if(c) render(c,false); else $('main').innerHTML=LOADING;
  return call(action, params).then(r=>{
    S.cache[key]=r; S.fetched[key]=Date.now(); saveCache();
    if(S.vt!==vt) return;
    if(c && busyTyping()) return;
    render(r,true);
  }).catch(e=>{ if(S.vt!==vt) return; if(!c) $('main').innerHTML=`<div class="card err">${esc(e.message)}</div>`; else toast(e.message); });
}
