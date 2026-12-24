// Shared code for the club pages. Only the public (publishable) key is here;
// every access decision is made by the database (row-level security) and storage rules.
(function(){
const SB_URL='https://lcgdbwjvpyjrhfhwkbgs.supabase.co';
const SB_KEY='sb_publishable_FGnUQ5YhtHX97mZSk3D3vQ_miHDsp15';
const sb=window.supabase.createClient(SB_URL,SB_KEY,{auth:{persistSession:true,autoRefreshToken:true,detectSessionInUrl:true,storageKey:'ae-club'}});
const me=document.currentScript.src;
const ROOT=new URL('../',me).href; // site root of the club pages
const $=s=>document.querySelector(s);
const $$=s=>[...document.querySelectorAll(s)];
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const lang=(document.documentElement.lang||'fa').slice(0,2);
const fa=n=>Number(n).toLocaleString('fa-IR');
const num=(n,l)=>Number(n).toLocaleString(l==='en'?'en-CA':'fa-IR');
// money: amount + currency code -> text
function money(a,cur,l=lang){
  if(a==null)return '';
  if(cur==='IRT')return l==='en'?num(a,'en')+' Toman':num(a,'fa')+' تومان';
  if(cur==='CAD')return l==='en'?'CA$'+num(a,'en'):num(a,'fa')+' دلار کانادا';
  if(cur==='USD')return l==='en'?'US$'+num(a,'en'):num(a,'fa')+' دلار آمریکا';
  return num(a,l)+' '+cur;}
// equivalent in the other currency, rounded (Toman to nearest 100,000; CAD to whole dollars)
function equiv(a,cur,rate){
  if(!rate)return null;
  if(cur==='IRT')return {a:Math.round(a/rate),cur:'CAD'};
  if(cur==='CAD')return {a:Math.round(a*rate/100000)*100000,cur:'IRT'};
  return null;}
// dates: show Persian (solar) and Gregorian
function dFa(d){if(!d)return '';const x=new Date(d+(String(d).length===10?'T12:00:00':''));
  return x.toLocaleDateString('fa-IR-u-ca-persian',{year:'numeric',month:'long',day:'numeric'});}
function dEn(d){if(!d)return '';const x=new Date(d+(String(d).length===10?'T12:00:00':''));
  return x.toLocaleDateString('en-CA',{year:'numeric',month:'short',day:'numeric'});}
function dBoth(d){return d?dFa(d)+' <span class="note ltr">('+dEn(d)+')</span>':'';}
function today(){const t=new Date();return t.getFullYear()+'-'+String(t.getMonth()+1).padStart(2,'0')+'-'+String(t.getDate()).padStart(2,'0');}
const ERR={'Invalid login credentials':'ایمیل یا رمز عبور درست نیست.','Email not confirmed':'ایمیل شما هنوز تأیید نشده است. لینک تأیید را در صندوق ایمیل (و پوشهٔ Spam) باز کنید.',
 'User already registered':'با این ایمیل قبلاً حساب ساخته شده است. از بخش «ورود» وارد شوید.'};
const err=e=>{const m=(e&&e.message)||String(e);if(lang==='en')return m;if(ERR[m])return ERR[m];
 if(/rate limit/i.test(m))return 'تعداد درخواست‌ها زیاد بود. چند دقیقه بعد دوباره امتحان کنید.';
 if(/fetch|network/i.test(m))return 'اتصال برقرار نشد. اینترنت را بررسی کنید و دوباره امتحان کنید.';
 if(/password/i.test(m))return 'رمز عبور باید دست‌کم ۸ حرف باشد.';return 'خطا: '+m;};
// very small sanitizer for admin-written HTML (no scripts, no event handlers, no javascript: links)
function clean(html){
  const d=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html');
  d.querySelectorAll('script,style,iframe,object,embed,form,input,button,link,meta').forEach(n=>n.remove());
  d.querySelectorAll('*').forEach(n=>{[...n.attributes].forEach(a=>{const v=a.value.trim().toLowerCase();
    if(a.name.startsWith('on')||((a.name==='href'||a.name==='src')&&v.startsWith('javascript:')))n.removeAttribute(a.name);});
    if(n.tagName==='A'){n.setAttribute('target','_blank');n.setAttribute('rel','noopener');}});
  return d.body.firstChild.innerHTML;}
const KIND={job_update:'شغل هفته',opportunity:'فرصت کسب‌وکار',report:'گزارش صنعت',case_study:'مطالعهٔ موردی',interview:'مصاحبه',newsletter:'خبرنامه',toolkit:'ابزار و قالب',book:'«کتاب»',session:'جلسهٔ گروهی',executive:'EXECUTIVE'};
const LEVEL={1:'BASIC',2:'PRO',3:'EXECUTIVE'};
async function user(){const {data}=await sb.auth.getSession();return data.session?data.session.user:null;}
async function requireUser(){const u=await user();if(!u){location.href=ROOT+'login/?next='+encodeURIComponent(location.pathname+location.search);return null;}return u;}
async function isAdmin(){const {data}=await sb.rpc('club_is_admin');return data===true;}
async function myLevel(){const {data}=await sb.rpc('club_my_level');return data||0;}
async function settings(){const {data}=await sb.from('club_settings').select('*').eq('id',1).maybeSingle();return data;}
async function signOut(){await sb.auth.signOut();location.href=ROOT+'login/';}
// nav state: show "dashboard" when signed in
async function navState(){const u=await user();$$('[data-auth]').forEach(a=>{a.hidden=(a.dataset.auth==='in')!==!!u;});
  const so=$('#signout');if(so)so.onclick=e=>{e.preventDefault();signOut();};}
window.C={sb,$,$$,esc,fa,num,money,equiv,dFa,dEn,dBoth,today,err,clean,KIND,LEVEL,user,requireUser,isAdmin,myLevel,settings,signOut,navState,ROOT,lang};
document.addEventListener('DOMContentLoaded',navState);
// Motion: reveal on scroll + gentle hero parallax (off when the user prefers reduced motion)
document.addEventListener('DOMContentLoaded',()=>{const rv=$$('.rv');const rm=matchMedia('(prefers-reduced-motion: reduce)').matches;
 if(!('IntersectionObserver' in window)||rm){rv.forEach(e=>e.classList.add('in'));}
 else{const io=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting){e.target.classList.add('in');io.unobserve(e.target);}}),{threshold:.15,rootMargin:'0px 0px -8% 0px'});rv.forEach(e=>io.observe(e));}
 const bg=$('.hero2-bg');if(bg&&!rm){let t=0;addEventListener('scroll',()=>{if(t)return;t=requestAnimationFrame(()=>{t=0;const y=Math.min(scrollY,900);bg.style.transform='translate3d(0,'+(y*.28)+'px,0)';});},{passive:true});}
});
})();
