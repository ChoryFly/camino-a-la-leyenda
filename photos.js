// ===================== FOTOS LOCALES DE JUGADORES =====================
// Las fotos las carga el usuario desde su computador. Se reducen a 128x128 y se guardan
// solo en este navegador (IndexedDB). Nunca se suben a ningún servidor.
(function(){
const DB='leyenda_fotos', ST='f', SIZE=128;
const cache=new Map(); let db=null; let onChange=()=>{};
const norm=s=>String(s||'').normalize('NFD').replace(/[̀-ͯ]/g,'').toLowerCase().replace(/[^a-z0-9]+/g,' ').trim();
const key=p=>p.me?'ME':norm(p.n)+'|'+(p.nt||'');
function open(){ return new Promise(res=>{ try{ const r=indexedDB.open(DB,1); r.onupgradeneeded=()=>r.result.createObjectStore(ST); r.onsuccess=()=>res(r.result); r.onerror=()=>res(null); }catch(e){ res(null); } }); }
function tx(mode,fn){ return new Promise(res=>{ if(!db) return res(false); try{ const t=db.transaction(ST,mode); fn(t.objectStore(ST)); t.oncomplete=()=>res(true); t.onerror=()=>res(false); }catch(e){ res(false); } }); }
async function load(){ db=await open(); if(!db) return; await new Promise(res=>{ try{ const r=db.transaction(ST).objectStore(ST).openCursor(); r.onsuccess=()=>{ const c=r.result; if(c){ cache.set(c.key,c.value); c.continue(); } else res(); }; r.onerror=()=>res(); }catch(e){ res(); } }); if(cache.size) onChange(); }
function resize(file){ return new Promise((res,rej)=>{ const url=URL.createObjectURL(file); const im=new Image();
 im.onload=()=>{ const s=Math.min(im.width,im.height); const sx=(im.width-s)/2, sy=Math.max(0,(im.height-s)*0.2); const cv=document.createElement('canvas'); cv.width=cv.height=SIZE; const g=cv.getContext('2d'); g.fillStyle='#fff'; g.fillRect(0,0,SIZE,SIZE); g.drawImage(im,sx,sy,s,s,0,0,SIZE,SIZE); URL.revokeObjectURL(url); res(cv.toDataURL('image/jpeg',0.84)); };
 im.onerror=()=>{ URL.revokeObjectURL(url); rej(new Error('img')); }; im.src=url; }); }
async function put(k,data){ cache.set(k,data); await tx('readwrite',s=>s.put(data,k)); }
function chooser(multiple,cb){ const i=document.createElement('input'); i.type='file'; i.accept='image/*'; i.multiple=multiple; i.style.display='none'; document.body.appendChild(i); i.addEventListener('change',()=>{ const f=[...i.files]; i.remove(); if(f.length) cb(f); }); i.click(); }
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
window.FOTOS={
 setOnChange(f){ onChange=f; },
 has(p){ return !!(p&&cache.has(key(p))); },
 src(p){ return p?cache.get(key(p)):null; },
 html(p,size=40,extra=''){ const s=p&&cache.get(key(p)); if(!s) return ''; return `<img class="foto" src="${s}" alt="Foto de ${esc(p.n)}" width="${size}" height="${size}" style="width:${size}px;height:${size}px${extra?';'+extra:''}">`; },
 count(){ return cache.size; },
 pickFor(p,done){ chooser(false,async f=>{ try{ await put(key(p),await resize(f[0])); done&&done(true); }catch(e){ done&&done(false); } }); },
 async del(p,done){ cache.delete(key(p)); await tx('readwrite',s=>s.delete(key(p))); done&&done(); },
 async clear(done){ cache.clear(); await tx('readwrite',s=>s.clear()); done&&done(); },
 // carga masiva: el nombre del archivo debe ser el nombre del jugador (ej: "Charles Aranguiz.jpg")
 bulk(done){ chooser(true,async files=>{
  const byName=new Map(); for(const id in G.players){ const p=G.players[id]; const k=norm(p.n); if(!byName.has(k)) byName.set(k,[]); byName.get(k).push(p); }
  let ok=0; const miss=[];
  for(const f of files){ const fn=norm(f.name.replace(/\.[^.]+$/,'')); let hits=byName.get(fn);
   if(!hits){ const cand=[]; for(const [k,arr] of byName) if(k.endsWith(' '+fn)||k===fn) cand.push(...arr); const real=cand.filter(p=>p.rl); const use=real.length?real:cand; if(use.length&&new Set(use.map(key)).size===1) hits=use; }
   if(!hits){ miss.push(f.name); continue; }
   try{ const d=await resize(f); const ks=new Set(hits.map(key)); for(const k of ks) await put(k,d); ok++; }catch(e){ miss.push(f.name); } }
  done&&done(ok,miss); }); },
};
load();
})();
