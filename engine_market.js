// ===================== MERCADO PROFESIONAL =====================
const AGENTS = [['Agencia de barrio',1,0.04,0],['Rojas Sports Management',2,0.06,10],['Atlas Football Group',3,0.08,25],['Nova Elite Agency',4,0.10,45],['Olimpo Sports',5,0.12,65]];
const PERF = {none:['Sin cláusula de rendimiento',0,null,0],ap25:['+15% de sueldo si juegas 25 partidos',0.15,'ap',25],g15:['+20% de sueldo si marcas 15 goles',0.2,'g',15],g25:['+35% de sueldo si marcas 25 goles',0.35,'g',25],cs15:['+20% de sueldo con 15 vallas invictas',0.2,'cs',15]};
const OFFER_NAME = {transfer:'Traspaso',free:'Agente libre',loan:'Cesión',loanOpt:'Cesión con opción de compra',loanObl:'Cesión con obligación de compra',renew:'Renovación',pre:'Precontrato'};
E.AGENTS=AGENTS; E.PERF=PERF; E.OFFER_NAME=OFFER_NAME;
const emptyBon = () => ({g:0,a:0,ap:0,t:0});

E.mkInit = function(){
 const me=G.me; if(!me) return;
 if(!me.agent) me.agent={i:0};
 me.inbox=me.inbox||[]; me.int=me.int||{}; me.veto=me.veto||[];
 if(me.contract && !me.contract.bon) Object.assign(me.contract,{sign:0,bon:emptyBon(),perf:'none',sell:0});
 G.trlog=G.trlog||[]; G.oid=G.oid||1;
 for(const id in G.players){ const p=G.players[id]; if(!p.me && p.cy==null) p.cy=ri(1,5); }
};
const _createMe=E.createMe; E.createMe=function(o){ const r=_createMe(o); E.mkInit(); return r; };
const _joinClub=E.joinClub; E.joinClub=function(cid,off){ _joinClub(cid,off); const c=G.me.contract; if(c && !c.bon) Object.assign(c,{sign:0,bon:emptyBon(),perf:'none',sell:0}); };
E.agent = () => { const a=AGENTS[G.me.agent.i]; return {n:a[0],lvl:a[1],com:a[2],fame:a[3]}; };
E.setAgent = i => { const a=AGENTS[i]; if(!a) return ''; if(G.me.fame<a[3]) return `${a[0]} solo representa a jugadores con fama ${a[3]} o más.`; G.me.agent.i=i; E.news(`🤝 ${E.myP().n} cambia de representante: ahora lo lleva ${a[0]}`,true); return `Ahora te representa ${a[0]} (comisión ${Math.round(a[2]*100)}%).`; };
E.toggleVeto = cid => { const v=G.me.veto; const i=v.indexOf(cid); if(i>=0) v.splice(i,1); else v.push(cid); };
E.log = (n,f,t,fee,ty,pid) => { G.trlog=G.trlog||[]; const pl=G.players[pid]; G.trlog.unshift({s:G.season,d:G.tl&&G.tl[G.slot]?G.tl[G.slot].d:null,n,f,t,fee,ty,pid,o:pl?pl.o:0,a:pl?pl.a:0,me:pl&&pl.me?1:0}); if(G.trlog.length>400) G.trlog.length=400; };

// ---------- ventanas ----------
E.windows = function(){ const tl=G.tl; return {S:[0, tl.findIndex(s=>s.t==='L'&&s.n===3)], W:[tl.findIndex(s=>s.t==='MI'), tl.findIndex(s=>s.t==='L'&&s.n===22)]}; };
E.winAt = i => { const w=E.windows(); if(i>=w.S[0]&&i<=w.S[1]) return {k:'S',open:w.S[0],close:w.S[1],last:i===w.S[1]}; if(i>=w.W[0]&&i<=w.W[1]) return {k:'W',open:w.W[0],close:w.W[1],last:i===w.W[1]}; return null; };
E.winInfo = function(){ const cur=E.winAt(G.slot); const w=E.windows();
 if(cur) return {...cur, isOpen:true, weeks:cur.close-G.slot, closeDate:G.tl[cur.close].d, name:cur.k==='S'?'Mercado de verano':'Mercado de invierno'};
 const nextW = G.slot<w.W[0]; return {isOpen:false, name: nextW?'Mercado de invierno':'Mercado de verano', openDate: nextW?G.tl[w.W[0]].d:null}; };

// ---------- jugador: movimientos ----------
function moveMe(cid){ const me=G.me,p=E.myP(); if(me.club){ const old=G.clubs[me.club]; old.sq=old.sq.filter(x=>x!==me.pid); } me.club=cid; p.c=cid; G.clubs[cid].sq.push(me.pid); me.trust=50; me.transferReq=false; }
E.offer = id => G.me.inbox.find(o=>o.id===id);
E.openOffers = () => G.me.inbox.filter(o=>o.st==='open');

