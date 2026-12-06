/* Bendros funkcijos: saugykla, vaikų profiliai, trupmenos, kontrolinių kalendorius, spausdinami testai. */
(function(){
const ls={get(k){try{return localStorage.getItem(k)}catch(e){return null}},set(k,v){try{localStorage.setItem(k,v)}catch(e){}},del(k){try{localStorage.removeItem(k)}catch(e){}},keys(){try{return Object.keys(localStorage)}catch(e){return[]}}};
const J=(k,d)=>{try{const v=JSON.parse(ls.get(k));return v==null?d:v}catch(e){return d}};
const SITE=window.SITE||{ns:"uzd",grade:"5",name:"5 klasė",tests:[]};const NS=SITE.ns;
const profiles=()=>J(NS+"-profiles",[]);
const prof=()=>{const p=ls.get(NS+"-prof")||"";return profiles().some(x=>x.id===p)?p:""};
const profName=()=>{const p=prof();const x=profiles().find(y=>y.id===p);return x?x.n:(profiles().length?"Pirmas vaikas":"")};
const px=()=>{const p=prof();return p?p+"-":""};
const esc=s=>String(s??"").replace(/[&<>"']/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]));
/* {2 3/4} arba {3/4} – trupmenos rodymas */
const fmt=h=>String(h??"").replace(/\{(?:(\d+) )?(\d+)\/(\d+)\}/g,(m,w,n,d)=>`<span class="mx" aria-label="${w?w+" ir ":""}${n}/${d}">${w?`<b>${w}</b>`:""}<span class="fr"><i>${n}</i><i>${d}</i></span></span>`);
const plain=s=>String(s??"").replace(/\{(?:(\d+) )?(\d+)\/(\d+)\}/g,(m,w,n,d)=>(w?w+" ":"")+n+"/"+d);
const hash=s=>{let h=7;for(const c of String(s))h=(h*31+c.charCodeAt(0))>>>0;return h};
const shuf=(arr,seed)=>{const a=arr.map((x,i)=>[x,i]);let h=hash(seed)||1;for(let i=a.length-1;i>0;i--){h=(h*1103515245+12345)>>>0;const j=(h>>>8)%(i+1);[a[i],a[j]]=[a[j],a[i]]}if(a.length>1&&a.every((p,i)=>p[1]===i))a.push(a.shift());return a};
const kind=t=>t.k||"ch";
const gcd=(a,b)=>{a=Math.abs(a);b=Math.abs(b);while(b){[a,b]=[b,a%b]}return a||1};
const frStr=a=>{const[w,n,d]=a;if(!n)return String(w);return(w?w+" ":"")+n+"/"+d};

const TESTS=SITE.tests;
const MON=["sausio","vasario","kovo","balandžio","gegužės","birželio","liepos","rugpjūčio","rugsėjo","spalio","lapkričio","gruodžio"];
const WD=["sekmadienis","pirmadienis","antradienis","trečiadienis","ketvirtadienis","penktadienis","šeštadienis"];
const day0=()=>{const d=new Date();d.setHours(0,0,0,0);return d};
const pd=s=>{const[y,m,d]=s.split("-").map(Number);return new Date(y,m-1,d)};
const daysTo=s=>Math.round((pd(s)-day0())/864e5);
const dateLT=s=>{const d=pd(s);return`${MON[d.getMonth()]} ${d.getDate()} d., ${WD[d.getDay()]}`};
const testDate=x=>x.done?"Kontrolinis jau įvyko":x.check?"Pasitikrinimui":!x.d?"Data dar nežinoma":x.d2?`${MON[pd(x.d).getMonth()]} ${pd(x.d).getDate()}–${pd(x.d2).getDate()} d.`:dateLT(x.d);
const left=x=>{if(!x.d)return"";const n=daysTo(x.d2||x.d),m=daysTo(x.d);if(n<0)return"jau praėjo";if(m<=0)return"šiandien";if(m===1)return"rytoj!";return`liko ${m} d.`};

/* Kontrolinio užduotys: po lygiai iš kiekvienos temos, visada tos pačios pagal varianto numerį */
const KT_MIN=30;
const TEST_K=["ch","tf","in","fr","mp","match","order","sort","tap","line"];
function pickTest(D,seed,n){n=n||20;const per=D.topics.map((t,ti)=>shuf(t.q.map((q,qi)=>[ti,qi]).filter(([,qi])=>TEST_K.includes(kind(t.q[qi]))),seed+"-"+ti).map(x=>x[0]));
  const out=[];let r=0;while(out.length<n&&per.some(p=>p.length>r)){per.forEach(p=>{if(out.length<n&&p[r])out.push(p[r])});r++}return out}

/* Teisingas atsakymas tekstu (atsakymų lapui ir ataskaitoms) */
function ansText(t,seed){const k=kind(t);
  if(k==="ch"){const O=t.o.length>=4&&!(t.fig&&t.fig.map)?shuf(t.o,seed||"").map(x=>x[0]):t.o;return"ABCDEF"[O.indexOf(t.a)]+") "+t.a}
  if(k==="tf")return t.a?"Taip":"Ne";
  if(k==="mp")return t.a;
  if(k==="in")return t.a[0];
  if(k==="fr")return t.a[1]?"{"+frStr(t.a)+"}"+(t.u?" "+t.u:""):frStr(t.a)+(t.u?" "+t.u:"");
  if(k==="match"){const R=shuf(t.p.map(x=>x[1]),seed||"");return t.p.map((p,i)=>`${i+1}–${"ABCDEFGH"[R.findIndex(r=>r[1]===i)]}`).join(", ")}
  if(k==="order"){const C=shuf(t.items,seed||"");return t.items.map((_,i)=>"ABCDEFGH"[C.findIndex(c=>c[1]===i)]).join(" → ")}
  if(k==="sort")return t.g.map((g,gi)=>g+": "+t.items.filter(x=>x[1]===gi).map(x=>x[0]).join(", ")).join("; ");
  if(k==="tap")return`${t.t[t.a].replace(/[.,!?:;„“]/g,"")} → ${t.fix}`;
  if(k==="line"){if(!seed)return t.items.map(x=>x[1]+" – "+x[0]).join("; ");const C=shuf(t.items,seed);return t.items.map((x,i)=>x[1]+" – "+"ABCDEFGH"[C.findIndex(c=>c[1]===i)]+" ("+x[0]+")").join("; ")}
  if(k==="cross")return t.rows.map((r,i)=>`${i+1}. ${r.a}`).join("; ")+"; žodis "+t.kw;
  if(k==="open")return"Pavyzdys: "+t.m;return""}

/* Spausdinamas lapas */
function qPrint(t,seed){const k=kind(t),L="ABCDEFGH";let q=fmt(esc(k==="mp"?(t.q||"").replace(/Paliesk žemėlapyje/,"Rask žemėlapyje").replace(/Paliesk /,"Rask žemėlapyje "):(t.q||"")));let s=t.s?fmt(esc(t.s)).replace("_",'<span class="pl">______</span>'):"";let b="";
  if(k==="ch"){const O=t.o.length>=4&&!(t.fig&&t.fig.map)?shuf(t.o,seed).map(x=>x[0]):t.o;if(t.s)q=(t.q?q+"<br>":"")+s;b=`<div class="po">${O.map((o,i)=>`<span>○ ${L[i]}) ${fmt(esc(o))}</span>`).join("")}</div>`}
  else if(k==="tf")b=`<div class="po"><span>○ Taip</span><span>○ Ne</span></div>`;
  else if(k==="mp")b=`${figHtml({map:t.map})}<div>Įrašyk taško numerį: <span class="pl">______</span></div>`;
  else if(k==="in")b=`<div class="pl wide"></div>`;
  else if(k==="fr")b=`<div class="pfr">Atsakymas: <span class="pbox"></span> <span class="pfrac"><span class="pbox"></span><span class="pbox"></span></span></div>`;
  else if(k==="match"){const R=shuf(t.p.map(x=>x[1]),seed);b=`<table class="pt"><tr><td>${t.p.map((p,i)=>`${i+1}. ${fmt(esc(p[0]))}`).join("<br>")}</td><td>${R.map(([r],i)=>`${L[i]}) ${fmt(esc(r))}`).join("<br>")}</td></tr></table><div>Atsakymas: ${t.p.map((_,i)=>`${i+1}–___`).join("  ")}</div>`}
  else if(k==="order"){const C=shuf(t.items,seed);b=`<div>${C.map(([c],i)=>`${L[i]}) ${fmt(esc(c))}`).join("<br>")}</div><div>Tvarka: ${t.items.map(()=>"___").join(" → ")}</div>`}
  else if(k==="sort")b=`<div>Surašyk į lentelę: <b>${t.items.map(x=>fmt(esc(x[0]))).join(", ")}</b></div><table class="pt grid"><tr>${t.g.map(g=>`<th>${esc(g)}</th>`).join("")}</tr><tr>${t.g.map(()=>"<td>&nbsp;<br>&nbsp;<br>&nbsp;</td>").join("")}</tr></table>`;
  else if(k==="tap")b=`<div class="pq">${esc(t.t.join(" "))}</div><div>Pabrauk klaidą ir parašyk teisingai: <span class="pl">______________</span></div>`;
  else if(k==="line"){const C=shuf(t.items,seed);b=`<div>${C.map(([c],i)=>`${L[i]}) ${esc(c[0])}`).join("<br>")}</div><div>Prie metų įrašyk raidę: ${t.items.map(x=>`${esc(x[1])} – ___`).join(";  ")}</div>`}
  else if(k==="open")b=`<div class="pl wide"></div><div class="pl wide"></div><div class="pl wide"></div>`;
  const fig=t.fig&&!(t.fig.map&&t.fig.map.endsWith("_n"))?figHtml(t.fig):"";
  return`<div class="pqn">${q}</div>${fig}${b}`}
