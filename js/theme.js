/* Tema tampilan; dimuat di <head> agar tidak berkedip */
window.TKA_THEME=(()=>{
const LIST={auto:'Otomatis (ikuti perangkat)',japanese:'Japanese Style',classic:'European Classic',modern:'European Modern',cyberpunk:'Cyberpunk',scandi:'Scandinavian',academic:'Academic',nature:'Nature',custom:'Tema Kustom'};
const DEF={bg:'#f4f1ea',card:'#ffffff',ink:'#222222',acc:'#6b3fa0'};
const read=(k,d)=>{try{return JSON.parse(localStorage.getItem('tka.'+k))??d}catch{return d}};
const write=(k,v)=>{try{localStorage.setItem('tka.'+k,JSON.stringify(v))}catch{}};
const lum=h=>{const c=[1,3,5].map(i=>parseInt(h.slice(i,i+2),16)/255).map(v=>v<=.03928?v/12.92:((v+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]};
const contrast=(a,b)=>{const[x,y]=[lum(a),lum(b)].sort((p,q)=>q-p);return(x+.05)/(y+.05)};
const custom=()=>{const c={...DEF,...read('custom',{})};for(const k in DEF)if(!/^#[0-9a-f]{6}$/i.test(c[k]))c[k]=DEF[k];return c};
function apply(name=read('theme','auto'),c=custom()){
 if(!LIST[name])name='auto';const h=document.documentElement,s=h.style;
 ['--bg','--card','--ink','--acc','--mut','--line','--on-acc'].forEach(p=>s.removeProperty(p));
 if(name==='auto')h.removeAttribute('data-theme');else h.dataset.theme=name;
 if(name==='custom'){for(const k in DEF)s.setProperty('--'+k,c[k]);s.setProperty('--mut',`color-mix(in srgb,${c.ink} 75%,${c.bg})`);s.setProperty('--line',`color-mix(in srgb,${c.ink} 22%,${c.bg})`);s.setProperty('--on-acc',contrast(c.acc,'#ffffff')>=contrast(c.acc,'#000000')?'#ffffff':'#000000')}
 const m=document.querySelector('meta[name=theme-color]');if(m)m.content=getComputedStyle(h).getPropertyValue('--card').trim()||'#1d5fd1';
 return name}
apply();
return{LIST,apply,custom,contrast,get:()=>read('theme','auto'),set:n=>{write('theme',n);apply(n)},setCustom:c=>{write('custom',c);write('theme','custom');apply('custom',c)}};
})();