E.newOffer = function(cid, type, opt={}){
 const me=G.me, p=E.myP(), c=G.clubs[cid], ag=E.agent(); if(!c) return null;
 const role=E.roleAt(cid); const val=E.value(p.o,p.a,me.pot);
 const rfac={Estrella:1.35,Titular:1.1,'Rotación':0.95,Promesa:0.8,Suplente:0.85}[role]||1;
 let W0=E.wageFor(p.o,c.rep)*rfac*(type==='renew'?1.05:1)*(type==='pre'||type==='free'?1.12:1);
 if(type==='renew' && me.contract) W0=Math.max(W0, me.contract.wage*1.05);
 const intv=me.int[cid]||45; const k=(1+ag.lvl*0.04)*(1+intv/700);
 const pref = p.a<=23?5:p.a<=28?4:p.a<=31?3:2;
 const loan = type.startsWith('loan');
 const max={wage:Math.round(W0*1.1*k), sign: loan?0:Math.round(W0*rf(6,13)*k), g:Math.round(W0*0.3*k), a:Math.round(W0*0.18*k), ap:Math.round(W0*0.12*k), t:Math.round(W0*4*k), sell: ag.lvl>=3?10:5, clauseMin:Math.round(val*(c.rep>=85?2.2:2.8)*(1-ag.lvl*0.04)), yMin:Math.max(1,pref-2), yMax:pref, perf:(role==='Estrella'||role==='Titular'||ag.lvl>=3)};
 const att=['DC','ED','EI','MCO'].includes(me.pos);
 const r100=v=>Math.round(v/100)*100;
 const terms={wage:r100(W0*rf(0.85,0.97)), years:loan?1:pref, sign:loan?0:Math.round(max.sign*0.35/1000)*1000, clause:Math.round(val*rf(3,4.2)/1e5)*1e5, bon:{g:att?r100(W0*0.08):0, a:r100(W0*0.04), ap:r100(W0*0.03), t:Math.round(W0*1.5/1000)*1000}, sell:0, perf:'none'};
 if(loan){ terms.wage=me.contract.wage; terms.bon=emptyBon(); }
 const o={id:G.oid++, cid, type, at:G.slot, exp:opt.exp!=null?opt.exp:G.slot+3, st:'open', terms, max, pat:3+Math.floor(ag.lvl/2)+(intv>70?1:0), rd:0, lm:!!opt.lm, role, from:me.club, bid:0, fs:'ok', last:null};
 if(type==='transfer'){
  const myRole=E.roleAt(me.club);
  o.bid=Math.round(val*rf(0.85,1.35)/1e5)*1e5;
  o.ask=Math.round(val*(['Estrella','Titular'].includes(myRole)?1.45:1.15)*(me.contract.years<=1?0.6:1)*(me.transferReq?0.85:1)/1e5)*1e5;
  if(o.bid>=o.ask) o.fs='ok';
  else if(c.money>me.contract.clause*0.8 && c.rep>=G.clubs[me.club].rep+4 && R()<0.3){ o.bid=me.contract.clause; o.fs='clause'; }
  else o.fs='no';
 }
 if(type==='loanOpt') o.opt=Math.round(val*rf(1.0,1.3)/1e5)*1e5;
 if(type==='loanObl'){ o.opt=Math.round(val*rf(0.9,1.15)/1e5)*1e5; o.cond=ri(15,22); }
 me.inbox.push(o);
 E.news(`📨 ${o.lm?'⏰ Último minuto · ':''}${OFFER_NAME[type]}: ${c.n}${type==='transfer'?` ofrece ${E.money(o.bid)}${o.fs==='clause'?' (¡paga tu cláusula!)':o.fs==='no'?` · tu club la rechaza y pide ${E.money(o.ask)}`:''}`:''}`, true);
 return o;
};

// ---------- interés de los clubes ----------
E.updInterest = function(){
 const me=G.me; if(me.retired||!me.club) return; const lvl=E.myLevel(), ag=E.agent(), I=me.int;
 if(Object.keys(I).length<14 && R()<0.35+ag.lvl*0.05){ const cs=Object.values(G.clubs).filter(c=>c.lg&&c.id!==me.club&&Math.abs(c.rep-lvl)<=7&&!I[c.id]); if(cs.length) I[pick(cs).id]=rf(10,30); }
 for(const cid in I){ const c=G.clubs[cid]; if(!c||cid===me.club){ delete I[cid]; continue; }
  const b=I[cid];
  I[cid]=clamp(b + (E.formAvg()-6.7)*3 + me.fame/80 + rf(-3,3) - (c.rep>lvl+8?3:0) - (c.rep<lvl-10?3:0), 0, 100);
  if(I[cid]<4) delete I[cid];
  else if(b<60 && I[cid]>=60 && c.rep>=74) E.news(`🔎 Rumor: ${c.n} sigue de cerca a ${E.myP().n}`, true);
 }
};

