// ===================== CARTA DE JUGADOR Y ATRIBUTOS =====================
(function(){
const esc=s=>String(s).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
const tier=o=>o>=84?'esp':o>=75?'oro':o>=65?'plata':'bronce';
const sil='<svg viewBox="0 0 100 100" aria-hidden="true"><circle cx="50" cy="36" r="19" fill="currentColor" opacity=".35"/><path d="M14 100c2-24 17-37 36-37s34 13 36 37z" fill="currentColor" opacity=".35"/></svg>';
function card(p,opt={}){
 const st=E.cardStats(p); const club=p.c&&G.clubs[p.c]; const ph=window.FOTOS&&FOTOS.src(p);
 return `<div class="fcard ${tier(p.o)}${opt.sm?' sm':''}" aria-label="Carta de ${esc(p.n)}, media ${p.o}">
  <div class="fc-top"><div class="fc-o">${p.o}</div><div class="fc-p">${p.p}</div><div class="fc-f">${E.flag(p.nt)}</div>${club?`<div class="fc-c" style="background:${club.c1||'#444'};color:${club.c2||'#fff'}">${esc(club.sh||'')}</div>`:''}</div>
  <div class="fc-ph">${ph?`<img src="${ph}" alt="">`:sil}</div>
  <div class="fc-n">${esc(p.n.split(' ').slice(-1)[0])}</div>
  <div class="fc-s">${st.map(([k,v])=>`<div><b>${v}</b> ${k}</div>`).join('')}</div></div>`;
}
function col(v){ return v>=16?'a16':v>=13?'a13':v>=9?'a9':'a1'; }
function attrs(p){ const A=E.fmAttrs(p);
 return `<div class="fm-attrs">${Object.entries(A).map(([g,list])=>`<div><h4>${g}</h4>${list.map(([k,v])=>`<div class="fm-r"><span>${k}</span><b class="${col(v)}">${v}</b></div>`).join('')}</div>`).join('')}</div>`; }
function radar(p){ const st=E.cardStats(p); const n=st.length, R=66, cx=115, cy=100;
 const pt=(i,r)=>{ const a=-Math.PI/2+i*2*Math.PI/n; return [cx+Math.cos(a)*r, cy+Math.sin(a)*r]; };
 const grid=[.25,.5,.75,1].map(f=>`<polygon points="${st.map((_,i)=>pt(i,R*f).join(',')).join(' ')}" fill="none" stroke="currentColor" opacity=".15"/>`).join('');
 const poly=st.map(([,v],i)=>pt(i,R*Math.max(0.05,(v-20)/79)).join(',')).join(' ');
 const lab=st.map(([k,v],i)=>{ const [x,y]=pt(i,R+14); return `<text x="${x}" y="${y}" text-anchor="middle" dominant-baseline="middle" font-size="11" fill="currentColor">${k} ${v}</text>`; }).join('');
 return `<svg viewBox="0 0 230 200" class="fm-radar" role="img" aria-label="Perfil de atributos">${grid}<polygon points="${poly}" fill="var(--acc)" fill-opacity=".35" stroke="var(--acc)" stroke-width="2"/>${lab}</svg>`; }
function profile(p){ return `<div class="fm-prof">${card(p)}${radar(p)}</div>${attrs(p)}`; }
window.CARD={card,attrs,radar,profile,tier};
})();