function printSheet(D,seed,withAns){const items=pickTest(D,seed,20);const tasks=items.map(([ti,qi])=>D.topics[ti].q[qi]);
  const head=`<div class="ph"><b>${esc(D.title)}</b><span>Variantas Nr. ${seed}</span></div><div class="pn">Vardas: ____________________ &nbsp; Data: ____________ &nbsp; Taškai: ____ iš ${tasks.length}</div><p class="pi">Atsakymus rašyk tik šiame lape. Pasirinkimą pažymėk ○ → ●. Laikas – ${KT_MIN} min.</p>`;
  const body=`<ol class="plist">${tasks.map((t,i)=>`<li>${qPrint(t,"kt"+seed+"-"+i)}</li>`).join("")}</ol>`;
  const ans=withAns?`<div class="pbreak"></div><div class="ph"><b>Atsakymai tėvams – ${esc(D.title)}</b><span>Variantas Nr. ${seed}</span></div><ol class="plist akey">${tasks.map((t,i)=>`<li>${fmt(esc(ansText(t,"kt"+seed+"-"+i)))}</li>`).join("")}</ol><p>${D.levels?"Vertinimas: kiekviena užduotis – 1 taškas. Užduotyse su keliomis dalimis (surūšiuok, sujunk, sudėliok) už kiekvieną teisingą dalį skiriama dalis taško, pvz., 6 iš 7 teisingai = 0,9 taško. Pradinėse klasėse pažymiai nerašomi – rezultatą galima išreikšti procentais: surinkti taškai : užduočių skaičius × 100 %.":"Vertinimas: kiekviena užduotis – 1 taškas. Užduotyse su keliomis dalimis (surūšiuok, sujunk, sudėliok, laiko juosta) už kiekvieną teisingą dalį skiriama dalis taško, pvz., 6 iš 7 teisingai = 0,9 taško. Įvertinimas = surinkti taškai : užduočių skaičius × 10, suapvalinta. Pvz., 17,4 iš 20 → 8,7 → 9."}</p>`:"";
  return`<div class="sheet">${head}${body}</div>${ans?`<div class="sheet">${ans}</div>`:""}`}