// ---------- ciclo semanal del mercado ----------
E.marketSlot = function(s){
 const i=G.slot, w=E.winAt(i), me=G.me;
 if(w){ E.aiMarket(w,i); if(w.k==='W'&&i===w.open) aiPrecontracts(); }
 if(me.retired||!me.club) return;
 E.updInterest();
 for(const o of me.inbox){ if(o.st!=='open') continue;
  if(o.exp<=i){ o.st='exp'; if(o.type!=='renew') E.news(`⌛ Expiró la oferta de ${G.clubs[o.cid].n}`, true); }
  else if(w&&w.last&&['transfer','loan','loanOpt','loanObl'].includes(o.type)){ o.st='exp'; E.news(`🔒 Cierra el mercado: caduca la oferta de ${G.clubs[o.cid].n}`, true); } }
 clubBids(i);
 if(w && !w.last) userOffers(w,i);
 E.otherOffers(i);
 me.inbox=me.inbox.filter(o=>o.st==='open'||(i-o.at)<14).slice(-30);
};
function clubBids(i){
 const me=G.me;
 for(const o of me.inbox){ if(o.st!=='open'||o.type!=='transfer'||o.fs!=='no'||o.at>=i) continue;
  const c=G.clubs[o.cid]; const r=R();
  if(r<0.42){ o.bid=o.ask; o.fs='ok'; E.news(`📈 Contraoferta: ${c.n} sube a ${E.money(o.ask)} y ${G.clubs[me.club].n} acepta el traspaso`, true); }
  else if(r<0.65){ o.st='dead'; E.news(`❌ Fichaje frustrado: ${c.n} se retira de la negociación con ${G.clubs[me.club].n}`, true); }
  else { o.bid=Math.round((o.bid+(o.ask-o.bid)*0.5)/1e5)*1e5; E.news(`🔁 ${c.n} mejora su oferta a ${E.money(o.bid)}, pero ${G.clubs[me.club].n} sigue pidiendo ${E.money(o.ask)}`, true); }
 }
}
function userOffers(w,i){
 const me=G.me, p=E.myP(), ag=E.agent(), lvl=E.myLevel();
 const has=new Set(me.inbox.filter(o=>o.st==='open').map(o=>o.cid));
 for(const [cid,v] of Object.entries(me.int)){
  if(v<45||has.has(cid)||me.veto.includes(cid)||cid===me.club||me.pre) continue;
  let pr=v/380*(1+ag.lvl*0.15)*(me.transferReq?1.7:1)*(i===w.open?1.8:1)*(w.k==='W'?0.7:1);
  const lm = i===w.close-1; if(lm) pr*=1.4;
  if(R()<pr) E.newOffer(cid, me.free?'free':'transfer', {lm, exp:w.close});
 }
 if(i===w.open && !me.free && p.a<=21 && !me.loanFrom){
  const role=E.roleAt(me.club);
  if(role==='Promesa'||role==='Suplente'||(me.s.ap>4&&me.s.st/me.s.ap<0.35)){
   const lc=shuffle(Object.values(G.clubs).filter(c=>c.lg&&c.id!==me.club&&c.rep>=lvl-11&&c.rep<=lvl-2&&!me.veto.includes(c.id)));
   lc.slice(0,ri(1,2)).forEach(c=>E.newOffer(c.id, pick(['loan','loanOpt','loanObl']), {exp:w.close}));
  }
 }
}
E.otherOffers = function(i){
 const me=G.me, p=E.myP(); if(!me.club) return;
 const open=E.openOffers();
 if(!me.free && !me.loanFrom && me.contract && (me.contract.years<=1 || p.o>=me.contract.ovr+4) && me.trust>=35 && !open.some(o=>o.type==='renew') && !me.pre && R()<0.22) E.newOffer(me.club,'renew',{exp:i+6});
 const w=E.windows();
 if(me.contract && me.contract.years===1 && !me.pre && !me.free && i>=w.W[0]){
  for(const [cid,v] of Object.entries(me.int)){ if(v>=55 && !open.some(o=>o.cid===cid) && !me.veto.includes(cid) && R()<v/700) E.newOffer(cid,'pre',{exp:i+4}); }
 }
 if(me.free){
  const lvl=E.myLevel(); const n=open.filter(o=>o.type==='free').length;
  if(n<3){ const cs=shuffle(Object.values(G.clubs).filter(c=>c.lg&&c.rep<=lvl+2&&c.rep>=lvl-12&&!me.veto.includes(c.id)&&!open.some(o=>o.cid===c.id))); cs.slice(0,3-n).forEach(c=>E.newOffer(c.id,'free',{exp:i+8})); }
 }
};

