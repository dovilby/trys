/* Užduočių variklis v4. Duomenys – window.SUBJ, bendros funkcijos – window.UZD (core.js). */
{
const U=window.UZD,D=window.SUBJ,{ls,esc,fmt,shuf,kind}=U;
if(D.maps)window.MAPS=Object.assign(window.MAPS||{},D.maps);
const NS=U.NS,PX=U.px(),K=NS+"-"+PX+D.key,GR=D.grade||"5",NK=NS+"-notes-"+PX+GR,SK=NS+"-sum-"+PX+D.key;
let S=null;try{S=JSON.parse(ls.get(K))}catch(e){}
S=S||{};for(const k of["a","f","o","t","p","w","rv","log","c","mo","fc"])S[k]=S[k]||{};
/* Pasikeitus užduočių sąrašui, pradėti bandomasis kontrolinis, „Ką jau moku?“ ir mišrus testas pradedami iš naujo (pažanga ir pažymiai lieka). */
if(D.kv&&S.kv!==D.kv){if(S.kv!==undefined||S.kt||S.dg||S.mix||S.kl){if(S.kt)S.kt={hist:S.kt.hist||[]};if(S.ks)S.ks={hist:S.ks.hist||[]};delete S.ktr;delete S.ksr;S.dg=null;S.mix=null;S.kl=null;Object.keys(S.a).forEach(k=>{if(/^(kt|ks|ktr|ksr|dg|mix|kl)-/.test(k))delete S.a[k]})}S.kv=D.kv}
let NOTES=ls.get(NK)||"",ONLYWRONG=false,TIMER=null,LASTKEY=null;
const save=()=>ls.set(K,JSON.stringify(S));
const F=s=>fmt(esc(s));
function dotEnd(x){x=String(x);return/[.!?…]$/.test(x.trim())?x:x+"."}
function kqF(n){return n%10===1&&n%100!==11?0:n%10>=2&&n%10<=9&&!(n%100>=11&&n%100<=19)?1:2}
function kqW(n){return n+" "+["klausimas","klausimai","klausimų"][kqF(n)]}
function kqH(n){return n+" "+["sunkesnis klausimas","sunkesni klausimai","sunkesnių klausimų"][kqF(n)]}
const norm=(s,cs)=>{s=String(s).replace(/[„“”"'’‘ʼ´`.,!?;:()–—-]/g," ").replace(/\s+/g," ").trim().replace(/\s*=\s*/g,"=").replace(/(\d) (?=\d)/g,"$1");return cs?s:s.toLowerCase()};
const up=s=>String(s||"").toLocaleUpperCase("lt").trim();
const LBL={mp:"Paliesk žemėlapyje",ch:"Pasirink",tf:"Taip ar ne?",in:"Įrašyk",fr:"Apskaičiuok",match:"Sujunk poras",order:"Sudėliok eilės tvarka",sort:"Surūšiuok",open:"Atsakyk savais žodžiais",tap:"Rask klaidą",cross:"Kryžiažodis",line:"Laiko juosta",cj:"Išasmenuok"};
const AUTO=["ch","tf","in","fr","mp","cj"];
/* Išasmenavimo lentelė (cj): įvedimas be įvardžio, mažosios raidės nesvarbios */
const CJP=new Set(["aš","tu","jis","ji","mes","jūs","jie","jos"]);
const cjN=x=>{let w=norm(x||"").split(" ").filter(Boolean);while(w.length>1&&CJP.has(w[0]))w.shift();return w.join(" ")};
const cjOk=(r,x)=>r[1].some(a=>cjN(x)===norm(a));
const REG={};
const DAY=864e5,today=()=>{const d=new Date();d.setHours(0,0,0,0);return d.getTime()};
const month=()=>{const d=new Date();return d.getFullYear()+"-"+String(d.getMonth()+1).padStart(2,"0")};
const week=()=>{const d=new Date(today());const wd=(d.getDay()+6)%7;return new Date(d.getTime()-wd*DAY).toISOString().slice(0,10)};
const GOAL=40;
const T=U.TESTS.find(x=>x.key===D.key);
const app=document.getElementById("app"),nav=document.getElementById("nav");
document.documentElement.dataset.grade=GR;
const who=U.profiles().length?`<a class="who" href="../#vaikai">Mokosi: ${esc(U.profName())}</a>`:"";
let AC=null;const SND=()=>{try{return localStorage.getItem("uzd-snd")!=="0"}catch(e){return true}};
function tone(ok,nt){if(!SND())return;try{AC=AC||new(window.AudioContext||window.webkitAudioContext)();if(AC.state==="suspended")AC.resume();const t0=AC.currentTime+.02;
  const note=(f,d,len,peak,type,f2)=>{const o=AC.createOscillator(),g=AC.createGain();o.type=type;o.frequency.setValueAtTime(f,t0+d);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t0+d+len*.9);g.gain.setValueAtTime(0,t0+d);g.gain.linearRampToValueAtTime(peak,t0+d+.015);g.gain.exponentialRampToValueAtTime(.0001,t0+d+len);o.connect(g);g.connect(AC.destination);o.start(t0+d);o.stop(t0+d+len+.05)};
  if(ok){[[523.25,0],[659.25,.11]].forEach(([f,d])=>note(f,d,.4,.1,"sine"))}
  else{note(233,0,.42,.15,"triangle",150);note(116.5,0,.42,.09,"sine",75)}}catch(e){}}
const sndLbl=()=>SND()?"🔊 Garsas įjungtas":"🔇 Garsas išjungtas";
document.getElementById("hd").innerHTML=`<div class="toprow"><a href="../">← Visi dalykai</a><button type="button" class="sndb" id="sndb" aria-pressed="${SND()}">${sndLbl()}</button></div>${who}<h1>${esc(D.title)}</h1><p>${T&&T.done?"Kontrolinis jau įvyko – kartok ir išsitaisyk klaidas":T&&T.check?"Pasitikrinimui":T&&T.d?`Kontrolinis: <b>${esc(U.testDate(T))}</b> · ${esc(U.left(T))}`:esc(D.sub||"")}</p><div class="meter" aria-hidden="true"><i id="gm"></i></div><small id="gt"></small>`;
document.getElementById("hd").insertAdjacentHTML("afterend",U.inappBanner());
document.getElementById("sndb").addEventListener("click",e=>{try{localStorage.setItem("uzd-snd",SND()?"0":"1")}catch(x){}e.currentTarget.textContent=sndLbl();e.currentTarget.setAttribute("aria-pressed",SND());if(SND())tone(true,1)});

Object.keys(S.a).forEach(k=>{if(k.startsWith("rv-")&&S.a[k].day!==today())delete S.a[k]});

const topicKeys=t=>t.q.map((q,i)=>t.id+"-"+(q.kid??i));
const hardKeys=t=>(t.h||[]).map((q,i)=>t.id+"-h"+(q.kid??i));
const LVN=["","Slenkstinis","Patenkinamas","Pagrindinis","Aukštesnysis"];
const lvOf=(t,hard)=>hard?4:(t.lv||(kind(t)==="open"?4:["ch","tf","match","mp"].includes(kind(t))?2:3));
function lvCalc(items){const r={2:{n:0,a:0,k:0},3:{n:0,a:0,k:0},4:{n:0,a:0,k:0}};items.forEach(x=>{const o=r[x.l];o.n++;if(x.ok!==undefined){o.a++;o.k+=x.ok===true?1:x.ok===false?0:+x.ok}});
  let lv=0;for(const l of[2,3,4]){const o=r[l];if(!o.n)continue;if(o.a<Math.ceil(o.n/2)||o.k/o.a<.7)break;lv=l}
  if(!lv&&r[2].a>=Math.ceil(r[2].n/2)&&r[2].n)lv=1;return{r,lv}}
function lvSubject(){const it=[];D.topics.forEach(t=>{topicKeys(t).forEach((k,i)=>it.push({l:lvOf(t.q[i]),ok:k in S.f?S.f[k]:undefined}));hardKeys(t).forEach(k=>it.push({l:4,ok:k in S.f?S.f[k]:undefined}))});return lvCalc(it)}
const lvName=x=>x.lv>=2?LVN[x.lv]+" lygis":x.lv===1?"Patenkinamas lygis dar nepasiektas":"Dar per mažai atsakymų";
function lvBox(x,title){return`<div class="lvbox"><b>${title}: <span class="lvn lv${x.lv}">${lvName(x)}</span></b><div class="scroll"><table class="rt"><tr><th>Užduotys</th><th>Iš viso</th><th>Atsakyta</th><th>Teisingai iš pirmo karto (iš atsakytų)</th></tr>${[2,3,4].filter(l=>x.r[l].n).map(l=>`<tr><td><span class="lvl lv${l}">${LVN[l]}</span></td><td>${x.r[l].n}</td><td>${x.r[l].a}</td><td>${x.r[l].a?Math.round(x.r[l].k/x.r[l].a*100)+" %":"–"}</td></tr>`).join("")}</table></div><details class="tip"><summary>Kaip skaičiuojama?</summary><p>Lygių pavadinimai – kaip Bendrosiose programose: slenkstinis, patenkinamas, pagrindinis, aukštesnysis. Prie kiekvienos užduoties parašyta, kuriam lygiui ji priskirta:</p><ul><li><b>Patenkinamas</b> – atpažinti ir pasirinkti: „Pasirink“, „Taip ar ne?“, „Sujunk poras“, „Paliesk žemėlapyje“.</li><li><b>Pagrindinis</b> – pačiam pritaikyti, ką išmokai: „Įrašyk“, „Apskaičiuok“, „Sudėliok eilės tvarka“, „Surūšiuok“, „Rask klaidą“, kryžiažodis, laiko juosta.</li><li><b>Aukštesnysis</b> – „Nori sudėtingiau?“ užduotys ir atsakymai savais žodžiais.</li></ul><p>Lygis pasiektas, kai atsakyta bent į pusę to lygio užduočių ir bent 70 % atsakytųjų – teisingai iš pirmo karto (ir pasiekti žemesni lygiai). Jei patenkinamo lygio užduočių atsakyta pakankamai, bet teisingų mažiau nei 70 %, rašoma „Patenkinamas lygis dar nepasiektas“. Tai orientacinis įsivertinimas, ne mokytojo vertinimas.</p></details></div>`}
const stat=keys=>{let d=0,f=0,k=0;keys.forEach(x=>{const a=S.a[x];if(a){d++;if(a.ok)k++}if(S.f[x])f++});return{d,k,f,n:keys.length}};
const stars=p=>{const n=p>=.9?3:p>=.7?2:p>=.5?1:0;return"★".repeat(n)+"<s>"+"★".repeat(3-n)+"</s>"};
const grade=(x,n)=>n?Math.round(x/n*10):0;
const pts=x=>String(Math.round(x*10)/10).replace(".",",");
const tasku=x=>{const r=Math.round(x*10)/10;if(r%1)return"taško";const n=r%100,l=r%10;return n>10&&n<20||l===0?"taškų":l===1?"tašką":"taškus"};
function partOf(t,v){if(!v)return 0;if(v.ok)return 1;const k=kind(t),pk=v.v||{};
  if(k==="sort")return t.items.filter(([,g],j)=>pk[j]===g).length/t.items.length;
  if(k==="match")return t.p.filter((_,j)=>pk[j]!==undefined&&pk[j]!==null&&+pk[j]===j).length/t.p.length;
  if(k==="order"||k==="line")return t.items.filter((_,j)=>pk[j]===j).length/t.items.length;
  if(k==="cj")return t.cj.filter((r,j)=>cjOk(r,(v.v||[])[j])).length/t.cj.length;
  return 0}
/* Kontrolinis: KM="" – bandomasis, KM="s" – sudėtingesnis */
let KM="";const KT=()=>KM?S.ks:S.kt,KTR=()=>KM?S.ksr:S.ktr,kpf=()=>KM?"ks-":"kt-",krf=()=>KM?"ksr-":"ktr-",KTn=()=>KM?U.KHN(D):U.KTN(D),KTmin=()=>KM?U.KTH_MIN:U.KT_MIN,KTT=()=>KM?"Sudėtingesnis kontrolinis":"Bandomasis kontrolinis";
const ktSrc=x=>{if(KM)return U.hardTask(D,x);const q=D.topics[x[0]].q[x[1]];return x[2]&&q.alt?q.alt:q};
const ktTask=j=>ktSrc(KT().items[j]);
const ktPts=()=>ktKeys().reduce((a,k,j)=>a+partOf(ktTask(j),S.a[k]),0);
const keyTI=key=>{const m=key.match(/^(?:rv-)?(.+?)-(h?)(\d+r?)$/);if(!m)return null;const ti=D.topics.findIndex(x=>x.id===m[1]);if(ti<0)return null;const part=m[2]?"h":"q",L=D.topics[ti][part]||[],qi=L.findIndex((q,i)=>String(q.kid??i)===m[3]);return qi<0?null:[ti,part,qi]};
const keyTask=key=>{const r=keyTI(key);if(!r)return null;return D.topics[r[0]][r[1]][r[2]]};

function setA(key,v,kd){
  v.day=today();S.a[key]=v;if(S.wv)delete S.wv[key];if(kd!=="kt"&&kd!=="dg")tone(!!v.ok);
  if(kd!=="kt")S.log[week()]=(S.log[week()]||0)+1;
  if(kd==="main"){if(!(key in S.f)){S.f[key]=!!v.ok;const mo=month();S.mo[mo]=S.mo[mo]||{n:0,f:0,kt:[]};S.mo[mo].n++;if(v.ok)S.mo[mo].f++}if(!v.ok){S.w[key]=true;S.rv[key]={st:0,due:today()+DAY}}else if(S.w[key])S.c.fix=(S.c.fix||0)+1}
  if(kd==="alt"&&v.ok)S.c.alt=(S.c.alt||0)+1;
  if(kd==="rv"){const base=key.slice(3),r=S.rv[base]||{st:0};if(v.ok){r.st++;S.c.rep=(S.c.rep||0)+1;if(r.st>=3)delete S.rv[base];else{r.due=today()+[1,3,7][r.st]*DAY;S.rv[base]=r}}else S.rv[base]={st:0,due:today()+DAY}}
  if(kd==="hard"){if(!(key in S.f))S.f[key]=!!v.ok;if(v.ok)S.c.hard=(S.c.hard||0)+1}
  save()}
function newMix(){const all=[];D.topics.forEach((t,ti)=>t.q.forEach((q,i)=>{if(AUTO.includes(kind(q)))all.push([ti,i])}));const s=shuf(all,Date.now()+"");S.mix=s.slice(0,15).map(x=>x[0]);Object.keys(S.a).forEach(k=>k.startsWith("mix-")&&delete S.a[k]);Object.keys(S.t).forEach(k=>k.startsWith("mix-")&&delete S.t[k]);save()}
const dueKeys=()=>Object.keys(S.rv).filter(k=>S.rv[k].due<=today()&&keyTask(k)).concat(Object.keys(S.a).filter(k=>k.startsWith("rv-")).map(k=>k.slice(3))).filter((k,i,a)=>a.indexOf(k)===i&&keyTask(k));

/* anglų kalbos įgarsinimas */
const EN=/^[A-Za-z][A-Za-z0-9 ,.'’!?“”:;()\/\-_]*$/;
const appTTS=()=>{try{return!!(window.AndroidApp&&AndroidApp.canSpeak&&AndroidApp.canSpeak())}catch(e){return false}};
const canSay=s=>D.tts&&("speechSynthesis"in window||appTTS())&&EN.test(String(s).trim())&&/[A-Za-z]{2}/.test(s);
const say=(s,r)=>{if(!("speechSynthesis"in window)&&appTTS()){try{AndroidApp.speak(String(s).replace(/_+/g," … ").replace(/\s*\/\s*/g,", "),D.tts,r||.85)}catch(e){}return}try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(String(s).replace(/_+/g," … ").replace(/\s*\/\s*/g,", "));u.lang=D.tts;u.rate=r||.85;speechSynthesis.speak(u)}catch(e){}};
const SPK=`<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path fill="currentColor" d="M3 9v6h4l5 4V5L7 9H3zm13.5 3a4.5 4.5 0 0 0-2.5-4v8a4.5 4.5 0 0 0 2.5-4zM14 3.2v2.1a7 7 0 0 1 0 13.4v2.1a9 9 0 0 0 0-17.6z"/></svg>`;
/* „Klausyti viso eilėraščio“: antras paspaudimas sustabdo */
let SAYALL=null;
function sayStop(){try{if("speechSynthesis"in window)speechSynthesis.cancel()}catch(e){}try{if(window.AndroidApp&&AndroidApp.stopSpeaking)AndroidApp.stopSpeaking()}catch(e){}clearInterval(SAYALL);SAYALL=null;document.querySelectorAll("[data-sayall]").forEach(b=>{b.classList.remove("on");b.setAttribute("aria-pressed","false");b.textContent="🔈 Klausyti viso eilėraščio"})}
function sayAll(b){if(b.classList.contains("on")){sayStop();return}sayStop();const txt=b.dataset.sayall;say(txt);b.classList.add("on");b.setAttribute("aria-pressed","true");b.textContent="⏹ Sustabdyti";const t0=Date.now(),est=txt.length*95+3000;
  SAYALL=setInterval(()=>{const busy=("speechSynthesis"in window)?(speechSynthesis.speaking||speechSynthesis.pending):Date.now()-t0<est;if(!busy&&Date.now()-t0>1200)sayStop()},400)}
addEventListener("hashchange",()=>{if(SAYALL)sayStop()});
const spk=(s,label)=>{s=String(s);if(!canSay(s)&&s.includes(" → "))s=s.split(" → ")[0].trim();return canSay(s)?`<button class="spk" data-say="${esc(s)}" aria-label="Klausyti: ${esc(label||s)}">${SPK}</button>`:""};

/* trupmenos */
const frParse=(w,n,d)=>{w=String(w||"").trim();n=String(n||"").trim();d=String(d||"").trim();if(![w,n,d].every(x=>x===""||/^\d+$/.test(x)))return null;if(!w&&!n)return null;if(n&&!d||!n&&d)return null;const W=+w||0,N=+n||0,Dd=+d||1;if(Dd===0)return null;return{W,N,D:Dd,v:[W*Dd+N,Dd]}};
const frEq=(a,b)=>a[0]*b[1]===b[0]*a[1];
function frCheck(t,inp){const p=frParse(...inp);if(!p)return{ok:false,bad:true};const A=t.a,av=[A[0]*(A[2]||1)+A[1],A[2]||1];const same=frEq(p.v,av);
  if(!same)return{ok:false,msg:""};if(t.loose)return{ok:true};
  if(t.form==="exact"){if(p.W===A[0]&&p.N===A[1]&&p.D===(A[2]||1))return{ok:true};return{ok:false,msg:"Reikšmė teisinga, bet užrašyk taip, kaip prašoma užduotyje"+(A[0]?"":" – be sveikosios dalies")+"."}}
  const canon=p.W===A[0]&&p.N===A[1]&&(A[1]===0||p.D===A[2]);if(canon)return{ok:true};
  return{ok:false,msg:"Reikšmė teisinga, bet atsakymą reikia užrašyti paprasčiausiai: suprastinti trupmeną ir išskirti sveikąją dalį."}}

function refHtml(t,ti){const r=t.ref||(ti!=null&&D.topics[ti]&&D.topics[ti].ref);if(!r)return"";const a=[];
  if(r.m!=null&&D.memo[r.m])a.push(`<a href="#atmintine~m${r.m}">Atmintinė: ${esc(D.memo[r.m].h)}</a>`);
  if(r.p)a.push(`<span>${esc(D.book||"Vadovėlis")}, ${esc(r.p)}</span>`);
  return a.length?`<p class="ref"><b>Pasikartok:</b> ${a.join(" · ")}</p>`:""}

/* Jei prieš klausimą yra teiginys (pvz., „Rask klaidas: ...“), pats klausimas paryškinamas atskiroje eilutėje. */
/* Pašalina pasikartojimą tarp „Teisingai: …“ ir paaiškinimo; trumpus atsakymus lygina tik kaip atskirus žodžius. */
function dedup(fb,w){if(!fb||!w)return[fb,w];const nw=norm(w);if(norm(fb).includes(nw))return[fb,""];
  const na=norm(fb.replace(/^Teisingai:\s*/,""));return na.length>=4&&nw.includes(na)?["",w]:[fb,w]}
function hiQ(h){const m=/^([\s\S]*?[.!“”"»]\s+)([A-ZĄČĘĖĮŠŲŪŽ][^.!?“”<>:]{2,}\?)\s*$/.exec(h);if(!m)return h;const pre=m[1].replace(/<[^>]+>/g,"").trim();return pre.length>15&&!/(^|\s)[a-ząčęėįšųūž]{1,4}\.$/.test(pre)?`${m[1]}<br><span class="qk">${m[2]}</span>`:h}
/* Sujunk: atsakymų pasirinkimo langas (vietoj įprasto sąrašo), kad trupmenos ir kiti ženklai būtų rodomi taip pat kaip užduotyje */
function kbRestore(){const B=S.kbak||{};Object.keys(B).forEach(k=>{if(!S.a[k])S.a[k]=B[k]});S.kbak={};save()}
function closePick(){const o=document.getElementById("mpick");if(o){o.remove();document.body.classList.remove("mpopen")}}
function openPick(card,key,t,j){closePick();const pk=S.t[key]||{},cur=pk[j];const own0=ri=>Object.keys(pk).some(x=>+x!==j&&pk[x]!=null&&+pk[x]===ri),R0=shuf(t.p.map(x=>x[1]),key),R=[...R0.filter(([,ri])=>!own0(ri)),...R0.filter(([,ri])=>own0(ri))],own=ri=>{const jj=Object.keys(pk).find(x=>+x!==j&&pk[x]!=null&&+pk[x]===ri);return jj==null?null:+jj};
  const o=document.createElement("div");o.id="mpick";o.className="msheet";o.setAttribute("role","dialog");o.setAttribute("aria-modal","true");
  o.innerHTML=`<div class="msbox"><div class="msh"><span>Pasirink atsakymą:</span><b>${F(t.p[j][0])}</b></div><div class="mslist">${R.map(([r,ri])=>{const ow=own(ri);return`<button type="button" class="mopt ${cur!=null&&+cur===ri?"on":""} ${ow!=null?"used":""}" data-pick="${ri}">${F(r)}${ow!=null?`<small class="mown">dabar prie „${esc(U.plain(t.p[ow][0]))}“ – ${cur!=null?"sukeisime vietomis":"perkelsime čia"}</small>`:""}</button>`}).join("")}</div><div class="msfoot">${cur!=null?`<button type="button" class="btn ghost sm" data-pick="">Išvalyti</button>`:""}<button type="button" class="btn ghost sm" data-pick="x">Atšaukti</button></div></div>`;
  document.body.appendChild(o);document.body.classList.add("mpopen");U.fitEq&&U.fitEq(o);
  o.addEventListener("click",e=>{const b=e.target.closest("[data-pick]");if(!b){if(e.target===o)closePick();return}const v=b.dataset.pick;if(v==="x"){closePick();return}
    const p=S.t[key]||{};if(v!==""){const ow=own(+v);if(ow!=null)p[ow]=cur!=null?cur:null}p[j]=v===""?null:+v;S.t[key]=p;save();closePick();rer()});
  const f=o.querySelector(".mopt.on")||o.querySelector(".mopt");if(f)f.focus({preventScroll:true})}
addEventListener("keydown",e=>{if(e.key==="Escape")closePick()});
addEventListener("hashchange",closePick);
/* Juodraštis matematikai: skaičiuok ir rašyk pirštu ar pieštuku, kaip ant popieriaus */
const PADS=new Map(),PADO=new Set(),MATH=/^mat/.test(D.key||"");
const padHtml=(k,key)=>MATH&&(k==="fr"||k==="in")?`<details class="pad" data-padk="${esc(key)}" ${PADO.has(key)?"open":""}><summary>✏️ Juodraštis – skaičiuok pirštu</summary><div class="padw"><canvas class="padc" aria-label="Juodraštis: rašyk pirštu"></canvas><div class="padbar"><button type="button" class="btn ghost sm padt on" data-pt="pen">✏️ Pieštukas</button><button type="button" class="btn ghost sm padt" data-pt="er">Trintukas</button><button type="button" class="btn ghost sm" data-pt="clr">Išvalyti</button></div><p class="tip">${GR==="3"?"Čia gali skaičiuoti stulpeliu, rasti nežinomąjį ar pasitikrinti atsakymą.":"Čia gali bendravardiklinti, dauginti ar dalyti."} Juodraštis netikrinamas – atsakymą įrašyk viršuje.</p></div></details>`:"";
function padSetup(d){const cv=d.querySelector("canvas.padc");if(!cv)return;const key=d.dataset.padk,w=cv.clientWidth;if(!w)return;if(cv.dataset.w===String(w))return;
  const h=240,dpr=Math.min(3,window.devicePixelRatio||1);cv.width=Math.round(w*dpr);cv.height=Math.round(h*dpr);cv.style.height=h+"px";cv.dataset.w=String(w);const x=cv.getContext("2d");x.setTransform(dpr,0,0,dpr,0,0);x.lineCap="round";x.lineJoin="round";
  const src=PADS.get(key);if(src){const im=new Image();im.onload=()=>{x.save();x.setTransform(1,0,0,1,0,0);x.drawImage(im,0,0,cv.width,cv.height);x.restore()};im.src=src}
  if(cv.dataset.on)return;cv.dataset.on="1";let drawing=false,lx=0,ly=0;
  const pos=e=>{const r=cv.getBoundingClientRect();return[e.clientX-r.left,e.clientY-r.top]};
  const ink=()=>getComputedStyle(cv).color||"#1b1f2a";
  cv.addEventListener("pointerdown",e=>{e.preventDefault();drawing=true;try{cv.setPointerCapture(e.pointerId)}catch(err){}[lx,ly]=pos(e);const c=cv.getContext("2d"),er=d.dataset.tool==="er";c.globalCompositeOperation=er?"destination-out":"source-over";c.strokeStyle=ink();c.lineWidth=er?24:3;c.beginPath();c.moveTo(lx,ly);c.lineTo(lx+.1,ly+.1);c.stroke()});
  cv.addEventListener("pointermove",e=>{if(!drawing)return;e.preventDefault();const[nx,ny]=pos(e),c=cv.getContext("2d");c.beginPath();c.moveTo(lx,ly);c.lineTo(nx,ny);c.stroke();lx=nx;ly=ny});
  const end=()=>{if(!drawing)return;drawing=false;try{PADS.set(key,cv.toDataURL("image/png"))}catch(err){}};
  cv.addEventListener("pointerup",end);cv.addEventListener("pointercancel",end);cv.addEventListener("pointerleave",end)}
function padInit(){app.querySelectorAll("details.pad[open]").forEach(padSetup)}
app.addEventListener("toggle",e=>{const d=e.target;if(!d.classList||!d.classList.contains("pad"))return;const key=d.dataset.padk;if(d.open){PADO.add(key);padSetup(d)}else PADO.delete(key)},true);
app.addEventListener("click",e=>{const b=e.target.closest("[data-pt]");if(!b)return;const d=b.closest("details.pad");if(!d)return;const pt=b.dataset.pt;
  if(pt==="clr"){const cv=d.querySelector("canvas.padc");cv.getContext("2d").clearRect(0,0,cv.width,cv.height);PADS.delete(d.dataset.padk);return}
  d.dataset.tool=pt;d.querySelectorAll(".padt").forEach(x=>x.classList.toggle("on",x===b))});
function prevNote(t,k,pw){
  if(k==="cj"){const v=Array.isArray(pw)?pw:[];const bad=t.cj.filter((r,i)=>!cjOk(r,v[i])).map(r=>r[0]);return`<p class="prevtip">Anksčiau suklydai prie: <b class="prevv">${esc(bad.join("; ")||"–")}</b>. Pabandyk dar kartą.</p>`}
  if(k==="in")return`<p class="prevtip">Anksčiau atsakei: <b class="prevv">${esc(String(pw))}</b> – tai buvo klaida. Pabandyk dar kartą.</p>`;
  if(k==="fr"){const v=Array.isArray(pw)?pw:[];const s=(v[0]||"")+(v[1]||v[2]?` ${v[1]||"?"}/${v[2]||"?"}`:"");return`<p class="prevtip">Anksčiau atsakei: <b class="prevv">${esc(s.trim()||"–")}</b> – tai buvo klaida. Pabandyk dar kartą.</p>`}
  if(["ch","tf","tap","mp","sort","match","line"].includes(k))return k==="mp"?`<p class="prevtip">Taškas su geltonu apvadu – tas, kurį anksčiau palietei. Ten suklydai. Pabandyk dar kartą.</p>`:`<p class="prevtip">Raudonai pažymėta, kur anksčiau suklydai. Pabandyk dar kartą.</p>`;
  return`<p class="prevtip">Čia anksčiau suklydai. Pabandyk dar kartą.</p>`}
function body(t,key,o){
  o=o||{};REG[key]=t;
  const k=kind(t),st=S.a[key],done=!!st,ex=!!o.ex,show=done&&!ex,ok=st&&st.ok,tmp=S.t[key];
  const pw=!done&&!ex&&S.wv&&(key in S.wv)?S.wv[key]:undefined,hp=pw!==undefined&&pw!==null;
  let p="",b="",fb="",post="",part="";
  const instr=t.s&&t.q?`<div class="qi">${F(t.q)}</div>`:"";
  if(k==="ch"){
    const shown=t.a==="nieko"?"∅":t.a;
    p=t.s?F(t.s).replace("_",`<span class="gap ${show?(ok?"g-ok":"g-no"):""}">${show?F(shown):ex&&done?F(st.v==="nieko"?"∅":st.v):"?"}</span>`):F(t.q);
    if(t.s&&!t.q)p=`<div class="qi">Kas tinka vietoj <b>?</b></div>`+p;
    const long=t.o.some(x=>U.plain(x).length>14),O=t.o.length>=4&&!(t.fig&&t.fig.map)?shuf(t.o,key).map(x=>x[0]):t.o;
    const osay=!ex&&t.osay&&D.tts&&O.every(x=>canSay(U.plain(x)));
    b=`<div class="opts ${long||osay?"col":""}">${O.map(x=>{const btn=`<button class="opt ${show&&x===t.a?"right":""} ${show&&x===st.v&&!ok?"wrong":""} ${ex&&done&&x===st.v?"sel":""} ${hp&&x===pw?"prevw":""}" data-act="ch" data-v="${esc(x)}" ${done?"disabled":""}>${F(x)}</button>`;return osay?`<span class="optw">${btn}${spk(U.plain(x))}</span>`:btn}).join("")}</div>`;
    if(show&&!ok)fb=dotEnd("Teisingai: "+(t.a==="nieko"?"nieko nerašome":t.a));
  }else if(k==="tf"){
    p=F(t.q);
    b=`<div class="tfrow">${[[true,"Taip"],[false,"Ne"]].map(([v,l])=>`<button class="opt tfb ${show&&v===t.a?"right":""} ${show&&v===st.v&&!ok?"wrong":""} ${ex&&done&&v===st.v?"sel":""} ${hp&&v===pw?"prevw":""}" data-act="tf" data-v="${v?1:0}" ${done?"disabled":""}>${l}</button>`).join("")}</div>`;
    if(show&&!ok)fb="Teisingai: "+(t.a?"taip":"ne")+".";
  }else if(k==="in"){
    const val=done?st.v:(tmp||"");
    p=F(t.q);
    b=`<div class="inrow"><input class="inp" data-in="${key}" value="${esc(val)}" ${done?"disabled":""} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="done" ${/^[\d\s]+$/.test(t.a[0])?'inputmode="numeric"':""} aria-label="Atsakymas">${done?"":`<button class="btn sm" data-act="in">${ex?"Atsakyti":"Tikrinti"}</button>`}</div>`;
    if(show&&!ok)fb=dotEnd("Teisingai: "+t.a[0]);
    if(show&&ok&&st.note)fb=st.note;
    if(show)b+=spk(t.a[0],"atsakymas");
  }else if(k==="fr"){
    const v=done?st.v:(tmp||["","",""]);p=F(t.q);
    b=`<div class="frin"><input class="fw" data-fr="0" value="${esc(v[0])}" inputmode="numeric" ${done?"disabled":""} aria-label="Sveikoji dalis" placeholder=" "><span class="ff"><input data-fr="1" value="${esc(v[1])}" inputmode="numeric" ${done?"disabled":""} aria-label="Skaitiklis"><input data-fr="2" value="${esc(v[2])}" inputmode="numeric" ${done?"disabled":""} aria-label="Vardiklis"></span>${t.u?`<span class="fu">${esc(t.u)}</span>`:""}${done?"":`<button class="btn sm" data-act="fr">${ex?"Atsakyti":"Tikrinti"}</button>`}</div><p class="tip">Sveikoji dalis – kairėje, trupmena – dešinėje. Jei atsakymas sveikas skaičius, trupmenos langelius palik tuščius.</p>`;
    if(show&&!ok)fb=(st.msg?st.msg+" ":"")+"Teisingai: "+(t.a[1]?"{"+U.frStr(t.a)+"}":U.frStr(t.a))+(t.u?" "+t.u:"")+".";
  }else if(k==="cj"){
    const v=done?st.v:(tmp||t.cj.map(()=>""));p=F(t.q);
    b=`<table class="cjt">${t.cj.map((r,i)=>{const g=show&&cjOk(r,v[i]);return`<tr><th scope="row">${esc(r[0])}</th><td><input class="inp cji ${show?(g?"cj-ok":"cj-no"):""}" data-cj="${i}" value="${esc(v[i]||"")}" ${done?"disabled":""} autocomplete="off" autocorrect="off" autocapitalize="off" spellcheck="false" enterkeyhint="${i<t.cj.length-1?"next":"done"}" aria-label="${esc(r[0])}">${show&&!g?`<span class="cjfix">Teisingai: <b>${esc(r[1][0])}</b></span>`:""}</td></tr>`}).join("")}</table>${done?"":`<div class="cjbar"><button class="btn sm" data-act="cj">${ex?"Atsakyti":"Tikrinti"}</button></div>`}`;
    if(show&&!ok&&!t.w)fb="Teisingai: "+t.cj.map(r=>r[0].split(",")[0].toLowerCase()+" "+r[1][0]).join(", ")+".";
  }else if(k==="match"){
    p=F(t.q);const R=shuf(t.p.map(x=>x[1]),key),pk=done?st.v:(tmp||{});
    b=`<div class="mlist">`+t.p.map((pr,j)=>{const v=pk[j];const good=show&&+v===j;
      return`<div class="mrow ${hp&&pw[j]!=null&&+pw[j]!==j?"prevw":""}"><span class="ml">${F(pr[0])} ${spk(pr[0])}</span><span class="arr" aria-hidden="true">→</span><button type="button" class="msel ${v!==undefined&&v!==null?"has":""}" data-act="mopen" data-m="${j}" ${done?"disabled":""} aria-haspopup="dialog" aria-label="${esc(U.plain(pr[0]))} – pasirink atsakymą">${v!==undefined&&v!==null&&t.p[+v]?`<span class="mv">${F(t.p[+v][1])}</span>`:`<span class="mph">pasirink...</span>`}${done?"":`<span class="chev" aria-hidden="true">▾</span>`}</button>${show?`<span class="mk ${good?"y":"n"}">${good?"✓":"✗ Teisingai: "+F(pr[1])}</span>`:""}</div>`}).join("")+`</div>`;
    if(show){const nb=t.p.filter((_,j)=>+pk[j]!==j).length;if(nb)part=`Teisingai ${t.p.length-nb} iš ${t.p.length}.`}
    if(!done)b+=`<p class="tip">Paliesk langelį ir pasirink atsakymą. Nori pakeisti? Paliesk langelį dar kartą. Jei atsakymas jau panaudotas kitur, jie susikeis vietomis.</p><div class="opts"><button class="btn sm" data-act="mc">${ex?"Atsakyti":"Tikrinti"}</button></div>`;
  }else if(k==="order"){
    p=F(t.q);const seq=done?st.v:(tmp||[]),C=shuf(t.items,key);
    const has=x=>x!==undefined&&x!==null,full=t.items.every((_,j)=>has(seq[j]));
    const list=`<ol class="seq">${t.items.map((_,j)=>{const x=seq[j];return`<li class="${has(x)?"":"empty"}"><span class="num">${j+1}</span>${has(x)&&!done?`<button class="oslot" data-act="ox" data-j="${j}" aria-label="Išimti: ${esc(U.plain(t.items[x]))}"><span>${F(t.items[x])}</span><span class="ox" aria-hidden="true">✕</span></button>`:`<span>${has(x)?F(t.items[x]):""}</span>`}${show?`<span class="mk ${x===j?"y":"n"}">${x===j?"✓":"✗"}</span>`:""}</li>`}).join("")}</ol>`;
    b=done?list:`<p class="tip">Spausk korteles iš eilės – nuo pirmos iki paskutinės. Jos atsiras numeruotuose langeliuose. Suklydai? Paliesk langelį – ta kortelė grįš atgal, ir galėsi padėti kitą.</p><div class="chips">${C.filter(([,ci])=>!seq.includes(ci)).map(([c,ci])=>`<button class="opt chip" data-act="op" data-v="${ci}">${F(c)}</button>`).join("")}</div>${list}<div class="opts">${full?`<button class="btn sm" data-act="oc">${ex?"Atsakyti":"Tikrinti"}</button>`:""}${seq.some(has)?`<button class="btn ghost sm" data-act="or">Iš naujo</button>`:""}</div>`;
    if(show&&!ok)fb="Teisinga tvarka: "+t.items.join(" → ")+".";
  }else if(k==="sort"){
    p=F(t.q);const pk=done?st.v:(tmp||{});
    b=`<div class="bins">${U.sortOrd(t.items).map(j=>[t.items[j][0],t.items[j][1],j]).map(([w,g,j])=>`<div class="srow ${show&&pk[j]!==g?"sbad":""}"><span class="sw">${F(w)} ${spk(w)}</span><div class="seg">${t.g.map((gn,gi)=>{const mine=pk[j]===gi,cor=gi===g;return`<button class="${mine?(show?(cor?"right":"wrong"):"sel"):""} ${show&&cor&&!mine?"right miss":""} ${hp&&pw[j]===gi&&gi!==g?"prevw":""}" data-act="sp" data-j="${j}" data-v="${gi}" ${done?"disabled":""} ${mine?'aria-pressed="true"':""}>${show&&(mine||cor)?`<span aria-hidden="true">${cor?"✓":"✗"}</span> `:""}${F(gn)}</button>`}).join("")}</div></div>`).join("")}</div>${show&&t.items.some(([,g],j)=>pk[j]!==g)?`<p class="tip sleg"><span class="lg1">✓ tavo teisingas pasirinkimas</span><span class="lg2">✗ tavo klaida</span><span class="lg3">✓ brūkšneliais – kaip reikėjo atsakyti</span></p>`:""}`;
    if(show){const bad=U.sortOrd(t.items).filter(j=>pk[j]!==t.items[j][1]).map(j=>t.items[j]);if(bad.length)part=`Teisingai ${t.items.length-bad.length} iš ${t.items.length}. Suklydai: ${bad.map(x=>U.plain(x[0])).join(", ")}.`}
    if(!done)b+=`<div class="opts"><button class="btn sm" data-act="sc">${ex?"Atsakyti":"Tikrinti"}</button></div>`;
  }else if(k==="mp"){
    p=F(t.q);const M=window.MAPS||{};const names=show&&(ok||!t.alt||!!S.a[key+"-alt"]);let svg=names?(M[t.map+"_nn"]||M[t.map]||""):(M[t.map]||"");
    if(!done)svg=svg.replace(/<g class="mk" data-v="(\d+)">/g,(m,v)=>`<g class="mk tap ${hp&&v===String(pw)?"prevw":""}" data-act="mp" data-v="${v}" role="button" tabindex="0" aria-label="Taškas ${v}">`);
    else svg=svg.replace(/<g class="mk" data-v="(\d+)">/g,(m,v)=>`<g class="mk ${show&&v===t.a?"right":""} ${show&&v===String(st.v)&&!ok?"wrong":""} ${!show&&v===String(st.v)?"sel":""}" data-v="${v}">`);
    b=`${done?"":`<p class="tip">Paliesk raudoną tašką žemėlapyje.</p>`}<div class="fig fmap mpmap">${svg}<small class="mapnote">Schema: dabartinės jūrų pakrantės, valstybių sienos nepažymėtos.</small></div>`;
    if(show)fb=ok?"":`Tu palietei ${esc(String(st.v))}, o teisingai – ${esc(t.a)}.${names?" Žemėlapyje dabar matyti pavadinimai.":" Pavadinimus pamatysi, kai atliksi panašią užduotį."}`;
  }else if(k==="tap"){
    p=F(t.q);
    b=`<div class="toks">${t.t.map((w,j)=>`<button class="tok ${show&&j===t.a?"right":""} ${show&&j===st.v&&!ok?"wrong":""} ${ex&&done&&j===st.v?"sel":""} ${hp&&j===pw?"prevw":""}" data-act="tp" data-v="${j}" ${done?"disabled":""}>${esc(w)}</button>`).join(" ")}</div>`;
    if(show)fb=`Klaida – „${t.t[t.a].replace(/[.,!?:;„“]/g,"")}“, teisingai: „${t.fix}“.`;
  }else if(k==="line"){
    p=F(t.q);const pk=done?st.v:(tmp||{}),sel=S.t[key+"-s"],C=shuf(t.items,key);const used=Object.values(pk).filter(x=>x!=null);
    b=`${done?"":`<p class="tip">1) Paliesk įvykį. 2) Paliesk metus, prie kurių jį padėsi. Suklydai? Paliesk jau padėtą įvykį – jis grįš į viršų.</p><div class="chips">${C.filter(([,ci])=>!used.includes(ci)).map(([c,ci])=>`<button class="opt chip ${sel===ci?"sel":""}" data-act="lc" data-v="${ci}">${esc(c[0])}</button>`).join("")}</div>`}
    <ol class="tl">${t.items.map((it,j)=>{const x=pk[j];const good=show&&x===j;return`<li class="${hp&&pw[j]!=null&&pw[j]!==j?"prevw":""}"><span class="yr">${esc(it[1])}</span><button class="slot ${x==null?"empty":""} ${show?(good?"right":"wrong"):""}" data-act="ls" data-j="${j}" ${done?"disabled":""}>${x==null?"paliesk ir padėk čia":esc(t.items[x][0])}</button>${show&&!good?`<span class="mk n">✗ ${esc(it[0])}</span>`:""}</li>`}).join("")}</ol>${!done&&used.length?`<button class="btn ghost sm" data-act="lr">Iš naujo</button>`:""}`;
    if(!done)b+=`<div class="opts"><button class="btn sm" data-act="lk">${ex?"Atsakyti":"Tikrinti"}</button></div>`;
  }else if(k==="cross"){
    p=F(t.q);const mk=Math.max(...t.rows.map(r=>r.i)),cols=Math.max(...t.rows.map(r=>mk-r.i+[...r.a].length)),cur=done?st.v:(tmp||[]);
    b=`<ol class="clues">${t.rows.map(r=>`<li>${F(r.c)} <span class="len">(${[...r.a].length} raid.)</span></li>`).join("")}</ol><div class="cw" style="--cols:${cols+1}">`+t.rows.map((r,j)=>{const off=mk-r.i,L=[...r.a],row=cur[j]||[];const good=show&&L.every((c,ci)=>up(row[ci])===c);
      let cells=`<span class="cn">${j+1}</span>`+Array(off).fill('<span class="ce"></span>').join("");
      cells+=L.map((c,ci)=>`<input class="cc ${ci===r.i?"key":""} ${show?(good?"ok":"no"):""}" maxlength="1" data-cr="${j}" data-ci="${ci}" value="${esc(show&&!good?c:(row[ci]||""))}" ${done?"disabled":""} aria-label="${j+1} eilutė, ${ci+1} raidė" autocomplete="off" autocapitalize="characters" spellcheck="false">`).join("");
      return cells+Array(cols-off-L.length).fill('<span class="ce"></span>').join("")}).join("")+`</div>`;
    if(!done)b+=`<div class="opts"><button class="btn sm" data-act="cw">Tikrinti</button></div>`;
    if(show)fb=((t.w||"").includes(t.kw)?"":`Paslėptas žodis – ${t.kw}.`)+(ok?"":" Neteisingos eilutės parodytos su teisingais atsakymais.");
  }else if(k==="open"){
    p=F(t.q);const shown=tmp==="shown";
    b=`<textarea class="ta paper" data-open="${key}" placeholder="Rašyk čia..." aria-label="Atsakymas" ${shown||done?"readonly":""}>${esc(S.o[key]||"")}</textarea>`;
    if(done||shown)b+=`<div class="model"><b>Pavyzdinis atsakymas.</b> ${F(t.m)} ${spk(t.m)}</div>`;
    if(!done&&!shown)b+=`<div class="opts"><button class="btn sm" data-act="os">Tikrinti</button></div><p class="tip">Pirmiausia parašyk savo atsakymą. Jei nežinai, kaip pradėti – spausk „Užuomina“.</p>`;
    else if(!done&&t.kp)b+=`<p class="tip"><b>Pažymėk, ką parašei savo atsakyme:</b></p><div class="kp">${t.kp.map((x,i)=>`<label><input type="checkbox" data-kp="${i}" ${(S.t[key+"-kp"]||[]).includes(i)?"checked":""}> ${F(x)}</label>`).join("")}</div><div class="opts"><button class="btn sm" data-act="kpok">Įvertinti</button></div>`;
    else if(!done)b+=`<p class="tip">Ar tavo atsakyme yra ta pati mintis?</p><div class="tfrow"><button class="opt tfb" data-act="ok1">Taip</button><button class="opt tfb" data-act="ok0">Ne</button></div>`;
    if(done&&ok&&t.kp&&st.miss&&st.miss.length)fb=`Dar galėjai paminėti: ${st.miss.map(i=>t.kp[i]).join("; ")}.`;
    if(done&&!ok){fb=`Trūksta svarbių minčių${t.kp&&st.miss&&st.miss.length?": "+st.miss.map(i=>t.kp[i]).join("; "):""}. Perskaityk pavyzdį ir pabandyk dar kartą – pavyzdys pasislėps, o tu parašysi iš atminties.`;post=`<div class="opts"><button class="btn sm" data-act="orew">Rašyti iš naujo</button></div>`}
  }
  const sayQ=t.nosay?"":(t.say||(t.s&&canSay(t.s)?t.s:(t.q&&canSay(t.q)?t.q:"")));
  /* paaiškinimas nekartoja to, kas jau pasakyta */
  let w=t.w||"";if(k==="tf"&&show){w=w.replace(/^(Taip|Ne)(?:[.,:!]+\s*|\s+(?=\()|$)/,"");w=w.charAt(0).toUpperCase()+w.slice(1);if(/^\(/.test(w)&&fb&&/\.$/.test(fb))fb=fb.slice(0,-1)}else[fb,w]=dedup(fb,w);
  const stp=!ok&&Array.isArray(t.st)&&t.st.length;const fbh=show?`<p class="fb"><b>${ok?(k==="open"?"Puiku!":"Teisingai!"):"Ne."}</b> ${stp?"Pažiūrėk, kaip spręsti – atidenk žingsnius po vieną.":`${part?`<b class="part">${esc(part)}</b> `:""}${F(fb)} ${F(w)}`}</p>${!ok&&Array.isArray(t.st)&&t.st.length?stepsHtml(t.st):""}${!ok?refHtml(t,o.ti):""}`:(ex&&done?`<div class="ktchg"><p class="tip">Atsakyta. Rezultatą pamatysi pabaigoje.</p><button class="btn ghost sm" data-act="ktchg">✎ Pakeisti atsakymą</button></div>`:(ex&&S.kbak&&S.kbak[key]?`<div class="ktchg"><p class="tip">Keiti atsakymą. Pakeitęs spausk „Atsakyti“. Jei nesuspausi – liks buvęs atsakymas.</p><button class="btn ghost sm" data-act="ktkeep">↩ Palikti buvusį atsakymą</button></div>`:""));
  const hnt=t.hint&&!done&&!ex?(S.t[key+"-h"]?`<p class="uzu"><b>Užuomina:</b> ${F(t.hint)}</p>`:`<button class="btn ghost sm hintb" data-act="hint">Užuomina</button>`):"";
  return{k,done,ok,show,html:`${instr}<div class="qs">${k==="open"?p:hiQ(p)} ${sayQ?spk(sayQ,"užduotis"):""}</div>${t.fig&&!(ex&&t.fig.map&&t.fig.map.endsWith("_n"))?U.figHtml(t.fig):""}${hnt}${hp?prevNote(t,k,pw):""}${b}${padHtml(k,key)}<p class="hint" hidden></p>${fbh}${show?post:""}`};
}
/* Sprendimas žingsnis po žingsnio (po klaidos): žingsniai atidengiami po vieną */
const stepsHtml=st=>`<div class="stepsb"><b>👣 Sprendimas žingsnis po žingsnio</b><ol class="stps">${st.map((x,i)=>`<li ${i?"hidden":""}>${F(x)}</li>`).join("")}</ol>${st.length>1?`<button class="btn ghost sm" data-act="stepn">Kitas žingsnis →</button><button class="btn ghost sm" data-act="stepall">Rodyti visus</button>`:""}</div>`;
function bugLink(t,num,ti){const top=ti!=null&&D.topics[ti]?D.topics[ti].n:"";const body=`Dalykas: ${D.title}\nVieta: ${top} · ${num}\nUžduotis: ${U.plain(t.s||t.q||"").slice(0,300)}\n\nKas, mano manymu, neteisinga:\n`;
  return`mailto:${U.SITE.bugs||"dovile.byciene@gmail.com"}?subject=${encodeURIComponent("Klaida užduotyje – "+D.title)}&body=${encodeURIComponent(body)}`}
function card(t,key,num,kd,ti,ex){
  const r=body(t,key,{ti,ex});let alt="";
  const ww=kd==="main"&&S.w[key];
  if(r.show&&!r.ok&&t.alt&&kd!=="kt"){const a=body(t.alt,key+"-alt",{ti});alt=`<div class="q alt k-${a.k} ${a.show?(a.ok?"ok":"bad"):""}" data-key="${key}-alt" data-kind="alt"><div class="qn"><span class="badge">Pabandyk panašią užduotį</span></div>${a.html}</div>`;
    if(a.show&&!a.ok){const tr=(D.topics[ti]&&D.topics[ti].r)||[];alt+=`<div class="help2"><b>Suklydai du kartus – nieko tokio! Pažiūrėk, kaip tai sprendžiama.</b><ol><li>Perskaityk abiejų užduočių paaiškinimus – ten parodyta, kaip gauti teisingą atsakymą.</li>${tr.length?`<li>Prisimink taisyklę:<ul>${tr.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul></li>`:""}<li>Pasikartok atmintinėje arba vadovėlyje (nuoroda žemiau), tada temos apačioje spausk „Išsitaisyti klaidas“.</li></ol>${refHtml(t,ti)}</div>`}}
  const flag=ww?`<span class="flag ${r.done&&r.ok?"fixed":""}">${r.done&&r.ok?"Klaida ištaisyta":r.done?"Klaida":"Buvo klaida – pabandyk dar kartą"}</span>`:"";
  const notes=kd==="kt"?"":`<a class="bug" href="${bugLink(t,num,ti)}">Radau klaidą šioje užduotyje</a><details class="note"><summary>Mano užrašai</summary><textarea class="ta" data-note placeholder="Bendri užrašai visoms užduotims. Rašyk, ką nori įsiminti ar paklausti.">${esc(NOTES)}</textarea><button class="btn ghost sm" data-act="ref">Įrašyti šios užduoties numerį</button></details>`;
  const NP={match:t.p&&t.p.length,sort:t.items&&t.items.length,order:t.items&&t.items.length,line:t.items&&t.items.length}[r.k];
  const ptb=!NP||kd==="dg"||(kd==="kt"&&KT()&&KT().done)?"":(r.show&&kd!=="kt"?(x=>`<span class="ktp ${r.ok?"ok":""}">Gauta: ${pts(x)} ${x===1?"taškas":x===0?"taškų":"taško"} iš 1</span>`)(partOf(t,S.a[key])):`<span class="ptsb">Vertė: 1 taškas (${NP} ${NP%10===1&&NP%100!==11?"dalis":NP%10>=2&&NP%10<=9&&!(NP%100>10&&NP%100<20)?"dalys":"dalių"})</span>`);
  return`<div class="q k-${r.k} ${r.show?(r.ok?"ok":"bad"):""} ${ww?"was-wrong":""}" data-key="${key}" data-num="${esc(num)}" data-kind="${kd}"><div class="qn"><span class="badge">${LBL[r.k]}</span>${ptb}${kd==="kt"&&KT()&&KT().done&&r.done?`<span class="ktp ${r.ok?"ok":""}">${(p=>`${pts(p)} ${p===1?"taškas":p===0?"taškų":"taško"} iš 1`)(partOf(t,S.a[key]))}</span>`:""}${D.levels&&(kd==="main"||kd==="hard")?`<span class="lvl lv${lvOf(t,kd==="hard")}">${LVN[lvOf(t,kd==="hard")]}</span>`:""}${flag}<span>${esc(num)}</span></div>${r.html}${alt}${notes}</div>`;
}
const wrongKeys=keys=>keys.filter(x=>S.a[x]&&!S.a[x].ok);
function foot(keys,next){const s=stat(keys),w=wrongKeys(keys);
  return`<div class="foot"><div class="fs"><strong>${s.k} iš ${s.n} teisingai</strong><span class="stars">${stars(s.d===s.n?s.k/s.n:0)}</span></div>
  ${w.length?`<div class="redo"><p><b>Neteisingų atsakymų: ${w.length}.</b> Užduotys, kuriose suklydai, pažymėtos geltonai. Spausk „Išsitaisyti klaidas“ – jos bus iškeltos į viršų, o tavo klaidingas atsakymas bus pažymėtas raudonai.</p><button class="btn" data-act="redo" data-v="${esc(keys.join(","))}">Išsitaisyti klaidas</button></div>`:(s.d===s.n?`<p class="done-msg">Visos užduotys atliktos teisingai!</p>`:"")}
  <div class="row">${next}</div></div>`}

const TCOL=["#2563c9","#0f766e","#b45309","#9d2a8a","#6d28d9","#15803d","#be123c","#0e7490"],tcol=i=>TCOL[i%TCOL.length];
const GRP=[["mok","Mokausi"],["zai","Žaidžiu"],["pas","Pasitikrinu"]];
const views=()=>{const due=dueKeys().filter(k=>!S.a["rv-"+k]).length;return[["atmintine","Atmintinė","mok"],...D.topics.map((t,i)=>[t.id,(i+1)+". "+(t.s||t.n),"mok"]),["kartoti","Kartoti"+(due?` (${due})`:""),"mok"],["lapas","Ant lapo","mok"],["uzrasai","Užrašai","mok"],...(D.cards&&D.cards.length?[["korteles","Kortelės","zai"]]:[]),...mgOn().filter(x=>x!=="greitukai").map(x=>[x,(D.mgl&&D.mgl[x])||MGL[x],"zai"]),...(D.pairs?[["poros","Rask porą","zai"]]:[]),...(D.timeline?[["laikas","Laiko juosta","zai"]]:[]),["kalnas","Kopimas į viršūnę","zai"],...mgOn().filter(x=>x==="greitukai").map(x=>[x,(D.mgl&&D.mgl[x])||MGL[x],"zai"]),["mix","Mišrus testas","pas"],["diag","Ką jau moku?","pas"],["kontrolinis","Kontrolinis","pas"],...(U.hasHard(D)?[["kontrolinis-s","⭐ Sudėtingesnis kontrolinis","pas"]]:[]),["zenkliukai","Mano kelias","pas"],["ataskaita","Ataskaita","pas"]]};
const nextOf=id=>{const ti=D.topics.findIndex(t=>t.id===id);return ti>=0&&ti<D.topics.length-1?D.topics[ti+1].id:"kontrolinis"};
const LGK=NS+"-lg-"+PX+D.key;let LG={};try{LG=JSON.parse(ls.get(LGK))||{}}catch(e){}

function badges(){const keys=D.topics.flatMap(topicKeys),s=stat(keys),pd=D.paper.filter((_,i)=>S.p[i]).length;
  const kt=(S.kt&&S.kt.hist||[]).some(h=>h.n&&h.k/h.n>=.85);
  const NC=(D.cards||[]).length,kc=Object.keys(S.fc).filter(i=>S.fc[i]&&+i<NC).length;
  const tb=D.topics.filter(t=>t.bn).map(t=>{const x=stat(topicKeys(t));const on=x.d===x.n&&x.k===x.n;return[t.bn+(on&&x.f/x.n>=.9?" ★":""),`Tema „${t.s||t.n}“: visos užduotys atliktos ir klaidos ištaisytos${on&&x.f/x.n>=.9?" (90 % iš pirmo karto – auksinis!)":""}`,on,"topic"]});
  return[...tb,["Pirmas žingsnis","Atlikai pirmą užduotį",s.d>=1],["Klaidų taisytojas","Ištaisei 5 klaidas",(S.c.fix||0)+(S.c.alt||0)+(S.c.rep||0)>=5],["Smalsuolis","Išsprendei 3 sudėtingesnes užduotis",(S.c.hard||0)>=3],["Pasiruošęs!","Bandomajame kontroliniame – bent 85 % teisingai",kt],...(NC?[["Kortelių meistras","Moki visas korteles",kc>=NC]]:[])]}
function advice(){return D.topics.map(t=>{const keys=topicKeys(t);return{n:t.s||t.n,id:t.id,w:keys.filter(k=>S.f[k]===false).length}}).filter(x=>x.w).sort((a,b)=>b.w-a.w)}
const klaid=n=>n===1?"klaida":n%10===0||(n%100>10&&n%100<20)?"klaidų":n%10===1?"klaida":"klaidos";
function plan(){if(T&&T.done)return`<div class="plan"><b>Kontrolinis jau įvyko.</b> Užduotys lieka – jei rašei ne taip gerai, kaip norėjai, čia gali pasikartoti ir išsitaisyti. Pradėk nuo <a href="#diag">„Ką jau moku?“</a>, tada spręsk temų užduotis, ypač tų, kuriose klydai.</div>`;if(!T||!T.d)return"";const L=U.daysTo(T.d);if(U.daysTo(T.d2||T.d)<0)return`<div class="plan"><b>Kontrolinis jau parašytas.</b> Užduotys lieka. Prieš pusmečio pabaigą pakartok:<ol><li><a href="#kartoti">Klaidų kartojimas</a></li><li><a href="#kontrolinis">Bandomasis kontrolinis</a></li></ol></div>`;if(L<0)return"";
  const todo=D.topics.map((t,i)=>({i,n:t.n,s:stat(topicKeys(t))})).filter(x=>x.s.d<x.s.n||x.s.k<x.s.n);
  if(L===0)return`<div class="plan today"><b>Šiandien kontrolinis!</b> Ryte peržvelk atmintinę ir savo užrašus. Sėkmės!</div>`;
  const days=Math.max(1,L-1),per=Math.ceil(todo.length/days),now=todo.slice(0,per);
  return`<div class="plan today"><b>Šiandienos planas</b> (${L===0?"kontrolinis šiandien":L===1?"iki kontrolinio liko 1 diena":`iki kontrolinio liko ${L} d.`}):<ol>${now.map(x=>`<li><a href="#${D.topics[x.i].id}">${esc(x.n)}</a> – atlikta ${x.s.d} iš ${x.s.n}</li>`).join("")}${!now.length||L<=2?`<li><a href="#kontrolinis">Bandomasis kontrolinis</a></li><li><a href="#kartoti">Klaidų kartojimas</a></li>`:""}</ol></div>`}
function challenge(){const n=S.log[week()]||0,p=Math.min(1,n/GOAL);return`<div class="chal"><b>Savaitės iššūkis:</b> atlik ${GOAL} užduočių per savaitę. Šią savaitę: ${n} iš ${GOAL}.${n>=GOAL?" Iššūkis įveiktas!":""}<div class="bar big"><i style="width:${p*100}%"></i></div></div>`}
function memo(){const due=dueKeys().filter(k=>!S.a["rv-"+k]).length,adv=advice();
  return`<div class="row"><h2>Taisyklių atmintinė</h2><button class="btn ghost sm" data-act="print">Spausdinti</button><button class="btn ghost sm" data-act="sumprint">🖨 Vieno lapo santrauka</button></div>
  ${plan()}
  ${Object.keys(S.a).length||S.kt?`<div class="fresh"><span><b>Iki šiol tik bandei?</b> Jei nori ruoštis rimtai nuo pradžių, gali ištrinti visus šio dalyko atsakymus.</span><button class="btn ghost sm" data-act="resetall">↺ Pradėti visą dalyką iš naujo</button></div>`:""}
  ${!S.dg||!S.dg.done?`<div class="duebox dgbox"><b>Ką jau moku? Pasitikrink per 5 minutes</b><span>${dgN()} ${klaus(dgN())} iš visų temų parodys, kurias temas jau moki, o kurias verta mokytis pirmiausia.</span><a class="btn dbtn" href="#diag">Pasitikrinti →</a></div>`:""}
  ${due?`<div class="duebox"><b>Šiandien pakartok ${due} ${due===1?"užduotį":"užduotis"}</b><span>Tai užduotys, kuriose anksčiau suklydai.</span><a class="btn dbtn" href="#kartoti">Kartoti →</a></div>`:""}
  ${D.tts&&!("speechSynthesis"in window)&&!appTTS()?`<p class="tip nosay">🔈 Šiame įrenginyje tarimo (balso) mygtukai nerodomi, nes ${window.AndroidApp?"programėlės versija per sena – atsisiųskite ir įdiekite naujausią programėlę iš tos pačios nuorodos":"naršyklė neturi balso – atidarykite svetainę Chrome naršyklėje"}.</p>`:""}
  <div class="memo">${D.memo.map((m,mi)=>`<section class="mc" id="m${mi}"><h3>${F(m.h)}</h3>${m.tb?`<div class="scroll"><table>${m.tb.map((r,ri)=>`<tr>${r.map((c,ci)=>ri===0&&m.th?`<th>${fmt(c)}</th>`:`<td>${fmt(c)} ${m.say&&m.say.includes(ci)?spk(String(c).replace(/<[^>]+>/g,"")):""}</td>`).join("")}</tr>`).join("")}</table></div>`:""}${m.li?`<ul>${m.li.map(x=>`<li>${fmt(x)}${m.sayli?spk(String(x).split(" – ")[0].replace(/<[^>]+>/g,"").replace(/[“”„"]/g,"").trim()):""}</li>`).join("")}</ul>`:""}${m.sayall&&canSay(m.sayall)?`<div class="row noprint"><button class="btn ghost sm" data-sayall="${esc(m.sayall)}" aria-pressed="false">🔈 Klausyti viso eilėraščio</button></div>`:""}${m.fig?U.figHtml(m.fig):""}</section>`).join("")}</div>
  <div class="noprint">
  ${adv.length?`<div class="plan"><b>Patarimas:</b> pakartok ${adv.slice(0,3).map(a=>`<a href="#${a.id}">${esc(a.n)}</a> (${a.w} ${klaid(a.w)})`).join(", ")}.</div>`:""}
  <h2>Užduotys</h2><div class="grid">${D.topics.map((t,i)=>{const s=stat(topicKeys(t)),h=stat(hardKeys(t));return`<a class="tc tct" style="--tc:${tcol(i)}" href="#${t.id}"><b>${i+1}. ${esc(t.n)}</b><span>${s.d} iš ${s.n} atlikta${h.n?` · sudėtingesnių ${h.d} iš ${h.n}`:""}</span><div class="bar"><i style="width:${s.d/s.n*100}%"></i></div><div class="stars">${stars(s.d?s.k/s.n:0)}</div></a>`}).join("")}
  <a class="tc" href="#kontrolinis"><b>Bandomasis kontrolinis</b><span>${kqW(U.KTN(D))} su laikmačiu · galima atsispausdinti</span></a>${U.hasHard(D)?`<a class="tc" href="#kontrolinis-s"><b>⭐ Sudėtingesnis kontrolinis</b><span>${kqH(U.KHN(D))} · kai įprastas jau sekasi</span></a>`:""}
  <a class="tc paper" href="#lapas"><b>Ant lapo</b><span>${D.paper.length} užduotys tik popieriuje</span></a>
  <a class="tc" href="#ataskaita"><b>Ataskaita ir ženkliukai</b><span>Įvertinimas 0–10 ir siuntimas tėvams</span></a></div>
  ${D.dl?`<h2>Atsisiųsti ir spausdinti</h2><p class="tip dltip"><b>Spausdinti geriausia PDF failus</b> – jie atrodo taip pat kiekviename telefone ir kompiuteryje. Word failą galima taisyti, bet jo išdėstymas gali šiek tiek pasikeisti.</p><div class="dl">${[["santrauka","Santrauka prieš kontrolinį (1 lapas)"],["atmintine","Atmintinė"],["uzduotys","Užduočių lapas"],["kontrolinis","Kontrolinis (1 variantas)"],["kontrolinis-2","Kontrolinis (2 variantas)"],...(U.hasHard(D)?[["kontrolinis-sudetingesnis","Sudėtingesnis kontrolinis (1 variantas)"],["kontrolinis-sudetingesnis-2","Sudėtingesnis kontrolinis (2 variantas)"]]:[])].map(([f,l])=>`<div><b>${l}</b><a class="btn ghost sm" href="../atsisiusti/${D.dl}-${f}.pdf" download>PDF</a><a class="btn ghost sm" href="../atsisiusti/${D.dl}-${f}.docx" download>Word</a></div>`).join("")}</div><p class="tip">Atsakymai – tėvams, puslapyje „Tėvams“.</p>${window.AndroidApp?`<p class="tip">Programėlėje atsisiųsti failai išsaugomi telefono aplanke „Atsisiuntimai“ (Download) ir atsidaro be interneto.</p>`:"caches"in window?`<div class="dlsave"><a class="btn sm dlzip" href="../atsisiusti/${D.dl}-visi-failai.zip" download>⬇ Atsisiųsti visus šio dalyko failus</a><span class="tip" id="dlst">Vienas ZIP failas: santrauka, atmintinė, užduočių lapas ir abu kontrolinio variantai (PDF ir Word). Tinka ir telefonui, ir kompiuteriui.</span></div>`:""}`:""}
  ${D.links&&D.links.length?`<h2>Naudinga pasižiūrėti</h2><ul class="links">${D.links.map(l=>`<li><a href="${esc(l.u)}" target="_blank" rel="noopener noreferrer">${esc(l.t)}</a><span>${esc(l.d)}</span></li>`).join("")}</ul><p class="tip">Nuorodos veda į kitas svetaines. Ten gali galioti kitos taisyklės – naršykite kartu su tėvais.</p>`:""}
  ${challenge()}
  <h2>Ženkliukai</h2><div class="badges">${badges().map(([n,d,on])=>`<div class="bd ${on?"on":""}"><span class="medal" aria-hidden="true">${on?"★":"☆"}</span><b>${esc(n)}</b><small>${esc(d)}</small></div>`).join("")}</div></div>`;
}
const fxKeys=t=>S.fx&&S.fx.h===t.id&&Array.isArray(S.fx.k)?S.fx.k.filter(k=>topicKeys(t).includes(k)):[];
function fixBox(t,ti,keys,nx){const fk=fxKeys(t);if(!fk.length)return"";const all=fk.every(k=>S.a[k]),bad=fk.filter(k=>S.a[k]&&!S.a[k].ok),left=fk.filter(k=>!S.a[k]).length;
  return`<section class="fixbox" id="fixbox"><h3>Taisyk klaidas (${fk.length})</h3><p>Užduotys, kuriose suklydai, pažymėtos <b class="ylw">geltonai</b>, o tavo ankstesnis klaidingas atsakymas – <b class="rd">raudonai</b>.</p>${fk.map(k=>{const i=keys.indexOf(k);return card(t.q[i],k,`${i+1} iš ${t.q.length}`,"main",ti)}).join("")}
  ${all?(bad.length?`<div class="redo"><p><b>Dar liko klaidų: ${bad.length}.</b> Perskaityk paaiškinimus ir pabandyk dar kartą.</p><button class="btn" data-act="redo" data-v="${esc(fk.join(","))}">Išsitaisyti dar kartą</button></div>`:`<p class="done-msg">Visos klaidos ištaisytos! Šaunu!</p>`)+`<div class="row fxnext"><a class="btn" href="#${nx[0]}">Toliau →</a><span class="swipetip">arba perbrauk ekraną į kairę</span></div>`:`<p class="tip fxleft">Liko ištaisyti: <b>${left}</b>. Kai baigsi, čia atsiras mygtukas „Toliau“.</p>`}</section>`}
function topic(ti){const t=D.topics[ti],keys=topicKeys(t),nx=[nextOf(t.id)],hk=hardKeys(t),ww=keys.filter(k=>S.w[k]).length;
  return`<h2 class="th" style="--tc:${tcol(ti)}"><span class="tn">${ti+1}</span><span>${esc(t.n)}</span></h2>${t.ref&&t.ref.p?`<p class="tip">${esc(D.book||"Vadovėlis")}, ${esc(t.ref.p)}</p>`:""}<div class="row restart rtop"><button class="btn ghost sm" data-act="resettopic" data-v="${t.id}">↺ Pradėti šią temą iš naujo</button></div>${t.r?`<details class="rule"><summary>Prisimink taisyklę</summary><ul>${t.r.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul></details>`:""}${t.study?`<section class="study"><h3>${esc(t.study.t)}</h3><p>${F(t.study.d)}</p>${U.figHtml(t.study.fig)}</section>`:""}
  ${ww?`<div class="wbar"><span>Šioje temoje buvo klaidų: <b>${ww}</b>. ${ww===1?"Ji paryškinta.":"Jos paryškintos."}</span><button class="btn ghost sm" data-act="onlywrong">${ONLYWRONG?"Rodyti visas užduotis":"Rodyti tik klaidas"}</button></div>`:""}
  ${fixBox(t,ti,keys,nx)}<div class="${ONLYWRONG&&ww?"onlywrong":""}">${t.q.map((q,i)=>fxKeys(t).includes(keys[i])?"":card(q,keys[i],`${i+1} iš ${t.q.length}`,"main",ti)).join("")}</div>
  ${foot(keys,`<a class="btn" href="#${nx[0]}">Toliau →</a><span class="swipetip">arba perbrauk ekraną į kairę</span>`)}${U.mistakesTasks(D,S,t.id).length?`<div class="mbox"><b>Šios temos klaidų lapas</b><span>Panašios užduotys toms, kuriose suklydai (${U.mistakesTasks(D,S,t.id).length}), ir temos taisyklės.</span><button class="btn ghost sm" data-act="mistakes" data-v="${t.id}">🖨 Spausdinti</button></div>`:""}
  <div class="row restart"><button class="btn ghost sm" data-act="resettopic" data-v="${t.id}">↺ Pradėti šią temą iš naujo</button></div>
  ${hk.length?`<section class="hard"><h2>Nori sudėtingiau?</h2><p>Šios užduotys sunkesnės – išbandyk savo jėgas! Į įvertinimą jos neįskaičiuojamos.</p>${t.h.map((q,i)=>card(q,hk[i],`Iššūkis ${i+1} iš ${hk.length}`,"hard",ti)).join("")}</section>`:""}`}
function mix(){if(!S.mix)newMix();const keys=S.mix.map((_,j)=>"mix-"+j);
  return`<h2>Mišrus testas</h2><p>15 klausimų iš visų temų su atsakymais iškart. Į įvertinimą neįskaičiuojama.</p>${S.mix.map(([ti,qi],j)=>card(D.topics[ti].q[qi],keys[j],`${j+1} iš 15 · ${D.topics[ti].s||D.topics[ti].n}`,"mix",ti)).join("")}
  ${foot(keys,`<button class="btn ghost" data-act="newmix">Naujas testas</button>`)}`}
function rep(){const keys=dueKeys(),mn=U.mistakesTasks(D,S).length;
  return`<h2>Kartoti</h2><p>Užduotys, kuriose suklydai, grįžta po 1, 3 ir 7 dienų. Atsakius teisingai tris kartus, užduotis laikoma išmokta.</p>${mn?`<div class="mbox"><b>Mano klaidų lapas</b><span>${mn} ${mn===1?"panaši užduotis":mn<10?"panašios užduotys":"panašių užduočių"} toms, kuriose suklydai, ir taisyklės – spręsk ant popieriaus.</span><button class="btn ghost sm" data-act="mistakes">🖨 Spausdinti</button></div>`:""}
  ${keys.length?keys.map((k,j)=>card(keyTask(k),"rv-"+k,`Kartojimas ${j+1} iš ${keys.length}`,"rv",keyTI(k)[0])).join(""):`<div class="plan">Šiandien kartoti nieko nereikia. Klaidingai atsakytos užduotys čia atsiras rytoj.</div>`}`}

/* Bandomasis kontrolinis */
const mmss=s=>`${Math.floor(s/60)}:${String(s%60).padStart(2,"0")}`;
function ktKeys(){return(KT().items||[]).map((_,j)=>kpf()+j)}
function kontrolinis(){const kt=KT();const hist=(kt&&kt.hist)||[];
  if(!kt||!kt.items)return`<h2>${KTT()}</h2>${KM?`<div class="plan hardplan"><b>⭐ Sudėtingesnis ir ilgesnis kontrolinis</b> – tos pačios temos, bet užduotys sunkesnės: daugiau žingsnių, reikia sujungti kelias taisykles ar faktus. Skirta tiems, kam įprastas kontrolinis jau sekasi lengvai, bet spręsti gali kiekvienas.</div>`:""}<div class="plan"><b>${KM?"Kaip kontroliniame":"Kaip tikrame kontroliniame"}:</b> ${kqW(KTn())} iš visų temų. <b>Laikas – ${KTmin()} min.</b>${KM?"":" (tikras kontrolinis paprastai trunka vieną pamoką – 45 min.)."} Atsakymų iškart nerodome – rezultatą ir klaidas pamatysi pabaigoje. Laikmatis tik rodo, kiek laiko praėjo, darbo nenutraukia.</div>
    <div class="row"><button class="btn" data-act="ktstart" data-n="${KTn()}">Pilnas: ${kqW(KTn())}, ${KTmin()} min.</button><button class="btn ghost" data-act="ktstart" data-n="10">Trumpas: 10 klausimų, 10 min.</button></div>
    <h3 class="pvh">Popierinė versija</h3><p>Atsispausdink kontrolinį ir spręsk ant lapo. 1 ir 2 variantai sutampa su atsisiunčiamais PDF ir Word failais. Jei 1 variantą jau išsprendei – spausdink 2 variantą: temos tos pačios, klausimai kiti. Atsakymus tėvai ras skiltyje „Tėvams“.</p>
    <div class="row"><button class="btn ghost" data-act="ktprint" data-v="${KM?"S":""}1001">🖨 Spausdinti 1 variantą</button><button class="btn ghost" data-act="ktprint" data-v="${KM?"S":""}1001-2">🖨 Spausdinti 2 variantą</button>${KM?"":`<button class="btn ghost" data-act="ktprint">🖨 Naujas variantas</button>`}</div>
    ${!KM&&U.hasHard(D)?`<section class="hard ktharder"><h2>Nori sudėtingiau?</h2><p>Jau gerai sekasi? Išbandyk <b>sudėtingesnį ir ilgesnį kontrolinį</b> – ${U.KHN(D)} sunkesnių užduočių iš tų pačių temų.</p><a class="btn" href="#kontrolinis-s">⭐ Sudėtingesnis kontrolinis</a></section>`:""}
    ${hist.length?`<h3>Ankstesni bandymai</h3><ul class="links">${hist.slice(-5).reverse().map(h=>`<li><b>${D.levels?(h.n?Math.round(h.k/h.n*100):0)+" %":h.g+"/10"}</b><span>${h.d} · ${pts(h.k)} iš ${h.n} · ${mmss(h.sec)}</span></li>`).join("")}</ul>`:""}`;
  const keys=ktKeys(),done=kt.done,s=stat(keys);const answered=keys.filter(k=>S.a[k]).length;
  const P=done?ktPts():0,PN=Math.round(P*10)/10,PT=`Surinkai <b>${pts(PN)} ${tasku(PN)}</b> iš ${s.n}`,PX=`<p class="tip">Kiekviena užduotis – 1 taškas. Užduotyse su keliomis dalimis (surūšiuok, sujunk, sudėliok) už kiekvieną teisingą dalį gauni dalį taško: pvz., 6 iš 7 teisingai – 0,9 taško.</p>`;
  const top=done?(()=>{const g=grade(PN,s.n),prev=hist.length>1?hist[hist.length-2]:null;if(D.levels){const x=lvCalc(kt.items.map((x,j)=>({l:lvOf(ktSrc(x)),ok:S.a[keys[j]]?partOf(ktSrc(x),S.a[keys[j]]):undefined})));return`<p><b>Kontrolinis baigtas.</b> ${PT}. Laikas ${mmss(Math.round((kt.t1-kt.t0)/1e3))}.${prev?` Ankstesnis bandymas: ${prev.n?Math.round(prev.k/prev.n*100):0} %.`:""}</p>${lvBox(x,"Šio bandymo lygis")}${PX}`}return`<div class="rep"><div class="big-grade"><span>${g}</span><small>iš 10</small></div><div><b>Kontrolinis baigtas.</b><br>${PT}. Laikas ${mmss(Math.round((kt.t1-kt.t0)/1e3))}.${prev?`<br>Ankstesnis bandymas: ${prev.g}/10.`:""}<br>Žemiau – klaidos su paaiškinimais ir nuorodomis, ką pasikartoti.</div></div>${PX}`})()
    :`<div class="ktbar"><span>Atsakyta <b id="ktn">${answered}</b> iš ${keys.length}</span><span class="tm"><span id="ktt">${mmss(Math.round((Date.now()-kt.t0)/1e3))}</span> / ${kt.n===10?10:KTmin()}:00</span><button class="btn sm" data-act="ktend">Baigti</button></div>`;
  const wrongIdx=done?kt.items.map((x,j)=>j).filter(j=>!(S.a[keys[j]]&&S.a[keys[j]].ok)):[];
  const trend=done&&hist.length?`<h3>Tavo bandymai</h3><div class="trend">${hist.slice(-8).map(h=>`<div class="tb"><span class="tbv" style="height:${Math.max(6,D.levels?(h.n?h.k/h.n*100:0):h.g*10)}%"><b>${D.levels?(h.n?Math.round(h.k/h.n*100):0)+"%":h.g}</b></span><small>${esc(h.d.slice(5))}</small></div>`).join("")}</div>${hist.length>1?`<p class="tip">${hist[hist.length-1].g>hist[hist.length-2].g?"Puiku – geriau nei praeitą kartą!":hist[hist.length-1].g===hist[hist.length-2].g?"Tiek pat, kiek praeitą kartą. Pakartok klaidas – ir bus geriau!":"Šįkart sekėsi sunkiau. Pakartok klaidas ir pabandyk dar kartą."}</p>`:""}`:"";
  const redo=done&&wrongIdx.length?(KTR()?`<section class="ktr" id="ktr"><h3>Pakartok klaidas</h3><p>Panašios užduotys toms, kuriose suklydai. Atsakymą pamatysi iškart.</p>${KTR().items.map(([ti,qi,alt],j)=>{return card(ktSrc([ti,qi,alt]),krf()+j,`${j+1} iš ${KTR().items.length}`,"mix",ti)}).join("")}</section>`:`<div class="mbox"><b>Pakartok klaidas</b><span>Suklydai ${wrongIdx.length} ${wrongIdx.length===1?"užduotyje":"užduotyse"}. Išspręsk panašias užduotis dabar – atsakymą pamatysi iškart.</span><button class="btn sm" data-act="ktredo">Pakartoti klaidas (${wrongIdx.length})</button></div>`):(done?`<div class="plan"><b>Be klaidų!</b> Puikus darbas.</div>`:"");
  const acts=`<div class="row ktacts"><button class="btn" data-act="ktnew">↻ Naujas kontrolinis</button><button class="btn ghost" data-act="ktprint" ${KM?`data-v="S1001-2"`:""}>🖨 Spausdinti ${KM?"2 variantą":"kitą variantą"}</button></div>`;
  const cards=kt.items.map((x,j)=>card(ktSrc(x),keys[j],`${j+1} iš ${keys.length}`,"kt",x[0],!done)).join("");
  if(!done)return`<h2>${KTT()}</h2>${top}${cards}<div class="foot"><div class="row"><button class="btn" data-act="ktend">Baigti kontrolinį</button></div></div>`;
  const rk=KTR()?KTR().items.map((_,j)=>krf()+j):[],rs=stat(rk),rdone=rk.length&&rs.d===rs.n;
  const rend=KTR()?`<div class="ktend ${rdone?"ok":""}">${rdone?`<b>Klaidas pakartojai!</b> Teisingai ${rs.k} iš ${rs.n}. Dabar gali bandyti naują kontrolinį.`:`<b>Atsakyta ${rs.d} iš ${rs.n}.</b> Kai baigsi, gali bandyti naują kontrolinį.`}${acts}<div class="row"><button class="btn ghost sm" data-act="totop">↑ Į rezultatus</button></div></div>`:"";
  return`<h2>${KTT()}</h2>${top}${acts}${trend}${redo}${rend}<details class="ktall" ${KTR()?"":"open"}><summary>Visos kontrolinio užduotys su atsakymais (${keys.length})</summary>${cards}${KTR()?"":`<div class="foot">${acts}</div>`}</details>`}
function ktStart(n){if(KM)delete S.ksr;else delete S.ktr;Object.keys(S.a).forEach(k=>(k.startsWith(kpf())||k.startsWith(krf()))&&delete S.a[k]);Object.keys(S.t).forEach(k=>k.startsWith(krf())&&delete S.t[k]);Object.keys(S.t).forEach(k=>k.startsWith(kpf())&&delete S.t[k]);
  const seed=1000+Math.floor(Math.random()*9000);const N=n||KTn(),o={seed,n:N,t0:Date.now(),done:false,items:KM?U.pickHard(D,seed,"r").slice(0,N):U.pickTest(D,seed,N),hist:(KT()&&KT().hist)||[]};if(KM)S.ks=o;else S.kt=o;save()}
function ktRedo(){const kt=KT(),keys=ktKeys();const r={items:kt.items.map((x,j)=>[x[0],x[1],KM?(x[2]?0:1):1,j]).filter(x=>!(S.a[keys[x[3]]]&&S.a[keys[x[3]]].ok)).map(x=>[x[0],x[1],x[2]])};if(KM)S.ksr=r;else S.ktr=r;Object.keys(S.a).forEach(k=>k.startsWith(krf())&&delete S.a[k]);save()}
const dgElig=t=>t.q.filter(q=>AUTO.includes(kind(q.alt||q))).length;const dgN=()=>D.topics.reduce((a,t)=>a+Math.min(2,dgElig(t)),0);const klaus=n=>n%10===1&&n%100!==11?"klausimas":n%10>=2&&n%10<=9&&!(n%100>=11&&n%100<=19)?"klausimai":"klausimų";
const dgKeys=()=>(S.dg&&S.dg.items||[]).map((_,j)=>"dg-"+j);
function dgStart(){const items=[];D.topics.forEach((t,ti)=>{const c=shuf(t.q.map((q,qi)=>[q,qi]).filter(([q])=>AUTO.includes(kind(q.alt||q))),Date.now()+"-"+ti).map(x=>x[0][1]).slice(0,2);c.forEach(qi=>items.push([ti,qi]))});
  Object.keys(S.a).forEach(k=>k.startsWith("dg-")&&delete S.a[k]);Object.keys(S.t).forEach(k=>k.startsWith("dg-")&&delete S.t[k]);S.dg={items,done:false,d:new Date().toLocaleDateString("lt-LT")};save()}
function diag(){const dg=S.dg;
  if(!dg)return`<h2>Ką jau moku?</h2><div class="plan">Atsakyk į ${dgN()} ${klaus(dgN())==="klausimas"?"klausimą":klaus(dgN())==="klausimai"?"klausimus":"klausimų"} iš visų temų. Tai ne kontrolinis ir pažymio nebus. Atsakymus pamatysi pabaigoje, o programėlė parodys, nuo kurių temų verta pradėti.</div><button class="btn" data-act="dgstart">Pradėti</button>`;
  const keys=dgKeys(),done=dg.done;const q=(ti,qi)=>{const x=D.topics[ti].q[qi];return x.alt&&AUTO.includes(kind(x.alt))?x.alt:x};
  let res="";
  if(done){const per=D.topics.map((t,ti)=>{const js=dg.items.map((x,j)=>x[0]===ti?j:-1).filter(j=>j>=0);const k=js.filter(j=>S.a[keys[j]]&&S.a[keys[j]].ok).length;return{t,ti,k,n:js.length}}).filter(x=>x.n);
    const weak=per.filter(x=>x.k<x.n).sort((a,b)=>a.k/a.n-b.k/b.n),good=per.filter(x=>x.k===x.n);
    const tot=per.reduce((x,y)=>x+y.k,0),all=per.reduce((x,y)=>x+y.n,0);
    res=`<div class="dgsum"><span class="dgbig">${tot} iš ${all}</span><div><b>Teisingai atsakyta ${tot} iš ${all} ${klaus(all)==="klausimas"?"klausimo":"klausimų"}.</b><br>${weak.length?"Žemiau – tavo klaidos su teisingais atsakymais. Pradėk mokytis nuo temų, kuriose suklydai.":"Puiku – visas temas jau moki! Pasitikrink bandomuoju kontroliniu."}<br><small>Patikrinta ${esc(dg.d)}</small></div></div>
    <div class="scroll"><table class="rt"><tr><th>Tema</th><th>Teisingai</th><th></th></tr>${[...weak,...good].map(x=>`<tr><td><a href="#${x.t.id}">${esc(x.t.n)}</a></td><td>${x.k} iš ${x.n}</td><td>${x.k===x.n?"✓ moki":x.k===0?"mokykis pirmiausia":"pakartok"}</td></tr>`).join("")}</table></div>
    <div class="row"><button class="btn ghost sm" data-act="dgstart">Pasitikrinti dar kartą</button></div>`}
  const dgAns=t=>{const k=kind(t);return k==="ch"?(t.a==="nieko"?"nieko nerašome":t.a):k==="tf"?(t.a?"taip":"ne"):k==="in"?t.a[0]:k==="cj"?t.cj.map(r=>r[0].split(",")[0].toLowerCase()+" "+r[1][0]).join(", "):k==="fr"?(t.a[1]?"{"+U.frStr(t.a)+"}":U.frStr(t.a))+(t.u?" "+t.u:""):String(t.a)};
  const naCard=(t,num,ti)=>{const k=kind(t);let fig="";if(k==="mp"){const M=window.MAPS||{};fig=`<div class="fig fmap mpmap">${(M[t.map+"_nn"]||M[t.map]||"").replace(/<g class="mk" data-v="(\d+)">/g,(m,v)=>`<g class="mk ${v===String(t.a)?"right":""}" data-v="${v}">`)}</div>`}else if(t.fig&&!t.fig.map)fig=U.figHtml(t.fig);
    const[fb,w]=dedup(dotEnd("Teisingai: "+dgAns(t)),t.w||"");
    return`<div class="q bad dgna"><div class="qn"><span class="badge">${num}</span></div>${t.s&&t.q?`<div class="qi">${F(t.q)}</div>`:""}<div class="qs">${hiQ(F(t.s||t.q).replace(/(^|[^_])_(?!_)/,"$1___"))}</div>${fig}<p class="fb"><b>Neatsakei.</b> ${F(fb)} ${F(w)}</p>${refHtml(t,ti)}</div>`};
  const cardsOf=js=>js.map(j=>{const[ti,qi]=dg.items[j],t=q(ti,qi),num=`${j+1} iš ${keys.length} · ${D.topics[ti].s||D.topics[ti].n}`;return done&&!S.a[keys[j]]?naCard(t,num,ti):card(t,keys[j],num,"dg",ti,!done)}).join("");
  if(done){const wrong=dg.items.map((_,j)=>j).filter(j=>!(S.a[keys[j]]&&S.a[keys[j]].ok)),right=dg.items.map((_,j)=>j).filter(j=>S.a[keys[j]]&&S.a[keys[j]].ok);
    return`<h2>Ką jau moku?</h2>${res}${wrong.length?`<h3 class="dgerr">Tavo klaidos (${wrong.length})</h3>${cardsOf(wrong)}`:""}${right.length?`<details class="ktall"><summary>Teisingai atsakyti klausimai (${right.length})</summary>${cardsOf(right)}</details>`:""}<div class="row"><button class="btn" data-act="dgstart">Pasitikrinti dar kartą</button></div>`}
  return`<h2>Ką jau moku?</h2><div class="ktbar"><span>Atsakyta <b>${keys.filter(k=>S.a[k]).length}</b> iš ${keys.length}</span><button class="btn sm" data-act="dgend">Baigti</button></div>${cardsOf(dg.items.map((_,j)=>j))}<div class="foot"><div class="row"><button class="btn" data-act="dgend">Baigti ir pamatyti rezultatą</button></div></div>`}
function ktEnd(){kbRestore();const kt=KT();kt.done=true;kt.t1=Date.now();const n=ktKeys().length,P=Math.round(ktPts()*10)/10;kt.hist.push({d:new Date().toLocaleDateString("lt-LT"),k:P,n,g:grade(P,n),sec:Math.round((kt.t1-kt.t0)/1e3)});if(!KM){const mo=month();S.mo[mo]=S.mo[mo]||{n:0,f:0,kt:[]};S.mo[mo].kt.push(grade(P,n))}save()}

function paper(){const dn=D.paper.filter((_,i)=>S.p[i]).length;
  return`<div class="row"><h2>Ant lapo</h2><button class="btn ghost sm" data-act="print">Spausdinti užduotis</button></div>
  <div class="plan"><b>Pasiimk popieriaus lapą ir rašiklį.</b> Šias užduotis atlik tik ant lapo – ekrane nieko nerašyk. Kai baigsi, pažymėk varnelę ir paduok lapą tėvams patikrinti. Atlikta: ${dn} iš ${D.paper.length}.</div>
  ${D.paper.map((x,i)=>`<section class="pp"><span class="tag">Ant lapo ${i+1}</span><h3>${F(x.t)}</h3><div class="d">${fmt(x.d)}</div><label><input type="checkbox" data-p="${i}" ${S.p[i]?"checked":""}> Atlikau ant lapo</label></section>`).join("")}`}
function notes(){return`<h2>Mano užrašai</h2><p>Tai bendras sąsiuvinis visoms užduotims: tą patį tekstą matai ir po kiekviena užduotimi. Rašyk, ką nori įsiminti, ko nesupratai ar ką paklausti mokytojos.</p><textarea class="ta paper big" data-note placeholder="Rašyk čia...">${esc(NOTES)}</textarea><div class="row" style="margin-top:10px"><button class="btn ghost sm" data-act="copynotes">Kopijuoti užrašus</button></div>`}

function summary(){
  const keys=D.topics.flatMap(topicKeys),s=stat(keys),pd=D.paper.filter((_,i)=>S.p[i]).length,hs=stat(D.topics.flatMap(hardKeys));
  const wrong=keys.filter(x=>S.f[x]===false).map(x=>{const t=keyTask(x),tp=D.topics[keyTI(x)[0]];const tx=U.plain(t.s||t.q||"").replace(/\s+/g," ");return`${tp.s||tp.n}: ${tx.length>70?tx.slice(0,70)+"…":tx}`});
  const due=dueKeys().filter(k=>!S.a["rv-"+k]).length,kh=(S.kt&&S.kt.hist)||[];
  return{title:D.title,grade:GR,n:s.n,done:s.d,first:s.f,now:s.k,g1:grade(s.f,s.n),g2:grade(s.k,s.n),paper:pd,paperN:D.paper.length,hard:hs.k,hardN:hs.n,due,wrong,kt:kh.slice(-3),advice:advice().map(a=>`${a.n} (${a.w})`),mo:Object.fromEntries(Object.entries(S.mo).sort().slice(-6)),badges:badges().filter(b=>b[2]).map(b=>b[0]),topics:D.topics.map(t=>{const x=stat(topicKeys(t));return{n:t.n,d:x.d,f:x.f,k:x.k,all:x.n}}),when:new Date().toLocaleDateString("lt-LT"),last:Date.now(),...(D.levels?(()=>{const x=lvSubject();return{lvl:lvName(x),lvi:x.lv}})():{})};
}
function reportText(r){return`${r.title} – ataskaita (${r.when})\nAtlikta: ${r.done} iš ${r.n} užduočių.\nIš pirmo karto teisingai: ${r.first} (${r.n?Math.round(r.first/r.n*100):0} %). ${r.lvl?`Pasiekimų lygis (orientacinis): ${r.lvl}.`:`Įvertinimas: ${r.g1} iš 10${r.done<r.n?" (preliminarus)":""}.`}\nPo taisymo teisingai: ${r.now}${r.lvl?"":` (${r.g2} iš 10)`}.\n`+(r.kt.length?`Bandomieji kontroliniai: ${r.kt.map(h=>r.lvl?(h.n?Math.round(h.k/h.n*100):0)+" %":h.g+"/10").join(", ")}.\n`:"")+`Sudėtingesnės užduotys: ${r.hard} iš ${r.hardN}.\nUžduotys ant lapo: ${r.paper} iš ${r.paperN} (tikrina tėvai).\n`+r.topics.map(t=>`• ${t.n}: ${t.f} iš ${t.all} iš pirmo karto`).join("\n")+(r.advice.length?`\nPatarimas – pakartoti: ${r.advice.join(", ")}.`:"")+(r.badges.length?`\nŽenkliukai: ${r.badges.join(", ")}.`:"")+(r.wrong.length?`\nKur suklysta iš pirmo karto:\n`+r.wrong.slice(0,15).map(x=>"– "+x).join("\n")+(r.wrong.length>15?`\n...ir dar ${r.wrong.length-15}.`:""):"")}
const monthName=m=>{const[y,mm]=m.split("-");return["Sausis","Vasaris","Kovas","Balandis","Gegužė","Birželis","Liepa","Rugpjūtis","Rugsėjis","Spalis","Lapkritis","Gruodis"][+mm-1]+" "+y};
function report(){const r=summary(),all=r.done===r.n;
  return`<h2>Ataskaita</h2>
  ${D.levels?lvBox(lvSubject(),"Pasiekimų lygis (orientacinis)")+`<p>Atlikta ${r.done} iš ${r.n} užduočių. Iš pirmo karto teisingai: ${r.first}. Po taisymo: ${r.now}. Sudėtingesnės: ${r.hard} iš ${r.hardN}. Ant lapo: ${r.paper} iš ${r.paperN}.</p>`:""}
  ${D.levels?"":`<div class="rep"><div class="big-grade"><span>${r.g1}</span><small>iš 10</small></div><div><b>${all?"Įvertinimas":"Preliminarus įvertinimas"}</b> pagal atsakymus iš pirmo karto.<br>Atlikta ${r.done} iš ${r.n} užduočių. ${all?"":"Įvertinimas bus tikslus, kai atliksi visas."}<br>Po taisymo: ${r.now} teisingai (${r.g2} iš 10).${r.kt.length?`<br>Bandomasis kontrolinis: ${r.kt[r.kt.length-1].g}/10.`:""}<br>Sudėtingesnės: ${r.hard} iš ${r.hardN}. Ant lapo: ${r.paper} iš ${r.paperN}.</div></div>`}
  ${r.advice.length?`<div class="plan"><b>Ką pakartoti:</b> ${advice().map(a=>`<a href="#${a.id}">${esc(a.n)}</a> – ${a.w} ${klaid(a.w)}`).join("; ")}.</div>`:""}
  <div class="scroll"><table class="rt"><tr><th>Tema</th><th>Atlikta</th><th>Iš pirmo karto</th><th>Po taisymo</th></tr>${r.topics.map(t=>`<tr><td>${esc(t.n)}</td><td>${t.d}/${t.all}</td><td>${t.f}</td><td>${t.k}</td></tr>`).join("")}</table></div>
  ${r.wrong.length?`<h3>Kur suklysta iš pirmo karto</h3><ul class="wl">${r.wrong.map(x=>`<li>${esc(x)}</li>`).join("")}</ul>`:""}
  ${challenge()}
  ${Object.keys(S.mo).length?`<h3>Mėnesių apžvalga</h3><div class="scroll"><table class="rt"><tr><th>Mėnuo</th><th>Užduočių</th><th>Iš pirmo karto</th><th>Bandomieji</th></tr>${Object.entries(S.mo).sort().slice(-6).map(([m,o])=>`<tr><td>${esc(monthName(m))}</td><td>${o.n}</td><td>${o.n?Math.round(o.f/o.n*100)+" %":"–"}</td><td>${o.kt&&o.kt.length?o.kt.join(", "):"–"}</td></tr>`).join("")}</table></div>`:""}
  <p><a class="btn ghost sm" href="#zenkliukai">Mano kelias ir ženkliukai →</a></p>
  <h3>Parodyk mamai ar tėčiui</h3>
  <p>Mama ar tėtis savo telefono kamera nuskenuoja šį kodą – ir pamato tavo rezultatus. Vardų ir kitų asmens duomenų kode nėra.</p>
  <div class="qrbox">${U.qrSvg(U.reportLink(),4)}</div>
  <div class="share"><button class="btn" data-act="share">Siųsti nuorodą</button><button class="btn ghost" data-act="copyrep">Kopijuoti tekstą</button></div><p class="hint" id="rh" hidden></p>
  <p class="tip">„Siųsti“ atidaro telefono siuntimo langą – pasirinksi, kur siųsti. Svetainė pati nieko niekur nesiunčia.</p>
  ${U.mistakesTasks(D,S).length?`<h3>Mano klaidų lapas</h3><p>Atsispausdink panašias užduotis toms, kuriose suklydai (${U.mistakesTasks(D,S).length}). Lape bus ir taisyklės, kurias verta prisiminti.</p><button class="btn ghost" data-act="mistakes">🖨 Spausdinti mano klaidų lapą</button>`:""}
  <h3>Pradėti iš naujo</h3><p class="tip">Ištrins šio dalyko atsakymus, įvertinimus ir bandomuosius kontrolinius šiame įrenginyje. Užrašai liks.</p><button class="btn ghost" data-act="resetall">Pradėti visą dalyką iš naujo</button>
  <details class="ans"><summary>Kaip skaičiuojamas įvertinimas</summary><p>Įvertinimas = teisingų atsakymų iš pirmo karto dalis × 10, suapvalinta. Pvz., 45 iš 50 = 9. Analogiškos užduotys, taisymai, kartojimas, sudėtingesnės užduotys ir mišrus testas į įvertinimą neįskaičiuojami. Bandomasis kontrolinis vertinamas atskirai. Užduotis ant lapo tikrina tėvai.</p></details>`}


/* Kortelės: priekis → apversk → „Moku“ / „Dar mokysiuos“. Nemokamos grįžta į kaladės galą. */
function fcDeck(onlyNew){const n=D.cards.length,idx=[...Array(n).keys()].filter(i=>!onlyNew||!S.fc[i]);S.fq={q:shuf(idx,Date.now()+"").map(x=>x[0]),flip:false,rev:!!(S.fq&&S.fq.rev)};save()}
function korteles(){const C=D.cards,n=C.length,known=C.filter((_,i)=>S.fc[i]).length;if(!S.fq)fcDeck(true);const Q=S.fq,i=Q.q[0];
  const head=`<h2>Kortelės</h2><p>Pažiūrėk į kortelę ir pabandyk prisiminti atsakymą. Tada apversk ir pasitikrink. Jei mokėjai – spausk „Moku“, jei ne – kortelė dar sugrįš.</p><div class="fcm"><span>Moki <b>${known}</b> iš ${n}</span><div class="bar big"><i style="width:${n?known/n*100:0}%"></i></div></div>`;
  const ctl=`<div class="opts fcopt"><button class="btn ghost sm" data-act="fcrev">${Q.rev?"↺ Rodyti klausimą pirma":"↺ Rodyti atsakymą pirma"}</button><button class="btn ghost sm" data-act="fcall">Maišyti visas iš naujo</button><button class="btn ghost sm" data-act="fcreset">↺ Pradėti iš naujo (Moki – nuo 0)</button></div>`;
  if(i===undefined){const left=n-known;return head+`<div class="fcdone"><b>${left?"Kaladė baigta!":"Puiku! Moki visas korteles!"}</b><p>${left?`Dar mokysiesi: ${left} ${left===1?"kortelė":left<10?"kortelės":"kortelių"}.`:"Prieš kontrolinį peržiūrėk jas dar kartą."}</p><div class="opts">${left?`<button class="btn" data-act="fcnew">Kartoti nemokamas (${left})</button>`:""}<button class="btn ghost" data-act="fcall">Peržiūrėti visas</button></div></div>`+ctl}
  const [a,b]=C[i],fr=Q.rev?b:a,bk=Q.rev?a:b,fl=!!Q.flip;
  return head+`<div class="fc3 ${fl?"open":""}" style="--fc:${tcol(i)}"><button type="button" class="fci" data-act="fcflip" aria-label="${fl?"Apversti kortelę atgal":"Apversti kortelę"}"><div class="fcs fcf" aria-hidden="${fl}"><small class="fcn">${Q.rev?"Atsakymas":"Klausimas"} · liko ${Q.q.length}</small><div class="fct">${F(fr)}</div><span class="fch">Paliesk kortelę – ji apsivers ↻</span></div><div class="fcs fcb" aria-hidden="${!fl}"><small class="fcn">${Q.rev?"Klausimas":"Atsakymas"}</small><div class="fct">${F(bk)}</div><span class="fch">Paliesk – vėl matysi priekį</span></div></button></div>${fcBtns(fl,fcSp(fr,Q.rev?1:0)+(fl?fcSp(bk,Q.rev?0:1):""))}${Q.q.length>1?`<div class="fcnav"><button class="btn ghost sm" data-act="fcprev" aria-label="Ankstesnė kortelė">‹</button><span>Perbrauk kortelę į šoną – kaip nuotrauką</span><button class="btn ghost sm" data-act="fcnext" aria-label="Kita kortelė">›</button></div>`:""}`+ctl}
/* Kopimas į viršūnę: 10 klausimų – pirmiausia iš klaidų ir dar nespręstų užduočių. Kiekvienas teisingas atsakymas – žingsnis aukštyn. */
const KL_N=10,KLP=[[34,186],[96,176],[150,164],[112,146],[66,128],[118,110],[176,98],[226,84],[204,66],[172,50],[180,28]];
function klStart(){const items=[];D.topics.forEach((t,ti)=>t.q.forEach((q,qi)=>{if(AUTO.includes(kind(q))){const k=t.id+"-"+(q.kid??qi),a=S.a[k];items.push({ti,qi,w:(S.w&&S.w[k])||(a&&!a.ok)?3:a?1:2})}}));
  const sh=shuf(items,Date.now()+"kl").map(x=>x[0]).sort((a,b)=>b.w-a.w),per={},pick=[];
  for(const x of sh){if(pick.length>=KL_N)break;if((per[x.ti]||0)>=Math.max(3,Math.ceil(KL_N/D.topics.length)))continue;per[x.ti]=(per[x.ti]||0)+1;pick.push([x.ti,x.qi])}
  Object.keys(S.a).forEach(k=>k.startsWith("kl-")&&delete S.a[k]);Object.keys(S.t).forEach(k=>k.startsWith("kl-")&&delete S.t[k]);
  S.kl={q:shuf(pick,Date.now()+"o").map(x=>x[0]),pos:0,best:(S.kl&&S.kl.best)||0};save()}
function klValid(K){try{return!!K&&Array.isArray(K.q)&&K.q.length>0&&K.q.every(x=>Array.isArray(x)&&D.topics[x[0]]&&D.topics[x[0]].q[x[1]])&&Number.isInteger(K.pos)}catch(e){return false}}
function klRes(j){const[ti,qi]=S.kl.q[j],t=D.topics[ti].q[qi],a=S.a["kl-"+j];if(!a)return null;if(a.ok)return"ok";if(!t.alt)return"no";const b=S.a["kl-"+j+"-alt"];return!b?"pend":b.ok?"alt":"no"}
function klSvg(res,up,end){const pts=KLP,N=res.length,c=pts[Math.min(up,pts.length-1)];
  const dots=pts.slice(1).map((p,i)=>{const r=res[i]===undefined?null:res[i];return`<circle cx="${p[0]}" cy="${p[1]}" r="6" class="${i<up?"kld-ok":r==="no"?"kld-no":"kld"}"/>`}).join("");
  return`<svg class="klsvg" viewBox="0 0 360 210" role="img" aria-label="Kalnas: užkopta ${up} iš ${N} žingsnių">
  <rect x="0" y="0" width="360" height="210" rx="16" class="kls"/>
  <circle cx="306" cy="42" r="18" class="klsun"/>
  <polygon points="190,206 286,78 360,170 360,206" class="klm2"/>
  <polygon points="0,206 180,16 330,206" class="klm"/>
  <polygon points="180,16 152,46 166,42 178,52 192,42 206,48" class="klsnow"/>
  <polyline points="${pts.map(p=>p.join(",")).join(" ")}" class="klpath"/>
  ${dots}
  <g class="klflag ${up>=N?"won":""}"><line x1="180" y1="28" x2="180" y2="2" /><polygon points="180,2 200,8 180,14"/></g>
  <g transform="translate(${c[0]},${c[1]})" class="klme"><circle r="10"/><text y="4.5" text-anchor="middle" font-size="12" font-weight="900">${up}</text></g>
  </svg>`}
function kalnas(){if(!klValid(S.kl))klStart();const K=S.kl,N=K.q.length,res=K.q.map((_,j)=>klRes(j)),up=res.filter(r=>r==="ok"||r==="alt").length,alts=res.filter(r=>r==="alt").length,end=K.pos>=N;
  if(end&&up>(K.best||0)){K.best=up;save()}
  const head=`<h2>Kopimas į viršūnę</h2><p>${N} klausimų iš visų temų – pirmiausia tie, kuriuose anksčiau klydai arba kurių dar nesprendei. Kiekvienas teisingas atsakymas – žingsnis aukštyn. Jei suklysi, gausi panašų klausimą – atsakyk į jį teisingai ir vis tiek pakilsi.</p>${klSvg(res,up,end)}<div class="pgbar"><span>Užkopta: <b>${up}</b> iš ${N}</span>${K.best?`<span>Geriausias: ${K.best} iš ${N}</span>`:""}</div>`;
  if(end){const miss=K.q.filter((_,j)=>res[j]==="no").map(([ti])=>ti),tops=[...new Set(miss)].map(ti=>D.topics[ti]);
    return head+`<div class="ktend ${up===N?"ok":""}"><b>${up===N?(alts?"Viršūnė pasiekta! Klaidas ištaisei.":"Viršūnė pasiekta! Visi atsakymai teisingi."):up>=N-2?"Beveik viršūnėje! Liko visai nedaug.":"Gera pradžia – kopk dar kartą!"}</b>${tops.length?`<span>Pakartok: ${tops.map(t=>`<a href="#${t.id}">${esc(t.s||t.n)}</a>`).join(", ")}.</span>`:""}<div class="row"><button class="btn" data-act="klnew">↻ Kopti dar kartą</button></div></div>`}
  const[ti,qi]=K.q[K.pos],r=res[K.pos];
  return head+card(D.topics[ti].q[qi],"kl-"+K.pos,`${K.pos+1} iš ${N} · ${D.topics[ti].s||D.topics[ti].n}`,"kl",ti)+
   (r&&r!=="pend"?`<div class="row"><button class="btn" data-act="klnext">${K.pos+1<N?(r==="no"?"Toliau →":"Kopti aukštyn ↑"):"Baigti"}</button></div>`:"")+`<div class="row"><button class="btn ghost sm" data-act="klnew">↻ Pradėti iš naujo</button></div>`}
/* Rask porą: atminties žaidimas */
const pgFace=x=>typeof x==="string"?`<span>${F(x)}</span>`:U.figHtml(x);
const pgSig=()=>D.pairs.p.length+"/"+JSON.stringify(D.pairs.p).length;
function pgValid(G){const P=D.pairs.p;try{return!!G&&G.sig===pgSig()&&Array.isArray(G.c)&&Array.isArray(G.got)&&typeof G.m==="number"&&G.c.length>=2&&G.c.length%2===0&&G.c.every(x=>Array.isArray(x)&&Number.isInteger(x[0])&&x[0]>=0&&x[0]<P.length&&(x[1]===0||x[1]===1))&&G.c.every(([pi])=>G.c.filter(y=>y[0]===pi).length===2)&&G.got.every(pi=>G.c.some(y=>y[0]===pi))}catch(e){return false}}
function pgStart(){const P=D.pairs.p,np=Math.min(6,P.length),seen=new Set(),pick=[];for(const i of shuf(P.map((_,i)=>i),Date.now()+"").map(x=>x[0])){if(pick.length>=np)break;const k=P[i].map(x=>typeof x==="string"?x:JSON.stringify(x));if(k.some(x=>seen.has(x)))continue;if((D.pairs.nx||[]).some(([u,v])=>(P[i][0]===u&&pick.some(j=>P[j][0]===v))||(P[i][0]===v&&pick.some(j=>P[j][0]===u))))continue;k.forEach(x=>seen.add(x));pick.push(i)}const c=shuf(pick.flatMap(pi=>[[pi,0],[pi,1]]),Date.now()+"c").map(x=>x[0]);clearTimeout(PGT);PGO=[];S.pg={c,got:[],m:0,sig:pgSig(),best:(S.pg&&typeof S.pg.best==="number"&&S.pg.sig===pgSig()&&S.pg.best)||0};save()}
/* Atverstos kortelės laikomos tik atmintyje (PGO) – nieko neužrakiname: jei dvi atverstos ne pora ir vaikas paliečia kitą, jos iškart užsiverčia. */
let PGO=[],PGT=null,PGNEW=-1;
function poros(){if(!pgValid(S.pg))pgStart();const G=S.pg,P=D.pairs.p,np=G.c.length/2,win=G.got.length===np,miss=PGO.length===2;
  const ej=n=>n%10===1&&n%100!==11?"ėjimą":n%10>=2&&n%10<=9&&!(n%100>=11&&n%100<=19)?"ėjimus":"ėjimų";
  return`<h2>Rask porą</h2><p>Atversk dvi korteles. ${esc(D.pairs.how||"Jei kortelės sudaro porą – pora tavo!")} Jei atversi ne porą – kortelės liks atverstos, kol paliesi trečią kortelę. Tada jos užsivers, todėl įsimink, kur kas buvo.</p><p class="tip">${esc(D.pairs.src||"")}</p>
  <div class="pgbar"><span>Rasta porų: <b>${G.got.length}</b> iš ${np}</span><span>Ėjimų: <b>${G.m}</b></span>${G.best?`<span>Geriausias: ${G.best}</span>`:""}</div>
  ${win?`<div class="ktend ok"><b>Radai visas poras per ${G.m} ${ej(G.m)}!</b>${G.best===G.m?" Tai tavo geriausias rezultatas!":""}</div>`:miss?`<p class="pgmsg" role="status">Ne pora – paliesk kitą kortelę.</p>`:`<p class="pgmsg" role="status">&nbsp;</p>`}
  <div class="pgg">${G.c.map(([pi,sd],i)=>{const got=G.got.includes(pi),open=PGO.includes(i),up=got||open;return`<button type="button" class="pgc ${up?"up":"back"} ${i===PGNEW&&up?"flip":""} ${got?"got":""} ${open&&!got?(miss?"open miss":"open"):""}" data-act="pgt" data-v="${i}" ${got?'aria-disabled="true"':""} aria-label="${up?esc(U.plain(typeof P[pi][sd]==="string"?P[pi][sd]:"paveikslėlis")):"Kortelė "+(i+1)+", užversta"}">${up?pgFace(P[pi][sd]):'<span aria-hidden="true">?</span>'}</button>`}).join("")}</div>
  <div class="row"><button class="btn ${win?"":"ghost"}" data-act="pgnew">↻ ${win?"Žaisti dar kartą":"Išdalinti iš naujo"}</button></div>`}
function pgTap(i){const G=S.pg;if(!pgValid(G)){pgStart();rer();return}if(!G.c[i]||G.got.includes(G.c[i][0])||PGO.includes(i))return;
  if(PGO.length>=2){clearTimeout(PGT);PGO=[]}
  PGO.push(i);PGNEW=i;
  if(PGO.length===2){G.m++;const[a,b]=PGO;
    if(G.c[a][0]===G.c[b][0]){G.got.push(G.c[a][0]);PGO=[];tone(true);if(G.got.length===G.c.length/2&&(!G.best||G.m<G.best))G.best=G.m}
    else{clearTimeout(PGT)}
    save()}
  rer()}
/* Laiko juosta */
function tlLine(){const T=D.timeline;return`<ol class="tline">${T.c.map((c,ci)=>`<li class="tcen"><b>${esc(c[0])}</b> <small>${esc(c[1])}</small></li>${T.ev.filter(e=>e[2]===ci).sort((a,b)=>a[1]-b[1]).map(e=>`<li class="tev"><span class="ty">${e[1]}</span><span>${esc(e[0])}</span></li>`).join("")}`).join("")}</ol>`}
function laikas(){const T=D.timeline;if(!S.tlg||!S.tlg.res)S.tlg={pl:{},sel:null,res:{}};const L=S.tlg,ev=T.ev,left=ev.map((e,i)=>i).filter(i=>L.pl[i]===undefined),all=!left.length,nres=Object.keys(L.res).length,okN=ev.filter((e,i)=>L.res[i]===true).length,checked=all&&nres===ev.length;
  const chip=i=>{const r=L.res[i],st=r===undefined?"":r?"right":"wrong";return`<button class="tlc ${st} ${L.sel===i?"sel":""}" data-act="${L.pl[i]===undefined?"tlsel":"tlrm"}" data-v="${i}" ${r===true?"disabled":""}>${r===undefined?"":r?"✓ ":"✗ "}${esc(ev[i][0])}${r===true?` <small>${ev[i][1]} m.</small>`:""}</button>`};
  return`<h2>Laiko juosta</h2><p>Kuriame amžiuje įvyko? Paliesk įvykį, tada – amžių, į kurį jį dedi. Suklydai? Paliesk padėtą įvykį – jis grįš atgal.</p><p class="tip">Prisimink: ${T.c.map(c=>`${esc(c[0])} – ${esc(c[1])}`).join("; ").replace(/\.$/,"")}.</p>
  ${left.length?`<div class="tlchips">${left.map(chip).join("")}</div>`:""}
  <div class="tlcols">${T.c.map((c,ci)=>`<div class="tlcol"><button class="btn ${L.sel!==null?"":"ghost"} sm tlput" data-act="tlput" data-v="${ci}" ${L.sel===null?"disabled":""}><b>${esc(c[0])}</b>&nbsp;<small>${esc(c[1])}</small>${L.sel!==null?" – dėk čia":""}</button><div class="tlin">${ev.map((e,i)=>i).filter(i=>L.pl[i]===ci).map(chip).join("")||'<span class="tip">tuščia</span>'}</div></div>`).join("")}</div>
  ${checked?`<p class="fb ${okN===ev.length?"":"no"}"><b>${okN===ev.length?"Teisingai!":"Ne."}</b> ${okN===ev.length?"Visi įvykiai savo vietose.":`Teisingai ${okN} iš ${ev.length}. Raudonus įvykius paliesk – jie grįš atgal. Padėk juos į kitą amžių ir vėl spausk „Tikrinti“.`}</p>`:""}
  <div class="row">${all&&!checked?`<button class="btn" data-act="tlchk">Tikrinti</button>`:""}<button class="btn ghost sm" data-act="tlnew">↺ Iš naujo</button></div>
  ${checked&&okN===ev.length?`<h3>Tavo laiko juosta</h3>${tlLine()}`:`<details class="rule"><summary>Pasižiūrėk laiko juostą (pasimokyti)</summary>${tlLine()}</details>`}`}
function fcMove(dir,el){const Q=S.fq;if(!Q||Q.q.length<2){if(el)el.style.transform="";return}if(dir>0)Q.q.push(Q.q.shift());else Q.q.unshift(Q.q.pop());Q.flip=false;save();
  const go=()=>{rer();const n=app.querySelector(".fc3");if(n)n.classList.add(dir>0?"inr":"inl")};
  if(el&&!matchMedia("(prefers-reduced-motion: reduce)").matches){el.style.transition="transform .2s ease-in,opacity .2s";el.style.transform=`translateX(${dir>0?-110:110}%) rotate(${dir>0?-7:7}deg)`;el.style.opacity="0";setTimeout(go,190)}else go()}
let SW=null,SKIPCLICK=0;
/* Temos: perbraukus ekraną į šoną – kita (ar ankstesnė) tema, kaip kortelės. */
let TS=null;
app.addEventListener("touchstart",e=>{TS=null;if(e.touches.length!==1)return;const h=location.hash.slice(1).split("~")[0];if(!D.topics.some(t=>t.id===h))return;
  if(e.target.closest("input,textarea,select,.scroll,table,.fig,.fmap,.chips,.seg,.toks,.cw,.tl,.seq,.fc3,.mlist,.kp,svg,.bins,.opts,.tfrow,.opt,.frin,.inrow,button,.pad,canvas,.msel"))return;const p=e.touches[0];TS={x:p.clientX,y:p.clientY,t:Date.now(),h}},{passive:true});
app.addEventListener("touchend",e=>{const s0=TS;TS=null;if(!s0)return;const p=e.changedTouches[0],dx=p.clientX-s0.x,dy=p.clientY-s0.y;
  if(Date.now()-s0.t>700||Math.abs(dx)<90||Math.abs(dy)>Math.abs(dx)*.45)return;const i=D.topics.findIndex(t=>t.id===s0.h),n=dx<0?nextOf(s0.h):(i>0?D.topics[i-1].id:null);
  if(i<0||!n)return;SKIPCLICK=Date.now();location.hash=n},{passive:true});
app.addEventListener("pointerdown",e=>{const c=e.target.closest(".fci");if(!c||e.button>0)return;SW={x:e.clientX,y:e.clientY,el:c.closest(".fc3"),dx:0,on:false}});
app.addEventListener("pointermove",e=>{if(!SW)return;const dx=e.clientX-SW.x,dy=e.clientY-SW.y;if(!SW.on){if(Math.abs(dx)>12&&Math.abs(dx)>Math.abs(dy)){SW.on=true;SW.el.classList.add("drag")}else{if(Math.abs(dy)>12)SW=null;return}}SW.dx=dx;SW.el.style.transform=`translateX(${dx}px) rotate(${dx/28}deg)`});
app.addEventListener("pointerup",()=>{if(!SW)return;const s=SW;SW=null;if(!s.on)return;s.el.classList.remove("drag");SKIPCLICK=Date.now();if(Math.abs(s.dx)>70)fcMove(s.dx<0?1:-1,s.el);else s.el.style.transform=""});
app.addEventListener("pointercancel",()=>{if(SW){SW.el.style.transform="";SW.el.classList.remove("drag");SW=null}});
app.addEventListener("keydown",e=>{if(e.target.closest&&e.target.closest(".fci")&&(e.key==="ArrowLeft"||e.key==="ArrowRight")){e.preventDefault();fcMove(e.key==="ArrowRight"?1:-1,app.querySelector(".fc3"))}});
function fcBtns(fl,sp){return`<div class="opts fcbtn">${sp?`<span class="fcsay">${sp}</span>`:""}${fl?`<p class="fcq">Ar žinojai atsakymą? Pasirink pats:</p><button class="btn fcy" data-act="fcyes">✓ Moku</button><button class="btn fcnn" data-act="fcno">↻ Dar mokysiuos</button>`:`<button class="btn" data-act="fcflip">↻ Apversk kortelę</button>`}</div>`}
const fcSp=(x,side)=>(!Array.isArray(D.cardsay)||D.cardsay.includes(side))?spk(x):"";
function zenkliukai(){const B=badges(),ot=B.filter(b=>b[3]!=="topic");
  const st=D.topics.map((t,i)=>{const x=stat(topicKeys(t)),done=x.d===x.n&&x.k===x.n;return{t,i,x,done,gold:done&&x.f/x.n>=.9,pct:x.n?Math.round(x.d/x.n*100):0}});
  const kh=(S.kt&&S.kt.hist)||[],best=kh.length?Math.max(...kh.map(h=>h.n?Math.round(h.k/h.n*100):0)):null,nd=st.filter(x=>x.done).length;
  return`<h2>Mano kelias</h2><p>Kiekviena tema – stotelė kelyje iki kontrolinio. Atlik temos užduotis ir ištaisyk klaidas – stotelė nusidažys, o tu gausi ženkliuką. Jei bent 90 % užduočių iš pirmo karto atsakysi teisingai – ženkliukas bus auksinis ★. Finišas nusidažys, kai bandomajame kontroliniame atsakysi bent 85 % teisingai.</p><p class="pathsum">Įveikta <b>${nd}</b> iš ${st.length} stotelių</p>
  <ol class="path">${st.map(x=>`<li class="st ${x.done?"done":x.x.d?"go":""}" style="--tc:${tcol(x.i)}"><a href="#${x.t.id}"><span class="dot" aria-hidden="true">${x.done?(x.gold?"★":"✓"):x.i+1}</span><span class="stx"><b>${x.i+1}. ${esc(x.t.s||x.t.n)}</b><small>${x.done?`Ženkliukas „${esc(x.t.bn||"Tema įveikta")}“${x.gold?" – auksinis!":""}`:x.x.d===x.x.n?`Ištaisyk klaidas (liko ${x.x.n-x.x.k})`:x.x.d?`Atlikta ${x.pct} % – tęsk!`:"Dar nepradėta"}</small></span></a></li>`).join("")}<li class="st fin ${best!==null&&best>=85?"done":""}"><a href="#kontrolinis"><span class="dot" aria-hidden="true">🏁</span><span class="stx"><b>Bandomasis kontrolinis</b><small>${best===null?"Pabaigoje išbandyk bandomąjį kontrolinį":`Geriausias bandymas: ${best} %`}</small></span></a></li></ol>
  <h3>Papildomi ženkliukai</h3><div class="badges">${ot.map(([n,d,o])=>`<div class="bd ${o?"on":""}"><span class="medal" aria-hidden="true">${o?"★":"☆"}</span><b>${esc(n)}</b><small>${esc(d)}</small></div>`).join("")}</div>`}
function newBadges(){const on=badges().filter(b=>b[2]).map(b=>b[0].replace(/ ★$/,"")+(b[0].endsWith("★")?"*":""));
  if(!S.bd){S.bd=on;save();return}const nw=on.filter(x=>!S.bd.includes(x));if(!nw.length)return;S.bd=[...new Set([...S.bd,...on])];save();
  const html=`<div class="newbd" role="status"><b>🏅 Naujas ženkliukas!</b> <span>${esc(nw.map(x=>x.replace(/\*$/," ★")).join(", "))}</span> <a href="#zenkliukai">Mano kelias</a></div>`;
  const tg=(LASTKEY&&app.querySelector(`[data-key="${LASTKEY}"]`))||app.querySelector(".fcbtn");if(tg)tg.insertAdjacentHTML("afterend",html);else app.insertAdjacentHTML("afterbegin",html)}
/* ===== Matematikos žaidimai (generatoriai – U.MG, core.js) ===== */
const MG=U.MG,MGL={zingsniai:"Žingsnis po žingsnio",picos:"Picerija",tiese:"Skaičių tiesė",svarstykles:"Svarstyklės",greitukai:"Greitai",krepsiai:"Garsų krepšiai",sargas:"Rašybos sargas",traukinys:"Asmenų traukinys",detektyvas:"Laiko detektyvas",kkk:"Kas, kada, kur?",fabrikas:"Daugiskaitos fabrikas",kalve:"Klausimų kalvė",kelias:"Mozės kelias",seka:"Šv. Mišių eiga",sifras:"Šifras",rus:"Abraomas ar Jėzus?",klausyk:"Klausyk ir parašyk",kasas:"Kas aš?",atvirukas:"Pataisyk sveikinimą",klaida:"Klaidų medžioklė",pulsas:"Pulso laboratorija",kur:"Kur yra?",pokalbis:"Sudėliok pokalbį",kunas:"Kūno žemėlapis"};
const mgOn=()=>Array.isArray(D.mg)?D.mg.filter(x=>MGL[x]):[];
const mgS=()=>{S.mg=S.mg&&typeof S.mg==="object"?S.mg:{};return S.mg};
const newSeed=()=>(Date.now()%2147483647)||7;
const frH=(n,d)=>F(MG.fr(n,d)),opH=o=>o==="-"?"−":"+";
const mgHead=(t,txt,i,n,sc)=>`<h2>${esc(t)}</h2><p>${txt}</p><div class="pgbar"><span>Užduotis <b>${Math.min(i+1,n)}</b> iš ${n}</span><span>Teisingai be pagalbos: <b>${sc}</b></span></div>`;
const mgEnd=(sc,n,act)=>`<div class="ktend ${sc===n?"ok":""}"><b>${sc===n?"Puiku! Visos užduotys išspręstos be pagalbos.":sc>=n-1?"Labai gerai!":"Gera pradžia – pabandyk dar kartą!"}</b><span>Be pagalbos: ${sc} iš ${n}.</span><div class="row"><button class="btn" data-mg="${act}">↻ Naujos užduotys</button></div></div>`;
const lygDal=n=>n%10===1&&n%100!==11?"lygią dalį":n%10>=2&&n%10<=9&&!(n%100>10&&n%100<20)?"lygias dalis":"lygių dalių";
let MGFOC=false;
const mgInp=(id,w)=>`<input class="mgi" id="${id}" inputmode="numeric" maxlength="4" autocomplete="off" style="${w?`width:${w}px`:""}" aria-label="Atsakymas">`;
const mgVal=id=>{const e=document.getElementById(id);return e?e.value.trim():""};
const mgNum=id=>{const v=mgVal(id);return/^\d+$/.test(v)?+v:null};
function mgHint(msg,bad,silent){const h=document.getElementById("mgh");if(h){h.innerHTML=msg;h.hidden=false;h.className="mgh "+(bad?"no":"info")}if(!silent)tone(!bad)}
const mgMult=(n,upto)=>{const a=[];for(let k=n;k<=upto;k+=n)a.push(k);return a.join(", ")};

/* 1. Žingsnis po žingsnio */
function mgZ(){const st=mgS();if(!st.z||!Array.isArray(st.z.r))st.z={seed:newSeed(),i:0,step:0,tries:0,sc:0,help:false,shown:[]},st.z.r=MG.stepRound(st.z.seed),save();const Z=st.z,N=Z.r.length;
  const head=mgHead("Žingsnis po žingsnio","Sudėk arba atimk trupmenas po vieną žingsnį. Kiekvienas žingsnis tikrinamas atskirai, o suklydus gausi užuominą.",Z.i,N,Z.sc);
  if(Z.i>=N)return head+mgEnd(Z.sc,N,"znew");
  const t=Z.r[Z.i],o=opH(t.op),A=frH(t.a,t.b),C=frH(t.c,t.d),done=Z.step;
  const ans=t.ans,ansH=F(MG.mixedStr(ans));
  const rows=[
    [`Rask mažiausią bendrąjį vardiklį: <b>MBK(${t.b}, ${t.d})</b> = ${mgInp("z0",70)}`,`Mažiausias bendrasis vardiklis: MBK(${t.b}, ${t.d}) = <b>${t.L}</b>`],
    [`Iš kiek reikia padauginti kiekvienos trupmenos skaitiklį ir vardiklį?<div class="mgr">${A}: dauginsime iš ${mgInp("z1a",60)}</div><div class="mgr">${C}: dauginsime iš ${mgInp("z1b",60)}</div>`,`Papildomi daugikliai: ${A} – dauginame iš <b>${t.k1}</b>, ${C} – iš <b>${t.k2}</b>`],
    [`Subendravardiklink: padaugink kiekvieną skaitiklį iš jo papildomo daugiklio.<div class="mgr">${A} = <span class="mgf">${mgInp("z2a",60)}<i>${t.L}</i></span></div><div class="mgr">${C} = <span class="mgf">${mgInp("z2b",60)}<i>${t.L}</i></span></div>`,`${A} = ${frH(t.n1,t.L)}, ${C} = ${frH(t.n2,t.L)}`],
    [`${t.op==="+"?"Sudėk":"Atimk"} skaitiklius, vardiklis lieka tas pats:<div class="mgr">${frH(t.n1,t.L)} ${o} ${frH(t.n2,t.L)} = <span class="mgf">${mgInp("z3",60)}<i>${t.L}</i></span></div>`,`${frH(t.n1,t.L)} ${o} ${frH(t.n2,t.L)} = ${frH(t.s,t.L)}`],
    [`Užrašyk atsakymą: suprastink ir, jei reikia, išskirk sveikąją dalį. Jei nieko keisti nereikia, perrašyk tą pačią trupmeną.<div class="mgr">${frH(t.s,t.L)} = <span class="frin mgfin"><input class="fw mgi" id="z4w" inputmode="numeric" aria-label="Sveikoji dalis"><span class="ff"><input class="mgi" id="z4n" inputmode="numeric" aria-label="Skaitiklis"><input class="mgi" id="z4d" inputmode="numeric" aria-label="Vardiklis"></span></span></div><p class="tip">Sveikoji dalis – kairėje. Jei jos nėra, kairįjį langelį palik tuščią.</p>`,`Atsakymas: ${frH(t.s,t.L)}${t.s/G(t.s,t.L)!==t.s||t.s>=t.L?` = ${ansH}`:""}`]];
  const body=`<div class="mgcard"><div class="mgprob">${A} ${o} ${C} = ?</div><ol class="mgsteps">${rows.map(([q,a],k)=>k<done?((Z.shown||[]).includes(k)?`<li class="ok shown"><span class="mgsh">Teisingas atsakymas:</span> ${String(a).replace(/^Atsakymas:\s*/,"")}</li>`:`<li class="ok"><span class="mgck">✓</span>${a}</li>`):k===done?`<li class="cur">${q}<div class="row"><button class="btn sm" data-mg="zchk">Tikrinti</button></div><p id="mgh" class="mgh" hidden></p></li>`:`<li class="todo">${["Mažiausias bendrasis vardiklis","Papildomi daugikliai","Subendravardiklinimas","Sudėtis arba atimtis","Atsakymas"][k]}</li>`).join("")}</ol>
  ${done>=5?`<p class="done-msg">${Z.help?"Išspręsta su pagalba – kitą kartą pavyks be pagalbos!":"Puiku! Išspręsta be klaidų."} ${A} ${o} ${C} = ${ansH}</p><div class="row"><button class="btn" data-mg="znext">${Z.i+1<N?"Kita užduotis →":"Baigti"}</button></div>`:""}</div>`;
  return head+body+`<div class="row"><button class="btn ghost sm" data-mg="znew">↻ Naujos užduotys</button></div>`}
const G=MG.G;
function mgZcheck(){const Z=mgS().z,t=Z.r[Z.i],s=Z.step;let ok=false,msg="";
  const fail=(m1,m2)=>{Z.tries++;Z.help=true;save();if(Z.tries>=3){Z.shown=Z.shown||[];Z.shown.push(Z.step);Z.step++;Z.tries=0;MGFOC=true;save();rer();return}mgHint(Z.tries===1?m1:m2,true)};
  if(s===0){const v=mgNum("z0");if(v==null)return mgHint("Įrašyk skaičių.",true);ok=v===t.L;
    if(!ok)return fail(`Ne. MBK – mažiausias skaičius, kuris dalijasi ir iš ${t.b}, ir iš ${t.d}.`,`Ne. ${t.b} kartotiniai: ${mgMult(t.b,t.L)}. ${t.d} kartotiniai: ${mgMult(t.d,t.L)}. Kuris mažiausias yra abiejuose sąrašuose?`)}
  else if(s===1){const a=mgNum("z1a"),b=mgNum("z1b");if(a==null||b==null)return mgHint("Įrašyk abu skaičius.",true);ok=a===t.k1&&b===t.k2;
    if(!ok)return fail(`Ne. Pagalvok: iš kiek padauginus ${t.b} gausi ${t.L}? O ${t.d}?`,`Ne. ${t.L} : ${t.b} = ${t.k1}, o ${t.L} : ${t.d} = ${t.k2}.`)}
  else if(s===2){const a=mgNum("z2a"),b=mgNum("z2b");if(a==null||b==null)return mgHint("Įrašyk abu skaitiklius.",true);ok=a===t.n1&&b===t.n2;
    if(!ok)return fail(`Ne. Skaitiklį padaugink iš to paties skaičiaus kaip ir vardiklį: ${t.a} · ${t.k1} ir ${t.c} · ${t.k2}.`,`Ne. ${t.a} · ${t.k1} = ${t.n1}, ${t.c} · ${t.k2} = ${t.n2}.`)}
  else if(s===3){const a=mgNum("z3");if(a==null)return mgHint("Įrašyk skaitiklį.",true);ok=a===t.s;
    if(!ok)return fail(`Ne. ${t.op==="+"?"Sudėk":"Atimk"} tik skaitiklius: ${t.n1} ${opH(t.op)} ${t.n2}.`,`Ne. ${t.n1} ${opH(t.op)} ${t.n2} = ${t.s}.`)}
  else if(s===4){const w=mgVal("z4w"),n=mgVal("z4n"),d=mgVal("z4d");if(![w,n,d].every(x=>x===""||/^\d+$/.test(x))||(!w&&!n))return mgHint("Įrašyk atsakymą skaičiais.",true);
    if((n===""&&d!=="")||(n!==""&&d===""))return mgHint("Įrašyk ir skaitiklį, ir vardiklį.",true);if(d!==""&&+d===0)return mgHint("Vardiklis negali būti 0.",true);
    const W=+(w||0),N=+(n||0),Dd=+(d||1),val=W*Dd+N;const same=val*t.L===t.s*Dd;
    if(same){const a=t.ans;if(N===a.n&&(a.n===0||Dd===a.d)&&W===a.w){ok=true}
      else if(N>=Dd&&N>0)return mgHint(`Reikšmė teisinga, bet dar išskirk sveikąją dalį: ${N} : ${Dd} = ${Math.floor(N/Dd)} (liekana ${N%Dd}).`,false,true);
      else return mgHint(`Reikšmė teisinga, bet trupmeną dar galima suprastinti: skaitiklį ir vardiklį padalyk iš ${G(N,Dd)}.`,false,true)}
    if(!ok){const red=G(t.s,t.L)>1,imp=t.s>=t.L;return fail(imp?`Ne. Skaitiklis ${t.s} didesnis už vardiklį ${t.L}, todėl išskirk sveikąją dalį: ${t.s} : ${t.L}.${red?" Paskui suprastink.":""}`:red?`Ne. Skaitiklį ir vardiklį padalyk iš to paties skaičiaus – iš ${G(t.s,t.L)}.`:`Ne. Šios trupmenos keisti nereikia – ji jau suprastinta. Perrašyk ją: skaitiklis ${t.s}, vardiklis ${t.L}.`,`Ne. Teisingas atsakymas – ${F(MG.mixedStr(t.ans))}.`)}}
  if(ok){tone(true);Z.step++;Z.tries=0;if(Z.step>=5&&!Z.help)Z.sc++;MGFOC=true;save();rer()}}

/* 2. Picerija */
function pieTap(Lc,sel,done,res){const r=86,c=90;let s="";for(let i=0;i<Lc;i++){const a0=-Math.PI/2+i*2*Math.PI/Lc,a1=a0+2*Math.PI/Lc;const x0=c+r*Math.cos(a0),y0=c+r*Math.sin(a0),x1=c+r*Math.cos(a1),y1=c+r*Math.sin(a1);const on=sel.includes(i);
  s+=`<path class="ps ${on?"on":""}" ${done?"":`data-mg="ptap" data-i="${i}" role="button" tabindex="0" aria-pressed="${on}" aria-label="Dalis ${i+1}"`} d="M${c},${c} L${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z"/>`}
  return`<svg class="pietap ${res||""}" viewBox="0 0 180 180" width="200" height="200">${s}</svg>`}
function mgP(){const st=mgS();if(!st.p||!Array.isArray(st.p.r))st.p={seed:newSeed(),i:0,sel:[],tries:0,sc:0,res:null},st.p.r=MG.pizzaRound(st.p.seed),save();const P=st.p,N=P.r.length;
  const head=mgHead("Picerija","Pažiūrėk į picas ir nuspalvink atsakymą: paliesk tiek dalių, kiek reikia. Dar kartą palietus – spalva nuimama.",P.i,N,P.sc);
  if(P.i>=N)return head+mgEnd(P.sc,N,"pnew");
  const t=P.r[P.i],o=opH(t.op),done=P.res==="ok"||P.res==="shown";const g=G(t.s,t.L);
  const story=t.op==="+"?`Ant stalo buvo ${frH(t.a,t.b)} vienos picos ir dar ${frH(t.c,t.d)} kitos tokios pačios picos. Kiek picos iš viso?`:`Buvo ${frH(t.a,t.b)} picos. Vaikai suvalgė ${frH(t.c,t.d)} picos. Kiek picos liko?`;
  return head+`<div class="mgcard"><p class="mgstory">${story}</p><div class="mgprob">${frH(t.a,t.b)} ${o} ${frH(t.c,t.d)} = ?</div>
  <div class="fig">${U.figHtml({pie:[[t.a,t.b],[t.c,t.d]],ops:[o]}).replace(/^<div class="fig">|<\/div>$/g,"")}</div>
  <p class="tip">Atsakymo pica padalyta į <b>${t.L}</b> ${lygDal(t.L)}. Nuspalvinta: <b>${P.res==="shown"?t.s:P.sel.length}</b> iš ${t.L}.</p>
  <div class="pcenter">${pieTap(t.L,done&&P.res==="shown"?[...Array(t.s).keys()]:P.sel,done,done?"ok":"")}</div>
  ${done?`<p class="done-msg">${P.res==="ok"?"Teisingai!":"Štai teisingas atsakymas."} ${frH(t.a,t.b)} ${o} ${frH(t.c,t.d)} = ${frH(t.n1,t.L)} ${o} ${frH(t.n2,t.L)} = ${frH(t.s,t.L)}${g>1?` = ${F(MG.mixedStr(MG.mixedOf(t.s,t.L)))}`:""}</p><div class="row"><button class="btn" data-mg="pnext">${P.i+1<N?"Kita pica →":"Baigti"}</button></div>`
  :`<div class="row"><button class="btn" data-mg="pchk">Tikrinti</button><button class="btn ghost sm" data-mg="pclr">Nuimti spalvas</button></div><p id="mgh" class="mgh" hidden></p>`}</div>`+`<div class="row"><button class="btn ghost sm" data-mg="pnew">↻ Naujos picos</button></div>`}
function mgPcheck(){const P=mgS().p,t=P.r[P.i];if(!P.sel.length)return mgHint("Paliesk picos dalis, kurias nori nuspalvinti.",true);
  if(P.sel.length===t.s){tone(true);P.res="ok";if(!P.tries)P.sc++;save();rer();return}
  P.tries++;save();if(P.tries>=3){P.res="shown";save();rer();return}
  mgHint(P.tries===1?`Ne. Nuspalvinta ${P.sel.length} iš ${t.L}. Pagalvok: ${frH(t.a,t.b)} – kiek tai dalių iš ${t.L}? O ${frH(t.c,t.d)}?`:`Ne. ${t.b===t.L?`${frH(t.a,t.b)} – tai ${t.n1} iš ${t.L}`:`${frH(t.a,t.b)} = ${frH(t.n1,t.L)}`}, ${t.d===t.L?`${frH(t.c,t.d)} – tai ${t.n2} iš ${t.L}`:`${frH(t.c,t.d)} = ${frH(t.n2,t.L)}`}. Kiek dalių bus ${t.op==="+"?"iš viso":"liks"}?`,true)}

/* 3. Skaičių tiesė */
const dalisW=n=>n%10===1&&n%100!==11?"dalį":n%10>=2&&n%10<=9&&!(n%100>10&&n%100<20)?"dalis":"dalių";
function lineSvg(t,sel,res){const W=320,x0=22,x1=298,n=t.parts*t.max,sx=i=>x0+(x1-x0)*i/n,sp=(x1-x0)/n;let s=`<line x1="${x0}" y1="40" x2="${x1}" y2="40" class="nl0"/>`;
  for(let i=0;i<=n;i++){const big=i%t.parts===0;s+=`<line x1="${sx(i)}" y1="${big?26:31}" x2="${sx(i)}" y2="${big?54:49}" class="${big?"nlb":"nls"}"/>`;if(big)s+=`<text x="${sx(i)}" y="74" text-anchor="middle" class="nlt">${i/t.parts}</text>`}
  for(let i=1;i<n;i++){const cls=res&&i===t.tick?"right":res==="no"&&i===sel?"wrong":i===sel?"sel":"";s+=`<circle cx="${sx(i)}" cy="40" r="${n>10?8:10}" class="nlc ${cls}"/>`;
    if(!res)s+=`<rect x="${sx(i)-sp/2}" y="0" width="${sp}" height="80" class="nlh" data-mg="ltap" data-i="${i}" role="button" tabindex="0" aria-label="Brūkšnelis ${i}"/>`}
  return`<svg class="nline" viewBox="0 0 ${W} 80" width="100%" preserveAspectRatio="xMidYMid meet">${s}</svg>`}
function mgT(){const st=mgS();if(!st.t||!Array.isArray(st.t.r))st.t={seed:newSeed(),i:0,sel:null,res:null,sc:0},st.t.r=MG.lineRound(st.t.seed),save();const T=st.t,N=T.r.length;
  const head=mgHead("Skaičių tiesė","Paliesk brūkšnelį, kuriame yra trupmena, ir spausk „Tikrinti“.",T.i,N,T.sc);
  if(T.i>=N)return head+mgEnd(T.sc,N,"tnew");
  const t=T.r[T.i],m=MG.mixedOf(t.n,t.d);
  return head+`<div class="mgcard"><div class="mgprob">Kur yra ${frH(t.n,t.d)}?</div><p class="tip">${t.max>1?"Kiekvienas vienetas":"Atkarpa nuo 0 iki 1"} padalyta${t.max>1?"s":""} į <b>${t.parts}</b> ${lygDal(t.parts)}.${t.parts!==t.d?` Atsimink: ${frH(1,t.d)} = ${frH(t.parts/t.d,t.parts)}.`:""}</p>${lineSvg(t,T.sel,T.res)}
  ${T.res?`<p class="${T.res==="ok"?"done-msg":"mgh no"}">${T.res==="ok"?"Teisingai!":"Ne."} ${frH(t.n,t.d)}${t.parts!==t.d?` = ${frH(t.tick,t.parts)}`:""}${t.n>t.d?` = ${F(MG.mixedStr(m))}`:""}. Nuo 0 į dešinę reikia atskaičiuoti ${t.tick} ${dalisW(t.tick)}.</p><div class="row"><button class="btn" data-mg="tnext">${T.i+1<N?"Kita →":"Baigti"}</button></div>`
  :`<div class="row"><button class="btn" data-mg="tchk" ${T.sel==null?"disabled":""}>Tikrinti</button></div>`}</div><div class="row"><button class="btn ghost sm" data-mg="tnew">↻ Naujos užduotys</button></div>`}

/* 4. Svarstyklės (3 kl.) */
function scaleSvg(t,g,res){const sides=g==null?null:MG.eqSides(t,g);const ang=!sides||sides[0]===sides[1]?0:sides[0]>sides[1]?-9:9;const L=t.s.split(" = ");const lt=g==null||res==="ok"?L[0]:L[0].replace(t.v,String(g));
  return`<svg class="scale ${res||""}" viewBox="-14 0 348 190" width="100%"><polygon points="150,180 170,180 160,70" class="sc-st"/><g transform="rotate(${ang} 160 70)"><line x1="40" y1="70" x2="280" y2="70" class="sc-b"/>
  <line x1="60" y1="70" x2="60" y2="${110}" class="sc-c"/><line x1="260" y1="70" x2="260" y2="110" class="sc-c"/>
  <g transform="rotate(${-ang} 60 110)"><rect x="5" y="110" width="110" height="38" rx="10" class="sc-p"/><text x="60" y="135" text-anchor="middle" class="sc-t">${esc(lt)}</text></g>
  <g transform="rotate(${-ang} 260 110)"><rect x="205" y="110" width="110" height="38" rx="10" class="sc-p"/><text x="260" y="135" text-anchor="middle" class="sc-t">${esc(L[1])}</text></g></g></svg>`}
function mgS4(){const st=mgS();if(!st.s||!Array.isArray(st.s.r))st.s={seed:newSeed(),hard:!!(st.s&&st.s.hard),i:0,tries:0,sc:0,g:null,res:null},st.s.r=MG.eqRound(st.s.seed,st.s.hard),save();const Q=st.s,N=Q.r.length;
  const head=mgHead("Svarstyklės","Lygtis – kaip svarstyklės: abi pusės turi sverti vienodai. Rask, koks skaičius slepiasi po raide, kad svarstyklės susilygintų.",Q.i,N,Q.sc)+`<div class="row mgmode"><button class="btn sm ${Q.hard?"ghost":""}" data-mg="seasy">Skaičiai iki 100</button><button class="btn sm ${Q.hard?"":"ghost"}" data-mg="shard">Iki 1000</button></div><p class="tip">Sudėties ir atimties lygtyse skaičiai iki 100 arba iki 1000. Daugybos ir dalybos lygtys – iš daugybos lentelės.</p>`;
  if(Q.i>=N)return head+mgEnd(Q.sc,N,"snew");
  const t=Q.r[Q.i],done=Q.res==="ok"||Q.res==="shown";
  return head+`<div class="mgcard"><div class="mgprob">${esc(t.s)}</div>${scaleSvg(t,done?t.x:Q.g,Q.res)}
  ${done?`<p class="done-msg">${Q.res==="ok"?"Teisingai! Svarstyklės susilygino.":"Štai sprendimas."} ${esc(t.how)} = ${t.x}. Patikrinu: ${esc(t.s.replace(t.v,String(t.x)))} ✓</p><div class="row"><button class="btn" data-mg="snext">${Q.i+1<N?"Kita lygtis →":"Baigti"}</button></div>`
  :`<div class="mgr"><b>${esc(t.v)}</b> = ${mgInp("s0",90)} <button class="btn sm" data-mg="schk">Tikrinti</button></div><p id="mgh" class="mgh" hidden></p>`}</div><div class="row"><button class="btn ghost sm" data-mg="snew">↻ Naujos lygtys</button></div>`}
function mgScheck(){const Q=mgS().s,t=Q.r[Q.i];const g=mgNum("s0");if(g==null)return mgHint("Įrašyk skaičių.",true);
  if(g===t.x){tone(true);Q.res="ok";Q.g=g;if(!Q.tries)Q.sc++;save();rer();return}
  Q.tries++;Q.g=g;save();if(Q.tries>=3){Q.res="shown";save();rer();return}
  const[l,r]=MG.eqSides(t,g);const ex=t.s.split(" = ")[0],sub=ex.replace(t.v,String(g)),pp=sub.split(" ");
  const lv=pp[1]==="−"&&+pp[0]<+pp[2]?`iš ${pp[0]} negalima atimti ${pp[2]} – ${pp[0]===String(g)?"skaičius per mažas":"skaičius per didelis"}`:pp[1]===":"&&+pp[2]===0?`iš 0 dalyti negalima`:Number.isInteger(l)?`${sub} = ${l}`:`${sub} – nesidalija be liekanos`;
  const sv=document.querySelector(".mgcard svg.scale");if(sv)sv.outerHTML=scaleSvg(t,Number.isFinite(l)?g:null,null);const inp=document.getElementById("s0");if(inp){inp.select();}mgHint(`Ne. Įrašius ${g}: ${esc(lv)}${/negalima/.test(lv)?".":`, o turi būti ${r}.`} ${Q.tries===1?`<br><b>Taisyklė:</b> ${esc(t.rule)}.`:`<br><b>Sprendimas:</b> ${esc(t.how)}.`}`,true)}

/* 5. Greitukai */
let QK=null,QKT=null;
function mgQ(){const st=mgS(),best=(st.q&&st.q.best)||0;
  const head=`<h2>Greitai</h2><p ${QK&&!QK.over?'hidden':""}>Per 60 sekundžių atsakyk į kuo daugiau klausimų. Spausk teisingą atsakymą. Suklydus parodomas teisingas atsakymas ir einama toliau.</p><div class="pgbar"><span>Rekordas: <b>${best}</b></span>${QK?`<span>Laikas: <b id="qkt">${Math.max(0,Math.ceil((QK.end-Date.now())/1e3))}</b> s</span><span>Teisingai: <b>${QK.ok}</b> iš ${QK.n}</span>`:""}</div>`;
  if(!QK)return head+`<div class="row"><button class="btn" data-mg="qstart">▶ Pradėti</button></div>`;
  if(QK.over)return head+`<div class="ktend ${QK.ok>=best&&QK.ok>0?"ok":""}"><b>${QK.newBest?"Naujas rekordas!":"Laikas baigėsi!"}</b><span>Teisingai ${QK.ok} iš ${QK.n}.</span><div class="row"><button class="btn" data-mg="qstart">↻ Žaisti dar kartą</button></div></div>`;
  const q=QK.q;return head+`<div class="mgcard"><div class="mgprob">${F(q.q)}</div><div class="qkopts">${q.o.map((o,i)=>`<button class="opt ${QK.pick!=null?(o===q.a?"right":i===QK.pick?"wrong":""):""}" data-mg="qans" data-i="${i}" ${QK.pick!=null?"disabled":""}>${F(o)}</button>`).join("")}</div></div>`}
function qkNext(){QK.q=(D.grade==="3"?MG.quick3:MG.quick5)(QK.r);QK.pick=null}
function qkStop(){clearInterval(QKT);QKT=null}
function qkStart(){qkStop();QK={r:MG.rng(newSeed()),ok:0,n:0,end:Date.now()+60000,over:false};qkNext();rer();const mc=app.querySelector(".mgcard");if(mc)mc.scrollIntoView({block:"start"});
  QKT=setInterval(()=>{if(!QK)return qkStop();const left=Math.ceil((QK.end-Date.now())/1e3),el=document.getElementById("qkt");if(el)el.textContent=Math.max(0,left);
    if(left<=0&&!QK.over){QK.over=true;qkStop();const st=mgS();st.q=st.q||{};if(QK.ok>(st.q.best||0)){st.q.best=QK.ok;QK.newBest=true}save();if(location.hash.slice(1).split("~")[0]==="greitukai")rer()}},250)}
addEventListener("hashchange",()=>{if(location.hash.slice(1).split("~")[0]!=="greitukai"){qkStop();QK=null}});

/* 6. Rašybos sargas (lietuvių k.): imamos tik pačios modulio užduotys su tarpu „_“ (patikrintos) */
const RS_N=12;
function rsPool(){const out=[];D.topics.forEach((t,ti)=>{if(t.notest)return;t.q.forEach((q,qi)=>{[[q,""],[q.alt,"a"]].forEach(([x,sfx])=>{if(x&&typeof x.s==="string"&&x.s.split("_").length===2&&Array.isArray(x.o)&&x.o.length>=2&&x.o.length<=3&&x.o.includes(x.a))out.push(ti+":"+qi+sfx)})})});return out}
function rsGet(k){const m=/^(\d+):(\d+)(a?)$/.exec(k);if(!m)return null;const q=D.topics[+m[1]]&&D.topics[+m[1]].q[+m[2]];return q?(m[3]?q.alt:q):null}
const rsFill=x=>x==="nieko"?"":x;
function mgRS(){const st=mgS();if(!st.ra||!Array.isArray(st.ra.r)){const P=rsPool(),sd=newSeed();st.ra={seed:sd,i:0,sc:0,ser:0,top:0,pick:null,best:(st.ra&&st.ra.best)||0,r:shuf(P,sd+"rs").map(x=>x[0]).slice(0,RS_N)};save()}
  const R=st.ra,N=R.r.length;
  const head=mgHead("Rašybos sargas","Saugok rašybą! Perskaityk sakinį ir pasirink, ką reikia įrašyti. Kuo ilgesnė teisingų atsakymų serija, tuo smagiau.",R.i,N,R.sc)+`<div class="rsbar"><span>🔥 Serija: <b>${R.ser}</b></span><span>🏆 Ilgiausia: <b>${Math.max(R.top,R.best)}</b></span></div>`;
  if(R.i>=N){if(R.top>R.best){R.best=R.top;save()}return head+mgEnd(R.sc,N,"rnew")}
  const q=rsGet(R.r[R.i]);if(!q){R.i++;save();return mgRS()}
  const done=R.pick!=null,ok=done&&q.o[R.pick]===q.a,[a,b]=q.s.split("_");
  const gap=done?`<span class="rsgap ${ok?"ok":"fix"}">${esc(rsFill(q.a))}</span>`:`<span class="rsgap">?</span>`;
  return head+`<div class="mgcard rscard">${q.q?`<p class="tip">${fmt(q.q)}</p>`:""}<p class="rss">${esc(a)}${gap}${esc(b)}</p>
  <div class="qkopts">${q.o.map((o,i)=>`<button class="opt ${done?(o===q.a?"right":i===R.pick?"wrong":""):""}" data-mg="rans" data-i="${i}" ${done?"disabled":""}>${esc(o)}</button>`).join("")}</div>
  ${done?`<p class="done-msg ${ok?"":"rsno"}">${ok?"Teisingai!":`Ne. Reikia: <b>${esc(q.a)}</b>.`} ${fmt(q.w||"")}</p><div class="row"><button class="btn" data-mg="rnext">${R.i+1<N?"Toliau →":"Baigti"}</button></div>`:""}</div>
  <div class="row"><button class="btn ghost sm" data-mg="rnew">↻ Nauji sakiniai</button></div>`}

/* 7. Garsų krepšiai: raidės iš atmintinės lentelės „Skardieji / Duslieji“ (vadovėlio p. 58) */
function krRows(){const m=(D.memo||[]).find(x=>Array.isArray(x.tb)&&x.tb.length===2&&x.tb[0][0]==="Skardieji"&&x.tb[1][0]==="Duslieji");return m?[m.tb[0].slice(1),m.tb[1].slice(1)]:null}
function mgKR(){const st=mgS(),rows=krRows();if(!rows)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.kr||!Array.isArray(st.kr.r)){const L=[];rows[0].forEach((l,j)=>{L.push([0,j]);if(rows[1][j])L.push([1,j])});const sd=newSeed();st.kr={seed:sd,i:0,sc:0,pick:null,r:shuf(L,sd+"kr").map(x=>x[0])};save()}
  const K=st.kr,N=K.r.length;
  const head=mgHead("Garsų krepšiai","Kur dėsi raidę? Skardžiuosius priebalsius – į kairįjį krepšį, dusliuosius – į dešinįjį. Teisingai įdėjus, kita raidė atsiras pati. Kartu įsimink jų poras.",K.i,N,K.sc);
  const placed=[[],[]];K.r.slice(0,K.i).forEach(([sd,j])=>placed[sd].push(rows[sd][j]));
  const bask=(side,lab)=>`<button class="kbask ${K.pick===side?(K.r[K.i]&&K.r[K.i][0]===side?"right":"wrong"):""}" data-mg="kpick" data-i="${side}" ${K.pick!=null||K.i>=N?"disabled":""}><span class="kbt">🧺 ${lab}</span><span class="kbl">${placed[side].map(x=>`<i>${esc(x)}</i>`).join("")||"&nbsp;"}</span></button>`;
  const baskets=`<div class="kbaskets">${bask(0,"Skardieji")}${bask(1,"Duslieji")}</div>`;
  if(K.i>=N)return head+baskets+mgEnd(K.sc,N,"knew");
  const [sd,j]=K.r[K.i],l=rows[sd][j],pr=rows[1-sd][j],done=K.pick!=null,ok=done&&K.pick===sd;
  return head+`<div class="mgcard kcard"><div class="kletter ${done?"":"kdrop"}" aria-live="polite">${esc(l)}</div>
  ${done?`<p class="done-msg ${ok?"":"rsno"}">${ok?"Teisingai!":"Ne."} ${esc(l)} – <b>${sd===0?"skardusis":"duslusis"}</b> priebalsis. Jo pora – <b>${esc(pr)}</b> (${sd===0?"duslusis":"skardusis"}).</p><div class="row"><button class="btn" data-mg="knext">${K.i+1<N?"Kita raidė →":"Baigti"}</button></div>`:`<p class="tip" style="text-align:center">Paliesk krepšį.</p>`}</div>`+baskets+`<div class="row"><button class="btn ghost sm" data-mg="knew">↻ Iš naujo</button></div>`}

/* 8. Asmenų traukinys (3 kl. lietuvių k.): asmenuotės iš subj.mgd.traukinys (patikrintos formos) */
const TR_P=[["Aš","ką veikiu?"],["Tu","ką veiki?"],["Jis, ji","ką veikia?"],["Mes","ką veikiame?"],["Jūs","ką veikiate?"],["Jie, jos","ką veikia?"]],TR_N=5;
const trData=()=>(D.mgd&&Array.isArray(D.mgd.traukinys))?D.mgd.traukinys:[];
function mgTR(){const st=mgS(),V=trData();if(!V.length)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.tr||!Array.isArray(st.tr.r)){const sd=newSeed();st.tr={seed:sd,i:0,w:0,sc:0,miss:0,err:null,r:shuf(V.map((_,i)=>i),sd+"tr").map(x=>x[0]).slice(0,TR_N)};save()}
  const T=st.tr,N=T.r.length;
  const head=mgHead("Asmenų traukinys","Prikabink prie vagonų tinkamas veiksmažodžio formas iš eilės: aš, tu, jis, mes, jūs, jie.",T.i,N,T.sc);
  if(T.i>=N)return head+mgEnd(T.sc,N,"trnew");
  const v=V[T.r[T.i]],F6=v.f,full=T.w>=6;
  const used=[];const cards=shuf(F6.map((f,j)=>[f,j]),T.seed+"c"+T.i).map(x=>x[0]);
  const wag=TR_P.map(([p,qq],j)=>`<div class="wagon ${j<T.w?"full":j===T.w&&!full?"cur":""}"><span class="wp">${esc(p)}</span><span class="wf">${j<T.w?esc(F6[j]):j===T.w&&!full?"?":"&nbsp;"}</span><span class="wq">${esc(qq)}</span></div>`).join("");
  const left=cards.filter(([f,j])=>j>=T.w);
  return head+`<div class="mgcard trcard"><div class="train ${full?"go":""}" aria-live="polite"><div class="loco"><span>🚂</span><b>${esc(v.v)}</b></div>${wag}</div>
  ${full?`<p class="done-msg">${T.miss?"Traukinys išvažiavo!":"Puiku! Visi vagonai prikabinti be klaidų."} Veiksmažodis „${esc(v.v)}“: ${F6.map((f,j)=>`${["aš","tu","jis (ji)","mes","jūs","jie (jos)"][j]} ${esc(f)}`).join(", ")}.</p><div class="row"><button class="btn" data-mg="trnext">${T.i+1<N?"Kitas traukinys →":"Baigti"}</button></div>`
  :`<p class="tip" style="text-align:center">Kuri forma tinka vagonui <b>${esc(TR_P[T.w][0])}</b> (${esc(TR_P[T.w][1])})?</p><div class="cargo">${left.map(([f,j])=>`<button class="opt cg ${T.err===j?"wrong":""}" data-mg="trpick" data-j="${j}">${esc(f)}</button>`).join("")}</div>${T.err!=null?`<p class="mgh no">Ne. <b>${esc(F6[T.err])}</b> netinka vagonui „${esc(TR_P[T.w][0])}“. Paklausk: ${esc(TR_P[T.w][0].split(",")[0].toLowerCase())} – ${esc(TR_P[T.w][1])}</p>`:""}`}</div>
  <div class="row"><button class="btn ghost sm" data-mg="trnew">↻ Nauji traukiniai</button></div>`}
function trPick(j){const T=mgS().tr;if(!T)return;const v=trData()[T.r[T.i]],F6=v.f;if(T.w>=6)return;
  const ok=F6[j]===F6[T.w];if(ok){T.w++;T.err=null;if(T.w>=6&&!T.miss)T.sc++}else{T.err=j;T.miss++}tone(ok);save();rer()}

/* 9. Laiko detektyvas: žodžiai iš modulio rūšiavimo užduočių (dabar / anksčiau / vėliau) */
const LD_G={"vyko anksčiau":0,"vyksta dabar":1,"vyks vėliau":2},LD_L=["⏪<br>Anksčiau","🟢<br>Dabar","⏩<br>Vėliau"],LD_N=15;
function ldPool(){const m=new Map();const add=x=>{if(!x||x.k!=="sort"||!x.g.every(g=>g in LD_G))return;x.items.forEach(([w,gi])=>{const c=LD_G[x.g[gi]];if(m.has(w)&&m.get(w)!==c)m.set(w,-1);else m.set(w,c)})};
  D.topics.forEach(t=>["q","h","kh"].forEach(k=>(t[k]||[]).forEach(q=>{add(q);add(q.alt)})));return[...m].filter(([w,c])=>c>=0&&w!=="laiko")}
function mgLD(){const st=mgS();if(!st.ld||!Array.isArray(st.ld.r)){const P=ldPool(),sd=newSeed();st.ld={seed:sd,i:0,sc:0,ser:0,top:0,pick:null,best:(st.ld&&st.ld.best)||0,r:shuf(P,sd+"ld").map(x=>x[0]).slice(0,LD_N)};save()}
  const R=st.ld,N=R.r.length,cats=new Set(ldPool().map(x=>x[1]));
  const head=mgHead("Laiko detektyvas","Kada vyksta veiksmas? Perskaityk žodį ir nuspręsk: veiksmas vyko anksčiau, vyksta dabar ar vyks vėliau. Teisingai atsakius, kitas žodis atsiras pats.",R.i,N,R.sc)+`<div class="rsbar"><span>🔥 Serija: <b>${R.ser}</b></span><span>🏆 Ilgiausia: <b>${Math.max(R.top,R.best)}</b></span></div>`;
  if(R.i>=N){if(R.top>R.best){R.best=R.top;save()}return head+mgEnd(R.sc,N,"ldnew")}
  const [w,c]=R.r[R.i],done=R.pick!=null,ok=done&&R.pick===c;
  return head+`<div class="mgcard kcard"><div class="ldword">🔎 ${esc(w)}</div>
  <div class="ldopts">${[0,1,2].filter(i=>cats.has(i)).map(i=>`<button class="opt ${done?(i===c?"right":i===R.pick?"wrong":""):""}" data-mg="ldans" data-i="${i}" ${done?"disabled":""}>${LD_L[i]}</button>`).join("")}</div>
  ${done?`<p class="done-msg ${ok?"":"rsno"}">${ok?"Teisingai!":"Ne."} ${esc(w)} – <b>${["vyko anksčiau (ką veikė?)","vyksta dabar (ką veikia?)","vyks vėliau (ką veiks?)"][c]}</b>.</p>${ok?"":`<div class="row"><button class="btn" data-mg="ldnext">${R.i+1<N?"Toliau →":"Baigti"}</button></div>`}`:""}</div>
  <div class="row"><button class="btn ghost sm" data-mg="ldnew">↻ Nauji žodžiai</button></div>`}

/* 10. Kas, kada, kur? (istorija): faktai iš subj.mgd.kkk (atmintinės duomenys) */
const KK_N=8,KK_A=[["kas","Kas?"],["kada","Kada?"],["kur","Kur?"]];
const kkData=()=>(D.mgd&&Array.isArray(D.mgd.kkk))?D.mgd.kkk:[];
function kkOpts(e,a,seed){const V=kkData(),cor=e[a];const bad=x=>!x||x===cor||(e.nx||[]).includes(x)||(a==="kas"&&(x.split(/,| ir /).some(n=>cor.includes(n.trim()))||cor.split(/,| ir /).some(n=>x.includes(n.trim()))));
  const pool=[...new Set(V.map(x=>x[a]).filter(x=>!bad(x)))];return shuf([cor,...shuf(pool,seed).map(x=>x[0]).slice(0,2)],seed+"o").map(x=>x[0])}
function mgKK(){const st=mgS(),V=kkData();if(!V.length)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.kk||!Array.isArray(st.kk.r)){const sd=newSeed();st.kk={seed:sd,i:0,s:0,sc:0,emiss:0,pick:null,r:shuf(V.map((_,i)=>i),sd+"kk").map(x=>x[0]).slice(0,KK_N)};save()}
  const K=st.kk,N=K.r.length;
  const head=mgHead("Kas, kada, kur?","Tu – istorijos detektyvas! Perskaityk įvykį ir atsakyk į klausimus: kas tai padarė, kada ir kur tai įvyko. Už įvykį be klaidų gausi tašką.",K.i,N,K.sc);
  if(K.i>=N)return head+mgEnd(K.sc,N,"kknew");
  const e=V[K.r[K.i]],asks=KK_A.filter(([a])=>e[a]),cur=asks[K.s],done=K.s>=asks.length;
  const ans=asks.map(([a,l],j)=>`<div class="kkrow ${j<K.s?"ok":j===K.s?"cur":""}"><span class="kkl">${l}</span><span>${j<K.s?esc(e[a]):"…"}</span></div>`).join("");
  let body="";
  if(done)body=`<p class="done-msg">${K.emiss?"Įvykis ištirtas!":"Puiku! Viskas be klaidų."}${e.w?" "+fmt(e.w):""}</p><div class="row"><button class="btn" data-mg="kknext">${K.i+1<N?"Kitas įvykis →":"Baigti"}</button></div>`;
  else{const o=kkOpts(e,cur[0],K.seed+"-"+K.i+"-"+K.s);body=`<p class="tip" style="text-align:center"><b>${cur[1]}</b></p>${K.pick!=null?`<p class="mgh no">Ne. Pabandyk dar kartą – atsakymą rasi atmintinėje.</p>`:""}<div class="qkopts">${o.map(x=>`<button class="opt ${K.pick===x?"wrong":""}" data-mg="kkans" data-v="${esc(x)}" ${K.pick===x?"disabled":""}>${esc(x)}</button>`).join("")}</div>`}
  return head+`<div class="mgcard kkcard"><p class="kkev">📜 ${esc(e.e)}</p><div class="kkgrid">${ans}</div>${body}</div><div class="row"><button class="btn ghost sm" data-mg="kknew">↻ Nauji įvykiai</button></div>`}
function kkAns(v){const K=mgS().kk;if(!K)return;const e=kkData()[K.r[K.i]],asks=KK_A.filter(([a])=>e[a]);if(K.s>=asks.length)return;const ok=v===e[asks[K.s][0]];
  if(ok){K.s++;K.pick=null;if(K.s>=asks.length&&!K.emiss)K.sc++}else{K.pick=v;K.emiss=(K.emiss||0)+1}tone(ok);save();rer()}

/* 11. Daugiskaitos fabrikas (anglų k.): žodis → tinkama „mašina“ (taisyklė iš vadovėlio 1E) */
const FB_N=12;const fbData=()=>(D.mgd&&D.mgd.fabrikas)||null;
function mgFB(){const st=mgS(),Dd=fbData();if(!Dd)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.fb||!Array.isArray(st.fb.r)){const sd=newSeed();st.fb={seed:sd,i:0,sc:0,ser:0,top:0,pick:null,best:(st.fb&&st.fb.best)||0,r:shuf(Dd.w.map((_,i)=>i),sd+"fb").map(x=>x[0]).slice(0,FB_N)};save()}
  const R=st.fb,N=R.r.length;
  const head=mgHead("Daugiskaitos fabrikas","Žodis važiuoja konvejeriu. Pasirink mašiną, kuri pagamins teisingą daugiskaitą. Teisingai pasirinkus, kitas žodis atvažiuos pats.",R.i,N,R.sc)+`<div class="rsbar"><span>🔥 Serija: <b>${R.ser}</b></span><span>🏆 Ilgiausia: <b>${Math.max(R.top,R.best)}</b></span></div>`;
  if(R.i>=N){if(R.top>R.best){R.best=R.top;save()}return head+mgEnd(R.sc,N,"fbnew")}
  const [w,pl,c]=Dd.w[R.r[R.i]],done=R.pick!=null,ok=done&&R.pick===c;
  return head+`<div class="mgcard kcard"><div class="fbbelt">📦 <b>${esc(w)}</b>${done?` → <b class="${ok?"fbok":"fbfix"}">${esc(pl)}</b>`:""} ${spk(w)}</div>
  <div class="fbm">${Dd.m.map((m,i)=>`<button class="opt ${m.length>6?"fbwide":""} ${done?(i===c?"right":i===R.pick?"wrong":""):""}" data-mg="fbans" data-i="${i}" ${done?"disabled":""}>⚙️ ${esc(m)}</button>`).join("")}</div>
  ${done?`<p class="done-msg ${ok?"":"rsno"}">${ok?"Teisingai!":"Ne."} ${esc(w)} → <b>${esc(pl)}</b>. ${esc(Dd.e[c])}</p>${ok?"":`<div class="row"><button class="btn" data-mg="fbnext">${R.i+1<N?"Kitas žodis →":"Baigti"}</button></div>`}`:""}</div>
  <div class="row"><button class="btn ghost sm" data-mg="fbnew">↻ Nauji žodžiai</button></div>`}

/* 12. Klausimų kalvė (anglų k.): sudėk klausimą iš blokelių (tarp jų – vienas nereikalingas), tada atsakyk trumpai */
const KV_N=6;const kvData=()=>(D.mgd&&Array.isArray(D.mgd.kalve))?D.mgd.kalve:[];
function kvHint(q,K){if(Array.isArray(q.hs)){if(K.err===q.x)return q.hx||q.hs[0];return q.hs[Math.min(K.n,q.hs.length-1)]}const aux=q.b[0],who=aux==="Does"?"he, she, it":"I, you, we, they";
  if(K.err===q.x&&K.n===0)return`Su „${q.b[1]}“ (kaip ${who}) klausimą pradedame ${aux}.`;
  if(K.err===q.x)return`${q.x} čia nereikia – klausimas jau prasidėjo ${aux}.`;
  return["Klausimas prasideda Do arba Does.",`Po ${aux} eina, kas atlieka veiksmą.`,"Dabar eina veiksmažodis (be -s).","Liko klausimo pabaiga."][Math.min(K.n,3)]}
function mgKV(){const st=mgS(),V=kvData();if(!V.length)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.kv||!Array.isArray(st.kv.r)){const sd=newSeed();st.kv={seed:sd,i:0,sc:0,n:0,err:null,miss:0,pick:null,r:shuf(V.map((_,i)=>i),sd+"kv").map(x=>x[0]).slice(0,KV_N)};save()}
  const K=st.kv,N=K.r.length;
  const head=mgHead("Klausimų kalvė","Nukalk klausimą: spausk blokelius tokia tvarka, kokia jie eina klausime. Atsargiai – vienas blokelis nereikalingas! Tada atsakyk trumpai.",K.i,N,K.sc);
  if(K.i>=N)return head+mgEnd(K.sc,N,"kvnew");
  const q=V[K.r[K.i]],built=q.b.slice(0,K.n),all=shuf([...q.b.map((x,j)=>[x,j]),[q.x,-1]],K.seed+"k"+K.i).map(x=>x[0]),full=K.n>=q.b.length,done=K.pick!=null,ok=done&&q.o[K.pick]===q.a;
  let body=`<div class="kvq">${built.map(x=>`<span class="kvb ok">${esc(x)}</span>`).join(" ")}${full?"":` <span class="kvb gap">?</span>`}</div>`;
  if(!full)body+=`<div class="cargo">${all.filter(([x,j])=>j<0||j>=K.n).map(([x,j])=>`<button class="opt cg ${K.err===x?"wrong":""}" data-mg="kvb" data-v="${esc(x)}">${esc(x)}</button>`).join("")}</div>${K.err!=null?`<p class="mgh no">Ne. ${esc(kvHint(q,K))}</p>`:""}`;
  else body+=`<p class="tip" style="text-align:center">${spk(q.b.join(" "))} Atsakyk trumpai: <b>${q.y?"✔ Taip":"✖ Ne"}</b></p><div class="qkopts">${shuf(q.o.map((o,i)=>[o,i]),K.seed+"o"+K.i).map(x=>x[0]).map(([o,i])=>`<button class="opt ${done?(o===q.a?"right":i===K.pick?"wrong":""):""}" data-mg="kva" data-i="${i}" ${done?"disabled":""}>${esc(o)}</button>`).join("")}</div>
   ${done?`<p class="done-msg ${ok?"":"rsno"}">${ok?"Teisingai!":"Ne."} ${esc(q.b.join(" "))} – <b>${esc(q.a)}</b> ${esc(q.w||"")}</p><div class="row"><button class="btn" data-mg="kvnext">${K.i+1<N?"Kitas klausimas →":"Baigti"}</button></div>`:""}`;
  return head+`<div class="mgcard">${body}</div><div class="row"><button class="btn ghost sm" data-mg="kvnew">↻ Nauji klausimai</button></div>`}

/* 13. Mozės kelias (tikyba): įvykiai eilės tvarka pagal pratybas (p. 28) ir Išėjimo knygą; schema, ne žemėlapis */
const klData=()=>(D.mgd&&Array.isArray(D.mgd.kelias))?D.mgd.kelias:[];
function mgML(){const st=mgS(),V=klData();if(!V.length)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.ml||typeof st.ml.s!=="number"){st.ml={seed:newSeed(),s:0,miss:0,err:null,best:(st.ml&&st.ml.best)};save()}
  const M=st.ml,N=V.length,end=M.s>=N;
  const head=`<h2>${esc((D.mgl&&D.mgl.kelias)||"Mozės kelias")}</h2><p>${D.mgd.kd?esc(D.mgd.kd):"Vesk Mozę jo gyvenimo keliu. Kiekviename žingsnyje pasirink, kas įvyko <b>toliau</b>. Įvykių tvarka – kaip pratybose (p. 28); maną Dievas pradėjo duoti dykumoje dar prieš Sinajų (Iš 16)."}</p><div class="pgbar"><span>Žingsnis <b>${Math.min(M.s+1,N)}</b> iš ${N}</span><span>Klaidų: <b>${M.miss}</b></span>${M.best!=null?`<span>Mažiausiai klaidų: ${M.best}</span>`:""}</div>`;
  const path=`${D.mgd.kd?"":`<p class="tip">Schema, ne žemėlapis.</p>`}<ol class="mlpath">${V.map((v,j)=>`<li class="${j<M.s?"ok":j===M.s?"cur":""}"><span class="mli">${j<M.s?v.i:"•"}</span><span><b>${j<M.s?esc(v.v):"?"}</b>${j<M.s?`<br><small>${esc(v.e)}</small>`:""}</span></li>`).join("")}</ol>`;
  if(end){if(M.best==null||M.miss<M.best){M.best=M.miss;save()}return head+path+`<div class="ktend ${M.miss?"":"ok"}"><b>${M.miss?"Kelias įveiktas!":"Puiku! Visas kelias be klaidų."}</b><span>${esc(D.mgd.kpab||"")}</span><div class="row"><button class="btn" data-mg="mlnew">↻ Keliauti dar kartą</button></div></div>`}
  const later=V.map((v,j)=>j).filter(j=>j>M.s),opts=shuf([M.s,...shuf(later,M.seed+"l"+M.s).map(x=>x[0]).slice(0,2)],M.seed+"o"+M.s).map(x=>x[0]);
  return head+`<div class="mgcard"><p class="kkev">${D.mgd.kq||"Kas buvo"} ${M.s?"toliau":"pirmiausia"}?</p>${M.err!=null?`<p class="mgh no">Ne. „${esc(V[M.err].e)}“ ${D.mgd.kq?"vyksta vėliau. Pagalvok, kas vyksta prieš tai.":"įvyko vėliau. Pagalvok, kas buvo prieš tai."}</p>`:""}<div class="mlopts">${opts.map(j=>`<button class="opt ${(M.tr||[]).includes(j)?"wrong":""}" data-mg="mlans" data-j="${j}" ${(M.tr||[]).includes(j)?"disabled":""}>${esc(V[j].e)}</button>`).join("")}</div></div>${path}<div class="row"><button class="btn ghost sm" data-mg="mlnew">↻ Iš naujo</button></div>`}

/* 14. Seka (šv. Mišių eiga): spausk dalis eilės tvarka, matuojamas laikas */
let SQT=null;
function mgSQ(){const st=mgS(),Q=D.mgd&&D.mgd.seka;if(!Q)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.sq||!Array.isArray(st.sq.o)){st.sq={o:shuf(Q.items.map((_,i)=>i),newSeed()+"sq").map(x=>x[0]),n:0,miss:0,err:null,t0:0,t1:0,best:(st.sq&&st.sq.best)||0};save()}
  const S2=st.sq,N=Q.items.length,end=S2.n>=N,secs=S2.t0?Math.round(((end?S2.t1:Date.now())-S2.t0)/1e3):0;
  const head=`<h2>${esc(Q.t)}</h2><p>${esc(Q.d)}</p><div class="pgbar"><span>Sudėta: <b>${S2.n}</b> iš ${N}</span><span>Laikas: <b id="sqt">${secs}</b> s</span><span>Klaidų: <b>${S2.miss}</b></span>${S2.best?`<span>Rekordas: ${S2.best} s</span>`:""}</div>`;
  const list=`<ol class="sqlist">${Q.items.slice(0,S2.n).map((x,j)=>`<li>${Q.g&&Q.g[j]&&(j===0||Q.g[j]!==Q.g[j-1])?`<small class="sqg">${esc(Q.g[j])}</small>`:""}${esc(x)}</li>`).join("")}</ol>`;
  if(end)return head+list+`<div class="ktend ${S2.miss?"":"ok"}"><b>${S2.miss?"Viskas sudėta!":"Puiku! Be klaidų."}</b><span>Laikas: ${secs} s${!S2.miss&&S2.best===secs?" – naujas rekordas!":""}</span><div class="row"><button class="btn" data-mg="sqnew">↻ Dar kartą</button></div></div>`;
  return head+list+`<div class="mgcard"><p class="tip" style="text-align:center">Kas eina ${S2.n?"toliau":"pirmiausia"}?</p><div class="cargo">${S2.o.filter(i=>i>=S2.n).map(i=>`<button class="opt cg ${S2.err===i?"wrong":""}" data-mg="sqans" data-i="${i}">${esc(Q.items[i])}</button>`).join("")}</div>${S2.err!=null?`<p class="mgh no">Ne. ${esc(Q.items[S2.err])} eina vėliau.</p>`:""}</div><div class="row"><button class="btn ghost sm" data-mg="sqnew">↻ Iš naujo</button></div>`}
function sqTick(){clearInterval(SQT);SQT=setInterval(()=>{const S2=mgS().sq,el=document.getElementById("sqt");if(!S2||!S2.t0||S2.n>=(D.mgd.seka.items.length)||!el){clearInterval(SQT);return}el.textContent=Math.round((Date.now()-S2.t0)/1e3)},500)}

/* 15. Šifras (tikyba): kiekviena raidė – jos numeris lietuvių abėcėlėje */
const AB="AĄBCČDEĘĖFGHIĮYJKLMNOPRSŠTUŲŪVZŽ".split(""),SF_N=5;
const sfCode=w=>w.split(" ").map(p=>[...p].map(ch=>AB.indexOf(ch)+1).join("-")).join(" / ");
function mgSF(){const st=mgS(),V=(D.mgd&&D.mgd.sifras)||[];if(!V.length)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.sf||!Array.isArray(st.sf.r)){const sd=newSeed();st.sf={seed:sd,i:0,sc:0,tries:0,res:null,g:"",r:shuf(V.map((_,i)=>i),sd+"sf").map(x=>x[0]).slice(0,SF_N)};save()}
  const F2=st.sf,N=F2.r.length;
  const head=mgHead("Šifras","Kiekviena raidė pakeista jos numeriu lietuvių abėcėlėje. Iššifruok žodį pagal raktą ir įrašyk jį. Užuomina padės.",F2.i,N,F2.sc);
  if(F2.i>=N)return head+mgEnd(F2.sc,N,"sfnew");
  const v=V[F2.r[F2.i]],key=`<div class="sfkey">${AB.map((a,j)=>`<span><b>${a}</b>${j+1}</span>`).join("")}</div>`;
  return head+`<div class="mgcard"><p class="tip"><b>Užuomina:</b> ${esc(v.h)}</p><p class="sfcode">${v.w.split(" ").map(p=>{const t=[...p].map(ch=>AB.indexOf(ch)+1);return t.map((n,i)=>`<span class="sfn">${n}${i<t.length-1?"-":""}</span>`).join("<wbr>")}).join(`<wbr><span class="sfn"> / </span><wbr>`)}</p>${v.w.includes(" ")?`<p class="tip">Ženklas „/“ – tarpas tarp žodžių.</p>`:""}${key}
  ${F2.res==="ok"?`<p class="done-msg">Teisingai! <b>${esc(v.w)}</b>. ${esc(v.e||"")}</p><div class="row"><button class="btn" data-mg="sfnext">${F2.i+1<N?"Kitas šifras →":"Baigti"}</button></div>`
  :`<div class="row"><input class="sfin" id="sfin" autocomplete="off" autocapitalize="characters" spellcheck="false" aria-label="Iššifruotas žodis" value="${esc(F2.g||"")}"><button class="btn" data-mg="sfchk">Tikrinti</button></div>${F2.res==="no"?`<p class="mgh no">Ne. Patikrink kiekvieną skaičių pagal raktą${F2.tries>=2?`. Pirmos raidės: <b>${esc(v.w.slice(0,Math.min(F2.tries,v.w.length-1)))}</b>…`:"."}</p>`:""}`}</div>
  <div class="row"><button class="btn ghost sm" data-mg="sfnew">↻ Nauji šifrai</button></div>`}

/* 16. Greitas rūšiavimas (pvz., „Abraomas ar Jėzus?“): žodžiai iš modulio rūšiavimo užduočių su tomis pačiomis grupėmis */
const RU_N=12;
function ruPool(){const g=D.mgd&&D.mgd.rus&&D.mgd.rus.g;if(!g)return[];const m=new Map();const add=x=>{if(!x||x.k!=="sort"||JSON.stringify(x.g)!==JSON.stringify(g))return;x.items.forEach(([w,gi])=>{if(m.has(w)&&m.get(w)!==gi)m.set(w,-1);else m.set(w,gi)})};
  D.topics.forEach(t=>["q","h","kh"].forEach(k=>(t[k]||[]).forEach(q=>{add(q);add(q.alt)})));return[...m].filter(([w,c])=>c>=0)}
function mgRU(){const st=mgS(),Cf=D.mgd&&D.mgd.rus;if(!Cf)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.ru||!Array.isArray(st.ru.r)){const P=ruPool(),sd=newSeed();st.ru={seed:sd,i:0,sc:0,ser:0,top:0,pick:null,best:(st.ru&&st.ru.best)||0,r:shuf(P,sd+"ru").map(x=>x[0]).slice(0,RU_N)};save()}
  const R=st.ru,N=R.r.length;
  const head=mgHead(Cf.t,Cf.d,R.i,N,R.sc)+`<div class="rsbar"><span>🔥 Serija: <b>${R.ser}</b></span><span>🏆 Ilgiausia: <b>${Math.max(R.top,R.best)}</b></span></div>`;
  if(R.i>=N){if(R.top>R.best){R.best=R.top;save()}return head+mgEnd(R.sc,N,"runew")}
  const [w,c]=R.r[R.i],done=R.pick!=null,ok=done&&R.pick===c;
  return head+`<div class="mgcard kcard"><div class="ldword">${esc(w)}</div><div class="ldopts" style="grid-template-columns:1fr 1fr">${Cf.g.map((g,i)=>`<button class="opt ${done?(i===c?"right":i===R.pick?"wrong":""):""}" data-mg="ruans" data-i="${i}" ${done?"disabled":""}>${esc(Cf.l?Cf.l[i]:g)}</button>`).join("")}</div>
  ${done?`<p class="done-msg ${ok?"":"rsno"}">${ok?"Teisingai!":"Ne."} ${esc(w.charAt(0).toUpperCase()+w.slice(1))} → <b>${esc(Cf.g[c])}</b>.</p>${ok?"":`<div class="row"><button class="btn" data-mg="runext">${R.i+1<N?"Toliau →":"Baigti"}</button></div>`}`:""}</div>
  <div class="row"><button class="btn ghost sm" data-mg="runew">↻ Nauji žodžiai</button></div>`}

/* 17. Klausyk ir parašyk (anglų k.): žodis ištariamas, vaikas jį parašo. Žodžiai – tik iš modulio atmintinės. */
const KA_N=8;
const kaNorm=x=>String(x||"").replace(/[’‘`]/g,"'").trim().replace(/[.!?]+$/,"").replace(/[\s-]+/g,"").toLowerCase();
function mgKA(){const st=mgS(),V=(D.mgd&&D.mgd.klausyk)||[];if(!V.length)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.ka||!Array.isArray(st.ka.r)){const sd=newSeed();st.ka={seed:sd,i:0,sc:0,tries:0,help:false,res:null,g:"",note:"",r:shuf(V.map((_,i)=>i),sd+"ka").map(x=>x[0]).slice(0,KA_N)};save()}
  const A=st.ka,N=A.r.length,tts=canSay("hello");
  const head=mgHead("Klausyk ir parašyk",tts?"Paspausk 🔊, įsiklausyk ir parašyk žodį angliškai. Gali klausyti kiek nori kartų.":"Šiame įrenginyje garsas neveikia, todėl matysi žodžio reikšmę lietuviškai, pirmą raidę ir kiek raidžių yra žodyje. Parašyk jį angliškai.",A.i,N,A.sc);
  if(A.i>=N)return head+mgEnd(A.sc,N,"kanew");
  const v=V[A.r[A.i]],showH=!tts||v.hs||A.help||A.tries>=1,done=A.res==="ok"||A.res==="shown";
  let body=tts?`<div class="row kaplay"><button class="btn" data-mg="kaplay">🔊 Klausyti</button><button class="btn ghost" data-mg="kaslow">🐢 Lėčiau</button></div>`:"";
  body+=showH?`<p class="tip" style="text-align:center"><b>Reikšmė:</b> ${esc(v.h)}</p>`:"";
  if(!tts&&!done)body+=`<p class="kapat" aria-label="Raidžių skaičius">${[...v.w].map((ch,j)=>ch===" "?"&nbsp;&nbsp;":ch==="-"?"-":j===0?esc(ch):"_").join(" ")}</p>`;
  if(done)body+=`<p class="done-msg ${A.res==="ok"?"":"rsno"}">${A.res==="ok"?"Teisingai!":"Teisingai rašoma:"} <b>${esc(v.w)}</b>${tts?" "+spk(v.w):""} – ${esc(v.h)}${A.note?`<br>${esc(A.note)}`:""}</p><div class="row"><button class="btn" data-mg="kanext">${A.i+1<N?"Kitas žodis →":"Baigti"}</button></div>`;
  else body+=`<div class="row"><input class="sfin kain" id="kain" lang="en" placeholder="Rašyk čia" autocomplete="off" autocapitalize="off" autocorrect="off" spellcheck="false" aria-label="Žodis angliškai" value="${esc(A.g||"")}"><button class="btn" data-mg="kachk">Tikrinti</button></div>${A.res==="no"?`<p class="mgh no">Ne. ${A.tries===1?(tts?(v.hs||A.help?"Paklausyk dar kartą ir pagalvok apie žodžio reikšmę.":"Paklausyk dar kartą. Dabar matai ir žodžio reikšmę."):"Pabandyk dar kartą."):`Žodis prasideda taip: <b>${esc(v.w.slice(0,Math.min(A.tries-1,Math.max(1,v.w.length-1))))}</b>…`}</p>`:""}<div class="row">${tts&&!showH?`<button class="btn ghost sm" data-mg="kahelp">Užuomina</button>`:""}${A.tries>=2?`<button class="btn ghost sm" data-mg="kashow">Rodyti atsakymą</button>`:""}</div>`;
  return head+`<div class="mgcard">${body}</div><div class="row"><button class="btn ghost sm" data-mg="kanew">↻ Nauji žodžiai</button></div>`}

/* 18. Kas aš? (gamta): užuominos atsiveria po vieną, vaikas atspėja. Užuominos – tik iš vadovėlio atmintinės. */
const KS_N=6;
function mgKS(){const st=mgS(),V=(D.mgd&&D.mgd.kasas)||[];if(!V.length)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.ks||!Array.isArray(st.ks.r)){const sd=newSeed();st.ks={seed:sd,i:0,sc:0,stars:0,c:1,bad:[],ok:false,r:shuf(V.map((_,i)=>i),sd+"ks").map(x=>x[0]).slice(0,Math.min(KS_N,V.length))};save()}
  const K=st.ks,N=K.r.length;
  const head=mgHead((D.mgl&&D.mgl.kasas)||"Kas aš?","Perskaityk užuominą ir atspėk. Jei nežinai – atverk kitą užuominą. Kuo mažiau užuominų prireiks, tuo daugiau žvaigždučių!",K.i,N,K.sc)+`<div class="rsbar"><span>⭐ Žvaigždutės: <b>${K.stars}</b></span></div>`;
  if(K.i>=N)return head+mgEnd(K.sc,N,"ksnew");
  const q=V[K.r[K.i]],cs=q.c.slice(0,K.ok?q.c.length:K.c),opts=shuf(q.o.map((o,j)=>[o,j]),K.seed+"o"+K.i).map(x=>x[0]);
  let body=`<ol class="kscl">${cs.map((c,j)=>`<li><b>${j+1} užuomina.</b> ${esc(c)}</li>`).join("")}</ol>`;
  body+=`<div class="qkopts">${opts.map(([o,j])=>`<button class="opt ${K.ok&&o===q.a?"right":K.bad.includes(j)?"wrong":""}" data-mg="ksans" data-i="${j}" ${K.ok||K.bad.includes(j)?"disabled":""}>${esc(o)}</button>`).join("")}</div>`;
  if(K.ok)body+=`<p class="done-msg">Teisingai! <b>${esc(q.a)}</b>.${q.e?" "+esc(q.e):""} ${K.bad.length?"":"⭐".repeat(Math.max(1,q.c.length-K.c+1))}</p><div class="row"><button class="btn" data-mg="ksnext">${K.i+1<N?"Kitas →":"Baigti"}</button></div>`;
  else{if(K.bad.length)body+=`<p class="mgh no">Ne.${K.rv?" Perskaityk naują užuominą.":K.c<q.c.length?" Atverk kitą užuominą.":" Perskaityk visas užuominas dar kartą."}</p>`;
    if(K.c<q.c.length)body+=`<div class="row"><button class="btn ghost sm" data-mg="ksmore">Kita užuomina</button></div>`}
  return head+`<div class="mgcard">${body}</div><div class="row"><button class="btn ghost sm" data-mg="ksnew">↻ Nauji klausimai</button></div>`}

/* 19. Pataisyk sveikinimą (lietuvių k., 3 kl.): atviruke trūksta vienos dalies – kurios? Kas ten turėtų būti? */
const AT_N=6;
function mgAT(){const st=mgS(),Cf=D.mgd&&D.mgd.atvirukas;if(!Cf||!Cf.cards||!Cf.cards.length)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  const P=Cf.parts,C=Cf.cards;
  if(!st.at||!Array.isArray(st.at.r)){const sd=newSeed();const cards=shuf(C.map((_,i)=>i),sd+"at").map(x=>x[0]).slice(0,Math.min(AT_N,C.length));
    const miss=shuf(P.map((_,i)=>i),sd+"am").map(x=>x[0]);st.at={seed:sd,i:0,sc:0,step:0,bad1:[],bad2:[],r:cards.map((c,k)=>[c,miss[k%P.length]])};save()}
  const T=st.at,N=T.r.length;
  const head=mgHead("Pataisyk sveikinimą",esc(Cf.d||"Atviruke trūksta vienos dalies. Surask, kurios, ir pasirink, ką ten reikia parašyti."),T.i,N,T.sc);
  if(T.i>=N)return head+mgEnd(T.sc,N,"atnew");
  const [ci,mi]=T.r[T.i],card=C[ci],fixed=T.step>=2;
  const lines=card.map((x,j)=>j===mi&&!fixed?`<p class="atmiss">${T.step===1?"…":"?"}</p>`:`<p class="${["atk","ats","atl","atw","atd"][j]||""} ${j===mi?"atfix":""}">${esc(x)}</p>`).join("");
  let body=`<div class="atv">${lines}</div>`;
  if(T.step===0)body+=`<p class="tip" style="text-align:center"><b>Kurios dalies trūksta?</b></p><div class="qkopts">${P.map((p,j)=>`<button class="opt ${T.bad1.includes(j)?"wrong":""}" data-mg="at1" data-i="${j}" ${T.bad1.includes(j)?"disabled":""}>${esc(p[0])}</button>`).join("")}</div>${T.bad1.length?`<p class="mgh no">Ne. Pažiūrėk, kurioje vietoje yra tarpas, ir prisimink dalių tvarką: ${P.map(p=>p[0]).join(" → ")}.</p>`:""}`;
  else if(T.step===1){const others=shuf(C.map((_,k)=>k).filter(k=>k!==ci),T.seed+"x"+T.i).map(x=>x[0]);const ds=shuf(P.map((_,j)=>j).filter(j=>j!==mi),T.seed+"y"+T.i).map(x=>x[0]).slice(0,2).map((j,n)=>C[others[n%others.length]][j]);
    if(mi===3){const fm=x=>/^Tavo/.test(x)?"T":/^Jūsų/.test(x)?"J":"";const f0=fm(card[3]),wr=others.map(k=>C[k][3]).find(x=>fm(x)&&fm(x)!==f0);if(f0&&wr)ds[0]=wr}
    const opts=shuf([[card[mi],1],...ds.map(x=>[x,0])],T.seed+"z"+T.i).map(x=>x[0]);
    body+=`<p class="tip" style="text-align:center">Teisingai – trūksta: <b>${esc(P[mi][0])}</b> (${esc(P[mi][1])}). <b>Kas čia tinka?</b></p><div class="qkopts">${opts.map(([o,r])=>`<button class="opt ${T.bad2.includes(o)?"wrong":""}" data-mg="at2" data-v="${esc(o)}" ${T.bad2.includes(o)?"disabled":""}>${esc(o)}</button>`).join("")}</div>${T.bad2.length?`<p class="mgh no">Ne. ${mi===3&&T.bad2.some(x=>/^(Tavo|Jūsų)/.test(x))?"Pažiūrėk į kreipinį: kai rašome vienam artimam žmogui – „Tavo“, kai keliems žmonėms arba mandagiai – „Jūsų“.":`Ieškok to, kas tinka dalyje „${esc(P[mi][0])}“ (${esc(P[mi][1])}).`}</p>`:""}`}
  else body+=`<p class="done-msg">Teisingai! Atvirukas pataisytas.</p><div class="row"><button class="btn" data-mg="atnext">${T.i+1<N?"Kitas atvirukas →":"Baigti"}</button></div>`;
  return head+`<div class="mgcard">${body}</div><div class="row"><button class="btn ghost sm" data-mg="atnew">↻ Nauji atvirukai</button></div>`}

/* 20. Klaidų medžioklė: sakinyje viena klaida (faktas iš atmintinės). Paliesk klaidingą žodį, tada pasirink, kaip pataisyti. */
const KM_N=6;
function mgKL(){const st=mgS(),V=(D.mgd&&D.mgd.klaida)||[];if(!V.length)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.kl2||!Array.isArray(st.kl2.r)){const sd=newSeed();st.kl2={seed:sd,i:0,sc:0,step:0,bad1:[],bad2:[],r:shuf(V.map((_,i)=>i),sd+"kl").map(x=>x[0]).slice(0,Math.min(KM_N,V.length))};save()}
  const K=st.kl2,N=K.r.length;
  const head=mgHead((D.mgl&&D.mgl.klaida)||"Klaidų medžioklė","Kiekviename sakinyje paslėpta viena klaida. Paliesk klaidingą žodį, tada pasirink, kaip jį pataisyti.",K.i,N,K.sc);
  if(K.i>=N)return head+mgEnd(K.sc,N,"klnew");
  const q=V[K.r[K.i]],toks=q.s.split(" "),fixed=K.step>=2;
  const sent=toks.map((t,j)=>{const core=t.replace(/[.,!?:;„“–]+$/,""),tail=t.slice(core.length);if(!core)return esc(t);
    if(j===q.w&&K.step>=1)return`<span class="klw ${fixed?"klok":"klbad"}">${esc(fixed?q.f:core)}</span>${esc(tail)}`;
    return K.step===0?`<button class="tapw ${K.bad1.includes(j)?"wrong":""}" data-mg="kltap" data-i="${j}" ${K.bad1.includes(j)?"disabled":""}>${esc(core)}</button>${esc(tail)}`:esc(t)}).join(" ");
  let body=`<p class="klsent">${sent}</p>`;
  if(K.step===0)body+=K.bad1.length?`<p class="mgh no">Ne. Šis žodis teisingas – ieškok kito.</p>`:"";
  else if(K.step===1){const opts=shuf(q.o.map(o=>[o]),K.seed+"o"+K.i).map(x=>x[0][0]);
    body+=`<p class="tip" style="text-align:center">Radai klaidą! <b>Kaip turėtų būti?</b></p><div class="qkopts">${opts.map(o=>`<button class="opt ${K.bad2.includes(o)?"wrong":""}" data-mg="klfix" data-v="${esc(o)}" ${K.bad2.includes(o)?"disabled":""}>${esc(o)}</button>`).join("")}</div>${K.bad2.length?`<p class="mgh no">Ne. Prisimink atmintinę ir pabandyk dar kartą.</p>`:""}`}
  else body+=`<p class="done-msg">Teisingai! ${esc(q.e||"")}</p><div class="row"><button class="btn" data-mg="klnext">${K.i+1<N?"Kitas sakinys →":"Baigti"}</button></div>`;
  return head+`<div class="mgcard">${body}</div><div class="row"><button class="btn ghost sm" data-mg="klnew">↻ Nauji sakiniai</button></div>`}

/* 21. Pulso laboratorija: vaikas pats matuoja pulsą (30 s · 2) ramybėje ir po 20 pritūpimų – vadovėlio p. 129 metodas. Duomenys niekur nesiunčiami. */
let PU_T=null;
function mgPU(){const st=mgS();if(!st.pu)st.pu={step:0,a:null,b:null};const P=st.pu,C=(D.mgd&&D.mgd.pulsas)||{};
  const head=mgHead("Pulso laboratorija",esc(C.d||"Išmatuok savo pulsą taip, kaip mokoma vadovėlyje: skaičiuok tvinksnius 30 sekundžių ir padaugink iš 2."),0,0,0).replace(/<div class="pgbar">[\s\S]*?<\/div>/,"");
  const timer=(lbl,act)=>`<div class="putimer" id="putimer">${PU_T&&window.PU_LEFT?window.PU_LEFT:30}</div><div class="row"><button class="btn" data-mg="${act}" id="pustart" ${PU_T?"disabled":""}>${PU_T?"Skaičiuok…":"▶ "+lbl}</button></div>`;
  const inp=(id,act)=>`<p class="tip" style="text-align:center"><b>Kiek tvinksnių suskaičiavai per 30 sekundžių?</b></p><div class="row"><input class="sfin kain" id="${id}" inputmode="numeric" autocomplete="off" placeholder="Skaičius" aria-label="Tvinksnių skaičius"><button class="btn" data-mg="${act}">Skaičiuoti</button></div>${P.warn?`<p class="mgh no">${esc(P.warn)}</p>`:""}`;
  const pl=(n,a,b,c)=>{const t=n%10,h=n%100;return t===1&&h!==11?a:t>=2&&t<=9&&!(h>=12&&h<=19)?b:c},res=(n,lbl)=>`<p class="done-msg">${lbl}: <b>${n} · 2 = ${n*2}</b> ${pl(n*2,"tvinksnis","tvinksniai","tvinksnių")} per minutę.</p>`;
  let body="";
  if(P.step===0)body=`<ol class="kscl"><li>Atsisėsk ir ramiai pasėdėk.</li><li>Susirask pulsą: priglausk du pirštus prie kaklo šono arba prie vidinės riešo pusės (vadovėlio p. 129, 2 pav.).</li><li>Paspausk mygtuką ir skaičiuok tvinksnius, kol laikmatis pasieks 0.</li></ol>`+timer("Pradėti 30 s","pugo");
  else if(P.step===1)body=inp("puin","pua");
  else if(P.step===2)body=res(P.a,"Tavo pulsas ramybėje")+`<ol class="kscl"><li>Dabar padaryk 20 pritūpimų.</li><li>Iškart po to vėl susirask pulsą ir paspausk mygtuką.</li></ol><p class="tip">Jei blogai jautiesi ar svaigsta galva – sustok ir pasakyk suaugusiajam.</p>`+timer("Pradėti 30 s","pugo2");
  else if(P.step===3)body=res(P.a,"Ramybėje")+inp("puin","pub");
  else{const d=P.b*2-P.a*2;body=res(P.a,"Ramybėje")+res(P.b,"Po 20 pritūpimų")+(d>0?`<p class="tip">Po pritūpimų pulsas padidėjo <b>${d}</b> ${pl(d,"tvinksniu","tvinksniais","tvinksnių")} per minutę. Aktyviai judant ląstelėms reikia daugiau deguonies, todėl širdis greičiau varinėja kraują (vadovėlio p. 128–131).</p>`:`<p class="tip">Paprastai po judėjimo pulsas būna didesnis. Gal suklydai skaičiuodamas? Pamatuok dar kartą.</p>`)}
  return head+`<div class="mgcard">${body}</div><div class="row"><button class="btn ghost sm" data-mg="punew">↻ Matuoti iš naujo</button></div><p class="tip">Matavimai lieka tik šiame įrenginyje.</p>`}

/* 22. Kur yra? (anglų k., 3 kl.): prielinksniai behind, in front of, next to, between (vadovėlio p. 25). */
const KUR_N=8;
const mgFb=()=>setTimeout(()=>{const e=app.querySelector(".mgcard .mgh, .mgcard .done-msg");if(e){const r=e.getBoundingClientRect();if(r.bottom>innerHeight-8||r.top<60)e.scrollIntoView({block:"center",behavior:"smooth"})}},30);
const mgTop=()=>setTimeout(()=>{const e=app.querySelector(".mgcard");if(e)e.scrollIntoView({block:"start"})},0);
const KUR_SCENE=(it,z,tap,mark)=>{const ZP={between:[131,178,50],behind:[246,124,70],front:[206,212,58],next:[330,178,44]};
  const em=(zz)=>{const [x,y,f]=ZP[zz];return`<text x="${x}" y="${y}" font-size="${f}" text-anchor="middle" dominant-baseline="middle">${it}</text>`};
  const chair=`<g fill="#9a6b3f"><rect x="40" y="96" width="10" height="104" rx="3"/><rect x="40" y="150" width="56" height="10" rx="3"/><rect x="86" y="150" width="8" height="50" rx="3"/><rect x="40" y="96" width="10" height="64"/></g>`;
  const table=`<g><rect x="178" y="150" width="10" height="50" rx="3" fill="#c08a4e"/><rect x="288" y="150" width="10" height="50" rx="3" fill="#c08a4e"/><rect x="172" y="128" width="132" height="30" rx="3" fill="#f3d36b" stroke="#c9a227" stroke-width="2"/><rect x="166" y="120" width="144" height="12" rx="4" fill="#c08a4e"/></g>`;
  const zr={between:[104,142,56,72],behind:[200,70,104,50],front:[168,178,80,60],next:[312,140,48,74]};
  const zones=tap?Object.entries(zr).map(([k,[x,y,w,h]])=>`<rect class="kurz ${mark&&mark[k]||""}" data-mg="kurz" data-z="${k}" tabindex="0" role="button" aria-label="${k}" x="${x}" y="${y}" width="${w}" height="${h}" rx="10"/>`).join(""):"";
  return`<svg class="kursvg" viewBox="0 0 360 240" role="img" aria-label="Kambarys: kėdė ir stalas"><rect x="0" y="0" width="360" height="150" fill="#eef4fb"/><rect x="0" y="150" width="360" height="90" fill="#d9c7a7"/>${z==="behind"?em(z):""}${chair}${table}${z&&z!=="behind"?em(z):""}${zones}</svg>`};
function mgKUR(){const st=mgS(),Cf=D.mgd&&D.mgd.kur;if(!Cf)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  const I=Cf.items,Z=Cf.zones,ZK=Object.keys(Z);
  if(!st.kur||!Array.isArray(st.kur.r)){const sd=newSeed();const its=shuf(I.map((_,i)=>i),sd+"i").map(x=>x[0]),zs=shuf(ZK.map(z=>z),sd+"z").map(x=>x[0]);
    st.kur={seed:sd,i:0,sc:0,bad:[],ok:false,r:Array.from({length:KUR_N},(_,k)=>[its[k%its.length],zs[(k+Math.floor(k/ZK.length))%ZK.length],k%2])};save()}
  const K=st.kur,N=K.r.length,tts=canSay("Where is it?");
  const head=mgHead("Kur yra?","Perskaityk (ar paklausyk 🔊) ir paliesk vietą arba pasirink atsakymą.",K.i,N,K.sc);
  if(K.i>=N)return head+mgEnd(K.sc,N,"kurnew");
  const [ii,z,mode]=K.r[K.i],it=I[ii],pl=!!it.pl,q=(pl?"Where are the ":"Where's the ")+it.w+"?",ans=(pl?"They're ":"It's ")+Z[z].e+".",say=q+" "+ans;
  let body="";
  if(mode===0){const mark={};K.bad.forEach(b=>mark[b]="wrong");if(K.ok)mark[z]="right";
    body=`<p class="kurq"><b>${esc(q)}</b><br>${esc(ans)} ${spk(say,"sakinį")}</p><p class="tip" style="text-align:center">Paliesk vietą, kur yra ${esc(it.lt)}.</p>`+KUR_SCENE(it.e,K.ok?z:null,!K.ok,mark);
    if(K.bad.length&&!K.ok){const pv=K.bad[K.bad.length-1],nb=[z,pv].every(x=>x==="next"||x==="between");const cap=x=>{const w=Z[x].e.split(" the ")[0];return"„"+w.charAt(0).toUpperCase()+w.slice(1)+"“"};body+=`<p class="mgh no">Ne. ${esc(cap(z))} – ${esc(Z[z].lt)}.${nb?" Between – tarp dviejų daiktų (kėdės ir stalo), next to – šalia vieno daikto.":""} Pabandyk dar kartą.</p>`}}
  else{const opts=shuf(ZK.map(x=>x),K.seed+"o"+K.i).map(x=>x[0]);
    body=`<p class="kurq"><b>${esc(q)}</b> ${spk(q,"klausimą")}</p>`+KUR_SCENE(it.e,z,false,null)+`<div class="qkopts">${opts.map(o=>{const t=(pl?"They're ":"It's ")+Z[o].e+".";return`<button class="opt ${K.ok&&o===z?"right":K.bad.includes(o)?"wrong":""}" data-mg="kuro" data-z="${o}" ${K.ok||K.bad.includes(o)?"disabled":""}>${esc(t)}</button>`}).join("")}</div>`;
    if(K.bad.length&&!K.ok)body+=`<p class="mgh no">Ne. Pažiūrėk dar kartą: ${ZK.map(x=>`${Z[x].e.split(" the ")[0]} – ${Z[x].lt}`).join(", ")}.</p>`}
  if(K.ok)body+=`<p class="done-msg">Teisingai! ${esc(ans)} – ${esc(it.lt.charAt(0).toUpperCase()+it.lt.slice(1))} ${esc(Z[z].lt2)}.</p><div class="row"><button class="btn" data-mg="kurnext">${K.i+1<N?"Toliau →":"Baigti"}</button></div>`;
  return head+`<div class="mgcard">${body}</div><div class="row"><button class="btn ghost sm" data-mg="kurnew">↻ Naujos užduotys</button></div>`}

/* 23. Sudėliok pokalbį (anglų k., 5 kl.): klausimas ir trumpas atsakymas iš kortelių (Present simple). */
const POK_N=6;
function mgPOK(){const st=mgS(),V=(D.mgd&&D.mgd.pokalbis)||[];if(!V.length)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  if(!st.pok||!Array.isArray(st.pok.r)){const sd=newSeed();st.pok={seed:sd,i:0,sc:0,step:0,line:[],bad:0,r:shuf(V.map((_,i)=>i),sd+"p").map(x=>x[0]).slice(0,Math.min(POK_N,V.length))};save()}
  const P=st.pok,N=P.r.length,v=V[P.r[P.i]||0],tts=canSay("Hello");
  const head=mgHead("Sudėliok pokalbį","Iš kortelių sudėliok klausimą, o paskui – trumpą atsakymą. Dvi kortelės nereikalingos – žiūrėk atidžiai!",P.i,N,P.sc);
  if(P.i>=N)return head+mgEnd(P.sc,N,"poknew");
  if(P.step===2){const all=v.q.join(" ")+" "+v.a.join(" ");
    return head+`<div class="mgcard"><div class="pokdlg"><p>🧒 <b>${esc(v.q.join(" "))}</b></p><p>👧 <b>${esc(v.a.join(" "))}</b> ${tts?spk(all,"pokalbį"):""}</p></div><p class="done-msg">Teisingai! ${esc(v.e||"")}</p><div class="row"><button class="btn" data-mg="poknext">${P.i+1<N?"Kitas pokalbis →":"Baigti"}</button></div></div>`}
  const tiles=P.step===0?v.q.concat(v.qx):v.a.concat(v.ax),bank=shuf(tiles.map((t,j)=>[t,j]),P.seed+"b"+P.i+"s"+P.step).map(x=>x[0]);
  const used=new Set(P.line);
  const done=P.step===1?`<div class="pokdlg"><p>🧒 <b>${esc(v.q.join(" "))}</b></p></div><p class="tip" style="text-align:center">Atsakyk trumpai: <b>${esc(v.ctx)}</b></p>`:`<p class="tip" style="text-align:center">Sudėliok klausimą${v.lt?`: <b>${esc(v.lt)}</b>`:""}</p>`;
  return head+`<div class="mgcard">${done}<div class="pokline" aria-label="Tavo sakinys">${P.line.length?P.line.map((j,k)=>`<button class="poktile on" data-mg="pokrm" data-k="${k}">${esc(tiles[j])}</button>`).join(""):`<span class="pokph">Spausk korteles žemiau…</span>`}</div>
    <div class="pokbank">${bank.map(([t,j])=>`<button class="poktile" data-mg="pokadd" data-j="${j}" ${used.has(j)?"disabled":""}>${esc(t)}</button>`).join("")}</div>
    ${P.bad&&P.showh?`<p class="mgh no">Ne. ${P.ord?(P.step===0?"Kortelės tinkamos, bet tvarka ne. Klausimas: Do / Does + kas + veiksmažodis + … ?":"Kortelės tinkamos, bet tvarka ne. Atsakymas: Yes / No, + kas + do / does / don't / doesn't."):esc(P.step===0?v.hq:v.ha)}</p>`:""}
    <div class="row"><button class="btn" data-mg="pokchk" ${P.line.length?"":"disabled"}>Tikrinti</button><button class="btn ghost sm" data-mg="pokclr">Išvalyti</button></div></div><div class="row"><button class="btn ghost sm" data-mg="poknew">↻ Nauji pokalbiai</button></div>`}

/* 24. Kūno žemėlapis (gamta, 5 kl.): paliesk organą schemoje arba atpažink pažymėtą (vadovėlio p. 121, 124, 129 paveikslai). */
const KZ_N=10;
function mgKZ(){const st=mgS(),Cf=D.mgd&&D.mgd.kunas;if(!Cf)return"<p>Šis žaidimas šiam dalykui neskirtas.</p>";
  const L=[];Cf.scenes.forEach((sc,si)=>sc.organs.forEach((o,oi)=>L.push([si,oi])));
  if(!st.kz||!Array.isArray(st.kz.r)){const sd=newSeed();st.kz={seed:sd,i:0,sc:0,bad:[],ok:false,r:shuf(L,sd+"k").map(x=>x[0]).slice(0,Math.min(KZ_N,L.length)).map((x,k)=>[x[0],x[1],k%2])};save()}
  const K=st.kz,N=K.r.length;
  const head=mgHead("Kūno žemėlapis","Paliesk paveikslėlyje nurodytą organą arba atpažink pažymėtą organą. Schema supaprastinta pagal vadovėlio paveikslus.",K.i,N,K.sc);
  if(K.i>=N)return head+mgEnd(K.sc,N,"kznew");
  const [si,oi,mode]=K.r[K.i],sc=Cf.scenes[si],o=sc.organs[oi];
  const svg=`<svg class="kzsvg ${mode===1?"kzname":""}" viewBox="${sc.vb||"0 0 300 430"}" role="img" aria-label="${esc(sc.t)}">${sc.base}${sc.organs.map((x,j)=>`<g class="kzo ${mode===1&&j===oi?"kzhi":""} ${K.ok&&j===oi?"kzok":""} ${mode===0&&K.bad.includes(j)?"kzbad":""}" ${mode===0&&!K.ok?`data-mg="kzt" data-o="${j}" tabindex="0" role="button" aria-label="Organas"`:""}>${x.svg}</g>`).join("")}</svg>`;
  let body=`<p class="tip" style="text-align:center"><b>${esc(sc.t)}</b></p>`;
  if(mode===0)body+=`<p class="kurq">Paliesk: <b>${esc(o.n)}</b></p>`+svg+(K.bad.length&&!K.ok?`<p class="mgh no">Ne. Tai – ${esc(sc.organs[K.last!=null?K.last:K.bad[K.bad.length-1]].n.toLowerCase())}. Ieškok dar.</p>`:"");
  else{const opts=shuf(sc.organs.map((x,j)=>j).filter(j=>j!==oi),K.seed+"d"+K.i).map(x=>x[0]).slice(0,3).concat([oi]);const O=shuf(opts.map(j=>[j]),K.seed+"o"+K.i).map(x=>x[0][0]);
    body+=`<p class="kurq">Kaip vadinasi <b>pažymėtas</b> organas?</p>`+svg+`<div class="qkopts">${O.map(j=>`<button class="opt ${K.ok&&j===oi?"right":K.bad.includes(j)?"wrong":""}" data-mg="kzn" data-o="${j}" ${K.ok||K.bad.includes(j)?"disabled":""}>${esc(sc.organs[j].n)}</button>`).join("")}</div>`+(K.bad.length&&!K.ok?`<p class="mgh no">Ne. Pažiūrėk, kur yra mirksintis organas, ir pabandyk dar kartą.</p>`:"")}
  if(K.ok)body+=`<p class="done-msg">Teisingai! <b>${esc(o.n)}</b> – ${esc(o.e)}</p><div class="row"><button class="btn" data-mg="kznext">${K.i+1<N?"Toliau →":"Baigti"}</button></div>`;
  return head+`<div class="mgcard">${body}</div><div class="row"><button class="btn ghost sm" data-mg="kznew">↻ Naujos užduotys</button></div>`}

function mgRender(h){if(h==="sargas")return mgRS();if(h==="traukinys")return mgTR();if(h==="detektyvas")return mgLD();if(h==="kkk")return mgKK();if(h==="fabrikas")return mgFB();if(h==="kalve")return mgKV();if(h==="kelias")return mgML();if(h==="seka"){const o=mgSQ();setTimeout(sqTick,0);return o}if(h==="sifras")return mgSF();if(h==="rus")return mgRU();if(h==="klausyk")return mgKA();if(h==="kasas")return mgKS();if(h==="atvirukas")return mgAT();if(h==="klaida")return mgKL();if(h==="pulsas")return mgPU();if(h==="kur")return mgKUR();if(h==="pokalbis")return mgPOK();if(h==="kunas")return mgKZ();if(h==="krepsiai")return mgKR();const out=h==="zingsniai"?mgZ():h==="picos"?mgP():h==="tiese"?mgT():h==="svarstykles"?mgS4():mgQ();if(MGFOC){MGFOC=false;setTimeout(()=>{const f=[...app.querySelectorAll(".mgi")].find(x=>!x.value);if(f)f.focus({preventScroll:false})},30)}return out}
app.addEventListener("click",e=>{const b=e.target.closest("[data-mg]");if(!b||b.disabled)return;const a=b.dataset.mg,st=mgS();
  if(a==="znew"){delete st.z;save();rer();return}
  if(a==="zchk")return mgZcheck();
  if(a==="znext"){MGFOC=true;const Z=st.z;Z.i++;Z.step=0;Z.tries=0;Z.help=false;Z.shown=[];save();render();scrollTo(0,0);return}
  if(a==="pnew"){delete st.p;save();rer();return}
  if(a==="ptap"){const P=st.p,i=+b.dataset.i,k=P.sel.indexOf(i);if(k>=0)P.sel.splice(k,1);else P.sel.push(i);save();rer();return}
  if(a==="pclr"){st.p.sel=[];save();rer();return}
  if(a==="pchk")return mgPcheck();
  if(a==="pnext"){const P=st.p;P.i++;P.sel=[];P.tries=0;P.res=null;save();render();scrollTo(0,0);return}
  if(a==="tnew"){delete st.t;save();rer();return}
  if(a==="ltap"){st.t.sel=+b.dataset.i;save();rer();return}
  if(a==="tchk"){const T=st.t,t=T.r[T.i];if(T.sel==null)return;T.res=T.sel===t.tick?"ok":"no";if(T.res==="ok")T.sc++;tone(T.res==="ok");save();rer();return}
  if(a==="tnext"){const T=st.t;T.i++;T.sel=null;T.res=null;save();render();scrollTo(0,0);return}
  if(a==="snew"){const hard=!!(st.s&&st.s.hard);delete st.s;st.s={hard};save();rer();return}
  if(a==="seasy"||a==="shard"){delete st.s;st.s={hard:a==="shard"};save();rer();return}
  if(a==="schk")return mgScheck();
  if(a==="snext"){MGFOC=true;const Q=st.s;Q.i++;Q.tries=0;Q.g=null;Q.res=null;save();render();scrollTo(0,0);return}
  if(a==="rnew"){const best=st.ra&&Math.max(st.ra.best||0,st.ra.top||0);delete st.ra;st.ra={best};save();rer();return}
  if(a==="rans"){const R=st.ra;if(!R||R.pick!=null)return;const q=rsGet(R.r[R.i]);if(!q)return;R.pick=+b.dataset.i;const ok=q.o[R.pick]===q.a;if(ok){R.sc++;R.ser++;R.top=Math.max(R.top,R.ser)}else R.ser=0;tone(ok);save();rer();return}
  if(a==="rnext"){const R=st.ra;R.i++;R.pick=null;save();render();scrollTo(0,0);return}
  if(a==="knew"){delete st.kr;save();rer();return}
  if(a==="kpick"){const K=st.kr;if(!K||K.pick!=null||K.i>=K.r.length)return;K.pick=+b.dataset.i;const ok=K.pick===K.r[K.i][0];if(ok)K.sc++;tone(ok);save();rer();if(ok){const at=K.i,sd0=K.seed;setTimeout(()=>{const k2=mgS().kr;if(k2&&k2.seed===sd0&&k2.i===at&&k2.pick!=null&&location.hash.slice(1).split("~")[0]==="krepsiai"){k2.i++;k2.pick=null;save();rer()}},1300)}return}
  if(a==="knext"){const K=st.kr;K.i++;K.pick=null;save();rer();return}
  if(a==="trnew"){delete st.tr;save();rer();return}
  if(a==="trpick")return trPick(+b.dataset.j);
  if(a==="trnext"){const T=st.tr;T.i++;T.w=0;T.miss=0;T.err=null;save();render();scrollTo(0,0);return}
  if(a==="ldnew"){const best=st.ld&&Math.max(st.ld.best||0,st.ld.top||0);delete st.ld;st.ld={best};save();rer();return}
  if(a==="ldans"){const R=st.ld;if(!R||R.pick!=null)return;R.pick=+b.dataset.i;const c=R.r[R.i][1],ok=R.pick===c;if(ok){R.sc++;R.ser++;R.top=Math.max(R.top,R.ser)}else R.ser=0;tone(ok);save();rer();if(ok){const at=R.i,sd0=R.seed;setTimeout(()=>{const r2=mgS().ld;if(r2&&r2.seed===sd0&&r2.i===at&&r2.pick!=null&&location.hash.slice(1).split("~")[0]==="detektyvas"){r2.i++;r2.pick=null;save();rer()}},1800)}return}
  if(a==="ldnext"){const R=st.ld;R.i++;R.pick=null;save();rer();return}

  if(a==="fbnew"){const best=st.fb&&Math.max(st.fb.best||0,st.fb.top||0);delete st.fb;st.fb={best};save();rer();return}
  if(a==="fbans"){const R=st.fb;if(!R||R.pick!=null)return;R.pick=+b.dataset.i;const c=fbData().w[R.r[R.i]][2],ok=R.pick===c;if(ok){R.sc++;R.ser++;R.top=Math.max(R.top,R.ser)}else R.ser=0;tone(ok);save();rer();if(ok){const at=R.i,sd0=R.seed;setTimeout(()=>{const r2=mgS().fb;if(r2&&r2.seed===sd0&&r2.i===at&&r2.pick!=null&&location.hash.slice(1).split("~")[0]==="fabrikas"){r2.i++;r2.pick=null;save();rer()}},2600)}return}
  if(a==="fbnext"){const R=st.fb;R.i++;R.pick=null;save();rer();return}
  if(a==="kvnew"){delete st.kv;save();rer();return}
  if(a==="kvb"){const K=st.kv;if(!K)return;const q=kvData()[K.r[K.i]];if(K.n>=q.b.length)return;const ok=b.dataset.v===q.b[K.n];if(ok){K.n++;K.err=null}else{K.err=b.dataset.v;K.miss++}tone(ok);save();rer();return}
  if(a==="kva"){const K=st.kv;if(!K||K.pick!=null)return;const q=kvData()[K.r[K.i]];K.pick=+b.dataset.i;const ok=q.o[K.pick]===q.a;if(ok&&!K.miss)K.sc++;tone(ok);save();rer();return}
  if(a==="kvnext"){const K=st.kv;K.i++;K.n=0;K.err=null;K.miss=0;K.pick=null;save();render();scrollTo(0,0);return}
  if(a==="mlnew"){const best=st.ml&&st.ml.best;delete st.ml;st.ml={seed:newSeed(),s:0,miss:0,err:null,best};save();rer();return}
  if(a==="mlans"){const M=st.ml;if(!M)return;const j=+b.dataset.j,ok=j===M.s;if(ok){M.s++;M.err=null;M.tr=[]}else{M.err=j;M.miss++;(M.tr=M.tr||[]).push(j)}tone(ok);save();rer();return}
  if(a==="sqnew"){const best=st.sq&&st.sq.best;st.sq={best};save();rer();return}
  if(a==="sqans"){const S2=st.sq;if(!S2)return;const i=+b.dataset.i,ok=i===S2.n;if(!S2.t0)S2.t0=Date.now();if(ok){S2.n++;S2.err=null;if(S2.n>=D.mgd.seka.items.length){S2.t1=Date.now();const sec=Math.round((S2.t1-S2.t0)/1e3);if(!S2.miss&&(!S2.best||sec<S2.best))S2.best=sec}}else{S2.err=i;S2.miss++}tone(ok);save();rer();return}
  if(a==="kanew"){delete st.ka;save();rer();return}
  if(a==="kaplay"||a==="kaslow"){const A=st.ka;if(!A)return;say(D.mgd.klausyk[A.r[A.i]].w,a==="kaslow"?.55:.85);return}
  if(a==="kahelp"){const A=st.ka;A.help=true;A.g=(document.getElementById("kain")||{}).value||"";save();rer();return}
  if(a==="kashow"){const A=st.ka;A.res="shown";A.note="";save();rer();return}
  if(a==="kachk"){const A=st.ka;if(!A)return;const v=D.mgd.klausyk[A.r[A.i]],g=(document.getElementById("kain")||{}).value||"";A.g=g;if(!g.trim()){const el=document.getElementById("kain");if(el)el.focus();return}
    const n=kaNorm(g),okW=[v.w,...(v.alt||[])].some(x=>kaNorm(x)===n);A.note="";
    if(okW){if(v.cap&&/^[a-z]/.test(g.trim()))A.note="Kitą kartą rašyk didžiąja raide: "+v.w+".";A.res="ok";if(!A.tries&&!A.help)A.sc++}else{A.res="no";A.tries++}
    tone(okW);save();rer();setTimeout(()=>{const el=okW?app.querySelector('[data-mg="kanext"]'):document.getElementById("kain");if(el)el.focus()},0);return}
  if(a==="kanext"){const A=st.ka;A.i++;A.tries=0;A.help=false;A.res=null;A.g="";A.note="";save();render();scrollTo(0,0);if(A.i<A.r.length){say(D.mgd.klausyk[A.r[A.i]].w);setTimeout(()=>{const el=document.getElementById("kain");if(el)el.focus({preventScroll:true})},0)}return}
  if(a==="ksnew"){delete st.ks;save();rer();return}
  if(a==="ksmore"){const K=st.ks;const q=D.mgd.kasas[K.r[K.i]];if(K.c<q.c.length)K.c++;K.rv=false;save();rer();return}
  if(a==="ksans"){const K=st.ks;if(!K||K.ok)return;const q=D.mgd.kasas[K.r[K.i]],j=+b.dataset.i,ok=q.o[j]===q.a;
    if(ok){K.ok=true;if(!K.bad.length){K.sc++;K.stars+=Math.max(1,q.c.length-K.c+1)}}else{K.bad.push(j);if(K.c<q.c.length){K.c++;K.rv=true}else K.rv=false}tone(ok);save();rer();return}
  if(a==="ksnext"){const K=st.ks;K.i++;K.c=1;K.bad=[];K.ok=false;K.rv=false;save();render();scrollTo(0,0);return}
  if(a==="atnew"){delete st.at;save();rer();return}
  if(a==="at1"){const T=st.at;if(!T||T.step!==0)return;const j=+b.dataset.i,ok=j===T.r[T.i][1];if(ok)T.step=1;else T.bad1.push(j);tone(ok);save();rer();return}
  if(a==="at2"){const T=st.at;if(!T||T.step!==1)return;const [ci,mi]=T.r[T.i],v=b.dataset.v,ok=v===D.mgd.atvirukas.cards[ci][mi];if(ok){T.step=2;if(!T.bad1.length&&!T.bad2.length)T.sc++}else T.bad2.push(v);tone(ok);save();rer();return}
  if(a==="atnext"){const T=st.at;T.i++;T.step=0;T.bad1=[];T.bad2=[];save();render();scrollTo(0,0);return}
  if(a==="klnew"){delete st.kl2;save();rer();return}
  if(a==="kltap"){const K=st.kl2;if(!K||K.step!==0)return;const q=D.mgd.klaida[K.r[K.i]],j=+b.dataset.i,ok=j===q.w;if(ok)K.step=1;else K.bad1.push(j);tone(ok);save();rer();return}
  if(a==="klfix"){const K=st.kl2;if(!K||K.step!==1)return;const q=D.mgd.klaida[K.r[K.i]],v=b.dataset.v,ok=v===q.f;if(ok){K.step=2;if(!K.bad1.length&&!K.bad2.length)K.sc++}else K.bad2.push(v);tone(ok);save();rer();return}
  if(a==="klnext"){const K=st.kl2;K.i++;K.step=0;K.bad1=[];K.bad2=[];save();render();scrollTo(0,0);return}
  if(a==="punew"){clearInterval(PU_T);PU_T=null;delete st.pu;save();rer();return}
  if(a==="pugo"||a==="pugo2"){if(PU_T)return;let t=30;const el=document.getElementById("putimer");b.disabled=true;b.textContent="Skaičiuok…";
    window.PU_LEFT=t;PU_T=setInterval(()=>{t--;window.PU_LEFT=t;const e2=document.getElementById("putimer");if(e2)e2.textContent=t;if(t<=0){clearInterval(PU_T);PU_T=null;tone(true);st.pu.step=a==="pugo"?1:3;st.pu.warn="";save();rer();setTimeout(()=>{const i=document.getElementById("puin");if(i)i.focus()},0)}},1000);return}
  if(a==="pua"||a==="pub"){const i=document.getElementById("puin"),raw=(i&&i.value||"").trim(),n=/^\d+$/.test(raw)?parseInt(raw,10):NaN;
    if(!(n>=15&&n<=120)){st.pu.warn=isNaN(n)?"Įrašyk skaičių (tik skaitmenis).":"Pasitikrink, ar teisingai suskaičiavai, ir pamatuok dar kartą.";st.pu.g=raw;save();rer();setTimeout(()=>{const j=document.getElementById("puin");if(j){j.value=raw;j.focus()}},0);return}
    st.pu.warn="";if(a==="pua"){st.pu.a=n;st.pu.step=2}else{st.pu.b=n;st.pu.step=4}save();rer();return}
  if(a==="kurnew"){delete st.kur;save();rer();return}
  if(a==="kurz"||a==="kuro"){const K=st.kur;if(!K||K.ok)return;const z0=K.r[K.i][1],z=b.dataset.z,ok=z===z0;if(ok){K.ok=true;if(!K.bad.length)K.sc++}else{K.bad=K.bad.filter(x=>x!==z);K.bad.push(z)}tone(ok);save();rer();mgFb();return}
  if(a==="kurnext"){const K=st.kur;K.i++;K.bad=[];K.ok=false;save();render();mgTop();return}
  if(a==="poknew"){delete st.pok;save();rer();return}
  if(a==="pokadd"||a==="pokrm"){if(Date.now()-(window.__pokT||0)<300)return;if(a==="pokrm")window.__pokT=Date.now();const P=st.pok;if(a==="pokadd"){const j=+b.dataset.j;if(!P.line.includes(j))P.line.push(j)}else P.line.splice(+b.dataset.k,1);P.showh=0;save();rer();return}
  if(a==="pokclr"){const P=st.pok;P.line=[];P.showh=0;save();rer();return}
  if(a==="pokchk"){const P=st.pok,v=D.mgd.pokalbis[P.r[P.i]],tiles=P.step===0?v.q.concat(v.qx):v.a.concat(v.ax),want=P.step===0?v.q:v.a,got=P.line.map(j=>tiles[j]),ok=got.length===want.length&&got.every((t,k)=>t===want[k]);P.ord=!ok&&got.length===want.length&&[...got].sort().join("|")===[...want].sort().join("|");P.showh=ok?0:1;
    if(ok){if(P.step===1&&!P.bad&&!P.bad0)P.sc++;if(P.step===0)P.bad0=P.bad;P.step++;P.line=[];P.bad=0;if(P.step===2&&canSay("Hello"))say(v.q.join(" ")+" "+v.a.join(" "))}else P.bad++;tone(ok);save();rer();mgFb();return}
  if(a==="poknext"){window.__pokT=Date.now();const P=st.pok;P.i++;P.step=0;P.line=[];P.bad=0;P.bad0=0;P.showh=0;save();render();mgTop();return}
  if(a==="kznew"){delete st.kz;save();rer();return}
  if(a==="kzt"||a==="kzn"){const K=st.kz;if(!K||K.ok)return;const oi=K.r[K.i][1],j=+b.dataset.o,ok=j===oi;K.last=j;if(ok){K.ok=true;if(!K.bad.length)K.sc++}else if(!K.bad.includes(j))K.bad.push(j);tone(ok);save();rer();mgFb();return}
  if(a==="kznext"){const K=st.kz;K.i++;K.bad=[];K.ok=false;K.last=null;save();render();mgTop();return}
  if(a==="sfnew"){delete st.sf;save();rer();return}
  if(a==="sfchk"){const F2=st.sf;if(!F2)return;const v=D.mgd.sifras[F2.r[F2.i]],g=(document.getElementById("sfin")||{}).value||"";F2.g=g;const ok=g.trim().replace(/\s+/g," ").toUpperCase()===v.w;if(ok){F2.res="ok";if(!F2.tries)F2.sc++}else{F2.res="no";F2.tries++}tone(ok);save();rer();return}
  if(a==="sfnext"){const F2=st.sf;F2.i++;F2.tries=0;F2.res=null;F2.g="";save();render();scrollTo(0,0);return}
  if(a==="runew"){const best=st.ru&&Math.max(st.ru.best||0,st.ru.top||0);delete st.ru;st.ru={best};save();rer();return}
  if(a==="ruans"){const R=st.ru;if(!R||R.pick!=null)return;R.pick=+b.dataset.i;const c=R.r[R.i][1],ok=R.pick===c;if(ok){R.sc++;R.ser++;R.top=Math.max(R.top,R.ser)}else R.ser=0;tone(ok);save();rer();if(ok){const at=R.i,sd0=R.seed;setTimeout(()=>{const r2=mgS().ru;if(r2&&r2.seed===sd0&&r2.i===at&&r2.pick!=null&&location.hash.slice(1).split("~")[0]==="rus"){r2.i++;r2.pick=null;save();rer()}},1800)}return}
  if(a==="runext"){const R=st.ru;R.i++;R.pick=null;save();rer();return}
  if(a==="kknew"){delete st.kk;save();rer();return}
  if(a==="kkans")return kkAns(b.dataset.v);
  if(a==="kknext"){const K=st.kk;K.i++;K.s=0;K.emiss=0;K.pick=null;save();render();scrollTo(0,0);return}
  if(a==="qstart")return qkStart();
  if(a==="qans"){if(!QK||QK.over||QK.pick!=null)return;const i=+b.dataset.i,ok=QK.q.o[i]===QK.q.a;QK.n++;if(ok)QK.ok++;QK.pick=i;tone(ok);rer();setTimeout(()=>{if(!QK||QK.over)return;qkNext();if(location.hash.slice(1).split("~")[0]==="greitukai")rer()},ok?350:1100);return}});
app.addEventListener("keydown",e=>{if(e.key==="Enter"&&(e.target.id==="sfin"||e.target.id==="kain"||e.target.id==="puin")){e.preventDefault();const bt=app.querySelector(e.target.id==="kain"?'[data-mg="kachk"]':e.target.id==="puin"?'[data-mg="pua"],[data-mg="pub"]':'[data-mg="sfchk"]');if(bt)bt.click();return}const g=e.target.closest&&e.target.closest("[data-mg]");if(g&&g.tagName!=="BUTTON"&&(e.key==="Enter"||e.key===" ")){e.preventDefault();g.dispatchEvent(new MouseEvent("click",{bubbles:true}))}
  if(e.key==="Enter"&&e.target.classList&&e.target.classList.contains("mgi")){e.preventDefault();const c=e.target.closest(".mgcard");const all=c?[...c.querySelectorAll(".mgi")]:[];const nx=all.find(x=>!x.value&&x!==e.target&&all.indexOf(x)>all.indexOf(e.target));if(nx){nx.focus();return}const btn=c&&c.querySelector('[data-mg="zchk"],[data-mg="schk"]');if(btn)btn.click()}});

function render(){let [h,anc]=location.hash.slice(1).split("~");const V=views();if(!V.some(v=>v[0]===h))h="atmintine";
  const cg=(V.find(v=>v[0]===h)||V[0])[2];LG[cg]=h;ls.set(LGK,JSON.stringify(LG));
  nav.innerHTML=`<div class="grp" role="group" aria-label="Skiltys">${GRP.map(([g,l])=>`<button type="button" class="gb ${g===cg?"on":""}" data-g="${g}" aria-pressed="${g===cg}">${l}</button>`).join("")}</div><div class="chipsrow">`+V.map(([id,l,g])=>{const tx=D.topics.findIndex(t=>t.id===id);return`<a href="#${id}" class="${g!==cg?"og":""} ${id==="lapas"?"paper":""} ${id==="kartoti"&&l!=="Kartoti"?"due":""} ${id==="kontrolinis"?"kt":""} ${tx>=0?"tp":""}" ${tx>=0?`style="--tc:${tcol(tx)}"`:""} ${id===h?'aria-current="page"':""}>${esc(l)}</a>`}).join("")+`</div>`;
  document.getElementById("hd").classList.toggle("cmp",h!=="atmintine");
  const ti=D.topics.findIndex(t=>t.id===h);
  clearInterval(TIMER);
  ls.set(SK,JSON.stringify(summary()));
  KM=h==="kontrolinis-s"?"s":"";
  app.innerHTML=MGL[h]&&mgOn().includes(h)?mgRender(h):h==="atmintine"?memo():h==="diag"?diag():h==="korteles"?korteles():h==="zenkliukai"?zenkliukai():h==="poros"?poros():h==="kalnas"?kalnas():h==="laikas"?laikas():h==="mix"?mix():(h==="kontrolinis"||h==="kontrolinis-s")?kontrolinis():h==="kartoti"?rep():h==="lapas"?paper():h==="uzrasai"?notes():h==="ataskaita"?report():topic(ti);
  U.fitEq(app);padInit();
  if((h==="kontrolinis"||h==="kontrolinis-s")&&KT()&&KT().items&&!KT().done){const K0=KT();TIMER=setInterval(()=>{const el=document.getElementById("ktt");if(el)el.textContent=mmss(Math.round((Date.now()-K0.t0)/1e3))},1000)}
  const r=summary();ls.set(SK,JSON.stringify(r));
  document.getElementById("gm").style.width=(r.n?r.done/r.n*100:0)+"%";document.getElementById("gt").textContent=`Atlikta ${r.done} iš ${r.n} · popieriaus užduotys ${r.paper} iš ${r.paperN}${r.due?` · šiandien kartoti ${r.due}`:""}`;
  {const cur=nav.querySelector("[aria-current]"),row=nav.querySelector(".chipsrow");if(cur&&row)row.scrollLeft=Math.max(0,cur.offsetLeft-row.offsetLeft-(row.clientWidth-cur.offsetWidth)/2)}
  newBadges();
  if(anc){const el=document.getElementById(anc);if(el){el.scrollIntoView({block:"start"});el.classList.add("flash")}}}
const rer=()=>{const y=scrollY;render();scrollTo(0,y)};
addEventListener("resize",()=>{clearTimeout(window.__fe);window.__fe=setTimeout(()=>{U.fitEq(app);padInit()},150)});
const hint=(el,msg)=>{const h=el.querySelector(":scope > .hint");h.textContent=msg;h.hidden=false};
const copy=async(txt,el,msg)=>{try{await navigator.clipboard.writeText(txt);if(el){el.textContent=msg;el.hidden=false}}catch(e){if(el){el.textContent="Nepavyko nukopijuoti – pažymėk tekstą ir nukopijuok ranka.";el.hidden=false}}};

app.addEventListener("click",async e=>{
  const sa=e.target.closest("[data-sayall]");if(sa){sayAll(sa);return}
  const sp=e.target.closest("[data-say]");if(sp){if(SAYALL)sayStop();say(sp.dataset.say);return}
  if(Date.now()-SKIPCLICK<450&&e.target.closest(".fc3"))return;
  const b=e.target.closest("[data-act]");if(!b)return;const act=b.dataset.act;
  if(act==="stepn"||act==="stepall"){const box=b.closest(".stepsb");const hid=[...box.querySelectorAll("li[hidden]")];(act==="stepall"?hid:hid.slice(0,1)).forEach(li=>li.hidden=false);if(hid.length<=1||act==="stepall")box.querySelectorAll("[data-act^=step]").forEach(x=>x.remove());U.fitEq(box);return}
  if(act==="pgt"){pgTap(+b.dataset.v);return}
  if(act==="pgnew"){pgStart();rer();return}
  if(act==="klnew"){klStart();rer();scrollTo(0,0);return}
  if(act==="klnext"){S.kl.pos++;save();render();const sv=app.querySelector(".klsvg");if(sv)sv.scrollIntoView({block:"start"});return}
  if(act==="tlsel"){S.tlg.sel=S.tlg.sel===+b.dataset.v?null:+b.dataset.v;save();rer();return}
  if(act==="tlput"){if(S.tlg.sel===null)return;S.tlg.pl[S.tlg.sel]=+b.dataset.v;delete S.tlg.res[S.tlg.sel];S.tlg.sel=null;save();rer();return}
  if(act==="tlrm"){const i=+b.dataset.v;delete S.tlg.pl[i];delete S.tlg.res[i];save();rer();return}
  if(act==="tlchk"){const ev=D.timeline.ev;ev.forEach((e,i)=>{S.tlg.res[i]=S.tlg.pl[i]===e[2]});tone(ev.every((e,i)=>S.tlg.res[i]));save();rer();return}
  if(act==="tlnew"){S.tlg={pl:{},sel:null,res:{}};save();rer();return}
  if(act==="fcnext"||act==="fcprev"){fcMove(act==="fcnext"?1:-1,app.querySelector(".fc3"));return}
  if(act==="print"){try{window.print()}catch(x){}return}
  if(act==="sumprint"){U.printHTML(U.docSantrauka(D));return}
  if(act==="dgstart"){dgStart();render();scrollTo(0,0);return}
  if(act==="dgend"){kbRestore();const sure=!!b.dataset.sure;const nn=dgKeys().map((k,j)=>S.a[k]?0:j+1).filter(Boolean),n=nn.length;if(n&&!sure){app.querySelectorAll('[data-act="dgend"]').forEach(x=>{x.dataset.sure=1;x.textContent=`Neatsakyti klausimai: Nr. ${nn.length>8?nn.slice(0,8).join(", ")+" ir dar "+(n-8):nn.join(", ")}. Spausk dar kartą, jei tikrai baigi.`});return}S.dg.done=true;save();render();scrollTo(0,0);return}
  if(act==="totop"){scrollTo({top:0,behavior:"smooth"});return}
  if(act==="ktredo"){ktRedo();render();const el=document.getElementById("ktr");if(el)el.scrollIntoView({block:"start"});return}
  if(act==="newmix"){newMix();render();scrollTo(0,0);return}
  if(act==="onlywrong"){ONLYWRONG=!ONLYWRONG;rer();return}
  if(act==="resettopic"||act==="resetall"){if(!b.dataset.sure){b.dataset.sure=1;b.textContent=act==="resetall"?"Tikrai? Visi šio dalyko atsakymai bus ištrinti. Spausk dar kartą.":"Tikrai? Šios temos atsakymai bus ištrinti. Spausk dar kartą.";return}
    if(act==="resetall"){for(const k of["a","f","o","t","p","w","rv","c","fc"])S[k]={};delete S.kt;delete S.ks;delete S.ktr;delete S.ksr;delete S.mix;delete S.fq;delete S.bd;delete S.pg;delete S.tlg;delete S.kl;delete S.wv;delete S.fx;PGO=[]}
    else{const id=b.dataset.v,pre=id+"-";const m=k=>k.startsWith(pre)||k.startsWith("rv-"+pre);for(const o of[S.a,S.f,S.o,S.t,S.w,S.rv,S.wv||{}])Object.keys(o).filter(m).forEach(k=>delete o[k]);if(S.fx&&S.fx.h===id)delete S.fx}
    save();render();scrollTo(0,0);return}
  if(act==="ktstart"||act==="ktnew"){ktStart(+(b.dataset.n||(KT()&&KT().n)||20));render();scrollTo(0,0);return}
  if(act==="ktend"){kbRestore();const sure=!!b.dataset.sure;const nn=ktKeys().map((k,j)=>S.a[k]?0:j+1).filter(Boolean),n=nn.length;if(n&&!sure){app.querySelectorAll('[data-act="ktend"]').forEach(x=>{x.dataset.sure=1;x.textContent=`Neatsakyti klausimai: Nr. ${nn.length>8?nn.slice(0,8).join(", ")+" ir dar "+(n-8):nn.join(", ")}. Spausk dar kartą, jei tikrai baigi.`});return}ktEnd();render();scrollTo(0,0);return}
  if(act==="dlsave"){const st=document.getElementById("dlst"),fs=["santrauka","atmintine","uzduotys","kontrolinis","kontrolinis-2",...(U.hasHard(D)?["kontrolinis-sudetingesnis","kontrolinis-sudetingesnis-2"]:[])].flatMap(f=>["pdf","docx"].map(x=>`../atsisiusti/${D.dl}-${f}.${x}`));b.disabled=true;
    U.saveDocs(fs,D.dl,(k,n)=>{if(st)st.textContent=`Saugoma… ${k} iš ${n}`}).then(k=>{b.disabled=false;if(st)st.textContent=k===fs.length?U.docsState(D.dl):"Nepavyko išsaugoti visų failų – patikrink internetą ir bandyk dar kartą."});return}
  if(act==="ktprint"){const seed=b.dataset.v||(KM?"S":"")+(1000+Math.floor(Math.random()*9000));U.printHTML(U.printSheet(D,seed,false));return}
  if(act==="redo"){const keys=b.dataset.v.split(",");let first=null;const red=[];S.wv=S.wv||{};keys.forEach(x=>{if(S.a[x]&&!S.a[x].ok){first=first||x;red.push(x);S.wv[x]=S.a[x].v;delete S.a[x];delete S.t[x];delete S.a[x+"-alt"];delete S.t[x+"-alt"]}});const hv=location.hash.slice(1).split("~")[0];if(D.topics.some(t=>t.id===hv))S.fx={h:hv,k:red};save();render();
    const fxb=app.querySelector(".fixbox"),el=fxb||(first&&app.querySelector(`[data-key="${first}"]`));if(el)el.scrollIntoView({block:"start"});return}
  if(act==="mistakes"){U.printHTML(U.mistakesSheet(D,S,false,"",b.dataset.v||""));return}
  if(act==="share"){const txt=reportText(summary())+"\n\nVisi dalykai: "+U.reportLink();if(navigator.share){try{await navigator.share({title:D.title+" – ataskaita",text:txt})}catch(x){}}else copy(txt,document.getElementById("rh"),"Nukopijuota – įklijuok į žinutę mamai ar tėčiui.");return}
  if(act==="copyrep"){copy(reportText(summary()),document.getElementById("rh"),"Nukopijuota – įklijuok į žinutę mamai ar tėčiui.");return}
  if(act==="copynotes"){copy(NOTES,null);return}
  if(act==="fcflip"){const rb=app.querySelector('[data-act="fcreset"]');if(rb&&rb.dataset.sure){delete rb.dataset.sure;rb.textContent="↺ Pradėti iš naujo (Moki – nuo 0)"}S.fq.flip=!S.fq.flip;save();const w=app.querySelector(".fc3"),bb=app.querySelector(".fcbtn");if(!w||!bb){rer();return}const fl=S.fq.flip;w.classList.toggle("open",fl);w.querySelector(".fcf").setAttribute("aria-hidden",fl);w.querySelector(".fcb").setAttribute("aria-hidden",!fl);w.querySelector(".fci").setAttribute("aria-label",fl?"Apversti kortelę atgal":"Apversti kortelę");const C0=D.cards[S.fq.q[0]],fr0=S.fq.rev?C0[1]:C0[0],bk0=S.fq.rev?C0[0]:C0[1];bb.outerHTML=fcBtns(fl,fcSp(fr0,S.fq.rev?1:0)+(fl?fcSp(bk0,S.fq.rev?0:1):""));const nb=app.querySelector(".fcbtn");if(nb&&nb.getBoundingClientRect().bottom>innerHeight)nb.scrollIntoView({block:"end",behavior:"smooth"});return}
  if(act==="fcyes"||act==="fcno"){const i=S.fq.q.shift();if(act==="fcyes")S.fc[i]=1;else{S.fc[i]=0;S.fq.q.splice(Math.min(S.fq.q.length,3),0,i)}S.fq.flip=false;save();rer();return}
  if(act==="fcreset"){if(!b.dataset.sure){b.dataset.sure=1;b.textContent="Tikrai? „Moki“ skaičius bus 0, visas korteles mokysiesi iš naujo. Spausk dar kartą.";return}S.fc={};fcDeck(false);rer();return}
  if(act==="fcnew"){fcDeck(true);rer();return}
  if(act==="fcall"){fcDeck(false);rer();return}
  if(act==="fcrev"){S.fq.rev=!S.fq.rev;S.fq.flip=false;save();rer();return}
  const card=b.closest(".q");if(!card)return;const key=card.dataset.key,t=REG[key],kd=card.dataset.kind;LASTKEY=key;
  const after=()=>{if(kd==="kt"){rer();const n=document.getElementById("ktn");if(n)n.textContent=ktKeys().filter(k=>S.a[k]).length}else rer()};
  if(act==="ktchg"){if(!((kd==="kt"&&KT()&&!KT().done)||(kd==="dg"&&S.dg&&!S.dg.done)))return;const st=S.a[key];if(st&&st.v!==undefined)S.t[key]=JSON.parse(JSON.stringify(st.v));if(st){S.kbak=S.kbak||{};S.kbak[key]=st}delete S.a[key];save();after();const el=app.querySelector(`[data-key="${key}"] input:not([disabled])`);if(el){el.focus();el.select&&el.select()}return}
  if(act==="ktkeep"){const bk=S.kbak&&S.kbak[key];if(!bk)return;S.a[key]=bk;delete S.kbak[key];save();after();return}
  if(act==="hint"){S.t[key+"-h"]=1;save();rer();return}
  if(act==="ref"){const ta=b.parentElement.querySelector("textarea");const top=card.closest("main").querySelector("h2")?.textContent||"";NOTES=(NOTES?NOTES.replace(/\s*$/,"")+"\n":"")+`[${D.title} · ${top} · ${card.dataset.num}] `;ls.set(NK,NOTES);document.querySelectorAll("textarea[data-note]").forEach(x=>x.value=NOTES);ta.focus();return}
  if(act==="ch"){setA(key,{v:b.dataset.v,ok:b.dataset.v===t.a},kd);after()}
  if(act==="mp"){setA(key,{v:b.dataset.v,ok:b.dataset.v===t.a},kd);after()}
  else if(act==="tf"){const v=b.dataset.v==="1";setA(key,{v,ok:v===t.a},kd);after()}
  else if(act==="tp"){const v=+b.dataset.v;setA(key,{v,ok:v===t.a},kd);after()}
  else if(act==="in"){const v=card.querySelector(`[data-in="${key}"]`).value;if(!v.trim())return hint(card,"Pirmiausia įrašyk atsakymą.");
    const m1=a=>t.has?norm(v,t.cs).includes(norm(a,t.cs)):norm(v,t.cs)===norm(a,t.cs);
    const dz=x=>x.replace(/[ąčęėįšųūž]/g,c=>({ą:"a",č:"c",ę:"e",ė:"e",į:"i",š:"s",ų:"u",ū:"u",ž:"z"})[c]);
    const m2=a=>t.has?dz(norm(v)).includes(dz(norm(a))):dz(norm(v))===dz(norm(a));
    let ok=t.a.some(m1),note="",dia=false;const c=t.a[0],up=/^[A-ZĄČĘĖĮŠŲŪŽ]/.test(c);
    if(!ok&&D.lenient&&!t.cs&&t.a.some(m2)){ok=true;dia=true}
    if(ok&&!t.cs&&norm(v)!==norm(c)&&dz(norm(v))===dz(norm(c)))dia=true;
    if(ok&&!t.cs&&up&&/^[a-ząčęėįšųūž]/.test(v.trim()))note=/^[IVXLC]+(\s|$)/.test(c)?`Kitą kartą rašyk taisyklingai – romėniškus skaitmenis rašome didžiosiomis raidėmis: „${c}“.`:`Kitą kartą rašyk taisyklingai – ${D.lenient?"vardus ir pavadinimus":"sakinio pradžią ir vardus"} rašome didžiąja raide: „${c.replace(/\.$/,"")}“.`+(dia?" Ir nepamiršk lietuviškų raidžių.":"");
    else if(dia)note=`Kitą kartą nepamiršk lietuviškų raidžių (ą, č, ę, ė, į, š, ų, ū, ž): „${c}“.`;
    setA(key,{v,ok,note},kd);after()}
  else if(act==="fr"){const inp=[0,1,2].map(i=>card.querySelector(`:scope > .frin [data-fr="${i}"]`).value);const r=frCheck(t,inp);if(r.bad)return hint(card,"Įrašyk atsakymą: sveikąją dalį ir (arba) skaitiklį su vardikliu.");setA(key,{v:inp,ok:r.ok,msg:r.msg||""},kd);after()}
  else if(act==="cj"){const v=[...card.querySelectorAll(":scope > .cjt [data-cj]")].map(x=>x.value);if(v.some(x=>!x.trim()))return hint(card,"Įrašyk visas formas – prie kiekvieno žodžio.");setA(key,{v,ok:t.cj.every((r,i)=>cjOk(r,v[i]))},kd);after()}
  else if(act==="mopen"){openPick(card,key,t,+b.dataset.m);return}
  else if(act==="mc"){const pk=S.t[key]||{};if(t.p.some((_,j)=>pk[j]===undefined||pk[j]===null))return hint(card,"Sujunk visas poras.");setA(key,{v:pk,ok:t.p.every((_,j)=>+pk[j]===j)},kd);after()}
  else if(act==="op"){const seq=(S.t[key]||[]).slice();let i=0;while(i<t.items.length&&seq[i]!==undefined&&seq[i]!==null)i++;if(i>=t.items.length)return;seq[i]=+b.dataset.v;S.t[key]=seq;save();rer()}
  else if(act==="ox"){const seq=(S.t[key]||[]).slice();seq[+b.dataset.j]=null;S.t[key]=seq;save();rer()}
  else if(act==="oc"){const seq=S.t[key]||[];if(t.items.some((_,j)=>seq[j]===undefined||seq[j]===null))return hint(card,"Sudėliok visas korteles.");setA(key,{v:seq.slice(0,t.items.length),ok:t.items.every((_,j)=>seq[j]===j)},kd);after()}
  else if(act==="or"){S.t[key]=[];save();rer()}
  else if(act==="sp"){const pk=S.t[key]||{};pk[b.dataset.j]=+b.dataset.v;S.t[key]=pk;save();rer()}
  else if(act==="sc"){const pk=S.t[key]||{};if(t.items.some((_,j)=>pk[j]===undefined))return hint(card,"Pasirink atsakymą kiekvienoje eilutėje.");setA(key,{v:pk,ok:t.items.every(([,g],j)=>pk[j]===g)},kd);after()}
  else if(act==="lc"){S.t[key+"-s"]=+b.dataset.v;save();rer()}
  else if(act==="ls"){const s=S.t[key+"-s"];const pk=S.t[key]||{};if(s==null){if(pk[b.dataset.j]!=null){pk[b.dataset.j]=null;S.t[key]=pk;save();rer();return}return hint(card,"Pirmiausia paliesk įvykį viršuje.")}pk[b.dataset.j]=s;S.t[key]=pk;delete S.t[key+"-s"];save();rer()}
  else if(act==="lr"){S.t[key]={};delete S.t[key+"-s"];save();rer()}
  else if(act==="lk"){const pk=S.t[key]||{};if(t.items.some((_,j)=>pk[j]==null))return hint(card,"Padėk visus įvykius ant laiko juostos.");setA(key,{v:pk,ok:t.items.every((_,j)=>pk[j]===j)},kd);after()}
  else if(act==="cw"){const cur=S.t[key]||[];const full=t.rows.every((r,j)=>[...r.a].every((_,ci)=>(cur[j]||[])[ci]));if(!full)return hint(card,"Užpildyk visus langelius.");
    setA(key,{v:cur,ok:t.rows.every((r,j)=>[...r.a].every((c,ci)=>up(cur[j][ci])===c))},kd);after()}
  else if(act==="os"){if(!(S.o[key]||"").trim())return hint(card,"Pirmiausia parašyk savo atsakymą.");S.t[key]="shown";save();rer()}
  else if(act==="kpok"){const ch=[...card.querySelectorAll(":scope > .kp input[data-kp]")].map(x=>x.checked);const n=ch.filter(Boolean).length,need=Math.ceil(t.kp.length*2/3);setA(key,{v:S.o[key]||"",ok:n>=need,miss:ch.map((c,i)=>c?-1:i).filter(i=>i>=0)},kd);after()}
  else if(act==="orew"){delete S.a[key];S.t[key]="";S.o[key]="";delete S.t[key+"-kp"];save();rer()}
  else if(act==="ok1"||act==="ok0"){setA(key,{v:S.o[key]||"",ok:act==="ok1"},kd);after()}
});
app.addEventListener("input",e=>{const el=e.target,d=el.dataset;
  if(el.id==="kain"&&S.mg&&S.mg.ka){S.mg.ka.g=el.value;save();return}
  if(d.note!==undefined){NOTES=el.value;ls.set(NK,NOTES);document.querySelectorAll("textarea[data-note]").forEach(t=>{if(t!==el)t.value=NOTES});return}
  if(d.cr!==undefined){const key=el.closest(".q").dataset.key,cur=S.t[key]||[],r=+d.cr,c=+d.ci;el.value=up(el.value).slice(-1);(cur[r]=cur[r]||[])[c]=el.value;S.t[key]=cur;save();
    if(el.value){const nx=el.parentElement.querySelector(`[data-cr="${r}"][data-ci="${c+1}"]`);if(nx)nx.focus()}return}
  if(d.fr!==undefined){const key=el.closest(".q").dataset.key,cur=S.t[key]||["","",""];el.value=el.value.replace(/\D/g,"").slice(0,4);cur[+d.fr]=el.value;S.t[key]=cur;save();return}
  if(d.cj!==undefined){const key=el.closest(".q").dataset.key,cur=S.t[key]||[];cur[+d.cj]=el.value;S.t[key]=cur;save();return}
  if(d.open!==undefined)S.o[d.open]=el.value;else if(d.in!==undefined)S.t[d.in]=el.value;else return;save()});
app.addEventListener("change",e=>{const el=e.target;
  if(el.dataset.m!==undefined){const key=el.closest(".q").dataset.key,pk=S.t[key]||{};pk[el.dataset.m]=el.value===""?null:+el.value;S.t[key]=pk;save();rer()}
  else if(el.dataset.p!==undefined){S.p[el.dataset.p]=el.checked;save();rer()}
  else if(el.dataset.kp!==undefined){const q=el.closest(".q");if(!q)return;const box=el.closest(".kp");S.t[q.dataset.key+"-kp"]=[...box.querySelectorAll("input[data-kp]")].map((x,i)=>x.checked?+x.dataset.kp:-1).filter(i=>i>=0);save()}});
app.addEventListener("keydown",e=>{const d=e.target.dataset;
  if(e.key==="Enter"&&d.in!==undefined){e.preventDefault();e.target.closest(".q").querySelector('[data-act="in"]')?.click()}
  if(e.key==="Enter"&&d.cj!==undefined){e.preventDefault();const tb=e.target.closest(".cjt"),nx=tb&&tb.querySelector(`[data-cj="${+d.cj+1}"]`);if(nx)nx.focus();else e.target.closest(".q").querySelector('[data-act="cj"]')?.click()}
  if(e.key==="Enter"&&d.fr!==undefined){e.preventDefault();e.target.closest(".q").querySelector('[data-act="fr"]')?.click()}
  if(e.key==="Backspace"&&d.cr!==undefined&&!e.target.value){const pv=e.target.parentElement.querySelector(`[data-cr="${d.cr}"][data-ci="${+d.ci-1}"]`);if(pv){e.preventDefault();pv.focus();pv.value="";pv.dispatchEvent(new Event("input",{bubbles:true}))}}});
app.addEventListener("keydown",e=>{const g=e.target.closest&&e.target.closest(".mk.tap");if(g&&(e.key==="Enter"||e.key===" ")){e.preventDefault();g.dispatchEvent(new MouseEvent("click",{bubbles:true}))}});
addEventListener("hashchange",()=>{LASTKEY=null;ONLYWRONG=false;if(S.fx&&(!Array.isArray(S.fx.k)||S.fx.k.every(k=>S.a[k]))){delete S.fx;save()}render();if(!location.hash.includes("~"))scrollTo(0,0)});
addEventListener("storage",e=>{if(e.key===NK){NOTES=e.newValue||"";document.querySelectorAll("textarea[data-note]").forEach(t=>{if(t!==document.activeElement)t.value=NOTES})}});
if("serviceWorker"in navigator&&location.protocol==="https:"){navigator.serviceWorker.register("../sw.js",{scope:"../"}).catch(()=>{})}
app.addEventListener("click",e=>{const z=e.target.closest(".dlzip");if(!z||!D.dl)return;try{U.saveDocs(["santrauka","atmintine","uzduotys","kontrolinis","kontrolinis-2",...(U.hasHard(D)?["kontrolinis-sudetingesnis","kontrolinis-sudetingesnis-2"]:[])].flatMap(f=>["pdf","docx"].map(x=>`../atsisiusti/${D.dl}-${f}.${x}`)),D.dl,()=>{}).catch(()=>{})}catch(err){}});
nav.addEventListener("click",e=>{const g=e.target.closest(".gb");if(!g)return;const V=views(),G=g.dataset.g;const tgt=(V.find(v=>v[2]===G)||V[0])[0];if(location.hash.slice(1).split("~")[0]===tgt)render();else location.hash=tgt});
render();
}
