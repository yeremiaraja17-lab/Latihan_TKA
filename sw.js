/* dibuat oleh build: versi berubah bila isi aplikasi berubah */
const V='tka-shell-2.0-2761754b',PACK='tka-pack-1',SHELL=["index.html", "css/app.css", "manifest.webmanifest", "lib/chart.umd.js", "icons/icon-48.png", "icons/icon-180.png", "icons/icon-192.png", "icons/icon-512.png", "js/theme.js", "js/core.js", "js/data.js", "js/gen-math.js", "js/gen-id.js", "js/engine.js", "js/ui-study.js", "js/ui-exam.js", "js/ui-tools.js", "js/version.js", "js/pwa.js", "js/app.js"];
self.addEventListener('install',e=>e.waitUntil(caches.open(V).then(c=>c.addAll(SHELL.map(u=>new Request(u,{cache:'reload'}))))));
self.addEventListener('message',e=>{if(e.data?.type==='SKIP_WAITING')self.skipWaiting()});
/* hanya cache cangkang versi lama milik aplikasi ini yang dihapus; IndexedDB tidak disentuh */
self.addEventListener('activate',e=>e.waitUntil(caches.keys().then(k=>Promise.all(k.filter(x=>x.startsWith('tka-')&&x!==V&&x!==PACK).map(x=>caches.delete(x)))).then(()=>self.clients.claim())));
self.addEventListener('fetch',e=>{const r=e.request,u=new URL(r.url);if(r.method!=='GET'||u.origin!==location.origin)return;
 e.respondWith((async()=>{const v=await caches.open(V);
  const hit=await v.match(r,{ignoreSearch:true})||(r.mode==='navigate'&&(u.pathname.endsWith('/')||u.pathname.endsWith('/index.html'))?await v.match('index.html'):null)||await (await caches.open(PACK)).match(r,{ignoreSearch:true});
  return hit||fetch(r)})())});
