// Fresh copy when there is a connection, saved copy when there isn't.
const BOX='hiroimono-3',FILES=['./','app.css','data.js','kana.js','pictures.js','park.js','art.js','app.js','manifest.webmanifest','icon-192.png',...['daily-words','daily-questions','stories','news','grammar-drinks','picture-cards','lookup-words'].map(f=>`content/${f}.json`)];
self.addEventListener('install',e=>{self.skipWaiting();e.waitUntil(caches.open(BOX).then(c=>c.addAll(FILES)))});
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('hiroimono-')&&x!==BOX).map(x=>caches.delete(x)))).then(()=>clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request;if(r.method!=='GET')return;const u=new URL(r.url),font=/fonts\.(googleapis|gstatic)\.com$/.test(u.hostname);if(u.origin!==location.origin&&!font)return;
 const net=()=>fetch(r).then(x=>{if(x.ok){const y=x.clone();e.waitUntil(caches.open(BOX).then(c=>c.put(r,y)))}return x});
 e.respondWith(font?caches.match(r).then(x=>x||net()):net().catch(()=>caches.match(r,{ignoreSearch:true}).then(x=>x||(r.mode==='navigate'?caches.match('./'):Response.error()))))});