function printHTML(html){let el=document.getElementById("print-area");if(!el){el=document.createElement("div");el.id="print-area";document.body.appendChild(el)}el.innerHTML=html;document.body.classList.add("printing");setTimeout(()=>{try{window.print()}catch(e){}if(!window.AndroidApp)setTimeout(()=>{document.body.classList.remove("printing")},500)},150)}

/* Paveikslėliai: skritulių dalys ir skaičių tiesė */
function pie(k,n,col){const r=30,c=32;if(n===1)return`<svg viewBox="0 0 64 64" width="64" height="64"><circle cx="${c}" cy="${c}" r="${r}" fill="${k?col:"#fff"}" stroke="#334" stroke-width="2"/></svg>`;
  let s="";for(let i=0;i<n;i++){const a0=-Math.PI/2+i*2*Math.PI/n,a1=a0+2*Math.PI/n;const x0=c+r*Math.cos(a0),y0=c+r*Math.sin(a0),x1=c+r*Math.cos(a1),y1=c+r*Math.sin(a1);
  s+=`<path d="M${c},${c} L${x0.toFixed(2)},${y0.toFixed(2)} A${r},${r} 0 0 1 ${x1.toFixed(2)},${y1.toFixed(2)} Z" fill="${i<k?col:"#fff"}" stroke="#334" stroke-width="1.5"/>`}
  return`<svg viewBox="0 0 64 64" width="64" height="64" role="img" aria-label="${k} iš ${n}">${s}</svg>`}
