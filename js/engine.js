/* Validasi, penilaian, mesin belajar, pemilih soal, analisis pola */
(T=>{
T.validate=q=>{const e=[];
 if(!T.comp(q.competency))e.push('Kompetensi tidak dikenal');
 if(!(q.question_text||'').trim())e.push('Teks soal kosong');
 if(!['PG','MCMA','KAT'].includes(q.question_type))e.push('Format tidak dikenal');
 const o=q.options||[];
 if(o.length<(q.question_type==='KAT'?2:3))e.push('Pilihan/pernyataan kurang');
 if(o.some(x=>!String(x.text).trim()))e.push('Ada pilihan kosong');
 if(new Set(o.map(x=>String(x.text).trim().toLowerCase())).size!==o.length)e.push('Ada pilihan ganda/sama');
 const k=q.correct_answer;
 if(q.question_type==='PG'&&!(Number.isInteger(k)&&k>=0&&k<o.length))e.push('Kunci PG tidak valid');
 if(q.question_type==='MCMA'&&!(Array.isArray(k)&&k.length>0&&k.length<o.length&&k.every(i=>Number.isInteger(i)&&i>=0&&i<o.length)))e.push('Kunci MCMA harus sebagian pilihan');
 if(q.question_type==='KAT'&&!(Array.isArray(k)&&k.length===o.length&&k.every(v=>typeof v==='boolean')&&(q.categories||[]).length===2))e.push('Kunci kategori tidak lengkap');
 if(!q.explanation||!q.explanation.length||!String(q.explanation[0]).trim())e.push('Pembahasan kosong');
 if(q.math&&!(q.math.ok&&q.math.wrongOk))e.push('Pemeriksaan matematis gagal');
 if(/undefined|NaN|Infinity/.test(q.question_text+JSON.stringify(o)))e.push('Nilai tak terdefinisi');
 return{ok:!e.length,issues:e};
};
T.answered=(q,a)=>q.question_type==='PG'?Number.isInteger(a):q.question_type==='MCMA'?Array.isArray(a)&&a.length>0:Array.isArray(a)&&q.options.every((_,i)=>typeof a[i]==='boolean');
/* METODE PENILAIAN LATIHAN (bukan aturan resmi): 1 poin hanya bila seluruh jawaban tepat */
T.score=(q,a)=>{const k=q.correct_answer;let correct=false,err=null,parts=[];
 if(q.question_type==='PG'){correct=a===k;if(!correct&&Number.isInteger(a))err=q.options[a]?.err}
 else if(q.question_type==='MCMA'){const s=new Set(a||[]);parts=q.options.map((_,i)=>s.has(i)===k.includes(i));correct=parts.every(Boolean);if(!correct){const w=[...s].find(i=>!k.includes(i));err=w!=null?q.options[w].err:'teliti'}}
 else{parts=q.options.map((_,i)=>(a||[])[i]===k[i]);correct=parts.every(Boolean);if(!correct)err=q.options[parts.indexOf(false)].err}
 if(!correct&&!err)err=T.answered(q,a)?'konsep':'instruksi';
 return{correct,err:correct?null:err,parts};
};
/* Penguasaan: rata-rata berbobot (jawaban terbaru lebih berat) + syarat jumlah dan kesulitan */
T.STATUS=['Belum dipelajari','Sedang dipelajari','Berkembang','Dikuasai','Mahir'];
T.mastery=(attempts,comp)=>{const a=attempts.filter(x=>x.competency===comp&&x.answered).sort((x,y)=>x.at-y.at);
 let w=0,s=0;a.slice(-20).forEach((x,i,l)=>{const g=Math.pow(.88,l.length-1-i);w+=g;s+=g*(x.correct?1:0)});
 const score=w?s/w:0,n=a.length,c2=a.filter(x=>x.correct&&x.difficulty>=2).length,c3=a.filter(x=>x.correct&&x.difficulty>=3).length;
 let st=0;if(n){st=1;if(n>=4&&score>=.55)st=2;if(n>=8&&score>=.75&&c2>=3)st=3;if(n>=15&&score>=.9&&c3>=4)st=4}
 return{score,n,status:st,label:T.STATUS[st],acc:n?a.filter(x=>x.correct).length/n:0};
};
T.nextDifficulty=(att,comp)=>{const a=att.filter(x=>x.competency===comp&&x.answered).sort((x,y)=>x.at-y.at).slice(-4);if(a.length<3)return 1;const last=a[a.length-1].difficulty,p=a.filter(x=>x.correct).length/a.length;return p>=.75?Math.min(3,last+1):p<=.25?Math.max(1,last-1):last};
/* Urutan prioritas: lemah dulu, lalu belum dicoba */
T.priorities=(att,subject)=>T.COMP.filter(c=>!subject||c.subject===subject).map(c=>({c,m:T.mastery(att,c.id)})).sort((a,b)=>{const p=x=>x.m.n===0?.6:x.m.status>=3?1+x.m.score:x.m.score;return p(a)-p(b)});
T.advice=(att,comp)=>{const w=att.filter(x=>x.competency===comp&&x.answered&&!x.correct).slice(-10),c={};w.forEach(x=>c[x.error]=(c[x.error]||0)+1);const top=Object.entries(c).sort((a,b)=>b[1]-a[1])[0]?.[0];
 const tips={konsep:'Baca ulang penjelasan konsep dan contohnya, lalu latihan dasar.',hitung:'Konsepnya mungkin sudah dipahami. Tulis setiap langkah hitung dan cek ulang hasilnya.',teliti:'Periksa tanda, satuan, dan setiap pilihan sebelum mengirim.',interpretasi:'Tandai informasi yang ditanyakan dan baca ulang stimulus sebelum memilih.',logika:'Cari bukti untuk setiap simpulan; hindari melampaui informasi.',strategi:'Latih pemodelan: tulis variabel dan persamaan sebelum menghitung.',instruksi:'Perhatikan perintah soal: pilih satu, pilih semua, atau nilai tiap pernyataan.'};
 return top?{error:top,text:tips[top]}:null};
/* Pemilih soal. difficulty/level 0 = bebas */
T.build=({subject='MTK',comps=null,types=['PG','MCMA','KAT'],difficulty=0,level=0,n=10,variation=2,visual=false,group=false,att=[],seed=T.seed()})=>{
 const r=T.rng(seed),out=[],seen=new Set();
 const match=q=>types.includes(q.question_type)&&(!level||q.cognitive_level===level)&&(!difficulty||q.subject==='MTK'?true:q.difficulty===difficulty)&&(!comps||comps.includes(q.competency))&&!seen.has(q.question_id);
 const push=q=>{if(out.length<n&&match(q)&&T.validate(q).ok){seen.add(q.question_id);out.push(q);return true}return false};
 const subs=subject==='ALL'?['BI','MTK']:[subject];
 for(const sub of subs){const limit=subs.length>1?Math.ceil(n/2)*(sub==='BI'?1:2):n;
  if(sub==='BI'){const frames=r.shuffle(Object.keys(T.FRAMES));
   for(let round=0;round<6&&out.length<limit;round++)for(const f of frames){if(out.length>=limit)break;const p=T.genPassage({frame:f,variation,seed:seed+round*101});
    let c=p.questions.filter(match).filter(q=>!visual||q.stimulus.includes('<table'));
    if(!group&&n<=8)c=r.shuffle(c).slice(0,2);
    for(const q of c){if(out.length>=limit)break;if(!out.some(o=>o.template_id===q.template_id&&o.stimulus_id===q.stimulus_id))push(q)}}}
  else{
   if(group||visual&&r()<.3){for(let i=0;i<(group?8:1)&&out.length<limit;i++)T.genMathGroup({seed:seed+i,variation}).questions.forEach(q=>{if(out.length<limit)push(q)});if(group)continue}
   const tps=r.shuffle(Object.values(T.GM)).filter(t=>!comps||comps.includes(t.comp));
   for(let i=0;i<n*60&&out.length<limit&&tps.length;i++){const t=tps[i%tps.length],d=difficulty||(att.length?T.nextDifficulty(att,t.comp):r.int(1,3));
    const q=T.genMath({template:t.id,type:types[r.int(0,types.length-1)],variation:level&&i>n?r.int(1,4):variation,difficulty:d,seed:seed+i*977+1});
    if(visual&&!q.image_reference&&!q.question_text.includes('<table'))continue;push(q)}}
 }
 return out;
};
/* Analisis karakteristik teks/soal (berbasis aturan) */
T.analyze=text=>{const plain=String(text).replace(/<[^>]+>/g,' ').trim();const words=plain.split(/\s+/).filter(Boolean),sent=plain.split(/[.!?]+(?:\s|$)/).filter(s=>s.trim());
 const has=re=>re.test(plain);const avg=words.length/Math.max(1,sent.length);
 const opts=(String(text).match(/(^|\n)\s*[A-E][.)]\s+/g)||[]).length;
 const kw={'m-spldv':/dan .* harga|sistem persamaan/i,'m-plsv':/persamaan|pertidaksamaan|tarif/i,'m-peluang':/peluang|acak|dadu/i,'m-statistika':/rata-rata|median|modus|diagram|data/i,'m-luas':/luas|keliling/i,'m-volume':/volume|limas|prisma|bola/i,'m-pythagoras':/siku-siku|tangga/i,'m-rasio':/skala|perbandingan|pekerja/i,'m-barisan':/barisan|deret|suku/i,'m-fungsi':/fungsi|f\(x\)/i,'m-transformasi':/translasi|rotasi|cermin|dilatasi/i,'m-sebangun':/sebangun|bayangan/i,'m-sudut':/sudut|sejajar/i,'m-aljabar':/sederhana|bentuk aljabar/i,'m-operasi':/hasil dari|√|pangkat/i,'bi-evaluasi':/fakta|opini|penulis|amanat|relevan/i,'bi-inferensial':/simpul|mengapa|makna|menunjukkan/i,'bi-tekstual':/ide pokok|menurut teks|berdasarkan teks/i};
 return{jumlah_kata:words.length,jumlah_kalimat:sent.length,rata_kata_per_kalimat:+avg.toFixed(1),kompleksitas_bahasa:avg>20?'tinggi':avg>12?'sedang':'rendah',konteks:has(/sekolah|kelas|siswa|koperasi/i)?'sekolah':has(/desa|warga|pasar|toko|taman/i)?'masyarakat':has(/ibu|ayah|rumah|kakek/i)?'keluarga':'umum/matematis',jumlah_angka:(plain.match(/\d+(?:[.,]\d+)*/g)||[]).length,pilihan_jawaban_terdeteksi:opts,tabel_atau_grafik:/<table|<svg|tabel|diagram|grafik/i.test(text),penanda_penalaran:(plain.match(/\b(karena|sehingga|jika|akibat|tetapi|namun|agar|simpul\w*)\b/gi)||[]).length,bentuk_pertanyaan:has(/pilih semua/i)?'MCMA':has(/benar atau salah|setiap pernyataan|fakta atau opini/i)?'Kategori':opts?'PG':'tidak terdeteksi',dugaan_kompetensi:Object.entries(kw).filter(([,re])=>re.test(plain)).map(([k])=>k).slice(0,4)};
};
T.templates=()=>[...Object.values(T.GM).map(t=>{const c=T.comp(t.comp);return{id:t.id,mapel:'MTK',materi:c.topic,kompetensi:c.competency,indikator:t.name,format:'PG, MCMA, Kategori',stimulus:['mt-luas','mt-statistika','mt-pythagoras'].includes(t.id)?'teks + gambar':'teks/simbol',struktur_pertanyaan:'kalimat tanya berparameter',struktur_jawaban:'kunci + distraktor berkategori galat',kesulitan:'1–3',level:'1–3 (menurut variasi)',sumber:'src-salinan, src-pintarly'}}),
 ...Object.entries(T.FRAMES).flatMap(([k,f])=>T.genPassage({frame:k,seed:1}).questions.map(q=>({id:q.template_id,mapel:'BI',materi:q.topic,kompetensi:T.comp(q.competency).competency,indikator:q.indicator,format:T.TYPES[q.question_type],stimulus:f.kind,struktur_pertanyaan:'pertanyaan berbasis bacaan (soal grup)',struktur_jawaban:q.question_type==='KAT'?'kategori per pernyataan':'pilihan',kesulitan:q.difficulty,level:q.cognitive_level,sumber:'src-pintarly'})))];
})(window.TKA);
