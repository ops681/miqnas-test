/* ===== Settings → 🔄 ربط نظام الـ HR (ops-sync) — الخطوة 1 و2 =====
   كلمة السر بتتكتب هنا وبتتحفظ في السيرفر بس (مابترجعش أبدًا). جرّب الاتصال · الجداول والأعمدة ·
   تقرير مطابقة الموظفين بكود الـ HR · ربط الأكواد · معاينة الحضور اللي هيتبعت (من غير كتابة لسه). */
const HRS_WHY={nocode:'مالوش كود HR',before:'قبل أول بصمة ليه',today:'لسه مابصمش النهارده',future:'لسه مجاش'};
async function setHrsCard(r){
  if(!$('setHrs')) return;
  if(!r){ try{ r=await call('hrsGet'); }catch(e){ if($('setHrs')) $('setHrs').innerHTML=''; return; } }
  const box=$('setHrs'); if(!box) return;   // الصفحة ممكن تكون اترسمت تاني وإحنا مستنيين
  const when=t=>new Date(t).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const today=new Date(Date.now()-864e5).toISOString().slice(0,10);
  box.innerHTML=`<div class="card flush" dir="rtl"><div class="chead" style="flex-direction:column;align-items:flex-start;gap:2px"><h2>🔄 ربط نظام الـ HR</h2><div class="muted" style="font-size:13px">بوابة الـ HR (ops-sync). الموظف بيتعرف بكود الـ HR (EMP-001). الحضور بيتبعت من كارت «إرسال الحضور» تحت</div></div>
    <div class="set"><div class="tx"><label for="hrsU">لينك البوابة</label><div>من دليل الـ HR. سيبه فاضي يرجع للّينك الأصلي</div></div><input id="hrsU" dir="ltr" value="${esc(r.url)}" style="max-width:420px;width:100%"></div>
    <div class="set"><div class="tx"><label for="hrsS">كلمة السر</label><div>${r.hasSecret?'<span class="pill p-in">محفوظة ✓</span> اكتب واحدة جديدة بس لو عاوز تغيّرها':'<span class="pill p-bad">مش محفوظة</span> الـ HR بيبعتها. بتتحفظ في السيرفر بس ومحدش يقدر يشوفها تاني'}</div></div>
      <div class="row" style="gap:6px"><input id="hrsS" type="password" autocomplete="new-password" dir="ltr" placeholder="${r.hasSecret?'••••••••':'الصق كلمة السر'}" style="width:220px">${r.hasSecret?'<button class="btn ghost danger small" id="hrsX">امسحها</button>':''}</div></div>
    <div class="mfoot" style="padding:12px 18px;gap:8px;flex-wrap:wrap"><button class="btn" id="hrsT" ${r.hasSecret?'':'disabled'}>🔌 جرّب الاتصال</button><button class="btn" id="hrsC" ${r.hasSecret?'':'disabled'}>📋 الجداول والأعمدة</button><div class="spacer"></div><button class="btn primary" id="hrsV">حفظ</button></div>
    <div class="err" id="hrsE" style="padding:0 18px"></div><div id="hrsOut" style="padding:0 18px 12px"></div></div>
  <div class="card flush" dir="rtl"><div class="chead" style="flex-direction:column;align-items:flex-start;gap:2px"><h2>📤 إرسال الحضور لبورتال الـ HR</h2><div class="muted" style="font-size:13px">صف لكل موظف في اليوم: الحالة، أول دخول وآخر خروج (القاهرة)، الإجازة ونوعها، ساعات الإذن. بيتبعت المتغير بس. أي يوم الـ HR عدّله بإيده مابيتكتبش فوقه: بيظهر عنده في «تعارضات مع نظام التشغيل»</div></div>
    <div class="set"><div class="tx"><label for="hrsPush">إرسال تلقائي كل 10 دقايق</label><div>النهارده وامبارح. الموظف اللي مالوش كود HR مش بيتبعت</div></div><input type="checkbox" id="hrsPush" ${r.push?'checked':''} ${r.hasSecret?'':'disabled'} style="width:20px;height:20px"></div>
    <div class="set"><div class="tx"><label>ابعت فترة</label><div>لأيام فاتت (لحد 62 يوم في المرة). «كل حاجة تاني» بيبعت حتى اللي اتبعت قبل كده، مثلًا بعد ما الـ HR يضيف موظف كان ناقص</div></div>
      <div class="row" style="gap:6px;flex-wrap:wrap;align-items:center"><input type="date" id="hrsF" value="${r.today?r.today.slice(0,8)+'01':''}" style="width:160px"><span class="muted">→</span><input type="date" id="hrsTo" value="${r.today||''}" style="width:160px"><label class="check" style="margin:0"><input type="checkbox" id="hrsForce"> كل حاجة تاني</label><button class="btn primary" id="hrsSend" ${r.hasSecret?'':'disabled'}>📤 ابعت</button></div></div>
    <div id="hrsLast" style="padding:10px 18px 14px">${hrsLastHTML(r.last)}</div></div>
  <div class="card flush" dir="rtl"><div class="chead" style="flex-direction:column;align-items:flex-start;gap:2px"><h2>👥 مطابقة الموظفين</h2><div class="muted" style="font-size:13px">مين متطابق بالكود، مين ناقصه كود، ومين موجود عند الـ HR بس. لو لقينا اسم شبهه عندنا بنقترحه وتقدر تربطه بدوسة</div></div>
    <div class="mfoot" style="padding:12px 18px"><button class="btn" id="hrsM" ${r.hasSecret?'':'disabled'}>اعمل المطابقة</button></div><div id="hrsMo" style="padding:0 18px 14px"></div></div>
  <div class="card flush" dir="rtl"><div class="chead" style="flex-direction:column;align-items:flex-start;gap:2px"><h2>👀 معاينة الحضور اللي هيتبعت</h2><div class="muted" style="font-size:13px">شكل يوم واحد زي ما هيوصل للـ HR (أول دخول / آخر خروج بتوقيت القاهرة، وبيتبعتوا بنظام 24 ساعة زي 09:00 و17:00). معاينة بس، مفيش حاجة بتتبعت</div></div>
    <div class="mfoot" style="padding:12px 18px;gap:8px"><input type="date" id="hrsD" value="${today}" style="width:170px"><button class="btn" id="hrsP">اعرض</button></div><div id="hrsPo" style="padding:0 18px 14px"></div></div>
  <div class="card flush" dir="rtl"><div class="chead"><h2>🧾 آخر الطلبات للبوابة</h2></div>
    ${r.log.length?`<div class="tbl-wrap" style="max-height:260px;overflow:auto"><table><thead><tr><th>امتى</th><th>مين</th><th>إيه</th><th>النتيجة</th><th>وقت</th></tr></thead><tbody>${r.log.map(x=>`<tr><td style="white-space:nowrap">${when(x.at)}</td><td>${esc(x.by)}</td><td><code>${esc(x.what)}</code></td><td>${x.ok?'<span class="pill p-in">✓</span>':'<span class="pill p-bad">✗</span>'} ${bd(x.info)}</td><td>${x.ms} ms</td></tr>`).join('')}</tbody></table></div>`:'<div class="muted" style="padding:14px 18px">لسه مفيش طلبات.</div>'}</div>`;
  const err=m=>{ $('hrsE').textContent=m||''; };
  const busy=(b,on,txt)=>{ b.disabled=on; if(txt) b.textContent=txt; };
  $('hrsV').onclick=async()=>{ err(); busy($('hrsV'),true); try{ const nr=await call('hrsSave',{url:$('hrsU').value,secret:$('hrsS').value}); toast('اتحفظ ✓'); setHrsCard(nr); }catch(e){ err(e.message); busy($('hrsV'),false); } };
  if($('hrsX')) $('hrsX').onclick=async()=>{ if(!confirm('تمسح كلمة السر؟ الربط هيقف لحد ما تكتبها تاني')) return; try{ setHrsCard(await call('hrsSave',{clearSecret:true})); toast('اتمسحت'); }catch(e){ err(e.message); } };
  $('hrsT').onclick=async()=>{ err(); const b=$('hrsT'); busy(b,true,'بيجرّب…'); try{ const x=await call('hrsTest'); $('hrsOut').innerHTML=`<div class="notice" style="margin-top:6px">✓ الاتصال شغال · ${x.employees} موظف عند الـ HR · ${x.ms} ms</div>`; }catch(e){ err(e.message); } busy(b,false,'🔌 جرّب الاتصال'); };
  $('hrsC').onclick=async()=>{ err(); const b=$('hrsC'); busy(b,true,'بيقرا…'); try{ const x=await call('hrsTables');
    $('hrsOut').innerHTML=`<div class="tbl-wrap" style="margin-top:6px"><table><thead><tr><th>الجدول</th><th>صفوف</th><th>الأعمدة</th></tr></thead><tbody>${x.tables.map(t=>`<tr><td><code>${esc(t.table)}</code></td><td>${t.error?'—':t.n}</td><td dir="ltr" style="font-size:12px">${t.error?`<span class="pill p-bad">${esc(t.error)}</span>`:esc(t.cols.join(', '))||'<span class="muted">فاضي</span>'}</td></tr>`).join('')}</tbody></table></div>`;
  }catch(e){ err(e.message); } busy(b,false,'📋 الجداول والأعمدة'); };
  $('hrsM').onclick=()=>hrsMatchRun();
  $('hrsPush').onchange=async e=>{ const on=e.target.checked; e.target.disabled=true; try{ const nr=await call('hrsSave',{push:on}); toast(on?'الإرسال التلقائي اشتغل ✓':'الإرسال التلقائي وقف'); setHrsCard(nr); }catch(x){ alert(x.message); e.target.checked=!on; e.target.disabled=false; } };
  $('hrsSend').onclick=async()=>{ const b=$('hrsSend'); busy(b,true,'بيبعت…'); try{ const x=await call('hrsSendRange',{from:$('hrsF').value,to:$('hrsTo').value,force:$('hrsForce').checked}); $('hrsLast').innerHTML=hrsLastHTML(x); toast('اتبعت ✓'); }catch(e){ $('hrsLast').innerHTML=`<div class="err">${esc(e.message)}</div>`; } busy(b,false,'📤 ابعت'); };
  $('hrsP').onclick=async()=>{ const o=$('hrsPo'); o.innerHTML='<div class="muted">بيحسب…</div>'; try{ const x=await call('hrsAttPreview',{date:$('hrsD').value});
    o.innerHTML=`<div class="muted" style="font-size:12.5px;margin-bottom:6px">${x.rows.length} صف هيتبعت · ${x.skipped.length} متساب</div>
      ${x.rows.length?`<div class="tbl-wrap"><table><thead><tr><th>الموظف</th><th>employee_no</th><th>status</th><th>check_in</th><th>check_out</th><th>leave</th><th>permission_hours</th><th>note</th></tr></thead><tbody>${x.rows.map(z=>`<tr><td>${bd(z.name)}</td><td><code>${esc(z.row.employee_no)}</code></td><td>${esc(z.row.status)}</td><td>${esc(z.row.check_in||'')}</td><td>${esc(z.row.check_out||'')}</td><td>${esc(z.row.leave_type_code||'')}</td><td>${z.row.permission_hours||''}</td><td dir="ltr" style="font-size:12px">${esc(z.row.note)}</td></tr>`).join('')}</tbody></table></div>`:''}
      ${x.skipped.length?`<div style="margin-top:8px;display:flex;gap:6px;flex-wrap:wrap">${x.skipped.map(s=>`<span class="pill p-out">${bd(s.name)} · ${esc(HRS_WHY[s.why]||s.why)}</span>`).join('')}</div>`:''}`;
  }catch(e){ o.innerHTML=`<div class="err">${esc(e.message)}</div>`; } };
}
async function hrsMatchRun(){
  const o=$('hrsMo'); if(!o) return; o.innerHTML='<div class="muted">بيقارن…</div>';
  let m; try{ m=await call('hrsMatch'); }catch(e){ o.innerHTML=`<div class="err">${esc(e.message)}</div>`; return; }
  const sec=(title,cls,n,body)=>`<details ${n&&cls!=='p-in'?'open':''} style="margin-top:10px"><summary style="cursor:pointer;font-weight:600"><span class="pill ${cls}">${n}</span> ${title}</summary>${body}</details>`;
  const tbl=(h,rows)=>rows.length?`<div class="tbl-wrap" style="margin-top:6px"><table><thead><tr>${h.map(x=>`<th>${x}</th>`).join('')}</tr></thead><tbody>${rows.join('')}</tbody></table></div>`:'<div class="muted" style="padding:6px 0">مفيش ✓</div>';
  o.innerHTML=`<div class="muted" style="font-size:12.5px">${m.hrCount} موظف عند الـ HR</div>
    ${sec('متطابقين بالكود','p-in',m.matched.length,tbl(['الكود','عندنا','عند الـ HR','الحالة عندهم'],m.matched.map(x=>`<tr><td><code>${esc(x.code)}</code></td><td>${bd(x.name)}${x.active?'':' <span class="pill p-out">مقفول</span>'}</td><td>${bd(x.hrName)}${x.hrNameAr?' · '+bd(x.hrNameAr):''}</td><td>${esc(x.hrStatus)}</td></tr>`)))}
    ${sec('عند الـ HR بس (أو مش مربوطين)','p-yel',m.onlyHr.length,tbl(['الكود','عند الـ HR','الاسم عندنا (ops681_name)','اقتراح',''],m.onlyHr.map(x=>`<tr><td><code>${esc(x.code||'—')}</code></td><td>${bd(x.name)}${x.status?' · '+esc(x.status):''}</td><td>${bd(x.ops)}</td><td>${x.sugU?bd(x.sugName):'<span class="muted">مفيش</span>'}</td><td>${x.sugU&&x.code?`<button class="btn small" data-hl="${esc(x.sugU)}" data-hc="${esc(x.code)}">اربط</button>`:''}</td></tr>`)))}
    ${sec('عندنا بكود مش موجود عند الـ HR','p-bad',m.onlyOurs.length,tbl(['الكود','الموظف'],m.onlyOurs.map(x=>`<tr><td><code>${esc(x.code)}</code></td><td>${bd(x.name)}${x.active?'':' <span class="pill p-out">مقفول</span>'}</td></tr>`)))}
    ${sec('بيبصموا ومالهمش كود خالص','p-bad',m.noCode.length,`<div style="margin-top:6px;display:flex;gap:6px;flex-wrap:wrap">${m.noCode.map(x=>`<span class="pill p-out">${bd(x.name)}</span>`).join('')||'<span class="muted">مفيش ✓</span>'}</div><div class="muted" style="font-size:12px;margin-top:6px">الكود بيتكتب من Employees → Edit، أو من «اربط» فوق</div>`)}`;
  o.querySelectorAll('[data-hl]').forEach(b=>b.onclick=async()=>{ b.disabled=true;
    try{ await call('hrsLinkCodes',{rows:[{username:b.dataset.hl,code:b.dataset.hc}]}); toast('اتربط ✓'); hrsMatchRun(); }catch(e){ alert(e.message); b.disabled=false; } });
}
// نتيجة آخر إرسال (تلقائي أو يدوي)
function hrsLastHTML(L){
  if(!L) return '<div class="muted" style="font-size:12.5px">لسه مااتبعتش حاجة.</div>';
  const when=new Date(L.at).toLocaleString('en-GB',{day:'numeric',month:'short',hour:'2-digit',minute:'2-digit'});
  const pill=(c,t)=>`<span class="pill ${c}">${t}</span>`;
  return `<div style="font-size:13px;line-height:2">آخر إرسال: <b>${when}</b> · ${L.why==='auto'?'تلقائي':L.why==='auto+requests'?'تلقائي + طلبات اتوافق عليها':'يدوي ('+esc(L.by)+')'} · ${esc(L.from)}${L.to!==L.from?' → '+esc(L.to):''}<br>
    ${L.error?pill('p-bad','✗ '+esc(L.error)):''} ${pill('p-in','اتكتب '+L.written)} ${pill('p-out','اتبعت '+L.sent)} ${pill('p-out','من غير تغيير '+L.same)}
    ${L.held&&L.held.length?pill('p-yel','مستني مراجعة الـ HR '+L.held.length):''}</div>
    ${L.held&&L.held.length?`<div class="muted" style="font-size:12px">أيام الـ HR عدّلها بإيده وإحنا عندنا غيرها (هو بيختار): ${L.held.slice(0,30).map(h=>`<code>${esc(h.code)}</code> ${esc(h.date)}`).join(' · ')}</div>`:''}
    ${L.unmatched&&L.unmatched.length?`<div class="err" style="font-size:12.5px">أكواد مش موجودة عند الـ HR (اتسابت): ${L.unmatched.map(c=>`<code>${esc(c)}</code>`).join(' ')}</div>`:''}
    ${L.nocode&&L.nocode.length?`<div class="muted" style="font-size:12px">مالهمش كود HR فمش بيتبعتوا: ${L.nocode.map(n=>bd(n)).join('، ')}</div>`:''}`;
}