function figHtml(f){if(f.map){const m=(window.MAPS||{})[f.map];return m?`<div class="fig fmap">${m}<small class="mapnote">Schema: dabartinės jūrų pakrantės, valstybių sienos nepažymėtos.</small></div>`:""}
  if(f.img==="jogailaiciu-kryzius")return`<div class="fig"><svg viewBox="0 0 100 120" width="120" height="144" role="img" aria-label="Auksinis dvigubas kryžius mėlyname skyde"><path d="M6 3 H94 V58 Q94 104 50 119 Q6 104 6 58 Z" fill="#1b1b1b"/><path d="M8.5 5.5 H91.5 V58 Q91.5 102 50 116.3 Q8.5 102 8.5 58 Z" fill="#fff"/><path d="M11 8 H89 V58 Q89 100 50 113.6 Q11 100 11 58 Z" fill="#3a6fc4"/><path d="M42 14 H58 Q55 17 54.5 22 V96 Q55 101 58 104 H42 Q45 101 45.5 96 V22 Q45 17 42 14 Z" fill="#f0b93a" stroke="#4a3a10" stroke-width="3" stroke-linejoin="round"/><path d="M30 28 V41 Q33 38 37 38.5 H63 Q67 38 70 41 V28 Q67 31 63 30.5 H37 Q33 31 30 28 Z" fill="#f0b93a" stroke="#4a3a10" stroke-width="3" stroke-linejoin="round"/><path d="M21 50 V63 Q24 60 28 60.5 H72 Q76 60 79 63 V50 Q76 53 72 52.5 H28 Q24 53 21 50 Z" fill="#f0b93a" stroke="#4a3a10" stroke-width="3" stroke-linejoin="round"/><path d="M42 14 H58 Q55 17 54.5 22 V96 Q55 101 58 104 H42 Q45 101 45.5 96 V22 Q45 17 42 14 Z" fill="#f0b93a"/><path d="M30 28 V41 Q33 38 37 38.5 H63 Q67 38 70 41 V28 Q67 31 63 30.5 H37 Q33 31 30 28 Z" fill="#f0b93a"/><path d="M21 50 V63 Q24 60 28 60.5 H72 Q76 60 79 63 V50 Q76 53 72 52.5 H28 Q24 53 21 50 Z" fill="#f0b93a"/></svg></div>`;
  if(f.pie){const cols=["#3d6fd1","#e0a400","#d8572a"];return`<div class="fig">${f.pie.map((p,i)=>(i&&f.ops?`<b class="op">${esc(f.ops[i-1])}</b>`:"")+pie(p[0],p[1],p[2]||cols[i%3])).join("")}</div>`}
  if(f.nl){const{den,pts,max}=f.nl,M=max||1,W=320,x0=14,x1=W-14,n=den*M;let s=`<line x1="${x0}" y1="30" x2="${x1+8}" y2="30" stroke="#334" stroke-width="2"/><path d="M${x1+8},25 L${x1+14},30 L${x1+8},35" fill="none" stroke="#334" stroke-width="2"/>`;
    for(let i=0;i<=n;i++){const x=x0+(x1-x0)*i/n,big=i%den===0;s+=`<line x1="${x}" y1="${big?20:24}" x2="${x}" y2="${big?40:36}" stroke="#334" stroke-width="${big?2:1.2}"/>`;if(big)s+=`<text x="${x}" y="56" font-size="13" text-anchor="middle" fill="#223">${i/den}</text>`}
    (pts||[]).forEach(([v,l])=>{const x=x0+(x1-x0)*v/n;s+=`<circle cx="${x}" cy="30" r="5" fill="#d8572a"/><text x="${x}" y="14" font-size="13" font-weight="800" text-anchor="middle" fill="#d8572a">${esc(l)}</text>`});
    return`<div class="fig"><svg viewBox="0 0 ${W+16} 62" width="100%" style="max-width:${W+16}px" role="img" aria-label="Skaičių tiesė">${s}</svg></div>`}return""}

