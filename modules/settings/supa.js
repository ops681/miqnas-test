/* ===== Settings → ⚡ سوبا بيز: المرحلة الأولى، النسخة الصامتة =====
   السيستم شغال على الشيتات. الكارت ده بيشغّل/يوقف النسخ لسوبا بيز وبيوري حالته (backend: supa.gs). */
const SBC_ST={ok:['p-in','✓ مطابق للشيتات'],pair:['p-yel','مستني تسجيل المفتاح من ناحية Claude'],fail:['p-bad','✗ مش عارف يوصل'],diff:['p-bad','✗ فيه فرق']};
async function setSupaCard(r){
  if(!$('setSupa')) return;
  if(!r){ try{ r=await call('sbGet'); }catch(e){ if($('setSupa')) $('setSupa').innerHTML=`<div class="card" dir="rtl"><h2 style="margin:0 0 4px">⚡ سوبا بيز</h2><div class="muted">مش متاح دلوقتي: ${esc(e.message)}</div></div>`; return; } }
  const box=$('setSupa'); if(!box) return;   // الصفحة ممكن تكون اترسمت تاني وإحنا مستنيين
  const when=t=>t?`<span dir="ltr">${new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'})}</span>`:'لسه';
  const on=r.mode==='shadow', st=r.st||{}, n=st.n||{}, P=on?(SBC_ST[st.state]||['p-out','لسه مابدأش']):['p-out','واقف'];
  const mb=b=>(b/1048576).toFixed(b<104857600?1:0), pct=(a,b)=>Math.min(100,Math.round(a/b*100));
  const row=(t,d,v)=>`<div class="set"><div class="tx"><label>${t}</label>${d?`<div>${d}</div>`:''}</div><div dir="rtl" style="text-align:end">${v}</div></div>`;
  box.innerHTML=`<div style="display:grid;gap:16px;grid-template-columns:minmax(0,1fr)"><div class="card flush" dir="rtl"><div class="chead" style="flex-direction:column;align-items:flex-start;gap:2px"><h2>⚡ سوبا بيز</h2><div class="muted" style="font-size:13px">الشيتات هي الأصل دايمًا. كل 5 دقايق بننسخ الإشعارات واللوكيشن وسجل المشاركة لسوبا بيز ونقارن الاتنين. لو سوبا بيز وقعت، الموظفين مش بيحسوا بحاجة</div></div>
    <div class="set"><div class="tx"><label for="sbcOn">تشغيل النسخة الصامتة</label><div>تقدر توقفها في أي وقت، ومفيش حاجة في الشيتات بتتأثر</div></div><input type="checkbox" id="sbcOn" ${on?'checked':''} style="width:20px;height:20px"></div>
    ${row('الحالة',on&&st.err?esc(st.err):'',`<span class="pill ${P[0]}">${P[1]}</span>`)}
    <div class="set"><div class="tx"><label for="sbcRd">الجرس بيقرا من</label><div>${r.read==='off'?'الشيتات زي الأول. التحويل محتاج النسخة تكون مطابقة':'لو سوبا بيز وقعت أو النسخة وقفت، كل المتصفحات بترجع للشيتات لوحدها'}</div></div><select id="sbcRd" ${on?'':'disabled'} style="max-width:240px"><option value="off">الشيتات (الكل)</option><option value="me">سوبا بيز لحسابي أنا بس</option><option value="all">سوبا بيز للكل</option></select></div>
    <div class="set"><div class="tx"><label for="sbcFast">تسجيل المشاركة واللوكيشن في الخلفية</label><div>البصمة مابتستناش كتابتهم. بيتكتبوا في الشيتات خلال دقيقة، ومفيش سطر بيضيع</div></div><input type="checkbox" id="sbcFast" ${r.fast?'checked':''} ${on?'':'disabled'} style="width:20px;height:20px"></div>
    ${row('آخر نسخة مطابقة','',when(st.okAt))}
    ${row('الصفوف المنسوخة','',`${n.notif||0} إشعار · ${n.loc||0} لوكيشن · ${n.share||0} مشاركة`)}
    ${row('المساحة','من الخطة المجانية (500 ميجا)',`${mb(st.size||0)} ميجا · ${pct(st.size||0,r.free.size)}%`)}
    ${row('النقل الشهر ده','من الخطة المجانية (5 جيجا)، تقريبي',`${mb(r.use.out||0)} ميجا · ${pct(r.use.out||0,r.free.out)}%`)}
    <div class="mfoot" style="padding:12px 18px;gap:8px;flex-wrap:wrap"><button class="btn" id="sbcR" ${on?'':'disabled'}>انسخ وقارن دلوقتي</button><button class="btn" id="sbcF" ${on?'':'disabled'}>انسخ من الأول</button>${r.read&&r.read!=='off'?'<div class="spacer"></div><button class="btn danger" id="sbcB">↩️ ارجع للشيتات</button>':''}</div>
    <div class="err" id="sbcE" style="padding:0 18px 10px"></div></div>
  <div class="card flush" dir="rtl"><div class="chead"><h2>🧾 السجل</h2></div>
    ${r.log.length?`<div class="tbl-wrap" style="max-height:260px;overflow:auto"><table><thead><tr><th>امتى</th><th>إيه</th><th>تفاصيل</th></tr></thead><tbody>${r.log.map(x=>`<tr><td style="white-space:nowrap">${when(x.at)}</td><td>${esc(x.what)}</td><td>${bd(x.info)}</td></tr>`).join('')}</tbody></table></div>`:'<div class="muted" style="padding:14px 18px">لسه مفيش حاجة.</div>'}</div>
  <div class="card flush" dir="rtl"><details><summary style="cursor:pointer;padding:14px 18px;font-weight:600">بيانات المشروع (مش محتاج تغيّرها)</summary>
    <div class="set"><div class="tx"><label for="sbcU">لينك المشروع</label></div><input id="sbcU" dir="ltr" value="${esc(r.url)}" placeholder="https://xxxx.supabase.co" style="max-width:420px;width:100%"></div>
    <div class="set"><div class="tx"><label for="sbcP">المفتاح العام</label><div>بيبدأ بـ sb_publishable_ ومش سر. المفتاح السري متخزن في السيرفر بس</div></div><input id="sbcP" dir="ltr" value="${esc(r.pub)}" style="max-width:420px;width:100%"></div>
    <div class="mfoot" style="padding:12px 18px"><button class="btn primary" id="sbcV">حفظ</button></div></details></div></div>`;
  $('sbcRd').value=r.read||'off';
  const all=['sbcOn','sbcR','sbcF','sbcV','sbcRd','sbcFast','sbcB'].filter(i=>$(i));
  const go=async(b,txt,fn,ok)=>{ const old=b.textContent; $('sbcE').textContent=''; all.forEach(i=>{ $(i).disabled=true; }); if(txt) b.textContent=txt;
    try{ const nr=await fn(); toast(ok); setSupaCard(nr); }
    catch(e){ if(!$('sbcE')) return; $('sbcE').textContent=e.message; if(txt) b.textContent=old; $('sbcOn').checked=on; $('sbcRd').value=r.read||'off'; $('sbcFast').checked=!!r.fast; all.forEach(i=>{ $(i).disabled=!on&&i!=='sbcOn'&&i!=='sbcV'; }); } };
  const rd=(el,v)=>go(el,'',()=>call('sbSave',{read:v}),v==='off'?'رجعنا للشيتات ✓':'اتحوّل لسوبا بيز ✓');
  $('sbcRd').onchange=e=>{ const v=e.target.value; if(v==='all' && !confirm('الجرس عند كل الموظفين هيقرا من سوبا بيز. تقدر ترجع في أي وقت. نكمل؟')){ e.target.value=r.read||'off'; return; } rd(e.target,v); };
  if($('sbcB')) $('sbcB').onclick=e=>rd(e.target,'off');
  $('sbcFast').onchange=e=>{ const v=e.target.checked; go(e.target,'',()=>call('sbSave',{fast:v}),v?'اشتغل ✓':'رجع زي الأول ✓'); };
  $('sbcOn').onchange=e=>{ const v=e.target.checked; go(e.target,'',()=>call('sbSave',{on:v}),v?'النسخة الصامتة اشتغلت ✓':'النسخة الصامتة وقفت'); };
  $('sbcR').onclick=e=>go(e.target,'بينسخ ويقارن…',()=>call('sbRun'),'خلص ✓');
  $('sbcF').onclick=e=>go(e.target,'بينسخ من الأول…',()=>call('sbRun',{full:true}),'خلص ✓');
  $('sbcV').onclick=e=>go(e.target,'بيحفظ…',()=>call('sbSave',{url:$('sbcU').value,pub:$('sbcP').value}),'اتحفظ ✓');
}
