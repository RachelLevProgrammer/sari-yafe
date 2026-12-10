/* Admin editor for the site. Token is stored encrypted (admin.enc.json) and opened only with the admin code. */
(()=>{
if(window.__openAdmin){window.__openAdmin();return}
const REPO=(()=>{const h=location.hostname;if(h.endsWith('.github.io'))return h.split('.')[0]+'/'+location.pathname.split('/')[1];return window.__ADMIN_REPO||'RachelLevProgrammer/sari-yafe'})();
const BR='main',API='https://api.github.com/repos/'+REPO;
const css=`.adm{position:fixed;inset:0;z-index:100000;background:#f3f6f9;overflow:auto;direction:rtl;font:16px/1.5 Assistant,Rubik,sans-serif;color:#1D1D1B}
.adm *{box-sizing:border-box}.adm .a-top{position:sticky;top:0;z-index:2;background:#fff;border-bottom:1px solid #e1e7ee;padding:14px 22px;display:flex;gap:12px;align-items:center;flex-wrap:wrap}
.adm h1{margin:0;font:900 22px Rubik;flex:1}.adm button{font:700 15px Rubik,sans-serif;border-radius:999px;border:2px solid #1D1D1B;background:#fff;color:#1D1D1B;padding:9px 18px;cursor:pointer}
.adm button.pri{background:#FF5F3F;border-color:#FF5F3F;color:#fff}.adm button.sm{padding:5px 11px;font-size:13px}.adm button.del{border-color:#c0392b;color:#c0392b}
.adm button:disabled{opacity:.5;cursor:wait}.adm .tabsA{display:flex;gap:8px;flex-wrap:wrap;padding:14px 22px 0}.adm .tabsA button[aria-selected=true]{background:#1D1D1B;color:#fff}
.adm .a-body{padding:18px 22px 80px;max-width:980px;margin:0 auto}.adm .a-row{background:#fff;border:1px solid #e1e7ee;border-radius:16px;padding:14px;margin-bottom:12px;display:grid;gap:8px}
.adm input,.adm textarea{width:100%;font:16px Assistant,sans-serif;padding:9px 12px;border:1.5px solid #cfd8e1;border-radius:10px;background:#fff;direction:rtl}.adm textarea{min-height:90px;resize:vertical}
.adm input:focus,.adm textarea:focus{outline:0;border-color:#14B3C4;box-shadow:0 0 0 4px rgba(20,179,196,.2)}.adm label{font-weight:700;font-size:14px;display:block;margin-bottom:3px}
.adm .a-bar{display:flex;gap:8px;align-items:center;flex-wrap:wrap}.adm .a-grow{flex:1}.adm .a-note{color:#565e69;font-size:14px}.adm .a-pop{position:fixed;inset:0;z-index:10;background:rgba(0,0,0,.45);display:grid;place-items:center;padding:20px}.adm .a-popbox{background:#fff;color:#1d1d1b;border-radius:20px;padding:28px 26px 22px;max-width:420px;width:100%;text-align:center;box-shadow:0 30px 60px -20px rgba(0,0,0,.5)}.adm .a-popbox p{font-weight:700;font-size:18px;line-height:1.5;margin:0 0 18px}.adm .a-popbox.a-pok{border-top:6px solid #14b3c4}.adm .a-popbox.a-perr{border-top:6px solid #ff5f3f}.adm .a-msg{padding:12px 16px;border-radius:12px;margin:12px 22px 0;font-weight:700}
.adm .a-ok{background:#dff5e8;color:#14683a}.adm .a-err{background:#fde4e0;color:#a3281a}.adm .a-info{background:#e8f8fa;color:#0b5c68}
.adm .a-login{max-width:380px;margin:12vh auto;background:#fff;padding:28px;border-radius:22px;box-shadow:0 30px 60px -30px rgba(29,29,27,.4);display:grid;gap:14px;text-align:center}
.adm .a-two{display:grid;grid-template-columns:1fr 1fr;gap:8px}@media(max-width:640px){.adm .a-two{grid-template-columns:1fr}}`;
const st=document.createElement('style');st.textContent=css;document.head.appendChild(st);
const h=(t,a={},...k)=>{const e=document.createElement(t);for(const[n,v]of Object.entries(a)){if(n==='class')e.className=v;else if(n.startsWith('on'))e.addEventListener(n.slice(2),v);else if(v!==false&&v!=null)e.setAttribute(n,v===true?'':v)}k.flat().forEach(c=>e.append(c==null?'':c));return e};
const fmt=s=>{s=Math.max(0,Math.floor(s||0));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const b64=u=>Uint8Array.from(atob(u),c=>c.charCodeAt(0));
let TOKEN='',S=null,ORIG=null,PF=new Map(),TAB='songs',root,bodyEl,msgEl;
const gh=async(p,o={})=>{const r=await fetch(API+p,{cache:'no-store',...o,headers:{Authorization:'Bearer '+TOKEN,Accept:'application/vnd.github+json','Content-Type':'application/json',...(o.headers||{})}});if(!r.ok){let d='';try{d=(await r.json()).message||''}catch(_){}const e=new Error('HTTP '+r.status+(d?' '+d:'')+' @'+p.split('?')[0]);e.status=r.status;throw e}return r.status===204?null:r.json()};
const decrypt=async code=>{const j=await (await fetch('admin.enc.json?'+Date.now(),{cache:'no-store'})).json();
  const km=await crypto.subtle.importKey('raw',new TextEncoder().encode(code),'PBKDF2',false,['deriveKey']);
  const key=await crypto.subtle.deriveKey({name:'PBKDF2',salt:b64(j.salt),iterations:j.iter,hash:'SHA-256'},km,{name:'AES-GCM',length:256},false,['decrypt']);
  const pt=await crypto.subtle.decrypt({name:'AES-GCM',iv:b64(j.iv)},key,b64(j.ct));return new TextDecoder().decode(pt)};
const msg=(t,c='info')=>{const o=document.querySelector('.a-pop');if(o)o.remove();
  if(t&&(c==='ok'||c==='err')){msgEl.hidden=true;const p=h('div',{class:'a-pop'},h('div',{class:'a-popbox a-p'+c},h('p',{},t),h('button',{class:'pri',onclick:()=>p.remove()},'אישור')));root.append(p);return}
  msgEl.className='a-msg a-'+c;msgEl.textContent=t;msgEl.hidden=!t};
const uid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6);
const ext=f=>(f.name.match(/\.([a-z0-9]+)$/i)||[,'bin'])[1].toLowerCase();
const mediaDur=(file,tag)=>new Promise(res=>{const m=document.createElement(tag);m.preload='metadata';m.muted=true;m.src=URL.createObjectURL(file);m.onloadedmetadata=()=>res({m,d:m.duration});m.onerror=()=>res({m,d:0})});
const poster=async file=>{const {m,d}=await mediaDur(file,'video');if(!d)return null;await new Promise(r=>{m.onseeked=r;m.currentTime=Math.min(1,d/3)});
  const c=document.createElement('canvas');const sc=Math.min(1,854/m.videoWidth);c.width=m.videoWidth*sc;c.height=m.videoHeight*sc;c.getContext('2d').drawImage(m,0,0,c.width,c.height);
  return new Promise(r=>c.toBlob(r,'image/jpeg',.82))};
const move=(arr,i,d)=>{const j=i+d;if(j<0||j>=arr.length)return;[arr[i],arr[j]]=[arr[j],arr[i]];draw()};
const rowBtns=(arr,i)=>h('div',{class:'a-bar'},h('button',{class:'sm',onclick:()=>move(arr,i,-1)},'↑ למעלה'),h('button',{class:'sm',onclick:()=>move(arr,i,1)},'↓ למטה'),h('span',{class:'a-grow'}),h('button',{class:'sm del',onclick:()=>{if(confirm('למחוק?')){arr.splice(i,1);draw()}}},'מחיקה'));
const F=(label,obj,key,area)=>{const el=h(area?'textarea':'input',{oninput:e=>{obj[key]=e.target.value}});if(!area)el.type='text';el.value=obj[key]||'';return h('div',{},h('label',{},label),el)};
const addFiles=(label,accept,fn,multi=true)=>{const inp=h('input',{type:'file',accept,multiple:multi,hidden:true,onchange:async e=>{const fs=[...e.target.files];e.target.value='';if(!fs.length)return;msg('מעבדת קבצים...');for(const f of fs){try{await fn(f)}catch(x){msg('שגיאה בקובץ: '+f.name,'err');return}}msg('');draw()}});return h('div',{},inp,h('button',{class:'pri',onclick:()=>inp.click()},label))};
const tabs={
 songs:()=>audioTab('songs','שיר'),bm:()=>audioTab('bm','שיר בת מצווה'),
 videos:()=>[...S.videos.map((x,i)=>h('div',{class:'a-row'},h('div',{class:'a-two'},F('שם הסרטון',x,'t'),F('שורת משנה (למשל: קליפ מילים · 3:13)',x,'sub')),F('קישור דרייב לצפייה (אופציונלי)',x,'d'),rowBtns(S.videos,i))),
  addFiles('+ הוספת סרטון','video/*,.mp4,.mov',async f=>{const {d}=await mediaDur(f,'video');const id=uid(),pb=await poster(f);const vp='m/v-'+id+'.'+ext(f);PF.set(vp,f);let pp='m/p1.jpg';if(pb){pp='m/p-'+id+'.jpg';PF.set(pp,pb)}
   S.videos.push({t:f.name.replace(/\.[^.]+$/,''),sub:'קליפ · '+fmt(d),f:vp,p:pp})},false),h('p',{class:'a-note'},'עדיף סרטון קטן (עד כ־15MB) כדי שיעלה ויטען מהר. תמונת השער נלקחת אוטומטית מהסרטון.')],
 docs:()=>[...S.docs.map((x,i)=>h('div',{class:'a-row'},h('div',{class:'a-two'},F('כותרת',x,'t'),F('קטגוריה (למשל: סיפור, שיר)',x,'cat')),F('תיאור קצר',x,'d'),x.pages?h('p',{class:'a-note'},'קובץ מצולם (PDF) – אפשר לשנות כותרת ותיאור או למחוק.'):F('הטקסט המלא (הדביקי כאן)',x,'text',true),rowBtns(S.docs,i))),
  h('button',{class:'pri',onclick:()=>{S.docs.push({t:'',cat:'',d:'',text:''});draw()}},'+ הוספת טקסט')],
 quotes:()=>[...S.quotes.map((x,i)=>h('div',{class:'a-row'},h('div',{class:'a-two'},F('שם הממליצה',x,'n'),F('מוסד / תפקיד (לא חובה)',x,'o')),F('כותרת ההמלצה',x,'h'),F('נוסח ההמלצה',x,'t',true),rowBtns(S.quotes,i))),
  h('button',{class:'pri',onclick:()=>{S.quotes.push({n:'',o:'',h:'',t:''});draw()}},'+ הוספת המלצה')],
 texts:()=>{S.texts=S.texts||{};return [['heroLede','טקסט פתיחה (מתחת לכותרת הראשית)'],['worksIntro','משפט פתיחה ל"להתרשם מקרוב"'],['note','ההערה מתחת (בלי כוכבית, היא נוספת אוטומטית)'],['about1','קצת עלי – פסקה ראשונה'],['about2','קצת עלי – פסקה שנייה']].map(([k,l])=>h('div',{class:'a-row'},F(l,S.texts,k,true)))}
};
function audioTab(key,word){return [...S[key].map((x,i)=>h('div',{class:'a-row'},F('שם ה'+word,x,'t'),F('קישור דרייב לצפייה (אופציונלי)',x,'d'),h('div',{class:'a-note'},'אורך: '+fmt(x.s)+' · קובץ: '+x.f),rowBtns(S[key],i))),
 addFiles('+ הוספת '+word+' (אפשר כמה יחד)','audio/*,.mp3,.m4a,.mp4',async f=>{const {d}=await mediaDur(f,'audio');const p='m/s-'+uid()+'.'+ext(f);PF.set(p,f);S[key].push({t:f.name.replace(/\.[^.]+$/,''),s:Math.round(d||0),f:p})}),h('p',{class:'a-note'},'קבצי MP3 או M4A. אפשר לשנות את השם אחרי ההעלאה. סדר השירים נקבע בכפתורי הלמעלה/למטה.')]}
const names={songs:'שירים',bm:'שירי בת מצווה',videos:'סרטונים',docs:'כתיבה לקריאה',quotes:'המלצות',texts:'טקסטים באתר'};
function draw(){bodyEl.replaceChildren(...tabs[TAB]());tabBar.querySelectorAll('button').forEach(b=>b.setAttribute('aria-selected',b.dataset.t===TAB))}
let tabBar;
const refs=c=>{const s=new Set();c.songs.concat(c.bm).forEach(x=>s.add(x.f));c.videos.forEach(x=>{s.add(x.f);s.add(x.p)});c.docs.forEach(x=>(x.pages||[]).forEach(p=>s.add(p)));return s};
const toB64=f=>new Promise((res,rej)=>{const r=new FileReader();r.onload=()=>res(String(r.result).split(',')[1]);r.onerror=rej;r.readAsDataURL(f)});
async function save(btn){
  for(const x of S.songs.concat(S.bm,S.videos,S.docs))if(!String(x.t||'').trim())return msg('יש פריט בלי שם – נא למלא שם לפני שמירה.','err');
  for(const q of S.quotes)if(!String(q.n||'').trim()||!String(q.t||'').trim())return msg('בהמלצה חייבים שם ונוסח.','err');
  btn.disabled=true;try{
    msg('שומרת ומפרסמת...');
    const now=refs(S);const keep=[...PF.keys()].filter(p=>now.has(p));
    const ref=await gh('/git/ref/heads/'+BR);const sha=ref.object.sha;const cm=await gh('/git/commits/'+sha);
    const entries=[];let n=0;
    for(const p of keep){msg(`מעלה קבצים (${++n}/${keep.length})...`);const bl=await gh('/git/blobs',{method:'POST',body:JSON.stringify({content:await toB64(PF.get(p)),encoding:'base64'})});entries.push({path:p,mode:'100644',type:'blob',sha:bl.sha})}
    entries.push({path:'content.json',mode:'100644',type:'blob',content:JSON.stringify(S,null,1)});
    const ex=new Set(((await gh('/git/trees/'+cm.tree.sha+'?recursive=1')).tree||[]).map(x=>x.path));
    for(const p of refs(ORIG))if(!now.has(p)&&ex.has(p)&&p.startsWith('m/')&&p!=='m/mark.jpg')entries.push({path:p,mode:'100644',type:'blob',sha:null});
    const tr=await gh('/git/trees',{method:'POST',body:JSON.stringify({base_tree:cm.tree.sha,tree:entries})});
    const nc=await gh('/git/commits',{method:'POST',body:JSON.stringify({message:'עדכון תוכן מאזור הניהול',tree:tr.sha,parents:[sha]})});
    await gh('/git/refs/heads/'+BR,{method:'PATCH',body:JSON.stringify({sha:nc.sha})});
    ORIG=JSON.parse(JSON.stringify(S));PF=new Map(PF);keep.forEach(p=>PF.delete(p));
    msg('✔ נשמר! האתר יתעדכן בעוד דקה–שתיים. אחרי זה כדאי לרענן את האתר (Ctrl+Shift+R).','ok');
  }catch(e){msg(e.status===401||e.status===403?'אין הרשאה לשמור (ההרשאה פגה או לא תקינה). יש לפנות לרחל לב.':'השמירה נכשלה, נסי שוב. אם זה חוזר – צלמי לרחל את ההודעה: ('+(e.message||'')+')','err')}
  btn.disabled=false}
function editor(){root.replaceChildren();
  const sv=h('button',{class:'pri',onclick:()=>save(sv)},'שמירה ופרסום');
  msgEl=h('div',{class:'a-msg a-info',hidden:true});
  tabBar=h('div',{class:'tabsA'},Object.entries(names).map(([k,v])=>h('button',{'data-t':k,onclick:()=>{TAB=k;draw()}},v)));
  bodyEl=h('div',{class:'a-body'});
  root.append(h('div',{class:'a-top'},h('h1',{},'ניהול האתר'),sv,h('button',{onclick:()=>{if(PF.size&&!confirm('יש שינויים שלא נשמרו. לצאת?'))return;root.remove();window.__admRoot=null}},'יציאה')),msgEl,tabBar,bodyEl);draw()}
function login(){root.replaceChildren();
  const inp=h('input',{type:'password',placeholder:'קוד מנהל',autocomplete:'off'});const m=h('div',{class:'a-note'});
  const go=async()=>{m.textContent='בודקת...';try{TOKEN=await decrypt(inp.value.trim());}catch(e){m.textContent=e.name==='OperationError'?'הקוד שגוי':'הניהול עדיין לא הופעל באתר.';return}
   try{const r=await fetch(API+'/contents/content.json?ref='+BR,{headers:{Authorization:'Bearer '+TOKEN,Accept:'application/vnd.github.raw+json'},cache:'no-store'});if(!r.ok)throw 0;S=await r.json()}catch(e){m.textContent='לא הצלחתי לטעון את תוכן האתר. נסי שוב.';return}
   ORIG=JSON.parse(JSON.stringify(S));editor()};
  inp.addEventListener('keydown',e=>{if(e.key==='Enter')go()});
  root.append(h('div',{class:'a-login'},h('h1',{},'כניסת מנהל'),h('p',{class:'a-note'},'הקלידי את קוד הניהול'),inp,h('button',{class:'pri',onclick:go},'כניסה'),m,h('button',{class:'sm',onclick:()=>root.remove()},'חזרה לאתר')));setTimeout(()=>inp.focus(),50)}
window.__openAdmin=()=>{if(root&&root.isConnected)return;root=h('div',{class:'adm',role:'dialog','aria-modal':'true'});document.body.append(root);login()};
window.__openAdmin();
})();
