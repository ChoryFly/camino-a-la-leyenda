{
const $ = s => document.querySelector(s);
const esc = s => String(s ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const SAVEKEY = 'leyenda_fc_save_v1';
const app = document.getElementById('app');
const U = {view:'home', lg:null, comp:null, wlg:null, search:'', timer:null, mult:1, screen:'start', create:null, firstOffers:null, pendingEnd:false};
const fmt = n => Math.round(n).toLocaleString('es-CL');
const ALL_LEAGUES = () => [...LEAGUES_EU, ...LEAGUES_OT];

// ---------- utilidades visuales ----------
function badge(id, lg){
 if(E.isNat(id)){ const n=E.nat(id.slice(3)); return `<span class="badge${lg?' lg':''}" style="border-color:var(--line);font-size:${lg?30:15}px">${n[1]}</span>`; }
 const c=G.clubs[id]; if(!c) return '';
 const txt = esc(c.sh.slice(0,4));
 return `<span class="badge${lg?' lg':''}" style="background:${esc(c.c1)};border-color:${esc(c.c2)};color:${esc(c.c2)}">${txt}</span>`;
}
const tm = (id, bold) => `<span class="tm">${badge(id)}${bold?'<b>':''}${esc(E.teamName(id))}${bold?'</b>':''}</span>`;
const pct = v => `<div class="bar"><i style="width:${clamp(v,0,100)}%;${v<40?'background:var(--bad)':v<65?'background:var(--acc2)':''}"></i></div>`;
const tier = o => o<65?'bronze':o<75?'silver':o<85?'gold':'icon';
const AB = {pac:'RIT',sho:'TIR',pas:'PAS',dri:'REG',def:'DEF',phy:'FÍS',div:'EST',han:'MAN',ref:'REF',pos:'COL',kic:'SAQ'};
function toast(t){ const d=document.createElement('div'); d.className='toast'; d.textContent=t; document.body.appendChild(d); setTimeout(()=>d.remove(),2600); }
let saving=false, pendingSave=false;
async function gz(str){ const b=await new Response(new Blob([str]).stream().pipeThrough(new CompressionStream('gzip'))).arrayBuffer(); const u=new Uint8Array(b); let bin=''; for(let i=0;i<u.length;i+=0x8000) bin+=String.fromCharCode.apply(null,u.subarray(i,i+0x8000)); return 'gz:'+btoa(bin); }
async function ungz(t){ t=t.trim(); if(!t.startsWith('gz:')) return t; const bin=atob(t.slice(3)); const u=new Uint8Array(bin.length); for(let i=0;i<bin.length;i++) u[i]=bin.charCodeAt(i); return await new Response(new Blob([u]).stream().pipeThrough(new DecompressionStream('gzip'))).text(); }
async function packSave(){ const j=E.save(); if(typeof CompressionStream==='undefined') return j; try{ return await gz(j); }catch(e){ return j; } }
function save(){ if(!G) return false; if(saving){ pendingSave=true; return true; } saving=true;
 packSave().then(v=>{ try{ localStorage.setItem(SAVEKEY,v); }catch(e){ toast('No se pudo guardar en este navegador. Usa Exportar en Ajustes.'); } }).finally(()=>{ saving=false; if(pendingSave){ pendingSave=false; save(); } }); return true; }
async function loadText(t){ const j=await ungz(t); const g=JSON.parse(j); if(!g||!g.me||!g.players) throw new Error('inválida'); if(g.v!==2) throw new Error('version'); E.load(j); }
function hasSave(){ try{ return !!localStorage.getItem(SAVEKEY); }catch(e){ return false; } }
function modal(html, wide){ const ov=$('#ov'); ov.innerHTML=`<div class="modal${wide?' wide':''}" role="dialog" aria-modal="true">${html}</div>`; ov.hidden=false; const f=ov.querySelector('button'); if(f) f.focus({preventScroll:true}); }
function closeModal(){ const ov=$('#ov'); ov.hidden=true; ov.innerHTML=''; }
const silhouette = `<svg class="sil" viewBox="0 0 120 130" aria-hidden="true"><circle cx="60" cy="38" r="24" fill="currentColor" opacity=".35"/><path d="M10 130c4-34 22-52 50-52s46 18 50 52z" fill="currentColor" opacity=".35"/></svg>`;
function playerCard(){
 const me=G.me, p=E.myP(); const keys=E.atKeys(me.pos);
 return `<div class="card ${tier(p.o)}">${silhouette}<div class="o">${p.o}</div><div class="p">${me.pos}</div><div class="fl">${E.flag(me.nat)}</div>
 <div class="nm">${esc(me.last)}</div><div class="at">${keys.map(k=>`<div>${Math.round(me.at[k])}<span>${AB[k]}</span></div>`).join('')}</div></div>`;
}

// ---------- pantallas de inicio ----------
function pitchArt(){
 return `<svg class="pitchart" viewBox="0 0 400 460" role="img" aria-label="Cancha de fútbol"><defs><linearGradient id="gr" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#1a6b3e"/><stop offset="1" stop-color="#0b3a20"/></linearGradient><radialGradient id="lt" cx=".5" cy="0" r=".9"><stop offset="0" stop-color="#fff" stop-opacity=".35"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></radialGradient></defs>
 <rect width="400" height="460" fill="url(#gr)"/>${[0,1,2,3,4,5].map(i=>`<rect y="${i*80}" width="400" height="40" fill="#fff" opacity=".04"/>`).join('')}
 <g fill="none" stroke="#fff" stroke-opacity=".7" stroke-width="3"><rect x="30" y="30" width="340" height="400" rx="4"/><line x1="30" y1="230" x2="370" y2="230"/><circle cx="200" cy="230" r="52"/><rect x="110" y="30" width="180" height="70"/><rect x="155" y="30" width="90" height="28"/><rect x="110" y="360" width="180" height="70"/><rect x="155" y="402" width="90" height="28"/><path d="M160 100a45 45 0 0 0 80 0"/><path d="M160 360a45 45 0 0 1 80 0"/></g>
 <circle cx="200" cy="230" r="4" fill="#fff"/><g fill="#ffd23f"><circle cx="200" cy="150" r="9"/><circle cx="130" cy="200" r="9"/><circle cx="270" cy="205" r="9"/><circle cx="165" cy="290" r="9"/><circle cx="240" cy="300" r="9"/></g>
 <g fill="#fff"><circle cx="210" cy="120" r="6"/></g><path d="M200 150 Q205 135 210 120" stroke="#ffd23f" stroke-width="2" stroke-dasharray="4 4" fill="none"/>
 <rect width="400" height="460" fill="url(#lt)"/></svg>`;
}
function renderStart(){
 const can = hasSave();
 app.innerHTML = `<div class="hero"><div class="heroin"><div>
 <h1>Camino a la Leyenda</h1><p class="mut" style="font-size:17px;max-width:52ch">Dos formas de jugar: crea un futbolista de 17 años y llévalo a la cima, o toma el banquillo de un club real (o funda el tuyo) y gestiona plantilla, vestuario, tácticas y fichajes en 13 ligas reales con sus segundas divisiones.</p>
 <div class="row" style="margin:22px 0"><button class="btn pri" data-act="newCareer">Modo jugador</button><button class="btn pri" data-act="newMgr">Modo mánager: Mi equipo</button>${can?'<button class="btn" data-act="loadGame">Continuar partida guardada</button>':''}<button class="btn ghost" data-act="importOpen">Importar partida</button></div>
 <p class="small mut">Ligas: Premier League, LaLiga, Serie A, Bundesliga, Ligue 1, Liga Portugal, Eredivisie, Saudi Pro League, Brasileirão, Liga Profesional Argentina, Liga de Primera de Chile, MLS y Liga MX. Equipos de la temporada 2026/27; plantillas y valoraciones aproximadas (estimaciones propias), completadas con jugadores generados.</p>
 </div><div>${pitchArt()}</div></div></div>`;
}
function renderCreate(){
 const nats=Object.keys(NATIONS).sort((a,b)=>NATIONS[a][0].localeCompare(NATIONS[b][0],'es'));
 const c=U.create||{first:'',last:'',nat:'CHI',pos:'DC',foot:'Derecho',height:178,league:'CHI'};
 app.innerHTML = `<div class="hero"><form class="panel" id="createForm" style="width:min(640px,100%)">
 <h2>Crea tu futbolista</h2><p class="mut small">Empiezas con 17 años y una media cercana a 60. Tu potencial real es un misterio: depende de cómo entrenes y juegues.</p>
 <div class="grid g2"><div><label for="cf">Nombre</label><input type="text" id="cf" maxlength="18" required value="${esc(c.first)}" placeholder="Ej: Lukas"></div>
 <div><label for="cl">Apellido (nombre en la camiseta)</label><input type="text" id="cl" maxlength="18" required value="${esc(c.last)}" placeholder="Ej: Kishibe"></div>
 <div><label for="cn">Nacionalidad</label><select id="cn">${nats.map(k=>`<option value="${k}"${k===c.nat?' selected':''}>${NATIONS[k][1]} ${esc(NATIONS[k][0])}</option>`).join('')}</select></div>
 <div><label for="cp">Posición</label><select id="cp">${POS.map(p=>`<option value="${p}"${p===c.pos?' selected':''}>${p} · ${POSNAME[p]}</option>`).join('')}</select></div>
 <div><label for="cpie">Pie hábil</label><select id="cpie">${['Derecho','Izquierdo','Ambidiestro'].map(x=>`<option${x===c.foot?' selected':''}>${x}</option>`).join('')}</select></div>
 <div><label for="ch">Estatura (cm)</label><input type="number" id="ch" min="160" max="205" value="${c.height}"></div>
 <div style="grid-column:1/-1"><label for="clg">Liga donde quieres debutar</label><select id="clg">${ALL_LEAGUES().map(l=>`<option value="${l.id}"${l.id===c.league?' selected':''}>${E.flag(l.country)} ${esc(l.name)}</option>`).join('')}</select></div></div>
 <div class="row" style="margin-top:20px"><button class="btn pri" type="submit">Recibir ofertas de la cantera</button><button class="btn ghost" type="button" data-act="toStart">Volver</button></div></form></div>`;
 $('#createForm').addEventListener('submit', ev=>{ ev.preventDefault();
  const o={first:$('#cf').value.trim()||'Jugador',last:$('#cl').value.trim()||'Promesa',nat:$('#cn').value,pos:$('#cp').value,foot:$('#cpie').value,height:clamp(+$('#ch').value||178,160,205),league:$('#clg').value};
  U.create=o; E.newWorld(); E.createMe(o); U.firstOffers=E.firstOffers(o.league); U.screen='first'; render(); });
}
function renderFirst(){
 const me=G.me; const offs=U.firstOffers;
 app.innerHTML = `<div class="hero"><div style="width:min(1000px,100%)"><h2>Ofertas para ${esc(me.first)} ${esc(me.last)}</h2><p class="mut">Tres clubes de la ${esc(G.leagues[me.startLg].n)} quieren tu firma juvenil. Un club grande te da prestigio, uno pequeño te da minutos.</p>
 <div class="grid g3">${offs.map((o,i)=>{ const c=G.clubs[o.cid]; return `<div class="panel offer"><div class="row">${badge(o.cid,true)}<div><h3 style="margin:0">${esc(c.n)}</h3><span class="mut small">Reputación ${c.rep}</span></div></div>
 <div class="small">Rol esperado: <b>${E.roleAt(o.cid)}</b><br>Sueldo: <b>${E.money(o.wage)}</b>/semana · ${o.years} temporadas</div><button class="btn pri" data-act="pickFirst" data-i="${i}">Firmar con ${esc(c.sh)}</button></div>`; }).join('')}</div>
 <p><button class="btn ghost" data-act="newCareer">Cambiar jugador</button></p></div></div>`;
}

// ---------- marco principal ----------
const VIEWS = [['home','Inicio'],['train','Entrenamiento'],['cal','Calendario'],['res','Resultados'],['tables','Clasificaciones'],['comps','Competiciones'],['squad','Mi plantilla'],['market','Contrato y mercado'],['nat','Selección'],['stats','Mi carrera'],['hist','Historia del mundo'],['world','Mundo y clubes'],['news','Noticias'],['life','Vida y fama'],['set','Ajustes']];
function renderMain(){
 const me=G.me, p=E.myP(); const s=E.curSlot();
 const c=G.clubs[me.club];
 const nm = E.myNextMatches(1)[0];
 const view = ({home:vHome,train:vTrain,cal:vCal,res:vRes,hist:vHist,tables:vTables,comps:vComps,squad:vSquad,market:vMarket,nat:vNat,stats:vStats,life:vLife,news:vNews,world:vWorld,set:vSet})[U.view]||vHome;
 app.innerHTML = `<div class="shell"><aside class="side"><div class="brand">Camino a la Leyenda<small>Temporada ${E.seasonLabel()}</small></div>${VIEWS.map(([k,l])=>{ const n=k==='market'?E.openOffers().length:0; return `<button class="nav${U.view===k?' on':''}" data-act="view" data-v="${k}">${l}${n?` <span class="pill gold">${n}</span>`:''}</button>`; }).join('')}</aside>
 <div class="main"><div class="top"><div class="who">${badge(me.club,true)}${window.FOTOS?FOTOS.html(p,46,"border-radius:12px"):""}<div><div class="cond" style="font-size:22px;font-weight:700;line-height:1.1">${esc(p.n)} ${E.flag(me.nat)}</div><div class="small mut">${esc(c.n)}${me.loanFrom?' (cedido)':''} · ${me.pos} · ${p.a} años${me.inj>0?` · <span class="bad">Lesionado (${me.inj} sem.)</span>`:''}</div></div><div class="ovr" title="Media">${p.o}</div></div>
 <div class="next"><div class="small"><span class="mut">${esc(E.fmtDate(s&&s.d))} ·</span> <b>${esc(E.slotDesc(s))}</b>${nm&&nm.sl===G.slot?`<br>${esc(E.teamName(nm.h))} vs ${esc(E.teamName(nm.a))}`:''}</div>
 ${E.winInfo().isOpen?`<span class="pill acc" title="Mercado de fichajes abierto">Mercado abierto · ${E.winInfo().weeks===0?"cierra hoy":"cierra en "+E.winInfo().weeks+" sem."}</span>`:""}<button class="btn pri" data-act="cont">Continuar ▶</button><button class="btn sm" data-act="auto" title="Simula tus próximos 5 partidos">Simular 5</button></div></div>
 <div class="content">${view()}</div></div></div>`;
}
function render(){
 if(window.MGR && (U.screen==='mgrCreate' || (U.screen==='main' && G && G.mode==='mgr'))) return MGR.render();
 if(U.screen==='start') return renderStart();
 if(U.screen==='create') return renderCreate();
 if(U.screen==='first') return renderFirst();
 if(G && G.me && G.me.retired) return renderRetired();
 renderMain();
}

// ---------- vistas ----------
function vHome(){
 const me=G.me, p=E.myP(), c=G.clubs[me.club], lg=G.leagues[c.lg];
 const s=me.s; const avg=s.ap?(s.rs/s.ap).toFixed(2):'–';
 const ord=E.sortTable(lg.table); const myPos=ord.indexOf(me.club);
 const from=Math.max(0,Math.min(myPos-3,ord.length-7));
 const nxt=E.myNextMatches(5);
 return `<div class="grid" style="grid-template-columns:auto minmax(0,1fr);align-items:start" id="homeGrid">
 <div>${playerCard()}<div class="panel" style="margin-top:14px;width:260px;max-width:100%"><div class="small">Físico</div>${pct(me.fit)}<div class="small" style="margin-top:8px">Moral</div>${pct(me.mor)}<div class="small" style="margin-top:8px">Confianza del DT</div>${pct(me.trust)}</div></div>
 <div class="grid">
 <div class="panel"><h3>Temporada ${E.seasonLabel()} <span class="pill">${E.roleAt(me.club)}</span></h3><div class="kpi">
 <div><b>${s.ap}</b><span>Partidos (${s.st} titular)</span></div><div><b>${s.g}</b><span>Goles</span></div><div><b>${s.a}</b><span>Asistencias</span></div><div><b>${avg}</b><span>Nota media</span></div>
 <div><b>${E.money(E.value(p.o,p.a,me.pot))}</b><span>Valor de mercado</span></div><div><b>${E.money(me.contract.wage)}</b><span>Sueldo semanal</span></div><div><b>${fmt(me.fol)}</b><span>Seguidores</span></div><div><b>${E.money(me.money)}</b><span>Dinero</span></div></div></div>
 <div class="grid g2"><div class="panel"><h3>Próximos partidos</h3>${nxt.length?`<table><tbody>${nxt.map(m=>`<tr><td>${tm(m.h)}</td><td class="mut">vs</td><td>${tm(m.a)}</td><td class="small mut">${esc(m.l)}</td></tr>`).join('')}</tbody></table>`:'<p class="mut">Sin partidos de liga programados.</p>'}</div>
 <div class="panel"><h3>${esc(lg.n)} <button class="btn sm ghost" data-act="view" data-v="tables">Ver tabla</button></h3><table><thead><tr><th>#</th><th>Club</th><th class="n">PJ</th><th class="n">DG</th><th class="n">Pts</th></tr></thead><tbody>${ord.slice(from,from+7).map((id,i)=>{const r=lg.table[id];return `<tr class="${id===me.club?'me':''}"><td>${from+i+1}</td><td>${tm(id)}</td><td class="n">${r.p}</td><td class="n">${r.gf-r.ga}</td><td class="n"><b>${r.pts}</b></td></tr>`;}).join('')}</tbody></table></div></div>
 <div class="grid g2"><div class="panel"><h3>Tu carrera <button class="btn sm ghost" data-act="view" data-v="news">Noticias</button></h3>${G.news.filter(n=>n.m).slice(0,5).map(n=>`<p style="margin:6px 0">${esc(n.t)}</p>`).join('')||'<p class="mut">Pulsa Continuar para arrancar la temporada.</p>'}</div>
 <div class="panel"><h3>El mundo esta semana <button class="btn sm ghost" data-act="view" data-v="res">Resultados</button></h3>${G.news.filter(n=>!n.m).slice(0,6).map(n=>`<p style="margin:6px 0" class="small">${esc(n.t)}</p>`).join('')||'<p class="mut">El mundo aún no empieza a moverse.</p>'}</div></div>
 </div></div><style>@media(max-width:760px){#homeGrid{grid-template-columns:1fr!important}}</style>`;
}
function vTrain(){
 const me=G.me; const keys=E.atKeys(me.pos); const tr=me.train;
 const grade = me.potEst>=92?'Clase mundial':me.potEst>=87?'Élite':me.potEst>=82?'Muy alto':me.potEst>=77?'Alto':'Medio';
 const ints=[['descanso','Descanso','Sin progreso, recuperas mucho físico y moral.'],['suave','Suave','Progreso ×0,7 · menos riesgo de lesión.'],['normal','Normal','Equilibrado.'],['intensa','Intensa','Progreso ×1,35 · más cansancio y riesgo de lesión.']];
 return `<h2>Entrenamiento</h2><p class="mut">Cada semana mejoras según tu edad, tu potencial, tus minutos y tu nota. El atributo en foco recibe casi la mitad del progreso.</p>
 <div class="grid g3">${keys.map(k=>`<button class="panel" style="text-align:left;cursor:pointer;${tr.focus===k?'border-color:var(--acc);box-shadow:0 0 0 2px var(--acc) inset':''}" data-act="focus" data-k="${k}"><div class="row" style="justify-content:space-between"><b>${AT_NAME[k]}</b><span class="cond" style="font-size:30px;font-weight:700">${Math.round(me.at[k])}</span></div>${pct(me.at[k])}<div class="small mut" style="margin-top:6px">${tr.focus===k?'En foco':'Elegir como foco'}</div></button>`).join('')}</div>
 <h3 style="margin-top:22px">Intensidad</h3><div class="grid g4">${ints.map(([k,l,d])=>`<button class="panel" style="text-align:left;cursor:pointer;${tr.int===k?'border-color:var(--acc);box-shadow:0 0 0 2px var(--acc) inset':''}" data-act="int" data-k="${k}"><b>${l}</b><div class="small mut">${d}</div></button>`).join('')}</div>
 <div class="grid g3" style="margin-top:18px"><div class="panel"><b>Informe del ojeador</b><p class="small mut" style="margin:6px 0 0">Potencial estimado: <b class="gold">${grade}</b> (≈${me.potEst}). Puede variar.</p></div>
 <div class="panel"><b>Físico ${Math.round(me.fit)}%</b>${pct(me.fit)}<p class="small mut">Con menos de 55% juegas peor y es más fácil lesionarse.</p></div>
 <div class="panel"><b>Forma reciente</b><p class="cond" style="font-size:30px;margin:4px 0">${E.formAvg().toFixed(2)}</p><p class="small mut">Promedio de tus últimas 5 notas.</p></div></div>`;
}
function vCal(){
 const me=G.me; const ml=me.mlog||[]; const nxt=E.myNextMatches(8);
 const icon={MW:'Mercado',MI:'Mercado',L:'Liga',CG:'Internacional',CK:'Internacional',K:'Copa',N:'Selecciones',TG:'Selecciones',TK:'Selecciones',END:'Cierre'};
 const myLg=G.leagues[G.clubs[me.club].lg];
 return `<h2>Calendario ${E.seasonLabel()}</h2><div class="grid g2"><div class="panel"><h3>Tus resultados</h3>${ml.length?`<div class="scroll"><table><thead><tr><th>Competición</th><th>Rival</th><th class="n">Resultado</th><th class="n">Min</th><th class="n">G/A</th><th class="n">Nota</th></tr></thead><tbody>${ml.slice().reverse().map(m=>{const res=m.gf>m.ga?'W':m.gf<m.ga?'L':'D';return `<tr><td class="small">${esc(m.lbl)}</td><td>${m.home?'':'@ '}${tm(m.opp)}</td><td class="n form"><span class="${res}">${res==='W'?'G':res==='L'?'P':'E'}</span> ${m.gf}-${m.ga}${m.pen?` (pen ${m.pen==='W'?'✓':'✗'})`:''}</td><td class="n">${m.min}'</td><td class="n">${m.g}/${m.a}</td><td class="n"><b>${m.r??'–'}</b></td></tr>`;}).join('')}</tbody></table></div>`:'<p class="mut">Todavía no juegas partidos esta temporada.</p>'}
 <h3 style="margin-top:16px">Tus próximos partidos</h3>${nxt.length?`<table><tbody>${nxt.map(m=>`<tr><td class="small mut">${esc(E.fmtDate(G.tl[m.sl].d))}</td><td>${tm(m.h)}</td><td class="mut">vs</td><td>${tm(m.a)}</td></tr>`).join('')}</tbody></table>`:'<p class="mut">Sin partidos pendientes.</p>'}</div>
 <div class="panel"><h3>Calendario global</h3><p class="small mut" style="margin-top:0">Todas las ligas, copas, torneos continentales y selecciones avanzan juntos, semana a semana.</p><div style="max-height:620px;overflow:auto"><table><tbody>${G.tl.map((t,i)=>{ const done=i<G.slot, cur=i===G.slot; let extra='';
  if(t.t==='L'){ const r=E.lgRound(myLg,t.n); extra = r>=0?`Tu liga: jornada ${r+1}`:'Tu liga descansa'; }
  const wv=E.winAt(i); return `<tr style="${cur?'background:color-mix(in srgb,var(--acc2) 22%,transparent);font-weight:700':''}${done?';opacity:.55':''}"><td class="small">${esc(E.fmtDate(t.d))}</td><td><span class="pill">${icon[t.t]}</span>${wv?` <span class="pill acc">${wv.last?'Cierre de mercado':'Mercado'}</span>`:''}</td><td class="small" style="white-space:normal">${esc(E.slotDesc(t))}${extra?`<div class="mut">${esc(extra)}</div>`:''}</td><td class="small">${done?'✓':cur?'Ahora':''}</td></tr>`; }).join('')}</tbody></table></div></div></div>`;
}
function vRes(){
 const R0=G.resPrev; if(!R0||!R0.list.length) return `<h2>Resultados</h2><div class="panel"><p class="mut">Cuando avances una semana verás aquí todos los resultados del mundo.</p></div>`;
 const groups={}; for(const r of R0.list){ const k=r[0].split(' · ')[0]; (groups[k]=groups[k]||[]).push(r); }
 const me=G.me; const myL=G.clubs[me.club].lg;
 const keys=Object.keys(groups).sort((a,b)=>{ const pa=groups[a].some(r=>r[1]===me.club||r[2]===me.club)?0:1, pb=groups[b].some(r=>r[1]===me.club||r[2]===me.club)?0:1; return pa-pb; });
 const inj=Object.values(G.players).filter(p=>p.inj>0&&p.o>=80).sort((a,b)=>b.o-a.o).slice(0,10);
 const streak=Object.values(G.clubs).filter(c=>c.lg&&G.leagues[c.lg].tier===1&&Math.abs(c.st)>=3).sort((a,b)=>b.st-a.st);
 return `<h2>Resultados</h2><p class="mut" style="margin-top:-6px">${esc(E.fmtDate(R0.d))} · ${esc(R0.desc)} · ${R0.list.length} partidos en el mundo</p>
 <div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr)" id="rg"><div class="grid g2" style="align-content:start">${keys.map(k=>`<div class="panel"><h3 style="font-size:17px">${esc(k)}</h3><table><tbody>${groups[k].map(r=>{ const rv=G.clubs[r[1]]&&E.rival(r[1],r[2]); const mine=r[1]===me.club||r[2]===me.club||r[1]==='NT_'+me.nat||r[2]==='NT_'+me.nat; return `<tr class="${mine?'me':''}"><td style="white-space:normal">${tm(r[1],r[3]>r[4])}</td><td class="n" style="font-variant-numeric:tabular-nums"><b>${r[3]}-${r[4]}</b>${r[5]?'<div class="small mut">pen</div>':''}</td><td style="white-space:normal">${tm(r[2],r[4]>r[3])}${rv?` <span class="pill bad" title="Rivalidad">${esc(rv)}</span>`:''}</td></tr>`; }).join('')}</tbody></table></div>`).join('')}</div>
 <div class="grid" style="align-content:start"><div class="panel"><h3>En racha</h3>${streak.length?streak.slice(0,8).map(c=>`<div class="row small" style="justify-content:space-between">${tm(c.id)}<span class="pill ${c.st>0?'acc':'bad'}">${c.st>0?c.st+' victorias':(-c.st)+' derrotas'}</span></div>`).join(''):'<p class="mut small">Nadie en racha.</p>'}</div>
 <div class="panel"><h3>Bajas importantes</h3>${inj.length?inj.map(p=>`<div class="small">${E.flag(p.nt)} <b>${esc(p.n)}</b> (${p.o}) · ${esc(G.clubs[p.c]?G.clubs[p.c].sh:'')} · ${p.inj} sem.</div>`).join(''):'<p class="mut small">Sin estrellas lesionadas.</p>'}</div>
 <div class="panel"><h3>Rumores</h3>${(G.rumors||[]).length?G.rumors.slice().reverse().map(r=>{const p=G.players[r.p];return p?`<div class="small">${esc(G.clubs[r.b].n)} → <b>${esc(p.n)}</b> <span class="mut">(${esc(G.clubs[p.c]?G.clubs[p.c].sh:'')})</span></div>`:'';}).join(''):'<p class="mut small">Sin rumores por ahora.</p>'}</div></div></div><style>@media(max-width:900px){#rg{grid-template-columns:1fr!important}}</style>`;
}
function leagueTabs(cur, act){
 const top = G.leagues[cur].tier===2 ? G.leagues[cur].parent : cur; const lg=G.leagues[top];
 return `<div class="tabs">${G.lgOrder.map(l=>`<button class="btn sm${l===top?' on':''}" data-act="${act}" data-l="${l}">${E.flag(G.leagues[l].ct)} ${esc(G.leagues[l].n)}</button>`).join('')}</div>
 ${lg.child?`<div class="tabs"><button class="btn sm${cur===top?' on':''}" data-act="${act}" data-l="${top}">Primera división</button><button class="btn sm${cur===lg.child?' on':''}" data-act="${act}" data-l="${lg.child}">${esc(G.leagues[lg.child].n)}</button></div>`:''}`;
}
function tableHTML(t, ids, mine, zones, lg){
 const ord = lg ? E.sortTable(t, lg) : E.sortTable(Object.fromEntries(ids.map(i=>[i,t[i]])));
 const pend = c => lg&&lg.pend ? lg.pend.filter(p=>p.h===c||p.a===c).length : 0;
 const rk = c => { const st=G.clubs[c]?G.clubs[c].st:0; return st>1?`<span class="good">${st}V</span>`:st<-1?`<span class="bad">${-st}D</span>`:'–'; };
 return `<div class="scroll"><table><thead><tr><th>#</th><th>Club</th><th class="n">PJ</th><th class="n">G</th><th class="n">E</th><th class="n">P</th><th class="n">GF</th><th class="n">GC</th><th class="n">DG</th><th class="n">Pts</th>${lg?'<th class="n">Pend.</th><th class="n">Racha</th>':''}<th>Forma</th></tr></thead><tbody>${ord.map((id,i)=>{const r=t[id];const z=zones?zones(i,ord.length,id):'';return `<tr class="${id===mine?'me':''} click" data-act="club" data-c="${id}"><td>${z}${i+1}</td><td>${tm(id)}${r.ded?` <span class="pill bad" title="Sanción">-${r.ded}</span>`:''}${G.clubs[id]&&G.clubs[id].crisis?' <span class="pill bad">crisis</span>':''}</td><td class="n">${r.p}</td><td class="n">${r.w}</td><td class="n">${r.d}</td><td class="n">${r.l}</td><td class="n">${r.gf}</td><td class="n">${r.ga}</td><td class="n">${r.gf-r.ga}</td><td class="n"><b>${r.pts}</b></td>${lg?`<td class="n">${pend(id)||''}</td><td class="n small">${rk(id)}</td>`:''}<td class="form">${r.f.map(x=>`<span class="${x}">${x==='W'?'G':x==='L'?'P':'E'}</span>`).join('')}</td></tr>`;}).join('')}</tbody></table></div>`;
}
function vTables(){
 const lid = U.lg || G.clubs[G.me.club].lg; const lg=G.leagues[lid]; const tier2=lg.tier===2;
 const ucl={}, uel={}; if(!tier2) for(const k in CONT){ const q=CONT[k].q[lid]; if(q) (k==='UCL'||k==='LIB'||k==='CCC'?ucl:uel)[k]=q; }
 const nU=Object.values(ucl)[0]||0, nE=Object.values(uel)[0]||0; const rel=lg.rel||0;
 const zone=(i,n)=> tier2 ? (i<rel?'<span class="pill acc" style="margin-right:4px" title="Ascenso">↑</span>':i>=n-2?'<span class="pill bad" style="margin-right:4px" title="Zona baja">↓</span>':'')
  : i===0&&lg.decided?'<span class="pill gold" style="margin-right:4px" title="Campeón">★</span>' : i<nU?'<span class="pill acc" style="margin-right:4px" title="Principal copa continental">C</span>':i<nU+nE?'<span class="pill gold" style="margin-right:4px" title="Segunda copa continental">S</span>':i>=n-rel&&rel?'<span class="pill bad" style="margin-right:4px" title="Descenso">↓</span>':'';
 const ts=E.topScorers(lid,12);
 const played=lg.res.map((r,i)=>r&&r.length?i:-1).filter(i=>i>=0); const rd = U.rd!=null && lg.res[U.rd] ? U.rd : played[played.length-1];
 return `<h2>Clasificaciones</h2>${leagueTabs(lid,'lgTab')}<div class="grid" style="grid-template-columns:minmax(0,2fr) minmax(0,1fr)" id="tg"><div class="grid" style="align-content:start"><div class="panel"><h3>${esc(lg.n)} ${E.seasonLabel()} ${lg.decided?'<span class="pill gold">Campeón definido</span>':''}</h3>${tableHTML(lg.table, lg.clubs, G.me.club, zone, lg)}
 <p class="small mut">${tier2?`↑ asciende directo (${rel}) · ↓ zona baja`:`C: ${esc(Object.keys(ucl).map(k=>CONT[k].n).join(', ')||'—')} · S: ${esc(Object.keys(uel).map(k=>CONT[k].n).join(', ')||'—')}${rel?` · ↓ descenso (${rel})`:''}`}. Desempate: puntos, enfrentamiento directo, diferencia de gol y goles a favor.</p></div>
 ${rd!=null?`<div class="panel"><h3>Jornada ${rd+1} <span class="row"><button class="btn sm" data-act="rd" data-r="${Math.max(0,rd-1)}" ${rd<=0?'disabled':''}>‹</button><button class="btn sm" data-act="rd" data-r="${rd+1}" ${!lg.res[rd+1]?'disabled':''}>›</button></span></h3><table><tbody>${lg.res[rd].map(r=>`<tr class="${r[0]===G.me.club||r[1]===G.me.club?'me':''}"><td style="white-space:normal">${tm(r[0],r[2]>r[3])}</td><td class="n"><b>${r[2]}-${r[3]}</b></td><td style="white-space:normal">${tm(r[1],r[3]>r[2])}${E.rival(r[0],r[1])?` <span class="pill bad">${esc(E.rival(r[0],r[1]))}</span>`:''}</td></tr>`).join('')}</tbody></table></div>`:''}</div>
 <div class="panel"><h3>Goleadores</h3>${ts.length?`<table><tbody>${ts.map((p,i)=>`<tr class="${p.me?'me':''}"><td>${i+1}</td><td>${E.flag(p.nt)} ${esc(p.n)}<div class="small mut">${esc(G.clubs[p.c]?G.clubs[p.c].n:'')}</div></td><td class="n"><b>${p.s.lg}</b></td></tr>`).join('')}</tbody></table>`:'<p class="mut">Aún no hay goles.</p>'}
 ${(G.hist.leagues[lid]||[]).length?`<h3 style="margin-top:16px">Campeones</h3>${G.hist.leagues[lid].slice().reverse().map(h=>`<div class="small">${E.seasonLabel(h.s)}: ${tm(h.ch,true)}</div>`).join('')}`:''}</div></div><style>@media(max-width:900px){#tg{grid-template-columns:1fr!important}}</style>`;
}
function compList(){
 const me=G.me; const out=[];
 const myLg=G.clubs[me.club].lg;
 if(G.comps.TOUR) out.push('TOUR');
 for(const k in CONT) out.push(k);
 out.push('CUP_'+myLg); for(const l of G.lgOrder) if(l!==myLg) out.push('CUP_'+l);
 return out;
}
function compShort(k){ const c=G.comps[k]; if(!c) return k; return k.startsWith('CUP_')? `${E.flag(G.leagues[c.lg].ct)} ${c.n}` : c.n; }
function vComps(){
 const list=compList(); const me=G.me;
 let k=U.comp; if(!k||!G.comps[k]){ k = Object.keys(CONT).find(x=>G.comps[x]&&G.comps[x].teams.includes(me.club)) || 'CUP_'+G.clubs[me.club].lg; if(!G.comps[k]) k=Object.keys(G.comps).find(x=>G.comps[x].teams.includes(me.club))||Object.keys(G.comps)[0]; }
 const c=G.comps[k];
 const mine = c.teams.includes(me.club)||c.teams.includes('NT_'+me.nat);
 let html=`<h2>Competiciones</h2><div class="tabs">${list.map(x=>`<button class="btn sm${x===k?' on':''}" data-act="compTab" data-c="${x}">${esc(compShort(x))}</button>`).join('')}</div>
 <div class="panel"><h3>${esc(c.n)} ${mine?'<span class="pill acc">Participas</span>':''} ${c.winner?`<span class="pill gold">Campeón: ${esc(E.teamName(c.winner))}</span>`:''}</h3>`;
 if(c.g){ html+=`<div class="grid g4" style="margin-bottom:16px">${c.g.list.map((grp,gi)=>{ const ord=E.sortTable(Object.fromEntries(grp.map(t=>[t,c.g.table[t]]))); return `<div><b class="small">Grupo ${String.fromCharCode(65+gi)}</b><table><tbody>${ord.map((t,i)=>{const r=c.g.table[t];return `<tr class="${t===me.club||t==='NT_'+me.nat?'me':''}"><td>${i+1}</td><td style="white-space:normal">${tm(t)}</td><td class="n">${r.p}</td><td class="n"><b>${r.pts}</b></td></tr>`;}).join('')}</tbody></table></div>`; }).join('')}</div>`; }
 if(c.ko && c.ko.rounds.length){
  html+=`<div class="bracket">${c.ko.rounds.map((rd,ri2)=>`<div><b class="small">${E.koName(c,ri2)}</b>${rd.map(t=>`<div class="tie"><div class="${t.w===t.a?'w':''}"><span>${esc(E.teamName(t.a))}</span><span>${t.gh??''}</span></div><div class="${t.w===t.b?'w':''}"><span>${esc(E.teamName(t.b))}</span><span>${t.ga??''}</span></div>${t.pen?'<div class="small mut">Definido por penales</div>':''}</div>`).join('')}</div>`).join('')}</div>`;
  if(c.ko.byes.length && c.ko.rounds.length===1) html+=`<p class="small mut">Pasan directo a la siguiente ronda: ${esc(c.ko.byes.map(E.teamName).join(', '))}</p>`;
 } else if(c.g) html+=`<p class="small mut">Las eliminatorias se arman al terminar la fase de grupos.</p>`;
 html+='</div>';
 const hist = k.startsWith('CUP_')?G.hist.cups[c.lg]:k==='TOUR'?null:G.hist.conts[k];
 if(hist&&hist.length) html+=`<div class="panel" style="margin-top:14px"><h3>Historial</h3>${hist.slice().reverse().map(h=>`<div class="small">${E.seasonLabel(h.s)}: <b>${esc(E.teamName(h.w))}</b> <span class="mut">(final vs ${esc(E.teamName(h.r))})</span></div>`).join('')}</div>`;
 return html;
}
function squadTable(cid, showMe=true){
 const order={G:0,D:1,M:2,A:3};
 const sq=[...G.clubs[cid].sq].map(id=>G.players[id]).sort((a,b)=>order[GRP[a.p]]-order[GRP[b.p]]||b.o-a.o);
 return `<div class="scroll"><table><thead><tr><th>Pos</th><th>Jugador</th><th class="n">Edad</th><th class="n">Media</th><th class="n">Valor</th><th class="n">PJ</th><th class="n">Goles</th><th class="n">Asist</th></tr></thead><tbody>${sq.map(p=>`<tr class="${p.me&&showMe?'me':''} click" data-act="player" data-p="${p.id}"><td><span class="pill">${p.p}</span></td><td>${(window.FOTOS?FOTOS.html(p,26,"border-radius:50%;vertical-align:middle;margin-right:6px"):"")}${E.flag(p.nt)} ${esc(p.n)}${p.rl?'':' <span class="small mut" title="Jugador generado">·</span>'}</td><td class="n">${p.a}</td><td class="n"><b>${p.o}</b></td><td class="n">${E.money(E.value(p.o,p.a,p.pt))}</td><td class="n">${p.s.ap}</td><td class="n">${p.s.g}</td><td class="n">${p.s.a}</td></tr>`).join('')}</tbody></table></div>`;
}
function vSquad(){
 const c=G.clubs[G.me.club]; const st=E.buildXI(c.id).str;
 return `<h2>${esc(c.n)}</h2><div class="kpi" style="margin-bottom:14px"><div><b>${c.rep}</b><span>Reputación</span></div><div><b>${st.toFixed(1)}</b><span>Media del 11 titular</span></div><div><b>${c.sq.length}</b><span>Jugadores</span></div><div><b>${E.roleAt(c.id)}</b><span>Tu rol</span></div><div><b>${E.myRank()+1}º</b><span>Tu lugar en tu línea</span></div></div>
 <div class="panel">${squadTable(c.id)}<p class="small mut">Los jugadores marcados con · son generados para completar la plantilla.</p></div>`;
}
function vMarket(){
 const me=G.me,p=E.myP(),c=G.clubs[me.club],ct=me.contract,ag=E.agent(),wi=E.winInfo();
 const open=E.openOffers(), closed=me.inbox.filter(o=>o.st!=='open').slice().reverse().slice(0,12);
 const stName={signed:'Firmada',rej:'Rechazada',exp:'Expirada',dead:'Fichaje frustrado'};
 const fsP=o=> o.type!=='transfer'?'': o.fs==='ok'?`<span class="pill acc">Acuerdo entre clubes: ${E.money(o.bid)}</span>`: o.fs==='clause'?`<span class="pill gold">Pagan tu cláusula</span>`: o.fs==='never'?'<span class="pill bad">Tu club no te vende</span>':`<span class="pill bad">Tu club la rechazó · pide ${E.money(o.ask)}</span>`;
 const ints=Object.entries(me.int).sort((a,b)=>b[1]-a[1]);
 const wo=Object.values(G.players).filter(x=>x.wo&&x.c&&G.clubs[x.c]).sort((a,b)=>b.o-a.o).slice(0,8);
 const log=(G.trlog||[]).filter(t=>t.fee>0||t.o>=76||t.me).slice(0,40);
 const top=(G.trlog||[]).filter(t=>t.s===G.season&&t.fee).sort((a,b)=>b.fee-a.fee).slice(0,8);
 const b=ct.bon||{g:0,a:0,ap:0,t:0};
 const cn=id=>G.clubs[id]?esc(G.clubs[id].n):'?';
 return `<h2>Contrato y mercado</h2>
 <div class="grid g3" style="margin-bottom:14px">
 <div class="panel"><h3>${esc(wi.name)} ${wi.isOpen?'<span class="pill acc">Abierto</span>':'<span class="pill">Cerrado</span>'}</h3><p class="small" style="margin:0">${wi.isOpen?`Cierra el ${esc(E.fmtDate(wi.closeDate))} · ${wi.weeks===0?'<b>hoy es el último día</b>':wi.weeks+' '+(wi.weeks===1?'semana':'semanas')}`:`Se abre ${wi.openDate?'el '+esc(E.fmtDate(wi.openDate)):'al comienzo de la próxima temporada'}`}.</p><p class="small mut">Precontratos desde enero si te queda una temporada. Renovaciones y fichajes de agentes libres en cualquier momento.</p></div>
 <div class="panel"><h3>Tu agente</h3><b>${esc(ag.n)}</b> <span class="pill">Nivel ${ag.lvl}</span> <span class="pill">Comisión ${Math.round(ag.com*100)}%</span><p class="small mut">Uno mejor trae más ofertas, negocia mejores límites y te da más información en la mesa.</p><label for="agSel" class="small">Cambiar de agente</label><select id="agSel" data-chg="agent">${E.AGENTS.map((a,i)=>`<option value="${i}"${i===me.agent.i?' selected':''}${me.fame<a[3]?' disabled':''}>${esc(a[0])} · nivel ${a[1]} · ${Math.round(a[2]*100)}%${me.fame<a[3]?` (pide fama ${a[3]})`:''}</option>`).join('')}</select></div>
 <div class="panel"><h3>Acciones</h3><div class="grid" style="gap:8px"><button class="btn" data-act="renew">Pedir renovación</button><button class="btn ${me.transferReq?'warn':''}" data-act="treq">${me.transferReq?'Traspaso solicitado ✓':'Pedir que me traspasen'}</button><button class="btn" data-act="buyoutAsk">Comprar mi libertad · ${E.money(E.buyoutCost())}</button></div></div></div>
 <div class="panel" style="margin-bottom:14px"><h3>Bandeja de ofertas <span class="pill ${open.length?'gold':''}">${open.length} ${open.length===1?'abierta':'abiertas'}</span></h3>
 ${open.length?open.map(o=>{ const oc=G.clubs[o.cid]; return `<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:10px 0"><div class="row">${badge(o.cid,true)}<div><b>${esc(oc.n)}</b> <span class="pill ${o.type==='renew'?'acc':o.type.startsWith('loan')?'gold':''}">${E.OFFER_NAME[o.type]}</span>${o.lm?' <span class="pill bad">Último minuto</span>':''} ${fsP(o)}<div class="small mut">${esc(oc.lg?G.leagues[oc.lg].n:'')} · Rep. ${oc.rep} · Rol: ${o.role} · ${E.money(o.terms.wage)}/sem · ${o.terms.years} ${o.terms.years===1?'temporada':'temporadas'} · ${o.exp-G.slot<=0?'expira hoy':'expira en '+(o.exp-G.slot)+' sem.'}${o.ok?' · <b class="good">condiciones aceptadas</b>':''}</div></div></div><div class="row"><button class="btn pri sm" data-act="neg" data-i="${o.id}">${o.type.startsWith('loan')?'Ver cesión':'Negociar'}</button><button class="btn sm ghost" data-act="negReject" data-i="${o.id}">Rechazar</button></div></div>`; }).join(''):'<p class="mut">No tienes ofertas abiertas. Rinde bien, gana fama, cambia de agente o pide un traspaso para atraer interés.</p>'}
 ${closed.length?`<details style="margin-top:10px"><summary class="small">Historial de ofertas</summary>${closed.map(o=>`<div class="small">${cn(o.cid)} · ${E.OFFER_NAME[o.type]} · <b>${stName[o.st]||o.st}</b></div>`).join('')}</details>`:''}</div>
 <div class="grid g2" style="margin-bottom:14px"><div class="panel"><h3>Tu contrato con ${esc(c.n)}</h3><div class="kpi"><div><b>${E.money(ct.wage)}</b><span>Sueldo semanal</span></div><div><b>${ct.years}</b><span>Temporadas restantes</span></div><div><b>${E.money(ct.clause)}</b><span>Cláusula de rescisión</span></div><div><b>${E.money(E.value(p.o,p.a,me.pot))}</b><span>Valor de mercado</span></div></div>
 <table style="margin-top:10px"><tbody><tr><td>Bono por gol</td><td class="n">${E.money(b.g)}</td><td>Bono por asistencia</td><td class="n">${E.money(b.a)}</td></tr><tr><td>Bono por partido</td><td class="n">${E.money(b.ap)}</td><td>Bono por título</td><td class="n">${E.money(b.t)}</td></tr><tr><td>% de futura venta</td><td class="n">${ct.sell||0}%</td><td>Prima de fichaje cobrada</td><td class="n">${E.money(ct.sign||0)}</td></tr></tbody></table>
 <p class="small" style="margin-bottom:0">Rendimiento: ${esc(E.PERF[ct.perf||'none'][0])} · Bonos cobrados esta temporada: <b>${E.money(me.s.bonus||0)}</b></p>
 ${me.loanFrom?`<p class="small">Estás cedido por <b>${cn(me.loanFrom)}</b>${me.loan&&me.loan.opt?` · ${me.loan.obl?`obligación de compra si juegas ${me.loan.cond} partidos`:'opción de compra'} por ${E.money(me.loan.opt)}`:''}.</p>`:''}
 ${me.pre?`<p class="small good">Precontrato firmado con <b>${cn(me.pre.cid)}</b>: te unirás al terminar la temporada.</p>`:''}
 ${me.so&&G.clubs[me.so.c]?`<p class="small mut">${cn(me.so.c)} tiene un ${me.so.pct}% de tu próxima venta.</p>`:''}</div>
 <div class="panel"><h3>Clubes interesados en ti</h3>${ints.length?`<table><tbody>${ints.map(([cid,v])=>`<tr><td>${tm(cid)}</td><td style="width:35%">${pct(v)}</td><td class="n small">${Math.round(v)}</td><td><button class="btn sm ghost" data-act="veto" data-c="${cid}">${me.veto.includes(cid)?'Vetado ✕':'Vetar'}</button></td></tr>`).join('')}</tbody></table>`:'<p class="mut">Todavía ningún club te sigue.</p>'}
 <div class="row" style="margin-top:10px"><button class="btn sm" data-act="vetoRivals">Vetar a los rivales de mi club</button></div>${me.veto.length?`<p class="small">Vetados (no te harán ofertas): ${me.veto.map(v=>`<button class="btn sm ghost" data-act="veto" data-c="${v}">${cn(v)} ✕</button>`).join(' ')}</p>`:''}</div></div>
 <div class="grid" style="grid-template-columns:minmax(0,1.6fr) minmax(0,1fr)" id="mg"><div class="panel"><h3>Mercado mundial</h3>${log.length?`<div class="scroll" style="max-height:520px;overflow:auto"><table><thead><tr><th>Fecha</th><th>Jugador</th><th>De</th><th>A</th><th class="n">Monto</th><th>Tipo</th></tr></thead><tbody>${log.map(t=>`<tr class="${t.me?'me':''}"><td class="small mut">${esc(E.fmtDate(t.d))}</td><td>${esc(t.n)} <span class="small mut">${t.o||''}</span></td><td>${G.clubs[t.f]?tm(t.f):'?'}</td><td>${G.clubs[t.t]?tm(t.t):'?'}</td><td class="n">${t.fee?E.money(t.fee):'Libre'}</td><td><span class="pill">${esc(t.ty)}</span></td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">El mercado mundial se mueve cuando se abre la ventana de fichajes.</p>'}</div>
 <div class="grid" style="align-content:start"><div class="panel"><h3>Fichajes más caros de la temporada</h3>${top.length?top.map((t,i)=>`<div class="small">${i+1}. <b>${esc(t.n)}</b> → ${cn(t.t)} · ${E.money(t.fee)}</div>`).join(''):'<p class="small mut">Sin traspasos todavía.</p>'}</div>
 <div class="panel"><h3>Piden salir</h3>${wo.length?wo.map(x=>`<div class="small">${E.flag(x.nt)} <b>${esc(x.n)}</b> (${x.o}) · ${cn(x.c)}</div>`).join(''):'<p class="small mut">Ningún jugador pidió salir.</p>'}</div>
 <div class="panel"><h3>Trayectoria</h3>${me.seasons.length?me.seasons.slice().reverse().map(x=>`<div class="small">${E.seasonLabel(x.s)} · ${cn(x.club)}${x.loan?' (cedido)':''} · ${x.ap} PJ, ${x.g} G</div>`).join(''):`<p class="small mut">Primera temporada en ${esc(c.n)}.</p>`}</div></div></div><style>@media(max-width:900px){#mg{grid-template-columns:1fr!important}}</style>`;
}
function openNeg(id,msg,cls){
 const o=E.offer(id); if(!o) return; const me=G.me, c=G.clubs[o.cid], t=o.terms, st=o.last||{}, ag=E.agent();
 const loan=o.type.startsWith('loan');
 const mark=k=> ag.lvl>=3&&st[k]?`<span class="pill ${st[k]==='over'?'bad':st[k]==='lim'?'gold':'acc'}">${st[k]==='over'?'excesivo':st[k]==='lim'?'al límite':'aceptable'}</span>`:'';
 const fsTxt=o.type!=='transfer'?'': o.fs==='ok'?`<span class="pill acc">Acuerdo entre clubes: ${E.money(o.bid)}</span>`: o.fs==='clause'?`<span class="pill gold">Pagan tu cláusula: ${E.money(o.bid)}</span>`: o.fs==='never'?'<span class="pill bad">Tu club se niega a venderte</span>':`<span class="pill bad">Tu club rechazó ${E.money(o.bid)} · pide ${E.money(o.ask)}</span>`;
 const num=(i,v,step)=>`<input type="number" id="${i}" value="${v}" min="0" step="${step}" style="min-height:38px;max-width:170px">`;
 const row=(l,cv,inp,k)=>`<tr><td>${l}</td><td class="n">${cv}</td><td>${inp}</td><td>${mark(k)}</td></tr>`;
 const blocked = o.type==='transfer'&&o.fs!=='ok'&&o.fs!=='clause';
 const body = loan ? `<p>Mantienes tu contrato actual (${E.money(me.contract.wage)}/sem) y vuelves a tu club al final de la temporada${o.opt?(o.type==='loanObl'?`, salvo que juegues ${o.cond} partidos: entonces ${esc(c.n)} estará obligado a comprarte por ${E.money(o.opt)}`:`, salvo que ${esc(c.n)} ejecute su opción de compra de ${E.money(o.opt)} si rindes bien`):''}.</p><p>Rol esperado: <b>${o.role}</b></p>`
 : `<div class="scroll"><table><thead><tr><th>Concepto</th><th class="n">Propuesta del club</th><th>Tu demanda</th><th></th></tr></thead><tbody>
 ${row('Sueldo semanal',E.money(t.wage),num('ng_w',t.wage,500),'wage')}
 ${row('Duración',t.years+' temp.',`<select id="ng_y" style="min-height:38px;max-width:120px">${[1,2,3,4,5].map(y=>`<option value="${y}"${y===t.years?' selected':''}>${y}</option>`).join('')}</select>`,'years')}
 ${row(o.type==='renew'?'Prima de renovación':'Prima de fichaje',E.money(t.sign),num('ng_s',t.sign,10000),'sign')}
 ${row('Cláusula de rescisión',E.money(t.clause),num('ng_c',t.clause,1000000),'clause')}
 ${row('Bono por gol',E.money(t.bon.g),num('ng_bg',t.bon.g,100),'g')}
 ${row('Bono por asistencia',E.money(t.bon.a),num('ng_ba',t.bon.a,100),'a')}
 ${row('Bono por partido jugado',E.money(t.bon.ap),num('ng_bp',t.bon.ap,100),'ap')}
 ${row('Bono por título',E.money(t.bon.t),num('ng_bt',t.bon.t,1000),'t')}
 ${row('% de una futura venta',t.sell+'%',num('ng_sell',t.sell,1),'sell')}
 ${row('Cláusula de rendimiento',esc(E.PERF[t.perf][0]),`<select id="ng_p" style="min-height:38px">${Object.entries(E.PERF).map(([k,v])=>`<option value="${k}"${k===t.perf?' selected':''}>${esc(v[0])}</option>`).join('')}</select>`,'perf')}
 </tbody></table></div>`;
 modal(`<div class="row">${badge(o.cid,true)}<div><h2 style="margin:0">${esc(c.n)}</h2><span class="small mut">${E.OFFER_NAME[o.type]} · ${esc(c.lg?G.leagues[c.lg].n:'')} · Rol esperado: ${o.role} · Paciencia del club: ${o.pat}</span><div style="margin-top:4px">${fsTxt}</div></div></div>
 ${msg?`<p class="${cls||''}" style="font-weight:700">${esc(msg)}</p>`:''}
 <p class="small mut">🤝 ${esc(ag.n)}: ${esc(E.agentTip(o))} Tu agente se queda con el ${Math.round(ag.com*100)}% de sueldo, bonos y primas.</p>${body}
 <div class="row" style="margin-top:14px">${loan?`<button class="btn pri" data-act="negSign" data-i="${o.id}">Aceptar la cesión</button>`:`<button class="btn pri" data-act="negSend" data-i="${o.id}"${blocked?' disabled':''}>Enviar mi propuesta</button><button class="btn" data-act="negSign" data-i="${o.id}"${blocked?' disabled':''}>Firmar ${o.ok?'lo acordado':'la propuesta del club'}</button>`}${o.fs==='no'?`<button class="btn warn" data-act="negExit" data-i="${o.id}">Exigir que me vendan</button>`:''}<button class="btn ghost" data-act="negReject" data-i="${o.id}">Rechazar oferta</button><button class="btn ghost" data-act="closeRender">Cerrar</button></div>`, true);
}
function vNat(){
 const me=G.me, n=E.nat(me.nat); const called=E.isCalled(); const sq=E.natSquad(me.nat);
 const rank=E.natRank()+1;
 const tc=G.comps.TOUR;
 return `<h2>${n[1]} Selección de ${esc(n[0])}</h2><div class="kpi" style="margin-bottom:14px"><div><b>${called?'Convocado':'No convocado'}</b><span>Estado</span></div><div><b>${rank}º</b><span>Tu lugar en tu línea</span></div><div><b>${me.car.caps}</b><span>Partidos internacionales</span></div><div><b>${me.car.ig}</b><span>Goles con la selección</span></div><div><b>${n[3]}</b><span>Nivel de la selección</span></div></div>
 ${tc?`<div class="panel" style="margin-bottom:14px"><b>${esc(tc.n)}</b> se juega al final de esta temporada. ${tc.teams.includes('NT_'+me.nat)?'<span class="good">Tu selección está clasificada.</span>':'<span class="bad">Tu selección no está entre los participantes.</span>'}</div>`:`<p class="mut">Próximo torneo de selecciones: ${(G.season+2)%4===2?'Copa Mundial '+(G.season+2):'torneo continental '+(G.season+2)}, al final de la próxima temporada.</p>`}
 <div class="panel"><h3>Lista actual (los mejores de tu país en el juego)</h3><div class="grid g4">${['G','D','M','A'].map(g=>`<div><b class="small">${{G:'Porteros',D:'Defensas',M:'Mediocampistas',A:'Delanteros'}[g]}</b>${sq[g].map(id=>{const p=G.players[id];return `<div class="small" style="${p.me?'font-weight:800;color:var(--acc)':''}">${p.o} · ${esc(p.n)} <span class="mut">${esc(G.clubs[p.c]?G.clubs[p.c].sh:'')}</span></div>`;}).join('')}</div>`).join('')}</div><p class="small mut">Entras en la lista si estás entre los mejores de tu línea (3 porteros, 8 defensas, 8 medios y 7 delanteros).</p></div>
 ${G.hist.intl.length?`<div class="panel" style="margin-top:14px"><h3>Torneos de selecciones</h3>${G.hist.intl.slice().reverse().map(h=>`<div class="small">${esc(h.n)}: <b>${esc(E.teamName(h.w))}</b> <span class="mut">(final vs ${esc(E.teamName(h.r))})</span></div>`).join('')}</div>`:''}`;
}
function vStats(){
 const me=G.me; const c=me.car;
 const big=me.awards.filter(a=>!a.minor);
 return `<h2>Carrera y premios</h2><div class="kpi" style="margin-bottom:14px"><div><b>${c.ap}</b><span>Partidos</span></div><div><b>${c.g}</b><span>Goles</span></div><div><b>${c.a}</b><span>Asistencias</span></div><div><b>${c.motm}</b><span>Jugador del partido</span></div><div><b>${me.trophies.length}</b><span>Títulos</span></div><div><b>${big.length}</b><span>Premios individuales</span></div></div>
 <div class="grid g2"><div class="panel"><h3>Títulos</h3>${me.trophies.length?me.trophies.slice().reverse().map(t=>`<div class="trophy"><span class="gold cond" style="font-size:22px">★</span><div><b>${esc(t.n)}</b><div class="small mut">${E.seasonLabel(t.s)}</div></div></div>`).join(''):'<p class="mut">Todavía sin títulos. ¡A por el primero!</p>'}</div>
 <div class="panel"><h3>Premios individuales</h3>${me.awards.length?me.awards.slice().reverse().map(t=>`<div class="trophy"><span class="${t.minor?'mut':'gold'} cond" style="font-size:22px">●</span><div><b>${esc(t.n)}</b><div class="small mut">${E.seasonLabel(t.s)}</div></div></div>`).join(''):'<p class="mut">Sin premios por ahora.</p>'}</div></div>
 <div class="panel" style="margin-top:14px"><h3>Temporada a temporada</h3>${me.seasons.length?`<div class="scroll"><table><thead><tr><th>Temporada</th><th>Club</th><th class="n">PJ</th><th class="n">Tit.</th><th class="n">Goles</th><th class="n">Asist.</th><th class="n">Nota</th><th class="n">MVP</th><th class="n">Media</th><th class="n">Pos. liga</th><th class="n">Valor</th></tr></thead><tbody>${me.seasons.map(s=>`<tr><td>${E.seasonLabel(s.s)}</td><td>${tm(s.club)}</td><td class="n">${s.ap}</td><td class="n">${s.st}</td><td class="n">${s.g}</td><td class="n">${s.a}</td><td class="n">${s.avg}</td><td class="n">${s.motm}</td><td class="n">${s.o}</td><td class="n">${s.pos??'–'}</td><td class="n">${E.money(s.val)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="mut">Tu primera temporada aparecerá aquí al terminar.</p>'}</div>
 ${G.hist.awards.length?`<div class="panel" style="margin-top:14px"><h3>Historial del Balón de Oro</h3><table><thead><tr><th>Temporada</th><th>Ganador</th><th>2º</th><th>Bota de Oro</th></tr></thead><tbody>${G.hist.awards.slice().reverse().map(a=>`<tr><td>${E.seasonLabel(a.s)}</td><td><b>${esc(a.bdo[0]?a.bdo[0][0]:'')}</b></td><td>${esc(a.bdo[1]?a.bdo[1][0]:'')}</td><td>${a.boot?esc(a.boot[0])+' ('+a.boot[1]+')':''}</td></tr>`).join('')}</tbody></table></div>`:''}`;
}
function vLife(){
 const me=G.me;
 return `<h2>Vida y fama</h2><div class="kpi" style="margin-bottom:14px"><div><b>${E.money(me.money)}</b><span>Dinero</span></div><div><b>${fmt(me.fol)}</b><span>Seguidores</span></div><div><b>${me.fame}/100</b><span>Fama</span></div><div><b>${me.owned.length}</b><span>Posesiones</span></div></div>
 <div class="panel" style="margin-bottom:14px"><b>Fama</b>${pct(me.fame)}<p class="small mut">La fama sube con goles, buenas notas, clubes grandes y la selección. Atrae patrocinadores y mejores ofertas.</p></div>
 <h3>Tienda</h3><div class="shop">${E.SHOP.map(s=>{const own=me.owned.includes(s[0]);return `<div class="it"><div class="ic">${s[1]}</div><b>${esc(s[2])}</b><span class="mut small">${E.money(s[3])} · +${s[4]} moral</span><button class="btn sm ${own?'':'pri'}" data-act="buy" data-k="${s[0]}" ${own||me.money<s[3]?'disabled':''}>${own?'En tu poder':'Comprar'}</button></div>`;}).join('')}</div>`;
}
function vNews(){
 const F=[['all','Todas'],['me','Mi carrera'],['res','Resultados'],['tr','Fichajes'],['rum','Rumores'],['club','Clubes'],['inj','Lesiones'],['rec','Récords']];
 const f=U.nf||'all'; const list=G.news.filter(n=>f==='all'||n.c===f||(f==='me'&&n.m));
 return `<h2>Noticias</h2><div class="tabs">${F.map(([k,l])=>`<button class="btn sm${f===k?' on':''}" data-act="nf" data-k="${k}">${l}</button>`).join('')}</div><div class="panel">${list.slice(0,250).map(n=>`<p style="margin:8px 0" class="${n.m?'':''}"><span class="small mut">${n.d?esc(E.fmtDate(n.d)):E.seasonLabel(n.s)} · </span>${esc(n.t)}</p>`).join('')||'<p class="mut">Sin noticias en esta categoría.</p>'}</div>`;
}
function vWorld(){
 const lid=U.wlg||G.clubs[G.me.club].lg; const lg=G.leagues[lid];
 let res='';
 if(U.search.length>=3){ const q=U.search.toLowerCase(); const found=Object.values(G.players).filter(p=>p.n.toLowerCase().includes(q)).sort((a,b)=>b.o-a.o).slice(0,30);
  res=`<div class="panel" style="margin-bottom:14px"><h3>Resultados (${found.length})</h3>${found.length?`<table><tbody>${found.map(p=>`<tr class="click" data-act="player" data-p="${p.id}"><td><span class="pill">${p.p}</span></td><td>${E.flag(p.nt)} ${esc(p.n)}</td><td class="n">${p.a}</td><td class="n"><b>${p.o}</b></td><td>${p.c?tm(p.c):'<span class="mut">Libre</span>'}</td></tr>`).join('')}</tbody></table>`:'<p class="mut">Nadie con ese nombre.</p>'}</div>`; }
 const clubs=Object.values(G.clubs).filter(c=>c.lg);
 const power=clubs.map(c=>[c,E.buildXI(c.id).str]).sort((a,b)=>b[1]-a[1]).slice(0,20);
 const crisis=clubs.filter(c=>c.crisis), boom=clubs.filter(c=>c.boom>0), hot=clubs.filter(c=>c.sec<25&&G.leagues[c.lg].tier===1).sort((a,b)=>a.sec-b.sec).slice(0,8);
 const risers=clubs.filter(c=>c.rep-c.rep0>=2).sort((a,b)=>(b.rep-b.rep0)-(a.rep-a.rep0)).slice(0,6), fallers=clubs.filter(c=>c.rep0-c.rep>=2).sort((a,b)=>(b.rep0-b.rep)-(a.rep0-a.rep)).slice(0,6);
 const best=Object.values(G.players).sort((a,b)=>b.o-a.o).slice(0,15);
 return `<h2>Mundo y clubes</h2><div class="row" style="margin-bottom:14px"><input type="text" id="srch" placeholder="Buscar jugador (mín. 3 letras)" value="${esc(U.search)}" style="max-width:360px"><button class="btn" data-act="doSearch">Buscar</button></div>${res}
 <div class="grid g4" style="margin-bottom:14px"><div class="panel"><h3>En crisis</h3>${crisis.map(c=>`<div class="small click" data-act="club" data-c="${c.id}">${tm(c.id)} <span class="bad">${E.money(c.money)}</span></div>`).join('')||'<p class="small mut">Ningún club en crisis.</p>'}</div>
 <div class="panel"><h3>Nuevos ricos</h3>${boom.map(c=>`<div class="small click" data-act="club" data-c="${c.id}">${tm(c.id)} <span class="good">${E.money(c.money)}</span></div>`).join('')||'<p class="small mut">Sin inversores nuevos.</p>'}</div>
 <div class="panel"><h3>DT en la cuerda floja</h3>${hot.map(c=>`<div class="small click" data-act="club" data-c="${c.id}">${tm(c.id)}<div class="mut">${esc(c.mgr.n)} · ${Math.round(c.sec)}%</div></div>`).join('')||'<p class="small mut">Todos los DT están tranquilos.</p>'}</div>
 <div class="panel"><h3>Cambios de poder <span class="small mut">vs. temporada pasada</span></h3>${risers.map(c=>`<div class="small">${tm(c.id)} <span class="good">▲ ${c.rep-c.rep0}</span></div>`).join('')}${fallers.map(c=>`<div class="small">${tm(c.id)} <span class="bad">▼ ${c.rep0-c.rep}</span></div>`).join('')||(risers.length?'':'<p class="small mut">Se verán al cerrar la primera temporada.</p>')}</div></div>
 <div class="grid" style="grid-template-columns:minmax(0,1.4fr) minmax(0,1fr)" id="wg"><div class="grid" style="align-content:start"><div>${leagueTabs(lid,'wlgTab')}</div><div class="panel"><h3>Clubes de ${esc(lg.n)}</h3><div class="scroll"><table><thead><tr><th>Club</th><th class="n">Rep.</th><th class="n">Media XI</th><th>DT</th><th class="n">Caja</th></tr></thead><tbody>${lg.clubs.map(id=>G.clubs[id]).sort((a,b)=>b.rep-a.rep).map(c=>`<tr class="click" data-act="club" data-c="${c.id}"><td>${tm(c.id)}</td><td class="n">${c.rep}</td><td class="n">${E.buildXI(c.id).str.toFixed(1)}</td><td class="small">${esc(c.mgr.n)}</td><td class="n ${c.money<0?'bad':''}">${E.money(c.money)}</td></tr>`).join('')}</tbody></table></div></div></div>
 <div class="grid" style="align-content:start"><div class="panel"><h3>Ranking de poder</h3><table><tbody>${power.map(([c,st],i)=>`<tr class="click" data-act="club" data-c="${c.id}"><td>${i+1}</td><td>${tm(c.id)}</td><td class="n"><b>${st.toFixed(1)}</b></td><td class="n small ${c.rep>c.rep0?'good':c.rep<c.rep0?'bad':'mut'}">${c.rep>c.rep0?'▲':c.rep<c.rep0?'▼':'='}</td></tr>`).join('')}</tbody></table></div>
 <div class="panel"><h3>Los mejores jugadores</h3><table><tbody>${best.map((p,i)=>`<tr class="click ${p.me?'me':''}" data-act="player" data-p="${p.id}"><td>${i+1}</td><td>${E.flag(p.nt)} ${esc(p.n)}<div class="small mut">${esc(p.c&&G.clubs[p.c]?G.clubs[p.c].n:'')}</div></td><td class="n"><b>${p.o}</b></td></tr>`).join('')}</tbody></table></div></div></div><style>@media(max-width:900px){#wg{grid-template-columns:1fr!important}}</style>`;
}
function vHist(){
 const H=G.hist; const seasons=[...new Set(Object.values(H.leagues).flat().map(h=>h.s))].sort((a,b)=>b-a);
 const recL={gs:'Más goles de liga en una temporada',pts:'Más puntos en una temporada',win:'Mayor goleada',streak:'Racha de victorias más larga',fee:'Fichaje más caro'};
 const recs=Object.entries(G.rec||{}).map(([k,r])=>`<div class="trophy"><span class="gold cond" style="font-size:22px">★</span><div><b>${recL[k]}</b><div class="small">${esc(r.t)} · <b>${k==='fee'?E.money(r.v):r.v}</b> <span class="mut">(${E.seasonLabel(r.s)})</span></div></div></div>`).join('');
 const pal=Object.values(G.clubs).filter(c=>c.pal&&c.pal.length).sort((a,b)=>b.pal.length-a.pal.length).slice(0,12);
 const scorers=Object.values(G.players).map(p=>({n:p.n,nt:p.nt,c:p.c,g:(p.tg||0)+p.s.g,me:p.me})).concat((H.legends||[]).map(l=>({n:l.n+' (retirado)',nt:l.nt,c:l.c,g:l.tg}))).sort((a,b)=>b.g-a.g).slice(0,12);
 const bdo={}; (H.awards||[]).forEach(a=>{ if(a.bdo[0]) bdo[a.bdo[0][0]]=(bdo[a.bdo[0][0]]||0)+1; });
 return `<h2>Historia del mundo</h2><p class="mut" style="margin-top:-6px">Todo lo que ha pasado en tu partida desde ${E.seasonLabel(2026)}.</p>
 <div class="grid g3" style="margin-bottom:14px"><div class="panel"><h3>Récords</h3>${recs||'<p class="mut small">Los récords aparecen a medida que se juegan partidos.</p>'}</div>
 <div class="panel"><h3>Palmarés en tu partida</h3>${pal.length?`<table><tbody>${pal.map(c=>`<tr class="click" data-act="club" data-c="${c.id}"><td>${tm(c.id)}</td><td class="n"><b>${c.pal.length}</b></td></tr>`).join('')}</tbody></table>`:'<p class="mut small">Aún no se reparten títulos.</p>'}</div>
 <div class="panel"><h3>Máximos goleadores</h3><table><tbody>${scorers.map((p,i)=>`<tr class="${p.me?'me':''}"><td>${i+1}</td><td>${E.flag(p.nt)} ${esc(p.n)}</td><td class="n"><b>${p.g}</b></td></tr>`).join('')}</tbody></table><p class="small mut">Goles en todas las competiciones de club desde el inicio de tu partida.</p></div></div>
 ${seasons.length?seasons.map(sn=>{ const aw=(H.awards||[]).find(a=>a.s===sn); const ct=Object.keys(H.conts).map(k=>{const h=H.conts[k].find(x=>x.s===sn);return h?`<div class="small">${esc(CONT[k].n)}: <b>${esc(E.teamName(h.w))}</b></div>`:''}).join(''); const it=(H.intl||[]).find(x=>x.s===sn);
  return `<div class="panel" style="margin-bottom:12px"><h3>Temporada ${E.seasonLabel(sn)}</h3><div class="grid g3"><div>${G.lgOrder.map(l=>{const h=(H.leagues[l]||[]).find(x=>x.s===sn);return h?`<div class="small">${E.flag(G.leagues[l].ct)} ${esc(G.leagues[l].n)}: <b>${esc(E.teamName(h.ch))}</b></div>`:'';}).join('')}</div><div>${ct}${it?`<div class="small" style="margin-top:6px">${esc(it.n)}: <b>${esc(E.teamName(it.w))}</b></div>`:''}</div><div>${aw?`<div class="small">Balón de Oro: <b>${esc(aw.bdo[0]?aw.bdo[0][0]:'')}</b></div><div class="small">Bota de Oro: ${aw.boot?esc(aw.boot[0])+' ('+aw.boot[1]+')':''}</div><div class="small">Golden Boy: ${esc(aw.gb||'')}</div>`:''}</div></div></div>`; }).join(''):'<div class="panel"><p class="mut">Al terminar tu primera temporada empezará a escribirse la historia.</p></div>'}
 <div class="panel"><h3>Hechos históricos</h3>${(H.ev||[]).slice(0,60).map(e=>`<div class="small" style="margin:4px 0"><span class="mut">${E.seasonLabel(e.s)} · </span>${esc(e.t)}</div>`).join('')||'<p class="mut small">Todavía no hay hechos históricos.</p>'}</div>`;
}
function vSet(){
 return `<h2>Ajustes</h2><div class="grid g2"><div class="panel"><h3>Partidos</h3><label for="mm">Al llegar un partido</label><select id="mm" data-chg="mode"><option value="ask"${G.opts.mode!=='live'&&G.opts.mode!=='quick'?' selected':''}>Preguntarme cada vez</option><option value="live"${G.opts.mode==='live'?' selected':''}>Jugar siempre en vivo</option><option value="quick"${G.opts.mode==='quick'?' selected':''}>Simular siempre</option></select>
 <label for="sp">Velocidad del partido en vivo</label><select id="sp" data-chg="speed">${[[180,'Lenta'],[110,'Normal'],[55,'Rápida'],[20,'Muy rápida']].map(([v,l])=>`<option value="${v}"${G.opts.speed==v?' selected':''}>${l}</option>`).join('')}</select></div>
 <div class="panel"><h3>Partida</h3><p class="small mut">Se guarda sola en este navegador después de cada semana. Para llevarla a otro equipo o navegador, copia el texto de exportación y pégalo allí en Importar.</p><div class="row"><button class="btn" data-act="saveNow">Guardar ahora</button><button class="btn" data-act="exportOpen">Exportar</button><button class="btn" data-act="importOpen">Importar</button></div>
 <div class="row" style="margin-top:12px"><button class="btn ghost" data-act="toStartAsk">Menú principal</button><button class="btn ghost bad" data-act="wipeAsk">Borrar partida guardada</button></div></div>
 ${window.FOTOS?`<div class="panel"><h3>Fotos de jugadores</h3><p class="small mut">Las fotos se cargan desde tu computador y se guardan solo en este navegador: no se suben a la web ni van en el texto de exportación. Tienes <b>${FOTOS.count()}</b> ${FOTOS.count()===1?'foto':'fotos'}.</p>
 <p class="small">Para cargar muchas de una vez, nombra cada archivo como el jugador, por ejemplo <b>Charles Aranguiz.jpg</b> (tildes y mayúsculas dan igual; si el apellido es único basta con <b>Aranguiz.jpg</b>). También puedes ponerla desde la ficha de cada jugador.</p>
 <div class="row"><button class="btn pri" data-act="fotoBulk">Cargar fotos…</button>${G.mode!=='mgr'&&E.myP()?`<button class="btn" data-act="fotoSet" data-p="${E.myP().id}">Foto de mi jugador</button>`:''}${FOTOS.count()?'<button class="btn ghost bad" data-act="fotoClearAsk">Borrar todas</button>':''}</div></div>`:''}</div>`;
}
function renderRetired(){
 const me=G.me, c=me.car; const p=E.myP();
 const score = c.g*1 + c.a*0.6 + me.trophies.length*6 + me.awards.filter(a=>!a.minor).length*12 + c.caps*0.5;
 const lvl = score>900?'Leyenda inmortal':score>550?'Leyenda':score>300?'Gran figura':score>150?'Jugador destacado':'Profesional respetado';
 app.innerHTML=`<div class="hero"><div class="panel" style="width:min(900px,100%)"><h1>Fin de una carrera</h1><p class="mut">${esc(p.n)} ${E.flag(me.nat)} cuelga los botines a los ${p.a} años.</p>
 <div class="kpi" style="margin:16px 0"><div><b>${lvl}</b><span>Veredicto de la historia</span></div><div><b>${c.ap}</b><span>Partidos</span></div><div><b>${c.g}</b><span>Goles</span></div><div><b>${c.a}</b><span>Asistencias</span></div><div><b>${c.caps}</b><span>Internacional</span></div><div><b>${me.trophies.length}</b><span>Títulos</span></div></div>
 <div class="grid g2"><div><h3>Títulos</h3>${me.trophies.map(t=>`<div class="small">★ ${esc(t.n)} (${E.seasonLabel(t.s)})</div>`).join('')||'<p class="mut">Ninguno</p>'}</div><div><h3>Premios</h3>${me.awards.map(t=>`<div class="small">● ${esc(t.n)} (${E.seasonLabel(t.s)})</div>`).join('')||'<p class="mut">Ninguno</p>'}</div></div>
 <h3 style="margin-top:16px">Clubes</h3><p>${[...new Set(me.seasons.map(s=>s.club))].map(id=>tm(id)).join(' · ')}</p>
 <div class="row" style="margin-top:18px"><button class="btn pri" data-act="newCareer">Nueva carrera</button><button class="btn" data-act="toStart">Menú principal</button></div></div></div>`;
}

// ---------- flujo ----------
function freeBlock(){ if(!G.me.free) return false; E.otherOffers(G.slot); U.view='market'; render(); toast('Eres agente libre: firma con un club para seguir.'); return true; }
function deadlineBlock(){ const w=E.winAt(G.slot); if(!w||!w.last) return false; const pend=E.openOffers().filter(o=>['transfer','loan','loanOpt','loanObl'].includes(o.type)); const key=G.season+'-'+G.slot; if(!pend.length||U.dlWarn===key) return false; U.dlWarn=key;
 modal(`<h2>Hoy cierra el mercado</h2><p>Tienes ${pend.length} ${pend.length===1?'oferta abierta que caduca':'ofertas abiertas que caducan'} cuando avances: ${esc(pend.map(o=>G.clubs[o.cid].n).join(', '))}.</p><div class="row"><button class="btn pri" data-act="goMarket">Revisar ofertas</button><button class="btn" data-act="contForce">Dejarlas pasar</button></div>`); return true; }
function newOffersToast(before){ const n=G.oid-before; if(n>0){ const last=G.me.inbox.slice(-n).filter(o=>o.st==='open'); if(last.length) toast(`📨 ${last.length===1?'Nueva oferta':'Nuevas ofertas'}: ${last.map(o=>G.clubs[o.cid].n).join(', ')}`); } }
function cont(force){
 if(freeBlock()) return; if(!force && deadlineBlock()) return;
 const before=G.oid||0;
 for(let guard=0; guard<30; guard++){
  const r=E.beginSlot();
  if(r==='none'){ const ev=E.finishSlot(); if(ev){ save(); render(); newOffersToast(before); return openEvent(ev); } if(E.openOffers().length && G.oid>before) break; continue; }
  if(r==='match'){ const m=G.opts.mode; if(m==='quick') return doQuick(); if(m==='live') return startLive(); return openPre(); }
  if(r==='market'){ E.finishSlot(); save(); render(); return openWindowModal(); }
  if(r==='end'){ const s=E.endSeason(); save(); return openSummary(s); }
 }
 save(); render(); newOffersToast(before);
}
function openWindowModal(){ const w=E.winInfo(); const n=E.openOffers().length;
 modal(`<h2>Se abre el ${esc(w.name.toLowerCase())}</h2><p>Estará abierto hasta el <b>${esc(E.fmtDate(w.closeDate))}</b>. Mientras tanto pueden llegarte ofertas, los clubes negocian entre ellos y el último día hay fichajes de último minuto.</p>
 <p>${n?`Tienes <b>${n}</b> ${n===1?'oferta':'ofertas'} en tu bandeja.`:'Por ahora no tienes ofertas. Puedes pedir un traspaso o cambiar de agente para atraer interés.'}</p><div class="row"><button class="btn pri" data-act="goMarket">Ir al mercado</button><button class="btn" data-act="closeRender">Seguir</button></div>`); }
function autoSim(n){
 if(freeBlock()) return;
 let played=0, g=0, a=0; const before=G.oid||0;
 const done=()=>toast(`${played} ${played===1?'partido simulado':'partidos simulados'} · ${g} ${g===1?'gol':'goles'}, ${a} ${a===1?'asistencia':'asistencias'}`);
 for(let guard=0; guard<80 && played<n; guard++){
  if(deadlineBlock()) { save(); render(); return; }
  const r=E.beginSlot();
  if(r==='none'){ const ev=E.finishSlot(); if(ev){ save(); render(); done(); return openEvent(ev); } continue; }
  if(r==='match'){ const res=E.playQuick(); played++; g+=res.myG; a+=res.myA; const ev=E.finishSlot(); if(ev){ save(); render(); done(); return openEvent(ev); } if(G.oid>before){ save(); render(); done(); return newOffersToast(before); } continue; }
  if(r==='market'){ E.finishSlot(); save(); render(); return openWindowModal(); }
  if(r==='end'){ const s=E.endSeason(); save(); render(); return openSummary(s); }
 }
 save(); render(); done();
}
function partText(pt){ const me=G.me; if(me.inj>0) return `<span class="bad">Estás lesionado: no juegas.</span>`; if(pt.start) return `<span class="good">Eres titular.</span>`; if(pt.min>0) return `Empiezas en el banquillo, pero puede que entres.`; return `<span class="mut">El DT no cuenta contigo hoy.</span>`; }
function openPre(){
 const i=E.matchInfo(); const fx=i.fx; const h=fx.h, a=fx.a;
 modal(`<p class="small mut" style="margin:0 0 8px">${esc(fx.lbl)}</p><div class="board"><div class="t">${badge(h)}${esc(E.teamName(h))}</div><div><div class="sc">vs</div><div class="mn">${fx.neutral?'Campo neutral':'Local: '+esc(E.teamName(h))}</div></div><div class="t r">${esc(E.teamName(a))}${badge(a)}</div></div>
 ${i.derby?(()=>{ const h2=G.h2h[[i.myT,i.opp].sort().join('|')]; const rec=h2?(h2.a===i.myT?`${h2.w}G ${h2.d}E ${h2.l}P`:`${h2.l}G ${h2.d}E ${h2.w}P`):'primer duelo en tu partida'; return `<p style="margin:12px 0 0"><span class="pill bad">${esc(i.derby)}</span> <span class="small">Historial: ${rec}. Partido de alta tensión: marcar aquí vale doble para la afición.</span></p>`; })():''}
 <p style="margin:14px 0 4px">${partText(i.part)}</p><p class="small mut">Fuerza estimada: ${esc(E.teamName(i.myT))} ${i.myStr.toFixed(1)} · ${esc(E.teamName(i.opp))} ${i.oppStr.toFixed(1)} · Tu físico ${Math.round(G.me.fit)}%</p>
 <div class="row" style="margin-top:16px"><button class="btn pri" data-act="live">Jugar en vivo</button><button class="btn" data-act="quick">Simular resultado</button></div>`);
}
function doQuick(){ const res=E.playQuick(); openReport(res); }
function openReport(res){
 const i=res.info; const won=res.gf>res.ga, lost=res.gf<res.ga;
 const my=i.myT, op=i.opp; const [lh,la]= i.home?[my,op]:[op,my]; const [sh,sa]=i.home?[res.gf,res.ga]:[res.ga,res.gf];
 const scorers = (res.sc||[]).filter(x=>x[0]!=null).map(x=>esc(G.players[x[0]]?G.players[x[0]].n:'')).join(', ');
 modal(`<p class="small mut" style="margin:0 0 8px">${esc(i.fx.lbl)}</p><div class="board"><div class="t">${badge(lh)}${esc(E.teamName(lh))}</div><div><div class="sc">${sh} - ${sa}</div><div class="mn">${res.pen?'Penales: gana '+esc(E.teamName(res.pen)):'Final'}</div></div><div class="t r">${esc(E.teamName(la))}${badge(la)}</div></div>
 <div class="grid g2" style="margin-top:16px;align-items:center"><div><h2 class="${won?'good':lost?'bad':''}">${won?'Victoria':lost?'Derrota':'Empate'}${res.pen?' (penales)':''}</h2>${i.part.min>0?`<p>${i.part.min} minutos · ${res.myG} ${res.myG===1?'gol':'goles'} · ${res.myA} ${res.myA===1?'asistencia':'asistencias'}${res.motm?' · <span class="pill gold">Jugador del partido</span>':''}</p>`:'<p class="mut">No jugaste este partido.</p>'}${scorers?`<p class="small mut">Goles de tu equipo (compañeros): ${scorers}</p>`:''}${res.injury?`<p class="bad">Te lesionaste: ${res.injury} semana(s) de baja.</p>`:''}</div>
 <div style="text-align:center">${res.rating!=null?`<div class="rating ${res.rating>=7.5?'good':res.rating<6?'bad':''}">${res.rating.toFixed(1)}</div><div class="small mut">Tu nota</div>`:''}</div></div>
 <div class="row" style="margin-top:16px"><button class="btn pri" data-act="afterMatch">Continuar</button></div>`);
}
function afterMatch(){ closeModal(); const ev=E.finishSlot(); save(); render(); if(ev) openEvent(ev); }
function openEvent(ev){
 U.ev=ev; modal(`<h2>${esc(ev.t)}</h2><p>${esc(ev.d)}</p><div class="grid" style="margin-top:12px">${ev.o.map((o,i)=>`<button class="btn" style="justify-content:flex-start" data-act="evPick" data-i="${i}">${esc(o[0])}</button>`).join('')}</div>`);
}
function openMarket(){
 const me=G.me; const offs=G.offers||[]; const s=E.curSlot();
 const mustPick = me.free;
 modal(`<h2>${s.t==='MW'?'Mercado de verano':'Mercado de invierno'}</h2><p class="mut">${mustPick?'Tu contrato terminó: elige tu nuevo club.':offs.length?'Tu representante recibió estas propuestas:':'No llegaron ofertas esta vez. Sigue rindiendo para llamar la atención.'}</p>
 <div class="grid">${offs.map((o,i)=>{const c=G.clubs[o.cid];return `<div class="panel row" style="justify-content:space-between"><div class="row">${badge(o.cid,true)}<div><b>${esc(c.n)}</b> <span class="pill ${o.type==='renew'?'acc':o.type==='loan'?'gold':''}">${o.type==='renew'?'Renovación':o.type==='loan'?'Cesión':o.fee?'Traspaso':'Libre'}</span><div class="small mut">${esc(G.leagues[c.lg].n)} · Rep. ${c.rep} · Rol: ${o.role}</div><div class="small">${o.fee?'Traspaso '+E.money(o.fee)+' · ':''}${E.money(o.wage)}/sem · ${o.years} ${o.years===1?'temporada':'temporadas'}</div></div></div><button class="btn pri" data-act="acceptOffer" data-i="${i}">Aceptar</button></div>`;}).join('')}</div>
 <div class="row" style="margin-top:16px">${mustPick&&offs.length?'':`<button class="btn" data-act="closeMarket">${offs.length?'Rechazar y seguir':'Continuar'}</button>`}</div>`);
}
function openSummary(sum){
 const me=G.me; const m=sum.mine||{};
 const champs = G.lgOrder.map(l=>`<tr><td>${E.flag(G.leagues[l].ct)} ${esc(G.leagues[l].n)}</td><td>${tm(sum.lg[l].ch,true)}</td><td class="small mut">${sum.lg[l].ts?esc(sum.lg[l].ts[0])+' ('+sum.lg[l].ts[1]+')':''}</td></tr>`).join('');
 const conts = Object.keys(CONT).map(k=>`<div class="small">${esc(CONT[k].n)}: <b>${esc(E.teamName(sum.conts[k]))}</b></div>`).join('');
 const age=E.myP().a;
 modal(`<h2>Resumen de la temporada ${E.seasonLabel(sum.season)}</h2>
 <div class="kpi" style="margin-bottom:14px"><div><b>${m.ap??0}</b><span>Partidos</span></div><div><b>${m.g??0}</b><span>Goles</span></div><div><b>${m.a??0}</b><span>Asistencias</span></div><div><b>${m.avg??'–'}</b><span>Nota media</span></div><div><b>${m.o??''}</b><span>Media final</span></div><div><b>${m.pos?m.pos+'º':'–'}</b><span>Puesto en liga</span></div></div>
 <div class="grid g2"><div class="panel"><h3>Balón de Oro</h3><ol style="margin:0;padding-left:20px">${sum.ballonNames.map(b=>`<li style="${b.me?'font-weight:800;color:var(--acc)':''}">${esc(b.n)} <span class="small mut">${esc(G.clubs[b.c]?G.clubs[b.c].n:'')} · ${b.g} goles</span></li>`).join('')}</ol>
 <p class="small" style="margin-top:10px">Bota de Oro: <b>${esc(G.players[sum.awards.boot[0]]?G.players[sum.awards.boot[0]].n:'–')}</b> · Golden Boy: <b>${esc(G.players[sum.awards.gb[0]]?G.players[sum.awards.gb[0]].n:'–')}</b></p></div>
 <div class="panel"><h3>Copas internacionales</h3>${conts}${sum.tour?`<div class="small" style="margin-top:8px">${esc(sum.tour.n)}: <b>${esc(E.teamName(sum.tour.w))}</b></div>`:''}
 <h3 style="margin-top:14px">Tus logros</h3>${me.trophies.filter(t=>t.s===sum.season).map(t=>`<div class="small gold">★ ${esc(t.n)}</div>`).join('')}${me.awards.filter(t=>t.s===sum.season).map(t=>`<div class="small">● ${esc(t.n)}</div>`).join('')||(me.trophies.some(t=>t.s===sum.season)?'':'<div class="small mut">Sin títulos esta vez.</div>')}</div></div>
 <div class="panel" style="margin-top:14px"><h3>Ascensos y descensos</h3><div class="grid g3">${G.lgOrder.filter(l=>G.leagues[l].child&&G.leagues[l].rel).map(l=>{ const top=G.leagues[l], sec=G.leagues[top.child]; const dn=E.sortTable(top.table,top).slice(-top.rel); const up=E.sortTable(sec.table,sec).filter(c=>!G.clubs[c].n.startsWith('Jong ')&&!/ B$/.test(G.clubs[c].n)).slice(0,top.rel); return `<div class="small"><b>${E.flag(top.ct)} ${esc(top.n)}</b><div class="good">▲ ${esc(up.map(c=>G.clubs[c].n).join(', '))}</div><div class="bad">▼ ${esc(dn.map(c=>G.clubs[c].n).join(', '))}</div></div>`; }).join('')}</div></div>
 <div class="panel" style="margin-top:14px"><h3>Campeones de liga</h3><div class="scroll"><table><tbody>${champs}</tbody></table></div></div>
 <div class="row" style="margin-top:16px">${age>=40?'<p>A los 40 años llega el momento de decir adiós.</p><button class="btn pri" data-act="retire">Retirarme</button>':`<button class="btn pri" data-act="newSeason">Comenzar temporada ${E.seasonLabel(sum.season+1)}</button>${age>=33?'<button class="btn" data-act="retireAsk">Retirarme</button>':''}`}</div>`, true);
}

// ---------- partido en vivo ----------
function startLive(){
 closeModal(); const L=E.liveStart(); const i=L.info; const [h,a]=[i.fx.h,i.fx.a];
 U.ballX=50; U.ballY=50;
 modal(`<p class="small mut" style="margin:0 0 8px">${esc(i.fx.lbl)} · ${partText(i.part)}</p><div class="board"><div class="t">${badge(h)}${esc(E.teamName(h))}</div><div><div class="sc" id="lsc">0 - 0</div><div class="mn" id="lmin">0'</div></div><div class="t r">${esc(E.teamName(a))}${badge(a)}</div></div>
 <div class="pitch"><div id="lball" class="ballh"></div><svg viewBox="0 0 100 50" preserveAspectRatio="none" aria-hidden="true"><g fill="none" stroke="rgba(255,255,255,.7)" stroke-width=".4"><rect x="2" y="2" width="96" height="46"/><line x1="50" y1="2" x2="50" y2="48"/><circle cx="50" cy="25" r="7"/><rect x="2" y="14" width="13" height="22"/><rect x="85" y="14" width="13" height="22"/></g><rect id="lprog" x="2" y="47.4" width="0" height="0.6" fill="#ffd23f"/></svg></div>
 <div class="feed" id="lfeed" aria-live="polite"></div><div id="lchance"></div>
 <div class="row" style="margin-top:12px" id="lctl"><button class="btn sm" data-act="lspeed">Velocidad ×<span id="lsx">${U.mult}</span></button><button class="btn sm" data-act="lpause" id="lpb">Pausa</button><button class="btn sm ghost" data-act="lrest">Simular el resto</button></div>`, true);
 runLive();
}
function liveLine(l){ const f=$('#lfeed'); if(!f) return; const p=document.createElement('p'); p.className=l.c; p.innerHTML=`<b>${l.m}'</b>`; p.appendChild(document.createTextNode(l.t)); f.appendChild(p); f.scrollTop=f.scrollHeight; }
function liveBoard(){ const L=G.live; if(!L) return; const i=L.info; const [sh,sa]=i.home?[L.gf,L.ga]:[L.ga,L.gf]; $('#lsc').textContent=`${sh} - ${sa}`; $('#lmin').textContent=L.min+"'"; $('#lprog').setAttribute('width', (L.min/90*96).toFixed(1)); $('#lprog').setAttribute('height','0.6'); }
function moveBall(kind){ const L=G.live; const myLeft = L.info.home; // local ataca a la derecha
 if(kind==='goal'){ U.ballX = myLeft?95:5; U.ballY=25; } else if(kind==='goalc'){ U.ballX = myLeft?5:95; U.ballY=25; }
 else { U.ballX=clamp(U.ballX+rf(-14,14),8,92); U.ballY=clamp(U.ballY+rf(-9,9),6,44); }
 const b=$('#lball'); if(b){ b.style.left=U.ballX.toFixed(1)+'%'; b.style.top=(U.ballY*2).toFixed(1)+'%'; } }
function runLive(){
 clearInterval(U.timer);
 U.timer=setInterval(()=>{
  const L=G.live; if(!L){ clearInterval(U.timer); return; }
  const r=E.liveTick(); let k='';
  r.lines.forEach(l=>{ liveLine(l); if(l.c==='goal'||l.c==='goalc') k=l.c; });
  if(L.min%3===0||k) moveBall(k); liveBoard();
  if(r.chance){ clearInterval(U.timer); showChance(r.chance); }
  else if(L.done){ clearInterval(U.timer); endLiveUI(); }
 }, Math.max(8, (G.opts.speed||110)/U.mult));
}
function showChance(c){
 const box=$('#lchance'); box.innerHTML=`<div class="chance"><b>¡Tu jugada!</b> ${esc(c.t)}<div class="opts">${c.o.map((o,i)=>`<button class="btn" data-act="lpick" data-i="${i}">${esc(o[0])} <span class="small mut">(${AT_NAME[o[1]]||''})</span></button>`).join('')}</div></div>`;
 const b=box.querySelector('button'); if(b) b.focus({preventScroll:true});
}
function endLiveUI(){ const c=$('#lctl'); if(c) c.innerHTML=`<button class="btn pri" data-act="lend">Ver resumen</button>`; }

// ---------- acciones ----------
const ACT = {
 newCareer(){ U.screen='create'; U.create=null; render(); },
 toStart(){ U.screen='start'; render(); },
 toStartAsk(){ modal(`<h2>¿Volver al menú?</h2><p class="mut">La partida está guardada en este navegador.</p><div class="row"><button class="btn pri" data-act="saveToStart">Guardar y salir</button><button class="btn" data-act="closeM">Cancelar</button></div>`); },
 saveToStart(){ save(); closeModal(); U.screen='start'; render(); },
 loadGame(){ let t=null; try{ t=localStorage.getItem(SAVEKEY); }catch(e){} if(!t) return toast('No hay partida guardada.'); loadText(t).then(()=>{ U.screen='main'; U.view='home'; render(); }).catch(e=>toast(e.message==='version'?'Esa partida es de la versión anterior: empieza una nueva carrera.':'No se pudo cargar la partida.')); },
 pickFirst(d){ const o=U.firstOffers[+d.i]; E.joinClub(o.cid,o); E.setupSeason(); E.news(`✍️ ${E.myP().n} firma su primer contrato profesional con ${G.clubs[o.cid].n}`,true); U.screen='main'; U.view='home'; save(); render(); },
 view(d){ U.view=d.v; render(); window.scrollTo(0,0); },
 cont(){ if(G&&G.mode==='mgr') return MGR.cont(); cont(); }, auto(){ if(G&&G.mode==='mgr') return MGR.auto(5); autoSim(5); },
 focus(d){ G.me.train.focus=d.k; save(); render(); }, int(d){ G.me.train.int=d.k; save(); render(); },
 lgTab(d){ U.lg=d.l; U.rd=null; render(); }, rd(d){ U.rd=+d.r; render(); }, nf(d){ U.nf=d.k; render(); }, wlgTab(d){ U.wlg=d.l; render(); }, compTab(d){ U.comp=d.c; render(); },
 club(d){ const c=G.clubs[d.c]; if(!c) return;
  const rv=E.rivalsOf(c.id); const pal={}; (c.pal||[]).forEach(t=>pal[t.n]=(pal[t.n]||0)+1);
  const inj=c.sq.map(i=>G.players[i]).filter(p=>p.inj>0&&!p.me);
  modal(`<div class="row">${badge(c.id,true)}<div><h2 style="margin:0">${esc(c.n)}</h2><span class="mut small">${c.lg?esc(G.leagues[c.lg].n):'Club invitado'} · Reputación ${c.rep}${c.rep0&&c.rep!==c.rep0?` (${c.rep>c.rep0?'▲':'▼'} vs. temporada pasada)`:''} · Media XI ${E.buildXI(c.id).str.toFixed(1)}</span><div class="row" style="gap:6px;margin-top:4px">${c.crisis?'<span class="pill bad">En crisis</span>':''}${c.boom?'<span class="pill acc">Nuevos dueños</span>':''}${c.st>2?`<span class="pill acc">${c.st} victorias seguidas</span>`:''}${c.st<-2?`<span class="pill bad">${-c.st} derrotas seguidas</span>`:''}</div></div></div>
  ${c.mgr?`<div class="kpi" style="margin-top:14px"><div><b style="font-size:19px">${esc(c.mgr.n)}</b><span>Entrenador ${E.flag(c.mgr.nt)}</span></div><div><b>${Math.round(c.sec)}%</b><span>Estabilidad del DT</span>${pct(c.sec)}</div><div><b class="${c.money<0?'bad':''}">${E.money(c.money)}</b><span>Caja del club</span></div><div><b>${(c.pal||[]).length}</b><span>Títulos en tu partida</span></div></div>`:''}
  ${Object.keys(pal).length?`<p class="small" style="margin:10px 0 0">${Object.entries(pal).map(([n,k])=>`★ ${esc(n)} ×${k}`).join(' · ')}</p>`:''}
  ${rv.length?`<p class="small" style="margin:8px 0 0">Rivales: ${rv.map(([id,n])=>{ const h=G.h2h[[c.id,id].sort().join('|')]; const rec=h?(h.a===c.id?`${h.w}G ${h.d}E ${h.l}P`:`${h.l}G ${h.d}E ${h.w}P`):''; return `<b>${esc(G.clubs[id].n)}</b> (${esc(n)}${rec?' · '+rec:''})`; }).join(' · ')}</p>`:''}
  ${inj.length?`<p class="small bad" style="margin:8px 0 0">Lesionados: ${inj.map(p=>esc(p.n)+' ('+p.inj+' sem.)').join(', ')}</p>`:''}
  <div style="margin-top:12px">${squadTable(c.id)}</div><div class="row" style="margin-top:12px"><button class="btn" data-act="closeM">Cerrar</button></div>`, true); },
 player(d){ const p=G.players[+d.p]; if(!p) return; const c=p.c&&G.clubs[p.c];
  modal(`<div class="row">${window.FOTOS?FOTOS.html(p,96,"border-radius:14px"):""}<div class="cond" style="font-size:54px;font-weight:700;color:var(--acc)">${p.o}</div><div><h2 style="margin:0">${E.flag(p.nt)} ${esc(p.n)}</h2><span class="mut">${POSNAME[p.p]} · ${p.a} años · ${esc(E.nat(p.nt)[0])}</span></div></div>
  <div class="kpi" style="margin-top:14px"><div><b>${c?esc(c.sh):'Libre'}</b><span>${c?esc(c.n):''}</span></div><div><b>${E.money(E.value(p.o,p.a,p.pt))}</b><span>Valor</span></div><div><b>${p.s.ap}</b><span>Partidos</span></div><div><b>${p.s.g}</b><span>Goles</span></div><div><b>${p.s.a}</b><span>Asistencias</span></div></div>
  <p class="small mut">${p.rl?'Jugador real (valoración estimada).':'Jugador generado por el juego.'}</p><div class="row"><button class="btn" data-act="closeM">Cerrar</button>${window.FOTOS?`<button class="btn ghost" data-act="fotoSet" data-p="${p.id}">${FOTOS.has(p)?'Cambiar foto':'Poner foto'}</button>${FOTOS.has(p)?`<button class="btn ghost" data-act="fotoDel" data-p="${p.id}">Quitar foto</button>`:''}`:''}</div>`); },
 fotoSet(d){ const p=G.players[+d.p]; FOTOS.pickFor(p,ok=>{ if(!ok) return toast('No se pudo leer esa imagen.'); render(); if(G.mode==='mgr'&&window.MGR&&MGR.plModal) MGR.plModal(p.id,'Foto guardada en este computador.'); else ACT.player({p:p.id}); }); },
 fotoDel(d){ const p=G.players[+d.p]; FOTOS.del(p,()=>{ render(); if(G.mode==='mgr'&&window.MGR&&MGR.plModal) MGR.plModal(p.id,'Foto quitada.'); else ACT.player({p:p.id}); }); },
 fotoBulk(){ FOTOS.bulk((ok,miss)=>{ render(); modal(`<h2>Fotos cargadas</h2><p><b>${ok}</b> ${ok===1?'foto asignada':'fotos asignadas'}.</p>${miss.length?`<p class="small">Sin jugador con ese nombre (${miss.length}):</p><p class="small mut">${miss.slice(0,40).map(esc).join(', ')}${miss.length>40?'…':''}</p><p class="small mut">Renombra el archivo con el nombre del jugador tal como aparece en el juego, o ponla desde su ficha.</p>`:''}<button class="btn pri" data-act="closeM">Listo</button>`); }); },
 fotoClearAsk(){ modal(`<h2>¿Borrar todas las fotos?</h2><p>Se borran de este navegador (${FOTOS.count()} fotos). Tus archivos originales no se tocan.</p><div class="row"><button class="btn warn" data-act="fotoClear">Borrar fotos</button><button class="btn" data-act="closeM">Cancelar</button></div>`); },
 fotoClear(){ FOTOS.clear(()=>{ closeModal(); render(); toast('Fotos borradas.'); }); },
 closeM(){ closeModal(); },
 goMarket(){ closeModal(); U.view='market'; render(); window.scrollTo(0,0); }, contForce(){ closeModal(); cont(true); },
 neg(d){ openNeg(+d.i); },
 negSend(d){ const v=id=>Math.max(0,Math.round(+($('#'+id).value)||0)); const dm={wage:v('ng_w'),years:+$('#ng_y').value,sign:v('ng_s'),clause:v('ng_c'),bon:{g:v('ng_bg'),a:v('ng_ba'),ap:v('ng_bp'),t:v('ng_bt')},sell:Math.min(50,v('ng_sell')),perf:$('#ng_p').value};
  const r=E.negPropose(+d.i,dm); save(); if(r.r==='walk'){ closeModal(); render(); return toast(r.msg); } openNeg(+d.i, r.msg, r.r==='accept'?'good':r.r==='counter'?'gold':'bad'); },
 negSign(d){ const m=E.signOffer(+d.i); closeModal(); save(); render(); toast(m); },
 negReject(d){ E.rejectOffer(+d.i); closeModal(); save(); render(); },
 negExit(d){ const m=E.demandExit(+d.i); save(); openNeg(+d.i, m, 'gold'); },
 veto(d){ E.toggleVeto(d.c); save(); render(); },
 vetoRivals(){ const rv=E.rivalsOf(G.me.club); rv.forEach(([id])=>{ if(!G.me.veto.includes(id)) G.me.veto.push(id); }); save(); render(); toast(rv.length?`Vetaste a ${rv.length} ${rv.length===1?'rival':'rivales'}.`:'Tu club no tiene rivales registrados.'); },
 buyoutAsk(){ modal(`<h2>¿Comprar tu libertad?</h2><p>Pagas <b>${E.money(E.buyoutCost())}</b> a ${esc(G.clubs[G.me.club].n)} para rescindir tu contrato y quedar como agente libre. Solo es posible con el mercado abierto.</p><p class="small mut">Tienes ${E.money(G.me.money)}.</p><div class="row"><button class="btn warn" data-act="buyout">Pagar y rescindir</button><button class="btn" data-act="closeM">Cancelar</button></div>`); },
 buyout(){ const m=E.buyout(); closeModal(); save(); render(); toast(m); },
 quick(){ doQuick(); }, live(){ startLive(); },
 afterMatch(){ afterMatch(); },
 evPick(d){ const out=E.applyEvent(U.ev,+d.i); save(); modal(`<h2>${esc(U.ev.t)}</h2><p>${esc(U.ev.o[+d.i][0])}</p><p class="good"><b>${esc(out)}</b></p><button class="btn pri" data-act="closeRender">Continuar</button>`); },
 closeRender(){ closeModal(); render(); },
 acceptOffer(d){ const o=G.offers[+d.i]; E.acceptOffer(o); G.offers=null; closeModal(); E.finishSlot(); save(); render(); toast(o.type==='renew'?'¡Contrato renovado!':'¡Nuevo club: '+G.clubs[G.me.club].n+'!'); },
 closeMarket(){ G.offers=null; closeModal(); const ev=E.finishSlot(); save(); render(); if(ev) openEvent(ev); },
 newSeason(){ closeModal(); E.newSeason(); save(); U.view='home'; render(); toast('¡Arranca la temporada '+E.seasonLabel()+'!'); },
 retireAsk(){ modal(`<h2>¿Colgar los botines?</h2><p>Tu carrera terminará y verás el resumen final.</p><div class="row"><button class="btn pri" data-act="retire">Sí, retirarme</button><button class="btn" data-act="backSummary">Seguir jugando</button></div>`); },
 backSummary(){ openSummary(G.lastSummary); },
 retire(){ closeModal(); E.retire(); save(); render(); },
 renew(){ toast(E.askRenewal()); save(); render(); },
 treq(){ G.me.transferReq=!G.me.transferReq; if(G.me.transferReq) G.me.trust=clamp(G.me.trust-8,0,100); save(); render(); },
 buy(d){ toast(E.buy(d.k)); save(); render(); },
 doSearch(){ U.search=($('#srch')||{}).value||''; render(); },
 saveNow(){ if(save()) toast('Partida guardada'); },
 exportOpen(){ packSave().then(v=>ACT.exportShow(v)); }, exportShow(v){ modal(`<h2>Exportar partida</h2><p class="small mut">Copia este texto y guárdalo (por ejemplo en una nota). Pégalo en Importar para continuar en otro lugar.</p><textarea id="expt" rows="8" readonly>${esc(v)}</textarea><div class="row" style="margin-top:10px"><button class="btn pri" data-act="copyExp">Copiar</button><button class="btn" data-act="closeM">Cerrar</button></div>`); },
 copyExp(){ const t=$('#expt'); navigator.clipboard.writeText(t.value).then(()=>toast('Copiado al portapapeles')).catch(()=>{ t.select(); toast('Selecciona el texto y cópialo manualmente'); }); },
 importOpen(){ modal(`<h2>Importar partida</h2><p class="small mut">Pega el texto exportado o elige un archivo .json.</p><textarea id="impt" rows="7" placeholder="Pega aquí tu partida"></textarea><input type="file" id="impf" accept=".json,.txt,application/json" style="margin-top:10px"><div class="row" style="margin-top:10px"><button class="btn pri" data-act="doImport">Cargar</button><button class="btn" data-act="closeM">Cancelar</button></div>`);
  $('#impf').addEventListener('change',e=>{ const f=e.target.files[0]; if(!f) return; f.text().then(t=>{ $('#impt').value=t; }); }); },
 doImport(){ loadText($('#impt').value).then(()=>{ save(); closeModal(); U.screen='main'; U.view='home'; render(); toast('Partida cargada'); }).catch(e=>toast(e.message==='version'?'Esa partida es de la versión anterior.':'El texto no es una partida válida.')); },
 wipeAsk(){ modal(`<h2>¿Borrar la partida guardada?</h2><p class="bad">No se puede deshacer.</p><div class="row"><button class="btn warn" data-act="wipe">Borrar</button><button class="btn" data-act="closeM">Cancelar</button></div>`); },
 wipe(){ try{ localStorage.removeItem(SAVEKEY); }catch(e){} closeModal(); G=null; U.screen='start'; render(); },
 lpick(d){ const l=E.liveChoose(+d.i); $('#lchance').innerHTML=''; liveLine(l); if(l.c==='goal'||l.c==='goalc') moveBall(l.c); liveBoard(); if(G.live.done) endLiveUI(); else runLive(); },
 lspeed(){ U.mult = U.mult>=4?1:U.mult*2; $('#lsx').textContent=U.mult; if(!G.live.wait && !G.live.done) runLive(); },
 lpause(){ const b=$('#lpb'); if(b.textContent==='Pausa'){ clearInterval(U.timer); b.textContent='Reanudar'; } else { b.textContent='Pausa'; if(!G.live.wait) runLive(); } },
 lrest(){ clearInterval(U.timer); $('#lchance').innerHTML=''; E.liveSimRest(); liveBoard(); liveLine({m:90,c:'info',t:'Simulaste el resto del partido.'}); endLiveUI(); },
 lend(){ clearInterval(U.timer); const res=E.liveEnd(); openReport(res); },
};
document.addEventListener('click', e=>{ const b=e.target.closest('[data-act]'); if(!b) return; const f=ACT[b.dataset.act]; if(f){ e.preventDefault(); f(b.dataset,b); } });
document.addEventListener('change', e=>{ const t=e.target; if(window.MGR&&t.dataset.chg&&MGR.chg(t)) return; if(t.dataset.chg==='agent'){ toast(E.setAgent(+t.value)); save(); render(); } if(t.dataset.chg==='mode'){ G.opts.mode=t.value; save(); } if(t.dataset.chg==='speed'){ G.opts.speed=+t.value; save(); } });
document.addEventListener('keydown', e=>{ if(e.key==='Enter' && e.target.id==='srch'){ ACT.doSearch(); } });
if(window.FOTOS) FOTOS.setOnChange(()=>{ if(G&&!document.querySelector('#ov:not([hidden])')) render(); });
window.UIH={$,esc,badge,tm,pct,toast,save,modal,closeModal,render,U,ACT,vCal,vRes,vTables,vComps,vHist,vWorld,vNews,vSet,leagueTabs,get app(){return app;}};
render();
}
