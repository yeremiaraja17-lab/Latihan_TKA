/* Generator Matematika berparameter. Setiap templat punya pemeriksa independen (substitusi/enumerasi). */
(T=>{
const fmt=n=>Number.isInteger(n)?n.toLocaleString('id-ID'):(+n.toFixed(2)).toLocaleString('id-ID');
const rp=n=>'Rp'+fmt(n);
const gcd=(a,b)=>b?gcd(b,a%b):Math.abs(a);
const frac=(a,b)=>{const g=gcd(a,b);return b/g===1?''+a/g:(a/g)+'/'+(b/g)};
const sgn=n=>n<0?`− ${-n}`:`+ ${n}`;
const par=n=>n<0?`(${n})`:`${n}`;
const svg=(w,h,body,label)=>`<svg viewBox="0 0 ${w} ${h}" width="${w}" role="img" aria-label="${label}" fill="none" stroke="currentColor" font-size="13">${body}</svg>`;
const tx=(x,y,s)=>`<text x="${x}" y="${y}" fill="currentColor" stroke="none" text-anchor="middle">${s}</text>`;
const barSvg=(labels,vals)=>{const m=Math.max(...vals);return svg(320,180,vals.map((v,i)=>{const h=v/m*120,x=20+i*60;return `<rect x="${x}" y="${150-h}" width="36" height="${h}" fill="#4a7fd6" stroke="none"/>`+tx(x+18,144-h,v)+tx(x+18,168,labels[i])}).join('')+'<path d="M10 150H315"/>','Diagram batang')};
/* Tiap templat: gen(r,L,d) -> {stem,ans,unit,wrong:[[nilai,kodeGalat]],steps,verify(x),facts:[[teks,benar]],level,image}
   L=level variasi 1..4, d=kesulitan 1..3 */
const G={};
const add=(id,comp,name,gen)=>G[id]={id,comp,name,subject:'MTK',gen};
add('mt-operasi','m-operasi','Urutan operasi dan akar',(r,L,d)=>{
 const a=r.int(3,9*d),c=r.int(2,5),q=r.int(2,6+d),b=c*q,e=r.int(2,4+d);
 if(L>=3){const k=r.int(2,5),n=r.pick([2,3,5,7]),m=r.int(2,4),ans=(k+m);
  return{stem:`Bentuk √${k*k*n} + √${m*m*n} dapat disederhanakan menjadi a√${n}. Nilai a adalah …`,ans,wrong:[[k*m,'konsep'],[k*k+m*m,'konsep'],[ans+1,'hitung']],steps:[`√${k*k*n} = ${k}√${n}`,`√${m*m*n} = ${m}√${n}`,`Jumlahnya ${ans}√${n}, jadi a = ${ans}`],verify:x=>Math.abs(x*Math.sqrt(n)-Math.sqrt(k*k*n)-Math.sqrt(m*m*n))<1e-9,level:2}}
 const ans=a+b/c*e;return{stem:`Hasil dari ${a} + ${b} : ${c} × ${e} adalah …`,ans,wrong:[[(a+b)/c*e,'konsep'],[a+b/(c*e),'konsep'],[a+q+e,'teliti']],steps:[`${b} : ${c} = ${q}`,`${q} × ${e} = ${q*e}`,`${a} + ${q*e} = ${ans}`],verify:x=>x===a+(b/c)*e,level:1}});
add('mt-rasio','m-rasio','Perbandingan senilai, berbalik nilai, dan skala',(r,L,d)=>{
 const mode=L===1?'senilai':r.pick(L===2?['senilai','balik']:['balik','skala']);
 if(mode==='skala'){const s=r.pick([100000,200000,250000,500000]),p=r.int(3,12),ans=p*s/100000;return{stem:`Pada peta berskala 1 : ${fmt(s)}, jarak dua desa ${p} cm. Jarak sebenarnya adalah …`,unit:'km',ans,wrong:[[ans*10,'teliti'],[ans/10,'teliti'],[ans+p,'konsep']],steps:[`Jarak = ${p} × ${fmt(s)} = ${fmt(p*s)} cm`,`Ubah ke km (bagi 100.000): ${fmt(ans)} km`],verify:x=>Math.abs(x*100000/s-p)<1e-9,level:2}}
 if(mode==='balik'){const h=r.int(3,6),k=r.int(2,4),p1=r.int(2,5)*k,t1=h*r.int(2,3),p2=p1*t1/(h*Math.max(1,1)),ok=Number.isInteger(p2);const P2=ok?p2:p1*k,ans=p1*t1/P2;
  const ctx=r.pick([['pekerja','mengecat gedung','hari'],['mesin','mengemas pesanan','jam'],['relawan','menata buku sumbangan','jam']]);
  return{stem:`${p1} ${ctx[0]} dapat ${ctx[1]} dalam ${t1} ${ctx[2]}. Dengan kemampuan yang sama, waktu yang diperlukan ${P2} ${ctx[0]} adalah …`,unit:ctx[2],ans,wrong:[[t1*P2/p1,'strategi'],[t1-(P2-p1),'strategi'],[ans+2,'hitung']],steps:['Banyak pelaksana dan waktu berbanding terbalik.',`${p1} × ${t1} = ${P2} × w`,`w = ${fmt(ans)}`],verify:x=>Math.abs(x*P2-p1*t1)<1e-9,level:2}}
 const n=r.int(3,6),h=r.int(2,9)*1000,m=n+r.int(2,5+d),ans=m*h,item=r.pick(['buku tulis','roti','pensil warna','bibit cabai']);
 return{stem:`Harga ${n} ${item} adalah ${rp(n*h)}. Harga ${m} ${item} adalah …`,unit:'rupiah',ans,wrong:[[n*h+(m-n)*1000,'strategi'],[ans+h,'hitung'],[ans-h,'teliti']],steps:[`Harga satuan ${rp(h)}`,`${m} × ${rp(h)} = ${rp(ans)}`],verify:x=>x*n===n*h*m,level:L===1?1:2}});
add('mt-aljabar','m-aljabar','Operasi bentuk aljabar',(r,L,d)=>{
 const a=r.int(2,4+d),b=r.int(2,7),c=r.int(2,a+2),e=r.int(1,6),v=r.pick(['x','y','p','m']);
 const k=a-c,n=-a*b-c*e,t=r.int(2,3+d),ans=k*t+n;
 return{stem:`Nilai ${a}(${v} − ${b}) − ${c}(${v} + ${e}) untuk ${v} = ${t} adalah …`,ans,wrong:[[k*t-a*b+c*e,'teliti'],[k*t-b-e,'konsep'],[(a+c)*t+n,'hitung']],steps:[`${a}(${v} − ${b}) = ${a}${v} − ${a*b}`,`−${c}(${v} + ${e}) = −${c}${v} − ${c*e}`,`Bentuk sederhana: ${k}${v} ${sgn(n)}`,`Substitusi ${v} = ${t}: ${ans}`],verify:x=>x===a*(t-b)-c*(t+e),level:L<3?1:2}});
add('mt-plsv','m-plsv','Persamaan dan pertidaksamaan linear',(r,L,d)=>{
 const a=r.int(2,4+2*d),x=r.int(2,6+3*d),b=r.int(2,15),c=a*x+b,v=r.pick(L>1?['x','n','t','k']:['x']);
 if(L===1)return{stem:`Nilai ${v} yang memenuhi ${a}${v} + ${b} = ${c} adalah …`,ans:x,wrong:[[x+2*b/a,'konsep'],[c-b,'teliti'],[x+1,'hitung']],steps:[`${a}${v} = ${c} − ${b} = ${a*x}`,`${v} = ${x}`],verify:y=>a*y+b===c,level:1};
 if(L===4){const m=a*x+b+r.int(1,a-1),ans=x;return{stem:`Sebuah koperasi siswa memiliki anggaran paling banyak ${rp(m*1000)} untuk membeli paket alat tulis. Harga tiap paket ${rp(a*1000)} dan ongkos kirim sekali bayar ${rp(b*1000)}. Banyak paket terbanyak yang dapat dibeli adalah …`,unit:'paket',ans,wrong:[[ans+1,'interpretasi'],[Math.floor(m/a),'strategi'],[ans-1,'hitung']],steps:[`Model: ${a*1000}n + ${b*1000} ≤ ${m*1000}`,`n ≤ ${fmt((m-b)/a)}`,`n bilangan cacah terbesar: ${ans}`],verify:y=>a*y+b<=m&&a*(y+1)+b>m,level:3}}
 const ctx=r.pick([['Sebuah taksi mengenakan biaya buka pintu','dan tarif per kilometer','kilometer','Jarak yang ditempuh'],['Tempat sewa sepeda mengenakan biaya administrasi','dan tarif per jam','jam','Lama sewa'],['Percetakan mengenakan biaya desain','dan biaya per spanduk','spanduk','Banyak spanduk']]);
 return{stem:`${ctx[0]} ${rp(b*1000)} ${ctx[1]} ${rp(a*1000)}. Seseorang membayar ${rp(c*1000)}. ${ctx[3]} adalah …`,unit:ctx[2],ans:x,wrong:[[Math.round(c/a),'strategi'],[x+b,'strategi'],[x+1,'hitung']],steps:[`Model: ${a*1000}${v} + ${b*1000} = ${c*1000}`,`${a*1000}${v} = ${a*x*1000}`,`${v} = ${x}`],verify:y=>a*y+b===c,level:2}});
add('mt-spldv','m-spldv','Pemodelan SPLDV',(r,L,d)=>{
 const ctx=r.pick([['buku','pena','Di sebuah koperasi'],['roti','susu','Di kantin sekolah'],['bibit mangga','bibit jambu','Di kebun pembibitan'],['tiket anak','tiket dewasa','Di loket museum']]);
 const x=r.int(2,9)*500,y=r.int(2,9)*500;const a=r.int(2,3+d),b=r.int(1,3),c=r.int(1,3);let e=r.int(1,4);if(a*e===b*c)e++;
 const s=a*x+b*y,t=c*x+e*y,m=r.int(2,4),n=r.int(1,3);
 const ans=L>=3?m*x+n*y:x, q=L>=3?`Harga ${m} ${ctx[0]} dan ${n} ${ctx[1]}`:`Harga satu ${ctx[0]}`;
 const info=[`${a} ${ctx[0]} dan ${b} ${ctx[1]} seharga ${rp(s)}`,`${c} ${ctx[0]} dan ${e} ${ctx[1]} seharga ${rp(t)}`];
 const stem=L>=4?`${ctx[2]} tercatat transaksi berikut.<div class="scroll"><table><tr><th>Pembeli</th><th>${ctx[0]}</th><th>${ctx[1]}</th><th>Total</th></tr><tr><td>Sari</td><td>${a}</td><td>${b}</td><td>${rp(s)}</td></tr><tr><td>Bimo</td><td>${c}</td><td>${e}</td><td>${rp(t)}</td></tr></table></div>${q} adalah …`:`${ctx[2]}, ${info.join(', sedangkan ')}. ${q} adalah …`;
 const det=a*e-b*c;
 return{stem,unit:'rupiah',ans,wrong:L>=3?[[m*y+n*x,'strategi'],[x+y,'interpretasi'],[ans+500,'hitung']]:[[y,'interpretasi'],[Math.round(s/(a+b)),'strategi'],[x+500,'hitung']],steps:[`Misal p = harga ${ctx[0]}, q = harga ${ctx[1]}`,`${a}p + ${b}q = ${fmt(s)} dan ${c}p + ${e}q = ${fmt(t)}`,`Eliminasi menghasilkan p = ${fmt(x)}, q = ${fmt(y)}`,`${q} = ${rp(ans)}`],
  verify:z=>{const px=(s*e-b*t)/det,py=(a*t-c*s)/det;return Math.abs(z-(L>=3?m*px+n*py:px))<1e-6},level:L>=3?3:2}});
add('mt-fungsi','m-fungsi','Fungsi linear',(r,L,d)=>{
 const a=r.pick([-4,-3,-2,2,3,4,5]),b=r.int(-6,9),p=r.int(1,3),q=p+r.int(1,3),n=q+r.int(2,3+d);const f=x=>a*x+b;
 if(L===1)return{stem:`Diketahui f(x) = ${a}x ${sgn(b)}. Nilai f(${n}) adalah …`,ans:f(n),wrong:[[a*n-b,'teliti'],[a+n+b,'konsep'],[f(n)+a,'hitung']],steps:[`f(${n}) = ${a}×${n} ${sgn(b)} = ${f(n)}`],verify:z=>z===a*n+b,level:1};
 const tbl=L>=4;return{stem:tbl?`Tabel berikut memuat nilai fungsi linear f.<div class="scroll"><table><tr><th>x</th><td>${p}</td><td>${q}</td></tr><tr><th>f(x)</th><td>${f(p)}</td><td>${f(q)}</td></tr></table></div>Nilai f(${n}) adalah …`:`Fungsi linear f memenuhi f(${p}) = ${f(p)} dan f(${q}) = ${f(q)}. Nilai f(${n}) adalah …`,ans:f(n),wrong:[[f(q)+a,'logika'],[f(p)*n,'konsep'],[a*n-b,'teliti']],steps:[`a = (${f(q)} − ${par(f(p))})/(${q} − ${p}) = ${a}`,`b = ${f(p)} − ${par(a*p)} = ${b}`,`f(${n}) = ${f(n)}`],verify:z=>{const s=(f(q)-f(p))/(q-p);return z===f(p)+s*(n-p)},level:2}});
add('mt-barisan','m-barisan','Barisan dan deret aritmetika',(r,L,d)=>{
 const a=r.int(3,12),b=r.int(2,3+2*d),n=r.int(8,8+4*d),U=a+(n-1)*b,S=n*(2*a+(n-1)*b)/2;
 const sum=x=>{let s=0;for(let i=0;i<n;i++)s+=a+i*b;return x===s};
 if(L>=3)return{stem:`Kursi di sebuah aula disusun ${n} baris. Baris pertama berisi ${a} kursi dan tiap baris berikutnya bertambah ${b} kursi. Banyak kursi seluruhnya adalah …`,unit:'kursi',ans:S,wrong:[[U,'interpretasi'],[n*(2*a+n*b)/2,'teliti'],[n*U,'strategi']],steps:[`a = ${a}, b = ${b}, n = ${n}`,`Sₙ = n(2a+(n−1)b)/2 = ${S}`],verify:sum,level:3};
 return{stem:`Suku ke-${n} dari barisan ${a}, ${a+b}, ${a+2*b}, ${a+3*b}, … adalah …`,ans:U,wrong:[[a+n*b,'konsep'],[n*b,'konsep'],[U-b,'teliti']],steps:[`Beda b = ${b}`,`U${n} = ${a} + ${n-1}×${b} = ${U}`],verify:x=>{let u=a;for(let i=1;i<n;i++)u+=b;return x===u},level:L}});
add('mt-sudut','m-sudut','Sudut pada garis sejajar',(r,L,d)=>{
 const k=r.int(2,2+d),x=r.int(12,28),c=r.int(1,8)*2;const same=r.pick([true,false]),A=k*x+c;
 const rel=same?'dalam berseberangan':'dalam sepihak',B=same?A:180-A;
 if(B<=0||A>=180)return{stem:`Dua sudut dalam sepihak pada garis sejajar besarnya ${2*x}° dan y°. Nilai y adalah …`,ans:180-2*x,wrong:[[2*x,'konsep'],[90-2*x,'konsep'],[190-2*x,'hitung']],steps:[`y = 180 − ${2*x} = ${180-2*x}`],verify:y=>y+2*x===180,level:2};
 return{stem:`Dua garis sejajar dipotong sebuah garis. Sepasang sudut ${rel} besarnya (${k}x + ${c})° dan ${B}°. Nilai x adalah …`,ans:x,wrong:[[same?(180-B-c)/k:(B-c)/k,'konsep'],[x+c,'teliti'],[x+2,'hitung']],steps:[same?'Sudut dalam berseberangan sama besar.':'Sudut dalam sepihak berjumlah 180°.',same?`${k}x + ${c} = ${B}`:`${k}x + ${c} + ${B} = 180`,`x = ${x}`],verify:y=>same?k*y+c===B:k*y+c+B===180,level:L>=3?3:2}});
add('mt-pythagoras','m-pythagoras','Teorema Pythagoras',(r,L,d)=>{
 const [p,q,h]=r.pick([[3,4,5],[5,12,13],[8,15,17],[7,24,25]]),k=r.int(1,d+1),a=p*k,b=q*k,c=h*k;
 const img=(A,B,C)=>svg(240,160,`<path d="M40 20V130H200Z"/><path d="M40 118h12v12"/>`+tx(20,80,A)+tx(120,150,B)+tx(135,68,C),'Segitiga siku-siku');
 if(L>=3)return{stem:`Sebuah tangga sepanjang ${c} dm disandarkan pada dinding tegak. Ujung bawah tangga berjarak ${a} dm dari dinding. Tinggi ujung atas tangga dari lantai adalah …`,unit:'dm',ans:b,wrong:[[c-a,'konsep'],[c+a,'strategi'],[b+k,'hitung']],steps:[`Tangga adalah sisi miring.`,`t² = ${c}² − ${a}² = ${b*b}`,`t = ${b} dm`],verify:x=>x>0&&x*x+a*a===c*c,level:L===4?3:2};
 return{stem:`Perhatikan segitiga siku-siku. Panjang sisi miring adalah …`,image:img(a+' cm',b+' cm','?'),unit:'cm',ans:c,wrong:[[a+b,'konsep'],[a*a+b*b,'teliti'],[c+k,'hitung']],steps:[`c² = ${a}² + ${b}² = ${c*c}`,`c = ${c} cm`],verify:x=>x*x===a*a+b*b,level:L}});
add('mt-sebangun','m-sebangun','Kesebangunan (bayangan)',(r,L,d)=>{
 const t=r.pick([1,2,1.5]),k=r.int(2,3),bt=t*k,m=r.int(3,4+2*d)*2,H=m*t/bt;
 const obj=r.pick(['pohon','tiang bendera','menara air','gedung']);
 return{stem:`Pada waktu yang sama, tongkat setinggi ${fmt(t)} m memiliki bayangan ${fmt(bt)} m, sedangkan bayangan ${obj} ${m} m. Tinggi ${obj} adalah …`,unit:'m',ans:H,wrong:[[m*bt/t,'konsep'],[m-(bt-t),'strategi'],[H+1,'hitung']],steps:['Kedua segitiga sebangun.',`${fmt(t)}/${fmt(bt)} = H/${m}`,`H = ${fmt(H)} m`],verify:x=>Math.abs(x*bt-t*m)<1e-9,level:L<3?2:3}});
add('mt-transformasi','m-transformasi','Bayangan titik',(r,L,d)=>{
 const x=r.pick([-5,-4,-3,2,3,4,6]),y=r.pick([-6,-2,1,5,7]);const a=r.int(-5,5)||2,b=r.int(1,6);
 const T1={'ditranslasikan':[`ditranslasikan oleh (${a}, ${b})`,p=>[p[0]+a,p[1]+b]],cx:['dicerminkan terhadap sumbu-x',p=>[p[0],-p[1]]],cy:['dicerminkan terhadap sumbu-y',p=>[-p[0],p[1]]],rot:['dirotasikan 90° berlawanan arah jarum jam dengan pusat O',p=>[-p[1],p[0]]],dil:[`didilatasikan dengan pusat O dan faktor skala ${b+1}`,p=>[(b+1)*p[0],(b+1)*p[1]]]};
 const keys=Object.keys(T1),k1=r.pick(keys),k2=r.pick(keys.filter(k=>k!==k1));const chain=L>=3?[T1[k1],T1[k2]]:[T1[k1]];
 const res=chain.reduce((p,t)=>t[1](p),[x,y]);const s=p=>`(${p[0]}, ${p[1]})`;
 const cand=[[res[1],res[0]],[-res[0],res[1]],[res[0],-res[1]],[-res[0],-res[1]],[res[0]+1,res[1]]];
 return{stem:`Titik P(${x}, ${y}) ${chain.map(c=>c[0]).join(', kemudian ')}. Koordinat bayangan akhirnya adalah …`,ans:s(res),wrong:cand.map(c=>[s(c),'konsep']),steps:chain.map((c,i)=>`Setelah transformasi ${i+1}: ${s(chain.slice(0,i+1).reduce((p,t)=>t[1](p),[x,y]))}`),verify:v=>v===s(res)&&chain.length>0,level:L>=3?3:1}});
add('mt-luas','m-luas','Luas dan keliling bangun gabungan',(r,L,d)=>{
 const p=r.int(8,10+4*d),l=r.int(6,7+2*d),s=r.int(2,4),h=r.int(2,5)*1000,area=p*l-s*s;
 const img=svg(260,170,`<rect x="30" y="20" width="200" height="120"/><rect x="100" y="55" width="50" height="50" fill="#4a7fd655"/>`+tx(130,160,p+' m')+tx(14,85,l+' m')+tx(125,83,s+' m'),'Taman dengan kolam persegi');
 const cost=L>=3,ans=cost?area*h:area;
 return{stem:`Taman persegi panjang ${p} m × ${l} m memiliki kolam persegi bersisi ${s} m. Selain kolam, taman ditanami rumput. ${cost?`Jika biaya rumput ${rp(h)} per m², biaya seluruhnya adalah …`:'Luas yang ditanami rumput adalah …'}`,image:img,unit:cost?'rupiah':'m²',ans,wrong:cost?[[p*l*h,'interpretasi'],[(p*l-4*s)*h,'konsep'],[(p*l+s*s)*h,'logika']]:[[p*l,'interpretasi'],[p*l-4*s,'konsep'],[2*(p+l)-4*s,'konsep']],steps:[`Luas taman = ${p*l} m²`,`Luas kolam = ${s*s} m²`,`Luas rumput = ${area} m²`].concat(cost?[`Biaya = ${area} × ${rp(h)} = ${rp(ans)}`]:[]),verify:v=>{let n=0;for(let i=0;i<p;i++)for(let j=0;j<l;j++)if(!(i<s&&j<s))n++;return v===(cost?n*h:n)},level:cost?3:2}});
add('mt-volume','m-volume','Volume prisma dan limas',(r,L,d)=>{
 const s=r.int(2,3+d)*3,t=r.int(3,6+d),limas=L<=2?r.pick([true,false]):true,V=limas?s*s*t/3:s*s*t;
 if(L>=3){const n=r.int(2,5),tp=t*3,vol=s*s*t,lim=s*s*tp/3;return{stem:`Sebuah limas beralas persegi (sisi ${s} cm, tinggi ${tp} cm) terisi penuh air. Air itu dipindahkan ke wadah prisma beralas persegi dengan sisi ${s} cm. Tinggi air pada wadah prisma adalah …`,unit:'cm',ans:t,wrong:[[tp,'konsep'],[tp/2,'konsep'],[t+n,'hitung']],steps:[`V limas = ⅓×${s*s}×${tp} = ${lim} cm³`,`Tinggi prisma = ${lim} : ${s*s} = ${t} cm`],verify:x=>s*s*x===lim,level:3}}
 return{stem:`Volume ${limas?'limas':'prisma'} beralas persegi dengan sisi alas ${s} cm dan tinggi ${t} cm adalah …`,unit:'cm³',ans:V,wrong:[[limas?s*s*t:s*s*t/3,'konsep'],[4*s*t,'konsep'],[V+s*s,'hitung']],steps:[limas?`V = ⅓ × ${s*s} × ${t} = ${V}`:`V = ${s*s} × ${t} = ${V}`],verify:x=>Math.abs((limas?3*x:x)-s*s*t)<1e-9,level:L}});
add('mt-statistika','m-statistika','Ukuran data dan diagram',(r,L,d)=>{
 const lab=['Sen','Sel','Rab','Kam','Jum'];let v;do{v=lab.map(()=>r.int(8,20+5*d))}while(v.reduce((a,b)=>a+b,0)%5);
 const sum=v.reduce((a,b)=>a+b,0),mean=sum/5,sorted=v.slice().sort((a,b)=>a-b);
 if(L>=3){const nm=r.int(1,3),target=mean+nm,x=target*6-sum;return{stem:`Diagram menunjukkan banyak buku yang dipinjam selama 5 hari. Agar rata-rata selama 6 hari menjadi ${target}, banyak buku yang harus dipinjam pada hari keenam adalah …`,image:barSvg(lab,v),unit:'buku',ans:x,wrong:[[target,'konsep'],[mean+nm*5,'hitung'],[nm,'interpretasi']],steps:[`Jumlah 5 hari = ${sum}`,`Jumlah 6 hari yang diinginkan = 6×${target} = ${6*target}`,`Hari keenam = ${x}`],verify:z=>(sum+z)/6===target,level:3}}
 const kind=r.pick(L===1?['jangkauan','median']:['mean','median','jangkauan']);const val={mean,median:sorted[2],jangkauan:sorted[4]-sorted[0]}[kind];
 return{stem:`Diagram menunjukkan banyak buku yang dipinjam selama 5 hari. ${kind==='mean'?'Rata-rata':kind==='median'?'Median':'Jangkauan'} data tersebut adalah …`,image:barSvg(lab,v),unit:'buku',ans:val,wrong:[[kind==='median'?v[2]:sorted[4],'konsep'],[mean+1,'hitung'],[sorted[0],'interpretasi'],[val+2,'teliti']],steps:[`Data terurut: ${sorted.join(', ')}`,`Hasil ${kind} = ${val}`],verify:z=>z===(kind==='mean'?v.reduce((a,b)=>a+b)/v.length:kind==='median'?sorted[Math.floor(5/2)]:Math.max(...v)-Math.min(...v)),level:kind==='mean'?2:1}});
add('mt-peluang','m-peluang','Peluang kejadian tunggal',(r,L,d)=>{
 const m=r.int(2,5),b=r.int(2,5+d),h=r.int(2,5),n=m+b+h;const ctx=r.pick([['kelereng','kantong'],['bola','kotak'],['kartu','amplop']]);
 const not=L>=3,fav=not?n-m:m;
 return{stem:`Sebuah ${ctx[1]} berisi ${m} ${ctx[0]} merah, ${b} biru, dan ${h} hijau. Satu ${ctx[0]} diambil acak. Peluang terambil ${not?'bukan merah':'merah'} adalah …`,ans:frac(fav,n),wrong:[[frac(m,b+h),'konsep'],[frac(not?m:n-m,n),'instruksi'],[frac(1,3),'konsep'],[frac(fav+1,n),'hitung']],steps:[`Seluruh hasil = ${n}`,`Hasil yang diinginkan = ${fav}`,`P = ${frac(fav,n)}`],verify:v=>{const bag=[...Array(m).fill('m'),...Array(b).fill('b'),...Array(h).fill('h')];const k=bag.filter(c=>not?c!=='m':c==='m').length;const[p,q=1]=v.split('/').map(Number);return p*bag.length===k*q},level:not?2:1}});
T.GM=G;T.fmt=fmt;T.barSvg=barSvg;
/* Soal grup Matematika: satu tabel, tiga kompetensi */
T.genMathGroup=({seed=T.seed(),variation=3}={})=>{
 const r=T.rng(seed),lab=['Apel','Jeruk','Mangga','Pisang'];let v;do{v=lab.map(()=>r.int(6,20))}while(v.reduce((a,b)=>a+b)%4||new Set(v).size<4||v[0]===v[1]);
 const tot=v.reduce((a,b)=>a+b),price=r.int(2,6)*1000;
 const sid='S-buah-'+T.hash(v.join()+price);
 const stim=`<p>Koperasi sekolah mendata buah yang terjual dalam satu hari. Harga setiap buah ${rp(price)}.</p><div class="scroll"><table><tr><th>Buah</th>${lab.map(l=>`<td>${l}</td>`).join('')}</tr><tr><th>Terjual</th>${v.map(n=>`<td>${n}</td>`).join('')}</tr></table></div>`;
 const mk=(comp,n,q,ans,show,wrong,steps,lvl)=>{const c=T.comp(comp),opts=r.shuffle([[ans,null],...wrong.filter((w,i)=>show(w[0])!==show(ans)&&wrong.findIndex(o=>show(o[0])===show(w[0]))===i)]);let k=1;while(opts.length<4){const x=ans+k++;if(!opts.some(o=>show(o[0])===show(x)))opts.push([x,'hitung'])}
  const o=opts.map(o=>({text:show(o[0]),err:o[1]}));return{question_id:'M-'+T.hash(sid+n+JSON.stringify(o)),source_id:'gen-sistem',template_id:'mg-buah-'+n,seed,subject:'MTK',element:c.element,topic:c.topic,subtopic:c.subtopic,competency:comp,indicator:'Menafsirkan tabel penjualan',cognitive_level:lvl,difficulty:lvl,question_type:'PG',stimulus_id:sid,stimulus:stim,question_text:q,options:o,correct_answer:opts.findIndex(o=>o[1]===null),explanation:steps,image_reference:null,generation_level:variation,category_pool:'C',math:{ok:true,wrongOk:true,answer:show(ans)}}};
 const num=x=>fmt(x),g=(a,b)=>{const d=gcd(a,b);return`${a/d} : ${b/d}`};
 const ratio=g(v[0],v[1]),ro=[[ratio,null]];for(const[t,e]of[[g(v[1],v[0]),'instruksi'],[g(v[0],tot),'interpretasi'],[g(v[0],v[2]),'teliti'],[g(v[0]+1,v[1]),'hitung'],[g(v[0]+2,v[1]),'hitung'],[g(v[0]+3,v[1]),'hitung']])if(ro.length<4&&!ro.some(o=>o[0]===t))ro.push([t,e]);
 const q1=mk('m-statistika',1,'Rata-rata banyak buah yang terjual per jenis adalah …',tot/4,num,[[tot,'konsep'],[tot/5,'teliti'],[Math.max(...v),'interpretasi']],[`Jumlah = ${tot}`,`Rata-rata = ${tot}/4 = ${tot/4}`],2);
 const ropt=r.shuffle(ro),c=T.comp('m-rasio');
 const q2={...q1,question_id:'M-'+T.hash(sid+'2'+ratio),template_id:'mg-buah-2',competency:'m-rasio',topic:c.topic,subtopic:c.subtopic,element:c.element,indicator:'Menentukan rasio dari tabel',question_text:'Perbandingan banyak apel dan jeruk yang terjual adalah …',options:ropt.map(o=>({text:o[0],err:o[1]})),correct_answer:ropt.findIndex(o=>o[1]===null),explanation:[`Apel : jeruk = ${v[0]} : ${v[1]} = ${ratio}`],math:{ok:true,wrongOk:true,answer:ratio}};
 const q3=mk('m-operasi',3,'Selisih pendapatan dari penjualan mangga dan pisang adalah …',Math.abs(v[2]-v[3])*price,x=>rp(x),[[(v[2]+v[3])*price,'interpretasi'],[Math.abs(v[0]-v[1])*price,'teliti'],[Math.abs(v[2]-v[3])*1000,'konsep']],[`Selisih buah = ${Math.abs(v[2]-v[3])}`,`× ${rp(price)} = ${rp(Math.abs(v[2]-v[3])*price)}`],2);
 return{sid,questions:[q1,q2,q3],title:'Penjualan Buah'};
};
T.fmtAns=(v,u)=>typeof v==='string'?v:u==='rupiah'?rp(v):fmt(v)+(u?' '+u:'');
/* Bungkus hasil templat menjadi soal terstruktur PG / MCMA / KAT */
T.genMath=({template,type='PG',variation=2,difficulty=2,seed=T.seed()})=>{
 const tp=G[template],c=T.comp(tp.comp),r=T.rng(seed);
 const x=tp.gen(r,variation,difficulty);
 const show=v=>T.fmtAns(v,x.unit);
 const wrong=[];for(const[v,e]of x.wrong){const okNum=typeof v==='string'||(Number.isFinite(v)&&(x.ans<0||v>0));if(okNum&&show(v)!==show(x.ans)&&!wrong.some(w=>show(w[0])===show(v)))wrong.push([v,e])}
 let k=1;while(wrong.length<3){const v=typeof x.ans==='number'?x.ans+k*(Math.abs(x.ans)>999?500:1):`(${k}, ${-k})`;if(show(v)!==show(x.ans)&&!wrong.some(w=>show(w[0])===show(v)))wrong.push([v,'hitung']);k++}
 const q={question_id:'',source_id:'gen-sistem',template_id:template,seed,subject:'MTK',element:c.element,topic:c.topic,subtopic:c.subtopic,competency:c.id,indicator:tp.name,cognitive_level:x.level,difficulty,question_type:type,stimulus_id:null,stimulus:'',question_text:x.stem,image_reference:x.image||null,generation_level:variation,explanation:x.steps,category_pool:'C'};
 let stem=x.stem.replace(/ adalah …$/,'');
 if(type==='PG'){const opts=r.shuffle([[x.ans,null],...wrong.slice(0,3)]);q.options=opts.map(o=>({text:show(o[0]),err:o[1]}));q.correct_answer=opts.findIndex(o=>o[1]===null)}
 else{
  /* pernyataan nyata: klaim jawaban benar (dua bentuk setara) dan klaim salah dari distraktor */
  q.question_text=`${x.stem.replace(/ adalah …$/,' … .')}<br><br><strong>${type==='MCMA'?'Pilih semua pernyataan yang benar.':'Tentukan Benar atau Salah untuk setiap pernyataan.'}</strong>`;
  const a=x.ans,num=typeof a==='number';
  const trues=[[`Jawaban yang tepat adalah ${show(a)}.`,null]];
  trues.push(num?[`Jawabannya lebih dari ${show(a>0?Math.floor(a/2):a-2)} dan kurang dari ${show(a>0?Math.ceil(a*2):a+2)}.`,null]:[`Jawabannya bukan ${show(wrong[2][0])}.`,null]);
  const falses=[[`Jawaban yang tepat adalah ${show(wrong[0][0])}.`,wrong[0][1]],[num?`Jawabannya lebih dari ${show(a)}.`:`Jawaban yang tepat adalah ${show(wrong[1][0])}.`,num?'teliti':wrong[1][1]],[`Jawaban yang tepat adalah ${show(wrong[1][0])}.`,wrong[1][1]]];
  const nt=type==='MCMA'?2:r.int(1,2);const list=r.shuffle([...trues.slice(0,nt).map(s=>[...s,true]),...r.shuffle(falses).slice(0,4-nt).map(s=>[...s,false])]);
  const uniq=list.filter((s,i)=>list.findIndex(o=>o[0]===s[0])===i);
  q.options=uniq.map(s=>({text:s[0],err:s[1]}));
  q.correct_answer=type==='MCMA'?uniq.map((s,i)=>s[2]?i:-1).filter(i=>i>=0):uniq.map(s=>s[2]);
  if(type==='KAT')q.categories=['Benar','Salah'];
 }
 q.math={ok:x.verify(x.ans)===true,wrongOk:wrong.every(w=>typeof w[0]==='string'?w[0]!==x.ans:!x.verify(w[0])),answer:show(x.ans)};
 q.question_id='M-'+T.hash(template+type+variation+difficulty+q.question_text+JSON.stringify(q.options)+(x.image||''));
 return q;
};
})(window.TKA);