// ---------- negociación ----------
E.evalDemand = function(o,d){
 const m=o.max; let ex=0; const st={};
 const chk=(k,v,mx,w)=>{ const r=mx>0?v/mx:(v>0?2:0); st[k]=r<=0.92?'ok':r<=1?'lim':'over'; if(r>1) ex+=(r-1)*w; };
 chk('wage',d.wage,m.wage,1); if(!o.type.startsWith('loan')) chk('sign',d.sign,m.sign,0.5);
 chk('g',d.bon.g,m.g,0.25); chk('a',d.bon.a,m.a,0.2); chk('ap',d.bon.ap,m.ap,0.2); chk('t',d.bon.t,m.t,0.2);
 if(d.sell>m.sell){ ex+=(d.sell-m.sell)/10*0.5; st.sell='over'; } else st.sell=d.sell>0&&d.sell>=m.sell*0.9?'lim':'ok';
 if(d.clause<m.clauseMin){ ex+=(m.clauseMin/Math.max(1,d.clause)-1)*0.6; st.clause='over'; } else st.clause=d.clause<m.clauseMin*1.08?'lim':'ok';
 if(d.years<m.yMin||d.years>m.yMax){ ex+=0.12*Math.max(m.yMin-d.years,d.years-m.yMax); st.years='over'; } else st.years='ok';
 if(d.perf!=='none'&&!m.perf){ ex+=0.2; st.perf='over'; } else st.perf='ok';
 return {ex,st};
};
E.negPropose = function(id,d){
 const o=E.offer(id); if(!o||o.st!=='open') return {r:'err',msg:'La oferta ya no está disponible.'};
 if(o.type==='transfer'&&o.fs!=='ok'&&o.fs!=='clause') return {r:'err',msg:'Primero los clubes tienen que ponerse de acuerdo en el traspaso.'};
 o.rd++; const ev=E.evalDemand(o,d); o.last=ev.st; const ag=E.agent(); const cn=G.clubs[o.cid].n;
 if(ev.ex<=0.0001){ o.terms=JSON.parse(JSON.stringify(d)); o.ok=true; return {r:'accept',msg:`${cn} acepta todas tus condiciones. Puedes firmar.`}; }
 if(ev.ex<0.35+ag.lvl*0.05 && o.pat>0){
  o.pat--; const t=o.terms, m=o.max; const mid=(a,b,r=100)=>Math.round((a+b)/2/r)*r;
  t.wage=mid(t.wage,Math.min(d.wage,m.wage)); t.sign=mid(t.sign,Math.min(d.sign,m.sign),1000);
  for(const k of ['g','a','ap','t']) t.bon[k]=mid(t.bon[k],Math.min(d.bon[k],m[k]));
  t.sell=Math.min(d.sell,m.sell); t.clause=Math.max(m.clauseMin,Math.round((t.clause+d.clause)/2/1e5)*1e5);
  t.years=clamp(d.years,m.yMin,m.yMax); if(d.perf!=='none'&&m.perf) t.perf=d.perf;
  return {r:'counter',msg:`${cn} presenta una contraoferta y se acerca a tus números. Paciencia del club: ${o.pat}.`};
 }
 o.pat-=2;
 if(o.pat<=0){ o.st='dead'; E.news(`❌ Fichaje frustrado: ${cn} rompe las negociaciones con ${E.myP().n}`,true); return {r:'walk',msg:`${cn} se levanta de la mesa. La negociación terminó.`}; }
 return {r:'reject',msg:`Tus demandas son excesivas para ${cn}. Paciencia del club: ${o.pat}.`};
};
E.agentTip = function(o){
 const ag=E.agent(); const m=o.max;
 if(o.type.startsWith('loan')) return 'En una cesión mantienes tu contrato actual; solo decides si vas o no.';
 if(ag.lvl<=1) return 'Tu agente no tiene muchos contactos: no sabe cuánto puede pagar el club.';
 const f=v=>E.money(Math.round(v*rf(0.92,1.08)/100)*100);
 let t=`Tu agente cree que el club puede llegar a unos ${f(m.wage)}/sem`;
 if(ag.lvl>=3) t+=`, una prima cercana a ${f(m.sign)} y una cláusula mínima de ${f(m.clauseMin)}`;
 if(ag.lvl>=4) t+=`. Acepta entre ${m.yMin} y ${m.yMax} temporadas${m.perf?' y está abierto a cláusulas de rendimiento':''}`;
 return t+'.';
};
E.rejectOffer = id => { const o=E.offer(id); if(!o) return; o.st='rej'; if(o.type==='renew') G.me.trust=clamp(G.me.trust-4,0,100); };
E.demandExit = function(id){
 const o=E.offer(id), me=G.me; if(!o||o.fs!=='no') return '';
 me.trust=clamp(me.trust-15,0,100); me.mor=clamp(me.mor-4,0,100);
 if(R()<0.55){ o.fs='ok'; E.news(`😤 ${E.myP().n} fuerza su salida: ${G.clubs[me.club].n} acepta la oferta de ${G.clubs[o.cid].n}`,true); return 'Tu club cede ante tu presión y acepta la oferta.'; }
 o.fs='never'; E.news(`🚫 ${G.clubs[me.club].n} se niega a vender a ${E.myP().n}`,true); return 'El club se planta: no te venderá a ese precio.';
};
E.signOffer = function(id){
 const o=E.offer(id), me=G.me, p=E.myP(); if(!o||o.st!=='open') return 'La oferta ya no está disponible.';
 if(o.type==='transfer'&&o.fs!=='ok'&&o.fs!=='clause') return 'Los clubes no tienen acuerdo por el traspaso.';
 const ag=E.agent(), t=o.terms, c=G.clubs[o.cid], from=me.club; o.st='signed';
 const closeOthers = keepPre => me.inbox.forEach(x=>{ if(x.st==='open'&&x.id!==o.id&&!(keepPre&&x.type==='pre')) x.st='rej'; });
 if(o.type==='renew'){
  Object.assign(me.contract,{wage:t.wage,years:t.years,clause:t.clause,sign:t.sign,bon:{...t.bon},sell:t.sell,perf:t.perf,ovr:p.o});
  me.money+=Math.round(t.sign*(1-ag.com)); me.mor=clamp(me.mor+6,0,100); me.transferReq=false;
  E.news(`✍️ ${p.n} renueva con ${c.n} hasta ${G.season+t.years+1}${t.sign?` · prima de ${E.money(t.sign)}`:''}`,true); return '¡Renovación firmada!';
 }
 if(o.type==='pre'){ me.pre={cid:o.cid,terms:JSON.parse(JSON.stringify(t))}; me.trust=clamp(me.trust-10,0,100); me.inbox.forEach(x=>{ if(x.st==='open'&&(x.type==='pre'||x.type==='renew')) x.st='rej'; });
  E.news(`📝 ${p.n} firma un precontrato con ${c.n}: llegará libre en verano`,true); E.log(p.n,me.club,o.cid,0,'precontrato',p.id); return 'Precontrato firmado: te unirás al terminar la temporada.'; }
 if(o.type.startsWith('loan')){
  const pc={...me.contract,bon:{...me.contract.bon}}; me.loanFrom=from; me.loan={opt:o.opt||0,obl:o.type==='loanObl',cond:o.cond||0}; moveMe(o.cid); me.contract=pc; closeOthers(false);
  E.news(`🔄 ${p.n} se marcha cedido a ${c.n}${o.opt?` (${o.type==='loanObl'?`obligación de compra con ${o.cond} partidos`:'opción de compra'}: ${E.money(o.opt)})`:''}`,true); E.log(p.n,from,o.cid,0,OFFER_NAME[o.type],p.id); return 'Cesión firmada.';
 }
 const fee = o.type==='transfer'?o.bid:0;
 if(fee){
  G.clubs[from].money+=fee; c.money-=fee;
  if(me.contract.sell){ const v=Math.round(fee*me.contract.sell/100); me.money+=v; E.news(`💶 Cobras ${E.money(v)} por tu ${me.contract.sell}% de la venta`,true); }
  if(me.so&&G.clubs[me.so.c]&&me.so.c!==from){ const v=Math.round(fee*me.so.pct/100); G.clubs[me.so.c].money+=v; G.clubs[from].money-=v; E.news(`💶 ${G.clubs[me.so.c].n} cobra ${E.money(v)} por su ${me.so.pct}% de tu traspaso`,true); }
  me.so = R()<0.35?{c:from,pct:ri(10,20)}:null;
  E.record('fee',fee,`${p.n}: ${G.clubs[from].n} → ${c.n}`);
 }
 me.loanFrom=null; me.loan=null; me.free=false; me.pre=null;
 moveMe(o.cid);
 me.contract={wage:t.wage,years:t.years,clause:t.clause,sign:t.sign,bon:{...t.bon},sell:t.sell,perf:t.perf,ovr:p.o};
 me.money+=Math.round(t.sign*(1-ag.com)); me.fol=Math.round(me.fol*1.08); me.mor=clamp(me.mor+6,0,100);
 E.news(`💰 ¡Fichaje! ${p.n} firma por ${c.n}${fee?` por ${E.money(fee)}`:' como agente libre'} · ${E.money(t.wage)}/sem por ${t.years} ${t.years===1?'temporada':'temporadas'}`,true);
 E.log(p.n,from,o.cid,fee,fee?(o.fs==='clause'?'cláusula':'traspaso'):'libre',p.id);
 closeOthers(false); return `¡Bienvenido a ${c.n}!`;
};
E.askRenewal = function(){
 const me=G.me,p=E.myP(); if(!me.contract||me.loanFrom) return 'No puedes renovar estando cedido.';
 if(me.pre) return 'Ya firmaste un precontrato con otro club.';
 if(E.openOffers().some(o=>o.type==='renew')) return 'Ya tienes una propuesta de renovación en tu bandeja.';
 if(me.askedRenew===G.season+'-'+G.slot) return 'Ya lo pediste esta semana.';
 me.askedRenew=G.season+'-'+G.slot;
 if((me.trust>=50&&p.o>=me.contract.ovr+2)||(me.contract.years<=1&&me.trust>=40)){ E.newOffer(me.club,'renew',{exp:G.slot+6}); return 'El club acepta sentarse a negociar: revisa tu bandeja de ofertas.'; }
 me.mor=clamp(me.mor-3,0,100); return 'El club rechaza la petición. Necesitas más confianza del DT o mejorar tu media.';
};
E.buyoutCost = () => { const me=G.me,p=E.myP(); return Math.round((me.contract.wage*52*me.contract.years*0.3 + E.value(p.o,p.a,me.pot)*0.3)/1e5)*1e5; };
E.buyout = function(){
 const me=G.me; if(me.loanFrom) return 'No puedes rescindir estando cedido.'; if(me.pre) return 'Ya tienes un precontrato firmado.';
 if(!E.winInfo().isOpen) return 'Solo puedes comprar tu libertad con el mercado abierto.';
 const cost=E.buyoutCost(); if(me.money<cost) return `Necesitas ${E.money(cost)} para comprar tu libertad.`;
 me.money-=cost; G.clubs[me.club].money+=cost; me.free=true; me.contract.years=0; me.trust=30;
 E.news(`🗝️ ${E.myP().n} paga ${E.money(cost)} y rescinde su contrato con ${G.clubs[me.club].n}: es agente libre`,true);
 E.otherOffers(G.slot); return 'Eres agente libre. Elige tu nuevo club en la bandeja de ofertas.';
};

