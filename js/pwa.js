/* Instalasi, service worker, pembaruan, status koneksi, sinkronisasi antarjendela, Pengaturan */
(T=>{
const E=T.esc,inClaude=!!window.claude,canSW='serviceWorker'in navigator&&/^https?:$/.test(location.protocol)&&!inClaude;
const standalone=()=>matchMedia('(display-mode: standalone),(display-mode: fullscreen),(display-mode: minimal-ui)').matches||navigator.standalone===true;
let deferred=null,reg=null,updating=false;
const notice=(id,text,label,fn)=>{let box=T.$('#notices');if(T.$('#'+id))return;const d=document.createElement('div');d.id=id;d.className='card';d.innerHTML=`<div>${E(text)}</div><div class="row">${label?`<button class="pri">${E(label)}</button>`:''}<button data-x>Nanti</button></div>`;box.append(d);if(label)T.$('.pri',d).onclick=()=>fn(d);T.$('[data-x]',d).onclick=()=>d.remove()};
T.notice=notice;
const ios=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1;
T.installGuide=()=>inClaude?'Halaman di dalam Claude tidak dapat dipasang. Unggah paket hosting ke alamat HTTPS, lalu buka alamat itu di peramban.':location.protocol==='file:'?'Berkas yang dibuka langsung tidak dapat dipasang. Unggah paket hosting ke alamat HTTPS.':ios()?'iPhone/iPad: buka di Safari, ketuk tombol Bagikan, lalu "Tambahkan ke Layar Utama". Data aplikasi terpasang terpisah dari Safari: ekspor di Safari lalu impor di aplikasi.':/Android/.test(navigator.userAgent)?'Android: buka di Chrome, ketuk menu titik tiga, lalu "Instal aplikasi" atau "Tambahkan ke layar utama".':/Firefox/.test(navigator.userAgent)?'Firefox desktop tidak mendukung pemasangan PWA. Gunakan Chrome atau Edge, atau buat bookmark.':'Desktop: di Chrome atau Edge, klik ikon pasang di bilah alamat (atau menu > Instal). Di Safari macOS: File > Tambahkan ke Dock.';
T.install=async()=>{if(!deferred)return T.say(T.installGuide());const p=deferred;deferred=null;await p.prompt();await p.userChoice;if(location.hash==='#pengaturan')T.route()};
addEventListener('beforeinstallprompt',e=>{e.preventDefault();deferred=e;T.pref.set('installed',false);if(!T.pref.get('noinstall',false)){notice('n-inst','Pasang TKA SMP sebagai aplikasi di perangkat ini.','Pasang',d=>{d.remove();T.install()});T.$('#n-inst [data-x]')?.addEventListener('click',()=>T.pref.set('noinstall',true))}if(location.hash==='#pengaturan')T.route()});
addEventListener('appinstalled',()=>{deferred=null;T.pref.set('installed',true);T.$('#n-inst')?.remove()});

/* Pembaruan: versi baru menunggu sampai pengguna setuju; data IndexedDB tidak disentuh */
const offer=()=>{if(reg?.waiting&&navigator.serviceWorker.controller)notice('n-upd','Versi baru aplikasi tersedia. Progres Anda tetap tersimpan.','Perbarui sekarang',()=>{updating=true;T.stopTimer();reg.waiting.postMessage({type:'SKIP_WAITING'})})};
T.checkUpdate=async()=>{if(!reg)return false;try{await reg.update();offer();return true}catch{return false}};
if(canSW){
 navigator.serviceWorker.register('sw.js').then(r=>{reg=r;offer();r.addEventListener('updatefound',()=>{const w=r.installing;w?.addEventListener('statechange',()=>{if(w.state==='installed')offer()})})}).catch(e=>console.warn('SW',e));
 navigator.serviceWorker.addEventListener('controllerchange',()=>{if(updating)location.reload()});
 document.addEventListener('visibilitychange',()=>{if(!document.hidden&&navigator.onLine)T.checkUpdate()});
}
const net=()=>{const n=T.$('#net'),on=navigator.onLine;n.textContent=on?'● Online':'○ Offline';n.classList.toggle('off',!on)};
addEventListener('online',()=>{net();T.checkUpdate()});addEventListener('offline',net);net();
addEventListener('unhandledrejection',e=>{if(/quota|transaction|data tidak valid/i.test(String(e.reason?.name)+e.reason?.message))notice('n-save','Data gagal disimpan: '+(e.reason.message||e.reason.name)+'. Ekspor cadangan lalu periksa ruang penyimpanan.')});

/* Jendela/tab lain mengubah data: muat ulang tampilan (kecuali sedang mengerjakan soal) */
if('BroadcastChannel'in window){const bc=new BroadcastChannel('tka-smp');let t,h;T.db.onchange=()=>{clearTimeout(t);t=setTimeout(()=>bc.postMessage('changed'),200)};
 bc.onmessage=()=>{clearTimeout(h);h=setTimeout(()=>{if(!/^#(sesi|generator|sumber)/.test(location.hash)&&T.$('#modal').hidden)T.route()},300)}}

/* Paket offline untuk PDF + OCR (berukuran besar, hanya bila diminta) */
const PACK='tka-pack-1';
T.PACK_FILES=['lib/pdf.min.js','lib/pdf.worker.min.js','lib/tess/tesseract.min.js','lib/tess/worker.min.js','lib/tess/tesseract-core-lstm.wasm.js','lib/tess/tesseract-core-simd-lstm.wasm.js','lib/tess/tesseract-core-relaxedsimd-lstm.wasm.js','js/ocr-ind.js'];
T.packStatus=async()=>{if(!('caches'in window))return 0;const c=await caches.open(PACK);let n=0;for(const f of T.PACK_FILES)if(await c.match(new URL(f,location.href).href))n++;return n};
T.savePack=async progress=>{const c=await caches.open(PACK);let n=0;for(const f of T.PACK_FILES){const u=new URL(f,location.href).href;if(!await c.match(u)){const r=await fetch(u);if(!r.ok)throw new Error('Gagal mengunduh '+f);await c.put(u,r)}progress?.(++n,T.PACK_FILES.length)}};

T.V.pengaturan=async el=>{
 const inst=standalone(),th=T_.get(),c=T_.custom(),pack=canSW?await T.packStatus():0,cached=canSW&&!!navigator.serviceWorker.controller;
 let persisted=false,usage='';try{persisted=await navigator.storage.persisted();const q=await navigator.storage.estimate();usage=(q.usage/1048576).toFixed(1)+' MB terpakai'}catch{}
 el.innerHTML=`<h1>Pengaturan</h1>
 <div class="card"><h3>Tampilan</h3>${T.sel('theme','Tema',Object.entries(T_.LIST),th)}
  <div id="custom" ${th==='custom'?'':'hidden'}><div class="grid">${[['bg','Latar'],['card','Kartu'],['ink','Teks'],['acc','Aksen']].map(([k,l])=>`<label class="f">${l}<input type="color" id="c-${k}" value="${c[k]}"></label>`).join('')}</div><p id="warn" class="warnt"></p></div>
  <div class="row"><button id="full">Layar penuh</button></div></div>
 <div class="card"><h3>Aplikasi</h3><p>Mode: <strong>${inst?'Aplikasi terpasang':'Peramban'}</strong>${!inst&&T.pref.get('installed',false)?' · sudah pernah dipasang di perangkat ini':''}</p>
  <div class="row">${inst?'':'<button class="pri" id="install">Install App</button>'}<button id="update" ${canSW?'':'disabled'}>Cek pembaruan</button></div>
  ${inst?'':`<p class="mut">${E(T.installGuide())}</p>`}<p class="mut">Versi ${E(window.TKA_VERSION||'-')}</p></div>
 <div class="card"><h3>Offline</h3><p>${cached?'Halaman, materi, generator, dan bank soal dapat dipakai tanpa internet.':canSW?'Cache sedang disiapkan. Muat ulang sekali saat masih online.':'Cache aplikasi tidak tersedia di tampilan ini.'}</p>
  <p>Paket PDF + OCR: <strong id="pk">${pack}/${T.PACK_FILES.length}</strong> berkas tersimpan (sekitar 18 MB).</p><button id="pack" ${canSW&&pack<T.PACK_FILES.length?'':'disabled'}>Simpan paket untuk offline</button></div>
 <div class="card"><h3>Data</h3><p class="mut">Progres disimpan langsung di perangkat ini. Aplikasi tidak punya server, jadi tidak ada sinkronisasi antarperangkat; pindahkan data lewat ekspor/impor.</p><p>Perlindungan dari penghapusan otomatis: <strong>${persisted?'aktif':'belum aktif'}</strong> ${E(usage)}</p><div class="row"><button id="persist" ${persisted?'disabled':''}>Lindungi data</button><a class="btn" href="#data">Ekspor / impor</a></div></div>`;
 const warn=()=>{const v=T_.custom(),low=Math.min(T_.contrast(v.ink,v.bg),T_.contrast(v.ink,v.card));T.$('#warn',el).textContent=th==='custom'||T.$('#theme',el).value==='custom'?(low<4.5?'Kontras teks rendah, mungkin sulit dibaca.':''):''};warn();
 T.$('#theme').onchange=e=>{T_.set(e.target.value);T.$('#custom').hidden=e.target.value!=='custom';warn()};
 T.on(el,'input[type=color]',()=>{T_.setCustom(Object.fromEntries(['bg','card','ink','acc'].map(k=>[k,T.$('#c-'+k).value])));warn()},'input');
 T.on(el,'#full',async()=>{try{document.fullscreenElement?await document.exitFullscreen():await document.documentElement.requestFullscreen()}catch{T.say('Layar penuh tidak didukung di perangkat ini.')}});
 T.on(el,'#install',T.install);
 T.on(el,'#update',async()=>{const ok=await T.checkUpdate();if(!reg?.waiting&&!reg?.installing)T.say(ok?'Aplikasi sudah versi terbaru.':'Tidak dapat memeriksa pembaruan. Periksa koneksi.')});
 T.on(el,'#pack',async b=>{b.disabled=true;try{await T.savePack((n,t)=>T.$('#pk').textContent=n+'/'+t);T.say('Paket PDF + OCR tersimpan.')}catch(e){b.disabled=false;T.say('Gagal menyimpan paket: '+e.message+'. Coba lagi saat online.')}});
 T.on(el,'#persist',async()=>{const ok=await navigator.storage?.persist?.();await T.say(ok?'Perlindungan data aktif.':'Peramban belum mengizinkan. Biasanya diizinkan setelah aplikasi dipasang.');T.route()});
};
const T_=window.TKA_THEME;
})(window.TKA);
