/* ===== موديول البريفات ===== */

(function(){

const SITE_URL = window.ERP_SITE_URL || (location.origin + location.pathname);
const briefLink = id => SITE_URL + "#brief=" + id;

const PAY = ["تابي","تمارا","مدى","Visa","Apple Pay","Zid Pay","Salla Pay","الدفع عند الاستلام"];
const DOCS = ["وثيقة العمل الحر","الهوية الوطنية (National ID)","شهادة الضريبة (VAT Certificate)","العنوان الوطني (National Address)","الآيبان / شهادة بنكية (IBAN)","رقم توثيق المتجر (Store Verification Phone)","السجل التجاري (CR Number)","الرقم الضريبي (VAT Number)"];

const BASE_SECS = [
 {id:"client", title:"بيانات العميل", items:[
  {id:"store_name", label:"اسم المتجر", type:"text"},
  {id:"client_name", label:"اسم العميل", type:"text"},
  {id:"store_lang", label:"لغة المتجر", type:"select", options:["عربي","إنجليزي","عربي وإنجليزي"]},
  {id:"am_name", label:"الأكاونت مانجر", type:"am", headerOnly:true, hint:"هو اللي هيشوف البريف ويعدّل عليه ويكمّله"},
  {id:"zid_id", label:"الرقم التعريفي للمتجر على زد", type:"text", ltr:true},
  {id:"contact_times", label:"الأوقات المناسبة للتواصل", type:"text"},
  {id:"brief_date", label:"تاريخ البريف", type:"date"},
  {id:"drive", label:"لينك الدرايف الخاص بالعميل", type:"url"}]},
 {id:"scope", title:"Project Scope", items:[
  {id:"project_type", label:"نوع المشروع", type:"select", options:["نقل متجر","تحسين متجر","إنشاء متجر","نقل متجر كما هو"]},
  {id:"current_platform", label:"المنصة الحالية", type:"select", plat:true, options:()=>window.MQ_PLATFORMS||["Zid","Salla","Shopify","WooCommerce","Other","None"]},
  {id:"target_platform", label:"المنصة اللي هينقل عليها", type:"select", plat:true, options:()=>window.MQ_PLATFORMS||["Zid","Salla","Shopify","WooCommerce","Other","None"]},
  {id:"partner", label:"العميل جاي من شريك؟", type:"select", options:()=>window.MQ_PARTNERS||[], optional:true, hideEmpty:true, hint:"لو شريك زي زد هو اللي بعت العميل. لما البريف يتحول لمشروع، المتجر هيظهر في بورتال الشريك"},
  {id:"store_url", label:"لينك المتجر الحالي", type:"url"},
  {id:"domain_owner", label:"الدومين مملوك لمين حاليًا؟", type:"text"},
  {id:"domain_change", label:"هل هيغيّر الدومين؟", type:"yn"},
  {id:"domain_change_details", label:"تفاصيل تغيير الدومين", type:"textarea", hint:"مثال: هيشتري دومين جديد من زد مجانًا أو من GoDaddy، ولسه ماستقرش", showIf:a=>a.domain_change==="أيوه"},
  {id:"domain_platform", label:"الدومين على أنهي منصة؟", type:"text", hint:"اليوزر والباسورد بيتكتبوا في قسم الأكسيس."},
  {id:"plan", label:"الباقة (Package / Plan)", type:"textarea", hint:"الباقة الحالية على المنصة، والباقة الخاصة بينا"},
  {id:"plan_end", label:"انتهاء باقة المنصة", type:"text", hint:"المنصة اللي بننقل منها، اشتراكها بينتهي إمتى؟ اكتبها زي ما العميل قالها"},
  {id:"complaints", label:"أهم شكاوي العملاء والمتجر", type:"textarea", hint:"مثال: العملاء بتشتكي من عدم وجود جدول مقاسات، أو استفسارات متكررة عن المنتجات"}]},
 {id:"access", title:"الأكسيس", items:[
  {id:"acc_salla", label:"سلة", type:"cred", named:true, fixed:true, withLink:true, optional:true},
  {id:"acc_zid", label:"زد", type:"cred", named:true, fixed:true, withLink:true, optional:true},
  {id:"acc_domain", label:"الدومين", type:"cred", named:true, fixed:true, withLink:true, optional:true},
  {id:"acc_email", label:"الإيميل", type:"cred", named:true, fixed:true, withLink:true, optional:true},
  {id:"acc_tabby", label:"تابي", type:"cred", named:true, fixed:true, withLink:true, optional:true},
  {id:"acc_tamara", label:"تمارا", type:"cred", named:true, fixed:true, withLink:true, optional:true},
  {id:"acc_other", label:"حساب منصة تانية", type:"cred", named:true, withLink:true, optional:true},
  ...Array.from({length:14},(_,i)=>{const n=i+2,id="acc_x"+n; return {id, label:"حساب منصة إضافي", type:"cred", named:true, withLink:true, optional:true, showIf:a=>filled(a[id])||(Number(a._acc_n)||1)>=n};})]},
 {id:"social", title:"Social Media", items:[
  {id:"soc_instagram", label:"Instagram", type:"url", optional:true},
  {id:"soc_tiktok", label:"TikTok", type:"url", optional:true},
  {id:"soc_snapchat", label:"Snapchat", type:"url", optional:true},
  {id:"soc_x", label:"X", type:"url", optional:true},
  {id:"soc_facebook", label:"Facebook", type:"url", optional:true},
  {id:"soc_youtube", label:"YouTube", type:"url", optional:true},
  {id:"soc_whatsapp", label:"WhatsApp", type:"text", ltr:true, optional:true, hint:"الرقم أو اللينك"},
  ...Array.from({length:7},(_,i)=>{const n=i+2,id="soc_more"+n; return {id, label:"رابط تاني", type:"namedurl", optional:true, showIf:a=>filled(a[id])||(Number(a._soc_n)||1)>=n};})]},
 {id:"products", group:"Store Manager", title:"المنتجات", items:[
  {id:"products_scope", label:"نقل المنتجات", type:"choice", options:["كل المنتجات","منتجات معينة"]},
  {id:"products_which", label:"أنهي منتجات؟", type:"textarea", showIf:a=>a.products_scope==="منتجات معينة"},
  {id:"same_categories", label:"هتتنقل بنفس التصنيفات؟", type:"yn"},
  {id:"products_count", label:"عدد المنتجات", type:"text"},
  {id:"variants", label:"خيارات ومخزون المنتجات", type:"textarea"},
  {id:"product_notes", label:"تعليمات عن المنتجات إن وجدت", type:"textarea"},
  {id:"hidden_products", label:"هل في منتجات مخفية؟", type:"yn"},
  {id:"hidden_transfer", label:"المنتجات المخفية هتتنقل؟", type:"yn", showIf:a=>a.hidden_products==="أيوه"},
  {id:"oos_transfer", label:"المنتجات الـ Out of Stock هتتنقل؟", type:"yn"},
  {id:"products_note", label:"ملاحظات (Notes)", type:"textarea", optional:true, hideEmpty:true, hint:"اختياري. أي ملاحظات على القسم ده"}]},
 {id:"shipping", group:"Store Manager", title:"الشحن", items:[
  {id:"shipping_cos", label:"شركات الشحن والتوصيل", type:"textarea", hint:"الشركات المشترك فيها على المنصة. لو مفيش وفي مناديب خاصة، نسأل عنهم وعن تفاصيلهم."},
  {id:"shipping_zones", label:"المناطق المخصصة للشحن", type:"textarea"},
  {id:"shipping_options", label:"خيارات الشحن", type:"multi", options:["شحن للعميل","استلام من الفرع"]},
  {id:"pickup_cod", label:"الدفع عند الاستلام مفعّل مع الاستلام من الفرع؟", type:"yn", showIf:a=>(a.shipping_options||[]).includes("استلام من الفرع")},
  {id:"branches", label:"بيانات الفروع", type:"textarea", hint:"اسم الفرع والعنوان ومواعيد الاستلام", showIf:a=>(a.shipping_options||[]).includes("استلام من الفرع")},
  {id:"support_phone", label:"رقم دعم خدمة العملاء", type:"text", ltr:true},
  {id:"shipping_note", label:"ملاحظات (Notes)", type:"textarea", optional:true, hideEmpty:true, hint:"اختياري. أي ملاحظات على القسم ده"}]},
 {id:"payment", group:"Store Manager", title:"طرق الدفع", items:[
  {id:"payments", label:"طرق الدفع المفعّلة", type:"checks", options:PAY},
  {id:"payment_note", label:"ملاحظات (Notes)", type:"textarea", optional:true, hideEmpty:true, hint:"اختياري. أي ملاحظات على القسم ده"}]},
 {id:"docs", group:"Store Manager", title:"الوثائق الرسمية", items:[
  {id:"documents", label:"الوثائق المستلمة", type:"checks", options:DOCS},
  {id:"docs_drive", label:"لينك درايف مجمّع بكل الوثائق", type:"url"},
  {id:"docs_note", label:"ملاحظات (Notes)", type:"textarea", optional:true, hideEmpty:true, hint:"اختياري. أي ملاحظات على القسم ده"}]},
 {id:"side", group:"Store Manager", title:"معلومات إضافية", items:[
  {id:"categories", label:"الأقسام الخاصة بالمتجر", type:"textarea"},
  {id:"discount_codes", label:"أكواد الخصم", type:"textarea"},
  {id:"blogs", label:"المدونات", type:"textarea"},
  {id:"policies", label:"السياسات", type:"textarea"},
  {id:"reviews", label:"آراء العملاء", type:"textarea"},
  {id:"verify_phone", label:"رقم هاتف توثيق المتجر على زد / سلة", type:"text", ltr:true},
  {id:"cashback", label:"هل يوجد كاش باك؟", type:"yn"},
  {id:"cashback_details", label:"إيه هي الخصومات المطبقة؟", type:"textarea", hint:"نسبة الكاش باك وشروطه، وأي خصومات تانية شغالة", showIf:a=>a.cashback==="أيوه"},
  {id:"offers", label:"هل في عروض مطبقة حاليًا؟", type:"yn"},
  {id:"offers_details", label:"العروض وشروطها", type:"textarea", showIf:a=>a.offers==="أيوه"},
  {id:"side_note", label:"ملاحظات (Notes)", type:"textarea", optional:true, hideEmpty:true, hint:"اختياري. أي ملاحظات على القسم ده"}]},
 {id:"uiux", title:"UI / UX", items:[
  {id:"brand_story", label:"قصة البراند (Brand Story)", type:"textarea", hint:"معنى اسم المتجر والقصة من إنشائه"},
  {id:"tone", label:"نبرة الكلام (Tone of Voice)", type:"textarea", hint:"بيخاطب أي فئة؟ والأسلوب ودّي، رسمي، ولا شبابي؟"},
  {id:"audience", label:"الجمهور المستهدف", type:"textarea", hint:"مثال: شباب، أطفال، ستات. العمر من 16 لـ 40 سنة"},
  {id:"identity", label:"الهوية البصرية (Brand Identity)", type:"textarea", hint:"لو عنده هوية: الألوان، اللوجو، الخطوط المستخدمة"},
  {id:"identity_link", label:"لينك الهوية البصرية", type:"url", optional:true, hint:"اختياري. لو العميل عنده ملف هوية على درايف أو Behance أو غيره"},
  {id:"design_style", label:"أسلوب التصميم", type:"textarea"},
  {id:"home_page", label:"الصفحة الرئيسية", type:"textarea"},
  {id:"banners", label:"البنرات", type:"textarea", hint:"محتاج كام بانر؟ ولأي أقسام بالظبط؟"},
  {id:"banner_sizes", label:"مقاسات البنرات", type:"text"},
  {id:"product_pages", label:"صفحات المنتجات", type:"textarea"},
  {id:"competitors", label:"منافسين أو References", type:"textarea"},
  {id:"best_sellers", label:"المنتجات الأكثر مبيعًا / اللي بنركز عليها في البنرات", type:"textarea"},
  {id:"product_photos", label:"صور المنتجات بجودة عالية", type:"textarea"},
  {id:"header_footer", label:"الفوتر والهيدر", type:"textarea", hint:"هل هيتضاف حاجة معينة في الفوتر أو الهيدر؟"},
  {id:"uiux_note", label:"ملاحظات (Notes)", type:"textarea", optional:true, hideEmpty:true, hint:"اختياري. أي ملاحظات على القسم ده"}]},
 {id:"designer", title:"Designer", items:[
  {id:"logo_plan", label:"اللوجو", type:"choice", options:["هيفضل زي ما هو","تحسين على الحالي","لوجو جديد"]},
  {id:"logo_notes", label:"المطلوب في اللوجو", type:"textarea", showIf:a=>a.logo_plan&&a.logo_plan!=="هيفضل زي ما هو"},
  {id:"colors", label:"الألوان المستخدمة", type:"textarea", hint:"لو مش هيغيّر حاجة: نفس الهوية اللي في قسم UI / UX", showIf:a=>a.logo_plan!=="هيفضل زي ما هو"},
  {id:"design_refs", label:"References", type:"textarea", showIf:a=>a.logo_plan!=="هيفضل زي ما هو"},
  {id:"designer_note", label:"ملاحظات (Notes)", type:"textarea", optional:true, hideEmpty:true, hint:"اختياري. أي ملاحظات على القسم ده", showIf:a=>a.logo_plan!=="هيفضل زي ما هو"}]}
];

/* ----- الأسئلة بتتعدّل من البريف نفسه (للي معاه صلاحية أسئلة البريف) -----
   الإعدادات لكل البريفات جاية من السيرفر (window.MQ_BQL)، وتعديلات بريف واحد جوه إجاباته (_qx).
   الحذف = إخفاء. الأسئلة اللي السيستم بيقرا منها مقفولة 🔒 (الاسم والشرح بس). */
const Q_LOCK=["store_name","client_name","am_name","zid_id","brief_date","drive","project_type","current_platform","target_platform","partner","store_url"];
const lockedQ=id=>Q_LOCK.includes(id)||/^(acc_|soc_)/.test(id);
const LOCK_SECS=["client","scope","access","social"], FIXED_SECS=["access","social"];
const Q_TYPES=[["text","نص قصير"],["textarea","نص طويل"],["yn","أيوه / لا"],["choice","اختيار واحد"],["multi","اختيار أكتر من حاجة"],["select","لستة منسدلة"],["url","لينك"],["date","تاريخ"],["number","رقم"]];
const OPT_TYPES=["choice","multi","select","checks"];
let qCan=false, qEdit=false, secMemo={L:null,k:null,v:null};
const BQL=()=>window.MQ_BQL||{};
function buildSecs(L,x,all){
  const it=L.items||{}, so=L.sec||{}, hidOne=new Set((x&&x.hidden)||[]);
  let list=BASE_SECS.map(s=>Object.assign({},s,{items:s.items.slice()})).concat((L.newSecs||[]).map(s=>({id:s.id,title:s.title,group:s.group||undefined,items:[],custom:true})));
  const addQ=(q,one)=>{ const sc=list.find(z=>z.id===q.sec); if(sc) sc.items.push(Object.assign({},q,{custom:true,one})); };
  (L.added||[]).forEach(q=>addQ(q,false)); ((x&&x.added)||[]).forEach(q=>addQ(q,true));
  list.forEach(sc=>{
    const o=so[sc.id]||{}; if(o.title) sc.title=o.title; sc.hidden=!!o.hidden;
    sc.items=sc.items.map(q=>{ const ov=q.custom?{}:(it[q.id]||{}), n=Object.assign({},q);
      if(ov.label) n.label=ov.label; if(ov.hint!=null) n.hint=ov.hint; if(ov.optional!=null) n.optional=ov.optional;
      if(ov.options&&Array.isArray(q.options)) n.options=ov.options;
      const gh=!!(ov.hidden||q.hidden); n.hidden=gh||hidOne.has(q.id); n.hidOne=!gh&&hidOne.has(q.id); n.locked=lockedQ(q.id); return n; });
    const ord=(L.order||{})[sc.id];
    if(ord&&ord.length){ const pos=id=>{const i=ord.indexOf(id); return i<0?1e3:i;}; sc.items=sc.items.map((q,i)=>[q,i]).sort((a,b)=>(pos(a[0].id)-pos(b[0].id))||(a[1]-b[1])).map(z=>z[0]); }
  });
  const sor=L.secOrder||[];
  if(sor.length){ const pos=id=>{const i=sor.indexOf(id); return i<0?1e3:i;}; list=list.map((q,i)=>[q,i]).sort((a,b)=>(pos(a[0].id)-pos(b[0].id))||(a[1]-b[1])).map(z=>z[0]); }
  if(all) return list;
  return list.filter(sc=>!sc.hidden).map(sc=>Object.assign({},sc,{items:sc.items.filter(q=>!q.hidden)})).filter(sc=>sc.items.length);
}
function secsFor(a){ const L=BQL(), k=JSON.stringify((a&&a._qx)||null); if(secMemo.L===L&&secMemo.k===k) return secMemo.v; const v=buildSecs(L,(a&&a._qx)||null,false); secMemo={L,k,v}; return v; }
// أسئلة اتشالت وليها إجابة (عشان الإجابات القديمة ماتضيعش)
function hiddenAnswered(a){ const out=[]; buildSecs(BQL(),(a&&a._qx)||null,true).forEach(sc=>sc.items.forEach(q=>{ if((q.hidden||sc.hidden)&&q.type!=="cred"&&filled(a[q.id])) out.push(Object.assign({},q,{secTitle:sc.title})); })); return out; }

const $ = s => document.querySelector(s);
let app = null;
const esc = s => String(s ?? "").replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const filled = v => Array.isArray(v) ? v.length > 0 : (v && typeof v==="object") ? Object.values(v).some(x=>String(x??"").trim()!=="") : (v !== undefined && v !== null && String(v).trim() !== "");
const cntText = c => c.t ? `${c.d} من ${c.t}` : "اختياري";
const visible = (it, a) => !it.showIf || it.showIf(a);
function progress(a){
  let t=0,d=0;
  for (const s of secsFor(a)) for (const it of s.items){ if (it.type==="checks"||!visible(it,a)) continue; if (it.optional&&!filled(a[it.id])) continue; t++; if (filled(a[it.id])) d++; }
  return {t,d,pct:t?Math.round(d/t*100):0};
}
function secCount(s,a){let t=0,d=0;for(const it of s.items){if(!visible(it,a))continue;if(it.optional&&!filled(a[it.id]))continue;if(it.type==="checks"){t++;if(filled(a[it.id]))d++;continue;}t++;if(filled(a[it.id]))d++;}return {t,d};}
const fmtDate = v => { if(!v) return ""; const d=new Date(v); return isNaN(d)?"":d.toLocaleDateString("ar-EG",{day:"numeric",month:"short",year:"numeric"}); };
function toast(msg){ window.erpToast(msg); }
async function copy(text){try{await navigator.clipboard.writeText(text);toast("اتنسخ");}catch(e){const ta=document.createElement("textarea");ta.value=text;document.body.appendChild(ta);ta.select();try{document.execCommand("copy");toast("اتنسخ");}catch(_){toast("ماقدرتش أنسخ، انسخ يدوي");}ta.remove();}}

let me=null, myName="", canWrite=false, isAdmin=false, myRole="", seeAccess=false, teamUsers=null;
// لو البريف اتفتح من مشروع (أو من My Tasks): زرار الرجوع يرجّع هناك
let backTo=null, asgEdit=false;
const session="";
let briefs=new Map(), loaded=false, route={v:"list"}, query="", amFilter="", confirmDel=false;
let draft=null, saveTimer=null, flushQ=Promise.resolve(), lastSaved=null, loadErr="", loadedAt=0;
const API_MAP={listBriefs:()=>["briefList",{}],getBrief:(_,id)=>["briefGet",{id}],saveBrief:(_,brief)=>["briefSave",{brief}],deleteBrief:(_,id)=>["briefDelete",{id}],exportAll:()=>["briefExport",{}],importBriefs:(_,list)=>["briefImport",{list}]};
function api(fn,...args){ const [a,p]=API_MAP[fn](...args); return window.erpCall(a,p); }
const canEditB = b => !!b && (isAdmin || (myRole==="am" && b.owner===me));
// السيرفر هو اللي بيقرر: بيشيل الأكسيس ويحط noAccess للي مالوش (المسمى الوظيفي "Sees brief access" أو صح الموظف أو الصلاحية)
const canSeeAccess = () => { if(myRole!=="team"||seeAccess) return true; const b=route&&route.id?briefs.get(route.id):null; return !!(b && !b.partial && !b.noAccess); };
function setHash(id){ try{ history.replaceState(null,"", id ? "#brief="+id : location.pathname+location.search); }catch(e){} }

function go(r){
  if (route.v==="edit" && draft){ flush(false, draft); draft=null; }
  qEdit=false;
  if(!(r.v==="view"&&backTo&&r.id===backTo.brief) && !(r.v==="edit"&&backTo&&r.id===backTo.brief)) backTo=null;
  if(r.v!=="view"||r.id!==route.id) asgEdit=false;
  if(r.v==="view") markStale(r.id);
  route=r; confirmDel=false;
  setHash(r.v==="view"?r.id:"");
  if(r.v==="list") loadList();
  render(); window.scrollTo(0,0);
}

// البريف بيتجاب من السيرفر في كل فتحة: مفيش عرض لنسخة متخزنة قبل كده (2026-12-28)
function markStale(id){ const b=briefs.get(id); if(b&&!b.partial) briefs.set(id,Object.assign({},b,{partial:true})); }
const amOf = b => String((b.answers&&b.answers.am_name)||"").trim() || b.amName || "";

function render(){
  if (route.v==="edit") return renderForm();
  if (route.v==="view") return renderView();
  renderList();
}

function renderList(){
  if(!loaded){app.innerHTML=`<div class="note">Loading briefs...</div>`;return;}
  const q=query.trim();
  const amList=[...new Set([...briefs.values()].map(b=>amOf(b)).filter(Boolean))].sort();
  if(amFilter&&!amList.includes(amFilter)) amFilter="";
  const rows=[...briefs.values()].filter(b=>(!q||(b.store+" "+b.client).includes(q))&&(!amFilter||amOf(b)===amFilter)).sort((x,y)=>(y.updatedAt||0)-(x.updatedAt||0));
  const drafts=[...briefs.values()].filter(b=>b.status!=="done").length;
  app.innerHTML=`
  <div class="topbar">
    <div class="brand"><h1>${canWrite?"Client Briefs":"My Briefs"}</h1><small>${briefs.size} briefs · ${drafts} drafts</small></div>
    <div class="actions">${isAdmin?`<label class="btn" for="imp">Import</label><input type="file" id="imp" accept=".json,application/json" hidden>`:""}${isAdmin&&downloads&&briefs.size?`<button class="btn" id="csv">Export All</button>`:""}${canWrite?`<button class="btn primary" id="new">+ New Brief</button>`:""}</div>
  </div>
  ${briefs.size?`<div class="tools"><input type="search" id="q" placeholder="Search by store or client" value="${esc(query)}">${isAdmin&&amList.length>1?`<select id="amf" aria-label="Account Manager" style="width:auto;min-width:160px"><option value="">All account managers</option>${amList.map(n=>`<option value="${esc(n)}"${n===amFilter?" selected":""}>${esc(n)}</option>`).join("")}</select>`:""}</div>
  <div class="ledger">
    <div class="row head"><span>Store</span><span class="c2">Account Manager</span><span class="c3">Last updated</span><span>Status</span></div>
    ${rows.map(b=>`<button class="row" data-id="${b.id}">
      <span class="storecell">${okLogo(b.thumb||b.logo)?`<span class="logo-tile thumb"><img src="${esc(b.thumb||b.logo)}" alt=""></span>`:""}<span style="min-width:0"><div class="t">${esc(b.store||"بدون اسم")}</div><div class="s">${esc(b.client||"")}</div></span></span>
      <span class="c2 s">${esc(amOf(b)||"—")}${(b.assigned||[]).length?`<div style="font-size:12px">${b.assigned.length} team members</div>`:""}</span>
      <span class="c3 s">${fmtDate(b.updatedAt)}</span>
      <span class="p"><span class="pill ${b.status==="done"?"done":"draft"}">${b.status==="done"?"Done":"Draft"}</span><span>${b.progress||0}%</span></span>
    </button>`).join("")||`<div class="row"><span class="muted">No results</span></div>`}
  </div>`:`<div class="note">${canWrite?`No briefs yet. Click "New Brief" to start.`:`No briefs assigned to you yet.`}</div>`}`;
  const nb=$("#new"); if(nb) nb.onclick=newBrief;
  const cv=$("#csv"); if(cv) cv.onclick=exportCSV;
  const im=$("#imp"); if(im) im.onchange=e=>{ const f=e.target.files[0]; e.target.value=""; if(!f) return; const r=new FileReader();
    r.onload=async()=>{ let list; try{ const o=JSON.parse(r.result); list=Array.isArray(o)?o:o.briefs; if(!Array.isArray(list)) throw 0; }catch(_){ toast("الملف ده مش ملف بريفات"); return; }
      toast("بيستورد..."); try{ const n=await api("importBriefs",session,list); toast("اتستورد "+n+" بريف"); loadList(); }catch(err){ toast("ماقدرتش أستورد. "+err.message); } };
    r.readAsText(f); };
  const af=$("#amf"); if(af) af.onchange=e=>{amFilter=e.target.value; renderList();};
  const qi=$("#q"); if(qi){qi.oninput=e=>{query=e.target.value;const pos=e.target.selectionStart;renderList();const n=$("#q");n.focus();n.setSelectionRange(pos,pos);};}
  app.querySelectorAll("button.row[data-id]").forEach(b=>b.onclick=()=>go({v:"view",id:b.dataset.id}));
}

function newBrief(){
  const id="b"+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
  const today=new Date().toISOString().slice(0,10);
  draft={id,isNew:true,am:me,status:"draft",thumb:"",createdAt:Date.now(),answers:{brief_date:today, am_name: myRole==="am"?myName:""}};
  route={v:"edit",id}; render(); window.scrollTo(0,0);
}
// التعديل دايمًا على أحدث نسخة من السيرفر، وبنفتكر الأصل عشان نبعت الخانات اللي اتغيرت بس
async function editBrief(id,withQ){
  let b; app.innerHTML=`<div class="note">Loading brief...</div>`;
  try{ await flushQ; b=await api("getBrief",session,id); if(b.layout){ window.MQ_BQL=b.layout; delete b.layout; } }
  catch(e){ toast("ماقدرتش أفتح البريف للتعديل. "+e.message); if(route.v==="view"&&route.id===id) render(); return; }
  if(route.v!=="view"||route.id!==id) return;
  briefs.set(id,b); qEdit=!!withQ;
  draft={id,base:b.updatedAt||0,orig:JSON.stringify(b.answers||{}),logo0:b.logo||"",logo:b.logo||"",thumb:b.thumb||"",am:b.owner||me,status:b.status||"draft",createdAt:b.createdAt||Date.now(),answers:JSON.parse(JSON.stringify(b.answers||{}))};
  route={v:"edit",id}; render(); window.scrollTo(0,0);
}

// خانات سطر واحد بس (أسماء / أرقام / تليفونات): Enter مايعملش فيها سطر
const BR_ONE=["store_name","client_name","zid_id","support_phone","verify_phone","products_count"];
function field(it,a){
  const v=a[it.id], id="f_"+it.id;
  switch(it.type){
    case "textarea": return `<textarea id="${id}" data-k="${it.id}" rows="2">${esc(v)}</textarea>`;
    case "url": return `<input type="text" inputmode="url" dir="auto" id="${id}" data-k="${it.id}" value="${esc(v)}" placeholder="https://">`;
    case "namedurl": { const o=v||{}; return `<div class="credf"><input type="text" data-cred="${it.id}" data-part="n" value="${esc(o.n)}" placeholder="اسم المنصة" aria-label="اسم المنصة"><input type="text" inputmode="url" dir="auto" id="${id}" data-cred="${it.id}" data-part="u" value="${esc(o.u)}" placeholder="https://" aria-label="اللينك" style="grid-column:span 2"></div>`; }
    case "cred": { const o=v||{}; return `<div class="credf">${it.named?`<input type="text" data-cred="${it.id}" data-part="n" value="${esc(o.n!=null?o.n:(it.fixed?it.label:""))}" placeholder="اسم المنصة" aria-label="اسم المنصة">`:""}<input type="text" dir="ltr" id="${id}" data-cred="${it.id}" data-part="u" value="${esc(o.u)}" placeholder="الإيميل أو اليوزر" aria-label="${esc(it.label)}: الإيميل أو اليوزر" autocomplete="off"><input type="text" dir="ltr" data-cred="${it.id}" data-part="p" value="${esc(o.p)}" placeholder="${o.pSet?"محفوظ · اكتب باسورد جديد لو عاوز تغيّره":"الباسورد"}" aria-label="${esc(it.label)}: الباسورد" autocomplete="off" spellcheck="false">${it.withLink?`<input type="url" dir="ltr" data-cred="${it.id}" data-part="l" value="${esc(o.l)}" placeholder="لينك الدخول (اختياري)" aria-label="لينك الدخول" style="grid-column:1/-1">`:""}</div>`; }
    case "select": { const opts=[...(typeof it.options==="function"?it.options():it.options)]; if(filled(v)&&!opts.includes(v)) opts.push(v);
      return `<select id="${id}" data-k="${it.id}"${it.plat?' data-plat="1"':""}><option value=""${filled(v)?"":" selected"}>اختار...</option>${opts.map(o=>`<option value="${esc(o)}"${v===o?" selected":""}>${esc(o)}</option>`).join("")}${it.plat&&canWrite?`<option value="__new">+ منصة جديدة…</option>`:""}</select>`; }
    case "am": {
      // الأدمن بيختار الـ Account Manager (البريف بيبقى بتاعه). الـ AM نفسه: اسمه ثابت
      if(!isAdmin) return `<input type="text" id="${id}" value="${esc(v||myName)}" readonly>`;
      const L=(window.MQ_AMS||[]).map(x=>x.name); if(filled(v)&&!L.includes(v)) L.push(v);
      return `<select id="${id}" data-k="${it.id}" data-nosearch><option value=""${filled(v)?"":" selected"}>اختار...</option>${L.map(o=>`<option value="${esc(o)}"${v===o?" selected":""}>${esc(o)}</option>`).join("")}</select>`; }
    case "number": return `<input type="number" min="0" inputmode="numeric" id="${id}" data-k="${it.id}" value="${esc(v)}">`;
    case "date": return `<input type="date" id="${id}" data-k="${it.id}" value="${esc(v)}">`;
    case "yn": case "choice": {
      const opts=it.type==="yn"?["أيوه","لا"]:it.options;
      return `<div class="seg" role="group" aria-label="${esc(it.label)}">${opts.map(o=>`<button type="button" data-one="${it.id}" data-v="${esc(o)}" aria-pressed="${v===o}">${esc(o)}</button>`).join("")}</div>`;}
    case "multi": return `<div class="seg" role="group" aria-label="${esc(it.label)}">${it.options.map(o=>`<button type="button" data-many="${it.id}" data-v="${esc(o)}" aria-pressed="${(v||[]).includes(o)}">${esc(o)}</button>`).join("")}</div>`;
    default: return BR_ONE.includes(it.id)||it.ltr ? `<input type="text" id="${id}" data-k="${it.id}" value="${esc(v)}"${it.ltr?' dir="ltr"':""}>` : `<textarea id="${id}" data-k="${it.id}" rows="1" class="ml" dir="auto">${esc(v)}</textarea>`;
  }
}

function renderForm(){
  const a=draft.answers, p=progress(a);
  app.innerHTML=`
  <div class="topbar">
    <button class="btn ghost" id="back">← All Briefs</button>
    <span class="saved" id="saved">${draft.isNew?"هيتحفظ أول ما تكتب اسم المتجر":"محفوظ"}</span>
    ${qCan?`<button class="btn${qEdit?" primary":""}" id="qedit" type="button">${qEdit?"✓ خلصت تعديل الأسئلة":"✏️ تعديل الأسئلة"}</button>`:""}
  </div>
  ${qEdit?`<div class="bq-note">✏️ <b>بتعدّل الأسئلة دلوقتي.</b> جنب كل سؤال: ✏️ تعديل · ↑↓ ترتيب · 🗑 شيل. الأسئلة اللي عليها 🔒 السيستم بيقرا منها، فبيتغيّر اسمها وشرحها بس. الشيل مابيمسحش الإجابات القديمة.</div>`:""}
  <h1 style="font-size:24px">${esc(a.store_name||"بريف جديد")}</h1>
  <div class="logo-pick">
    ${okLogo(draft.logo)
      ? `<span class="logo-tile"><img src="${esc(draft.logo)}" alt="لوجو العميل"></span><label class="btn" for="logofile">Change logo</label><button type="button" class="btn ghost danger" id="logodel">Remove logo</button>`
      : `<label class="logo-drop" id="logodrop" for="logofile"><span class="plus">+</span><span><b style="color:var(--ink);font-weight:600">لوجو العميل</b><br><span style="font-size:13px">اختياري. اسحب الصورة هنا أو اضغط تختارها</span></span></label>`}
    <input type="file" id="logofile" accept="image/*" hidden>
  </div>
  <div class="sticky">
    <div class="progline"><b id="pct">${p.pct}%</b><div class="bar"><i id="pbar" style="width:${p.pct}%"></i></div><span class="muted" style="font-size:13px" id="pcount">${p.d} من ${p.t}</span></div>
    <nav class="rail" id="rail">${railHTML(a)}</nav>
  </div>
  ${(qEdit?buildSecs(BQL(),a._qx||null,true):secsFor(a)).map((s,i,L)=>sectionHTML(s,a,i,L.length)).join("")}
  ${qEdit?`<div class="bq-addsec"><button class="btn" type="button" data-bqns>+ قسم جديد</button></div>`:""}
  <div class="formfoot">
    <button class="btn primary" id="finish">Submit Brief</button>
    <span class="muted" style="font-size:13px">التسليم بيعلّم البريف "مكتمل" ويفتح صفحة البريف عشان تبعتها للفريق.</span>
  </div>`;
  $("#back").onclick=()=>go({v:"list"});
  $("#logofile").onchange=e=>{const f=e.target.files[0]; if(f) setLogo(f);};
  const ld=$("#logodel"); if(ld) ld.onclick=()=>{draft.logo=""; draft.thumb=""; changed(true);};
  const dz=$("#logodrop"); if(dz){ dz.ondragover=e=>{e.preventDefault();dz.classList.add("over");}; dz.ondragleave=()=>dz.classList.remove("over"); dz.ondrop=e=>{e.preventDefault();dz.classList.remove("over");const f=e.dataTransfer.files[0]; if(f) setLogo(f);}; }
  $("#finish").onclick=async()=>{ if(!filled(a.store_name)){toast("اكتب اسم المتجر الأول");$("#f_store_name").focus();return;} draft.status="done"; const dd=draft, fb=$("#finish"); fb.disabled=true; const ok=await flush(true, dd); if(!ok){ fb.disabled=false; return; } draft=null; go({v:"view",id:dd.id}); };
  const qe=$("#qedit"); if(qe) qe.onclick=()=>{ qEdit=!qEdit; const y=window.scrollY; renderForm(); window.scrollTo(0,y); };
  bindForm();
  if(qEdit) bindQEdit();
}
function railHTML(a){return (qEdit?buildSecs(BQL(),a._qx||null,true):secsFor(a)).map(s=>{const c=secCount(s,a);return `<button type="button" data-sec="${s.id}" class="${c.t&&c.d===c.t?"full":""}">${esc(s.title)} <span style="font-variant-numeric:tabular-nums">${c.t?c.d+"/"+c.t:"اختياري"}</span></button>`;}).join("");}
function qTools(s,it,i,n){
  if(!qEdit) return "";
  const fixed=FIXED_SECS.includes(s.id), b=(k,t,l,dis)=>`<button type="button" class="bq-b" data-${k}="${esc(it.id)}" data-sec="${esc(s.id)}" title="${esc(l)}" aria-label="${esc(l)}"${dis?" disabled":""}>${t}</button>`;
  return `<div class="bq-tools">${it.locked?`<span class="bq-lock" title="السيستم بيقرا منه">🔒</span>`:""}${it.one?`<span class="bq-tag">للبريف ده بس</span>`:it.custom?`<span class="bq-tag">جديد</span>`:""}${it.showIf?`<span class="bq-tag">بيظهر بشرط</span>`:""}
    ${b("bqe","✏️","تعديل")}${fixed||it.one?"":b("bqu","↑","لفوق",i===0)+b("bqd","↓","لتحت",i===n-1)}${it.locked?"":it.hidden?b("bqr","↩︎ رجّع","رجّع السؤال"):b("bqh","🗑","شيل السؤال")}</div>`;
}
function sectionHTML(s,a,si,sn){
  const c=secCount(s,a);
  const shown=s.items.filter(it=>qEdit||visible(it,a)), mv=shown.filter(x=>!x.one);
  const body=shown.map(it=>{
    const tools=qTools(s,it,mv.indexOf(it),mv.length);
    if(it.type==="checks"&&!qEdit){
      const sel=a[it.id]||[];
      return `<div class="checks" role="group" aria-label="${esc(it.label)}">${it.options.map(o=>`<label class="chk${sel.includes(o)?" on":""}"><input type="checkbox" data-chk="${it.id}" value="${esc(o)}"${sel.includes(o)?" checked":""}>${esc(o)}</label>`).join("")}</div>`;
    }
    return `<div class="q${it.showIf?" cond":""}${filled(a[it.id])||it.optional?"":" empty"}${it.hidden||s.hidden?" bq-off":""}" data-q="${it.id}"${it.optional?" data-opt":""}>
      <div><label class="l" for="f_${it.id}">${esc(it.label)}</label>${it.hint?`<div class="h">${esc(it.hint)}</div>`:""}${tools}</div>
      <div class="a">${it.type==="checks"?`<div class="checks">${(it.options||[]).map(o=>`<label class="chk${(a[it.id]||[]).includes(o)?" on":""}"><input type="checkbox" data-chk="${it.id}" value="${esc(o)}"${(a[it.id]||[]).includes(o)?" checked":""}>${esc(o)}</label>`).join("")}</div>`:field(it,a)}</div></div>`;
  }).join("");
  const fixed=FIXED_SECS.includes(s.id);
  const sb=(k,t,l,dis)=>`<button type="button" class="bq-b" data-${k}="${esc(s.id)}" title="${esc(l)}" aria-label="${esc(l)}"${dis?" disabled":""}>${t}</button>`;
  const stools=qEdit?`<div class="bq-tools bq-st">${sb("bqse","✏️","تغيير اسم القسم")}${sb("bqsu","↑","القسم لفوق",si===0)}${sb("bqsd","↓","القسم لتحت",si===sn-1)}${LOCK_SECS.includes(s.id)?`<span class="bq-lock" title="فيه أسئلة السيستم بيقرا منها">🔒</span>`:s.hidden?sb("bqsr","↩︎ رجّع","رجّع القسم"):sb("bqsh","🗑","شيل القسم")}</div>`:"";
  const addQ=qEdit&&!fixed?`<div class="q bq-addq" style="border-top:1px dashed var(--line)"><div></div><div class="a"><button type="button" class="btn" data-bqn="${esc(s.id)}">+ سؤال جديد</button></div></div>`:"";
  const accN=Number(a._acc_n)||1, socN=Number(a._soc_n)||1;
  const more=s.id==="access"&&accN<15?`<div class="q" style="border-top:0"><div></div><div class="a"><button type="button" class="btn" id="accMore">+ إضافة حساب منصة</button></div></div>`
    :s.id==="social"&&socN<8?`<div class="q" style="border-top:0"><div></div><div class="a"><button type="button" class="btn" id="socMore" dir="ltr">+ Add link</button></div></div>`:"";
  return `<section class="sec${s.hidden?" bq-off":""}" id="s_${s.id}"><div class="sec-h">${s.group?`<span class="grp">${esc(s.group)}</span>`:""}<h2>${esc(s.title)}</h2><span class="cnt">${cntText(c)}</span>${stools}</div><div class="card">${body||(qEdit?`<div class="q"><div class="muted">القسم ده فاضي. ضيف سؤال.</div></div>`:"")}${qEdit?"":more}${addQ}</div></section>`;
}
function bindForm(){
  app.querySelectorAll("[data-k]").forEach(el=>{
    el.oninput=()=>{ if(el.value==="__new") return; draft.answers[el.dataset.k]=el.value; const q=el.closest(".q"); if(q) q.classList.toggle("empty",!filled(el.value)&&!q.hasAttribute("data-opt")); if(el.tagName==="TEXTAREA") autosize(el); changed(false); };
    if(el.tagName==="TEXTAREA") autosize(el);
  });
  const sm=$("#socMore"); if(sm) sm.onclick=()=>{ const a=draft.answers; let n=Number(a._soc_n)||1; for(let k=2;k<=8;k++) if(filled(a["soc_more"+k])) n=Math.max(n,k); a._soc_n=Math.min(8,n+1); changed(true); setTimeout(()=>{const el=document.querySelector(`[data-q="soc_more${a._soc_n}"] input`); if(el) el.focus();},30); };
  const am=$("#accMore"); if(am) am.onclick=()=>{ const a=draft.answers; let n=Number(a._acc_n)||1; for(let k=2;k<=15;k++) if(filled(a["acc_x"+k])) n=Math.max(n,k); a._acc_n=Math.min(15,n+1); changed(true); setTimeout(()=>{const el=document.querySelector(`[data-q="acc_x${a._acc_n}"] input`); if(el) el.focus();},30); };
  app.querySelectorAll("select[data-plat]").forEach(el=>el.addEventListener("change",async()=>{ if(el.value!=="__new") return; const k=el.dataset.k, old=draft.answers[k]||"";
    const name=(prompt("اسم المنصة الجديدة")||"").trim(); if(!name){ el.value=old; return; }
    try{ const r=await window.erpCall("platformAdd",{name}); window.MQ_PLATFORMS=r.platforms; draft.answers[k]=r.name; toast("اتضافت المنصة ✓"); changed(true); }
    catch(e){ el.value=old; toast(e.message); } },true));
  app.querySelectorAll("[data-one]").forEach(b=>b.onclick=()=>{const k=b.dataset.one; draft.answers[k]=draft.answers[k]===b.dataset.v?"":b.dataset.v; changed(true);});
  app.querySelectorAll("[data-many]").forEach(b=>b.onclick=()=>{const k=b.dataset.many, arr=[...(draft.answers[k]||[])], i=arr.indexOf(b.dataset.v); i<0?arr.push(b.dataset.v):arr.splice(i,1); draft.answers[k]=arr; changed(true);});
  app.querySelectorAll("[data-cred]").forEach(el=>el.oninput=()=>{const k=el.dataset.cred; draft.answers[k]={...(draft.answers[k]||{}),[el.dataset.part]:el.value}; changed(false);});
  app.querySelectorAll("[data-chk]").forEach(c=>c.onchange=()=>{const k=c.dataset.chk; const arr=[...(draft.answers[k]||[])].filter(x=>x!==c.value); if(c.checked) arr.push(c.value); draft.answers[k]=arr; c.parentElement.classList.toggle("on",c.checked); changed(false);});
  $("#rail").onclick=e=>{const b=e.target.closest("[data-sec]"); if(b) document.getElementById("s_"+b.dataset.sec).scrollIntoView({behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"});};
}
/* ----- وضع تعديل الأسئلة ----- */
const qState=()=>JSON.parse(JSON.stringify(BQL()));
function qRerender(){ const y=window.scrollY; renderForm(); window.scrollTo(0,y); }
async function qSaveL(L){
  try{ const r=await window.erpCall("briefQSave",{layout:L}); window.MQ_BQL=r; secMemo={};
    try{ if(typeof S!=="undefined"&&S.cache&&S.cache.briefs){ S.cache.briefs.layout=r; if(window.saveCache) saveCache(); } }catch(e){}
    toast("اتحفظ لكل البريفات ✓"); if(draft) qRerender(); }
  catch(e){ toast(e.message); }
}
function qOne(){ const a=draft.answers; const x=a._qx=a._qx||{}; x.added=x.added||[]; x.hidden=x.hidden||[]; return x; }
function qOneDone(){ const x=draft.answers._qx; if(x&&!x.added.length&&!x.hidden.length) delete draft.answers._qx; secMemo={}; changed(true); toast(draft.isNew?"هيتحفظ للبريف ده أول ما تكتب اسم المتجر":"اتحفظ للبريف ده ✓"); }
function qFind(id){ for(const sc of buildSecs(BQL(),draft.answers._qx||null,true)) for(const q of sc.items) if(q.id===id) return {s:sc,q}; return null; }
function qModal(html){ const m=document.getElementById("modalRoot"); m.innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card bq-modal" style="max-width:560px" dir="rtl">${html}</div></div>`; return m; }
const qv=id=>{ const el=document.getElementById(id); return el?el.value:""; };
function qErr(t){ const e=document.getElementById("bqErr"); if(e) e.textContent=t; }
function qForm(secId,id){
  const f=id?qFind(id):null; if(id&&!f) return;
  const isNew=!id, q=f?f.q:{type:"textarea",label:"",hint:"",options:[]}, custom=isNew||!!q.custom;
  const canOpts=custom||(!q.locked&&Array.isArray(q.options)&&OPT_TYPES.includes(q.type));
  const types=Q_TYPES.concat(q.type==="checks"?[["checks","علامات صح"]]:[]);
  qModal(`<h2>${isNew?"سؤال جديد":"تعديل السؤال"}</h2>
    <label for="bqL">السؤال</label><input id="bqL" maxlength="200" dir="auto" value="${esc(q.label)}" placeholder="مثال: هل عنده حسابات تانية لازم نربطها؟">
    <label for="bqH">شرح صغير تحت السؤال <span class="muted" style="font-weight:400">(اختياري)</span></label><input id="bqH" maxlength="300" dir="auto" value="${esc(q.hint||"")}">
    ${custom?`<label for="bqT">نوع الإجابة</label><select id="bqT">${types.map(t=>`<option value="${t[0]}"${q.type===t[0]?" selected":""}>${t[1]}</option>`).join("")}</select>`:""}
    <div id="bqOW"${canOpts&&OPT_TYPES.includes(q.type)?"":' style="display:none"'}><label for="bqO">الاختيارات <span class="muted" style="font-weight:400">(كل اختيار في سطر)</span></label><textarea id="bqO" rows="4" dir="auto">${esc((q.options||[]).join("\n"))}</textarea></div>
    ${q.locked?"":`<label class="check" style="margin-top:12px"><input type="checkbox" id="bqOp"${q.optional?" checked":""}> اختياري: مش لازم يتملى، ومابيتحسبش في نسبة الإكتمال لو فاضي</label>`}
    ${isNew?`<div class="bq-scope"><b>السؤال ده لـ:</b><label class="check"><input type="radio" name="bqS" value="all" checked> كل البريفات</label><label class="check"><input type="radio" name="bqS" value="one"> البريف ده بس</label></div>`
      :`<div class="muted" style="margin-top:12px;font-size:13px">${q.one?"السؤال ده للبريف ده بس":q.locked?"🔒 السيستم بيقرا من السؤال ده، فبيتغيّر اسمه وشرحه بس. التعديل بيمشي على كل البريفات":"التعديل بيمشي على كل البريفات"}</div>`}
    <div class="err" id="bqErr"></div>
    <div class="mfoot"><span class="spacer"></span><button class="btn" type="button" onclick="closeModal()">إلغاء</button><button class="btn primary" type="button" id="bqSave">حفظ</button></div>`);
  const T=document.getElementById("bqT"); if(T) T.onchange=()=>{ document.getElementById("bqOW").style.display=OPT_TYPES.includes(T.value)?"":"none"; };
  setTimeout(()=>{ const l=document.getElementById("bqL"); if(l) l.focus(); },40);
  document.getElementById("bqSave").onclick=()=>{
    const label=qv("bqL").trim(), hint=qv("bqH").trim(), type=custom?qv("bqT"):q.type;
    const opts=qv("bqO").split("\n").map(x=>x.trim()).filter(Boolean).filter((x,i,a)=>a.indexOf(x)===i);
    const op=document.getElementById("bqOp"), optional=op?op.checked:undefined;
    if(!label) return qErr("اكتب السؤال");
    const needOpts=canOpts&&OPT_TYPES.includes(type); if(needOpts&&!opts.length) return qErr("اكتب الاختيارات، كل اختيار في سطر");
    const body={label,hint,type,optional:!!optional}; if(needOpts) body.options=opts;
    if(isNew){
      const nq=Object.assign({id:"cq_"+Date.now().toString(36)+Math.random().toString(36).slice(2,5),sec:secId},body);
      const one=(document.querySelector('input[name="bqS"]:checked')||{}).value==="one";
      closeModal();
      if(one){ qOne().added.push(nq); qOneDone(); } else { const L=qState(); L.added=(L.added||[]).concat([nq]); qSaveL(L); }
      return;
    }
    closeModal();
    if(q.one){ const k=qOne().added.find(z=>z.id===id); if(k){ Object.assign(k,body); if(!needOpts) delete k.options; } qOneDone(); return; }
    const L=qState();
    if(q.custom){ const k=(L.added||[]).find(z=>z.id===id); if(k){ Object.assign(k,body); if(!needOpts) delete k.options; } }
    else { L.items=L.items||{}; const o=L.items[id]=Object.assign({},L.items[id]||{}); o.label=label; o.hint=hint; if(!q.locked){ o.optional=!!optional; if(needOpts) o.options=opts; } }
    qSaveL(L);
  };
}
function qHide(id){
  const f=qFind(id); if(!f) return; const q=f.q;
  if(q.one){ qOne().hidden.push(id); qOneDone(); return; }
  qModal(`<h2>تشيل "${esc(q.label)}"؟</h2><p class="muted" style="margin:6px 0 0">الإجابات القديمة مش هتتمسح، وهتفضل ظاهرة في البريفات القديمة تحت "أسئلة اتشالت". وتقدر ترجّعه بعدين.</p>
    <div class="mfoot"><button class="btn" type="button" onclick="closeModal()">إلغاء</button><span class="spacer"></span><button class="btn" type="button" id="bqH1">من البريف ده بس</button><button class="btn primary" type="button" id="bqHA">من كل البريفات</button></div>`);
  document.getElementById("bqH1").onclick=()=>{ closeModal(); qOne().hidden.push(id); qOneDone(); };
  document.getElementById("bqHA").onclick=()=>{ closeModal(); const L=qState();
    if(q.custom){ const k=(L.added||[]).find(z=>z.id===id); if(k) k.hidden=true; }
    else { L.items=L.items||{}; L.items[id]=Object.assign({},L.items[id]||{},{hidden:true}); }
    qSaveL(L); };
}
function qRestore(id){
  const f=qFind(id); if(!f) return; const q=f.q;
  if(q.hidOne){ const x=qOne(); x.hidden=x.hidden.filter(z=>z!==id); qOneDone(); return; }
  const L=qState();
  if(q.custom){ const k=(L.added||[]).find(z=>z.id===id); if(k) delete k.hidden; }
  else if(L.items&&L.items[id]) delete L.items[id].hidden;
  qSaveL(L);
}
function qMove(secId,id,dir){
  const sc=buildSecs(BQL(),draft.answers._qx||null,true).find(z=>z.id===secId); if(!sc) return;
  const ids=sc.items.filter(q=>!q.one).map(q=>q.id), i=ids.indexOf(id), j=i+dir; if(i<0||j<0||j>=ids.length) return;
  [ids[i],ids[j]]=[ids[j],ids[i]]; const L=qState(); L.order=Object.assign({},L.order||{}); L.order[secId]=ids; qSaveL(L);
}
function qSecMove(secId,dir){
  const ids=buildSecs(BQL(),null,true).map(z=>z.id), i=ids.indexOf(secId), j=i+dir; if(i<0||j<0||j>=ids.length) return;
  [ids[i],ids[j]]=[ids[j],ids[i]]; const L=qState(); L.secOrder=ids; qSaveL(L);
}
function qSecForm(secId){
  const sc=secId?buildSecs(BQL(),null,true).find(z=>z.id===secId):null;
  qModal(`<h2>${sc?"اسم القسم":"قسم جديد"}</h2><label for="bqST">اسم القسم</label><input id="bqST" maxlength="120" dir="auto" value="${esc(sc?sc.title:"")}">
    ${sc?"":`<label for="bqSG">تبع</label><select id="bqSG"><option value="">قسم لوحده</option><option value="Store Manager">Store Manager</option></select><div class="muted" style="font-size:13px;margin-top:6px">القسم بيتعمل لكل البريفات. بعد ما يتعمل ضيف فيه أسئلة، ومش هيظهر في البريف وهو فاضي</div>`}
    <div class="err" id="bqErr"></div><div class="mfoot"><span class="spacer"></span><button class="btn" type="button" onclick="closeModal()">إلغاء</button><button class="btn primary" type="button" id="bqSave">حفظ</button></div>`);
  setTimeout(()=>{ const l=document.getElementById("bqST"); if(l) l.focus(); },40);
  document.getElementById("bqSave").onclick=()=>{
    const title=qv("bqST").trim(); if(!title) return qErr("اكتب اسم القسم");
    const L=qState(); closeModal();
    if(sc&&sc.custom){ const k=(L.newSecs||[]).find(z=>z.id===secId); if(k) k.title=title; }
    else if(sc){ L.sec=Object.assign({},L.sec||{}); L.sec[secId]=Object.assign({},L.sec[secId]||{},{title}); }
    else L.newSecs=(L.newSecs||[]).concat([{id:"cs_"+Date.now().toString(36),title,group:qv("bqSG")}]);
    qSaveL(L);
  };
}
function qSecHide(secId,hide){
  if(hide&&!confirm("تشيل القسم ده من كل البريفات؟ الإجابات القديمة مش هتتمسح")) return;
  const L=qState(); L.sec=Object.assign({},L.sec||{}); const o=L.sec[secId]=Object.assign({},L.sec[secId]||{});
  if(hide) o.hidden=true; else delete o.hidden; qSaveL(L);
}
function bindQEdit(){
  const on=(k,fn)=>app.querySelectorAll("[data-"+k+"]").forEach(b=>b.onclick=e=>{ e.preventDefault(); fn(b.dataset[k.replace(/-./g,m=>m[1].toUpperCase())],b.dataset.sec); });
  on("bqe",(id,sec)=>qForm(sec,id)); on("bqh",id=>qHide(id)); on("bqr",id=>qRestore(id));
  on("bqu",(id,sec)=>qMove(sec,id,-1)); on("bqd",(id,sec)=>qMove(sec,id,1));
  on("bqn",sec=>qForm(sec)); on("bqse",sec=>qSecForm(sec)); on("bqsu",sec=>qSecMove(sec,-1)); on("bqsd",sec=>qSecMove(sec,1));
  on("bqsh",sec=>qSecHide(sec,true)); on("bqsr",sec=>qSecHide(sec,false));
  const ns=app.querySelector("[data-bqns]"); if(ns) ns.onclick=()=>qSecForm();
}
function autosize(el){el.style.height="auto";el.style.height=Math.min(el.scrollHeight+2,320)+"px";}
function changed(rerender){
  if(rerender){const y=window.scrollY; renderForm(); window.scrollTo(0,y);}
  else{const a=draft.answers,p=progress(a); $("#pct").textContent=p.pct+"%"; $("#pbar").style.width=p.pct+"%"; $("#pcount").textContent=`${p.d} من ${p.t}`; $("#rail").innerHTML=railHTML(a);
    const SL=qEdit?buildSecs(BQL(),a._qx||null,true):secsFor(a); app.querySelectorAll(".sec").forEach(sec=>{const s=SL.find(x=>"s_"+x.id===sec.id); if(!s) return; const c=secCount(s,a);sec.querySelector(".cnt").textContent=cntText(c);});}
  clearTimeout(saveTimer); saveTimer=setTimeout(()=>flush(),1200);
  const sv=$("#saved"); if(sv) sv.textContent="بيتحفظ...";
}
const okLogo = v => typeof v==="string" && /^data:image\/(png|jpeg|webp);base64,/.test(v);
function setLogo(file){
  if(!/^image\//.test(file.type)){toast("الملف ده مش صورة");return;}
  const rd=new FileReader();
  rd.onload=()=>{const img=new Image(); img.onload=()=>{
      const max=360, k=Math.min(1,max/Math.max(img.naturalWidth||max,img.naturalHeight||max));
      const w=Math.max(1,Math.round((img.naturalWidth||max)*k)), h=Math.max(1,Math.round((img.naturalHeight||max)*k));
      const c=document.createElement("canvas"); c.width=w; c.height=h; c.getContext("2d").drawImage(img,0,0,w,h);
      let url=c.toDataURL("image/png"); if(url.length>150000) url=c.toDataURL("image/webp",0.85); if(url.length>150000) url=c.toDataURL("image/jpeg",0.82);
      if(!okLogo(url)||url.length>200000){toast("الصورة كبيرة أوي، جرّب صورة أصغر");return;}
      const tk=Math.min(1,96/Math.max(w,h)), tc=document.createElement("canvas"); tc.width=Math.max(1,Math.round(w*tk)); tc.height=Math.max(1,Math.round(h*tk)); tc.getContext("2d").drawImage(c,0,0,tc.width,tc.height);
      draft.logo=url; draft.thumb=tc.toDataURL("image/png"); if(draft.thumb.length>15000) draft.thumb=tc.toDataURL("image/webp",0.85);
      if(draft.thumb.length>15000||!/^data:image\/webp/.test(draft.thumb)&&draft.thumb.length>15000){ const g=tc.getContext("2d"); g.globalCompositeOperation="destination-over"; g.fillStyle="#fff"; g.fillRect(0,0,tc.width,tc.height); draft.thumb=tc.toDataURL("image/jpeg",0.85); }
      changed(true); };
    img.onerror=()=>toast("ماقدرتش أفتح الصورة دي");
    img.src=rd.result; };
  rd.readAsDataURL(file);
}
function bodyOf(d){const a=d.answers,p=progress(a);const am=isAdmin?((window.MQ_AMS||[]).find(x=>x.name===a.am_name)||{}).u||"":"";return {id:d.id,status:d.status,logo:okLogo(d.logo)?d.logo:"",thumb:okLogo(d.thumb)?d.thumb:"",progress:p.pct,createdAt:d.createdAt,answers:a,am};}
function changedKeys(d){ const o=d.orig?JSON.parse(d.orig):{}, a=d.answers; return [...new Set([...Object.keys(o),...Object.keys(a)])].filter(k=>JSON.stringify(o[k])!==JSON.stringify(a[k])); }
// الحفظ واحد ورا واحد، وبيرجّع true لو اتحفظ
function flush(force, d=draft){
  clearTimeout(saveTimer);
  if(!d||!me) return Promise.resolve(false);
  return flushQ=flushQ.then(()=>flushOne(d)).catch(()=>false);
}
async function flushOne(d){
  if(!filled(d.answers.store_name)){const sv=$("#saved"); if(sv&&draft===d) sv.textContent="هيتحفظ أول ما تكتب اسم المتجر"; return false;}
  try{
    const body=JSON.parse(JSON.stringify(bodyOf(d))), logo=d.logo||"";
    if(d.base){ body.base=d.base; body.keys=changedKeys(d); body.logoCh=logo!==(d.logo0||""); }
    const r=await api("saveBrief",session,body);
    d.isNew=false; d.am=r.owner; d.base=r.updatedAt; d.orig=JSON.stringify(body.answers); d.logo0=logo;
    const prev=briefs.get(d.id)||{};
    briefs.set(d.id,{...body,id:d.id,owner:r.owner,assigned:prev.assigned||[],canEdit:true,store:String(body.answers.store_name||"").trim(),client:String(body.answers.client_name||"").trim(),amName:String(body.answers.am_name||"").trim()||prev.amName||myName,updatedAt:r.updatedAt,partial:true});
    lastSaved=new Date(); const sv=$("#saved"); if(sv&&draft===d) sv.textContent="اتحفظ "+lastSaved.toLocaleTimeString("ar-EG",{hour:"numeric",minute:"2-digit"});
    return true;
  }
  catch(e){ const m="ماتحفظش. "+(e.message||"اتأكد من النت وجرّب تكتب تاني"), sv=$("#saved"); if(sv&&draft===d) sv.textContent=m; toast(m); return false; }
}
const credStr = o => { o=o||{}; const parts=[]; if(o.l) parts.push("لينك: "+o.l); parts.push("يوزر: "+(o.u||"—")); parts.push("باسورد: "+(o.p||(o.pSet?"(محفوظ في السيستم)":"—"))); return parts.join(" | "); };
function linkify(text){
  const t=String(text??""), re=/(https?:\/\/[^\s<>"']+|www\.[^\s<>"']+)/gi; let out="", last=0, m;
  while((m=re.exec(t))){
    let url=m[0]; const trail=(url.match(/[.,،;:!?)\]}"'»]+$/)||[""])[0]; if(trail) url=url.slice(0,-trail.length);
    out+=esc(t.slice(last,m.index));
    const href=/^www\./i.test(url)?"https://"+url:url;
    out+=`<a href="${esc(href)}" target="_blank" rel="noopener" dir="ltr" style="color:var(--accent)">${esc(url)}</a>`+esc(trail);
    last=m.index+m[0].length;
  }
  return out+esc(t.slice(last));
}
const ICO={
  copy:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><rect x="9" y="9" width="12" height="12" rx="2"/><path d="M5 15H4a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h10a1 1 0 0 1 1 1v1"/></svg>',
  eye:'<svg viewBox="0 0 24 24" width="15" height="15" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M2 12s3.6-7 10-7 10 7 10 7-3.6 7-10 7S2 12 2 12z"/><circle cx="12" cy="12" r="3"/></svg>',
  user:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="8" r="4"/><path d="M4 21c1.5-4 4.5-6 8-6s6.5 2 8 6"/></svg>',
  link:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><path d="M10 14a5 5 0 0 0 7 0l3-3a5 5 0 0 0-7-7l-1 1"/><path d="M14 10a5 5 0 0 0-7 0l-3 3a5 5 0 0 0 7 7l1-1"/></svg>',
  lock:'<svg viewBox="0 0 24 24" width="13" height="13" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>'};
function accLink(l,pdf){
  const href=/^https?:\/\//i.test(l)?l:"https://"+l.replace(/^\/+/,"");
  return `<div class="acc-f"><span class="acc-k">${ICO.link}لينك تسجيل الدخول</span><div class="acc-v" dir="ltr"><a class="credv" href="${esc(href)}" target="_blank" rel="noopener" style="color:var(--accent)">${esc(l)}</a>${pdf?"":`<button type="button" class="ib" data-copyv="${esc(l)}" aria-label="نسخ" title="نسخ">${ICO.copy}</button>`}</div></div>`;
}
// الباسورد مش بييجي مع البريف: بيتجاب من السيرفر لما حد يدوس إظهار أو نسخ (وبيتسجل)
function accField(kind,v,pdf,key){
  const secret=kind==="p";
  const val=pdf||!secret?`<span class="credv sel" dir="ltr">${esc(secret&&!v?"(محفوظ في السيستم)":v)}</span>`:`<span class="credv" dir="ltr" data-secret="${esc(v)}" data-akey="${esc(key||"")}">••••••••••</span>`;
  const btns=pdf?"":`${secret?`<button type="button" class="ib" data-reveal aria-label="إظهار الباسورد" title="إظهار">${ICO.eye}</button>`:""}<button type="button" class="ib" ${secret?`data-copyk="${esc(key||"")}"`:`data-copyv="${esc(v)}"`} aria-label="نسخ" title="نسخ">${ICO.copy}</button>`;
  return `<div class="acc-f"><span class="acc-k">${secret?ICO.lock:ICO.user}${secret?"الباسورد":"اليوزر"}</span><div class="acc-v" dir="ltr">${val}${btns}</div></div>`;
}
function accessHTML(s,a,pdf){
  const cards=s.items.filter(it=>filled(a[it.id])).map(it=>{const o=a[it.id]||{}; const name=o.n||it.label;
    return `<div class="acc"><div class="acc-h"><b>${esc(name)}</b></div>
      ${it.withLink&&o.l?accLink(o.l,pdf):""}${o.u?accField("u",o.u,pdf):""}${o.p||o.pSet?accField("p",o.p||"",pdf,it.id):""}</div>`;}).join("");
  return `<section class="sec vsec" id="v_access"><div class="sec-h"><h2>${esc(s.title)}</h2></div><div class="card">${cards?`<div class="accgrid">${cards}</div>`:`<div class="vq"><dd class="none">مافيش أكسيس متسجّل</dd></div>`}</div></section>`;
}
function credHTML(o,pdf,key){ o=o||{};
  const row=(k,v,secret,has)=>`<div class="credr"><span class="credk">${k}</span>${!v&&!has?`<span class="none">—</span>`:(secret&&!pdf?`<span class="credv" dir="ltr" data-secret="${esc(v)}" data-akey="${esc(key||"")}">••••••••</span><button type="button" class="mini" data-reveal>إظهار</button><button type="button" class="mini" data-copyk="${esc(key||"")}">نسخ</button>`:`<span class="credv sel" dir="ltr">${esc(v||"(محفوظ في السيستم)")}</span>${pdf?"":`<button type="button" class="mini" data-copyv="${esc(v)}">نسخ</button>`}`)}</div>`;
  return `<div class="cred">${o.l?`<div class="credr"><span class="credk">لينك الدخول</span>${/^https?:\/\//i.test(o.l)?`<a href="${esc(o.l)}" target="_blank" rel="noopener" dir="ltr">${esc(o.l)}</a>`:`<span dir="ltr">${esc(o.l)}</span>`}</div>`:""}${row("يوزر",o.u,false)}${row("باسورد",o.p,true,o.pSet)}</div>`; }
async function secretOf(key){ const r=await window.erpCall('accessReveal',{brief:route.id,key}); return r.p||""; }
function briefText(b){
  const a=b.answers||{}; const lines=[`بريف: ${b.store||""}`,`العميل: ${b.client||""}`,`الأكاونت مانجر: ${amOf(b)||"—"}`, ""];
  for(const s of secsFor(a)){ if(s.id==="access"&&!canSeeAccess()) continue; lines.push(`■ ${s.group?s.group+" / ":""}${s.title}`);
    for(const it of s.items){ if(!visible(it,a)||it.headerOnly||(it.hideEmpty&&!filled(a[it.id]))) continue; const v=a[it.id];
      if(it.type==="checks") lines.push(`${it.label}: ${(v||[]).join("، ")||"—"}`);
      else if(it.type==="cred") lines.push(`${(v&&v.n)||it.label}: ${filled(v)?credStr(v):"—"}`);
      else if(it.type==="namedurl") lines.push(`${(v&&v.n)||it.label}: ${(v&&v.u)||"—"}`);
      else lines.push(`${it.label}: ${Array.isArray(v)?(v.join("، ")||"—"):(filled(v)?v:"—")}`);}
    lines.push(""); }
  return lines.join("\n");
}
function headHTML(b){const a=b.answers||{}; return `
    <div class="vtitle">${okLogo(b.logo)?`<span class="logo-tile"><img src="${esc(b.logo)}" alt="لوجو ${esc(b.store||"")}"></span>`:""}<div class="tt"><h1>${esc(b.store||"بدون اسم")}</h1><span class="pill ${b.status==="done"?"done":"draft"}">${b.status==="done"?"مكتمل":"مسودة"}</span></div></div>
    <div class="meta">
      <span><b>العميل</b>${esc(b.client||"—")}</span>
      <span><b>الأكاونت مانجر</b>${esc(amOf(b)||"—")}</span>
      <span><b>تاريخ البريف</b>${esc(a.brief_date?fmtDate(a.brief_date):"—")}</span>
      <span class="m-prog"><b>الإكتمال</b>${b.progress||0}%</span>
    </div>
    <div class="bar"><i style="width:${b.progress||0}%"></i></div>
`;}
function hiddenHTML(a){ const H=hiddenAnswered(a); if(!H.length) return "";
  return `<section class="sec vsec"><div class="sec-h"><h2>🗂 أسئلة اتشالت</h2><span class="cnt">إجابات قديمة لأسئلة مش موجودة دلوقتي</span></div><div class="card"><dl>${H.map(it=>{const v=a[it.id]; const shown=Array.isArray(v)?v.join("، "):(it.type==="namedurl"&&v?[(v.n||""),(v.u||"")].filter(Boolean).join(": "):v); return `<div class="vq"><dt>${esc(it.label)} <span class="muted" style="font-weight:400;font-size:12px">· ${esc(it.secTitle)}</span></dt><dd>${linkify(shown)}</dd></div>`;}).join("")}</dl></div></section>`; }
function sectionsHTML(a,pdf){let prevGroup=null;return `${secsFor(a).map(s=>{const band=!!s.group&&s.group!==prevGroup; prevGroup=s.group||null;
  if(s.id==="access") return canSeeAccess()?accessHTML(s,a,pdf):"";
  return `${band?`<div class="grp-band"><span>${esc(s.group)}</span></div>`:""}<section class="sec vsec${s.group?" sub":""}${band?" after-group":""}"><div class="sec-h">${s.group?`<span class="grp">${esc(s.group)}</span>`:""}<h2>${esc(s.title)}</h2></div><div class="card"><dl>
    ${s.items.filter(it=>visible(it,a)&&!it.headerOnly&&!(it.hideEmpty&&!filled(a[it.id]))).map(it=>{const v=a[it.id];
      if(it.type==="namedurl"){ const o=v||{}, ok=/^https?:\/\//i.test(o.u||""); return `<div class="vq"><dt>${esc(o.n||it.label)}</dt><dd dir="ltr" style="text-align:right">${ok?`<a href="${esc(o.u)}" target="_blank" rel="noopener" style="color:var(--accent)">${esc(o.u)}</a>`:esc(o.u||"—")}</dd></div>`; }
      if(it.type==="cred") return `<div class="vq"><dt>${esc((v&&v.n)||it.label)}</dt><dd>${filled(v)?credHTML(v,pdf,it.id):`<span class="none">—</span>`}</dd></div>`;
      if(it.type==="checks") return `<div class="vq"><dt>${esc(it.label)}</dt><dd><div class="tags">${it.options.map(o=>`<span class="tag${(v||[]).includes(o)?"":" off"}">${esc(o)}</span>`).join("")}</div></dd></div>`;
      const shown=Array.isArray(v)?v.join("، "):(it.type==="date"&&v?fmtDate(v):v);
      const isLink=it.type==="url"&&/^https?:\/\//i.test(v||"");
      return `<div class="vq"><dt>${esc(it.label)}</dt><dd class="${filled(v)?"":"none"}"${it.ltr||it.type==="url"?' dir="ltr" style="text-align:right"':""}>${filled(v)?(isLink?`<a href="${esc(v)}"${!pdf&&DRIVE_KEYS.includes(it.id)?` data-drive="${esc(it.id)}"`:""} target="_blank" rel="noopener" style="color:var(--accent)">${esc(v)}</a>`:linkify(shown)):"—"}</dd></div>`;}).join("")}
  </dl></div></section>`;}).join("")}${hiddenHTML(a)}`;}
const DRIVE_KEYS=["drive","docs_drive"];
// قبل ما الدرايف يفتح: اللينك بيتجاب من السيرفر وقت الضغط، وبيظهر اسم العميل عشان مانفتحش درايف عميل تاني
async function driveGo(id,key){
  const root=document.getElementById("modalRoot"), box=h=>{ root.innerHTML=`<div class="modal" onclick="if(event.target===this)closeModal()"><div class="card" id="drvBox" style="max-width:480px" dir="rtl">${h}</div></div>`; };
  box(`<div class="muted">بيجيب اللينك من البريف...</div>`);
  let d;
  try{
    try{ d=await window.erpCall("driveOpen",{brief:id,key}); d.log=1; }
    catch(e){ if(!/غير معروفة/.test(e.message||"")) throw e; const b=await window.erpCall("briefGet",{id}); d={url:(b.answers||{})[key]||"",store:b.store,client:b.client,zid:(b.answers||{}).zid_id||""}; }
  }catch(e){ if(document.getElementById("drvBox")) box(`<h2 style="margin:0 0 8px">ماقدرتش أفتح الدرايف</h2><p class="err">${esc(e.message)}</p><div class="mfoot"><span class="spacer"></span><button class="btn" onclick="closeModal()">إغلاق</button></div>`); return; }
  if(!document.getElementById("drvBox")) return;
  if(!/^https?:\/\//i.test(d.url||"")){ box(`<h2 style="margin:0 0 8px">مفيش لينك درايف</h2><p class="muted">خانة الدرايف في بريف «${esc(d.store||"")}» فاضية دلوقتي.</p><div class="mfoot"><span class="spacer"></span><button class="btn" onclick="closeModal()">إغلاق</button></div>`); return; }
  const row=(k,v)=>v?`<div style="display:flex;gap:10px;padding:6px 0"><span class="muted" style="min-width:90px">${k}</span><b><bdi>${esc(v)}</bdi></b></div>`:"";
  box(`<div class="muted" style="font-size:13px">هتفتح ${key==="docs_drive"?"درايف الورق الرسمي":"الدرايف"} بتاع</div><h2 id="drvStore" style="margin:4px 0 10px;font-size:26px">${esc(d.store||"—")}</h2>
    ${row("العميل",d.client)}${row("Store ID",d.zid)}${row("اسم الفولدر",d.folder)}${row("جوه فولدر",d.parent)}
    <p style="margin:10px 0 0;font-size:14px">⚠️ اتأكد إن ده المتجر اللي بتشتغل عليه، خصوصًا قبل الحساب البنكي والورق الرسمي.</p>
    <div class="mfoot"><button class="btn" onclick="closeModal()">مش هو، ارجع</button><span class="spacer"></span><a class="btn primary" id="drvGo" href="${esc(d.url)}" target="_blank" rel="noopener">أيوه، افتح درايف «${esc(d.store||"")}»</a></div>`);
  const g=document.getElementById("drvGo");
  g.onclick=g.onauxclick=()=>{ if(d.log) window.erpCall("driveOpen",{brief:id,key,log:1}).catch(()=>{}); setTimeout(closeModal,50); };
}
window.driveGo=driveGo;
function renderView(){
  const b=briefs.get(route.id);
  const src=b;
  if(b&&b.partial){ app.innerHTML=`<div class="note">Loading brief...</div>`; loadFull(b.id); return; }
  if(!b){app.innerHTML= loaded?`<div class="note">${loadErr?esc(loadErr):"This brief doesn't exist or isn't shared with you."} <button class="btn" id="back">All Briefs</button></div>`:`<div class="note">Loading brief...</div>`; const bk=$("#back"); if(bk) bk.onclick=()=>go({v:"list"}); return;}
  const a=b.answers||{};
  app.innerHTML=`
  <div class="topbar"><button class="btn ghost" id="back">← ${backTo&&backTo.brief===b.id?esc(backTo.label):"All Briefs"}</button></div>
  <div class="vhead">
${headHTML(b)}
    <div class="actions">
      ${canEditB(src)?`<button class="btn primary" id="edit">Edit</button>`:""}${qCan&&canEditB(src)?`<button class="btn" id="qedit2">✏️ تعديل الأسئلة</button>`:""}
      <button class="btn" id="copytxt">Copy as Text</button>
      ${downloads?`<button class="btn" id="pdf">Download PDF</button>`:""}
      <button class="btn" id="copylink">Copy Link</button>
      ${isAdmin&&src?(confirmDel?`<span class="confirm">هيتمسح البريف نهائي. متأكد؟ <button class="btn danger" id="delyes">Delete</button><button class="btn" id="delno">Cancel</button></span>`:`<button class="btn ghost danger" id="del">Delete</button>`):""}
    </div>
    ${assignHTML(src)}
  </div>
  ${b.pnotes&&b.pnotes.length&&typeof pnotesRO==="function"?pnotesRO(b.pnotes,"Project notes"):""}
  ${sectionsHTML(a)}`;
  const bk=$("#back"); if(bk) bk.onclick=()=>{ if(backTo&&backTo.brief===b.id){ const t=backTo; backTo=null; t.back(); } else go({v:"list"}); };
  app.querySelectorAll("a[data-drive]").forEach(x=>{ x.onclick=x.onauxclick=e=>{ e.preventDefault(); driveGo(b.id,x.dataset.drive); }; });
  const ed=$("#edit"); if(ed) ed.onclick=()=>editBrief(src.id);
  const qe2=$("#qedit2"); if(qe2) qe2.onclick=()=>editBrief(src.id,true);
  $("#copytxt").onclick=()=>copy(briefText(b));
  const pb=$("#pdf"); if(pb) pb.onclick=()=>exportPDF(b,pb);
  app.querySelectorAll("[data-reveal]").forEach(btn=>btn.onclick=async()=>{const sp=btn.parentElement.querySelector("[data-secret]"); const hidden=sp.textContent.startsWith("••");
    if(hidden&&!sp.dataset.secret&&sp.dataset.akey){ try{ sp.dataset.secret=await secretOf(sp.dataset.akey); }catch(e){ toast(e.message); return; } }
    sp.textContent=hidden?sp.dataset.secret:"••••••••••"; sp.title=hidden?sp.dataset.secret:""; btn.classList.toggle("on",hidden); btn.setAttribute("aria-label",hidden?"إخفاء الباسورد":"إظهار الباسورد");});
  app.querySelectorAll("[data-copyv]").forEach(btn=>btn.onclick=()=>copy(btn.dataset.copyv));
  app.querySelectorAll("[data-copyk]").forEach(btn=>btn.onclick=async()=>{const sp=btn.parentElement.querySelector("[data-secret]"); try{ if(!sp.dataset.secret) sp.dataset.secret=await secretOf(btn.dataset.copyk); copy(sp.dataset.secret); }catch(e){ toast(e.message); }});
  const cl=$("#copylink"); if(cl) cl.onclick=()=>copy(briefLink(src.id));
  bindAssign(src);
  const dl=$("#del"); if(dl) dl.onclick=()=>{confirmDel=true;renderView();};
  const dn=$("#delno"); if(dn) dn.onclick=()=>{confirmDel=false;renderView();};
  const dy=$("#delyes"); if(dy) dy.onclick=async()=>{try{await api("deleteBrief",session,src.id); briefs.delete(src.id); toast("اتمسح"); go({v:"list"});}catch(e){toast("ماقدرتش أمسحه. "+e.message);}};
}

const downloads={ save:async({filename,data})=>{ const blob=data instanceof Blob?data:new Blob([data],{type:/\.pdf$/.test(filename)?"application/pdf":"text/csv;charset=utf-8"}); const url=URL.createObjectURL(blob); const a=document.createElement("a"); a.href=url; a.download=filename; a.rel="noopener"; document.body.appendChild(a); a.click(); a.remove(); setTimeout(()=>URL.revokeObjectURL(url),60000); } };
const PDF_BG="#0B2420";
function loadScript(src){return new Promise((res,rej)=>{const el=document.createElement("script");el.src=src;el.onload=res;el.onerror=rej;document.head.appendChild(el);});}
async function pdfLibs(){
  if(!window.html2canvas) await loadScript("https://cdnjs.cloudflare.com/ajax/libs/html2canvas/1.4.1/html2canvas.min.js");
  if(!window.jspdf) await loadScript("https://cdnjs.cloudflare.com/ajax/libs/jspdf/2.5.1/jspdf.umd.min.js");
}
const safeName = t => (String(t||"brief").replace(/[\\/:*?"<>|#]+/g," ").replace(/\s+/g," ").trim().slice(0,80)||"brief");
async function exportPDF(b,btn){
  const label=btn.textContent; btn.disabled=true; btn.textContent="بيجهّز الـ PDF...";
  let wrap=null;
  try{
    await pdfLibs(); try{await document.fonts.ready;}catch(_){}
    wrap=document.createElement("div"); wrap.className="pdfwrap";
    const host=document.createElement("div"); host.className="pdfdoc pdf-dark";
    host.innerHTML=`<div class="vhead">${headHTML(b)}</div>${sectionsHTML(b.answers||{},true)}`;
    const inner=document.createElement("div"); inner.className="bapp"; inner.appendChild(host); wrap.appendChild(inner); document.body.appendChild(wrap);
    await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));
    const W=794, scale=2, hr=host.getBoundingClientRect(), total=Math.ceil(hr.height);
    const texts=[]; host.querySelectorAll(".sel").forEach(el=>{const t=el.textContent; if(!/^[\x20-\x7E]+$/.test(t)) return; const r=el.getBoundingClientRect(); texts.push({x:r.left-hr.left,y:r.top-hr.top,w:r.width,h:r.height,t});});
    const links=[]; host.querySelectorAll("a[href]").forEach(a=>{ for(const r of a.getClientRects()) links.push({x:r.left-hr.left,y:r.top-hr.top,w:r.width,h:r.height,url:a.href}); });
    const cands=[...host.querySelectorAll(".vq,.vhead,.pdf-top,.checks,.accgrid")].map(e=>e.getBoundingClientRect().bottom-hr.top)
      .concat([...host.querySelectorAll(".sec:not(.after-group),.grp-band")].map(e=>e.getBoundingClientRect().top-hr.top-2)).sort((x,y)=>x-y);
    const canvas=await html2canvas(host,{scale,backgroundColor:PDF_BG,logging:false,width:W,height:total,windowWidth:1100});
    wrap.remove(); wrap=null;
    const {jsPDF}=window.jspdf; const pdf=new jsPDF({unit:"pt",format:"a4",compress:true});
    const PW=pdf.internal.pageSize.getWidth(), PH=pdf.internal.pageSize.getHeight(), k=PW/W, m=30, maxH=PH/k-2*m;
    let y0=0, pages=0;
    while(y0<total-1){
      let y1=Math.min(total,y0+maxH);
      if(y1<total){const c=cands.filter(v=>v>y0+80&&v<=y1); if(c.length) y1=c[c.length-1];}
      if(pages) pdf.addPage();
      const sh=Math.max(1,Math.round((y1-y0)*scale)), pc=document.createElement("canvas"); pc.width=canvas.width; pc.height=sh;
      const ctx=pc.getContext("2d"); ctx.fillStyle=PDF_BG; ctx.fillRect(0,0,pc.width,sh);
      ctx.drawImage(canvas,0,Math.round(y0*scale),canvas.width,sh,0,0,canvas.width,sh);
      pdf.setFillColor(PDF_BG); pdf.rect(0,0,PW,PH,"F");
      pdf.addImage(pc.toDataURL("image/jpeg",0.92),"JPEG",0,m*k,PW,(y1-y0)*k);
      for(const T of texts){ if(T.y>=y0-1&&T.y+T.h<=y1+1){ const fs=T.h*k*0.72; pdf.setFont("helvetica","normal"); pdf.setFontSize(fs); const tw=pdf.getTextWidth(T.t); pdf.text(T.t, T.x*k, (T.y-y0+m)*k + T.h*k*0.78, {renderingMode:"invisible", horizontalScale: tw>0 ? (T.w*k)/tw : 1}); } }
      for(const L of links){ if(L.y>=y0-1&&L.y+L.h<=y1+1) pdf.link(L.x*k,(L.y-y0+m)*k,L.w*k,L.h*k,{url:L.url}); }
      y0=y1; pages++;
    }
    pdf.setFontSize(8); pdf.setTextColor(120,135,129);
    for(let p=1;p<=pages;p++){ pdf.setPage(p); pdf.setFont("helvetica","normal"); pdf.text(p+" / "+pages, PW/2, PH-14, {align:"center", horizontalScale:1, renderingMode:"fill"}); }
    await downloads.save({filename:safeName(b.store)+".pdf", data:pdf.output("arraybuffer")});
  }catch(e){
    if(!(e&&e.code==="declined")){ const why=String((e&&(e.message||e.code))||e||"").slice(0,90); toast(e&&e.code==="unavailable"?"التحميل مش متاح هنا":"ماقدرتش أعمل الـ PDF. السبب: "+why); }
  }finally{ if(wrap) wrap.remove(); btn.disabled=false; btn.textContent=label; }
}
async function exportCSV(){
  let all; try{ toast("بيجهّز الملف..."); all=await api("exportAll",session); }catch(e){ toast("ماقدرتش أصدّر. "+e.message); return; }
  const items=[]; for(const s of secsFor({})) for(const it of s.items) if(!it.headerOnly) items.push({sec:s.title,it});
  const cell=v=>{const t=String(v??""); return /[",\n\r]/.test(t)?'"'+t.replace(/"/g,'""')+'"':t;};
  const head=["المتجر","العميل","الأكاونت مانجر","الحالة","الإكتمال %","تاريخ الإنشاء","آخر تعديل","لينك البريف",...items.map(x=>x.sec+" - "+x.it.label)];
  const rows=all.sort((x,y)=>(y.updatedAt||0)-(x.updatedAt||0)).map(b=>{const a=b.answers||{};
    return [b.store,b.client,amOf(b),b.status==="done"?"مكتمل":"مسودة",b.progress||0,b.createdAt?new Date(b.createdAt).toISOString().slice(0,10):"",b.updatedAt?new Date(b.updatedAt).toISOString().slice(0,10):"",briefLink(b.id),
      ...items.map(x=>{const v=a[x.it.id]; return x.it.type==="cred"?(filled(v)?credStr(v):""):x.it.type==="namedurl"?(filled(v)?[(v.n||""),(v.u||"")].filter(Boolean).join(": "):""):Array.isArray(v)?v.join("، "):(v??"");})];});
  const csv="﻿"+[head,...rows].map(r=>r.map(cell).join(",")).join("\r\n");
  try{ await downloads.save({filename:"briefs-"+new Date().toISOString().slice(0,10)+".csv", data:csv}); }
  catch(e){ if(!(e&&e.code==="declined")) toast("ماقدرتش أصدّر الملف"); }
}
// قايمة البريفات المتخزنة (من التحميل في الخلفية) بتظهر على طول
function primeList(r){
  if(!r||!r.briefs) return;
  if(r.partners) window.MQ_PARTNERS=r.partners; if(r.platforms) window.MQ_PLATFORMS=r.platforms; if(r.ams) window.MQ_AMS=r.ams; if(r.layout) window.MQ_BQL=r.layout;
  const m=new Map(); for(const b of r.briefs){ const old=briefs.get(b.id); m.set(b.id, old&&!old.partial&&old.updatedAt>=b.updatedAt?old:b); }
  briefs=m; loaded=true; refreshOpen();
}
async function loadList(){
  if(!me) return;
  try{ const r=await api("listBriefs",session); if(r&&r.partners) window.MQ_PARTNERS=r.partners; if(r&&r.platforms) window.MQ_PLATFORMS=r.platforms; if(r&&r.ams) window.MQ_AMS=r.ams; if(r&&r.layout) window.MQ_BQL=r.layout; try{ if(typeof S!=="undefined"&&S.cache){ S.cache.briefs=r; S.fetched.briefs=Date.now(); if(window.saveCache) saveCache(); } }catch(e){}
    const m=new Map(); for(const b of r.briefs){ const old=briefs.get(b.id); m.set(b.id, old&&!old.partial&&old.updatedAt>=b.updatedAt?old:b); }
    briefs=m; loaded=true; if(route.v==="list"||(route.v==="view"&&!briefs.has(route.id))) render(); else refreshOpen(); }
  catch(e){ if(!/SESSION|الجلسة/.test(e.message)){ loaded=true; if(route.v==="list") app.innerHTML=`<div class="note">ماقدرتش أحمّل البريفات. ${esc(e.message)}</div>`; } }
}
// البريف المفتوح اتعدّل عند حد تاني؟ يتجاب من جديد لوحده
function refreshOpen(){ if(route.v!=="view"||asgEdit||typeof S==="undefined"||S.view!=="briefs") return; const b=briefs.get(route.id); if(b&&b.partial) loadFull(route.id); }
document.addEventListener("visibilitychange",()=>{ if(document.visibilityState==="visible"&&route.v==="view"&&route.id&&!asgEdit&&!confirmDel&&typeof S!=="undefined"&&S.view==="briefs"&&S.token&&Date.now()-loadedAt>5000) loadFull(route.id); });
const loadingFull={};
function loadFull(id){ return loadingFull[id]||(loadingFull[id]=loadFull0(id).finally(()=>{ delete loadingFull[id]; })); }
async function loadFull0(id){
  loadErr="";
  try{ await flushQ; const b=await api("getBrief",session,id); if(b.layout){ window.MQ_BQL=b.layout; delete b.layout; } briefs.set(id,b); loadedAt=Date.now(); }
  catch(e){ briefs.delete(id); loaded=true; loadErr=e.message||""; }
  if(route.v==="view"&&route.id===id&&typeof S!=="undefined"&&S.view==="briefs") render();
}
function assignHTML(b){
  if(!b) return "";
  const cur=(b.assigned||[]);
  const jobOf=u=>{ const t=(teamUsers||[]).find(x=>x.u===u); return t&&t.job?t.job:""; };
  const tags=cur.length?`<div class="tags">${cur.map(x=>`<span class="tag">${esc(x.name)}${jobOf(x.u)?`<span style="opacity:.7;font-size:12px"> · ${esc(jobOf(x.u))}</span>`:""}</span>`).join("")}</div>`:`<span class="muted" style="font-size:13px">لسه مفيش حد على البريف</span>`;
  if(!canEditB(b)) return cur.length?`<div class="assign"><span class="muted" style="font-size:13px">Assigned team:</span>${tags}</div>`:"";
  const head=`<div style="display:flex;align-items:baseline;gap:10px;flex-wrap:wrap"><b style="font-size:14px">Assigned Team</b><span class="muted" style="font-size:12.5px">Only they can view it (read-only)</span><div style="flex:1"></div>${asgEdit?"":`<button class="btn ghost small" id="asgedit" type="button">تعديل الفريق</button>`}</div>`;
  if(!asgEdit) return `<div class="assign">${head}${tags}</div>`;
  if(!teamUsers) return `<div class="assign">${head}<span class="muted" style="font-size:13px">Loading team...</span></div>`;
  const on=new Set(cur.map(x=>x.u));
  return `<div class="assign">${head}
    <div class="seg" id="asg">${teamUsers.map(t=>`<button type="button" data-asg="${esc(t.u)}" aria-pressed="${on.has(t.u)}">${esc(t.name)}<span style="opacity:.7;font-size:12px"> · ${esc(t.job||"")}</span></button>`).join("")}</div>
    <div style="display:flex;gap:8px"><button class="btn primary" id="asgsave" type="button">Save Team</button><button class="btn" id="asgcancel" type="button">Cancel</button></div></div>`;
}
function bindAssign(b){
  if(!canEditB(b)) return;
  if(!teamUsers){ window.erpCall("briefTeam",{}).then(r=>{ teamUsers=r; if(route.v==="view"&&route.id===b.id) renderView(); }).catch(e=>toast(e.message)); }
  const ed=$("#asgedit"); if(ed) ed.onclick=()=>{ asgEdit=true; renderView(); };
  const cc=$("#asgcancel"); if(cc) cc.onclick=()=>{ asgEdit=false; renderView(); };
  const box=$("#asg"), sv=$("#asgsave"); if(!box||!sv) return;
  box.querySelectorAll("[data-asg]").forEach(x=>x.onclick=()=>{ x.setAttribute("aria-pressed", x.getAttribute("aria-pressed")!=="true"); });
  sv.onclick=async()=>{ sv.disabled=true; sv.textContent="Saving...";
    const list=[...box.querySelectorAll('[data-asg][aria-pressed="true"]')].map(x=>x.dataset.asg);
    try{ const r=await window.erpCall("briefAssign",{id:b.id,assigned:list}); b.assigned=r; asgEdit=false; toast("اتحفظ الفريق ✓"); renderView(); }
    catch(e){ toast(e.message); sv.disabled=false; sv.textContent="Save Team"; } };
}
window.BriefModule={
  showing(){ return route.v==="list"?"":route.id; },
  prime(r){ if(me) { primeList(r); if(app&&route.v==="list"&&typeof S!=="undefined"&&S.view==="briefs") render(); } },
  enter(el,user,opts){
    const has=p=>typeof can==="function"?can(p):(user.perms||[]).indexOf(p)>=0;
    if(route.v==="edit"&&draft) flush(false,draft); draft=null;
    app=el; me=user.username; myName=user.name; isAdmin=has("briefs.manage_all");
    myRole=isAdmin?"admin":has("briefs.manage_own")?"am":"team";
    canWrite=isAdmin||myRole==="am"; seeAccess=!!user.seeAccess||has("briefs.access_all");
    qCan=has("briefs.questions")||has("system.admin"); qEdit=false;
    if(!loaded && typeof S!=="undefined" && S.cache && S.cache.briefs) primeList(S.cache.briefs);
    const id=opts&&opts.id;
    backTo=id&&opts.back?{brief:id,label:opts.back.label,back:opts.back.go}:null; asgEdit=false;
    if(id){ markStale(id); route={v:"view",id}; confirmDel=false; setHash(id); render(); loadFull(id); loadList(); }
    else { route={v:"list"}; setHash(""); render(); loadList(); }
    window.scrollTo(0,0);
  },
  leave(){ if(route.v==="edit"&&draft){ flush(false,draft); draft=null; } route={v:"list"}; setHash(""); }
};

})();