const inapp=()=>/FBAN|FBAV|FB_IAB|FB4A|Orca-Android|MessengerForiOS|MessengerLite|Messenger|Instagram|Line\/|Snapchat|TikTok|Viber/i.test(navigator.userAgent||"");
const inappBanner=()=>inapp()?`<div class="inapp"><b>Svarbu: atidaryk naršyklėje.</b> Dabar puslapis atidarytas programėlės (pvz., Messenger) viduje – čia išsaugota pažanga kartais ištrinama. Spausk ⋯ arba ⋮ viršuje ir pasirink „Atidaryti naršyklėje“ (Open in browser / Open in Safari / Open in Chrome).</div>`:"";

/* Ataskaitos kodas QR kodui ir nuorodai: tik skaičiai, be vardų ir asmens duomenų */
function reportCode(){const P=px();const parts=TESTS.map(x=>{const r=J(NS+"-sum-"+P+x.key,null);if(!r)return"";const kt=r.kt&&r.kt.length?r.kt[r.kt.length-1].g:"";
  const weak=(r.topics||[]).map((t,i)=>[i,t.all-t.f,t.d]).filter(a=>a[2]&&a[1]>0).sort((a,b)=>b[1]-a[1]).slice(0,3).map(a=>a[0]).join("");
  const lk=r.kt&&r.kt.length?r.kt[r.kt.length-1]:null;return[r.done,r.n,r.first,r.now,kt,r.due||0,r.paper,r.paperN,weak].concat(r.lvl!=null?[r.lvi||0,lk&&lk.n?Math.round(lk.k/lk.n*100):""]:[]).join(".")});
  const d=new Date();return"1~"+d.getFullYear()+String(d.getMonth()+1).padStart(2,"0")+String(d.getDate()).padStart(2,"0")+"~"+parts.join("~")}
/* Susiejimo kodas: atsitiktinis, be vardo – kad tėvų telefone ta pati vaiko kortelė atsinaujintų */
function pairId(){const k=NS+"-pair-"+px();let v=ls.get(k);if(!v||!/^[a-z0-9]{8}$/.test(v)){const a="abcdefghijkmnpqrstuvwxyz23456789";let r="";const b=new Uint8Array(8);(window.crypto||{getRandomValues:x=>x.map(()=>Math.random()*256|0)}).getRandomValues(b);b.forEach(x=>r+=a[x%a.length]);v=r;ls.set(k,v)}return v}
const reportLink=()=>siteUrl()+"tevams.html#r="+reportCode()+"&k="+pairId();
function parseCode(c){const a=String(c||"").split("~");if(a[0]!=="1"||a.length<2)return null;const dt=a[1];
  return{date:`${dt.slice(0,4)}-${dt.slice(4,6)}-${dt.slice(6,8)}`,subj:TESTS.map((x,i)=>{const v=(a[i+2]||"").split(".");if(v.length<8)return null;const n=v.map(z=>z===""?null:+z);
    return{x,done:n[0],n:n[1],first:n[2],now:n[3],kt:n[4],due:n[5],paper:n[6],paperN:n[7],weak:(v[8]||"").split("").map(Number),lv:v.length>9&&v[9]!==""?+v[9]:null,ktp:v.length>10&&v[10]!==""?+v[10]:null,g1:n[1]?Math.round(n[2]/n[1]*10):0,g2:n[1]?Math.round(n[3]/n[1]*10):0}})}}
