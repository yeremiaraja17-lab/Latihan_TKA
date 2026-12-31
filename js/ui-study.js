/* Komponen umum, Dashboard, Materi, Progress, Riwayat */
(T=>{
const E=T.esc;
T.V={};T.charts=[];
/* Bersihkan HTML (soal hasil impor/sunting tidak boleh menjalankan skrip) */
T.clean=h=>{const d=new DOMParser().parseFromString(String(h??''),'text/html');d.querySelectorAll('script,style,iframe,object,embed,link,meta,foreignObject,a,form,animate,set,use,image').forEach(n=>n.remove());d.body.querySelectorAll('*').forEach(n=>[...n.attributes].forEach(a=>{if(/^on/i.test(a.name)||/href|^src/i.test(a.name)&&!a.value.startsWith('data:image/')||/url\s*\(/i.test(a.value))n.removeAttribute(a.name)}));return d.body.innerHTML};
T.$=(s,r=document)=>r.querySelector(s);
T.$$=(s,r=document)=>[...r.querySelectorAll(s)];
T.on=(root,sel,fn,ev='click')=>T.$$(sel,root).forEach(el=>el.addEventListener(ev,e=>fn(el,e)));
T.sel=(id,label,opts,val)=>`<label class="f">${label}<select id="${id}">${opts.map(([v,t])=>`<option value="${E(v)}"${String(v)===String(val)?' selected':''}>${E(t)}</option>`).join('')}</select></label>`;
T.modal=(html,buttons)=>new Promise(res=>{const m=T.$('#modal');m.innerHTML=`<div class="card">${html}<div class="row">${buttons.map((b,i)=>`<button data-i="${i}" class="${i?'':'pri'}">${E(b)}</button>`).join('')}</div></div>`;m.hidden=false;T.on(m,'button[data-i]',b=>{const val=T.$$('input,textarea,select',m).map(x=>x.value);m.hidden=true;res({i:+b.dataset.i,val})})});
T.confirm=async msg=>(await T.modal(`<p>${E(msg)}</p>`,['Ya','Batal'])).i===0;
T.say=msg=>T.modal(`<p>${E(msg)}</p>`,['Tutup']);
const pct=x=>Math.round(x*100)+'%';
T.pct=pct;
T.chart=(id,cfg)=>{const c=T.$('#'+id);if(!c)return;if(!window.Chart){c.parentElement.innerHTML='<p class="mut">Pustaka grafik tidak termuat (perlu internet).</p>';return}const col=getComputedStyle(document.body).color;Chart.defaults.color=col;Chart.defaults.borderColor='#8884';T.charts.push(new Chart(c,cfg))};
const bar=(v)=>`<div class="bar"><i style="width:${Math.round(v*100)}%"></i></div>`;
const summary=att=>{const a=att.filter(x=>x.answered);return{n:a.length,acc:a.length?a.filter(x=>x.correct).length/a.length:null,time:a.length?a.reduce((s,x)=>s+x.ms,0)/a.length/1000:null}};
const show=v=>v==null?'–':pct(v);

T.V.dashboard=async el=>{
 const att=await T.db.all('attempts'),ses=(await T.db.all('sessions')).filter(s=>s.done),all=summary(att),bi=summary(att.filter(x=>x.subject==='BI')),mt=summary(att.filter(x=>x.subject==='MTK'));
 const ms=T.COMP.map(c=>({c,m:T.mastery(att,c.id)})).filter(x=>x.m.n>=3).sort((a,b)=>b.m.score-a.m.score);
 const errs={};att.filter(x=>x.error&&x.answered).forEach(x=>errs[x.error]=(errs[x.error]||0)+1);
 const pr=T.priorities(att).slice(0,3);
 const active=(await T.db.all('sessions')).filter(s=>!s.done);
 el.innerHTML=`<h1>Beranda</h1>
 ${T.db.persistent?'':'<div class="card warnt">Penyimpanan permanen tidak tersedia di peramban ini. Data hilang saat halaman ditutup; ekspor cadangan di menu Data.</div>'}
 ${active.sort((a,b)=>b.start-a.start).slice(0,2).map(s=>`<div class="card">Sesi belum selesai: <strong>${E(s.title)}</strong> <a class="btn pri" href="#sesi/${E(s.id)}">Lanjutkan</a></div>`).join('')}
 ${att.length?'':'<div class="card"><h2 style="margin-top:0">Mulai dengan tes diagnostik</h2><p>Satu soal untuk tiap kompetensi. Hasilnya menentukan rekomendasi awal.</p><button class="pri" id="diag">Mulai diagnostik</button></div>'}
 <div class="grid">${[['Akurasi keseluruhan',show(all.acc)],['Bahasa Indonesia',show(bi.acc)],['Matematika',show(mt.acc)],['Soal dijawab',all.n],['Waktu rata-rata',all.time==null?'–':Math.round(all.time)+' dtk'],['Sesi selesai',ses.length]].map(([a,b])=>`<div class="card"><div class="mut">${a}</div><div class="num">${b}</div></div>`).join('')}</div>
 <h2>Rekomendasi belajar</h2>${pr.map(({c,m})=>{const ad=T.advice(att,c.id);return`<div class="card"><strong>${E(c.topic)}</strong> <span class="tag">${T.SUBJ[c.subject]}</span><span class="tag">${m.label}</span><div class="mut">${m.n?`Skor penguasaan ${pct(m.score)} dari ${m.n} jawaban.`:'Belum ada data.'} ${ad?`Kesalahan tersering: ${T.ERR[ad.error]}. ${E(ad.text)}`:''}</div><div class="row"><a class="btn" href="#materi/${c.id}">Pelajari</a><button data-p="${c.id}" class="pri">Latihan</button></div></div>`}).join('')}
 <h2>Terkuat dan terlemah</h2><div class="card">${ms.length?`Terkuat: <strong>${E(ms[0].c.topic)}</strong> (${pct(ms[0].m.score)})<br>Terlemah: <strong>${E(ms.at(-1).c.topic)}</strong> (${pct(ms.at(-1).m.score)})`:'<span class="mut">Muncul setelah minimal 3 jawaban pada suatu kompetensi.</span>'}</div>
 <h2>Kesalahan yang sering</h2><div class="card">${Object.keys(errs).length?Object.entries(errs).sort((a,b)=>b[1]-a[1]).map(([k,v])=>`${T.ERR[k]||E(k)}: <strong>${+v}</strong>`).join('<br>'):'<span class="mut">Belum ada data.</span>'}</div>`;
 T.on(el,'#diag',()=>T.startDiagnostic());
 T.on(el,'[data-p]',b=>T.practiceComp(b.dataset.p));
};

T.V.materi=async(el,comp)=>{
 const att=await T.db.all('attempts');
 if(!comp){let h='<h1>Materi</h1><p class="mut">Mata pelajaran → elemen → materi → latihan.</p>';
  for(const s of['BI','MTK']){h+=`<h2>${T.SUBJ[s]}</h2>`;for(const elx of[...new Set(T.COMP.filter(c=>c.subject===s).map(c=>c.element))]){h+=`<h3>${elx}</h3><div class="grid">${T.COMP.filter(c=>c.subject===s&&c.element===elx).map(c=>{const m=T.mastery(att,c.id);return`<a class="card" style="text-decoration:none;color:inherit" href="#materi/${c.id}"><strong>${c.topic}</strong><div class="mut">${c.subtopic}</div>${bar(m.n?m.score:0)}<div class="mut">${m.label}</div></a>`}).join('')}</div>`}}
  el.innerHTML=h;return}
 const c=T.comp(comp);if(!c){el.innerHTML='<p>Materi tidak ditemukan.</p>';return}
 const [tuj,jel,ring,rumus,contoh,langkah,salah]=T.MATERI[comp],m=T.mastery(att,comp);
 el.innerHTML=`<p><a href="#materi">← Semua materi</a></p><h1>${c.topic}</h1><p class="mut">${T.SUBJ[c.subject]} → ${c.element} → ${c.topic} → ${c.subtopic} → ${c.competency}</p>
 <div class="card"><h3>Tujuan</h3><p>${E(tuj)}</p><h3>Konsep</h3><p>${E(jel)}</p><h3>Ringkasan</h3><p>${E(ring)}</p>${rumus?`<h3>Rumus penting</h3><p><code>${E(rumus)}</code></p>`:''}</div>
 <div class="card"><h3>Contoh</h3><p>${E(contoh)}</p><h3>Pembahasan</h3><ol>${langkah.map(x=>`<li>${E(x)}</li>`).join('')}</ol><h3>Kesalahan umum</h3><p>${E(salah)}</p></div>
 <h2>Latihan</h2><div class="row">${[1,2,3].map(d=>`<button data-d="${d}">${T.DIFF[d]}</button>`).join('')}<button class="pri" id="tes">Tes penguasaan</button></div>
 <p class="mut">Status: ${m.label} (${m.n} jawaban). "Dikuasai" butuh minimal 8 jawaban dengan skor berbobot ≥75%.</p>`;
 T.on(el,'[data-d]',b=>T.practiceComp(comp,{difficulty:+b.dataset.d,n:5}));
 T.on(el,'#tes',()=>T.practiceComp(comp,{n:c.subject==='BI'?10:8,mode:'tes'}));
};

T.V.progress=async el=>{
 const att=(await T.db.all('attempts')).filter(x=>x.answered).sort((a,b)=>a.at-b.at),ses=(await T.db.all('sessions')).filter(s=>s.done).sort((a,b)=>a.finished-b.finished);
 const sims=ses.filter(s=>s.mode==='simulasi'),lat=ses.filter(s=>s.mode!=='simulasi');
 const box=(id,t)=>`<div class="card"><h3>${t}</h3><div class="chart"><canvas id="${id}"></canvas></div></div>`;
 el.innerHTML=`<h1>Statistik</h1>${ses.length?box('c1','Skor latihan per sesi')+box('c2','Akurasi per hari')+box('c3','Waktu rata-rata per soal (detik)')+box('c5','Hasil simulasi (terpisah dari latihan)'):'<div class="card mut">Grafik muncul setelah sesi pertama selesai. Hanya data Anda sendiri yang ditampilkan.</div>'}
 <h2>Penguasaan kompetensi</h2><div class="card scroll"><table><tr><th>Kompetensi</th><th>Status</th><th>Skor</th><th>n</th></tr>${T.COMP.map(c=>{const m=T.mastery(att,c.id);return`<tr><td><a href="#materi/${c.id}">${c.topic}</a></td><td>${m.label}</td><td>${m.n?pct(m.score):'–'}</td><td>${m.n}</td></tr>`}).join('')}</table></div>`;
 if(!ses.length)return;
 const line=(labels,data,label)=>({type:'line',data:{labels,datasets:[{label,data,borderColor:'#3b76d8',backgroundColor:'#3b76d8'}]},options:{maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{y:{beginAtZero:true}}}});
 const days={};att.forEach(a=>{const d=new Date(a.at).toLocaleDateString('id-ID',{day:'numeric',month:'short'});(days[d]=days[d]||[]).push(a)});
 const dt=s=>new Date(s.finished).toLocaleDateString('id-ID',{day:'numeric',month:'short'});
 T.chart('c1',line(lat.map(dt),lat.map(s=>s.result.score),'Skor %'));
 T.chart('c2',line(Object.keys(days),Object.values(days).map(l=>Math.round(l.filter(a=>a.correct).length/l.length*100)),'Akurasi %'));
 T.chart('c3',line(Object.keys(days),Object.values(days).map(l=>Math.round(l.reduce((s,a)=>s+a.ms,0)/l.length/1000)),'Detik'));
 T.chart('c5',{type:'bar',data:{labels:sims.map(s=>dt(s)+' '+(s.subject||'')),datasets:[{label:'Skor simulasi %',data:sims.map(s=>s.result.score),backgroundColor:'#3b76d8'}]},options:{maintainAspectRatio:false,scales:{y:{beginAtZero:true,max:100}}}});
};

T.V.riwayat=async el=>{
 const ses=(await T.db.all('sessions')).sort((a,b)=>b.start-a.start);
 const list=(t,l)=>`<h2>${t}</h2>${l.length?l.map(s=>`<div class="card"><strong>${E(s.title)}</strong><div class="mut">${new Date(s.start).toLocaleString('id-ID')} · ${s.qs.length} soal · ${s.done?`skor ${+s.result.score}% (${+s.result.correct} benar)`:'belum selesai'}</div><div class="row"><a class="btn" href="#sesi/${E(s.id)}">${s.done?'Tinjau':'Lanjutkan'}</a><button data-del="${E(s.id)}">Hapus</button></div></div>`).join(''):'<p class="mut">Belum ada.</p>'}`;
 el.innerHTML='<h1>Riwayat</h1>'+list('Simulasi',ses.filter(s=>s.mode==='simulasi'))+list('Latihan',ses.filter(s=>s.mode!=='simulasi'));
 T.on(el,'[data-del]',async b=>{if(await T.confirm('Hapus sesi ini beserta jawabannya?')){const id=b.dataset.del;await T.db.del('sessions',id);for(const a of await T.db.all('attempts'))if(a.session===id)await T.db.del('attempts',a.id);T.route()}});
};
})(window.TKA);
