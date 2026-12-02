// ===================== INTERFAZ DEL MODO MÁNAGER =====================
(function(){
const H=window.UIH; const {$,esc,badge,tm,pct,toast,save,modal,closeModal,U,ACT}=H;
const fmt=n=>Math.round(n).toLocaleString('es-CL');
const M=()=>G.mgr, C=()=>E.myClubM();
const MV=[['home','Despacho'],['squad','Plantilla'],['lineup','Alineación y táctica'],['locker','Vestuario'],['train','Entrenamiento'],['market','Fichajes'],['scout','Ojeadores y cantera'],['finance','Directiva y finanzas'],['cal','Calendario'],['res','Resultados'],['tables','Clasificaciones'],['comps','Competiciones'],['hist','Historia del mundo'],['world','Mundo y clubes'],['news','Noticias'],['set','Ajustes']];
const FITCOL={nat:'#1f9d55',comp:'#8fbf3a',adapt:'#e0a020',out:'#d0453b'};
const share=p=>p.ml&&p.ml.length?p.ml.reduce((a,b)=>a+b,0)/(p.ml.length*90):null;
const fmA=p=>p.fm&&p.fm.length?(p.fm.reduce((a,b)=>a+b,0)/p.fm.length).toFixed(1):'–';
const morCol=v=>v>=70?'good':v>=45?'':'bad';
const potTxt=p=>{ const e=Math.round(p.pt+(E.tr(p,77)-50)/12); const lo=Math.max(p.o,e-3), hi=Math.max(lo,e+3); return p.a>=27||hi<=p.o?String(p.o):`${lo}–${hi}`; };
const posName=p=>[p.p].concat(p.p2||[]).join(' / ');
const sname=n=>{ const a=String(n).split(' '); return a.length>1?a.slice(1).join(' '):n; };

// ---------- creación ----------
function renderCreate(){
 if(!U.mc){ E.newWorld(); U.mc={mode:'real',lg:'CHI',cid:null,name:'',nat:'CHI',own:{n:'',sh:'',c1:'#0e7a43',c2:'#ffffff',lg:'CHI2',lvl:'medio'}}; }
 const mc=U.mc; const leagues=E.allL(); const nats=Object.keys(NATIONS).sort((a,b)=>NATIONS[a][0].localeCompare(NATIONS[b][0],'es'));
 const clubs=G.leagues[mc.lg].clubs.map(id=>G.clubs[id]).sort((a,b)=>b.rep-a.rep); if(!mc.cid||!clubs.some(c=>c.id===mc.cid)) mc.cid=clubs[0].id;
 const lgOpt=sel=>leagues.map(l=>`<option value="${l}"${l===sel?' selected':''}>${E.flag(G.leagues[l].ct)} ${esc(G.leagues[l].n)}</option>`).join('');
 H.app.innerHTML=`<div class="hero"><div class="panel" style="width:min(760px,100%)"><h2>Modo mánager: Mi equipo</h2><p class="mut small">Dirige un club real o funda el tuyo. Tú decides la alineación, la táctica, los roles, los fichajes y cómo manejar el vestuario. La directiva te exigirá resultados.</p>
 <div class="grid g2"><div><label for="mn">Tu nombre</label><input type="text" id="mn" maxlength="24" value="${esc(mc.name)}" placeholder="Ej: Lukas" data-chg="mcName"></div><div><label for="mnat">Nacionalidad</label><select id="mnat" data-chg="mcNat">${nats.map(k=>`<option value="${k}"${k===mc.nat?' selected':''}>${NATIONS[k][1]} ${esc(NATIONS[k][0])}</option>`).join('')}</select></div></div>
 <div class="tabs" style="margin-top:16px"><button class="btn sm${mc.mode==='real'?' on':''}" data-act="mcMode" data-k="real">Dirigir un club real</button><button class="btn sm${mc.mode==='own'?' on':''}" data-act="mcMode" data-k="own">Crear mi propio club</button></div>
 ${mc.mode==='real'?`<div class="grid g2"><div><label for="mlg">Liga</label><select id="mlg" data-chg="mcLg">${lgOpt(mc.lg)}</select></div><div><label for="mcl">Club</label><select id="mcl" data-chg="mcCid">${clubs.map(c=>`<option value="${c.id}"${c.id===mc.cid?' selected':''}>${esc(c.n)} · rep. ${c.rep}</option>`).join('')}</select></div></div>
 <div class="row" style="margin-top:12px">${badge(mc.cid,true)}<div class="small">Plantilla de ${G.clubs[mc.cid].sq.length} jugadores · media del 11: ${E.buildXI(mc.cid).str.toFixed(1)} · caja ${E.money(G.clubs[mc.cid].money)}</div></div>`
 :`<div class="grid g2"><div><label for="on">Nombre del club</label><input type="text" id="on" maxlength="28" value="${esc(mc.own.n)}" placeholder="Ej: Atlético Kishibe" data-chg="mcOwn" data-k="n"></div><div><label for="os">Sigla (3-4 letras)</label><input type="text" id="os" maxlength="4" value="${esc(mc.own.sh)}" placeholder="ATK" data-chg="mcOwn" data-k="sh"></div>
 <div><label for="oc1">Color principal</label><input type="color" id="oc1" value="${esc(mc.own.c1)}" data-chg="mcOwn" data-k="c1" style="width:100%;min-height:44px"></div><div><label for="oc2">Color secundario</label><input type="color" id="oc2" value="${esc(mc.own.c2)}" data-chg="mcOwn" data-k="c2" style="width:100%;min-height:44px"></div>
 <div><label for="olg">Liga de inicio</label><select id="olg" data-chg="mcOwn" data-k="lg">${lgOpt(mc.own.lg)}</select></div><div><label for="olv">Proyecto</label><select id="olv" data-chg="mcOwn" data-k="lvl">${[['modesto','Modesto: poco dinero, plantel joven'],['medio','Medio: competitivo en su liga'],['ambicioso','Ambicioso: inversores y presupuesto alto']].map(([k,l])=>`<option value="${k}"${k===mc.own.lvl?' selected':''}>${l}</option>`).join('')}</select></div></div>
 <p class="small mut">Tu club ocupa la plaza del equipo con menos reputación de esa liga. Su plantilla es generada por el juego.</p>`}
 <div class="row" style="margin-top:18px"><button class="btn pri" data-act="mcStart">Empezar</button><button class="btn ghost" data-act="mcBack">Volver</button></div></div></div>`;
}
function ownParams(o){ const lg=G.leagues[o.lg]; const reps=lg.clubs.map(c=>G.clubs[c].rep).sort((a,b)=>a-b); const med=reps[Math.floor(reps.length/2)];
 const rep=clamp(med+{modesto:-6,medio:-2,ambicioso:3}[o.lvl],45,90); const budget=1e6*Math.pow(10,(rep-50)/20)*{modesto:1,medio:2.2,ambicioso:6}[o.lvl]; return {rep,budget}; }

// ---------- marco ----------
function render(){
 if(U.screen==='mgrCreate') return renderCreate();
 E.clubEnsure(); const m=M(), c=C(), s=E.curSlot(), lg=G.leagues[c.lg]; const pos=E.sortTable(lg.table,lg).indexOf(c.id)+1; const wi=E.winInfo();
 const views={home:vHome,squad:vSquad,lineup:vLineup,locker:vLocker,train:vTrain,market:vMarket,scout:vScout,finance:vFinance,cal:H.vCal,res:H.vRes,tables:H.vTables,comps:H.vComps,hist:H.vHist,world:H.vWorld,news:H.vNews,set:H.vSet};
 const v=views[U.view]?U.view:'home'; const inbox=m.inbox.filter(o=>o.st==='open').length;
 const pend=G.cur&&G.cur.user&&!G.cur.user.done;
 H.app.innerHTML=`<div class="shell"><aside class="side"><div class="brand">Camino a la Leyenda<small>Mánager · ${E.seasonLabel()}</small></div>${MV.map(([k,l])=>`<button class="nav${v===k?' on':''}" data-act="view" data-v="${k}">${l}${k==='market'&&inbox?` <span class="pill gold">${inbox}</span>`:''}${k==='scout'&&m.sc&&m.sc.newR?` <span class="pill acc">${m.sc.newR}</span>`:''}</button>`).join('')}</aside>
 <div class="main"><div class="top" style="background:linear-gradient(90deg,${c.c1||'#1f6feb'}2e,transparent 55%);border-bottom:3px solid ${c.c1||'#1f6feb'}"><div class="who">${badge(c.id,true)}<div><div class="cond" style="font-size:22px;font-weight:700;line-height:1.1">${esc(c.n)}</div><div class="small mut">${esc(m.name)} ${E.flag(m.nat)} · ${esc(lg.n)} · ${pos}º · Directiva ${Math.round(m.conf)}%</div></div></div>
 <div class="next"><div class="small"><span class="mut">${esc(E.fmtDate(s&&s.d))} ·</span> <b>${esc(E.slotDesc(s))}</b></div>${wi.isOpen?`<span class="pill acc">Mercado abierto · ${wi.weeks===0?'cierra hoy':'cierra en '+wi.weeks+' sem.'}</span>`:''}
 <button class="btn pri" data-act="cont">${pend?'Jugar partido ▶':'Continuar ▶'}</button><button class="btn sm" data-act="auto" title="Simula tus próximos 5 partidos con el asistente">Simular 5</button></div></div>
 <div class="content">${pend&&v==='lineup'?`<div class="panel" style="margin-bottom:12px;border-color:var(--acc2)"><b>Partido pendiente:</b> ${esc(G.cur.user.lbl)}. Ajusta el once y pulsa <b>Jugar partido</b>.</div>`:''}${views[v]()}</div></div></div>`;
}

// ---------- despacho ----------
function vHome(){
 const m=M(), c=C(), lg=G.leagues[c.lg]; const ord=E.sortTable(lg.table,lg); const pos=ord.indexOf(c.id)+1; const L=E.lockerStats(); const ev=E.mgrEval(m.lu.xi); const rv=E.mgrReview();
 const nx=E.myNextMatches(4); const from=Math.max(0,Math.min(pos-4,ord.length-7));
 const wages=E.sq().reduce((s,p)=>s+(p.wg||0),0);
 return `<div class="grid g3" style="margin-bottom:14px"><div class="panel"><h3>Objetivo de la directiva</h3><p style="margin:0 0 8px"><b>${esc(m.obj.t)}</b> <span class="mut small">(puesto ${m.obj.pos} o mejor)</span></p><div class="small">Confianza de la directiva: <b class="${m.conf<30?'bad':m.conf>=65?'good':''}">${Math.round(m.conf)}%</b></div>${pct(m.conf)}<p class="small mut">Vas ${pos}º · ${m.rec.w}G ${m.rec.d}E ${m.rec.l}P esta temporada · Reputación de mánager ${Math.round(m.rep)}</p></div>
 <div class="panel"><h3>Vestuario <button class="btn sm ghost" data-act="view" data-v="locker">Ver</button></h3><p style="margin:0"><span class="pill ${L.lvl==='Alta'?'acc':L.lvl==='Baja'?'bad':''}">Moral ${L.lvl}</span> ${L.tags.map(t=>`<span class="pill ${/dividido|frustrado/.test(t)?'bad':'acc'}">${t}</span>`).join(' ')}</p><div class="small" style="margin-top:10px">Química del equipo: <b>${Math.round(ev.chem.gen)}</b></div>${pct(ev.chem.gen)}<p class="small mut">${L.unhappy} descontentos · ${L.conf} conflictos · ${L.fr} buenas relaciones</p></div>
 <div class="panel"><h3>Finanzas <button class="btn sm ghost" data-act="view" data-v="finance">Ver</button></h3><div class="kpi"><div><b class="${c.money<0?'bad':''}">${E.money(c.money)}</b><span>Caja</span></div><div><b>${E.money(wages)}</b><span>Sueldos por semana</span></div></div></div></div>
 <div class="grid g2" style="margin-bottom:14px"><div class="panel"><h3>Próximos partidos <button class="btn sm ghost" data-act="view" data-v="lineup">Preparar once</button></h3>${nx.length?`<table><tbody>${nx.map(x=>`<tr><td class="small mut">${esc(E.fmtDate(G.tl[x.sl].d))}</td><td>${tm(x.h)}</td><td class="mut">vs</td><td>${tm(x.a)}</td><td class="small">${E.rival(x.h,x.a)?`<span class="pill bad">${esc(E.rival(x.h,x.a))}</span>`:''}</td></tr>`).join('')}</tbody></table>`:'<p class="mut">Sin partidos de liga próximos.</p>'}
 <div class="row" style="margin-top:10px">${ev.warns.slice(0,5).map(w=>`<span class="pill ${w[1]}">${esc(w[0])}</span>`).join(' ')}</div></div>
 <div class="panel"><h3>Alertas de plantilla <button class="btn sm ghost" data-act="view" data-v="squad">Plantilla</button></h3>${rv.w.length?rv.w.slice(0,5).map(w=>`<div class="small bad">• ${esc(w)}</div>`).join(''):'<p class="small good">Plantilla equilibrada.</p>'}
 <div class="kpi" style="margin-top:10px"><div><b>${rv.L.desc.length}</b><span>Descontentos</span></div><div><b>${rv.L.venc.length}</b><span>Contratos por vencer</span></div><div><b>${rv.L.lesion.length}</b><span>Lesionados</span></div><div><b>${rv.L.sanc.length}</b><span>Sancionados</span></div></div></div></div>
 <div class="grid g2"><div class="panel"><h3>${esc(lg.n)}</h3><table><tbody>${ord.slice(from,from+7).map((id,i)=>{const r=lg.table[id];return `<tr class="${id===c.id?'me':''}"><td>${from+i+1}</td><td>${tm(id)}</td><td class="n">${r.p}</td><td class="n"><b>${r.pts}</b></td></tr>`;}).join('')}</tbody></table></div>
 <div class="panel"><h3>Noticias del club</h3>${G.news.filter(n=>n.m).slice(0,7).map(n=>`<p class="small" style="margin:6px 0">${esc(n.t)}</p>`).join('')||'<p class="mut">Pulsa Continuar para empezar la temporada.</p>'}</div></div>`;
}

// ---------- plantilla ----------
function statusPills(p){ const a=[]; if(p.inj>0) a.push(`<span class="pill bad">Lesión ${p.inj} sem.</span>`); if(p.ban>0) a.push(`<span class="pill bad">Sanción ${p.ban}</span>`); if((p.ad??100)<100) a.push(`<span class="pill gold">Adaptación ${Math.round(p.ad)}%</span>`); if(p.wo) a.push('<span class="pill bad">Pide salir</span>'); if(p.lf) a.push('<span class="pill">Cedido</span>'); if(p.pre&&p.pre!==M().club) a.push('<span class="pill bad">Precontrato con otro club</span>'); if(p.prm) a.push('<span class="pill acc">Promesa de minutos</span>'); if(p.trp) a.push(`<span class="pill">Aprende ${p.trp}</span>`); return a.join(' '); }
function vSquad(){
 const order={G:0,D:1,M:2,A:3}; const sq=E.sq().sort((a,b)=>order[GRP[a.p]]-order[GRP[b.p]]||b.o-a.o); const rv=E.mgrReview(); const m=M();
 const lists=[['desc','Descontentos'],['sin','Sin minutos'],['venc','Contrato por vencer'],['vuelven','Vuelven de lesión'],['crecen','Están creciendo'],['bajan','Bajando su nivel'],['cesion','Necesitan una cesión'],['noencaja','No encajan en el sistema'],['adapt','En adaptación']];
 return `<h2>Plantilla · ${sq.length} jugadores</h2>
 <div class="grid g2" style="margin-bottom:14px"><div class="panel"><h3>Avisos</h3>${rv.w.length?rv.w.map(w=>`<div class="small bad">• ${esc(w)}</div>`).join(''):'<p class="small good">Sin problemas de estructura.</p>'}</div>
 <div class="panel"><h3>Revisión rápida</h3>${lists.map(([k,l])=>rv.L[k].length?`<div class="small" style="margin:3px 0"><b>${l}:</b> ${rv.L[k].map(p=>`<a href="#" data-act="mPl" data-p="${p.id}">${esc(p.n)}</a>`).join(', ')}</div>`:'').join('')||'<p class="small mut">Nada que revisar.</p>'}</div></div>
 <div class="panel"><div class="scroll"><table><thead><tr><th>Pos</th><th>Jugador</th><th class="n">Edad</th><th class="n">Media</th><th class="n">Pot.</th><th class="n">Forma</th><th>Físico</th><th class="n">Moral</th><th>Rol</th><th class="n">Contrato</th><th class="n">Sueldo</th><th class="n">Valor</th><th class="n">PJ</th><th class="n">G</th><th class="n">A</th></tr></thead><tbody>
 ${sq.map(p=>`<tr><td><span class="pill">${p.p}</span></td><td style="white-space:normal;min-width:180px">${window.FOTOS?FOTOS.html(p,26,"border-radius:50%;vertical-align:middle;margin-right:6px"):""}<a href="#" data-act="mPl" data-p="${p.id}">${E.flag(p.nt)} ${esc(p.n)}</a>${m.lu.cap===p.id?' <span class="pill gold" title="Capitán">C</span>':''} ${statusPills(p)}</td><td class="n">${p.a}</td><td class="n"><b>${p.o}</b>${p.o>(p.o0??p.o)?' <span class="good small">▲</span>':p.o<(p.o0??p.o)?' <span class="bad small">▼</span>':''}</td><td class="n small">${potTxt(p)}</td><td class="n">${fmA(p)}</td><td style="min-width:70px">${pct(p.ft??100)}</td><td class="n ${morCol(p.mor??60)}"><b>${Math.round(p.mor??60)}</b></td>
 <td><select data-chg="sqrole" data-p="${p.id}" style="min-height:34px;padding:4px 8px;font-size:13px">${E.SQROLES.map(r=>`<option${r[0]===p.sr?' selected':''}>${r[0]}</option>`).join('')}</select></td><td class="n ${(p.cy??3)<=1?'bad':''}">${p.cy??'?'} ${(p.cy??3)===1?'temp.':'temp.'}</td><td class="n">${E.money(p.wg||0)}</td><td class="n">${E.money(E.value(p.o,p.a,p.pt))}</td><td class="n">${p.s.ap}</td><td class="n">${p.s.g}</td><td class="n">${p.s.a}</td></tr>`).join('')}</tbody></table></div>
 <p class="small mut">El rol define cuántos minutos espera cada jugador: si juega menos de lo que su rol promete, su moral baja. "Transferible" atrae ofertas de compra y "Cedible", de préstamo, durante el mercado.</p></div>`;
}
function plModal(pid, msg){
 const p=G.players[pid]; if(!p) return; const mine=p.c===M().club; const t=E.traits(p); const rels=mine?E.relsOfPlayer(p.id):[];
 const fits=POS.map(k=>[k,E.posFit(p,k)]).filter(x=>x[1]!=='out');
 const club=G.clubs[p.c];
 let html=`<div class="row"><div><h2 style="margin:0">${E.flag(p.nt)} ${esc(p.n)}</h2><span class="mut">${POSNAME[p.p]} · ${p.a} años · ${esc(club?club.n:'Libre')} · Potencial ${potTxt(p)}</span><div style="margin-top:4px">${mine?statusPills(p):''}</div></div></div>
 ${msg?`<p class="gold" style="font-weight:700">${esc(msg)}</p>`:''}
 ${window.CARD?CARD.profile(p):''}
 <div class="grid g2" style="margin-top:12px"><div><h3>Posiciones</h3>${fits.map(([k,f])=>`<span class="pill" style="background:${FITCOL[f]};color:#fff;margin:2px">${k} · ${E.FITNAME[f]}</span>`).join(' ')}
 <h3 style="margin-top:12px">Personalidad</h3>${[['Liderazgo',t.lid],['Temperamento',t.tmp],['Profesionalidad',t.pro],['Ambición',t.amb],['Lealtad',t.loy]].map(([l,v])=>`<div class="small">${l}</div>${pct(v)}`).join('')}</div>
 <div>${mine?`<h3>Estado</h3><div class="kpi"><div><b class="${morCol(p.mor??60)}">${Math.round(p.mor??60)}</b><span>Moral</span></div><div><b>${Math.round(p.ft??100)}%</b><span>Físico</span></div><div><b>${Math.round(p.ad??100)}%</b><span>Adaptación</span></div><div><b>${fmA(p)}</b><span>Forma</span></div><div><b>${share(p)==null?'–':Math.round(share(p)*100)+'%'}</b><span>Minutos recientes</span></div><div><b>${E.money(p.wg||0)}</b><span>Sueldo/sem · ${p.cy} temp.</span></div></div>
 <h3 style="margin-top:12px">Relaciones</h3>${rels.length?rels.map(([q,r])=>`<div class="small"><b>${esc(G.players[q].n)}</b> · <span class="${['conflicto','mala','rival'].includes(r)?'bad':'good'}">${E.RELNAME[r]}</span></div>`).join(''):'<p class="small mut">Sin relaciones fuertes en el plantel.</p>'}`
 :`<h3>Temporada</h3><div class="kpi"><div><b>${p.s.ap}</b><span>Partidos</span></div><div><b>${p.s.g}</b><span>Goles</span></div><div><b>${p.s.a}</b><span>Asistencias</span></div><div><b>${E.money(E.value(p.o,p.a,p.pt))}</b><span>Valor</span></div><div><b>${p.cy??'?'}</b><span>Años de contrato</span></div></div>`}</div></div>`;
 if(mine){ const inf=E.mgrRenewInfo(p);
  html+=`<h3 style="margin-top:14px">Acciones</h3><div class="row"><select data-chg="sqrole" data-p="${p.id}" data-modal="1" style="max-width:220px">${E.SQROLES.map(r=>`<option${r[0]===p.sr?' selected':''}>${r[0]}</option>`).join('')}</select>
  <button class="btn sm" data-act="mPromise" data-p="${p.id}">Prometer minutos</button><button class="btn sm" data-act="mTalk" data-p="${p.id}" data-k="elogiar">Elogiar</button><button class="btn sm" data-act="mTalk" data-p="${p.id}" data-k="criticar">Criticar</button></div>
  <div class="row" style="margin-top:10px"><label class="small" for="trpos" style="margin:0">Entrenar nueva posición</label><select id="trpos" data-chg="trp" data-p="${p.id}" style="max-width:220px"><option value="">Ninguna</option>${POS.filter(k=>E.posFit(p,k)!=='nat'&&k!=='POR'&&p.p!=='POR').map(k=>`<option value="${k}"${p.trp===k?' selected':''}>${k} · ${POSNAME[k]}${p.alt&&p.alt[k]?` (${Math.round(p.alt[k])}%)`:''}</option>`).join('')}</select></div>
  <div class="row" style="margin-top:10px"><span class="small">Renovar: pide unos <b>${E.money(inf.want)}</b>/sem</span><input type="number" id="rnw" value="${inf.want}" step="500" style="max-width:150px;min-height:38px"><select id="rny" style="max-width:110px;min-height:38px">${[1,2,3,4,5].map(y=>`<option${y===inf.years?' selected':''}>${y}</option>`).join('')}</select><button class="btn sm pri" data-act="mRenew" data-p="${p.id}">Ofrecer renovación</button></div>
  <div class="row" style="margin-top:10px"><button class="btn sm ghost bad" data-act="mRelease" data-p="${p.id}">Rescindir contrato (${E.money(Math.round((p.wg||0)*52*Math.max(1,p.cy||1)*0.5))})</button></div>`; }
 if(!mine){ const rr=M().sc&&M().sc.reps[p.id]; const tk=M().sc&&M().sc.list.find(x=>x.task&&x.task.pid===p.id);
  html+=rr?scoutBox(rr):`<div class="panel" style="margin-top:12px"><h3>Informe de ojeador</h3><p class="small mut">${tk?`${esc(tk.n)} está siguiendo a este jugador.`:'No tienes un informe de este jugador.'}</p>${tk?'':`<button class="btn sm" data-act="scAsk" data-p="${p.id}">Pedir informe</button>`}</div>`; }
 if(!mine&&p.c && G.clubs[p.c] && G.clubs[p.c].lg) html+=`<div class="row" style="margin-top:14px"><button class="btn pri" data-act="mBidOpen" data-p="${p.id}">Hacer una oferta</button>${p.a<=23?`<button class="btn" data-act="mLoanOpen" data-p="${p.id}">Pedir cesión</button>`:''}${(p.cy??3)<=1&&G.slot>=E.windows().W[0]?`<button class="btn" data-act="mPreOpen" data-p="${p.id}">Ofrecer precontrato</button>`:''}</div>`;
 html+=`<div class="row" style="margin-top:14px"><button class="btn" data-act="mClose">Cerrar</button>${window.FOTOS?`<button class="btn ghost" data-act="fotoSet" data-p="${p.id}">${FOTOS.has(p)?'Cambiar foto':'Poner foto'}</button>${FOTOS.has(p)?`<button class="btn ghost" data-act="fotoDel" data-p="${p.id}">Quitar foto</button>`:''}`:''}</div>`;
 modal(html,true);
}

// ---------- alineación ----------
function vLineup(){
 const m=M(), f=E.FORMS[m.tac.form], lu=m.lu, sq=E.sq(); const ev=E.mgrEval(lu.xi);
 const inXI=new Set(lu.xi.filter(x=>x!=null)), inSub=new Set(lu.subs);
 const tok=(id,i)=>{ const pos=f[i][0]; if(id==null) return `<div class="slot empty" data-slot="${i}" style="left:${f[i][1]}%;top:${f[i][2]}%"><div class="dot">${pos}</div><div class="nm">Vacío</div></div>`;
  const p=G.players[id]; const fit=E.posFit(p,pos); const sel=U.sel===id;
  return `<div class="slot${sel?' sel':''}" data-slot="${i}" data-pid="${id}" draggable="true" style="left:${f[i][1]}%;top:${f[i][2]}%" title="${esc(p.n)} · ${pos} · ${E.FITNAME[fit]}">${window.FOTOS&&FOTOS.has(p)?`<div class="dot ph" style="border-color:${FITCOL[fit]};background-image:url(${FOTOS.src(p)})"><span class="r">${p.o}</span></div>`:`<div class="dot" style="border-color:${FITCOL[fit]}">${p.o}</div>`}<div class="nm">${esc(sname(p.n))}${lu.cap===id?' (C)':''}</div><div class="ftb"><i style="width:${p.ft??100}%;${(p.ft??100)<60?'background:#ff6257':''}"></i></div><div class="ps">${pos}${fit!=='nat'?` · ${E.FITNAME[fit]}`:''}</div></div>`; };
 const row=(p,zone)=>`<div class="lrow${U.sel===p.id?' sel':''}" draggable="true" data-pid="${p.id}" data-zone="${zone}"><span class="pill">${p.p}</span><span class="grow">${E.flag(p.nt)} ${esc(p.n)}</span><b>${p.o}</b><span class="small mut" style="width:46px;text-align:right">${Math.round(p.ft??100)}%</span>${p.inj>0?'<span class="pill bad">Les.</span>':p.ban>0?'<span class="pill bad">Sanc.</span>':''}</div>`;
 const xiPl=lu.xi.filter(x=>x!=null).map(id=>G.players[id]);
 const pick=(k,l)=>`<div><label class="small" for="lu_${k}" style="margin:0 0 4px">${l}</label><select id="lu_${k}" data-chg="lu" data-k="${k}" style="min-height:38px">${xiPl.map(p=>`<option value="${p.id}"${lu[k]===p.id?' selected':''}>${esc(p.n)}</option>`).join('')}</select></div>`;
 const bars=[['Defensa',ev.def],['Mediocampo',ev.mid],['Ataque',ev.att]];
 const mx=Math.max(...bars.map(b=>b[1]),1);
 return `<h2>Alineación y táctica</h2>
 <div class="row" style="margin-bottom:12px"><div style="min-width:140px"><label class="small" for="frm" style="margin:0 0 4px">Formación</label><select id="frm" data-chg="mForm">${Object.keys(E.FORMS).map(k=>`<option${k===m.tac.form?' selected':''}>${k}</option>`).join('')}</select></div>
 <div style="min-width:170px"><label class="small" for="ply" style="margin:0 0 4px">Estilo de juego</label><select id="ply" data-chg="mStyle" data-k="play">${Object.entries(E.PLAY).map(([k,v])=>`<option value="${k}"${k===(m.tac.play||'equilibrado')?' selected':''}>${v[0]}</option>`).join('')}</select></div>
 <div style="min-width:160px"><label class="small" for="sty" style="margin:0 0 4px">Mentalidad</label><select id="sty" data-chg="mStyle" data-k="style">${Object.entries(E.STYLES).map(([k,v])=>`<option value="${k}"${k===m.tac.style?' selected':''}>${v[0]}</option>`).join('')}</select></div>
 <div style="min-width:160px"><label class="small" for="prs" style="margin:0 0 4px">Presión</label><select id="prs" data-chg="mStyle" data-k="press">${Object.entries(E.PRESS).map(([k,v])=>`<option value="${k}"${k===m.tac.press?' selected':''}>${v[0]}</option>`).join('')}</select></div>
 <div style="min-width:220px"><label class="small" for="rot" style="margin:0 0 4px">Rotación en cada partido</label><select id="rot" data-chg="mRot">${[['manual','Respetar mi once (solo cubrir bajas)'],['best','Siempre el mejor once'],['balanced','Rotación equilibrada'],['heavy','Rotación intensa']].map(([k,l])=>`<option value="${k}"${m.rot.pol===k?' selected':''}>${l}</option>`).join('')}</select></div>
 <label class="small row" style="gap:6px;margin:18px 0 0"><input type="checkbox" data-chg="mCup" ${m.rot.cup?'checked':''}> Rotar en copas de bajo riesgo</label></div>
 <div class="row" style="margin-bottom:12px"><button class="btn sm" data-act="luBest">Once ideal</button><button class="btn sm" data-act="luRot">Aplicar rotación</button><button class="btn sm ghost" data-act="luSP">Elegir lanzadores automáticamente</button><span class="small mut"><b>${esc(E.PLAY[m.tac.play||'equilibrado'][0])}:</b> ${esc(E.PLAY[m.tac.play||'equilibrado'][1])} Arrastra jugadores al campo, al banco o a la lista; o toca uno y luego el lugar.${m.tfam<70?` Familiaridad táctica ${Math.round(m.tfam)}%: el equipo aún aprende el sistema.`:''}</span></div>
 <div class="grid" style="grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);align-items:start" id="lg"><div>
 <div class="pitchv">${f.map((_,i)=>tok(lu.xi[i],i)).join('')}</div>
 <h3 style="margin-top:14px">Banco (${lu.subs.length}/9)</h3><div class="benchz" data-zone="bench">${lu.subs.map(id=>row(G.players[id],'bench')).join('')||'<p class="small mut">Arrastra suplentes aquí.</p>'}</div></div>
 <div class="grid" style="align-content:start"><div class="panel"><h3>Evaluación del once <span class="cond" style="font-size:26px">${ev.str.toFixed(1)}</span></h3>
 ${bars.map(([l,v])=>`<div class="small">${l} · ${v.toFixed(1)}</div>${pct(clamp((v-(mx-25))/25*100,3,100))}`).join('')}<div class="small">Química · ${Math.round(ev.chem.gen)}</div>${pct(ev.chem.gen)}<div class="small">Condición física · ${Math.round(ev.fat)}%</div>${pct(ev.fat)}
 <div class="row" style="margin-top:10px;gap:6px">${ev.warns.map(w=>`<span class="pill ${w[1]}">${esc(w[0])}</span>`).join('')}</div></div>
 <div class="panel"><h3>Capitanía y balón parado</h3><div class="grid g2">${pick('cap','Capitán')}${pick('vice','Vicecapitán')}${pick('pk','Penales')}${pick('fk','Tiros libres')}${pick('ck','Córners')}</div></div>
 <div class="panel"><h3>Roles individuales</h3><div class="scroll"><table><tbody>${f.map((s,i)=>{ const id=lu.xi[i]; if(id==null) return ''; const p=G.players[id]; const rf=E.roleFit(p,s[0],lu.roles[i]||0); return `<tr><td><span class="pill">${s[0]}</span></td><td class="small">${esc(sname(p.n))}</td><td><select data-chg="lurole" data-i="${i}" style="min-height:34px;padding:4px 8px;font-size:13px;min-width:130px">${E.ROLES[s[0]].map((r,j)=>`<option value="${j}"${(lu.roles[i]||0)===j?' selected':''}>${r[0]}</option>`).join('')}</select></td><td class="small ${rf>0?'good':rf<0?'bad':'mut'}">${rf>0?'Ideal':rf<0?'Poco adecuado':'Correcto'}</td></tr>`; }).join('')}</tbody></table></div></div>
 <div class="panel"><h3>Resto del plantel</h3><div class="benchz" data-zone="out">${sq.filter(p=>!inXI.has(p.id)&&!inSub.has(p.id)).sort((a,b)=>b.o-a.o).map(p=>row(p,'out')).join('')||'<p class="small mut">Todos convocados.</p>'}</div></div></div></div>
 <style>@media(max-width:900px){#lg{grid-template-columns:1fr!important}}</style>`;
}
function luDrop(pid, target){
 const m=M(); if(pid==null) return;
 if(target.slot!=null) E.luPlace(pid,target.slot); else if(target.zone==='bench') E.luBench(pid); else if(target.zone==='out') E.luOut(pid);
 U.sel=null; save(); render();
}
let dragPid=null;
document.addEventListener('dragstart',e=>{ const el=e.target.closest&&e.target.closest('[draggable=true][data-pid]'); if(!el||!G||G.mode!=='mgr') return; dragPid=+el.dataset.pid; try{ e.dataTransfer.setData('text/plain',String(dragPid)); e.dataTransfer.effectAllowed='move'; }catch(x){} });
document.addEventListener('dragover',e=>{ if(dragPid==null) return; const t=e.target.closest&&e.target.closest('[data-slot],[data-zone]'); if(t){ e.preventDefault(); t.classList.add('over'); } });
document.addEventListener('dragleave',e=>{ const t=e.target.closest&&e.target.closest('[data-slot],[data-zone]'); if(t) t.classList.remove('over'); });
document.addEventListener('drop',e=>{ if(dragPid==null) return; const t=e.target.closest&&e.target.closest('[data-slot],[data-zone]'); if(!t) return; e.preventDefault(); const pid=dragPid; dragPid=null;
 if(t.dataset.slot!=null) luDrop(pid,{slot:+t.dataset.slot}); else { const z=t.closest('[data-zone]'); luDrop(pid,{zone:z.dataset.zone}); } });
document.addEventListener('dragend',()=>{ dragPid=null; });
document.addEventListener('click',e=>{ if(!G||G.mode!=='mgr'||U.view!=='lineup'||document.querySelector('#ov:not([hidden])')) return; const el=e.target.closest('[data-slot],[data-pid],[data-zone]'); if(!el) return;
 const pid=el.dataset.pid!=null?+el.dataset.pid:null; const slot=el.dataset.slot!=null?+el.dataset.slot:null;
 if(U.sel==null){ if(pid!=null){ U.sel=pid; render(); } return; }
 if(pid===U.sel){ U.sel=null; render(); return; }
 if(slot!=null) return luDrop(U.sel,{slot}); const z=el.closest('[data-zone]'); if(z) return luDrop(U.sel,{zone:z.dataset.zone});
});

// ---------- vestuario ----------
function moodReason(p){ const exp=E.SQROLES.find(r=>r[0]===p.sr); const sh=share(p); const r=[];
 if(sh!=null&&exp&&sh<exp[1]-0.25) r.push('juega menos de lo que su rol promete'); if(p.wg<E.wantWage(p)*0.65&&p.o>=C().rep-2) r.push('cree que cobra poco'); if(p.wo) r.push('quiere salir'); if(p.prm) r.push('espera los minutos prometidos');
 const rel=E.relsOfPlayer(p.id).filter(x=>x[1]==='conflicto'); if(rel.length) r.push('en conflicto con '+rel.map(x=>sname(G.players[x[0]].n)).join(', ')); return r.join(' · ')||((p.mor??60)>=65?'contento':'tranquilo'); }
function vLocker(){
 const m=M(), L=E.lockerStats(), ch=E.chem(m.lu.xi); const sq=E.sq().sort((a,b)=>(a.mor??60)-(b.mor??60));
 const rels=m.rel.filter(r=>G.players[r[0]]&&G.players[r[1]]&&G.players[r[0]].c===m.club&&G.players[r[1]].c===m.club);
 const groups={}; rels.forEach(r=>{ (groups[r[2]]=groups[r[2]]||[]).push(r); });
 const cb=[['General',ch.gen],['Entre titulares',ch.tit],['Defensa',ch.def],['Mediocampo',ch.mid],['Ataque',ch.att],['Entre líneas',ch.links],['Vestuario',ch.vest],['Familiaridad táctica',ch.tfam],['Adaptación al entrenador',ch.coach],['Adaptación de los jugadores',ch.adapt]];
 const ad=E.sq().filter(p=>(p.ad??100)<100);
 return `<h2>Vestuario</h2><div class="kpi" style="margin-bottom:14px"><div><b class="${L.lvl==='Alta'?'good':L.lvl==='Baja'?'bad':''}">${L.lvl}</b><span>Moral colectiva (${Math.round(L.tm)})</span></div><div><b>${Math.round(ch.gen)}</b><span>Química general</span></div><div><b>${L.conf}</b><span>Conflictos</span></div><div><b>${L.fr}</b><span>Buenas relaciones</span></div><div><b>${L.unhappy}</b><span>Descontentos</span></div><div><b>${L.leaders.length}</b><span>Líderes</span></div></div>
 <p>${L.tags.map(t=>`<span class="pill ${/dividido|frustrado/.test(t)?'bad':'acc'}">${t}</span>`).join(' ')||'<span class="pill">Vestuario estable</span>'}</p>
 <div class="grid g2" style="margin-bottom:14px"><div class="panel"><h3>Química</h3>${cb.map(([l,v])=>`<div class="small">${l} · ${Math.round(v)}</div>${pct(v)}`).join('')}<p class="small mut">Sube con el tiempo que los jugadores llevan juntos, las buenas relaciones, la nacionalidad compartida, la adaptación y la familiaridad con tu táctica. Cambiar de formación o fichar mucho la baja al principio.</p></div>
 <div class="grid" style="align-content:start"><div class="panel"><h3>Charla con el plantel</h3><p class="small mut">Una por semana.</p><div class="row"><button class="btn sm" data-act="mTeamTalk" data-k="motivar">Motivar</button><button class="btn sm" data-act="mTeamTalk" data-k="exigir">Exigir más</button><button class="btn sm" data-act="mTeamTalk" data-k="calma">Transmitir calma</button></div></div>
 <div class="panel"><h3>Líderes</h3>${L.leaders.map(p=>`<div class="small">★ <a href="#" data-act="mPl" data-p="${p.id}">${esc(p.n)}</a> · liderazgo ${Math.round(E.traits(p).lid)}${m.lu.cap===p.id?' · capitán':''}</div>`).join('')||'<p class="small mut">Ningún líder natural en el plantel.</p>'}</div>
 <div class="panel"><h3>Relaciones</h3>${Object.keys(E.RELNAME).filter(k=>groups[k]).map(k=>`<div class="small" style="margin:4px 0"><b class="${['conflicto','mala','rival'].includes(k)?'bad':'good'}">${E.RELNAME[k]}:</b> ${groups[k].map(r=>`${esc(sname(G.players[r[0]].n))} y ${esc(sname(G.players[r[1]].n))}`).join(' · ')}</div>`).join('')||'<p class="small mut">Sin relaciones destacadas.</p>'}</div></div></div>
 <div class="grid g2"><div class="panel"><h3>Moral de cada jugador</h3><table><tbody>${sq.map(p=>`<tr><td><a href="#" data-act="mPl" data-p="${p.id}">${esc(p.n)}</a><div class="small mut" style="white-space:normal">${esc(moodReason(p))}</div></td><td style="width:30%">${pct(p.mor??60)}</td><td class="n ${morCol(p.mor??60)}"><b>${Math.round(p.mor??60)}</b></td></tr>`).join('')}</tbody></table></div>
 <div class="panel"><h3>Adaptación</h3>${ad.length?ad.map(p=>`<div class="small">${esc(p.n)} · ${p.a} años</div>${pct(p.ad)}`).join(''):'<p class="small mut">Todos los jugadores están adaptados.</p>'}<p class="small mut">Los fichajes y juveniles necesitan semanas para adaptarse; compatriotas en el plantel y el entrenamiento táctico aceleran el proceso.</p>
 <h3 style="margin-top:12px">Promesas activas</h3>${E.sq().filter(p=>p.prm).map(p=>`<div class="small">${esc(p.n)} · ${Math.max(0,p.prm.until-(G.wk||0))} semanas para cumplirle</div>`).join('')||'<p class="small mut">No hay promesas pendientes.</p>'}</div></div>`;
}

// ---------- entrenamiento ----------
function vTrain(){
 const m=M(); const tr=m.train; const desc={equilibrado:'Progreso general.',fisico:'Menos lesiones y menos desgaste en los partidos.',tactico:'El equipo aprende tu sistema más rápido y se adapta antes.',ataque:'Pequeño plus ofensivo.',defensa:'Pequeño plus defensivo.',recuperacion:'Recuperación física rápida entre partidos.'};
 const young=E.sq().filter(p=>p.a<=21).sort((a,b)=>b.pt-a.pt);
 const learners=E.sq().filter(p=>p.trp);
 return `<h2>Entrenamiento</h2><div class="grid g3">${Object.entries(E.TRAIN).map(([k,l])=>`<button class="panel" style="text-align:left;cursor:pointer;${tr.focus===k?'border-color:var(--acc);box-shadow:0 0 0 2px var(--acc) inset':''}" data-act="mTrain" data-k="${k}"><b>${l}</b><div class="small mut">${desc[k]}</div></button>`).join('')}</div>
 <h3 style="margin-top:18px">Intensidad</h3><div class="grid g3">${[['suave','Suave','Recuperas más, progresas menos.'],['normal','Normal','Equilibrado.'],['intensa','Intensa','Los jóvenes crecen más al final de temporada, pero sube el cansancio y el riesgo de lesión.']].map(([k,l,d])=>`<button class="panel" style="text-align:left;cursor:pointer;${tr.int===k?'border-color:var(--acc);box-shadow:0 0 0 2px var(--acc) inset':''}" data-act="mInt" data-k="${k}"><b>${l}</b><div class="small mut">${d}</div></button>`).join('')}</div>
 <div class="grid g2" style="margin-top:18px"><div class="panel"><h3>Nuevas posiciones</h3>${learners.length?learners.map(p=>`<div class="small">${esc(p.n)} → ${POSNAME[p.trp]}</div>${pct((p.alt&&p.alt[p.trp])||0)}`).join(''):'<p class="small mut">Ningún jugador aprende otra posición. Asígnalo desde su ficha en Plantilla: al completarlo, la posición pasa a ser natural.</p>'}</div>
 <div class="panel"><h3>Desarrollo de juveniles</h3>${young.length?`<table><tbody>${young.map(p=>`<tr><td><a href="#" data-act="mPl" data-p="${p.id}">${esc(p.n)}</a></td><td class="n">${p.a}</td><td class="n"><b>${p.o}</b></td><td class="n small">pot. ${potTxt(p)}</td><td class="n small">${Math.round(p.sm||0)} min</td></tr>`).join('')}</tbody></table>`:'<p class="small mut">No hay juveniles en el plantel.</p>'}<p class="small mut">Los menores de 24 que suman muchos minutos crecen más al final de temporada.</p></div></div>`;
}

// ---------- fichajes ----------
function vMarket(){
 const m=M(), c=C(), wi=E.winInfo(); const f=U.mf||(U.mf={pos:'all',maxAge:'',minO:'',maxVal:'',lg:'all',q:''});
 const res=U.mres||[]; const inc=m.inbox.filter(o=>o.st==='open');
 const wages=E.sq().reduce((s,p)=>s+(p.wg||0),0); const listed=E.sq().filter(p=>p.sr==='Transferible'||p.sr==='Cedible'||p.wo);
 const log=(G.trlog||[]).filter(t=>t.fee>0||t.o>=76||E.isUser(t.f)||E.isUser(t.t)).slice(0,30);
 return `<h2>Fichajes</h2><div class="grid g3" style="margin-bottom:14px"><div class="panel"><h3>${esc(wi.name)} ${wi.isOpen?'<span class="pill acc">Abierto</span>':'<span class="pill">Cerrado</span>'}</h3><p class="small">${wi.isOpen?`Cierra el ${esc(E.fmtDate(wi.closeDate))}`:`Se abre ${wi.openDate?'el '+esc(E.fmtDate(wi.openDate)):'en la próxima pretemporada'}`}.</p><p class="small mut">Fuera del mercado solo puedes ofrecer precontratos (desde enero, a jugadores con contrato por vencer) y renovar.</p></div>
 <div class="panel"><h3>Presupuesto</h3><div class="kpi"><div><b class="${c.money<0?'bad':''}">${E.money(c.money)}</b><span>Caja disponible</span></div><div><b>${E.money(wages)}</b><span>Sueldos por semana</span></div></div></div>
 <div class="panel"><h3>Ofertas por tus jugadores</h3>${inc.length?inc.map(o=>{ const p=G.players[o.pid]; return `<div style="border-bottom:1px solid var(--line);padding:6px 0"><div class="small"><b>${esc(G.clubs[o.cid].n)}</b> ${o.type==='loan'?'pide en préstamo a':`ofrece <b>${E.money(o.fee)}</b> por`} <b>${esc(p?p.n:'?')}</b></div><div class="row" style="margin-top:4px"><button class="btn sm pri" data-act="mOff" data-i="${o.id}" data-k="accept">Aceptar</button>${o.type==='buy'?`<input type="number" id="ctr_${o.id}" value="${Math.round(o.fee*1.2/1e5)*1e5}" step="100000" style="max-width:130px;min-height:34px"><button class="btn sm" data-act="mOff" data-i="${o.id}" data-k="counter">Contraofertar</button>`:''}<button class="btn sm ghost" data-act="mOff" data-i="${o.id}" data-k="reject">Rechazar</button></div></div>`; }).join(''):'<p class="small mut">Sin ofertas. Marca jugadores como transferibles o cedibles para recibirlas en el mercado.</p>'}</div></div>
 <div class="panel" style="margin-bottom:14px"><h3>Buscar jugadores</h3><div class="grid g3"><div><label class="small" for="fq">Nombre</label><input type="text" id="fq" value="${esc(f.q)}"></div>
 <div><label class="small" for="fpos">Posición</label><select id="fpos"><option value="all">Todas</option>${[['G','Porteros'],['D','Defensas'],['M','Mediocampistas'],['A','Delanteros']].concat(POS.map(k=>[k,POSNAME[k]])).map(([k,l])=>`<option value="${k}"${f.pos===k?' selected':''}>${l}</option>`).join('')}</select></div>
 <div><label class="small" for="flg">Liga</label><select id="flg"><option value="all">Todas</option>${E.allL().map(l=>`<option value="${l}"${f.lg===l?' selected':''}>${esc(G.leagues[l].n)}</option>`).join('')}</select></div>
 <div><label class="small" for="fage">Edad máxima</label><input type="number" id="fage" value="${esc(f.maxAge)}" min="16" max="40"></div><div><label class="small" for="fo">Media mínima</label><input type="number" id="fo" value="${esc(f.minO)}" min="40" max="99"></div><div><label class="small" for="fv">Valor máximo (€)</label><input type="number" id="fv" value="${esc(f.maxVal)}" step="1000000"></div></div>
 <div class="row" style="margin-top:10px"><button class="btn pri" data-act="mSearch">Buscar</button></div>
 ${res.length?`<div class="scroll" style="margin-top:12px"><table><thead><tr><th>Pos</th><th>Jugador</th><th class="n">Edad</th><th class="n">Media</th><th>Club</th><th class="n">Valor</th><th class="n">Contrato</th><th></th></tr></thead><tbody>${res.filter(p=>G.players[p.id]&&p.c!==m.club).map(p=>`<tr><td><span class="pill">${p.p}</span></td><td><a href="#" data-act="mPl" data-p="${p.id}">${E.flag(p.nt)} ${esc(p.n)}</a>${p.wo?' <span class="pill acc">Quiere salir</span>':''}</td><td class="n">${p.a}</td><td class="n"><b>${p.o}</b></td><td>${tm(p.c)}</td><td class="n">${E.money(E.value(p.o,p.a,p.pt))}</td><td class="n ${(p.cy??3)<=1?'good':''}">${p.cy??'?'} temp.</td><td><button class="btn sm" data-act="mPl" data-p="${p.id}">Ver</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="small mut" style="margin-top:10px">Usa los filtros y pulsa Buscar.</p>'}</div>
 <div class="grid g2"><div class="panel"><h3>Tu lista de salidas</h3>${listed.length?listed.map(p=>`<div class="small"><a href="#" data-act="mPl" data-p="${p.id}">${esc(p.n)}</a> · ${esc(p.sr||'')}${p.wo?' · pide salir':''}</div>`).join(''):'<p class="small mut">Ningún jugador en la lista de salidas.</p>'}</div>
 <div class="panel"><h3>Mercado mundial</h3>${log.length?`<div class="scroll" style="max-height:360px;overflow:auto"><table><tbody>${log.map(t=>`<tr><td class="small mut">${esc(E.fmtDate(t.d))}</td><td class="small">${esc(t.n)}</td><td class="small">${G.clubs[t.f]?esc(G.clubs[t.f].sh):'?'} → ${G.clubs[t.t]?esc(G.clubs[t.t].sh):'?'}</td><td class="n small">${t.fee?E.money(t.fee):'Libre'}</td></tr>`).join('')}</tbody></table></div>`:'<p class="small mut">Sin movimientos todavía.</p>'}</div></div>`;
}
function bidModal(pid,msg,stage,fee){
 const p=G.players[pid]; const c=C(); const s=G.clubs[p.c]; const ask=E.mgrAsk(p); const want=E.wantWage(p);
 if(stage==='terms'||stage==='loan'||stage==='pre'){
  const role=U.brole||'Titular'; const wage=U.bwage||Math.round(want*1.05/100)*100; const will=E.mgrWill(p,wage,role);
  modal(`<h2>${stage==='loan'?'Cesión':stage==='pre'?'Precontrato':'Contrato'} para ${esc(p.n)}</h2>${msg?`<p class="gold" style="font-weight:700">${esc(msg)}</p>`:''}<p class="small mut">${esc(p.n)} pide alrededor de ${E.money(want)}/sem. Un club de más nivel, un buen sueldo y un rol importante lo convencen; jamás iría al eterno rival de su club.</p>
  <div class="grid g3"><div><label class="small" for="bw">Sueldo semanal (€)</label><input type="number" id="bw" value="${wage}" step="500" data-chg="bterm"></div><div><label class="small" for="by">Años</label><select id="by">${[1,2,3,4,5].map(y=>`<option${y===(stage==='loan'?1:4)?' selected':''}>${y}</option>`).join('')}</select></div>
  <div><label class="small" for="br">Rol prometido</label><select id="br" data-chg="bterm">${E.SQROLES.slice(0,7).map(r=>`<option${r[0]===role?' selected':''}>${r[0]}</option>`).join('')}</select></div></div>
  <p class="small">Disposición del jugador: <b class="${will>=60?'good':will>=50?'gold':'bad'}">${will>=60?'Muy dispuesto':will>=50?'Lo está pensando':'Reacio'}</b></p>
  <div class="row"><button class="btn pri" data-act="mSign" data-p="${pid}" data-k="${stage}" data-f="${fee||0}">Presentar la propuesta</button><button class="btn" data-act="mClose">Cancelar</button></div>`); return; }
 modal(`<h2>Oferta por ${esc(p.n)}</h2><p class="small mut">${esc(s.n)} · ${p.o} de media · ${p.a} años · valor ${E.money(E.value(p.o,p.a,p.pt))} · contrato ${p.cy} temp.</p>${msg?`<p class="gold" style="font-weight:700">${esc(msg)}</p>`:''}
 <label class="small" for="bfee">Monto del traspaso (€) · caja: ${E.money(c.money)}</label><input type="number" id="bfee" value="${fee||Math.round(ask*0.9/1e5)*1e5}" step="100000">
 <div class="row" style="margin-top:12px"><button class="btn pri" data-act="mBid" data-p="${pid}">Enviar oferta</button><button class="btn" data-act="mClose">Cancelar</button></div>`);
}

// ---------- directiva y finanzas ----------
function vFinance(){
 const m=M(), c=C(); const sq=E.sq(); const wages=sq.reduce((s,p)=>s+(p.wg||0),0); const top=[...sq].sort((a,b)=>(b.wg||0)-(a.wg||0)).slice(0,10);
 return `<h2>Directiva y finanzas</h2><div class="grid g3" style="margin-bottom:14px"><div class="panel"><h3>Directiva</h3><p style="margin:0"><b>${esc(m.obj.t)}</b></p><div class="small" style="margin-top:8px">Confianza ${Math.round(m.conf)}%</div>${pct(m.conf)}<p class="small mut">${m.conf<25?'Tu puesto corre peligro.':m.conf<50?'La directiva empieza a dudar.':'La directiva confía en tu proyecto.'}</p></div>
 <div class="panel"><h3>Tu carrera</h3><div class="kpi"><div><b>${Math.round(m.rep)}</b><span>Reputación</span></div><div><b>${m.trophies.length}</b><span>Títulos</span></div><div><b>${m.seasons.length}</b><span>Temporadas</span></div></div><div class="row" style="margin-top:10px"><button class="btn sm ghost" data-act="mResignAsk">Renunciar y buscar otro club</button></div></div>
 <div class="panel"><h3>Caja</h3><div class="kpi"><div><b class="${c.money<0?'bad':''}">${E.money(c.money)}</b><span>Disponible</span></div><div><b>${E.money(m.fin.income||0)}</b><span>Ingresos última jornada</span></div><div><b>${E.money(wages)}</b><span>Sueldos por semana</span></div><div><b class="${(m.fin.season||0)<0?'bad':'good'}">${E.money(m.fin.season||0)}</b><span>Balance de la temporada</span></div></div></div></div>
 <div class="grid g2"><div class="panel"><h3>Sueldos más altos</h3><table><tbody>${top.map(p=>`<tr><td>${esc(p.n)}</td><td class="n">${E.money(p.wg||0)}</td><td class="n small">${p.cy} temp.</td></tr>`).join('')}</tbody></table></div>
 <div class="panel"><h3>Temporadas como mánager</h3>${m.seasons.length?`<table><thead><tr><th>Temp.</th><th>Club</th><th class="n">Puesto</th><th>Objetivo</th><th class="n">G-E-P</th></tr></thead><tbody>${m.seasons.slice().reverse().map(r=>`<tr><td>${E.seasonLabel(r.s)}</td><td>${tm(r.club)}</td><td class="n">${r.pos}º</td><td class="small ${r.met?'good':'bad'}">${esc(r.obj)}</td><td class="n">${r.w}-${r.d}-${r.l}</td></tr>`).join('')}</tbody></table>`:'<p class="small mut">Tu primera temporada aparecerá aquí.</p>'}
 ${m.trophies.length?`<h3 style="margin-top:12px">Títulos</h3>${m.trophies.map(t=>`<div class="small gold">★ ${esc(t.n)} · ${E.seasonLabel(t.s)}</div>`).join('')}`:''}</div></div>`;
}

// ---------- flujo de partidos ----------
function stopFor(ev){ if(!ev) return false; save(); render(); if(ev.fired) openFired(); else openLocker(ev); return true; }
function cont(){
 const m=M(); if(m.fired) return openFired();
 if(G.cur&&G.cur.user&&!G.cur.user.done){ E.mgrMatchday(G.cur.user); return preFlow(); }
 const before=G.oid||0;
 for(let g=0;g<40;g++){ const r=E.beginSlot();
  if(r==='none'||r==='market'){ const ev=E.finishSlot(); if(stopFor(ev)) return; if(r==='market'){ save(); render(); return modal(`<h2>Se abre el ${esc(E.winInfo().name.toLowerCase())}</h2><p>Puedes comprar, vender y ceder jugadores hasta el ${esc(E.fmtDate(E.winInfo().closeDate))}. Marca como transferibles o cedibles a los jugadores que quieras vender.</p><div class="row"><button class="btn pri" data-act="mGo" data-v="market">Ir a Fichajes</button><button class="btn" data-act="mClose">Seguir</button></div>`); } continue; }
  if(r==='match'){ E.mgrMatchday(G.cur.user); render(); return preFlow(); }
  if(r==='end'){ const s=E.endSeason(); save(); render(); return openSummary(s); } }
 save(); render();
}
function auto(n){
 const m=M(); if(m.fired) return openFired(); let k=0, w=0,d=0,l=0;
 for(let g=0;g<90&&k<n;g++){
  if(!(G.cur&&G.cur.user&&!G.cur.user.done)){ const r=E.beginSlot(); if(r==='end'){ const s=E.endSeason(); save(); render(); return openSummary(s); } if(r!=='match'){ const ev=E.finishSlot(); if(stopFor(ev)) return; continue; } }
  E.mgrMatchday(G.cur.user); const res=E.mgrQuick(); k++; if(res.gf>res.ga) w++; else if(res.gf<res.ga) l++; else d++;
  const ev=E.finishSlot(); if(ev){ toast(`${k} partidos: ${w}G ${d}E ${l}P`); if(stopFor(ev)) return; }
 }
 save(); render(); toast(`${k} ${k===1?'partido':'partidos'}: ${w}G ${d}E ${l}P`);
}
function xiList(xi){ const f=E.FORMS[M().tac.form]; return xi.map((id,i)=>{ if(id==null) return `<div class="small bad">${f[i][0]} · vacío</div>`; const p=G.players[id]; const fit=E.posFit(p,f[i][0]); return `<div class="small"><span class="pill" style="background:${FITCOL[fit]};color:#fff">${f[i][0]}</span> ${esc(p.n)} <span class="mut">${p.o} · ${Math.round(p.ft??100)}%</span></div>`; }).join(''); }
function openPre(){
 const fx=G.cur.user, m=M(), md=m.md; const opp=fx.h===m.club?fx.a:fx.h; const ev=E.mgrEval(md.xi); const os=E.buildXI(opp).str; const dv=E.rival(fx.h,fx.a);
 const imp={alta:'Alta',media:'Normal',baja:'Baja'}[md.imp];
 modal(`<p class="small mut" style="margin:0 0 8px">${esc(fx.lbl)}</p><div class="board"><div class="t">${badge(fx.h)}${esc(E.teamName(fx.h))}</div><div><div class="sc">vs</div><div class="mn">${fx.neutral?'Campo neutral':'Local: '+esc(E.teamName(fx.h))}</div></div><div class="t r">${esc(E.teamName(fx.a))}${badge(fx.a)}</div></div>
 <p style="margin:12px 0 6px">${dv?`<span class="pill bad">${esc(dv)}</span> `:''}<span class="pill">Importancia ${imp}</span> <span class="small">Tu once ${ev.str.toFixed(1)} · Rival ${os.toFixed(1)}</span></p><p class="small" style="margin:0 0 8px">${(()=>{ const t=E.aiTac(opp); return `Se espera que ${esc(E.teamName(opp))} juegue <b>${esc(E.PLAY[t.play][0])}</b> con <b>${esc(E.PRESS[t.press][0].toLowerCase())}</b>: ${esc(E.PLAY[t.play][1])}`; })()}</p>
 <div class="row" style="gap:6px;margin-bottom:8px">${ev.warns.map(w=>`<span class="pill ${w[1]}">${esc(w[0])}</span>`).join('')}</div>
 <div class="grid g2"><div><b class="small">Once (${esc(m.tac.form)} · ${esc(E.STYLES[m.tac.style][0])})</b>${xiList(md.xi)}</div><div><b class="small">Banco</b>${md.subs.map(id=>`<div class="small">${esc(G.players[id].n)} <span class="mut">${G.players[id].p} · ${G.players[id].o}</span></div>`).join('')}<p class="small mut">${m.rot.pol==='manual'||m.lu.locked?'Usando tu once (solo se cubren bajas).':'El asistente aplicó tu política de rotación.'}</p></div></div>
 <div class="row" style="margin-top:14px"><button class="btn pri" data-act="mLive">Dirigir en vivo</button><button class="btn" data-act="mQuick">Simular</button><button class="btn ghost" data-act="mEditXI">Editar alineación</button></div>`, true);
}
function liveUI(){
 const L=G.live; const f=E.FORMS[M().tac.form]; const [sh,sa]=L.home?[L.gf,L.ga]:[L.ga,L.gf];
 $('#lsc').textContent=`${sh} - ${sa}`; $('#lmin').textContent=L.min+"'";
 $('#lon').innerHTML=L.on.map((id,i)=>{ if(id==null) return `<div class="small bad">${f[i][0]} · expulsado</div>`; const p=G.players[id]; return `<div class="lrow"><span class="pill">${f[i][0]}</span><span class="grow small">${esc(sname(p.n))}${L.yc[id]?' 🟨':''}</span><span style="width:60px">${pct(L.cond[id])}</span><b class="small" style="width:28px;text-align:right">${L.rat[id].toFixed(1)}</b></div>`; }).join('');
 $('#lsubs').innerHTML=L.subsLeft>0&&!L.done?`<div class="row" style="gap:6px"><select id="sOut" style="min-height:36px;font-size:13px;max-width:48%">${L.on.filter(x=>x!=null).map(id=>`<option value="${id}"${L.pend&&L.pend.inj===id?' selected':''}>Sale: ${esc(sname(G.players[id].n))} (${Math.round(L.cond[id])}%)</option>`).join('')}</select><select id="sIn" style="min-height:36px;font-size:13px;max-width:48%">${L.bench.map(id=>`<option value="${id}">Entra: ${esc(sname(G.players[id].n))} (${G.players[id].p} ${G.players[id].o})</option>`).join('')}</select><button class="btn sm" data-act="lmSub">Cambio (${L.subsLeft})</button></div>`:`<p class="small mut">${L.done?'':'Sin cambios disponibles.'}</p>`;
 const ss=E.mgrStats(L); const so=L.home?[0,1]:[1,0]; const row=(l,v,fmt)=>`<div class="msr"><b>${fmt?fmt(v[so[0]]):v[so[0]]}</b><span>${l}</span><b>${fmt?fmt(v[so[1]]):v[so[1]]}</b></div>`;
 $('#lstats').innerHTML=`<div class="msb"><i style="width:${ss.poss[so[0]]}%"></i></div>`+row('Posesión %',ss.poss)+row('Remates (a puerta)',ss.sh.map((x,i)=>x+' ('+ss.sot[i]+')'))+row('xG',ss.xg,x=>x.toFixed(1))+row('Córners',ss.cor)+row('Faltas',ss.fou)+row('Tarjetas',ss.yc.map((x,i)=>x+(ss.rc[i]?' 🟥'+ss.rc[i]:'')));
 $('#lsty').innerHTML=Object.entries(E.STYLES).map(([k,v])=>`<button class="btn sm${L.style===k?' on':''}" data-act="lmSty" data-k="${k}"${L.done?' disabled':''}>${v[0]}</button>`).join('');
}
function feed(lines){ const fd=$('#lfeed'); if(!fd) return; for(const l of lines){ const p=document.createElement('p'); p.className=l.c; p.innerHTML=`<b>${l.m}'</b>`; p.appendChild(document.createTextNode(l.t)); fd.appendChild(p); } fd.scrollTop=fd.scrollHeight; }
// ---------- vista 2D del partido ----------
const POSXY={POR:[[50,92]],DFC:[[38,77],[62,77],[50,79]],LD:[[86,70]],LI:[[14,70]],MCD:[[50,60],[38,61],[62,61]],MC:[[36,48],[64,48],[50,50]],MCO:[[50,35],[33,36],[67,36]],ED:[[84,26]],EI:[[16,26]],DC:[[42,15],[58,15],[50,13]]};
const PW=1050, PH=680; const V2={timers:[],bx:50,by:50,s:0,z:1};
function colsOf(cid,alt){ const c=G.clubs[cid]; const p=c&&c.c1?[c.c1,c.c2||'#ffffff']:['#1f6feb','#ffffff']; return alt?['#f4f4f4','#222']:p; }
function pitch2d(L){ const me=M().club; const mc=colsOf(me), oc0=colsOf(L.opp); const oc=oc0[0].toLowerCase()===mc[0].toLowerCase()?colsOf(L.opp,true):oc0;
 const ln='stroke="rgba(255,255,255,.6)" stroke-width="3" fill="none"';
 const dots=(pre,c,n)=>Array.from({length:11},(_,i)=>`<g id="${pre}${i}" class="p2d"><circle r="21" fill="${c[0]}" stroke="${c[1]}" stroke-width="3.5"/><text text-anchor="middle" dy="6" font-size="18" font-weight="700" fill="${c[1]}">${i+1}</text></g>`).join('');
 return `<svg viewBox="0 0 ${PW} ${PH}" id="l2d" role="img" aria-label="Vista 2D del partido" style="width:100%;height:auto;border-radius:12px;background:repeating-linear-gradient(90deg,var(--turf) 0 9.09%,var(--turf2) 9.09% 18.18%)">
 <rect x="6" y="6" width="${PW-12}" height="${PH-12}" ${ln}/><line x1="${PW/2}" y1="6" x2="${PW/2}" y2="${PH-6}" ${ln}/><circle cx="${PW/2}" cy="${PH/2}" r="75" ${ln}/>
 <rect x="6" y="${PH*.21}" width="${PW*.157}" height="${PH*.58}" ${ln}/><rect x="${PW-6-PW*.157}" y="${PH*.21}" width="${PW*.157}" height="${PH*.58}" ${ln}/>
 <rect x="6" y="${PH*.37}" width="${PW*.052}" height="${PH*.26}" ${ln}/><rect x="${PW-6-PW*.052}" y="${PH*.37}" width="${PW*.052}" height="${PH*.26}" ${ln}/>
 <rect x="0" y="${PH*.44}" width="6" height="${PH*.12}" fill="#fff"/><rect x="${PW-6}" y="${PH*.44}" width="6" height="${PH*.12}" fill="#fff"/>
 ${dots('u',mc)}${dots('o',oc)}<g id="bl" class="b2d"><circle r="9" fill="#fff" stroke="#111" stroke-width="2"/></g>
 <text id="gl2d" x="${PW/2}" y="${PH/2+20}" text-anchor="middle" font-size="90" font-weight="800" fill="#fff" stroke="#000" stroke-width="3" opacity="0" style="font-family:'Barlow Condensed',sans-serif;transition:opacity .3s">¡GOL!</text></svg>`; }
function oppSlots(S){ const cnt={}; return S.pl.map(x=>{ const l=POSXY[x.pos]||[[50,50]]; const k=cnt[x.pos]=(cnt[x.pos]||0)+1; const b=l[(k-1)%l.length]; return [b[1], 100-b[0]+(k>l.length?8:0)]; }); }
function place2d(){ const L=G.live; if(!L||!$('#l2d')) return; const f=E.FORMS[M().tac.form]; const {bx,by,s,z}=V2;
 const fwd=[-4,4,12,17][z]||0, back=[-8,0,8,12][z]||0;
 const put=(el,X,Y,gk)=>{ X+=(bx-X)*(gk?0.04:0.12); Y+=(by-Y)*(gk?0.05:0.15); X=clamp(X,2,98); Y=clamp(Y,3,97); el.style.transform=`translate(${X*PW/100}px,${Y*PH/100}px)`; el.style.opacity=1; };
 for(let i=0;i<11;i++){ const el=$('#u'+i); if(!el) continue; if(L.on[i]==null){ el.style.opacity=0; continue; } const gk=f[i][0]==='POR'; const d=(s===0?fwd:-back)*(gk?0.2:1); put(el,100-f[i][2]+d,f[i][1],gk); }
 const S1=L.st.S[1], os=oppSlots(S1);
 for(let i=0;i<11;i++){ const el=$('#o'+i); if(!el) continue; const x=S1.pl[i]; if(!x){ el.style.opacity=0; continue; } const gk=x.pos==='POR'; const d=(s===1?fwd:-back)*(gk?0.2:1); put(el,os[i][0]-d,os[i][1],gk); }
 $('#bl').style.transform=`translate(${clamp(bx,0.5,99.5)*PW/100}px,${clamp(by,1,99)*PH/100}px)`; }
function step2d(e){ const L=G.live; if(!L) return; const mine=e.s===0; const dir=x=>mine?x:100-x;
 V2.s=e.s; V2.z=Math.min(3,e.z);
 if(e.k==='shot'){ V2.bx=dir(100-e.d); V2.by=e.w; place2d();
  V2.timers.push(setTimeout(()=>{ const gy=e.r==='goal'?47+Math.random()*6:e.r==='save'?44+Math.random()*12:e.r==='post'?44:(e.w<50?32:68);
   V2.bx=dir(e.r==='goal'?100.4:e.r==='miss'?101:98.5); V2.by=gy; place2d();
   if(e.r==='goal'){ const g=$('#gl2d'); if(g){ g.textContent=mine?'¡GOL!':'Gol rival'; g.style.opacity=1; V2.timers.push(setTimeout(()=>g.style.opacity=0,1400)); } } },260)); return; }
 if(e.k==='cor'){ V2.bx=dir(99.5); V2.by=Math.random()<.5?1.5:98.5; V2.z=3; }
 else if(e.k==='fk'){ V2.bx=dir(76); V2.by=25+Math.random()*50; }
 else if(e.k==='pen'){ V2.bx=dir(89); V2.by=50; V2.z=3; }
 else { V2.bx=dir([18,46,74][Math.min(2,e.z)]+Math.random()*8-4); V2.by=V2.by*0.45+(12+Math.random()*76)*0.55; }
 place2d(); }
function anim2d(span){ const L=G.live; V2.timers.forEach(clearTimeout); V2.timers=[]; if(!L||!U.v2d||!$('#l2d')) return; const es=L.trNew||[];
 if(!es.length){ V2.by+=Math.random()*6-3; place2d(); return; }
 es.forEach((e,i)=>V2.timers.push(setTimeout(()=>step2d(e),span*i/es.length))); }
function startLiveM(){
 closeModal(); const L=E.mgrMatchStart(); const fx=L.fx;
 modal(`<p class="small mut" style="margin:0 0 8px">${esc(fx.lbl)}${L.derby?' · '+esc(L.derby):''}</p><div class="board"><div class="t">${badge(fx.h)}${esc(E.teamName(fx.h))}</div><div><div class="sc" id="lsc">0 - 0</div><div class="mn" id="lmin">0'</div></div><div class="t r">${esc(E.teamName(fx.a))}${badge(fx.a)}</div></div>
 <div class="grid" style="grid-template-columns:minmax(0,1.2fr) minmax(0,1fr);margin-top:12px" id="lmg"><div><div id="l2dw"${U.v2d?'':' hidden'}>${pitch2d(L)}</div><div class="feed" id="lfeed" aria-live="polite" style="${U.v2d?'height:170px;margin-top:8px':''}"></div><div id="lmsg"></div></div><div><div id="lstats" class="mstats"></div><b class="small">En cancha · condición · nota</b><div id="lon"></div><div id="lsubs" style="margin-top:8px"></div><div class="tabs" id="lsty" style="margin-top:8px"></div><div class="row" style="gap:6px;margin-top:6px"><select id="lply" data-chg="lplay" style="min-height:36px;font-size:13px;max-width:48%" aria-label="Estilo de juego">${Object.entries(E.PLAY).map(([k,v])=>`<option value="${k}"${k===L.play?' selected':''}>${v[0]}</option>`).join('')}</select><select id="lprs" data-chg="lpress" style="min-height:36px;font-size:13px;max-width:48%" aria-label="Presión">${Object.entries(E.PRESS).map(([k,v])=>`<option value="${k}"${k===L.press?' selected':''}>${v[0]}</option>`).join('')}</select></div></div></div>
 <div class="row" style="margin-top:10px" id="lctl"><button class="btn sm" data-act="lm2d" id="l2db">Vista 2D: ${U.v2d?'sí':'no'}</button><button class="btn sm" data-act="lmSpeed">Velocidad ×<span id="lsx">${U.mult||1}</span></button><button class="btn sm" data-act="lmPause" id="lpb">Pausa</button><button class="btn sm ghost" data-act="lmRest">Simular el resto</button></div><style>@media(max-width:700px){#lmg{grid-template-columns:1fr!important}}</style>`, true);
 feed(L.log); liveUI(); V2.bx=50; V2.by=50; V2.s=0; V2.z=1; place2d(); runM();
}
function tickMs(){ return U.v2d?Math.max(120,900/(U.mult||1)):Math.max(8,(G.opts.speed||110)/(U.mult||1)); }
function runM(){ clearInterval(U.timer); U.timer=setInterval(()=>{ const L=G.live; if(!L){ clearInterval(U.timer); return; }
 const out=E.mgrTick(L); feed(out); liveUI(); anim2d(tickMs());
 if(out.some(l=>l.ht)){ clearInterval(U.timer); $('#lmsg').innerHTML=`<div class="chance"><b>Descanso.</b> ¿Qué les dices en el vestuario?<div class="opts"><button class="btn" data-act="lmTalk" data-k="motivar">Motivar</button><button class="btn" data-act="lmTalk" data-k="exigir">Exigir más</button><button class="btn" data-act="lmTalk" data-k="calma">Transmitir calma</button></div></div>`; return; }
 if(L.pend){ clearInterval(U.timer); $('#lmsg').innerHTML=`<div class="chance"><b>¡Lesión!</b> Elige el cambio en el panel o sigue con uno menos.<div class="opts"><button class="btn" data-act="lmInjAuto">Que el asistente elija el cambio</button><button class="btn ghost" data-act="lmInj10">Seguir con uno menos</button></div></div>`; return; }
 if(L.done){ clearInterval(U.timer); $('#lctl').innerHTML='<button class="btn pri" data-act="lmEnd">Ver resumen</button>'; }
 }, tickMs()); }
function preFlow(){ const fx=G.cur.user; if(!fx.pr){ fx.pr=1; const pc=E.pressPre(fx); if(pc) return openPress(pc,openPre); } openPre(); }
function openReport(r){ U.lastRep=r;
 const fx=r.fx; const [sh,sa]=r.home?[r.gf,r.ga]:[r.ga,r.gf]; const won=r.gf>r.ga, lost=r.gf<r.ga;
 const pl=Object.keys(r.rating).map(Number).sort((a,b)=>r.rating[b]-r.rating[a]);
 const gA={}; r.sc.forEach(([s,a])=>{ gA[s]=(gA[s]||[0,0]); gA[s][0]++; if(a!=null){ gA[a]=(gA[a]||[0,0]); gA[a][1]++; } });
 modal(`<p class="small mut" style="margin:0 0 8px">${esc(fx.lbl)}</p><div class="board"><div class="t">${badge(fx.h)}${esc(E.teamName(fx.h))}</div><div><div class="sc">${sh} - ${sa}</div><div class="mn">${r.pen?'Penales: gana '+esc(E.teamName(r.pen)):'Final'}</div></div><div class="t r">${esc(E.teamName(fx.a))}${badge(fx.a)}</div></div>
 <h2 class="${won?'good':lost?'bad':''}" style="margin-top:12px">${won?'Victoria':lost?'Derrota':'Empate'}</h2>${r.stats?statsTable(r):''}${matchViz(r)}
 <div class="grid g2"><div><table><thead><tr><th>Jugador</th><th class="n">G/A</th><th class="n" title="Remates (a puerta)">Rem.</th><th class="n" title="Pases clave">P. clave</th><th class="n" title="Quites e intercepciones">Quites</th><th class="n" title="Duelos aéreos ganados">Aéreos</th><th class="n">Nota</th></tr></thead><tbody>${pl.map(id=>{ const q=(r.ps&&r.ps[id])||{}; return `<tr class="${id===r.motm?'me':''}"><td>${esc(G.players[id].n)}${id===r.motm?' ★':''}${q.err?' <span class="pill bad" title="Error que terminó en remate">Error</span>':''}</td><td class="n">${gA[id]?gA[id][0]+'/'+gA[id][1]:''}</td><td class="n">${q.sh?q.sh+' ('+q.sot+')':''}</td><td class="n">${q.kp||''}</td><td class="n">${q.tk||''}</td><td class="n">${q.aer||''}</td><td class="n"><b>${r.rating[id].toFixed(1)}</b></td></tr>`; }).join('')}</tbody></table></div>
 <div>${r.oc.length?`<p class="small">Goles rivales: ${esc(r.oc.map(id=>G.players[id]?G.players[id].n:'').join(', '))}</p>`:''}${r.bans.length?`<p class="small bad">Sanciones: ${esc(r.bans.join(', '))}</p>`:''}${r.inj.length?`<p class="small bad">Lesionados: ${esc(r.inj.map(id=>G.players[id].n+' ('+G.players[id].inj+' sem.)').join(', '))}</p>`:''}<p class="small mut">Moral del plantel: ${Math.round(E.teamMor())} · Química ${Math.round(E.chem(M().lu.xi).gen)}</p></div></div>
 <div class="row" style="margin-top:14px"><button class="btn pri" data-act="mAfter">Continuar</button></div>`, true);
}
function statsTable(r){ const s=r.stats, o=r.home?[0,1]:[1,0]; const fx=r.fx;
 const rows=[['Posesión',s.poss,x=>x+'%'],['Remates',s.sh],['Remates a puerta',s.sot],['Goles esperados (xG)',s.xg,x=>x.toFixed(2)],['Ocasiones claras',s.big],['Pases (precisión)',s.pas.map((x,i)=>x+' ('+s.pac[i]+'%)')],['Contragolpes',s.cnt],['Robos por presión alta',s.prs],['Recuperaciones',s.tk],['Duelos aéreos ganados',s.aer,x=>x+'%'],['Córners',s.cor],['Faltas',s.fou],['Fueras de juego',s.off],['Atajadas',s.sav],['Errores graves',s.err],['Amarillas',s.yc],['Rojas',s.rc]];
 return `<div class="scroll" style="margin-bottom:12px"><table class="mst"><thead><tr><th class="n">${esc(E.teamName(fx.h))}</th><th style="text-align:center">Estadísticas</th><th>${esc(E.teamName(fx.a))}</th></tr></thead><tbody>${rows.map(([l,v,f])=>`<tr><td class="n"><b>${f?f(v[o[0]]):v[o[0]]}</b></td><td style="text-align:center" class="small mut">${l}</td><td><b>${f?f(v[o[1]]):v[o[1]]}</b></td></tr>`).join('')}</tbody></table></div>`; }
// mapa de remates (cancha horizontal: mi equipo ataca a la derecha) y xG acumulado
function shotMap(r){ const W=600,H=380; const me=r.home?0:1; const so=r.shots||[];
 const dots=so.map(x=>{ const mine=x.s===0; const px=mine?W-(x.d/100)*W:(x.d/100)*W; const py=(x.w/100)*H; const rr=5+Math.sqrt(x.xg)*20;
  const col=mine?'var(--acc)':'#d0453b'; const goal=x.r==='goal';
  return `<circle cx="${px.toFixed(1)}" cy="${py.toFixed(1)}" r="${rr.toFixed(1)}" fill="${goal?col:'none'}" fill-opacity="${goal?0.9:0}" stroke="${col}" stroke-width="${goal?2:1.6}" stroke-dasharray="${x.r==='block'?'3 3':''}"><title>${x.m}' ${esc(G.players[x.id]?G.players[x.id].n:'')} · xG ${x.xg.toFixed(2)} · ${({goal:'Gol',save:'Atajado',miss:'Afuera',post:'Poste',block:'Bloqueado'})[x.r]}</title></circle>`; }).join('');
 const L='stroke="rgba(255,255,255,.55)" stroke-width="2" fill="none"';
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto;border-radius:12px;background:var(--turf)" role="img" aria-label="Mapa de remates del partido">
 <rect x="2" y="2" width="${W-4}" height="${H-4}" ${L}/><line x1="${W/2}" y1="2" x2="${W/2}" y2="${H-2}" ${L}/><circle cx="${W/2}" cy="${H/2}" r="45" ${L}/>
 <rect x="2" y="${H*0.21}" width="${W*0.16}" height="${H*0.58}" ${L}/><rect x="${W-2-W*0.16}" y="${H*0.21}" width="${W*0.16}" height="${H*0.58}" ${L}/>
 <rect x="2" y="${H*0.37}" width="${W*0.055}" height="${H*0.26}" ${L}/><rect x="${W-2-W*0.055}" y="${H*0.37}" width="${W*0.055}" height="${H*0.26}" ${L}/>${dots}</svg>`; }
function xgChart(r){ const W=600,H=200,P=28; const so=(r.shots||[]).slice().sort((a,b)=>a.m-b.m); const tot=[0,0]; const pts=[[[0,0]],[[0,0]]]; const goals=[[],[]];
 so.forEach(x=>{ pts[x.s].push([x.m,tot[x.s]]); tot[x.s]+=x.xg; pts[x.s].push([x.m,tot[x.s]]); if(x.r==='goal') goals[x.s].push([x.m,tot[x.s]]); });
 const mx=Math.max(1,tot[0],tot[1]); const X=m=>P+m/90*(W-P-10), Y=v=>H-P-v/mx*(H-P-12);
 [0,1].forEach(i=>pts[i].push([90,tot[i]]));
 const path=(i,c)=>`<polyline fill="none" stroke="${c}" stroke-width="2.5" points="${pts[i].map(([m,v])=>X(m).toFixed(1)+','+Y(v).toFixed(1)).join(' ')}"/>`+goals[i].map(([m,v])=>`<circle cx="${X(m)}" cy="${Y(v)}" r="5" fill="${c}"><title>Gol ${m}'</title></circle>`).join('');
 const axis=[0,15,30,45,60,75,90].map(m=>`<text x="${X(m)}" y="${H-8}" font-size="11" text-anchor="middle" fill="currentColor" opacity=".6">${m}'</text>`).join('');
 return `<svg viewBox="0 0 ${W} ${H}" style="width:100%;height:auto" role="img" aria-label="xG acumulado del partido"><line x1="${P}" y1="${H-P}" x2="${W-10}" y2="${H-P}" stroke="currentColor" opacity=".25"/>${axis}
 <text x="${P}" y="12" font-size="11" fill="currentColor" opacity=".6">xG acumulado (máx. ${mx.toFixed(1)})</text>${path(1,'#d0453b')}${path(0,'var(--acc)')}</svg>`; }
function matchViz(r){ if(!r.shots||!r.shots.length) return ''; const me=E.teamName(M().club), op=E.teamName(r.home?r.fx.a:r.fx.h);
 return `<div class="grid g2" style="margin-bottom:12px"><div><h3>Mapa de remates</h3>${shotMap(r)}<p class="small mut"><span style="color:var(--acc)">●</span> ${esc(me)} ataca hacia la derecha · <span style="color:#d0453b">●</span> ${esc(op)} · Relleno = gol · Tamaño = xG · Línea punteada = bloqueado</p></div><div><h3>xG minuto a minuto</h3>${xgChart(r)}</div></div>`; }
const stars=n=>'★'.repeat(n)+'☆'.repeat(5-n);
const GCOL={A:'acc',B:'',C:'gold',D:'bad'};
function scoutBox(r){ return `<div class="panel" style="margin-top:12px"><h3>Informe de ojeador <span class="pill ${GCOL[r.grade]}">Nota ${r.grade}</span></h3>
 <div class="kpi"><div><b>${r.ol}–${r.oh}</b><span>Media estimada</span></div><div><b>${r.pl}–${r.ph}</b><span>Potencial estimado</span></div><div><b class="small">${esc(r.will)}</b><span>¿Vendría?</span></div></div>
 <p class="small" style="margin:8px 0 2px"><b>Puntos fuertes:</b> ${r.str.map(esc).join(', ')} · <b>Puntos débiles:</b> ${r.weak.map(esc).join(', ')}</p>${r.pers.length?`<p class="small" style="margin:2px 0"><b>Personalidad:</b> ${r.pers.map(esc).join(', ')}</p>`:''}
 <p class="small mut" style="margin:4px 0 0">Ojeador de nivel ${stars(r.lvl)} · ${r.afford?'Su precio está a tu alcance.':'Hoy está fuera de tu presupuesto.'}</p></div>`; }
function vScout(){ E.clubEnsure(); const m=M(), c=C(); m.sc.newR=0; const ac=E.acList(); const reps=E.scoutReports(); const max=2+Math.floor(c.rep/22);
 const cost=m.sc.list.reduce((a,x)=>a+x.wg,0)+m.ac.lvl*2500; const regs=E.scoutRegions();
 return `<h2>Ojeadores y cantera</h2><div class="kpi" style="margin-bottom:14px"><div><b class="gold">${stars(m.ac.lvl)}</b><span>Instalaciones de la cantera</span></div><div><b>${ac.length}</b><span>Juveniles en la cantera</span></div><div><b>${m.sc.list.length}/${max}</b><span>Ojeadores</span></div><div><b>${reps.length}</b><span>Informes</span></div><div><b>${E.money(cost)}</b><span>Gasto semanal</span></div></div>
 <div class="grid g2" style="margin-bottom:14px"><div class="panel"><h3>Cantera</h3><p class="small mut">Cada temporada llega una camada nueva. Las estrellas son la opinión del entrenador de juveniles sobre su potencial, comparado con tu primer equipo${m.ac.lvl<4?' (con mejores instalaciones acierta más)':''}.</p>
 ${ac.length?`<div class="scroll"><table><thead><tr><th>Pos</th><th>Juvenil</th><th class="n">Edad</th><th class="n">Media</th><th>Potencial</th><th></th></tr></thead><tbody>${ac.map(x=>`<tr><td><span class="pill">${x.p}</span></td><td>${E.flag(x.nt)} ${esc(x.n)}</td><td class="n">${x.a}</td><td class="n"><b>${x.o}</b></td><td class="gold">${stars(x.st)}</td><td style="white-space:nowrap"><button class="btn sm pri" data-act="acProm" data-i="${x.id}" title="Subir al primer equipo">Subir</button> <button class="btn sm ghost" data-act="acRel" data-i="${x.id}" title="Liberar" aria-label="Liberar a ${esc(x.n)}">✕</button></td></tr>`).join('')}</tbody></table></div>`:'<p class="small mut">La cantera está vacía. Llegará una camada al inicio de la próxima temporada.</p>'}
 <div class="row" style="margin-top:10px">${m.ac.lvl<5?`<button class="btn sm" data-act="acUp">Mejorar instalaciones a ${stars(m.ac.lvl+1)} · ${E.money(E.AC_COST(m.ac.lvl+1))}</button>`:'<span class="small good">Instalaciones al máximo.</span>'}</div></div>
 <div class="panel"><h3>Red de ojeadores <button class="btn sm" data-act="scHireOpen"${m.sc.list.length>=max?' disabled':''}>Contratar</button></h3>${m.sc.list.length?m.sc.list.map((x,i)=>`<div style="border-bottom:1px solid var(--line);padding:8px 0"><div class="row" style="justify-content:space-between"><div>${E.flag(x.nat)} <b>${esc(x.n)}</b> <span class="gold">${stars(x.lvl)}</span> <span class="small mut">· ${E.money(x.wg)}/sem</span></div><button class="btn sm ghost" data-act="scFire" data-i="${x.id}">Despedir</button></div>
  <div class="row" style="gap:6px;margin-top:6px"><select data-chg="scReg" data-i="${i}" style="min-height:34px;font-size:13px;max-width:48%" aria-label="Región">${regs.map(([k,l])=>`<option value="${k}"${x.reg===k?' selected':''}>${esc(l)}</option>`).join('')}</select><select data-chg="scFoc" data-i="${i}" style="min-height:34px;font-size:13px;max-width:48%" aria-label="Qué buscar">${E.SC_FOCUS.map(([k,l])=>`<option value="${k}"${x.foc===k?' selected':''}>${l}</option>`).join('')}</select></div>
  <div class="small mut" style="margin-top:4px">${x.task&&G.players[x.task.pid]?`Siguiendo a ${esc(G.players[x.task.pid].n)}`:'Recorriendo la región en busca de jugadores'}</div></div>`).join(''):'<p class="small mut">No tienes ojeadores.</p>'}</div></div>
 <div class="panel"><h3>Informes</h3>${reps.length?`<div class="scroll"><table><thead><tr><th>Nota</th><th>Jugador</th><th class="n">Edad</th><th>Club</th><th class="n">Media</th><th class="n">Potencial</th><th class="n">Valor</th><th>¿Vendría?</th></tr></thead><tbody>${reps.map(({p,r})=>`<tr><td><span class="pill ${GCOL[r.grade]}">${r.grade}</span></td><td><span class="pill">${p.p}</span> <a href="#" data-act="mPl" data-p="${p.id}">${E.flag(p.nt)} ${esc(p.n)}</a></td><td class="n">${p.a}</td><td>${tm(p.c)}</td><td class="n">${r.ol}–${r.oh}</td><td class="n">${r.pl}–${r.ph}</td><td class="n">${E.money(E.value(p.o,p.a,p.pt))}</td><td class="small">${esc(r.will)}</td></tr>`).join('')}</tbody></table></div>`:'<p class="small mut">Tus ojeadores enviarán informes cada semana. También puedes pedir uno desde la ficha de cualquier jugador.</p>'}
 <p class="small mut">Nota A: mejoraría tu once ya o es una gran promesa a tu alcance. B: buen refuerzo. C: de rotación. D: no mejora tu plantel.</p></div>`; }
// ---------- ruedas de prensa ----------
function openPress(pc,done){ U.press={pc,i:0,done,log:[]}; showPress(); }
function showPress(){ const P=U.press; const q=P.pc.qs[P.i];
 if(!q){ modal(`<h2>${esc(P.pc.t)}</h2><p class="small mut">${esc(P.pc.sub)}</p>${P.log.map(([qq,a,r])=>`<div style="border-bottom:1px solid var(--line);padding:8px 0">${qq?`<p class="small mut" style="margin:0">🎤 ${esc(qq)}</p>`:''}<p style="margin:4px 0"><b>${esc(a)}</b></p><p class="small" style="margin:0">${esc(r)}</p></div>`).join('')}<div class="row" style="margin-top:12px"><button class="btn pri" data-act="pressDone">Continuar</button></div>`); return; }
 modal(`<h2>🎙️ ${esc(P.pc.t)}</h2><p class="small mut">${esc(P.pc.sub)} · Pregunta ${P.i+1} de ${P.pc.qs.length}</p><div class="chance" style="margin:10px 0"><b>Periodista:</b> ${esc(q.q)}</div><div class="grid" style="gap:8px">${q.o.map((o,i)=>`<button class="btn" style="justify-content:flex-start;text-align:left" data-act="pressAns" data-i="${i}">${esc(o[0])}</button>`).join('')}</div><div class="row" style="margin-top:12px"><button class="btn sm ghost" data-act="pressSkip">Que vaya el segundo entrenador</button></div>`); }
// ---------- presentación de la temporada ----------
function maybePresent(){ const m=M(); if(m&&m.presentPending){ m.presentPending=false; save(); openPresent(); } }
function openPresent(){ const v=E.seasonPreview(), c=v.c; const col=c.c1||'#1f6feb';
 modal(`<div style="margin:-6px -6px 14px;padding:22px;border-radius:14px;background:linear-gradient(135deg,${col},${c.c2&&c.c2.toLowerCase()!=='#ffffff'?c.c2:'#0b1f15'});color:#fff">
 <div class="row" style="gap:16px">${badge(c.id,true)}<div><div class="small" style="opacity:.85">Temporada ${E.seasonLabel()} · ${esc(v.lg.n)}</div><div class="cond" style="font-size:40px;font-weight:700;line-height:1">${esc(c.n)}</div><div class="small" style="opacity:.9">Dirigido por ${esc(M().name)}</div></div></div></div>
 <div class="kpi" style="margin-bottom:14px"><div><b>${esc(v.obj.t)}</b><span>Objetivo de la directiva</span></div><div><b>${v.pred}º de ${v.n}</b><span>Pronóstico de la prensa</span></div><div><b>${E.money(c.money)}</b><span>Presupuesto disponible</span></div><div><b>${E.money(v.wages)}</b><span>Sueldos por semana</span></div></div>
 <h3>Las figuras</h3><div class="row" style="gap:12px;flex-wrap:wrap;margin-bottom:12px">${v.stars.map(p=>window.CARD?CARD.card(p,{sm:1}):esc(p.n)).join('')}${v.prom&&window.CARD&&!v.stars.includes(v.prom)?`<div><div class="small mut" style="margin-bottom:4px">La promesa</div>${CARD.card(v.prom,{sm:1})}</div>`:''}</div>
 <div class="grid g2"><div class="panel"><h3>Favoritos al título</h3>${v.favs.map((id,i)=>`<div class="small" style="margin:4px 0">${i+1}. ${tm(id)}</div>`).join('')}</div>
 <div class="panel"><h3>Datos del club</h3>${v.cap?`<div class="small">Capitán: <b>${esc(v.cap.n)}</b></div>`:''}${v.rivals.length?`<div class="small">Rivalidades: ${v.rivals.map(([id,n])=>`<b>${esc(n)}</b> ante ${esc(G.clubs[id].n)}`).join(' · ')}</div>`:''}<div class="small">Cantera ${stars(v.ac)} · ${v.sc} ojeadores</div>${v.last?`<div class="small">Temporada anterior: ${v.last.pos}º con ${esc(G.clubs[v.last.club]?G.clubs[v.last.club].n:'')}</div>`:''}${v.nx?`<div class="small">Debut: ${tm(v.nx.h)} vs ${tm(v.nx.a)}</div>`:''}</div></div>
 <div class="row" style="margin-top:14px"><button class="btn pri" data-act="presentOk">¡Comenzar la temporada!</button></div>`, true); }
function openLocker(ev){ U.lev=ev; modal(`<h2>${esc(ev.t)}</h2><p>${esc(ev.d)}</p><div class="grid" style="margin-top:12px">${ev.o.map((o,i)=>`<button class="btn" style="justify-content:flex-start" data-act="mLev" data-i="${i}">${esc(o)}</button>`).join('')}</div>`); }
function openFired(){ const m=M(); if(!m.jobs||!m.jobs.length){ const c=C(); m.jobs=shuffle(Object.values(G.clubs).filter(x=>x.lg&&!E.isUser(x.id)&&x.rep<=c.rep-2&&x.rep>=c.rep-16)).slice(0,3).map(x=>x.id); }
 modal(`<h2>Has sido despedido</h2><p>${esc(C().n)} prescinde de tus servicios. Estos clubes quieren contratarte:</p>${m.jobs.map(id=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0"><div class="row">${badge(id,true)}<div><b>${esc(G.clubs[id].n)}</b><div class="small mut">${esc(G.leagues[G.clubs[id].lg].n)} · rep. ${G.clubs[id].rep}</div></div></div><button class="btn pri sm" data-act="mJob" data-c="${id}">Aceptar</button></div>`).join('')}<div class="row" style="margin-top:12px"><button class="btn ghost" data-act="mRetire">Retirarme de los banquillos</button></div>`); }
function openSummary(sum){
 const m=M(), g=sum.mgr; const champs=G.lgOrder.map(l=>`<tr><td>${E.flag(G.leagues[l].ct)} ${esc(G.leagues[l].n)}</td><td>${tm(sum.lg[l].ch,true)}</td></tr>`).join('');
 modal(`<h2>Temporada ${E.seasonLabel(sum.season)}: balance</h2><div class="kpi" style="margin-bottom:12px"><div><b>${g.pos}º</b><span>Puesto final</span></div><div><b class="${g.met?'good':'bad'}">${g.met?'Cumplido':'No cumplido'}</b><span>${esc(g.obj)}</span></div><div><b>${Math.round(g.conf)}%</b><span>Confianza de la directiva</span></div><div><b>${g.tr.length}</b><span>Títulos</span></div></div>
 ${g.tr.length?`<p class="gold">${g.tr.map(t=>'★ '+esc(t)).join(' · ')}</p>`:''}${g.fired?'<p class="bad"><b>La directiva decidió no continuar contigo.</b></p>':''}
 ${g.jobs.length?`<div class="panel" style="margin-bottom:12px"><h3>${g.fired?'Clubes interesados en contratarte':'Otros clubes quieren contratarte'}</h3>${g.jobs.map(id=>`<div class="row" style="justify-content:space-between;padding:6px 0"><div class="row">${badge(id)}<b>${esc(G.clubs[id].n)}</b><span class="small mut">${esc(G.leagues[G.clubs[id].lg].n)} · rep. ${G.clubs[id].rep}</span></div><button class="btn sm pri" data-act="mJobSeason" data-c="${id}">Aceptar y empezar allí</button></div>`).join('')}</div>`:''}
 <div class="grid g2"><div class="panel"><h3>Campeones</h3><div class="scroll"><table><tbody>${champs}</tbody></table></div></div><div class="panel"><h3>Balón de Oro</h3><ol style="margin:0;padding-left:20px">${sum.ballonNames.map(b=>`<li>${esc(b.n)} <span class="small mut">${esc(G.clubs[b.c]?G.clubs[b.c].n:'')}</span></li>`).join('')}</ol></div></div>
 <div class="row" style="margin-top:14px">${g.fired?(g.jobs.length?'':'<button class="btn" data-act="mRetire">Retirarme</button>'):`<button class="btn pri" data-act="mNewSeason">Comenzar temporada ${E.seasonLabel(sum.season+1)}${g.jobs.length?` en ${esc(C().n)}`:''}</button>`}</div>`, true);
}

// ---------- acciones ----------
Object.assign(ACT,{
 newMgr(){ U.screen='mgrCreate'; U.mc=null; H.render(); },
 mcMode(d){ U.mc.mode=d.k; H.render(); }, mcBack(){ U.screen='start'; U.mc=null; G=null; H.render(); },
 mcStart(){ const mc=U.mc; const name=(mc.name||'').trim()||'Mánager';
  if(mc.mode==='own'){ const o=mc.own; if(!o.n.trim()) return toast('Ponle un nombre a tu club.'); const pr=ownParams(o); E.startMgr({name,nat:mc.nat,own:{off:{modesto:-2.5,medio:0,ambicioso:2.5}[o.lvl],n:o.n.trim(),sh:(o.sh||o.n).replace(/[^A-Za-zÁÉÍÓÚÑáéíóúñ0-9]/g,'').slice(0,4)||'MIC',c1:o.c1,c2:o.c2,lg:o.lg,rep:pr.rep,budget:pr.budget}}); }
  else E.startMgr({name,nat:mc.nat,cid:mc.cid});
  U.screen='main'; U.view='home'; U.mc=null; save(); H.render(); maybePresent(); },
 mPl(d){ plModal(+d.p); }, mClose(){ closeModal(); H.render(); }, mGo(d){ closeModal(); U.view=d.v; H.render(); },
 mPromise(d){ plModal(+d.p,E.mgrPromise(+d.p)); save(); }, mTalk(d){ plModal(+d.p,E.mgrTalkPl(+d.p,d.k)); save(); },
 mRenew(d){ const r=E.mgrRenew(+d.p,Math.round(+$('#rnw').value||0),+$('#rny').value); save(); plModal(+d.p,r.msg); },
 mRelease(d){ const p=G.players[+d.p]; modal(`<h2>¿Rescindir a ${esc(p.n)}?</h2><p>Pagarás la mitad de lo que le queda de contrato y quedará libre.</p><div class="row"><button class="btn warn" data-act="mRelease2" data-p="${p.id}">Rescindir</button><button class="btn" data-act="mClose">Cancelar</button></div>`); },
 mRelease2(d){ const t=E.mgrRelease(+d.p); closeModal(); save(); H.render(); toast(t); },
 luBest(){ const r=E.autoXI({pol:'best',imp:'alta'}); const lu=M().lu; lu.xi=r.xi; lu.subs=r.subs; lu.locked=true; E.autoSetPieces(); save(); H.render(); },
 luRot(){ const r=E.autoXI({}); const lu=M().lu; lu.xi=r.xi; lu.subs=r.subs; lu.locked=true; save(); H.render(); },
 luSP(){ E.autoSetPieces(); save(); H.render(); },
 mTeamTalk(d){ toast(E.mgrTeamTalk(d.k)); save(); H.render(); },
 mTrain(d){ M().train.focus=d.k; save(); H.render(); }, mInt(d){ M().train.int=d.k; save(); H.render(); },
 mSearch(){ const f={q:$('#fq').value.trim(),pos:$('#fpos').value,lg:$('#flg').value,maxAge:+$('#fage').value||0,minO:+$('#fo').value||0,maxVal:+$('#fv').value||0}; U.mf={...f,maxAge:f.maxAge||'',minO:f.minO||'',maxVal:f.maxVal||''}; U.mres=E.mgrSearch(f); H.render(); },
 mBidOpen(d){ if(!E.winInfo().isOpen) return plModal(+d.p,'El mercado está cerrado: espera a que se abra la ventana.'); U.brole=null; U.bwage=null; bidModal(+d.p); },
 mBid(d){ const fee=Math.round(+$('#bfee').value||0); const r=E.mgrBid(+d.p,fee); if(r.r==='accept'){ U.brole=null; U.bwage=null; bidModal(+d.p,r.msg,'terms',fee); } else bidModal(+d.p,r.msg,null,r.ask||fee); },
 mLoanOpen(d){ const r=E.mgrLoanAsk(+d.p); if(!r.ok) return plModal(+d.p,r.msg); U.brole='Jugador de rotación'; U.bwage=null; bidModal(+d.p,r.msg,'loan'); },
 mPreOpen(d){ U.brole=null; U.bwage=null; bidModal(+d.p,'El jugador termina contrato: puedes ficharlo gratis para la próxima temporada.','pre'); },
 mSign(d){ const r=E.mgrSign(+d.p,+d.f,Math.round(+$('#bw').value||0),+$('#by').value,$('#br').value,d.k==='terms'?null:d.k); save(); if(r.ok){ closeModal(); H.render(); toast(r.msg); } else { U.bwage=Math.round(+$('#bw').value||0); U.brole=$('#br').value; bidModal(+d.p,r.msg,d.k,+d.f); } },
 mOff(d){ const i=+d.i; const ctr=d.k==='counter'?Math.round(+($('#ctr_'+i)||{}).value||0):0; toast(E.mgrOfferResp(i,d.k,ctr)); save(); H.render(); },
 mResignAsk(){ const c=C(); const jobs=shuffle(Object.values(G.clubs).filter(x=>x.lg&&!E.isUser(x.id)&&Math.abs(x.rep-Math.max(c.rep-3,M().rep))<=5)).slice(0,3);
  modal(`<h2>Buscar otro club</h2><p class="small mut">Clubes que te contratarían ahora mismo:</p>${jobs.map(x=>`<div class="row" style="justify-content:space-between;padding:6px 0"><div class="row">${badge(x.id)}<b>${esc(x.n)}</b><span class="small mut">${esc(G.leagues[x.lg].n)} · rep. ${x.rep}</span></div><button class="btn sm pri" data-act="mJob" data-c="${x.id}">Firmar</button></div>`).join('')||'<p>Nadie disponible.</p>'}<button class="btn" data-act="mClose">Cancelar</button>`); },
 mJob(d){ E.mgrTakeJob(d.c); E.mgrSeasonStart(false); closeModal(); save(); U.view='home'; H.render(); toast('Nuevo club: '+C().n); maybePresent(); },
 mJobSeason(d){ E.mgrTakeJob(d.c); closeModal(); E.newSeason(); save(); U.view='home'; H.render(); toast('Nueva etapa en '+C().n); maybePresent(); },
 mNewSeason(){ closeModal(); E.newSeason(); save(); U.view='home'; H.render(); toast('¡Arranca la temporada '+E.seasonLabel()+'!'); maybePresent(); },
 mRetire(){ closeModal(); const m=M(); modal(`<h2>Fin de tu carrera en los banquillos</h2><p>${esc(m.name)} dirigió ${m.seasons.length} ${m.seasons.length===1?'temporada':'temporadas'} y ganó ${m.trophies.length} ${m.trophies.length===1?'título':'títulos'}.</p>${m.trophies.map(t=>`<div class="small gold">★ ${esc(t.n)} (${E.seasonLabel(t.s)})</div>`).join('')}<div class="row" style="margin-top:12px"><button class="btn pri" data-act="mcBack">Menú principal</button></div>`); try{ localStorage.removeItem('leyenda_fc_save_v1'); }catch(e){} },
 mLive(){ startLiveM(); }, mQuick(){ closeModal(); openReport(E.mgrQuick()); },
 mEditXI(){ closeModal(); U.view='lineup'; H.render(); },
 mAfter(){ const r=U.lastRep; U.lastRep=null; const go=()=>{ closeModal(); const ev=E.finishSlot(); save(); H.render(); if(ev) stopFor(ev); }; const pc=r&&E.pressPost(r); if(pc) openPress(pc,go); else go(); },
 pressAns(d){ const P=U.press, q=P.pc.qs[P.i]; const o=q.o[+d.i]; P.log.push([q.q,o[0],E.pressApply(o[1])]); P.i++; save(); showPress(); },
 pressSkip(){ const P=U.press; P.log.push(['','Mandaste al segundo entrenador a la conferencia.','La prensa lamenta tu ausencia, pero no pasa a mayores.']); P.i=P.pc.qs.length; showPress(); },
 pressDone(){ const P=U.press; U.press=null; closeModal(); P.done(); },
 scAsk(d){ const t=E.scoutAssign(+d.p); save(); plModal(+d.p,t); },
 scHireOpen(){ const cs=E.scoutCands(); modal(`<h2>Contratar ojeador</h2><p class="small mut">Un ojeador de más nivel ve más jugadores y acierta más en la media y el potencial.</p>${cs.map(x=>`<div class="row" style="justify-content:space-between;border-bottom:1px solid var(--line);padding:8px 0"><div>${E.flag(x.nat)} <b>${esc(x.n)}</b> <span class="gold">${stars(x.lvl)}</span><div class="small mut">Sueldo ${E.money(x.wg)}/sem</div></div><button class="btn sm pri" data-act="scHire" data-i="${x.id}">Contratar</button></div>`).join('')||'<p>No hay candidatos esta semana.</p>'}<button class="btn" data-act="mClose" style="margin-top:10px">Cerrar</button>`); },
 scHire(d){ toast(E.scoutHire(+d.i)); closeModal(); save(); H.render(); },
 scFire(d){ toast(E.scoutFire(+d.i)); save(); H.render(); },
 acUp(){ toast(E.acUpgrade()); save(); H.render(); },
 acProm(d){ toast(E.acPromote(+d.i)); save(); H.render(); },
 acRel(d){ toast(E.acRelease(+d.i)); save(); H.render(); },
 presentOk(){ closeModal(); H.render(); },
 mLev(d){ const ev=U.lev; const r=E.lockerApply(ev,+d.i); save(); if(r==='open-renew'){ closeModal(); return plModal(ev.a,'Haz tu propuesta de renovación abajo.'); } modal(`<h2>${esc(ev.t)}</h2><p>${esc(ev.o[+d.i])}</p><p class="good"><b>${esc(r)}</b></p><button class="btn pri" data-act="mClose">Continuar</button>`); },
 lmSub(){ const L=G.live; const r=E.mgrSub(L,+$('#sOut').value,+$('#sIn').value); if(typeof r==='string') return toast(r); feed([r]); $('#lmsg').innerHTML=''; liveUI(); if(!L.done&&!U.lmPaused) runM(); },
 lmSty(d){ G.live.style=d.k; feed([{m:G.live.min,c:'me',t:`📋 Cambias la mentalidad: ${E.STYLES[d.k][0]}.`}]); liveUI(); },
 lmTalk(d){ feed([E.mgrTalk(G.live,d.k)]); $('#lmsg').innerHTML=''; runM(); },
 lmInjAuto(){ E.mgrForceInjSub(G.live); $('#lmsg').innerHTML=''; liveUI(); runM(); }, lmInj10(){ const L=G.live; const i=L.on.indexOf(L.pend.inj); L.on[i]=null; L.pend=null; $('#lmsg').innerHTML=''; liveUI(); runM(); },
 lm2d(){ U.v2d=!U.v2d; const w=$('#l2dw'); if(w) w.hidden=!U.v2d; $('#lfeed').style.height=U.v2d?'170px':''; $('#lfeed').style.marginTop=U.v2d?'8px':''; $('#l2db').textContent='Vista 2D: '+(U.v2d?'sí':'no'); if(U.v2d) place2d(); if(G.live&&!G.live.done&&!G.live.pend&&!U.lmPaused) runM(); },
 lmSpeed(){ U.mult=(U.mult||1)>=4?1:(U.mult||1)*2; $('#lsx').textContent=U.mult; if(!G.live.done&&!G.live.pend&&!U.lmPaused) runM(); },
 lmPause(){ const b=$('#lpb'); if(!U.lmPaused){ clearInterval(U.timer); U.lmPaused=true; b.textContent='Reanudar'; } else { U.lmPaused=false; b.textContent='Pausa'; runM(); } },
 lmRest(){ clearInterval(U.timer); const L=G.live; L.pend&&E.mgrForceInjSub(L); E.mgrSimRest(L); feed(L.log.slice(-6)); liveUI(); $('#lmsg').innerHTML=''; $('#lctl').innerHTML='<button class="btn pri" data-act="lmEnd">Ver resumen</button>'; },
 lmEnd(){ clearInterval(U.timer); V2.timers.forEach(clearTimeout); V2.timers=[]; U.lmPaused=false; openReport(E.mgrFinish(G.live)); },
});
function chg(t){
 const k=t.dataset.chg; const mc=U.mc;
 if(k==='mcName'){ mc.name=t.value; return true; } if(k==='mcNat'){ mc.nat=t.value; return true; }
 if(k==='mcLg'){ mc.lg=t.value; mc.cid=null; H.render(); return true; } if(k==='mcCid'){ mc.cid=t.value; H.render(); return true; }
 if(k==='mcOwn'){ mc.own[t.dataset.k]=t.value; if(t.dataset.k==='lg'||t.dataset.k==='lvl') H.render(); return true; }
 if(!G||G.mode!=='mgr') return false;
 if(k==='sqrole'){ E.mgrSetRole(+t.dataset.p,t.value); save(); if(t.dataset.modal) plModal(+t.dataset.p,'Rol actualizado.'); else H.render(); return true; }
 if(k==='trp'){ const p=G.players[+t.dataset.p]; p.trp=t.value||null; save(); plModal(p.id,t.value?`${p.n} empieza a entrenar como ${POSNAME[t.value]}.`:'Entrenamiento de posición cancelado.'); return true; }
 if(k==='mForm'){ E.setForm(t.value); save(); H.render(); toast('Nueva formación: el equipo necesitará tiempo para dominarla.'); return true; }
 if(k==='mStyle'){ E.setStyle(t.dataset.k,t.value); save(); H.render(); return true; }
 if(k==='mRot'){ M().rot.pol=t.value; save(); return true; } if(k==='mCup'){ M().rot.cup=t.checked; save(); return true; }
 if(k==='lu'){ M().lu[t.dataset.k]=+t.value; save(); return true; }
 if(k==='lurole'){ M().lu.roles[+t.dataset.i]=+t.value; save(); H.render(); return true; }
 if(k==='bterm'){ return true; }
 if(k==='scReg'){ M().sc.list[+t.dataset.i].reg=t.value; save(); return true; }
 if(k==='scFoc'){ M().sc.list[+t.dataset.i].foc=t.value; save(); return true; }
 if(k==='lplay'&&G.live){ G.live.play=t.value; feed([{m:G.live.min,c:'me',t:`📋 Nuevo estilo de juego: ${E.PLAY[t.value][0]}.`}]); return true; }
 if(k==='lpress'&&G.live){ G.live.press=t.value; feed([{m:G.live.min,c:'me',t:`📋 Ahora con ${E.PRESS[t.value][0].toLowerCase()}.`}]); return true; }
 return false;
}
if(U.v2d===undefined) U.v2d=true;
window.MGR={render, cont, auto, chg, plModal};
})();