function qrSvg(text,cell){try{const q=qrcode(0,"M");q.addData(text);q.make();return q.createSvgTag({cellSize:cell||4,margin:3,scalable:true})}catch(e){return""}}
function siteUrl(){return SITE.url||location.origin+"/"}

/* Klaidų lapas: panašios užduotys toms, kuriose suklysta iš pirmo karto */
function mistakesGroups(D,S,only){const out=[];D.topics.forEach((t,ti)=>{if(only&&t.id!==only)return;const L=[];t.q.forEach((q,qi)=>{if(S&&S.f&&S.f[t.id+"-"+qi]===false)L.push(q.alt&&TEST_K.includes(kind(q.alt))?q.alt:q)});if(L.length)out.push({t,L})});return out}
function mistakesTasks(D,S,only){return mistakesGroups(D,S,only).flatMap(g=>g.L)}
function mistakesSheet(D,S,withAns,who,only){const G=mistakesGroups(D,S,only);if(!G.length)return"";let n=0;
  const head=`<div class="ph"><b>Mano klaidų lapas – ${esc(D.title)}</b><span>${new Date().toLocaleDateString("lt-LT")}</span></div><div class="pn">Vardas: ____________________</div><p class="pi">Čia – <b>panašios</b> užduotys toms, kuriose suklydai iš pirmo karto. ${G.some(g=>g.t.r&&g.t.r.length)?"Pirmiausia perskaityk „Prisimink“, tada spręsk ant šio lapo.":"Spręsk ant šio lapo, o jei abejoji – pasižiūrėk į atmintinę."} ${who?esc(who):""}</p>`;
  const body=G.map(g=>`<h3>${esc(g.t.n)}</h3>${g.t.r&&g.t.r.length?`<div class="prule"><b>Prisimink:</b><ul>${g.t.r.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul></div>`:""}<ol class="plist" start="${n+1}">${g.L.map(t=>{n++;return`<li>${qPrint(t,"kl-"+n)}</li>`}).join("")}</ol>`).join("");
  let m=0;const ans=withAns?`<div class="pbreak"></div><div class="ph"><b>Klaidų lapo atsakymai tėvams</b></div><ol class="plist akey">${G.flatMap(g=>g.L).map(t=>{m++;return`<li>${fmt(esc(ansText(t,"kl-"+m)))}</li>`}).join("")}</ol>`:"";
  return`<div class="sheet">${head}${body}</div>${ans?`<div class="sheet">${ans}</div>`:""}`}

/* Pažangos perkėlimas failu */
function exportData(){const o={};ls.keys().filter(k=>k.startsWith(NS+"-")&&!/-(pin|tev|pinrec|pinlog)$/.test(k)).forEach(k=>o[k]=ls.get(k));return JSON.stringify({site:NS,v:1,date:new Date().toISOString(),data:o})}
function importData(txt){const j=JSON.parse(txt);if(!j||j.site!==NS||!j.data)throw new Error("bad");Object.entries(j.data).forEach(([k,v])=>{if(k.startsWith(NS+"-"))ls.set(k,v)});return Object.keys(j.data).length}

/* Atsisiunčiami dokumentai: atmintinė, užduočių lapas, kontrolinis, atsakymai */
function docHead(D,sub){return`<div class="ph"><b>${esc(D.title)}</b><span>${esc(sub)}</span></div>`}
function docSantrauka(D){const L=D.sum||D.memo;return`<div class="sheet doc sum1">${docHead(D,"Prieš kontrolinį: svarbiausia viename lape")}<div class="sumcols">${L.map(m=>`<section class="dm"><h3>${fmt(esc(m.h))}</h3>${m.tb?`<table class="pt grid">${m.tb.map((r,ri)=>`<tr>${r.map(c=>ri===0&&m.th?`<th>${fmt(c)}</th>`:`<td>${fmt(c)}</td>`).join("")}</tr>`).join("")}</table>`:""}${m.li?`<ul>${m.li.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul>`:""}</section>`).join("")}</div><p class="sumtip">Perskaityk vakare prieš kontrolinį ir dar kartą ryte. Ko nesupranti – paklausk tėvų arba pasižiūrėk atmintinėje.</p></div>`}
function docAtmintine(D){return`<div class="sheet doc">${docHead(D,"Atmintinė")}${D.memo.map(m=>`<section class="dm"><h3>${fmt(esc(m.h))}</h3>${m.tb?`<table class="pt grid">${m.tb.map((r,ri)=>`<tr>${r.map(c=>ri===0&&m.th?`<th>${fmt(c)}</th>`:`<td>${fmt(c)}</td>`).join("")}</tr>`).join("")}</table>`:""}${m.li?`<ul>${m.li.map(x=>`<li>${fmt(x)}</li>`).join("")}</ul>`:""}${m.fig?figHtml(m.fig):""}</section>`).join("")}</div>`}
function docUzduotys(D){let n=0;return`<div class="sheet doc">${docHead(D,"Užduočių lapas")}<div class="pn">Vardas: ____________________ &nbsp; Data: ____________</div>${D.topics.map(t=>`<h3>${esc(t.n)}</h3><ol class="plist" start="${n+1}">${t.q.map((q,i)=>{n++;return`<li>${qPrint(q,"ws-"+t.id+"-"+i)}</li>`}).join("")}</ol>`).join("")}
  ${D.paper&&D.paper.length?`<h3>Užduotys ant atskiro lapo</h3><ol class="plist">${D.paper.map(x=>`<li><b>${fmt(esc(x.t))}${/[.?!]$/.test(x.t)?"":"."}</b> ${fmt(x.d)}</li>`).join("")}</ol>`:""}</div>`}
function docKontrolinis(D,seed){return printSheet(D,seed,false)}
function docAtsakymai(D,seed,paperAns){let n=0;const items=pickTest(D,seed,20);
  return`<div class="sheet doc">${docHead(D,"Atsakymai tėvams")}<h3>Užduočių lapas</h3>${D.topics.map(t=>`<h4>${esc(t.n)}</h4><ol class="plist akey" start="${n+1}">${t.q.map((q,i)=>{n++;return`<li>${fmt(esc(ansText(q,"ws-"+t.id+"-"+i)))}</li>`}).join("")}</ol>`).join("")}
  <h3>Kontrolinis, variantas Nr. ${seed}</h3><ol class="plist akey">${items.map(([ti,qi],i)=>`<li>${fmt(esc(ansText(D.topics[ti].q[qi],"kt"+seed+"-"+i)))}</li>`).join("")}</ol>
  ${paperAns&&paperAns.length?`<h3>Užduotys ant atskiro lapo</h3>${paperAns.map((a,i)=>`<h4>${i+1}. ${fmt(esc(a[0]))}</h4>${fmt(a[1])}`).join("")}`:""}
  <p>${D.levels?"Vertinimas: kiekviena užduotis – 1 taškas. Užduotyse su keliomis dalimis (surūšiuok, sujunk, sudėliok) už kiekvieną teisingą dalį skiriama dalis taško, pvz., 6 iš 7 teisingai = 0,9 taško. Pradinėse klasėse pažymiai nerašomi – rezultatą galima išreikšti procentais: surinkti taškai : užduočių skaičius × 100 %.":"Vertinimas: kiekviena užduotis – 1 taškas. Užduotyse su keliomis dalimis (surūšiuok, sujunk, sudėliok, laiko juosta) už kiekvieną teisingą dalį skiriama dalis taško, pvz., 6 iš 7 teisingai = 0,9 taško. Įvertinimas = surinkti taškai : užduočių skaičius × 10, suapvalinta. Pvz., 17,4 iš 20 → 8,7 → 9."}</p></div>`}

const LVN=["dar nenustatytas (per mažai atsakymų)","patenkinamas dar nepasiektas","patenkinamas","pagrindinis","aukštesnysis"];
window.UZD={LVN,docSantrauka,mistakesGroups,pairId,reportLink,docAtmintine,docUzduotys,docKontrolinis,docAtsakymai,qPrint,SITE,NS,KT_MIN,reportCode,parseCode,qrSvg,siteUrl,mistakesTasks,mistakesSheet,exportData,importData,ls,J,profiles,prof,profName,px,esc,fmt,plain,hash,shuf,kind,gcd,frStr,TESTS,MON,WD,daysTo,dateLT,testDate,left,pickTest,ansText,printSheet,printHTML,figHtml,inapp,inappBanner};
})();