// bonos y cláusulas de rendimiento al cierre
const _endSeason=E.endSeason; E.endSeason=function(){
 const sum=_endSeason(); const me=G.me;
 if(!me.retired && me.contract){
  const ag=E.agent(); const nT=me.trophies.filter(t=>t.s===G.season).length; const b=me.contract.bon||emptyBon();
  if(nT&&b.t){ const v=Math.round(nT*b.t*(1-ag.com)); me.money+=v; E.news(`🏆 Cobras ${E.money(v)} en bonos por títulos`,true); }
  const pf=PERF[me.contract.perf]; if(pf&&pf[2]&&(me.s[pf[2]]||0)>=pf[3]){ me.contract.wage=Math.round(me.contract.wage*(1+pf[1])/100)*100; me.contract.perf='none'; E.news(`📈 Se activa tu cláusula de rendimiento: sueldo +${Math.round(pf[1]*100)}%`,true); }
 }
 return sum;
};
E.matchBonus = function(res){ const me=G.me; const b=(me.contract&&me.contract.bon)||emptyBon(); const v=Math.round((b.g*res.myG+b.a*res.myA+b.ap)*(1-E.agent().com)); me.money+=v; me.s.bonus=(me.s.bonus||0)+v; return v; };

// cesiones y precontratos al cambiar de temporada
E.seasonMoves = function(){
 const me=G.me,p=E.myP(); const last=me.seasons[me.seasons.length-1]||{};
 if(me.loanFrom){ const L=me.loan||{}; const c=G.clubs[me.club]; let buy=false;
  if(L.obl&&(last.ap||0)>=L.cond) buy=true; else if(L.opt&&!L.obl&&(last.avg||0)>=6.9&&c.money>=L.opt*0.5&&R()<0.8) buy=true;
  if(buy){ G.clubs[me.loanFrom].money+=L.opt; c.money-=L.opt; E.news(`✅ ${c.n} ${L.obl?'cumple la obligación':'ejecuta la opción'} de compra: ${p.n} se queda por ${E.money(L.opt)}`,true); E.log(p.n,me.loanFrom,me.club,L.opt,'compra tras cesión',p.id);
   me.contract={wage:Math.round(E.wageFor(p.o,c.rep)*1.05/100)*100,years:5,clause:Math.round(E.value(p.o,p.a,me.pot)*3/1e5)*1e5,sign:0,bon:emptyBon(),sell:0,perf:'none',ovr:p.o}; me.loanFrom=null; me.loan=null; }
  else { const back=me.loanFrom; me.loanFrom=null; me.loan=null; moveMe(back); E.news(`↩️ ${p.n} vuelve de su cesión a ${G.clubs[back].n}`,true); }
 }
 if(me.pre){ const pr=me.pre, from=me.club; me.pre=null; moveMe(pr.cid); const t=pr.terms;
  me.contract={wage:t.wage,years:t.years+1,clause:t.clause,sign:t.sign,bon:{...t.bon},sell:t.sell,perf:t.perf,ovr:p.o}; me.money+=Math.round(t.sign*(1-E.agent().com));
  E.news(`✈️ ${p.n} llega libre a ${G.clubs[pr.cid].n} gracias a su precontrato`,true); E.log(p.n,from,pr.cid,0,'libre (precontrato)',p.id); }
 me.inbox=me.inbox.filter(o=>o.st==='open'&&(o.type==='free'));
};

