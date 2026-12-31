(T=>{
const NAV=[['dashboard','Beranda'],['materi','Materi'],['latihan','Latihan TKA'],['simulasi','Simulasi'],['bank','Bank Soal'],['generator','Generator Soal'],['prediksi','Prediksi'],['riwayat','Riwayat'],['progress','Statistik'],['sumber','Sumber & PDF'],['data','Data'],['pengaturan','Pengaturan']];
const nav=T.$('#nav'),app=T.$('#app');
nav.innerHTML=NAV.map(([k,v])=>`<a href="#${k}" data-k="${k}">${v}</a>`).join('');
T.$('#menuBtn').onclick=()=>nav.classList.toggle('open');
const tabs=T.$('#tabbar'),MAIN=[['dashboard','⌂','Beranda'],['materi','▤','Materi'],['latihan','✎','Latihan'],['simulasi','◷','Simulasi']];
tabs.innerHTML=MAIN.map(([k,i,v])=>`<a href="#${k}" data-k="${k}"><b aria-hidden="true">${i}</b>${v}</a>`).join('')+'<button id="more" aria-expanded="false"><b aria-hidden="true">☰</b>Lainnya</button>';
const menu=open=>{nav.classList.toggle('open',open);T.$('#more').setAttribute('aria-expanded',nav.classList.contains('open'))};
T.$('#more').onclick=()=>menu(!nav.classList.contains('open'));
nav.addEventListener('click',()=>menu(false));
let ticket=0,chain=Promise.resolve();
/* render berurutan agar navigasi cepat tidak saling menimpa */
T.route=()=>{const t=++ticket;chain=chain.then(async()=>{if(t!==ticket)return;
 T.stopTimer();T.charts.forEach(c=>c.destroy());T.charts=[];T.$('#modal').hidden=true;
 const[name,arg]=location.hash.slice(1).split('/'),view=T.V[name]?name:'dashboard';
 nav.classList.remove('open');T.$$('a',nav).forEach(a=>a.classList.toggle('on',a.dataset.k===view));
 T.$$('a',tabs).forEach(a=>a.classList.toggle('on',a.dataset.k===view));T.$('#more').classList.toggle('on',!MAIN.some(m=>m[0]===view)&&view!=='sesi');document.body.classList.remove('exam');
 const box=document.createElement('div');app.replaceChildren(box);
 try{await T.V[view](box,arg)}catch(e){console.error(e);box.innerHTML=`<p class="badt">Terjadi galat: ${T.esc(e.message)}</p>`}});return chain};
let last='';
addEventListener('hashchange',()=>{const h=location.hash;const same=h===last;last=h;T.route().then(()=>{if(!same)scrollTo(0,0)})});
addEventListener('pagehide',()=>T.stopTimer());
(async()=>{await T.db.open();try{await T.seedBank()}catch(e){console.error(e)}last=location.hash;await T.route();T.ready=true;T.$('#splash').hidden=true})();
})(window.TKA);
