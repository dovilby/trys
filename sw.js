/* Veikimas be interneto. Puslapiai: pirmiausia iš tinklo, kai nėra – iš atminties. */
const C="trys-v55";
const PRE=["./", "index.html", "tevams.html", "privatumas.html", "manifest.webmanifest", "assets/site.js?v=55", "assets/core.js?v=55", "assets/engine.js?v=55", "assets/engine.css?v=55", "assets/qrcode.js", "assets/icon-192.png", "assets/favicon-32.png", "assets/fonts/nunito-latin-wght-normal.woff2", "assets/fonts/nunito-latin-ext-wght-normal.woff2", "3-klase/matematika.html", "3-klase/lietuviu.html", "3-klase/lietuviu2.html", "3-klase/gamta.html", "3-klase/visuomeninis.html", "3-klase/anglu.html", "3-klase/data/matematika.js", "3-klase/data/lietuviu.js", "3-klase/data/lietuviu2.js", "3-klase/data/gamta.js", "3-klase/data/visuomeninis.js", "3-klase/data/anglu.js"];
self.addEventListener("install",e=>{e.waitUntil(caches.open(C).then(c=>Promise.all(PRE.map(u=>c.add(u).catch(()=>{})))).then(()=>self.skipWaiting()))});
self.addEventListener("activate",e=>{e.waitUntil(caches.keys().then(ks=>Promise.all(ks.filter(k=>k!==C&&k.startsWith(C.split("-")[0])).map(k=>caches.delete(k)))).then(()=>self.clients.claim()))});
self.addEventListener("fetch",e=>{const r=e.request;if(r.method!=="GET")return;
  const u=new URL(r.url);if(u.origin!==location.origin||!u.pathname.startsWith(new URL(self.registration.scope).pathname))return;
  e.respondWith(fetch(r).then(res=>{if(res.ok){const cp=res.clone();caches.open(C).then(c=>c.put(r,cp))}return res}).catch(()=>caches.match(r).then(m=>m||caches.match(r,{ignoreSearch:true}))));});