// ---------- mercado de la IA ----------
E.transfer = function(p, buyer, fee, why, type){
 const seller=G.clubs[p.c]; if(!seller||seller.id===buyer.id) return;
 if(fee && p.so && p.so.c!==seller.id && G.clubs[p.so.c]){ const v=Math.round(fee*p.so.pct/100); G.clubs[p.so.c].money+=v; seller.money-=v; if(v>=5e6) E.news(`💶 ${G.clubs[p.so.c].n} cobra ${E.money(v)} por el ${p.so.pct}% de la venta de ${p.n}`,false,'tr'); }
 p.so = fee&&R()<0.3 ? {c:seller.id,pct:ri(10,25)} : null;
 seller.sq=seller.sq.filter(x=>x!==p.id); buyer.sq.push(p.id); p.c=buyer.id; p.wo=0; p.cy=ri(2,5); p.js=G.wk||0; if(E.onJoin) E.onJoin(p,buyer,seller);
 buyer.money-=fee; seller.money+=fee;
 const mine = G.me && (seller.id===G.me.club||buyer.id===G.me.club);
 const lm = why==='último minuto';
 if(p.o>=(fee?75:78)||(mine&&p.o>=65)) E.news(`${lm?'⏰ Último minuto: ':'💰 '}${p.n} deja ${seller.n} y ficha por ${buyer.n}${fee?` por ${E.money(fee)}`:' gratis'}${why&&!lm?` (${why})`:''}`, mine, 'tr');
 if(fee) E.record('fee', fee, `${p.n}: ${seller.n} → ${buyer.n}`);
 if(p.o>=70||mine||fee>=5e6) E.log(p.n,seller.id,buyer.id,fee,type||(fee?(lm?'último minuto':'traspaso'):'libre'),p.id);
 if(seller.sq.length<18) fillSquad(seller,{G:2,D:6,M:6,A:4},true);
 while(buyer.sq.length>30){ const w=buyer.sq.filter(id=>!G.players[id].me).sort((a,b)=>G.players[a].o-G.players[b].o)[0]; buyer.sq=buyer.sq.filter(x=>x!==w); delete G.players[w]; }
};
function aiDeal(p,b,bid,opt){
 const s=G.clubs[p.c]; if(!s||s.id===b.id||p.me||E.isUser(s.id)||E.isUser(b.id)) return false;
 if(E.rival(s.id,b.id)&&R()<0.85){ if(p.o>=76) E.news(`🚫 Fichaje frustrado: ${p.n} se niega a jugar en ${b.n}, el eterno rival de ${s.n}`,false,'tr'); return false; }
 if(p.o-b.rep>=7&&!b.boom&&R()<0.6){ if(p.o>=80) E.news(`🚫 ${p.n} rechaza la propuesta de ${b.n}: busca un club de más nivel`,false,'tr'); return false; }
 const val=E.value(p.o,p.a,p.pt); const ask=val*(p.wo?0.9:1.25)*((p.cy??3)<=1?0.6:1)*(s.crisis?0.8:1);
 if(bid<ask){ if(R()<0.55){ if(p.o>=79) E.news(`✋ ${s.n} rechaza ${E.money(bid)} de ${b.n} por ${p.n}`,false,'tr'); return false; } bid=Math.round(ask/1e5)*1e5; }
 if(b.money<bid*0.55) return false;
 if(p.a<=21 && p.o<b.rep && R()<0.2){ // cesión
  s.sq=s.sq.filter(x=>x!==p.id); b.sq.push(p.id); p.lf=s.id; p.c=b.id; if(p.o>=74) E.news(`🔄 ${p.n} se va cedido de ${s.n} a ${b.n}`,false,'tr'); E.log(p.n,s.id,b.id,0,'cesión',p.id); if(s.sq.length<18) fillSquad(s,{G:2,D:6,M:6,A:4},true); return true; }
 if(opt.comp&&opt.comp.length&&p.o>=77) E.news(`🏁 ${b.n} gana la carrera por ${p.n} ante ${opt.comp.map(x=>x.n).join(' y ')}`,false,'tr');
 E.transfer(p,b,Math.round(bid/1e5)*1e5,opt.lm?'último minuto':null);
 return true;
}
E.aiMarket = function(w,i){
 const total=w.k==='S'?55:18, n=w.close-w.open+1; let deals=Math.round(total/n); const lm=i===w.close; if(lm) deals=Math.round(deals*1.8);
 if(i===w.open){
  for(const r of (G.rumors||[])){ const p=G.players[r.p], b=G.clubs[r.b]; if(p&&b&&p.c!==b.id&&!p.me&&R()<0.5) aiDeal(p,b,E.value(p.o,p.a,p.pt)*rf(1.05,1.35),{}); }
  G.rumors=[];
  if(w.k==='S') for(const p of Object.values(G.players)) if(!p.me&&p.c&&G.clubs[p.c]&&G.clubs[p.c].lg&&p.o-G.clubs[p.c].rep>=4&&p.o>=74&&R()<0.25){ p.wo=1; if(p.o>=79) E.news(`📢 ${p.n} pide salir de ${G.clubs[p.c].n}`,false,'tr'); }
  if(lm) E.news('⏰ Hoy cierra el mercado de fichajes',false,'tr');
 }
 if(lm) E.news(`⏰ Día de cierre del ${w.k==='S'?'mercado de verano':'mercado de invierno'}: los clubes apuran sus últimos fichajes`,false,'tr');
 const rich=Object.values(G.clubs).filter(c=>c.lg&&!c.crisis&&!E.isUser(c.id)).sort((a,b)=>b.money*(b.boom?2.5:1)-a.money*(a.boom?2.5:1)).slice(0,140);
 const pool=Object.values(G.players).filter(p=>!p.me&&p.c&&G.clubs[p.c]&&G.clubs[p.c].lg&&!E.isUser(p.c)&&!(p.inj>0)&&p.a<=31&&!p.lf);
 for(let k=0;k<deals;k++){
  const b=rich[Math.floor(Math.pow(R(),1.6)*rich.length)]; if(!b) continue;
  const xi=buildXI(b.id).xi; let worst=null; for(const id of xi){ const p=G.players[id]; if(p.me) continue; if(!worst||p.o<G.players[worst].o) worst=id; }
  if(worst==null) continue; const wp=G.players[worst], g=GRP[wp.p];
  const cands=[]; for(let t=0;t<500&&cands.length<12;t++){ const p=pool[Math.floor(R()*pool.length)]; if(p.c!==b.id&&GRP[p.p]===g&&p.o>=wp.o+2&&p.o<=b.rep+5&&G.clubs[p.c].rep<=b.rep+1) cands.push(p); }
  if(!cands.length) continue;
  const p = cands.find(x=>x.wo) || pick(cands);
  const val=E.value(p.o,p.a,p.pt);
  const bidders=[b, ...rich.filter(x=>x.id!==b.id&&x.id!==p.c&&x.rep>=p.o-4&&x.money>val*0.6).filter(()=>R()<0.04).slice(0,2)];
  let best=null, bb=0; for(const x of bidders){ const bid=val*rf(1,1.35)*(x.boom?1.15:1); const eff=bid*(1+(x.rep-p.o)/50); if(eff>bb){ bb=eff; best=[x,bid]; } }
  aiDeal(p,best[0],best[1],{lm, comp:bidders.filter(x=>x!==best[0])});
 }
};
function aiPrecontracts(){
 const clubsL=Object.values(G.clubs).filter(c=>c.lg);
 for(const p of Object.values(G.players)){ if(p.me||!p.c||(p.cy??3)>1||p.o<74||p.pre||R()>0.1) continue;
  const d=clubsL.filter(c=>c.id!==p.c&&!E.isUser(c.id)&&Math.abs(c.rep-p.o)<=4&&!E.rival(c.id,p.c)); if(!d.length) continue; const c=pick(d); p.pre=c.id;
  if(p.o>=78) E.news(`📝 ${p.n} firma un precontrato con ${c.n}: dejará ${G.clubs[p.c].n} gratis en verano`,false,'tr'); }
}
E.aiContracts = function(){
 const clubsL=Object.values(G.clubs).filter(c=>c.lg);
 for(const p of Object.values(G.players)){ if(p.me||!p.c||!G.clubs[p.c]) continue;
  if(p.lf){ const parent=G.clubs[p.lf], cur=G.clubs[p.c]; const lf=p.lf; p.lf=null;
   if(parent && !E.isUser(cur.id) && !E.isUser(parent.id) && R()<0.45 && cur.money>E.value(p.o,p.a,p.pt)*0.5){ const fee=Math.round(E.value(p.o,p.a,p.pt)/1e5)*1e5; cur.money-=fee; parent.money+=fee; if(p.o>=74) E.news(`✅ ${cur.n} compra a ${p.n} tras su cesión (${E.money(fee)})`,false,'tr'); E.log(p.n,lf,cur.id,fee,'compra tras cesión',p.id); }
   else if(parent){ cur.sq=cur.sq.filter(x=>x!==p.id); parent.sq.push(p.id); p.c=parent.id; } continue; }
  if(p.pre&&G.clubs[p.pre]){ const to=G.clubs[p.pre]; p.pre=null; E.transfer(p,to,0,'precontrato','libre (precontrato)'); continue; }
  p.cy=(p.cy??ri(1,4))-1;
  if(E.isUser(p.c)){ if(p.cy<=0){ const d=clubsL.filter(c=>c.id!==p.c&&!E.isUser(c.id)&&c.rep<=p.o+3&&c.rep>=p.o-10); if(d.length){ E.news(`📄 ${p.n} termina contrato y se va libre de ${G.clubs[p.c].n}`,true,'tr'); E.transfer(p,pick(d),0,'contrato terminado','libre'); } else p.cy=1; } continue; }
  if(p.cy<=0){ if(R()<(p.o>=70?0.8:0.93)||p.a>=34){ p.cy=ri(1,4); continue; }
   const d=clubsL.filter(c=>c.id!==p.c&&!E.isUser(c.id)&&c.rep<=p.o+2&&c.rep>=p.o-8&&c.sq.length<29); if(!d.length){ p.cy=1; continue; }
   E.transfer(p,pick(d),0,'contrato terminado','libre'); }
 }
};
