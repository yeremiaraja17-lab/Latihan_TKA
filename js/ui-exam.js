/* Mesin pengerjaan soal, latihan, simulasi, prediksi */
(T=>{
const E=T.esc;
T.startSession=async({title,mode,subject,qs,minutes=0})=>{
 if(!qs.length){await T.say('Tidak ada soal yang cocok dengan pilihan itu. Longgarkan filter.');return}
 const s={id:T.id('sesi'),title,mode,subject,qs,answers:{},flags:{},times:{},checked:{},idx:0,start:Date.now(),limit:minutes*60000,done:false};
 await T.db.put('sessions',s);location.hash='sesi/'+s.id;return s;
};
T.practiceComp=async(comp,o={})=>{const c=T.comp(comp),att=await T.db.all('attempts');
 return T.startSession({title:(o.mode==='tes'?'Tes penguasaan: ':'Latihan: ')+c.topic,mode:o.mode||'latihan',subject:c.subject,qs:T.build({subject:c.subject,comps:[comp],n:o.n||8,difficulty:o.difficulty||0,att,variation:3})})};
T.startDiagnostic=()=>{const qs=T.COMP.map(c=>T.build({subject:c.subject,comps:[c.id],n:1,difficulty:c.subject==='MTK'?2:0,types:['PG']})[0]).filter(Boolean);return T.startSession({title:'Tes diagnostik',mode:'diagnostik',subject:'ALL',qs})};
T.finish=async s=>{
 if(s.done)return;let correct=0;const at=Date.now();
 for(let i=0;i<s.qs.length;i++){const q=s.qs[i],a=s.answers[i],r=T.score(q,a),ans=T.answered(q,a);
  if(r.correct)correct++;
  if(ans||s.mode==='simulasi')await T.db.put('attempts',{id:s.id+':'+i,session:s.id,mode:s.mode,question_id:q.question_id,template_id:q.template_id,subject:q.subject,competency:q.competency,difficulty:q.difficulty,cognitive_level:q.cognitive_level,type:q.question_type,answered:ans,correct:r.correct,error:r.err,ms:Math.min(s.times[i]||0,600000),at:at+i});}
 s.done=true;s.finished=at;s.result={correct,score:Math.round(correct/s.qs.length*100)};await T.db.put('sessions',s);
};
const stimulus=q=>q.stimulus?`<div class="card stim">${T.clean(q.stimulus)}</div>`:'';
T.imageHtml=async ref=>{if(!ref)return'';if(ref.startsWith('img:')){const i=await T.db.get('images',ref.slice(4));return i&&/^data:image\//.test(i.data||'')?`<img loading="lazy" decoding="async" src="${E(i.data)}" alt="${E(i.deskripsi)}">`:'<p class="mut">Gambar tidak tersedia.</p>'}return T.clean(ref)};
/* show=true menampilkan kunci */
T.answerHtml=(q,a,show,name)=>{
 if(q.question_type==='KAT')return`<div class="scroll"><table><tr><th>Pernyataan</th>${q.categories.map(c=>`<th>${E(c)}</th>`).join('')}</tr>${q.options.map((o,i)=>`<tr><td>${E(o.text)}${show?(a?.[i]===q.correct_answer[i]?' <span class="okt">✓</span>':` <span class="badt">✗ kunci: ${E(q.categories[q.correct_answer[i]?0:1])}</span>`):''}</td>${[true,false].map((v,j)=>`<td><input type="radio" aria-label="${E(q.categories[j])}" name="${name}-${i}" data-row="${i}" data-val="${v}" ${a?.[i]===v?'checked':''} ${show?'disabled':''}></td>`).join('')}</tr>`).join('')}</table></div>`;
 const multi=q.question_type==='MCMA';
 return q.options.map((o,i)=>{const chosen=multi?(a||[]).includes(i):a===i,key=multi?q.correct_answer.includes(i):q.correct_answer===i;return`<label class="opt ${show?(key?'ok':chosen?'bad':''):''}"><input type="${multi?'checkbox':'radio'}" name="${name}" data-opt="${i}" ${chosen?'checked':''} ${show?'disabled':''}><span>${String.fromCharCode(65+i)}. ${E(o.text)}${show&&key?' <span class="okt">✓ kunci</span>':''}${show&&chosen?' (jawaban Anda)':''}</span></label>`}).join('')};
const explain=q=>`<div class="card"><strong>Pembahasan</strong><ol>${q.explanation.map(x=>`<li>${E(x)}</li>`).join('')}</ol></div>`;
const meta=q=>`<span class="tag">${T.TYPES[q.question_type]}</span><span class="tag">${E(T.comp(q.competency)?.topic)}</span><span class="tag">${T.DIFF[q.difficulty]}</span>${q.stimulus_id?'<span class="tag">Soal grup</span>':''}`;
let timer=null;
T.stopTimer=()=>{clearInterval(timer);timer=null;if(T.leave){T.leave();T.leave=null}};
T.V.sesi=async(el,id)=>{
 const s=await T.db.get('sessions',id);if(!s){el.innerHTML='<p>Sesi tidak ditemukan.</p>';return}
 if(!s.done&&s.limit&&Date.now()-s.start>=s.limit)await T.finish(s);
 if(s.done)return result(el,s);
 const sim=s.mode==='simulasi';let shown=Date.now();
 const save=()=>T.db.put('sessions',s);
 const tick=()=>{const n=Date.now();if(!s.checked[s.idx]&&!s.done&&!document.hidden)s.times[s.idx]=(s.times[s.idx]||0)+n-shown;shown=n};
 T.leave=()=>{tick();if(!s.done)save()};
 const draw=async()=>{const i=s.idx,q=s.qs[i],checked=s.checked[i],img=await T.imageHtml(q.image_reference);
  el.innerHTML=`<h1>${E(s.title)}</h1><div class="row"><strong>Soal ${i+1}/${s.qs.length}</strong>${s.limit?'<span id="clock" class="tag"></span>':''}</div>
  <div class="row qnav">${s.qs.map((x,j)=>`<button data-go="${j}" class="${T.answered(x,s.answers[j])?'done':''} ${s.flags[j]?'flag':''} ${j===i?'sel':''}" aria-label="Soal ${j+1}">${j+1}</button>`).join('')}</div>
  ${stimulus(q)}<div class="card"><div>${meta(q)}</div><div>${T.clean(q.question_text)}</div>${img}${T.answerHtml(q,s.answers[i],checked,'q'+i)}</div>
  ${checked?`<p class="${T.score(q,s.answers[i]).correct?'okt':'badt'}"><strong>${T.score(q,s.answers[i]).correct?'Benar':'Belum tepat'}</strong></p>${explain(q)}`:''}
  <div class="row actions"><button id="prev" ${i?'':'disabled'}>← Sebelumnya</button><button id="next" ${i<s.qs.length-1?'':'disabled'}>Berikutnya →</button><button id="flag">${s.flags[i]?'Hapus tanda':'Tandai ragu'}</button>${!sim&&!checked&&s.mode!=='diagnostik'&&s.mode!=='tes'?'<button id="check">Periksa jawaban</button>':''}<button class="pri" id="end">Selesai</button></div>`;
  document.body.classList.add('exam');
  const cur=T.$('[data-go="'+i+'"]',el);cur.parentElement.scrollLeft=cur.offsetLeft-cur.parentElement.offsetLeft-120;
  const go=j=>{tick();s.idx=j;save();draw()};
  T.on(el,'[data-go]',b=>go(+b.dataset.go));T.on(el,'#prev',()=>go(i-1));T.on(el,'#next',()=>go(i+1));
  T.on(el,'#flag',()=>{s.flags[i]=!s.flags[i];go(i)});
  T.on(el,'#check',async()=>{if(!T.answered(q,s.answers[i]))return T.say('Lengkapi jawaban dahulu.');tick();s.checked[i]=true;await save();draw()});
  T.on(el,'[data-opt]',inp=>{const k=+inp.dataset.opt;if(q.question_type==='PG')s.answers[i]=k;else{const set=new Set(s.answers[i]||[]);inp.checked?set.add(k):set.delete(k);s.answers[i]=[...set].sort()}tick();save();mark()},'change');
  T.on(el,'[data-row]',inp=>{const a=s.answers[i]||q.options.map(()=>null);a[+inp.dataset.row]=inp.dataset.val==='true';s.answers[i]=a;tick();save();mark()},'change');
  const mark=()=>T.$(`[data-go="${i}"]`,el).classList.toggle('done',T.answered(q,s.answers[i]));
  T.on(el,'#end',async()=>{const left=s.qs.filter((x,j)=>!T.answered(x,s.answers[j])).length;if(await T.confirm(left?`${left} soal belum dijawab lengkap. Selesaikan sekarang?`:'Selesaikan dan nilai sekarang?')){tick();await T.finish(s);T.route()}});
  clock();
 };
 const clock=()=>{const c=T.$('#clock');if(!c)return;const left=Math.max(0,s.limit-(Date.now()-s.start));c.textContent=`Sisa ${Math.floor(left/60000)}:${String(Math.floor(left/1000)%60).padStart(2,'0')}`};
 await draw();
 clearInterval(timer);timer=setInterval(async()=>{clock();if(s.limit&&!s.done&&Date.now()-s.start>=s.limit){clearInterval(timer);tick();await T.finish(s);T.$('#modal').hidden=true;T.route()}},1000);
};
async function result(el,s){
 const by=(key,name)=>{const g={};s.qs.forEach((q,i)=>{const k=key(q);g[k]=g[k]||[0,0];g[k][1]++;if(T.score(q,s.answers[i]).correct)g[k][0]++});return`<div class="card scroll"><table><tr><th>${name}</th><th>Benar</th><th>Soal</th></tr>${Object.entries(g).map(([k,v])=>`<tr><td>${E(k)}</td><td>${v[0]}</td><td>${v[1]}</td></tr>`).join('')}</table></div>`};
 const att=await T.db.all('attempts'),weak=[...new Set(s.qs.filter((q,i)=>!T.score(q,s.answers[i]).correct).map(q=>q.competency))];
 const used=Math.min(s.limit||Infinity,s.finished-s.start);
 let h=`<h1>Hasil: ${E(s.title)}</h1><div class="card"><div class="num">${+s.result.score}%</div>${+s.result.correct} dari ${s.qs.length} benar · waktu ${Math.floor(used/60000)} mnt ${Math.floor(used/1000)%60} dtk
 <p class="mut">${s.mode==='simulasi'?'Estimasi performa simulasi, BUKAN nilai resmi TKA. Skor resmi diolah dengan metode lain. ':''}Metode penilaian latihan: satu soal benar hanya bila seluruh pilihan/pernyataan tepat.</p></div>
 <h2>Analisis kompetensi</h2>${by(q=>T.comp(q.competency).topic,'Kompetensi')}<h2>Tingkat kesulitan</h2>${by(q=>T.DIFF[q.difficulty],'Kesulitan')}
 <h2>Rekomendasi</h2>${weak.length?weak.slice(0,6).map(c=>`<div class="card"><strong>${E(T.comp(c).topic)}</strong><div class="mut">${E(T.advice(att,c)?.text||'Pelajari materi lalu latihan lagi.')}</div><a class="btn" href="#materi/${c}">Buka materi</a></div>`).join(''):'<p>Semua benar pada sesi ini.</p>'}
 <h2>Tinjauan jawaban</h2>`;
 for(let i=0;i<s.qs.length;i++){const q=s.qs[i],r=T.score(q,s.answers[i]),a=att.find(x=>x.id===s.id+':'+i);
  h+=`<details class="card"><summary>${i+1}. <span class="${r.correct?'okt':'badt'}">${r.correct?'Benar':T.answered(q,s.answers[i])?'Salah':'Tidak dijawab'}</span> · ${E(T.comp(q.competency).topic)}</summary>${stimulus(q)}<div>${T.clean(q.question_text)}</div>${await T.imageHtml(q.image_reference)}${T.answerHtml(q,s.answers[i],true,'r'+i)}${explain(q)}${a&&!a.correct&&a.answered?T.sel('err'+i,'Dugaan jenis kesalahan (ubah bila tidak sesuai)',Object.entries(T.ERR),a.error):''}<p class="mut">ID ${E(q.question_id)} · templat ${E(q.template_id)}</p></details>`}
 el.innerHTML=h;
 T.on(el,'select[id^=err]',async x=>{const a=await T.db.get('attempts',s.id+':'+x.id.slice(3));if(a){a.error=x.value;await T.db.put('attempts',a)}},'change');
}

const compOpts=sub=>[['','Semua materi'],...T.COMP.filter(c=>sub==='ALL'||c.subject===sub).map(c=>[c.id,c.topic])];
T.V.latihan=async el=>{
 const modes=[['bebas','Latihan bebas / per materi'],['lemah','Berdasarkan kelemahan'],['cepat','Latihan cepat (5 soal, 5 menit)'],['nalar','Latihan penalaran'],['grup','Soal grup'],['visual','Soal visual']];
 const p=T.pref.get('latihan',{mode:'bebas',sub:'MTK',n:10,diff:0,type:'',level:0,var:2});
 el.innerHTML=`<h1>Latihan</h1><div class="card">${T.sel('mode','Mode',modes,p.mode)}${T.sel('sub','Mata pelajaran',Object.entries(T.SUBJ),p.sub)}${T.sel('comp','Materi',compOpts(p.sub),'')}${T.sel('n','Jumlah soal',[5,10,15,20,30].map(x=>[x,x]),p.n)}${T.sel('diff','Tingkat kesulitan',[[0,'Otomatis (adaptif)'],...Object.entries(T.DIFF)],p.diff)}${T.sel('type','Format',[['','Campuran'],...Object.entries(T.TYPES)],p.type)}${T.sel('level','Level kognitif',[[0,'Semua'],...Object.entries(T.LEVELS)],p.level)}${T.sel('var','Tingkat variasi generator',[[1,'1 · Permukaan'],[2,'2 · Struktur'],[3,'3 · Penalaran'],[4,'4 · Lanjutan']],p.var)}<div class="row"><button class="pri" id="go">Mulai latihan</button></div><p class="mut">Simulasi lengkap dan Prediksi ada di menu tersendiri. Pada Bahasa Indonesia, variasi mengubah nama, tempat, dan angka; kesulitan mengikuti jenis pertanyaan.</p></div>`;
 T.$('#sub').onchange=e=>T.$('#comp').innerHTML=compOpts(e.target.value).map(([v,t])=>`<option value="${v}">${t}</option>`).join('');
 T.on(el,'#go',async()=>{const v=id=>T.$('#'+id).value;const o={mode:v('mode'),sub:v('sub'),n:+v('n'),diff:+v('diff'),type:v('type'),level:+v('level'),var:+v('var')};T.pref.set('latihan',o);
  const att=await T.db.all('attempts');let comps=v('comp')?[v('comp')]:null,n=o.n,level=o.level;
  if(o.mode==='lemah')comps=T.priorities(att,o.sub).slice(0,3).map(x=>x.c.id);
  if(o.mode==='cepat')n=5;
  if(o.mode==='nalar'&&!level)level=o.sub==='BI'?0:3;
  if(o.mode==='nalar'&&o.sub==='BI'&&!comps)comps=['bi-inferensial','bi-evaluasi'];
  const qs=T.build({subject:o.sub,comps,types:o.type?[o.type]:undefined,difficulty:o.diff,level,n,variation:o.mode==='nalar'?Math.max(3,o.var):o.var,visual:o.mode==='visual',group:o.mode==='grup',att});
  const s=await T.startSession({title:modes.find(m=>m[0]===o.mode)[1]+' · '+T.SUBJ[o.sub],mode:'latihan',subject:o.sub,qs,minutes:o.mode==='cepat'?5:0});
  if(s&&qs.length<n&&o.mode!=='cepat')T.say(`Hanya ${qs.length} soal yang cocok dengan filter.`)});
};
const simSet=sub=>{ /* 30 soal; porsi format adalah pilihan aplikasi, bukan ketentuan resmi */
 const seed=T.seed(),mix=[['PG',15],['MCMA',6],['KAT',6]];
 if(sub==='BI')return T.build({subject:'BI',n:30,variation:4,group:true,seed});
 const out=[];mix.forEach(([t,n],k)=>out.push(...T.build({subject:'MTK',types:[t],n,variation:3,seed:seed+k*7777})));
 return [...T.genMathGroup({seed}).questions,...T.rng(seed).shuffle(out)];
};
T.simSet=simSet;
T.V.simulasi=async el=>{
 el.innerHTML=`<h1>Simulasi TKA</h1><div class="card"><p>30 soal, 75 menit per mata pelajaran (acuan TKA 2026 menurut pemberitaan; lihat menu Sumber). Komposisi format dan materi dibuat aplikasi ini, bukan komposisi resmi.</p><p class="mut">Jawaban tersimpan otomatis. Waktu terus berjalan walau halaman ditutup.</p><div class="row">${Object.entries(T.SUBJ).map(([k,v])=>`<button class="pri" data-s="${k}">Simulasi ${v}</button>`).join('')}</div></div>`;
 T.on(el,'[data-s]',b=>T.startSession({title:'Simulasi '+T.SUBJ[b.dataset.s],mode:'simulasi',subject:b.dataset.s,qs:simSet(b.dataset.s),minutes:75}));
};
T.V.prediksi=async el=>{
 el.innerHTML=`<h1>Prediksi latihan</h1><div class="card warnt"><strong>Bukan bocoran dan bukan kepastian soal TKA.</strong> Aplikasi tidak memiliki arsip soal resmi, sehingga tidak ada analisis pola historis.</div><div class="card"><p>Paket 20 soal yang merata di semua kompetensi kerangka, dengan tambahan porsi pada kelemahan Anda, di variasi level 4.</p><div class="row">${Object.entries(T.SUBJ).map(([k,v])=>`<button class="pri" data-s="${k}">${v}</button>`).join('')}</div></div>`;
 T.on(el,'[data-s]',async b=>{const sub=b.dataset.s,att=await T.db.all('attempts'),cs=T.COMP.filter(c=>c.subject===sub),seed=T.seed(),weak=T.priorities(att,sub).slice(0,3).map(x=>x.c.id);
  let qs=[];if(sub==='BI')qs=T.build({subject:'BI',n:20,variation:4,group:true,seed});else{for(let i=0;i<cs.length&&qs.length<20;i++)qs.push(...T.build({subject:sub,comps:[cs[i].id],n:1,variation:4,seed:seed+i}));qs.push(...T.build({subject:sub,comps:weak,n:20-qs.length,variation:4,seed:seed+99}))}
  qs.forEach(q=>q.category_pool='D');T.startSession({title:'Prediksi latihan '+T.SUBJ[sub],mode:'prediksi',subject:sub,qs})});
};
})(window.TKA);
