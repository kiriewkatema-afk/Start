/* Shelfff 2.0 */
import{initializeApp}from"https://www.gstatic.com/firebasejs/13.5.1/firebase-app.js";
import{getAuth,onAuthStateChanged,signInWithEmailAndPassword,signOut,signInAnonymously,initializeAuth,inMemoryPersistence,createUserWithEmailAndPassword,sendPasswordResetEmail}from"https://www.gstatic.com/firebasejs/13.5.1/firebase-auth.js";
import{initializeFirestore,persistentLocalCache,persistentMultipleTabManager,collection,doc,setDoc,deleteDoc,onSnapshot,arrayUnion,arrayRemove,writeBatch,query,orderBy,limit,getDocs,getDoc,where,increment,getCountFromServer,getAggregateFromServer,sum as fsSum,count as fsCount}from"https://www.gstatic.com/firebasejs/13.5.1/firebase-firestore.js";
const app=initializeApp({apiKey:"AIzaSyCXXYa8bh7b0skg_KWKt3h6679zFoMmT10",authDomain:"sclad-aebf3.firebaseapp.com",projectId:"sclad-aebf3",storageBucket:"sclad-aebf3.firebasestorage.app",messagingSenderId:"41738664834",appId:"1:41738664834:web:0f0673da7b134ed0852d9b"});
/* App Check: вставте ключ сайту reCAPTCHA v3 з консолі Firebase → App Check. Порожній рядок — App Check вимкнено */
const APPCHECK_KEY="";
if(APPCHECK_KEY){try{const ac=await import("https://www.gstatic.com/firebasejs/13.5.1/firebase-app-check.js");ac.initializeAppCheck(app,{provider:new ac.ReCaptchaV3Provider(APPCHECK_KEY),isTokenAutoRefreshEnabled:true})}catch(e){console.error("App Check",e)}}
const auth=getAuth(app),db=initializeFirestore(app,{localCache:persistentLocalCache({tabManager:persistentMultipleTabManager()})});
const $=s=>document.querySelector(s);
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
const SEED=[
["2","Сорбент","Capto Butyl","","Бутиль Simax 5 Л","На консервації",3.5,"Л","2026-03-31",""],
["2","Сорбент","Capto Butyl","","Тара від виробника","Новий",1,"Л","","2027-12-31"],
["2","Сорбент","Capto Butyl","","Тара від виробника","Новий",1,"Л","","2027-12-31"],
["2","Сорбент","Capto Butyl","","Тара від виробника","Новий",5,"Л","","2024-05-31"],
["2","Сорбент","Eshmuno Q","","Тара від виробника","Новий",0.5,"Л","",""],
["2","Сорбент","Eshmuno Q","","Тара від виробника","Новий",0.5,"Л","",""],
["2","Сорбент","Eshmuno Q","","Тара від виробника","Новий",0.5,"Л","",""],
["2","Сорбент","Eshmuno Q","","Тара від виробника","Новий",0.5,"Л","",""],
["2","Сорбент","Daisogel SP-300-10-ODS-RPS","","Бутиль Simax 1 Л","Цикл 1/ стан нижчій середнього",0.8,"Л","2025-12-18",""],
["2","Сорбент","Daisogel SP-300-10-ODS-RPS","","Бутиль Simax 1 Л","Цикл 3/ стан нижчій середнього",0.9,"Л","2025-12-18",""],
["2","Сорбент","Daisogel SP-300-10-ODS-RPS","260204АК","Тара від виробника","Новий",0.73,"Кг","",""],
["2","Сертифікат","Daisogel SP-300-10-ODS-RPS","260204АК","від виробника","Новий",null,"","",""],
["2","Робочий Розчин","Ацетонітрил 31%","","Бутиль Simax 2 Л","Новий",1.55,"Л","",""],
["2","Концентрат","ІПС-100","","Бутиль Simax 1 Л","Новий",1,"Л","",""]];
function seed(){return{rows:SEED.map((a,i)=>({id:"s"+(i+1),ord:i+1,shelf:a[0],type:a[1],name:a[2],lot:a[3],pack:a[4],status:a[5],qty:a[6],unit:a[7],made:a[8],exp:a[9]})),
lists:{shelves:["1","2","3","Ніша"],types:["Сорбент","Сертифікат","Робочий Розчин","Концентрат"],packs:["Бутиль Simax 1 Л","Бутиль Simax 2 Л","Бутиль Simax 5 Л","Тара від виробника","від виробника"],statuses:["Новий","На консервації","Цикл 1/ стан нижчій середнього","Цикл 3/ стан нижчій середнього"],units:["Л","мл","Кг","г","шт"]}}}
let RO=false;
let S={rooms:[],rows:[],lists:{shelves:[],types:[],packs:[],statuses:[],units:[],secs:["A","B","C","D"]}},foc=null,pend=false;
const nid=()=>Date.now().toString(36)+Math.random().toString(36).slice(2,6),rc=id=>doc(db,"rows",id),lc=()=>doc(db,"meta","lists"),W=p=>{p.catch(e=>console.error(e))};
/* Журнал змін */
const FL={bc:"Штрихкод",name:"Назва",lot:"Номер серії",pack:"Тара",status:"Статус",qty:"Кількість",unit:"Одиниця",made:"Дата консервування",exp:"Зберігати до",type:"Тип",shelf:"Полиця",eq:"Для обладнання",sec:"Секція"};
const me=()=>{const u=auth.currentUser;return u&&(u.email||u.uid)||"?"};
let LL=null;
function lg(a,r,o={}){const e={t:Date.now(),u:me(),a,id:r&&r.id||"",n:r&&r.name||"",rm:r?(r.room||"r1"):CR,sh:r&&r.shelf||"",sec:r&&r.sec||"",...o};
if(a=="qty"&&LL&&LL.id==e.id&&LL.u==e.u&&e.t-LL.t<60000){LL.t=e.t;LL.to=e.to;W(setDoc(doc(db,"log",LL.key),{t:e.t,to:e.to},{merge:true}));return}
const key=nid();W(setDoc(doc(db,"log",key),e));LL=a=="qty"?{...e,key}:null}
const lgF=(r,f,fr,to)=>{if((fr??"")===(to??""))return;lg(f=="qty"?"qty":"edit",r,{f,fr:fr??"",to:to??"",un:r.unit||""})};
let CR="r1",SC="r";try{CR=localStorage.getItem("sklad-room")||"r1";SC=localStorage.getItem("sklad-sc")=="a"?"a":"r"}catch(e){}
const rm=r=>r.room||"r1";
let F={q:"",t:"",s:"",e:""},A=null,C=new Set();try{C=new Set(JSON.parse(localStorage.getItem("sklad-c")||"[]"))}catch(e){}
const svc=()=>{try{localStorage.setItem("sklad-c",JSON.stringify([...C]))}catch(e){}};
const M={shelf:"shelves",type:"types",pack:"packs",status:"statuses",unit:"units",sec:"secs"},EDIT=new Set(["type","pack","status","unit","sec"]);
const byId=id=>S.rows.find(r=>r.id==id);
const shL=s=>/^\d+$/.test(s)?"Полиця "+s:s;
const locC=(sh,sec)=>{sh=String(sh||"");return sec?(/^\d+$/.test(sh)?sh+sec:sh+"-"+sec):sh};
const loc=r=>locC(r.shelf,r.sec);
const fd=v=>v?String(v).replace(/[^0-9-]/g,"").split("-").reverse().join("."):"н/в";
const fq=q=>q==null||q===""?"":String(Math.round(+q*1000)/1000).replace(".",",");
const dISO=(d=new Date())=>`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`;let T=dISO(),SOOND=90,T90=dISO(new Date(Date.now()+90*864e5));
function setSoon(d){d=Math.round(+d)||90;if(d==SOOND)return false;SOOND=d;T90=dISO(new Date(Date.now()+SOOND*864e5));return true}
const ex=r=>!r.exp?"":r.exp<T?"bad":r.exp<=T90?"soon":"";
const isEq=t=>/матер|обладн|оборуд|прилад|equip/i.test(t||"");
const stem=w=>w.length>4?w.replace(/(ами|ями|ах|ях|ам|ям|ів|ов|ом|ем|ей|ою|ею|ий|ій|ого|а|я|у|ю|і|и|ы|е|о)$/,""):w;
const words=s=>String(s||"").toLowerCase().replace(/[^\p{L}\p{N}]+/gu," ").trim().split(" ").filter(Boolean).map(stem);
const forEq=q=>{const m=q.match(/^(для|for)\s+(.+)$/i);return m?words(m[2]):null};
const eqHit=(r,qs)=>{if(!r.eq)return false;const ws=words(r.eq);return qs.every(q=>ws.some(w=>w.includes(q)||q.includes(w)&&w.length>=3))};
const sc=s=>{const c=(S.lists.scol||{})[s];if(c)return c;return /^нов/i.test(s)?"ok":/консерв/i.test(s)?"in":"wa"};
const vis=r=>{const q=F.q.trim().toLowerCase(),fe=q&&forEq(q);return(SC=="a"||rm(r)==CR)&&(!F.t||r.type==F.t)&&(!F.s||r.status==F.s)&&(!F.e||(F.e=="dup"?DUP.has(r.id):F.e=="low"?isLow(r):ex(r)==F.e))&&(!q||(fe?eqHit(r,fe):[r.name,r.lot,r.pack,r.type,r.status,r.eq,r.sec?loc(r):""].join(" ").toLowerCase().includes(q)||eqHit(r,words(q))))};
function pk(r,f,txt,c){const e=!txt||txt=="н/в";return`<button class="pk ${c||""}" data-pk="${f}" data-id="${r.id}">${e?'<span class="mut">н/в</span>':esc(txt)}</button>`}
const SV=b=>`<svg class="ic" viewBox="0 0 32 32" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${b}</svg>`;
const IC=[
SV(`<rect x="9.5" y="3.5" width="13" height="5" rx="1.6"/><path d="M11 8.5v1.4C8 11 6.5 12.9 6.5 15.4V25a3 3 0 0 0 3 3h13a3 3 0 0 0 3-3v-9.6c0-2.5-1.5-4.4-4.5-5.5V8.5"/><g fill="currentColor" stroke="none"><circle cx="16" cy="15.8" r="1.6"/><circle cx="12.6" cy="20" r="1.6"/><circle cx="19.4" cy="20" r="1.6"/><circle cx="10.2" cy="24.2" r="1.6"/><circle cx="16" cy="24.2" r="1.6"/><circle cx="21.8" cy="24.2" r="1.6"/></g>`),
SV(`<path d="M22 29H9.5A2.5 2.5 0 0 1 7 26.5v-21A2.5 2.5 0 0 1 9.5 3H19l6 6v6"/><path d="M19 3v4.5A1.5 1.5 0 0 0 20.5 9H25"/><path d="M11 12h5M11 16h8"/><circle cx="21" cy="22.5" r="3.8"/><path d="M18.6 26l-1.1 4 3.5-1.8 3.5 1.8-1.1-4"/>`),
SV(`<path d="M12.5 3.5h7M13.5 3.5v8L6.9 23.8A3 3 0 0 0 9.5 28.3h13a3 3 0 0 0 2.6-4.5L18.5 11.5v-8"/><path fill="currentColor" fill-opacity=".28" stroke="none" d="M9.3 19.6c2.3-1.3 4.6-1.1 6.7 0s4.3 1.2 6.9 0l2.4 4.4a1.6 1.6 0 0 1-1.4 2.4H9.6a1.6 1.6 0 0 1-1.4-2.4z"/>`),
SV(`<rect x="11" y="3.5" width="10" height="4.5" rx="1.5"/><path d="M12.5 8v2.2C9.8 11.2 8 13 8 15.4V25a3 3 0 0 0 3 3h10a3 3 0 0 0 3-3v-9.6c0-2.4-1.8-4.2-4.5-5.2V8"/><path fill="currentColor" stroke="none" d="M16 14.8c2.3 3.1 3.7 4.9 3.7 7.1a3.7 3.7 0 0 1-7.4 0c0-2.2 1.4-4 3.7-7.1z"/>`),
SV(`<path d="M16 3.5L27 9v14L16 28.5 5 23V9z"/><path d="M5 9l11 5.5L27 9M16 14.5v14M10.5 6.3l11 5.4"/><path fill="currentColor" fill-opacity=".2" stroke="none" d="M16 4.6L25.2 9 16 13.5 6.8 9z"/>`),
SV(`<rect x="4" y="12" width="24" height="14" rx="3"/><rect x="13" y="4" width="6" height="8" rx="1.3"/><rect x="8" y="15.5" width="16" height="4.5" rx="1"/><g fill="currentColor" stroke="none"><circle cx="10.5" cy="23" r="1.2"/><circle cx="15" cy="23" r="1.2"/><circle cx="19.5" cy="23" r="1.2"/></g><path d="M8 26v2M24 26v2"/>`)];
const TIM=[[/сорбент|sorbent/i,0],[/сертиф/i,1],[/концентрат/i,3],[/розчин|раствор/i,2],[/матер/i,4],[/обладн|оборуд|прилад/i,5]];
const tk=t=>{const m=TIM.find(x=>x[0].test(t||""));return m?m[1]:-1},tcl=t=>{const c=(S.lists.tcol||{})[t];if(c!=null&&c!=="")return"t"+c;const k=tk(t);return k<0?"t9":"t"+k};
function tIcon(t,c){const k=tk(t);return`<span class="ti ${tcl(t)}${k<0?" ti0":""} ${c||""}" aria-hidden="true">${k<0?esc(((t||"?").trim().charAt(0)||"?").toUpperCase()):IC[k]}</span>`}
const miniIc=v=>{const k=tk(v);return k<0?"":`<span class="mi ${"t"+k}">${IC[k]}</span>`};
function tpk(r){const e=isEq(r.type)&&r.eq,k=tk(r.type);return pk(r,"type",r.type,"tp "+tcl(r.type)+(e?" eqt":"")).replace(/^<button /,e?`<button title="Для: ${esc(r.eq)}" `:"<button ").replace(/(<button[^>]*>)/,"$1"+(k>=0?IC[k]:""))}
function secB(r,c){return`<button class="pk secp${r.sec?" on":""}${c?" "+c:""}" data-pk="sec" data-id="${r.id}" title="Секція на полиці">${r.sec?esc(loc(r)):'<span class="mut">секція</span>'}</button>`}
function row(r){const c=[r.id==A?"on":"",DUP.has(r.id)?"dupr":"",GCH.has(r.id)?"gc":"",GCL.has(r.id)?"gcl":""].join(" ").trim();return`<tr data-id="${r.id}" data-sh="${esc(r.shelf)}" data-rm="${esc(rm(r))}"${c?` class="${c}"`:""}><td class="lc2">${pk(r,"shelf",shL(r.shelf))}${secB(r)}</td><td class="tc">${tpk(r)}</td>
<td><input data-f="name" list="names" value="${esc(r.name)}" placeholder="Назва" style="min-width:190px"></td>
<td><input data-f="lot" value="${esc(r.lot)}" placeholder="н/в"></td><td>${pk(r,"pack",r.pack)}</td>
<td>${pk(r,"status",r.status,sc(r.status))}</td>
<td class="q"><input data-f="qty" inputmode="decimal" value="${fq(r.qty)}" placeholder="н/в"> ${pk(r,"unit",r.unit)}</td>
<td>${pk(r,"made",fd(r.made))}</td><td class="${ex(r)}">${pk(r,"exp",fd(r.exp))}</td>
<td class="act">${dupB(r)}<button data-dup title="Дублювати">⧉</button><button data-del title="Видалити">✕</button></td></tr>`}
const shOfRoom=id=>id==CR?S.lists.shelves:((S.rooms.find(x=>x.id==id)||{}).shelves||[]);
const scopeRooms=()=>SC=="a"?S.rooms.map(r=>r.id):[CR];
const roomName=id=>(S.rooms.find(x=>x.id==id)||{}).name||"Кімната";
/* Групування однакових позицій */
let GX=new Set();try{GX=new Set(JSON.parse(localStorage.getItem("sklad-g")||"[]"))}catch(e){}
const svg_=()=>{try{localStorage.setItem("sklad-g",JSON.stringify([...GX].slice(-300)))}catch(e){}};
const GCH=new Set(),GCL=new Set();
const gKey=r=>{const n=(r.name||"").trim().toLowerCase();return n?[rm(r),r.shelf,(r.type||"").toLowerCase(),n].join("|"):""};
function gSum(L){const u=new Map();for(const r of L)if(r.qty!=null&&!isNaN(+r.qty)){const k=r.unit||"";u.set(k,Math.round(((u.get(k)||0)+ +r.qty)*1000)/1000)}
return[...u].map(([k,v])=>fq(v)+(k?" "+esc(k):"")).join(" + ")}
function gStat(L){const m=new Map();for(const r of L)if(r.status)m.set(r.status,(m.get(r.status)||0)+1);
return[...m].map(([k,v])=>`<span class="gst ${sc(k)}" title="${esc(k)}"><i></i>${v}</span>`).join("")}
function gExp(L){const e=L.map(r=>r.exp).filter(Boolean).sort()[0];if(!e)return"";const b=L.filter(r=>ex(r)=="bad").length,c=e<T?"bad":e<=T90?"soon":"";
return`<span class="ex ${c}">${b?`прострочено ${b}`:"найближче до "+fd(e)}</span>`}
function gDup(L){const n=L.filter(r=>DUP.has(r.id)).length;return n?`<span class="dupb" title="${n} поз. у цій групі повністю збігаються">⚠ Дублі: ${n}</span>`:""}
function grpHead(k,L,open){const r=L[0],secs=[...new Set(L.filter(x=>x.sec).map(loc))].join(", "),tot=gSum(L),a=`data-sh="${esc(r.shelf)}" data-rm="${esc(rm(r))}"`;
if(isM())return`<tr class="gr${open?" open":""}" ${a}><td colspan="10"><button class="gcard ${tcl(r.type)}" data-gt="${esc(k)}" aria-expanded="${open}">
<span class="c1">${tIcon(r.type)}<span class="cm"><b class="cn">${esc(r.name)}<span class="gx">× ${L.length}</span></b><span class="c2 mut">${[r.type,tot?"разом "+tot:"",secs].filter(Boolean).join(" · ")}</span></span><span class="gch">▾</span></span>
<span class="c3"><span class="gsts">${gStat(L)}</span>${gExp(L)}${gDup(L)}</span></button></td></tr>`;
return`<tr class="gr${open?" open":""}" ${a}><td colspan="10"><button class="grb" data-gt="${esc(k)}" aria-expanded="${open}"><span class="gch">▾</span>${tIcon(r.type,"sm")}<b>${esc(r.name)}</b><span class="gx">× ${L.length}</span>${tot?`<span class="gt">Разом ${tot}</span>`:""}${secs?`<span class="mut">${esc(secs)}</span>`:""}<span class="gsts">${gStat(L)}</span>${gExp(L)}${gDup(L)}</button></td></tr>`}
const SHM=new Set(),SLIM=60;let GMORE=0;
function grpHtml(rs,lim){GMORE=0;const by=new Map();for(const r of rs){const k=gKey(r);if(!k)continue;if(!by.has(k))by.set(k,[]);by.get(k).push(r)}
const done=new Set(),one=isM()?cardRow:row;let h="",n=0,shown=0;
for(const r of rs){const k=gKey(r),L=k&&by.get(k);if(lim&&n>=lim&&!(k&&done.has(k))){GMORE=rs.length-shown;break}if(!L||L.length<2){h+=one(r);n++;shown++;continue}if(done.has(k))continue;done.add(k);n++;shown+=L.length;
const open=GX.has(k)||!!F.q.trim()||F.e=="dup";h+=grpHead(k,L,open);if(open){L.forEach((x,i)=>{GCH.add(x.id);if(i==L.length-1)GCL.add(x.id)});h+=L.map(one).join("")}}
return h}
/* Повні дублікати */
const DUP=new Map();let DUPN=null,dupQuiet=0;
const dKey=r=>JSON.stringify([rm(r),r.shelf||"",r.sec||"",r.type||"",(r.name||"").trim(),(r.lot||"").trim(),r.pack||"",r.status||"",r.qty??null,r.unit||"",r.made||"",r.exp||"",(r.eq||"").trim()]);
function dupScan(){DUP.clear();const by=new Map();for(const r of S.rows){if(!(r.name||"").trim())continue;const k=dKey(r);if(!by.has(k))by.set(k,[]);by.get(k).push(r.id)}
for(const L of by.values())if(L.length>1)L.forEach(id=>DUP.set(id,L.length));
if(!S.rows.length){DUPN=null;return}const n=DUP.size;if(DUPN!=null&&n>DUPN&&Date.now()>dupQuiet)toast("⚠ З’явився повний дубль: позиція збігається з іншою на 100%");DUPN=n}
const dupB=(r,c)=>DUP.has(r.id)?`<span class="dupb${c?" "+c:""}" title="Ця позиція на 100% збігається ще з ${DUP.get(r.id)-1} поз. Змініть кількість, серію чи дату, або видаліть зайву.">⚠ Дубль</span>`:"";
/* Порядок карток на полиці: спершу за секціями послідовно (A, B, C…), без секції в кінці; усередині секції порядок додавання */
function secCmp(x,y){const a=x.sec||"",b=y.sec||"";if(a==b)return 0;if(!a)return 1;if(!b)return -1;return a.localeCompare(b,"uk",{numeric:true})}
function render(){GCH.clear();GCL.clear();dupScan();const filt=F.q||F.t||F.s||F.e,all=SC=="a";let h="";if(GO){const g=byId(GO);if(g){SHM.add(rm(g)+"|"+g.shelf);if(gKey(g)){GX.add(gKey(g));svg_()}}}
for(const rid of scopeRooms()){let rh="",rn=0;
for(const sh of shOfRoom(rid)){const rs=S.rows.filter(r=>rm(r)==rid&&r.shelf==sh&&vis(r)).sort(secCmp);rn+=rs.length;if(filt&&!rs.length)continue;
const cl_=C.has(rid+"|"+sh)&&!filt,a=`data-sh="${esc(sh)}" data-rm="${esc(rid)}"`;
rh+=`<tr class="sh" ${a}><td colspan="10"><div class="shh"><button class="tg" data-tg="${esc(sh)}" data-rm="${esc(rid)}" aria-expanded="${!cl_}"><span class="ch${cl_?" c":""}">▾</span> ${esc(shL(sh))}</button><span class="mut">${rs.length} поз.</span><button class="add" data-add="${esc(sh)}" data-rm="${esc(rid)}">+ Додати позицію</button><button class="shx" data-shm="${esc(sh)}" data-rm="${esc(rid)}" aria-label="Дії з полицею" title="Дії з полицею">⋯</button></div></td></tr>`;
if(!cl_){const mk=rid+"|"+sh;rh+=rs.length?grpHtml(rs,SHM.has(mk)?0:SLIM)+(GMORE?`<tr ${a}><td colspan="10" class="more"><button class="btn" data-more="${esc(mk)}">Показати ще ${GMORE} поз.</button></td></tr>`:""):`<tr ${a}><td colspan="10" class="empty">Порожньо. Додайте першу позицію на цю полицю.</td></tr>`}}
if(all){if(filt&&!rn)continue;h+=`<tr class="rh"><td colspan="10"><div class="shh"><b>${esc(roomName(rid))}</b><span class="mut">${rn} поз.</span>${rid==CR?'<span class="rcur">відкрита</span>':`<button class="add" data-go="${esc(rid)}">Відкрити кімнату</button>`}</div></td></tr>`}
h+=rh}
if(filt&&!h)h=`<tr><td colspan="10" class="nf">Нічого не знайдено${all?" в жодній кімнаті.":` у кімнаті «${esc(roomName(CR))}». <button data-sc="a">Шукати в усіх кімнатах</button>`}</td></tr>`;
const ks=scopeRooms().flatMap(id=>shOfRoom(id).map(s=>id+"|"+s));
$("#tga").textContent=ks.length&&ks.every(k=>C.has(k))?"Розгорнути все":"Згорнути все";$("#tb").innerHTML=h;fillSheet();fill();stats();dl();dgMark();if(RO)document.querySelectorAll("#tb input,#sh input").forEach(i=>i.readOnly=true);requestAnimationFrame(goNew);if(foc){const el=document.querySelector(`tr[data-id="${foc}"] input`);if(el){el.focus();foc=null}}}
function fill(){$("#ft").innerHTML='<option value="">Усі типи</option>'+S.lists.types.map(v=>`<option>${esc(v)}</option>`).join("");$("#ft").value=F.t;
$("#fs").innerHTML='<option value="">Усі статуси</option>'+S.lists.statuses.map(v=>`<option>${esc(v)}</option>`).join("");$("#fs").value=F.s}
let DLK="",DLE="";function dl(){const nn=[...new Set(S.rows.map(r=>r.name).filter(Boolean))],kk=nn.join("\u0001");if(kk!=DLK){DLK=kk;$("#names").innerHTML=nn.map(v=>`<option value="${esc(v)}">`).join("")}
const ee=[...new Set(S.rows.filter(r=>isEq(r.type)).map(r=>(r.eq||"").trim()).filter(Boolean))],ek=ee.join("\u0001");if(ek!=DLE){DLE=ek;$("#eqs").innerHTML=ee.map(v=>`<option value="${esc(v)}">`).join("")}}
function stats(){const RR=S.rows.filter(r=>SC=="a"||rm(r)==CR),n=RR.length,b=RR.filter(r=>ex(r)=="bad").length,s=RR.filter(r=>ex(r)=="soon").length,dd=RR.filter(r=>DUP.has(r.id)).length;
const ch=(k,c,t,v)=>(v||F.e==k)?`<button class="chip ${c}${F.e==k?" on":""}" data-ex="${k}" aria-pressed="${F.e==k}">${t} <b>${v}</b></button>`:"";
$("#st").innerHTML=`<span class="chip">Усього позицій <b>${n}</b></span>`+ch("bad","bad","Прострочено",b)+ch("soon","soon",`Закінчується за ${SOOND} дн.`,s)+ch("low","soon","Низький залишок",F.e=="low"?RR.filter(isLow).length:0)+ch("dup","dupc","⚠ Повні дублікати",dd);renderAF()}
const P=$("#pop"),RMN=$("#rmenu");let pcb=null,pedf=null,peq=null;const closeRm=()=>{RMN.hidden=true};
function pop(a,o){const rc=a.getBoundingClientRect(),f=o.fmt||(x=>x);
P.innerHTML=o.date?`<div class="dr"><input id="pt" inputmode="numeric" maxlength="10" autocomplete="off" placeholder="дд.мм.рррр" value="${o.cur?fd(o.cur):""}"><button class="pb s" id="pok">OK</button></div><div id="pdx"></div><div class="dh">або оберіть у календарі</div><input type="date" id="pd" value="${o.cur||""}"><button class="po" data-v="" style="margin-top:6px">н/в (без дати)</button>`
:o.opts.map(v=>`<div class="pr"><button class="po${v==o.cur?" on":""}" data-v="${esc(v)}">${o.ico?miniIc(v):""}${esc(f(v))}</button>${o.ed&&v?`<button class="pe" data-e="${esc(v)}" aria-label="Редагувати">✎</button>`:""}</div>`).join("")+`<div class="pa"><input id="pn" placeholder="${esc(o.ph||"Нове значення…")}"><button id="pg" aria-label="Додати">+</button></div>`+(o.eq?`<div class="pq"><div class="dh">Для обладнання</div><div class="dr"><input id="pq" list="eqs" autocomplete="off" placeholder="Напр. хроматограф" value="${esc(o.eq.v)}"><button class="pb s" id="pqok" aria-label="Зберегти">✓</button></div></div>`:"");
P.hidden=false;pcb=o.pick;pedf=o.ed||null;peq=o.eq?o.eq.id:null;
P.style.left=Math.max(8,Math.min(rc.left+scrollX,innerWidth-P.offsetWidth-8))+"px";P.style.top=((rc.bottom+P.offsetHeight>innerHeight-8&&rc.top>P.offsetHeight?rc.top-P.offsetHeight-4:rc.bottom+4)+scrollY)+"px";if(o.date&&matchMedia("(hover:hover)").matches)$("#pt").focus({preventScroll:true});if(o.eq&&o.eq.focus)$("#pq").focus({preventScroll:true})}
const cl=()=>{P.hidden=true;pcb=null;peq=null};
function eqOk(){const i=$("#pq"),id=peq;if(!i||!id)return;const v=i.value.trim();cl();const r0=byId(id);if(r0)lgF(r0,"eq",r0.eq,v);W(setDoc(rc(id),{eq:v},{merge:true}))}
function addNew(){const i=$("#pn"),v=i&&i.value.trim();if(v){const c=pcb;cl();c(v)}}
P.addEventListener("keydown",e=>{if(e.key!="Enter")return;const i=e.target;if(i.id=="pn")addNew();else if(i.id=="pq")eqOk();else if(i.id=="pt")dateOk();else if(i.classList&&i.classList.contains("pi"))i.closest(".pr").querySelector("[data-sv]").click()});
P.addEventListener("change",e=>{if(e.target.id=="pd"){const c=pcb;cl();c(e.target.value)}});
document.addEventListener("keydown",e=>{if(e.key=="Escape"){if(!P.hidden)cl();else if(!RMN.hidden)closeRm();else if(!SPW.hidden)closeSup();else shClose()}});
function dateOk(){const v=$("#pt").value.trim();let iso="";if(v){const m=v.match(/^(\d\d)\.(\d\d)\.(\d{4})$/),d=m&&new Date(+m[3],+m[2]-1,+m[1]);
if(!m||d.getDate()!=+m[1]||d.getMonth()!=+m[2]-1||+m[3]<1900){$("#pdx").textContent="Невірна дата. Формат: дд.мм.рррр";return}iso=m[3]+"-"+m[2]+"-"+m[1]}
const c=pcb;cl();c(iso)}
P.addEventListener("input",e=>{if(e.target.id!="pt")return;const d=e.target.value.replace(/\D/g,"").slice(0,8);
e.target.value=d.length>4?d.slice(0,2)+"."+d.slice(2,4)+"."+d.slice(4):d.length>2?d.slice(0,2)+"."+d.slice(2):d;$("#pdx").textContent=""});
function renOpt(f,old,nv){if(RO)return;const k=M[f],L=S.lists[k],i=L.indexOf(old);if(!nv||nv==old||i<0)return;
const n2=L.includes(nv)?L.filter(x=>x!=old):L.map(x=>x==old?nv:x),b=writeBatch(db);b.set(lc(),{[k]:n2},{merge:true});
S.rows.forEach(r=>{if(r[f]==old)b.set(rc(r.id),{[f]:nv},{merge:true})});if(f=="type"&&F.t==old)F.t=nv;if(f=="status"&&F.s==old)F.s=nv;W(b.commit());lg("rename",null,{f,fr:old,to:nv,cnt:S.rows.filter(r=>r[f]==old).length})}
function delOpt(f,old){const k=M[f];W(setDoc(lc(),{[k]:S.lists[k].filter(x=>x!=old)},{merge:true}))}
const cnt=id=>S.rows.filter(r=>rm(r)==id).length;
function roomsHtml(){if(RO)return S.rooms.map(r=>`<div class="pr"><button class="po${r.id==CR?" on":""}" data-rs="${r.id}">${esc(r.name)}<span class="mut">${cnt(r.id)} поз.</span></button></div>`).join("");return S.rooms.map(r=>`<div class="pr"><button class="po${r.id==CR?" on":""}" data-rs="${r.id}">${esc(r.name)}<span class="mut">${cnt(r.id)} поз.</span></button><button class="pe" data-re="${r.id}" aria-label="Редагувати">✎</button></div>`).join("")+`<div class="pa"><input id="rn" placeholder="Нова кімната…" autocomplete="off"><button id="rg" aria-label="Додати кімнату">+</button></div>`}
function openRm(a){RMN.innerHTML=roomsHtml();RMN.hidden=false;const rc=a.getBoundingClientRect();
RMN.style.left=Math.max(8,Math.min(rc.left+scrollX,innerWidth-RMN.offsetWidth-8))+"px";RMN.style.top=((rc.bottom+RMN.offsetHeight>innerHeight-8&&rc.top>RMN.offsetHeight?rc.top-RMN.offsetHeight-4:rc.bottom+4)+scrollY)+"px"}
function refRm(){if(!$("#home").hidden)homeR();if(!RMN.hidden&&!RMN.querySelector(".ed,.rcf"))RMN.innerHTML=roomsHtml()}
function syncSh(){const r=S.rooms.find(x=>x.id==CR);S.lists.shelves=r&&r.shelves||[];$("#rmn").textContent=r?r.name:"Кімната"}
/* Видалення полиць */
function placeP(a){const rc=a.getBoundingClientRect();P.style.left=Math.max(8,Math.min(rc.left+scrollX,innerWidth-P.offsetWidth-8))+"px";P.style.top=((rc.bottom+P.offsetHeight>innerHeight-8&&rc.top>P.offsetHeight?rc.top-P.offsetHeight-4:rc.bottom+4)+scrollY)+"px"}
function shMenu(a){if(RO)return;const rid=a.dataset.rm||CR,sh=a.dataset.shm,n=S.rows.filter(r=>rm(r)==rid&&r.shelf==sh).length,oth=shOfRoom(rid).filter(x=>x!=sh);
P.innerHTML=`<div class="shq" data-shr="${esc(rid)}" data-shs="${esc(sh)}"><div class="dh" style="margin:0">${esc(shL(sh))}${SC=="a"?" · "+esc(roomName(rid)):""} · ${n} поз.</div>
${n&&oth.length?`<div class="dh" style="margin:0">Перенести позиції на іншу полицю й видалити цю:</div><div class="dr"><select id="shto">${oth.map(x=>`<option value="${esc(x)}">${esc(shL(x))}</option>`).join("")}</select><button class="pb s" data-shmv>Перенести</button></div>`:""}
<button class="po dz" data-shd>${n?`Видалити полицю разом з ${n} поз.`:"Видалити полицю"}</button></div>`;
P.hidden=false;pcb=null;placeP(a)}
function delShelf(rid,sh,moveTo){const old=shOfRoom(rid).slice(),rs=S.rows.filter(r=>rm(r)==rid&&r.shelf==sh);if(!moveTo)trashPut(rs,"shelf");
let b=writeBatch(db),n=1;b.set(doc(db,"rooms",rid),{shelves:old.filter(x=>x!=sh)},{merge:true});
for(const r of rs){if(n>=450){W(b.commit());b=writeBatch(db);n=0}moveTo?b.set(rc(r.id),{shelf:moveTo},{merge:true}):b.delete(rc(r.id));n++}W(b.commit());
lg("delshelf",null,{n:shL(sh),rm:rid,cnt:rs.length,to:moveTo?shL(moveTo):""});
UR={shelf:{rid,sh,old,moveTo,rows:rs.map(r=>{const{id,...x}=r;return{id,x}})}};showUndo(moveTo?`Полицю видалено, ${rs.length} поз. перенесено`:"Полицю видалено")}
function setSC(v){SC=v=="a"?"a":"r";try{localStorage.setItem("sklad-sc",SC)}catch(e){}
document.querySelectorAll(".seg [data-sc]").forEach(b=>{const on=b.dataset.sc==SC;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});
$("#q").placeholder=SC=="a"?"Пошук у всіх кімнатах…":"Пошук у цій кімнаті…";render()}
function goRoom(id){CR=id;try{localStorage.setItem("sklad-room",id)}catch(e){}A=null;syncSh();setSC("r");scrollTo({top:0,behavior:"smooth"})}
function setRoom(id){if(!id)return;CR=id;try{localStorage.setItem("sklad-room",id)}catch(e){}F={q:"",t:"",s:"",e:""};A=null;$("#q").value="";syncSh();render()}
function addRoom(){const i=$("#rn"),nm=i.value.trim();if(!nm)return;const id=nid();W(setDoc(doc(db,"rooms",id),{name:nm,ord:Date.now(),shelves:["1"]}));setRoom(id);closeRm()}
function delRoom(id){const rs=S.rows.filter(r=>rm(r)==id);trashPut(rs,"room");lg("delroom",null,{n:roomName(id),rm:id,cnt:rs.length});let b=writeBatch(db),n=1;b.delete(doc(db,"rooms",id));
for(const r of rs){if(n>=450){W(b.commit());b=writeBatch(db);n=0}b.delete(rc(r.id));n++}W(b.commit());
if(CR==id)setRoom((S.rooms.find(x=>x.id!=id)||{}).id)}
function saveRoom(row){const i=row.querySelector("input"),nm=i.value.trim();if(!nm)return;W(setDoc(doc(db,"rooms",i.dataset.i),{name:nm},{merge:true}));RMN.innerHTML=roomsHtml()}
function roomClick(t){if(RO&&!t.closest("[data-rs]"))return;
const s=t.closest("[data-rs]");if(s){setRoom(s.dataset.rs);closeRm();return}
const e=t.closest("[data-re]");if(e){const id=e.dataset.re,r=S.rooms.find(x=>x.id==id),row=e.closest(".pr");row.className="pr ed";
row.innerHTML=`<input class="ri" data-i="${id}" value="${esc(r.name)}" autocomplete="off"><button class="pb s" data-rv aria-label="Зберегти">✓</button>${S.rooms.length>1?`<button class="pb d" data-rd>Видалити</button>`:""}`;row.querySelector("input").focus();return}
const v=t.closest("[data-rv]");if(v){saveRoom(v.closest(".pr"));return}
const d=t.closest("[data-rd]");if(d){const row=d.closest(".pr"),id=row.querySelector("input").dataset.i,r=S.rooms.find(x=>x.id==id),n=cnt(id);
row.className="rcf";row.innerHTML=`Видалити «${esc(r.name)}»${n?` разом з ${n} поз.`:""}? <button class="pb d" data-ry="${id}">Так</button><button class="pb" data-rn>Ні</button>`;return}
const y=t.closest("[data-ry]");if(y){delRoom(y.dataset.ry);closeRm();return}
if(t.closest("[data-rn]")){RMN.innerHTML=roomsHtml();return}
if(t.id=="rg")addRoom()}
RMN.addEventListener("keydown",e=>{if(e.key!="Enter")return;const i=e.target;if(i.id=="rn")addRoom();else if(i.classList.contains("ri"))saveRoom(i.closest(".pr"))});
const upd=(id,o)=>W(setDoc(rc(id),o,{merge:true}));
let UR=null,ut=null;
function delRow(id,quiet){if(RO)return;const r=byId(id);if(!r)return;if(!quiet)vib([30,50,30]);lg("del",r);if(SWO==id)SWO=null;const{id:_,...x}=r;UR={id,x};trashPut([r],"del");W(deleteDoc(rc(id)));showUndo()}
function undoDel(){if(RO)return;if(UR&&UR.shelf){const u=UR.shelf;UR=null;let b=writeBatch(db),n=1;b.set(doc(db,"rooms",u.rid),{shelves:u.old},{merge:true});
for(const r of u.rows){if(n>=450){W(b.commit());b=writeBatch(db);n=0}u.moveTo?b.set(rc(r.id),{shelf:u.sh},{merge:true}):b.set(rc(r.id),r.x);n++}W(b.commit());if(!u.moveTo)trashDel(u.rows.map(r=>r.id));lg("restore",null,{n:shL(u.sh),rm:u.rid,sh:u.sh});return}
if(UR){W(setDoc(rc(UR.id),UR.x));trashDel([UR.id]);lg("restore",{id:UR.id,...UR.x});UR=null}}
let GO=null,GOt=0;
function dupRow(id){if(RO)return;const r=byId(id);if(!r)return;const{id:_,...x}=r,nw=nid();GO=nw;clearTimeout(GOt);GOt=setTimeout(()=>{GO=null},4000);
W(setDoc(rc(nw),{...x,ord:x.ord+1e-4*(1+Math.random())}));lg("dup",{...x,id:nw});dupQuiet=Date.now()+4000;toast("Копію створено. Поки це повний дубль — змініть кількість, серію чи дату")}
function goNew(){if(!GO)return;const tr=document.querySelector(`#tb tr[data-id="${GO}"]`);if(!tr)return;GO=null;clearTimeout(GOt);setA(tr.dataset.id);
tr.classList.remove("fl");void tr.offsetWidth;tr.classList.add("fl");setTimeout(()=>tr.classList.remove("fl"),1800);
tr.scrollIntoView({block:"center",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"})}
function addShelf(v){W(setDoc(doc(db,"rooms",CR),{shelves:arrayUnion(v)},{merge:true}))}
const SH=$("#sh"),UD=$("#ud");
const isM=()=>matchMedia("(max-width:760px)").matches;
function showUndo(t){UD.firstChild.nodeValue=(t||"Позицію видалено")+" ";UD.hidden=false;clearTimeout(ut);ut=setTimeout(()=>{UD.hidden=true;UR=null},7000)}
function cardRow(r){return`<tr class="cd${r.id==A?" on":""}${DUP.has(r.id)?" dupr":""}${GCH.has(r.id)?" gc":""}${GCL.has(r.id)?" gcl":""}" data-id="${r.id}" data-sh="${esc(r.shelf)}" data-rm="${esc(rm(r))}"><td colspan="10"><div class="sw${r.id==SWO?" swp":""}"><div class="swb"><span></span><button class="swd" data-del>Видалити</button></div><div class="card ${tcl(r.type)}" data-card${r.id==SWO?` style="transform:translateX(-${REV}px)"`:""}><button class="loc${r.sec?" on":""}" data-pk="sec" data-id="${r.id}" aria-label="Місце: ${esc(shL(r.shelf))}${r.sec?", секція "+esc(r.sec):""}. Змінити секцію">${esc(loc(r))}</button><div class="c1">${tIcon(r.type)}<div class="cm"><b class="cn">${esc(r.name)||"Без назви"}</b>${dupB(r,"m")}<div class="c2 mut">${[r.type,r.lot,r.pack].filter(Boolean).map(esc).join(" · ")}</div></div><span class="stt ${sc(r.status)}">${esc(r.status)}</span></div>
<div class="c3"><div class="qb"><button data-qm aria-label="Менше">−</button><span class="qv">${qvS(r)}</span><button data-qp aria-label="Більше">+</button></div><span class="ex ${ex(r)}">${r.exp?"до "+fd(r.exp):""}</span></div></div></div></td></tr>`}
const SPW=$("#spw"),SUP="sclad.support@gmail.com";
function openSup(){SPW.hidden=false;$("#spn").textContent="";setTimeout(()=>$("#spm").focus({preventScroll:true}),50)}
function closeSup(){SPW.hidden=true}
function supMail(){const m=$("#spm").value.trim();if(!m){$("#spn").textContent="Напишіть, будь ласка, ваше питання.";$("#spm").focus();return null}
const room=(S.rooms.find(x=>x.id==CR)||{}).name||"";let body=m;
if($("#spd").checked)body+=`\n\n---\nТехнічні дані\nКористувач: ${(auth.currentUser||{}).email||"—"}\nКімната: ${room}\nПристрій: ${navigator.userAgent}\nЕкран: ${innerWidth}×${innerHeight}\nСторінка: ${location.href.split("#")[0]}\nЧас: ${new Date().toLocaleString("uk-UA")}`;
return{subject:"[Склад] "+$("#spt").value,body}}
function sendSup(){const x=supMail();if(!x)return;location.href=`mailto:${SUP}?subject=${encodeURIComponent(x.subject)}&body=${encodeURIComponent(x.body)}`;
$("#spn").textContent="Відкрито поштову програму з готовим листом: перевірте його й натисніть «Надіслати». Якщо вона не відкрилась, натисніть «Скопіювати текст» і надішліть лист на "+SUP+"."}
async function copySup(){const x=supMail();if(!x)return;try{await navigator.clipboard.writeText(`Кому: ${SUP}\nТема: ${x.subject}\n\n${x.body}`);$("#spn").textContent="Текст скопійовано. Вставте його в лист на "+SUP+"."}catch(e){$("#spm").select();$("#spn").textContent="Не вдалося скопіювати автоматично. Надішліть лист на "+SUP+" вручну."}}
function openSheet(id){SH.dataset.open=id;SH.hidden=false;A=id;fillSheet()}
function shClose(){SH.hidden=true;delete SH.dataset.open;delete SH.dataset.wait;SH.innerHTML="";setA(null)}
function fillSheet(){const id=SH.dataset.open;if(!id||SH.hidden)return;const r=byId(id);
if(!r){if(SH.dataset.wait!=id)shClose();return}delete SH.dataset.wait;
const o=SH.querySelector(".sp"),st=o?o.scrollTop:0;
SH.innerHTML=`<div class="sp" data-id="${r.id}"><div class="hd"><span style="display:flex;align-items:center;gap:10px">${tIcon(r.type)}<b>Позиція</b></span><button class="btn p" data-shx>Готово</button></div>
<div class="fl"><span>Назва</span><input data-f="name" list="names" value="${esc(r.name)}" placeholder="Назва" autocomplete="off"></div>
<div class="g2"><div class="fl"><span>Тип</span>${tpk(r)}</div><div class="fl"><span>Полиця</span>${pk(r,"shelf",shL(r.shelf))}</div></div>
<div class="fl"><span>Секція</span>${secB(r,"wide")}</div>
<div class="fl"><span>Номер серії</span><input data-f="lot" value="${esc(r.lot)}" placeholder="н/в" autocomplete="off"></div>
<div class="fl"><span>Штрихкод / QR</span><div class="q"><input data-f="bc" value="${esc(r.bc||"")}" placeholder="н/в" autocomplete="off"><button class="btn scf" data-scf aria-label="Сканувати код для цієї позиції" title="Сканувати"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 8V6a2 2 0 0 1 2-2h2M16 4h2a2 2 0 0 1 2 2v2M20 16v2a2 2 0 0 1-2 2h-2M8 20H6a2 2 0 0 1-2-2v-2"/><path d="M7 12h10"/></svg></button></div></div> <div class="fl"><span>Тара зберігання</span>${pk(r,"pack",r.pack)}</div>
<div class="fl"><span>Статус</span>${pk(r,"status",r.status)}</div>
<div class="fl"><span>Кількість</span><div class="q">${RO?"":`<button class="btn sqb" data-sqm aria-label="Менше">−</button>`}<input data-f="qty" inputmode="decimal" value="${fq(r.qty)}" placeholder="н/в">${RO?"":`<button class="btn sqb" data-sqp aria-label="Більше">+</button>`}${pk(r,"unit",r.unit)}</div></div>
<div class="g2"><div class="fl"><span>Дата консервування</span>${pk(r,"made",fd(r.made))}</div><div class="fl"><span>Зберігати до</span>${pk(r,"exp",fd(r.exp))}</div></div>
<div class="ac"><button class="btn" data-dup>Дублювати</button><button class="btn d" data-del>Видалити</button></div></div>`;
SH.querySelector(".sp").scrollTop=st;if(RO)SH.querySelectorAll("input,textarea").forEach(i=>i.readOnly=true)}
try{$("#stp").value=localStorage.getItem("sklad-step")||"0.1"}catch(e){}
$("#stp").addEventListener("change",e=>{try{localStorage.setItem("sklad-step",e.target.value)}catch(_){}});
matchMedia("(max-width:760px)").addEventListener("change",()=>{shClose();render()});
function openPk(b){if(RO)return;const r=byId(b.dataset.id),f=b.dataset.pk;
if(f=="made"||f=="exp")return pop(b,{date:1,cur:r[f],pick:v=>{W(setDoc(rc(r.id),{[f]:v},{merge:true}));lgF(r,f,r[f],v)}});
if(f=="sec"){const L=S.lists.secs||[];return pop(b,{opts:["",...L],cur:r.sec||"",fmt:v=>v?locC(r.shelf,v):"Без секції ("+locC(r.shelf,"")+")",ed:"sec",ph:"Нова секція, напр. E",
pick:v=>{v=String(v||"").trim().toUpperCase().slice(0,4);if(v&&!L.includes(v))W(setDoc(lc(),{secs:[...L,v]},{merge:true}));W(setDoc(rc(r.id),{sec:v},{merge:true}));lgF(r,"sec",r.sec||"",v)}})}
const L=f=="shelf"?shOfRoom(rm(r)):S.lists[M[f]];
pop(b,{opts:L,cur:r[f],fmt:f=="shelf"?shL:null,ed:EDIT.has(f)?f:null,ico:f=="type",eq:f=="type"&&isEq(r.type)?{id:r.id,v:r.eq||"",focus:b.dataset.eqf}:null,pick:v=>{if(!L.includes(v))W(setDoc(f=="shelf"?doc(db,"rooms",rm(r)):lc(),{[M[f]]:arrayUnion(v)},{merge:true}));W(setDoc(rc(r.id),{[f]:v},{merge:true}));lgF(r,f,r[f],v);if(f=="type"&&isEq(v)&&v!=r.type&&!r.eq)setTimeout(()=>{const nb=document.querySelector(`[data-pk="type"][data-id="${r.id}"]`);if(nb&&nb.isConnected){nb.dataset.eqf=1;openPk(nb);delete nb.dataset.eqf}},250)}})}
function addRow(sh){if(RO)return;F={q:"",t:"",s:"",e:""};C.delete(CR+"|"+sh);svc();$("#q").value="";const id=nid();foc=id;
W(setDoc(rc(id),{shelf:sh,type:S.lists.types[0]||"",name:"",lot:"",pack:"",status:S.lists.statuses[0]||"",qty:null,unit:S.lists.units[0]||"",made:"",exp:"",ord:Date.now(),room:CR}));lg("add",{id,shelf:sh,room:CR,name:""});if(isM()){SH.dataset.wait=id;openSheet(id)}render()}
function setA(id){A=id;document.querySelectorAll("#tb tr.on").forEach(x=>x.classList.remove("on"));if(id){const t=document.querySelector(`#tb tr[data-id="${id}"]`);if(t)t.classList.add("on")}}
$("#tb").addEventListener("focusin",e=>{const tr=e.target.closest("tr[data-id]");if(tr)setA(tr.dataset.id)});
document.addEventListener("click",e=>{const t=e.target;const tr0=t.closest("#tb tr[data-id]");if(tr0)setA(tr0.dataset.id);else if(!P.contains(t)&&!t.closest("button"))setA(null);
if(RMN.contains(t)){roomClick(t);return}
if(P.contains(t)){if(t.closest(".exm")){exAct(t);return}const q0=t.closest(".shq");if(q0){const rid=q0.dataset.shr,sh=q0.dataset.shs,n=S.rows.filter(r=>rm(r)==rid&&r.shelf==sh).length;
if(t.closest("[data-shmv]")){const to=$("#shto").value;cl();delShelf(rid,sh,to);return}
if(t.closest("[data-shd]")){if(!n){cl();delShelf(rid,sh);return}q0.querySelector("[data-shd]").outerHTML=`<div class="dh" style="margin:0;color:var(--bad)">Буде видалено ${n} поз. Продовжити?</div><div class="dr"><button class="pb d" data-shy>Так, видалити</button><button class="pb" data-shn>Ні</button></div>`;return}
if(t.closest("[data-shy]")){cl();delShelf(rid,sh);return}if(t.closest("[data-shn]")){cl();return}return}
if(t.id=="pok")return dateOk();if(t.closest("#pqok"))return eqOk();
const e1=t.closest(".pe");if(e1){const row=e1.closest(".pr"),v=e1.dataset.e;row.className="pr ed";row.innerHTML=`<input class="pi" data-o="${esc(v)}" value="${esc(v)}"><button class="pb s" data-sv aria-label="Зберегти">✓</button><button class="pb d" data-rm>Видалити</button>`;row.querySelector("input").focus();return}
const s1=t.closest("[data-sv]"),r1=t.closest("[data-rm]");if(s1||r1){const row=(s1||r1).closest(".pr"),inp=row.querySelector("input"),old=inp.dataset.o,nv=inp.value.trim(),f=pedf;cl();if(r1)delOpt(f,old);else renOpt(f,old,nv);return}
const b=t.closest(".po");if(b){const c=pcb;cl();c(b.dataset.v)}else if(t.id=="pg")addNew();return}
if(t==SPW){closeSup();return}
if(t==SH){shClose();return}
const cd=t.closest("[data-card]");if(cd&&!t.closest("button")){cl();closeRm();openSheet(cd.closest("tr").dataset.id);return}
const b=t.closest("button");cl();const wasR=!RMN.hidden;closeRm();if(b&&(b.id=="rmb"||b.id=="rmb2")){if(!wasR)openRm(b);return}if(!b)return;
if(b.id=="supb"){openSup();return}
if(b.dataset.spx!=null){closeSup();return}
if(b.dataset.sps!=null){sendSup();return}
if(b.dataset.spc!=null){copySup();return}
if(b.dataset.ud!=null){undoDel();UD.hidden=true;return}
if(b.dataset.more){SHM.add(b.dataset.more);return render()}
if(b.dataset.gt!=null){const k=b.dataset.gt;GX.has(k)?GX.delete(k):GX.add(k);svg_();return render()}
if(b.dataset.sc){setSC(b.dataset.sc);return}
if(b.dataset.go){goRoom(b.dataset.go);return}
if(b.dataset.shx!=null){shClose();return}
if(b.id=="bs"){scrollTo({top:0,behavior:"smooth"});$("#q").focus();return}
if(b.id=="ba"){const sh=S.lists.shelves;if(sh.length==1)addRow(sh[0]);else if(!sh.length){addShelf("1");addRow("1")}else pop(b,{opts:sh,fmt:shL,ph:"Нова полиця…",pick:v=>{if(!sh.includes(v))addShelf(v);addRow(v)}});return}
if(RO&&(b.dataset.qm!=null||b.dataset.qp!=null||b.dataset.add!=null||b.dataset.shm!=null||b.dataset.dup!=null||b.dataset.del!=null||["padd","ba","logb","ex"].includes(b.id)))return;
if(b.dataset.qm!=null||b.dataset.qp!=null){const id=b.closest("tr").dataset.id,r=byId(id),st=+$("#stp").value||.1;const nq=qtyDelta(r,b.dataset.qp!=null?st:-st);lgF(r,"qty",r.qty,nq);return}
if(b.dataset.dup!=null||b.dataset.del!=null){const el=b.closest("[data-id]");if(!el)return;const id=el.dataset.id;if(b.dataset.dup!=null)dupRow(id);else delRow(id);shClose();return}
if(b.dataset.pk)return openPk(b);
if(b.dataset.ex!=null){F.e=F.e==b.dataset.ex?"":b.dataset.ex;return render()}
if(b.dataset.tg!=null){const k=(b.dataset.rm||CR)+"|"+b.dataset.tg;C.has(k)?C.delete(k):C.add(k);svc();return render()}
if(b.id=="tga"){const ks=scopeRooms().flatMap(id=>shOfRoom(id).map(s=>id+"|"+s));if(ks.every(k=>C.has(k)))ks.forEach(k=>C.delete(k));else ks.forEach(k=>C.add(k));svc();return render()}
if(b.dataset.shm!=null)return shMenu(b);
if(b.id=="ex"){if(!P.hidden&&P.querySelector(".exm")){cl();return}return exMenu(b)}
if(b.dataset.add!=null){if(b.dataset.rm&&b.dataset.rm!=CR)setRoom(b.dataset.rm);return addRow(b.dataset.add)}
if(b.id=="padd")return pop(b,{opts:[],ph:"Назва нової полиці…",pick:v=>{if(!S.lists.shelves.includes(v))W(setDoc(doc(db,"rooms",CR),{shelves:arrayUnion(v)},{merge:true}))}});
const tr=b.closest("tr");if(!tr||!tr.dataset.id)return;const id=tr.dataset.id;
if(b.dataset.dup!=null){const{id:_,...x}=byId(id);W(setDoc(rc(nid()),{...x,ord:x.ord+1e-4*(1+Math.random())}))}
else if(b.dataset.del!=null){if(b.classList.contains("arm")){delRow(id)}
else{b.classList.add("arm");b.textContent="Видалити?";setTimeout(()=>{b.classList.remove("arm");b.textContent="✕"},2500)}}});
document.addEventListener("change",e=>{const i=e.target,f=i.dataset.f;if(!f)return;if(RO){render();return}const r=byId(i.closest("[data-id]").dataset.id);let v=i.value.trim();
if(f=="qty"){v=v?parseFloat(v.replace(",",".")):null;if(isNaN(v))v=null;i.value=fq(v)}
const old=r[f];r[f]=v;W(setDoc(rc(r.id),{[f]:v},{merge:true}));lgF(r,f,old,v);dupScan();stats();dl()});
/* Перетягування між полицями */
let DG=null,noClick=0;
const shOf=el=>{const t=el&&el.closest?el.closest("#tb tr[data-sh]"):null;return t?(t.dataset.rm||CR)+"\n"+t.dataset.sh:null};
const dgLbl0=(k,other)=>{const[rid,sh]=k.split("\n");return(rid!=other?roomName(rid)+" · ":"")+shL(sh)};
const dgLbl=k=>{const[rid,sh]=k.split("\n");return(rid!=DG.from.split("\n")[0]?roomName(rid)+" · ":"")+shL(sh)};
function dgMark(){document.querySelectorAll("#tb .dgo,#tb .dgt").forEach(x=>x.classList.remove("dgo","dgt"));if(!DG)return;
const o=document.querySelector(`#tb tr[data-id="${DG.id}"]`);if(o)o.classList.add("dgo");
if(DG.to!=DG.from){const[rid,sh]=DG.to.split("\n");document.querySelectorAll(`#tb tr[data-rm="${CSS.escape(rid)}"][data-sh="${CSS.escape(sh)}"]`).forEach(x=>x.classList.add("dgt"))}}
function dgPos(){const{g,x,y}=DG;g.style.transform=DG.touch?`translate(${x-40}px,${y-78}px)`:`translate(${x+14}px,${y+14}px)`;
const to=shOf(document.elementFromPoint(x,y));DG.to=to==null?DG.from:to;
g.querySelector("span").textContent=DG.to!=DG.from?"→ "+dgLbl(DG.to):"Перетягніть на іншу полицю";dgMark()}
function dgLoop(){if(!DG)return;const m=72,bot=innerHeight-(isM()?80:0);let d=0;
if(DG.y<m)d=-(m-DG.y)/4;else if(DG.y>bot-m)d=(DG.y-(bot-m))/4;if(d){scrollBy(0,d);dgPos()}DG.raf=requestAnimationFrame(dgLoop)}
function dgMove(e){if(!DG||e.pointerId!=DG.pid)return;e.preventDefault();DG.x=e.clientX;DG.y=e.clientY;dgPos()}
function dgStop(){if(!DG)return;cancelAnimationFrame(DG.raf);DG.g.remove();DG=null;document.documentElement.classList.remove("dragging");
removeEventListener("pointermove",dgMove);removeEventListener("pointerup",dgEnd);removeEventListener("pointercancel",dgStop);dgMark();noClick=Date.now()}
function dgEnd(e){if(!DG||e.pointerId!=DG.pid)return;const{id,from,to}=DG,lb=dgLbl(to);dgStop();
if(to!=from&&byId(id)){const[rid,sh]=to.split("\n");{const r0=byId(id);lg("move",r0,{fr:dgLbl0(from,rid),to:lb,mv:{rm:rm(r0),sh:r0.shelf}})}upd(id,{shelf:sh,room:rid});C.delete(rid+"|"+sh);svc();toast("Переміщено: "+lb)}}
function dgStart(id,ev){if(RO)return;const r=byId(id);if(!r)return;cl();closeRm();const a=document.activeElement;if(a&&a.blur)a.blur();
const g=document.createElement("div");g.className="dgg";g.innerHTML=`<b>${esc(r.name)||"Без назви"}</b><span></span>`;document.body.append(g);
DG={id,pid:ev.pid,touch:ev.touch,from:rm(r)+"\n"+r.shelf,to:rm(r)+"\n"+r.shelf,g,x:ev.x,y:ev.y,raf:0};document.documentElement.classList.add("dragging");
try{navigator.vibrate&&navigator.vibrate(15)}catch(e){}
addEventListener("pointermove",dgMove,{passive:false});addEventListener("pointerup",dgEnd);addEventListener("pointercancel",dgStop);dgPos();dgLoop()}
$("#tb").addEventListener("pointerdown",e=>{if(RO||DG||e.button>0||!e.isPrimary)return;const tr=e.target.closest("tr[data-id]");if(!tr)return;
if(e.target.tagName=="INPUT"&&e.target==document.activeElement)return;
const st={id:tr.dataset.id,pid:e.pointerId,touch:e.pointerType!="mouse",x:e.clientX,y:e.clientY};let tm=0;
const mv=v=>{if(v.pointerId!=st.pid)return;st.lx=v.clientX;st.ly=v.clientY;if(Math.hypot(v.clientX-st.x,v.clientY-st.y)>8)stop()};
const stop=()=>{clearTimeout(tm);removeEventListener("pointermove",mv);removeEventListener("pointerup",stop);removeEventListener("pointercancel",stop)};
addEventListener("pointermove",mv);addEventListener("pointerup",stop);addEventListener("pointercancel",stop);
tm=setTimeout(()=>{stop();dgStart(st.id,{...st,x:st.lx??st.x,y:st.ly??st.y})},450)});
$("#tb").addEventListener("touchmove",e=>{if(DG)e.preventDefault()},{passive:false});
$("#tb").addEventListener("contextmenu",e=>{if(DG||Date.now()-noClick<600||e.target.closest(".card"))e.preventDefault()});
document.addEventListener("click",e=>{if(Date.now()-noClick<400){e.stopPropagation();e.preventDefault()}},true);
addEventListener("keydown",e=>{if(e.key=="Escape"&&DG)dgStop()});
/* Свайп вліво для видалення (мобільна версія) */
let SW=null,SWO=null;const REV=104;
const vib=p=>{try{navigator.vibrate&&navigator.vibrate(p)}catch(e){}};
function swSet(card,x,anim){card.style.transition=anim?"transform .22s ease":"none";card.style.transform=x?`translateX(${x}px)`:""}
function swArm(s,on){clearTimeout(s.tm);clearInterval(s.iv);s.arm=on;s.bg.classList.toggle("arm",on);if(!on)return;
vib(20);let n=3;const sp=s.bg.querySelector("span"),t=()=>sp.textContent=`Видалення через ${n}…`;t();
s.iv=setInterval(()=>{n--;if(n>0)t()},1000);s.tm=setTimeout(()=>swDel(s),3000)}
function swOff(){SW=null;removeEventListener("pointermove",swMove);removeEventListener("pointerup",swUp);removeEventListener("pointercancel",swCancel)}
function swClose(id,anim){SWO=null;const c=document.querySelector(`#tb tr[data-id="${id}"] .card`);if(c){swSet(c,0,anim);setTimeout(()=>{if(SWO!=id)c.closest(".sw").classList.remove("swp")},anim?230:0)}}
function swDel(s){s.del=1;clearInterval(s.iv);vib([20,40,20]);swSet(s.card,-s.w-24,1);SWO=null;setTimeout(()=>delRow(s.id,1),220)}
function swMove(e){const s=SW;if(!s||e.pointerId!=s.pid||s.del)return;const dx=e.clientX-s.x0,dy=e.clientY-s.y0;
if(!s.mode){if(Math.hypot(dx,dy)<10)return;if(DG||Math.abs(dx)<Math.abs(dy)*1.2||(dx>0&&!s.base))return swCancel();
s.mode=1;s.w=s.card.offsetWidth;s.card.closest(".sw").classList.add("swp")}
const x=Math.min(0,s.base+dx);s.x=x;swSet(s.card,x);const far=-x>s.w*.5;if(far!=!!s.arm)swArm(s,far)}
function swUp(e){const s=SW;if(!s||e.pointerId!=s.pid)return;swOff();
if(!s.mode){if(s.base){swClose(s.id,1);noClick=Date.now()}return}
noClick=Date.now();if(s.del)return;swArm(s,false);const open=-s.x>REV*.6;
if(open){SWO=s.id;swSet(s.card,-REV,1)}else swClose(s.id,1)}
function swCancel(){const s=SW;if(!s)return;swOff();if(s.mode&&!s.del){swArm(s,false);s.base?swSet(s.card,-REV,1):swClose(s.id,1)}}
$("#tb").addEventListener("pointerdown",e=>{if(RO||!isM()||DG||SW||!e.isPrimary)return;const card=e.target.closest(".card");if(!card)return;
const id=card.closest("tr").dataset.id;SW={id,card,bg:card.previousElementSibling,pid:e.pointerId,x0:e.clientX,y0:e.clientY,base:SWO==id?-REV:0,mode:0,x:0};
addEventListener("pointermove",swMove);addEventListener("pointerup",swUp);addEventListener("pointercancel",swCancel)});
document.addEventListener("pointerdown",e=>{noClick=0;if(SWO&&!document.querySelector(`#tb tr[data-id="${SWO}"] .sw`))SWO=null;if(SWO&&!e.target.closest(`#tb tr[data-id="${SWO}"] .sw`)){swClose(SWO,1);noClick=Date.now()+300}},true);
/* Статус зв'язку */
let pW=false,fC=false,wasOff=!navigator.onLine;
function net(){const on=navigator.onLine,el=$("#net");if(!el)return;let c,t;
if(!on){c="off";t="Офлайн"}else if(pW){c="sync";t="Синхронізація…"}else if(fC){c="sync";t="Підключення…"}else{c="on";t="Онлайн"}
el.className="net "+c;el.querySelector("span").textContent=t;el.title=on?(pW?"Зміни відправляються в базу":""):"Зміни буде внесено після підключення";$("#offb").hidden=on;
if(!on)wasOff=true;else if(wasOff&&!pW&&!fC){wasOff=false;toast("Зв’язок відновлено, усі зміни збережено")}}
addEventListener("online",net);addEventListener("offline",()=>{net();toast("Немає зв’язку. Зміни буде внесено після підключення")});
/* Журнал: перегляд */
let LOG=[],LOGF=[],logU=null,logErr="";
const fv=(f,v,un)=>f=="qty"?(v===""||v==null?"н/в":fq(v)+(un?" "+un:"")):f=="made"||f=="exp"?fd(v):f=="shelf"?shL(v):f=="sec"?(v||"без секції"):(v===""||v==null?"—":String(v));
function lgKind(e){if(e.a=="qty")return(+e.to||0)<(+e.fr||0)?"use":"fill";return e.a}
const KL={add:["Додано","k-add"],dup:["Копія","k-add"],restore:["Відновлено","k-add"],import:["Імпорт","k-add"],use:["Використання","k-use"],fill:["Поповнення","k-add"],edit:["Зміна",""],move:["Переміщення","k-mv"],del:["Видалено","k-del"],delroom:["Видалено кімнату","k-del"],delshelf:["Видалено полицю","k-del"],rename:["Зміна списку",""],bulk:["Масова дія","k-mv"],access:["Доступ",""],rollback:["Відкат","k-mv"],rsv:["Бронь","k-mv"],rsvx:["Бронь знято",""]};
function lgText(e){const k=lgKind(e);
if(k=="use"||k=="fill"){const d=Math.round(((+e.to||0)-(+e.fr||0))*1000)/1000;return`${esc(fv("qty",e.fr,e.un))} → ${esc(fv("qty",e.to,e.un))} (${d>0?"+":"−"}${fq(Math.abs(d))})${e.g&&d<0?` · гість: ${esc(e.g)}`:""}`}
if(k=="edit")return`${FL[e.f]||e.f}: ${esc(fv(e.f,e.fr,e.un))} → ${esc(fv(e.f,e.to,e.un))}`;
if(k=="move")return`${esc(e.fr)} → ${esc(e.to)}`;
if(k=="import")return`Файл «${esc(e.n)}»: ${e.cnt} поз.`;
if(k=="rename")return`${FL[e.f]||e.f}: «${esc(e.fr)}» → «${esc(e.to)}» (${e.cnt} поз.)`;
if(k=="delroom")return`«${esc(e.n)}» разом з ${e.cnt} поз.`;
if(k=="bulk")return esc(e.n);if(k=="rsv")return esc(e.to);if(k=="rsvx")return`Гість: ${esc(e.to)}`;if(k=="access")return`${esc(e.n)} → ${esc(e.to)}`;
if(k=="rollback")return e.mvb?`Повернуто: ${esc(e.fr)} → ${esc(e.to)}`:`${FL[e.f]||e.f}: ${esc(fv(e.f,e.fr,e.un))} → ${esc(fv(e.f,e.to,e.un))}`;
if(k=="delshelf")return`«${esc(e.n)}»`+(e.cnt?(e.to?`: ${e.cnt} поз. перенесено на «${esc(e.to)}»`:` разом з ${e.cnt} поз.`):"");
return""}
const dayL=t=>{const d=new Date(t),s=d.toDateString(),n=new Date();if(s==n.toDateString())return"Сьогодні";n.setDate(n.getDate()-1);if(s==n.toDateString())return"Вчора";return d.toLocaleDateString("uk-UA",{day:"2-digit",month:"2-digit",year:"numeric"})};
const tmL=t=>new Date(t).toLocaleTimeString("uk-UA",{hour:"2-digit",minute:"2-digit"});
function logList(){const o=$("#logp");if(!o)return;const q=$("#lgq").value.trim().toLowerCase(),ty=$("#lgt").value,rmO=$("#lgr").value,us=$("#lgu").value,d0=$("#lgf").value?new Date($("#lgf").value+"T00:00:00").getTime():0,d1=$("#lgtt").value?new Date($("#lgtt").value+"T23:59:59").getTime():Infinity;
const uu=[...new Set(LOG.map(e=>String(e.u||"")))].sort(),su=$("#lgu");if(su.dataset.k!=uu.join("|")){su.dataset.k=uu.join("|");su.innerHTML=`<option value="">Усі користувачі</option>`+uu.map(u=>`<option value="${esc(u)}"${u==us?" selected":""}>${esc(u.split("@")[0])}</option>`).join("")}
const nm=e=>{const r=e.id&&byId(e.id);return(r&&r.name)||e.n||""};
const L=LOG.filter(e=>{const k=lgKind(e);if(ty&&!(ty==k||ty=="add"&&(k=="dup"||k=="restore"||k=="import"||k=="fill")||ty=="edit"&&(k=="rename"||k=="rollback"||k=="bulk")||ty=="del"&&(k=="delroom"||k=="delshelf")))return false;
if(rmO=="r"&&e.rm&&e.rm!=CR)return false;if(us&&String(e.u||"")!=us)return false;if(e.t<d0||e.t>d1)return false;if(!q)return true;return[nm(e),e.u,e.fr,e.to,FL[e.f],roomName(e.rm)].join(" ").toLowerCase().includes(q)});LOGF=L;
let h="",dl_="";for(const e of L){const d=dayL(e.t);if(d!=dl_){h+=`<div class="ld">${d}</div>`;dl_=d}const k=lgKind(e),[lab,cl]=KL[k]||[k,""],r=e.id&&byId(e.id),n=nm(e);
const isRow=!["import","rename","delroom","delshelf","bulk","access"].includes(k);
h+=`<div class="le"><time>${tmL(e.t)}</time><div><div class="l1"><span class="ab ${cl}">${lab}</span>${isRow?`<b>${esc(n)||'<span class="mut">Без назви</span>'}</b>`:""}</div>
${lgText(e)?`<div class="l3">${lgText(e)}</div>`:""}<div class="l2">${esc(String(e.u).split("@")[0])}${e.rm&&isRow?` · ${esc(roomName(e.rm))}`:""}${e.sh&&isRow&&k!="move"?` · ${esc(shL(e.sh))}${e.sec?" ("+esc(locC(e.sh,e.sec))+")":""}`:""}${r?` · <button class="go" data-lgo="${esc(e.id)}">Показати</button>`:""}${canRb(e)?` · <button class="go" data-lrb="${esc(e._k)}">Відкотити</button>`:""}${e.rb?` · <span class="mut">відкочено${e.rbu?" ("+esc(String(e.rbu).split("@")[0])+")":""}</span>`:""}</div></div></div>`}
$("#lgl").innerHTML=logErr?`<div class="lm">${esc(logErr)}</div>`:(h||`<div class="lm">${LOG.length?"Нічого не знайдено.":"Записів ще немає. Тут з’являтимуться додавання, використання, зміни, переміщення й видалення позицій."}</div>`)+(LOG.length>=500?`<div class="lm">Показано останні 500 записів.</div>`:"")}
function logOpen(){if($("#logp"))return;const o=document.createElement("div");o.id="logp";
o.innerHTML=`<div class="lw" role="dialog" aria-modal="true" aria-labelledby="lgh"><div class="lh"><h2 id="lgh">Журнал змін</h2><button class="x" data-lx aria-label="Закрити">✕</button>
<div class="lc"><input id="lgq" type="search" autocomplete="off" placeholder="Пошук: назва, користувач, значення…" aria-label="Пошук у журналі"><select id="lgt" aria-label="Дія"><option value="">Усі дії</option><option value="add">Додавання</option><option value="use">Використання</option><option value="edit">Зміни</option><option value="move">Переміщення</option><option value="del">Видалення</option></select>
<select id="lgr" aria-label="Кімната"><option value="a">Усі кімнати</option><option value="r">Лише відкрита кімната</option></select><select id="lgu" aria-label="Користувач"><option value="">Усі користувачі</option></select><input type="date" id="lgf" aria-label="Від дати"><input type="date" id="lgtt" aria-label="До дати"><button class="btn" data-lex title="Записи, які зараз показані, у файл Excel">Експорт Excel</button></div></div><div class="ll" id="lgl"><div class="lm">Завантаження…</div></div></div>`;
document.body.append(o);o.querySelector(".x").focus();
const x=()=>{o.remove();removeEventListener("keydown",k,true);if(logU){logU();logU=null}},k=e=>{if(e.key=="Escape"){e.stopPropagation();x()}};
o.addEventListener("click",e=>{e.stopPropagation();const t=e.target;if(t==o||t.closest("[data-lx]"))return x();
const g=t.closest("[data-lgo]");if(g){const r=byId(g.dataset.lgo);x();if(r){F={q:"",t:"",s:"",e:""};$("#q").value="";C.delete(rm(r)+"|"+r.shelf);svc();GO=r.id;if(rm(r)!=CR)goRoom(rm(r));else render()}return}
if(t.closest("[data-lex]"))logXlsx();const rb=t.closest("[data-lrb]");if(rb){rollback(LOG.find(x=>x._k==rb.dataset.lrb));logList()}});
o.addEventListener("input",e=>{if(e.target.id=="lgq")logList()});o.addEventListener("change",e=>{if(e.target.tagName=="SELECT"||e.target.type=="date")logList()});addEventListener("keydown",k,true);
logErr="";logU=onSnapshot(query(collection(db,"log"),orderBy("t","desc"),limit(500)),sn=>{LOG=sn.docs.map(d=>({...d.data(),_k:d.id}));logList()},err=>{console.error(err);logErr="Не вдалося відкрити журнал. Перевірте зв’язок або правила доступу Firestore для колекції «log».";logList()})}
function logXlsx(){if(!LOGF.length){toast("Немає записів для експорту");return}const q=$("#lgq").value.trim(),ty=$("#lgt"),rmO=$("#lgr").value,parts=[];
if(q)parts.push(`пошук «${q}»`);if(ty.value)parts.push(ty.options[ty.selectedIndex].text.toLowerCase());if(rmO=="r")parts.push(`кімната «${roomName(CR)}»`);if($("#lgu").value)parts.push("користувач "+$("#lgu").value.split("@")[0]);
const a=new Date(Math.min(...LOGF.map(e=>e.t))),b=new Date(Math.max(...LOGF.map(e=>e.t))),ds=d=>`${pd2(d.getDate())}.${pd2(d.getMonth()+1)}.${d.getFullYear()}`;
jBook(LOGF,`${ds(a)} — ${ds(b)}${parts.length?" · "+parts.join(" · "):""}`,`sklad-zhurnal-${dayS()}.xlsx`)}
function logCsv(){const c=v=>`"${String(v??"").replace(/"/g,'""')}"`,tmp=document.createElement("div");
const rs=LOG.map(e=>{const k=lgKind(e);tmp.innerHTML=lgText(e);return[new Date(e.t).toLocaleString("uk-UA"),e.u,(KL[k]||[k])[0],(e.id&&byId(e.id)&&byId(e.id).name)||e.n||"",roomName(e.rm),e.sh?shL(e.sh):"",tmp.textContent]});
const csv="﻿"+[["Час","Користувач","Дія","Позиція","Кімната","Полиця","Деталі"],...rs].map(a=>a.map(c).join(";")).join("\r\n");
const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv"}));a.download="sklad-zhurnal.csv";a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}
$("#logb").addEventListener("click",e=>{e.stopPropagation();logOpen()});
/* Встановлення як застосунок */
let BIP=null;const isIOS=/iphone|ipad|ipod/i.test(navigator.userAgent)||(navigator.platform=="MacIntel"&&navigator.maxTouchPoints>1);
const isStand=()=>matchMedia("(display-mode: standalone)").matches||navigator.standalone===true;
const instOff=()=>{try{return Date.now()<+(localStorage.getItem("sklad-inst")||0)}catch(e){return false}};
addEventListener("beforeinstallprompt",e=>{e.preventDefault();BIP=e;if(started)instMaybe()});
addEventListener("appinstalled",()=>{BIP=null;instHide();toast("Застосунок встановлено")});
function instHide(){const b=$("#inst");if(b)b.remove()}
function instMaybe(){if($("#inst")||isStand()||instOff()||$("#lg")&&!$("#lg").hidden)return;if(!BIP&&!isIOS)return;
const o=document.createElement("div");o.id="inst";o.setAttribute("role","dialog");o.setAttribute("aria-label","Встановити застосунок");
const share='<svg class="shi" viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M10 13V2.5M6.5 6 10 2.5 13.5 6"/><path d="M6 9H4.5v8.5h11V9H14"/></svg>';
o.innerHTML=`<span class="ti t4">${IC[4]}</span><div class="it"><b>Встановіть «Shelfff»</b><span>${BIP?"Відкривайте з іконки на екрані, на весь екран і без адресного рядка.":`Натисніть ${share} «Поділитися» внизу браузера, потім «На екран „Додому“».`}</span></div>
<div class="ia">${BIP?`<button class="btn p" data-iy>Встановити</button>`:""}<button class="btn" data-in>${BIP?"Не зараз":"Зрозуміло"}</button></div>`;
document.body.append(o);requestAnimationFrame(()=>o.classList.add("on"))}
document.addEventListener("click",async e=>{const t=e.target;if(!t.closest||!t.closest("#inst"))return;e.stopPropagation();
if(t.closest("[data-iy]")&&BIP){BIP.prompt();const c=await BIP.userChoice.catch(()=>({}));BIP=null;instHide();if(c.outcome!="accepted")try{localStorage.setItem("sklad-inst",Date.now()+14*864e5)}catch(_){}}
else if(t.closest("[data-in]")){instHide();try{localStorage.setItem("sklad-inst",Date.now()+14*864e5)}catch(_){}}},true);
/* Відносна зміна кількості: одночасні −/+ від різних людей не губляться */
function qtyDelta(r,d){const cur=+r.qty||0,nq=Math.max(0,Math.round((cur+d)*1000)/1000);
 if(cur+d<0||r.qty==null||r.qty==="")W(setDoc(rc(r.id),{qty:nq},{merge:true}));else W(setDoc(rc(r.id),{qty:increment(Math.round(d*1000)/1000)},{merge:true}));return nq}
/* Попередження: позицію, яку ви редагуєте, щойно змінив інший користувач */
let RWT=0;function remoteWarn(sn){if(!sn||!sn.docChanges||sn.metadata.fromCache)return;const ids=new Set([A,SH.dataset.open].filter(Boolean));if(!ids.size)return;
 for(const c of sn.docChanges())if(c.type=="modified"&&ids.has(c.doc.id)&&!c.doc.metadata.hasPendingWrites&&Date.now()-RWT>4000){RWT=Date.now();toast("Цю позицію щойно змінив інший користувач — дані оновлено");break}}
/* Нова доба: оновити терміни опівночі */
function dayTick(){const t=dISO();if(t!=T){T=t;T90=dISO(new Date(Date.now()+SOOND*864e5));render()}ntCheck();if(typeof bkAuto=="function")bkAuto()}
setInterval(dayTick,60000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)dayTick()});
/* Сповіщення про терміни в браузері */
const NK2="sklad-nt",ND="sklad-nd",NL="sklad-nl";const ntOn=()=>{try{return localStorage.getItem(NK2)=="1"}catch(e){return false}},ntDays=()=>{try{return+(localStorage.getItem(ND)||30)}catch(e){return 30}};
function ntCount(){const lim=dISO(new Date(Date.now()+ntDays()*864e5)),bad=S.rows.filter(r=>r.exp&&r.exp<T),soon=S.rows.filter(r=>r.exp&&r.exp>=T&&r.exp<=lim);return{bad,soon}}
async function ntShow(force){const{bad,soon}=ntCount();if(!force&&!bad.length&&!soon.length)return false;
 const title=bad.length||soon.length?`Shelfff: прострочено ${bad.length}, закінчується ${soon.length}`:"Shelfff: усе в порядку",near=[...bad,...soon].sort((a,b)=>a.exp.localeCompare(b.exp)).slice(0,3).map(r=>`${r.name} — до ${fd(r.exp)}`).join("\n");
 const body=(near||`Немає позицій, що закінчуються за ${ntDays()} днів.`)+(bad.length+soon.length>3?`\n…і ще ${bad.length+soon.length-3}`:""),o={body,tag:"shelfy-terms",icon:"icon-192.png",badge:"icon-192.png"};
 try{const n=new Notification(title,o);n.onclick=()=>{window.focus();n.close()}}catch(e){try{const g=await navigator.serviceWorker.getRegistration();if(g)await g.showNotification(title,o);else throw e}catch(_){toast(title);return false}}return true}
function ntCheck(){if(!started||RO||!ntOn()||!("Notification"in window)||Notification.permission!="granted"||!S.rows.length)return;let last="";try{last=localStorage.getItem(NL)||""}catch(e){}if(last==T)return;
 ntShow(false).then(()=>{try{localStorage.setItem(NL,T)}catch(e){}})}
function ntMenu(a){const{bad,soon}=ntCount(),sup="Notification"in window,perm=sup?Notification.permission:"unsupported",on=ntOn()&&perm=="granted";
 P.innerHTML=`<div class="ntm"><b>Сповіщення про терміни</b><div class="nts"><span class="ex bad">Прострочено: ${bad.length}</span><span class="ex soon">Закінчується за ${ntDays()} дн.: ${soon.length}</span></div>
 <label class="ntd">Попереджати за<select id="ntd">${[7,14,30,60,90].map(d=>`<option value="${d}"${d==ntDays()?" selected":""}>${d} днів</option>`).join("")}</select></label>
 ${!sup?`<p class="mut">Цей браузер не підтримує сповіщення. На iPhone вони працюють, якщо програму встановлено на головний екран.</p>`:perm=="denied"?`<p class="mut">Сповіщення заборонено в налаштуваннях браузера для цього сайту. Дозвольте їх там і поверніться сюди.</p>`:`<button class="pb${on?"":" s"}" data-nt="${on?"off":"on"}">${on?"Вимкнути сповіщення":"Увімкнути сповіщення на цьому пристрої"}</button>`}
 ${on?`<button class="pb" data-nt="test">Показати зараз</button>`:""}<p class="mut ntn">Сповіщення приходить раз на день, коли програма відкрита або встановлена як застосунок. Щотижневий лист на пошту налаштовує адміністратор (див. довідку «?» → «Сповіщення про терміни»).</p></div>`;
 P.hidden=false;pcb=null;placeP(a)}
P.addEventListener("change",e=>{if(e.target.id=="ntd"){try{localStorage.setItem(ND,e.target.value);localStorage.removeItem(NL)}catch(_){}ntMenu($("#ntb"))}});
P.addEventListener("click",async e=>{const b=e.target.closest("[data-nt]");if(!b)return;e.stopPropagation();const k=b.dataset.nt;
 if(k=="on"){const p=await Notification.requestPermission().catch(()=>"denied");if(p=="granted"){try{localStorage.setItem(NK2,"1");localStorage.removeItem(NL)}catch(_){}toast("Сповіщення увімкнено");ntShow(true)}else toast("Дозвіл на сповіщення не надано")}
 else if(k=="off"){try{localStorage.setItem(NK2,"0")}catch(_){}toast("Сповіщення вимкнено")}
 else if(k=="test")ntShow(true);ntMenu($("#ntb"))},true);
document.addEventListener("click",e=>{const b=e.target.closest("#ntb");if(!b)return;e.stopPropagation();if(!P.hidden&&P.querySelector(".ntm")){cl();return}cl();closeRm();ntMenu(b)},true);
/* Довідка */
const HELP=`<div class="hd2" role="dialog" aria-modal="true" aria-labelledby="hlt"><button class="x" data-hx aria-label="Закрити">✕</button><h2 id="hlt">Як користуватися</h2><p class="lead">Оберіть розділ або знайдіть потрібне. Усі зміни зберігаються автоматично.</p><div class="htop"><input id="hq" type="search" placeholder="Пошук у довідці: скан, експорт, секція…" autocomplete="off" aria-label="Пошук у довідці"><div class="hnav"><button class="hn" data-hg="start">Початок роботи</button><button class="hn" data-hg="items">Позиції</button><button class="hn" data-hg="find">Пошук і сканування</button><button class="hn" data-hg="phone">На телефоні</button><button class="hn" data-hg="data">Контроль і дані</button><button class="hn hall" data-hall>Розгорнути все</button></div></div><div class="hbody"><div class="hgr" id="hg-start"><h3 class="hgt">Початок роботи</h3><details class="hs" open data-k="старт почати перші кроки"><summary><span class="hno">1</span><span class="hst"><b>Швидкий старт</b><span>3 кроки, щоб почати</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>Оберіть кімнату</b> кнопкою «Кімната» вгорі або на стартовому екрані (натисніть логотип).</li><li><b>Знайдіть позицію</b> через пошук або <b>«Скан»</b> — навести камеру на штрихкод.</li><li><b>Змініть, що потрібно</b>: натисніть на поле чи кнопки − / +. Усе зберігається саме, кнопки «Зберегти» немає.</li></ul></details><details class="hs" data-k="вхід пароль реєстрація заявка гість перегляд доступ"><summary><span class="hno">2</span><span class="hst"><b>Вхід і реєстрація</b><span>Пароль, заявка, режим перегляду</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>Співробітник</b> входить з email і паролем.</li><li><b>Новий колега</b> натискає «Бажаю зареєструватися» і вводить email — відкривається його пошта з готовим листом у підтримку.</li><li>Поки заявку розглядають, діє <b>режим перегляду</b>: шукати й відкривати можна, змінювати — ні.</li><li>Після підтвердження адміністратор надсилає пароль.</li></ul></details><details class="hs" data-k="екран заголовок логотип підтримка кнопки панель онлайн"><summary><span class="hno">3</span><span class="hst"><b>Що є на екрані</b><span>Заголовок, мітки й кнопки</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>Логотип</b> — стартовий екран зі списком кімнат.</li><li><b>Мітка зв’язку</b>: «Онлайн», «Синхронізація…» або «Офлайн».</li><li><b>Навушники</b> — написати в підтримку. <b>?</b> — ця довідка.</li><li><b>Панель угорі</b>: кімната, пошук, фільтри, «Скан», «+ Полиця», «Журнал», «Експорт ▾», «Імпорт CSV», «Вийти».</li></ul></details></div><div class="hgr" id="hg-items"><h3 class="hgt">Позиції</h3><details class="hs" data-k="кімната полиця додати перейменувати видалити згорнути"><summary><span class="hno">4</span><span class="hst"><b>Кімнати й полиці</b><span>Додати, перейменувати, видалити</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>Кімната ▾</b> — перемкнути, додати нову або перейменувати (✎).</li><li><b>+ Полиця</b> — нова полиця; <b>▾</b> біля назви — згорнути.</li><li><b>⋯</b> біля полиці — видалити: порожню одразу, з позиціями — перенісши їх або разом з ними.</li><li>Видалення можна <b>скасувати</b> протягом 7 секунд.</li></ul></details><details class="hs" data-k="додати позиція заповнити поле тип тара статус одиниця дата календар список"><summary><span class="hno">5</span><span class="hst"><b>Нова позиція й заповнення</b><span>Поля, списки, дати</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>+ Додати позицію</b> біля полиці або <b>«Скан»</b> нового коду.</li><li>Назва, серія, кількість — вписуйте прямо в поле.</li><li>Тип, тару, статус, одиницю й дати — <b>натисніть і оберіть</b>; унизу списку можна додати нове значення, ✎ — перейменувати для всіх.</li><li>Дату можна набрати з клавіатури (<b>дд.мм.рррр</b>) або обрати в календарі.</li></ul></details><details class="hs" data-k="секція місце літера 2a"><summary><span class="hno">6</span><span class="hst"><b>Секції на полиці</b><span>Точне місце: 2A, 2B…</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li>Позиція автоматично має номер полиці; натисніть його, щоб додати літеру <b>A–D</b> → «2A».</li><li>На телефоні це ярлик у правому верхньому куті картки.</li><li>У пошуку можна набрати <b>«2A»</b>.</li></ul></details><details class="hs" data-k="обладнання матеріали хроматограф прилад"><summary><span class="hno">7</span><span class="hst"><b>Для обладнання</b><span>Прив’язка матеріалу до приладу</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li>Для типів «Матеріали» та «Обладнання» в меню типу є пункт <b>«Для обладнання»</b>.</li><li>Такі позиції позначені крапкою біля типу.</li><li>Пошук <b>«для хроматографа»</b> покаже все, що до нього відмічено.</li></ul></details><details class="hs" data-k="перенести перетягнути копія дублювати видалити скасувати"><summary><span class="hno">8</span><span class="hst"><b>Перенесення, копія, видалення</b><span>Перетягування й скасування</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>Затисніть</b> позицію на пів секунди й перетягніть на іншу полицю чи кімнату.</li><li><b>⧉</b> — копія під оригіналом, екран переходить до неї.</li><li><b>✕</b> — видалити; 7 секунд можна натиснути <b>«Скасувати»</b>.</li></ul></details><details class="hs" data-k="група однакові дубль дублікат"><summary><span class="hno">9</span><span class="hst"><b>Групи й дублікати</b><span>«× 4» та «⚠ Дубль»</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li>Однакові назва й тип на полиці згортаються в одну картку <b>«× 4»</b> з підсумком; натисніть, щоб розгорнути.</li><li>Позиції, що збігаються на 100%, позначені <b>«⚠ Дубль»</b>; позначка «Повні дублікати» вгорі покаже лише їх.</li><li>Змініть хоча б одне поле або видаліть зайву.</li></ul></details></div><div class="hgr" id="hg-find"><h3 class="hgt">Пошук і сканування</h3><details class="hs" data-k="пошук фільтр тип статус прострочено закінчується кімнати"><summary><span class="hno">10</span><span class="hst"><b>Пошук і фільтри</b><span>Де шукати й як звузити</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li>Шукає за назвою, серією, тарою, типом, статусом і секцією.</li><li>Перемикач <b>«У цій кімнаті / У всіх кімнатах»</b>; у другому випадку є кнопка «Відкрити кімнату».</li><li><b>«Усі типи»</b> й <b>«Усі статуси»</b> звужують список.</li><li>Позначки <b>«Прострочено»</b> й <b>«Закінчується за N днів»</b> (строк задає адміністратор, типово 90) — натисніть, щоб лишити тільки їх.</li></ul></details><details class="hs" data-k="скан сканер штрихкод qr камера код апаратний"><summary><span class="hno">11</span><span class="hst"><b>Сканер штрихкодів і QR</b><span>Камера або апаратний сканер</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>«Скан»</b> відкриває камеру; апаратний сканер працює й без кнопки.</li><li><b>Одна позиція</b> — відкривається її картка в потрібній кімнаті й на полиці, з кнопками − і +.</li><li><b>Кілька</b> — список із полицею, серією й терміном; оберіть потрібну.</li><li><b>Не знайдено</b> — форма нової позиції з уже підставленим кодом.</li><li><b>«Підряд»</b> лишає камеру відкритою для приймання чи інвентаризації.</li></ul></details><details class="hs" data-k="gs1 datamatrix пам'ять код серія термін партія"><summary><span class="hno">12</span><span class="hst"><b>Коди GS1 і пам’ять кодів</b><span>Серія й термін заповнюються самі</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li>Із коду GS1 програма бере <b>серію й термін</b>.</li><li>Після першого заповнення запам’ятовує <b>«код → назва, тип, тара, одиниця»</b> — нова партія відкривається майже готовою.</li><li>Інша серія того самого реагенту — кнопка <b>«Нова партія»</b>.</li></ul></details><details class="hs" data-k="прив'язати код штрихкод поле"><summary><span class="hno">13</span><span class="hst"><b>Прив’язати код до позиції</b><span>Поле «Штрихкод / QR»</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li>Відкрийте картку позиції → поле <b>«Штрихкод / QR»</b> → кнопка сканера праворуч.</li><li>Або введіть цифри вручну чи відскануйте апаратним сканером у це поле.</li></ul></details></div><div class="hgr" id="hg-phone"><h3 class="hgt">На телефоні</h3><details class="hs" data-k="телефон картка свайп жест кількість крок"><summary><span class="hno">14</span><span class="hst"><b>Картки й жести</b><span>Відкрити, змінити, видалити</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>Натисніть</b> на картку — відкриються всі поля.</li><li><b>− / +</b> змінюють кількість на крок зі списку «Крок ±».</li><li><b>Свайп уліво</b> — кнопка «Видалити»; сильний свайп і 3 секунди — видалення.</li><li>Унизу завжди є «Пошук», <b>сканер</b> і вибір кімнати.</li></ul></details><details class="hs" data-k="встановити застосунок іконка android iphone"><summary><span class="hno">15</span><span class="hst"><b>Встановлення як застосунок</b><span>Іконка на головному екрані</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>Android / Chrome</b>: кнопка «Встановити» з’являється сама.</li><li><b>iPhone</b>: Safari → «Поділитися» → «На екран „Додому“».</li></ul></details></div><div class="hgr" id="hg-data"><h3 class="hgt">Контроль і дані</h3><details class="hs" data-k="журнал історія хто використав зміни"><summary><span class="hno">16</span><span class="hst"><b>Журнал змін</b><span>Хто, що й коли</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>«Журнал»</b> — додавання, використання, зміни, переміщення й видалення по днях.</li><li>Пошук і фільтри за дією та кімнатою; <b>«Показати»</b> веде до позиції.</li><li><b>«Експорт Excel»</b> — показані записи з аркушами «Використано» й «Користувачі».</li></ul></details><details class="hs" data-k="експорт excel csv звіт друк pdf інвентаризація закінчується"><summary><span class="hno">17</span><span class="hst"><b>Експорт і звіти</b><span>Excel, CSV, друк</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>Excel — усі кімнати</b>: зведення, усі позиції й аркуш на кожну кімнату.</li><li><b>Лише те, що на екрані</b>, звіт <b>«Що закінчується»</b>, <b>бланк інвентаризації</b> (друк / PDF).</li><li><b>Журнал змін за період</b> і простий <b>CSV</b>.</li></ul></details><details class="hs" data-k="резервна копія імпорт csv відновлення backup"><summary><span class="hno">18</span><span class="hst"><b>Резервна копія та імпорт</b><span>Нагадування й відновлення</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li>Якщо копії не було понад тиждень, програма <b>нагадає</b>.</li><li><b>«Імпорт CSV»</b> розкладає позиції по кімнатах і пропускає ті, що вже є.</li></ul></details><details class="hs" data-k="офлайн інтернет синхронізація зв'язок"><summary><span class="hno">19</span><span class="hst"><b>Робота без інтернету</b><span>Офлайн і синхронізація</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li>Без інтернету працювати можна — мітка покаже <b>«Офлайн»</b>.</li><li>Зміни зберігаються на пристрої й потраплять у базу, щойно з’явиться зв’язок.</li></ul></details><details class="hs" data-k="сповіщення термін лист пошта нагадування дзвіночок push"><summary><span class="hno">20</span><span class="hst"><b>Сповіщення про терміни</b><span>Дзвіночок і щотижневий лист</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>Дзвіночок</b> біля заголовка: скільки прострочено й закінчується, вибір порогу (7–90 днів).</li><li><b>«Увімкнути сповіщення»</b> — раз на день браузер нагадає про терміни на цьому пристрої (iPhone — лише якщо програму встановлено на головний екран).</li><li><b>Щотижневий лист</b> на пошту надсилає скрипт Google Apps Script — його один раз налаштовує адміністратор.</li><li>Позначки термінів оновлюються самі опівночі, навіть якщо програма відкрита кілька днів.</li></ul></details><details class="hs" data-k="адмін панель роль доступ користувач кошик копія відкат обслуговування"><summary><span class="hno">21</span><span class="hst"><b>Адмін-панель</b><span>Для адміністраторів: шестерня → «Адмін-панель»</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul><li><b>Огляд</b>: що потребує уваги — заявки, запити на доступ, терміни, низькі залишки, стан копій.</li><li><b>Доступ</b>: ролі «Адмін», «Редактор», «Лише перегляд», кнопки «Надати доступ», «Заблокувати», запити на доступ і журнал входів.</li><li><b>Довідники</b>: перейменувати, об’єднати схожі, змінити порядок і колір, видалити з перенесенням позицій; строк «скоро закінчується» і поріг низького залишку.</li><li><b>Заявки й журнал</b>: історія заявок гостей із фільтрами, правила для гостей, чорний список; у журналі змін — фільтр за людиною й періодом і кнопка <b>«Відкотити»</b>.</li><li><b>Дані</b>: резервні копії (файл, Excel, хмара за розкладом), відновлення, масові операції й <b>кошик</b> на 30 днів.</li><li><b>Система</b>: оновлення в усіх, повідомлення всім, режим обслуговування, обсяг бази й активність.</li></ul></details></div><p class="hnf" hidden>Нічого не знайдено. Спробуйте інше слово або напишіть у підтримку (іконка навушників).</p></div></div>`;
/* Довідка для гостей і ролі «Лише перегляд» */
function helpG(){const anon=!!(auth.currentUser&&auth.currentUser.isAnonymous),g=GR(),mx=+g.max>0?`За один раз можна взяти не більше <b>${fq(+g.max)}</b> одиниць.`:"",nm=g.name===false?"Ім’я можна не вказувати, але так адміністратору простіше.":"Обов’язково вкажіть <b>ім’я</b>, щоб адміністратор знав, хто забрав.";
 const S_=(n,k,t,sub,items,open)=>`<details class="hs"${open?" open":""} data-k="${k}"><summary><span class="hno">${n}</span><span class="hst"><b>${t}</b><span>${sub}</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul>${items.map(x=>`<li>${x}</li>`).join("")}</ul></details>`,G=(id,t,h)=>`<div class="hgr" id="hg-${id}"><h3 class="hgt">${t}</h3>${h}</div>`;
 return `<div class="hd2" role="dialog" aria-modal="true" aria-labelledby="hlt"><button class="x" data-hx aria-label="Закрити">✕</button><h2 id="hlt">Як користуватися</h2><p class="lead">${anon?"Ви в гостьовому режимі: можна переглядати склад і просити забрати позицію.":"Ваша роль — «Лише перегляд»: можна переглядати склад і просити забрати позицію."} Змінювати дані не можна.</p><div class="htop"><input id="hq" type="search" placeholder="Пошук у довідці: забрати, скан, модуль…" autocomplete="off" aria-label="Пошук у довідці"><div class="hnav"><button class="hn" data-hg="start">Початок</button><button class="hn" data-hg="find">Пошук і скан</button><button class="hn" data-hg="take">Забрати</button><button class="hn" data-hg="more">${anon?"Доступ і корисне":"Корисне"}</button><button class="hn hall" data-hall>Розгорнути все</button></div></div><div class="hbody">`+
 G("start","Початок",
  S_(1,"старт почати гість перегляд","Що можна в цьому режимі","Переглядати й брати через заявку",["<b>Переглядати</b> всі модулі, полиці й позиції: назву, серію, кількість, термін.","<b>Шукати</b> й <b>сканувати</b> коди, щоб швидко знайти потрібне.","<b>Забрати</b> позицію зі складу — це заявка, її підтверджує адміністратор.","Змінювати, додавати чи видаляти позиції не можна."],true)+
  S_(2,"екран кнопки панель меню модуль","Що є на екрані","Заголовок і нижня панель",["<b>Логотип</b> — стартовий екран зі списком модулів.","<b>Мітка зв’язку</b>: «Онлайн» або «Офлайн».","<b>Навушники</b> — написати в підтримку, <b>?</b> — ця довідка.","На телефоні внизу: <b>«Пошук»</b>, <b>«Модуль»</b> (вибрати кімнату), <b>«Скан»</b> і <b>«Фільтри»</b>."])+
  S_(3,"модуль кімната полиця секція картка","Модулі, полиці й картки","Як читати склад",["Склад поділено на <b>модулі</b> (кімнати), у них — <b>полиці</b>, на полицях можуть бути <b>секції</b>: «2A», «2B».","Ярлик у правому верхньому куті картки показує точне місце.","Однакові позиції згорнуто в стопку <b>«× 4»</b> з підсумком — натисніть, щоб розгорнути.","<b>Натисніть на картку</b>, щоб побачити всі поля."]))+
 G("find","Пошук і скан",
  S_(4,"пошук фільтр тип статус прострочено","Пошук і фільтри","Знайти потрібну позицію",["Пошук — за назвою, серією, тарою, типом, статусом і секцією.","Перемикач <b>«У цій кімнаті / У всіх кімнатах»</b>.","<b>«Фільтри»</b>: тип, статус, термін придатності.","Позначка <b>«Прострочено»</b> червона, <b>«Закінчується»</b> — жовта.","Деякі модулі, серії чи кількості адміністратор може приховати від гостей."])+
  S_(5,"скан сканер штрихкод qr камера фото","Сканер кодів","Камера або фото",["<b>«Скан»</b> → оберіть «Штрихкод» або «QR-код» і наведіть камеру.","Знайдено одну позицію — відкриється її картка. Кілька — оберіть зі списку.","Дрібний код не читається? Натисніть <b>«Фото»</b> — звичайна камера телефона фокусується краще.","Якщо коду немає в базі, програма про це повідомить: додавати нові позиції може лише співробітник."]))+
 G("take","Забрати зі складу",
  S_(6,"забрати взяти заявка кількість ім'я","Як забрати позицію","Заявка за 3 кроки",["Відкрийте картку позиції — угорі блок <b>«Забрати зі складу»</b>.","Вкажіть <b>кількість</b> кнопками − / + або цифрами. "+mx,nm+" Поле «Для чого» — за бажанням.","Натисніть <b>«Забрати»</b>. Під час сканування в режимі «Підряд» це можна зробити прямо у вікні сканера."])+
  S_(7,"підтвердження статус очікує відхилено підтверджено","Що відбувається із заявкою","Статуси й кількість",["Заявка має статус <b>«очікує підтвердження»</b>, поки її не перегляне адміністратор.","Ви одразу бачите кількість <b>з урахуванням своїх заявок</b>.","Далі статус стане <b>«підтверджено»</b> (кількість на складі зменшиться) або <b>«відхилено»</b>.","Останні заявки видно в картці позиції під кнопкою «Забрати».","Якщо заявки не приймаються, можливо, тривають технічні роботи — спробуйте пізніше."])+
  S_(8,"мої заявки скасувати історія причина сповіщення","Мої заявки","Статуси, скасування, причина відмови",["Кнопка <b>«Заявки»</b> внизу екрана (на комп’ютері — «Мої заявки» на синьому банері).","Видно всі ваші заявки: ті, що чекають, активні броні та історію.","Заявку, яку ще не розглянули, можна <b>скасувати</b>.","Коли адміністратор ухвалить рішення, з’явиться повідомлення, а на кнопці — лічильник. Якщо заявку відхилено, буде видно <b>причину</b>."])+
  S_(9,"кошик кілька позицій одна заявка","Кошик","Кілька позицій однією заявкою",["У картці позиції натисніть <b>«У кошик»</b> замість «Забрати» — і так для кожної позиції.","Угорі з’явиться смужка «У кошику N поз.». Відкрийте її, перевірте кількості, вкажіть ім’я й натисніть <b>«Надіслати кошик»</b>.","Адміністратор підтверджує весь кошик однією кнопкою."])+
  S_(10,"бронювання бронь відкласти зарезервувати попередження термін партія","Бронювання й підказки","Відкласти позицію; попередження",["У картці оберіть <b>«Забронювати»</b> й дату, до якої тримати позицію. Після підтвердження інші бачитимуть, що її відклали.","Щоб отримати заброньоване або зняти бронь, зверніться до адміністратора.","Над кнопкою «Забрати» програма попереджає: <b>термін минув</b> чи спливає, <b>залишилось мало</b>, позицію вже заброньовано або є <b>партія з ранішим терміном</b> — її краще взяти першою."]))+
 G("more",anon?"Доступ і корисне":"Корисне",
  (anon?S_(11,"реєстрація доступ пароль лист заявка","Як отримати повний доступ","Після підтвердження адміністратором",["Ви вже надіслали заявку на реєстрацію з вашої пошти.","Лист не відправився? На синьому банері вгорі є <b>«Відкрити лист ще раз»</b> і <b>«Скопіювати текст заявки»</b>.","Коли адміністратор надасть доступ, на пошту прийде лист, щоб <b>задати пароль</b>. Потім натисніть «Вийти» й увійдіть з email і паролем."]):S_(11,"роль перегляд доступ","Як отримати право змінювати","Роль «Лише перегляд»",["Вашу роль призначив адміністратор.","Щоб змінювати дані, попросіть його змінити роль на «Редактор» або напишіть у підтримку (навушники)."]))+
  S_(12,"встановити застосунок іконка iphone android","Встановлення як застосунок","Іконка на головному екрані",["<b>Android / Chrome</b>: кнопка «Встановити» з’являється сама.","<b>iPhone</b>: Safari → «Поділитися» → «На екран „Додому“»."])+
  S_(13,"підтримка допомога питання помилка","Підтримка","Питання й помилки",["Іконка <b>навушників</b> біля заголовка → опишіть питання → «Надіслати листом».","Якщо пошта не відкрилась — «Скопіювати текст» і надішліть на sclad.support@gmail.com."]))+
 `<p class="hnf" hidden>Нічого не знайдено. Спробуйте інше слово або напишіть у підтримку (іконка навушників).</p></div></div>`}
/* Довідка адмін-панелі */
function helpA(){const S_=(n,k,t,sub,items)=>`<details class="hs" data-k="${k}"><summary><span class="hno">${n}</span><span class="hst"><b>${t}</b><span>${sub}</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul>${items.map(x=>`<li>${x}</li>`).join("")}</ul></details>`,G=(id,t,h)=>`<div class="hgr" id="hg-${id}"><h3 class="hgt">${t}</h3>${h}</div>`;
 return `<div class="hd2" role="dialog" aria-modal="true" aria-labelledby="hlt"><button class="x" data-hx aria-label="Закрити">✕</button><h2 id="hlt">Адмін-панель: як користуватися</h2><p class="lead">Усі зміни зберігаються одразу. Після дії ви залишаєтеся на тій самій вкладці.</p><div class="htop"><input id="hq" type="search" placeholder="Пошук: роль, кошик, копія, відкат…" autocomplete="off" aria-label="Пошук у довідці"><div class="hnav"><button class="hn" data-hg="st">Початок</button><button class="hn" data-hg="ov">Огляд</button><button class="hn" data-hg="us">Доступ</button><button class="hn" data-hg="ls">Довідники</button><button class="hn" data-hg="hq">Заявки й журнал</button><button class="hn" data-hg="dt">Дані</button><button class="hn" data-hg="sy">Система</button><button class="hn hall" data-hall>Розгорнути все</button></div></div><div class="hbody">`+
 G("st","Початок",
  S_(1,"відкрити панель вкладки шестерня повернутися escape","Як відкрити й як тут рухатися","Вкладки, лічильники, повернення",["Відкривається через <b>шестерню → «Адмін-панель»</b> (на комп’ютері — кнопка «Адмін-панель» на панелі дій). Бачать її лише адміністратори.","Угорі <b>шість вкладок</b>. Число на вкладці — скільки там чекає вашої уваги.","Вікна підтвердження (заявки гостей, журнал, «Оновити в усіх») відкриваються <b>поверх панелі</b>; закрили — і ви знову на тій самій вкладці.","Деякі картки ведуть на склад (наприклад, «Прострочено»). Щоб повернутися, натисніть <b>«← Адмін-панель»</b> угорі екрана.","<b>Esc</b> закриває лише верхнє вікно; <b>✕</b> закриває панель."])+
  S_(2,"перше налаштування ролі правила firestore rules адміністратор","Перше налаштування ролей","Робиться один раз",["Вкладка «Доступ» → <b>«Я адміністратор»</b>: ви отримуєте роль «Адмін».","Попросіть усіх співробітників зайти в програму хоча б раз і призначте кожному роль.","Лише після цього опублікуйте нові правила у Firebase (файл <b>firestore.rules</b>: Firestore → Rules). Хто залишиться без ролі, побачить «Доступ ще не надано».","Поки правила не опубліковані, ролі діють лише в інтерфейсі програми."]))+
 G("ov","Огляд",
  S_(3,"огляд увага картки залишок стан база версія","Вкладка «Огляд»","Що потребує уваги",["Рядок угорі: <b>«Потребує уваги»</b> з переліком проблем або <b>«Усе в порядку ✓»</b>.","Картки натискаються: <b>«Заявки гостей»</b> відкриває вікно підтвердження, <b>«Запити на доступ»</b> — вкладку «Доступ».","<b>«Прострочено»</b>, <b>«Закінчується»</b>, <b>«Нульовий або низький залишок»</b>, <b>«Повні дублікати»</b> показують ці позиції на складі в усіх кімнатах.","<b>Найменші залишки</b> — натисніть на позицію, щоб відкрити її картку.","<b>Стан бази</b>: кількість позицій, кімнат і користувачів, дата резервної копії; <b>версія</b> й остання розсилка оновлення."]))+
 G("us","Доступ",
  S_(4,"роль адмін редактор перегляд права","Ролі й що вони дозволяють","Адмін, Редактор, Лише перегляд",["<b>Адмін</b> — усе, включно з адмін-панеллю.","<b>Редактор</b> — додає, змінює, переносить і видаляє позиції; панелі не бачить.","<b>Лише перегляд</b> — бачить склад і може створювати заявки «Забрати», як гість.","Під час <b>режиму обслуговування</b> редактори тимчасово працюють лише на перегляд."])+
  S_(5,"надати доступ email обліковий запис пароль запрошення","Надати доступ новій людині","Форма «Надати доступ»",["Введіть <b>email</b>, за бажанням ім’я, оберіть роль → <b>«Надати доступ»</b>.","Програма створить обліковий запис, а Firebase надішле людині <b>лист, щоб задати пароль</b>.","Якщо такий email уже є — йому просто оновиться роль.","Якщо створення облікових записів у Firebase вимкнено, додайте людину в консолі (Authentication → Add user): роль застосується під час першого входу."])+
  S_(6,"запит реєстрація прийняти відхилити","Запити на доступ","Від тих, хто натиснув «Бажаю зареєструватися»",["Нові запити видно тут і на жовтій смужці на головному екрані.","Оберіть роль і натисніть <b>«Прийняти»</b> — далі все як у «Надати доступ».","<b>«Відхилити»</b> — запит переходить у «Розглянуті запити»."])+
  S_(7,"користувачі змінити роль заблокувати пароль журнал входів","Користувачі й журнал входів","Роль, блокування, пароль",["Змінити роль — у списку біля людини. Свою роль адміністратора змінити не можна, щоб не втратити доступ.","<b>«Заблокувати»</b> — людину одразу виводить із програми; <b>«Розблокувати»</b> повертає доступ.","<b>«Пароль»</b> — надіслати лист для зміни пароля.","<b>Журнал входів</b> — останні 40 входів: коли, хто й з якого пристрою."]))+
 G("ls","Довідники",
  S_(8,"налаштування скоро закінчується поріг низький залишок за замовчуванням","Налаштування","Строки й значення за замовчуванням",["<b>«Скоро закінчується»</b> — за скільки днів до кінця терміну позначати жовтим (типово 90).","<b>Поріг низького залишку</b> — кількість, не більша за це число, вважається низькою (0 — лише порожні).","<b>Тип, статус і одиниця за замовчуванням</b> підставляються в нову позицію.","Щоб зберегти число, натисніть Enter або перейдіть до іншого поля."])+
  S_(9,"тип статус тара одиниці секції додати змінити видалити порядок колір","Списки: типи, статуси, тара, одиниці, секції","Додати, змінити, впорядкувати",["<b>Додати</b> — поле внизу списку. Значення, що відрізняється лише регістром, не додасться.","<b>«Змінити»</b> — нова назва з’явиться в усіх позиціях. Якщо така назва вже є, значення об’єднаються.","<b>▲ ▼</b> — порядок у меню вибору.","<b>Колір</b> — для типів і статусів; «авто» повертає стандартний.","<b>«Видалити»</b> — якщо значення використовується, оберіть, на яке перенести позиції."])+
  S_(10,"схожі дублікати обєднати реактив","Схожі значення","Об’єднання «Реактив» і «реактив»",["Програма сама знаходить значення, що відрізняються лише регістром чи пробілами.","<b>«Об’єднати»</b> — усі позиції отримають перше значення, зайві зникнуть зі списку."]))+
 G("hq","Заявки й журнал",
  S_(11,"гості правила максимум ім'я чорний список блок день бронювання бачать серії кількість модулі","Правила для гостей","Ліміти, бронювання, що бачать гості",["<b>Максимум за один раз</b> — гість не зможе попросити більше (0 — без обмеження). <b>Заявок на день</b> — скільки заявок один гість може створити за добу.","<b>Ім’я обов’язкове</b> — вимикайте, якщо імена не потрібні.","<b>Бронювання</b> — дозволити гостям відкладати позиції й задати найдовший строк броні.","<b>Що бачать гості</b> — приховати серії, кількість або залишити лише окремі модулі. Це обмеження інтерфейсу, не захист даних.","<b>Чорний список</b> — кнопка <b>«Блок»</b> в історії заявок; <b>«Прибрати»</b> повертає право на заявки."])+
  S_(12,"підтвердити відхилити заявка гостя кількість кошик причина бронь видати сповіщення","Підтвердження заявок гостей","Кошики, причина відмови, броні",["<b>«Відкрити»</b> → для кожної заявки видно, хто, що, скільки й навіщо. Кількість можна виправити кнопками − / +.","<b>«Підтвердити»</b> зменшує кількість на складі й пише в журнал з ім’ям гостя. <b>«Відхилити»</b> — можна вказати <b>причину</b>, гість її побачить.","<b>Кошик</b> (кілька позицій однією заявкою) обведено пунктиром: «Підтвердити кошик» або «Відхилити кошик» — усе разом.","<b>Бронь</b>: «Підтвердити бронь» відкладає позицію, кількість не змінюється. В «Активних бронях» — <b>«Видати»</b> (кількість зменшиться) або <b>«Зняти бронь»</b>; прострочені броні позначено червоним.","Коли програма відкрита у фоні й сповіщення дозволено (дзвіночок), про нові заявки й запити на доступ з’являється системне повідомлення. Лист на пошту надсилає скрипт «Shelfff сповіщення»."])+
  S_(13,"історія заявок фільтр період гість статус","Історія заявок","Фільтри й підсумок",["Останні 300 заявок із фільтром за <b>гостем</b>, <b>статусом</b> і <b>періодом</b>.","Під фільтрами — скільки всього взято за підтвердженими заявками."])+
  S_(14,"журнал змін відкат відкотити фільтр людина період експорт","Журнал змін і відкат правок","Кнопка «Відкотити»",["<b>«Відкрити журнал»</b> — фільтри за дією, кімнатою, <b>людиною</b> й <b>періодом</b>, пошук за назвою.","<b>«Відкотити»</b> біля зміни повертає попереднє значення: кількість, поле позиції або переміщення.","Відкочені записи позначені <b>«відкочено»</b>, а сам відкат теж потрапляє в журнал.","Видалені позиції повертайте з <b>кошика</b> (вкладка «Дані»).","<b>«Експорт Excel»</b> — записи, що зараз показані."]))+
 G("dt","Дані",
  S_(15,"резервна копія хмара файл json excel розклад автокопія","Резервні копії","Хмара, файл, розклад",["<b>«У хмару»</b> — копія зберігається в базі; <b>«Файл JSON»</b> — на ваш пристрій; <b>«Excel»</b> — таблиця для перегляду.","<b>Автоматична копія</b>: щодня, щотижня або щомісяця. Створюється, коли адміністратор відкриває програму й минув строк.","Зберігаються <b>6 останніх</b> хмарних копій. Біля кожної: «Відновити», «Завантажити», <b>✕</b> (натисніть двічі, щоб видалити)."])+
  S_(16,"відновити відновлення замінити повністю додати оновити","Відновлення з копії","Два режими",["Відновити можна з хмарної копії або з файлу JSON.","<b>«Додати й оновити»</b> — позиції з копії повертаються, нові позиції залишаються.","<b>«Замінити повністю»</b> — база стане як у копії, зайві позиції підуть у кошик.","Перед відновленням варто зробити свіжу копію."])+
  S_(17,"масові операції перенести полицю статус дублікати","Масові операції","Багато позицій за раз",["<b>Перенести всю полицю</b> — усі позиції на іншу полицю, зокрема в іншу кімнату.","<b>Змінити статус списком</b> — оберіть кімнату, тип, поточний статус і термін; кнопка показує, скільки позицій зміниться.","<b>Видалити дублі</b> — з кожної групи повних дублікатів лишається одна позиція, решта йде в кошик.","Усі масові дії записуються в журнал."])+
  S_(18,"кошик видалені відновити 30 днів очистити","Кошик","30 днів на відновлення",["Сюди потрапляє все видалене: окремі позиції, позиції з видаленої полиці чи кімнати, дублі.","<b>«Відновити»</b> — позиція повертається на своє місце. Якщо кімнату видалено, — у відкриту зараз кімнату.","<b>«Відновити все»</b> й <b>«Очистити»</b> (натисніть двічі). Через 30 днів записи видаляються самі."]))+
 G("sy","Система",
  S_(19,"оновити в усіх нова версія розсилка","Оновити в усіх","Після заміни файлу на GitHub",["<b>«Розіслати»</b> → <b>«М’яко»</b>: програма оновиться в кожного, щойно людина завершить поточну дію.","<b>«Негайно»</b> — оновлення без очікування."])+
  S_(20,"повідомлення всім режим обслуговування технічні роботи","Повідомлення й режим обслуговування","Оголошення та технічні роботи",["<b>Повідомлення всім</b> — смужка вгорі в усіх відкритих копіях; кожен може її закрити, «Прибрати» знімає для всіх.","<b>Режим обслуговування</b> — редактори тимчасово лише переглядають, гості не створюють заявки. Не забудьте вимкнути."])+
  S_(21,"використання база обсяг ліміт firebase активність","Використання бази","Обсяг і активність",["Лічильники позицій, записів журналу, заявок, кошика, входів і копій.","<b>Обсяг</b> — приблизна оцінка відносно безкоштовного 1 ГБ Firebase. Фото й файли з карток враховано за їхнім справжнім розміром, вони зазвичай займають найбільше місця.","<b>Активність за 7 днів</b> — скільки дій записано щодня; безкоштовний ліміт — 20 000 записів на добу."]))+
 `<p class="hnf" hidden>Нічого не знайдено. Спробуйте інше слово.</p></div></div>`}

function helpOpen(html,grp){if($("#help"))return;const o=document.createElement("div");o.id="help";o.innerHTML=html||(RO?helpG():HELP);document.body.append(o);o.querySelector(".x").focus();
const x=()=>{o.remove();removeEventListener("keydown",k,true);$("#hlp").focus()},k=e=>{if(e.key=="Escape"){e.stopPropagation();x()}};
const hq=o.querySelector("#hq"),hs=[...o.querySelectorAll(".hs")],hgr=[...o.querySelectorAll(".hgr")],nf=o.querySelector(".hnf"),hall=o.querySelector("[data-hall]");
hq.addEventListener("input",()=>{const q=hq.value.trim().toLowerCase();let n=0;hs.forEach(d=>{const hit=!q||(d.dataset.k+" "+d.textContent).toLowerCase().includes(q);d.hidden=!hit;if(hit)n++;if(q)d.open=hit});
hgr.forEach(g=>g.hidden=![...g.querySelectorAll(".hs")].some(d=>!d.hidden));nf.hidden=n>0;if(!q)hs.forEach((d,i)=>d.open=i==0)});
o.addEventListener("click",e=>{const g=e.target.closest("[data-hg]");if(g){e.stopPropagation();const t=o.querySelector("#hg-"+g.dataset.hg);hq.value="";hq.dispatchEvent(new Event("input"));t.querySelectorAll(".hs").forEach(d=>d.open=true);t.scrollIntoView({block:"start",behavior:"smooth"});return}
if(e.target.closest("[data-hall]")){e.stopPropagation();const all=hs.every(d=>d.open||d.hidden);hs.forEach(d=>{if(!d.hidden)d.open=!all});hall.textContent=all?"Розгорнути все":"Згорнути все";return}},true);
if(grp){const t=o.querySelector("#hg-"+grp);if(t){hs.forEach(d=>d.open=false);t.querySelectorAll(".hs").forEach(d=>d.open=true);setTimeout(()=>t.scrollIntoView({block:"start"}),30)}}else if(html)hs.forEach((d,i)=>d.open=i==0);
if(matchMedia("(hover:hover)").matches&&!grp)setTimeout(()=>hq.focus({preventScroll:true}),50);
o.addEventListener("click",e=>{e.stopPropagation();if(e.target==o||e.target.closest("[data-hx]"))x()});addEventListener("keydown",k,true)}
$("#hlp").addEventListener("click",e=>{e.stopPropagation();helpOpen()});
let sw=null,tt=null;const WK="sklad-w";
function snowOn(){if(sw||matchMedia("(prefers-reduced-motion:reduce)").matches)return;const c=document.createElement("canvas");c.id="snow";document.body.prepend(c);
const x=c.getContext("2d"),dk=matchMedia("(prefers-color-scheme:dark)");let w=0,h=0,f=[],raf=0;
const mk=y=>({x:Math.random()*w,y:y?Math.random()*h:-8,r:1+Math.random()*2.6,v:.3+Math.random()*.9,s:Math.random()*6.28,o:.45+Math.random()*.5});
const rs=()=>{const d=devicePixelRatio||1;w=innerWidth;h=innerHeight;c.width=w*d;c.height=h*d;x.setTransform(d,0,0,d,0,0);const n=Math.round(Math.min(120,w*h/14000));while(f.length<n)f.push(mk(1));f.length=n};
const tick=()=>{x.clearRect(0,0,w,h);const k=dk.matches?"255,255,255":"130,170,210";for(const p of f){p.y+=p.v;p.s+=.01;p.x+=Math.sin(p.s)*.4;if(p.y>h+6)Object.assign(p,mk(0));x.beginPath();x.arc(p.x,p.y,p.r,0,6.283);x.fillStyle=`rgba(${k},${p.o})`;x.fill()}raf=requestAnimationFrame(tick)};
rs();addEventListener("resize",rs);tick();sw=()=>{cancelAnimationFrame(raf);removeEventListener("resize",rs);c.remove()}}
function winter(on){document.documentElement.toggleAttribute("data-winter",on);try{on?localStorage.setItem(WK,"1"):localStorage.removeItem(WK)}catch(e){}
const m=document.querySelector('meta[name="theme-color"]');if(m)m.content=on?"#2a6aa0":"#0f5c63";if(on)snowOn();else if(sw){sw();sw=null}}
function toast(t){let el=$("#toast");if(!el){el=document.createElement("div");el.id="toast";document.body.append(el)}el.textContent=t;requestAnimationFrame(()=>el.classList.add("on"));clearTimeout(tt);tt=setTimeout(()=>el.classList.remove("on"),2200)}
function nik(){if($("#nik"))return;const o=document.createElement("div");o.id="nik";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");
o.innerHTML='<figure><img src="nikitos.jpg" alt="Нікітос"><button type="button" aria-label="Закрити">✕</button></figure>';
const x=()=>{o.remove();removeEventListener("keydown",k)},k=e=>{if(e.key=="Escape")x()};
o.addEventListener("click",e=>{if(e.target==o||e.target.closest("button"))x();e.stopPropagation()});addEventListener("keydown",k);document.body.append(o);o.querySelector("button").focus()}
try{if(localStorage.getItem(WK))winter(true);localStorage.removeItem("sklad-n")}catch(e){}
const GIFT='<svg viewBox="0 0 64 64" aria-hidden="true"><path d="M32 18c-6-10-17-9-16-2 1 5 10 5 16 2zm0 0c6-10 17-9 16-2-1 5-10 5-16 2z" fill="#f4c542" stroke="#c9971a" stroke-width="1.5"/><rect x="8" y="20" width="48" height="12" rx="3" fill="#d6332f"/><rect x="11" y="32" width="42" height="26" rx="3" fill="#e8463f"/><rect x="11" y="32" width="42" height="4" fill="#000" opacity=".12"/><rect x="28" y="20" width="8" height="38" fill="#f4c542"/><rect x="28" y="20" width="8" height="38" fill="#fff" opacity=".15"/></svg>';
const SLEIGH='<svg viewBox="0 0 300 110" aria-hidden="true"><defs><g id="rd"><path d="M30 60l-8 22M36 62l-2 22M56 60l8 20M62 58l12 16" stroke="#6b4226" stroke-width="4" stroke-linecap="round"/><ellipse cx="46" cy="55" rx="24" ry="11" fill="#9a6440"/><path d="M26 52q-6-10-8-16l9-3q3 8 8 13z" fill="#9a6440"/><ellipse cx="17" cy="35" rx="9" ry="6.5" fill="#9a6440"/><path d="M18 29q-2-10-8-14M14 22l-7 1M20 29q4-10 1-17M21 20l6-4" stroke="#6b4226" stroke-width="2.5" fill="none" stroke-linecap="round"/><circle cx="16" cy="33" r="1.6" fill="#1b1b1b"/><path d="M68 52q8-2 10 4" stroke="#9a6440" stroke-width="5" fill="none" stroke-linecap="round"/></g></defs><use href="#rd"/><use href="#rd" x="74" y="4"/><circle cx="8.5" cy="36" r="3.4" fill="#e53935"/><path d="M60 50q60-14 112 2M134 54q20-6 38-2" stroke="#e0b23a" stroke-width="2" fill="none"/><path d="M168 96h104q18 0 16-16" stroke="#e0b23a" stroke-width="4" fill="none" stroke-linecap="round"/><path d="M190 86v10M262 86v10" stroke="#e0b23a" stroke-width="3"/><ellipse cx="266" cy="44" rx="17" ry="15" fill="#8a5a2b"/><path d="M258 31q8-6 16 0" stroke="#6b4420" stroke-width="3" fill="none"/><circle cx="232" cy="52" r="16" fill="#d32f2f"/><circle cx="224" cy="34" r="8" fill="#f6cba9"/><path d="M216 36q8 16 17 0q-2 9-8 10q-7-1-9-10z" fill="#fff"/><path d="M215 30q8-16 22-6l-2 4q-9-3-20 2z" fill="#d32f2f"/><path d="M236 24q8 0 10 8" stroke="#d32f2f" stroke-width="5" fill="none" stroke-linecap="round"/><circle cx="247" cy="33" r="3.5" fill="#fff"/><path d="M214 30q10-5 22-1" stroke="#fff" stroke-width="3.5" fill="none" stroke-linecap="round"/><path d="M170 58q0 28 26 28h70q20 0 20-24v-6h-40l-6 10h-56q-8 0-10-8z" fill="#c62828"/><path d="M170 58q-8-2-6 6" stroke="#e0b23a" stroke-width="3" fill="none"/><path d="M180 78h96" stroke="#e0b23a" stroke-width="2.5" opacity=".8"/></svg>';
let stT=null;const RM=()=>matchMedia("(prefers-reduced-motion:reduce)").matches;
function giftDrop(x){const g=document.createElement("button");g.className="gift";g.type="button";g.setAttribute("aria-label","Подарунок");g.innerHTML=GIFT;
const end=innerHeight-68-28-(isM()?76:0);x=Math.max(12,Math.min(x,innerWidth-80));g.style.left=x+"px";
const fin=()=>{g.style.top=end+"px";g.style.transform="";g.classList.add("idle");toast("🎁 Санта щось залишив")};
g.addEventListener("click",e=>{e.stopPropagation();g.remove();nik()});document.body.append(g);
if(RM()){fin();return}const y0=innerHeight*.09+60;g.style.top=y0+"px";
const an=g.animate([{transform:"translateY(0) rotate(-20deg)"},{transform:`translateY(${(end-y0)*.6}px) rotate(14deg)`,offset:.6},{transform:`translateY(${end-y0}px) rotate(0)`}],{duration:2800,easing:"ease-in"});an.onfinish=fin}
function santa(){if(document.hidden){document.addEventListener("visibilitychange",santa,{once:true});return}
if(!document.documentElement.hasAttribute("data-winter"))return;
if(RM())return giftDrop(innerWidth/2-34);
const s=document.createElement("div");s.className="santa";s.innerHTML=SLEIGH;document.body.append(s);
setTimeout(()=>{const r=s.getBoundingClientRect();giftDrop(r.left+r.width*.82)},4800);s.addEventListener("animationend",e=>{if(e.target==s)s.remove()})}
function xmas(on){clearTimeout(stT);document.removeEventListener("visibilitychange",santa);if(on)stT=setTimeout(santa,180000);else document.querySelectorAll(".santa,.gift").forEach(n=>n.remove())}
const EGG={"зимовий настрій":()=>{const on=!document.documentElement.hasAttribute("data-winter");winter(on);xmas(on);toast(on?"❄ Зимовий настрій":"Зиму вимкнено")},
"нікітос":nik};
$("#q").addEventListener("input",e=>{const v=e.target.value,g=EGG[v.trim().toLowerCase().replace(/\s+/g," ")];
if(g){e.target.value="";F.q="";e.target.blur();g();return render()}
F.q=v;render()});
$("#ft").addEventListener("change",e=>{F.t=e.target.value;render()});
$("#fs").addEventListener("change",e=>{F.s=e.target.value;render()});
/* Експорт CSV: усі кімнати */
const CSVH=["Кімната","Полиця","Секція","Тип","Назва","Номер серії","Тара","Статус","Кількість","Одиниця","Дата консервування","Зберігати до","Термін","Для обладнання"];
function csvAll(){const c=v=>`"${String(v??"").replace(/"/g,'""')}"`,now=new Date(),pd=n=>String(n).padStart(2,"0");
const stamp=`${pd(now.getDate())}.${pd(now.getMonth()+1)}.${now.getFullYear()} ${pd(now.getHours())}:${pd(now.getMinutes())}`;
const EXL={bad:"Прострочено",get soon(){return"Закінчується ≤"+SOOND+" дн."}},known=new Set(S.rooms.map(r=>r.id)),rooms=[...S.rooms];
if(S.rows.some(r=>!known.has(rm(r))))rooms.push({id:"__",name:"Без кімнати"});
const out=[["СКЛАДСЬКИЙ ОБЛІК — повний експорт"],["Створено: "+stamp+" · "+me()],[`Усього: ${S.rows.length} поз. у ${rooms.length} кімн.`],[]];
for(const ro of rooms){const RS=S.rows.filter(r=>ro.id=="__"?!known.has(rm(r)):rm(r)==ro.id),sh=ro.id=="__"?[]:shOfRoom(ro.id),si=x=>{const i=sh.indexOf(x);return i<0?999:i};
RS.sort((x,y)=>si(x.shelf)-si(y.shelf)||String(x.sec||"").localeCompare(String(y.sec||""))||x.ord-y.ord);
const bd=RS.filter(r=>ex(r)=="bad").length;
out.push([`■ ${ro.name}`,`${RS.length} поз.`,...(bd?[`прострочено: ${bd}`]:[])]);out.push(CSVH);
for(const r of RS)out.push([ro.name,shL(r.shelf),r.sec||"",r.type,r.name,r.lot||"",r.pack,r.status,r.qty==null?"":fq(r.qty),r.unit||"",r.made?fd(r.made):"",r.exp?fd(r.exp):"",EXL[ex(r)]||"",r.eq||""]);
if(!RS.length)out.push(["(порожньо)"]);out.push([])}
const csv="﻿"+out.map(x=>x.map(c).join(";")).join("\r\n");
const a=document.createElement("a");a.href=URL.createObjectURL(new Blob([csv],{type:"text/csv;charset=utf-8"}));a.download=`sklad-povnyi-${now.getFullYear()}-${pd(now.getMonth()+1)}-${pd(now.getDate())}.csv`;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),1e4);
markBackup();toast(`CSV: ${S.rows.length} поз. з ${rooms.length} кімн.`)}
/* ===== Мінімальний генератор XLSX (без бібліотек, працює офлайн) ===== */
const XL=(()=>{const T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0}
const crc=b=>{let c=~0;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(~c)>>>0},en=new TextEncoder();
const x=v=>String(v??"").replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c])).replace(/[\u0000-\u0008\u000B\u000C\u000E-\u001F]/g,"");
function zip(files){const P=[],C=[];let off=0;for(const f of files){const nb=en.encode(f.n),db=en.encode(f.d),c=crc(db),h=new DataView(new ArrayBuffer(30));
h.setUint32(0,0x04034b50,true);h.setUint16(4,20,true);h.setUint16(6,0x800,true);h.setUint16(12,0x21,true);h.setUint32(14,c,true);h.setUint32(18,db.length,true);h.setUint32(22,db.length,true);h.setUint16(26,nb.length,true);
P.push(new Uint8Array(h.buffer),nb,db);const d=new DataView(new ArrayBuffer(46));d.setUint32(0,0x02014b50,true);d.setUint16(4,20,true);d.setUint16(6,20,true);d.setUint16(8,0x800,true);d.setUint16(14,0x21,true);
d.setUint32(16,c,true);d.setUint32(20,db.length,true);d.setUint32(24,db.length,true);d.setUint16(28,nb.length,true);d.setUint32(42,off,true);C.push(new Uint8Array(d.buffer),nb);off+=30+nb.length+db.length}
const cs=C.reduce((a,b)=>a+b.length,0),e=new DataView(new ArrayBuffer(22));e.setUint32(0,0x06054b50,true);e.setUint16(8,files.length,true);e.setUint16(10,files.length,true);e.setUint32(12,cs,true);e.setUint32(16,off,true);
return new Blob([...P,...C,new Uint8Array(e.buffer)],{type:"application/vnd.openxmlformats-officedocument.spreadsheetml.sheet"})}
const col=i=>{let s="";i++;while(i){const m=(i-1)%26;s=String.fromCharCode(65+m)+s;i=(i-m-1)/26}return s};
/* стилі: 0 звич., 1 заголовок, 2 шапка таблиці, 3 клітинка, 4 прострочено, 5 закінчується, 6 підзаголовок, 7 смуга кімнати, 8 жирна клітинка, 9 підсумок, 10 дубль */
const STY=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><styleSheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">
<fonts count="6"><font><sz val="11"/><name val="Calibri"/></font><font><b/><sz val="16"/><color rgb="FF0F5C63"/><name val="Calibri"/></font><font><b/><sz val="11"/><color rgb="FFFFFFFF"/><name val="Calibri"/></font><font><i/><sz val="10"/><color rgb="FF6B7C80"/><name val="Calibri"/></font><font><b/><sz val="13"/><color rgb="FF0F5C63"/><name val="Calibri"/></font><font><b/><sz val="11"/><name val="Calibri"/></font></fonts>
<fills count="7"><fill><patternFill patternType="none"/></fill><fill><patternFill patternType="gray125"/></fill><fill><patternFill patternType="solid"><fgColor rgb="FF0F5C63"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFBE0DE"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFF1C9"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFDCECEC"/></patternFill></fill><fill><patternFill patternType="solid"><fgColor rgb="FFFFE3BF"/></patternFill></fill></fills>
<borders count="2"><border/><border><left style="thin"><color rgb="FFD0D8D6"/></left><right style="thin"><color rgb="FFD0D8D6"/></right><top style="thin"><color rgb="FFD0D8D6"/></top><bottom style="thin"><color rgb="FFD0D8D6"/></bottom></border></borders>
<cellStyleXfs count="1"><xf numFmtId="0" fontId="0" fillId="0" borderId="0"/></cellStyleXfs><cellXfs count="11"><xf numFmtId="0" fontId="0" fillId="0" borderId="0" xfId="0"/><xf borderId="0" fillId="0" numFmtId="0" xfId="0" fontId="1" applyFont="1"/><xf numFmtId="0" xfId="0" fontId="2" fillId="2" borderId="1" applyFont="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="center" wrapText="1"/></xf>
<xf fillId="0" fontId="0" numFmtId="0" xfId="0" borderId="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="0" numFmtId="0" xfId="0" fillId="3" borderId="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf><xf fontId="0" numFmtId="0" xfId="0" fillId="4" borderId="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf>
<xf borderId="0" fillId="0" numFmtId="0" xfId="0" fontId="3" applyFont="1"/><xf borderId="0" numFmtId="0" xfId="0" fontId="4" fillId="5" applyFont="1" applyFill="1"/><xf fillId="0" numFmtId="0" xfId="0" fontId="5" borderId="1" applyFont="1" applyBorder="1"/><xf numFmtId="0" xfId="0" fontId="5" fillId="5" borderId="1" applyFont="1" applyFill="1" applyBorder="1"/><xf fontId="0" numFmtId="0" xfId="0" fillId="6" borderId="1" applyFill="1" applyBorder="1" applyAlignment="1"><alignment vertical="top" wrapText="1"/></xf></cellXfs><cellStyles count="1"><cellStyle name="Normal" xfId="0" builtinId="0"/></cellStyles></styleSheet>`;
function sheet(sh){let xml='<?xml version="1.0" encoding="UTF-8" standalone="yes"?><worksheet xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main">';
if(sh.freeze)xml+=`<sheetViews><sheetView workbookViewId="0"><pane ySplit="${sh.freeze}" topLeftCell="A${sh.freeze+1}" activePane="bottomLeft" state="frozen"/></sheetView></sheetViews>`;
if(sh.cols)xml+="<cols>"+sh.cols.map((w,i)=>`<col min="${i+1}" max="${i+1}" width="${w}" customWidth="1"/>`).join("")+"</cols>";
xml+="<sheetData>";sh.rows.forEach((row,ri)=>{if(!row)return;const st=row.s,cells=row.c||row;xml+=`<row r="${ri+1}"${row.h?` ht="${row.h}" customHeight="1"`:""}>`;
cells.forEach((v,ci)=>{if(v==null||v==="")return;let s=st||0,val=v;if(typeof v=="object"){s=v.s??s;val=v.v}if(val==null||val==="")return;const r=col(ci)+(ri+1);
xml+=typeof val=="number"&&isFinite(val)?`<c r="${r}" s="${s}"><v>${val}</v></c>`:`<c r="${r}" s="${s}" t="inlineStr"><is><t xml:space="preserve">${x(val)}</t></is></c>`});xml+="</row>"});
xml+="</sheetData>";if(sh.filter)xml+=`<autoFilter ref="${sh.filter}"/>`;if(sh.merge&&sh.merge.length)xml+=`<mergeCells count="${sh.merge.length}">`+sh.merge.map(m=>`<mergeCell ref="${m}"/>`).join("")+"</mergeCells>";
return xml+'<pageMargins left="0.5" right="0.5" top="0.6" bottom="0.6" header="0.3" footer="0.3"/><pageSetup orientation="landscape" fitToWidth="1" fitToHeight="0"/></worksheet>'}
function book(sheets){const used=new Set();sheets.forEach((s,i)=>{let n=String(s.name||"Аркуш").replace(/[\[\]:*?\/\\]/g," ").slice(0,31).trim()||"Аркуш",b=n,k=2;while(used.has(n.toLowerCase()))n=(b.slice(0,27)+" ("+k+++")");used.add(n.toLowerCase());s.name=n});
const F=[{n:"[Content_Types].xml",d:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/xl/workbook.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.sheet.main+xml"/><Override PartName="/xl/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.styles+xml"/>'+sheets.map((s,i)=>`<Override PartName="/xl/worksheets/sheet${i+1}.xml" ContentType="application/vnd.openxmlformats-officedocument.spreadsheetml.worksheet+xml"/>`).join("")+"</Types>"},
{n:"_rels/.rels",d:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="xl/workbook.xml"/></Relationships>'},
{n:"xl/workbook.xml",d:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><workbook xmlns="http://schemas.openxmlformats.org/spreadsheetml/2006/main" xmlns:r="http://schemas.openxmlformats.org/officeDocument/2006/relationships"><sheets>'+sheets.map((s,i)=>`<sheet name="${x(s.name)}" sheetId="${i+1}" r:id="rId${i+1}"/>`).join("")+"</sheets>"+
(sheets.some(s=>s.filter)?"<definedNames>"+sheets.map((s,i)=>s.filter?`<definedName name="_xlnm._FilterDatabase" localSheetId="${i}" hidden="1">'${x(s.name.replace(/'/g,"''"))}'!${s.filter.replace(/([A-Z]+)(\d+)/g,"$$$1$$$2")}</definedName>`:"").join("")+"</definedNames>":"")+"</workbook>"},
{n:"xl/_rels/workbook.xml.rels",d:'<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships">'+sheets.map((s,i)=>`<Relationship Id="rId${i+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/worksheet" Target="worksheets/sheet${i+1}.xml"/>`).join("")+`<Relationship Id="rId${sheets.length+1}" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>`},
{n:"xl/styles.xml",d:STY},...sheets.map((s,i)=>({n:`xl/worksheets/sheet${i+1}.xml`,d:sheet(s)}))];return zip(F)}
return{book,col}})();

/* ===== Експорт: меню й звіти ===== */
const pd2=n=>String(n).padStart(2,"0"),nowS=()=>{const d=new Date();return`${pd2(d.getDate())}.${pd2(d.getMonth()+1)}.${d.getFullYear()} ${pd2(d.getHours())}:${pd2(d.getMinutes())}`},dayS=()=>{const d=new Date();return`${d.getFullYear()}-${pd2(d.getMonth()+1)}-${pd2(d.getDate())}`};
function saveBlob(b,name){const a=document.createElement("a");a.href=URL.createObjectURL(b);a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(a.href),1e4)}
const EXL2={bad:"Прострочено",get soon(){return"Закінчується ≤"+SOOND+" дн."}},rowSt=r=>DUP.has(r.id)?10:ex(r)=="bad"?4:ex(r)=="soon"?5:3;
const roomsAll=()=>{const known=new Set(S.rooms.map(r=>r.id)),L=[...S.rooms];if(S.rows.some(r=>!known.has(rm(r))))L.push({id:"__",name:"Без кімнати"});return{L,known}};
function sortRows(RS,roomId){const sh=roomId=="__"?[]:shOfRoom(roomId),si=x=>{const i=sh.indexOf(x);return i<0?999:i};return RS.sort((x,y)=>si(x.shelf)-si(y.shelf)||String(x.sec||"").localeCompare(String(y.sec||""))||x.ord-y.ord)}
const HX=["Полиця","Секція","Місце","Тип","Назва","Номер серії","Тара","Статус","Кількість","Одиниця","Дата консервування","Зберігати до","Термін","Для обладнання","Примітка"];
const WX=[11,8,9,16,32,15,22,24,11,9,13,13,20,22,14];
const rowX=r=>({s:rowSt(r),c:[shL(r.shelf),r.sec||"",loc(r),r.type,r.name,r.lot||"",r.pack,r.status,r.qty==null?"":+r.qty,r.unit||"",r.made?fd(r.made):"",r.exp?fd(r.exp):"",EXL2[ex(r)]||"",r.eq||"",DUP.has(r.id)?"Повний дубль":""]});
function tableSheet(name,title,sub,RS,withRoom){const H=withRoom?["Кімната",...HX]:HX,Wd=withRoom?[16,...WX]:WX;
const rows=[{s:1,c:[title],h:24},{s:6,c:[sub]},null,{s:2,c:H,h:30}];
for(const r of RS){const o=rowX(r);if(withRoom)o.c.unshift(roomName(rm(r)));rows.push(o)}
const last=rows.length,lc=XL.col(H.length-1);return{name,cols:Wd,rows,freeze:4,filter:RS.length?`A4:${lc}${last}`:null}}
function legend(){return{s:6,c:["Кольори: червоний — прострочено, жовтий — закінчується за "+SOOND+" днів, помаранчевий — повний дубль."]}}
function xlsxAll(){dupScan();const{L,known}=roomsAll(),stamp=nowS();
const sum=[{s:1,c:["Shelfff — повний експорт"],h:24},{s:6,c:[`Створено ${stamp} · ${me()}`]},null,{s:2,c:["Кімната","Позицій","Прострочено","Закінчується ≤"+SOOND+" дн.","Повні дублікати","Полиць"],h:30}];
let T=[0,0,0,0];const per=[];
for(const ro of L){const RS=sortRows(S.rows.filter(r=>ro.id=="__"?!known.has(rm(r)):rm(r)==ro.id),ro.id);per.push([ro,RS]);
const v=[RS.length,RS.filter(r=>ex(r)=="bad").length,RS.filter(r=>ex(r)=="soon").length,RS.filter(r=>DUP.has(r.id)).length];v.forEach((n,i)=>T[i]+=n);
sum.push({s:3,c:[ro.name,...v,ro.id=="__"?0:shOfRoom(ro.id).length]})}
sum.push({s:9,c:["Разом",...T,""]});sum.push(null);sum.push(legend());
const sheets=[{name:"Зведення",cols:[26,12,14,22,17,10],rows:sum,freeze:4}];
const all=per.flatMap(([ro,RS])=>RS);sheets.push(tableSheet("Усі позиції","Усі позиції",`${all.length} поз. · ${stamp}`,all,true));
for(const[ro,RS]of per){const bd=RS.filter(r=>ex(r)=="bad").length;sheets.push(tableSheet(ro.name,ro.name,`${RS.length} поз.${bd?` · прострочено: ${bd}`:""} · ${stamp}`,RS,false))}
saveBlob(XL.book(sheets),`sklad-${dayS()}.xlsx`);markBackup();toast(`Excel: ${S.rows.length} поз. з ${L.length} кімн.`)}
function xlsxVisible(){dupScan();const RS=S.rows.filter(vis),parts=[];if(F.q)parts.push(`пошук «${F.q}»`);if(F.t)parts.push(`тип: ${F.t}`);if(F.s)parts.push(`статус: ${F.s}`);if(F.e)parts.push({bad:"прострочені",soon:"закінчуються",dup:"повні дублікати"}[F.e]);
parts.push(SC=="a"?"усі кімнати":`кімната «${roomName(CR)}»`);const{L}=roomsAll(),order=new Map(L.map((r,i)=>[r.id,i]));
RS.sort((a,b)=>(order.get(rm(a))??99)-(order.get(rm(b))??99));const byRoom=new Map();for(const r of RS){const k=rm(r);if(!byRoom.has(k))byRoom.set(k,[]);byRoom.get(k).push(r)}
const sorted=[...byRoom].flatMap(([k,L2])=>sortRows(L2,k));
if(!sorted.length){toast("На екрані немає позицій для експорту");return}
saveBlob(XL.book([tableSheet("На екрані","Вибірка",`${parts.join(" · ")} · ${sorted.length} поз. · ${nowS()}`,sorted,true)]),`sklad-vybirka-${dayS()}.xlsx`);toast(`Експортовано ${sorted.length} поз. з екрана`)}
function xlsxExpiring(){const day=s=>Math.round((new Date(s+"T00:00:00")-new Date(T+"T00:00:00"))/864e5);
const RS=S.rows.filter(r=>ex(r)).sort((a,b)=>a.exp.localeCompare(b.exp));
const rows=[{s:1,c:["Що закінчується"],h:24},{s:6,c:[`Прострочені та ті, що закінчуються за ${SOOND} днів · ${nowS()}`]},null,{s:2,c:["Стан","Днів залишилось","Зберігати до","Кімната","Місце","Назва","Номер серії","Тип","Кількість","Одиниця","Тара","Статус"],h:30}];
for(const r of RS){const d=day(r.exp);rows.push({s:ex(r)=="bad"?4:5,c:[ex(r)=="bad"?"Прострочено":"Закінчується",d,fd(r.exp),roomName(rm(r)),loc(r),r.name,r.lot||"",r.type,r.qty==null?"":+r.qty,r.unit||"",r.pack,r.status]})}
if(!RS.length)rows.push({s:3,c:["Немає прострочених і тих, що закінчуються. 👍"]});
rows.push(null);rows.push({s:6,c:["Від’ємне число днів — скільки днів тому минув термін."]});
saveBlob(XL.book([{name:"Що закінчується",cols:[15,12,13,18,9,32,15,16,11,9,22,24],rows,freeze:4,filter:RS.length?`A4:L${4+RS.length}`:null}]),`sklad-terminy-${dayS()}.xlsx`);toast(RS.length?`У звіті ${RS.length} поз.`:"Прострочених і тих, що закінчуються, немає")}
function printInventory(){const{L,known}=roomsAll(),list=SC=="a"?L:L.filter(r=>r.id==CR),stamp=nowS();
let h=`<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>Інвентаризація ${stamp}</title><style>@page{size:A4 landscape;margin:12mm}body{font:11px/1.35 Arial,sans-serif;color:#111;margin:0}
h1{font-size:18px;margin:0 0 2px}h2{font-size:14px;margin:14px 0 6px;padding:4px 8px;background:#dcecec}.sub{color:#555;margin-bottom:8px}table{width:100%;border-collapse:collapse;margin-bottom:6px}th,td{border:1px solid #999;padding:4px 5px;text-align:left;vertical-align:top}
th{background:#0f5c63;color:#fff;font-weight:bold;-webkit-print-color-adjust:exact;print-color-adjust:exact}td.f{width:80px}td.n{width:110px}.bad{background:#fbe0de}.soon{background:#fff1c9}tr,td{page-break-inside:avoid}.room{page-break-before:always}.room:first-of-type{page-break-before:auto}
.sig{margin-top:18px;display:flex;gap:40px}.sig div{flex:1;border-top:1px solid #333;padding-top:3px;color:#555}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>`;
for(const ro of list){const RS=sortRows(S.rows.filter(r=>ro.id=="__"?!known.has(rm(r)):rm(r)==ro.id),ro.id);
h+=`<section class="room"><h1>Інвентаризація: ${esc(ro.name)}</h1><div class="sub">Сформовано ${stamp} · ${RS.length} поз.</div>`;
const shs=[...new Set(RS.map(r=>r.shelf))];
for(const sh of shs){h+=`<h2>${esc(shL(sh))}</h2><table><tr><th>Місце</th><th>Назва</th><th>Тип</th><th>Номер серії</th><th>Тара</th><th>Статус</th><th>Зберігати до</th><th>За обліком</th><th>Фактично</th><th>Примітка</th></tr>`;
for(const r of RS.filter(x=>x.shelf==sh))h+=`<tr class="${ex(r)}"><td>${esc(loc(r))}</td><td>${esc(r.name)}</td><td>${esc(r.type)}</td><td>${esc(r.lot)}</td><td>${esc(r.pack)}</td><td>${esc(r.status)}</td><td>${r.exp?fd(r.exp):""}</td><td>${r.qty==null?"":esc(fq(r.qty)+" "+(r.unit||""))}</td><td class="f"></td><td class="n"></td></tr>`;
h+="</table>"}
if(!RS.length)h+="<p>Порожньо.</p>";h+=`<div class="sig"><div>Перевірив (ПІБ, підпис)</div><div>Дата</div><div>Затвердив</div></div></section>`}
h+="</body></html>";if(typeof u8Out=="function"){u8Out(h,"Інвентаризація "+stamp,true);return}const fr=document.createElement("iframe");fr.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0";document.body.append(fr);
const d=fr.contentDocument;d.open();d.write(h);d.close();setTimeout(()=>{try{fr.contentWindow.focus();fr.contentWindow.print()}catch(e){toast("Друк недоступний у цьому браузері")}setTimeout(()=>fr.remove(),60000)},300);
toast("Відкривається друк. Для PDF оберіть «Зберегти як PDF»")}
async function xlsxJournal(from,to){const a=new Date(from+"T00:00:00").getTime(),b=new Date(to+"T23:59:59").getTime();if(!(a<=b)){toast("Перевірте дати періоду");return}
toast("Завантаження журналу…");let L;try{const sn=await getDocs(query(collection(db,"log"),where("t",">=",a),where("t","<=",b),orderBy("t")));L=sn.docs.map(d=>d.data())}catch(e){console.error(e);toast("Не вдалося завантажити журнал (потрібен інтернет)");return}
jBook(L,`Період ${fd(from)} — ${fd(to)}`,`sklad-zhurnal-${from}_${to}.xlsx`)}
function jBook(L,per,fname){L=[...L].sort((a,b)=>a.t-b.t);const tmp=document.createElement("div"),txt=h=>{tmp.innerHTML=h;return tmp.textContent},nm=e=>{const r=e.id&&byId(e.id);return(r&&r.name)||e.n||""};
const rows=[{s:1,c:["Журнал змін"],h:24},{s:6,c:[`${per} · ${L.length} записів · ${nowS()}`]},null,{s:2,c:["Дата","Час","Користувач","Дія","Позиція","Кімната","Полиця","Деталі"],h:30}];
for(const e of L){const d=new Date(e.t),k=lgKind(e);rows.push({s:k=="del"||k=="delroom"||k=="delshelf"?4:k=="use"?5:3,c:[`${pd2(d.getDate())}.${pd2(d.getMonth()+1)}.${d.getFullYear()}`,`${pd2(d.getHours())}:${pd2(d.getMinutes())}`,String(e.u||"").split("@")[0],(KL[k]||[k])[0],nm(e),e.rm?roomName(e.rm):"",e.sh?shL(e.sh):"",txt(lgText(e))]})}
const use=new Map();for(const e of L){if(lgKind(e)!="use")continue;const d=(+e.fr||0)-(+e.to||0);if(!(d>0))continue;const key=nm(e)+"\u0001"+(e.un||"");const o=use.get(key)||{n:nm(e),u:e.un||"",s:0,c:0,who:new Set()};o.s=Math.round((o.s+d)*1000)/1000;o.c++;o.who.add(String(e.u||"").split("@")[0]);use.set(key,o)}
const ur=[{s:1,c:["Використано"],h:24},{s:6,c:[per]},null,{s:2,c:["Позиція","Використано","Одиниця","Разів","Хто брав"],h:30}];
[...use.values()].sort((x,y)=>x.n.localeCompare(y.n)).forEach(o=>ur.push({s:3,c:[o.n,o.s,o.u,o.c,[...o.who].join(", ")]}));if(!use.size)ur.push({s:3,c:["За цей період кількість не зменшували"]});
const who=new Map();for(const e of L){const u=String(e.u||"").split("@")[0];who.set(u,(who.get(u)||0)+1)}
const wr=[{s:1,c:["Активність користувачів"],h:24},null,null,{s:2,c:["Користувач","Дій за період"],h:30},...[...who].sort((a,b)=>b[1]-a[1]).map(([u,n])=>({s:3,c:[u,n]}))];
saveBlob(XL.book([{name:"Журнал",cols:[11,7,16,16,32,18,11,60],rows,freeze:4,filter:L.length?`A4:H${4+L.length}`:null},{name:"Використано",cols:[34,13,10,8,30],rows:ur,freeze:4},{name:"Користувачі",cols:[22,14],rows:wr,freeze:4}]),fname);toast(`Журнал: ${L.length} записів`)}
/* резервна копія */
let BK=null;const markBackup=()=>W(setDoc(doc(db,"meta","backup"),{t:Date.now(),u:me()}));
const agoS=t=>{const d=Math.floor((Date.now()-t)/864e5);return d<=0?"сьогодні":d==1?"вчора":`${d} дн. тому`};
function bkMaybe(){if(RO||$("#bkp")||!started||!BK)return;const t=BK.t||0;if(t&&Date.now()-t<7*864e5)return;try{if(Date.now()<+(localStorage.getItem("sklad-bk")||0))return}catch(e){}
const o=document.createElement("div");o.id="bkp";o.className="bkp";o.setAttribute("role","status");
o.innerHTML=`<div><b>${t?`Резервну копію робили ${agoS(t)}`:"Резервної копії ще не було"}</b><span>Збережіть усі дані в Excel — це займе секунду.</span></div><div class="ia"><button class="btn p" data-bky>Зберегти в Excel</button><button class="btn" data-bkn>Нагадати завтра</button></div>`;document.body.append(o);requestAnimationFrame(()=>o.classList.add("on"))}
document.addEventListener("click",e=>{const t=e.target;if(!t.closest||!t.closest("#bkp"))return;e.stopPropagation();const o=$("#bkp");
if(t.closest("[data-bky]")){xlsxAll();o.remove()}else if(t.closest("[data-bkn]")){try{localStorage.setItem("sklad-bk",Date.now()+864e5)}catch(_){}o.remove()}},true);
function exMenu(a){const f=new Date(),from=`${f.getFullYear()}-${pd2(f.getMonth()+1)}-01`;
P.innerHTML=`<div class="exm"><button class="po exb" data-xa="xlsx"><b>Excel — усі кімнати</b><span>Аркуш на кожну кімнату, зведення, кольори термінів</span></button>
<button class="po exb" data-xa="csv"><b>CSV — усі кімнати</b><span>Простий файл, його можна імпортувати назад</span></button>
<button class="po exb" data-xa="vis"><b>Лише те, що на екрані</b><span>Поточний пошук, фільтри й кімната → Excel</span></button>
<button class="po exb" data-xa="exp"><b>Звіт «Що закінчується»</b><span>Прострочені й ≤${SOOND} днів, із кількістю днів</span></button>
<button class="po exb" data-xa="inv"><b>Бланк інвентаризації</b><span>Друк або PDF з колонкою «Фактично»${SC=="a"?" · усі кімнати":" · відкрита кімната"}</span></button>
<button class="po exb" data-xa="jr"><b>Журнал змін за період…</b><span>Записи, використання й активність → Excel</span></button>
<div class="exj" hidden><div class="dr"><input type="date" id="jf" value="${from}" aria-label="Від"><input type="date" id="jt" value="${T}" aria-label="До"></div><button class="pb s" data-xa="jrgo" style="width:100%;margin-top:6px;padding:8px">Експортувати журнал</button></div>
<div class="exi">${BK&&BK.t?`Остання резервна копія: ${agoS(BK.t)}${BK.u?" · "+esc(String(BK.u).split("@")[0]):""}`:"Резервної копії ще не було"}</div></div>`;
P.hidden=false;pcb=null;placeP(a)}
function exAct(t){const b=t.closest("[data-xa]");if(!b)return false;const k=b.dataset.xa;
if(k=="jr"){P.querySelector(".exj").hidden=false;b.hidden=true;placeP($("#ex"));return true}
if(k=="jrgo"){const f=$("#jf").value,to=$("#jt").value;cl();xlsxJournal(f,to);return true}
cl();if(k=="xlsx")xlsxAll();else if(k=="csv")csvAll();else if(k=="vis")xlsxVisible();else if(k=="exp")xlsxExpiring();else if(k=="inv")printInventory();return true}

/* Імпорт CSV: новий формат (з кімнатами) і старий */
$("#imp").onchange=async e=>{const f=e.target.files[0];if(!f)return;const tx=(await f.text()).replace(/^﻿/,"");
const P=l=>{const a=[];let c="",q=0;for(const ch of l){if(ch=='"')q=!q;else if(ch==";"&&!q){a.push(c);c=""}else c+=ch}a.push(c);return a};
const d2=v=>/^\d\d\.\d\d\.\d{4}$/.test(v)?v.split(".").reverse().join("-"):"",num=v=>{v=String(v||"").trim();if(!v||v=="н/в")return null;const n=parseFloat(v.replace(/\s/g,"").replace(",","."));return isNaN(n)?null:n};
let mode=null,ix={};const recs=[];
for(const l of tx.split(/\r?\n/)){if(!l.trim())continue;const a=P(l).map(x=>x.trim());
if(a[0]=="Кімната"&&a[1]=="Полиця"){mode="n";ix={};a.forEach((h,i)=>ix[h]=i);continue}
if(a[0]=="Полиця"&&a[1]=="Тип"){mode="o";continue}
if(!mode||a.length<5)continue;
if(mode=="n"){const g=k=>ix[k]!=null?(a[ix[k]]||""):"";const lot=g("Номер серії");
recs.push({rn:g("Кімната"),shelf:g("Полиця").replace(/^Полиця\s+/,""),sec:g("Секція").toUpperCase(),type:g("Тип"),name:g("Назва"),lot:lot=="н/в"?"":lot,pack:g("Тара"),status:g("Статус"),qty:num(g("Кількість")),unit:g("Одиниця"),made:d2(g("Дата консервування")),exp:d2(g("Зберігати до")),eq:g("Для обладнання")})}
else{const m=(a[6]||"").match(/^([\d.,]+)\s*(.*)$/);
recs.push({rn:"",shelf:a[0]||"",type:a[1]||"",name:a[2]||"",lot:a[3]=="н/в"?"":a[3]||"",pack:a[4]||"",status:a[5]||"",qty:m?num(m[1]):null,unit:m?m[2]:"",made:d2(a[7]||""),exp:d2(a[8]||""),eq:a[9]||"",sec:(a[10]||"").toUpperCase()})}}
e.target.value="";if(!recs.length){toast("У файлі не знайдено позицій");return}
const byName=new Map(S.rooms.map(r=>[r.name.trim().toLowerCase(),r.id])),newRooms=new Map(),have=new Map();for(const r of S.rows){const k=dKey(r);have.set(k,(have.get(k)||0)+1)}
let bt=writeBatch(db),n=0,o=Date.now(),added=0,skipped=0;const push=(ref,d,opt)=>{if(n>=450){W(bt.commit());bt=writeBatch(db);n=0}opt?bt.set(ref,d,opt):bt.set(ref,d);n++};
const add={types:[],packs:[],statuses:[],units:[]},K2={types:"type",packs:"pack",statuses:"status",units:"unit"},shAdd=new Map();
for(const x of recs){let room=CR;const k=x.rn.trim().toLowerCase();
if(k&&k!="без кімнати"){room=byName.get(k)||newRooms.get(k);if(!room){room=nid();newRooms.set(k,room);push(doc(db,"rooms",room),{name:x.rn.trim(),ord:Date.now()+newRooms.size,shelves:[]})}}
const r={shelf:x.shelf,sec:x.sec,type:x.type,name:x.name,lot:x.lot,pack:x.pack,status:x.status,qty:x.qty,unit:x.unit,made:x.made,exp:x.exp,eq:x.eq,room,ord:o++};
const key=dKey(r),hc=have.get(key)||0;if(hc>0){have.set(key,hc-1);skipped++;continue}
push(doc(db,"rows",nid()),r);added++;for(const kk in K2)if(r[K2[kk]])add[kk].push(r[K2[kk]]);
if(r.shelf){if(!shAdd.has(room))shAdd.set(room,new Set());shAdd.get(room).add(r.shelf)}}
for(const[room,set]of shAdd)push(doc(db,"rooms",room),{shelves:arrayUnion(...set)},{merge:true});
const L={};for(const kk in add)if(add[kk].length)L[kk]=arrayUnion(...new Set(add[kk]));if(Object.keys(L).length)push(lc(),L,{merge:true});
dupQuiet=Date.now()+3000;W(bt.commit());lg("import",null,{n:f.name,cnt:added});
toast(`Імпортовано ${added} поз.`+(skipped?`, пропущено ${skipped} вже наявних`:"")+(newRooms.size?`, нових кімнат: ${newRooms.size}`:""))};
let rs_=null,ls_=null,seeded=false,started=false,metaSh=null,rm_=null,roomMade=false;
function chk(){if(seeded||!rs_||!ls_||rs_.metadata.fromCache||ls_.metadata.fromCache||!rs_.empty||ls_.exists())return;seeded=true;
const d=seed(),b=writeBatch(db);d.rows.forEach(r=>{const{id,...x}=r;b.set(rc(id),x)});b.set(lc(),d.lists);W(b.commit())}
const rr=()=>{if(!$("#home").hidden)homeR();const a=document.activeElement;if(a&&a.tagName=="INPUT"&&a.closest("#tb,#sh"))pend=true;else render()};
document.addEventListener("focusout",()=>setTimeout(()=>{const a=document.activeElement;if(pend&&!(a&&a.tagName=="INPUT"&&a.closest("#tb,#sh"))){pend=false;render()}}));
function chkRoom(){if(roomMade||!rm_||!ls_||rm_.metadata.fromCache||ls_.metadata.fromCache||!rm_.empty)return;roomMade=true;
W(setDoc(doc(db,"rooms","r1"),{name:"Кімната 1",ord:1,shelves:metaSh&&metaSh.length?metaSh:["1","2","3","Ніша"]}))}
function start(){actSub();updSub();cfgSub();usrSub();regSub();rsvSub();setTimeout(instMaybe,2500);setTimeout(ntCheck,6000);onSnapshot(doc(db,"meta","codes"),sn=>{CODES=sn.exists()?(sn.data().m||{}):{}},console.error);onSnapshot(doc(db,"meta","backup"),sn=>{BK=sn.exists()?sn.data():{t:0};setTimeout(bkMaybe,4000)},console.error);
onSnapshot(collection(db,"rows"),{includeMetadataChanges:true},sn=>{pW=sn.metadata.hasPendingWrites;fC=sn.metadata.fromCache;net()},console.error);
onSnapshot(collection(db,"rows"),sn=>{rs_=sn;remoteWarn(sn);S.raw=sn.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>a.ord-b.ord);ovl();chk();rr()},e=>{console.error(e);if(e&&e.code=="permission-denied"&&!RO)noAccess()});
onSnapshot(lc(),sn=>{ls_=sn;if(sn.exists()){S.lists={...S.lists,...sn.data()};metaSh=sn.data().shelves}syncSh();chk();chkRoom();rr()},console.error);
onSnapshot(collection(db,"rooms"),sn=>{rm_=sn;S.roomsRaw=sn.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>a.ord-b.ord);gvRooms();
if(S.rooms.length&&!S.rooms.some(r=>r.id==CR))CR=S.rooms[0].id;chkRoom();syncSh();rr();refRm()},console.error)}

function setRO(on){RO=on;document.documentElement.toggleAttribute("data-ro",on);$("#rob").hidden=!on;if(on){let m="";try{m=localStorage.getItem("sklad-req")||""}catch(e){}$("#robt").textContent=m?`Заявку від ${m} сформовано — переконайтеся, що лист надіслано.`:"Ви увійшли як гість.";$(".robb").hidden=!regLoad()}}
/* ===== Сканер штрихкодів і QR (камера + апаратний сканер) ===== */ let SCH=null,SCM="find",SCI=null,SCb=false,SCC=false,SCN=0,SCLAST={c:"",t:0},SCNEW=null;try{SCC=localStorage.getItem("sklad-scc")=="1"}catch(e){}
const SCL=["html5-qrcode.min.js","https://cdn.jsdelivr.net/npm/html5-qrcode@2.3.8/html5-qrcode.min.js","https://cdnjs.cloudflare.com/ajax/libs/html5-qrcode/2.3.8/html5-qrcode.min.js"];
function loadScan(){if(window.Html5Qrcode)return Promise.resolve();return new Promise((ok,no)=>{let i=0;const t=()=>{if(i>=SCL.length)return no(new Error("lib"));const el=document.createElement("script");el.src=SCL[i++];el.onload=()=>window.Html5Qrcode?ok():t();el.onerror=()=>{el.remove();t()};document.head.append(el)};t()})}
/* Детектор кодів: нативний (Chrome/Android) або WebAssembly-версія ZXing для iPhone — читає EAN/Code128 значно краще */
let BDP=null;const BDF=["qr_code","ean_13","ean_8","upc_a","upc_e","code_128","code_39","code_93","itf","data_matrix"];
function getBD(){if(BDP)return BDP;BDP=(async()=>{if("BarcodeDetector"in window){try{const f=await BarcodeDetector.getSupportedFormats();if(f.includes("ean_13")&&f.includes("qr_code"))return window.BarcodeDetector}catch(e){}}
 const to=ms=>new Promise((_,no)=>setTimeout(()=>no(new Error("t")),ms));let lo=1;const m=await Promise.race([import(new URL("ponyfill.js",document.baseURI).href).catch(()=>{lo=0;return import("https://cdn.jsdelivr.net/npm/barcode-detector@3/dist/es/ponyfill.min.js")}),to(8000)]);if(lo&&m.setZXingModuleOverrides)m.setZXingModuleOverrides({locateFile:(p,pre)=>p.endsWith(".wasm")?new URL("zxing_reader.wasm",document.baseURI).href:pre+p});if(m.prepareZXingModule)await Promise.race([m.prepareZXingModule({fireImmediately:true}),to(10000)]);return m.BarcodeDetector})().catch(()=>{BDP=null;return null});return BDP}
async function scanPhoto(f){const sct=$("#sct");if(!f)return;sct.textContent="Розпізнаю фото…";let code=null;
 try{const BD=await getBD();if(BD){const bm=await createImageBitmap(f),det=new BD({formats:BDF});let r=await det.detect(bm);code=r&&r[0]&&r[0].rawValue;for(const mx of[1600,1000]){if(code)break;const k=Math.min(1,mx/Math.max(bm.width,bm.height));if(k>=1)continue;const c=document.createElement("canvas");c.width=Math.round(bm.width*k);c.height=Math.round(bm.height*k);c.getContext("2d").drawImage(bm,0,0,c.width,c.height);r=await det.detect(c);code=r&&r[0]&&r[0].rawValue}}}catch(e){}
 if(!code){try{await loadScan();const h=new Html5Qrcode("scfh",{verbose:false});try{code=await h.scanFile(f,false)}finally{try{h.clear()}catch(e){}}}catch(e){}}
 if(code){SCLAST={c:"",t:0};onCode(code);if(!$("#scn").hidden&&$("#scp").hidden)startScan()}else{sct.textContent="Код на фото не знайдено. Сфотографуйте ближче (10–20 см), рівно, без відблисків.";if(!$("#scn").hidden)setTimeout(()=>{if(!$("#scn").hidden&&!SCH)startScan()},2500)}}
let SCK="bar";try{SCK=localStorage.getItem("sklad-sck")=="qr"?"qr":"bar"}catch(e){}
let SCFAR=true;try{SCFAR=localStorage.getItem("sklad-far")!="0"}catch(e){}
const SCF={bar:["ean_13","ean_8","upc_a","upc_e","code_128","code_39","code_93","itf","codabar"],qr:["qr_code","data_matrix"]};
async function stopScan(){const h=SCH;SCH=null;if(h){h.alive=false;clearTimeout(h.t);try{if(h.stream){h.stream.getTracks().forEach(t=>t.stop());if(h.video){h.video.srcObject=null;h.video.remove()}}else{await h.stop();h.clear()}}catch(e){}}const c=$("#scctl");if(c)c.hidden=true}
const scStatus=()=>{const q=SCK=="qr";$("#sct").textContent=SCM=="fill"?(q?"Наведіть камеру на QR-код цієї позиції":"Наведіть камеру на штрихкод цієї позиції"):SCC?`Режим «підряд»: камера лишається відкритою${SCN?` · відскановано ${SCN}`:""}`:(SCFAR?"Режим «Здалеку»: тримайте телефон на 25–30 см, код може бути малим у кадрі. Торкніться екрана, щоб сфокусуватися":(q?"Наведіть камеру на QR-код. Дрібний код: наблизьтесь на 10–15 см або збільште":"Наведіть камеру на штрихкод, 10–15 см. Дрібний код: збільште кнопкою 2×"))+", або відскануйте апаратним сканером"};
async function scFmts(BD,k){let sup=null;try{sup=await BD.getSupportedFormats()}catch(e){}const a=SCF[k].filter(f=>!sup||sup.includes(f));return a.length?a:SCF[k].filter(f=>BDF.includes(f))}
async function scDet(e){const f=await scFmts(e.BD,SCK);try{e.det=new e.BD({formats:f})}catch(x){try{e.det=new e.BD()}catch(y){e.det=null}}}
function scMode(){document.querySelectorAll("[data-scmode]").forEach(b=>{const on=b.dataset.scmode==SCK;b.classList.toggle("on",on);b.setAttribute("aria-pressed",on)});const g=$("#scgd");if(g)g.className="scgd "+SCK}
function setSCK(k){SCK=k=="qr"?"qr":"bar";try{localStorage.setItem("sklad-sck",SCK)}catch(e){}scMode();scStatus();const e=SCH;if(e&&e.stream){scDet(e);scCtl(e)}}
function scChoose(){stopScan();scMode();$("#scs").hidden=false}
async function scZoom(x){const e=SCH;if(!e||!e.tr)return;let ok=false;try{await e.tr.applyConstraints({advanced:[{zoom:x}]});const z=e.tr.getSettings&&e.tr.getSettings().zoom;ok=typeof z!="number"||Math.abs(z-x)<.08}catch(_){ok=false}
 e.dz=ok||x<=1?1:x;if(e.video)e.video.style.transform=e.dz>1?`scale(${e.dz})`:"";try{localStorage.setItem("sklad-scz-"+SCK,x)}catch(_){}document.querySelectorAll("[data-z]").forEach(b=>b.classList.toggle("on",+b.dataset.z==x))}
function scCtl(e){const c=$("#scctl"),z=e.cap&&e.cap.zoom;let h=`<button type="button" class="btn scz${SCFAR?" on":""}" data-far aria-pressed="${SCFAR}" aria-label="Режим здалеку: не потрібно наближати камеру"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px"><path d="M15 3h6v6M9 21H3v-6M21 3l-7 7M3 21l7-7"/></svg> <span style="font-size:12px">Далеко</span></button>`,st=[];
 if(z&&z.max>z.min){st=[1,2,3,5].filter(x=>x>=z.min&&x<=z.max);h+=st.map(x=>`<button type="button" class="btn scz" data-z="${x}" aria-label="Збільшення ${x}×">${x}×</button>`).join("")}
 if(e.cap&&e.cap.torch)h+=`<button type="button" class="btn scz${e.torchOn?" on":""}" data-torch aria-label="Ліхтарик" aria-pressed="${!!e.torchOn}"><svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M13 2L4 14h7l-1 8 9-12h-7z"/></svg></button>`;
 if(e.cams&&e.cams.length>1){const cu=e.cams.find(x=>x.deviceId==e.curId),L=cu&&/ultra/i.test(cu.label)?"Шир.":cu&&/tele/i.test(cu.label)?"Теле":"Осн.";h+=`<button type="button" class="btn scz" data-cam aria-label="Змінити камеру: зараз ${L}"><svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true" style="vertical-align:-3px"><path d="M3 7h13l-3-3M21 17H8l3 3"/></svg> <span style="font-size:12px">${L}</span></button>`}
 c.innerHTML=h;c.hidden=!h;
 if(st.length){let z0=SCFAR?2:1;try{z0=+localStorage.getItem("sklad-scz-"+SCK)||z0}catch(_){}scZoom(st.includes(z0)?z0:st[0])}}
async function startScanLegacy(){const sct=$("#sct");
 try{await loadScan()}catch(e){sct.textContent="Не вдалося завантажити сканер (потрібен інтернет). Введіть код вручну або скористайтеся апаратним сканером.";return}
 if($("#scn").hidden)return;
 try{const f=Html5QrcodeSupportedFormats,q=SCK=="qr",fm=q?[f.QR_CODE,f.DATA_MATRIX]:[f.EAN_13,f.EAN_8,f.UPC_A,f.UPC_E,f.CODE_128,f.CODE_39,f.CODE_93,f.ITF,f.CODABAR],h=new Html5Qrcode("scr",{formatsToSupport:fm,useBarCodeDetectorIfSupported:true,verbose:false});SCH=h;
  const qb=(w,v)=>q?{width:Math.max(50,Math.floor(Math.min(w,v)*.75)),height:Math.max(50,Math.floor(Math.min(w,v)*.75))}:{width:Math.max(50,Math.floor(w*.92)),height:Math.max(50,Math.floor(Math.min(v*.4,w*.45)))};
  try{await h.start({facingMode:"environment"},{fps:12,disableFlip:true,qrbox:qb,videoConstraints:{facingMode:"environment",width:{ideal:1920},height:{ideal:1080},advanced:[{focusMode:"continuous"}]}},t=>onCode(t),()=>{})}
  catch(e1){if(/NotAllowed|Permission/i.test(String(e1)))throw e1;await h.start({facingMode:"environment"},{fps:10,disableFlip:true,qrbox:qb},t=>onCode(t),()=>{})}}
 catch(e){SCH=null;sct.textContent=/NotAllowed|Permission/i.test(String(e))?"Немає доступу до камери. Дозвольте його в налаштуваннях браузера або введіть код вручну.":"Не вдалося запустити камеру. Введіть код вручну або скористайтеся апаратним сканером."}}
/* Власний рушій: повний кадр у високій роздільності, нативний BarcodeDetector або ZXing (WASM), окремий прохід по центру без зменшення, zoom і ліхтарик */
async function startScan(){await stopScan();SCb=false;const sct=$("#sct");scMode();scStatus();
 if(!(navigator.mediaDevices&&navigator.mediaDevices.getUserMedia)){sct.textContent="Камера недоступна в цьому браузері. Введіть код вручну або скористайтеся апаратним сканером.";return}
 const BD=await getBD();
 if($("#scn").hidden||!$("#scs").hidden||(!$("#scp").hidden&&!$("#scp").classList.contains("mini")))return;
 if(!BD){await startScanLegacy();return}
 const denied=e=>/NotAllowed|Permission/i.test(String(e)),msgD="Немає доступу до камери. Дозвольте його в налаштуваннях браузера або введіть код вручну.",msgE="Не вдалося запустити камеру. Введіть код вручну або скористайтеся апаратним сканером.";
 const gum=c=>navigator.mediaDevices.getUserMedia(c),vid=id=>({audio:false,video:Object.assign({width:{ideal:SCFAR?3840:1920},height:{ideal:SCFAR?2160:1080},frameRate:{ideal:30}},id?{deviceId:{exact:id}}:{facingMode:{ideal:"environment"}})});
 let stream=null,sv="";try{sv=localStorage.getItem("sklad-cam")||""}catch(e){}
 if(sv){try{stream=await gum(vid(sv))}catch(e){if(denied(e)){sct.textContent=msgD;return}sv=""}}
 if(!stream){try{stream=await gum(vid(""))}catch(e){if(denied(e)){sct.textContent=msgD;return}try{stream=await gum({audio:false,video:{facingMode:"environment"}})}catch(e2){sct.textContent=denied(e2)?msgD:msgE;return}}}
 let cams=[],curId="";try{cams=(await navigator.mediaDevices.enumerateDevices()).filter(d=>d.kind=="videoinput"&&/back|rear|environment|задн|тыл/i.test(d.label))}catch(e){}
 const rk=l=>/^back camera$/i.test(l)?0:/dual|triple/i.test(l)?1:/ultra/i.test(l)?3:/tele/i.test(l)?4:2;cams.sort((a,b)=>rk(a.label)-rk(b.label));
 try{curId=stream.getVideoTracks()[0].getSettings().deviceId||""}catch(e){}
 if(!sv&&cams.length&&cams[0].deviceId&&cams[0].deviceId!==curId){try{const s2=await gum(vid(cams[0].deviceId));stream.getTracks().forEach(t=>t.stop());stream=s2;curId=cams[0].deviceId}catch(e){}}
 if($("#scn").hidden||!$("#scs").hidden){stream.getTracks().forEach(t=>t.stop());return}
 const box=$("#scr");box.innerHTML="";const v=document.createElement("video");v.setAttribute("playsinline","");v.muted=true;v.autoplay=true;v.srcObject=stream;box.append(v);
 const tr=stream.getVideoTracks()[0];let cap={};try{cap=tr.getCapabilities?tr.getCapabilities():{}}catch(e){}
 try{if(cap.focusMode&&cap.focusMode.includes("continuous"))await tr.applyConstraints({advanced:[{focusMode:"continuous"}]})}catch(e){}
 const eng={alive:true,stream,video:v,tr,cap,busy:false,n:0,t:0,BD,det:null,cv:document.createElement("canvas"),torchOn:false,cams,curId,dz:1,t0:Date.now(),hint:false};SCH=eng;
 try{await v.play()}catch(e){}
 box.onclick=()=>{try{if(cap.focusMode&&cap.focusMode.includes("single-shot")){tr.applyConstraints({advanced:[{focusMode:"single-shot"}]}).then(()=>setTimeout(()=>{if(SCH===eng&&cap.focusMode.includes("continuous"))tr.applyConstraints({advanced:[{focusMode:"continuous"}]}).catch(()=>{})},1500)).catch(()=>{})}else if(cap.zoom&&tr.getSettings){const z=tr.getSettings().zoom;if(typeof z=="number"){tr.applyConstraints({advanced:[{zoom:Math.min(cap.zoom.max,z+.1)}]}).then(()=>setTimeout(()=>{if(SCH===eng)tr.applyConstraints({advanced:[{zoom:z}]}).catch(()=>{})},200)).catch(()=>{})}}}catch(e){}};
 await scDet(eng);scCtl(eng);
 if(!eng.det){await stopScan();await startScanLegacy();return}
 const loop=async()=>{if(!eng.alive||SCH!==eng)return;
  if(v.readyState>=2&&v.videoWidth&&!eng.busy&&eng.det){eng.busy=true;try{let r=null;eng.n++;
   const W=v.videoWidth,H=v.videoHeight,q=SCK=="qr",kz=1/(eng.dz||1),crop=(fw,fh)=>{const sw=Math.min(W,Math.round(W*fw*kz)),sh=Math.min(H,Math.round(H*fh*kz)),c=eng.cv;c.width=sw;c.height=sh;c.getContext("2d",{willReadFrequently:true}).drawImage(v,Math.round((W-sw)/2),Math.round((H-sh)/2),sw,sh,0,0,sw,sh);return c};
   if(SCFAR){const m=eng.n%3;if(m==0){const k=Math.min(1,1280/W),c=eng.cv;c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext("2d",{willReadFrequently:true}).drawImage(v,0,0,c.width,c.height);r=await eng.det.detect(c)}else if(m==1)r=await eng.det.detect(crop(q?.6:.7,q?.6:.45));else r=await eng.det.detect(crop(q?.4:.5,q?.4:.3))}
   else if(eng.n%2){r=await eng.det.detect(v)}else r=await eng.det.detect(crop(q?.6:.7,q?.6:.45))
   if(r&&r.length&&eng.alive&&SCH===eng)onCodes(r)}catch(e){}eng.busy=false}
  if(!eng.hint&&!SCC&&Date.now()-eng.t0>5000){eng.hint=true;sct.textContent=SCFAR?"Не читається? Торкніться екрана, щоб сфокусуватися, змініть збільшення (2×, 3×) або натисніть «Фото»: родна камера фокусується найкраще.":"Не читається? Відведіть телефон на 20–25 см і ввімкніть 2× (ближче 12–15 см камера не фокусується), торкніться екрана для фокуса або натисніть «Фото»."}
  eng.t=setTimeout(loop,60)};
 loop()}
function scToggleUI(){const b=$("#scc");if(b){b.classList.toggle("on",SCC);b.setAttribute("aria-pressed",SCC)}scStatus()}
function openScan(mode,id,o={}){SCM=mode||"find";SCI=id||null;try{cl();closeRm()}catch(e){}$("#scn").hidden=false;scHide();$("#scq").value="";scToggleUI();$("#scc").hidden=SCM=="fill";
 if(o.noCam){$("#sct").textContent="Апаратний сканер: код прийнято";}else scChoose();
 if(matchMedia("(hover:hover)").matches)setTimeout(()=>$("#scq").focus({preventScroll:true}),60)}
function closeScan(){stopScan();$("#scn").hidden=true;$("#scs").hidden=true;scHide();SCNEW=null}
function scHide(){const p=$("#scp");p.hidden=true;p.classList.remove("mini");p.innerHTML=""}
function scp(h,mini){const p=$("#scp");p.innerHTML=`<div class="scc">${h}</div>`;p.classList.toggle("mini",!!mini);p.hidden=false;p.scrollTop=0}
function onCode(t){const c=String(t||"").trim();if(!c)return;const now=Date.now();if(c==SCLAST.c&&now-SCLAST.t<2500)return;SCLAST={c,t:now};
 if(!SCC||SCM=="fill"){if(SCb)return;SCb=true;stopScan()}vib(60);SCN++;handleCode(c)}
/* GS1: (01) GTIN, (10) серія, (17) термін, (11) дата виготовлення, (21) серійний номер */
function gs1(raw){let s=String(raw||"").trim().replace(/^\](C1|d2|Q3|e0|J1)/,"");const o={},GS="\x1d";
 if(/^\(\d{2,4}\)/.test(s)){const re=/\((\d{2,4})\)([^(]*)/g;let m;while((m=re.exec(s)))o[m[1]]=m[2].replace(/\x1d/g,"").trim()}
 else{s=s.replace(/^\x1d/,"");if(!/^(01|02)\d{14}/.test(s)||s.length<=16&&!/^(01|02)\d{14}$/.test(s))return null;if(/^\d{14}$/.test(s))return null;
  const FIX={"00":18,"01":14,"02":14,"11":6,"12":6,"13":6,"15":6,"16":6,"17":6,"20":2};let i=0,g=0;
  while(i<s.length&&g++<40){if(s[i]==GS){i++;continue}const a2=s.substr(i,2),a4=s.substr(i,4);
   if(FIX[a2]){o[a2]=s.substr(i+2,FIX[a2]);i+=2+FIX[a2];continue}
   if(/^3[1-6]\d\d$/.test(a4)){o[a4]=s.substr(i+4,6);i+=10;continue}
   const L=/^(7[0-2]|8[0-2])/.test(a2)?4:/^(2[3-5]|4[0-2]|9\d)/.test(a2)?3:2,ai=s.substr(i,L),j=s.indexOf(GS,i+L),e=j<0?s.length:j;o[ai]=s.substring(i+L,e);i=e+1}}
 for(const k of["10","21"])if(o[k]&&!o["17"]){const m=o[k].match(/^(.*?)17(\d{6})$/);if(m){o[k]=m[1];o["17"]=m[2]}}
 const gt=o["01"]||o["02"];if(!gt||!/^\d{14}$/.test(gt))return null;
 const d=v=>{if(!/^\d{6}$/.test(v||""))return"";const y=2000+ +v.slice(0,2),m=+v.slice(2,4);let dd=+v.slice(4,6);if(m<1||m>12)return"";if(!dd)dd=new Date(y,m,0).getDate();return`${y}-${pd2(m)}-${pd2(dd)}`};
 return{gtin:gt,lot:(o["10"]||"").trim(),exp:d(o["17"]||o["15"]),made:d(o["11"]),serial:o["21"]||""}}
const codeKey=x=>{x=String(x||"").trim();if(/^\d{8,14}$/.test(x))return x.replace(/^0+/,"");return x.toLowerCase().replace(/\s+/g,"")};
const rowKey=r=>{if(!r.bc)return"";const g=gs1(r.bc);return g?codeKey(g.gtin):codeKey(r.bc)};
const normC=x=>String(x||"").trim().toLowerCase().replace(/\s+/g,"");
/* пам’ять кодів: код → назва, тип, тара, одиниця */
let CODES={};const skey=k=>String(k).replace(/[.\/\[\]#$~*`]/g,"_").slice(0,120);
function memFor(key){const m=CODES[skey(key)];if(m&&m.name)return m;const L=S.rows.filter(r=>rowKey(r)==key&&r.name).sort((a,b)=>b.ord-a.ord)[0];return L?{name:L.name,type:L.type,pack:L.pack,unit:L.unit,eq:L.eq||""}:null}
function memSave(key,r){if(RO||!key||!r.name)return;W(setDoc(doc(db,"meta","codes"),{m:{[skey(key)]:{name:r.name,type:r.type||"",pack:r.pack||"",unit:r.unit||"",eq:r.eq||"",t:Date.now()}}},{merge:true}))}
function lookup(raw){const m=raw.match(/^shelfy:(?:item:)?(.+)$/i);if(m){const r=byId(m[1]);return{g:null,key:"",bc:"",all:r?[r]:[],lotM:[],byId:true}}
 const g=gs1(raw),key=g?codeKey(g.gtin):codeKey(raw),bc=g?g.gtin:raw.trim();let all=S.rows.filter(r=>r.bc&&(rowKey(r)==key||(r.bcx||[]).some(c=>codeKey(c)==key)));
 if(!all.length&&!g)all=S.rows.filter(r=>r.lot&&normC(r.lot)==normC(raw));
 const lotM=g&&g.lot?all.filter(r=>normC(r.lot)==normC(g.lot)):[];return{g,key,bc,all,lotM}}
const placeS=r=>`${roomName(rm(r))} · ${shL(r.shelf)}${r.sec?" · "+loc(r):""}`;
const expS=r=>r.exp?`<span class="ex ${ex(r)}">до ${fd(r.exp)}</span>`:`<span class="mut">термін н/в</span>`;
function handleCode(raw){if(SCM=="fill")return fillCode(raw);const x=lookup(raw);
 if(x.byId&&x.all.length)return single(x.all[0],raw);
 if(x.lotM.length==1)return single(x.lotM[0],raw);
 if(x.lotM.length>1)return multi(x.lotM,x,raw);
 if(x.all.length==1&&!(x.g&&x.g.lot))return single(x.all[0],raw);
 if(x.all.length)return multi(x.all,x,raw);
 return newForm(x,raw)}
function single(r,raw){if(SCC)return quick(r);closeScan();goItem(r.id)}
function quick(r){const st=+$("#stp").value||.1;
 scp(`<div class="qk"><div class="qkh"><b>${esc(r.name)||"Без назви"}</b><button class="btn" data-scgo="${esc(r.id)}">Відкрити</button></div>
 <div class="mut">${esc(placeS(r))}${r.lot?` · серія ${esc(r.lot)}`:""}</div><div>${expS(r)} <span class="stt ${sc(r.status)}">${esc(r.status)}</span></div>
 ${RO?`<div class="qkq"><span class="qv">${qvS(r)}</span></div>${guestBox(r,true)}`:`<div class="qkq"><button class="btn" data-qq="-1" data-id="${esc(r.id)}" aria-label="Менше на ${fq(st)}">−</button><span class="qv" id="qkv">${fq(r.qty)||"н/в"} ${esc(r.unit)}</span><button class="btn" data-qq="1" data-id="${esc(r.id)}" aria-label="Більше на ${fq(st)}">+</button></div><div class="mut qks">Крок ${fq(st)} ${esc(r.unit)} · зміни записуються в журнал</div>`}
 ${SCH?`<div class="mut qks">Камера працює — скануйте наступний код</div>`:""}</div>`,true)}
function multi(L,x,raw){const mini=SCC,code=x.g?x.g.gtin:raw;L=[...L].sort((a,b)=>(a.exp||"9").localeCompare(b.exp||"9"));
 const nb=!RO&&!x.byId?`<button class="btn p" data-snew>${x.g&&x.g.lot&&!x.lotM.length?`Нова партія: серія ${esc(x.g.lot)}`:"Додати ще одну з цим кодом"}</button>`:"";
 if(!RO&&!x.byId)SCNEW={x,raw};
 scp(`<h2>${x.g&&x.g.lot&&!x.lotM.length?"Серії з коду ще немає":"Знайдено кілька позицій"}</h2><p class="mut">Код <code>${esc(code)}</code>${x.g&&x.g.lot?` · серія з коду <b>${esc(x.g.lot)}</b>`:""} · ${L.length} поз.</p>
 <div class="scl">${L.map(r=>`<button class="btn" data-sgo="${esc(r.id)}"><b>${esc(r.name)||"Без назви"}</b><span>${esc(placeS(r))}</span><span>Серія: ${esc(r.lot)||"н/в"} · ${expS(r)} · ${fq(r.qty)||"н/в"} ${esc(r.unit)}</span></button>`).join("")}</div>
 <div class="sco">${nb}<button class="btn" data-sag>Сканувати ще</button>${mini?"":`<button class="btn" data-sac>Закрити</button>`}</div>`,mini)}
function opts(L,cur,empty){return(empty!=null?`<option value="">${esc(empty)}</option>`:"")+L.map(v=>`<option${v==cur?" selected":""}>${esc(v)}</option>`).join("")}
function newForm(x,raw){stopScan();if(RO){scp(`<h2>Код не знайдено</h2><p>Код <code>${esc(raw)}</code> ще не прив’язано до жодної позиції.</p><div class="sco"><button class="btn" data-sag>Сканувати ще</button><button class="btn" data-sac>Закрити</button></div>`);return}
 const g=x.g,m=memFor(x.key)||{},L=S.lists,rooms=S.rooms.length?S.rooms:[{id:CR,name:roomName(CR)}],shs=shOfRoom(CR).length?shOfRoom(CR):["1"];SCNEW={x,raw};
 scp(`<h2>Нова позиція з кодом</h2><p class="mut">Код <code>${esc(x.bc)}</code>${g?" · GS1":""}</p>
 <p class="nfh">${m.name?"Назву, тип, тару й одиницю підставлено з пам’яті кодів. ":""}${g&&(g.lot||g.exp)?"Серію й термін узято з коду. ":""}Залишилося вибрати кімнату, полицю, тип і кількість.</p>
 <form id="nf" class="nfm" autocomplete="off">
 <label class="w">Назва<input name="name" required list="names" value="${esc(m.name||"")}" placeholder="Назва реагенту чи матеріалу"></label>
 <label>Кімната<select name="room">${rooms.map(r=>`<option value="${esc(r.id)}"${r.id==CR?" selected":""}>${esc(r.name)}</option>`).join("")}</select></label>
 <label>Полиця<select name="shelf">${shs.map(v=>`<option value="${esc(v)}">${esc(shL(v))}</option>`).join("")}</select></label>
 <label>Секція<select name="sec">${opts(L.secs||[],"","без секції")}</select></label>
 <label>Тип<select name="type">${opts(L.types,m.type||L.types[0])}</select></label>
 <label>Кількість<input name="qty" inputmode="decimal" placeholder="напр. 1,5" required></label>
 <label>Одиниця<select name="unit">${opts(L.units,m.unit||L.units[0])}</select></label>
 <label>Тара<select name="pack">${opts(L.packs,m.pack||"","н/в")}</select></label>
 <label>Серія${g&&g.lot?' <i class="gsb">з коду</i>':""}<input name="lot" value="${esc(g?g.lot:"")}" placeholder="н/в"></label>
 <label>Зберігати до${g&&g.exp?' <i class="gsb">з коду</i>':""}<input name="exp" type="date" value="${g?g.exp:""}"></label>
 <label class="w">Для обладнання<input name="eq" value="${esc(m.eq||"")}" placeholder="необов’язково"></label>
 <div class="sco w"><button class="btn p">Створити позицію</button><button type="button" class="btn" data-sag>Скасувати</button></div></form>`);
 const f=$("#nf");f.elements.room.onchange=()=>{const v=shOfRoom(f.elements.room.value);f.elements.shelf.innerHTML=(v.length?v:["1"]).map(s=>`<option value="${esc(s)}">${esc(shL(s))}</option>`).join("")};
 setTimeout(()=>{const el=m.name?f.elements.qty:f.elements.name;el.focus({preventScroll:true})},80);
 f.onsubmit=ev=>{ev.preventDefault();const E=f.elements,name=E.name.value.trim();if(!name){E.name.focus();return}
  let q=E.qty.value.trim();q=q?parseFloat(q.replace(",",".")):null;if(q!=null&&isNaN(q)){E.qty.focus();return}
  const id=nid(),room=E.room.value,shelf=E.shelf.value||"1",r={room,shelf,sec:E.sec.value,type:E.type.value,name,lot:E.lot.value.trim(),pack:E.pack.value,status:L.statuses[0]||"",qty:q,unit:E.unit.value,made:g&&g.made||"",exp:E.exp.value||"",eq:E.eq.value.trim(),bc:x.bc,ord:Date.now()};
  if(!shOfRoom(room).includes(shelf))W(setDoc(doc(db,"rooms",room),{shelves:arrayUnion(shelf)},{merge:true}));
  dupQuiet=Date.now()+3000;W(setDoc(rc(id),r));lg("add",{id,...r});memSave(x.key,r);SCNEW=null;
  if(SCC){toast("Додано: "+name);scHide();startScan();return}
  closeScan();toast("Позицію створено");setTimeout(()=>goItem(id),250)}}
function fillCode(raw){const r=byId(SCI);closeScan();if(!r||RO)return;const g=gs1(raw),bc=g?g.gtin:raw.trim(),old=r.bc,u={bc};
 if(g){if(g.lot&&!r.lot)u.lot=g.lot;if(g.exp&&!r.exp)u.exp=g.exp}
 W(setDoc(rc(r.id),u,{merge:true}));lgF(r,"bc",old,bc);if(u.lot)lgF(r,"lot",r.lot,u.lot);if(u.exp)lgF(r,"exp",r.exp,u.exp);
 memSave(g?codeKey(g.gtin):codeKey(bc),r);toast(u.lot||u.exp?"Код збережено, серію й термін узято з коду":"Код збережено");Object.assign(r,u);if(SH.dataset.open==r.id)fillSheet()}
function qtyStep(id,dir){if(RO)return null;const r=byId(id);if(!r)return null;const st=+$("#stp").value||.1,nq=qtyDelta(r,dir*st);lgF(r,"qty",r.qty,nq);r.qty=nq;return r}
function goItem(id){const r=byId(id);if(!r)return;const room=rm(r);hideHome();RMN.hidden=true;if(room!=CR)setRoom(room);else{F={q:"",t:"",s:"",e:""};$("#q").value=""}setSC("r");C.delete(room+"|"+r.shelf);SHM.add(room+"|"+r.shelf);GX.add(gKey(r));svc();render();
 setTimeout(()=>{const tr=document.querySelector(`#tb tr[data-id="${id}"]`);if(tr){setA(id);tr.classList.remove("fl");void tr.offsetWidth;tr.classList.add("fl");setTimeout(()=>tr.classList.remove("fl"),1800);tr.scrollIntoView({block:"center",behavior:"auto"})}openSheet(id)},60)}
function addRowFromCode(sh,code){if(RO)return;hideHome();if(!S.lists.shelves.includes(sh))addShelf(sh);addRow(sh);const id=foc;if(id)W(setDoc(rc(id),{bc:code},{merge:true}))}
$("#scn").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;
 if(b.id=="scsx"){closeScan();return}
 if(b.dataset.pick){$("#scs").hidden=true;setSCK(b.dataset.pick);startScan();return}
 if(b.dataset.scmode){if(b.dataset.scmode!=SCK)setSCK(b.dataset.scmode);return}
 if(b.hasAttribute("data-far")){SCFAR=!SCFAR;try{localStorage.setItem("sklad-far",SCFAR?"1":"0");localStorage.removeItem("sklad-scz-bar");localStorage.removeItem("sklad-scz-qr")}catch(_){}startScan();return}
 if(b.dataset.z){scZoom(+b.dataset.z);return}
 if(b.hasAttribute("data-cam")){const g=SCH;if(g&&g.cams&&g.cams.length>1){const i=g.cams.findIndex(c=>c.deviceId==g.curId),n=g.cams[(i+1)%g.cams.length];try{localStorage.setItem("sklad-cam",n.deviceId)}catch(_){}startScan()}return}
 if(b.hasAttribute("data-torch")){const g=SCH;if(g&&g.tr){g.torchOn=!g.torchOn;g.tr.applyConstraints({advanced:[{torch:g.torchOn}]}).catch(()=>{});b.classList.toggle("on",g.torchOn);b.setAttribute("aria-pressed",g.torchOn)}return}});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!$("#scs").hidden)closeScan()});
$("#scn").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;e.stopPropagation();
 if(b.id=="scx"||b.dataset.sac!=null){closeScan();return}
 if(b.id=="scc"){SCC=!SCC;try{localStorage.setItem("sklad-scc",SCC?"1":"0")}catch(_){}scToggleUI();if($("#scp").hidden||$("#scp").classList.contains("mini")){if(!SCH)startScan()}return}
 if(b.dataset.sag!=null){scHide();$("#scq").value="";startScan();return}
 if(b.id=="scg"){const v=$("#scq").value.trim();if(v){$("#scq").value="";if(!SCC){SCb=true;stopScan()}SCN++;handleCode(v)}return}
 if(b.dataset.qq){const r=qtyStep(b.dataset.id,+b.dataset.qq);if(r){const v=$("#qkv");if(v)v.textContent=`${fq(r.qty)||"0"} ${r.unit||""}`;vib(15)}return}
 if(b.dataset.sgo||b.dataset.scgo){const r=byId(b.dataset.sgo||b.dataset.scgo);if(!r)return;if(SCC&&b.dataset.sgo){quick(r);return}closeScan();goItem(r.id);return}
 if(b.dataset.snew!=null&&SCNEW){newForm(SCNEW.x,SCNEW.raw);return}});
$("#scq").addEventListener("keydown",e=>{if(e.key=="Enter"){e.preventDefault();$("#scg").click()}});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!$("#scn").hidden)closeScan()});
document.addEventListener("click",e=>{const b=e.target.closest("#bsc,#bsc2,[data-scf]");if(!b)return;e.stopPropagation();e.preventDefault();
 if(b.id=="bsc"||b.id=="bsc2"){openScan("find");return}
 if(RO){toast("Лише перегляд");return}
 const w=b.closest("[data-id]");if(w)openScan("fill",w.dataset.id)},true);
/* апаратний сканер (працює як клавіатура): швидкий набір + Enter */
let KW={b:"",t:0,n:0};
document.addEventListener("keydown",e=>{const a=document.activeElement;if(a&&(a.tagName=="INPUT"||a.tagName=="TEXTAREA"||a.tagName=="SELECT"||a.isContentEditable))return;
 if(e.ctrlKey||e.metaKey||e.altKey||!started||!$("#lg").hidden)return;const now=performance.now();if(now-KW.t>80){KW.b="";KW.n=0}KW.t=now;
 if(e.key=="Enter"){const c=KW.b;KW.b="";KW.n=0;if(c.length>=4){e.preventDefault();if($("#scn").hidden)openScan("find",null,{noCam:true});else if(!SCC){SCb=true;stopScan()}SCN++;handleCode(c)}return}
 if(e.key&&e.key.length==1)KW.b+=e.key,KW.n++},true);
/* швидкий −/+ у картці позиції */
document.addEventListener("click",e=>{const b=e.target.closest("[data-sqm],[data-sqp]");if(!b)return;e.stopPropagation();const id=SH.dataset.open;if(!id)return;const r=qtyStep(id,b.dataset.sqp!=null?1:-1);if(r){const i=SH.querySelector('input[data-f="qty"]');if(i)i.value=fq(r.qty);vib(15)}},true);
document.addEventListener("change",e=>{if(e.target.id=="scfi"){const f=e.target.files&&e.target.files[0];e.target.value="";scanPhoto(f)}});
document.addEventListener("click",e=>{if(e.target.closest(".scph"))stopScan()},true);
setTimeout(()=>{if(/iP(hone|ad|od)|Android/.test(navigator.userAgent))getBD()},4000);
/* Фільтри: шторка, рядок активних фільтрів */ var FSW=null,EXN={bad:"Прострочено",get soon(){return"Закінчується за "+SOOND+" дн."},dup:"Дублікати",low:"Низький залишок"};
const plp=n=>{const a=n%10,b=n%100;return a==1&&b!=11?"позицію":(a>=2&&a<=4&&!(b>=12&&b<=14))?"позиції":"позицій"};
function nAct(){return(F.t?1:0)+(F.s?1:0)+(F.e?1:0)}
function syncSel(){$("#ft").value=F.t;$("#fs").value=F.s}
function renderAF(){const a=[],pl=(k,l)=>a.push(`<button type="button" class="afp" data-afc="${k}" aria-label="Прибрати фільтр: ${esc(l)}">${esc(l)} <i aria-hidden="true">✕</i></button>`);
 if(F.t)pl("t","Тип: "+F.t);if(F.s)pl("s","Статус: "+F.s);if(F.e)pl("e","Термін: "+(EXN[F.e]||F.e));if(F.q)pl("q","Пошук: «"+(F.q.length>18?F.q.slice(0,17)+"…":F.q)+"»");
 $("#af").innerHTML=a.length?a.join("")+(a.length>1?`<button type="button" class="afp clr" data-afc="all">Скинути все</button>`:""):"";
 const k=nAct(),bd=$("#bfn");if(bd){bd.hidden=!k;bd.textContent=k}
 $("#bf").classList.toggle("act",k>0);$("#bs").classList.toggle("act",!!F.q);
 if(FSW&&!FSW.hidden)fsRender()}
function fcnt(k,v){const o=F[k];F[k]=v;let n=0;try{n=S.rows.filter(vis).length}finally{F[k]=o}return n}
function fsRender(){const keep=FSW.querySelector(".fsp"),st=keep?keep.scrollTop:0,T=S.lists.types,ST=S.lists.statuses;
 const chip=(k,v,l,c)=>{const on=(F[k]||"")==v,n=fcnt(k,v);return `<button type="button" class="fc${on?" on":""}${c?" "+c:""}" data-fk="${k}" data-fv="${esc(v)}" aria-pressed="${on}"${n==0&&!on?" disabled":""}>${esc(l)} <b>${n}</b></button>`},
 tot=S.rows.filter(vis).length;
 FSW.innerHTML=`<div class="fsp" role="dialog" aria-modal="true" aria-label="Фільтри" tabindex="-1"><div class="fh"><b>Фільтри</b><button type="button" class="btn" data-fres${nAct()?"":" disabled"}>Скинути</button></div>
<div class="fg"><span>Де шукати</span><div class="fr"><button type="button" class="fc${SC=="r"?" on":""}" data-fsc="r" aria-pressed="${SC=="r"}">У цій кімнаті</button><button type="button" class="fc${SC=="a"?" on":""}" data-fsc="a" aria-pressed="${SC=="a"}">У всіх кімнатах</button></div></div>
<div class="fg"><span>Тип</span><div class="fr">${chip("t","","Усі")}${T.map(v=>chip("t",v,v)).join("")}</div></div>
<div class="fg"><span>Статус</span><div class="fr">${chip("s","","Усі")}${ST.map(v=>chip("s",v,v)).join("")}</div></div>
<div class="fg"><span>Термін придатності</span><div class="fr">${chip("e","","Усі")}${chip("e","bad","Прострочено","bad")}${chip("e","soon","До "+SOOND+" днів","soon")}${chip("e","dup","Дублікати")}</div></div>
<button type="button" class="btn p fok" data-fok>${tot?`Показати ${tot} ${plp(tot)}`:"Нічого не знайдено"}</button></div>`;
 const n=FSW.querySelector(".fsp");n.scrollTop=st}
function openFilters(){try{cl();closeRm()}catch(e){}fsRender();FSW.hidden=false;const n=FSW.querySelector(".fsp");if(n)n.focus({preventScroll:true})}
function closeFilters(){FSW.hidden=true;FSW.innerHTML=""}
FSW=document.createElement("div");FSW.id="fsw";FSW.hidden=true;document.body.append(FSW);
FSW.addEventListener("click",e=>{if(e.target===FSW){closeFilters();return}const b=e.target.closest("button");if(!b||b.disabled)return;
 if(b.hasAttribute("data-fok")){closeFilters();return}
 if(b.dataset.fk){const k=b.dataset.fk,v=b.dataset.fv;F[k]=(v&&F[k]==v)?"":v;syncSel();render();return}
 if(b.dataset.fsc){setSC(b.dataset.fsc);fsRender();return}
 if(b.hasAttribute("data-fres")){F.t="";F.s="";F.e="";syncSel();render()}});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&FSW&&!FSW.hidden)closeFilters()});
$("#af").addEventListener("click",e=>{const b=e.target.closest("[data-afc]");if(!b)return;const k=b.dataset.afc,all=k=="all";if(all||k=="t")F.t="";if(all||k=="s")F.s="";if(all||k=="e")F.e="";if(all||k=="q"){F.q="";$("#q").value=""}syncSel();render()});
document.addEventListener("click",e=>{const b=e.target.closest("#bf");if(!b)return;e.stopPropagation();e.preventDefault();openFilters()},true);
/* Дії гостей: заявка «Забрати» з підтвердженням адміністратора */
var ACT=[],PS=new Map(),AW=null,ACTB=new Set(),actOff=null,GST={q:"1",n:"",t:""};try{GST.n=localStorage.getItem("sklad-gn")||""}catch(e){}
const ASL={pending:"очікує підтвердження",done:"підтверджено",rejected:"відхилено",gone:"позиції немає"};
function ovl(){for(const r of S.rows){if(r._q0!==undefined){r.qty=r._q0;delete r._q0;delete r._pq}}
 if(!RO)return;for(const r of S.rows){const d=PS.get(r.id);if(!d||r.qty==null||r.qty==="")continue;r._q0=r.qty;r._pq=d;r.qty=Math.max(0,Math.round((Number(r.qty)+d)*1000)/1000)}}
function actSub(){if(actOff)return;const u=auth.currentUser;if(!u)return;
 const q=RO?query(collection(db,"actions"),where("uid","==",u.uid)):query(collection(db,"actions"),where("status","==","pending"));
 actOff=onSnapshot(q,sn=>{ACT=sn.docs.map(d=>({...d.data(),id:d.id}));actUpd()},e=>{console.error(e);ACT=[];actUpd()})}
function actUpd(){PS=new Map();if(RO){for(const a of ACT)if(a.status=="pending")PS.set(a.rid,(PS.get(a.rid)||0)+(+a.delta||0));ovl();rr()}
 else{actBadge();if(AW&&!AW.hidden)actRender();if(typeof AD!="undefined"&&!AD.hidden)admR()}}
function actBadge(){const n=ACT.length,b=$("#actn");if(b){b.hidden=!n||RO;const t=b.querySelector("span");if(t)t.textContent=`${n} ${n==1?"дія гостя чекає":"дій гостей чекають"} підтвердження`}document.title=(n&&!RO?`(${n}) `:"")+"Shelfff"}
/* — гість — */
function guestBox(r,c){const un=esc(r.unit||""),my=ACT.filter(a=>a.rid==r.id).sort((a,b)=>b.ts-a.ts).slice(0,3);
 const pend=r._pq?`<div class="mut">З урахуванням ваших заявок: −${fq(Math.abs(r._pq))} ${un} очікує підтвердження</div>`:"";
 const hist=my.length&&!c?`<div class="ghs">${my.map(a=>`<div><span class="gst ${esc(a.status)}">${ASL[a.status]||esc(a.status)}</span> −${fq(Math.abs(a.delta))} ${esc(a.unit||"")}<span class="mut"> · ${dayL(a.ts)} ${tmL(a.ts)}</span></div>`).join("")}</div>`:"";
 return `<div class="gbx" data-gid="${esc(r.id)}"><div class="gh">Забрати зі складу</div>${pend}<div class="gr"><button type="button" class="btn" data-gq="-1" aria-label="Менше">−</button><input data-g="q" type="text" inputmode="decimal" value="${esc(GST.q)}" aria-label="Кількість"><span class="mut">${un}</span><button type="button" class="btn" data-gq="1" aria-label="Більше">+</button></div><input data-g="n" placeholder="Ваше ім’я" value="${esc(GST.n)}" autocomplete="name" aria-label="Ваше ім’я">${c?"":`<input data-g="t" placeholder="Для чого (необов’язково)" value="${esc(GST.t)}" aria-label="Примітка">`}<button type="button" class="btn p" data-gtake>Забрати</button><div class="gmsg sub2" role="status"></div>${hist}</div>`}
function guestSheet(){const id=SH.dataset.open;if(!id||SH.hidden)return;const r=byId(id),h=SH.querySelector(".sp .hd");if(!r||!h)return;h.insertAdjacentHTML("afterend",guestBox(r))}
const _fillSheet=fillSheet;fillSheet=function(){_fillSheet();if(RO)guestSheet()};
function guestTake(box){const r=byId(box.dataset.gid),m=box.querySelector(".gmsg"),say=t=>{m.textContent=t};if(!r)return;
 const q=Math.round((parseFloat(String(GST.q).replace(",","."))||0)*1000)/1000,n=(GST.n||"").trim();
 const gr=GR(),uq=auth.currentUser;if(APPC().maint)return say("Зараз тривають технічні роботи. Спробуйте пізніше.");if(uq&&(gr.black||[]).includes(uq.uid))return say("Адміністратор обмежив для вас створення заявок.");
 if(!(q>0))return say("Вкажіть кількість більше нуля.");if(+gr.max>0&&q>+gr.max)return say(`За один раз можна взяти не більше ${fq(+gr.max)} ${r.unit||""}.`);if(!n&&gr.name!==false)return say("Вкажіть ваше ім’я, щоб адміністратор знав, хто забрав.");
 const av=(r.qty==null||r.qty==="")?null:+r.qty;if(av!=null&&q>av)return say(`На складі лише ${fq(av)} ${r.unit||""}.`);
 const u=auth.currentUser;if(!u)return say("Немає зв’язку з обліковим записом. Спробуйте ще раз.");
 const nw=Date.now(),mine=ACT.filter(a=>a.uid==u.uid);if(mine.filter(a=>nw-a.ts<60000).length>=5)return say("Забагато заявок підряд. Зачекайте хвилину.");if(mine.filter(a=>a.status=="pending").length>=30)return say("Забагато заявок очікує підтвердження. Зачекайте, поки адміністратор їх перегляне.");
 setDoc(doc(db,"actions",nid()),{uid:u.uid,rid:r.id,name:r.name||"",unit:r.unit||"",room:rm(r),shelf:r.shelf||"",sec:r.sec||"",delta:-q,who:(n||"Гість").slice(0,60),note:(GST.t||"").trim().slice(0,200),status:"pending",ts:Date.now(),q0:av}).catch(e=>{console.error(e);toast("Не вдалося надіслати заявку. Перевірте зв’язок або доступ")});
 GST.q="1";GST.t="";say("Заявку надіслано. Вона чекає підтвердження адміністратора.");toast("Записано: очікує підтвердження");vib(20)}
document.addEventListener("input",e=>{const g=e.target&&e.target.dataset&&e.target.dataset.g;if(!g)return;GST[g]=e.target.value;if(g=="n"){try{localStorage.setItem("sklad-gn",e.target.value)}catch(_){}}});
document.addEventListener("click",e=>{const b=e.target.closest("[data-gq],[data-gtake]");if(!b)return;e.stopPropagation();e.preventDefault();const box=b.closest(".gbx");if(!box)return;
 if(b.dataset.gq){const r=byId(box.dataset.gid),un=((r&&r.unit)||"").toLowerCase(),st=un=="шт"?1:(un=="г"||un=="мл")?10:.1,i=box.querySelector('[data-g="q"]');let v=parseFloat(String(i.value).replace(",","."))||0;v=Math.max(0,Math.round((v+(+b.dataset.gq)*st)*1000)/1000);i.value=fq(v)||"0";GST.q=i.value;return}
 guestTake(box)},true);
/* — адміністратор — */
function openAct(){try{cl();closeRm()}catch(e){}actRender();AW.hidden=false;const n=AW.querySelector(".fsp");if(n)n.focus({preventScroll:true})}
function closeAct(){AW.hidden=true;AW.innerHTML=""}
function actCard(a){const r=byId(a.rid),q=Math.abs(+a.delta||0),un=esc(a.unit||(r&&r.unit)||""),cur=r&&r.qty!=null&&r.qty!==""?+r.qty:null;
 return `<div class="acd" data-aid="${esc(a.id)}"><div class="ach"><b>${esc((r&&r.name)||a.name||"Без назви")}</b><span class="mut">${esc(a.who||"Гість")} · ${dayL(a.ts)} ${tmL(a.ts)}</span></div><div class="mut">${r?esc(placeS(r)):esc(roomName(a.room||"r1"))+" · "+esc(shL(a.shelf))+(a.sec?" · "+esc(a.sec):"")}</div>${a.note?`<div class="acn">«${esc(a.note)}»</div>`:""}`+
 (r?`<div class="acr"><span>Забрав(ла):</span><button type="button" class="btn" data-aqq="-1" aria-label="Менше">−</button><input class="aq" inputmode="decimal" value="${fq(q)}" aria-label="Кількість"><button type="button" class="btn" data-aqq="1" aria-label="Більше">+</button><span class="mut">${un}</span></div><div class="mut">На складі зараз: ${cur==null?"н/в (кількість не зміниться)":fq(cur)+" "+un}${cur!=null&&q>cur?` <b class="bad2">· менше, ніж у заявці</b>`:""}</div><div class="acb"><button type="button" class="btn p" data-ay>Підтвердити</button><button type="button" class="btn" data-an>Відхилити</button></div>`
 :`<div class="mut">Позицію вже видалено.</div><div class="acb"><button type="button" class="btn" data-an>Закрити заявку</button></div>`)+`</div>`}
function actRender(){const k=AW.querySelector(".fsp"),st=k?k.scrollTop:0,L=[...ACT].sort((a,b)=>a.ts-b.ts);
 AW.innerHTML=`<div class="fsp" role="dialog" aria-modal="true" aria-label="Заявки гостей" tabindex="-1"><div class="fh"><b>Заявки гостей</b><button type="button" class="btn" data-acx>Закрити</button></div>${L.length?L.map(actCard).join("")+(L.length>1?`<button type="button" class="btn p fok" data-acall>Підтвердити все (${L.length})</button>`:""):`<p class="mut">Немає заявок, які чекають підтвердження.</p>`}</div>`;
 const n=AW.querySelector(".fsp");if(n)n.scrollTop=st}
function actDo(c,yes){const id=c.dataset.aid,a=ACT.find(x=>x.id==id);if(!a||a.status!="pending"||ACTB.has(id))return;ACTB.add(id);const ar=doc(db,"actions",id),done=()=>ACTB.delete(id),now=Date.now();
 if(!yes){setDoc(ar,{status:"rejected",by:me(),at:now},{merge:true}).catch(console.error).finally(done);return}
 const r=byId(a.rid),b=writeBatch(db);
 if(!r){b.set(ar,{status:"gone",by:me(),at:now},{merge:true});b.commit().catch(console.error).finally(done);return}
 const ie=c.querySelector(".aq"),q=Math.max(0,Math.round((parseFloat(String(ie?ie.value:Math.abs(a.delta)).replace(",","."))||0)*1000)/1000);
 if(!(q>0)){toast("Вкажіть кількість більше нуля");done();return}
 const cur=(r.qty==null||r.qty==="")?null:+r.qty;let nq=null;
 if(cur!=null){nq=Math.max(0,Math.round((cur-q)*1000)/1000);b.set(rc(r.id),cur-q<0?{qty:nq}:{qty:increment(-q)},{merge:true})}
 b.set(ar,{status:"done",by:me(),at:now,qd:q,...(nq!=null?{qa:nq}:{})},{merge:true});
 b.commit().then(()=>{if(nq!=null){LL=null;lg("qty",r,{f:"qty",fr:cur,to:nq,un:r.unit||"",g:a.who||""})}toast("Підтверджено")}).catch(e=>{console.error(e);toast("Не вдалося підтвердити")}).finally(done)}
AW=document.createElement("div");AW.id="acw";AW.hidden=true;document.body.append(AW);
AW.addEventListener("click",e=>{if(e.target===AW){closeAct();return}const b=e.target.closest("button");if(!b)return;
 if(b.hasAttribute("data-acx")){closeAct();return}
 const c=b.closest("[data-aid]");
 if(b.dataset.aqq&&c){const i=c.querySelector(".aq"),u=((byId((ACT.find(x=>x.id==c.dataset.aid)||{}).rid)||{}).unit||"").toLowerCase(),st=u=="шт"?1:(u=="г"||u=="мл")?10:.1;i.value=fq(Math.max(0,Math.round(((parseFloat(String(i.value).replace(",","."))||0)+(+b.dataset.aqq)*st)*1000)/1000))||"0";return}
 if(b.hasAttribute("data-ay")&&c){actDo(c,true);return}
 if(b.hasAttribute("data-an")&&c){actDo(c,false);return}
 if(b.hasAttribute("data-acall")){AW.querySelectorAll("[data-aid]").forEach(c=>{if(c.querySelector("[data-ay]"))actDo(c,true)})}});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&AW&&!AW.hidden){e.stopImmediatePropagation();closeAct()}},true);
document.addEventListener("click",e=>{const b=e.target.closest("[data-actopen]");if(!b)return;e.stopPropagation();e.preventDefault();openAct()},true);
/* ===== Гостьовий доступ 2: мої заявки, кошик, бронювання, попередження, видимість, сповіщення ===== */
var GCART=[],GSEEN=0,MYW=null,REQS=[],REQOFF=null,RSVA=[],RSVOFF=null,GPRE=null,APRE=null,QPRE=null;
try{GCART=JSON.parse(localStorage.getItem("sklad-gcart")||"[]");GSEEN=+localStorage.getItem("sklad-gseen")||0}catch(e){}
GST.k="take";GST.u="";
Object.assign(ASL,{cancelled:"скасовано",reserved:"заброньовано",released:"бронь знято"});
const GV=()=>((UPD.last||{}).gv)||{},dPlus=n=>dISO(new Date(Date.now()+n*864e5)),pq=v=>Math.round((parseFloat(String(v).replace(",","."))||0)*1000)/1000;
const svCart=()=>{try{localStorage.setItem("sklad-gcart",JSON.stringify(GCART))}catch(e){}};
const rsvList=r=>Object.entries(r.rsv||{}).map(([id,x])=>({id,...x}));
function sysNote(t,b){try{if(document.hidden&&"Notification"in window&&Notification.permission=="granted")new Notification(t,{body:b,tag:"shelfy-act",icon:"icon-192.png"})}catch(e){}}
/* — дані для гостя: видимість модулів, серій і кількості; доступна кількість з урахуванням броней — */
ovl=function(){const raw=S.raw||[];if(!RO){S.rows=raw;return}const gv=GV(),rs=(gv.rooms||[]).length?new Set(gv.rooms):null,my=(auth.currentUser||{}).uid;
 S.rows=raw.filter(r=>!rs||rs.has(rm(r))).map(r0=>{const r={...r0},d=PS.get(r.id),has=r.qty!=null&&r.qty!=="";r._rq=has?+r.qty:null;
  if(d&&has){r._q0=r.qty;r._pq=d;r.qty=Math.max(0,Math.round((Number(r.qty)+d)*1000)/1000)}
  const ro=rsvList(r).filter(x=>x.uid!=my).reduce((s,x)=>s+(+x.q||0),0);r._rs=ro;r._av=has?Math.max(0,Math.round((+r.qty-ro)*1000)/1000):null;
  if(gv.lot===false)r.lot="";if(gv.qty===false){r._qh=1;r.qty=null}return r})};
function gvRooms(){const L=S.roomsRaw||[],rs=RO&&(GV().rooms||[]).length?new Set(GV().rooms):null;S.rooms=rs?L.filter(r=>rs.has(r.id)):L;if(S.rooms.length&&!S.rooms.some(r=>r.id==CR))CR=S.rooms[0].id}
const qvS=r=>r._qh?"—":`${fq(r.qty)||"н/в"} ${esc(r.unit||"")}`;
/* — попередження в блоці «Забрати» — */
function gWarn(r){const w=[],nm=normC(r.name);
 if(r.exp&&r.exp<T)w.push(["bad",`Термін придатності минув ${fd(r.exp)}`]);else if(r.exp&&r.exp<=T90)w.push(["soon",`Термін спливає ${fd(r.exp)}`]);
 if(!r._qh&&r.qty!=null&&r.qty!==""&&isLow(r))w.push(["soon",+r.qty<=0?"На складі не залишилось":`Залишилось мало: ${fq(r.qty)} ${esc(r.unit||"")}`]);
 const rv=rsvList(r);if(rv.length)w.push(["in",`Заброньовано: ${rv.map(x=>`${fq(x.q)} ${esc(r.unit||"")} — ${esc(x.who||"гість")}${x.until?" до "+fd(x.until):""}`).join("; ")}`]);
 if(nm){const exp0=r.exp&&r.exp<T,ok_=x=>!(x._av!=null&&x._av<=0)&&!(x.qty!=null&&x.qty!==""&&+x.qty<=0),C=S.rows.filter(x=>x.id!=r.id&&normC(x.name)==nm&&ok_(x)&&!(x.exp&&x.exp<T));
  const alt=exp0?C.sort((a,b)=>(a.exp||"9").localeCompare(b.exp||"9"))[0]:C.filter(x=>x.exp&&(!r.exp||x.exp<r.exp)).sort((a,b)=>a.exp.localeCompare(b.exp))[0];
  if(alt)w.push(["in",`${exp0?"Є непрострочена партія":"Є партія з ранішим терміном"} (${alt.exp?"до "+fd(alt.exp)+", ":""}${esc(placeS(alt))}) — ${exp0?"краще взяти її":"візьміть спершу її"} <button type="button" class="go" data-galt="${esc(alt.id)}">Відкрити</button>`])}
 return w.length?`<div class="gw">${w.map(([c,t])=>`<div class="${c}">${t}</div>`).join("")}</div>`:""}
/* — блок «Забрати / Забронювати» — */
guestBox=function(r,c){const un=esc(r.unit||""),g=GR(),rs=g.rsv!==false&&!c,k=rs?GST.k:"take",my=ACT.filter(a=>a.rid==r.id).sort((a,b)=>b.ts-a.ts).slice(0,3);
 if(k=="reserve"&&!GST.u)GST.u=dPlus(Math.min(3,+g.rsvd||14));
 const pend=r._pq?`<div class="mut">З урахуванням ваших заявок: −${fq(Math.abs(r._pq))} ${un} очікує підтвердження</div>`:"";
 const hist=my.length&&!c?`<div class="ghs">${my.map(a=>`<div><span class="gst ${esc(a.status)}">${ASL[a.status]||esc(a.status)}</span> ${a.kind=="reserve"?"бронь ":""}−${fq(Math.abs(+a.qd||+a.delta))} ${esc(a.unit||"")}<span class="mut"> · ${dayL(a.ts)} ${tmL(a.ts)}</span>${a.reason?`<div class="mut">Причина: ${esc(a.reason)}</div>`:""}</div>`).join("")}<button type="button" class="go" data-myopen>Усі мої заявки</button></div>`:"";
 return `<div class="gbx" data-gid="${esc(r.id)}"><div class="gh">${k=="reserve"?"Забронювати":"Забрати зі складу"}</div>${gWarn(r)}${rs?`<div class="gkt" role="group" aria-label="Що зробити"><button type="button" class="${k=="take"?"on":""}" data-gk="take" aria-pressed="${k=="take"}">Забрати зараз</button><button type="button" class="${k=="reserve"?"on":""}" data-gk="reserve" aria-pressed="${k=="reserve"}">Забронювати</button></div>`:""}${pend}
<div class="gr"><button type="button" class="btn" data-gq="-1" aria-label="Менше">−</button><input data-g="q" type="text" inputmode="decimal" value="${esc(GST.q)}" aria-label="Кількість"><span class="mut">${un}</span><button type="button" class="btn" data-gq="1" aria-label="Більше">+</button></div>
${k=="reserve"?`<label class="gul">Тримати до<input data-g="u" type="date" min="${T}" max="${dPlus(+g.rsvd||14)}" value="${esc(GST.u)}"></label>`:""}<input data-g="n" placeholder="Ваше ім’я${g.name===false?" (необов’язково)":""}" value="${esc(GST.n)}" autocomplete="name" aria-label="Ваше ім’я">${c?"":`<input data-g="t" placeholder="Для чого (необов’язково)" value="${esc(GST.t)}" aria-label="Примітка">`}
<div class="gbb"><button type="button" class="btn p" data-gtake>${k=="reserve"?"Забронювати":"Забрати"}</button>${k=="take"?`<button type="button" class="btn" data-gcart>У кошик</button>`:""}</div><div class="gmsg sub2" role="status">${GST.m&&GST.m.id==r.id&&Date.now()-GST.m.ts<9000?esc(GST.m.t):""}</div>${hist}</div>`};
function gCheck(r,q,kind,n,extra){const g=GR(),u=auth.currentUser;extra=extra||0;
 if(APPC().maint)return"Зараз тривають технічні роботи. Спробуйте пізніше.";
 if(u&&(g.black||[]).includes(u.uid))return"Адміністратор обмежив для вас створення заявок.";
 if(+g.day>0){const t0=new Date();t0.setHours(0,0,0,0);if(ACT.filter(a=>a.ts>=t0.getTime()&&a.status!="cancelled").length+extra>=+g.day)return`Ліміт заявок на сьогодні вичерпано (${+g.day}).`}
 if(!(q>0))return"Вкажіть кількість більше нуля.";
 if(+g.max>0&&q>+g.max)return`За один раз можна взяти не більше ${fq(+g.max)} ${r.unit||""}.`;
 if(n!==null&&!n&&g.name!==false)return"Вкажіть ваше ім’я, щоб адміністратор знав, хто забрав.";
 if(r._av!=null&&q>r._av)return r._qh?"Стільки на складі немає.":`Доступно лише ${fq(r._av)} ${r.unit||""}${r._rs?" (частину заброньовано)":""}.`;
 if(kind=="reserve"){const mx=dPlus(+g.rsvd||14);if(!GST.u||GST.u<T)return"Вкажіть дату, до якої тримати бронь.";if(GST.u>mx)return`Бронювати можна не довше ніж до ${fd(mx)}.`}
 if(u){const nw=Date.now(),mine=ACT.filter(a=>a.uid==u.uid);if(!extra&&mine.filter(a=>nw-a.ts<60000).length>=5)return"Забагато заявок підряд. Зачекайте хвилину.";if(mine.filter(a=>a.status=="pending").length+extra>=30)return"Забагато заявок очікує підтвердження. Зачекайте, поки адміністратор їх перегляне."}
 return""}
function gSend(L,o){const u=auth.currentUser;if(!u){toast("Немає зв’язку з обліковим записом. Спробуйте ще раз.");return false}const bid=L.length>1?nid():"",b=writeBatch(db),t=Date.now();
 L.forEach(({r,q},i)=>b.set(doc(db,"actions",nid()),{uid:u.uid,rid:r.id,name:r.name||"",unit:r.unit||"",room:rm(r),shelf:r.shelf||"",sec:r.sec||"",delta:-q,who:((o.n||"").trim()||"Гість").slice(0,60),note:(o.note||"").trim().slice(0,200),status:"pending",ts:t+i,q0:r._rq??null,kind:o.kind||"take",...(o.kind=="reserve"?{until:GST.u}:{}),...(bid?{bid}:{})}));
 b.commit().catch(e=>{console.error(e);toast("Не вдалося надіслати заявку. Перевірте зв’язок або доступ")});return true}
guestTake=function(box){const r=byId(box.dataset.gid),m=box.querySelector(".gmsg"),say=t=>{GST.m={id:box.dataset.gid,t,ts:Date.now()};if(m)m.textContent=t};if(!r)return;const kind=box.querySelector('[data-gk].on')?GST.k:"take",q=pq(GST.q),n=(GST.n||"").trim(),e=gCheck(r,q,kind,n);if(e)return say(e);
 if(gSend([{r,q}],{kind,n,note:GST.t})){GST.q="1";GST.t="";say(kind=="reserve"?"Бронь надіслано. Вона чекає підтвердження адміністратора.":"Заявку надіслано. Вона чекає підтвердження адміністратора.");toast(kind=="reserve"?"Бронь записано: очікує підтвердження":"Записано: очікує підтвердження");vib(20)}};
function cartAdd(box){const r=byId(box.dataset.gid),m0=box.querySelector(".gmsg"),m={set textContent(t){GST.m={id:box.dataset.gid,t,ts:Date.now()};if(m0)m0.textContent=t}};if(!r)return;const q=pq(GST.q),e=gCheck(r,q,"take",null,GCART.length);if(e){if(m)m.textContent=e;return}
 const x=GCART.find(c=>c.id==r.id);if(x){const nq=Math.round((x.q+q)*1000)/1000;if(r._av!=null&&nq>r._av){if(m)m.textContent=`У кошику вже ${fq(x.q)}, доступно лише ${fq(r._av)} ${r.unit||""}.`;return}x.q=nq}else GCART.push({id:r.id,q});
 svCart();GST.q="1";myBadge();toast(`У кошику: ${GCART.length} поз.`);vib(15);if(m)m.textContent="Додано в кошик. Надішліть його в «Мої заявки» або на смужці вгорі."}
function cartSend(){const n=(GST.n||"").trim(),L=[];for(const[i,c]of GCART.entries()){const r=byId(c.id);if(!r)continue;const e=gCheck(r,c.q,"take",n,i);if(e){toast(`${r.name}: ${e}`);return false}L.push({r,q:c.q})}
 if(!L.length){GCART=[];svCart();myRender();return false}if(gSend(L,{kind:"take",n,note:GST.t})){GCART=[];svCart();GST.t="";toast(L.length>1?`Кошик надіслано: ${L.length} поз.`:"Заявку надіслано");vib(20);myBadge();myRender();return true}return false}
/* — спрощена картка для гостя — */
const gvRow=(l,v)=>v?`<div class="gvr"><span>${l}</span><b>${v}</b></div>`:"";
guestSheet=function(){const id=SH.dataset.open;if(!id||SH.hidden)return;const r=byId(id);if(!r)return;const o=SH.querySelector(".sp"),st=o?o.scrollTop:0,rv=rsvList(r);
 SH.innerHTML=`<div class="sp gsp" data-id="${esc(r.id)}"><div class="hd"><span class="gsh">${tIcon(r.type)}<b class="gnm">${esc(r.name)||"Без назви"}</b></span><button class="btn p" data-shx>Готово</button></div>${guestBox(r)}
<div class="gvi">${gvRow("Місце",esc(placeS(r)))}${gvRow("Кількість",r._qh?"приховано":esc((fq(r.qty)||"н/в")+(r.qty!=null&&r.qty!==""?" "+(r.unit||""):"")))}${gvRow("Статус",r.status?`<span class="stt ${sc(r.status)}">${esc(r.status)}</span>`:"")}${gvRow("Зберігати до",r.exp?`<span class="ex ${ex(r)}">${fd(r.exp)}</span>`:"")}${gvRow("Номер серії",esc(r.lot))}${gvRow("Тип",esc(r.type))}${gvRow("Тара",esc(r.pack))}${gvRow("Дата консервування",r.made?fd(r.made):"")}${gvRow("Для обладнання",esc(r.eq))}${gvRow("Заброньовано",rv.map(x=>`${fq(x.q)} ${esc(r.unit||"")} — ${esc(x.who||"гість")}${x.until?" до "+fd(x.until):""}`).join("<br>"))}</div></div>`;
 const n=SH.querySelector(".sp");if(n)n.scrollTop=st};
/* броні в картці співробітника */
const _fs3=fillSheet;fillSheet=function(){_fs3();if(RO)return;const id=SH.dataset.open;if(!id||SH.hidden)return;const r=byId(id),h=SH.querySelector(".sp .hd");if(!r||!h)return;const rv=rsvList(r);if(rv.length)h.insertAdjacentHTML("afterend",`<div class="rsvl"><b>Заброньовано:</b> ${rv.map(x=>`${fq(x.q)} ${esc(r.unit||"")} — ${esc(x.who||"гість")}${x.until?" до "+fd(x.until):""}`).join("; ")}<button type="button" class="go" data-actopen>Керувати</button></div>`)};
/* — «Мої заявки» — */
MYW=document.createElement("div");MYW.id="myw";MYW.hidden=true;document.body.append(MYW);
function openMy(){try{cl();closeRm()}catch(e){}MYW.hidden=false;GSEEN=Date.now();try{localStorage.setItem("sklad-gseen",GSEEN)}catch(e){}myRender();myBadge();const n=MYW.querySelector(".fsp");if(n)n.focus({preventScroll:true})}
function closeMy(){MYW.hidden=true;MYW.innerHTML=""}
function myItem(a){const r=byId(a.rid),un=esc(a.unit||"");return `<div class="myi"><div class="ach"><b>${esc((r&&r.name)||a.name||"Без назви")}</b><span class="gst ${esc(a.status)}">${ASL[a.status]||esc(a.status)}</span></div><div class="mut">${a.kind=="reserve"?`Бронь${a.until?" до "+fd(a.until):""} · `:""}−${fq(Math.abs(+a.qd||+a.delta))} ${un} · ${dayL(a.ts)} ${tmL(a.ts)}${r?" · "+esc(placeS(r)):""}</div>${a.note?`<div class="acn">«${esc(a.note)}»</div>`:""}${a.reason?`<div class="bad2">Причина відмови: ${esc(a.reason)}</div>`:""}${a.status=="pending"?`<div class="acb"><button type="button" class="btn" data-acan="${esc(a.id)}">Скасувати заявку</button>${r?`<button type="button" class="btn" data-galt="${esc(r.id)}">Відкрити позицію</button>`:""}</div>`:a.status=="reserved"?`<div class="mut">Щоб зняти бронь або отримати позицію, зверніться до адміністратора.</div>`:""}</div>`}
function myRender(){if(!MYW||MYW.hidden)return;const k=MYW.querySelector(".fsp"),st=k?k.scrollTop:0,L=[...ACT].sort((a,b)=>b.ts-a.ts),P=L.filter(a=>a.status=="pending"),R=L.filter(a=>a.status=="reserved"),H=L.filter(a=>a.status!="pending"&&a.status!="reserved").slice(0,50);
 const cart=GCART.map(c=>({c,r:byId(c.id)})).filter(x=>x.r);
 MYW.innerHTML=`<div class="fsp" role="dialog" aria-modal="true" aria-label="Мої заявки" tabindex="-1"><div class="fh"><b>Мої заявки</b><button type="button" class="btn" data-mycx>Закрити</button></div>
${cart.length?`<div class="myh">Кошик · ${cart.length} поз.</div><div class="acd">${cart.map(({c,r})=>`<div class="mycr"><div><b>${esc(r.name)||"Без назви"}</b><span class="mut">${esc(placeS(r))}${r._av!=null&&!r._qh?` · доступно ${fq(r._av)} ${esc(r.unit||"")}`:""}</span></div><input class="aq" data-cq="${esc(r.id)}" inputmode="decimal" value="${fq(c.q)}" aria-label="Кількість"><span class="mut">${esc(r.unit||"")}</span><button type="button" class="btn adi" data-cdel="${esc(r.id)}" aria-label="Прибрати з кошика">✕</button></div>`).join("")}<input class="arsn" data-g="n" placeholder="Ваше ім’я${GR().name===false?" (необов’язково)":""}" value="${esc(GST.n)}" aria-label="Ваше ім’я"><input class="arsn" data-g="t" placeholder="Для чого (необов’язково)" value="${esc(GST.t)}" aria-label="Примітка"><div class="acb"><button type="button" class="btn p" data-csend>Надіслати кошик</button><button type="button" class="btn" data-cclr>Очистити</button></div></div>`:""}
<div class="myh">Очікують підтвердження (${P.length})</div>${P.length?P.map(myItem).join(""):`<p class="mut">Немає.</p>`}
${R.length?`<div class="myh">Активні броні (${R.length})</div>${R.map(myItem).join("")}`:""}
<div class="myh">Історія</div>${H.length?H.map(myItem).join(""):`<p class="mut">Тут з’являться підтверджені, відхилені й скасовані заявки.</p>`}</div>`;
 const n=MYW.querySelector(".fsp");if(n)n.scrollTop=st}
function myBadge(){const n=RO?ACT.filter(a=>a.at&&a.at>GSEEN&&!["pending","cancelled"].includes(a.status)).length:ACT.length,b=$("#bmyn");if(b){b.hidden=!n;b.textContent=n}
 let c=$("#gcb");const k=RO?GCART.length:0;if(!k){if(c)c.hidden=true}else{if(!c){c=document.createElement("div");c.id="gcb";c.className="actn gcb";c.innerHTML='<span></span><button type="button" class="btn p" data-myopen>Відкрити кошик</button>';$("#actn").after(c)}c.querySelector("span").textContent=`У кошику ${k} поз. — надішліть одну заявку на все`;c.hidden=false}
 robUpd()}
MYW.addEventListener("click",e=>{if(e.target===MYW){closeMy();return}const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(b.hasAttribute("data-mycx")){closeMy();return}
 if(d.cdel){GCART=GCART.filter(c=>c.id!=d.cdel);svCart();myBadge();myRender();return}
 if(b.hasAttribute("data-cclr")){GCART=[];svCart();myBadge();myRender();return}
 if(b.hasAttribute("data-csend")){cartSend();return}
 if(d.acan){setDoc(doc(db,"actions",d.acan),{status:"cancelled",at:Date.now()},{merge:true}).catch(x=>{console.error(x);toast("Не вдалося скасувати")});toast("Заявку скасовано");return}
 if(d.galt){closeMy();goItem(d.galt);return}});
MYW.addEventListener("change",e=>{const i=e.target;if(i.dataset.cq){const c=GCART.find(x=>x.id==i.dataset.cq),v=pq(i.value);if(c){if(v>0)c.q=v;else GCART=GCART.filter(x=>x!==c);svCart();myBadge();myRender()}}});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&MYW&&!MYW.hidden){e.stopImmediatePropagation();closeMy()}},true);
document.addEventListener("click",e=>{const b=e.target.closest("[data-myopen],#bmy,[data-galt],[data-gk],[data-gcart],[data-rlogin],#rres,#rcpy");if(!b)return;e.stopPropagation();e.preventDefault();
 if(b.id=="rres"){const x=regLoad();if(x){regOpen(x);toast("Відкрито лист із заявкою")}return}if(b.id=="rcpy"){regCopy();return}
 if(b.hasAttribute("data-rlogin")){signOut(auth);return}
 if(b.id=="bmy"&&!RO){openAct();return}if(b.hasAttribute("data-myopen")||b.id=="bmy"){openMy();return}
 if(b.dataset.galt){goItem(b.dataset.galt);return}
 if(b.dataset.gk){GST.k=b.dataset.gk;if(SH.dataset.open&&!SH.hidden)fillSheet();return}
 if(b.hasAttribute("data-gcart")){const box=b.closest(".gbx");if(box)cartAdd(box)}},true);
/* на комп’ютері гість відкриває картку натисканням на рядок */
document.addEventListener("click",e=>{if(!RO||isM())return;const tr=e.target.closest("#tb tr[data-id]");if(!tr||e.target.closest(".gbx,.grb"))return;openSheet(tr.dataset.id)});
/* — статус реєстрації — */
function regSub(){const u=auth.currentUser;if(REQOFF||!u||!u.isAnonymous)return;REQOFF=onSnapshot(query(collection(db,"requests"),where("uid","==",u.uid)),sn=>{REQS=sn.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(b.t||0)-(a.t||0));robUpd()},e=>console.error(e))}
function robUpd(){const el=$("#rob");if(!el||!RO)return;const anon=!!(auth.currentUser&&auth.currentUser.isAnonymous),q=REQS[0],x=regLoad(),n=ACT.filter(a=>a.status=="pending").length;let t,btn="";
 if(!anon)t="Ваша роль — «Лише перегляд». Щоб забрати щось, відкрийте картку позиції: адміністратор підтвердить запис.";
 else if(q&&q.status=="accepted"){t=`<b>Доступ надано!</b> На ${esc(q.email||"вашу пошту")} надіслано лист, щоб задати пароль. Задайте його й увійдіть з email і паролем.`;btn=`<button class="btn p" data-rlogin>Увійти з паролем</button>`}
 else if(q&&q.status=="rejected")t=`Заявку на доступ для ${esc(q.email||"")} відхилено. Якщо це помилка, напишіть у підтримку (іконка навушників). Переглядати склад і брати позиції через заявки можна й далі.`;
 else if(q)t=`Заявка на доступ для ${esc(q.email||"")} <b>на розгляді</b> з ${dayL(q.t)}. Поки що можна переглядати склад і брати позиції через заявки «Забрати».`;
 else{let m="";try{m=localStorage.getItem("sklad-req")||""}catch(e){}t=m?`Заявку від ${esc(m)} сформовано — переконайтеся, що лист надіслано.`:"Ви увійшли як гість. Щоб узяти щось, відкрийте картку позиції й натисніть «Забрати»."}
 el.innerHTML=`<span id="robt" hidden></span><div><b>Режим перегляду.</b> ${t}</div><div class="robb">${btn}${anon&&x&&!(q&&q.status!="pending")?`<button class="btn" id="rres">Відкрити лист ще раз</button><button class="btn" id="rcpy">Скопіювати текст заявки</button>`:""}<button class="btn" data-myopen>Мої заявки${n?` (${n})`:""}${GCART.length?` · кошик ${GCART.length}`:""}</button></div>`;el.hidden=false}
const _setRO=setRO;setRO=function(on){_setRO(on);gvRooms();ovl();robUpd();myBadge();if(on)regSub()};
/* — сповіщення про рішення (гість) і про нові заявки (адміністратор) — */
function gNote(){const m=new Map(ACT.map(a=>[a.id,a.status]));if(GPRE)for(const a of ACT){const p=GPRE.get(a.id);if((p=="pending"||p=="reserved")&&a.status!=p&&a.status!="cancelled"){
 const t=a.status=="done"?`Підтверджено: ${a.name}`:a.status=="reserved"?`Бронь підтверджено: ${a.name}${a.until?" до "+fd(a.until):""}`:a.status=="rejected"?`Відхилено: ${a.name}${a.reason?" — "+a.reason:""}`:a.status=="released"?`Бронь знято: ${a.name}`:`${ASL[a.status]||a.status}: ${a.name}`;toast(t);vib([20,40,20]);sysNote("Shelfff: ваша заявка",t)}}GPRE=m}
function aNote(){const s=new Set(ACT.map(a=>a.id));if(APRE){const nw=ACT.filter(a=>!APRE.has(a.id));if(nw.length&&isAdm()){const t=nw.map(a=>`${a.who||"Гість"}: ${a.name} −${fq(Math.abs(+a.delta))} ${a.unit||""}${a.kind=="reserve"?" (бронь)":""}`).join("\n");sysNote(`Shelfff: нова заявка гостя (${nw.length})`,t);if(!document.hidden)toast(`Нова заявка: ${nw[0].who||"Гість"} — ${nw[0].name}`)}}APRE=s}
function reqNote(){const s=new Set(reqP().map(q=>q.id));if(QPRE){const nw=reqP().filter(q=>!QPRE.has(q.id));if(nw.length){sysNote("Shelfff: запит на доступ",nw.map(q=>q.email).join(", "));if(!document.hidden)toast(`Новий запит на доступ: ${nw[0].email}`)}}QPRE=s}
actUpd=function(){PS=new Map();if(RO){for(const a of ACT)if(a.status=="pending"&&a.kind!="reserve")PS.set(a.rid,(PS.get(a.rid)||0)+(+a.delta||0));gNote();ovl();rr();myBadge();myRender()}
 else{actBadge();aNote();myBadge();if(AW&&!AW.hidden)actRender();if(typeof AD!="undefined"&&!AD.hidden)admR()}};
/* — адміністратор: кошики, причина відмови, броні — */
function rsvSub(){if(RSVOFF||RO)return;RSVOFF=onSnapshot(query(collection(db,"actions"),where("status","==","reserved")),sn=>{RSVA=sn.docs.map(d=>({...d.data(),id:d.id})).sort((a,b)=>(a.until||"").localeCompare(b.until||""));if(AW&&!AW.hidden)actRender();if(!AD.hidden)admR()},e=>console.error(e))}
actCard=function(a){const r=byId(a.rid),q=Math.abs(+a.delta||0),un=esc(a.unit||(r&&r.unit)||""),cur=r&&r.qty!=null&&r.qty!==""?+r.qty:null,rv=a.kind=="reserve";
 return `<div class="acd" data-aid="${esc(a.id)}"><div class="ach"><b>${esc((r&&r.name)||a.name||"Без назви")}</b><span class="mut">${esc(a.who||"Гість")} · ${dayL(a.ts)} ${tmL(a.ts)}</span></div>${rv?`<div><span class="gst reserved">Бронь до ${a.until?fd(a.until):"—"}</span></div>`:""}<div class="mut">${r?esc(placeS(r)):esc(roomName(a.room||"r1"))+" · "+esc(shL(a.shelf))+(a.sec?" · "+esc(a.sec):"")}</div>${a.note?`<div class="acn">«${esc(a.note)}»</div>`:""}`+
 (r?`<div class="acr"><span>${rv?"Бронює":"Забрав(ла)"}:</span><button type="button" class="btn" data-aqq="-1" aria-label="Менше">−</button><input class="aq" inputmode="decimal" value="${fq(q)}" aria-label="Кількість"><button type="button" class="btn" data-aqq="1" aria-label="Більше">+</button><span class="mut">${un}</span></div><div class="mut">На складі зараз: ${cur==null?"н/в (кількість не зміниться)":fq(cur)+" "+un}${cur!=null&&q>cur?` <b class="bad2">· менше, ніж у заявці</b>`:""}${rsvList(r).length?` · уже заброньовано ${fq(rsvList(r).reduce((s,x)=>s+(+x.q||0),0))} ${un}`:""}</div><input class="arsn" list="rsnl" placeholder="Причина відмови (необов’язково)" aria-label="Причина відмови"><div class="acb"><button type="button" class="btn p" data-ay>${rv?"Підтвердити бронь":"Підтвердити"}</button><button type="button" class="btn" data-an>Відхилити</button></div>`
 :`<div class="mut">Позицію вже видалено.</div><div class="acb"><button type="button" class="btn" data-an>Закрити заявку</button></div>`)+`</div>`};
actRender=function(){const k=AW.querySelector(".fsp"),st=k?k.scrollTop:0,G=new Map();for(const a of [...ACT].sort((a,b)=>a.ts-b.ts)){const key=a.bid||a.id;if(!G.has(key))G.set(key,[]);G.get(key).push(a)}
 const gh=[...G.entries()].map(([key,L])=>L.length>1?`<div class="acg" data-bidg="${esc(key)}"><div class="ach"><b>Кошик · ${L.length} поз.</b><span class="mut">${esc(L[0].who||"Гість")} · ${dayL(L[0].ts)} ${tmL(L[0].ts)}</span></div>${L[0].note?`<div class="acn">«${esc(L[0].note)}»</div>`:""}<div class="acb"><button type="button" class="btn p" data-gy="${esc(key)}">Підтвердити кошик</button><button type="button" class="btn" data-gn="${esc(key)}">Відхилити кошик</button></div>${L.map(actCard).join("")}</div>`:actCard(L[0])).join("");
 const rs=RSVA.map(a=>{const r=byId(a.rid),late=a.until&&a.until<T;return `<div class="acd" data-rvid="${esc(a.id)}"><div class="ach"><b>${esc((r&&r.name)||a.name||"Без назви")}</b><span class="gst ${late?"rejected":"reserved"}">${late?"прострочено ":"до "}${a.until?fd(a.until):"—"}</span></div><div class="mut">${esc(a.who||"Гість")} · ${fq(Math.abs(+a.qd||+a.delta))} ${esc(a.unit||"")}${r?" · "+esc(placeS(r)):""}</div><div class="acb"><button type="button" class="btn p" data-rvi="${esc(a.id)}">Видати</button><button type="button" class="btn" data-rvx="${esc(a.id)}">Зняти бронь</button></div></div>`}).join("");
 AW.innerHTML=`<div class="fsp" role="dialog" aria-modal="true" aria-label="Заявки гостей" tabindex="-1"><div class="fh"><b>Заявки гостей</b><button type="button" class="btn" data-acx>Закрити</button></div><datalist id="rsnl"><option value="Немає в наявності"><option value="Візьміть іншу партію"><option value="Потрібне погодження керівника"><option value="Позиція зарезервована"></datalist>${ACT.length?gh+(ACT.length>1?`<button type="button" class="btn p fok" data-acall>Підтвердити все (${ACT.length})</button>`:""):`<p class="mut">Немає заявок, які чекають підтвердження.</p>`}${RSVA.length?`<div class="myh">Активні броні (${RSVA.length})</div>${rs}`:""}</div>`;
 const n=AW.querySelector(".fsp");if(n)n.scrollTop=st};
actDo=function(c,yes){const id=c.dataset.aid,a=ACT.find(x=>x.id==id);if(!a||a.status!="pending"||ACTB.has(id))return;ACTB.add(id);const ar=doc(db,"actions",id),done=()=>ACTB.delete(id),now=Date.now();
 if(!yes){const rsn=((c.querySelector(".arsn")||{}).value||"").trim().slice(0,160);setDoc(ar,{status:"rejected",by:me(),at:now,...(rsn?{reason:rsn}:{})},{merge:true}).catch(console.error).finally(done);return}
 const r=byId(a.rid),b=writeBatch(db);
 if(!r){b.set(ar,{status:"gone",by:me(),at:now},{merge:true});b.commit().catch(console.error).finally(done);return}
 const ie=c.querySelector(".aq"),q=Math.max(0,pq(ie?ie.value:Math.abs(a.delta)));if(!(q>0)){toast("Вкажіть кількість більше нуля");done();return}
 if(a.kind=="reserve"){b.set(rc(r.id),{rsv:{...(r.rsv||{}),[id]:{q,who:a.who||"Гість",until:a.until||"",uid:a.uid||""}}},{mergeFields:["rsv"]});b.set(ar,{status:"reserved",by:me(),at:now,qd:q},{merge:true});
  b.commit().then(()=>{lg("rsv",r,{to:`${fq(q)} ${r.unit||""} — ${a.who||"гість"} до ${a.until?fd(a.until):"—"}`});toast("Бронь підтверджено")}).catch(e=>{console.error(e);toast("Не вдалося підтвердити")}).finally(done);return}
 const cur=(r.qty==null||r.qty==="")?null:+r.qty;let nq=null;
 if(cur!=null){nq=Math.max(0,Math.round((cur-q)*1000)/1000);b.set(rc(r.id),cur-q<0?{qty:nq}:{qty:increment(-q)},{merge:true})}
 b.set(ar,{status:"done",by:me(),at:now,qd:q,...(nq!=null?{qa:nq}:{})},{merge:true});
 b.commit().then(()=>{if(nq!=null){LL=null;lg("qty",r,{f:"qty",fr:cur,to:nq,un:r.unit||"",g:a.who||""})}toast("Підтверджено")}).catch(e=>{console.error(e);toast("Не вдалося підтвердити")}).finally(done)};
function rsvDo(aid,issue){const a=RSVA.find(x=>x.id==aid);if(!a)return;const r=byId(a.rid),b=writeBatch(db),now=Date.now(),q=Math.abs(+a.qd||+a.delta||0);let cur=null,nq=null;
 if(r){const m={...(r.rsv||{})};delete m[aid];b.set(rc(r.id),{rsv:m},{mergeFields:["rsv"]});cur=r.qty!=null&&r.qty!==""?+r.qty:null;if(issue&&cur!=null){nq=Math.max(0,Math.round((cur-q)*1000)/1000);b.set(rc(r.id),cur-q<0?{qty:nq}:{qty:increment(-q)},{merge:true})}}
 b.set(doc(db,"actions",aid),{status:issue?"done":"released",by:me(),at:now,...(nq!=null?{qa:nq}:{})},{merge:true});
 b.commit().then(()=>{if(issue&&nq!=null){LL=null;lg("qty",r,{f:"qty",fr:cur,to:nq,un:r.unit||"",g:a.who||""})}else if(!issue)lg("rsvx",r||{id:a.rid,name:a.name},{to:a.who||"гість"});toast(issue?"Видано":"Бронь знято")}).catch(e=>{console.error(e);toast("Не вдалося зберегти")})}
AW.addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;const d=b.dataset;
 if(d.gy||d.gn){const g=AW.querySelector(`[data-bidg="${CSS.escape(d.gy||d.gn)}"]`);if(g)g.querySelectorAll("[data-aid]").forEach(c=>actDo(c,!!d.gy));return}
 if(d.rvi){rsvDo(d.rvi,true);return}if(d.rvx){rsvDo(d.rvx,false);return}});
/* Сканер 2: історія, інвентаризація, прив’язка кодів, кілька кодів у кадрі, економія батареї */
var SHIST=[],INV={},SINV=false,SCACT=Date.now(),SCIDLE=false;try{SHIST=JSON.parse(localStorage.getItem("sklad-sh")||"[]");INV=JSON.parse(localStorage.getItem("sklad-inv")||"{}");SINV=localStorage.getItem("sklad-invon")=="1"}catch(e){}
const svS=()=>{try{localStorage.setItem("sklad-sh",JSON.stringify(SHIST));localStorage.setItem("sklad-inv",JSON.stringify(INV));localStorage.setItem("sklad-invon",SINV?"1":"0")}catch(e){}};
const scB=(a,b,c)=>`<button class="btn" ${a}><b>${b||"Без назви"}</b><span>${c}</span></button>`,scE=`<div class="sco"><button class="btn" data-sag>Сканувати ще</button><button class="btn" data-sac>Закрити</button></div>`;
function shAdd(r,raw){SHIST=SHIST.filter(x=>x.id!=r.id);SHIST.unshift({id:r.id,c:raw,t:Date.now()});SHIST=SHIST.slice(0,15);svS()}
const _single=single;single=function(r,raw){shAdd(r,raw);if(SINV&&!RO)return invPane(r);return _single(r,raw)};
function shPane(){const L=SHIST.map(h=>({h,r:byId(h.id)})).filter(x=>x.r);scp(`<h2>Історія сканувань</h2>${L.length?`<div class="scl">${L.map(({h,r})=>scB(`data-scgo="${esc(r.id)}"`,esc(r.name),esc(placeS(r))+" · "+dayL(h.t)+" "+tmL(h.t))).join("")}</div>`:`<p class="mut">Поки що порожньо.</p>`}${scE}`)}
function invUI(){const b=$("#sinv");b.hidden=RO;b.classList.toggle("on",SINV);b.setAttribute("aria-pressed",SINV);$("#sinr").hidden=!SINV||RO}
function invPane(r){const un=esc(r.unit||"");stopScan();scp(`<h2>${esc(r.name)||"Без назви"}</h2><p class="mut">${esc(placeS(r))}${r.lot?` · серія ${esc(r.lot)}`:""}${INV[r.id]?" · вже пораховано":""}</p><p>У системі: <b>${fq(r.qty)||"н/в"} ${un}</b></p><div class="gr"><input id="invq" inputmode="decimal" value="${esc(fq(r.qty))}" aria-label="Фактична кількість"><span class="mut">${un}</span></div><div class="sco"><button class="btn p" data-invok="${esc(r.id)}">Збігається</button><button class="btn" data-invsv="${esc(r.id)}">Зберегти нову кількість</button></div><button class="btn" data-sac>Закрити</button>`)}
function invMark(id,q){const r=byId(id);if(!r)return;if(q!=null){const cur=(r.qty==null||r.qty==="")?null:+r.qty;if(cur!==q){setDoc(rc(id),{qty:q},{merge:true}).catch(console.error);LL=null;lg("qty",r,{f:"qty",fr:cur==null?0:cur,to:q,un:r.unit||""})}}INV[id]=Date.now();svS();toast(`Пораховано: ${Object.keys(INV).length}`);scHide();SCb=false;SCLAST={c:"",t:0};startScan()}
function invSum(){stopScan();const L=S.rows.filter(r=>rm(r)==CR),n=L.filter(r=>INV[r.id]),m=L.filter(r=>!INV[r.id]);scp(`<h2>Інвентаризація: ${esc(roomName(CR))}</h2><p>Пораховано <b>${n.length}</b> з ${L.length}. Не відскановано: <b>${m.length}</b>.</p><div class="scl">${m.slice(0,40).map(r=>scB(`data-scgo="${esc(r.id)}"`,esc(r.name),esc(placeS(r)))).join("")}</div>${m.length>40?`<p class="mut">…і ще ${m.length-40}</p>`:""}<div class="sco"><button class="btn" data-sag>Сканувати ще</button><button class="btn" data-invreset>Скинути лічильник</button><button class="btn" data-sac>Закрити</button></div>`)}
const _nf=newForm;newForm=function(x,raw){_nf(x,raw);if(RO)return;const h=$("#scp h2");if(h)h.insertAdjacentHTML("afterend",`<div class="sco"><button class="btn" data-lnk="${esc(raw)}">Прив’язати до наявної позиції</button></div>`)};
function lkList(code,q){const t=normC(q||""),L=S.rows.filter(r=>!t||normC(r.name).includes(t)||normC(r.lot).includes(t)).slice(0,12);return L.length?L.map(r=>`<button class="btn" data-lkid="${esc(r.id)}" data-lkc="${esc(code)}"><b>${esc(r.name)||"Без назви"}</b><span>${esc(placeS(r))}</span></button>`).join(""):`<p class="mut">Нічого не знайдено.</p>`}
function lkPane(code){scp(`<h2>Прив’язати код</h2><p class="mut">Код <code>${esc(code)}</code></p><input data-lq data-code="${esc(code)}" placeholder="Назва або номер серії" autocomplete="off" aria-label="Пошук позиції" style="min-height:44px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 12px;font:inherit"><div class="scl" id="lkr">${lkList(code,"")}</div>${scE}`)}
function linkCode(id,code){const r=byId(id);if(!r)return;const bc=lookup(code).bc||code;
 if(!r.bc){setDoc(rc(id),{bc},{merge:true});lgF(r,"bc","",bc)}else{const x=r.bcx||[];if(!x.includes(bc)&&bc!=r.bc){setDoc(rc(id),{bcx:[...x,bc]},{merge:true});lgF(r,"bc",r.bc,bc)}}
 toast("Код прив’язано");closeScan();goItem(id)}
function onCodes(r){const u=[...new Set(r.map(x=>x.rawValue).filter(Boolean))];if(u.length<2)return onCode(u[0]);SCACT=Date.now();stopScan();SCb=true;
 scp(`<h2>У кадрі кілька кодів</h2><p class="mut">Оберіть потрібний</p><div class="scl">${u.map(c=>{const f=lookup(c).all[0];return scB(`data-scpick="${esc(c)}"`,f?esc(f.name):"Невідомий код",esc(c))}).join("")}</div>${scE}`)}
const _fs2=fillSheet;fillSheet=function(){_fs2();if(!RO)xcSheet()};
function xcSheet(){const id=SH.dataset.open;if(!id||SH.hidden)return;const r=byId(id),h=SH.querySelector(".sp .hd");if(!r||!h||!(r.bcx&&r.bcx.length))return;h.insertAdjacentHTML("afterend",`<div class="xc"><span class="mut">Додаткові коди:</span> ${r.bcx.map(c=>`<span class="afp">${esc(c)} <i data-xcd="${esc(c)}" data-xid="${esc(id)}" role="button" tabindex="0" aria-label="Видалити код">✕</i></span>`).join("")}</div>`)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-xcd]");if(!b)return;e.stopPropagation();e.preventDefault();const r=byId(b.dataset.xid);if(r&&!RO)setDoc(rc(r.id),{bcx:(r.bcx||[]).filter(c=>c!=b.dataset.xcd)},{merge:true})},true);
const _ss=startScan;startScan=async function(){SCACT=Date.now();SCIDLE=false;invUI();return _ss()};
setInterval(()=>{if(!$("#scn").hidden&&SCH&&Date.now()-SCACT>60000){stopScan();SCIDLE=true;$("#sct").textContent="Камеру вимкнено через бездіяльність. Торкніться екрана, щоб увімкнути"}},5000);
document.addEventListener("visibilitychange",()=>{if($("#scn").hidden)return;if(document.hidden){if(SCH){stopScan();SCIDLE=true}}else if(SCIDLE&&$("#scp").hidden&&$("#scs").hidden)startScan()});
$("#scv").addEventListener("click",()=>{SCACT=Date.now();if(SCIDLE&&!SCH)startScan()});
$("#scn").addEventListener("pointerdown",()=>{SCACT=Date.now()});
$("#scn").addEventListener("click",e=>{const b=e.target.closest("button");if(!b)return;SCACT=Date.now();
 if(b.id=="schh"){stopScan();shPane();return}
 if(b.id=="sinv"){SINV=!SINV;svS();invUI();return}
 if(b.id=="sinr"){invSum();return}
 if(b.dataset.scpick){SCb=false;SCLAST={c:"",t:0};scHide();onCode(b.dataset.scpick);return}
 if(b.dataset.lnk){lkPane(b.dataset.lnk);return}
 if(b.dataset.lkid){linkCode(b.dataset.lkid,b.dataset.lkc);return}
 if(b.dataset.invok){invMark(b.dataset.invok,null);return}
 if(b.dataset.invsv){const v=parseFloat(String($("#invq").value).replace(",","."));if(!(v>=0)){toast("Вкажіть кількість");return}invMark(b.dataset.invsv,Math.round(v*1000)/1000);return}
 if(b.hasAttribute("data-invreset")){INV={};svS();toast("Лічильник скинуто");invSum()}});
$("#scn").addEventListener("input",e=>{const q=e.target;if(q.dataset&&q.dataset.lq!==undefined){const l=$("#lkr");if(l)l.innerHTML=lkList(q.dataset.code,q.value)}});
/* Віддалене оновлення: адміністратор розсилає нову версію, усі відкриті копії оновлюються самі */
var UPD={base:null,v:0,pend:false,force:false,last:{}},UPDOFF=null,UPDW=null,LOADV=+new URLSearchParams(location.search).get("v")||0;
function updSub(){if(UPDOFF)return;UPDOFF=onSnapshot(doc(db,"meta","app"),sn=>{const d=sn.exists()?sn.data():{},v=+d.v||0;UPD.last=d;if(UPD.base===null)UPD.base=LOADV||v;if(v>UPD.base){UPD.pend=true;UPD.v=v;UPD.force=!!d.force;updCheck()}},e=>console.error(e))}
function updBusy(){const a=document.activeElement,t=a&&a.tagName;return !$("#scn").hidden||!SH.hidden||!!(FSW&&!FSW.hidden)||!!(AW&&!AW.hidden)||!$("#spw").hidden||t=="INPUT"||t=="TEXTAREA"||t=="SELECT"}
function updGo(){const u=new URL(location.href);u.searchParams.set("v",UPD.v||Date.now());location.replace(u.toString())}
function updCheck(){if(!UPD.pend)return;if(UPD.force||!updBusy()){updGo();return}
 let n=$("#updn");if(!n){n=document.createElement("div");n.id="updn";n.setAttribute("role","status");n.innerHTML=`<span>Доступна нова версія. Оновлення відбудеться, щойно ви завершите роботу.</span><button type="button" class="btn p" data-updnow>Оновити зараз</button>`;document.body.append(n)}n.hidden=false}
setInterval(updCheck,3000);document.addEventListener("visibilitychange",()=>{if(!document.hidden)updCheck()});
function openUpd(){try{cl();closeRm()}catch(e){}const l=UPD.last||{},w=l.v?`${dayL(l.v)} ${tmL(l.v)}${l.by?" · "+esc(l.by):""}`:"ще не розсилалося";
 UPDW.innerHTML=`<div class="fsp" role="dialog" aria-modal="true" aria-label="Оновити в усіх" tabindex="-1"><div class="fh"><b>Оновити в усіх</b><button type="button" class="btn" data-updx>Закрити</button></div><p>Усі користувачі, у кого застосунок відкрито або згорнуто, отримають нову версію без перезапуску.</p><p class="mut">Остання розсилка: ${w}</p><button type="button" class="btn p fok" data-updm>М’яко: коли закінчать роботу</button><button type="button" class="btn fok" data-updf>Негайно, без очікування</button></div>`;UPDW.hidden=false}
function updSend(force){const v=Date.now();UPD.base=v;setDoc(doc(db,"meta","app"),{v,force:!!force,by:me()},{merge:true}).then(()=>toast("Оновлення розіслано")).catch(e=>{console.error(e);toast("Не вдалося розіслати оновлення")});UPDW.hidden=true;UPDW.innerHTML=""}
UPDW=document.createElement("div");UPDW.id="updw";UPDW.hidden=true;document.body.append(UPDW);
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!UPDW.hidden){e.stopImmediatePropagation();UPDW.hidden=true}},true);
UPDW.addEventListener("click",e=>{if(e.target===UPDW){UPDW.hidden=true;return}const b=e.target.closest("button");if(!b)return;if(b.hasAttribute("data-updx")){UPDW.hidden=true;return}if(b.hasAttribute("data-updm"))updSend(false);if(b.hasAttribute("data-updf"))updSend(true)});
document.addEventListener("click",e=>{const b=e.target.closest("#updall,#bgt,[data-updnow]");if(!b)return;e.stopPropagation();e.preventDefault();
 if(b.id=="updall"){if(!RO)openUpd();return}
 if(b.id=="bgt"){const g=$("#bgrp"),o=g.classList.toggle("open");b.setAttribute("aria-expanded",o);return}
 updGo()},true);
/* Меню-шестерня: журнал, експорт, імпорт, оновлення */
var GM=document.createElement("div");GM.id="gmw";GM.hidden=true;document.body.append(GM);
const gmI=p=>`<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
function gmRows(){const v=q=>{const e=$(q);return !!e&&getComputedStyle(e).display!="none"},R=[];
 if(v("#logb"))R.push(["log","Журнал","Історія змін і дій",gmI('<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>')]);
 if(v("#ex"))R.push(["ex","Експорт","Excel, CSV, звіти, бланк інвентаризації",gmI('<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>')]);
 if(v('label[for="imp"]'))R.push(["imp","Імпорт CSV","Завантажити позиції з файлу",gmI('<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>')]);
 if(v("#updall"))R.push(["upd","Оновити в усіх","Розіслати нову версію всім користувачам",gmI('<path d="M20 11a8 8 0 0 0-14.9-3M4 5v3.5h3.5M4 13a8 8 0 0 0 14.9 3M20 19v-3.5h-3.5"/>')]);
 if(isAdm())R.push(["adm","Адмін-панель",reqP().length||ACT.length?`Запитів на доступ: ${reqP().length} · заявок: ${ACT.length}`:"Огляд, доступ, довідники, копії, система",gmI('<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>')]);
 return R}
function gmOpen(){try{cl();closeRm()}catch(e){}const g=$("#gear"),r=g.getBoundingClientRect(),R=gmRows();
 GM.className="";GM.innerHTML=`<div class="gmp" role="dialog" aria-modal="true" aria-label="Меню" style="top:${Math.round(r.bottom+8)}px">${R.map((x,i)=>`<button type="button" class="gmr" data-gm="${x[0]}" style="--i:${i}"><span class="gmi">${x[3]}</span><span><b>${x[1]}</b><span class="mut">${x[2]}</span></span></button>`).join("")||`<p class="mut" style="padding:10px 12px">Немає доступних дій</p>`}</div>`;
 GM.hidden=false;g.setAttribute("aria-expanded","true");const f=GM.querySelector(".gmr");if(f)f.focus({preventScroll:true})}
function gmClose(cb){if(GM.hidden){if(cb)cb();return}$("#gear").setAttribute("aria-expanded","false");GM.className="out";setTimeout(()=>{GM.hidden=true;GM.className="";GM.innerHTML="";if(cb)cb()},170)}
GM.addEventListener("click",e=>{if(e.target===GM){gmClose();return}const b=e.target.closest("[data-gm]");if(!b)return;const k=b.dataset.gm;
 if(k=="imp"){$("#imp").click();gmClose();return}
 gmClose(()=>{if(k=="log")$("#logb").click();else if(k=="ex")exMenu($("#gear"));else if(k=="upd")openUpd();else if(k=="adm")admOpen()})});
document.addEventListener("keydown",e=>{if(e.key=="Escape"&&!GM.hidden)gmClose()});
document.addEventListener("click",e=>{const b=e.target.closest("#gear");if(!b)return;e.stopPropagation();e.preventDefault();if(GM.hidden)gmOpen();else gmClose()},true);
/* ===== Адмін-панель ===== */
var AD=document.createElement("div");AD.id="adm";AD.hidden=true;document.body.append(AD);
var ADT="ov",ADU=[],ADQ=[],ADH=null,ADE=null,ADR=null,ADUOFF=null,ADQOFF=null,MYROLE="",MYU={},CFGOFF=null,WASM=false,ADTR=null,ADLG=null,ADST=null,ADBK=null,ADHF={w:"",s:"",f:"",t:""},ADM={},BKAUTO=false,ADBUSY=false,AU2=null;
const APPV="2026.12.18",RL={admin:"Адмін",editor:"Редактор",viewer:"Лише перегляд"},TRD=30;
const ADTABS=[["ov","Огляд"],["us","Доступ"],["ls","Довідники"],["hq","Заявки й журнал"],["dt","Дані"],["sy","Система"]];
const LK={types:["type","Типи"],statuses:["status","Статуси"],packs:["pack","Тара"],units:["unit","Одиниці"],secs:["sec","Секції"]};
const TCOL=["Бірюзовий","Фіолетовий","Синій","Помаранчевий","Зелений","Темно-синій"],SCOL=[["ok","Зелений"],["in","Синій"],["wa","Жовтий"],["bad","Червоний"],["mu","Сірий"]];
const TRW={del:"видалено вручну",shelf:"разом з полицею",room:"разом з кімнатою",dup:"дубль",restore:"під час відновлення"};
const ago=t=>t?`${dayL(t)} ${tmL(t)}`:"—",APPC=()=>UPD.last||{},lowT=()=>+(APPC().low)||0,bkT=()=>BK&&BK.t||0,GR=()=>APPC().guest||{};
const isLow=r=>isLowX(r);
const isAdm=()=>!RO&&(MYROLE=="admin"||MYROLE=="");
const reqP=()=>ADQ.filter(q=>!q.status||q.status=="pending");
const uN=u=>esc(String(u||"").split("@")[0]);
const roleOpts=c=>Object.entries(RL).map(([k,l])=>`<option value="${k}"${k==c?" selected":""}>${l}</option>`).join("");
const RLo=u=>({admin:0,editor:1,viewer:2})[u.role]??3;
const devN=ua=>{ua=String(ua||"");return /iPhone|iPad/.test(ua)?"iPhone / iPad":/Android/.test(ua)?"Android":/Windows/.test(ua)?"Windows":/Mac OS/.test(ua)?"Mac":/Linux/.test(ua)?"Linux":"пристрій"};
function admFlag(){document.documentElement.toggleAttribute("data-nadm",!isAdm());admBadge()}
function admBadge(){let n=$("#reqn");const k=isAdm()?reqP().length:0;if(!k){if(n)n.hidden=true;return}
 if(!n){n=document.createElement("div");n.id="reqn";n.className="actn";n.innerHTML='<span></span><button type="button" class="btn p" data-reqopen>Переглянути</button>';$("#actn").after(n)}
 n.querySelector("span").textContent=`Запитів на доступ: ${k}`;n.hidden=false}
function admSubs(){if(!isAdm())return;
 if(!ADUOFF)ADUOFF=onSnapshot(collection(db,"users"),sn=>{ADU=sn.docs.map(d=>({...d.data(),id:d.id}));admR()},e=>console.error(e));
 if(!ADQOFF)ADQOFF=onSnapshot(query(collection(db,"requests"),orderBy("t","desc"),limit(200)),sn=>{ADQ=sn.docs.map(d=>({...d.data(),id:d.id}));admBadge();reqNote();admR()},e=>console.error(e))}
function admOpen(t){if(!isAdm())return;try{cl();closeRm()}catch(e){}ADT=t||"ov";ADE=null;AD.hidden=false;admRetHide();admSubs();admR(true,true);admLoad()}
function admClose(){AD.hidden=true;AD.innerHTML="";ADR=null;ADE=null}
let ADRET=null;
function admLeave(){const c=AD.querySelector(".adc");ADRET={t:ADT,st:c?c.scrollTop:0};admClose();let n=$("#admret");
 if(!n){n=document.createElement("div");n.id="admret";n.innerHTML='<button type="button" class="btn p" data-admback>← Адмін-панель</button><button type="button" class="btn" data-admretx aria-label="Сховати">✕</button>';document.body.append(n)}n.hidden=false}
function admRetHide(){const n=$("#admret");if(n)n.hidden=true}
document.addEventListener("click",e=>{const b=e.target.closest("[data-admback],[data-admretx]");if(!b)return;e.stopPropagation();e.preventDefault();
 if(b.hasAttribute("data-admretx")){admRetHide();ADRET=null;return}const r=ADRET;try{shClose()}catch(_){}admOpen(r?r.t:"ov");if(r){const c=AD.querySelector(".adc");if(c)c.scrollTop=r.st}},true);
function admLoad(){if(ADT=="hq")admHqL();else if(ADT=="dt"){admTrL();admBkL()}else if(ADT=="sy")admStL();else if(ADT=="us")admLgL()}
function admTab(t){ADT=t;ADE=null;admR(true,true);admLoad()}
/* Система → Використання бази: плитки ведуть до розділу */
function admGo(t,hd){admTab(t);let n=0,last=null;const f=()=>{const c=AD.querySelector(".adc"),h=c&&[...c.querySelectorAll("h3")].find(x=>x.textContent.trim().startsWith(hd));if(c&&last!=null&&Math.abs(c.scrollTop-last)>2)return;if(h){const d=h.getBoundingClientRect().top-c.getBoundingClientRect().top-8;if(Math.abs(d)>2)c.scrollTop+=d;last=c.scrollTop;if(n==0)try{h.animate([{background:"rgba(246,181,17,.35)"},{background:"transparent"}],{duration:1800})}catch(_){}n++}if(n<16)setTimeout(f,n?120:80)};requestAnimationFrame(f)}
document.addEventListener("click",e=>{const b=e.target.closest("[data-adgo]");if(!b)return;e.stopPropagation();e.preventDefault();const[t,hd]=b.dataset.adgo.split("|");admGo(t,hd)},true);
function admR(force,fresh){if(AD.hidden)return;const k0=AD.querySelector(".adc"),st=k0?k0.scrollTop:0,a=document.activeElement;
 if(!force&&a&&a.closest&&a.closest("#adm .adc")&&(a.tagName=="INPUT"&&!/checkbox|radio/.test(a.type)||a.tagName=="TEXTAREA"))return;
 let body="";try{body=({ov:admOv,us:admUs,ls:admLs,hq:admHq,dt:admDt,sy:admSy})[ADT]()}catch(e){console.error(e);body=`<p class="mut">Помилка: ${esc(e.message)}</p>`}
 const bd=k=>k=="us"&&reqP().length?` <i class="adn">${reqP().length}</i>`:k=="hq"&&ACT.length?` <i class="adn">${ACT.length}</i>`:"";
 AD.innerHTML=`<div class="adh"><b>Адмін-панель</b><span class="adhb"><button type="button" class="btn adq" data-adhelp aria-label="Як користуватися адмін-панеллю" title="Як користуватися">?</button><button type="button" class="btn" data-adx aria-label="Закрити">✕</button></span></div><div class="adt" role="tablist">${ADTABS.map(([k,l])=>`<button type="button" role="tab" aria-selected="${k==ADT}" class="${k==ADT?"on":""}" data-adt="${k}">${l}${bd(k)}</button>`).join("")}</div><div class="adc${fresh?" in":""}">${body}</div>`;
 const c=AD.querySelector(".adc");if(c&&!fresh)c.scrollTop=st}
/* — Огляд — */
function admOv(){const n=f=>S.rows.filter(f).length,card=(v,l,a,c)=>`<button type="button" class="adk ${c||""}" ${a?`data-ad="${a}"`:"disabled"}><b>${v}</b><span>${l}</span></button>`,l=APPC(),bt=bkT(),rq=reqP().length,bd=n(r=>ex(r)=="bad"),low=S.rows.filter(isLow).sort((a,b)=>(+a.qty)-(+b.qty));
 dupScan();const att=[];if(ACT.length)att.push(`заявки гостей: ${ACT.length}`);if(rq)att.push(`запити на доступ: ${rq}`);if(bd)att.push(`прострочено: ${bd}`);if(!bt||Date.now()-bt>7*864e5)att.push("резервна копія застаріла");if(l.maint)att.push("увімкнено режим обслуговування");if(MYROLE=="")att.push("ролі ще не налаштовано");
 return `<div class="adst ${att.length?"wa":"ok"}">${att.length?"Потребує уваги: "+att.join(" · "):"Усе в порядку ✓"}</div>
<div class="adg">${card(ACT.length,"Заявки гостей","acts",ACT.length?"wa":"")}${card(RSVA.length,"Активні броні","acts",RSVA.some(a=>a.until&&a.until<T)?"bd":"")}${card(rq,"Запити на доступ","tab:us",rq?"wa":"")}${card(bd,"Прострочено","bad",bd?"bd":"")}${card(n(r=>ex(r)=="soon"),`Закінчується за ${SOOND} дн.`,"soon","wa")}${card(low.length,`Нульовий або низький залишок (≤ ${fq(lowT())||0})`,"low",low.length?"wa":"")}${card(DUP.size,"Повні дублікати","dup",DUP.size?"wa":"")}</div>
${low.length?`<h3>Найменші залишки</h3>${low.slice(0,6).map(r=>`<button type="button" class="adr adl" data-adgo="${esc(r.id)}"><div><b>${esc(r.name)||"Без назви"}</b><span class="mut">${esc(placeS(r))}</span></div><span class="ex ${+r.qty<=0?"bad":"soon"}">${fq(r.qty)||"0"} ${esc(r.unit||"")}</span></button>`).join("")}${low.length>6?`<button type="button" class="btn" data-ad="low">Усі ${low.length} позицій</button>`:""}`:""}
<h3>Стан бази</h3><div class="adr"><div><b>${S.rows.length} поз. · ${S.rooms.length} кімн. · ${ADU.length} корист.</b><span class="mut">Резервна копія: ${bt?ago(bt):"ще не створювалась"}${l.bkc?` · хмарна: ${ago(l.bkc)}`:""}</span></div><button type="button" class="btn" data-adt="dt">Копії</button></div>
<div class="adr"><div><b>Версія ${APPV}</b><span class="mut">Остання розсилка оновлення: ${ago(l.v)}${l.by?" · "+uN(l.by):""}</span></div><button type="button" class="btn" data-adt="sy">Система</button></div>`}
/* — Доступ — */
function admUs(){const my=(auth.currentUser||{}).uid,rq=reqP(),done=ADQ.filter(q=>q.status&&q.status!="pending").slice(0,15),nr=ADU.filter(u=>!u.role).length,L=[...ADU].sort((a,b)=>(RLo(a)-RLo(b))||(b.last||0)-(a.last||0));let h="";
 if(MYROLE=="")h+=`<div class="adr warn"><div><b>Ролі ще не налаштовано</b><span class="mut">Поки ролі не задані, кожен співробітник має повний доступ. Призначте себе адміністратором, потім ролі решті, і лише після цього опублікуйте нові правила Firebase (файл firestore.rules).</span></div><button type="button" class="btn p" data-ume>Я адміністратор</button></div>`;
 else if(nr)h+=`<div class="adr warn"><div><b>Без ролі: ${nr}</b><span class="mut">Після публікації нових правил ці люди не матимуть доступу. Призначте їм роль нижче.</span></div></div>`;
 h+=`<h3>Надати доступ</h3><form class="adr adf" data-ugf autocomplete="off"><input name="em" type="email" placeholder="Email співробітника" required aria-label="Email"><input name="nm" placeholder="Ім’я (необов’язково)" aria-label="Ім’я"><select name="rl" aria-label="Роль">${roleOpts("editor")}</select><button class="btn p">Надати доступ</button></form><p class="mut ads">Програма створить обліковий запис, а Firebase надішле людині лист, щоб вона сама задала пароль.</p>`;
 h+=`<h3>Запити на доступ${rq.length?` (${rq.length})`:""}</h3>`+(rq.length?rq.map(q=>`<div class="adr" data-qid="${esc(q.id)}"><div><b>${esc(q.email||"—")}</b><span class="mut">${q.name?esc(q.name)+" · ":""}${ago(q.t)}</span></div><select data-qrl aria-label="Роль">${roleOpts("editor")}</select><button type="button" class="btn p" data-qok>Прийняти</button><button type="button" class="btn" data-qno>Відхилити</button></div>`).join(""):`<p class="mut ads">Нових запитів немає.</p>`);
 h+=`<h3>Користувачі (${ADU.length})</h3>`+(L.length?L.map(u=>{const mine=u.id==my;return `<div class="adr${u.blocked?" off":""}"><div><b>${esc(u.name||u.email||u.id)}${mine?' <span class="adme">це ви</span>':""}</b><span class="mut">${u.name&&u.email?esc(u.email)+" · ":""}вхід ${ago(u.last)}${u.blocked?" · заблоковано":""}</span></div><select data-urole="${esc(u.id)}" aria-label="Роль"${mine&&u.role=="admin"?" disabled":""}>${u.role?"":`<option value="" selected>Без ролі</option>`}${roleOpts(u.role)}</select>${mine?"":`<button type="button" class="btn${u.blocked?" p":""}" data-ublk="${esc(u.id)}">${u.blocked?"Розблокувати":"Заблокувати"}</button>`}${u.email?`<button type="button" class="btn" data-upw="${esc(u.email)}" title="Надіслати лист для зміни пароля">Пароль</button>`:""}</div>`}).join(""):`<p class="mut ads">Користувачі з’являються після першого входу.</p>`);
 h+=`<h3>Журнал входів</h3>`+(ADLG==null?`<p class="mut ads">Завантаження…</p>`:ADLG.length?`<div class="adlog">${ADLG.map(x=>`<div><span class="mut">${ago(x.t)}</span><b>${uN(x.email||x.uid)}</b><span class="mut">${esc(devN(x.ua))}</span></div>`).join("")}</div>`:`<p class="mut ads">Записів ще немає.</p>`);
 if(done.length)h+=`<h3>Розглянуті запити</h3>`+done.map(q=>`<div class="adr"><div><b>${esc(q.email||"—")}</b><span class="mut">${q.status=="accepted"?"прийнято"+(q.role?" · "+RL[q.role]:""):"відхилено"} · ${ago(q.at||q.t)}${q.by?" · "+uN(q.by):""}</span></div></div>`).join("");
 return h}
async function admLgL(){try{const sn=await getDocs(query(collection(db,"logins"),orderBy("t","desc"),limit(40)));ADLG=sn.docs.map(d=>d.data())}catch(e){console.error(e);ADLG=[]}admR()}
function au2(){if(!AU2){const a2=initializeApp(app.options,"shelfy-adm");AU2=initializeAuth(a2,{persistence:inMemoryPersistence})}return AU2}
async function grant(email,name,role,reqId){const em=String(email||"").trim().toLowerCase();if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){toast("Перевірте email");return false}
 role=RL[role]?role:"editor";const by=me(),t=Date.now();
 try{await setDoc(doc(db,"invites",em),{role,name:name||"",by,t})}catch(e){console.error(e);toast("Не вдалося зберегти запрошення");return false}
 let msg="";
 try{const a=au2(),A="abcdefghijkmnpqrstuvwxyzABCDEFGHJKLMNPQRSTUVWXYZ23456789",pw=Array.from(crypto.getRandomValues(new Uint8Array(20)),b=>A[b%A.length]).join("")+"!7a",c=await createUserWithEmailAndPassword(a,em,pw);
  await setDoc(doc(db,"users",c.user.uid),{email:em,name:name||"",role,by,t,blocked:false},{merge:true});try{await signOut(a)}catch(_){}}
 catch(e){if(e.code=="auth/email-already-in-use"){const u=ADU.find(x=>(x.email||"").toLowerCase()==em);if(u)await setDoc(doc(db,"users",u.id),{role,blocked:false,...(name?{name}:{})},{merge:true}).catch(console.error)}
  else if(/admin-restricted|operation-not-allowed/.test(e.code||""))msg="Створення облікових записів у Firebase вимкнено. Додайте людину в консолі (Authentication → Add user): роль застосується під час першого входу.";
  else{console.error(e);msg="Обліковий запис не створено: "+(e.code||e.message)}}
 let sent=false;if(!msg)try{auth.languageCode="uk";await sendPasswordResetEmail(auth,em);sent=true}catch(e){console.error(e)}
 if(reqId)W(setDoc(doc(db,"requests",reqId),{status:"accepted",by,at:t,role},{merge:true}));
 lg("access",null,{n:em,to:RL[role]});toast(msg||(sent?`Доступ надано. Лист для встановлення пароля надіслано на ${em}`:`Доступ надано: ${em}`));return true}
/* — Довідники — */
function admLs(){let h=`<h3>Налаштування</h3>
<div class="adr"><div><b>«Скоро закінчується»</b><span class="mut">За скільки днів до кінця терміну позначати жовтим</span></div><input data-cfg="soon" inputmode="numeric" value="${SOOND}" aria-label="Днів"><span class="mut">дн.</span></div>
<div class="adr"><div><b>Поріг низького залишку</b><span class="mut">Кількість, не більша за це число, вважається низькою</span></div><input data-cfg="low" inputmode="decimal" value="${fq(lowT())||0}" aria-label="Поріг"></div>
${[["types","Тип"],["statuses","Статус"],["units","Одиниця"]].map(([k,t])=>`<div class="adr"><div><b>${t} за замовчуванням</b><span class="mut">Підставляється в нову позицію</span></div><select data-ldefs="${k}" aria-label="${t} за замовчуванням">${(S.lists[k]||[]).map((v,i)=>`<option value="${esc(v)}"${i==0?" selected":""}>${esc(v)}</option>`).join("")}</select></div>`).join("")}`;
 for(const k in LK){const A=S.lists[k];if(!Array.isArray(A))continue;const f=LK[k][0],dflt=k=="types"||k=="statuses"||k=="units";
  h+=`<h3>${LK[k][1]} (${A.length})</h3>`;const g=new Map();A.forEach(v=>{const x=String(v).trim().toLowerCase().replace(/\s+/g," ");if(!g.has(x))g.set(x,[]);g.get(x).push(v)});
  for(const L of g.values())if(L.length>1)h+=`<div class="adr warn"><div><b>Схожі значення</b><span class="mut">${L.map(v=>"«"+esc(v)+"»").join(", ")}</span></div><button type="button" class="btn p" data-lmrg="${k}" data-lv="${esc(JSON.stringify(L))}">Об’єднати в «${esc(L[0])}»</button></div>`;
  h+=A.map((v,i)=>{const n=S.rows.filter(r=>(r[f]||"")==v).length;
   if(ADE&&ADE.k==k&&ADE.v==v&&ADE.m=="ren")return `<div class="adr"><input data-lnew value="${esc(v)}" aria-label="Нова назва"><button type="button" class="btn p" data-lok>Зберегти</button><button type="button" class="btn" data-lno>Скасувати</button></div>`;
   if(ADE&&ADE.k==k&&ADE.v==v&&ADE.m=="del")return `<div class="adr warn adcol"><div><b>Видалити «${esc(v)}»</b><span class="mut">${n} поз. буде перенесено на інше значення</span></div><div class="adbtn"><select data-lto aria-label="Перенести на">${A.filter(x=>x!=v).map(x=>`<option value="${esc(x)}">${esc(x)}</option>`).join("")}<option value="">— порожнє значення —</option></select><button type="button" class="btn p" data-ldok>Перенести й видалити</button><button type="button" class="btn" data-lno>Скасувати</button></div></div>`;
   const col=k=="types"?`<select data-lcol="types" data-lv="${esc(v)}" aria-label="Колір">${[["","Колір: авто"],...TCOL.map((t,j)=>[String(j),t])].map(([c,t])=>`<option value="${c}"${String((S.lists.tcol||{})[v]??"")==c?" selected":""}>${t}</option>`).join("")}</select>`
    :k=="statuses"?`<select data-lcol="statuses" data-lv="${esc(v)}" aria-label="Колір">${[["","Колір: авто"],...SCOL].map(([c,t])=>`<option value="${c}"${((S.lists.scol||{})[v]||"")==c?" selected":""}>${t}</option>`).join("")}</select>`:"";
   return `<div class="adr">${k=="types"?tIcon(v,"sm"):""}<div>${k=="statuses"?`<span class="stt ${sc(v)}" style="justify-self:start">${esc(v)}</span>`:`<b>${esc(v)||"—"}</b>`}<span class="mut">${n} поз.${dflt&&i==0?" · за замовчуванням":""}</span></div>${col}<span class="adb2"><button type="button" class="btn adi" data-lmv="-1" data-lk="${k}" data-li="${i}" aria-label="Вище"${i==0?" disabled":""}>▲</button><button type="button" class="btn adi" data-lmv="1" data-lk="${k}" data-li="${i}" aria-label="Нижче"${i==A.length-1?" disabled":""}>▼</button></span><button type="button" class="btn" data-led="${k}" data-lv="${esc(v)}">Змінити</button><button type="button" class="btn" data-ldel="${k}" data-lv="${esc(v)}" data-ln="${n}">Видалити</button></div>`}).join("");
  h+=`<div class="adr"><input data-lin="${k}" placeholder="Нове значення…" aria-label="Нове значення: ${LK[k][1]}"><button type="button" class="btn" data-ladd="${k}">Додати</button></div>`}
 return h}
async function admRen(k,old,nw,quiet){nw=(nw||"").trim();const f=LK[k][0];if(nw==old){ADE=null;admR(true);return}
 const A=S.lists[k],nl=nw?[...new Set(A.map(x=>x==old?nw:x))]:A.filter(x=>x!=old),rows=S.rows.filter(r=>(r[f]||"")==old);
 try{for(let i=0;i<rows.length;i+=400){const b=writeBatch(db);rows.slice(i,i+400).forEach(r=>b.set(rc(r.id),{[f]:nw},{merge:true}));await b.commit()}
  const up={[k]:nl};if(k=="types"||k=="statuses"){const ck=k=="types"?"tcol":"scol",m={...(S.lists[ck]||{})};if(m[old]!=null){if(nw&&m[nw]==null)m[nw]=m[old];delete m[old];up[ck]=m}}
  await setDoc(lc(),up,{mergeFields:Object.keys(up)});S.lists[k]=nl;if(f=="type"&&F.t==old)F.t=nw;if(f=="status"&&F.s==old)F.s=nw;
  lg("rename",null,{f,fr:old,to:nw||"(порожньо)",cnt:rows.length});if(!quiet)toast(rows.length?`Оновлено ${rows.length} поз.`:"Збережено")}catch(e){console.error(e);toast("Не вдалося зберегти")}ADE=null;admR(true)}
/* — Заявки й журнал — */
function admHq(){const g=GR(),bl=g.black||[],bn=g.bn||{},gvx=GV();let h=`<h3>Правила для гостей</h3>
<div class="adr"><div><b>Максимум за один раз</b><span class="mut">0 — без обмеження</span></div><input data-gcfg="max" inputmode="decimal" value="${fq(+g.max||0)||0}" aria-label="Максимум за раз"></div>
<label class="adr"><div><b>Ім’я обов’язкове</b><span class="mut">Гість має вказати, хто забирає</span></div><input type="checkbox" data-gcfg="name"${g.name===false?"":" checked"}></label>
<div class="adr"><div><b>Заявок на день</b><span class="mut">Скільки заявок один гість може створити за добу. 0 — без обмеження</span></div><input data-gcfg="day" inputmode="numeric" value="${+g.day||0}" aria-label="Заявок на день"></div>
<label class="adr"><div><b>Бронювання</b><span class="mut">Гість може попросити відкласти позицію до певної дати</span></div><input type="checkbox" data-gcfg="rsv"${g.rsv===false?"":" checked"}></label>
${g.rsv===false?"":`<div class="adr"><div><b>Найдовша бронь</b><span class="mut">Днів від сьогодні</span></div><input data-gcfg="rsvd" inputmode="numeric" value="${+g.rsvd||14}" aria-label="Днів броні"></div>`}
<h3>Що бачать гості</h3><label class="adr"><div><b>Номери серій</b><span class="mut">Вимкніть, щоб приховати серії від гостей</span></div><input type="checkbox" data-gv="lot"${gvx.lot===false?"":" checked"}></label>
<label class="adr"><div><b>Кількість</b><span class="mut">Вимкніть, щоб гості не бачили залишків. Перевищити наявне все одно не вийде</span></div><input type="checkbox" data-gv="qty"${gvx.qty===false?"":" checked"}></label>
<div class="adr adcol"><div><b>Модулі для гостей</b><span class="mut">Нічого не позначено — гості бачать усі модулі</span></div><div class="adbtn">${(S.roomsRaw||S.rooms).map(r=>`<label class="adb"><input type="checkbox" data-gvr="${esc(r.id)}"${(gvx.rooms||[]).includes(r.id)?" checked":""}> ${esc(r.name)}</label>`).join("")}</div></div>
<p class="mut ads">Це обмеження інтерфейсу: технічно дані складу гостю все одно передаються.</p>
<h3>Чорний список</h3><div class="adr"><div><b>Чорний список (${bl.length})</b><span class="mut">Ці гості не можуть створювати заявки. Додати можна кнопкою «Блок» в історії нижче.</span></div></div>${bl.map(u=>`<div class="adr"><div><b>${esc(bn[u]||"Гість")}</b><span class="mut">ID ${esc(String(u).slice(0,8))}…</span></div><button type="button" class="btn" data-gunb="${esc(u)}">Прибрати</button></div>`).join("")}
<h3>Очікують підтвердження (${ACT.length})</h3><div class="adr"><div><b>${ACT.length?ACT.length+" заяв.":"Немає"}</b><span class="mut">Підтвердити, змінити кількість або відхилити</span></div><button type="button" class="btn p" data-ad="acts"${ACT.length?"":" disabled"}>Відкрити</button></div>
<h3>Історія заявок</h3>`;
 if(ADH==null)h+=`<p class="mut ads">Завантаження…</p>`;else{const who=[...new Set(ADH.map(a=>a.who||"Гість"))].sort(),f=ADHF,a0=f.f?new Date(f.f+"T00:00:00").getTime():0,a1=f.t?new Date(f.t+"T23:59:59").getTime():Infinity;
  const L=ADH.filter(a=>(!f.w||(a.who||"Гість")==f.w)&&(!f.s||a.status==f.s)&&a.ts>=a0&&a.ts<=a1);
  h+=`<div class="adr adfl"><select data-hf="w" aria-label="Гість"><option value="">Усі гості</option>${who.map(w=>`<option${w==f.w?" selected":""}>${esc(w)}</option>`).join("")}</select><select data-hf="s" aria-label="Статус"><option value="">Усі статуси</option>${Object.entries(ASL).map(([k,l])=>`<option value="${k}"${k==f.s?" selected":""}>${l}</option>`).join("")}</select><input type="date" data-hf="f" value="${f.f}" aria-label="Від"><input type="date" data-hf="t" value="${f.t}" aria-label="До"></div><p class="mut ads">Показано ${L.length} з ${ADH.length}${L.length?` · підтверджено взято: ${hqSum(L)}`:""}</p>`;
  h+=L.slice(0,150).map(a=>`<div class="adr"><div><b>${esc(a.name||"—")}</b><span class="mut">${esc(a.who||"Гість")} · ${ago(a.ts)}${a.note?" · «"+esc(a.note)+"»":""}${a.by?" · "+uN(a.by):""}</span></div><span>−${fq(Math.abs(+a.qd||+a.delta||0))} ${esc(a.unit||"")}</span><span class="gst ${esc(a.status)}">${ASL[a.status]||esc(a.status)}</span>${a.uid&&!bl.includes(a.uid)?`<button type="button" class="btn" data-gblk="${esc(a.uid)}" data-gw="${esc(a.who||"Гість")}" title="Заборонити цьому гостю створювати заявки">Блок</button>`:""}</div>`).join("")||`<p class="mut ads">Нічого не знайдено.</p>`}
 return h+`<h3>Журнал змін</h3><div class="adr"><div><b>Пошук, фільтри, експорт і відкат правок</b><span class="mut">Фільтр за людиною, позицією, дією й періодом; кнопка «Відкотити» біля зміни</span></div><button type="button" class="btn p" data-adlog>Відкрити журнал</button></div>`}
const hqSum=L=>{const m=new Map();L.filter(a=>a.status=="done").forEach(a=>{const u=a.unit||"";m.set(u,Math.round(((m.get(u)||0)+Math.abs(+a.qd||+a.delta||0))*1000)/1000)});return [...m].map(([u,v])=>fq(v)+(u?" "+esc(u):"")).join(" + ")||"0"};
async function admHqL(){try{const sn=await getDocs(query(collection(db,"actions"),orderBy("ts","desc"),limit(300)));ADH=sn.docs.map(d=>({...d.data(),id:d.id}))}catch(e){console.error(e);ADH=[]}admR()}
/* — Дані — */
const bkObj=()=>({v:1,app:"shelfy",at:Date.now(),by:me(),rooms:S.rooms.map(r=>({...r})),lists:S.lists,rows:S.rows.map(r=>{const x={...r};delete x._q0;delete x._pq;return x})});
function trashPut(rows,why){if(!rows||!rows.length)return;let b=writeBatch(db),n=0;const t=Date.now(),u=me();for(const r of rows){if(n>=450){W(b.commit());b=writeBatch(db);n=0}const{id,_q0,_pq,...x}=r;if(_q0!==undefined)x.qty=_q0;b.set(doc(db,"trash",id),{...x,_dt:t,_du:u,_why:why||""});n++}W(b.commit())}
const trashDel=ids=>{if(!ids||!ids.length)return;const b=writeBatch(db);ids.slice(0,450).forEach(id=>b.delete(doc(db,"trash",id)));W(b.commit())};
async function bulkSet(rows,fn){for(let i=0;i<rows.length;i+=400){const b=writeBatch(db);rows.slice(i,i+400).forEach(r=>b.set(rc(r.id),fn(r),{merge:true}));await b.commit()}}
async function bulkDel(rows,why){trashPut(rows,why);for(let i=0;i<rows.length;i+=400){const b=writeBatch(db);rows.slice(i,i+400).forEach(r=>b.delete(rc(r.id)));await b.commit()}}
function dupExtra(){dupScan();const g=new Map();for(const r of S.rows)if(DUP.has(r.id)){const k=dKey(r);if(!g.has(k))g.set(k,[]);g.get(k).push(r)}return [...g.values()].flatMap(L=>L.sort((a,b)=>a.ord-b.ord).slice(1))}
const msTo=()=>ADM.to||S.lists.statuses[0]||"";
const bulkRows=()=>S.rows.filter(r=>(!ADM.room||rm(r)==ADM.room)&&(!ADM.type||r.type==ADM.type)&&(!ADM.from||r.status==ADM.from)&&(!ADM.exp||ex(r)==ADM.exp)&&r.status!=msTo());
const shOpt=sel=>S.rooms.flatMap(r=>(r.shelves||[]).map(s=>{const v=r.id+"\n"+s;return `<option value="${esc(v)}"${v==sel?" selected":""}>${esc(r.name)} · ${esc(shL(s))} (${S.rows.filter(x=>rm(x)==r.id&&x.shelf==s).length})</option>`})).join("");
function admDt(){const bt=bkT(),l=APPC(),bk=l.bk||{},kb=Math.round(JSON.stringify(S.rows).length/1024),de=dupExtra(),ms=bulkRows();
 if(!ADM.mfr){const f=S.rooms[0];ADM.mfr=f&&(f.shelves||[])[0]!=null?f.id+"\n"+f.shelves[0]:""}if(!ADM.mto)ADM.mto=ADM.mfr;
 let h=`<h3>Резервні копії</h3><div class="adr"><div><b>Зараз: ${S.rows.length} поз., ≈${kb} КБ</b><span class="mut">Остання копія: ${bt?ago(bt):"—"}${BK&&BK.u?" · "+uN(BK.u):""}</span></div><button type="button" class="btn p" data-bk="cloud">У хмару</button><button type="button" class="btn" data-bk="file">Файл JSON</button><button type="button" class="btn" data-bk="xlsx">Excel</button></div>
<div class="adr"><div><b>Автоматична копія в хмарі</b><span class="mut">Створюється, коли адміністратор відкриває програму й минув вибраний строк. Зберігаються 6 останніх.</span></div><select data-bksch aria-label="Розклад">${[[0,"Вимкнено"],[1,"Щодня"],[7,"Щотижня"],[30,"Щомісяця"]].map(([d,t])=>`<option value="${d}"${(+bk.days||0)==d?" selected":""}>${t}</option>`).join("")}</select></div>`;
 h+=ADBK==null?`<p class="mut ads">Завантаження списку копій…</p>`:ADBK.length?ADBK.map(b=>`<div class="adr"><div><b>${ago(b.t)}${b.auto?" · авто":""}</b><span class="mut">${b.n} поз. · ${Math.round((b.size||0)/1024)} КБ · ${uN(b.u)}</span></div><button type="button" class="btn" data-bkr="${esc(b.id)}">Відновити</button><button type="button" class="btn" data-bkd="${esc(b.id)}">Завантажити</button><button type="button" class="btn adi" data-bkx="${esc(b.id)}" aria-label="Видалити копію">✕</button></div>`).join(""):`<p class="mut ads">Хмарних копій ще немає.</p>`;
 h+=`<div class="adr"><div><b>Відновити з файлу</b><span class="mut">Файл JSON, створений кнопкою «Файл JSON»</span></div><button type="button" class="btn" data-rs>Обрати файл</button></div>`;
 if(ADR)h+=`<div class="adr warn adcol"><div><b>Відновлення: ${ADR.rows.length} поз., ${ADR.rooms.length} кімн.</b><span class="mut">Копія від ${ago(ADR.at)}. Зараз у базі ${S.rows.length} поз.</span></div><label class="adb"><input type="radio" name="rsm" value="merge" checked> Додати й оновити: позиції з копії повернуться, нові залишаться</label><label class="adb"><input type="radio" name="rsm" value="full"> Замінити повністю: позиції, яких немає в копії, підуть у кошик</label><div class="adbtn"><button type="button" class="btn p" data-rsok>Відновити</button><button type="button" class="btn" data-rsno>Скасувати</button></div></div>`;
 h+=`<input type="file" id="adf" accept="application/json,.json" hidden><h3>Масові операції</h3>
<div class="adr adcol"><div><b>Перенести всю полицю</b><span class="mut">Усі позиції з однієї полиці на іншу, зокрема в іншу кімнату</span></div><div class="adbtn"><select data-mo="mfr" aria-label="Звідки">${shOpt(ADM.mfr)}</select><span>→</span><select data-mo="mto" aria-label="Куди">${shOpt(ADM.mto)}</select><button type="button" class="btn p" data-mvsh>Перенести</button></div></div>
<div class="adr adcol"><div><b>Змінити статус списком</b><span class="mut">Оберіть, яким позиціям, і новий статус</span></div><div class="adbtn"><select data-ms="room" aria-label="Кімната"><option value="">Усі кімнати</option>${S.rooms.map(r=>`<option value="${esc(r.id)}"${ADM.room==r.id?" selected":""}>${esc(r.name)}</option>`).join("")}</select><select data-ms="type" aria-label="Тип"><option value="">Усі типи</option>${S.lists.types.map(v=>`<option${ADM.type==v?" selected":""}>${esc(v)}</option>`).join("")}</select><select data-ms="from" aria-label="Поточний статус"><option value="">Будь-який статус</option>${S.lists.statuses.map(v=>`<option${ADM.from==v?" selected":""}>${esc(v)}</option>`).join("")}</select><select data-ms="exp" aria-label="Термін"><option value="">Будь-який термін</option><option value="bad"${ADM.exp=="bad"?" selected":""}>Прострочені</option><option value="soon"${ADM.exp=="soon"?" selected":""}>Скоро закінчуються</option></select></div><div class="adbtn"><span>Новий статус</span><select data-ms="to" aria-label="Новий статус">${S.lists.statuses.map(v=>`<option${msTo()==v?" selected":""}>${esc(v)}</option>`).join("")}</select><button type="button" class="btn p" data-msgo${ms.length?"":" disabled"}>Змінити (${ms.length})</button></div></div>
<div class="adr"><div><b>Повні дублікати</b><span class="mut">${de.length?`Зайвих копій: ${de.length}. Залишиться по одній, решта піде в кошик`:"Дублікатів немає"}</span></div><button type="button" class="btn p" data-ddup${de.length?"":" disabled"}>Видалити дублі</button></div>
<h3>Кошик</h3><p class="mut ads">Видалені позиції зберігаються ${TRD} днів, потім видаляються остаточно.</p>`;
 h+=ADTR==null?`<p class="mut ads">Завантаження…</p>`:ADTR.length?`<div class="adr"><div><b>У кошику: ${ADTR.length}</b></div><button type="button" class="btn" data-trall>Відновити все</button><button type="button" class="btn" data-trclr>Очистити</button></div>`+ADTR.slice(0,100).map(t=>`<div class="adr"><div><b>${esc(t.name)||"Без назви"}</b><span class="mut">${esc(roomName(t.room||"r1"))} · ${esc(shL(t.shelf))}${t.lot?" · "+esc(t.lot):""}${t.qty!=null&&t.qty!==""?" · "+fq(t.qty)+" "+esc(t.unit||""):""} · ${ago(t._dt)} · ${uN(t._du)}${TRW[t._why]?" · "+TRW[t._why]:""}</span></div><button type="button" class="btn" data-trr="${esc(t.id)}">Відновити</button></div>`).join("")+(ADTR.length>100?`<p class="mut ads">…і ще ${ADTR.length-100}</p>`:""):`<p class="mut ads">Кошик порожній.</p>`;
 return h}
async function admTrL(){try{const sn=await getDocs(query(collection(db,"trash"),orderBy("_dt","desc"),limit(500)));const lim=Date.now()-TRD*864e5,L=sn.docs.map(d=>({...d.data(),id:d.id})),old=L.filter(t=>(t._dt||0)<lim);
  if(old.length){const b=writeBatch(db);old.slice(0,450).forEach(t=>b.delete(doc(db,"trash",t.id)));W(b.commit())}ADTR=L.filter(t=>(t._dt||0)>=lim)}catch(e){console.error(e);ADTR=[]}admR()}
async function trRestore(ids){const L=(ADTR||[]).filter(x=>ids.includes(x.id));if(!L.length)return;
 try{for(let i=0;i<L.length;i+=200){const b=writeBatch(db);for(const t of L.slice(i,i+200)){const{id,_dt,_du,_why,...x}=t;if(!S.rooms.some(r=>r.id==(x.room||"r1")))x.room=CR;b.set(rc(id),x);if(x.shelf)b.set(doc(db,"rooms",x.room||"r1"),{shelves:arrayUnion(x.shelf)},{merge:true});b.delete(doc(db,"trash",id))}await b.commit()}
  L.forEach(t=>lg("restore",{...t}));ADTR=ADTR.filter(x=>!ids.includes(x.id));toast(L.length==1?"Позицію відновлено":`Відновлено ${L.length} поз.`)}catch(e){console.error(e);toast("Не вдалося відновити")}admR()}
async function admBkL(){try{const sn=await getDocs(query(collection(db,"backups"),orderBy("t","desc"),limit(20)));ADBK=sn.docs.map(d=>({...d.data(),id:d.id}))}catch(e){console.error(e);ADBK=[]}admR()}
async function cloudBk(auto){const o=bkObj(),s=JSON.stringify(o),id="b"+o.at,CH=700000,P=[];for(let i=0;i<s.length;i+=CH)P.push(s.slice(i,i+CH));
 for(let i=0;i<P.length;i++)await setDoc(doc(db,"backups",id,"parts",String(i)),{d:P[i]});
 await setDoc(doc(db,"backups",id),{t:o.at,u:me(),n:o.rows.length,size:s.length,parts:P.length,auto:!!auto});await setDoc(doc(db,"meta","app"),{bkc:o.at},{merge:true});markBackup();
 try{const sn=await getDocs(query(collection(db,"backups"),orderBy("t","desc")));for(const d of sn.docs.slice(14))await bkDrop(d.id,d.data().parts)}catch(e){console.error(e)}}
async function bkDrop(id,parts){for(let i=0;i<(+parts||0);i++)await deleteDoc(doc(db,"backups",id,"parts",String(i)));await deleteDoc(doc(db,"backups",id))}
async function bkFetch(id){const b=(ADBK||[]).find(x=>x.id==id);if(!b)throw new Error("no");let s="";for(let i=0;i<(+b.parts||0);i++){const d=await getDoc(doc(db,"backups",id,"parts",String(i)));s+=d.exists()?d.data().d:""}return JSON.parse(s)}
function bkAuto(){if(BKAUTO||!isAdm()||!navigator.onLine||!started)return;const l=APPC(),d=+((l.bk||{}).days)||0;if(!d||!rs_||rs_.metadata.fromCache||!S.rows.length)return;if(Date.now()-(+l.bkc||0)<d*864e5)return;
 BKAUTO=true;setTimeout(()=>cloudBk(true).then(()=>toast("Створено автоматичну резервну копію в хмарі")).catch(e=>{console.error(e);BKAUTO=false}),8000)}
function saveJson(o,name){saveBlob(new Blob([JSON.stringify(o)],{type:"application/json"}),name)}
async function admRs(full){const o=ADR;if(!o)return;ADR=null;toast("Відновлення…");
 try{const keep=new Set(o.rows.map(r=>r.id));if(full){const extra=S.rows.filter(r=>!keep.has(r.id));if(extra.length)await bulkDel(extra,"restore")}
  const all=[...o.rows.map(({id,_q0,_pq,...x})=>[rc(id),x]),...o.rooms.map(({id,...x})=>[doc(db,"rooms",id),x])];
  for(let i=0;i<all.length;i+=400){const b=writeBatch(db);all.slice(i,i+400).forEach(([ref,d])=>b.set(ref,d));await b.commit()}
  if(full){const kr=new Set(o.rooms.map(r=>r.id));for(const r of S.rooms)if(!kr.has(r.id))await deleteDoc(doc(db,"rooms",r.id))}
  if(o.lists)await setDoc(lc(),o.lists);lg("bulk",null,{n:`Відновлено з копії від ${new Date(o.at).toLocaleString("uk-UA")}${full?" (повна заміна)":""}`,cnt:o.rows.length});toast("Відновлено")}catch(e){console.error(e);toast("Не вдалося відновити")}admR(true)}
/* — Система — */
function admSy(){const l=APPC(),m=!!l.maint,st=ADST;let h=`<div class="adr"><div><b>Оновити в усіх</b><span class="mut">Остання розсилка: ${ago(l.v)}</span></div><button type="button" class="btn p" data-sy="upd">Розіслати</button></div>
<div class="adr"><div><b>Повідомлення всім</b><span class="mut">Покажеться вгорі в усіх відкритих копіях${l.msg&&l.msg.t?` · зараз: «${esc(l.msg.t)}»`:""}</span></div><input data-msg maxlength="160" placeholder="Напр.: завтра склад зачинено" aria-label="Повідомлення"><button type="button" class="btn p" data-sy="msg">Надіслати</button>${l.msg&&l.msg.t?`<button type="button" class="btn" data-sy="msgx">Прибрати</button>`:""}</div>
<div class="adr${m?" warn":""}"><div><b>Режим обслуговування: ${m?"увімкнено":"вимкнено"}</b><span class="mut">На цей час редактори працюють лише на перегляд, гості не можуть створювати заявки</span></div><button type="button" class="btn${m?" p":""}" data-sy="maint">${m?"Вимкнути":"Увімкнути"}</button></div><h3>Використання бази</h3>`;
 if(!st)h+=`<p class="mut ads">Підрахунок…</p>`;else{const mb=st.bytes/1048576,mx=Math.max(1,...st.d);
  h+=`<div class="adg">${[["rows","Позицій"],["log","Записів журналу"],["actions","Заявок гостей","hq|"+(ACT.length?"Очікують":"Історія заявок")],["trash","У кошику","dt|Кошик"],["logins","Входів","us|Журнал входів"],["backups","Хмарних копій","dt|Резервні копії"],["files","Фото й файлів"]].map(([k,t,g])=>g?`<button type="button" class="adk" data-adgo="${g}" title="Перейти до розділу"><b>${st.c[k]??"—"}</b><span>${t} ›</span></button>`:`<div class="adk"><b>${st.c[k]??"—"}</b><span>${t}</span></div>`).join("")}</div>
<div class="adr adcol"><div><b>Обсяг ≈ ${mb<1?Math.max(1,Math.round(st.bytes/1024))+" КБ":mb.toFixed(1)+" МБ"} з 1 ГБ безкоштовних</b>${st.fb!=null?(()=>{const fz=b=>b<1048576?Math.max(st.fb||b?1:0,Math.round(b/1024))+" КБ":(b/1048576).toFixed(1)+" МБ";return`<span class="mut">З них фото й файли${st.c.fest?" (приблизно)":""}: ${fz(st.fb)} · інші дані: ${fz(st.bytes-st.fb)}</span>`})():""}<span class="mut">Оцінка за розміром даних. Безкоштовний план Firebase: 1 ГБ даних, 50 000 читань, 20 000 записів і 20 000 видалень на добу.</span></div><div class="adbar" role="img" aria-label="Використано ${(mb/1024*100).toFixed(2)}%"><i style="width:${Math.min(100,Math.max(.6,mb/1024*100))}%"></i></div></div>
<div class="adr adcol"><div><b>Активність за 7 днів</b><span class="mut">Дій у журналі по днях · сьогодні ${st.d[6]}, приблизно ${st.d[6]*2} записів у базу з ліміту 20 000</span></div><div class="adch">${st.d.map((v,i)=>`<div title="${v}"><b>${v}</b><i style="height:${Math.round(v/mx*100)}%"></i><span>${st.dl[i]}</span></div>`).join("")}</div></div>`}
 return h+`<p class="mut">Версія ${APPV} · користувачів: ${ADU.length}</p>`}
async function admStL(){if(ADST&&Date.now()-ADST.at<60000){admR();return}const c={};
 await Promise.all(["rows","log","actions","trash","logins","backups"].map(async k=>{try{c[k]=(await getCountFromServer(collection(db,k))).data().count}catch(e){c[k]=null}}));
 let fb=0;try{const a=(await getAggregateFromServer(collection(db,"files"),{n:fsCount(),s:fsSum("size")})).data();c.files=a.n|0;fb=Math.round((+a.s||0)*4/3)+c.files*250}catch(e){try{c.files=(await getCountFromServer(collection(db,"files"))).data().count;fb=c.files*16e4;c.fest=1}catch(e2){c.files=null}}
 const d=[],dl=[],t0=new Date();t0.setHours(0,0,0,0);
 await Promise.all([...Array(7)].map(async(_,i)=>{const a=t0.getTime()-(6-i)*864e5;dl[i]=new Date(a).toLocaleDateString("uk-UA",{weekday:"short"});try{d[i]=(await getCountFromServer(query(collection(db,"log"),where("t",">=",a),where("t","<",a+864e5)))).data().count}catch(e){d[i]=0}}));
 const rs=JSON.stringify(S.rows).length,bytes=rs+JSON.stringify(S.rooms).length+JSON.stringify(S.lists).length+(c.log||0)*320+(c.actions||0)*300+(c.trash||0)*400+(c.logins||0)*220+(c.backups||0)*rs;
 ADST={at:Date.now(),c,d,dl,bytes:bytes+fb,fb};admR()}
function admSy2(a){const r=doc(db,"meta","app"),m=!!APPC().maint;
 if(a=="upd"){openUpd()}
 else if(a=="msg"){const t=(AD.querySelector("[data-msg]").value||"").trim().slice(0,160);if(!t){toast("Введіть текст");return}setDoc(r,{msg:{t,ts:Date.now()}},{merge:true});AD.querySelector("[data-msg]").value="";toast("Надіслано")}
 else if(a=="msgx")setDoc(r,{msg:{t:"",ts:Date.now()}},{merge:true});
 else if(a=="maint"){setDoc(r,{maint:!m},{merge:true});toast(!m?"Режим обслуговування увімкнено":"Режим обслуговування вимкнено")}}
/* — Відкат правки з журналу — */
const canRb=e=>isAdm()&&!e.rb&&e._k&&e.id&&!!byId(e.id)&&(e.a=="qty"||e.a=="edit"&&!!e.f||e.a=="move"&&!!e.mv);
function rollback(e){if(!e||!isAdm())return;const r=byId(e.id);if(!r){toast("Позиції вже немає: її можна відновити з кошика");return}let p;
 if(e.a=="qty"){const v=e.fr===""||e.fr==null?null:+e.fr;p={qty:v};LL=null;lg("rollback",r,{f:"qty",fr:r.qty??"",to:v??"",un:r.unit||""})}
 else if(e.a=="edit"){p={[e.f]:e.fr??""};lg("rollback",r,{f:e.f,fr:r[e.f]??"",to:e.fr??"",un:r.unit||""})}
 else if(e.a=="move"&&e.mv){p={room:e.mv.rm,shelf:e.mv.sh};W(setDoc(doc(db,"rooms",e.mv.rm),{shelves:arrayUnion(e.mv.sh)},{merge:true}));lg("rollback",r,{fr:e.to,to:e.fr,mvb:1})}
 else return;W(setDoc(rc(r.id),p,{merge:true}));W(setDoc(doc(db,"log",e._k),{rb:Date.now(),rbu:me()},{merge:true}));e.rb=Date.now();toast("Зміну відкочено")}
/* — Події панелі — */
AD.addEventListener("click",async e=>{const b=e.target.closest("button");if(!b||b.disabled)return;const d=b.dataset;
 if(b.hasAttribute("data-adx")){admClose();return}
 if(b.hasAttribute("data-adhelp")){helpOpen(helpA(),ADT);return}
 if(d.adt){admTab(d.adt);return}
 if(d.ad){const a=d.ad;if(a.startsWith("tab:")){admTab(a.slice(4));return}if(a=="acts"){openAct();return}admLeave();F.e=a;syncSel();setSC("a");scrollTo({top:0});return}
 if(d.adgo){admLeave();goItem(d.adgo);return}
 if(b.hasAttribute("data-adlog")){logOpen();return}
 if(ADBUSY)return;
 if(b.hasAttribute("data-ume")){const u=auth.currentUser;if(u)setDoc(doc(db,"users",u.uid),{role:"admin",email:(u.email||"").toLowerCase()},{merge:true}).then(()=>toast("Вас призначено адміністратором")).catch(e=>{console.error(e);toast("Не вдалося: перевірте правила Firebase")});return}
 if(d.ublk){const u=ADU.find(x=>x.id==d.ublk);if(u){setDoc(doc(db,"users",u.id),{blocked:!u.blocked},{merge:true});lg("access",null,{n:u.email||u.id,to:u.blocked?"розблоковано":"заблоковано"})}return}
 if(d.upw){try{auth.languageCode="uk";await sendPasswordResetEmail(auth,d.upw);toast("Лист для зміни пароля надіслано на "+d.upw)}catch(x){console.error(x);toast("Не вдалося надіслати лист")}return}
 const q=b.closest("[data-qid]");
 if(q&&b.hasAttribute("data-qok")){const r=ADQ.find(x=>x.id==q.dataset.qid);if(!r)return;ADBUSY=true;b.textContent="Надаємо…";try{await grant(r.email,r.name,q.querySelector("[data-qrl]").value,r.id)}finally{ADBUSY=false;admR(true)}return}
 if(q&&b.hasAttribute("data-qno")){setDoc(doc(db,"requests",q.dataset.qid),{status:"rejected",by:me(),at:Date.now()},{merge:true});toast("Запит відхилено");return}
 if(d.led){ADE={k:d.led,v:d.lv,m:"ren"};admR(true);const i=AD.querySelector("[data-lnew]");if(i){i.focus();i.select()}return}
 if(d.ldel){const k=d.ldel,v=d.lv;if(+d.ln){ADE={k,v,m:"del"};admR(true);return}const up={[k]:S.lists[k].filter(x=>x!=v)};if(k=="types"||k=="statuses"){const ck=k=="types"?"tcol":"scol",m={...(S.lists[ck]||{})};if(m[v]!=null){delete m[v];up[ck]=m}}setDoc(lc(),up,{mergeFields:Object.keys(up)});toast("Видалено");return}
 if(b.hasAttribute("data-ldok")&&ADE){ADBUSY=true;try{await admRen(ADE.k,ADE.v,AD.querySelector("[data-lto]").value)}finally{ADBUSY=false}return}
 if(b.hasAttribute("data-lok")&&ADE){const i=AD.querySelector("[data-lnew]");ADBUSY=true;try{await admRen(ADE.k,ADE.v,i?i.value:ADE.v)}finally{ADBUSY=false}return}
 if(b.hasAttribute("data-lno")){ADE=null;admR(true);return}
 if(d.lmv){const k=d.lk,i=+d.li,j=i+ +d.lmv,A=[...S.lists[k]];if(j<0||j>=A.length)return;[A[i],A[j]]=[A[j],A[i]];S.lists[k]=A;setDoc(lc(),{[k]:A},{merge:true});admR(true);return}
 if(d.ladd){admAdd(d.ladd);return}
 if(d.lmrg){const L=JSON.parse(d.lv);ADBUSY=true;try{for(const v of L.slice(1))await admRen(d.lmrg,v,L[0],true);toast("Об’єднано")}finally{ADBUSY=false}return}
 if(d.gunb){setDoc(doc(db,"meta","app"),{guest:{black:arrayRemove(d.gunb)}},{merge:true});toast("Прибрано з чорного списку");return}
 if(d.gblk){setDoc(doc(db,"meta","app"),{guest:{black:arrayUnion(d.gblk),bn:{[d.gblk]:d.gw||"Гість"}}},{merge:true});toast("Додано до чорного списку");return}
 if(d.bk){if(d.bk=="file"){saveJson(bkObj(),`shelfy-backup-${dayS()}.json`);markBackup();toast("Копію збережено у файл")}else if(d.bk=="xlsx")xlsxAll();else{ADBUSY=true;b.textContent="Зберігаю…";try{await cloudBk(false);toast("Копію збережено в хмарі");await admBkL()}catch(x){console.error(x);toast("Не вдалося зберегти копію")}finally{ADBUSY=false;admR(true)}}return}
 if(d.bkr||d.bkd){ADBUSY=true;try{const o=await bkFetch(d.bkr||d.bkd);if(d.bkd)saveJson(o,`shelfy-backup-${new Date(o.at).toISOString().slice(0,10)}.json`);else{ADR=o;admR(true)}}catch(x){console.error(x);toast("Не вдалося прочитати копію")}finally{ADBUSY=false}return}
 if(d.bkx){const c=(ADBK||[]).find(x=>x.id==d.bkx);if(!c)return;if(b.dataset.arm!="1"){b.dataset.arm="1";b.textContent="Так?";setTimeout(()=>{if(b.isConnected){b.dataset.arm="";b.textContent="✕"}},2500);return}ADBUSY=true;try{await bkDrop(c.id,c.parts);ADBK=ADBK.filter(x=>x.id!=c.id);toast("Копію видалено")}finally{ADBUSY=false;admR(true)}return}
 if(b.hasAttribute("data-rs")){$("#adf").click();return}
 if(b.hasAttribute("data-rsok")){const f=AD.querySelector('input[name="rsm"]:checked');ADBUSY=true;try{await admRs(f&&f.value=="full")}finally{ADBUSY=false}return}
 if(b.hasAttribute("data-rsno")){ADR=null;admR(true);return}
 if(b.hasAttribute("data-mvsh")){const[fr,fs]=(ADM.mfr||"").split("\n"),[tr,ts]=(ADM.mto||"").split("\n");if(!fs||!ts||ADM.mfr==ADM.mto){toast("Оберіть різні полиці");return}const L=S.rows.filter(r=>rm(r)==fr&&r.shelf==fs);if(!L.length){toast("На цій полиці немає позицій");return}
  ADBUSY=true;try{W(setDoc(doc(db,"rooms",tr),{shelves:arrayUnion(ts)},{merge:true}));await bulkSet(L,()=>({room:tr,shelf:ts}));lg("bulk",null,{n:`Перенесено полицю: ${roomName(fr)} · ${shL(fs)} → ${roomName(tr)} · ${shL(ts)}`,cnt:L.length});toast(`Перенесено ${L.length} поз.`)}catch(x){console.error(x);toast("Не вдалося перенести")}finally{ADBUSY=false;admR(true)}return}
 if(b.hasAttribute("data-msgo")){const L=bulkRows(),to=msTo();if(!L.length)return;ADBUSY=true;try{await bulkSet(L,()=>({status:to}));lg("bulk",null,{n:`Статус «${to}» для ${L.length} поз.`,cnt:L.length});toast(`Змінено ${L.length} поз.`)}catch(x){console.error(x);toast("Не вдалося змінити")}finally{ADBUSY=false;admR(true)}return}
 if(b.hasAttribute("data-ddup")){const L=dupExtra();if(!L.length)return;ADBUSY=true;try{await bulkDel(L,"dup");lg("bulk",null,{n:`Видалено повних дублікатів: ${L.length}`,cnt:L.length});toast(`Видалено ${L.length} дублів, вони в кошику`);ADTR=null;admTrL()}catch(x){console.error(x);toast("Не вдалося видалити")}finally{ADBUSY=false}return}
 if(d.trr){ADBUSY=true;try{await trRestore([d.trr])}finally{ADBUSY=false}return}
 if(b.hasAttribute("data-trall")){ADBUSY=true;try{await trRestore((ADTR||[]).map(x=>x.id))}finally{ADBUSY=false}return}
 if(b.hasAttribute("data-trclr")){if(b.dataset.arm!="1"){b.dataset.arm="1";b.textContent="Видалити остаточно?";return}const L=ADTR||[];for(let i=0;i<L.length;i+=400){const bt=writeBatch(db);L.slice(i,i+400).forEach(t=>bt.delete(doc(db,"trash",t.id)));W(bt.commit())}ADTR=[];toast("Кошик очищено");admR(true);return}
 if(d.sy)admSy2(d.sy)});
function admAdd(k){const i=AD.querySelector(`[data-lin="${k}"]`),v=(i&&i.value||"").trim();if(!v)return;const A=S.lists[k]||[];if(A.some(x=>String(x).trim().toLowerCase()==v.toLowerCase())){toast("Таке значення вже є");return}
 const nv=k=="secs"?v.toUpperCase().slice(0,4):v;S.lists[k]=[...A,nv];setDoc(lc(),{[k]:S.lists[k]},{merge:true});i.value="";toast("Додано");admR(true);const j=AD.querySelector(`[data-lin="${k}"]`);if(j)j.focus()}
AD.addEventListener("keydown",e=>{if(e.key!="Enter")return;const t=e.target,d=t.dataset||{};if(d.lin){e.preventDefault();admAdd(d.lin)}else if(t.hasAttribute&&t.hasAttribute("data-lnew")){e.preventDefault();AD.querySelector("[data-lok]").click()}else if(t.hasAttribute&&t.hasAttribute("data-msg")){e.preventDefault();admSy2("msg")}else if(d.cfg||d.gcfg){e.preventDefault();t.blur()}});
AD.addEventListener("submit",async e=>{const f=e.target.closest("[data-ugf]");if(!f)return;e.preventDefault();if(ADBUSY)return;const E=f.elements;ADBUSY=true;const b=f.querySelector("button");b.textContent="Надаємо…";try{if(await grant(E.em.value,E.nm.value.trim(),E.rl.value))f.reset()}finally{ADBUSY=false;b.textContent="Надати доступ";admR(true)}});
AD.addEventListener("change",e=>{const t=e.target,d=t.dataset||{},ar=doc(db,"meta","app"),num=v=>Math.max(0,parseFloat(String(v).replace(",","."))||0);
 if(d.urole!==undefined){if(!t.value)return;const u=ADU.find(x=>x.id==d.urole);setDoc(doc(db,"users",d.urole),{role:t.value},{merge:true});lg("access",null,{n:(u&&u.email)||d.urole,to:RL[t.value]});toast("Роль змінено");return}
 if(d.cfg=="soon"){const v=Math.round(num(t.value));if(!(v>=1&&v<=3650)){toast("Вкажіть від 1 до 3650 днів");t.value=SOOND;return}setDoc(ar,{soon:v},{merge:true});toast("Збережено");return}
 if(d.cfg=="low"){setDoc(ar,{low:num(t.value)},{merge:true});toast("Збережено");return}
 if(d.ldefs){const k=d.ldefs,A=S.lists[k].filter(x=>x!=t.value);S.lists[k]=[t.value,...A];setDoc(lc(),{[k]:S.lists[k]},{merge:true});toast("Збережено");admR(true);return}
 if(d.lcol){const ck=d.lcol=="types"?"tcol":"scol",m={...(S.lists[ck]||{})};if(t.value==="")delete m[d.lv];else m[d.lv]=d.lcol=="types"?+t.value:t.value;S.lists[ck]=m;setDoc(lc(),{[ck]:m},{mergeFields:[ck]});render();admR(true);return}
 if(d.gcfg=="max"){setDoc(ar,{guest:{max:num(t.value)}},{merge:true});toast("Збережено");return}
 if(d.gcfg=="name"){setDoc(ar,{guest:{name:t.checked}},{merge:true});toast("Збережено");return}
 if(d.gcfg=="day"){setDoc(ar,{guest:{day:Math.round(num(t.value))}},{merge:true});toast("Збережено");return}
 if(d.gcfg=="rsvd"){const v=Math.round(num(t.value));if(!(v>=1&&v<=365)){toast("Вкажіть від 1 до 365 днів");return}setDoc(ar,{guest:{rsvd:v}},{merge:true});toast("Збережено");return}
 if(d.gcfg=="rsv"){setDoc(ar,{guest:{rsv:t.checked}},{merge:true});toast("Збережено");admR(true);return}
 if(d.gv){setDoc(ar,{gv:{[d.gv]:t.checked}},{merge:true});toast("Збережено");return}
 if(d.gvr!==undefined){const L=new Set(GV().rooms||[]);t.checked?L.add(d.gvr):L.delete(d.gvr);setDoc(ar,{gv:{rooms:[...L]}},{merge:true});toast("Збережено");return}
 if(d.hf){ADHF[d.hf]=t.value;admR(true);return}
 if(d.bksch!==undefined){setDoc(ar,{bk:{days:+t.value}},{merge:true});toast(+t.value?"Розклад збережено":"Автокопію вимкнено");return}
 if(d.mo){ADM[d.mo]=t.value;return}
 if(d.ms){ADM[d.ms]=t.value;admR(true);return}
 if(t.id=="adf"&&t.files[0]){t.files[0].text().then(x=>{try{const o=JSON.parse(x);if(o.app=="shelfy"&&Array.isArray(o.rows)&&Array.isArray(o.rooms)){ADR=o;admR(true)}else toast("Це не копія Shelfff")}catch(_){toast("Не вдалося прочитати файл")}});t.value=""}});
document.addEventListener("keydown",e=>{if(e.key!="Escape"||AD.hidden)return;if((AW&&!AW.hidden)||(UPDW&&!UPDW.hidden)||$("#logp")||!P.hidden)return;admClose()});
document.addEventListener("click",e=>{const b=e.target.closest("#admb,[data-reqopen]");if(!b)return;e.stopPropagation();e.preventDefault();if(isAdm())admOpen(b.hasAttribute("data-reqopen")?"us":"ov")},true);
/* Доступ, ролі, повідомлення й режим обслуговування для всіх користувачів */
function usrSub(){const u=auth.currentUser;if(!u||u.isAnonymous){admFlag();return}const r=doc(db,"users",u.uid);
 if(u.email)setDoc(r,{email:u.email.toLowerCase(),last:Date.now()},{merge:true}).catch(()=>{});
 try{if(!sessionStorage.getItem("sklad-in")){sessionStorage.setItem("sklad-in","1");setDoc(doc(db,"logins",nid()),{uid:u.uid,email:(u.email||"").toLowerCase(),t:Date.now(),ua:navigator.userAgent.slice(0,160)}).catch(()=>{})}}catch(e){}
 let inv=false;
 onSnapshot(r,async sn=>{const d=sn.exists()?sn.data():{},old=MYROLE;MYU=d;MYROLE=d.role||"";
  if(d.blocked){toast("Доступ заблоковано адміністратором");setTimeout(()=>signOut(auth),1200);return}
  if(!MYROLE&&!inv&&u.email){inv=true;try{const iv=await getDoc(doc(db,"invites",u.email.toLowerCase()));if(iv.exists()&&RL[iv.data().role]){await setDoc(r,{role:iv.data().role,...(iv.data().name?{name:iv.data().name}:{})},{merge:true});return}}catch(e){}}
  if(MYROLE=="viewer"&&!RO)setRO(true);if(old=="viewer"&&MYROLE!="viewer"&&MYROLE)location.reload();
  admFlag();if(isAdm()){admSubs();bkAuto()}else if(!AD.hidden)admClose()},e=>console.error(e))}
function noAccess(){if($("#noac"))return;const o=document.createElement("div");o.id="noac";o.setAttribute("role","dialog");
 o.innerHTML=`<div class="noac"><b>Доступ ще не надано</b><p>Обліковий запис ${esc((auth.currentUser||{}).email||"")} ще не має ролі. Адміністратор призначить її в адмін-панелі. Після цього натисніть «Оновити».</p><div class="adbtn"><button type="button" class="btn p" data-nar>Оновити</button><button type="button" class="btn" data-nao>Вийти</button></div></div>`;
 document.body.append(o);o.addEventListener("click",e=>{if(e.target.closest("[data-nar]"))location.reload();if(e.target.closest("[data-nao]"))signOut(auth)})}
function bcn(t,id){let n=$("#bcn");if(!t){if(n)n.hidden=true;return}if(!n){n=document.createElement("div");n.id="bcn";n.setAttribute("role","status");document.body.append(n)}
 n.innerHTML=`<span>${esc(t)}</span>${id?`<button type="button" class="btn" data-bcx="${id}" aria-label="Закрити">✕</button>`:""}`;n.hidden=false}
function cfgSub(){if(CFGOFF)return;CFGOFF=onSnapshot(doc(db,"meta","app"),sn=>{const d=sn.exists()?sn.data():{};UPD.last=d;const m=!!d.maint;
 if(m&&MYROLE=="editor"&&!RO)setRO(true);if(RO){const gk=JSON.stringify(d.gv||{});if(gk!=cfgSub.gk){cfgSub.gk=gk;gvRooms();syncSh();ovl();render()}robUpd()}if(WASM&&!m&&MYROLE=="editor")location.reload();WASM=m;if(setSoon(d.soon))render();
 let seen="";try{seen=localStorage.getItem("sklad-msgx")||""}catch(e){}
 if(m)bcn("Технічні роботи: зараз доступний лише перегляд.");else if(d.msg&&d.msg.t&&String(d.msg.ts)!=seen)bcn(d.msg.t,d.msg.ts);else bcn("");
 bkAuto();admR()},e=>console.error(e))}
document.addEventListener("click",e=>{const b=e.target.closest("[data-bcx]");if(!b)return;try{localStorage.setItem("sklad-msgx",b.dataset.bcx)}catch(_){}bcn("")});
/* Стартовий екран */ function homeR(){const g=$("#hg");g.innerHTML=S.rooms.length?S.rooms.map(r=>`<button class="hc${r.id==CR?" on":""}" data-hr="${esc(r.id)}"><b>${esc(r.name)}</b><span>${cnt(r.id)} поз. · ${(r.shelves||[]).length} полиць</span></button>`).join(""):`<p>Завантаження…</p>`} function showHome(){homeR();$("#home").hidden=false;$("#home").scrollTop=0} function hideHome(){$("#home").hidden=true} $("#hg").addEventListener("click",e=>{const b=e.target.closest("[data-hr]");if(!b)return;setSC("r");setRoom(b.dataset.hr);hideHome()}); $("#logo").addEventListener("click",()=>{RMN.hidden=true;showHome()}); $("#logo").addEventListener("keydown",e=>{if(e.key=="Enter"||e.key==" "){e.preventDefault();RMN.hidden=true;showHome()}}); onAuthStateChanged(auth,u=>{$("#lg").hidden=!!u;if(u)setRO(!!u.isAnonymous);if(u&&!started){started=true;start()}if(!u&&started)location.reload()});
$("#regb").onclick=()=>{$("#lf").hidden=true;$("#rf").hidden=false;$("#rerr").textContent="";const v=$("#em").value.trim();if(v)$("#rem").value=v;$("#rem").focus()};
$("#rres").onclick=()=>{const x=regLoad();if(x){regOpen(x);toast("Відкрито лист із заявкою")}};$("#rcpy").onclick=regCopy;
$("#rback").onclick=()=>{$("#rf").hidden=true;$("#lf").hidden=false};
/* Заявка на реєстрацію: лист зі своєї пошти, як у підтримці */
function regMail(em,nm){const at=new Date().toLocaleString("uk-UA");
return{subject:"[Склад] Заявка на реєстрацію: "+em,body:`Добрий день!\n\nПрошу надати мені доступ до програми «Shelfff».\n\nEmail для входу: ${em}\nІм’я та посада: ${nm||"—"}\nДата заявки: ${at}\nСторінка: ${location.href.split("#")[0]}\n\nДякую!`}}
const regSave=x=>{try{localStorage.setItem("sklad-req-mail",JSON.stringify(x))}catch(_){}},regLoad=()=>{try{return JSON.parse(localStorage.getItem("sklad-req-mail")||"null")}catch(_){return null}};
const regOpen=x=>{location.href=`mailto:${SUP}?subject=${encodeURIComponent(x.subject)}&body=${encodeURIComponent(x.body)}`};
async function regCopy(){const x=regLoad();if(!x)return;try{await navigator.clipboard.writeText(`Кому: ${SUP}\nТема: ${x.subject}\n\n${x.body}`);toast("Текст заявки скопійовано — вставте його в лист на "+SUP)}catch(_){toast("Не вдалося скопіювати. Напишіть на "+SUP)}}
$("#rf").onsubmit=async e=>{e.preventDefault();const em=$("#rem").value.trim(),nm=$("#rnm").value.trim(),go=$("#rgo");$("#rerr").textContent="";
if(!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(em)){$("#rerr").textContent="Перевірте email";return}
const x=regMail(em,nm);regSave(x);try{localStorage.setItem("sklad-req",em)}catch(_){}
regOpen(x);
go.disabled=true;go.textContent="Відкриваємо програму…";
try{await signInAnonymously(auth)}catch(err){go.disabled=false;go.textContent="Надіслати заявку й переглянути";$("#rerr").textContent=err.code=="auth/admin-restricted-operation"||err.code=="auth/operation-not-allowed"?"Гостьовий перегляд вимкнено. Надішліть лист на "+SUP+" і дочекайтеся пароля.":"Лист відкрито. Програму не вдалося відкрити — перевірте інтернет.";return}
W(setDoc(doc(db,"requests",nid()),{email:em,name:nm,t:Date.now(),uid:(auth.currentUser||{}).uid||"",ua:navigator.userAgent.slice(0,200),mail:"лист із пошти користувача (mailto)"}));
setRO(true);toast("Відкрито лист із заявкою — перевірте його й натисніть «Надіслати»")};
$("#lf").onsubmit=async e=>{e.preventDefault();$("#err").textContent="";try{await signInWithEmailAndPassword(auth,$("#em").value.trim(),$("#pw").value)}catch(x){$("#err").textContent=x.code=="auth/unauthorized-domain"?"Домен не дозволено в Firebase":"Невірний email або пароль"}};
$("#out").onclick=()=>signOut(auth);
/* QR Code Generator for JavaScript — Copyright (c) 2009 Kazuhiko Arase, MIT license (qrcode-generator 1.4.4) */
var qrcode=function(){var t=function(t,r){var e=t,n=g[r],o=null,i=0,a=null,u=[],f={},c=function(t,r){o=function(t){for(var r=new Array(t),e=0;e<t;e+=1){r[e]=new Array(t);for(var n=0;n<t;n+=1)r[e][n]=null}return r}(i=4*e+17),l(0,0),l(i-7,0),l(0,i-7),s(),h(),d(t,r),e>=7&&v(t),null==a&&(a=p(e,n,u)),w(a,r)},l=function(t,r){for(var e=-1;e<=7;e+=1)if(!(t+e<=-1||i<=t+e))for(var n=-1;n<=7;n+=1)r+n<=-1||i<=r+n||(o[t+e][r+n]=0<=e&&e<=6&&(0==n||6==n)||0<=n&&n<=6&&(0==e||6==e)||2<=e&&e<=4&&2<=n&&n<=4)},h=function(){for(var t=8;t<i-8;t+=1)null==o[t][6]&&(o[t][6]=t%2==0);for(var r=8;r<i-8;r+=1)null==o[6][r]&&(o[6][r]=r%2==0)},s=function(){for(var t=B.getPatternPosition(e),r=0;r<t.length;r+=1)for(var n=0;n<t.length;n+=1){var i=t[r],a=t[n];if(null==o[i][a])for(var u=-2;u<=2;u+=1)for(var f=-2;f<=2;f+=1)o[i+u][a+f]=-2==u||2==u||-2==f||2==f||0==u&&0==f}},v=function(t){for(var r=B.getBCHTypeNumber(e),n=0;n<18;n+=1){var a=!t&&1==(r>>n&1);o[Math.floor(n/3)][n%3+i-8-3]=a}for(n=0;n<18;n+=1){a=!t&&1==(r>>n&1);o[n%3+i-8-3][Math.floor(n/3)]=a}},d=function(t,r){for(var e=n<<3|r,a=B.getBCHTypeInfo(e),u=0;u<15;u+=1){var f=!t&&1==(a>>u&1);u<6?o[u][8]=f:u<8?o[u+1][8]=f:o[i-15+u][8]=f}for(u=0;u<15;u+=1){f=!t&&1==(a>>u&1);u<8?o[8][i-u-1]=f:u<9?o[8][15-u-1+1]=f:o[8][15-u-1]=f}o[i-8][8]=!t},w=function(t,r){for(var e=-1,n=i-1,a=7,u=0,f=B.getMaskFunction(r),c=i-1;c>0;c-=2)for(6==c&&(c-=1);;){for(var g=0;g<2;g+=1)if(null==o[n][c-g]){var l=!1;u<t.length&&(l=1==(t[u]>>>a&1)),f(n,c-g)&&(l=!l),o[n][c-g]=l,-1==(a-=1)&&(u+=1,a=7)}if((n+=e)<0||i<=n){n-=e,e=-e;break}}},p=function(t,r,e){for(var n=A.getRSBlocks(t,r),o=b(),i=0;i<e.length;i+=1){var a=e[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var u=0;for(i=0;i<n.length;i+=1)u+=n[i].dataCount;if(o.getLengthInBits()>8*u)throw"code length overflow. ("+o.getLengthInBits()+">"+8*u+")";for(o.getLengthInBits()+4<=8*u&&o.put(0,4);o.getLengthInBits()%8!=0;)o.putBit(!1);for(;!(o.getLengthInBits()>=8*u||(o.put(236,8),o.getLengthInBits()>=8*u));)o.put(17,8);return function(t,r){for(var e=0,n=0,o=0,i=new Array(r.length),a=new Array(r.length),u=0;u<r.length;u+=1){var f=r[u].dataCount,c=r[u].totalCount-f;n=Math.max(n,f),o=Math.max(o,c),i[u]=new Array(f);for(var g=0;g<i[u].length;g+=1)i[u][g]=255&t.getBuffer()[g+e];e+=f;var l=B.getErrorCorrectPolynomial(c),h=k(i[u],l.getLength()-1).mod(l);for(a[u]=new Array(l.getLength()-1),g=0;g<a[u].length;g+=1){var s=g+h.getLength()-a[u].length;a[u][g]=s>=0?h.getAt(s):0}}var v=0;for(g=0;g<r.length;g+=1)v+=r[g].totalCount;var d=new Array(v),w=0;for(g=0;g<n;g+=1)for(u=0;u<r.length;u+=1)g<i[u].length&&(d[w]=i[u][g],w+=1);for(g=0;g<o;g+=1)for(u=0;u<r.length;u+=1)g<a[u].length&&(d[w]=a[u][g],w+=1);return d}(o,n)};f.addData=function(t,r){var e=null;switch(r=r||"Byte"){case"Numeric":e=M(t);break;case"Alphanumeric":e=x(t);break;case"Byte":e=m(t);break;case"Kanji":e=L(t);break;default:throw"mode:"+r}u.push(e),a=null},f.isDark=function(t,r){if(t<0||i<=t||r<0||i<=r)throw t+","+r;return o[t][r]},f.getModuleCount=function(){return i},f.make=function(){if(e<1){for(var t=1;t<40;t++){for(var r=A.getRSBlocks(t,n),o=b(),i=0;i<u.length;i++){var a=u[i];o.put(a.getMode(),4),o.put(a.getLength(),B.getLengthInBits(a.getMode(),t)),a.write(o)}var g=0;for(i=0;i<r.length;i++)g+=r[i].dataCount;if(o.getLengthInBits()<=8*g)break}e=t}c(!1,function(){for(var t=0,r=0,e=0;e<8;e+=1){c(!0,e);var n=B.getLostPoint(f);(0==e||t>n)&&(t=n,r=e)}return r}())},f.createTableTag=function(t,r){t=t||2;var e="";e+='<table style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: "+(r=void 0===r?4*t:r)+"px;",e+='">',e+="<tbody>";for(var n=0;n<f.getModuleCount();n+=1){e+="<tr>";for(var o=0;o<f.getModuleCount();o+=1)e+='<td style="',e+=" border-width: 0px; border-style: none;",e+=" border-collapse: collapse;",e+=" padding: 0px; margin: 0px;",e+=" width: "+t+"px;",e+=" height: "+t+"px;",e+=" background-color: ",e+=f.isDark(n,o)?"#000000":"#ffffff",e+=";",e+='"/>';e+="</tr>"}return e+="</tbody>",e+="</table>"},f.createSvgTag=function(t,r,e,n){var o={};"object"==typeof arguments[0]&&(t=(o=arguments[0]).cellSize,r=o.margin,e=o.alt,n=o.title),t=t||2,r=void 0===r?4*t:r,(e="string"==typeof e?{text:e}:e||{}).text=e.text||null,e.id=e.text?e.id||"qrcode-description":null,(n="string"==typeof n?{text:n}:n||{}).text=n.text||null,n.id=n.text?n.id||"qrcode-title":null;var i,a,u,c,g=f.getModuleCount()*t+2*r,l="";for(c="l"+t+",0 0,"+t+" -"+t+",0 0,-"+t+"z ",l+='<svg version="1.1" xmlns="http://www.w3.org/2000/svg"',l+=o.scalable?"":' width="'+g+'px" height="'+g+'px"',l+=' viewBox="0 0 '+g+" "+g+'" ',l+=' preserveAspectRatio="xMinYMin meet"',l+=n.text||e.text?' role="img" aria-labelledby="'+y([n.id,e.id].join(" ").trim())+'"':"",l+=">",l+=n.text?'<title id="'+y(n.id)+'">'+y(n.text)+"</title>":"",l+=e.text?'<description id="'+y(e.id)+'">'+y(e.text)+"</description>":"",l+='<rect width="100%" height="100%" fill="white" cx="0" cy="0"/>',l+='<path d="',a=0;a<f.getModuleCount();a+=1)for(u=a*t+r,i=0;i<f.getModuleCount();i+=1)f.isDark(a,i)&&(l+="M"+(i*t+r)+","+u+c);return l+='" stroke="transparent" fill="black"/>',l+="</svg>"},f.createDataURL=function(t,r){t=t||2,r=void 0===r?4*t:r;var e=f.getModuleCount()*t+2*r,n=r,o=e-r;return I(e,e,function(r,e){if(n<=r&&r<o&&n<=e&&e<o){var i=Math.floor((r-n)/t),a=Math.floor((e-n)/t);return f.isDark(a,i)?0:1}return 1})},f.createImgTag=function(t,r,e){t=t||2,r=void 0===r?4*t:r;var n=f.getModuleCount()*t+2*r,o="";return o+="<img",o+=' src="',o+=f.createDataURL(t,r),o+='"',o+=' width="',o+=n,o+='"',o+=' height="',o+=n,o+='"',e&&(o+=' alt="',o+=y(e),o+='"'),o+="/>"};var y=function(t){for(var r="",e=0;e<t.length;e+=1){var n=t.charAt(e);switch(n){case"<":r+="&lt;";break;case">":r+="&gt;";break;case"&":r+="&amp;";break;case'"':r+="&quot;";break;default:r+=n}}return r};return f.createASCII=function(t,r){if((t=t||1)<2)return function(t){t=void 0===t?2:t;var r,e,n,o,i,a=1*f.getModuleCount()+2*t,u=t,c=a-t,g={"██":"█","█ ":"▀"," █":"▄","  ":" "},l={"██":"▀","█ ":"▀"," █":" ","  ":" "},h="";for(r=0;r<a;r+=2){for(n=Math.floor((r-u)/1),o=Math.floor((r+1-u)/1),e=0;e<a;e+=1)i="█",u<=e&&e<c&&u<=r&&r<c&&f.isDark(n,Math.floor((e-u)/1))&&(i=" "),u<=e&&e<c&&u<=r+1&&r+1<c&&f.isDark(o,Math.floor((e-u)/1))?i+=" ":i+="█",h+=t<1&&r+1>=c?l[i]:g[i];h+="\n"}return a%2&&t>0?h.substring(0,h.length-a-1)+Array(a+1).join("▀"):h.substring(0,h.length-1)}(r);t-=1,r=void 0===r?2*t:r;var e,n,o,i,a=f.getModuleCount()*t+2*r,u=r,c=a-r,g=Array(t+1).join("██"),l=Array(t+1).join("  "),h="",s="";for(e=0;e<a;e+=1){for(o=Math.floor((e-u)/t),s="",n=0;n<a;n+=1)i=1,u<=n&&n<c&&u<=e&&e<c&&f.isDark(o,Math.floor((n-u)/t))&&(i=0),s+=i?g:l;for(o=0;o<t;o+=1)h+=s+"\n"}return h.substring(0,h.length-1)},f.renderTo2dContext=function(t,r){r=r||2;for(var e=f.getModuleCount(),n=0;n<e;n++)for(var o=0;o<e;o++)t.fillStyle=f.isDark(n,o)?"black":"white",t.fillRect(n*r,o*r,r,r)},f};t.stringToBytes=(t.stringToBytesFuncs={default:function(t){for(var r=[],e=0;e<t.length;e+=1){var n=t.charCodeAt(e);r.push(255&n)}return r}}).default,t.createStringToBytes=function(t,r){var e=function(){for(var e=S(t),n=function(){var t=e.read();if(-1==t)throw"eof";return t},o=0,i={};;){var a=e.read();if(-1==a)break;var u=n(),f=n()<<8|n();i[String.fromCharCode(a<<8|u)]=f,o+=1}if(o!=r)throw o+" != "+r;return i}(),n="?".charCodeAt(0);return function(t){for(var r=[],o=0;o<t.length;o+=1){var i=t.charCodeAt(o);if(i<128)r.push(i);else{var a=e[t.charAt(o)];"number"==typeof a?(255&a)==a?r.push(a):(r.push(a>>>8),r.push(255&a)):r.push(n)}}return r}};var r,e,n,o,i,a=1,u=2,f=4,c=8,g={L:1,M:0,Q:3,H:2},l=0,h=1,s=2,v=3,d=4,w=5,p=6,y=7,B=(r=[[],[6,18],[6,22],[6,26],[6,30],[6,34],[6,22,38],[6,24,42],[6,26,46],[6,28,50],[6,30,54],[6,32,58],[6,34,62],[6,26,46,66],[6,26,48,70],[6,26,50,74],[6,30,54,78],[6,30,56,82],[6,30,58,86],[6,34,62,90],[6,28,50,72,94],[6,26,50,74,98],[6,30,54,78,102],[6,28,54,80,106],[6,32,58,84,110],[6,30,58,86,114],[6,34,62,90,118],[6,26,50,74,98,122],[6,30,54,78,102,126],[6,26,52,78,104,130],[6,30,56,82,108,134],[6,34,60,86,112,138],[6,30,58,86,114,142],[6,34,62,90,118,146],[6,30,54,78,102,126,150],[6,24,50,76,102,128,154],[6,28,54,80,106,132,158],[6,32,58,84,110,136,162],[6,26,54,82,110,138,166],[6,30,58,86,114,142,170]],e=1335,n=7973,i=function(t){for(var r=0;0!=t;)r+=1,t>>>=1;return r},(o={}).getBCHTypeInfo=function(t){for(var r=t<<10;i(r)-i(e)>=0;)r^=e<<i(r)-i(e);return 21522^(t<<10|r)},o.getBCHTypeNumber=function(t){for(var r=t<<12;i(r)-i(n)>=0;)r^=n<<i(r)-i(n);return t<<12|r},o.getPatternPosition=function(t){return r[t-1]},o.getMaskFunction=function(t){switch(t){case l:return function(t,r){return(t+r)%2==0};case h:return function(t,r){return t%2==0};case s:return function(t,r){return r%3==0};case v:return function(t,r){return(t+r)%3==0};case d:return function(t,r){return(Math.floor(t/2)+Math.floor(r/3))%2==0};case w:return function(t,r){return t*r%2+t*r%3==0};case p:return function(t,r){return(t*r%2+t*r%3)%2==0};case y:return function(t,r){return(t*r%3+(t+r)%2)%2==0};default:throw"bad maskPattern:"+t}},o.getErrorCorrectPolynomial=function(t){for(var r=k([1],0),e=0;e<t;e+=1)r=r.multiply(k([1,C.gexp(e)],0));return r},o.getLengthInBits=function(t,r){if(1<=r&&r<10)switch(t){case a:return 10;case u:return 9;case f:case c:return 8;default:throw"mode:"+t}else if(r<27)switch(t){case a:return 12;case u:return 11;case f:return 16;case c:return 10;default:throw"mode:"+t}else{if(!(r<41))throw"type:"+r;switch(t){case a:return 14;case u:return 13;case f:return 16;case c:return 12;default:throw"mode:"+t}}},o.getLostPoint=function(t){for(var r=t.getModuleCount(),e=0,n=0;n<r;n+=1)for(var o=0;o<r;o+=1){for(var i=0,a=t.isDark(n,o),u=-1;u<=1;u+=1)if(!(n+u<0||r<=n+u))for(var f=-1;f<=1;f+=1)o+f<0||r<=o+f||0==u&&0==f||a==t.isDark(n+u,o+f)&&(i+=1);i>5&&(e+=3+i-5)}for(n=0;n<r-1;n+=1)for(o=0;o<r-1;o+=1){var c=0;t.isDark(n,o)&&(c+=1),t.isDark(n+1,o)&&(c+=1),t.isDark(n,o+1)&&(c+=1),t.isDark(n+1,o+1)&&(c+=1),0!=c&&4!=c||(e+=3)}for(n=0;n<r;n+=1)for(o=0;o<r-6;o+=1)t.isDark(n,o)&&!t.isDark(n,o+1)&&t.isDark(n,o+2)&&t.isDark(n,o+3)&&t.isDark(n,o+4)&&!t.isDark(n,o+5)&&t.isDark(n,o+6)&&(e+=40);for(o=0;o<r;o+=1)for(n=0;n<r-6;n+=1)t.isDark(n,o)&&!t.isDark(n+1,o)&&t.isDark(n+2,o)&&t.isDark(n+3,o)&&t.isDark(n+4,o)&&!t.isDark(n+5,o)&&t.isDark(n+6,o)&&(e+=40);var g=0;for(o=0;o<r;o+=1)for(n=0;n<r;n+=1)t.isDark(n,o)&&(g+=1);return e+=Math.abs(100*g/r/r-50)/5*10},o),C=function(){for(var t=new Array(256),r=new Array(256),e=0;e<8;e+=1)t[e]=1<<e;for(e=8;e<256;e+=1)t[e]=t[e-4]^t[e-5]^t[e-6]^t[e-8];for(e=0;e<255;e+=1)r[t[e]]=e;var n={glog:function(t){if(t<1)throw"glog("+t+")";return r[t]},gexp:function(r){for(;r<0;)r+=255;for(;r>=256;)r-=255;return t[r]}};return n}();function k(t,r){if(void 0===t.length)throw t.length+"/"+r;var e=function(){for(var e=0;e<t.length&&0==t[e];)e+=1;for(var n=new Array(t.length-e+r),o=0;o<t.length-e;o+=1)n[o]=t[o+e];return n}(),n={getAt:function(t){return e[t]},getLength:function(){return e.length},multiply:function(t){for(var r=new Array(n.getLength()+t.getLength()-1),e=0;e<n.getLength();e+=1)for(var o=0;o<t.getLength();o+=1)r[e+o]^=C.gexp(C.glog(n.getAt(e))+C.glog(t.getAt(o)));return k(r,0)},mod:function(t){if(n.getLength()-t.getLength()<0)return n;for(var r=C.glog(n.getAt(0))-C.glog(t.getAt(0)),e=new Array(n.getLength()),o=0;o<n.getLength();o+=1)e[o]=n.getAt(o);for(o=0;o<t.getLength();o+=1)e[o]^=C.gexp(C.glog(t.getAt(o))+r);return k(e,0).mod(t)}};return n}var A=function(){var t=[[1,26,19],[1,26,16],[1,26,13],[1,26,9],[1,44,34],[1,44,28],[1,44,22],[1,44,16],[1,70,55],[1,70,44],[2,35,17],[2,35,13],[1,100,80],[2,50,32],[2,50,24],[4,25,9],[1,134,108],[2,67,43],[2,33,15,2,34,16],[2,33,11,2,34,12],[2,86,68],[4,43,27],[4,43,19],[4,43,15],[2,98,78],[4,49,31],[2,32,14,4,33,15],[4,39,13,1,40,14],[2,121,97],[2,60,38,2,61,39],[4,40,18,2,41,19],[4,40,14,2,41,15],[2,146,116],[3,58,36,2,59,37],[4,36,16,4,37,17],[4,36,12,4,37,13],[2,86,68,2,87,69],[4,69,43,1,70,44],[6,43,19,2,44,20],[6,43,15,2,44,16],[4,101,81],[1,80,50,4,81,51],[4,50,22,4,51,23],[3,36,12,8,37,13],[2,116,92,2,117,93],[6,58,36,2,59,37],[4,46,20,6,47,21],[7,42,14,4,43,15],[4,133,107],[8,59,37,1,60,38],[8,44,20,4,45,21],[12,33,11,4,34,12],[3,145,115,1,146,116],[4,64,40,5,65,41],[11,36,16,5,37,17],[11,36,12,5,37,13],[5,109,87,1,110,88],[5,65,41,5,66,42],[5,54,24,7,55,25],[11,36,12,7,37,13],[5,122,98,1,123,99],[7,73,45,3,74,46],[15,43,19,2,44,20],[3,45,15,13,46,16],[1,135,107,5,136,108],[10,74,46,1,75,47],[1,50,22,15,51,23],[2,42,14,17,43,15],[5,150,120,1,151,121],[9,69,43,4,70,44],[17,50,22,1,51,23],[2,42,14,19,43,15],[3,141,113,4,142,114],[3,70,44,11,71,45],[17,47,21,4,48,22],[9,39,13,16,40,14],[3,135,107,5,136,108],[3,67,41,13,68,42],[15,54,24,5,55,25],[15,43,15,10,44,16],[4,144,116,4,145,117],[17,68,42],[17,50,22,6,51,23],[19,46,16,6,47,17],[2,139,111,7,140,112],[17,74,46],[7,54,24,16,55,25],[34,37,13],[4,151,121,5,152,122],[4,75,47,14,76,48],[11,54,24,14,55,25],[16,45,15,14,46,16],[6,147,117,4,148,118],[6,73,45,14,74,46],[11,54,24,16,55,25],[30,46,16,2,47,17],[8,132,106,4,133,107],[8,75,47,13,76,48],[7,54,24,22,55,25],[22,45,15,13,46,16],[10,142,114,2,143,115],[19,74,46,4,75,47],[28,50,22,6,51,23],[33,46,16,4,47,17],[8,152,122,4,153,123],[22,73,45,3,74,46],[8,53,23,26,54,24],[12,45,15,28,46,16],[3,147,117,10,148,118],[3,73,45,23,74,46],[4,54,24,31,55,25],[11,45,15,31,46,16],[7,146,116,7,147,117],[21,73,45,7,74,46],[1,53,23,37,54,24],[19,45,15,26,46,16],[5,145,115,10,146,116],[19,75,47,10,76,48],[15,54,24,25,55,25],[23,45,15,25,46,16],[13,145,115,3,146,116],[2,74,46,29,75,47],[42,54,24,1,55,25],[23,45,15,28,46,16],[17,145,115],[10,74,46,23,75,47],[10,54,24,35,55,25],[19,45,15,35,46,16],[17,145,115,1,146,116],[14,74,46,21,75,47],[29,54,24,19,55,25],[11,45,15,46,46,16],[13,145,115,6,146,116],[14,74,46,23,75,47],[44,54,24,7,55,25],[59,46,16,1,47,17],[12,151,121,7,152,122],[12,75,47,26,76,48],[39,54,24,14,55,25],[22,45,15,41,46,16],[6,151,121,14,152,122],[6,75,47,34,76,48],[46,54,24,10,55,25],[2,45,15,64,46,16],[17,152,122,4,153,123],[29,74,46,14,75,47],[49,54,24,10,55,25],[24,45,15,46,46,16],[4,152,122,18,153,123],[13,74,46,32,75,47],[48,54,24,14,55,25],[42,45,15,32,46,16],[20,147,117,4,148,118],[40,75,47,7,76,48],[43,54,24,22,55,25],[10,45,15,67,46,16],[19,148,118,6,149,119],[18,75,47,31,76,48],[34,54,24,34,55,25],[20,45,15,61,46,16]],r=function(t,r){var e={};return e.totalCount=t,e.dataCount=r,e},e={};return e.getRSBlocks=function(e,n){var o=function(r,e){switch(e){case g.L:return t[4*(r-1)+0];case g.M:return t[4*(r-1)+1];case g.Q:return t[4*(r-1)+2];case g.H:return t[4*(r-1)+3];default:return}}(e,n);if(void 0===o)throw"bad rs block @ typeNumber:"+e+"/errorCorrectionLevel:"+n;for(var i=o.length/3,a=[],u=0;u<i;u+=1)for(var f=o[3*u+0],c=o[3*u+1],l=o[3*u+2],h=0;h<f;h+=1)a.push(r(c,l));return a},e}(),b=function(){var t=[],r=0,e={getBuffer:function(){return t},getAt:function(r){var e=Math.floor(r/8);return 1==(t[e]>>>7-r%8&1)},put:function(t,r){for(var n=0;n<r;n+=1)e.putBit(1==(t>>>r-n-1&1))},getLengthInBits:function(){return r},putBit:function(e){var n=Math.floor(r/8);t.length<=n&&t.push(0),e&&(t[n]|=128>>>r%8),r+=1}};return e},M=function(t){var r=a,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+2<r.length;)t.put(o(r.substring(n,n+3)),10),n+=3;n<r.length&&(r.length-n==1?t.put(o(r.substring(n,n+1)),4):r.length-n==2&&t.put(o(r.substring(n,n+2)),7))}},o=function(t){for(var r=0,e=0;e<t.length;e+=1)r=10*r+i(t.charAt(e));return r},i=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);throw"illegal char :"+t};return n},x=function(t){var r=u,e=t,n={getMode:function(){return r},getLength:function(t){return e.length},write:function(t){for(var r=e,n=0;n+1<r.length;)t.put(45*o(r.charAt(n))+o(r.charAt(n+1)),11),n+=2;n<r.length&&t.put(o(r.charAt(n)),6)}},o=function(t){if("0"<=t&&t<="9")return t.charCodeAt(0)-"0".charCodeAt(0);if("A"<=t&&t<="Z")return t.charCodeAt(0)-"A".charCodeAt(0)+10;switch(t){case" ":return 36;case"$":return 37;case"%":return 38;case"*":return 39;case"+":return 40;case"-":return 41;case".":return 42;case"/":return 43;case":":return 44;default:throw"illegal char :"+t}};return n},m=function(r){var e=f,n=t.stringToBytes(r),o={getMode:function(){return e},getLength:function(t){return n.length},write:function(t){for(var r=0;r<n.length;r+=1)t.put(n[r],8)}};return o},L=function(r){var e=c,n=t.stringToBytesFuncs.SJIS;if(!n)throw"sjis not supported.";!function(){var t=n("友");if(2!=t.length||38726!=(t[0]<<8|t[1]))throw"sjis not supported."}();var o=n(r),i={getMode:function(){return e},getLength:function(t){return~~(o.length/2)},write:function(t){for(var r=o,e=0;e+1<r.length;){var n=(255&r[e])<<8|255&r[e+1];if(33088<=n&&n<=40956)n-=33088;else{if(!(57408<=n&&n<=60351))throw"illegal char at "+(e+1)+"/"+n;n-=49472}n=192*(n>>>8&255)+(255&n),t.put(n,13),e+=2}if(e<r.length)throw"illegal char at "+(e+1)}};return i},D=function(){var t=[],r={writeByte:function(r){t.push(255&r)},writeShort:function(t){r.writeByte(t),r.writeByte(t>>>8)},writeBytes:function(t,e,n){e=e||0,n=n||t.length;for(var o=0;o<n;o+=1)r.writeByte(t[o+e])},writeString:function(t){for(var e=0;e<t.length;e+=1)r.writeByte(t.charCodeAt(e))},toByteArray:function(){return t},toString:function(){var r="";r+="[";for(var e=0;e<t.length;e+=1)e>0&&(r+=","),r+=t[e];return r+="]"}};return r},S=function(t){var r=t,e=0,n=0,o=0,i={read:function(){for(;o<8;){if(e>=r.length){if(0==o)return-1;throw"unexpected end of file./"+o}var t=r.charAt(e);if(e+=1,"="==t)return o=0,-1;t.match(/^\s$/)||(n=n<<6|a(t.charCodeAt(0)),o+=6)}var i=n>>>o-8&255;return o-=8,i}},a=function(t){if(65<=t&&t<=90)return t-65;if(97<=t&&t<=122)return t-97+26;if(48<=t&&t<=57)return t-48+52;if(43==t)return 62;if(47==t)return 63;throw"c:"+t};return i},I=function(t,r,e){for(var n=function(t,r){var e=t,n=r,o=new Array(t*r),i={setPixel:function(t,r,n){o[r*e+t]=n},write:function(t){t.writeString("GIF87a"),t.writeShort(e),t.writeShort(n),t.writeByte(128),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(0),t.writeByte(255),t.writeByte(255),t.writeByte(255),t.writeString(","),t.writeShort(0),t.writeShort(0),t.writeShort(e),t.writeShort(n),t.writeByte(0);var r=a(2);t.writeByte(2);for(var o=0;r.length-o>255;)t.writeByte(255),t.writeBytes(r,o,255),o+=255;t.writeByte(r.length-o),t.writeBytes(r,o,r.length-o),t.writeByte(0),t.writeString(";")}},a=function(t){for(var r=1<<t,e=1+(1<<t),n=t+1,i=u(),a=0;a<r;a+=1)i.add(String.fromCharCode(a));i.add(String.fromCharCode(r)),i.add(String.fromCharCode(e));var f,c,g,l=D(),h=(f=l,c=0,g=0,{write:function(t,r){if(t>>>r!=0)throw"length over";for(;c+r>=8;)f.writeByte(255&(t<<c|g)),r-=8-c,t>>>=8-c,g=0,c=0;g|=t<<c,c+=r},flush:function(){c>0&&f.writeByte(g)}});h.write(r,n);var s=0,v=String.fromCharCode(o[s]);for(s+=1;s<o.length;){var d=String.fromCharCode(o[s]);s+=1,i.contains(v+d)?v+=d:(h.write(i.indexOf(v),n),i.size()<4095&&(i.size()==1<<n&&(n+=1),i.add(v+d)),v=d)}return h.write(i.indexOf(v),n),h.write(e,n),h.flush(),l.toByteArray()},u=function(){var t={},r=0,e={add:function(n){if(e.contains(n))throw"dup key:"+n;t[n]=r,r+=1},size:function(){return r},indexOf:function(r){return t[r]},contains:function(r){return void 0!==t[r]}};return e};return i}(t,r),o=0;o<r;o+=1)for(var i=0;i<t;i+=1)n.setPixel(i,o,e(i,o));var a=D();n.write(a);for(var u=function(){var t=0,r=0,e=0,n="",o={},i=function(t){n+=String.fromCharCode(a(63&t))},a=function(t){if(t<0);else{if(t<26)return 65+t;if(t<52)return t-26+97;if(t<62)return t-52+48;if(62==t)return 43;if(63==t)return 47}throw"n:"+t};return o.writeByte=function(n){for(t=t<<8|255&n,r+=8,e+=1;r>=6;)i(t>>>r-6),r-=6},o.flush=function(){if(r>0&&(i(t<<6-r),t=0,r=0),e%3!=0)for(var o=3-e%3,a=0;a<o;a+=1)n+="="},o.toString=function(){return n},o}(),f=a.toByteArray(),c=0;c<f.length;c+=1)u.writeByte(f[c]);return u.flush(),"data:image/gif;base64,"+u};return t}();qrcode.stringToBytesFuncs["UTF-8"]=function(t){return function(t){for(var r=[],e=0;e<t.length;e++){var n=t.charCodeAt(e);n<128?r.push(n):n<2048?r.push(192|n>>6,128|63&n):n<55296||n>=57344?r.push(224|n>>12,128|n>>6&63,128|63&n):(e++,n=65536+((1023&n)<<10|1023&t.charCodeAt(e)),r.push(240|n>>18,128|n>>12&63,128|n>>6&63,128|63&n))}return r}(t)};
/* ===== Shelfff 2 ===== */
const UXV="2.0",uLS={g:(t,e)=>{try{const n=localStorage.getItem(t);return null==n?e:JSON.parse(n)}catch(t){return e}},s:(t,e)=>{try{localStorage.setItem(t,JSON.stringify(e))}catch(t){}}},uPl=(t,e,n,s)=>{const a=(t=Math.abs(Math.round(t)))%10,u=t%100;return 1==a&&11!=u?e:a>=2&&a<=4&&!(u>=12&&u<=14)?n:s},uDays=t=>t+" "+uPl(t,"день","дні","днів"),uDDiff=t=>Math.round((Date.parse(t+"T00:00:00")-Date.parse(T+"T00:00:00"))/864e5),uNum=t=>{const e=parseFloat(String(t??"").replace(",","."));return isFinite(e)?e:null},uR3=t=>Math.round(1e3*t)/1e3,uKey=t=>(t.name||"").trim().toLowerCase()+"|"+(t.unit||"").trim().toLowerCase(),uIsSorb=t=>/сорбент|колонк|смол/i.test((t.type||"")+" "+(t.name||"")),uMe=()=>{try{return me()}catch(t){return"?"}},uWho=t=>String(t||"—").split("@")[0];function uRelT(t){if(!t.exp)return"";const e=uDDiff(t.exp);return e<0?"прострочено "+uDays(-e):0==e?"сьогодні останній день":e<=SOOND?"через "+uDays(e):"до "+fd(t.exp)}function uRelH(t){if(!t.exp)return"";const e=uDDiff(t.exp),n=ex(t);let s=365;if(t.made){const e=Math.round((Date.parse(t.exp)-Date.parse(t.made))/864e5);e>0&&(s=e)}const a=Math.max(0,Math.min(1,e/s));return`<span class="ex exr ${n}" title="Зберігати до ${fd(t.exp)}"><i class="uxeb" aria-hidden="true"><i style="width:${Math.max("bad"==n?100:6,Math.round(100*a))}%"></i></i>${uRelT(t)}</span>`}let uOGC=null,uOGR=null,uOGN=0;function uOG(){if(uOGC&&uOGR===S.rows&&uOGN===S.rows.length)return uOGC;const t=new Map;for(const e of S.rows){if(!(e.name||"").trim())continue;const n=uKey(e);let s=t.get(n);s||t.set(n,s={k:n,name:e.name.trim(),unit:e.unit||"",type:e.type||"",rows:[],tot:0,min:0,hasQ:!1}),s.rows.push(e);const a=uNum(e.qty);null!=a&&(s.tot+=a,s.hasQ=!0),+e.minq>0&&(s.min=Math.max(s.min,+e.minq))}for(const e of t.values())e.tot=uR3(e.tot);return uOGC=t,uOGR=S.rows,uOGN=S.rows.length,t}function isLowX(t){const e=uOG().get(uKey(t));return e&&e.min>0?e.tot<=e.min:""!==t.qty&&null!=t.qty&&!isNaN(+t.qty)&&+t.qty<=lowT()}function uNeed(){return[...uOG().values()].filter(t=>t.min>0&&t.tot<=t.min)}function uSaveMin(t,e){const n=uOG().get(t);if(!n||RO)return;const s=writeBatch(db);n.rows.forEach(t=>s.set(rc(t.id),{minq:null==e?"":e},{merge:!0})),W(s.commit()),lgF(n.rows[0],"minq",n.min||"",null==e?"":e),uOGC=null}let uLOG=null,uLOGD=0,uLOGT=0,uLOGP=null;const uLOGM=new Map,uFC=new Map;function uLogLoad(t,e){if(uLOGP)return uLOGP.then(()=>t>uLOGD?uLogLoad(t,e):uLOG);const n=t=>(t.docs.forEach(t=>uLOGM.set(t.id,t.data())),uLOG=[...uLOGM.values()].sort((t,e)=>t.t-e.t),uLOGT=Date.now(),uLOGP=null,uFcCalc(),uLOG),s=t=>(uLOGP=null,console.error(t),uLOG||[]);if(uLOG&&uLOGD>=t){if(!e&&Date.now()-uLOGT<6e5)return Promise.resolve(uLOG);const a=uLOG.length?uLOG[uLOG.length-1].t:Date.now()-864e5*t;return uLOGP=getDocs(query(collection(db,"log"),where("t",">",a),orderBy("t"))).then(n).catch(s),uLOGP}const a=Date.now()-864e5*t,u=uLOG&&uLOG.length&&uLOGD?Date.now()-864e5*uLOGD:null;return uLOGP=getDocs(query(collection(db,"log"),where("t",">=",a),...u?[where("t","<",u)]:[],orderBy("t"))).then(e=>{uLOGD=t;const s=n(e);return u?uLogLoad(t,!0):s}).catch(s),uLOGP}const uUse=t=>"qty"==t.a&&null!=t.fr&&null!=t.to&&+t.to<+t.fr&&isFinite(+t.fr);function uEKey(t){const e=t.id&&byId(t.id);return(t.n||e&&e.name||"").trim().toLowerCase()+"|"+(t.un||e&&e.unit||"").trim().toLowerCase()}function uFcCalc(){if(uFC.clear(),!uLOG)return;const t=Date.now(),e=t-7776e6,n=new Map;for(const t of uLOG){if(t.t<e||!uUse(t))continue;const s=uEKey(t);let a=n.get(s);a||n.set(s,a={used:0,n:0,first:t.t}),a.used+=+t.fr-+t.to,a.n++,a.first=Math.min(a.first,t.t)}for(const[e,s]of n){if(s.n<2)continue;const n=Math.min(90,Math.max(14,(t-s.first)/864e5));uFC.set(e,{rate:s.used/n,used:uR3(s.used),n:s.n})}"function"==typeof render&&S.rows.length&&rr()}function uFcOf(t){const e=uFC.get(t),n=uOG().get(t);return e&&n&&e.rate>0?{...e,days:n.tot/e.rate,g:n}:null}const uFcS=t=>t>365?"понад рік":t<1?"менше ніж на день":t<14?"≈ "+uDays(Math.round(t)):t<60?"≈ "+Math.round(t/7)+" "+uPl(Math.round(t/7),"тиждень","тижні","тижнів"):"≈ "+Math.round(t/30)+" "+uPl(Math.round(t/30),"місяць","місяці","місяців"),uR2=t=>t>=10?Math.round(t):Math.round(100*t)/100,uRateS=(t,e)=>{const n=7*t.rate;return n>=.1||!n?fq(uR2(n))+" "+(e||"")+" на тиждень":fq(uR2(30*t.rate))+" "+(e||"")+" на місяць"},UGHS=[["01","Вибухові",'<circle cx="12" cy="13.6" r="2.6" fill="#111"/><path d="M12 7v2.4M8.3 8.8l1.5 1.7M15.7 8.8l-1.5 1.7M7.3 13.6h2M14.7 13.6h2M8.6 17.4l1.4-1.3M15.4 17.4L14 16.1" stroke="#111" stroke-width="1.3" stroke-linecap="round"/>'],["02","Легкозаймисті",'<path d="M12 6.4c2.6 2.5 3.6 4.5 3.6 6.7a3.6 3.6 0 0 1-7.2 0c0-1.3.6-2.4 1.4-3.2.1 1 .6 1.7 1.3 2 0-2 .2-3.6.9-5.5z" fill="#111"/><path d="M7.8 17.8h8.4" stroke="#111" stroke-width="1.4"/>'],["03","Окисники",'<circle cx="12" cy="14.8" r="2.7" fill="none" stroke="#111" stroke-width="1.5"/><path d="M12 6.2c1.7 1.6 2.4 3 2.4 4.4a2.4 2.4 0 0 1-4.8 0c0-.9.4-1.6.9-2.1.1.6.4 1 .8 1.2 0-1.2.2-2.3.7-3.5z" fill="#111"/>'],["04","Гази під тиском",'<path d="M8.2 15.2l5.6-5.6a2.1 2.1 0 0 1 3 3l-5.6 5.6a2.1 2.1 0 0 1-3-3z" fill="#111"/><path d="M15.6 8.6l1.4-1.4" stroke="#111" stroke-width="1.6"/>'],["05","Корозійні",'<path d="M7.4 7.8h3.6l-.9 2.6H8.3zM13 7.8h3.6l-.9 2.6h-1.8z" fill="#111"/><path d="M9.2 11.4v2.2M14.8 11.4v2.2" stroke="#111" stroke-width="1.2" stroke-dasharray="1 .8"/><path d="M6.8 16.6h4.4M13 16.6h4.2" stroke="#111" stroke-width="1.8"/>'],["06","Токсичні",'<circle cx="12" cy="10.4" r="3.1" fill="#111"/><rect x="10.4" y="12.4" width="3.2" height="2" rx=".5" fill="#111"/><path d="M8 15.4l8 2.6M16 15.4l-8 2.6" stroke="#111" stroke-width="1.3" stroke-linecap="round"/><circle cx="10.9" cy="10.3" r=".85" fill="#fff"/><circle cx="13.1" cy="10.3" r=".85" fill="#fff"/>'],["07","Подразнення",'<path d="M12 7.4v6.2" stroke="#111" stroke-width="2.3" stroke-linecap="round"/><circle cx="12" cy="16.7" r="1.25" fill="#111"/>'],["08","Небезпека для здоров’я",'<circle cx="12" cy="8.4" r="1.8" fill="#111"/><path d="M8.4 17.6c0-3.2 1.6-6.6 3.6-6.6s3.6 3.4 3.6 6.6z" fill="#111"/><path d="M12 12.4l.6 1.3 1.4.1-1.1.9.4 1.4-1.3-.8-1.3.8.4-1.4-1.1-.9 1.4-.1z" fill="#fff"/>'],["09","Небезпека для довкілля",'<path d="M9.2 6.8l-2.6 5h1.5l-2.1 3.6h6.3l-2.1-3.6h1.5z" fill="#111"/><path d="M12.6 15.6c1.3-1.3 3.1-1.3 4.4 0l.9-.9v2.4l-.9-.7c-1.3 1.3-3.1 1.3-4.4-.8z" fill="#111"/>']],uGhsSvg=(t,e)=>{const n=UGHS.find(e=>e[0]==t);return n?`<svg viewBox="0 0 24 24" width="${e||22}" height="${e||22}" aria-hidden="true"><path d="M12 1.8L22.2 12 12 22.2 1.8 12z" fill="#fff" stroke="#d0201a" stroke-width="2" stroke-linejoin="round"/>${n[2]}</svg>`:""},USTC=["2–8 °C","−20 °C","15–25 °C","Берегти від світла","Сухе місце","Під витяжкою","Окремо від кислот"],uCold=t=>(t.stc||[]).some(t=>/°C/.test(t)&&/2–8|−20|-20/.test(t)),uColdRoom=t=>/холод|мороз|fridge|холодил|морозил/i.test(roomName(t));function uShelfWarn(t,e){const n=S.rows.filter(n=>rm(n)==t&&n.shelf==e),s=[],a=t=>n.filter(e=>(e.ghs||[]).includes(t)),u=a("03"),o=a("02"),i=a("01");u.length&&o.length&&s.push(`Окисник (${u.map(t=>t.name).slice(0,2).join(", ")}) поруч із легкозаймистим (${o.map(t=>t.name).slice(0,2).join(", ")})`),i.length&&o.length&&s.push("Вибухова речовина поруч із легкозаймистою");const l=uColdRoom(t)?[]:n.filter(uCold);return l.length&&s.push(`Потребує холоду, але лежить у «${roomName(t)}»: ${l.map(t=>t.name).slice(0,3).join(", ")}`),s}function uItemWarn(t){const e=[],n=S.rows.filter(e=>e.id!=t.id&&rm(e)==rm(t)&&e.shelf==t.shelf),s=t.ghs||[],a=t=>n.filter(e=>(e.ghs||[]).includes(t));return s.includes("03")&&a("02").length&&e.push("Окисник на одній полиці з легкозаймистим: "+a("02").map(t=>t.name).slice(0,2).join(", ")),s.includes("02")&&a("03").length&&e.push("Легкозаймисте на одній полиці з окисником: "+a("03").map(t=>t.name).slice(0,2).join(", ")),uCold(t)&&!uColdRoom(rm(t))&&e.push(`Потребує холоду (${(t.stc||[]).filter(t=>/°C/.test(t)).join(", ")}), а лежить у «${roomName(rm(t))}»`),e}const uCyc=t=>null!=t.cyc&&""!==t.cyc?+t.cyc:0|(String(t.status||"").match(/цикл\s*(\d+)/i)||[])[1];function uBadges(t){const e=[],n=uFcOf(uKey(t)),s=uOG().get(uKey(t));if(s&&s.min>0&&s.tot<=s.min?e.push(`<span class="uxb bad" title="Загалом ${fq(s.tot)} ${esc(s.unit)} при мінімумі ${fq(s.min)}">Замовити</span>`):n&&n.days<=60&&e.push(`<span class="uxb ${n.days<=14?"bad":"wa"}" title="Прогноз за витратою: ${uRateS(n,s.unit)}">Вистачить ${uFcS(n.days)}</span>`),uIsSorb(t)&&(uCyc(t)||t.cycmax)){const n=uCyc(t),s=+t.cycmax||0;e.push(`<span class="uxb ${s&&n>=s?"bad":s&&n>=.8*s?"wa":"in"}" title="Цикли використання">↻ ${n}${s?"/"+s:""}</span>`)}return(t.ghs||[]).slice(0,4).forEach(t=>e.push(`<span class="uxb gh" title="${esc((UGHS.find(e=>e[0]==t)||[])[1]||"")}">${uGhsSvg(t,18)}</span>`)),uCold(t)&&e.push(`<span class="uxb in" title="${esc((t.stc||[]).join(", "))}">❄ ${esc((t.stc||[]).find(t=>/°C/.test(t))||"")}</span>`),uItemWarn(t).length&&e.push(`<span class="uxb bad" title="${esc(uItemWarn(t).join(". "))}">⚠ Зберігання</span>`),+t.natt>0&&e.push(`<span class="uxb" title="Документи й фото">📎 ${+t.natt}</span>`),e.length?`<div class="uxbg">${e.join("")}</div>`:""}const _uCard=cardRow;cardRow=function(t){let e=_uCard(t);e=e.replace(`<span class="ex ${ex(t)}">${t.exp?"до "+fd(t.exp):""}</span>`,uRelH(t)||'<span class="ex"></span>');const n=uBadges(t);return n&&(e=e.replace('</div></div><span class="stt',`</div>${n}</div><span class="stt`)),e};const _uRow=row;row=function(t){let e=_uRow(t);e=e.replace(`<input data-f="name" list="names" value="${esc(t.name)}"`,`<input data-f="name" list="names" value="${esc(t.name)}" title="${esc(t.name)}"`);const n=uBadges(t);return n&&(e=e.replace('placeholder="Назва" style="min-width:190px"></td>',`placeholder="Назва" style="min-width:190px">${n}</td>`)),t.exp&&(e=e.replace(`<td class="${ex(t)}">${pk(t,"exp",fd(t.exp))}</td>`,`<td class="${ex(t)}">${pk(t,"exp",fd(t.exp))}<small class="uxrx">${uRelT(t)}</small></td>`)),RO||(e=e.replace('<td class="act">',`<td class="act"><button data-uxc="${t.id}" title="Картка позиції: мінімум, безпека, документи, етикетка">▤</button>`)),e};const _uGExp=gExp;gExp=function(t){const e=_uGExp(t),n=t.map(t=>t.exp).filter(Boolean).sort()[0];return!n||t.some(t=>"bad"==ex(t))?e:e.replace("найближче до "+fd(n),"найближчий "+uRelT({exp:n}))};let uSort=uLS.g("sklad-srt","");const USORT=[["","За місцем"],["name","За назвою"],["exp","За терміном"],["qty","За кількістю"],["new","Нещодавно додані"]],_uSec=secCmp;function uSetSort(t){uSort=t||"",uLS.s("sklad-srt",uSort);const e=$("#uxsrt");e&&(e.value=uSort),render()}secCmp=function(t,e){if("name"==uSort)return(t.name||"").localeCompare(e.name||"","uk",{numeric:!0})||_uSec(t,e);if("exp"==uSort)return(t.exp||"9999")<(e.exp||"9999")?-1:(t.exp||"9999")>(e.exp||"9999")?1:_uSec(t,e);if("qty"==uSort){const n=uNum(t.qty),s=uNum(e.qty);return(null==n?1e15:n)-(null==s?1e15:s)||_uSec(t,e)}return"new"==uSort?(e.ord||0)-(t.ord||0):_uSec(t,e)},(()=>{const t=$("#fs");t&&t.insertAdjacentHTML("afterend",`<select id="uxsrt" aria-label="Сортування" title="Сортування всередині полиці">${USORT.map(([t,e])=>`<option value="${t}">${t?"↕ "+e:"↕ За місцем"}</option>`).join("")}</select>`);const e=$("#uxsrt");e&&(e.value=uSort,e.addEventListener("change",()=>uSetSort(e.value)));const n=$("#st");n&&n.insertAdjacentHTML("beforebegin",'<div class="uxsv" id="uxsv" aria-label="Збережені фільтри"></div>');const s=$("#actn");s&&s.insertAdjacentHTML("beforebegin",'<div id="uxat" hidden></div>');const a=$("#ex");a&&a.insertAdjacentHTML("afterend",'<button class="btn" id="uxtl" aria-haspopup="true">Інструменти ▾</button>');const u=document.createElement("style");u.textContent=":root[data-ro] #uxtl,:root[data-ro] #uxsrt+.x{display:none!important}",document.head.append(u)})();let uSV=uLS.g("sklad-svf",[]),uSVed=!1;const uFAct=()=>!!(F.q||F.t||F.s||F.e||uSort);function uSvR(){const t=$("#uxsv");if(!t)return;let e=uSV.map((t,e)=>`<button type="button" class="afp" data-uxsva="${e}" title="Застосувати збережений фільтр">★ ${esc(t.n)} <i data-uxsvd="${e}" role="button" aria-label="Видалити збережений фільтр">✕</i></button>`).join("");uSVed?e+=`<form id="uxsvf"><input id="uxsvn" maxlength="40" placeholder="Назва фільтра" aria-label="Назва фільтра" value="${esc(uSvAuto())}"><button class="btn p" style="min-height:32px;padding:0 12px">Зберегти</button><button type="button" class="btn" data-uxsvc style="min-height:32px;padding:0 12px">✕</button></form>`:uFAct()&&!RO&&(e+='<button type="button" class="afp sv" data-uxsvs>☆ Зберегти фільтр</button>'),t.innerHTML=e}function uSvAuto(){return[F.q&&"«"+F.q+"»",F.t,F.s,F.e&&(EXN[F.e]||F.e),uSort&&(USORT.find(t=>t[0]==uSort)||[])[1]].filter(Boolean).join(" · ").slice(0,40)}function uSvApply(t){F.q=t.q||"",F.t=t.t||"",F.s=t.s||"",F.e=t.e||"",$("#q").value=F.q,uSort=t.srt||"",uLS.s("sklad-srt",uSort),$("#uxsrt")&&($("#uxsrt").value=uSort),syncSel(),t.sc&&t.sc!=SC?setSC(t.sc):render(),toast("Фільтр «"+t.n+"» застосовано")}let uAtH="",uAtCl=uLS.g("sklad-atcl",!1);function uAttn(){const t=$("#uxat");if(!t)return;if(RO||!S.rows.length)return void(t.hidden=!0);const e=[],n=$("#actn"),s=$("#reqn");n&&!n.hidden&&e.push(["",(n.querySelector("span")||n).textContent.trim(),"Переглянути","act"]),s&&!s.hidden&&e.push(["in",(s.querySelector("span")||s).textContent.trim(),"Переглянути","req"]);const a=S.rows.filter(t=>"bad"==ex(t)).length;a&&e.push(["bad",`Прострочено: ${a} ${uPl(a,"позиція","позиції","позицій")}`,"Показати","bad"]);const u=uNeed().length;u&&e.push(["bad",`Нижче мінімуму: ${u} ${uPl(u,"позиція","позиції","позицій")} — час замовити`,"Що замовити","ord"]);const o=[...uFC.keys()].map(uFcOf).filter(t=>t&&t.days<=14&&!(t.g.min>0&&t.g.tot<=t.g.min)).length;o&&e.push(["",`За прогнозом закінчиться протягом 2 тижнів: ${o}`,"Переглянути","ord"]);const i=[];for(const t of S.rooms)for(const e of t.shelves||[])i.push(...uShelfWarn(t.id,e));i.length&&e.push(["bad",`Умови зберігання: ${i.length} ${uPl(i.length,"попередження","попередження","попереджень")}`,"Деталі","stor"]);const l=S.rows.filter(t=>uIsSorb(t)&&+t.cycmax>0&&uCyc(t)>=+t.cycmax).length;l&&e.push(["",`Сорбент вичерпав ліміт циклів: ${l}`,"Показати","cyc"]);const r=e.length?`<button type="button" class="uxah" data-uxatt aria-expanded="${!uAtCl}">⚠ Потребує уваги <i>${e.length}</i><span class="uxcv">▾</span></button><div class="uxal">${e.map(([t,e,n,s])=>`<div class="uxar"><span class="d ${t}"></span><span class="t">${esc(e)}</span><button type="button" class="btn" data-uxat="${s}">${n}</button></div>`).join("")}</div>`:"";r!=uAtH&&(uAtH=r,t.innerHTML=r,t.hidden=!e.length,t.classList.toggle("cl",uAtCl))}setInterval(uAttn,1500);const _uRender=render;render=function(){uOGC=null,_uRender(),document.querySelectorAll("#tb tr.sh").forEach(t=>{const e=uShelfWarn(t.dataset.rm,t.dataset.sh),n=t.querySelector(".shh .mut");e.length&&n&&n.insertAdjacentHTML("afterend",`<span class="uxsw" title="${esc(e.join(". "))}" tabindex="0">⚠<span> ${1==e.length?"Несумісне зберігання":e.length+" попередження"}</span></span>`)}),uSvR(),uAtH="",uAttn()};const _uStats=stats;stats=function(){if(_uStats(),RO)return;const t=uNeed().length,e=$("#st");t&&e&&e.insertAdjacentHTML("beforeend",`<button class="chip bad" data-uxo="ord" title="Позиції нижче мінімального залишку">Що замовити <b>${t}</b></button>`)};const _uFs=fsRender;fsRender=function(){_uFs();const t=FSW.querySelector(".fok");if(!t)return;t.insertAdjacentHTML("beforebegin",`<div class="fg"><span>Сортування на полиці</span><div class="fr">${USORT.map(([t,e])=>`<button type="button" class="fc${uSort==t?" on":""}" data-uxsrt="${t}" aria-pressed="${uSort==t}">${e}</button>`).join("")}</div></div>`+(uSV.length?`<div class="fg"><span>Збережені фільтри</span><div class="fr">${uSV.map((t,e)=>`<button type="button" class="fc" data-uxsva="${e}">★ ${esc(t.n)}</button>`).join("")}</div></div>`:""));const e=FSW.querySelector('[data-fk="e"][data-fv="dup"]');e&&!FSW.querySelector('[data-fv="low"]')&&e.insertAdjacentHTML("beforebegin",`<button type="button" class="fc soon${"low"==F.e?" on":""}" data-fk="e" data-fv="low" aria-pressed="${"low"==F.e}">Низький залишок <b>${fcnt("e","low")}</b></button>`)};const uGI=gmI,_uGm=gmRows;gmRows=function(){const t=_uGm();if(!RO){const e=t.findIndex(t=>"ex"==t[0])+1||t.length,n=uNeed().length;t.splice(e,0,["xord","Що замовити",n?`Нижче мінімуму: ${n}`:"Мінімальні залишки й список закупівлі",uGI('<path d="M5 6h15l-1.6 8H7z"/><path d="M5 6L4 3H2M8 19.5h.01M17 19.5h.01"/>')],["xan","Аналітика","Витрата по місяцях, топ позицій",uGI('<path d="M5 20V10M12 20V4M19 20v-7"/>')],["xlab","Етикетки з QR","Друк для позиції, полиці чи вибірки",uGI('<rect x="4" y="4" width="6" height="6" rx="1"/><rect x="14" y="4" width="6" height="6" rx="1"/><rect x="4" y="14" width="6" height="6" rx="1"/><path d="M14 14h2v2M20 14v6h-6"/>')],["xinv","Інвентаризація","Звіт розбіжностей облік / факт",uGI('<path d="M9 5h10M9 12h10M9 19h10"/><path d="M4 5l1 1 2-2M4 12l1 1 2-2M4 19l1 1 2-2"/>')])}if(isM()){if(!RO){const e=$("#stp");t.push(["xstep","Крок кнопок −/+",e&&e.selectedOptions[0]?e.selectedOptions[0].textContent+" · натисніть, щоб змінити":"",uGI('<path d="M5 12h14M12 5v14"/>')]),t.push(["xpadd","Додати полицю","Нова полиця в цій кімнаті",uGI('<path d="M4 7h16M4 17h16M12 9v6M9 12h6"/>')]),t.push(["xtga",($("#tga")||{}).textContent||"Згорнути все","Усі полиці кімнати",uGI('<path d="M7 9l5 5 5-5"/>')])}t.push(["xout","Вийти","Завершити сеанс на цьому пристрої",uGI('<path d="M15 4h3a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-3M10 16l4-4-4-4M14 12H4"/>')])}return t},GM.addEventListener("click",t=>{const e=t.target.closest("[data-gm]");if(!e||!/^x/.test(e.dataset.gm))return;t.stopImmediatePropagation();const n=e.dataset.gm;if("xstep"==n){const t=$("#stp"),n=[...t.options],s=n.findIndex(e=>e.value==t.value);t.value=n[(s+1)%n.length].value,t.dispatchEvent(new Event("change",{bubbles:!0}));const a=e.querySelector(".mut");return void(a&&(a.textContent=t.selectedOptions[0].textContent+" · натисніть, щоб змінити"))}gmClose(()=>({xord:uOrder,xan:uAn,xlab:()=>uLab({}),xinv:uInv,xpadd:()=>$("#padd").click(),xtga:()=>$("#tga").click(),xout:()=>$("#out").click()}[n]()))},!0);const _uShM=shMenu;function uTools(t){const e=uNeed().length;P.innerHTML=`<div class="exm">${[["ord","Що замовити",e?`Нижче мінімуму: ${e} · список закупівлі, Excel, лист`:"Мінімальні залишки й список закупівлі"],["an","Аналітика","Витрата по місяцях, топ позицій і людей"],["lab","Етикетки з QR","Друк для позиції, полиці або вибірки"],["inv","Інвентаризація","Звіт розбіжностей облік / факт"]].map(([t,e,n])=>`<button class="po exb" data-uxo="${t}"><b>${e}</b><span>${n}</span></button>`).join("")}</div>`,P.hidden=!1,pcb=null,placeP(t)}shMenu=function(t){_uShM(t);const e=P.querySelector(".shq");e&&!RO&&(e.insertAdjacentHTML("afterbegin",`<button class="po" data-uxlsh="${esc(t.dataset.rm||CR)}|${esc(t.dataset.shm)}">🏷 Надрукувати етикетки з QR для полиці</button>`),placeP(t))};let uMod=null;function uModal(t,e,n){uMod||(uMod=document.createElement("div"),uMod.id="uxm",uMod.hidden=!0,document.body.append(uMod),uMod.addEventListener("click",t=>{(t.target===uMod||t.target.closest("[data-uxx]"))&&uClose()}),addEventListener("keydown",t=>{"Escape"==t.key&&uMod&&!uMod.hidden&&(t.stopPropagation(),uClose())},!0));try{cl(),gmClose()}catch(t){}const s=!uMod.hidden,a=s&&uMod.querySelector(".uxdc")?uMod.querySelector(".uxdc").scrollTop:0;return uMod.innerHTML=`<div class="uxd" role="dialog" aria-modal="true" aria-label="${esc(t)}"${n?' style="max-width:1000px"':""}><div class="uxdh"><b>${t}</b><button type="button" class="btn" data-uxx>Закрити</button></div><div class="uxdc">${e}</div></div>`,uMod.hidden=!1,s&&(uMod.querySelector(".uxdc").scrollTop=a),uMod}function uClose(){uMod&&(uMod.hidden=!0,uMod.innerHTML="",uMod.dataset.k="")}const uOrdQ={};function uOrdList(){const t=[...uOG().values()],e=[];for(const n of t){const t=uFcOf(n.k),s=n.min>0&&n.tot<=n.min,a=!s&&t&&t.days<=21;if(!(s||a||n.min>0))continue;const u=s?uR3(Math.max(2*n.min-n.tot,n.min)):a?uR3(Math.max(30*t.rate-n.tot,14*t.rate)):0;e.push({g:n,f:t,need:s,risk:a,sug:null!=uOrdQ[n.k]?uOrdQ[n.k]:Math.ceil(100*u)/100})}return e.sort((t,e)=>e.need-t.need||e.risk-t.risk||t.g.name.localeCompare(e.g.name,"uk"))}function uOrder(){uLOG||uLogLoad(120).then(()=>{uMod&&"ord"==uMod.dataset.k&&uOrder()});const t=uOrdList(),e=t.filter(t=>t.need||t.risk),n=[...uOG().values()].sort((t,e)=>t.name.localeCompare(e.name,"uk")),s=t=>`<tr><td><b>${esc(t.g.name)}</b><div class="mut" style="font-size:12px">${esc(t.g.type)} · ${t.g.rows.length} поз.</div></td><td class="n" data-l="Є">${fq(t.g.tot)||0} ${esc(t.g.unit)}</td><td class="n" data-l="Мінімум">${t.g.min?fq(t.g.min)+" "+esc(t.g.unit):"—"}</td><td class="n" data-l="Вистачить">${t.f?uFcS(t.f.days):"—"}</td><td class="n" data-l="${t.need||t.risk?"Замовити":""}">${t.need||t.risk?`<input data-uxoq="${esc(t.g.k)}" inputmode="decimal" value="${fq(t.sug)}" aria-label="Замовити"> ${esc(t.g.unit)}`:""}</td><td>${t.need?'<span class="uxst bad">Нижче мінімуму</span>':t.risk?'<span class="uxst wa">Скоро закінчиться</span>':'<span class="uxst ok">Достатньо</span>'}</td></tr>`;uModal("Що замовити",`<p class="mut">Програма порівнює загальний залишок кожної позиції (усі кімнати й полиці разом) з мінімумом, який ви задаєте, і з прогнозом витрати за журналом.</p>\n${e.length?`<div class="uxcd"><table class="uxt rsp"><thead><tr><th>Позиція</th><th>Є</th><th>Мінімум</th><th>Вистачить</th><th>Замовити</th><th>Стан</th></tr></thead><tbody>${e.map(s).join("")}</tbody></table></div>\n<div class="uxrow"><button class="btn p" data-uxox="xl">Excel</button><button class="btn" data-uxox="cp">Скопіювати список</button><button class="btn" data-uxox="ml">Лист постачальнику</button></div>`:'<div class="uxe">Зараз нічого замовляти не потрібно ✓</div>'}\n${t.filter(t=>!t.need&&!t.risk).length?`<details class="uxtv"><summary>Позиції з мінімумом, яких поки достатньо (${t.filter(t=>!t.need&&!t.risk).length})</summary><div class="uxcd" style="margin-top:8px"><table class="uxt rsp"><tbody>${t.filter(t=>!t.need&&!t.risk).map(s).join("")}</tbody></table></div></details>`:""}\n<h3>Мінімальні залишки</h3><p class="mut">Задайте мінімум для позицій, які не можна допускати до нуля. Коли загальний залишок опуститься до мінімуму, позиція з’явиться в цьому списку, у блоці «Потребує уваги» і на картці.</p>\n<input type="search" id="uxomf" placeholder="Знайти позицію…" aria-label="Знайти позицію" style="min-height:40px;border-radius:12px;border:1px solid var(--line);background:var(--card);color:var(--ink);padding:0 12px;font:inherit">\n<div class="uxcd"><table class="uxt" id="uxomt"><thead><tr><th>Позиція</th><th style="text-align:right">Зараз</th><th style="text-align:right">Мінімум</th></tr></thead><tbody>${n.map(t=>`<tr data-uxn="${esc(t.name.toLowerCase())}"><td>${esc(t.name)}<div class="mut" style="font-size:12px">${esc(t.type)}</div></td><td class="n">${fq(t.tot)||0} ${esc(t.unit)}</td><td class="n"><input data-uxming="${esc(t.k)}" inputmode="decimal" value="${t.min?fq(t.min):""}" placeholder="—" aria-label="Мінімум для ${esc(t.name)}"${RO?" readonly":""}> ${esc(t.unit)}</td></tr>`).join("")}</tbody></table></div>`).dataset.k="ord"}function uOrdText(){return uOrdList().filter(t=>t.need||t.risk).map((t,e)=>`${e+1}. ${t.g.name} — ${fq(t.sug)} ${t.g.unit} (зараз ${fq(t.g.tot)||0} ${t.g.unit}${t.g.min?", мінімум "+fq(t.g.min):""})`).join("\n")}function uMail(t,e){location.href=`mailto:?subject=${encodeURIComponent(t)}&body=${encodeURIComponent(e)}`}async function uCopy(t,e){try{await navigator.clipboard.writeText(t),toast(e||"Скопійовано")}catch(t){toast("Не вдалося скопіювати автоматично")}}function uOrdXl(){const t=uOrdList().filter(t=>t.need||t.risk),e=[{s:1,c:["Що замовити"]},{s:6,c:[`Сформовано ${nowS()} · ${t.length} поз.`]},null,{s:2,c:["№","Позиція","Тип","Є зараз","Мінімум","Вистачить (прогноз)","Замовити","Од.","Стан"]}];t.forEach((t,n)=>e.push({s:t.need?4:5,c:[n+1,t.g.name,t.g.type,t.g.tot,t.g.min||"",t.f?uFcS(t.f.days):"",t.sug,t.g.unit,t.need?"Нижче мінімуму":"Скоро закінчиться"]})),saveBlob(XL.book([{name:"Замовлення",rows:e,cols:[5,36,16,10,10,18,10,6,18],freeze:4}]),`zamovlennya-${dayS()}.xlsx`)}function uQr(t,e){const n=qrcode(0,"M");n.addData(t),n.make();const s=n.getModuleCount();let a="";for(let t=0;t<s;t++)for(let e=0;e<s;e++)n.isDark(t,e)&&(a+=`M${e} ${t}h1v1h-1z`);return`<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 ${s+4} ${s+4}" width="${e||76}" height="${e||76}" shape-rendering="crispEdges"><rect x="-2" y="-2" width="${s+4}" height="${s+4}" fill="#fff"/><path d="${a}" fill="#000"/></svg>`}let uLB={src:"",id:"",sh:"",big:!1};function uLabIds(){const t=uLB.src;if("item"==t)return[uLB.id].filter(byId);if("shelf"==t){const[t,e]=uLB.sh.split("|");return S.rows.filter(n=>rm(n)==t&&n.shelf==e).sort(secCmp).map(t=>t.id)}return"nobc"==t?S.rows.filter(t=>vis(t)&&!t.bc).map(t=>t.id):S.rows.filter(vis).map(t=>t.id)}const uLabH=t=>`<div class="uxl">${uQr("shelfy:item:"+t.id)}<div><b>${esc(t.name)||"Без назви"}</b>${t.lot?`<span>Серія: ${esc(t.lot)}</span>`:""}${t.exp?`<span>Зберігати до: ${fd(t.exp)}</span>`:""}<span>${esc(roomName(rm(t)))} · ${esc(loc(t))}</span>${(t.ghs||[]).length?`<span>${(t.ghs||[]).map(t=>uGhsSvg(t,16)).join("")}</span>`:""}</div></div>`;function uLab(t){t.id?(uLB.src="item",uLB.id=t.id):t.sh?(uLB.src="shelf",uLB.sh=t.sh):uLB.src&&!t.reset||(uLB.src="vis");const e=uLabIds().map(byId).filter(Boolean),n=S.rows.filter(t=>vis(t)&&!t.bc).length,s=uLB.sh?shL(uLB.sh.split("|")[1]):"",a=(t,e,n)=>`<button type="button" class="${uLB.src==t?"on":""}" data-uxls="${t}"${n?" disabled":""}>${e}</button>`;uModal("Етикетки з QR-кодом",`<p class="mut">Наклейте етикетку на тару без заводського коду. Сканер Shelfff одразу відкриє цю позицію, навіть без інтернету. Друк на звичайному аркуші A4 або на самоклейному папері.</p>\n<div class="uxrow"><span class="uxseg" role="group" aria-label="Що друкувати">${uLB.id&&byId(uLB.id)?a("item","Ця позиція"):""}${uLB.sh?a("shelf",esc(s)):""}${a("vis",`На екрані (${S.rows.filter(vis).length})`)}${a("nobc",`Без штрихкоду (${n})`)}</span>\n<span class="uxseg" role="group" aria-label="Розмір"><button type="button" class="${uLB.big?"":"on"}" data-uxlz="0">Малі · 24 на аркуш</button><button type="button" class="${uLB.big?"on":""}" data-uxlz="1">Великі · 10</button></span></div>\n${e.length?`<div class="uxlg">${e.slice(0,12).map(uLabH).join("")}</div>${e.length>12?`<p class="mut">…і ще ${e.length-12} у файлі для друку</p>`:""}<div class="uxrow"><button class="btn p" data-uxlp>Друкувати ${e.length} ${uPl(e.length,"етикетку","етикетки","етикеток")}</button></div>`:'<div class="uxe">Немає позицій для друку</div>'}`).dataset.k="lab"}function uLabPrint(){const t=uLabIds().map(byId).filter(Boolean),e=uLB.big;uPrint(`<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>Етикетки Shelfff</title><style>@page{size:A4;margin:8mm}body{margin:0;font:${e?12:9}px/1.3 Arial,sans-serif;color:#000}.g{display:grid;grid-template-columns:repeat(${e?2:3},1fr)}.l{height:${e?55:35}mm;border:.2mm dashed #aaa;display:grid;grid-template-columns:${e?45:29}mm 1fr;gap:2mm;align-items:center;padding:2mm;box-sizing:border-box;page-break-inside:avoid;overflow:hidden}.l svg{width:100%;height:auto}.l b{font-size:${e?15:11}px;display:block;margin-bottom:1mm}.l span{display:block}.l .gh svg{width:${e?7:5}mm;height:${e?7:5}mm;margin-right:.5mm}</style></head><body><div class="g">${t.map(t=>`<div class="l">${uQr("shelfy:item:"+t.id,200)}<div><b>${esc(t.name)||"Без назви"}</b>${t.lot?`<span>Серія: ${esc(t.lot)}</span>`:""}${t.exp?`<span>До: ${fd(t.exp)}</span>`:""}<span>${esc(roomName(rm(t)))} · ${esc(loc(t))}</span>${(t.ghs||[]).length?`<span class="gh">${(t.ghs||[]).map(t=>uGhsSvg(t)).join("")}</span>`:""}</div></div>`).join("")}</div></body></html>`)}function uPrint(t){const e=document.createElement("iframe");e.style.cssText="position:fixed;right:0;bottom:0;width:0;height:0;border:0",document.body.append(e);const n=e.contentDocument;n.open(),n.write(t),n.close(),setTimeout(()=>{try{e.contentWindow.focus(),e.contentWindow.print()}catch(t){toast("Друк недоступний у цьому браузері")}setTimeout(()=>e.remove(),6e4)},300)}let uINVD=uLS.g("sklad-invd",{});const uSvD=()=>uLS.s("sklad-invd",uINVD),_uIM=invMark;invMark=function(t,e){const n=byId(t);if(n){const s=null==n.qty||""===n.qty?null:+n.qty;uINVD[t]={sys:s,fact:null==e?s:e,t:Date.now(),u:uMe()},uSvD()}return _uIM(t,e)};const _uIS=invSum;invSum=function(){_uIS();const t=$("#scp .sco"),e=S.rows.filter(t=>rm(t)==CR&&uINVD[t.id]&&uINVD[t.id].sys!==uINVD[t.id].fact).length;t&&t.insertAdjacentHTML("afterbegin",`<button class="btn p" data-uxo="inv">Звіт розбіжностей${e?" ("+e+")":""}</button>`)},$("#scn").addEventListener("click",t=>{if(t.target.closest("[data-invreset]")&&(uINVD={},uSvD()),t.target.closest('[data-uxo="inv"]')){t.stopPropagation();try{closeScan()}catch(t){$("#scn").hidden=!0;try{stopScan()}catch(t){}}uInv()}},!0);let uInvRst=!1;function uInv(){const t=S.rows.filter(t=>rm(t)==CR).sort((t,e)=>String(t.shelf).localeCompare(String(e.shelf),"uk",{numeric:!0})||secCmp(t,e)),e=t.filter(t=>INV[t.id]),n=t.filter(t=>!INV[t.id]),s=e.filter(t=>uINVD[t.id]&&uINVD[t.id].sys!==uINVD[t.id].fact),a=t.length?Math.round(e.length/t.length*100):0;uModal("Інвентаризація: "+esc(roomName(CR)),`<div class="uxk"><div><b>${a}%</b><span>Пораховано ${e.length} з ${t.length}</span></div><div><b>${s.length}</b><span>Розбіжностей облік / факт</span></div><div><b>${n.length}</b><span>Ще не пораховано</span></div></div>\n<div class="uxcy"><span class="tr"><i style="width:${a}%"></i></span></div>\n<div class="uxrow"><button class="btn p" data-uxis>Рахувати сканером</button><button class="btn" data-uxix>Excel-звіт</button><button class="btn" data-uxip>Бланк для друку</button><button class="btn${uInvRst?" d":""}" data-uxir>${uInvRst?"Точно почати заново?":"Почати заново"}</button></div>\n<h3>Розбіжності</h3>${s.length?`<div class="uxcd"><table class="uxt rsp"><thead><tr><th>Позиція</th><th style="text-align:right">За обліком</th><th style="text-align:right">Фактично</th><th style="text-align:right">Різниця</th></tr></thead><tbody>${s.map(t=>{const e=uINVD[t.id],n=uR3((e.fact||0)-(e.sys||0));return`<tr><td><b>${esc(t.name)||"Без назви"}</b><div class="mut" style="font-size:12px">${esc(loc(t))}${t.lot?" · серія "+esc(t.lot):""} · ${esc(uWho(e.u))}</div></td><td class="n" data-l="За обліком">${null==e.sys?"н/в":fq(e.sys)} ${esc(t.unit||"")}</td><td class="n" data-l="Фактично">${null==e.fact?"н/в":fq(e.fact)} ${esc(t.unit||"")}</td><td class="n" data-l="Різниця"><span class="uxst ${n<0?"bad":"wa"}">${n>0?"+":""}${fq(n)}</span></td></tr>`}).join("")}</tbody></table></div><p class="mut">Фактична кількість уже записана в облік, а стара — у журналі змін.</p>`:`<div class="uxe">${e.length?"Розбіжностей немає ✓":"Відскануйте позиції в режимі «Інвентаризація» або позначте їх у списку нижче"}</div>`}\n<h3>Не пораховано (${n.length})</h3>${n.length?`<div class="uxcd"><table class="uxt"><tbody>${n.slice(0,80).map(t=>`<tr><td><b>${esc(t.name)||"Без назви"}</b><div class="mut" style="font-size:12px">${esc(loc(t))} · за обліком ${fq(t.qty)||"н/в"} ${esc(t.unit||"")}</div></td><td class="n"><input data-uxiq="${t.id}" inputmode="decimal" placeholder="факт" aria-label="Фактична кількість"> <button class="btn" data-uxiok="${t.id}" style="min-height:34px;padding:0 10px" title="Кількість збігається з обліком">✓</button></td></tr>`).join("")}</tbody></table></div>${n.length>80?`<p class="mut">…і ще ${n.length-80}</p>`:""}`:'<div class="uxe">Усе пораховано ✓</div>'}`).dataset.k="inv"}function uInvSet(t,e){const n=byId(t);if(!n)return;const s=null==n.qty||""===n.qty?null:+n.qty;uINVD[t]={sys:s,fact:null==e?s:e,t:Date.now(),u:uMe()},null!=e&&e!==s&&(W(setDoc(rc(t),{qty:e},{merge:!0})),LL=null,lg("qty",n,{f:"qty",fr:null==s?0:s,to:e,un:n.unit||"",inv:1})),INV[t]=Date.now(),svS(),uSvD()}function uInvXl(){const t=S.rows.filter(t=>rm(t)==CR),e=[{s:1,c:["Інвентаризація: "+roomName(CR)]},{s:6,c:[`Сформовано ${nowS()} · пораховано ${t.filter(t=>INV[t.id]).length} з ${t.length}`]},null,{s:2,c:["Місце","Назва","Серія","За обліком","Фактично","Різниця","Од.","Хто рахував","Стан"]}];for(const n of t){const t=uINVD[n.id],s=INV[n.id],a=t?uR3((t.fact||0)-(t.sys||0)):"";e.push({s:s?a?4:3:5,c:[loc(n),n.name,n.lot,t?t.sys:n.qty,t?t.fact:"",t?a:"",n.unit,t?uWho(t.u):"",s?a?"Розбіжність":"Збігається":"Не пораховано"]})}saveBlob(XL.book([{name:"Інвентаризація",rows:e,cols:[8,34,12,11,11,10,6,14,16],freeze:4}]),`inventaryzatsiya-${dayS()}.xlsx`)}const uFiles=new Map,UFK=["Сертифікат (CoA)","Паспорт безпеки (SDS)","Фото","Інструкція","Інше"];function uFilesLoad(t,e){uFiles.has(t)&&!e||(uFiles.set(t,null),getDocs(query(collection(db,"files"),where("rid","==",t))).then(e=>{uFiles.set(t,e.docs.map(t=>({...t.data(),fid:t.id})).sort((t,e)=>t.t-e.t)),uFilesR(t)}).catch(e=>{console.error(e),uFiles.set(t,[]),uFilesR(t)}))}function uFilesH(t){const e=uFiles.get(t);return null==e?'<span class="mut">Завантаження…</span>':e.length?e.map(e=>`<div class="uxf"><span class="th"${/^image\//.test(e.type)?` style="background-image:url('${uSD(e.data)}')"`:""}>${/^image\//.test(e.type)?"":"PDF"}</span><button type="button" class="o" data-uxfo="${esc(e.fid)}" data-rid="${esc(t)}"><b>${esc(e.name)}</b><span>${esc(e.k||"")} · ${Math.max(1,Math.round((e.size||0)/1024))} КБ · ${esc(uWho(e.u))} · ${new Date(e.t).toLocaleDateString("uk-UA")}</span></button>${RO?"":`<button type="button" class="x" data-uxfd="${esc(e.fid)}" data-rid="${esc(t)}" aria-label="Видалити файл" title="Видалити">✕</button>`}</div>`).join(""):`<span class="mut">${RO?"Документів немає":"Ще немає. Додайте сертифікат аналізу, паспорт безпеки чи фото етикетки."}</span>`}function uFilesR(t){const e=SH.querySelector(`.uxfl[data-rid="${t}"]`);e&&(e.innerHTML=uFilesH(t))}const uFI=document.createElement("input");uFI.type="file",uFI.accept="image/*,application/pdf",uFI.hidden=!0,document.body.append(uFI);let uFRid="",uFKind=UFK[0];function uImgSmall(t){return new Promise((e,n)=>{const s=URL.createObjectURL(t),a=new Image;a.onload=()=>{const t=Math.min(1,1280/Math.max(a.width,a.height)),n=document.createElement("canvas");n.width=Math.round(a.width*t),n.height=Math.round(a.height*t),n.getContext("2d").drawImage(a,0,0,n.width,n.height),URL.revokeObjectURL(s),e(n.toDataURL("image/jpeg",.8))},a.onerror=()=>{URL.revokeObjectURL(s),n(new Error("img"))},a.src=s})}function uFileOpen(t,e){const n=(uFiles.get(t)||[]).find(t=>t.fid==e);if(!n)return;if(/^image\//.test(n.type))return void uModal(esc(n.name),`<img class="uxpv" src="${uSD(n.data)}" alt="${esc(n.name)}"><div class="uxrow"><button class="btn" data-uxfdl="${esc(e)}" data-rid="${esc(t)}">Завантажити</button></div>`);const s=uDataBlob(n.data);window.open(URL.createObjectURL(s),"_blank")||saveBlob(s,n.name)}function uSD(t){return/^data:(image\/(jpeg|png)|application\/pdf);base64,[A-Za-z0-9+\/=]+$/.test(t||"")?t:""}function uDataBlob(t){const[e,n]=String(t||"").split(","),s0=(e.match(/data:([^;]+)/)||[])[1],s=/^(image\/(jpeg|png)|application\/pdf)$/.test(s0)?s0:"application/octet-stream",a=atob(n),u=new Uint8Array(a.length);for(let t=0;t<a.length;t++)u[t]=a.charCodeAt(t);return new Blob([u],{type:s})}uFI.addEventListener("change",async()=>{const t=uFI.files&&uFI.files[0],e=uFRid;if(uFI.value="",!t||!e)return;const n=byId(e);if(!n)return;let s,a=t.type,u=t.size;try{if(/^image\//.test(a))s=await uImgSmall(t),a="image/jpeg",u=Math.round(.75*s.length);else{if("application/pdf"!=a)return void toast("Підтримуються фото й PDF");if(t.size>716800)return void toast("PDF завеликий: до 700 КБ. Стисніть файл або сфотографуйте сторінку");s=await new Promise((e,n)=>{const s=new FileReader;s.onload=()=>e(s.result),s.onerror=n,s.readAsDataURL(t)})}}catch(t){return void toast("Не вдалося прочитати файл")}const o=nid(),i=/^image\//.test(a)&&uFKind==UFK[0]?"Фото":uFKind,l={rid:e,name:t.name.slice(0,80),type:a,size:u,data:s,k:i,t:Date.now(),u:uMe()},r=uFiles.get(e)||[];r.push({...l,fid:o}),uFiles.set(e,r),uFilesR(e),W(setDoc(doc(db,"files",o),l)),W(setDoc(rc(e),{natt:increment(1)},{merge:!0})),lg("edit",n,{f:"file",fr:"",to:l.name,un:""}),toast("Файл додано: "+l.name)});const _uFS=fillSheet;function uSheet(){const t=SH.dataset.open;if(!t||SH.hidden)return;const e=byId(t),n=SH.querySelector(".sp");if(!e||!n||n.querySelector(".uxs"))return;const s=uOG().get(uKey(e)),a=uFcOf(uKey(e)),u=esc(e.unit||""),o=uItemWarn(e),i=e.ghs||[],l=e.stc||[],r=t=>t?i.length?`<div class="uxgh">${i.map(t=>`<button type="button" class="on" disabled>${uGhsSvg(t,34)}${esc((UGHS.find(e=>e[0]==t)||[])[1])}</button>`).join("")}</div>`:"":`<div class="uxgh" role="group" aria-label="Піктограми небезпеки GHS">${UGHS.map(([t,e])=>`<button type="button" class="${i.includes(t)?"on":""}" data-uxgh="${t}" aria-pressed="${i.includes(t)}" title="GHS${t}: ${esc(e)}">${uGhsSvg(t,34)}${esc(e)}</button>`).join("")}</div>`,d=t=>t?l.length?`<div class="uxcc">${l.map(t=>`<button type="button" class="on" disabled>${esc(t)}</button>`).join("")}</div>`:"":`<div class="uxcc" role="group" aria-label="Умови зберігання">${USTC.map(t=>`<button type="button" class="${l.includes(t)?"on":""}" data-uxst="${esc(t)}" aria-pressed="${l.includes(t)}">${esc(t)}</button>`).join("")}</div>`,c=`<div class="uxs"><b>📎 Документи й фото</b><div class="uxfl" data-rid="${esc(t)}">${uFilesH(t)}</div>${RO?"":`<div class="uxup"><select id="uxfk" aria-label="Тип документа">${UFK.map(t=>`<option${t==uFKind?" selected":""}>${t}</option>`).join("")}</select><button type="button" class="btn" data-uxfa="${esc(t)}">+ Додати файл</button></div><span class="mut">Фото стискаються автоматично, PDF до 700 КБ.</span>`}</div>`;if(RO){const e=n.querySelector(".gvi")||n.lastElementChild,s=i.length||l.length||o.length?`<div class="uxs"><b>⚠ Безпека й зберігання</b>${r(1)}${d(1)}${o.map(t=>`<div class="uxwn">${esc(t)}</div>`).join("")}</div>`:"";return e.insertAdjacentHTML("afterend",s+c),void uFilesLoad(t)}const p=uCyc(e),h=+e.cycmax||0,m=(e.cych||[]).slice(-5).reverse(),f=uIsSorb(e)?`<div class="uxs"><b>↻ Цикли використання</b><div class="uxcy"><b style="font-size:22px">${p}${h?`<span class="mut" style="font-size:14px"> з ${h}</span>`:""}</b><span class="tr ${h&&p>=h?"bad":h&&p>=.8*h?"wa":""}"><i style="width:${h?Math.min(100,Math.round(p/h*100)):0}%"></i></span><button type="button" class="btn p" data-uxcy="${esc(t)}">+1 цикл</button></div>\n<div class="fl"><span>Ліміт циклів (після нього сорбент списують)</span><div class="q"><input data-uxcmax="${esc(t)}" inputmode="numeric" value="${h||""}" placeholder="не задано"></div></div>\n${h&&p>=h?'<div class="uxwn">Ліміт циклів вичерпано. Перевірте стан сорбенту перед наступним використанням.</div>':""}\n${m.length?`<div class="uxhl">${m.map(t=>`<span>Цикл ${t.n} · ${new Date(t.t).toLocaleDateString("uk-UA")} · ${esc(uWho(t.u))}</span>`).join("")}</div>`:'<span class="mut">Натискайте «+1 цикл» після кожної регенерації або використання: дата й людина збережуться в історії.</span>'}</div>`:"",x=`<div class="uxs"><b>📦 Запас і прогноз</b>${a?`<div class="uxfc ${a.days<=14?"bad":a.days<=45?"wa":""}">Витрата ≈ <b>${uRateS(a,e.unit)}</b>. Загального запасу (${fq(s.tot)} ${u}) вистачить <b>${uFcS(a.days)}</b>, орієнтовно до ${new Date(Date.now()+864e5*a.days).toLocaleDateString("uk-UA")}.</div>`:`<div class="mut">${uLOG?"Прогноз з’явиться, коли в журналі буде хоча б два використання за останні 3 місяці.":"Рахую прогноз за журналом…"}</div>`}\n<div class="fl"><span>Мінімальний залишок (усього по складу${s&&s.rows.length>1?`, ${s.rows.length} поз.`:""})</span><div class="q"><input data-uxmin="${esc(uKey(e))}" inputmode="decimal" value="${s&&s.min?fq(s.min):""}" placeholder="не задано"><span class="mut">${u}</span></div></div>\n${s&&s.min>0?`<div class="mut">Зараз по складу: <b>${fq(s.tot)||0} ${u}</b>${s.tot<=s.min?' · <span style="color:var(--bad);font-weight:600">нижче мінімуму, позиція в списку «Що замовити»</span>':""}</div>`:""}</div>\n<div class="uxs"><b>⚠ Безпека й зберігання</b><span class="mut">Піктограми небезпеки GHS</span>${r(0)}<span class="mut">Умови зберігання</span>${d(0)}${o.map(t=>`<div class="uxwn">${esc(t)}</div>`).join("")}</div>\n${f}${c}`,v=n.querySelector(".ac");if(v?(v.insertAdjacentHTML("beforebegin",x),v.insertAdjacentHTML("afterbegin",`<button class="btn" data-uxlab="${esc(t)}">Етикетка QR</button>`)):n.insertAdjacentHTML("beforeend",x),e.exp){const t=[...n.querySelectorAll(".fl")].find(t=>"Зберігати до"==(t.querySelector("span")||{}).textContent);t&&t.insertAdjacentHTML("beforeend",uRelH(e))}uFilesLoad(t)}fillSheet=function(){_uFS();try{uSheet()}catch(t){console.error(t)}};const uCW=()=>isM()?Math.max(300,Math.min(640,innerWidth-60)):640;let uAnP=6;const UMON=["січ","лют","бер","кві","тра","чер","лип","сер","вер","жов","лис","гру"],UMONF=["Січень","Лютий","Березень","Квітень","Травень","Червень","Липень","Серпень","Вересень","Жовтень","Листопад","Грудень"];function uAnData(){const t=new Date,e=[];for(let n=uAnP-1;n>=0;n--){const s=new Date(t.getFullYear(),t.getMonth()-n,1);e.push({y:s.getFullYear(),m:s.getMonth(),t0:+s,n:0,amt:new Map})}const n=e[0].t0,s=(uLOG||[]).filter(t=>t.t>=n),a=s.filter(uUse),u=new Map,o=new Map;for(const t of a){const n=new Date(t.t),s=e.find(t=>t.y==n.getFullYear()&&t.m==n.getMonth());s&&s.n++;const a=uEKey(t),i=t.id&&byId(t.id);let l=u.get(a);l||u.set(a,l={name:t.n||i&&i.name||"—",unit:t.un||i&&i.unit||"",n:0,amt:0}),l.n++,l.amt+=+t.fr-+t.to;const r=uWho(t.u);o.set(r,(o.get(r)||0)+1)}return{M:e,E:s,U:a,items:[...u.values()].sort((t,e)=>e.n-t.n),users:[...o].sort((t,e)=>e[1]-t[1]),added:s.filter(t=>"add"==t.a||"dup"==t.a||"import"==t.a).length,people:new Set(s.map(t=>t.u)).size}}function uBarSvg(t){const e=uCW(),n=isM()?200:220,s=34,a=Math.max(1,...t.map(t=>t.n)),u=a<=5?1:a<=10?2:a<=25?5:a<=50?10:10*Math.ceil(a/50),o=Math.ceil(a/u)*u,i=t=>14+(n-14-26)*(1-t/o),l=(e-s-8)/t.length,r=Math.min(28,.5*l);let d="";for(let t=0;t<=o;t+=u)d+=`<line class="g" x1="34" x2="${e-8}" y1="${i(t)}" y2="${i(t)}"/><text class="ax" x="28" y="${i(t)+4}" text-anchor="end">${t}</text>`;return t.forEach((t,e)=>{const a=s+l*e+l/2,u=i(0)-i(t.n),o=a-r/2,c=Math.min(4,u),p=t.n?`<path class="bar" d="M${o} ${i(0)}V${i(t.n)+c}Q${o} ${i(t.n)} ${o+c} ${i(t.n)}H${o+r-c}Q${o+r} ${i(t.n)} ${o+r} ${i(t.n)+c}V${i(0)}z"/>`:"";d+=`<g class="c" data-tip="${UMONF[t.m]} ${t.y}: ${t.n} ${uPl(t.n,"списання","списання","списань")}" data-x="${a}" data-y="${i(t.n)}"><rect class="hv" x="${s+l*e+2}" y="14" width="${l-4}" height="${n-14-26}" rx="6"/>${p}<text class="ax" x="${a}" y="${n-8}" text-anchor="middle">${UMON[t.m]}${0==t.m||0==e?" "+String(t.y).slice(2):""}</text><rect class="hit" x="${s+l*e}" y="0" width="${l}" height="${n}"/></g>`}),`<svg viewBox="0 0 ${e} ${n}" role="img" aria-label="Кількість списань по місяцях">${d}</svg>`}const uHBars=(t,e)=>{const n=Math.max(1,...t.map(t=>t.v));return`<div class="uxhb">${t.map(t=>`<div class="uxhr" title="${esc(t.t)}"><span class="l">${esc(t.l)}</span><span class="tr"><i style="width:${Math.max(1,t.v/n*100)}%"></i></span><span class="v">${t.s}</span></div>`).join("")}</div>`};function uAn(){const t=!uLOG||uLOGD<400;t&&uLogLoad(400).then(()=>{uMod&&"an"==uMod.dataset.k&&uAn()});const e=uAnData(),n=e.items.slice(0,8).map(t=>({l:t.name,v:t.n,s:`${t.n} · ${fq(uR3(t.amt))} ${esc(t.unit)}`,t:`${t.name}: ${t.n} ${uPl(t.n,"списання","списання","списань")}, разом ${fq(uR3(t.amt))} ${t.unit}`})),s=e.users.slice(0,8).map(([t,e])=>({l:t,v:e,s:String(e),t:`${t}: ${e} ${uPl(e,"списання","списання","списань")}`})),a=uModal("Аналітика",`<div class="uxrow"><span class="uxseg" role="group" aria-label="Період">${[3,6,12].map(t=>`<button type="button" class="${uAnP==t?"on":""}" data-uxap="${t}">${t} міс.</button>`).join("")}</span>${t?'<span class="mut">Завантажую журнал…</span>':""}<span style="flex:1"></span><button class="btn" data-uxax>Excel</button></div>\n<div class="uxk"><div><b>${e.U.length}</b><span>Списань за період</span></div><div><b>${e.items.length}</b><span>Різних позицій витрачалось</span></div><div><b>${e.added}</b><span>Позицій додано</span></div><div><b>${e.people}</b><span>Людей вносили зміни</span></div></div>\n<div class="uxcd"><b>Списання по місяцях</b><div class="uxch" id="uxch">${uBarSvg(e.M)}<div class="uxtip" hidden></div></div>\n<details class="uxtv"><summary>Показати таблицею</summary><table class="uxt"><tbody>${e.M.map(t=>`<tr><td>${UMONF[t.m]} ${t.y}</td><td class="n">${t.n}</td></tr>`).join("")}</tbody></table></details></div>\n<div class="uxcd"><b>Що витрачають найчастіше</b>${n.length?uHBars(n):'<div class="uxe">За цей період списань немає</div>'}<span class="mut" style="font-size:12px">Кількість списань · загальний обсяг</span></div>\n<div class="uxcd"><b>Хто вносить списання</b>${s.length?uHBars(s):'<div class="uxe">—</div>'}</div>`,1);a.dataset.k="an";const u=a.querySelector("#uxch"),o=u&&u.querySelector(".uxtip"),i=u&&u.querySelector("svg");u&&(u.addEventListener("pointerover",t=>{const e=t.target.closest("g.c");if(!e)return;const n=i.getBoundingClientRect().width/uCW();o.textContent=e.dataset.tip,o.style.left=+e.dataset.x*n+"px",o.style.top=+e.dataset.y*n+"px",o.hidden=!1}),u.addEventListener("pointerleave",()=>o.hidden=!0))}function uAnXl(){const t=uAnData();saveBlob(XL.book([{name:"По місяцях",rows:[{s:1,c:["Списання по місяцях"]},{s:6,c:[`Період: ${uAnP} міс. · ${nowS()}`]},null,{s:2,c:["Місяць","Списань"]},...t.M.map(t=>({s:3,c:[UMONF[t.m]+" "+t.y,t.n]}))],cols:[20,12]},{name:"Топ позицій",rows:[{s:2,c:["Позиція","Списань","Обсяг","Од."]},...t.items.map(t=>({s:3,c:[t.name,t.n,uR3(t.amt),t.unit]}))],cols:[36,10,10,6],freeze:1},{name:"Користувачі",rows:[{s:2,c:["Користувач","Списань"]},...t.users.map(([t,e])=>({s:3,c:[t,e]}))],cols:[24,10]},{name:"Усі списання",rows:[{s:2,c:["Дата","Позиція","Було","Стало","Списано","Од.","Хто"]},...t.U.map(t=>({s:3,c:[new Date(t.t).toLocaleString("uk-UA"),t.n,+t.fr,+t.to,uR3(t.fr-t.to),t.un||"",uWho(t.u)]}))],cols:[18,34,8,8,9,6,16],freeze:1}]),`analityka-${dayS()}.xlsx`)}let uErrN=0,uErrL=null;const uErrSeen=new Set,uHash=t=>{let e=0;for(let n=0;n<t.length;n++)e=31*e+t.charCodeAt(n)|0;return(e>>>0).toString(36)};function uErr(t,e,n){try{const s=(t=String(t||"Помилка").slice(0,300))+"|"+(n||"");if(uErrN>=10||uErrSeen.has(s)||/ResizeObserver loop/.test(t))return;uErrSeen.add(s),uErrN++,W(setDoc(doc(db,"errors",dISO()+"-"+uHash(s)),{m:t,st:String(e||"").slice(0,900),src:String(n||"").slice(0,200),u:uMe(),ua:navigator.userAgent.slice(0,180),scr:innerWidth+"×"+innerHeight,t:Date.now(),n:increment(1),v:UXV},{merge:!0}))}catch(t){}}function uErrLoad(){uErrL=uErrL||[],getDocs(query(collection(db,"errors"),orderBy("t","desc"),limit(30))).then(t=>{uErrL=t.docs.map(t=>({...t.data(),id:t.id})),admR()}).catch(t=>{uErrL=[],console.error(t)})}addEventListener("error",t=>{t.message&&uErr(t.message,t.error&&t.error.stack,String(t.filename||"").split("/").pop()+":"+t.lineno)}),addEventListener("unhandledrejection",t=>{const e=t.reason;uErr(e&&e.message||String(e),e&&e.stack,"promise")});const _uSy=admSy;admSy=function(){null==uErrL&&setTimeout(uErrLoad);const t=uErrL||[];return _uSy()+`<h3>Журнал помилок</h3><p class="mut">Програма сама записує збої з телефонів і комп’ютерів користувачів: що сталося, на якому пристрої й скільки разів. Так помилку можна виправити, навіть якщо про неї ніхто не написав.</p>\n<div class="uxrow"><button type="button" class="btn" data-uxer="r">Оновити</button><button type="button" class="btn" data-uxer="t">Створити тестову помилку</button>${t.length?'<button type="button" class="btn" data-uxer="c">Очистити</button>':""}</div>\n${null==uErrL?'<p class="mut">Завантаження…</p>':t.length?`<div style="display:grid;gap:6px">${t.map(t=>`<div class="uxer"><code>${esc(t.m)}</code><span>${new Date(t.t).toLocaleString("uk-UA")} · ${esc(uWho(t.u))} · ${esc(t.src||"")}${+t.n>1?` · ${+t.n} разів за день`:""}</span><span>${esc((t.ua||"").replace(/^Mozilla\/5\.0 /,"").slice(0,90))} · екран ${esc(t.scr||"")}</span></div>`).join("")}</div>`:'<div class="uxe">Помилок не зафіксовано ✓</div>'}`};const _uOv=admOv;admOv=function(){const t=uNeed(),e=[...uFC.keys()].map(uFcOf).filter(t=>t&&t.days<=30).sort((t,e)=>t.days-e.days);return _uOv()+"<h3>Закупівля й прогноз</h3>"+(t.length||e.length?`${e.slice(0,6).map(t=>`<div class="adr"><div><b>${esc(t.g.name)}</b><span class="mut">${uRateS(t,t.g.unit)} · залишок ${fq(t.g.tot)} ${esc(t.g.unit)}</span></div><span class="ex ${t.days<=14?"bad":"soon"}">вистачить ${uFcS(t.days)}</span></div>`).join("")}<button type="button" class="btn p" data-uxo="ord">Що замовити${t.length?" · "+t.length:""}</button>`:`<p class="mut">За прогнозом нічого не закінчується найближчий місяць${uLOG?"":" (журнал ще завантажується)"}.</p>`)};const _uHelp=helpOpen;helpOpen=function(t,e){if(!t&&!RO){const e=(t,e,n,s,a)=>`<details class="hs" data-k="${e}"><summary><span class="hno">${t}</span><span class="hst"><b>${n}</b><span>${s}</span></span><span class="hch" aria-hidden="true">▾</span></summary><ul>${a.map(t=>`<li>${t}</li>`).join("")}</ul></details>`,n='<div class="hgr" id="hg-new"><h3 class="hgt">Нове у Shelfff 2</h3>'+e(22,"увага банер заявки прострочено замовити","Блок «Потребує уваги»","Усе важливе в одному місці",["Замість кількох жовтих смуг — один блок: заявки гостей, запити на доступ, прострочене, що замовити, попередження про зберігання.","Кожен рядок має кнопку дії. Блок можна згорнути."])+e(23,"мінімум замовити закупівля прогноз витрата","Мінімуми, «Що замовити» і прогноз","Закупівля без сюрпризів",["У картці позиції задайте <b>мінімальний залишок</b> — він рахується по всьому складу разом.","Коли запас опускається до мінімуму, позиція з’являється у <b>«Що замовити»</b> (шестерня або «Інструменти ▾»): кількість до замовлення, Excel, лист постачальнику.","Програма рахує <b>середню витрату за журналом</b> і показує, на скільки вистачить запасу: «Вистачить ≈ 3 тижні»."])+e(24,"етикетка qr друк наклейка","Етикетки з QR","Для тари без штрихкоду",["Картка позиції → <b>«Етикетка QR»</b>, ⋯ біля полиці → етикетки для всієї полиці, або «Інструменти ▾» → для вибірки чи позицій без штрихкоду.","Сканер Shelfff одразу відкриває позицію з такої етикетки."])+e(25,"інвентаризація розбіжності факт облік","Інвентаризація з розбіжностями","Облік проти факту",["Скануйте в режимі «Інвентаризація» або позначайте позиції у звіті вручну.","Звіт показує, скільки пораховано, розбіжності «за обліком / фактично» і що ще не пораховано; є Excel."])+e(26,"документ фото сертифікат coa sds паспорт безпеки","Документи й фото","CoA, SDS, фото етикетки",["У картці позиції → «Документи й фото» → <b>«+ Додати файл»</b>. Фото стискаються автоматично, PDF — до 700 КБ.","Позиції з файлами позначені 📎."])+e(27,"безпека ghs піктограма холод температура світло несумісні","Безпека й умови зберігання","GHS, температура, сумісність",["Позначте <b>піктограми GHS</b> і умови зберігання (2–8 °C, від світла…).","Програма попередить, якщо окисник лежить поруч із легкозаймистим або речовина для холоду — не в холодильній кімнаті."])+e(28,"сорбент цикл регенерація колонка","Цикли сорбенту","Лічильник і історія",["Для сорбентів і колонок: <b>«+1 цикл»</b> після регенерації, ліміт циклів і історія з датами."])+e(29,"аналітика графік витрата місяць топ","Аналітика","Що й скільки витрачають",["Списання по місяцях, найчастіше використовувані позиції, хто вносить списання; період 3, 6 або 12 місяців і Excel."])+e(30,"сортування збережений фільтр термін через днів","Сортування, фільтри, терміни","Зручніше шукати",["<b>Сортування</b> на полиці: за назвою, терміном, кількістю або нещодавно додані.","<b>☆ Зберегти фільтр</b> — поточний пошук і фільтри одним натиском.","Термін придатності показано словами: «через 12 днів», «прострочено 3 дні», зі смужкою, що залишилось."])+e(31,"телефон меню шестерня крок вийти","Компактне меню на телефоні","Більше місця для списку",["«Крок ±», «+ Полиця», «Згорнути все» й «Вийти» перенесено в меню шестерні."])+"</div>";t=HELP.replace('<button class="hn hall"','<button class="hn" data-hg="new">Нове</button><button class="hn hall"').replace('<p class="hnf"',n+'<p class="hnf"')}return _uHelp(t,e)},document.addEventListener("click",t=>{const e=t.target.closest("[data-uxo],[data-uxat],[data-uxatt],[data-uxsva],[data-uxsvd],[data-uxsvs],[data-uxsvc],[data-uxsrt],#uxtl,[data-uxc],[data-uxlab],[data-uxlsh],[data-uxls],[data-uxlz],[data-uxlp],[data-uxox],[data-uxgh],[data-uxst],[data-uxcy],[data-uxfa],[data-uxfo],[data-uxfd],[data-uxfdl],[data-uxap],[data-uxax],[data-uxer],[data-uxis],[data-uxix],[data-uxip],[data-uxir],[data-uxiok]");if(!e)return;const n=e.dataset;if("uxtl"==e.id)return t.stopPropagation(),!P.hidden&&P.querySelector("[data-uxo]")?void cl():void uTools(e);if(n.uxo){cl();try{gmClose()}catch(t){}if(!AD.hidden&&"ord"==n.uxo)try{admClose()}catch(t){AD.hidden=!0}return void{ord:uOrder,an:uAn,lab:()=>uLab({reset:1}),inv:uInv}[n.uxo]()}if(null!=n.uxatt)return uAtCl=!uAtCl,uLS.s("sklad-atcl",uAtCl),uAtH="",void uAttn();if(n.uxat){const t=n.uxat;if("act"==t){const t=$("#actn [data-actopen]");t&&t.click()}else if("req"==t){const t=$("#reqn [data-reqopen]");t&&t.click()}else if("bad"==t||"cyc"==t)if("bad"==t)F.e="bad",syncSel(),render(),$("#st").scrollIntoView({behavior:"smooth",block:"start"});else{const t=S.rows.find(t=>uIsSorb(t)&&+t.cycmax>0&&uCyc(t)>=+t.cycmax);t&&(rm(t)!=CR&&setRoom(rm(t)),openSheet(t.id))}else if("ord"==t)uOrder();else if("stor"==t){const t=[];for(const e of S.rooms)for(const n of e.shelves||[])uShelfWarn(e.id,n).forEach(s=>t.push([e,n,s]));uModal("Умови зберігання",t.map(([t,e,n])=>`<div class="uxcd"><b>${esc(t.name)} · ${esc(shL(e))}</b><div class="uxwn">${esc(n)}</div></div>`).join("")+'<p class="mut">Позначте піктограми GHS і умови зберігання в картці позиції, щоб програма могла перевіряти сумісність.</p>')}return}if(null!=n.uxsrt)return uSort=n.uxsrt,uLS.s("sklad-srt",uSort),$("#uxsrt")&&($("#uxsrt").value=uSort),void render();if(null!=n.uxsvd)return t.stopPropagation(),uSV.splice(+n.uxsvd,1),uLS.s("sklad-svf",uSV),void uSvR();if(null!=n.uxsva){const t=uSV[+n.uxsva];return void(t&&(FSW&&!FSW.hidden&&closeFilters(),uSvApply(t)))}if(null!=n.uxsvs){uSVed=!0,uSvR();const t=$("#uxsvn");return void(t&&(t.focus(),t.select()))}if(null!=n.uxsvc)return uSVed=!1,void uSvR();if(n.uxc)return void openSheet(n.uxc);if(n.uxlab)return void uLab({id:n.uxlab});if(n.uxlsh)return cl(),void uLab({sh:n.uxlsh});if(n.uxls)return uLB.src=n.uxls,void uLab({});if(null!=n.uxlz)return uLB.big="1"==n.uxlz,void uLab({});if(null!=n.uxlp)return void uLabPrint();if(n.uxox){const t="Замовлення: "+uOrdList().filter(t=>t.need||t.risk).length+" поз. ("+nowS()+")";return void("xl"==n.uxox?uOrdXl():"cp"==n.uxox?uCopy(t+"\n\n"+uOrdText(),"Список скопійовано"):uMail(t,"Добрий день!\n\nПросимо виставити рахунок на такі позиції:\n\n"+uOrdText()+"\n\nДякуємо!"))}const s=SH.dataset.open,a=s&&byId(s);if(n.uxgh&&a&&!RO){const t=a.ghs||[],e=t.includes(n.uxgh)?t.filter(t=>t!=n.uxgh):[...t,n.uxgh].sort();return W(setDoc(rc(a.id),{ghs:e},{merge:!0})),void lgF(a,"ghs",t.join(", "),e.join(", "))}if(n.uxst&&a&&!RO){const t=a.stc||[],e=t.includes(n.uxst)?t.filter(t=>t!=n.uxst):[...t,n.uxst];return W(setDoc(rc(a.id),{stc:e},{merge:!0})),void lgF(a,"stc",t.join(", "),e.join(", "))}if(n.uxcy&&!RO){const t=byId(n.uxcy);if(!t)return;const e=uCyc(t)+1;return W(setDoc(rc(t.id),{cyc:e,cych:arrayUnion({t:Date.now(),u:uMe(),n:e})},{merge:!0})),lgF(t,"cyc",e-1,e),void toast(`Цикл ${e} записано`)}if(n.uxfa){uFRid=n.uxfa;const t=$("#uxfk");return uFKind=t?t.value:UFK[0],void uFI.click()}if(n.uxfo)uFileOpen(n.rid,n.uxfo);else{if(n.uxfdl){const t=(uFiles.get(n.rid)||[]).find(t=>t.fid==n.uxfdl);return void(t&&saveBlob(uDataBlob(t.data),t.name))}if(n.uxfd&&!RO){if(!e.classList.contains("arm"))return e.classList.add("arm"),e.textContent="Видалити?",e.style.color="var(--bad)",e.style.fontSize="13px",void setTimeout(()=>{e.isConnected&&(e.classList.remove("arm"),e.textContent="✕",e.style.cssText="")},3e3);const t=uFiles.get(n.rid)||[],s=t.find(t=>t.fid==n.uxfd);uFiles.set(n.rid,t.filter(t=>t.fid!=n.uxfd)),uFilesR(n.rid),W(deleteDoc(doc(db,"files",n.uxfd))),W(setDoc(rc(n.rid),{natt:increment(-1)},{merge:!0}));const a=byId(n.rid);return void(a&&s&&lg("edit",a,{f:"file",fr:s.name,to:"",un:""}))}if(n.uxap)return uAnP=+n.uxap,void uAn();if(null==n.uxax)if(n.uxer)"r"==n.uxer?(uErrL=null,admR()):"t"==n.uxer?(setTimeout(()=>{throw new Error("Тестова помилка з адмін-панелі")}),toast("Тестову помилку створено"),setTimeout(()=>{uErrL=null,admR()},1200)):((uErrL||[]).forEach(t=>W(deleteDoc(doc(db,"errors",t.id)))),uErrL=[],admR());else{if(null!=n.uxis)return uClose(),SINV=!0,svS(),void openScan("find");if(null==n.uxix)if(null==n.uxip){if(null!=n.uxir)return uInvRst?(uInvRst=!1,INV={},uINVD={},svS(),uSvD(),uInv(),void toast("Лічильник інвентаризації скинуто")):(uInvRst=!0,uInv(),void setTimeout(()=>{uInvRst=!1},4e3));if(n.uxiok){const t=document.querySelector(`[data-uxiq="${n.uxiok}"]`),e=t&&t.value.trim()?uNum(t.value):null;return uInvSet(n.uxiok,e),void uInv()}}else printInventory();else uInvXl()}else uAnXl()}}),document.addEventListener("submit",t=>{if("uxsvf"!=t.target.id)return;t.preventDefault();const e=($("#uxsvn").value||"").trim()||uSvAuto()||"Фільтр";uSV.push({n:e.slice(0,40),q:F.q,t:F.t,s:F.s,e:F.e,sc:SC,srt:uSort}),uSV=uSV.slice(-8),uLS.s("sklad-svf",uSV),uSVed=!1,uSvR(),toast("Фільтр збережено")}),document.addEventListener("change",t=>{const e=t.target;if(null!=e.dataset.uxmin||null!=e.dataset.uxming){const t=e.value.trim()?uNum(e.value):null;return e.value.trim()&&(null==t||t<0)?void toast("Введіть число"):(uSaveMin(e.dataset.uxmin??e.dataset.uxming,t),void toast(t?"Мінімум збережено":"Мінімум прибрано"))}if(null!=e.dataset.uxcmax){const t=byId(e.dataset.uxcmax);if(!t)return;const n=Math.max(0,Math.round(uNum(e.value)||0));return W(setDoc(rc(t.id),{cycmax:n||""},{merge:!0})),void lgF(t,"cycmax",t.cycmax||"",n||"")}if(null!=e.dataset.uxoq){const t=uNum(e.value);return void(null!=t&&(uOrdQ[e.dataset.uxoq]=t))}"uxfk"==e.id&&(uFKind=e.value)}),document.addEventListener("input",t=>{if("uxomf"!=t.target.id)return;const e=t.target.value.trim().toLowerCase();document.querySelectorAll("#uxomt tr[data-uxn]").forEach(t=>t.hidden=!!e&&!t.dataset.uxn.includes(e))}),Object.assign(FL,{minq:"Мінімальний залишок",ghs:"Піктограми GHS",stc:"Умови зберігання",cyc:"Цикли",cycmax:"Ліміт циклів",file:"Документ"}),setTimeout(()=>{!RO&&auth.currentUser&&uLogLoad(120)},2500),setInterval(()=>{RO||!auth.currentUser||document.hidden||uLogLoad(120,!0)},6e5);

/* ===== Shelfff 2.1: «Скасувати», карта складу, «Мій день», тур і підказки ===== */
const u2Role = () => { const u = auth.currentUser; if (!u) return ""; if (u.isAnonymous) return "guest"; if (MYROLE == "viewer") return "viewer"; return isAdm() ? "admin" : "editor" };
const u2Uid = () => { const u = auth.currentUser; return u ? (u.uid || u.email || "") : "" };
const u2Vis = el => { if (!el || !el.isConnected) return false; const r = el.getBoundingClientRect(); if (!r.width || !r.height) return false; const s = getComputedStyle(el); return s.visibility != "hidden" && s.display != "none" };
const u2First = sel => { for (const s of [].concat(sel)) { const L = [...document.querySelectorAll(s)].filter(u2Vis); if (L.length) return L[0] } return null };
const u2Today = () => dISO();
const u2Busy = () => (uMod && !uMod.hidden) || !SH.hidden || !AD.hidden || ($("#scn") && !$("#scn").hidden) || ($("#u2t") && !$("#u2t").hidden) || (MYW && !MYW.hidden) || (typeof AW != "undefined" && AW && !AW.hidden);

/* ---------- 1. «Скасувати» після зміни (5 секунд) ---------- */
let u2UR = null, u2Undoing = false;
const u2NEW = new Map();
const _u2ShC = shClose; shClose = function () { const id = SH.dataset.open; if (id) u2NEW.delete(id); return _u2ShC.apply(this, arguments) };
const U2_NOUNDO = new Set(["file", "minq"]);
const _u2Lg = lg;
lg = function (a, r, o = {}) {
 _u2Lg(a, r, o);
 if (u2Undoing || RO || !r || !r.id) return;
 const now = Date.now();
 if (a == "add") { u2NEW.set(r.id, now); return }
 const nw = u2NEW.get(r.id);
 if (nw) { if (SH.dataset.open == r.id || now - nw < 300000) return; u2NEW.delete(r.id) }
 if ((a == "qty" || a == "edit") && o.f && !U2_NOUNDO.has(o.f)) {
  if (u2UR && u2UR.id == r.id && u2UR.f == o.f && now - u2UR.t < 60000) { u2UR.t = now; u2UR.to = o.to }
  else u2UR = { id: r.id, f: o.f, fr: o.fr, to: o.to, a, t: now, arr: Array.isArray(r[o.f]), cych: o.f == "cyc" ? (r.cych || []).slice() : null };
  UR = null;
  const nm = r.name ? "«" + String(r.name).slice(0, 28) + "»: " : "";
  u2ShowUndo(a == "qty" ? `${nm}${fv("qty", u2UR.fr, r.unit || "")} → ${fv("qty", u2UR.to, r.unit || "")}` : `${nm}${FL[o.f] || o.f} змінено`);
 } else if (a == "move" && o.mv) {
  u2UR = { id: r.id, mv: o.mv, fr: o.fr, to: o.to, a, t: now }; UR = null;
  u2ShowUndo(`Переміщено: ${o.to || ""}`);
 }
};
function u2ShowUndo(t) {
 UD.firstChild.nodeValue = t + " ";
 UD.hidden = false; UD.classList.add("u2u");
 clearTimeout(ut); ut = setTimeout(() => { UD.hidden = true; u2UR = null; UD.classList.remove("u2u") }, 5000);
}
const _u2Su = showUndo;
showUndo = function (t) { u2UR = null; UD.classList.remove("u2u"); _u2Su(t) };
const _u2Ud = undoDel;
undoDel = function () {
 if (!u2UR) { _u2Ud(); return }
 const u = u2UR; u2UR = null; clearTimeout(ut); UD.classList.remove("u2u");
 const r = byId(u.id); if (!r) { toast("Позиції вже немає"); return }
 u2Undoing = true;
 try {
  let p;
  if (u.a == "move") {
   p = { room: u.mv.rm, shelf: u.mv.sh };
   W(setDoc(doc(db, "rooms", u.mv.rm), { shelves: arrayUnion(u.mv.sh) }, { merge: true }));
   lg("rollback", r, { fr: u.to || "", to: u.fr || "", mvb: 1 });
  } else if (u.f == "qty") {
   const v = u.fr === "" || u.fr == null ? null : +u.fr;
   p = { qty: v }; LL = null;
   lg("rollback", r, { f: "qty", fr: r.qty ?? "", to: v ?? "", un: r.unit || "" });
   r.qty = v;
  } else {
   let v = u.fr ?? "";
   if (u.arr) v = v ? String(v).split(", ").filter(Boolean) : [];
   p = { [u.f]: v };
   if (u.f == "cyc") { p.cyc = +u.fr || 0; p.cych = u.cych || [] }
   lg("rollback", r, { f: u.f, fr: r[u.f] ?? "", to: u.fr ?? "", un: r.unit || "" });
   r[u.f] = p[u.f];
  }
  W(setDoc(rc(r.id), p, { merge: true }));
 } finally { u2Undoing = false }
 toast("Скасовано");
 try { render(); if (!SH.hidden && SH.dataset.open == u.id) fillSheet() } catch (e) {}
};

/* ---------- 2. Карта складу ---------- */
let u2MR = null, u2MQ = "", u2MT = null, u2MInv = false;
const u2Norm = x => String(x || "").toLowerCase().replace(/[\s\-_.,]+/g, "");
function u2Hit(r, q) { if (!q) return false; const n = u2Norm(q); return [r.name, r.lot, r.type, r.pack, r.eq].some(v => u2Norm(v).includes(n)) }
function u2Map(o = {}) {
 if (o.rid) u2MR = o.rid; if (!u2MR || !S.rooms.find(x => x.id == u2MR)) u2MR = CR;
 if (o.q != null) u2MQ = o.q;
 u2MT = o.rid && o.sh ? { rid: o.rid, sh: o.sh, sec: o.sec || "", id: o.id || "" } : (o.keep ? u2MT : null);
 const rooms = S.rooms, rid = u2MR, shs = (S.rooms.find(x => x.id == rid) || {}).shelves || [], q = u2MQ.trim();
 const T = dISO(), T7 = dISO(new Date(Date.now() + 7 * 864e5));
 const hitsAll = q ? S.rows.filter(r => u2Hit(r, q)) : [];
 const roomHits = id => hitsAll.filter(r => rm(r) == id).length;
 const cells = shs.map(sh => {
  const L = S.rows.filter(r => rm(r) == rid && r.shelf == sh), H = q ? L.filter(r => u2Hit(r, q)) : [];
  const bad = L.filter(r => ex(r) == "bad").length, soon = L.filter(r => r.exp && r.exp >= T && r.exp <= T7).length, low = L.filter(r => isLowX(r)).length;
  const secs = [...new Set(L.map(r => r.sec || ""))].sort((a, b) => a.localeCompare(b, "uk"));
  const me = u2MT && u2MT.rid == rid && u2MT.sh == sh, inv = L.filter(r => INV[r.id]).length;
  const cls = ["u2c", me ? "me" : "", q && H.length ? "hit" : "", q && !H.length ? "dim" : ""].join(" ");
  const secH = secs.length > 1 || secs[0] ? `<div class="u2s">${secs.map(s => { const n = L.filter(r => (r.sec || "") == s).length, hs = q && L.some(r => (r.sec || "") == s && u2Hit(r, q)), m = me && u2MT.sec == s && s; return `<i class="${hs || m ? "on" : ""}">${s ? esc(s) : "—"} · ${n}</i>` }).join("")}</div>` : "";
  return `<button type="button" class="${cls}" data-u2sh="${esc(sh)}" aria-label="${esc(shL(sh))}: ${L.length} поз.">
<span class="u2h"><b>${esc(shL(sh))}</b><span>${L.length} поз.</span></span>
${secH}
<span class="u2b">${bad ? `<em class="bad">прострочено ${bad}</em>` : ""}${soon ? `<em class="soon">до 7 днів ${soon}</em>` : ""}${low ? `<em class="low">мало ${low}</em>` : ""}${!bad && !soon && !low && L.length ? `<em class="ok">✓</em>` : ""}</span>
${q && H.length ? (() => { const M = new Map(); H.forEach(r => M.set(r.name, (M.get(r.name) || 0) + 1)); const N = [...M]; return `<span class="u2f">${N.slice(0, 3).map(([n, k]) => esc(n) + (k > 1 ? ` <b>×${k}</b>` : "")).join("<br>")}${N.length > 3 ? `<br>і ще ${N.length - 3}` : ""}</span>` })() : ""}
${u2MInv ? `<span class="u2i"><i style="width:${L.length ? Math.round(inv / L.length * 100) : 0}%"></i></span><span class="mut u2it">Пораховано ${inv} з ${L.length}</span>` : ""}
${me ? `<span class="u2me">📍 Тут</span>` : ""}</button>`
 }).join("");
 const invAll = S.rows.filter(r => rm(r) == rid), invN = invAll.filter(r => INV[r.id]).length;
 const h = `<div class="u2mt">${rooms.map(r => `<button type="button" class="${r.id == rid ? "on" : ""}" data-u2mr="${esc(r.id)}">${esc(r.name)}${q && roomHits(r.id) ? ` <b>${roomHits(r.id)}</b>` : ""}</button>`).join("")}</div>
<div class="uxrow u2mq"><input id="u2mq" type="search" placeholder="Знайти на карті: назва, серія, тип…" value="${esc(u2MQ)}" aria-label="Знайти на карті"><label class="u2tg"><input type="checkbox" data-u2inv${u2MInv ? " checked" : ""}> Інвентаризація${invN ? ` (${invN}/${invAll.length})` : ""}</label></div>
${q ? `<p class="mut u2sum">${hitsAll.length ? `Знайдено ${hitsAll.length} поз. · ${roomHits(rid) ? `у цій кімнаті ${roomHits(rid)}` : "у цій кімнаті немає, дивіться інші кімнати"}` : "Нічого не знайдено. Спробуйте коротшу частину назви."}</p>` : `<p class="mut u2sum">Натисніть полицю, щоб відкрити її в списку.</p>`}
${shs.length ? `<div class="u2g">${cells}</div>` : `<div class="uxe">У цій кімнаті ще немає полиць. Додайте їх у списку кнопкою «+ Полиця».</div>`}
<div class="u2lg"><em class="bad">прострочено</em><em class="soon">закінчується термін ≤ 7 днів</em><em class="low">нижче мінімуму</em>${q ? `<em class="hitl">є збіг пошуку</em>` : ""}</div>`;
 const m = uModal("Карта складу", h, true); m.dataset.k = "u2map";
 const i = $("#u2mq"); if (i && o.focus) { i.focus(); i.setSelectionRange(i.value.length, i.value.length) }
 if (u2MT) { const c = m.querySelector(".u2c.me"); if (c) c.scrollIntoView({ block: "center" }) }
}
function u2GoShelf(rid, sh) {
 uClose(); try { hideHome(); RMN.hidden = true } catch (e) {}
 const t = u2MT && u2MT.id && byId(u2MT.id);
 if (t && rm(t) == rid && t.shelf == sh) { goItem(t.id); return }
 if (rid != CR) setRoom(rid);
 setSC("r"); C.delete(rid + "|" + sh); SHM.add(rid + "|" + sh); svc(); render();
 setTimeout(() => {
  const tr = [...document.querySelectorAll("#tb tr.sh")].find(x => x.dataset.rm == rid && x.dataset.sh == sh);
  if (tr) { tr.scrollIntoView({ behavior: "smooth", block: "start" }); try { tr.animate([{ background: "rgba(246,181,17,.35)" }, { background: "transparent" }], { duration: 1800 }) } catch (e) {} }
 }, 80);
}
document.addEventListener("input", e => {
 if (e.target.id != "u2mq") return;
 u2MQ = e.target.value; 
 u2Map({ keep: 1, focus: 1 });
});
document.addEventListener("change", e => { if (e.target.matches("[data-u2inv]")) { u2MInv = e.target.checked; u2Map({ keep: 1 }) } });

/* ---------- 3. «Мій день» ---------- */
let u2DayV = null;
function u2Greet() { const h = new Date().getHours(); return h < 5 ? "Доброї ночі" : h < 12 ? "Доброго ранку" : h < 18 ? "Доброго дня" : "Доброго вечора" }
function u2Name() { const u = auth.currentUser; if (!u) return ""; if (u.isAnonymous) { let n = ""; try { n = localStorage.getItem("sklad-gname") || "" } catch (e) {} return n } return (MYU && MYU.name) || String(u.email || "").split("@")[0] }
const u2Tile = (n, t, s, a, c) => `<button type="button" class="u2d ${c || ""}" ${a}><b>${n}</b><span>${t}</span>${s ? `<small>${s}</small>` : ""}</button>`;
const u2Li = (L, f) => L.length ? `<div class="u2l">${L.slice(0, 6).map(f).join("")}${L.length > 6 ? `<span class="mut">і ще ${L.length - 6}</span>` : ""}</div>` : "";
const u2Go = r => `<button type="button" data-u2go="${esc(r.id)}"><b>${esc(r.name) || "Без назви"}</b><span>${esc(roomName(rm(r)))} · ${esc(shL(r.shelf))}${r.sec ? " · " + esc(r.sec) : ""}${r.exp ? " · до " + fd(r.exp) : ""}</span></button>`;
function u2Day() {
 const role = u2Role(), T = dISO(), T7 = dISO(new Date(Date.now() + 7 * 864e5)), nm = u2Name();
 const d = new Date().toLocaleDateString("uk-UA", { weekday: "long", day: "numeric", month: "long" });
 let h = `<p class="u2hi">${u2Greet()}${nm ? ", " + esc(nm) : ""}! <span class="mut">${esc(d)}</span></p>`;
 if (role == "guest") {
  const L = [...ACT].sort((a, b) => b.ts - a.ts), P = L.filter(a => a.status == "pending"), R = L.filter(a => a.status == "reserved"), D = L.filter(a => a.status == "done" && Date.now() - (a.at || a.ts) < 7 * 864e5);
  const fq_ = new Map(); L.forEach(a => { if (byId(a.rid)) fq_.set(a.rid, (fq_.get(a.rid) || 0) + 1) });
  const fav = [...fq_].sort((a, b) => b[1] - a[1]).slice(0, 5).map(([id]) => byId(id));
  h += `<div class="u2dg">${u2Tile(P.length, "Чекають підтвердження", P.length ? "Адміністратор скоро розгляне" : "Немає активних заявок", 'data-u2a="my"', P.length ? "wa" : "")}${u2Tile(R.length, "Мої броні", R.length ? "Відкладено для вас" : "Броней немає", 'data-u2a="my"')}${u2Tile(D.length, "Видано за тиждень", "", 'data-u2a="my"', D.length ? "ok" : "")}</div>`;
  h += `<h3>Часто беру</h3>` + (fav.length ? u2Li(fav, u2Go) : `<p class="mut">Тут з’являться позиції, які ви берете найчастіше. Знайдіть потрібне пошуком, відскануйте код або подивіться на карті складу.</p>`);
 } else {
  const bad = S.rows.filter(r => ex(r) == "bad"), soon = S.rows.filter(r => r.exp && r.exp >= T && r.exp <= T7).sort((a, b) => a.exp.localeCompare(b.exp));
  const need = uNeed(), sorb = S.rows.filter(r => uIsSorb(r) && +r.cycmax > 0 && uCyc(r) >= +r.cycmax);
  const canAct = role == "admin" || role == "editor";
  const today = (uLOG || []).filter(e => e.t >= new Date().setHours(0, 0, 0, 0));
  const mine = (uLOG || []).filter(e => e.u == me()).slice(-3).reverse();
  h += `<div class="u2dg">`;
  if (canAct) h += u2Tile(ACT.length, "Заявки гостей чекають", ACT.length ? "Підтвердити або відхилити" : "Усі розглянуто", 'data-u2a="act"', ACT.length ? "wa" : "ok");
  if (role == "admin") h += u2Tile(reqP().length, "Запити на доступ", reqP().length ? "Нові люди чекають" : "Нових немає", 'data-u2a="req"', reqP().length ? "wa" : "ok");
  h += u2Tile(bad.length, "Прострочено", bad.length ? "Перевірте й утилізуйте" : "Немає", 'data-u2a="bad"', bad.length ? "bad" : "ok");
  h += u2Tile(soon.length, "Закінчиться за 7 днів", soon.length ? "Використайте першими" : "Немає", 'data-u2a="soon"', soon.length ? "wa" : "ok");
  if (canAct) h += u2Tile(need.length, "Нижче мінімуму", need.length ? "Час замовити" : "Запасів достатньо", 'data-u2a="ord"', need.length ? "bad" : "ok");
  if (sorb.length) h += u2Tile(sorb.length, "Сорбенти: ресурс вичерпано", "Потрібна заміна", 'data-u2a="sorb"', "bad");
  const invN = Object.keys(INV).length;
  if (invN && canAct) h += u2Tile(invN, "Інвентаризація триває", "позицій пораховано", 'data-u2a="inv"');
  h += `</div>`;
  if (u2DayV == "soon" && soon.length) h += `<h3>Закінчиться за 7 днів</h3>` + u2Li(soon, u2Go);
  else if (u2DayV == "bad" && bad.length) h += `<h3>Прострочено</h3>` + u2Li(bad, u2Go);
  else if (u2DayV == "sorb" && sorb.length) h += `<h3>Сорбенти з вичерпаним ресурсом</h3>` + u2Li(sorb, u2Go);
  if (!bad.length && !soon.length && !ACT.length && !(canAct && need.length)) h += `<div class="uxe">Усе в порядку ✓ Термінових справ на сьогодні немає.</div>`;
  if (uLOG) h += `<p class="mut u2act">Сьогодні в журналі: <b>${today.length}</b> ${uPl(today.length, "зміна", "зміни", "змін")}${mine.length ? ` · ваша остання дія: ${esc(mine[0].n || "")} (${tmL(mine[0].t)})` : ""}</p>`;
 }
 let off = false; try { off = localStorage.getItem("u2day-off") == "1" } catch (e) {}
 h += `<div class="uxrow u2df"><button type="button" class="btn" data-u2a="map"><svg class="u2mi" viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/></svg> Карта складу</button><button type="button" class="btn" data-u2a="tour">Пройти тур ще раз</button><span style="flex:1"></span><label class="u2tg"><input type="checkbox" data-u2off${off ? "" : " checked"}> Показувати при вході</label></div>`;
 const m = uModal("Мій день", h); m.dataset.k = "u2day";
 try { localStorage.setItem("u2day-" + u2Uid(), u2Today()) } catch (e) {}
}
document.addEventListener("change", e => { if (e.target.matches("[data-u2off]")) { try { localStorage.setItem("u2day-off", e.target.checked ? "0" : "1") } catch (_) {} } });

/* ---------- 4. Тур для нового користувача ---------- */
const U2T = {
 staff: [
  [["#q"], "Пошук", "Шукайте за назвою, серією, тарою чи типом. Можна шукати в цій кімнаті або в усіх одразу."],
  [["#rmb"], "Кімнати", "Перемикайте кімнати складу. Кожна має свої полиці та секції."],
  [["#bsc2", "#bsc"], "Сканер", "Наведіть камеру на штрихкод чи QR-код: програма відкриє позицію або запропонує створити нову."],
  [["#tb tr.sh .add", "#ba"], "Нова позиція", "Додайте позицію одразу на потрібну полицю."],
  [["#tb tr[data-id]"], "Позиція", "Натисніть, щоб змінити кількість, терміни, документи. Після будь-якої зміни 5 секунд можна натиснути «Скасувати»."],
  [["#uxtl", "#gear"], "Інструменти", "Що замовити, аналітика, етикетки з QR, інвентаризація, карта складу та «Мій день»."],
  [["#admb"], "Адмін-панель", "Доступ співробітників, заявки гостей, резервні копії й стан бази."],
  [["#u2dayb"], "Мій день", "Головне на сьогодні: заявки, терміни, мінімальні залишки. Звідси ж можна пройти цей тур ще раз."],
  [["#hlp"], "Довідка", "Усі можливості програми з поясненнями й пошуком."]
 ],
 guest: [
  [["#q"], "Пошук", "Знайдіть потрібну позицію за назвою чи серією."],
  [["#bsc2", "#bsc"], "Сканер", "Відскануйте код на банці, щоб одразу відкрити позицію."],
  [["#tb tr[data-id]"], "Взяти зі складу", "Натисніть позицію, вкажіть кількість і натисніть «Забрати» або «Забронювати». Адміністратор підтвердить заявку."],
  [["#bmy", "#myb"], "Мої заявки", "Тут видно статус ваших заявок і броней."],
  [["#u2dayb"], "Мій день", "Ваші заявки, броні та позиції, які ви берете найчастіше, а також карта складу."],
  [["#hlp"], "Довідка", "Відповіді на часті питання."]
 ]
};
let u2TS = null;
function u2Tour(force) {
 const role = u2Role(); if (!role) return;
 const steps = U2T[role == "guest" ? "guest" : "staff"].filter(s => role == "admin" || s[0][0] != "#admb");
 u2TS = { steps, i: 0, role };
 let o = $("#u2t");
 if (!o) {
  o = document.createElement("div"); o.id = "u2t"; o.setAttribute("role", "dialog"); o.setAttribute("aria-modal", "true"); o.setAttribute("aria-label", "Знайомство з програмою");
  o.innerHTML = `<div class="u2th"></div><div class="u2tb" role="document"><div class="u2tn mut"></div><b class="u2tt"></b><p class="u2tx"></p><div class="u2ta"><button type="button" class="btn" data-u2t="skip">Пропустити</button><span style="flex:1"></span><button type="button" class="btn" data-u2t="prev">Назад</button><button type="button" class="btn p" data-u2t="next">Далі</button></div></div>`;
  document.body.append(o);
  o.addEventListener("click", e => { const b = e.target.closest("[data-u2t]"); if (!b) return; const k = b.dataset.u2t; if (k == "skip") u2TourEnd(); else if (k == "prev") u2TourStep(-1); else u2TourStep(1) });
  addEventListener("keydown", e => { if (!u2TS || o.hidden) return; if (e.key == "Escape") { e.stopPropagation(); u2TourEnd() } else if (e.key == "ArrowRight" || e.key == "Enter") { e.preventDefault(); u2TourStep(1) } else if (e.key == "ArrowLeft") u2TourStep(-1) }, true);
  addEventListener("resize", () => { if (u2TS && !o.hidden) u2TourDraw() });
 }
 try { uClose(); cl(); gmClose() } catch (e) {}
 o.hidden = false; u2TS.i = -1; u2TourStep(1);
}
function u2TourStep(d) {
 const T = u2TS; if (!T) return;
 let i = T.i + d;
 while (i >= 0 && i < T.steps.length && !u2First(T.steps[i][0])) i += d > 0 ? 1 : -1;
 if (i >= T.steps.length) { u2TourEnd(true); return }
 if (i < 0) return;
 T.i = i; const el = u2First(T.steps[i][0]);
 el.scrollIntoView({ block: "center", behavior: "instant" });
 requestAnimationFrame(u2TourDraw);
}
function u2TourDraw() {
 const T = u2TS, o = $("#u2t"); if (!T || !o) return;
 const [sel, tt, tx] = T.steps[T.i], el = u2First(sel); if (!el) return;
 const r = el.getBoundingClientRect(), pad = 6, hl = o.querySelector(".u2th"), bx = o.querySelector(".u2tb");
 Object.assign(hl.style, { left: r.left - pad + "px", top: r.top - pad + "px", width: r.width + pad * 2 + "px", height: Math.min(r.height, innerHeight * .5) + pad * 2 + "px" });
 const vis = T.steps.filter(s => u2First(s[0])), n = vis.indexOf(T.steps[T.i]) + 1;
 o.querySelector(".u2tn").textContent = `Крок ${n} з ${vis.length}`;
 o.querySelector(".u2tt").textContent = tt; o.querySelector(".u2tx").textContent = tx;
 o.querySelector('[data-u2t="prev"]').hidden = n <= 1;
 o.querySelector('[data-u2t="next"]').textContent = n >= vis.length ? "Готово" : "Далі";
 const W_ = Math.min(340, innerWidth - 24); bx.style.width = W_ + "px";
 const bh = bx.offsetHeight || 160, below = r.bottom + 14 + bh < innerHeight;
 bx.style.top = (below ? Math.min(r.top + Math.min(r.height, innerHeight * .5) + 14, innerHeight - bh - 12) : Math.max(12, r.top - bh - 14)) + "px";
 bx.style.left = Math.max(12, Math.min(r.left + r.width / 2 - W_ / 2, innerWidth - W_ - 12)) + "px";
 o.querySelector('[data-u2t="next"]').focus({ preventScroll: true });
}
function u2TourEnd(done) {
 const o = $("#u2t"); if (o) o.hidden = true;
 const role = u2TS && u2TS.role; u2TS = null;
 try { localStorage.setItem("u2tour-" + (role == "guest" ? "guest" : "staff"), "1") } catch (e) {}
 if (done) setTimeout(() => { if (!u2Busy()) u2Day() }, 250);
}

/* ---------- Кнопка «Мій день» у шапці, пункти меню ---------- */
(function () {
 const hb = $("#hlp");
 if (hb) hb.insertAdjacentHTML("beforebegin", `<button class="hlp u2db" id="u2dayb" aria-label="Мій день" title="Мій день"><svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/></svg></button>`);
})();
const _u2T = uTools;
uTools = function (a) {
 _u2T(a);
 const m = P.querySelector(".exm");
 if (m) { m.insertAdjacentHTML("beforeend", `<button class="po exb" data-u2a="map"><b>Карта складу</b><span>Де що лежить, полиці, інвентаризація</span></button><button class="po exb" data-u2a="day"><b>Мій день</b><span>Головне на сьогодні</span></button>`); placeP(a) }
};
const _u2Gm = gmRows;
gmRows = function () {
 const R = _u2Gm();
 const i = R.findIndex(x => x[0] == "xout"), add = [
  ["u2day", "Мій день", "Головне на сьогодні", uGI('<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M2 12h2M20 12h2"/>')],
  ["u2map", "Карта складу", "Де що лежить", uGI('<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>')],
  ["u2tour", "Тур по програмі", "Коротке знайомство з кнопками", uGI('<circle cx="12" cy="12" r="9"/><path d="M12 16v-4M12 8h.01"/>')]];
 R.splice(i < 0 ? R.length : i, 0, ...add);
 return R
};
GM.addEventListener("click", e => {
 const b = e.target.closest("[data-gm]"); if (!b || !/^u2/.test(b.dataset.gm)) return;
 e.stopImmediatePropagation(); const k = b.dataset.gm;
 gmClose(() => ({ u2day: u2Day, u2map: () => u2Map({}), u2tour: () => u2Tour(true) })[k]())
}, true);

/* «На карті» в картці позиції */
const _u2FS = fillSheet;
fillSheet = function () {
 _u2FS();
 const id = SH.dataset.open, r = id && byId(id), hd = SH.querySelector(".hd");
 if (r && hd && !hd.querySelector("[data-u2pin]")) { const s = hd.firstElementChild; (s || hd).insertAdjacentHTML(s ? "afterend" : "afterbegin", `<button type="button" class="btn u2pin" data-u2pin="${esc(r.id)}" title="Показати на карті складу">📍 На карті</button>`) }
};

/* ---------- 5. Підказки в порожніх розділах ---------- */
const _u2R = render;
render = function () {
 _u2R();
 const nf = document.querySelector("#tb td.nf");
 if (nf && !nf.querySelector(".u2hint")) nf.insertAdjacentHTML("beforeend", `<div class="u2hint">Порада: введіть лише частину назви (наприклад, «ацет» замість «ацетонітрил»), перевірте розкладку клавіатури або відскануйте код. <button type="button" data-u2a="mapq">🗺 Шукати на карті</button> <button type="button" data-u2a="scan">📷 Сканувати</button></div>`);
 const tb = $("#tb");
 if (tb && !F.q && !F.t && !F.s && !F.e && SC != "a" && !tb.querySelector("tr.sh") && S.rooms.length && !tb.querySelector(".u2hint"))
  tb.insertAdjacentHTML("beforeend", `<tr><td colspan="10" class="nf"><div class="u2hint"><b>Кімната поки порожня.</b> ${RO ? "Тут ще немає позицій." : "Створіть першу полицю кнопкою «+ Полиця» або імпортуйте наявний список з Excel (кнопка «Excel»)."}</div></td></tr>`);
};

/* ---------- Обробники ---------- */
document.addEventListener("click", e => {
 const b = e.target.closest("[data-u2a],[data-u2go],[data-u2mr],[data-u2sh],[data-u2pin],#u2dayb"); if (!b) return;
 const d = b.dataset;
 if (b.id == "u2dayb") { e.stopPropagation(); u2DayV = null; u2Day(); return }
 if (d.u2go) { uClose(); goItem(d.u2go); return }
 if (d.u2mr) { u2MR = d.u2mr; u2Map({ keep: 1 }); return }
 if (d.u2sh) { u2GoShelf(u2MR, d.u2sh); return }
 if (d.u2pin) { const r = byId(d.u2pin); if (!r) return; try { shClose() } catch (_) {} u2MQ = ""; u2Map({ rid: rm(r), sh: r.shelf, sec: r.sec || "", id: r.id }); return }
 const k = d.u2a; if (!k) return;
 cl();
 if (k == "map") { u2Map({}); return }
 if (k == "mapq") { u2Map({ q: F.q || $("#q").value || "", focus: 1 }); return }
 if (k == "day") { u2DayV = null; u2Day(); return }
 if (k == "tour") { uClose(); setTimeout(() => u2Tour(true), 120); return }
 if (k == "scan") { const s = u2First(["#bsc2", "#bsc"]); s && s.click(); return }
 if (k == "soon" || k == "bad" || k == "sorb") { u2DayV = u2DayV == k ? null : k; u2Day(); const x = uMod && uMod.querySelector(".u2l"); if (x) x.scrollIntoView({ block: "nearest" }); return }
 uClose();
 if (k == "act") { openAct(); return }
 if (k == "req") { admOpen("us"); return }
 if (k == "ord") { uOrder(); return }
 if (k == "inv") { uInv(); return }
 if (k == "my") { openMy(); return }
}, true);

/* ---------- Автозапуск: тур при першому вході, «Мій день» раз на добу ---------- */
(function u2Auto(n = 0) {
 const role = u2Role();
 const ready = role && S.rows.length && document.querySelector("#tb tr[data-id]") && $("#lg").hidden;
 if (!ready) { if (n < 60) setTimeout(() => u2Auto(n + 1), 500); return }
 setTimeout(() => {
  if (u2Busy()) return;
  let tour = "1", day = "", off = "";
  try { tour = localStorage.getItem("u2tour-" + (role == "guest" ? "guest" : "staff")) || ""; day = localStorage.getItem("u2day-" + u2Uid()) || ""; off = localStorage.getItem("u2day-off") || "" } catch (e) {}
  if (!tour) u2Tour();
  else if (off != "1" && day != u2Today()) u2Day();
 }, 1200);
})();

/* ===== Shelfff 2.2: нове розташування функцій ===== */
const U3ON = (() => { try { return localStorage.getItem("u3old") != "1" } catch (e) { return true } })();
const U3I = {
 rooms: '<path d="M4 20V9l8-5 8 5v11"/><path d="M9 20v-6h6v6"/>',
 day: '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>',
 map: '<path d="M9 4L3 6v14l6-2 6 2 6-2V4l-6 2z"/><path d="M9 4v14M15 6v14"/>',
 act: '<path d="M7 4h10v16H7z"/><path d="M10 9h4M10 13h4"/>',
 log: '<path d="M8 6h12M8 12h12M8 18h12M4 6h.01M4 12h.01M4 18h.01"/>',
 ex: '<path d="M12 4v11M7 11l5 5 5-5M5 20h14"/>',
 tools: '<path d="M14.7 6.3a4 4 0 0 0-5.4 5.4L4 17l3 3 5.3-5.3a4 4 0 0 0 5.4-5.4l-2.5 2.5-2.4-.6-.6-2.4z"/>',
 imp: '<path d="M12 16V5M7 9l5-5 5 5M5 20h14"/>',
 upd: '<path d="M20 11a8 8 0 0 0-14.9-3M4 5v3.5h3.5M4 13a8 8 0 0 0 14.9 3M20 19v-3.5h-3.5"/>',
 adm: '<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/><path d="M9 12l2 2 4-4"/>',
 hlp: '<circle cx="12" cy="12" r="9"/><path d="M9.5 9.5a2.5 2.5 0 1 1 3.5 2.3c-.6.3-1 .9-1 1.6V14M12 17h.01"/>',
 sup: '<path d="M4 14v-2a8 8 0 0 1 16 0v2"/><path d="M4 14h3v5H5a1 1 0 0 1-1-1zM20 14h-3v5h2a1 1 0 0 0 1-1z"/>',
 tour: '<path d="M5 3v18M5 4h11l-2 4 2 4H5"/>',
 bell: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M10 20a2 2 0 0 0 4 0"/>',
 scan: '<path d="M4 8V5a1 1 0 0 1 1-1h3M16 4h3a1 1 0 0 1 1 1v3M20 16v3a1 1 0 0 1-1 1h-3M8 20H5a1 1 0 0 1-1-1v-3M7 12h10"/>',
 plus: '<path d="M12 5v14M5 12h14"/>',
 menu: '<path d="M4 7h16M4 12h16M4 17h16"/>',
 all: '<rect x="3" y="3" width="7" height="7" rx="1.5"/><rect x="14" y="3" width="7" height="7" rx="1.5"/><rect x="3" y="14" width="7" height="7" rx="1.5"/><rect x="14" y="14" width="7" height="7" rx="1.5"/>',
 side: '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M9 4v16"/>',
 flt: '<path d="M4 6h16M7 12h10M10 18h4"/>',
 out: '<path d="M15 4h4v16h-4M10 8l-4 4 4 4M6 12h10"/>',
 ntf: '<path d="M6 16V11a6 6 0 0 1 12 0v5l2 2H4z"/><path d="M3 3l18 18"/>'
};
const u3Ic = k => `<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${U3I[k]}</svg>`;
const u3Desk = () => matchMedia("(min-width: 761px)").matches;
const u3Av = sel => { const e = typeof sel == "string" ? $(sel) : sel; return !!e && getComputedStyle(e).display != "none" };
let u3Mini = (() => { try { const v = localStorage.getItem("u3mini"); return v == null ? innerWidth < 1200 : v == "1" } catch (e) { return false } })();

/* Пункти лівої панелі: [ключ, назва, іконка, чи доступно, дія] */
const U3NAV = [
 ["day", "Мій день", "day", () => true, () => u2Day()],
 ["map", "Карта складу", "map", () => true, () => u2Map({})],
 ["act", () => RO ? "Мої заявки" : "Заявки гостей", "act", () => RO ? !!$("#bmy") || !!$("#myb") : isAdm() || ACT.length > 0 || u3Av("#bmy"), () => RO ? openMy() : openAct()],
 ["log", "Журнал", "log", () => u3Av("#logb"), () => $("#logb").click()],
 ["ex", "Експорт і звіти", "ex", () => u3Av("#ex"), a => { exMenu(a); u3Pop(a) }],
 ["tools", "Інструменти", "tools", () => u3Av("#uxtl"), a => { uTools(a); u3Pop(a) }],
 ["imp", "Імпорт CSV", "imp", () => u3Av('label[for="imp"]'), () => $("#imp").click()],
 ["upd", "Оновити в усіх", "upd", () => u3Av("#updall"), () => openUpd()],
 ["adm", "Адмін-панель", "adm", () => isAdm(), () => admOpen()]
];
const U3FOOT = [
 ["hlp", "Довідка", "hlp", () => $("#hlp").click()],
 ["sup", "Підтримка", "sup", () => $("#supb").click()],
 ["tour", "Пройти тур", "tour", () => u2Tour(true)]
];
/* Попап (експорт, інструменти) біля пункту панелі, а не біля схованої кнопки */
function u3Pop(a) { requestAnimationFrame(() => { if (P.hidden) return; const r = a.getBoundingClientRect(); P.style.left = (r.right + 8 + scrollX) + "px"; P.style.top = Math.max(8, Math.min(r.top, innerHeight - P.offsetHeight - 8)) + scrollY + "px" }) }

function u3Side() {
 const s = $("#u3side"); if (!s) return;
 const cnt = id => S.rows.filter(r => rm(r) == id).length;
 const rooms = (S.rooms || []).map(r => `<button type="button" class="u3r${r.id == CR && SC != "a" ? " on" : ""}" data-u3room="${esc(r.id)}" title="${esc(r.name)}"><span class="u3ri">${u3Ic("rooms")}</span><span class="u3l">${esc(r.name)}</span><em>${cnt(r.id)}</em></button>`).join("");
 const nav = U3NAV.filter(n => { try { return n[3]() } catch (e) { return false } }).map(n => {
  const lb = typeof n[1] == "function" ? n[1]() : n[1];
  const bd = n[0] == "act" ? (RO ? (ACT || []).filter(a => a.status == "pending").length : (ACT || []).length) : 0;
  return `<button type="button" class="u3n" data-u3a="${n[0]}" title="${lb}">${u3Ic(n[2])}<span class="u3l">${lb}</span>${bd ? `<em class="u3bd">${bd}</em>` : ""}</button>`
 }).join("");
 const foot = U3FOOT.map(n => `<button type="button" class="u3n" data-u3f="${n[0]}" title="${n[1]}">${u3Ic(n[2])}<span class="u3l">${n[1]}</span></button>`).join("");
 s.querySelector(".u3sr").innerHTML = `<div class="u3h"><span class="u3l">Кімнати</span>${RO ? "" : `<button type="button" class="u3x" data-u3rm title="Керувати кімнатами" aria-label="Керувати кімнатами">⋯</button>`}</div>${rooms}<button type="button" class="u3r${SC == "a" ? " on" : ""}" data-u3all title="Усі кімнати"><span class="u3ri">${u3Ic("all")}</span><span class="u3l">Усі кімнати</span><em>${S.rows.length}</em></button>`;
 s.querySelector(".u3sn").innerHTML = nav;
 s.querySelector(".u3sf").innerHTML = foot;
}

/* Дзвіночок: «Потребує уваги» + нагадування про копію в одному місці */
function u3BellN() {
 const at = $("#uxat"), bk = $("#bkp");
 let n = 0;
 if (at && !at.hidden) { const i = at.querySelector(".uxah i"); n += i ? (+i.textContent || 0) : at.querySelectorAll(".uxar").length }
 if (bk && bk.classList.contains("on")) n++;
 return n;
}
function u3Bell() {
 const n = u3BellN(), b = $("#u3bell"), l = $("#u3att"), at = $("#uxat");
 if (b) { const e = b.querySelector("em"); e.hidden = !n; e.textContent = n; b.setAttribute("aria-label", n ? `Сповіщення: ${n}` : "Сповіщення") }
 if (l) {
  const k = at && !at.hidden ? (+((at.querySelector(".uxah i") || {}).textContent) || 0) : 0;
  l.hidden = !k;
  if (k) l.querySelector("span").textContent = `${k} ${k % 10 == 1 && k % 100 != 11 ? "потребує" : "потребують"} уваги`;
 }
 const e = $("#u3bp .u3emp"); if (e) e.hidden = !!n;
}
function u3BellOpen(v) {
 const p = $("#u3bp"); if (!p) return;
 if (v == null) v = p.hidden;
 u3MenuOpen(false, true);
 p.hidden = !v; $("#u3bell").setAttribute("aria-expanded", v);
 if (v) { const at = $("#uxat"); if (at) at.classList.remove("cl"); u3Bell(); u3Place2(p, $("#u3bell")) }
}
/* Меню профілю */
function u3MenuOpen(v, quiet) {
 const p = $("#u3am"); if (!p) return;
 if (v == null) v = p.hidden;
 if (!quiet) { const bp = $("#u3bp"); if (bp) bp.hidden = true }
 p.hidden = !v; $("#u3av").setAttribute("aria-expanded", v);
 if (!v) return;
 { const n0 = p.querySelector("#net"); if (n0) { let k = $("#u3netk"); if (!k) { k = document.createElement("div"); k.id = "u3netk"; k.hidden = true; document.body.append(k) } k.append(n0) } }
 const em = me(), role = { admin: "Адміністратор", editor: "Редактор", viewer: "Лише перегляд", guest: "Гість" }[u2Role()] || "";
 const it = [];
 if (u3Av("#ntb")) it.push(["ntf", ($("#ntb").getAttribute("title") || "Сповіщення про терміни"), "ntf"]);
 it.push(["day", "Мій день", "day"], ["hlp", "Довідка", "hlp"], ["sup", "Підтримка", "sup"], ["tour", "Пройти тур ще раз", "tour"]);
 if (!u3Desk() && !RO) it.push(["side", "Усі функції", "menu"]);
 if (!$("#dmb")) it.push(["old", "Попередній вигляд", "side"]);
 it.push(["out", "Вийти", "out"]);
 p.innerHTML = `<div class="u3mh"><span class="u3ava big">${esc(u3Ini())}</span><span><b>${esc(MYU && MYU.name || em)}</b><span class="mut">${esc(role)}${MYU && MYU.name ? " · " + esc(em) : ""}</span></span></div><div class="u3net"></div>${it.map(x => `<button type="button" class="u3mi${x[0] == "out" ? " bad" : ""}" data-u3m="${x[0]}">${u3Ic(x[2])}<span>${esc(x[1])}</span></button>`).join("")}`;
 const net = $("#net"); if (net) p.querySelector(".u3net").append(net);
 u3Place2(p, $("#u3av"));
}
function u3AvPaint() { const t = u3Ini(); for (const e of document.querySelectorAll("#u3av")) if (e.textContent != t) e.textContent = t }
function u3Ini() { const n = (MYU && MYU.name) || me() || "?"; const p = n.replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean); return ((p[0] || "?")[0] + (p[1] ? p[1][0] : "")).toUpperCase() }
function u3Place2(p, a) {
 if (!u3Desk()) { p.style.left = p.style.top = p.style.right = ""; return }
 const r = a.getBoundingClientRect();
 p.style.top = (r.bottom + 8) + "px"; p.style.right = Math.max(8, innerWidth - r.right) + "px"; p.style.left = "auto";
}

/* Розставити елементи для комп'ютера або телефона */
const U3PH = {};
function u3Hold(el, k) { if (!el || U3PH[k]) return; const c = document.createComment("u3:" + k); el.before(c); U3PH[k] = c }
function u3Back(el, k) { const c = U3PH[k]; if (el && c && c.nextSibling !== el) c.after(el) }
function u3Lay() {
 const d = u3Desk(), top = $("#u3top"), hdr = $(".hdr");
 document.documentElement.classList.toggle("u3d", d);
 document.documentElement.classList.toggle("u3m", !d);
 document.documentElement.classList.toggle("u3mini", d && u3Mini);
 const lg = $("#logo"), q = $("#q"), seg = q && q.parentElement.querySelector(".seg"), sc = $("#bsc2");
 if (d) {
  $("#u3side .u3sb").prepend(lg);
  top.querySelector(".u3ts").append(q); if (seg) top.querySelector(".u3ts").append(seg);
  top.querySelector(".u3ta").prepend(sc);
  top.querySelector(".u3ta").append($("#u3add"), $("#u3bell"), $("#u3av"));
 } else {
  u3Back(lg, "logo"); u3Back(q, "q"); if (seg) u3Back(seg, "seg"); u3Back(sc, "sc");
  hdr.append($("#u3bell"), $("#u3av"));
  q.after($("#u3flt"));
 }
 u3Side(); u3Bell();
}

function u3Init() {
 if (!U3ON || $("#u3side")) return;
 document.documentElement.classList.add("u3");
 const lg = $("#logo"), q = $("#q"), seg = q.parentElement.querySelector(".seg"), sc = $("#bsc2");
 u3Hold(lg, "logo"); u3Hold(q, "q"); if (seg) u3Hold(seg, "seg"); u3Hold(sc, "sc");
 const side = document.createElement("aside"); side.id = "u3side"; side.setAttribute("aria-label", "Навігація");
 side.innerHTML = `<div class="u3sb"><button type="button" class="u3x u3tg" data-u3mini aria-label="Згорнути панель" title="Згорнути або розгорнути панель">${u3Ic("side")}</button></div><nav class="u3sr" aria-label="Кімнати"></nav><nav class="u3sn" aria-label="Розділи"></nav><div class="u3sp"></div><nav class="u3sf" aria-label="Допомога"></nav>`;
 document.body.prepend(side);
 const main = $("main"), top = document.createElement("div"); top.id = "u3top";
 top.innerHTML = `<div class="u3ts"></div><div class="u3ta"></div>`;
 $(".hdr").after(top);
 top.insertAdjacentHTML("beforeend", `<button type="button" class="btn p" id="u3add">${u3Ic("plus")}<span>Додати</span></button><button type="button" class="u3ib" id="u3bell" aria-haspopup="dialog" aria-expanded="false" aria-label="Сповіщення" title="Сповіщення">${u3Ic("bell")}<em hidden></em></button><button type="button" class="u3ava" id="u3av" aria-haspopup="menu" aria-expanded="false" aria-label="Профіль і налаштування" title="Профіль і налаштування"></button><button type="button" class="btn" id="u3flt" aria-label="Фільтри">${u3Ic("flt")}<span>Фільтри</span></button>`);
 /* тонкий рядок замість великого блоку уваги */
 const at = $("#uxat");
 at.insertAdjacentHTML("beforebegin", `<button type="button" id="u3att" hidden><i></i><span></span><b>Переглянути ›</b></button>`);
 const bp = document.createElement("div"); bp.id = "u3bp"; bp.hidden = true; bp.setAttribute("role", "dialog"); bp.setAttribute("aria-label", "Сповіщення");
 bp.innerHTML = `<div class="u3ph"><b>Сповіщення</b><button type="button" class="btn" data-u3bx>Закрити</button></div><div class="u3pb"></div><p class="u3emp mut">Усе спокійно: нових сповіщень немає.</p>`;
 document.body.append(bp); bp.querySelector(".u3pb").append(at);
 const am = document.createElement("div"); am.id = "u3am"; am.hidden = true; am.setAttribute("role", "menu"); am.setAttribute("aria-label", "Профіль");
 document.body.append(am);
 /* нижня панель телефона */
 const bb = $("#bb");
 if (bb) {
  bb.insertAdjacentHTML("afterbegin", `<button class="btn" id="u3bday" aria-label="Мій день">${u3Ic("day")}<span class="lb">Мій день</span></button><button class="btn on" id="u3bsk" aria-label="Склад">${u3Ic("rooms")}<span class="lb">Склад</span></button>`);
  bb.insertAdjacentHTML("beforeend", `<button class="btn" id="u3bm" aria-label="Меню">${u3Ic("menu")}<span class="lb">Меню</span></button>`);
 }
 document.body.insertAdjacentHTML("beforeend", `<button type="button" id="u3fab" aria-label="Додати позицію" title="Додати позицію">${u3Ic("plus")}</button>`);
 /* резервна копія переїжджає в дзвіночок */
 const grab = () => { const b = $("#bkp"); if (b && b.parentElement !== bp.querySelector(".u3pb")) { bp.querySelector(".u3pb").append(b); u3Bell() } };
 grab(); new MutationObserver(grab).observe(document.body, { childList: true });
 new MutationObserver(() => u3Bell()).observe(at, { childList: true, subtree: true, attributes: true, attributeFilter: ["hidden"] });
 u3AvPaint();
 u3Lay();
 matchMedia("(min-width: 761px)").addEventListener("change", () => { u3BellOpen(false); u3MenuOpen(false); u3Lay() });
 addEventListener("resize", () => { const b = $("#u3bp"), m = $("#u3am"); if (b && !b.hidden) u3Place2(b, $("#u3bell")); if (m && !m.hidden) u3Place2(m, $("#u3av")) });
}

document.addEventListener("click", e => {
 if (!U3ON) return;
 const t = e.target;
 const hit = s => t.closest(s);
 let b;
 if ((b = hit("[data-u3room]"))) { setSC("r"); setRoom(b.dataset.u3room); hideHome(); scrollTo({ top: 0 }); return }
 if (hit("[data-u3all]")) { hideHome(); setSC("a"); u3Side(); return }
 if (hit("[data-u3rm]")) { $("#rmb").click(); return }
 if (hit("[data-u3mini]")) { u3Mini = !u3Mini; try { localStorage.setItem("u3mini", u3Mini ? "1" : "0") } catch (_) { } u3Lay(); return }
 if ((b = hit("#u3side [data-u3a]"))) { e.stopPropagation(); const n = U3NAV.find(x => x[0] == b.dataset.u3a); if (n) n[4](b); return }
 if ((b = hit("#u3side [data-u3f]"))) { const n = U3FOOT.find(x => x[0] == b.dataset.u3f); if (n) n[3](); return }
 if (hit("#u3bell")) { e.stopPropagation(); u3BellOpen(); return }
 if (hit("#u3att")) { e.stopPropagation(); u3BellOpen(true); return }
 if (hit("[data-u3bx]")) { u3BellOpen(false); return }
 if (hit("#u3av")) { e.stopPropagation(); u3MenuOpen(); return }
 if ((b = hit("[data-u3m]"))) {
  const k = b.dataset.u3m; u3MenuOpen(false);
  if (k == "ntf") $("#ntb").click(); else if (k == "day") u2Day(); else if (k == "hlp") $("#hlp").click(); else if (k == "sup") $("#supb").click();
  else if (k == "tour") u2Tour(true); else if (k == "side") $("#gear").click(); else if (k == "out") $("#out").click(); else if (k == "old") { try { localStorage.setItem("u3old", "1") } catch (_) { } location.reload() }
  return
 }
 if ((b = hit("#u3add") || hit("#u3fab"))) { e.stopPropagation(); if (RO) return; const sh = S.lists.shelves; if (sh.length == 1) addRow(sh[0]); else if (!sh.length) { addShelf("1"); addRow("1") } else pop(b, { opts: sh, fmt: shL, ph: "Нова полиця…", pick: v => { if (!sh.includes(v)) addShelf(v); addRow(v) } }); return }
 if (hit("#u3flt")) { $("#bf").click(); return }
 if (hit("#u3bday")) { u2Day(); return }
 if (hit("#u3bsk")) { [AW, MYW].forEach(w => { if (w && !w.hidden) { try { RO ? closeMy() : closeAct() } catch (_) { } } }); hideHome(); scrollTo({ top: 0, behavior: "smooth" }); return }
 if (hit("#u3bm")) { $("#gear").click(); return }
 /* клік поза панелями закриває їх; дія в дзвіночку теж закриває його */
 const bp = $("#u3bp"), am = $("#u3am");
 if (bp && !bp.hidden) { if (!hit("#u3bp")) { e.preventDefault(); e.stopPropagation(); u3BellOpen(false); return } if (hit("#u3bp .uxar button, #u3bp [data-bky], #u3bp [data-bkn]")) setTimeout(() => u3BellOpen(false), 0) }
 if (am && !am.hidden && !hit("#u3am")) { e.preventDefault(); e.stopPropagation(); u3MenuOpen(false); return }
}, true);
document.addEventListener("keydown", e => { if (e.key == "Escape") { u3BellOpen(false); u3MenuOpen(false) } });

if (U3ON) {
 const u3R0 = render; render = function () { const r = u3R0.apply(this, arguments); try { u3Side(); u3Bell(); u3AvPaint(); const f = $("#u3flt"), bf = $("#bf"); if (f && bf) f.classList.toggle("act", bf.classList.contains("act")) } catch (e) { } return r };
 /* тур показує нові місця кнопок */
 const tp = (sel, add, front) => { for (const k of ["staff", "guest"]) for (const s of U2T[k]) if (s[0].includes(sel)) { if (front) s[0].unshift(...add); else s[0].push(...add) } };
 tp("#rmb", ["#u3side .u3sr"], true);
 tp("#ba", ["#u3add", "#u3fab"], false);
 tp("#gear", ["#u3side [data-u3a=tools]", "#u3bm"], false);
 tp("#admb", ["#u3side [data-u3a=adm]"], false);
 tp("#u2dayb", ["#u3side [data-u3a=day]", "#u3bday"], false);
 tp("#hlp", ["#u3av"], false);
 tp("#bmy", ["#u3side [data-u3a=act]"], false);
 U2T.staff.splice(U2T.staff.length - 1, 0, [["#u3bell"], "Сповіщення", "Усе, що потребує уваги: заявки гостей, запити на доступ, прострочене, нагадування про резервну копію."]);
 const tick = setInterval(() => { if ($("main") && $("#q") && $(".hdr") && $("#uxat")) { clearInterval(tick); u3Init() } }, 100);
}
/* У попередньому вигляді — кнопка повернення до нового (поза демо) */
if (!U3ON) (() => { const t = setInterval(() => { const h = $(".hdr"); if (!h) return; clearInterval(t); if ($("#dmb")) return; h.insertAdjacentHTML("beforeend", `<button type="button" class="btn u3sw" id="u3new" title="Повернути нове розташування функцій">Новий вигляд</button>`); $("#u3new").onclick = () => { try { localStorage.setItem("u3old", "0") } catch (_) { } location.reload() } }, 100) })();
/* Перемикач вигляду в демо-панелі */
(() => {
 const d = $("#dmb .dmr"); if (!d) return;
 d.insertAdjacentHTML("afterbegin", `<button type="button" class="btn u3sw" data-u3sw title="Перемкнути розташування функцій">${U3ON ? "Попередній вигляд" : "Новий вигляд"}</button>`);
 d.addEventListener("click", e => { if (!e.target.closest("[data-u3sw]")) return; try { localStorage.setItem("u3old", U3ON ? "1" : "0") } catch (_) { } location.reload() });
})();

/* 2.3.1: горизонтальний повзунок таблиці завжди внизу екрана (комп'ютер) */
(() => {
 const W0 = () => document.querySelector(".wrap");
 const hs = document.createElement("div"); hs.id = "u3hs"; hs.hidden = true; hs.setAttribute("aria-hidden", "true");
 hs.innerHTML = "<div></div>"; document.body.append(hs);
 let lock = 0;
 function upd() {
  const w = W0(); if (!w) { hs.hidden = true; return }
  const cs = getComputedStyle(w), over = w.scrollWidth > w.clientWidth + 1 && /auto|scroll/.test(cs.overflowX);
  const r = w.getBoundingClientRect(), vis = r.top < innerHeight - 40 && r.bottom > innerHeight + 2 && !matchMedia("(max-width:760px)").matches;
  const blk = (typeof AD != "undefined" && AD && !AD.hidden) || !!document.querySelector("#uxm:not([hidden])");
  const on = over && vis && !blk; hs.hidden = !on; if (!on) return;
  hs.style.left = Math.max(0, r.left) + "px"; hs.style.width = Math.min(r.width, innerWidth - Math.max(0, r.left)) + "px";
  hs.firstChild.style.width = w.scrollWidth + "px";
  if (Math.abs(hs.scrollLeft - w.scrollLeft) > 1) { lock = 1; hs.scrollLeft = w.scrollLeft }
 }
 hs.addEventListener("scroll", () => { if (lock) { lock = 0; return } const w = W0(); if (w) w.scrollLeft = hs.scrollLeft });
 document.addEventListener("scroll", e => { const w = W0(); if (e.target === w && !hs.hidden && Math.abs(hs.scrollLeft - w.scrollLeft) > 1) { lock = 1; hs.scrollLeft = w.scrollLeft } }, true);
 addEventListener("scroll", upd, { passive: true }); addEventListener("resize", upd);
 new ResizeObserver(upd).observe(document.body); setInterval(upd, 800); upd();
})();

/* ===== Shelfff 2.3: профіль — зображення й особисті замітки ===== */
const U4AV = [
 ["flask", "Колба", "#0b6b73", '<path d="M9 3h6M10 3v6L5 18a2 2 0 0 0 2 3h10a2 2 0 0 0 2-3l-5-9V3"/><path d="M7.5 14h9"/>'],
 ["tube", "Пробірка", "#2a6aa0", '<path d="M14 3l7 7"/><path d="M15.5 4.5L6 14a3 3 0 0 0 4 4l9.5-9.5"/><path d="M8 12h6"/>'],
 ["atom", "Атом", "#6b4fbb", '<ellipse cx="12" cy="12" rx="9" ry="3.6"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(60 12 12)"/><ellipse cx="12" cy="12" rx="9" ry="3.6" transform="rotate(120 12 12)"/><circle cx="12" cy="12" r="1.4" fill="currentColor"/>'],
 ["leaf", "Листок", "#2e8b57", '<path d="M5 19c0-8 5-13 14-14 0 9-5 14-13 14z"/><path d="M5 19l8-8"/>'],
 ["gem", "Кристал", "#0e8fa3", '<path d="M6 4h12l3 5-9 11L3 9z"/><path d="M3 9h18M12 20L9 9l3-5 3 5z"/>'],
 ["sun", "Сонце", "#c98a0b", '<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.9 4.9l1.4 1.4M17.7 17.7l1.4 1.4M2 12h2M20 12h2M4.9 19.1l1.4-1.4M17.7 6.3l1.4-1.4"/>'],
 ["moon", "Місяць", "#3f51b5", '<path d="M20 14.5A8 8 0 1 1 9.5 4a6.5 6.5 0 0 0 10.5 10.5z"/>'],
 ["mount", "Гори", "#475569", '<path d="M3 20l6-10 4 6 3-4 5 8z"/><circle cx="17" cy="6" r="2"/>'],
 ["wave", "Хвиля", "#1f7fae", '<path d="M2 8c3 0 3-3 6-3s3 3 6 3 3-3 6-3M2 14c3 0 3-3 6-3s3 3 6 3 3-3 6-3M2 20c3 0 3-3 6-3s3 3 6 3 3-3 6-3"/>'],
 ["star", "Зірка", "#c2549a", '<path d="M12 3l2.7 5.6 6.1.9-4.4 4.3 1 6.1L12 17l-5.4 2.9 1-6.1L3.2 9.5l6.1-.9z"/>'],
 ["bolt", "Блискавка", "#d2691e", '<path d="M13 2L4 14h7l-1 8 9-12h-7z"/>'],
 ["rocket", "Ракета", "#b83b4b", '<path d="M12 15l-3-3c1-5 4-8 10-9-1 6-4 9-9 10z"/><path d="M9 12l-4 1-2 3 4 1M12 15l-1 4 3 2 1-4"/><circle cx="15" cy="9" r="1" fill="currentColor"/>']
];
const U4JOB = [
 ["eng", "Інженер", "#2a6aa0", '<circle cx="12" cy="12" r="2.6"/><path d="M12 3v2.2M12 18.8V21M3 12h2.2M18.8 12H21M5.6 5.6l1.6 1.6M16.8 16.8l1.6 1.6M5.6 18.4l1.6-1.6M16.8 7.2l1.6-1.6"/><circle cx="12" cy="12" r="6.2"/>'],
 ["store", "Комірник", "#a0651b", '<rect x="3" y="12" width="8" height="8" rx="1"/><rect x="13" y="12" width="8" height="8" rx="1"/><rect x="8" y="4" width="8" height="8" rx="1"/><path d="M7 12v3M17 12v3M12 4v3"/>'],
 ["qc", "Контроль якості", "#2e8b57", '<circle cx="10.5" cy="10.5" r="6.5"/><path d="M15.5 15.5L21 21"/><path d="M7.5 10.5l2 2 3.5-3.5"/>'],
 ["lab", "Лаборант", "#6b4fbb", '<path d="M5 21h14"/><path d="M8 21v-1.5A6.5 6.5 0 0 1 17.5 14"/><path d="M10 3.5l3.8 1.4-3 8.2L7 11.7z"/><path d="M8.3 12.5l-1 2.6h3.4"/>'],
 ["tech", "Технолог", "#0b6b73", '<path d="M8 3h8M9 3v5l-4.6 9.2A2 2 0 0 0 6.2 20h11.6a2 2 0 0 0 1.8-2.8L15 8V3"/><circle cx="12" cy="15" r="2"/><path d="M12 11.8v1.2M12 17v1.2M8.8 15H10M14 15h1.2"/>'],
 ["boss", "Керівник", "#334155", '<rect x="3" y="7" width="18" height="13" rx="2"/><path d="M9 7V5a2 2 0 0 1 2-2h2a2 2 0 0 1 2 2v2M3 13h18"/><path d="M11 12.5v2h2v-2"/>'],
 ["sup", "Постачання", "#d2691e", '<path d="M2 6h12v10H2z"/><path d="M14 9h4l3 3v4h-7"/><circle cx="6" cy="18" r="2"/><circle cx="17" cy="18" r="2"/>'],
 ["metr", "Метролог", "#0e8fa3", '<path d="M4 17a8 8 0 1 1 16 0"/><path d="M12 17l4-5"/><circle cx="12" cy="17" r="1.3" fill="currentColor"/><path d="M6.6 11.6l1 1M12 7v1.5M17.4 11.6l-1 1"/>'],
 ["safe", "Охорона праці", "#b83b4b", '<path d="M12 3l8 3v6c0 5-3.4 8-8 9-4.6-1-8-4-8-9V6z"/><path d="M12 9v6M9 12h6"/>'],
 ["anal", "Аналітик", "#3f51b5", '<path d="M4 20V4M4 20h16"/><path d="M8 16v-4M12 16V8M16 16v-6"/>'],
 ["it", "IT / адміністратор", "#475569", '<rect x="4" y="5" width="16" height="11" rx="1.5"/><path d="M2 19h20"/><path d="M10 9l-2 1.5 2 1.5M14 9l2 1.5-2 1.5"/>']
];
const U4ALL = () => U4JOB.concat(U4AV);
const U4I = {
 user: '<circle cx="12" cy="8" r="4"/><path d="M4 21a8 8 0 0 1 16 0"/>',
 pin: '<path d="M9 4h6l-1 6 4 4H6l4-4z"/><path d="M12 14v7"/>',
 edit: '<path d="M4 20h4L19 9l-4-4L4 16z"/><path d="M13.5 6.5l4 4"/>',
 del: '<path d="M5 7h14M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>'
};
const u4Svg = (p, s = 20) => `<svg width="${s}" height="${s}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${p}</svg>`;
const U4MAXN = 50, U4MAXL = 1000;
let U4 = { av: "", notes: [] }, U4UID = "", U4LOC = false, U4ED = null, U4DEL = null;

function u4Key() { try { const u = auth.currentUser; return u ? (u.uid || u.email || "") : "" } catch (e) { return "" } }
function u4Local(w) { try { const k = "u4p-" + U4UID; if (w) localStorage.setItem(k, JSON.stringify(U4)); else { const v = JSON.parse(localStorage.getItem(k) || "null"); if (v) return v } } catch (e) { } return null }
function u4Clean(d) {
 const o = { av: U4ALL().some(a => a[0] == (d && d.av)) ? d.av : "", notes: [] };
 for (const n of (d && Array.isArray(d.notes) ? d.notes : []).slice(0, U4MAXN)) if (n && typeof n.text == "string" && n.text.trim()) o.notes.push({ id: String(n.id || Date.now() + Math.random()).slice(0, 40), t: +n.t || Date.now(), u: +n.u || +n.t || Date.now(), pin: !!n.pin, text: n.text.slice(0, U4MAXL) });
 return o
}
async function u4Load() {
 const k = u4Key(); if (!k || k == U4UID) return; U4UID = k;
 U4 = u4Clean(u4Local()); u3AvPaint();
 try { const s = await getDoc(doc(db, "prefs", k)); if (s.exists()) { U4 = u4Clean(s.data()); u4Local(true) } U4LOC = false } catch (e) { U4LOC = true }
 u3AvPaint(); u4Refresh();
}
let u4ST = null;
function u4Save() {
 u4Local(true); u3AvPaint(); clearTimeout(u4ST);
 u4ST = setTimeout(async () => { try { await setDoc(doc(db, "prefs", U4UID), { av: U4.av, notes: U4.notes, at: Date.now() }); if (U4LOC) { U4LOC = false; u4Refresh() } } catch (e) { if (!U4LOC) { U4LOC = true; u4Refresh() } } }, 400);
}
/* аватар: обране зображення або ініціали */
function u4AvHTML(big) { const a = U4ALL().find(x => x[0] == U4.av); return a ? `<span class="u4ai" style="background:${a[2]}">${u4Svg(a[3], big ? 24 : 21)}</span>` : esc(u3Ini()) }
u3AvPaint = function () { const h = u4AvHTML(false); for (const e of document.querySelectorAll("#u3av,#u4av")) if (e.innerHTML != h) e.innerHTML = h; const b = document.querySelector("#u3am .u3ava.big"); if (b) b.innerHTML = u4AvHTML(true) };

function u4Job() { const j = U4JOB.find(x => x[0] == U4.av); return j ? j[1] : "" }
function u4Sorted() { return U4.notes.slice().sort((a, b) => (b.pin - a.pin) || (b.u - a.u)) }
function u4When(t) { const d = new Date(t), n = new Date(); return (d.toDateString() == n.toDateString() ? "сьогодні" : dayL(t)) + " " + tmL(t) }
function u4NoteH(n) {
 if (U4ED == n.id) return `<div class="u4n ed" data-u4id="${esc(n.id)}"><textarea class="u4et" maxlength="${U4MAXL}" rows="3" aria-label="Текст замітки">${esc(n.text)}</textarea><div class="u4na"><button type="button" class="btn p" data-u4es>Зберегти</button><button type="button" class="btn" data-u4ec>Скасувати</button></div></div>`;
 return `<div class="u4n${n.pin ? " pin" : ""}" data-u4id="${esc(n.id)}"><p>${esc(n.text)}</p><div class="u4nf"><span class="mut">${n.pin ? "Закріплено · " : ""}${u4When(n.u)}</span><span class="u4na"><button type="button" class="u4b${n.pin ? " on" : ""}" data-u4pin aria-pressed="${n.pin}" title="${n.pin ? "Відкріпити" : "Закріпити: показувати в «Моєму дні»"}" aria-label="${n.pin ? "Відкріпити" : "Закріпити"}">${u4Svg(U4I.pin, 18)}</button><button type="button" class="u4b" data-u4ed title="Змінити" aria-label="Змінити">${u4Svg(U4I.edit, 18)}</button><button type="button" class="u4b${U4DEL == n.id ? " del" : ""}" data-u4del title="Видалити" aria-label="${U4DEL == n.id ? "Натисніть ще раз, щоб видалити" : "Видалити"}">${U4DEL == n.id ? "Видалити?" : u4Svg(U4I.del, 18)}</button></span></div></div>`
}
function u4ListH() { const L = u4Sorted(); return L.length ? L.map(u4NoteH).join("") : `<p class="mut u4e">Заміток поки немає. Запишіть, що не забути: замовити реактив, перевірити полицю, номер постачальника.</p>` }
function u4Prof() {
 const em = me(), role = { admin: "Адміністратор", editor: "Редактор", viewer: "Лише перегляд", guest: "Гість" }[u2Role()] || "";
 const opt = (id, nm, lab) => { const a = U4ALL().find(x => x[0] == id), on = U4.av == id; return `<button type="button" class="u4o${lab ? " u4ol" : ""}${on ? " on" : ""}" data-u4av="${id}" role="radio" aria-checked="${on}" title="${nm}" aria-label="${nm}"><span class="u4oc">${a ? `<span class="u4ai" style="background:${a[2]}">${u4Svg(a[3], 26)}</span>` : `<span class="u4ai u4in">${esc(u3Ini())}</span>`}</span>${lab ? `<small>${esc(nm)}</small>` : ""}</button>` };
 const g = `<p class="u4sub mut">За посадою</p><div class="u4g u4gj">${U4JOB.map(a => opt(a[0], a[1], true)).join("")}</div><p class="u4sub mut">Інші</p><div class="u4g">${opt("", "Ініціали")}${U4AV.map(a => opt(a[0], a[1])).join("")}</div>`;
 const h = `<div class="u4p"><div class="u4hd"><span class="u3ava u4big">${u4AvHTML(true)}</span><span><b>${esc(MYU && MYU.name || em)}</b><span class="mut u4role">${esc([u4Job(), role].filter(Boolean).join(" · "))}${MYU && MYU.name ? " · " + esc(em) : ""}</span></span></div>
<h3 class="u4h">Зображення профілю</h3><div role="radiogroup" aria-label="Зображення профілю">${g}</div>
<h3 class="u4h">Мої замітки <span class="mut">бачите лише ви</span></h3>
<div class="u4new"><textarea id="u4t" maxlength="${U4MAXL}" rows="3" placeholder="Нова замітка…" aria-label="Нова замітка"></textarea><div class="u4na"><span class="mut u4cnt"></span><button type="button" class="btn p" data-u4add>Додати замітку</button></div></div>
<div class="u4l">${u4ListH()}</div><p class="mut u4loc"${U4LOC ? "" : " hidden"}>Немає зв’язку з базою: замітки поки збережено лише на цьому пристрої.</p></div>`;
 const m = uModal("Мій профіль", h); m.dataset.k = "u4";
 u4Cnt();
}
function u4Refresh() {
 const m = document.querySelector('#uxm[data-k="u4"]'); if (!m || m.hidden) return;
 const l = m.querySelector(".u4l"); if (l) l.innerHTML = u4ListH();
 const g = m.querySelectorAll("[data-u4av]"); g.forEach(b => { const on = b.dataset.u4av == U4.av; b.classList.toggle("on", on); b.setAttribute("aria-checked", on) });
 const hd = m.querySelector(".u4big"); if (hd) hd.innerHTML = u4AvHTML(true);
 const rl = m.querySelector(".u4role"); if (rl) { const role = { admin: "Адміністратор", editor: "Редактор", viewer: "Лише перегляд", guest: "Гість" }[u2Role()] || ""; rl.textContent = [u4Job(), role].filter(Boolean).join(" · ") + (MYU && MYU.name ? " · " + me() : "") }
 const lc = m.querySelector(".u4loc"); if (lc) lc.hidden = !U4LOC;
 u4Cnt();
}
function u4Cnt() { const t = $("#u4t"), c = document.querySelector(".u4cnt"); if (!t || !c) return; const n = t.value.length; c.textContent = n > U4MAXL * .8 ? `${n} / ${U4MAXL}` : U4.notes.length >= U4MAXN ? `Досягнуто ліміту: ${U4MAXN} заміток` : "" }

document.addEventListener("input", e => { if (e.target.id == "u4t") u4Cnt() });
document.addEventListener("keydown", e => { if ((e.ctrlKey || e.metaKey) && e.key == "Enter" && e.target.id == "u4t") { e.preventDefault(); document.querySelector("[data-u4add]").click() } });
document.addEventListener("click", e => {
 const t = e.target, b = t.closest("[data-u4av],[data-u4add],[data-u4pin],[data-u4ed],[data-u4es],[data-u4ec],[data-u4del],[data-u4open],#u4av");
 if (!b) { if (U4DEL && !t.closest("[data-u4del]")) { U4DEL = null; u4Refresh() } return }
 if (b.id == "u4av" || b.dataset.u4open != null) { u4Prof(); return }
 if (b.dataset.u4av != null) { U4.av = b.dataset.u4av; u4Save(); u4Refresh(); return }
 if (b.dataset.u4add != null) {
  const x = $("#u4t"), v = (x.value || "").trim().slice(0, U4MAXL); if (!v) { x.focus(); return }
  if (U4.notes.length >= U4MAXN) { toast(`Можна зберегти до ${U4MAXN} заміток. Видаліть непотрібні.`); return }
  const now = Date.now(); U4.notes.push({ id: now.toString(36) + Math.random().toString(36).slice(2, 6), t: now, u: now, pin: false, text: v });
  x.value = ""; u4Save(); u4Refresh(); x.focus(); return
 }
 const card = b.closest("[data-u4id]"), n = card && U4.notes.find(z => z.id == card.dataset.u4id); if (!n) return;
 if (b.dataset.u4pin != null) { n.pin = !n.pin; u4Save(); u4Refresh(); return }
 if (b.dataset.u4ed != null) { U4ED = n.id; U4DEL = null; u4Refresh(); const a = document.querySelector(".u4et"); if (a) { a.focus(); a.setSelectionRange(a.value.length, a.value.length) } return }
 if (b.dataset.u4ec != null) { U4ED = null; u4Refresh(); return }
 if (b.dataset.u4es != null) { const v = (card.querySelector(".u4et").value || "").trim().slice(0, U4MAXL); if (v) { n.text = v; n.u = Date.now() } else U4.notes = U4.notes.filter(z => z !== n); U4ED = null; u4Save(); u4Refresh(); return }
 if (b.dataset.u4del != null) { if (U4DEL != n.id) { U4DEL = n.id; u4Refresh(); return } U4.notes = U4.notes.filter(z => z !== n); U4DEL = null; u4Save(); u4Refresh(); toast("Замітку видалено"); return }
}, true);

/* «Мій день»: закріплені замітки й підказка налаштувати профіль */
const _u4Day = u2Day;
u2Day = function () {
 const r = _u4Day.apply(this, arguments);
 try {
  const m = document.querySelector('#uxm[data-k="u2day"]'), f = m && m.querySelector(".u2df"); if (!f) return r;
  const P = u4Sorted().filter(n => n.pin);
  let h = "";
  if (P.length) h += `<h3>Мої замітки</h3><div class="u4dl">${P.slice(0, 5).map(n => `<button type="button" class="u4dn" data-u4open><span>${esc(n.text.length > 160 ? n.text.slice(0, 160) + "…" : n.text)}</span></button>`).join("")}</div>`;
  else if (!U4.av && !U4.notes.length) h += `<button type="button" class="u4tip" data-u4open>${u4Svg(U4I.user, 20)}<span><b>Налаштуйте профіль</b><span class="mut">Оберіть зображення і створіть замітку, щоб нічого не забути.</span></span></button>`;
  if (h) f.insertAdjacentHTML("beforebegin", h);
 } catch (e) { }
 return r
};

/* меню профілю отримує пункт «Мій профіль і замітки» */
U3I.user = U4I.user;
const _u4MO = u3MenuOpen;
u3MenuOpen = function (v, quiet) {
 const r = _u4MO.apply(this, arguments);
 const p = $("#u3am");
 if (p && !p.hidden && !p.querySelector("[data-u4open]")) {
  const n = U4.notes.length, hd = p.querySelector(".u3mh");
  const jb = u4Job(), rs = hd && hd.querySelector(".mut"); if (jb && rs && !rs.dataset.j) { rs.dataset.j = 1; rs.textContent = jb + " · " + rs.textContent }
  if (hd) hd.insertAdjacentHTML("afterend", `<button type="button" class="u3mi" data-u4open>${u3Ic("user")}<span>Мій профіль і замітки${n ? ` <em class="u4c">${n}</em>` : ""}</span></button>`);
  u3AvPaint();
 }
 return r
};
document.addEventListener("click", e => { if (e.target.closest("#u3am [data-u4open]")) setTimeout(() => u3MenuOpen(false), 0) });

/* попередній вигляд: кружечок профілю в шапці */
if (!U3ON) { const t = setInterval(() => { const h = $(".hdr"); if (!h) return; clearInterval(t); if ($("#u4av")) return; const hl = $("#hlp"); (hl || h.lastChild).insertAdjacentHTML("afterend", `<button type="button" class="u3ava" id="u4av" aria-label="Мій профіль і замітки" title="Мій профіль і замітки"></button>`); u3AvPaint() }, 100) }

/* завантажити профіль, щойно користувач увійшов */
setInterval(() => { const k = u4Key(); if (k && k != U4UID) u4Load(); if (!k && U4UID) { U4UID = ""; U4 = { av: "", notes: [] }; u3AvPaint() } }, 700);

/* ===== Shelfff 2.4: карта складу. Секції-стелажі й тип місця зберігання ===== */
const U5K = [
 ["shelf", "Звичайна полиця", "#7a8594", '<path d="M5 4v16M19 4v16M5 9h14M5 15h14"/>'],
 ["fridge", "Холодильник 2–8 °C", "#2b7bd6", '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 10h12M9 6v2M9 13v3"/>'],
 ["freezer", "Морозильник −20 °C", "#1596b8", '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.6 12 6.2l2.5-1.6M9.5 19.4 12 17.8l2.5 1.6"/>'],
 ["flam", "Шафа ЛЗР", "#e0532f", '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M12 7.6c1.9 1.8 2.6 3.2 2.6 4.7a2.6 2.6 0 0 1-5.2 0c0-1 .4-1.7 1-2.2.1.7.4 1.1.9 1.3 0-1.4.2-2.5.7-3.8z"/><path d="M8.5 18h7"/>'],
 ["acid", "Кислотна шафа", "#8a5cd6", '<rect x="5" y="3" width="14" height="18" rx="1.5"/><path d="M12 7.5s-3 3.4-3 5.6a3 3 0 0 0 6 0c0-2.2-3-5.6-3-5.6z"/><path d="M8.5 18h7"/>'],
 ["hood", "Витяжна шафа", "#2f9e6b", '<path d="M4 20v-9l4-6h8l4 6v9M4 11h16M9 15.5h6"/>'],
 ["safe", "Сейф", "#5d6b7a", '<rect x="4" y="4" width="16" height="15" rx="2"/><circle cx="12" cy="11.5" r="3"/><path d="M12 8.5v1M12 13.5v1M9 11.5h1M14 11.5h1M7 19v2M17 19v2"/>']
];
const u5KO = id => U5K.find(k => k[0] == id);
const u5Ic = (id, s = 18) => { const k = u5KO(id) || U5K[0]; return `<svg class="u5i" viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="${k[2]}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${k[3]}</svg>` };
const u5Kind = (rid, sh) => { const r = S.rooms.find(x => x.id == rid); const k = r && r.shk && r.shk[sh]; return k && u5KO(k) ? k : "" };
const u5Need = r => { const s = (r.stc || []).join(" "); return /−20|-20/.test(s) ? "freezer" : /2–8|2-8/.test(s) ? "fridge" : "" };
const u5Hood = r => (r.stc || []).some(s => /витяж/i.test(s));
const u5G = (r, c) => (r.ghs || []).includes(c);

/* одна причина на позицію: що саме не так із місцем */
function u5ItemIssue(r, rid, sh) {
 const k = u5Kind(rid, sh), nd = u5Need(r);
 if (nd) {
  if (k) { if (k != nd) return ["cold", nd == "fridge" ? "Потребує 2–8 °C, а стоїть не в холодильнику" : "Потребує −20 °C, а стоїть не в морозильнику"] }
  else if (!uColdRoom(rid)) return ["cold", `Потребує холоду, а лежить у «${roomName(rid)}»`];
  if (k == "fridge" && u5G(r, "02")) return ["fl", "Легкозаймисте у звичайному холодильнику: потрібен вибухобезпечний"];
  return null
 }
 if (!k) return null;
 if (u5Hood(r) && k != "hood") return ["hood", "Має стояти у витяжній шафі"];
 if (u5G(r, "02") && k != "flam" && k != "hood") return ["fl", k == "fridge" || k == "freezer" ? "Легкозаймисте в холодильнику: потрібен вибухобезпечний" : "Легкозаймисте поза шафою ЛЗР"];
 if (u5G(r, "05") && k != "acid" && k != "hood") return ["ac", "Корозійне поза кислотною шафою"];
 if (u5G(r, "06") && k != "safe" && k != "hood") return ["tx", "Токсичне поза сейфом"];
 return null
}
uShelfWarn = function (rid, sh) {
 const L = S.rows.filter(r => rm(r) == rid && r.shelf == sh), w = [], has = c => L.filter(r => u5G(r, c)), nm = a => a.map(r => r.name);
 const uq = a => [...new Set(a)], ox = has("03"), fl = has("02"), xp = has("01");
 if (ox.length && fl.length) w.push(`Окисник (${uq(nm(ox)).slice(0, 2).join(", ")}) поруч із легкозаймистим (${uq(nm(fl)).slice(0, 2).join(", ")})`);
 if (xp.length && fl.length) w.push(`Вибухова речовина поруч із легкозаймистою`);
 const G = new Map();
 for (const r of L) { const x = u5ItemIssue(r, rid, sh); if (x) { const g = G.get(x[1]) || []; g.push(r.name); G.set(x[1], g) } }
 for (const [t, n] of G) w.push(`${t}: ${uq(n).slice(0, 3).join(", ")}`);
 return w
};
const _u5IW = uItemWarn;
uItemWarn = function (r) {
 const w = _u5IW(r).filter(x => !/^Потребує холоду/.test(x)), x = u5ItemIssue(r, rm(r), r.shelf);
 if (x) { const k = u5KO(u5Kind(rm(r), r.shelf)); w.push(x[1] + (k ? ` (зараз: ${k[1].toLowerCase()})` : "")) }
 return w
};

/* ---------- карта: стелаж із секціями ---------- */
function u5Rack(rid, sh, q) {
 const L = S.rows.filter(r => rm(r) == rid && r.shelf == sh), T = dISO(), T7 = dISO(new Date(Date.now() + 7 * 864e5));
 const secs = [...new Set(L.map(r => r.sec || ""))].sort((a, b) => !a ? 1 : !b ? -1 : a.localeCompare(b, "uk"));
 if (!secs.length) return `<span class="u5rk"><span class="u5r em"><b>—</b><span class="u5d"></span><em>порожньо</em></span></span>`;
 const me = u2MT && u2MT.rid == rid && u2MT.sh == sh;
 return `<span class="u5rk">${secs.map(s => {
  const R = L.filter(r => (r.sec || "") == s), hit = q && R.some(r => u2Hit(r, q)), on = me && u2MT.sec && u2MT.sec == s;
  const dots = R.slice(0, 12).map(r => { const c = ex(r) == "bad" ? "bad" : r.exp && r.exp >= T && r.exp <= T7 ? "soon" : isLowX(r) ? "low" : "ok"; return `<i class="${c}${q && u2Hit(r, q) ? " h" : ""}"></i>` }).join("") + (R.length > 12 ? `<small>+${R.length - 12}</small>` : "");
  return `<span class="u5r${hit ? " hit" : ""}${on ? " on" : ""}" data-u5sec="${esc(s)}" role="button" tabindex="0" title="${esc(shL(sh))} → ${s ? "секція " + esc(s) : "без секції"}"><b>${s ? esc(s) : "—"}</b><span class="u5d">${dots}</span><em>${R.length}</em></span>`
 }).join("")}</span>`
}
function u5Hits(rid, sh, q) {
 const H = S.rows.filter(r => rm(r) == rid && r.shelf == sh && u2Hit(r, q)), G = new Map();
 H.forEach(r => { const k = r.sec || ""; if (!G.has(k)) G.set(k, new Map()); const m = G.get(k); m.set(r.name, (m.get(r.name) || 0) + 1) });
 const out = [...G].sort((a, b) => !a[0] ? 1 : !b[0] ? -1 : a[0].localeCompare(b[0], "uk")).slice(0, 3).map(([s, m]) => { const N = [...m]; return `<span><b>→ ${s ? esc(s) : "без секції"}</b> ${N.slice(0, 2).map(([n, k]) => esc(n) + (k > 1 ? ` ×${k}` : "")).join(", ")}${N.length > 2 ? ` і ще ${N.length - 2}` : ""}</span>` });
 return out.join("") + (G.size > 3 ? `<span>і ще ${G.size - 3} секції</span>` : "")
}
const _u5Map = u2Map;
u2Map = function (o = {}) {
 _u5Map(o);
 const m = uMod; if (!m || m.dataset.k != "u2map") return;
 const rid = u2MR, q = (u2MQ || "").trim();
 m.querySelectorAll(".u2c[data-u2sh]").forEach(c => {
  const sh = c.dataset.u2sh, k = u5Kind(rid, sh), ko = u5KO(k || "shelf"), w = uShelfWarn(rid, sh);
  c.dataset.u5kind = k || "none";
  const old = c.querySelector(".u2s"), rk = u5Rack(rid, sh, q);
  if (old) old.outerHTML = rk; else c.querySelector(".u2h").insertAdjacentHTML("afterend", rk);
  c.querySelector(".u2h").insertAdjacentHTML("afterend", `<span class="u5kc${k ? "" : " no"}"${RO ? "" : ` data-u5k="${esc(sh)}" role="button" tabindex="0" aria-label="Тип місця: ${esc(k ? ko[1] : "не вказано")}. Змінити"`}>${u5Ic(k || "shelf", 16)}<span>${k ? esc(ko[1]) : RO ? "Тип не вказано" : "Вказати тип місця"}</span>${RO ? "" : "<u>▾</u>"}</span>`);
  if (w.length) c.querySelector(".u5rk").insertAdjacentHTML("afterend", `<span class="u5w" title="${esc(w.join(". "))}"><span>⚠ ${esc(w[0])}</span>${w.length > 1 ? `<b>і ще ${w.length - 1} ${uPl(w.length - 1, "попередження", "попередження", "попереджень")}</b>` : ""}</span>`);
  if (w.length) c.classList.add("u5bad");
  const f = c.querySelector(".u2f"); if (f && q) f.innerHTML = u5Hits(rid, sh, q);
 });
 const sm = m.querySelector(".u2sum");
 if (sm && q) {
  const G = new Map(); S.rows.filter(r => u2Hit(r, q)).forEach(r => { const key = [rm(r), r.shelf, r.sec || ""].join("\u0001"); const g = G.get(key) || { r, n: 0 }; g.n++; G.set(key, g) });
  const L = [...G.values()].sort((a, b) => (rm(a.r) == rid ? 0 : 1) - (rm(b.r) == rid ? 0 : 1));
  if (L.length) sm.insertAdjacentHTML("afterend", `<div class="u5p">${L.slice(0, 6).map(({ r, n }) => `<button type="button" data-u5go="${esc(rm(r))}" data-u5gs="${esc(r.shelf)}" data-u5gc="${esc(r.sec || "")}">${rm(r) != rid ? `<span class="mut">${esc(roomName(rm(r)))} · </span>` : ""}<b>${esc(shL(r.shelf))} → ${r.sec ? esc(r.sec) : "без секції"}</b> <span>${esc(r.name)}${n > 1 ? ` ×${n}` : ""}</span></button>`).join("")}${L.length > 6 ? `<span class="mut">і ще ${L.length - 6} місць</span>` : ""}</div>`)
 } else if (sm && !RO) sm.textContent = "Натисніть полицю, щоб відкрити її в списку, або секцію, щоб перейти просто до неї. Тип місця змінюється кнопкою під назвою полиці.";
 const lg = m.querySelector(".u2lg");
 if (lg) lg.insertAdjacentHTML("beforeend", `<span class="u5lg">${U5K.slice(1).map(k => `<span>${u5Ic(k[0], 14)} ${esc(k[1])}</span>`).join("")}</span>`);
};

/* перейти до секції в списку */
function u5GoSec(rid, sh, sec) {
 u2MT = null; u2GoShelf(rid, sh);
 setTimeout(() => {
  const L = [...document.querySelectorAll("#tb tr[data-id]")].filter(tr => tr.dataset.rm == rid && tr.dataset.sh == sh && ((byId(tr.dataset.id) || {}).sec || "") == sec);
  if (!L.length) return;
  L[0].scrollIntoView({ behavior: "smooth", block: "center" });
  L.forEach(tr => { try { tr.animate([{ background: "rgba(246,181,17,.38)" }, { background: "transparent" }], { duration: 2200 }) } catch (e) {} });
  toast(`${shL(sh)} → ${sec ? "секція " + sec : "без секції"}: ${L.length} поз.`)
 }, 160)
}

/* ---------- меню вибору типу місця ---------- */
let u5KM = null;
function u5KClose() { if (u5KM) { u5KM.remove(); u5KM = null } }
function u5KOpen(a, rid, sh) {
 u5KClose(); const cur = u5Kind(rid, sh);
 u5KM = document.createElement("div"); u5KM.id = "u5km"; u5KM.setAttribute("role", "menu");
 u5KM.innerHTML = `<div class="u5kt">${esc(roomName(rid))} · ${esc(shL(sh))}</div>` + U5K.map(k => `<button type="button" role="menuitemradio" aria-checked="${cur == k[0]}" class="${cur == k[0] ? "on" : ""}" data-u5kv="${k[0]}">${u5Ic(k[0], 18)}<span>${esc(k[1])}</span></button>`).join("") + (cur ? `<button type="button" data-u5kv="" class="u5kx">Не вказувати тип</button>` : "");
 u5KM.dataset.rid = rid; u5KM.dataset.sh = sh; document.body.append(u5KM);
 const rc = a.getBoundingClientRect(), w = u5KM.offsetWidth, h = u5KM.offsetHeight;
 u5KM.style.left = Math.max(8, Math.min(rc.left, innerWidth - w - 8)) + "px";
 u5KM.style.top = (rc.bottom + h + 8 > innerHeight && rc.top > h + 8 ? rc.top - h - 4 : Math.min(rc.bottom + 4, innerHeight - h - 8)) + "px";
 const f = u5KM.querySelector(".on") || u5KM.querySelector("button"); if (f) f.focus()
}
function u5KSet(rid, sh, k) {
 if (RO) return; u5KClose();
 W(setDoc(doc(db, "rooms", rid), { shk: { [sh]: k } }, { merge: true }));
 const ko = u5KO(k); toast(ko ? `${shL(sh)}: ${ko[1].toLowerCase()}` : "Тип місця прибрано");
 setTimeout(() => { if (uMod && !uMod.hidden && uMod.dataset.k == "u2map") u2Map({ keep: true }) }, 60)
}
addEventListener("click", e => {
 const t = e.target;
 if (u5KM && !u5KM.contains(t) && !t.closest("[data-u5k],[data-u5kh]")) { u5KClose(); if (!t.closest("#uxm")) return }
 const v = t.closest("[data-u5kv]");
 if (v && u5KM) { e.preventDefault(); e.stopPropagation(); u5KSet(u5KM.dataset.rid, u5KM.dataset.sh, v.dataset.u5kv); return }
 const k = t.closest("[data-u5k]");
 if (k) { e.preventDefault(); e.stopPropagation(); if (u5KM && u5KM.dataset.sh == k.dataset.u5k) { u5KClose(); return } u5KOpen(k, u2MR, k.dataset.u5k); return }
 const kh = t.closest("[data-u5kh]");
 if (kh) { e.preventDefault(); e.stopPropagation(); if (!RO) u5KOpen(kh, kh.dataset.rm, kh.dataset.sh); return }
 const s = t.closest("[data-u5sec]");
 if (s && s.closest("#uxm")) { e.preventDefault(); e.stopPropagation(); const c = s.closest("[data-u2sh]"); u5GoSec(u2MR, c.dataset.u2sh, s.dataset.u5sec); return }
 const g = t.closest("[data-u5go]");
 if (g) { e.preventDefault(); e.stopPropagation(); u5GoSec(g.dataset.u5go, g.dataset.u5gs, g.dataset.u5gc); return }
}, true);
addEventListener("keydown", e => {
 if (e.key == "Escape" && u5KM) { e.preventDefault(); e.stopPropagation(); u5KClose(); return }
 if ((e.key == "Enter" || e.key == " ") && e.target.matches && e.target.matches("[data-u5sec],[data-u5k]")) { e.preventDefault(); e.target.click() }
}, true);
addEventListener("resize", u5KClose);

/* ---------- значок типу місця в заголовку полиці ---------- */
const _u5Render = render;
render = function () {
 _u5Render();
 document.querySelectorAll("#tb tr.sh").forEach(tr => {
  const k = u5Kind(tr.dataset.rm, tr.dataset.sh), b = tr.querySelector(".shh .tg");
  if (!k || k == "shelf" || !b || tr.querySelector(".u5kh")) return;
  const ko = u5KO(k);
  b.insertAdjacentHTML("afterend", RO ? `<span class="u5kh" title="${esc(ko[1])}">${u5Ic(k, 18)}</span>` : `<button type="button" class="u5kh" data-u5kh data-rm="${esc(tr.dataset.rm)}" data-sh="${esc(tr.dataset.sh)}" title="${esc(ko[1])}. Змінити тип місця" aria-label="${esc(ko[1])}. Змінити тип місця">${u5Ic(k, 18)}</button>`)
 })
};

/* ---------- демо: приклад типів місць ---------- */
if (typeof _SK != "undefined") {
 const u5Seed = setInterval(() => {
  try { if (sessionStorage.getItem("u5seed")) { clearInterval(u5Seed); return } } catch (e) {}
  const r1 = (S.roomsRaw || []).find(x => x.id == "r1"), r2 = (S.roomsRaw || []).find(x => x.id == "r2");
  if (!r1 || !r2) return;
  clearInterval(u5Seed); try { sessionStorage.setItem("u5seed", "1") } catch (e) {}
  if ((S.roomsRaw || []).some(x => x.shk)) return;
  W(setDoc(doc(db, "rooms", "r1"), { shk: { "1": "shelf", "2": "shelf", "3": "shelf", "Ніша": "flam" } }, { merge: true }));
  W(setDoc(doc(db, "rooms", "r2"), { shk: { "1": "fridge", "2": "fridge" } }, { merge: true }))
 }, 600)
}

/* ===== Shelfff 2.5: новий вигляд адмін-панелі ===== */
const U6I = {
 ov: '<rect x="4" y="4" width="7" height="7" rx="1.5"/><rect x="13" y="4" width="7" height="7" rx="1.5"/><rect x="4" y="13" width="7" height="7" rx="1.5"/><rect x="13" y="13" width="7" height="7" rx="1.5"/>',
 us: '<circle cx="9" cy="8.5" r="3.2"/><path d="M3.5 19c.6-3.2 2.8-5 5.5-5s4.9 1.8 5.5 5"/><circle cx="17" cy="9.5" r="2.4"/><path d="M15.8 14.3c2.3.2 4 1.7 4.7 4.7"/>',
 ls: '<path d="M9 6h11M9 12h11M9 18h11"/><circle cx="4.5" cy="6" r="1.2"/><circle cx="4.5" cy="12" r="1.2"/><circle cx="4.5" cy="18" r="1.2"/>',
 hq: '<path d="M4 13l2.5-7.5h11L20 13v5.5a1.5 1.5 0 0 1-1.5 1.5h-13A1.5 1.5 0 0 1 4 18.5z"/><path d="M4 13h4.5l1.2 2.2h4.6l1.2-2.2H20"/>',
 dt: '<ellipse cx="12" cy="6" rx="7" ry="2.6"/><path d="M5 6v6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6V6"/><path d="M5 12v6c0 1.4 3.1 2.6 7 2.6s7-1.2 7-2.6v-6"/>',
 sy: '<circle cx="12" cy="12" r="3"/><path d="M12 3.5v2.2M12 18.3v2.2M20.5 12h-2.2M5.7 12H3.5M18 6l-1.6 1.6M7.6 16.4 6 18M18 18l-1.6-1.6M7.6 7.6 6 6"/>',
 q: '<circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/>',
 moon: '<path d="M19 14.5A7.5 7.5 0 0 1 9.5 5a7.5 7.5 0 1 0 9.5 9.5z"/>',
 sun: '<circle cx="12" cy="12" r="4"/><path d="M12 2.5v2M12 19.5v2M2.5 12h2M19.5 12h2M5.3 5.3l1.4 1.4M17.3 17.3l1.4 1.4M5.3 18.7l1.4-1.4M17.3 6.7l1.4-1.4"/>',
 auto: '<circle cx="12" cy="12" r="8"/><path d="M12 4a8 8 0 0 1 0 16z" fill="currentColor"/>',
 cmp: '<path d="M4 7h16M4 12h16M4 17h16"/>',
 go: '<path d="m9 6 6 6-6 6"/>'
};
const u6Ic = (k, s = 18) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${U6I[k] || ""}</svg>`;
const u6LS = { g: k => { try { return localStorage.getItem(k) } catch (e) { return null } }, s: (k, v) => { try { localStorage.setItem(k, v) } catch (e) {} } };

/* тема для всієї програми: авто / світла / темна */
function u6Theme(v) { const r = document.documentElement; if (v == "light" || v == "dark") r.dataset.theme = v; else delete r.dataset.theme; u6LS.s("sklad-theme", v || "auto") }
u6Theme(u6LS.g("sklad-theme") || "auto");

/* пошук по налаштуваннях */
const U6IDX = [
 ["ov", "Потребує уваги", "увага справи огляд"], ["ov", "Найменші залишки", "залишок мало мінімум"], ["ov", "Закупівля й прогноз", "замовити прогноз закупівля"], ["ov", "Активність", "графік списання активність"],
 ["us", "Надати доступ", "доступ запросити email співробітник новий користувач"], ["us", "Запити на доступ", "запит прийняти відхилити"], ["us", "Користувачі", "роль користувач заблокувати пароль адмін редактор"], ["us", "Журнал входів", "вхід пристрій журнал"],
 ["ls", "Довідники", "тип статус тара одиниця список довідник поріг"],
 ["hq", "Заявки гостей", "заявка гість ліміт обмеження чорний список"], ["hq", "Журнал змін", "журнал історія зміни"],
 ["dt", "Резервні копії", "копія резервна хмара json excel експорт розклад автокопія"], ["dt", "Відновити з файлу", "відновити файл json імпорт"], ["dt", "Перенести всю полицю", "перенести полиця масово"], ["dt", "Змінити статус списком", "статус масово змінити"], ["dt", "Повні дублікати", "дублікат дублі"], ["dt", "Кошик", "кошик видалені відновити очистити"],
 ["sy", "Оновити в усіх", "оновлення розіслати версія"], ["sy", "Повідомлення всім", "повідомлення оголошення банер"], ["sy", "Режим обслуговування", "технічні роботи обслуговування"], ["sy", "Використання бази", "обсяг база ліміт фото файли"], ["sy", "Журнал помилок", "помилки збої"]
];
let u6Q = "", u6Go = null;
function u6Search(q) {
 const n = q.trim().toLowerCase(); if (!n) return [];
 const tl = Object.fromEntries(ADTABS);
 return U6IDX.filter(([k, l, w]) => (l + " " + w + " " + tl[k]).toLowerCase().includes(n)).slice(0, 8).map(([k, l]) => ({ k, l, t: tl[k] }))
}
function u6SearchR() {
 const box = AD.querySelector(".u6qr"); if (!box) return;
 const L = u6Search(u6Q);
 box.hidden = !u6Q.trim();
 box.innerHTML = L.length ? L.map((x, i) => `<button type="button" data-u6go="${x.k}" data-u6l="${esc(x.l)}"${i == 0 ? ' class="on"' : ""}><b>${esc(x.l)}</b><span>${esc(x.t)}</span></button>`).join("") : `<p class="mut">Нічого не знайдено. Спробуйте інше слово: «роль», «копія», «статус».</p>`
}
function u6Jump(k, l) {
 u6Q = ""; u6Go = l; admTab(k);
 setTimeout(() => {
  const c = AD.querySelector(".adc"); if (!c) return;
  const el = [...c.querySelectorAll("h3,b,.u6sh")].find(e => e.textContent.trim().startsWith(l));
  const t = el && (el.closest(".adr,.u6card,section") || el);
  if (t) { t.scrollIntoView({ behavior: "smooth", block: "center" }); t.classList.add("u6flash"); setTimeout(() => t.classList.remove("u6flash"), 1800) }
  u6Go = null
 }, 120)
}

/* ---------- Огляд ---------- */
function u6Att() {
 const l = APPC(), bt = bkT(), rq = reqP().length, bd = S.rows.filter(r => ex(r) == "bad").length, L = [];
 if (ACT.length) L.push(["wa", `Заявки гостей: ${ACT.length}`, "Розглянути", 'data-ad="acts"']);
 if (rq) L.push(["wa", `Запити на доступ: ${rq}`, "Відкрити", 'data-adt="us"']);
 if (bd) L.push(["bd", `Прострочено: ${bd} поз.`, "Показати", 'data-ad="bad"']);
 if (!bt || Date.now() - bt > 7 * 864e5) L.push(["wa", bt ? `Резервна копія застаріла (${ago(bt)})` : "Резервної копії ще немає", "Зробити копію зараз", 'data-bk="cloud"']);
 if (l.maint) L.push(["wa", "Увімкнено режим обслуговування", "Керувати", 'data-adt="sy"']);
 if (MYROLE == "") L.push(["wa", "Ролі ще не налаштовано", "Призначити ролі", 'data-adt="us"']);
 return L
}
function u6Days(n, f) {
 const t0 = new Date(); t0.setHours(0, 0, 0, 0); const a = [...Array(n)].map((_, i) => ({ t: t0.getTime() - (n - 1 - i) * 864e5, v: 0 }));
 for (const e of uLOG || []) { if (!f(e)) continue; const i = Math.floor((e.t - a[0].t) / 864e5); if (i >= 0 && i < n) a[i].v++ }
 return a
}
function u6Bars(title, a, unit) {
 const mx = Math.max(1, ...a.map(x => x.v)), sum = a.reduce((s, x) => s + x.v, 0), fmt = t => new Date(t).toLocaleDateString("uk-UA", { day: "numeric", month: "short" });
 return `<div class="u6chart"><div class="u6ct"><b>${title}</b><span class="mut">усього ${sum} ${unit}</span></div>
<div class="u6bars" role="img" aria-label="${esc(title)}: усього ${sum}">${a.map(x => `<i style="--h:${x.v ? Math.max(6, Math.round(x.v / mx * 100)) : 0}%" title="${fmt(x.t)}: ${x.v}"><em>${x.v || ""}</em></i>`).join("")}</div>
<div class="u6ax"><span>${fmt(a[0].t)}</span><span>сьогодні</span></div></div>`
}
function u6Ov(c) {
 const st = c.querySelector(".adst");
 if (st) {
  const L = u6Att();
  st.outerHTML = L.length ? `<div class="u6todo"><div class="u6sh">Потребує уваги <em>${L.length}</em></div>${L.map(([k, t, b, a]) => `<div class="u6ti ${k}"><span class="u6dot"></span><span class="u6tt">${esc(t)}</span><button type="button" class="btn${k == "bd" ? " p" : ""}" ${a}>${b} ${u6Ic("go", 14)}</button></div>`).join("")}</div>`
   : `<div class="u6todo ok"><div class="u6sh">Усе в порядку ✓</div><p class="mut">Термінових справ немає.</p></div>`
 }
 const g = c.querySelector(".adg");
 if (g) {
  const K = [...g.querySelectorAll(".adk")], val = k => parseFloat((k.querySelector("b") || {}).textContent) || 0;
  const rank = k => val(k) == 0 ? 3 : k.classList.contains("bd") ? 0 : k.classList.contains("wa") ? 1 : 2;
  K.sort((a, b) => rank(a) - rank(b)).forEach(k => { if (val(k) == 0) k.classList.add("u6z"); else if (rank(k) < 2) k.classList.add("u6hot"); g.append(k) });
  if (!c.querySelector(".u6charts")) {
   const wo = e => e.a == "qty" && +e.to < +e.fr;
   g.insertAdjacentHTML("afterend", `<div class="u6sh">Активність</div><div class="u6charts">${uLOG ? u6Bars("Зміни за 14 днів", u6Days(14, () => true), "змін") + u6Bars("Списання за 30 днів", u6Days(30, wo), "списань") : `<p class="mut">Журнал ще завантажується…</p>`}</div>`);
   if (!uLOG) try { uLogLoad(30).then(() => { if (!AD.hidden && ADT == "ov") admR(true) }) } catch (e) {}
  }
 }
}

/* ---------- Доступ ---------- */
let u6UF = "", u6UQ = "", u6Sel = new Set();
function u6Ini(s) { const p = String(s || "?").replace(/@.*/, "").split(/[\s._-]+/).filter(Boolean); return ((p[0] || "?")[0] + (p[1] ? p[1][0] : "")).toUpperCase() }
function u6Us(c) {
 const H = [...c.querySelectorAll("h3")], hq = H.find(h => /^Запити на доступ/.test(h.textContent)), hg = H.find(h => /^Надати доступ/.test(h.textContent)), hu = H.find(h => /^Користувачі/.test(h.textContent));
 /* запити вгорі */
 if (hq && hg && reqP().length) { const part = []; let n = hq; do { part.push(n); n = n.nextElementSibling } while (n && n.tagName != "H3"); part.forEach(x => hg.before(x)); part.slice(1).forEach(x => x.classList.add("u6req")) }
 if (!hu) return;
 const rows = []; let n = hu.nextElementSibling; while (n && n.tagName != "H3") { if (n.querySelector("[data-urole]")) rows.push(n); n = n.nextElementSibling }
 if (!rows.length) return;
 const roleOf = r => { const u = ADU.find(x => x.id == r.querySelector("[data-urole]").dataset.urole) || {}; return u.blocked ? "blocked" : (u.role || "none") };
 const cnt = k => rows.filter(r => k == "" ? true : roleOf(r) == k).length;
 const F = [["", "Усі"], ["admin", "Адміни"], ["editor", "Редактори"], ["viewer", "Перегляд"], ["none", "Без ролі"], ["blocked", "Заблоковані"]].filter(([k]) => k == "" || cnt(k));
 const tb = document.createElement("div"); tb.className = "u6ut";
 tb.innerHTML = `<div class="u6uf"><div class="u6chips">${F.map(([k, l]) => `<button type="button" class="${u6UF == k ? "on" : ""}" data-u6uf="${k}">${l} <em>${cnt(k)}</em></button>`).join("")}</div><input type="search" class="u6uq" placeholder="Знайти людину…" value="${esc(u6UQ)}" aria-label="Знайти користувача"></div>
<div class="u6uh" aria-hidden="true"><span></span><span>Користувач</span><span>Роль</span><span>Дії</span></div><div class="u6ul"></div>
<div class="u6bulk" hidden><b></b><select aria-label="Нова роль">${roleOpts("editor")}</select><button type="button" class="btn p" data-u6bulk>Застосувати</button><button type="button" class="btn" data-u6bx>Скасувати</button></div>`;
 hu.after(tb); const ul = tb.querySelector(".u6ul");
 for (const r of rows) {
  const sel = r.querySelector("[data-urole]"), id = sel.dataset.urole, u = ADU.find(x => x.id == id) || {}, k = roleOf(r);
  r.classList.add("u6u"); r.dataset.u6r = k;
  r.insertAdjacentHTML("afterbegin", `<label class="u6ck"><input type="checkbox" data-u6ck="${esc(id)}"${u6Sel.has(id) ? " checked" : ""}${sel.disabled ? " disabled" : ""} aria-label="Вибрати"></label><span class="u6av r-${k}">${esc(u6Ini(u.name || u.email))}</span>`);
  const acts = document.createElement("span"); acts.className = "u6acts"; r.querySelectorAll(":scope>.btn").forEach(b => acts.append(b)); r.append(acts);
  ul.append(r)
 }
 u6UApply(tb)
}
function u6UApply(tb) {
 tb = tb || AD.querySelector(".u6ut"); if (!tb) return; const q = u6UQ.trim().toLowerCase();
 tb.querySelectorAll(".u6u").forEach(r => { r.hidden = !!(u6UF && r.dataset.u6r != u6UF) || !!(q && !r.textContent.toLowerCase().includes(q)) });
 [...u6Sel].forEach(id => { if (!ADU.some(u => u.id == id)) u6Sel.delete(id) });
 const bk = tb.querySelector(".u6bulk"); bk.hidden = !u6Sel.size; bk.querySelector("b").textContent = `Вибрано: ${u6Sel.size}`
}

/* ---------- Дані ---------- */
function u6Dt(c) {
 const kids = [...c.children]; if (!kids.length || c.querySelector(".u6safe")) return;
 const safe = document.createElement("section"), dz = document.createElement("section");
 safe.className = "u6safe"; dz.className = "u6dz";
 safe.innerHTML = `<div class="u6sh">Безпечні дії <span class="mut">копії й експорт нічого не змінюють у базі</span></div>`;
 dz.innerHTML = `<div class="u6sh">⚠ Небезпечна зона <span class="mut">ці дії змінюють або видаляють дані; кожна просить підтвердження</span></div>`;
 let inSafe = true;
 for (const k of kids) {
  if (k.tagName == "H3" && /^Резервні копії/.test(k.textContent)) { k.textContent = "Резервні копії й експорт"; safe.append(k); continue }
  if (inSafe && (k.querySelector("[data-bk]") || k.querySelector("[data-bksch]"))) { safe.append(k); continue }
  if (inSafe && k.tagName == "P" && /Хмарних копій ще немає/.test(k.textContent)) { safe.append(k); continue }
  inSafe = false; dz.append(k)
 }
 c.prepend(safe, dz);
 /* покрокові масові операції */
 dz.querySelectorAll(".adr.adcol").forEach(card => {
  const G = [...card.querySelectorAll(":scope>.adbtn")]; if (!G.length || !card.querySelector("[data-mvsh],[data-msgo]")) return;
  card.classList.add("u6steps");
  const T = card.querySelector("[data-mvsh]") ? ["Звідки й куди", "Перевірте й виконайте"] : ["Які позиції", "Новий статус і виконати"];
  G.forEach((g, i) => g.insertAdjacentHTML("beforebegin", `<p class="u6step"><i>${i + 1}</i>${T[i] || ""}</p>`));
  const b = card.querySelector("[data-mvsh]");
  if (b) {
   const [fr, fs] = (ADM.mfr || "").split("\n"), n = S.rows.filter(r => rm(r) == fr && r.shelf == fs).length;
   b.textContent = n ? `Перенести ${n} поз.` : "Перенести";
   G[0].insertAdjacentHTML("afterend", `<p class="u6step"><i>2</i>${n ? `Перевірте: буде перенесено ${n} поз.` : "На вибраній полиці немає позицій"}</p><div class="adbtn u6go"></div>`);
   card.querySelector(".u6go").append(b)
  }
 });
}
/* підтвердження з переглядом перед небезпечними діями */
const U6ARM = {
 "data-mvsh": () => { const [fr, fs] = (ADM.mfr || "").split("\n"); return `Перенести ${S.rows.filter(r => rm(r) == fr && r.shelf == fs).length} поз.?` },
 "data-msgo": () => `Змінити статус ${bulkRows().length} поз.?`,
 "data-ddup": () => `Прибрати ${dupExtra().length} дублів?`,
 "data-trall": () => `Відновити ${(ADTR || []).length} поз.?`,
 "data-rsok": () => `Відновити ${ADR ? ADR.rows.length : 0} поз.?`
};
AD.addEventListener("click", e => {
 const b = e.target.closest("button"); if (!b || !b.closest(".u6dz")) return;
 const k = Object.keys(U6ARM).find(a => b.hasAttribute(a)); if (!k) return;
 if (b.dataset.u6arm == "1") { b.dataset.u6arm = ""; return }
 e.preventDefault(); e.stopImmediatePropagation();
 const t0 = b.innerHTML; b.dataset.u6arm = "1"; b.classList.add("u6armed"); b.textContent = "Так, " + U6ARM[k]().replace(/^./, c => c.toLowerCase());
 setTimeout(() => { if (b.isConnected && b.dataset.u6arm == "1") { b.dataset.u6arm = ""; b.classList.remove("u6armed"); b.innerHTML = t0 } }, 4000)
}, true);

/* ---------- Система ---------- */
function u6Sy(c) {
 if (c.querySelector(".u6sys")) return;
 const l = APPC(), m = !!l.maint, st = ADST, bt = bkT();
 const fz = b => b < 1048576 ? Math.max(1, Math.round(b / 1024)) + " КБ" : (b / 1048576).toFixed(1) + " МБ";
 const pct = st ? Math.min(100, st.bytes / 1073741824 * 100) : 0, fp = st && st.fb != null ? Math.min(pct, st.fb / 1073741824 * 100) : 0;
 c.insertAdjacentHTML("afterbegin", `<div class="u6sys">
<div class="u6card"><span class="mut">Версія</span><b>${esc(APPV)}</b><span class="mut">розсилка оновлення: ${ago(l.v)}</span><button type="button" class="btn" data-sy="upd">Оновити в усіх</button></div>
<div class="u6card${m ? " wa" : ""}"><span class="mut">Технічні роботи</span><b>${m ? "Увімкнено" : "Вимкнено"}</b><span class="mut">${m ? "редактори лише переглядають" : "усі працюють звично"}</span><button type="button" class="u6sw${m ? " on" : ""}" data-sy="maint" role="switch" aria-checked="${m}" aria-label="Режим технічних робіт"><i></i></button></div>
<div class="u6card"><span class="mut">Обсяг бази</span><b>${st ? fz(st.bytes) : "…"}</b><span class="mut">з 1 ГБ безкоштовних</span><span class="u6vb" title="фото й файли / інші дані"><i class="f" style="width:${fp}%"></i><i style="width:${Math.max(.8, pct - fp)}%"></i></span><span class="u6vl"><span><i class="f"></i>фото й файли</span><span><i></i>дані</span></span></div>
<div class="u6card${!bt || Date.now() - bt > 7 * 864e5 ? " wa" : ""}"><span class="mut">Остання копія</span><b>${bt ? ago(bt) : "ще не було"}</b><span class="mut">${(l.bk && +l.bk.days) ? "автокопія увімкнена" : "автокопія вимкнена"}</span><button type="button" class="btn" data-adt="dt">Копії</button></div>
</div>`);
 for (const q of ['.adr [data-sy="maint"]:not(.u6sw)', '.adr [data-sy="upd"]']) { const mr = c.querySelector(q); if (mr) mr.closest(".adr").classList.add("u6hide") }
}

/* ---------- оболонка ---------- */
const _u6R = admR;
admR = function (force, fresh) {
 const a = document.activeElement;
 if (!force && a && (a.classList.contains("u6q") || a.classList.contains("u6uq")) && AD.contains(a)) return;
 const c0 = AD.querySelector(".adc");
 _u6R(force, fresh);
 if (AD.hidden) return;
 if (c0 && AD.querySelector(".adc") === c0) return;
 AD.classList.add("u6"); AD.classList.toggle("u6c", u6LS.g("u6c") == "1");
 const t = AD.querySelector(".adt"), h = AD.querySelector(".adh"), c = AD.querySelector(".adc");
 if (t) {
  t.querySelectorAll("[data-adt]").forEach(b => { if (!b.querySelector("svg")) b.insertAdjacentHTML("afterbegin", u6Ic(b.dataset.adt, 18)) });
  const on = t.querySelector(".on"); if (on && t.scrollWidth > t.clientWidth) { const x = on.offsetLeft - (t.clientWidth - on.offsetWidth) / 2; t.scrollLeft = Math.max(0, x) }
  const sh = () => { t.classList.toggle("u6fl", t.scrollLeft > 4); t.classList.toggle("u6fr", t.scrollLeft + t.clientWidth < t.scrollWidth - 4) }; t.onscroll = sh; sh();
 }
 if (h && !h.querySelector(".u6qw")) {
  const th = u6LS.g("sklad-theme") || "auto", nx = { auto: "light", light: "dark", dark: "auto" }[th] || "light", tl = { auto: "як у системі", light: "світла", dark: "темна" };
  h.querySelector("b").insertAdjacentHTML("afterend", `<div class="u6qw"><span class="u6qi">${u6Ic("q", 16)}</span><input type="search" class="u6q" placeholder="Пошук налаштувань: роль, копія, статус…" value="${esc(u6Q)}" aria-label="Пошук по адмін-панелі" autocomplete="off"><div class="u6qr" hidden></div></div>`);
  const hb = h.querySelector(".adhb");
  if (hb) hb.insertAdjacentHTML("afterbegin", `<button type="button" class="btn u6hb${AD.classList.contains("u6c") ? " on" : ""}" data-u6cmp aria-pressed="${AD.classList.contains("u6c")}" title="Компактний режим" aria-label="Компактний режим">${u6Ic("cmp")}</button><button type="button" class="btn u6hb" data-u6th="${nx}" title="Тема: ${tl[th]}. Натисніть, щоб змінити" aria-label="Тема: ${tl[th]}">${u6Ic(th == "dark" ? "moon" : th == "light" ? "sun" : "auto")}</button>`);
  if (u6Q) { u6SearchR(); const i = h.querySelector(".u6q"); if (a && a.classList && a.classList.contains("u6q")) { i.focus(); i.setSelectionRange(i.value.length, i.value.length) } }
 }
 if (c) { try { ({ ov: u6Ov, us: u6Us, dt: u6Dt, sy: u6Sy })[ADT] && ({ ov: u6Ov, us: u6Us, dt: u6Dt, sy: u6Sy })[ADT](c) } catch (e) { console.error(e) } }
};
AD.addEventListener("input", e => {
 if (e.target.classList.contains("u6q")) { u6Q = e.target.value; u6SearchR(); return }
 if (e.target.classList.contains("u6uq")) { u6UQ = e.target.value; u6UApply() }
});
AD.addEventListener("keydown", e => {
 if (!e.target.classList.contains("u6q")) return;
 const L = [...AD.querySelectorAll(".u6qr [data-u6go]")]; if (!L.length) { if (e.key == "Escape") { u6Q = ""; e.target.value = ""; u6SearchR() } return }
 let i = L.findIndex(x => x.classList.contains("on"));
 if (e.key == "ArrowDown" || e.key == "ArrowUp") { e.preventDefault(); L[i] && L[i].classList.remove("on"); i = (i + (e.key == "ArrowDown" ? 1 : -1) + L.length) % L.length; L[i].classList.add("on") }
 else if (e.key == "Enter") { e.preventDefault(); const b = L[Math.max(0, i)]; u6Jump(b.dataset.u6go, b.dataset.u6l) }
 else if (e.key == "Escape") { e.preventDefault(); e.stopPropagation(); u6Q = ""; e.target.value = ""; u6SearchR() }
}, true);
AD.addEventListener("click", e => {
 const t = e.target;
 const g = t.closest("[data-u6go]"); if (g) { e.stopPropagation(); u6Jump(g.dataset.u6go, g.dataset.u6l); return }
 if (!t.closest(".u6qw")) { const r = AD.querySelector(".u6qr"); if (r && !r.hidden) r.hidden = true }
 if (t.closest("[data-u6cmp]")) { e.stopPropagation(); u6LS.s("u6c", AD.classList.contains("u6c") ? "0" : "1"); admR(true); return }
 const th = t.closest("[data-u6th]"); if (th) { e.stopPropagation(); u6Theme(th.dataset.u6th); admR(true); toast("Тема: " + ({ auto: "як у системі", light: "світла", dark: "темна" })[th.dataset.u6th]); return }
 const f = t.closest("[data-u6uf]"); if (f) { e.stopPropagation(); u6UF = f.dataset.u6uf; AD.querySelectorAll("[data-u6uf]").forEach(x => x.classList.toggle("on", x == f)); u6UApply(); return }
 const ck = t.closest("[data-u6ck]"); if (ck) { ck.checked ? u6Sel.add(ck.dataset.u6ck) : u6Sel.delete(ck.dataset.u6ck); u6UApply(); return }
 if (t.closest("[data-u6bx]")) { e.stopPropagation(); u6Sel.clear(); AD.querySelectorAll("[data-u6ck]").forEach(x => x.checked = false); u6UApply(); return }
 if (t.closest("[data-u6bulk]")) { e.stopPropagation();
  const v = AD.querySelector(".u6bulk select").value; let n = 0;
  for (const id of u6Sel) { const s = AD.querySelector(`[data-urole="${CSS.escape(id)}"]`); if (s && !s.disabled && s.value != v) { s.value = v; s.dispatchEvent(new Event("change", { bubbles: true })); n++ } }
  u6Sel.clear(); toast(n ? `Роль змінено для ${n} ${uPl(n, "людини", "людей", "людей")}` : "Роль уже така"); setTimeout(() => admR(true), 200); return
 }
}, true);
AD.addEventListener("focusin", e => { if (e.target.classList.contains("u6q") && u6Q) u6SearchR() });

/* ===== Shelfff 2.4: новий перший екран із кімнатами ===== */
const U7K = [
 ["gen", "Склад", '<path d="M3 10.5 12 4l9 6.5V20H3z"/><path d="M8 20v-6h8v6"/>'],
 ["cold", "Холодильна · 2–8 °C", '<path d="M12 3v18M4.2 7.5l15.6 9M4.2 16.5l15.6-9M9.5 4.6 12 6.2l2.5-1.6M9.5 19.4 12 17.8l2.5 1.6"/>'],
 ["frz", "Морозильна · −20 °C", '<rect x="6" y="3" width="12" height="18" rx="2"/><path d="M6 10h12M12 13.5v4M10.3 14.5l3.4 2M13.7 14.5l-3.4 2"/>'],
 ["lab", "Лабораторія", '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/>'],
 ["chem", "Склад реактивів", '<path d="M8 3h8M9 3v4.5L5.5 14a5 5 0 0 0 4.4 7h4.2a5 5 0 0 0 4.4-7L15 7.5V3"/><circle cx="10.5" cy="15.5" r="1"/><circle cx="13.5" cy="17.5" r=".8"/>']
];
const u7KO = k => U7K.find(x => x[0] == k);
const u7Ic = (k, s = 22) => `<svg viewBox="0 0 24 24" width="${s}" height="${s}" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${(u7KO(k) || U7K[0])[2]}</svg>`;
const u7Kind = r => r.kind && u7KO(r.kind) ? r.kind : (/морозил|мороз/i.test(r.name) ? "frz" : /холод|fridge/i.test(r.name) ? "cold" : /лаб/i.test(r.name) ? "lab" : /реактив|хім/i.test(r.name) ? "chem" : "gen");
const u7Adm = () => { try { return !RO && isAdm() } catch (e) { return !RO } };
const u7Uid = () => (auth.currentUser || {}).uid || "x";
const u7Pins = () => { try { return JSON.parse(localStorage.getItem("u7pin-" + u7Uid()) || "[]") } catch (e) { return [] } };
const u7SetPins = L => { try { localStorage.setItem("u7pin-" + u7Uid(), JSON.stringify(L)) } catch (e) {} };
let u7Q = "", u7LogAsk = false, u7New = false;

function u7Who(u) { try { return uN(u) } catch (e) { return String(u || "").split("@")[0] } }
function u7Last(rid) { if (!uLOG) return null; for (let i = uLOG.length - 1; i >= 0; i--) { const e = uLOG[i]; if (e.rm == rid) return e } return null }
function u7Card(r, pins) {
 const L = S.rows.filter(x => rm(x) == r.id), bad = L.filter(x => ex(x) == "bad").length, soon = L.filter(x => ex(x) == "soon").length;
 let low = 0; try { low = L.filter(x => isLowX(x)).length } catch (e) {}
 const k = u7Kind(r), ko = u7KO(k), pin = pins.includes(r.id), shs = r.shelves || [];
 const per = shs.map(sh => L.filter(x => x.shelf == sh).length), mx = Math.max(1, ...per);
 const last = u7Last(r.id);
 const chips = [bad ? `<em class="bad">прострочено ${bad}</em>` : "", soon ? `<em class="soon">скоро спливає ${soon}</em>` : "", low ? `<em class="low">мало ${low}</em>` : ""].join("") || (L.length ? `<em class="ok">✓ усе гаразд</em>` : `<em>порожня</em>`);
 return `<div class="u7c hc k-${k}${r.id == CR && SC != "a" ? " on" : ""}${pin ? " pin" : ""}" data-hr="${esc(r.id)}" role="button" tabindex="0" aria-label="${esc(r.name)}: ${L.length} поз."${u7Adm() && !pin ? ` draggable="true"` : ""}>
<span class="u7h"><span class="u7i">${u7Ic(k)}</span><span class="u7n"><b>${esc(r.name)}</b><span class="u7k"${u7Adm() ? ` data-u7kind="${esc(r.id)}" role="button" tabindex="0" title="Змінити тип кімнати"` : ""}>${esc(ko[1])}${u7Adm() ? " ▾" : ""}</span></span><button type="button" class="u7pin${pin ? " on" : ""}" data-u7pin="${esc(r.id)}" aria-pressed="${pin}" title="${pin ? "Відкріпити" : "Закріпити вгорі"}" aria-label="${pin ? "Відкріпити" : "Закріпити вгорі"}">${pin ? "★" : "☆"}</button></span>
<span class="u7s">${chips}</span>
<span class="u7r" aria-hidden="true">${shs.length ? shs.slice(0, 10).map((sh, i) => `<i title="${esc(shL(sh))}: ${per[i]} поз."><u style="height:${per[i] ? Math.max(12, Math.round(per[i] / mx * 100)) : 0}%"></u><small>${esc(String(sh).slice(0, 3))}</small></i>`).join("") + (shs.length > 10 ? `<i class="more">+${shs.length - 10}</i>` : "") : `<span class="mut">полиць ще немає</span>`}</span>
<span class="u7f"><span>${L.length} поз. · ${shs.length} ${uPl(shs.length, "полиця", "полиці", "полиць")}</span><span>${last ? `змінено ${esc(tmL(last.t))} · ${esc(u7Who(last.u))}` : uLOG ? "змін ще не було" : ""}</span></span>
${r.id == CR && SC != "a" ? `<span class="u7cur">остання відкрита</span>` : ""}</div>`
}
function u7Tasks() {
 const role = u2Role(); if (role == "guest") { const p = ACT.filter(a => a.status == "pending").length; return [p, p ? `${p} ${uPl(p, "заявка чекає", "заявки чекають", "заявок чекають")} підтвердження` : "Активних заявок немає"] }
 const T = dISO(), T7 = dISO(new Date(Date.now() + 7 * 864e5)), bad = S.rows.filter(r => ex(r) == "bad").length, soon = S.rows.filter(r => r.exp && r.exp >= T && r.exp <= T7).length;
 let need = 0; try { need = uNeed().length } catch (e) {}
 const act = role == "admin" || role == "editor" ? ACT.length : 0, rq = role == "admin" ? reqP().length : 0, n = (bad ? 1 : 0) + (soon ? 1 : 0) + (need ? 1 : 0) + (act ? 1 : 0) + (rq ? 1 : 0);
 const P = [bad && `прострочено ${bad}`, soon && `за 7 днів спливає ${soon}`, need && `замовити ${need}`, act && `заявок ${act}`, rq && `запитів ${rq}`].filter(Boolean);
 return [n, n ? `${n} ${uPl(n, "справа", "справи", "справ")} на сьогодні: ${P.join(" · ")}` : "Термінових справ немає ✓"]
}
function u7Search() {
 const box = $("#u7res"); if (!box) return; const q = u7Q.trim();
 if (!q) { box.hidden = true; box.innerHTML = ""; return }
 const all = S.rows.filter(r => u2Hit(r, q)), G = new Map();
 for (const r of all) { const k = [r.name, rm(r), r.shelf, r.sec || "", r.unit || ""].join("\u0001"); const g = G.get(k) || { r, n: 0, q: 0 }; g.n++; g.q += +r.qty || 0; G.set(k, g) }
 const H = [...G.values()].slice(0, 8), n = G.size;
 box.hidden = false;
 box.innerHTML = H.length ? H.map(({ r, n: k, q: t }) => `<button type="button" data-u7go="${esc(r.id)}"><b>${esc(r.name || "Без назви")}${k > 1 ? ` <small>×${k}</small>` : ""}</b><span>${esc(roomName(rm(r)))} · ${esc(shL(r.shelf))}${r.sec ? " → " + esc(r.sec) : ""}</span><em>${k > 1 ? "разом " : ""}${fq(Math.round(t * 1000) / 1000) || "н/в"} ${esc(r.unit || "")}</em></button>`).join("") + (n > 8 ? `<button type="button" class="u7all" data-u7allq><span>Показати всі ${all.length} у списку</span></button>` : "") : `<p class="mut">Нічого не знайдено. Спробуйте коротшу частину назви або скануйте код.</p>`
}
function u7Order() {
 const pins = u7Pins().filter(id => S.rooms.some(r => r.id == id));
 const P = pins.map(id => S.rooms.find(r => r.id == id)), R = S.rooms.filter(r => !pins.includes(r.id)).sort((a, b) => (a.ord || 0) - (b.ord || 0));
 return [pins, [...P, ...R]]
}
homeR = function () {
 const hm = $("#home .hm"), g = $("#hg"); if (!hm || !g) return;
 hm.classList.add("u7");
 if (!hm.querySelector(".u7top")) {
  const p = hm.querySelector(":scope>p"); if (p) p.remove();
  g.insertAdjacentHTML("beforebegin", `<div class="u7top"><div class="u7hi"></div>
<div class="u7sw"><svg viewBox="0 0 24 24" width="18" height="18" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="6"/><path d="m20 20-4.5-4.5"/></svg><input id="u7q" type="search" placeholder="Знайти в усіх кімнатах: назва, серія, тип…" autocomplete="off" aria-label="Пошук по всіх кімнатах"><div id="u7res" hidden></div></div>
<div class="u7qa"></div></div><div class="u7gh"><b>Кімнати</b><span class="mut"></span></div>`)
 }
 const role = u2Role(), [n, t] = u7Tasks(), nm = u2Name();
 hm.querySelector(".u7hi").innerHTML = `<div><b>${u2Greet()}${nm ? ", " + esc(nm) : ""}!</b><span class="${n ? "wa" : "ok"}">${esc(t)}</span></div><button type="button" class="btn${n ? " p" : ""}" data-u7a="day">Мій день</button>`;
 hm.querySelector(".u7qa").innerHTML = `<button type="button" class="btn" data-u7a="scan">${u3Ic("scan")}<span>Сканувати</span></button>${RO ? `<button type="button" class="btn" data-u7a="my">${u3Ic("act")}<span>Мої заявки</span></button>` : `<button type="button" class="btn" data-u7a="add">${u3Ic("plus")}<span>Додати позицію</span></button>`}<button type="button" class="btn" data-u7a="map">${u3Ic("map")}<span>Карта складу</span></button>`;
 const [pins, L] = u7Order();
 hm.querySelector(".u7gh .mut").innerHTML = S.rooms.length ? `${S.rooms.length} ${uPl(S.rooms.length, "кімната", "кімнати", "кімнат")} · ${S.rows.length} поз.${u7Adm() && S.rooms.length > 1 ? `<span class="u7dh"> · перетягніть картку, щоб змінити порядок</span>` : ""}` : "";
 if (!S.rooms.length) { g.innerHTML = `<p>Завантаження…</p>`; return }
 const allBad = S.rows.filter(x => ex(x) == "bad").length;
 g.innerHTML = L.map(r => u7Card(r, pins)).join("") +
  (S.rooms.length > 1 ? `<div class="u7c u7a hc${SC == "a" ? " on" : ""}" data-u7all role="button" tabindex="0"><span class="u7h"><span class="u7i">${u3Ic("all")}</span><span class="u7n"><b>Усі кімнати</b><span class="u7k">весь склад разом</span></span></span><span class="u7s">${allBad ? `<em class="bad">прострочено ${allBad}</em>` : `<em class="ok">✓ без прострочених</em>`}</span><span class="u7f"><span>${S.rows.length} поз. у ${S.rooms.length} ${uPl(S.rooms.length, "кімнаті", "кімнатах", "кімнатах")}</span></span></div>` : "") +
  (u7Adm() ? (u7New ? `<form class="u7c u7nw hc" data-u7nf><b>Нова кімната</b><input id="u7nn" placeholder="Назва, напр. «Склад реактивів»" maxlength="60" autocomplete="off" required><span class="u7nb"><button class="btn p">Створити</button><button type="button" class="btn" data-u7nx>Скасувати</button></span></form>` : `<button type="button" class="u7c u7nw hc" data-u7new><span class="u7plus">+</span><b>Нова кімната</b><span class="mut">з однією полицею, решту додасте пізніше</span></button>`) : "");
 if (!uLOG && !u7LogAsk) { u7LogAsk = true; try { uLogLoad(30).then(() => { if (!$("#home").hidden) homeR() }) } catch (e) {} }
 const i = $("#u7q"); if (i && i.value != u7Q) i.value = u7Q; u7Search()
};
/* живе оновлення, поки екран відкрито */
const _u7Rn = render;
render = function () { _u7Rn(); const h = $("#home"); if (h && !h.hidden && !(document.activeElement && document.activeElement.closest && document.activeElement.closest("#home form"))) homeR() };

/* меню типу кімнати */
let u7KM = null;
function u7KClose() { if (u7KM) { u7KM.remove(); u7KM = null } }
function u7KOpen(a, rid) {
 u7KClose(); const r = S.rooms.find(x => x.id == rid); if (!r) return; const cur = u7Kind(r);
 u7KM = document.createElement("div"); u7KM.id = "u7km"; u7KM.setAttribute("role", "menu"); u7KM.dataset.rid = rid;
 u7KM.innerHTML = U7K.map(k => `<button type="button" role="menuitemradio" aria-checked="${cur == k[0]}" class="${cur == k[0] ? "on" : ""}" data-u7kv="${k[0]}">${u7Ic(k[0], 18)}<span>${esc(k[1])}</span></button>`).join("");
 document.body.append(u7KM); const rc = a.getBoundingClientRect();
 u7KM.style.left = Math.max(8, Math.min(rc.left, innerWidth - u7KM.offsetWidth - 8)) + "px";
 u7KM.style.top = (rc.bottom + u7KM.offsetHeight + 8 > innerHeight ? Math.max(8, rc.top - u7KM.offsetHeight - 4) : rc.bottom + 4) + "px"
}
addEventListener("click", e => {
 const t = e.target;
 if (u7KM && !u7KM.contains(t) && !t.closest("[data-u7kind]")) u7KClose();
 const kv = t.closest("[data-u7kv]"); if (kv && u7KM) { e.stopPropagation(); W(setDoc(doc(db, "rooms", u7KM.dataset.rid), { kind: kv.dataset.u7kv }, { merge: true })); toast("Тип кімнати: " + u7KO(kv.dataset.u7kv)[1].toLowerCase()); u7KClose(); return }
 if (!t.closest("#home")) return;
 const kd = t.closest("[data-u7kind]"); if (kd) { e.stopPropagation(); e.preventDefault(); u7KOpen(kd, kd.dataset.u7kind); return }
 const pn = t.closest("[data-u7pin]"); if (pn) { e.stopPropagation(); e.preventDefault(); const id = pn.dataset.u7pin, L = u7Pins(), i = L.indexOf(id); if (i < 0) L.push(id); else L.splice(i, 1); u7SetPins(L); toast(i < 0 ? "Закріплено вгорі" : "Відкріплено"); homeR(); return }
 const go = t.closest("[data-u7go]"); if (go) { e.stopPropagation(); goItem(go.dataset.u7go); return }
 if (t.closest("[data-u7allq]")) { e.stopPropagation(); hideHome(); setSC("a"); $("#q").value = u7Q; $("#q").dispatchEvent(new Event("input", { bubbles: true })); return }
 if (t.closest("[data-u7all]")) { e.stopPropagation(); hideHome(); setSC("a"); return }
 if (t.closest("[data-u7new]")) { e.stopPropagation(); u7New = true; homeR(); setTimeout(() => { const i = $("#u7nn"); if (i) i.focus() }, 30); return }
 if (t.closest("[data-u7nx]")) { e.stopPropagation(); u7New = false; homeR(); return }
 if (t.closest("[data-u7nf]")) { e.stopPropagation(); return }
 const a = t.closest("[data-u7a]"); if (a) {
  e.stopPropagation(); const k = a.dataset.u7a;
  if (k == "day") u2Day(); else if (k == "map") u2Map({}); else if (k == "scan") openScan("find"); else if (k == "my") { hideHome(); openMy() }
  else if (k == "add") { hideHome(); setSC("r"); setTimeout(() => { const b = [...document.querySelectorAll("#u3add,#u3fab,#ba")].find(x => x.offsetParent); if (b) b.click() }, 60) }
 }
}, true);
document.addEventListener("submit", e => {
 if (!e.target.matches("[data-u7nf]")) return; e.preventDefault();
 const nm = ($("#u7nn").value || "").trim(); if (!nm) return;
 const id = nid(); W(setDoc(doc(db, "rooms", id), { name: nm, ord: Date.now(), shelves: ["1"] }));
 u7New = false; toast(`Кімнату «${nm}» створено`); setTimeout(homeR, 80)
}, true);
document.addEventListener("input", e => { if (e.target.id == "u7q") { u7Q = e.target.value; u7Search() } });
document.addEventListener("keydown", e => {
 if (e.target.id == "u7q" && e.key == "Enter") { const b = $("#u7res [data-u7go]"); if (b) { e.preventDefault(); goItem(b.dataset.u7go) } }
 if (e.target.id == "u7q" && e.key == "Escape" && u7Q) { e.preventDefault(); e.stopPropagation(); u7Q = ""; e.target.value = ""; u7Search() }
 if ((e.key == "Enter" || e.key == " ") && e.target.matches && e.target.matches("#home [data-u7all], #home .u7c[data-hr], #home [data-u7kind]")) { e.preventDefault(); e.target.click() }
 if (e.key == "Escape" && u7KM) u7KClose()
}, true);

/* перетягування карток (адмін, комп'ютер) — змінює порядок кімнат для всіх */
let u7Drag = null;
document.addEventListener("dragstart", e => { const c = e.target.closest && e.target.closest("#hg .u7c[data-hr][draggable]"); if (!c) return; u7Drag = c.dataset.hr; c.classList.add("drag"); e.dataTransfer.effectAllowed = "move"; try { e.dataTransfer.setData("text/plain", u7Drag) } catch (x) {} });
document.addEventListener("dragover", e => { if (!u7Drag) return; const c = e.target.closest && e.target.closest("#hg .u7c[data-hr]"); if (!c || c.classList.contains("pin")) return; e.preventDefault(); document.querySelectorAll("#hg .u7c.over").forEach(x => x != c && x.classList.remove("over")); c.classList.add("over") });
document.addEventListener("dragend", () => { u7Drag = null; document.querySelectorAll("#hg .drag,#hg .over").forEach(x => x.classList.remove("drag", "over")) });
document.addEventListener("drop", e => {
 if (!u7Drag) return; const c = e.target.closest && e.target.closest("#hg .u7c[data-hr]"); if (!c || c.dataset.hr == u7Drag) return; e.preventDefault();
 const pins = u7Pins(), L = S.rooms.filter(r => !pins.includes(r.id)).sort((a, b) => (a.ord || 0) - (b.ord || 0)).map(r => r.id);
 const from = L.indexOf(u7Drag), to = L.indexOf(c.dataset.hr); if (from < 0 || to < 0) return;
 L.splice(to, 0, L.splice(from, 1)[0]);
 const b = writeBatch(db); L.forEach((id, i) => b.set(doc(db, "rooms", id), { ord: i + 1 }, { merge: true })); W(b.commit());
 toast("Порядок кімнат збережено"); u7Drag = null
});

/* ===== Shelfff 2.5: PDF на телефоні, розчини, акт утилізації, коментарі ===== */
const u8Mob = () => matchMedia("(max-width: 900px), (pointer: coarse)").matches;
const u8Today = () => dISO();
const u8AddDays = (iso, d) => { const t = new Date(iso + "T12:00:00"); t.setDate(t.getDate() + d); return t.toISOString().slice(0, 10) };
const u8Num = v => { const n = parseFloat(String(v ?? "").replace(",", ".")); return isFinite(n) ? n : 0 };
const u8R3 = n => Math.round(n * 1000) / 1000;

/* ---------- 1. Справжній PDF-файл (без вікна друку) ---------- */
async function u8Pdf(html, name, land) {
 const PW = land ? 1123 : 794, PH = land ? 794 : 1123, M = 40, SC = 2;
 const fr = document.createElement("iframe");
 fr.style.cssText = `position:fixed;left:-10000px;top:0;width:${PW}px;height:${PH}px;border:0;visibility:hidden`;
 document.body.append(fr);
 try {
  const d = fr.contentDocument; d.open(); d.write(html); d.close();
  const st = d.createElement("style"); st.textContent = `html,body{margin:0!important;background:#fff}body{padding:0 ${M}px!important;width:${PW - 2 * M}px;box-sizing:content-box}@media print{}`; d.head.append(st);
  await new Promise(r => setTimeout(r, 120)); try { await d.fonts.ready } catch (e) {}
  const B = d.body, CH = PH - 2 * M; let H = 0; for (const c of B.querySelectorAll("*")) { const r = c.getBoundingClientRect(); if (r.height && r.bottom > H) H = r.bottom } H = Math.ceil(H + 6);
  /* точки розриву: межі рядків таблиць і блоків; примусові розриви */
  const cand = [], force = [];
  B.querySelectorAll("tr,h1,h2,h3,p,section,.lab,.sig,li,div").forEach(e => { const r = e.getBoundingClientRect(); if (r.height) cand.push(r.bottom); const cs = d.defaultView.getComputedStyle(e); if ((cs.breakBefore == "page" || cs.pageBreakBefore == "always") && r.top > 2) force.push(r.top) });
  cand.sort((a, b) => a - b); force.sort((a, b) => a - b);
  const cuts = [0]; let y = 0;
  while (y < H - 1) {
   const lim = y + CH, f = force.find(v => v > y + 20 && v <= lim);
   if (f) { cuts.push(f); y = f; continue }
   if (lim >= H) { cuts.push(H); break }
   let c = 0; for (const v of cand) { if (v > y + CH * .5 && v <= lim) c = v; if (v > lim) break }
   y = c || lim; cuts.push(y)
  }
  const els = [...B.querySelectorAll("*")], imgs = new Map();
  for (const e of els) {
   if (e.tagName == "svg" || e.tagName == "IMG") {
    try {
     let src; if (e.tagName == "IMG") src = e.currentSrc || e.src; else { const c = e.cloneNode(true); c.setAttribute("xmlns", "http://www.w3.org/2000/svg"); const r = e.getBoundingClientRect(); c.setAttribute("width", r.width); c.setAttribute("height", r.height); src = "data:image/svg+xml;charset=utf-8," + encodeURIComponent(new XMLSerializer().serializeToString(c)) }
     const im = new Image(); im.src = src; await im.decode().catch(() => {}); imgs.set(e, im)
    } catch (x) {}
   }
  }
  const pages = [];
  for (let p = 0; p < cuts.length - 1; p++) {
   const y0 = cuts[p], y1 = cuts[p + 1];
   const cv = document.createElement("canvas"); cv.width = PW * SC; cv.height = PH * SC;
   const g = cv.getContext("2d"); g.fillStyle = "#fff"; g.fillRect(0, 0, cv.width, cv.height);
   g.scale(SC, SC); g.save(); g.beginPath(); g.rect(0, M, PW, y1 - y0); g.clip(); g.translate(0, M - y0);
   const vis = r => r.bottom > y0 && r.top < y1;
   for (const e of els) {
    if (e.closest("svg") && e.tagName != "svg") continue;
    const r = e.getBoundingClientRect(); if (!r.width || !r.height || !vis(r)) continue;
    const cs = d.defaultView.getComputedStyle(e); if (cs.visibility == "hidden" || cs.display == "none") continue;
    const bg = cs.backgroundColor; if (bg && bg != "transparent" && !/rgba\(.*,\s*0\)$/.test(bg)) { g.fillStyle = bg; g.fillRect(r.left, r.top, r.width, r.height) }
    for (const [s, x, yy, w, h] of [["Top", r.left, r.top, r.width, 0], ["Bottom", r.left, r.bottom, r.width, 0], ["Left", r.left, r.top, 0, r.height], ["Right", r.right, r.top, 0, r.height]]) {
     const bw = parseFloat(cs["border" + s + "Width"]); if (!bw || cs["border" + s + "Style"] == "none") continue;
     g.fillStyle = cs["border" + s + "Color"];
     if (w) g.fillRect(x, s == "Bottom" ? yy - bw : yy, w, bw); else g.fillRect(s == "Right" ? x - bw : x, yy, bw, h)
    }
    const im = imgs.get(e); if (im && im.complete && im.naturalWidth !== 0) try { g.drawImage(im, r.left, r.top, r.width, r.height) } catch (x) {}
   }
   /* текст — слово за словом у тих місцях, де його поставив браузер */
   const tw = d.createTreeWalker(B, NodeFilter.SHOW_TEXT); let n;
   while ((n = tw.nextNode())) {
    const t = n.nodeValue; if (!t.trim()) continue; const pe = n.parentElement; if (!pe || pe.closest("svg,style,script,title")) continue;
    const cs = d.defaultView.getComputedStyle(pe); if (cs.visibility == "hidden" || cs.display == "none") continue;
    g.font = `${cs.fontStyle} ${cs.fontWeight} ${cs.fontSize} ${cs.fontFamily}`; g.fillStyle = cs.color; g.textBaseline = "alphabetic";
    const fs = parseFloat(cs.fontSize), rg = d.createRange(), re = /\S+/g; let m;
    while ((m = re.exec(t))) {
     rg.setStart(n, m.index); rg.setEnd(n, m.index + m[0].length);
     const rs = [...rg.getClientRects()]; if (!rs.length) continue;
     if (rs.length == 1) { const a = rs[0]; if (!vis(a)) continue; g.fillText(m[0], a.left, a.top + (a.height + fs * .72) / 2); continue }
     for (let i = 0; i < m[0].length; i++) { rg.setStart(n, m.index + i); rg.setEnd(n, m.index + i + 1); const a = rg.getClientRects()[0]; if (a && vis(a)) g.fillText(m[0][i], a.left, a.top + (a.height + fs * .72) / 2) }
    }
   }
   g.restore();
   g.fillStyle = "#888"; g.font = "10px Arial,sans-serif"; g.textBaseline = "alphabetic"; const pg = `${p + 1} / ${cuts.length - 1}`; g.fillText(pg, PW - M - g.measureText(pg).width, PH - 16);
   pages.push(cv.toDataURL("image/jpeg", .9))
  }
  return u8PdfBlob(pages, land)
 } finally { fr.remove() }
}
function u8PdfBlob(pages, land) {
 const W = land ? 841.89 : 595.28, H = land ? 595.28 : 841.89, enc = new TextEncoder(), parts = [], off = []; let len = 0;
 const add = x => { const b = typeof x == "string" ? enc.encode(x) : x; parts.push(b); len += b.length };
 const obj = (i, body) => { off[i] = len; add(`${i} 0 obj\n`); body(); add("\nendobj\n") };
 add("%PDF-1.4\n%\xE2\xE3\xCF\xD3\n");
 const n = pages.length, kids = pages.map((_, i) => `${3 + i * 3} 0 R`).join(" ");
 obj(1, () => add("<< /Type /Catalog /Pages 2 0 R >>"));
 obj(2, () => add(`<< /Type /Pages /Kids [${kids}] /Count ${n} >>`));
 pages.forEach((u, i) => {
  const bin = atob(u.split(",")[1]), img = new Uint8Array(bin.length); for (let k = 0; k < bin.length; k++) img[k] = bin.charCodeAt(k);
  const w = +(img[0] == 0xFF ? u8JpgSize(img).w : 0), h = u8JpgSize(img).h, p = 3 + i * 3, cs = `q ${W} 0 0 ${H} 0 0 cm /Im0 Do Q`;
  obj(p, () => add(`<< /Type /Page /Parent 2 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /XObject << /Im0 ${p + 2} 0 R >> >> /Contents ${p + 1} 0 R >>`));
  obj(p + 1, () => add(`<< /Length ${cs.length} >>\nstream\n${cs}\nendstream`));
  obj(p + 2, () => { add(`<< /Type /XObject /Subtype /Image /Width ${w} /Height ${h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${img.length} >>\nstream\n`); add(img); add("\nendstream") })
 });
 const xo = len, total = 3 + n * 3;
 add(`xref\n0 ${total}\n0000000000 65535 f \n` + [...Array(total - 1)].map((_, i) => String(off[i + 1]).padStart(10, "0") + " 00000 n \n").join(""));
 add(`trailer\n<< /Size ${total} /Root 1 0 R >>\nstartxref\n${xo}\n%%EOF`);
 return new Blob(parts, { type: "application/pdf" })
}
function u8JpgSize(b) { let i = 2; while (i < b.length) { if (b[i] != 0xFF) { i++; continue } const m = b[i + 1], L = b[i + 2] << 8 | b[i + 3]; if (m >= 0xC0 && m <= 0xC3) return { h: b[i + 5] << 8 | b[i + 6], w: b[i + 7] << 8 | b[i + 8] }; i += 2 + L } return { w: 0, h: 0 } }
let u8Busy = false;
async function u8Out(html, name, land, forcePdf) {
 if (!forcePdf && !u8Mob()) { uPrint(html); toast("Відкривається друк. Для PDF оберіть «Зберегти як PDF»"); return }
 if (u8Busy) return; u8Busy = true; toast("Формую PDF…");
 try {
  const blob = await u8Pdf(html, name, land), fn = (name || "Документ").replace(/[\\/:*?"<>|]+/g, " ").trim() + ".pdf";
  const file = new File([blob], fn, { type: "application/pdf" }), url = URL.createObjectURL(blob);
  const canShare = !!(navigator.canShare && navigator.canShare({ files: [file] }));
  const m = uModal("PDF готовий", `<div class="u8pd"><div class="u8pf"><b>${esc(fn)}</b><span class="mut">${Math.max(1, Math.round(blob.size / 1024))} КБ</span></div>
<div class="uxrow">${canShare ? `<button type="button" class="btn p" data-u8pdf="share">Поділитися або зберегти</button>` : ""}<button type="button" class="btn${canShare ? "" : " p"}" data-u8pdf="dl">Завантажити</button><a class="btn" href="${url}" target="_blank" rel="noopener">Відкрити</a></div>
<p class="mut">На телефоні «Поділитися» дозволяє зберегти файл у «Файли», надіслати в месенджер або пошту.</p></div>`);
  m.dataset.k = "u8pdf"; u8PdfF = { file, blob, fn, url }; { const t = $("#toast"); if (t) t.classList.remove("on") }
 } catch (e) { console.error(e); toast("Не вдалося сформувати PDF") } finally { u8Busy = false }
}
let u8PdfF = null;
/* друк на телефоні → PDF */
const _u8UP = uPrint;
uPrint = function (h) { if (u8Mob() && !uPrint._raw) { u8Out(h, "Етикетки " + dayS(), false, true); return } _u8UP(h) };
function u8PrintRaw(h) { uPrint._raw = true; try { _u8UP(h) } finally { uPrint._raw = false } }

/* ---------- 2. Рецептури й розчини ---------- */
const u8Rcp = () => (S.lists.recipes || []).filter(x => x && x.id);
const u8SaveRcp = L => W(setDoc(lc(), { recipes: L }, { merge: true }));
let u8RE = null, u8RP = null;
function u8Names() { return [...new Set(S.rows.map(r => r.name).filter(Boolean))].sort((a, b) => a.localeCompare(b, "uk")) }
function u8Avail(name, unit) { return S.rows.filter(r => r.name == name && (!unit || (r.unit || "") == unit) && u8Num(r.qty) > 0 && ex(r) != "bad").sort((a, b) => (a.exp || "9999").localeCompare(b.exp || "9999") || u8Num(a.qty) - u8Num(b.qty)) }
function u8RcpList() {
 const L = u8Rcp(), ed = !RO;
 const h = `<p class="mut">Рецептура описує, з чого готують розчин. Під час приготування програма спише складники (спершу ті, у яких термін спливає раніше) і створить нову позицію з терміном придатності.</p>
${L.length ? L.map(r => { const ok = (r.ing || []).every(i => u8Avail(i.n, i.u).reduce((s, x) => s + u8Num(x.qty), 0) >= u8Num(i.q)); return `<div class="uxcd u8rc"><div class="u8rh"><b>${esc(r.name)}</b><span class="mut">вихід ${fq(r.out)} ${esc(r.unit)} · придатний ${r.days} ${uPl(+r.days, "день", "дні", "днів")}</span></div>
<ul>${(r.ing || []).map(i => { const a = u8Avail(i.n, i.u).reduce((s, x) => s + u8Num(x.qty), 0); return `<li><span>${esc(i.n)}</span><b>${fq(i.q)} ${esc(i.u)}</b><em class="${a >= u8Num(i.q) ? "ok" : "bad"}">${a >= u8Num(i.q) ? "є " + fq(u8R3(a)) : a ? "лише " + fq(u8R3(a)) : "немає"}</em></li>` }).join("")}</ul>
${ed ? `<div class="uxrow"><button type="button" class="btn p" data-u8r="prep" data-id="${esc(r.id)}"${ok ? "" : ""}>Приготувати</button><button type="button" class="btn" data-u8r="edit" data-id="${esc(r.id)}">Змінити</button><button type="button" class="btn" data-u8r="del" data-id="${esc(r.id)}">Видалити</button></div>` : ""}</div>` }).join("") : `<div class="uxe">Рецептур ще немає.${ed ? " Створіть першу: наприклад, «Буфер фосфатний pH 7,0»." : ""}</div>`}
${ed ? `<div class="uxrow"><button type="button" class="btn p" data-u8r="new">+ Нова рецептура</button></div>` : ""}`;
 const m = uModal("Рецептури й розчини", h, true); m.dataset.k = "u8rcp"
}
function u8RcpEdit(id) {
 const r = id ? u8Rcp().find(x => x.id == id) : null;
 u8RE = r ? JSON.parse(JSON.stringify(r)) : { id: nid(), name: "", out: 1, unit: "Л", days: 30, type: "Робочий Розчин", ing: [{ n: "", q: "", u: "Л" }] };
 u8RcpEditR()
}
function u8RcpEditR() {
 const r = u8RE, U = S.lists.units || ["Л", "мл", "Кг", "г", "шт"], uo = v => U.map(u => `<option${u == v ? " selected" : ""}>${esc(u)}</option>`).join("");
 const h = `<form class="u8rf" data-u8rf autocomplete="off"><datalist id="u8nm">${u8Names().map(n => `<option value="${esc(n)}">`).join("")}</datalist>
<label class="u8l"><span>Назва розчину</span><input name="name" value="${esc(r.name)}" required maxlength="80" placeholder="Напр.: Буфер фосфатний pH 7,0"></label>
<div class="u8g3"><label class="u8l"><span>Вихід</span><input name="out" inputmode="decimal" value="${esc(String(r.out))}" required></label><label class="u8l"><span>Одиниця</span><select name="unit">${uo(r.unit)}</select></label><label class="u8l"><span>Придатний, днів</span><input name="days" inputmode="numeric" value="${esc(String(r.days))}" required></label></div>
<label class="u8l"><span>Тип нової позиції</span><select name="type">${(S.lists.types || []).map(t => `<option${t == r.type ? " selected" : ""}>${esc(t)}</option>`).join("")}</select></label>
<b class="u8sub">Складники на один вихід</b>
${r.ing.map((i, k) => `<div class="u8ing" data-k="${k}"><input name="n${k}" list="u8nm" value="${esc(i.n)}" placeholder="Складник зі складу" aria-label="Складник"><input name="q${k}" inputmode="decimal" value="${esc(String(i.q))}" placeholder="К-сть" aria-label="Кількість"><select name="u${k}" aria-label="Одиниця">${uo(i.u)}</select><button type="button" class="btn" data-u8r="ix" data-k="${k}" aria-label="Прибрати складник">✕</button></div>`).join("")}
<button type="button" class="btn" data-u8r="ia">+ Складник</button>
<div class="uxrow"><button class="btn p">Зберегти</button><button type="button" class="btn" data-u8r="list">Скасувати</button></div></form>`;
 const m = uModal(r.name ? "Рецептура: " + r.name : "Нова рецептура", h, true); m.dataset.k = "u8rcp"
}
function u8RcpRead(f) {
 const r = u8RE, v = n => (f.elements[n] || {}).value;
 r.name = (v("name") || "").trim(); r.out = u8Num(v("out")); r.unit = v("unit"); r.days = Math.max(1, Math.round(u8Num(v("days")))); r.type = v("type");
 r.ing = r.ing.map((_, k) => ({ n: (v("n" + k) || "").trim(), q: u8Num(v("q" + k)), u: v("u" + k) }))
}
function u8Prep(id, mult) {
 const r = u8Rcp().find(x => x.id == id); if (!r) return;
 u8RP = { id, mult: mult || u8RP && u8RP.id == id && u8RP.mult || 1, shelf: u8RP && u8RP.shelf || (S.lists.shelves || [])[0] || "1", room: CR };
 const k = u8RP.mult, plan = (r.ing || []).map(i => { let need = u8R3(u8Num(i.q) * k); const take = []; for (const x of u8Avail(i.n, i.u)) { if (need <= 0) break; const t = Math.min(need, u8Num(x.qty)); take.push([x, u8R3(t)]); need = u8R3(need - t) } return { i, take, miss: need } });
 const ok = plan.every(p => p.miss <= 0), shs = (S.rooms.find(x => x.id == u8RP.room) || {}).shelves || [];
 const h = `<p><b>${esc(r.name)}</b> · вихід <b>${fq(u8R3(u8Num(r.out) * k))} ${esc(r.unit)}</b> · придатний до <b>${fd(u8AddDays(u8Today(), +r.days))}</b></p>
<div class="uxrow u8pm"><span>Кількість партій</span><button type="button" class="btn" data-u8r="m-" aria-label="Менше">−</button><b>${k}</b><button type="button" class="btn" data-u8r="m+" aria-label="Більше">+</button><span>Куди</span><select data-u8ps aria-label="Полиця">${shs.map(s => `<option value="${esc(s)}"${s == u8RP.shelf ? " selected" : ""}>${esc(roomName(u8RP.room))} · ${esc(shL(s))}</option>`).join("")}</select></div>
<b class="u8sub">Що буде списано (спершу партії з ранішим терміном)</b>
${plan.map(p => `<div class="uxcd u8pl${p.miss > 0 ? " bad" : ""}"><div class="u8rh"><b>${esc(p.i.n)}</b><span>${fq(u8R3(u8Num(p.i.q) * k))} ${esc(p.i.u)}</span></div>${p.take.map(([x, t]) => `<div class="u8tk"><span>${esc(x.lot || "без серії")} · ${esc(shL(x.shelf))}${x.sec ? " → " + esc(x.sec) : ""}${x.exp ? " · до " + fd(x.exp) : ""}</span><b>−${fq(t)} ${esc(x.unit || "")}</b><span class="mut">залишиться ${fq(u8R3(u8Num(x.qty) - t))}</span></div>`).join("")}${p.miss > 0 ? `<div class="uxwn">Не вистачає ${fq(p.miss)} ${esc(p.i.u)}</div>` : ""}</div>`).join("")}
<div class="uxrow"><button type="button" class="btn p" data-u8r="go"${ok ? "" : " disabled"}>Приготувати й списати</button><button type="button" class="btn" data-u8r="list">Назад</button></div>`;
 const m = uModal("Приготування розчину", h, true); m.dataset.k = "u8rcp"; u8RP.plan = plan; u8RP.r = r
}
async function u8PrepGo() {
 const P = u8RP; if (!P || !P.plan || P.plan.some(p => p.miss > 0) || RO) return;
 const r = P.r, k = P.mult, today = u8Today(), id = nid(), n = S.rows.filter(x => (x.lot || "").startsWith("Р-" + today.replace(/-/g, "").slice(2))).length + 1;
 const lot = "Р-" + today.replace(/-/g, "").slice(2) + "-" + n, src = [];
 const b = writeBatch(db);
 for (const p of P.plan) for (const [x, t] of p.take) { const nq = u8R3(u8Num(x.qty) - t); b.set(rc(x.id), { qty: nq }, { merge: true }); lgF(x, "qty", x.qty, nq); src.push({ id: x.id, n: x.name, lot: x.lot || "", q: t, u: x.unit || "" }) }
 const row = { name: r.name, type: r.type || "Робочий Розчин", qty: u8R3(u8Num(r.out) * k), unit: r.unit, room: P.room, shelf: P.shelf, sec: "", lot, pack: "", status: "Новий", made: today, exp: u8AddDays(today, +r.days), ord: Date.now(), rcp: r.id, src };
 b.set(rc(id), row); await b.commit().catch(e => { console.error(e) });
 lg("add", { ...row, id }, { n: r.name + " (приготовано)" });
 toast(`Приготовано: ${r.name}, ${fq(row.qty)} ${row.unit}`);
 const m = uModal("Розчин приготовано", `<div class="uxcd"><b>${esc(r.name)}</b><span>Серія ${esc(lot)} · ${fq(row.qty)} ${esc(row.unit)} · придатний до ${fd(row.exp)}</span><span class="mut">${esc(roomName(P.room))} · ${esc(shL(P.shelf))}</span></div>
<div class="uxrow"><button type="button" class="btn p" data-u8r="open" data-id="${id}">Відкрити позицію</button><button type="button" class="btn" data-u8r="proto" data-id="${id}">Протокол (PDF)</button><button type="button" class="btn" data-u8r="list">До рецептур</button></div>`);
 m.dataset.k = "u8rcp"; u8RP = { ...P, done: { id, row, lot } }
}
function u8Proto() {
 const P = u8RP; if (!P || !P.done) return; const { row, lot } = P.done, r = P.r;
 const h = `<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>Протокол приготування</title><style>body{font:12px/1.45 Arial,sans-serif;color:#111;margin:20px}h1{font-size:18px;margin:0 0 4px}.sub{color:#555;margin-bottom:14px}table{width:100%;border-collapse:collapse;margin:8px 0 14px}th,td{border:1px solid #999;padding:5px 6px;text-align:left}th{background:#0f5c63;color:#fff}.kv td:first-child{width:180px;background:#eef5f5;font-weight:bold}.sig{display:flex;gap:40px;margin-top:30px}.sig div{flex:1;border-top:1px solid #333;padding-top:3px;color:#555}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>
<h1>Протокол приготування розчину</h1><div class="sub">Сформовано ${nowS()} · ${esc(me())}</div>
<table class="kv"><tr><td>Розчин</td><td>${esc(r.name)}</td></tr><tr><td>Серія</td><td>${esc(lot)}</td></tr><tr><td>Кількість</td><td>${fq(row.qty)} ${esc(row.unit)} (${P.mult} ${uPl(P.mult, "партія", "партії", "партій")})</td></tr><tr><td>Дата приготування</td><td>${fd(row.made)}</td></tr><tr><td>Придатний до</td><td>${fd(row.exp)}</td></tr><tr><td>Місце</td><td>${esc(roomName(row.room))} · ${esc(shL(row.shelf))}</td></tr></table>
<b>Використані складники</b><table><tr><th>Складник</th><th>Серія</th><th>Кількість</th></tr>${row.src.map(s => `<tr><td>${esc(s.n)}</td><td>${esc(s.lot || "—")}</td><td>${fq(s.q)} ${esc(s.u)}</td></tr>`).join("")}</table>
<div class="sig"><div>Приготував (ПІБ, підпис)</div><div>Перевірив</div><div>Дата</div></div></body></html>`;
 u8Out(h, `Протокол ${lot}`)
}

/* ---------- 3. Акт утилізації ---------- */
let u8AS = null;
function u8Act(all) {
 if (!u8AS) u8AS = { sel: new Set(S.rows.filter(r => ex(r) == "bad").map(r => r.id)), all: false, q: "", how: "Передано спеціалізованому підприємству", why: "Закінчився термін придатності", com: [MYU && MYU.name || "", "", ""], no: "АУ-" + u8Today().replace(/-/g, "") + "-" + String(((uLOG || []).filter(e => /^Акт утилізації/.test(e.n || "") && e.t > new Date().setHours(0, 0, 0, 0)).length) + 1).padStart(2, "0") };
 if (all != null) u8AS.all = all;
 const A = u8AS, q = A.q.trim().toLowerCase();
 const L = S.rows.filter(r => A.all || ex(r) == "bad" || A.sel.has(r.id)).filter(r => !q || (r.name + " " + (r.lot || "")).toLowerCase().includes(q)).sort((a, b) => (a.exp || "9").localeCompare(b.exp || "9"));
 const n = [...A.sel].filter(id => byId(id)).length;
 const h = `<p class="mut">Оберіть позиції, які утилізуються. Програма сформує акт у PDF і, якщо потрібно, перенесе ці позиції в кошик (звідти їх можна повернути 30 днів).</p>
<div class="uxrow u8af"><input type="search" data-u8a="q" value="${esc(A.q)}" placeholder="Знайти позицію…" aria-label="Знайти позицію"><label class="u2tg"><input type="checkbox" data-u8aall${A.all ? " checked" : ""}> Показати всі, не лише прострочені</label></div>
<div class="u8al">${L.length ? L.map(r => `<label class="u8ai${ex(r) == "bad" ? " bad" : ""}"><input type="checkbox" data-u8as="${esc(r.id)}"${A.sel.has(r.id) ? " checked" : ""}><span><b>${esc(r.name || "Без назви")}</b><span class="mut">${esc(r.lot || "без серії")} · ${esc(roomName(rm(r)))} · ${esc(shL(r.shelf))} · ${r.exp ? "до " + fd(r.exp) : "без терміну"}</span></span><em>${fq(r.qty) || "н/в"} ${esc(r.unit || "")}</em></label>`).join("") : `<div class="uxe">Прострочених позицій немає ✓</div>`}</div>
<details class="u8ad"${(A.op ?? !A.com.some(Boolean)) ? " open" : ""}><summary>Дані акта й комісія</summary><div class="u8g3"><label class="u8l"><span>Номер акта</span><input data-u8a="no" value="${esc(A.no)}"></label><label class="u8l"><span>Спосіб утилізації</span><select data-u8a="how">${["Передано спеціалізованому підприємству", "Нейтралізація в лабораторії", "Знищення", "Інше"].map(x => `<option${x == A.how ? " selected" : ""}>${x}</option>`).join("")}</select></label><label class="u8l"><span>Підстава</span><input data-u8a="why" value="${esc(A.why)}"></label></div><div class="u8g3">${["Голова комісії", "Член комісії", "Член комісії"].map((t, i) => `<label class="u8l"><span>${t}</span><input data-u8a="c${i}" value="${esc(A.com[i] || "")}" placeholder="ПІБ, посада"></label>`).join("")}</div></details>
<div class="uxrow u8ab"><b>Вибрано: ${n}</b><span style="flex:1"></span><button type="button" class="btn" data-u8a="pdf"${n ? "" : " disabled"}>Акт у PDF</button>${RO ? "" : `<button type="button" class="btn p" data-u8a="go"${n ? "" : " disabled"}>Утилізувати й сформувати акт</button>`}</div>`;
 const m = uModal("Акт утилізації", h, true); m.dataset.k = "u8act"
}
function u8ActHtml(L) {
 const A = u8AS, tot = {};
 L.forEach(r => { const u = r.unit || "шт"; tot[u] = u8R3((tot[u] || 0) + u8Num(r.qty)) });
 return `<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>${esc(A.no)}</title><style>body{font:11.5px/1.45 Arial,sans-serif;color:#111;margin:20px}h1{font-size:18px;text-align:center;margin:0 0 2px}.c{text-align:center;color:#444;margin-bottom:14px}table{width:100%;border-collapse:collapse;margin:8px 0 12px}th,td{border:1px solid #888;padding:4px 5px;text-align:left;vertical-align:top}th{background:#0f5c63;color:#fff}td.n{width:24px;text-align:center}.kv td:first-child{width:170px;background:#eef5f5;font-weight:bold}.sig td{border:0;padding:14px 4px 2px}.sig .l{border-bottom:1px solid #333;width:40%}*{-webkit-print-color-adjust:exact;print-color-adjust:exact}</style></head><body>
<h1>АКТ № ${esc(A.no)}</h1><div class="c">про утилізацію матеріалів і реактивів · ${fd(u8Today())}</div>
<table class="kv"><tr><td>Підстава</td><td>${esc(A.why)}</td></tr><tr><td>Спосіб утилізації</td><td>${esc(A.how)}</td></tr><tr><td>Кількість позицій</td><td>${L.length}</td></tr><tr><td>Разом</td><td>${Object.entries(tot).map(([u, q]) => fq(q) + " " + esc(u)).join(", ")}</td></tr></table>
<p>Комісія у складі: ${A.com.filter(Boolean).map(esc).join(", ") || "________________"} склала цей акт про те, що наведені нижче позиції утилізовано.</p>
<table><tr><th>№</th><th>Назва</th><th>Тип</th><th>Серія</th><th>Місце</th><th>Зберігати до</th><th>Кількість</th></tr>${L.map((r, i) => `<tr><td class="n">${i + 1}</td><td>${esc(r.name)}</td><td>${esc(r.type || "")}</td><td>${esc(r.lot || "—")}</td><td>${esc(roomName(rm(r)))} · ${esc(shL(r.shelf))}${r.sec ? " · " + esc(r.sec) : ""}</td><td>${r.exp ? fd(r.exp) : "—"}</td><td>${fq(r.qty) || "н/в"} ${esc(r.unit || "")}</td></tr>`).join("")}</table>
<table class="sig">${["Голова комісії", "Член комісії", "Член комісії"].map((t, i) => `<tr><td>${t}</td><td class="l">${esc(A.com[i] || "")}</td><td>підпис ____________</td></tr>`).join("")}</table>
<p style="color:#666;margin-top:16px">Сформовано в Shelfff ${nowS()} · ${esc(me())}</p></body></html>`
}
async function u8ActGo(del) {
 const A = u8AS, L = [...A.sel].map(byId).filter(Boolean); if (!L.length) return;
 const h = u8ActHtml(L);
 if (del && !RO) {
  try { await bulkDel(L, "disp"); lg("bulk", null, { n: `Акт утилізації ${A.no}: ${L.length} поз.`, cnt: L.length }); toast(`Утилізовано ${L.length} поз., вони в кошику`) } catch (e) { console.error(e); toast("Не вдалося перенести в кошик"); return }
  u8AS = null
 }
 u8Out(h, A.no, false, u8Mob()); if (del) setTimeout(() => { if (uMod && uMod.dataset.k == "u8act") uClose() }, 50)
}

/* ---------- 4. Коментарі й @згадки ---------- */
const u8MyE = () => String((auth.currentUser || {}).email || me() || "").toLowerCase();
function u8People() {
 const M = new Map(), put = (e, n) => { e = String(e || "").toLowerCase(); if (!/@/.test(e)) return; if (!M.has(e) || n) M.set(e, n || M.get(e) || e.split("@")[0]) };
 try { (ADU || []).forEach(u => put(u.email, u.name)) } catch (e) {}
 (uLOG || []).forEach(e => put(e.u));
 S.rows.forEach(r => (r.cm || []).forEach(c => put(c.u, c.nm)));
 put(u8MyE(), MYU && MYU.name);
 return [...M].map(([e, n]) => ({ e, n }))
}
let u8Drafts = {}, u8MQ = null;
function u8CmH(r) {
 const L = [...(r.cm || [])].sort((a, b) => a.t - b.t), mine = u8MyE();
 const fmt = s => esc(s).replace(/@([^\s@,.;:!?()]+(?: [A-ZА-ЯІЇЄҐ][^\s@,.;:!?()]*)?)/g, '<b class="u8at">@$1</b>');
 return `<div class="uxs u8cm" data-u8cm="${esc(r.id)}"><b>💬 Коментарі${L.length ? ` <em class="u8n">${L.length}</em>` : ""}</b>
${L.length ? `<div class="u8cl">${L.map(c => `<div class="u8c${(c.men || []).includes(mine) ? " me" : ""}"><span class="u8av">${esc(((c.nm || c.u || "?")[0] || "?").toUpperCase())}</span><div><span class="u8ch"><b>${esc(c.nm || String(c.u || "").split("@")[0])}</b><span class="mut">${esc(tmL(c.t))}</span>${c.u == mine && !RO ? `<button type="button" class="u8cx" data-u8cx="${esc(c.id)}" aria-label="Видалити коментар" title="Видалити">✕</button>` : ""}</span><p>${fmt(c.text)}</p></div></div>`).join("")}</div>` : `<p class="mut">Коментарів ще немає.${RO ? "" : " Напишіть, наприклад: «@Олена перевір серію до п’ятниці»."}</p>`}
${RO ? "" : `<div class="u8cf"><textarea data-u8ct rows="2" maxlength="1000" placeholder="Коментар… Почніть з @, щоб згадати колегу">${esc(u8Drafts[r.id] || "")}</textarea><div class="u8mq" hidden></div><button type="button" class="btn p" data-u8cs>Надіслати</button></div>`}</div>`
}
const _u8FS = fillSheet;
fillSheet = function () {
 const a = document.activeElement, foc = a && a.matches && a.matches("[data-u8ct]"), pos = foc ? a.selectionStart : 0;
 _u8FS();
 try {
  const id = SH.dataset.open; if (!id || SH.hidden) return; const r = byId(id), sp = SH.querySelector(".sp"); if (!r || !sp || sp.querySelector(".u8cm")) return;
  sp.insertAdjacentHTML("beforeend", u8CmH(r));
  if (foc) { const t = sp.querySelector("[data-u8ct]"); if (t) { t.focus(); t.setSelectionRange(pos, pos) } }
  u8SeenMark(r)
 } catch (e) { console.error(e) }
};
function u8MenFind(text) { const P = u8People(), out = new Set(), low = text.toLowerCase(); for (const p of P) { const n = p.n.toLowerCase(); if (low.includes("@" + n) || low.includes("@" + p.e.split("@")[0])) out.add(p.e) } return [...out] }
function u8CmSend(t) {
 const box = t.closest("[data-u8cm]"), id = box.dataset.u8cm, r = byId(id), ta = box.querySelector("[data-u8ct]"), text = (ta.value || "").trim();
 if (!r || !text || RO) return;
 const c = { id: nid(), t: Date.now(), u: u8MyE(), nm: (MYU && MYU.name) || u2Name() || "", text: text.slice(0, 1000), men: u8MenFind(text).filter(e => e != u8MyE()) };
 W(setDoc(rc(id), { cm: arrayUnion(c) }, { merge: true })); r.cm = [...(r.cm || []), c];
 delete u8Drafts[id]; ta.value = ""; toast(c.men.length ? `Коментар надіслано, згадано: ${c.men.length}` : "Коментар додано");
 const o = box; o.outerHTML = u8CmH(r)
}
function u8MenShow(ta) {
 const box = ta.parentElement.querySelector(".u8mq"), v = ta.value.slice(0, ta.selectionStart), m = v.match(/(?:^|\s)@([^\s@]{0,20})$/);
 if (!m) { box.hidden = true; u8MQ = null; return }
 const q = m[1].toLowerCase(), L = u8People().filter(p => p.e != u8MyE() && (p.n.toLowerCase().startsWith(q) || p.e.startsWith(q) || p.n.toLowerCase().includes(" " + q))).slice(0, 6);
 if (!L.length) { box.hidden = true; u8MQ = null; return }
 u8MQ = { ta, start: ta.selectionStart - m[1].length - 1 };
 box.innerHTML = L.map((p, i) => `<button type="button" data-u8mp="${esc(p.n)}"${i == 0 ? ' class="on"' : ""}><b>${esc(p.n)}</b><span>${esc(p.e)}</span></button>`).join(""); box.hidden = false
}
function u8MenPick(n) { const M = u8MQ; if (!M) return; const ta = M.ta, end = ta.selectionStart, v = ta.value; ta.value = v.slice(0, M.start) + "@" + n + " " + v.slice(end); const p = M.start + n.length + 2; ta.focus(); ta.setSelectionRange(p, p); u8Drafts[ta.closest("[data-u8cm]").dataset.u8cm] = ta.value; ta.parentElement.querySelector(".u8mq").hidden = true; u8MQ = null }
/* мене згадали */
const u8SeenK = () => "u8seen-" + ((auth.currentUser || {}).uid || "x");
function u8Mentions() { const e = u8MyE(), seen = +(u6LS.g(u8SeenK()) || 0), L = []; if (!e) return L; for (const r of S.rows) for (const c of r.cm || []) if ((c.men || []).includes(e) && c.t > seen) L.push([r, c]); return L.sort((a, b) => b[1].t - a[1].t) }
function u8SeenMark(r) { const e = u8MyE(); const t = Math.max(0, ...(r.cm || []).filter(c => (c.men || []).includes(e)).map(c => c.t)); if (t > +(u6LS.g(u8SeenK()) || 0) && u8Mentions().every(([x]) => x.id == r.id)) u6LS.s(u8SeenK(), String(t)) }
let u8MenN = -1;
setInterval(() => {
 if (!started || RO) return; const L = u8Mentions();
 if (u8MenN >= 0 && L.length > u8MenN) { const [r, c] = L[0]; toast(`${c.nm || c.u} згадує вас: «${String(c.text).slice(0, 60)}» · ${r.name}`) }
 u8MenN = L.length;
}, 2500);
const _u8Day = u2Day;
u2Day = function () {
 _u8Day();
 const m = uMod; if (!m || m.dataset.k != "u2day") return; const L = u8Mentions(); if (!L.length) return;
 const c = m.querySelector(".uxdc") || m; const h = `<h3>Вас згадали <em class="u8n">${L.length}</em></h3><div class="u8ml">${L.slice(0, 5).map(([r, c]) => `<button type="button" class="u8mi" data-u8go="${esc(r.id)}"><b>${esc(c.nm || c.u)} · ${esc(r.name)}</b><span>${esc(String(c.text).slice(0, 120))}</span><em>${esc(tmL(c.t))}</em></button>`).join("")}</div>`;
 const g = c.querySelector(".u2dg"); if (g) g.insertAdjacentHTML("afterend", h); else c.insertAdjacentHTML("afterbegin", h)
};

/* ---------- точки входу: меню, «Інструменти», бокова панель ---------- */
U3I.flask = '<path d="M9 3h6M10 3v6l-5 9a2 2 0 0 0 1.8 3h10.4A2 2 0 0 0 19 18l-5-9V3"/><path d="M7.5 15h9"/>';
U3I.disp = '<path d="M4 7h16M10 11v6M14 11v6M6 7l1 13h10l1-13M9 7V4h6v3"/>';
{ const i = U3NAV.findIndex(x => x[0] == "map") + 1; U3NAV.splice(i, 0, ["rcp", "Розчини", "flask", () => !RO, () => u8RcpList()], ["disp", "Акт утилізації", "disp", () => !RO, () => { u8AS = null; u8Act() }]) }
const _u8Tools = uTools;
uTools = function (a) {
 _u8Tools(a); const m = P.querySelector(".exm"); if (!m || RO) return;
 m.insertAdjacentHTML("beforeend", `<button class="po exb" data-u8o="rcp"><b>Рецептури й розчини</b><span>Приготувати розчин і списати складники</span></button><button class="po exb" data-u8o="disp"><b>Акт утилізації</b><span>PDF для прострочених позицій</span></button>`); placeP(a)
};
addEventListener("click", e => {
 const t = e.target;
 const o = t.closest("[data-u8o]"); if (o) { e.stopPropagation(); P.hidden = true; if (o.dataset.u8o == "rcp") u8RcpList(); else { u8AS = null; u8Act() } return }
 const pd = t.closest("[data-u8pdf]"); if (pd && u8PdfF) { e.stopPropagation(); const F = u8PdfF; if (pd.dataset.u8pdf == "share") navigator.share({ files: [F.file], title: F.fn }).catch(x => { if (x && x.name != "AbortError") saveBlob(F.blob, F.fn) }); else saveBlob(F.blob, F.fn); return }
 const g = t.closest("[data-u8go]"); if (g) { e.stopPropagation(); uClose(); goItem(g.dataset.u8go); setTimeout(() => { openSheet(g.dataset.u8go); const c = SH.querySelector(".u8cm"); if (c) c.scrollIntoView({ block: "center" }) }, 400); return }
 /* рецептури */
 const rb = t.closest("[data-u8r]"); if (rb) {
  e.stopPropagation(); const k = rb.dataset.u8r, id = rb.dataset.id;
  if (k == "list") u8RcpList(); else if (k == "new") u8RcpEdit(); else if (k == "edit") u8RcpEdit(id); else if (k == "prep") { u8RP = null; u8Prep(id) }
  else if (k == "del") { if (rb.dataset.arm != "1") { rb.dataset.arm = "1"; rb.textContent = "Точно видалити?"; return } u8SaveRcp(u8Rcp().filter(x => x.id != id)); S.lists.recipes = u8Rcp().filter(x => x.id != id); toast("Рецептуру видалено"); u8RcpList() }
  else if (k == "ia" || k == "ix") { const f = rb.closest("form"); u8RcpRead(f); if (k == "ia") u8RE.ing.push({ n: "", q: "", u: u8RE.unit }); else { u8RE.ing.splice(+rb.dataset.k, 1); if (!u8RE.ing.length) u8RE.ing.push({ n: "", q: "", u: u8RE.unit }) } u8RcpEditR() }
  else if (k == "m-" || k == "m+") { u8RP.mult = Math.max(1, Math.min(50, u8RP.mult + (k == "m+" ? 1 : -1))); u8Prep(u8RP.id, u8RP.mult) }
  else if (k == "go") { if (rb.dataset.arm != "1") { rb.dataset.arm = "1"; rb.textContent = "Так, списати складники"; return } rb.disabled = true; u8PrepGo() }
  else if (k == "open") { uClose(); goItem(id); setTimeout(() => openSheet(id), 400) }
  else if (k == "proto") u8Proto();
  return
 }
 /* акт */
 const ab = t.closest("button[data-u8a]"); if (ab) { e.stopPropagation(); if (ab.dataset.u8a == "pdf") u8ActGo(false); else if (ab.dataset.u8a == "go") { if (ab.dataset.arm != "1") { ab.dataset.arm = "1"; ab.textContent = `Так, утилізувати ${u8AS.sel.size} поз.`; return } ab.disabled = true; u8ActGo(true) } return }
 /* коментарі */
 if (t.closest("[data-u8cs]")) { e.stopPropagation(); u8CmSend(t); return }
 const mp = t.closest("[data-u8mp]"); if (mp) { e.stopPropagation(); e.preventDefault(); u8MenPick(mp.dataset.u8mp); return }
 const cx = t.closest("[data-u8cx]"); if (cx) { e.stopPropagation(); const box = cx.closest("[data-u8cm]"), r = byId(box.dataset.u8cm), c = r && (r.cm || []).find(x => x.id == cx.dataset.u8cx); if (!c) return; if (cx.dataset.arm != "1") { cx.dataset.arm = "1"; cx.textContent = "Видалити?"; return } r.cm = r.cm.filter(x => x.id != c.id); W(setDoc(rc(r.id), { cm: r.cm }, { merge: true })); box.outerHTML = u8CmH(r); return }
}, true);
document.addEventListener("submit", e => {
 if (!e.target.matches("[data-u8rf]")) return; e.preventDefault(); u8RcpRead(e.target);
 const r = u8RE; r.ing = r.ing.filter(i => i.n && i.q > 0);
 if (!r.name || !(r.out > 0)) { toast("Вкажіть назву й вихід"); return } if (!r.ing.length) { toast("Додайте хоча б один складник"); return }
 const L = u8Rcp().filter(x => x.id != r.id); L.push(r); L.sort((a, b) => a.name.localeCompare(b.name, "uk")); u8SaveRcp(L); S.lists.recipes = L; toast("Рецептуру збережено"); u8RcpList()
}, true);
document.addEventListener("input", e => {
 const t = e.target;
 if (t.matches && t.matches("[data-u8ct]")) { u8Drafts[t.closest("[data-u8cm]").dataset.u8cm] = t.value; u8MenShow(t); return }
 if (t.dataset && t.dataset.u8a && u8AS) { const k = t.dataset.u8a; if (k == "q") { u8AS.q = t.value; const p = t.selectionStart; u8Act(); const i = document.querySelector('[data-u8a="q"]'); if (i) { i.focus(); i.setSelectionRange(p, p) } } else if (k[0] == "c") u8AS.com[+k[1]] = t.value; else u8AS[k] = t.value }
});
document.addEventListener("change", e => {
 const t = e.target;
 if (t.matches && t.matches("[data-u8as]") && u8AS) { t.checked ? u8AS.sel.add(t.dataset.u8as) : u8AS.sel.delete(t.dataset.u8as); u8Act(); return }
 if (t.matches && t.matches("[data-u8aall]") && u8AS) { u8Act(t.checked); return }
 if (t.matches && t.matches("[data-u8ps]") && u8RP) { u8RP.shelf = t.value; return }
 if (t.dataset && t.dataset.u8a == "how" && u8AS) u8AS.how = t.value
});
document.addEventListener("keydown", e => {
 const t = e.target; if (!(t.matches && t.matches("[data-u8ct]"))) return;
 const box = t.parentElement.querySelector(".u8mq");
 if (box && !box.hidden) { const L = [...box.querySelectorAll("[data-u8mp]")]; let i = L.findIndex(x => x.classList.contains("on")); if (e.key == "ArrowDown" || e.key == "ArrowUp") { e.preventDefault(); L[i] && L[i].classList.remove("on"); i = (i + (e.key == "ArrowDown" ? 1 : -1) + L.length) % L.length; L[i].classList.add("on"); return } if (e.key == "Enter" || e.key == "Tab") { e.preventDefault(); u8MenPick(L[Math.max(0, i)].dataset.u8mp); return } if (e.key == "Escape") { e.preventDefault(); e.stopPropagation(); box.hidden = true; return } }
 if (e.key == "Enter" && (e.ctrlKey || e.metaKey)) { e.preventDefault(); u8CmSend(t) }
}, true);
/* лічильник коментарів на кнопці картки (комп'ютер) */
const _u8R = render;
render = function () { _u8R(); try { document.querySelectorAll("#tb tr[data-id] button[data-uxc]").forEach(b => { const r = byId(b.dataset.uxc), n = r && r.cm ? r.cm.length : 0; let s = b.querySelector(".u8bd"); if (n) { if (!s) { s = document.createElement("span"); s.className = "u8bd"; b.append(s) } s.textContent = n; b.title = b.title.replace(/ · коментарів: \d+$/, "") + " · коментарів: " + n } else if (s) s.remove() }) } catch (e) {} };
/* демо: приклад рецептури й коментаря зі згадкою */
if (typeof _SK != "undefined") {
 const u8Seed = setInterval(() => {
  try { if (sessionStorage.getItem("u8seed")) { clearInterval(u8Seed); return } } catch (e) {}
  if (!started || RO || !S.rows.length) return;
  clearInterval(u8Seed); try { sessionStorage.setItem("u8seed", "1") } catch (e) {}
  if (!u8Rcp().length && S.rows.some(r => r.name == "Пероксид водню 30%")) u8SaveRcp([{ id: "rc1", name: "Пероксид водню 3% (робочий)", out: 1, unit: "Л", days: 7, type: "Робочий Розчин", ing: [{ n: "Пероксид водню 30%", q: 0.1, u: "Л" }] }]);
  const r = S.rows.find(x => x.name == "Ацетонітрил 31%"); if (r && !(r.cm || []).length) W(setDoc(rc(r.id), { cm: [{ id: "c1", t: Date.now() - 2 * 36e5, u: "olena.k@lab.ua", nm: "Олена", text: `@${u2Name() || "колега"} цього тижня закінчиться, замовиш нову партію?`, men: [u8MyE()] }] }, { merge: true }))
 }, 1500)
}
document.addEventListener("toggle", e => { if (e.target.matches && e.target.matches(".u8ad") && u8AS) u8AS.op = e.target.open }, true);
/* демо у вікні чату: файли зберігаються через вбудоване збереження */
if (typeof _SK != "undefined" && window.claude && typeof window.claude.use == "function") {
 let u8DL = null; window.claude.use("downloads").then(d => { u8DL = d }).catch(() => {});
 const _u8SB = saveBlob;
 saveBlob = function (b, name) {
  if (!u8DL) return _u8SB(b, name);
  u8DL.save({ filename: name, data: b }).then(() => toast("Файл збережено")).catch(e => { const c = e && e.code; if (c != "declined") toast(c == "rejected_extension" ? "Цей формат тут не зберігається" : "Не вдалося зберегти файл у цьому вікні") })
 };
 new MutationObserver(() => { const m = uMod; if (m && m.dataset.k == "u8pdf") m.querySelectorAll('a.btn[target="_blank"]').forEach(a => a.remove()) }).observe(document.body, { childList: true, subtree: true })
}

/* ===== Shelfff 2.6: нова довідка ===== */
const U9V = "2.6.1";
/* схеми (малюються кодом, працюють без інтернету) */
const U9FIG = {
 card: `<svg viewBox="0 0 520 190" role="img" aria-label="Схема картки позиції"><rect x="10" y="20" width="300" height="150" rx="16" class="f0"/><rect x="236" y="20" width="74" height="30" rx="10" class="f1"/><text x="273" y="40" text-anchor="middle" class="tw">2A</text><text x="30" y="62" class="tb">Ацетонітрил 31%</text><text x="30" y="86" class="ts">Серія 260312 · Бутиль 2 Л</text><rect x="30" y="102" width="70" height="24" rx="12" class="f2"/><text x="65" y="119" text-anchor="middle" class="tw2">Новий</text><text x="30" y="154" class="tb">1,5 Л</text><text x="180" y="154" class="ts">до 31.12.2027</text>
<g class="ln"><path d="M310 35h40"/><path d="M100 114h250"/><path d="M80 150h270"/><path d="M265 150h85"/></g><text x="356" y="40" class="ts">полиця й секція</text><text x="356" y="119" class="ts">статус (натисніть, щоб змінити)</text><text x="356" y="150" class="ts">кількість і термін</text><text x="356" y="172" class="ts">свайп — дії, натиск — картка</text></svg>`,
 rack: `<svg viewBox="0 0 520 170" role="img" aria-label="Схема стелажа на карті"><rect x="10" y="14" width="250" height="140" rx="12" class="f0"/><text x="24" y="38" class="tb">Полиця 2 · холодильник</text>${["A", "B", "C", "D"].map((s, i) => `<rect x="${24 + i * 58}" y="54" width="50" height="84" rx="8" class="${i == 1 ? "f1" : "f3"}"/><text x="${49 + i * 58}" y="102" text-anchor="middle" class="${i == 1 ? "tw" : "tb"}">${s}</text>`).join("")}<g class="ln"><path d="M128 54V30h150"/></g><text x="284" y="34" class="ts">знайдена секція підсвічується</text><text x="284" y="70" class="ts">❄ тип місця задає умови;</text><text x="284" y="92" class="ts">позиція не там — з’явиться</text><text x="284" y="114" class="ts">попередження ⚠</text><text x="284" y="144" class="ts">натисніть секцію — список</text></svg>`,
 rcp: `<svg viewBox="0 0 520 130" role="img" aria-label="Схема приготування розчину"><rect x="10" y="20" width="140" height="90" rx="14" class="f3"/><text x="80" y="50" text-anchor="middle" class="tb">Складники</text><text x="80" y="72" text-anchor="middle" class="ts">спершу з ранішим</text><text x="80" y="90" text-anchor="middle" class="ts">терміном</text><g class="ln ar"><path d="M150 65h40"/><path d="M330 50h36"/><path d="M330 82h36"/></g><rect x="190" y="35" width="140" height="60" rx="14" class="f1"/><text x="260" y="70" text-anchor="middle" class="tw">Приготувати</text><rect x="366" y="20" width="145" height="44" rx="12" class="f0"/><text x="438" y="47" text-anchor="middle" class="tb">Нова позиція</text><rect x="366" y="70" width="145" height="44" rx="12" class="f0"/><text x="438" y="97" text-anchor="middle" class="tb">Протокол PDF</text></svg>`,
 act: `<svg viewBox="0 0 520 130" role="img" aria-label="Схема акта утилізації"><rect x="10" y="30" width="120" height="70" rx="14" class="f3"/><text x="70" y="60" text-anchor="middle" class="tb">1. Вибрати</text><text x="70" y="80" text-anchor="middle" class="ts">прострочені ✓</text><g class="ln ar"><path d="M130 65h30"/><path d="M290 65h30"/></g><rect x="160" y="30" width="130" height="70" rx="14" class="f3"/><text x="225" y="60" text-anchor="middle" class="tb">2. Комісія</text><text x="225" y="80" text-anchor="middle" class="ts">номер, спосіб</text><rect x="320" y="14" width="190" height="44" rx="12" class="f0"/><text x="415" y="41" text-anchor="middle" class="tb">«Акт у PDF» — лише файл</text><rect x="320" y="72" width="190" height="44" rx="12" class="f1"/><text x="415" y="99" text-anchor="middle" class="tw">+ у кошик і журнал</text></svg>`
};
const U9FAQ = [
 ["faq-btn", "Не бачу потрібної кнопки", "кнопка немає зникла не бачу меню", ["Деякі функції доступні лише за роллю: «Розчини», «Акт утилізації» й зміни — для редактора, адмін-панель — для адміністратора. Гість бачить лише пошук і заявки.", "На телефоні частина кнопок — у <b>Меню</b> внизу → «Усі функції».", "Якщо ви ввімкнули «Попередній вигляд», лівого меню немає: шукайте в «Інструментах» або поверніться до нового вигляду в меню профілю.", "Після оновлення програми перезавантажте сторінку."]],
 ["faq-access", "Чому я не можу нічого змінити?", "змінити редагувати доступ права роль лише перегляд заблоковано", ["Ваша роль — <b>«Лише перегляд»</b> або гість: шукати й дивитися можна, змінювати — ні. Попросіть адміністратора змінити роль.", "Увімкнено <b>технічні роботи</b> (банер угорі) — зміни тимчасово вимкнені для всіх, крім адміністратора.", "Немає інтернету довго — зміни збережуться на пристрої й надішлються пізніше."]],
 ["faq-undo", "Куди зникла позиція? Як повернути помилкову дію?", "зникла видалив кошик повернути відновити скасувати помилково відкотити", ["Відразу після дії внизу з’являється кнопка <b>«Скасувати»</b>.", "Видалені й утилізовані позиції 30 днів лежать у <b>кошику</b>: адмін-панель → «Дані» → «Кошик» → «Відновити».", "Адміністратор може <b>відкотити</b> будь-яку зміну в журналі змін.", "Позиція могла переїхати в іншу кімнату — пошукайте з перемикачем «У всіх кімнатах»."]],
 ["faq-sync", "Зміни не з’являються в колег", "синхронізація оновлення не бачать колеги офлайн інтернет", ["Подивіться мітку зв’язку: «Онлайн», «Синхронізація…» чи «Офлайн».", "В офлайні зміни зберігаються на пристрої й надсилаються, щойно з’явиться інтернет.", "Якщо в усіх стара версія — адміністратор натискає «Оновити в усіх»."]],
 ["faq-pdf", "PDF не завантажується", "pdf друк не завантажується файл зберегти телефон", ["На телефоні після «Формую PDF…» з’являється вікно: «Поділитися» (у «Файли», месенджер, пошту), «Завантажити» або «Відкрити».", "На комп’ютері відкривається вікно друку — оберіть принтер <b>«Зберегти як PDF»</b>.", "Якщо браузер блокує спливні вікна — дозвольте їх для сайту."]],
 ["faq-scan", "Камера не сканує код", "камера сканер не працює дозвіл код qr штрихкод", ["Дозвольте доступ до камери в налаштуваннях браузера для сайту.", "Тримайте код рівно, у 10–20 см, з добрим світлом. Дрібні коди — ближче.", "Код можна ввести вручну в пошук."]],
 ["faq-pass", "Забула пароль", "пароль забула скинути вхід", ["На екрані входу натисніть «Забули пароль?» — на пошту прийде лист для зміни.", "Якщо лист не прийшов — перевірте «Спам» або напишіть у підтримку."]]
];
/* нові розділи: [id, група, роль, назва, підзаголовок, ключі, пункти, схема, кроки «Показати»] */
const U9NEW = [
 ["home", "start", "staff", "Перший екран", "Кімнати, пошук, швидкі дії", "перший екран кімнати головна список закріпити тип", ["Угорі — привітання й справи на сьогодні; кнопка відкриває «Мій день».", "<b>Пошук по всіх кімнатах</b> одразу показує місце: «Кімната 1 · Полиця 2 → B».", "Швидкі дії: «Сканувати», «Додати позицію», «Карта складу».", "На картках кімнат — стан (прострочено, скоро спливає, мало), тип кімнати, мініатюра полиць і хто змінював останнім.", "Зірочка закріплює кімнату першою. Адміністратор може перетягувати картки й додавати нові кімнати."], "", [[["#logo"], "Логотип", "Натисніть логотип, щоб повернутися на перший екран зі списком кімнат."]]],
 ["day", "start", "all", "Мій день", "Справи на сьогодні", "мій день справи сьогодні прострочено згадали замітки", ["Плитки: заявки гостей, запити на доступ, прострочене, що спливає за 7 днів, нижче мінімуму. Кожна веде до списку.", "Блок <b>«Вас згадали»</b> — коментарі колег, де вас позначили через @.", "Закріплені замітки з профілю теж тут.", "Кнопки «Карта складу» й «Часто беру» — найчастіші дії."], "", [[["#u3side [data-u3a=day]", "#u3bday"], "Мій день", "Тут відкривається «Мій день»."]]],
 ["profile", "start", "staff", "Профіль і замітки", "Аватар і особисті нотатки", "профіль аватар зображення замітки нотатки особисті", ["Натисніть кружечок профілю → <b>«Мій профіль і замітки»</b>.", "Оберіть зображення для аватара — його бачите ви й колеги в журналі.", "Замітки бачите лише ви: додати, змінити, видалити. 📌 закріплює замітку в «Моєму дні»."], "", [[["#u3av", "#u4av"], "Профіль", "Натисніть, щоб відкрити меню профілю, а потім «Мій профіль і замітки»."]]],
 ["map", "items", "all", "Карта складу й стелажі", "Де що стоїть", "карта стелаж секція план місце холодильник морозильник тип місця", ["Меню → <b>«Карта складу»</b>: кімнати, полиці й секції A–D, у кожній — кількість позицій.", "Пошук на карті підсвічує секцію, де лежить знайдене.", "Тип місця (полиця, холодильник, морозильник, шафа для ЛЗР, для кислот, витяжна шафа, сейф) задає умови. Якщо позиція вимагає іншого — з’явиться ⚠.", "Натисніть секцію, щоб побачити її вміст і перейти до позиції."], "rack", [[["#u3side [data-u3a=map]", "#u3bm"], "Карта складу", "Карта відкривається тут. На телефоні — Меню → «Карта складу»."]]],
 ["comments", "items", "all", "Коментарі й @згадки", "Обговорення в картці позиції", "коментар згадка @ обговорення нотатка колега повідомлення", ["Відкрийте картку позиції — унизу блок <b>«Коментарі»</b>.", "Наберіть <b>@</b> і почніть ім’я — оберіть колегу зі списку (стрілки й Enter).", "<b>Ctrl+Enter</b> надсилає. Свій коментар можна видалити (✕).", "Згаданий колега бачить коментар у «Моєму дні» й отримує сповіщення.", "На комп’ютері кількість коментарів видно на кнопці картки в рядку. Гості бачать коментарі без можливості писати."], "card", [[["#tb button[data-uxc]", "#tb [data-card]"], "Картка позиції", "Відкрийте картку — коментарі в самому низу."]]],
 ["rcp", "lab", "editor", "Рецептури й розчини", "Приготувати й списати складники", "розчин рецептура рецепт приготувати буфер списати складники", ["Меню → <b>«Розчини»</b> → «+ Нова рецептура»: назва, вихід, термін придатності, складники (назви точно як на складі).", "Під складниками видно, скільки є: зелене — вистачає, червоне — ні.", "<b>«Приготувати»</b>: оберіть кількість партій і полицю, перевірте, що спишеться (спершу з ранішим терміном, прострочене не береться).", "«Приготувати й списати» → «Так» — складники зменшаться, з’явиться нова позиція з серією «Р-РРММДД-N» і терміном.", "Одразу можна отримати <b>протокол приготування в PDF</b>."], "rcp", [[["#u3side [data-u3a=rcp]", "#u3bm"], "Розчини", "Рецептури відкриваються тут. На телефоні — Меню → «Усі функції» → «Розчини»."]]],
 ["disp", "lab", "editor", "Акт утилізації", "Списати прострочене з документом", "акт утилізація утилізувати списати прострочене комісія знищити", ["Меню → <b>«Акт утилізації»</b>: прострочені позиції вже вибрані, можна додати будь-які інші («Показати всі»).", "«Дані акта й комісія»: номер (ставиться сам), спосіб, підстава, голова й члени комісії.", "<b>«Акт у PDF»</b> — лише документ, склад не змінюється.", "<b>«Утилізувати й сформувати акт»</b> → «Так» — позиції йдуть у кошик (30 днів можна повернути), у журнал пишеться запис, формується PDF з таблицею й підписами."], "act", [[["#u3side [data-u3a=disp]", "#u3bm"], "Акт утилізації", "Акт відкривається тут. На телефоні — Меню → «Усі функції» → «Акт утилізації»."]]],
 ["pdf", "docs", "all", "PDF на телефоні й комп’ютері", "Як зберегти або надіслати документ", "pdf друк зберегти надіслати поділитися файл документ телефон", ["<b>На телефоні</b> документ одразу збирається в PDF (A4, з номерами сторінок). У вікні «PDF готовий»: «Поділитися» (у «Файли», месенджер, пошту), «Завантажити» або «Відкрити».", "<b>На комп’ютері</b> відкривається вікно друку: надрукуйте або оберіть «Зберегти як PDF».", "Так працюють бланк інвентаризації, етикетки, акт утилізації й протокол розчину."]],
 ["docs", "docs", "staff", "Усі документи", "Що можна сформувати й де", "документи звіт бланк етикетка акт протокол excel експорт", ["<b>Бланк інвентаризації</b> — Експорт і звіти → «Бланк інвентаризації» (PDF/друк, з колонками «Фактично» й підписами).", "<b>Етикетки з QR</b> — картка позиції → «Етикетка QR» або Інструменти → етикетки для полиці.", "<b>Акт утилізації</b> — меню «Акт утилізації».", "<b>Протокол приготування</b> — після приготування розчину.", "<b>Excel</b>: увесь склад, видиме, «Що закінчується», журнал за період — «Експорт і звіти»."]],
 ["adm2", "admin", "admin", "Адмін-панель", "Новий вигляд: розділи, пошук, справи", "адмін панель роль доступ користувач кошик копія відкат система тема", ["Відкривається з меню «Адмін-панель». На комп’ютері розділи — у бічному меню, на телефоні — вкладки.", "<b>Пошук по налаштуваннях</b> угорі: «роль», «копія», «статус»… — переносить у потрібне місце.", "<b>Огляд</b>: список справ із кнопками, плитки за важливістю, графіки змін.", "<b>Доступ</b>: запити вгорі, таблиця користувачів із фільтрами й масовою зміною ролі.", "<b>Дані</b>: «Безпечні дії» окремо від «Небезпечної зони», кошик на 30 днів, копії.", "<b>Система</b>: версія, технічні роботи, обсяг бази, оцінки довідки «Чи допомогло?».", "Кнопка ? у панелі відкриває докладну довідку для адміністратора."], "", [[["#u3side [data-u3a=adm]", "#u3av"], "Адмін-панель", "Адмін-панель відкривається тут (на телефоні — меню профілю)."]]],
 ["ver", "ver", "staff", "Історія версій", "Що змінилося", "версія оновлення нове зміни історія", ["<b>2.6</b> — нова довідка програми й адмін-панелі: розділи під роль, кнопки ⓘ у вікнах і блоках панелі, розумний пошук, «Показати», посилання, PDF, «Що нового», оцінки.", "<b>2.5</b> — PDF на телефоні, рецептури й розчини, акт утилізації, коментарі й @згадки; профіль і замітки, стелажі й типи місць на карті.", "<b>2.4</b> — новий перший екран: пошук по всіх кімнатах, швидкі дії, стан кімнат.", "<b>2.3</b> — новий вигляд адмін-панелі; повзунок таблиці завжди внизу.", "<b>2.2</b> — розмір фото у «Системі», банер не перекриває панель, виправлення карток."]]
];
const U9G = [["guest", "Для гостя"], ["start", "Початок роботи"], ["items", "Позиції"], ["find", "Пошук і сканування"], ["lab", "Лабораторія"], ["docs", "Документи"], ["phone", "На телефоні"], ["data", "Контроль і дані"], ["new", "Нове у Shelfff 2"], ["faq", "Часті питання"], ["admin", "Для адміністратора"], ["ver", "Історія версій"]];
const U9TID = { "Інвентаризація з розбіжностями": "inv", "Етикетки з QR": "labels", "Сканер штрихкодів і QR": "scan", "Журнал змін": "log", "Експорт і звіти": "export", "Резервна копія та імпорт": "backup", "Робота без інтернету": "offline", "Сповіщення про терміни": "notify", "Кімнати й полиці": "rooms", "Вхід і реєстрація": "login", "Мінімуми, «Що замовити» і прогноз": "min", "Документи й фото": "files", "Пошук і фільтри": "search", "Швидкий старт": "quick", "Нова позиція й заповнення": "add" };
const U9SYN = { утиліз: ["списа", "знищ", "прострочен", "акт"], списа: ["утиліз", "акт"], рецепт: ["розчин", "приготув", "буфер"], розчин: ["рецепт", "приготув"], буфер: ["розчин"], друк: ["pdf", "роздрук", "бланк"], pdf: ["друк", "файл", "документ"], qr: ["код", "штрихкод", "етикет", "скан"], штрихкод: ["qr", "код", "скан"], скан: ["камер", "qr", "штрихкод"], камер: ["скан"], коментар: ["згадк", "обговор"], згадк: ["коментар", "@"], замітк: ["нотатк", "профіл"], нотатк: ["замітк", "коментар"], аватар: ["профіл", "зображ"], кошик: ["видал", "поверн", "віднов"], видал: ["кошик"], поверн: ["кошик", "скасув", "відкот"], роль: ["доступ", "прав"], доступ: ["роль", "прав"], прав: ["роль", "доступ"], офлайн: ["інтернет", "зв’яз", "синхрон"], інтернет: ["офлайн", "синхрон"], карт: ["стелаж", "мап", "план"], мап: ["карт"], стелаж: ["карт", "полиц", "секці"], пароль: ["вхід", "забул"], excel: ["експорт", "звіт"], звіт: ["експорт", "excel", "документ"], експорт: ["звіт", "excel"] };
const u9Role = () => { const r = u2Role(); return r == "guest" || !r ? "guest" : r };
const u9Can = (need, r) => need == "all" || (need == "guest" ? r == "guest" : need == "staff" ? r != "guest" : need == "editor" ? r == "editor" || r == "admin" : need == "admin" ? r == "admin" : true);
const _u9Prev = helpOpen;
/* старі розділи беремо з попередньої довідки, щоб нічого не загубити */
function u9Old() {
 let html = "";
 try { _u9Prev(); const o = $("#help"); if (o) { html = o.innerHTML; const x = o.querySelector("[data-hx]"); if (x) x.click(); if ($("#help")) $("#help").remove() } } catch (e) { console.error(e) }
 const d = new DOMParser().parseFromString(`<div>${html}</div>`, "text/html"), L = [];
 d.querySelectorAll(".hgr").forEach(g => { const gid = (g.id || "").replace("hg-", "") || "start"; g.querySelectorAll("details.hs").forEach(s => { const t = (s.querySelector(".hst b") || {}).textContent || ""; if (!t || t == "Адмін-панель") return; const sub = (s.querySelector(".hst>span") || {}).textContent || ""; const body = [...s.children].filter(x => x.tagName != "SUMMARY").map(x => x.outerHTML).join(""); L.push({ id: U9TID[t] || "o" + L.length, g: gid, role: "all", t, s: sub, k: s.dataset.k || "", body }) }) });
 /* гостьова довідка — без груп */
 if (!L.length) d.querySelectorAll("details.hs").forEach(s => { const t = (s.querySelector(".hst b") || {}).textContent || ""; const body = [...s.children].filter(x => x.tagName != "SUMMARY").map(x => x.outerHTML).join(""); L.push({ id: "g" + L.length, g: "guest", role: "all", t, s: (s.querySelector(".hst>span") || {}).textContent || "", k: s.dataset.k || "", body }) });
 return L
}
function u9Data() {
 const r = u9Role(), L = u9Old();
 const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
 if (r == "guest") L.unshift({ id: "guest", g: "guest", role: "guest", t: "Пам’ятка гостя", s: "Усе за хвилину", k: "гість пам'ятка заявка взяти знайти статус", top: 1, body: `<ol class="u9steps"><li><b>Знайдіть</b> потрібне в пошуку або відскануйте код («Скан»).</li><li>Відкрийте позицію й натисніть <b>«Взяти»</b> — вкажіть кількість, ім’я й коментар.</li><li>Заявку <b>підтверджує адміністратор</b>; до того її можна скасувати.</li><li>Статус дивіться в <b>«Мої заявки»</b>: чекає, підтверджено, відхилено.</li><li>Питання — кнопка <b>навушників</b> (підтримка).</li></ol>` });
 for (const n of U9NEW) { const [id, g, role, t, s, k, it, fig, show] = n; L.push({ id, g, role, t, s, k, body: (fig ? `<div class="u9fig">${U9FIG[fig]}</div>` : "") + li(it), show }) }
 for (const [id, t, k, it] of U9FAQ) L.push({ id, g: "faq", role: id == "faq-pass" ? "staff" : "all", t, s: "", k, body: li(it) });
 const seen = new Set();
 return L.filter(x => u9Can(x.role, r)).filter(x => { if (seen.has(x.id)) x.id += "-" + seen.size; seen.add(x.id); return true }).filter(x => r != "guest" || ["guest", "faq", "docs"].includes(x.g) || x.role == "all" && ["day", "map", "comments", "pdf"].includes(x.id))
}
/* пошук: основи слів, синоніми й одна помилка */
const u9W = s => String(s || "").toLowerCase().replace(/['ʼ`]/g, "’").replace(/[^\p{L}\p{N}@’]+/gu, " ").trim().split(" ").filter(Boolean);
const u9St = w => w.length > 5 ? w.slice(0, Math.max(4, w.length - 2)) : w;
function u9Lev(a, b) { if (Math.abs(a.length - b.length) > 1) return 2; let p = [...Array(b.length + 1).keys()]; for (let i = 1; i <= a.length; i++) { const c = [i]; for (let j = 1; j <= b.length; j++) c[j] = Math.min(p[j] + 1, c[j - 1] + 1, p[j - 1] + (a[i - 1] == b[j - 1] ? 0 : 1)); p = c } return p[b.length] }
function u9Terms(q) { return u9W(q).map(w => { const st = u9St(w), alt = new Set([st]); for (const k in U9SYN) if (st.startsWith(k) || k.startsWith(st) && st.length >= 4) U9SYN[k].forEach(x => alt.add(x)); return [...alt] }) }
function u9Score(sec, T) {
 if (!sec._w) sec._w = u9W(sec.t + " " + sec.s + " " + sec.k + " " + sec.body.replace(/<[^>]+>/g, " "));
 let sc = 0;
 for (const alt of T) {
  let best = 0;
  for (const w of sec._w) for (const a of alt) { if (w.startsWith(a)) best = Math.max(best, a == alt[0] ? 3 : 2); else if (a.length >= 5 && w.length >= a.length - 1 && u9Lev(a, w.slice(0, a.length)) <= 1) best = Math.max(best, 1) }
  if (!best) return 0; sc += best
 }
 return sc + (T.length && u9W(sec.t).some(w => T[0].some(a => w.startsWith(a))) ? 3 : 0)
}
function u9Mark(html, T) {
 if (!T.length) return html;
 const all = T.flat().filter(a => a.length >= 2).map(a => a.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"));
 if (!all.length) return html;
 const re = new RegExp(`(${all.join("|")})`, "giu");
 return html.replace(/(^|>)([^<]+)/g, (m, a, t) => a + t.replace(re, "<mark>$1</mark>"))
}
/* сама довідка */
let U9 = null;
function u9Open(sec, q, adm) {
 if ($("#help")) $("#help").remove();
 if (sec && /^a-/.test(sec) || sec && /^g:/.test(sec) && adm) adm = true;
 if (adm && !isAdm()) adm = false;
 const role = u9Role(), D = adm ? u9DataA() : u9Data(), G = adm ? U9GA : U9G;
 const grp = sec && /^g:/.test(sec) ? sec.slice(2) : "";
 if (grp) sec = "";
 U9 = { D, G, adm: !!adm, role, q: q || "", open: new Set(sec ? [sec] : grp ? D.filter(x => x.g == grp).map(x => x.id) : []) };
 const o = document.createElement("div"); o.id = "help"; o.className = "u9";
 const groups = G.filter(([g]) => D.some(s => s.g == g));
 o.innerHTML = `<div class="hd2" role="dialog" aria-modal="true" aria-labelledby="hlt"><button class="x" data-hx aria-label="Закрити">✕</button><h2 id="hlt">${adm ? "Адмін-панель: як користуватися" : "Як користуватися"}</h2><p class="lead">${adm ? "Новий вигляд панелі, усі розділи й часті питання адміністратора." : role == "guest" ? "Коротко про все, що потрібно гостю." : "Оберіть розділ або знайдіть потрібне — пошук розуміє синоніми й помилки."} ${adm ? "" : `<span class="u9rl">${{ guest: "Гість", viewer: "Лише перегляд", editor: "Редактор", admin: "Адміністратор" }[role] || ""}</span>`}</p>
<div class="htop"><input id="hq" type="search" placeholder="${adm ? "Пошук: роль, кошик, копія, гості…" : "Пошук: утилізація, рецепт, pdf, кошик…"}" autocomplete="off" aria-label="Пошук у довідці" value="${esc(U9.q)}"><div class="hnav">${groups.map(([g, t]) => `<button class="hn" data-hg="${g}">${t}</button>`).join("")}<button class="hn hall" data-hall>Розгорнути все</button><button class="hn" data-u9pdfall>🖨 PDF</button>${adm ? `<button class="hn" data-u9mode="0">← Довідка програми</button>` : role == "admin" ? `<button class="hn" data-u9mode="1">⚙ Довідка адмін-панелі</button>` : ""}</div></div><div class="hbody"></div></div>`;
 document.body.append(o); u9R();
 o.querySelector(".x").focus();
 if (sec || grp) setTimeout(() => { const t = sec ? o.querySelector(`[data-u9s="${CSS.escape(sec)}"]`) : o.querySelector("#hg-" + grp); if (t) t.scrollIntoView({ block: "start" }) }, 30);
 else if (matchMedia("(hover:hover)").matches) setTimeout(() => o.querySelector("#hq").focus({ preventScroll: true }), 50)
}
function u9Sec(s, n, T) {
 const op = U9.open.has(s.id) || !!T.length && n < 3, b = u9Mark(s.body, T);
 return `<details class="hs" data-u9s="${esc(s.id)}"${op ? " open" : ""}><summary><span class="hno">${n + 1}</span><span class="hst"><b>${u9Mark(esc(s.t), T)}</b>${s.s ? `<span>${esc(s.s)}</span>` : ""}</span>${s.role == "admin" ? '<em class="u9ad">адмін</em>' : s.role == "editor" ? '<em class="u9ad e">редактор</em>' : ""}<span class="hch" aria-hidden="true">▾</span></summary>${b}
<div class="u9ft">${s.show ? `<button type="button" class="btn p" data-u9show="${esc(s.id)}">👁 Показати</button>` : ""}<button type="button" class="btn" data-u9lnk="${esc(s.id)}">🔗 Посилання</button><button type="button" class="btn" data-u9pdf="${esc(s.id)}">🖨 PDF</button><span class="u9fb" data-u9fb="${esc(s.id)}">${u9FbH(s.id)}</span></div></details>`
}
const u9FbDone = () => { try { return JSON.parse(localStorage.getItem("u9fb") || "{}") } catch (e) { return {} } };
function u9FbH(id) { const v = u9FbDone()[id]; return v ? `<span class="mut">Дякуємо за відгук ${v > 0 ? "👍" : "👎"}</span>` : `<span class="mut">Чи допомогло?</span><button type="button" class="u9tb" data-u9v="1" aria-label="Так, допомогло">👍</button><button type="button" class="u9tb" data-u9v="-1" aria-label="Ні, не допомогло">👎</button>` }
function u9R() {
 const o = $("#help.u9"); if (!o || !U9) return; const body = o.querySelector(".hbody"), T = u9Terms(U9.q);
 let h = "";
 if (T.length) {
  const R = U9.D.map(s => [s, u9Score(s, T)]).filter(x => x[1] > 0).sort((a, b) => b[1] - a[1]).map(x => x[0]);
  h = R.length ? `<div class="hgr"><h3 class="hgt">Знайдено: ${R.length}</h3>${R.map((s, i) => u9Sec(s, i, T)).join("")}</div>` : "";
  h += `<div class="u9nf">${R.length ? "Не те, що шукали?" : "Нічого не знайдено."} <button type="button" class="btn" data-u9sup>Напишіть у підтримку</button></div>`
 } else {
  let n = 0;
  for (const [g, t] of U9.G) { const L = U9.D.filter(s => s.g == g); if (!L.length) continue; h += `<div class="hgr" id="hg-${g}"><h3 class="hgt">${t}</h3>${L.map(s => u9Sec(s, n++, T)).join("")}</div>` }
  if (!U9.open.size) h = h.replace('<details class="hs"', '<details class="hs" open')
 }
 body.innerHTML = h
}
function u9Doc(L, title) {
 return `<!doctype html><html lang="uk"><head><meta charset="utf-8"><title>${esc(title)}</title><style>body{font:12.5px/1.5 Arial,sans-serif;color:#111;margin:24px}h1{font-size:20px;margin:0 0 4px}h2{font-size:15px;margin:18px 0 4px;color:#0f5c63;page-break-after:avoid}.s{color:#666;margin:0 0 6px}ul,ol{margin:4px 0 8px 18px;padding:0}li{margin:2px 0}svg{width:100%;max-width:520px;height:auto}.f0{fill:#fff;stroke:#9bb}.f1{fill:#0f5c63}.f2{fill:#e3f4ea}.f3{fill:#eef5f5;stroke:#9bb}.tb{font:bold 14px Arial;fill:#111}.ts{font:12px Arial;fill:#555}.tw{font:bold 14px Arial;fill:#fff}.tw2{font:12px Arial;fill:#17663a}.ln path{stroke:#888;fill:none;stroke-width:1.5}.u9fig{margin:6px 0}section{page-break-inside:avoid}</style></head><body><h1>${esc(title)}</h1><p class="s">Shelfff · ${nowS()}</p>${L.map(s => `<section><h2>${esc(s.t)}</h2>${s.s ? `<p class="s">${esc(s.s)}</p>` : ""}${s.body}</section>`).join("")}</body></html>`
}
/* «Показати»: підсвічуємо кнопку на екрані */
let U9SH = null;
function u9Show(id) {
 const s = U9 && U9.D.find(x => x.id == id); if (!s || !s.show) return;
 if ($("#help")) $("#help").remove(); try { uClose() } catch (e) {}
 U9SH = { st: s.show, i: 0, id: s.id }; u9ShowStep()
}
function u9ShowStep() {
 const S_ = U9SH; let o = $("#u9sp"); if (!S_) { if (o) o.remove(); return }
 const [sels, t, txt, tab] = S_.st[S_.i];
 if (tab && AD && AD.hidden && isAdm() && !S_.ao) { S_.ao = 1; admOpen(); setTimeout(u9ShowStep, 600); return }
 if (tab && typeof admTab == "function" && AD && !AD.hidden && ADT != tab && !S_.tw) { S_.tw = 1; admTab(tab); setTimeout(() => { S_.tw = 0; u9ShowStep() }, 450); return }
 const vis = e => { if (!e) return false; const r = e.getBoundingClientRect(), cs = getComputedStyle(e); return r.width > 0 && r.height > 0 && cs.visibility != "hidden" && r.bottom > 0 && r.top < innerHeight };
 let el = null; for (const q of sels) { el = [...document.querySelectorAll(q)].find(vis); if (el) break }
 if (!o) { o = document.createElement("div"); o.id = "u9sp"; document.body.append(o) }
 const last = S_.i >= S_.st.length - 1;
 if (!el) { o.innerHTML = `<div class="u9tip c"><b>${esc(t)}</b><p>${esc(txt)}</p><p class="mut">На цьому екрані кнопки не видно — можливо, вона в меню або доступна з іншого екрана.</p><div class="uxrow"><button type="button" class="btn p" data-u9sx>Зрозуміло</button></div></div>`; return }
 el.scrollIntoView({ block: "nearest" });
 const r = el.getBoundingClientRect(), pad = 6, below = r.bottom + 170 < innerHeight;
 o.innerHTML = `<div class="u9ring" style="left:${r.left - pad}px;top:${r.top - pad}px;width:${r.width + pad * 2}px;height:${r.height + pad * 2}px"></div><div class="u9tip" style="left:${Math.max(10, Math.min(innerWidth - 310, r.left))}px;${below ? `top:${r.bottom + 14}px` : `bottom:${innerHeight - r.top + 14}px`}"><b>${esc(t)}</b><p>${esc(txt)}</p><div class="uxrow">${last ? "" : `<button type="button" class="btn p" data-u9sn>Далі</button>`}<button type="button" class="btn${last ? " p" : ""}" data-u9sx>${last ? "Зрозуміло" : "Закрити"}</button><button type="button" class="btn" data-u9sb>До довідки</button></div></div>`
}
/* відгуки */
function u9Fb(id, v, c) {
 const D = u9FbDone(); D[id] = v; try { localStorage.setItem("u9fb", JSON.stringify(D)) } catch (e) {}
 const s = U9 && U9.D.find(x => x.id == id);
 W(setDoc(doc(db, "helpfb", nid()), { s: id, n: (s ? s.t : id).slice(0, 80), v, c: String(c || "").slice(0, 300), u: me(), t: Date.now() }))
}
helpOpen = function (html, grp) { if (html) { if (isAdm()) return u9Open(grp ? "g:" + grp : "", "", true); return _u9Prev(html, grp) } u9Open(grp) };
function u9Go(sec) { u9Open(sec) }
/* події довідки */
document.addEventListener("input", e => { if (e.target.id == "hq" && e.target.closest("#help.u9") && U9) { U9.q = e.target.value; U9.open.clear(); u9R() } }, true);
document.addEventListener("click", async e => {
 const t = e.target;
 const hl = t.closest("[data-u9h]"); if (hl) { e.preventDefault(); e.stopPropagation(); u9Open(hl.dataset.u9h); return }
 if (t.closest("[data-u9sx]")) { U9SH = null; u9ShowStep(); return }
 if (t.closest("[data-u9sn]")) { U9SH.i++; U9SH.tw = 0; u9ShowStep(); return }
 if (t.closest("[data-u9sb]")) { const id = U9SH.id; U9SH = null; u9ShowStep(); u9Open(id || ""); return }
 if (t.closest("#u9sp")) return;
 const o = t.closest("#help.u9"); if (!o) return;
 e.stopPropagation();
 if (t === o || t.closest("[data-hx]")) { o.remove(); U9 = null; const h = $("#hlp"); if (h) h.focus({ preventScroll: true }); return }
 const g = t.closest("[data-hg]"); if (g) { if (U9.q) { U9.q = ""; o.querySelector("#hq").value = ""; u9R() } const x = o.querySelector("#hg-" + g.dataset.hg); if (x) { x.querySelectorAll(".hs").forEach(d => { d.open = true; U9.open.add(d.dataset.u9s) }); x.scrollIntoView({ block: "start", behavior: "smooth" }) } return }
 if (t.closest("[data-hall]")) { const L = [...o.querySelectorAll(".hs")], all = L.every(d => d.open); L.forEach(d => d.open = !all); t.closest("[data-hall]").textContent = all ? "Розгорнути все" : "Згорнути все"; return }
 if (t.closest("[data-u9pdfall]")) { const n = U9.adm ? "Довідка адмін-панелі Shelfff" : "Довідка Shelfff"; u8Out(u9Doc(U9.D, n), n); return }
 const md = t.closest("[data-u9mode]"); if (md) { u9Open("", "", md.dataset.u9mode == "1"); return }
 const pf = t.closest("[data-u9pdf]"); if (pf) { const s = U9.D.find(x => x.id == pf.dataset.u9pdf); if (s) u8Out(u9Doc([s], s.t), "Довідка — " + s.t); return }
 const lk = t.closest("[data-u9lnk]"); if (lk) { const u = location.href.split("#")[0] + "#help-" + lk.dataset.u9lnk; let ok = false; try { await navigator.clipboard.writeText(u); ok = true } catch (x) { try { const i = document.createElement("textarea"); i.value = u; document.body.append(i); i.select(); ok = document.execCommand("copy"); i.remove() } catch (y) {} } toast(ok ? "Посилання скопійовано" : u); return }
 const sh = t.closest("[data-u9show]"); if (sh) { u9Show(sh.dataset.u9show); return }
 if (t.closest("[data-u9sup]")) { o.remove(); U9 = null; const b = $("#supb"); if (b) b.click(); return }
 const v = t.closest("[data-u9v]"); if (v) { const box = v.closest("[data-u9fb]"), id = box.dataset.u9fb, val = +v.dataset.u9v; if (val > 0) { u9Fb(id, 1); box.innerHTML = u9FbH(id) } else box.innerHTML = `<span class="u9fq"><input type="text" maxlength="300" placeholder="Що було незрозуміло? (необов’язково)" aria-label="Що було незрозуміло"><button type="button" class="btn p" data-u9fs>Надіслати</button></span>`; return }
 const fs = t.closest("[data-u9fs]"); if (fs) { const box = fs.closest("[data-u9fb]"), id = box.dataset.u9fb; u9Fb(id, -1, box.querySelector("input").value); box.innerHTML = u9FbH(id); toast("Дякуємо! Цей розділ перепишемо зрозуміліше"); return }
 const sm = t.closest("summary"); if (sm) { const d = sm.parentElement; setTimeout(() => { if (d.open) U9.open.add(d.dataset.u9s); else U9.open.delete(d.dataset.u9s) }) }
}, true);
addEventListener("keydown", e => {
 if (e.key == "Escape") { if ($("#u9sp")) { e.stopImmediatePropagation(); U9SH = null; u9ShowStep(); return } const o = $("#help.u9"); if (o) { e.stopImmediatePropagation(); o.remove(); U9 = null } }
 if (e.key == "Enter" && e.target.matches && e.target.matches("[data-u9fb] input")) { e.preventDefault(); e.target.parentElement.querySelector("[data-u9fs]").click() }
}, true);
addEventListener("resize", () => { if (U9SH) u9ShowStep() });

/* ⓘ у вікнах і підказки на порожніх екранах */
const U9MK = { u8rcp: "rcp", u8act: "disp", u2day: "day", u2map: "map", u4: "profile", inv: "inv", lab: "labels", u8pdf: "pdf", ord: "min" };
function u9Deco() {
 const m = uMod; if (!m || m.hidden) return; const id = U9MK[m.dataset.k]; if (!id) return;
 const hd = m.querySelector(".uxdh"); if (hd && !hd.querySelector(".u9i")) { const x = hd.querySelector("[data-uxx]"); (x || hd).insertAdjacentHTML(x ? "beforebegin" : "beforeend", `<button type="button" class="btn u9i" data-u9h="${id}" title="Як це працює" aria-label="Довідка: як це працює">ⓘ</button>`) }
 m.querySelectorAll(".uxe").forEach(e => { if (!e.querySelector(".u9lk")) e.insertAdjacentHTML("beforeend", ` <button type="button" class="u9lk" data-u9h="${id}">Як це працює?</button>`) })
}
{ let q = 0; new MutationObserver(() => { if (q) return; q = 1; requestAnimationFrame(() => { q = 0; u9Deco() }) }).observe(document.body, { childList: true, subtree: true }) }
const _u9Rn = render;
render = function () { _u9Rn(); try { document.querySelectorAll("#tb .u2hint").forEach(h => { if (!h.querySelector(".u9lk")) h.insertAdjacentHTML("beforeend", ` <button type="button" class="u9lk" data-u9h="${RO ? "guest" : "rooms"}">Як це працює?</button>`) }) } catch (e) {} };
/* підказка з помилки */
const U9ERR = [[/доступ|прав[аио]? |дозвол|лише перегляд|роль/i, "faq-access"], [/інтернет|офлайн|зв.язк|мереж/i, "faq-sync"], [/pdf|друк/i, "faq-pdf"], [/камер|скан/i, "faq-scan"], [/кошик|видален/i, "faq-undo"]];
const _u9T = toast;
toast = function (t) {
 _u9T(t);
 try {
  if (!/не вдалося|недоступ|немає доступ|помилк|неможливо|не можна|заборон|не надано|відмов/i.test(t)) return;
  const m = U9ERR.find(([re]) => re.test(t)); if (!m) return;
  const el = $("#toast"); if (!el) return;
  el.insertAdjacentHTML("beforeend", ` <button type="button" class="u9tl" data-u9h="${m[1]}">Що робити?</button>`); el.classList.add("u9t");
  clearTimeout(tt); tt = setTimeout(() => { el.classList.remove("on"); setTimeout(() => el.classList.remove("u9t"), 400) }, 6000)
 } catch (e) {}
};
/* посилання на розділ: …#help-rcp */
{ const h = decodeURIComponent(location.hash || ""); if (/^#help-/.test(h)) { const id = h.slice(6); const t = setInterval(() => { if (!started) return; clearInterval(t); setTimeout(() => u9Open(id), 600) }, 300) } }
addEventListener("hashchange", () => { const h = decodeURIComponent(location.hash || ""); if (/^#help-/.test(h)) u9Open(h.slice(6)) });

/* «Що нового» після оновлення */
const U9NEWS = [
 ["📄", "PDF на телефоні", "Бланки, етикетки й акти одразу стають PDF-файлом.", "pdf", null],
 ["⚗️", "Рецептури й розчини", "Приготування списує складники й створює нову позицію.", "rcp", () => u8RcpList()],
 ["🗑️", "Акт утилізації", "Прострочене — в акт із комісією й підписами.", "disp", () => { u8AS = null; u8Act() }],
 ["💬", "Коментарі й @згадки", "Обговорюйте позицію просто в її картці.", "comments", null],
 ["❓", "Нова довідка", "Кнопки ⓘ у вікнах, пошук із синонімами, «Показати».", "ver", null],
 ["⚙️", "Довідка адмін-панелі", "Новий вигляд панелі, часті питання й правила Firestore.", "a-nav", null]
];
function u9News(force) {
 const r = u9Role();
 const L = U9NEWS.filter(n => r != "guest" && (!/rcp|disp/.test(n[3]) || r == "editor" || r == "admin") && (n[3] != "a-nav" || r == "admin"));
 const m = uModal("Що нового в Shelfff " + U9V, `<div class="u9nw">${L.map((n, i) => `<div class="u9nc"><span class="u9ne" aria-hidden="true">${n[0]}</span><div><b>${n[1]}</b><span>${n[2]}</span></div><div class="u9na">${n[4] ? `<button type="button" class="btn p" data-u9try="${i}">Спробувати</button>` : ""}<button type="button" class="btn" data-u9h="${n[3]}">Як це працює</button></div></div>`).join("")}</div><div class="uxrow"><button type="button" class="btn" data-u9h="ver">Усі зміни</button><button type="button" class="btn p" data-uxx>Зрозуміло</button></div>`);
 m.dataset.k = "u9new"; m._u9L = L
}
document.addEventListener("click", e => { const b = e.target.closest("[data-u9try]"); if (!b || !uMod || !uMod._u9L) return; e.stopPropagation(); const n = uMod._u9L[+b.dataset.u9try]; uClose(); if (n && n[4]) n[4]() }, true);
{
 const t = setInterval(() => {
  if (!started || !auth.currentUser) return; clearInterval(t);
  let was = null, old = false; try { was = localStorage.getItem("u9ver"); old = !!(localStorage.getItem("sklad-room") || localStorage.getItem("u2tour-staff")); localStorage.setItem("u9ver", U9V) } catch (e) {}
  const demo = typeof _SK != "undefined";
  if (navigator.webdriver || RO || was == U9V) return;
  if (!was && !old && !demo) return; /* новий користувач: замість новин — тур */
  if (demo) { try { if (sessionStorage.getItem("u9news")) return; sessionStorage.setItem("u9news", "1") } catch (e) {} }
  setTimeout(() => { if (!uMod || uMod.hidden) u9News() }, 2500)
 }, 500)
}
/* меню: пункт «Що нового» в «Інструментах» */
const _u9Tools = uTools;
uTools = function (a) { _u9Tools(a); const m = P.querySelector(".exm"); if (!m) return; m.insertAdjacentHTML("beforeend", `<button class="po exb" data-u9o="news"><b>Що нового</b><span>Новинки версії ${U9V}</span></button>`); placeP(a) };
addEventListener("click", e => { const o = e.target.closest("[data-u9o]"); if (!o) return; e.stopPropagation(); P.hidden = true; u9News(true) }, true);

/* адмін-панель → «Система»: оцінки довідки */
let U9FBL = null, U9FBT = 0;
function u9FbBox() {
 if (!AD || AD.hidden || ADT != "sy" || !isAdm()) return; const c = AD.querySelector(".adc"); if (!c || c.querySelector(".u9fbx")) return;
 const L = U9FBL;
 let h = `<div class="u9fbx"><h3>Оцінки довідки «Чи допомогло?»</h3>`;
 if (!L) h += `<p class="mut">Завантаження…</p>`;
 else if (!L.length) h += `<p class="mut">Відгуків ще немає. Вони з’являться, коли користувачі оцінять розділи довідки.</p>`;
 else {
  const g = {}; L.forEach(x => { const k = x.s; (g[k] = g[k] || { n: x.n, up: 0, dn: 0, c: [] }); x.v > 0 ? g[k].up++ : g[k].dn++; if (x.c) g[k].c.push(x) });
  const R = Object.entries(g).sort((a, b) => (b[1].dn - b[1].up) - (a[1].dn - a[1].up));
  h += `<p class="mut">Спершу розділи, які найчастіше не допомогли.</p><div class="u9fbt">${R.map(([k, x]) => `<div class="u9fbr${x.dn > x.up ? " bad" : ""}"><button type="button" class="u9lk" data-u9h="${esc(k)}">${esc(x.n)}</button><span>👍 ${x.up}</span><span>👎 ${x.dn}</span>${x.c.length ? `<ul>${x.c.slice(-3).map(c => `<li>«${esc(c.c)}» <span class="mut">${esc(String(c.u || "").split("@")[0])}, ${esc(tmL(c.t))}</span></li>`).join("")}</ul>` : ""}</div>`).join("")}</div>`
 }
 c.insertAdjacentHTML("beforeend", h + "</div>");
 if (!L && Date.now() - U9FBT > 3e4) { U9FBT = Date.now(); getDocs(collection(db, "helpfb")).then(sn => { U9FBL = sn.docs.map(d => d.data()).sort((a, b) => a.t - b.t); const b = AD.querySelector(".u9fbx"); if (b) { b.remove(); u9FbBox() } }).catch(() => { U9FBL = []; const b = AD.querySelector(".u9fbx"); if (b) b.innerHTML = `<h3>Оцінки довідки</h3><p class="mut">Не вдалося завантажити (оновіть правила Firestore з пакета 2.6).</p>` }) }
}
const _u9AR = admR;
admR = function (...a) { const r = _u9AR.apply(this, a); try { u9FbBox() } catch (e) {} return r };

/* ---------- довідка адмін-панелі ---------- */
const U9GA = [["st", "Початок"], ["ov", "Огляд"], ["us", "Доступ"], ["ls", "Довідники"], ["hq", "Заявки й журнал"], ["dt", "Дані"], ["sy", "Система"], ["afaq", "Часті питання"], ["arul", "Правила Firestore"]];
const U9ATID = { "Перше налаштування ролей": "a-first", "Вкладка «Огляд»": "a-ov", "Ролі й що вони дозволяють": "a-roles", "Надати доступ новій людині": "a-grant", "Запити на доступ": "a-req", "Користувачі й журнал входів": "a-login", "Налаштування": "a-set", "Списки: типи, статуси, тара, одиниці, секції": "a-lists", "Схожі значення": "a-sim", "Правила для гостей": "a-grules", "Підтвердження заявок гостей": "a-acts", "Історія заявок": "a-ahist", "Журнал змін і відкат правок": "a-log", "Резервні копії": "a-bk", "Відновлення з копії": "a-rest", "Масові операції": "a-bulk", "Кошик": "a-trash", "Оновити в усіх": "a-upd", "Повідомлення й режим обслуговування": "a-maint", "Використання бази": "a-usage" };
const U9ANEW = [
 ["a-nav", "st", "Як відкрити панель і рухатися", "Новий вигляд: меню розділів, лічильники", "відкрити панель розділи вкладки меню лічильник закрити повернутися escape", ["Відкривається з лівого меню → <b>«Адмін-панель»</b> (на телефоні — меню профілю). Бачать її лише адміністратори.", "На комп’ютері розділи — у <b>бічному меню</b> з іконками, на телефоні — <b>вкладки</b>, які гортаються вбік (є підказка на краю).", "Число біля розділу — скільки там чекає вашої уваги.", "Вікна підтвердження відкриваються поверх панелі; закрили — і ви на тому ж розділі. Картки, що ведуть на склад, повертаються кнопкою «← Адмін-панель».", "<b>Esc</b> закриває лише верхнє вікно; ✕ — усю панель.", "Банер «Технічні роботи» в панелі показується рядком угорі й не перекриває кнопок."], [[["#adm [data-adt=ov]"], "Розділи панелі", "Тут перемикаються розділи: Огляд, Доступ, Довідники, Заявки й журнал, Дані, Система.", "ov"]]],
 ["a-search", "st", "Пошук по налаштуваннях", "Знайти потрібний перемикач за словом", "пошук налаштування знайти перемикач роль копія статус", ["Почніть писати в полі пошуку вгорі панелі: «роль», «копія», «статус», «кошик», «гості»…", "Стрілками оберіть результат і натисніть Enter — панель перейде в потрібний розділ і підсвітить місце."], [[["#adm .u6q"], "Пошук", "Напишіть, що шукаєте, — наприклад «копія»."]]],
 ["a-view", "st", "Тема й компактний режим", "Як у системі, світла або темна", "тема темна світла компактний вигляд щільність", ["Кнопка з півмісяцем перемикає тему: як у системі → світла → темна. Вибір запам’ятовується на цьому пристрої.", "Кнопка зі смужками вмикає <b>компактний режим</b> — менші відступи, більше рядків на екрані."], [[["#adm [data-u6th]"], "Тема", "Перемикає світлу й темну тему."], [["#adm [data-u6cmp]"], "Компактний режим", "Менші відступи — більше даних на екрані."]]],
 ["a-todo", "ov", "Список справ і графіки", "Що зробити зараз", "огляд справи список задачі графік активність списання", ["Угорі «Огляду» — <b>список справ</b>: заявки гостей, запити на доступ, прострочене, низькі залишки, стара копія, технічні роботи. У кожного рядка — кнопка дії.", "Плитки впорядковані за важливістю: те, що потребує уваги, — першим.", "<b>Графіки</b>: зміни за 7 днів по днях і що найчастіше списують."], [[["#adm .u6todo"], "Список справ", "Натисніть кнопку в рядку, щоб одразу перейти до справи.", "ov"], [["#adm .u6charts"], "Графіки", "Активність за тиждень і найчастіші списання.", "ov"]]],
 ["a-users", "us", "Таблиця користувачів", "Фільтри, пошук, масова зміна ролі", "користувачі таблиця фільтр пошук масово роль вибрати аватар", ["Запити на доступ — <b>угорі</b> розділу, щоб не загубились.", "Нижче — таблиця користувачів з аватарами, роллю й останнім входом.", "Фільтри за роллю й пошук за ім’ям чи email.", "Позначте кількох галочками → <b>«Змінити роль вибраним»</b>. Свою роль адміністратора змінити не можна."], [[["#adm .u6uf", "#adm .u6ut"], "Користувачі", "Фільтруйте за роллю, позначайте галочками й змінюйте роль одразу кільком.", "us"]]],
 ["a-safe", "dt", "Безпечні дії й небезпечна зона", "Що можна робити спокійно, а що — обережно", "безпечні небезпечна зона видалити масово підтвердження кроки", ["<b>«Безпечні дії»</b>: копії, експорт, перегляд кошика — нічого не видаляють.", "<b>«Небезпечна зона»</b> (червона): масові зміни й видалення, відновлення з копії.", "Масові операції — покроково: 1) що змінити, 2) попередній перегляд, 3) виконати.", "Небезпечна дія просить підтвердження з кількістю: «Так, видалити 12 поз.». Видалене 30 днів лежить у кошику."], [[["#adm .u6safe"], "Безпечні дії", "Копії й експорт — нічого не змінюють.", "dt"], [["#adm .u6dz"], "Небезпечна зона", "Тут масові зміни й видалення — з підтвердженням.", "dt"]]],
 ["a-sys", "sy", "Картка стану системи", "Версія, технічні роботи, обсяг, копія", "система стан версія технічні роботи обсяг база фото копія", ["Чотири картки: <b>версія</b> програми, перемикач <b>технічних робіт</b>, <b>обсяг бази</b> і дата <b>останньої копії</b>.", "Обсяг рахує й фото та файли з карток за справжнім розміром («З них фото й файли…»).", "Під час технічних робіт редактори тимчасово працюють лише на перегляд, а всі бачать банер."], [[["#adm .u6sys"], "Стан системи", "Головне про систему на одному рядку.", "sy"]]],
 ["a-err", "sy", "Журнал помилок", "Збої в користувачів", "помилки журнал збій пристрій тест очистити", ["Програма сама записує збої з телефонів і комп’ютерів: що сталося, на якому пристрої, скільки разів за день.", "«Створити тестову помилку» перевіряє, що журнал працює. «Очистити» видаляє записи.", "Якщо помилка повторюється — надішліть її текст у підтримку."]],
 ["a-fb", "sy", "Оцінки довідки «Чи допомогло?»", "Які розділи переписати", "оцінки довідка відгук допомогло палець коментар", ["Користувачі ставлять 👍 або 👎 під розділами довідки й можуть написати, що незрозуміло.", "У «Системі» видно підсумок: спершу розділи, які найчастіше не допомогли, з останніми коментарями.", "Назва розділу — посилання: відкриває його в довідці.", "Щоб оцінки зберігались, потрібне правило <code>helpfb</code> (див. «Правила Firestore»)."], [[["#adm .u9fbx"], "Оцінки довідки", "Підсумок відгуків про довідку.", "sy"]]],
 ["a-f1", "afaq", "Людина бачить «Доступ ще не надано»", "", "доступ не надано увійти не може новий користувач", ["Відкрийте «Доступ» — людина має бути в запитах або в таблиці. Призначте їй роль.", "Якщо її немає — додайте через «Надати доступ» (email і роль).", "Перевірте, чи людина не в стані «Заблоковано»."]],
 ["a-f2", "afaq", "Як повернути видалене або відкотити зміну", "", "повернути відновити видалене відкотити помилка кошик журнал", ["Видалене й утилізоване — «Дані» → «Кошик» → «Відновити» (30 днів).", "Будь-яку зміну — «Заявки й журнал» → журнал змін → «Відкотити».", "Велику аварію — «Дані» → «Відновлення з копії»."]],
 ["a-f3", "afaq", "Як оновити програму в усіх", "", "оновити версія усіх кеш стара", ["Після заміни файлів на сервері — «Система» → <b>«Оновити в усіх»</b>: у всіх відкритих програмах з’явиться пропозиція перезавантажитися.", "Тим, хто бачить стару версію, допоможе й звичайне перезавантаження сторінки."]],
 ["a-f4", "afaq", "Замітки чи оцінки не зберігаються", "", "не зберігаються замітки оцінки аватар правила помилка доступу", ["Найчастіше не оновлено правила Firestore: потрібні блоки <code>prefs</code> (профіль і замітки) та <code>helpfb</code> (оцінки).", "Вставте firestore.rules з пакета оновлення й натисніть «Опублікувати» (див. «Правила Firestore»)."]],
 ["a-f5", "afaq", "Тимчасово заборонити зміни", "", "заборонити зміни технічні роботи заморозити інвентаризація", ["«Система» → увімкніть <b>технічні роботи</b>: редактори працюють лише на перегляд, усі бачать банер.", "Адміністратор може й далі все змінювати. Не забудьте вимкнути після робіт."]],
 ["a-rul", "arul", "Які правила Firestore потрібні", "Після оновлень 2.5–2.6", "правила firestore rules опублікувати prefs helpfb консоль", ["Firebase Console → Firestore Database → <b>Rules</b> → вставте вміст firestore.rules з пакета → «Опублікувати».", "<code>match /prefs/{uid}</code> — профіль і замітки: кожен читає й змінює лише свої.", "<code>match /helpfb/{id}</code> — оцінки довідки: створює будь-хто з входом, читає адміністратор.", "Розчини, акт і коментарі окремих правил не потребують.", "Якщо ви змінювали правила вручну — допишіть лише нові блоки."]]
];
function u9DataA() {
 const d = new DOMParser().parseFromString(`<div>${helpA()}</div>`, "text/html"), L = [];
 d.querySelectorAll(".hgr").forEach(g => { const gid = (g.id || "").replace("hg-", "") || "st"; g.querySelectorAll("details.hs").forEach(x => { const t = (x.querySelector(".hst b") || {}).textContent || ""; if (!t || t == "Як відкрити й як тут рухатися") return; const body = [...x.children].filter(y => y.tagName != "SUMMARY").map(y => y.outerHTML).join(""); L.push({ id: U9ATID[t] || "a-o" + L.length, g: gid, role: "admin", t, s: (x.querySelector(".hst>span") || {}).textContent || "", k: x.dataset.k || "", body }) }) });
 const li = a => `<ul>${a.map(x => `<li>${x}</li>`).join("")}</ul>`;
 let ins = Math.max(0, L.findIndex(x => x.g == "st")), k0 = 0;
 for (const [id, g, t, sub, k, it, show] of U9ANEW) { const sec = { id, g, role: "admin", t, s: sub, k, body: li(it), show }; if (g == "st") L.splice(ins + k0++, 0, sec); else L.push(sec) }
 L.forEach(x => { if (x.role == "admin") x.role = "all" });
 return L
}
/* ⓘ у блоках адмін-панелі */
const U9AD = [[".u6todo", "a-todo"], [".u6charts", "a-todo"], [".u6uf", "a-users"], [".u6safe", "a-safe"], [".u6dz", "a-safe"], [".u6sys", "a-sys"], [".u9fbx", "a-fb"]];
function u9AdDeco() {
 if (!AD || AD.hidden) return;
 for (const [q, id] of U9AD) AD.querySelectorAll(q).forEach(e => { if (e.querySelector(":scope>.u9ia")) return; e.classList.add("u9rel"); e.insertAdjacentHTML("afterbegin", `<button type="button" class="u9ia" data-u9h="${id}" title="Як це працює" aria-label="Довідка: як це працює">ⓘ</button>`) })
}
{ let q = 0; new MutationObserver(() => { if (q) return; q = 1; requestAnimationFrame(() => { q = 0; try { u9AdDeco() } catch (e) {} }) }).observe(document.body, { childList: true, subtree: true }) }


/* 2.2.2: банер «Технічні роботи» не перекриває адмін-панель — у панелі він стає рядком у потоці */
const _bcnAdmR = admR;
admR = function (...a) {
 _bcnAdmR(...a);
 if (AD.hidden) return;
 const n = $("#bcn"), old = AD.querySelector(".adbcn"); if (old) old.remove();
 if (!n || n.hidden) return;
 const c = AD.querySelector(".adc"), d = document.createElement("div");
 d.className = "adbcn"; d.setAttribute("role", "status"); d.innerHTML = n.innerHTML;
 if (c) c.before(d); else AD.append(d)
};
const _bcnF = bcn;
bcn = function (t, id) { _bcnF(t, id); try { if (!AD.hidden) admR(true) } catch (e) {} };

setSC(SC);net();
if("serviceWorker"in navigator)navigator.serviceWorker.register("sw.js").catch(()=>{});
