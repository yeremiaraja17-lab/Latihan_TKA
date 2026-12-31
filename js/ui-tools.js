/* Bank soal, Generator, Sumber + PDF/OCR + analisis, Data */
(T=>{
const E=T.esc;
const STAT=['Draft','Needs Validation','Validated','Published','Rejected'];
T.STAT=STAT;
T.saveQuestion=(q,status)=>T.db.put('questions',{...q,id:q.question_id,validation_status:status,created_at:q.created_at||new Date().toISOString()});
T.seedBank=async()=>{if(await T.db.get('kv','seeded-v1'))return;
 const add=async q=>T.saveQuestion(q,T.validate(q).ok?'Published':'Rejected');
 let i=0;for(const t of Object.keys(T.GM))for(const type of['PG','MCMA','KAT'])for(const d of[1,2,3])await add(T.genMath({template:t,type,difficulty:d,variation:d===3?3:2,seed:1000+i++}));
 for(const f of Object.keys(T.FRAMES))for(const q of T.genPassage({frame:f,variation:2,seed:42}).questions)await add(q);
 for(const q of T.genMathGroup({seed:7}).questions)await add(q);
 await T.db.put('kv',{id:'seeded-v1',at:Date.now()});
};
const preview=async q=>`${q.stimulus?`<div class="stim">${T.clean(q.stimulus)}</div>`:''}<div>${T.clean(q.question_text)}</div>${await T.imageHtml(q.image_reference)}${T.answerHtml(q,null,true,'p'+q.question_id)}<ol>${q.explanation.map(x=>`<li>${E(x)}</li>`).join('')}</ol>`;
let page=0;
T.V.bank=async el=>{
 const all=await T.db.all('questions'),f=T.pref.get('bank',{sub:'',comp:'',type:'',st:''});
 const list=all.filter(q=>(!f.sub||q.subject===f.sub)&&(!f.comp||q.competency===f.comp)&&(!f.type||q.question_type===f.type)&&(!f.st||q.validation_status===f.st)).sort((a,b)=>String(b.created_at).localeCompare(a.created_at));
 page=Math.min(page,Math.max(0,Math.ceil(list.length/10)-1));
 el.innerHTML=`<h1>Bank Soal</h1><div class="card">${T.sel('sub','Mapel',[['','Semua'],...Object.entries(T.SUBJ)],f.sub)}${T.sel('comp','Materi',[['','Semua'],...T.COMP.map(c=>[c.id,c.topic])],f.comp)}${T.sel('type','Format',[['','Semua'],...Object.entries(T.TYPES)],f.type)}${T.sel('st','Status',[['','Semua'],...STAT.map(s=>[s,s])],f.st)}<div class="row"><button class="pri" id="do">Kerjakan soal terbit yang difilter</button></div></div><p class="mut">${list.length} dari ${all.length} soal · semuanya buatan sistem atau buatan Anda, bukan soal resmi.</p>
 ${list.slice(page*10,page*10+10).map(q=>`<details class="card" data-q="${E(q.id)}"><summary>${E(T.comp(q.competency)?.topic)} · ${E(q.question_type)} · ${T.DIFF[q.difficulty]||''} <span class="tag">${E(q.validation_status)}</span></summary><div class="pv"></div><p class="mut">ID ${E(q.question_id)} · templat <a href="#generator/${E(q.template_id)}">${E(q.template_id)}</a> · ${list.filter(x=>x.template_id===q.template_id).length} soal turunan sejenis · stimulus ${E(q.stimulus_id||'tunggal')}</p><div class="row">${STAT.slice(2).map(s=>`<button data-st="${s}">${s}</button>`).join('')}<button data-rm>Hapus</button></div></details>`).join('')}
 <div class="row"><button id="pv" ${page?'':'disabled'}>←</button><span>Hal. ${page+1}</span><button id="nx" ${(page+1)*10<list.length?'':'disabled'}>→</button></div>`;
 ['sub','comp','type','st'].forEach(k=>T.$('#'+k).onchange=e=>{f[k]=e.target.value;T.pref.set('bank',f);page=0;T.route()});
 T.on(el,'#pv',()=>{page--;T.route()});T.on(el,'#nx',()=>{page++;T.route()});
 T.on(el,'#do',()=>{const p=list.filter(q=>q.validation_status==='Published');const pick=T.rng(T.seed()).shuffle(p).slice(0,20).sort((a,b)=>String(a.stimulus_id).localeCompare(String(b.stimulus_id)));T.startSession({title:'Latihan dari bank soal',mode:'latihan',subject:f.sub||'ALL',qs:pick})});
 T.on(el,'details[data-q]',async d=>{if(d.open&&!T.$('.pv',d).innerHTML)T.$('.pv',d).innerHTML=await preview(list.find(q=>q.id===d.dataset.q))},'toggle');
 T.on(el,'[data-st]',async b=>{const q=list.find(x=>x.id===b.closest('details').dataset.q),s=b.dataset.st;if(s!=='Rejected'){const v=T.validate(q);if(!v.ok)return T.say('Belum lolos validasi: '+v.issues.join('; '));if(s==='Published'&&!['Validated','Published'].includes(q.validation_status))return T.say('Ubah ke Validated dahulu setelah Anda memeriksa isinya.')}await T.saveQuestion(q,s);T.route()});
 T.on(el,'[data-rm]',async b=>{if(await T.confirm('Hapus soal ini?')){await T.db.del('questions',b.closest('details').dataset.q);T.route()}});
};

let drafts=[],note='';
T.setDrafts=(d,n)=>{drafts=d;note=n||''};
T.V.generator=async(el,tpl)=>{
 const modes=[['template','Dari templat'],['source','Dari analisis sumber'],['new','Soal baru (acak, level 4)'],['variation','Variasi soal bank'],['group','Soal grup']];
 const bank=(await T.db.all('questions')).filter(q=>q.subject==='MTK'&&T.GM[q.template_id]).slice(0,60);
 const p=T.pref.get('gen',{mode:'template',sub:'MTK',type:'PG',diff:2,level:0,n:3,var:2,vis:'any'});
 if(tpl){p.mode='template';p.sub=tpl.startsWith('id-')?'BI':'MTK'}
 const tpls=Object.values(T.GM).map(t=>[t.id,t.name]).concat(Object.entries(T.FRAMES).map(([k,f])=>['id-'+k,`BI · ${f.title} (${f.kind})`]));
 el.innerHTML=`<h1>Generator Soal</h1><div class="card">${T.sel('mode','Mode',modes,p.mode)}${T.sel('sub','Mata pelajaran',Object.entries(T.SUBJ),p.sub)}${T.sel('tpl','Templat / jenis stimulus (mode Dari templat & Grup)',[['','Otomatis'],...tpls],tpl&&tpl.startsWith('id-')?tpl.split('-').slice(0,2).join('-'):tpl)}${T.sel('comp','Kompetensi',[['','Semua'],...T.COMP.map(c=>[c.id,T.SUBJ[c.subject]+' · '+c.topic])],'')}${T.sel('base','Soal dasar (mode Variasi)',bank.map(q=>[q.id,`${q.question_id} · ${T.comp(q.competency).topic}`]),'')}${T.sel('type','Format (Matematika)',Object.entries(T.TYPES),p.type)}${T.sel('diff','Kesulitan (Matematika)',Object.entries(T.DIFF),p.diff)}${T.sel('level','Level kognitif',[[0,'Semua'],...Object.entries(T.LEVELS)],p.level)}${T.sel('n','Jumlah',[1,3,5,10].map(x=>[x,x]),p.n)}${T.sel('var','Tingkat variasi',[1,2,3,4].map(x=>[x,'Level '+x]),p.var)}${T.sel('vis','Gambar/tabel',[['any','Bebas'],['yes','Wajib ada']],p.vis)}
 <label class="f">Teks sumber (mode Analisis sumber)<textarea id="src" rows="3" placeholder="Tempel teks soal atau bacaan"></textarea></label><div class="row"><button class="pri" id="gen">Buat soal</button></div></div>
 <p class="mut">${E(note)}</p><div id="out"></div>`;
 T.on(el,'#gen',async()=>{const v=id=>T.$('#'+id).value;const o={mode:v('mode'),sub:v('sub'),type:v('type'),diff:+v('diff'),level:+v('level'),n:+v('n'),var:+v('var'),vis:v('vis')};T.pref.set('gen',o);
  let out=[],msg='';const seed=T.seed(),t=v('tpl'),comps=v('comp')?[v('comp')]:null,visual=o.vis==='yes';
  const math=(list,variation)=>T.build({subject:'MTK',comps:list,types:[o.type],difficulty:o.diff,level:o.level,n:o.n,variation,visual,seed});
  if(o.mode==='group'){out=(t.startsWith('id-')?T.genPassage({frame:t.slice(3),variation:o.var,seed}):o.sub==='BI'?T.genPassage({frame:T.rng(seed).pick(Object.keys(T.FRAMES)),variation:o.var,seed}):T.genMathGroup({seed,variation:o.var})).questions}
  else if(o.mode==='variation'){const b=bank.find(q=>q.id===v('base'));if(b)for(let i=0;out.length<o.n&&i<60;i++){const q=T.genMath({template:b.template_id,type:b.question_type,difficulty:b.difficulty,variation:o.var,seed:seed+i});if(q.question_id!==b.question_id&&!out.some(x=>x.question_id===q.question_id))out.push(q)}msg='Variasi mempertahankan templat, format, dan kesulitan soal dasar.'}
  else if(o.mode==='source'){const a=T.analyze(v('src'));if(a.jumlah_kata<5)return T.say('Tempel teks sumber terlebih dahulu.');const c=a.dugaan_kompetensi;if(!c.length)return T.say('Kompetensi tidak terdeteksi dari kata kunci. Pakai mode Dari templat.');
   const m=c.filter(x=>x.startsWith('m-'));out=m.length?math(m,o.var):T.build({subject:'BI',comps:c,n:o.n,variation:o.var,seed});msg='Deteksi kata kunci: '+c.map(x=>T.comp(x).topic).join(', ')+'. Isi sumber tidak disalin.'}
  else if(o.mode==='template'&&t){if(t.startsWith('id-'))out=T.genPassage({frame:t.slice(3),variation:o.var,seed}).questions.slice(0,o.n);else for(let i=0;out.length<o.n&&i<200;i++){const q=T.genMath({template:t,type:o.type,difficulty:o.diff,variation:o.var,seed:seed+i});if((!o.level||q.cognitive_level===o.level)&&(!visual||q.image_reference||q.question_text.includes('<table'))&&!out.some(x=>x.question_id===q.question_id))out.push(q)}}
  else out=o.sub==='BI'?T.build({subject:'BI',comps:comps?.filter(c=>c.startsWith('bi')),level:o.level,n:o.n,variation:o.mode==='new'?4:o.var,visual,seed}):math(comps?.filter(c=>c.startsWith('m-')),o.mode==='new'?4:o.var);
  drafts=out;note=msg+(out.length?` ${out.length} soal dibuat.`:' Tidak ada soal yang cocok; longgarkan filter.');T.route();
 });
 const out=T.$('#out');
 for(let i=0;i<drafts.length;i++){const q=drafts[i],v=T.validate(q),d=document.createElement('div');d.className='card';
  d.innerHTML=`<div><span class="tag">${E(q.question_type)}</span><span class="tag">${E(T.comp(q.competency)?.topic)}</span><span class="tag">${q.math?'kunci diperiksa otomatis':'perlu tinjauan isi'}</span></div>${await preview(q)}<p class="${v.ok?'okt':'badt'}">${v.ok?'Lolos validasi struktur'+(q.math?' dan matematis':''):E(v.issues.join('; '))}</p><div class="row"><button data-a="edit">Edit</button><button data-a="val">Validasi</button><button data-a="draft">Simpan draf</button><button class="pri" data-a="pub">Masukkan ke bank</button><button data-a="del">Buang</button></div>`;
  out.append(d);
  T.on(d,'[data-a]',async b=>{const a=b.dataset.a,val=T.validate(q);
   if(a==='del'){drafts.splice(i,1);return T.route()}
   if(a==='val')return T.say(val.ok?(q.math?'Lolos: struktur dan perhitungan.':'Lolos struktur. Kebenaran isi tetap perlu Anda baca.'):val.issues.join('; '));
   if(a==='edit'){const r=await T.modal(`<h3>Edit soal</h3><label class="f">Teks soal<textarea rows="4">${E(q.question_text)}</textarea></label><label class="f">Pilihan (satu per baris)<textarea rows="5">${E(q.options.map(o=>o.text).join('\n'))}</textarea></label><label class="f">Kunci (PG: B · MCMA: A,C · Kategori: B,S,B)<input value="${E(q.question_type==='PG'?String.fromCharCode(65+q.correct_answer):q.question_type==='MCMA'?q.correct_answer.map(k=>String.fromCharCode(65+k)).join(','):q.correct_answer.map(k=>k?'B':'S').join(','))}"></label><label class="f">Pembahasan (satu langkah per baris)<textarea rows="3">${E(q.explanation.join('\n'))}</textarea></label>`,['Simpan','Batal']);
    if(r.i)return;const [text,opts,key,ex]=r.val,keys=key.toUpperCase().split(',').map(s=>s.trim()),idx=k=>k.charCodeAt(0)-65;
    const n={...q,question_text:text,options:opts.split('\n').map(s=>s.trim()).filter(Boolean).map((t,j)=>({text:t,err:q.options[j]?.err||null})),explanation:ex.split('\n').filter(Boolean),correct_answer:q.question_type==='PG'?idx(keys[0]||' '):q.question_type==='MCMA'?keys.map(idx).sort():keys.map(k=>k==='B'),question_id:'E-'+T.hash(text+opts+key+Date.now())};
    delete n.math;drafts[i]=n;return T.route()}
   if(a==='draft'){await T.saveQuestion(q,val.ok?'Needs Validation':'Draft');return T.say('Disimpan sebagai '+(val.ok?'Needs Validation.':'Draft.'))}
   if(!val.ok)return T.say('Belum bisa diterbitkan: '+val.issues.join('; '));
   if(!q.math&&!await T.confirm('Soal ini tidak bisa diperiksa isinya secara otomatis. Sudahkah Anda memastikan kunci dan bacaannya benar?'))return;
   await T.saveQuestion(q,'Published');T.say('Soal diterbitkan ke bank.');});
 }
};

/* ---------- Sumber, PDF, OCR, gambar ---------- */
const load=src=>new Promise((res,rej)=>{if(document.querySelector(`script[src="${src}"]`))return res();const s=document.createElement('script');s.src=src;s.onload=res;s.onerror=()=>{s.remove();rej(new Error('Gagal memuat '+src))};document.head.append(s)});
const LOCAL=location.protocol!=='file:'&&!window.claude;
const PDFJS=LOCAL?'lib/':'https://cdnjs.cloudflare.com/ajax/libs/pdf.js/3.11.174/';
T.ocr=async(canvas,progress)=>{
 const base=LOCAL?new URL('lib/tess/',location.href).href:'';
 await load(LOCAL?base+'tesseract.min.js':'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/tesseract.min.js');if(!window.TKA_IND)await load('js/ocr-ind.js');
 const bin=Uint8Array.from(atob(window.TKA_IND),c=>c.charCodeAt(0));
 /* tesseract.js 7.0.0 memakai .data sebagai nama bahasa saat inisialisasi: ganti setelah data terkirim ke worker */
 const L={code:'ind',data:bin};
 const w=await Tesseract.createWorker([L],1,{workerPath:LOCAL?base+'worker.min.js':'https://cdn.jsdelivr.net/npm/tesseract.js@7.0.0/dist/worker.min.js',corePath:LOCAL?base.slice(0,-1):'https://cdn.jsdelivr.net/npm/tesseract.js-core@7.0.0',workerBlobURL:!LOCAL,gzip:true,cacheMethod:'none',logger:m=>{if(m.status==='loading language traineddata')L.data='ind';progress&&progress(m)},errorHandler:e=>console.warn(e)});
 try{return(await w.recognize(canvas)).data.text}finally{await w.terminate()}
};
T.parseQuestion=text=>{const lines=String(text).split('\n').map(s=>s.trim()).filter(Boolean);const opts=[];let first=-1;lines.forEach((l,i)=>{const m=l.match(/^([A-E])\s*[.)]\s*(.+)/);if(m){if(first<0)first=i;opts.push(m[2])}});const head=first<0?lines:lines.slice(0,first);let q=head.length?head[head.length-1]:'';return{stimulus:head.slice(0,-1).join(' '),question:q,options:opts}};
let doc=null,pageNo=1,crop=null,srcName='';
T.V.sumber=async el=>{
 const user=await T.db.all('sources'),imgs=await T.db.all('images');
 el.innerHTML=`<h1>Sumber & Ekstraksi</h1>
 <h2>Database sumber</h2><p class="mut">Kategori A: informasi resmi/rujukan · B: analisis pola · C: soal buatan sistem · D: prediksi latihan.</p>
 ${[...T.SOURCES,...user].map(s=>`<details class="card"><summary>${E(s.judul)} <span class="tag">${E(s.status)}</span></summary><div class="scroll"><table>${['tahun','penerbit','halaman','mapel','jenis','tanggal_pengambilan','catatan'].map(k=>`<tr><th>${k.replace('_',' ')}</th><td>${E(s[k])}</td></tr>`).join('')}<tr><th>URL</th><td>${/^https:\/\//.test(s.url)?`<a href="${E(s.url)}" target="_blank" rel="noopener">${E(s.url)}</a>`:E(s.url)}</td></tr></table></div></details>`).join('')}
 <button id="addsrc">+ Tambah sumber</button>
 <h2>PDF atau gambar soal</h2><div class="card"><input type="file" id="file" accept="application/pdf,image/*" aria-label="Pilih PDF atau gambar"><p class="mut">Berkas diproses di perangkat Anda, tidak diunggah. Geser di atas halaman untuk memilih area.</p>
 <div class="row"><button id="prevp" disabled>← Hal.</button><span id="pg"></span><button id="nextp" disabled>Hal. →</button><button id="txt" disabled>Ambil teks PDF</button><button id="ocr" disabled>OCR (Indonesia)</button><button id="embed" disabled>Cari gambar tertanam</button><button id="save" disabled>Simpan area sebagai gambar</button></div>
 <canvas id="cv" width="0" height="0" style="touch-action:none;border:1px solid var(--line)"></canvas><div id="found" class="row"></div>
 <label class="f">Teks hasil (bisa disunting)<textarea id="text" rows="7"></textarea></label><div class="row"><button id="ana">Analisis pola</button><button id="draft">Jadikan draf soal</button></div><div id="anaout"></div></div>
 <h2>Gambar tersimpan (${imgs.length})</h2>${imgs.map(i=>`<div class="card">${/^data:image\//.test(i.data||'')?`<img loading="lazy" decoding="async" src="${E(i.data)}" alt="${E(i.deskripsi)}" style="max-height:180px">`:i.svg?T.clean(i.svg):'<span class="mut">Piksel tidak disimpan (hak tidak mengizinkan).</span>'}<div class="mut">${E(i.id)} · ${E(i.jenis)} · ${E(i.sumber)} hal. ${E(i.halaman)} · hak: ${E(i.hak)} · soal: ${E(i.question_ids?.join(', ')||'-')}<br>${E(i.deskripsi)}</div><button data-rmimg="${E(i.id)}">Hapus</button></div>`).join('')}
 <h2>Buat ilustrasi orisinal</h2><div class="card"><p class="mut">Jika sumber tidak boleh disalin, gambar ulang datanya sebagai diagram baru.</p><label class="f">Label, pisahkan koma<input id="lab" placeholder="Sen, Sel, Rab"></label><label class="f">Nilai, pisahkan koma<input id="val" placeholder="12, 18, 9"></label><button id="mk">Buat diagram batang</button></div>
 <h2>Templat soal (${T.templates().length})</h2><details class="card"><summary>Lihat analisis templat (kategori B)</summary><div class="scroll"><table><tr>${Object.keys(T.templates()[0]).map(k=>`<th>${k.replace('_',' ')}</th>`).join('')}</tr>${T.templates().map(t=>`<tr>${Object.values(t).map(v=>`<td>${E(v)}</td>`).join('')}</tr>`).join('')}</table></div></details>`;
 const cv=T.$('#cv'),ctx=cv.getContext('2d'),txt=T.$('#text');let base=null;
 const enable=(pdf)=>{['ocr','save'].forEach(i=>T.$('#'+i).disabled=false);['txt','embed'].forEach(i=>T.$('#'+i).disabled=!pdf);T.$('#prevp').disabled=!pdf||pageNo<=1;T.$('#nextp').disabled=!pdf||pageNo>=doc.numPages;T.$('#pg').textContent=pdf?`${pageNo}/${doc.numPages}`:''};
 const snap=()=>{base=ctx.getImageData(0,0,cv.width,cv.height);crop=null};
 const render=async()=>{const p=await doc.getPage(pageNo),vp=p.getViewport({scale:1.8});cv.width=vp.width;cv.height=vp.height;await p.render({canvasContext:ctx,viewport:vp}).promise;snap();enable(true)};
 const busy=async fn=>{try{await fn()}catch(e){console.warn(e);T.say('Gagal: '+(e.message||e))}};
 T.$('#file').onchange=e=>busy(async()=>{const f=e.target.files[0];if(!f)return;srcName=f.name;pageNo=1;T.$('#found').innerHTML='';
  if(f.type==='application/pdf'||/\.pdf$/i.test(f.name)){await load(PDFJS+'pdf.min.js');await load(PDFJS+'pdf.worker.min.js');pdfjsLib.GlobalWorkerOptions.workerSrc=PDFJS+'pdf.worker.min.js';doc=await pdfjsLib.getDocument({data:await f.arrayBuffer()}).promise;await render()}
  else{doc=null;const im=await createImageBitmap(f),k=Math.min(1,2000/im.width);cv.width=im.width*k;cv.height=im.height*k;ctx.drawImage(im,0,0,cv.width,cv.height);snap();enable(false)}});
 T.on(el,'#prevp',()=>busy(async()=>{pageNo--;await render()}));T.on(el,'#nextp',()=>busy(async()=>{pageNo++;await render()}));
 T.on(el,'#txt',()=>busy(async()=>{const c=await(await doc.getPage(pageNo)).getTextContent();txt.value=c.items.map(i=>i.str+(i.hasEOL?'\n':' ')).join('').trim();if(!txt.value)T.say('Halaman ini tidak punya teks digital. Coba OCR.')}));
 const region=()=>{if(!base)throw new Error('Pilih berkas dahulu.');const c=document.createElement('canvas');ctx.putImageData(base,0,0);const[x,y,w,h]=crop&&crop[2]>10&&crop[3]>10?crop:[0,0,cv.width,cv.height];c.width=w;c.height=h;c.getContext('2d').drawImage(cv,x,y,w,h,0,0,w,h);return c};
 T.on(el,'#ocr',b=>busy(async()=>{b.disabled=true;try{txt.value=await T.ocr(region(),m=>b.textContent=m.status==='recognizing text'?`OCR ${Math.round(m.progress*100)}%`:'Menyiapkan OCR…')}finally{b.disabled=false;b.textContent='OCR (Indonesia)'}}));
 const pt=e=>{const r=cv.getBoundingClientRect();return[(e.clientX-r.left)*cv.width/r.width,(e.clientY-r.top)*cv.height/r.height]};let from=null;
 cv.onpointerdown=e=>{if(base){from=pt(e);cv.setPointerCapture(e.pointerId)}};
 cv.onpointermove=e=>{if(!from)return;const[x,y]=pt(e);crop=[Math.max(0,Math.min(x,from[0])),Math.max(0,Math.min(y,from[1])),Math.abs(x-from[0]),Math.abs(y-from[1])].map(Math.round);ctx.putImageData(base,0,0);ctx.strokeStyle='#e0392b';ctx.lineWidth=3;ctx.strokeRect(...crop)};
 cv.onpointerup=()=>from=null;
 const saveImage=async data=>{const r=await T.modal(`<h3>Simpan gambar</h3><img src="${E(data)}" alt="Pratinjau" style="max-height:200px">${T.sel('j','Jenis',['ilustrasi','grafik','diagram','tabel','infografik','gambar soal'].map(x=>[x,x]),'')}${T.sel('h','Status hak penggunaan',[['tidak diketahui','Tidak diketahui / tidak diizinkan'],['milik sendiri','Milik saya'],['lisensi terbuka','Lisensi terbuka'],['ada izin','Ada izin tertulis']],'')}<label class="f">Deskripsi<input></label><label class="f">ID soal terkait (opsional)<input></label>`,['Simpan','Batal']);
  if(r.i)return;const[j,h,d,qid]=r.val;const rec={id:T.id('img'),sumber:srcName,halaman:doc?pageNo:1,deskripsi:d,jenis:j,hak:h,question_ids:qid?[qid.trim()]:[],data:h==='tidak diketahui'?null:data};await T.db.put('images',rec);
  if(qid&&rec.data){const q=await T.db.get('questions',qid.trim());if(q){q.image_reference='img:'+rec.id;await T.db.put('questions',q)}}T.route()};
 T.on(el,'#save',()=>busy(async()=>saveImage(region().toDataURL('image/png'))));
 T.on(el,'#embed',()=>busy(async()=>{const p=await doc.getPage(pageNo),ops=await p.getOperatorList(),box=T.$('#found');box.innerHTML='';let n=0;
  for(let i=0;i<ops.fnArray.length;i++){if(ops.fnArray[i]!==pdfjsLib.OPS.paintImageXObject)continue;const name=ops.argsArray[i][0],store=name.startsWith('g_')?p.commonObjs:p.objs;const im=await new Promise(res=>store.get(name,res));const c=document.createElement('canvas');c.width=im.width;c.height=im.height;const g=c.getContext('2d');
   if(im.bitmap)g.drawImage(im.bitmap,0,0);else{const out=g.createImageData(im.width,im.height),ch=im.data.length/(im.width*im.height);if(ch!==3&&ch!==4)continue;for(let a=0,b=0;b<out.data.length;a+=ch,b+=4){out.data[b]=im.data[a];out.data[b+1]=im.data[a+1];out.data[b+2]=im.data[a+2];out.data[b+3]=ch===4?im.data[a+3]:255}g.putImageData(out,0,0)}
   if(c.width<30||c.height<30)continue;n++;const url=c.toDataURL('image/png'),img=new Image();img.src=url;img.style.cssText='max-height:120px;cursor:pointer';img.alt='Gambar tertanam '+n;img.onclick=()=>saveImage(url);box.append(img)}
  if(!n)T.say('Tidak ada gambar tertanam. Pilih area secara manual.')}));
 T.on(el,'#ana',()=>{const a=T.analyze(txt.value);T.$('#anaout').innerHTML=`<div class="scroll"><table>${Object.entries(a).map(([k,v])=>`<tr><th>${k.replaceAll('_',' ')}</th><td>${E(Array.isArray(v)?v.map(x=>T.comp(x).topic).join(', ')||'-':v===true?'ya':v===false?'tidak':v)}</td></tr>`).join('')}</table></div>`});
 T.on(el,'#draft',()=>{const p=T.parseQuestion(txt.value);if(p.options.length<3)return T.say('Butuh pertanyaan dan minimal 3 pilihan berawalan A. B. C.');const c=T.comp(T.analyze(txt.value).dugaan_kompetensi[0]||'bi-tekstual');
  T.setDrafts([{question_id:'U-'+T.hash(txt.value),source_id:srcName||'tempel-manual',template_id:'manual',subject:c.subject,element:c.element,topic:c.topic,subtopic:c.subtopic,competency:c.id,indicator:'Hasil ekstraksi',cognitive_level:2,difficulty:2,question_type:'PG',stimulus_id:p.stimulus?'S-'+T.hash(p.stimulus):null,stimulus:p.stimulus?`<p>${E(p.stimulus)}</p>`:'',question_text:E(p.question),options:p.options.map(t=>({text:t,err:null})),correct_answer:-1,explanation:[''],image_reference:null,generation_level:0,category_pool:'C'}],'Draf dari ekstraksi: tekan Edit untuk mengisi kunci dan pembahasan. Pastikan Anda berhak menyalin isinya.');location.hash='generator'});
 T.on(el,'#addsrc',async()=>{const r=await T.modal('<h3>Tambah sumber</h3>'+['Judul','Tahun','Penerbit','URL','Halaman','Mata pelajaran','Jenis dokumen'].map(x=>`<label class="f">${x}<input></label>`).join(''),['Simpan','Batal']);if(r.i||!r.val[0])return;const[judul,tahun,penerbit,url,halaman,mapel,jenis]=r.val;await T.db.put('sources',{id:T.id('src'),judul,tahun,penerbit,url,halaman,mapel,jenis,tanggal_pengambilan:new Date().toISOString().slice(0,10),status:'Ditambahkan pengguna, belum diverifikasi',catatan:''});T.route()});
 T.on(el,'[data-rmimg]',async b=>{if(await T.confirm('Hapus gambar ini?')){await T.db.del('images',b.dataset.rmimg);T.route()}});
 T.on(el,'#mk',async()=>{const l=T.$('#lab').value.split(',').map(s=>E(s.trim())).filter(Boolean),v=T.$('#val').value.split(',').map(Number);if(l.length<2||l.length>5||l.length!==v.length||v.some(x=>!(x>0)))return T.say('Isi 2–5 label dan jumlah nilai positif yang sama.');await T.db.put('images',{id:T.id('img'),sumber:'Dibuat ulang oleh pengguna',halaman:'-',deskripsi:l.map((x,i)=>x+': '+v[i]).join('; '),jenis:'diagram',hak:'orisinal',question_ids:[],svg:T.barSvg(l,v),data:'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(T.barSvg(l,v).replace('<svg ','<svg xmlns="http://www.w3.org/2000/svg" ').replaceAll('currentColor','#555'))});T.route()});
};

/* ---------- Cadangan ---------- */
T.V.data=async el=>{
 let dl=null;
 el.innerHTML=`<h1>Data & Cadangan</h1><div class="card"><p>Progres tersimpan di peramban ini saja. Ekspor berkas cadangan untuk pindah perangkat.</p><div class="row"><button class="pri" id="exp">Ekspor cadangan</button></div><label class="f">Impor cadangan (.json)<input type="file" id="imp" accept=".json,application/json"></label>${T.sel('how','Cara impor',[['merge','Gabungkan'],['replace','Ganti semua data']],'merge')}</div><div class="card"><button id="wipe">Hapus semua data</button></div>`;
 T.on(el,'#exp',async()=>{const data=JSON.stringify(await T.db.exportAll()),filename=`cadangan-tka-${new Date().toISOString().slice(0,10)}.json`;
  try{dl=window.claude?.use?await window.claude.use('downloads'):null;if(dl){await dl.save({filename,data});return}
   const a=document.createElement('a');a.href=URL.createObjectURL(new Blob([data],{type:'application/json'}));a.download=filename;document.body.append(a);a.click();a.remove()}catch(e){T.say('Ekspor dibatalkan atau tidak tersedia di tampilan ini.')}});
 T.$('#imp').onchange=async e=>{try{const d=JSON.parse(await e.target.files[0].text()),rep=T.$('#how').value==='replace';if(rep&&!await T.confirm('Semua data saat ini akan diganti. Lanjutkan?'))return;await T.db.importAll(d,rep);await T.say('Impor berhasil.')}catch(x){T.say('Impor gagal: '+x.message)}};
 T.on(el,'#wipe',async()=>{if(await T.confirm('Hapus semua riwayat, soal, dan gambar di perangkat ini?')){for(const s of T.db&&T.STORES)await T.db.clear(s);await T.seedBank();location.hash='dashboard'}});
};
})(window.TKA);
