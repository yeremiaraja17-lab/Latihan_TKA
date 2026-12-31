/* Utilitas + lapisan database (IndexedDB, cadangan memori bila diblokir) */
window.TKA={};
(T=>{
T.esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
T.rng=seed=>{let a=seed>>>0;const r=()=>{a=a+0x6D2B79F5|0;let t=Math.imul(a^a>>>15,1|a);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
 r.int=(x,y)=>x+Math.floor(r()*(y-x+1));r.pick=l=>l[Math.floor(r()*l.length)];
 r.shuffle=l=>{l=l.slice();for(let i=l.length-1;i>0;i--){const j=Math.floor(r()*(i+1));[l[i],l[j]]=[l[j],l[i]]}return l};return r};
T.seed=()=>Math.floor(Math.random()*2**31);
T.id=p=>p+'-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);
T.hash=s=>{let h=2166136261;for(const c of s)h=Math.imul(h^c.charCodeAt(0),16777619);return(h>>>0).toString(36)};
T.pref={get(k,d){try{const v=localStorage.getItem('tka.'+k);return v==null?d:JSON.parse(v)}catch{return d}},set(k,v){try{localStorage.setItem('tka.'+k,JSON.stringify(v))}catch{}}};
const STORES=['questions','attempts','sessions','images','sources','kv'];
T.STORES=STORES;
/* validasi bentuk data sebelum disimpan */
T.check=(s,v)=>{if(!v||typeof v!=='object'||typeof v.id!=='string'||!v.id||v.id.length>200)return false;
 if(s==='questions')return['PG','MCMA','KAT'].includes(v.question_type)&&Array.isArray(v.options)&&[1,2,3].includes(v.difficulty)&&['Draft','Needs Validation','Validated','Published','Rejected'].includes(v.validation_status)&&typeof v.question_text==='string';
 if(s==='attempts')return typeof v.competency==='string'&&typeof v.correct==='boolean'&&Number.isFinite(v.at)&&Number.isFinite(v.ms);
 if(s==='sessions')return Array.isArray(v.qs)&&v.qs.every(q=>q&&Array.isArray(q.options)&&['PG','MCMA','KAT'].includes(q.question_type))&&!!v.answers&&typeof v.title==='string'&&(!v.done||Number.isFinite(v.result?.score));
 if(s==='images')return v.data==null||typeof v.data==='string'&&v.data.startsWith('data:image/');
 return true};
let idb=null;const mem=Object.fromEntries(STORES.map(s=>[s,new Map()]));
T.db={persistent:false,
 async open(){try{idb=await new Promise((res,rej)=>{const q=indexedDB.open('tka-smp',1);q.onupgradeneeded=()=>STORES.forEach(s=>q.result.createObjectStore(s,{keyPath:'id'}));q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error);q.onblocked=()=>rej(new Error('blocked'));setTimeout(()=>rej(new Error('timeout')),5000)});this.persistent=true}catch(e){idb=null}},
 run(s,mode,fn){return new Promise((res,rej)=>{const tx=idb.transaction(s,mode),r=fn(tx.objectStore(s));tx.oncomplete=()=>res(r&&r.result);tx.onerror=()=>rej(tx.error)})},
 async all(s){return idb?this.run(s,'readonly',o=>o.getAll()):[...mem[s].values()]},
 async get(s,id){return idb?this.run(s,'readonly',o=>o.get(id)):mem[s].get(id)},
 async put(s,v){if(!T.check(s,v))throw new Error('Data tidak valid untuk '+s);
  /* sesi yang sudah selesai tidak boleh ditimpa salinan lama yang belum selesai */
  if(idb)await this.run(s,'readwrite',o=>{if(s!=='sessions')return o.put(v);const g=o.get(v.id);g.onsuccess=()=>{if(!(g.result?.done&&!v.done))o.put(v)}});
  else if(!(s==='sessions'&&mem[s].get(v.id)?.done&&!v.done))mem[s].set(v.id,v);this.onchange?.();return v},
 async del(s,id){if(idb)await this.run(s,'readwrite',o=>o.delete(id));else mem[s].delete(id);this.onchange?.()},
 async clear(s){if(idb)await this.run(s,'readwrite',o=>o.clear());else mem[s].clear()},
 async exportAll(){const out={app:'tka-smp',version:1,exported_at:new Date().toISOString(),stores:{}};for(const s of STORES)out.stores[s]=await this.all(s);return out},
 async importAll(d,replace){if(!d||d.app!=='tka-smp'||!d.stores)throw new Error('Berkas bukan cadangan TKA SMP.');
  for(const s of STORES){const rows=d.stores[s]||[];if(!Array.isArray(rows)||rows.some(r=>!T.check(s,r)))throw new Error('Data rusak pada tabel '+s)}
  for(const s of STORES){if(replace)await this.clear(s);for(const r of d.stores[s]||[])await this.put(s,r)}}
};
})(window.TKA);
