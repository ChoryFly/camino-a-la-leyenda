// ===================== MODO MÁNAGER: EQUIPO, VESTUARIO, ALINEACIÓN =====================
const FORMS = {
 '4-3-3':[['POR',50,91],['LD',86,70],['DFC',62,77],['DFC',38,77],['LI',14,70],['MCD',50,58],['MC',70,45],['MC',30,45],['ED',82,20],['DC',50,13],['EI',18,20]],
 '4-4-2':[['POR',50,91],['LD',86,70],['DFC',62,77],['DFC',38,77],['LI',14,70],['ED',85,42],['MC',62,50],['MC',38,50],['EI',15,42],['DC',60,15],['DC',40,15]],
 '4-2-3-1':[['POR',50,91],['LD',86,70],['DFC',62,77],['DFC',38,77],['LI',14,70],['MCD',62,58],['MCD',38,58],['ED',82,31],['MCO',50,33],['EI',18,31],['DC',50,12]],
 '4-1-4-1':[['POR',50,91],['LD',86,70],['DFC',62,77],['DFC',38,77],['LI',14,70],['MCD',50,60],['ED',85,38],['MC',62,44],['MC',38,44],['EI',15,38],['DC',50,13]],
 '3-5-2':[['POR',50,91],['DFC',72,76],['DFC',50,79],['DFC',28,76],['LD',89,48],['MC',68,44],['MCD',50,58],['MC',32,44],['LI',11,48],['DC',60,15],['DC',40,15]],
 '3-4-3':[['POR',50,91],['DFC',72,76],['DFC',50,79],['DFC',28,76],['LD',87,50],['MC',62,52],['MC',38,52],['LI',13,50],['ED',80,21],['DC',50,13],['EI',20,21]],
 '5-3-2':[['POR',50,91],['LD',89,64],['DFC',70,76],['DFC',50,79],['DFC',30,76],['LI',11,64],['MC',70,47],['MCD',50,57],['MC',30,47],['DC',60,15],['DC',40,15]],
};
const LAT=[['Lateral defensivo',-0.2,0.4],['Lateral ofensivo',0.4,-0.3],['Carrilero',0.6,-0.5]], WNG=[['Extremo',0.4,-0.1],['Extremo invertido',0.6,-0.2],['Extremo defensivo',0,0.3]];
const ROLES = {POR:[['Portero clásico',0,0.3],['Portero líbero',0.2,0]],DFC:[['Central',0,0.3],['Central con salida',0.3,0],['Central agresivo',-0.1,0.4]],LD:LAT,LI:LAT,
 MCD:[['Pivote defensivo',-0.2,0.5],['Mediocentro organizador',0.3,0],['Ancla',-0.3,0.6]],MC:[['Box to box',0.2,0.2],['Organizador',0.4,-0.1],['Mediocentro defensivo',-0.2,0.4]],
 MCO:[['Enganche',0.5,-0.2],['Mediapunta llegador',0.6,-0.3],['Mediapunta presionante',0.2,0.2]],ED:WNG,EI:WNG,
 DC:[['Hombre de área',0.6,-0.2],['Delantero objetivo',0.4,0],['Falso 9',0.3,0.1],['Delantero presionante',0.2,0.3]]};
const SQROLES = [['Superestrella',0.9],['Titular',0.78],['Titular rotacional',0.6],['Jugador de rotación',0.42],['Suplente',0.25],['Promesa',0.22],['Reserva',0.08],['Transferible',0],['Cedible',0]];
const SQEXP = Object.fromEntries(SQROLES);
const STYLES = {def:['Defensivo',0.82,0.8],eq:['Equilibrado',1,1],of:['Ofensivo',1.15,1.12],all:['Todo al ataque',1.32,1.3]};
const PRESS = {baja:['Presión baja',-0.3,0.8],media:['Presión media',0,1],alta:['Presión alta',0.6,1.3]};
const FAM = {POR:{},DFC:{LD:'a',LI:'a',MCD:'a'},LD:{LI:'c',DFC:'a',ED:'a',MCD:'a'},LI:{LD:'c',DFC:'a',EI:'a',MCD:'a'},MCD:{MC:'c',DFC:'a'},MC:{MCD:'c',MCO:'c',ED:'a',EI:'a'},MCO:{MC:'c',ED:'a',EI:'a',DC:'a'},ED:{EI:'c',MCO:'a',DC:'a',LD:'a'},EI:{ED:'c',MCO:'a',DC:'a',LI:'a'},DC:{MCO:'a',ED:'a',EI:'a'}};
const FITPEN = {nat:0,comp:3,adapt:7,out:15}, FITNAME={nat:'Natural',comp:'Competente',adapt:'Adaptable',out:'Fuera de posición'};
const RELB = {amigo:15,confianza:12,entendimiento:18,rival:-8,conflicto:-25,mala:-15};
const RELNAME = {amigo:'Amigos',confianza:'Compañeros de confianza',entendimiento:'Se entienden de memoria',rival:'Rivales por el puesto',conflicto:'En conflicto',mala:'Mala relación'};
const TRAIN = {equilibrado:'Equilibrado',fisico:'Físico',tactico:'Táctico',ataque:'Ataque',defensa:'Defensa',recuperacion:'Recuperación'};
Object.assign(E,{FORMS,ROLES,SQROLES,STYLES,PRESS,FITNAME,FITPEN,RELNAME,TRAIN});

function hh(n){ n=Math.imul(n^0x9e3779b9,0x85ebca6b); n^=n>>>13; n=Math.imul(n,0xc2b2ae35); n^=n>>>16; return (n>>>0)%1000/10; }
E.tr = (p,k) => hh(p.id*13+k*7919);
E.traits = p => ({lid:E.tr(p,1),tmp:E.tr(p,2),pro:E.tr(p,3),amb:E.tr(p,4),loy:E.tr(p,5)});
E.posFit = (p,pos) => { if(p.p===pos||(p.p2&&p.p2.includes(pos))) return 'nat'; const f=FAM[p.p]&&FAM[p.p][pos]; if(f==='c') return 'comp'; if(f==='a') return E.tr(p,6+POS.indexOf(pos))>70?'comp':'adapt'; return 'out'; };
E.roleFit = (p,pos,ri2) => { const v=E.tr(p,30+POS.indexOf(pos)*5+(ri2||0)); return v>66?1:v<25?-1:0; };
const MG = () => G.mgr, MC_ = () => G.clubs[G.mgr.club];
E.myClubM = MC_;
E.wantWage = (p, rep) => Math.round(E.wageFor(p.o, rep??MC_().rep)*(p.o>=80?1.1:1)/100)*100;
E.sq = () => MC_().sq.map(id=>G.players[id]);

// ---------- relaciones ----------
function relKey(a,b){ return a<b?a+'|'+b:b+'|'+a; }
E.relOf = (a,b) => { const m=MG(); if(!m.relIdx){ m.relIdx={}; for(const r of m.rel) m.relIdx[relKey(r[0],r[1])]=r[2]; } return m.relIdx[relKey(a,b)]||null; };
E.setRel = (a,b,t) => { const m=MG(); m.rel=m.rel.filter(r=>relKey(r[0],r[1])!==relKey(a,b)); if(t) m.rel.push([a,b,t]); m.relIdx=null; };
function genRelsFor(p, squad){
 const others=squad.filter(x=>x.id!==p.id); if(!others.length) return;
 const n=ri(0,2)+(E.traits(p).lid>75?1:0);
 for(let k=0;k<n;k++){ const q=pick(others); if(E.relOf(p.id,q.id)) continue;
  let t; const tp=E.traits(p), tq=E.traits(q);
  if(p.nt===q.nt && R()<0.6) t=R()<0.5?'amigo':'entendimiento';
  else if(GRP[p.p]===GRP[q.p] && Math.abs(p.o-q.o)<=3 && R()<0.45) t='rival';
  else if(tp.tmp>70 && tq.tmp>60 && R()<0.6) t='conflicto';
  else t=pick(['amigo','confianza','confianza','entendimiento','mala']);
  E.setRel(p.id,q.id,t); }
}
E.relsOfPlayer = pid => MG().rel.filter(r=>r[0]===pid||r[1]===pid).map(r=>[r[0]===pid?r[1]:r[0], r[2]]).filter(r=>G.players[r[0]]&&G.players[r[0]].c===MG().club);

// ---------- inicialización del club del usuario ----------
function initPl(p, fresh, from){
 const c=MC_();
 if(p.mor==null) p.mor=fresh?70:ri(55,75);
 if(p.ft==null) p.ft=100;
 if(!p.wg) p.wg=Math.round(E.wageFor(p.o,c.rep)*rf(0.75,1.15)/100)*100;
 if(p.ad==null||fresh){ if(fresh){ const mates=c.sq.filter(id=>id!==p.id&&G.players[id].nt===p.nt).length; p.ad=clamp(35+(from&&from.lg===c.lg?25:0)+(p.nt===c.ct?18:0)+Math.min(12,mates*4)-(p.a<=19?5:0),20,95); } else p.ad=100; }
 p.ml=p.ml||[]; p.fm=p.fm||[]; p.yc=p.yc||0; p.ban=p.ban||0; if(p.o0==null) p.o0=p.o; p.sm=p.sm||0;
}
E.autoRoles = function(){
 const c=MC_(); const sq=E.sq(); const best=[...sq].sort((a,b)=>b.o-a.o); const avg=best.slice(0,11).reduce((s,p)=>s+p.o,0)/Math.min(11,best.length||1);
 const by={G:[],D:[],M:[],A:[]}; sq.forEach(p=>by[GRP[p.p]].push(p)); for(const g in by) by[g].sort((a,b)=>b.o-a.o);
 const need={G:1,D:4,M:3,A:3};
 for(const g in by) by[g].forEach((p,i)=>{ if(p.sr==='Transferible'||p.sr==='Cedible') return;
  p.sr = (p===best[0]||p===best[1])&&p.o>=avg+4 ? 'Superestrella' : i<need[g] ? 'Titular' : i<need[g]+1 ? 'Titular rotacional' : p.a<=20 ? 'Promesa' : i<need[g]+3 ? 'Jugador de rotación' : i<need[g]+5 ? 'Suplente' : 'Reserva'; });
};
E.startMgr = function(o){
 G.mode='mgr';
 let cid=o.cid;
 if(o.own){
  const lg=G.leagues[o.own.lg]; const weakest=[...lg.clubs].sort((a,b)=>G.clubs[a].rep-G.clubs[b].rep)[0]; const old=G.clubs[weakest];
  for(const id of old.sq) delete G.players[id];
  cid=lg.id+'_USR'; const rep=o.own.rep;
  const club={id:cid,n:o.own.n,sh:o.own.sh.toUpperCase().slice(0,4),c1:o.own.c1,c2:o.own.c2,rep,lg:lg.id,ct:lg.ct,sq:[],own:1};
  G.clubs[cid]=club; lg.clubs[lg.clubs.indexOf(weakest)]=cid; delete G.clubs[weakest];
  fillSquad(club,{G:3,D:8,M:8,A:6});
  { const others=lg.clubs.filter(c=>c!==cid); const avg=others.reduce((a,c)=>a+E.buildXI(c).str,0)/others.length; const delta=Math.round(avg+(o.own.off||0)-E.buildXI(cid).str);
    if(delta) club.sq.forEach(id=>{ const p=G.players[id]; p.o=clamp(p.o+delta,35,95); p.pt=Math.max(p.pt+delta,p.o); p.o0=p.o; }); }
  initClub(club); club.money=Math.round(o.own.budget);
  E.news(`🆕 Nace ${club.n}: ocupa la plaza de ${old.n} en ${lg.n}`,true,'club');
 }
 const club=G.clubs[cid];
 G.me={phantom:1,retired:true,pid:null,club:cid,nat:o.nat,first:o.name,last:'',car:{ap:0,g:0,a:0,caps:0,ig:0,motm:0},seasons:[],trophies:[],awards:[],s:{},mlog:[],inbox:[],int:{},veto:[],agent:{i:0},form:[],fit:100,mor:60,trust:50,fol:0,money:0,owned:[]};
 G.trlog=G.trlog||[]; G.oid=G.oid||1; for(const id in G.players){ const p=G.players[id]; if(p.cy==null) p.cy=ri(1,5); }
 G.mgr={name:o.name,nat:o.nat,club:cid,rep:o.own?40:clamp(club.rep-12,35,80),wk0:G.wk||0,tac:{form:'4-3-3',style:'eq',press:'media',play:'equilibrado'},tfam:70,
  lu:{xi:new Array(11).fill(null),roles:new Array(11).fill(0),subs:[],cap:null,vice:null,pk:null,fk:null,ck:null,locked:false},
  rot:{pol:'balanced',cup:true},train:{focus:'equilibrado',int:'normal'},rel:[],inbox:[],seasons:[],trophies:[],conf:65,talkWk:-9,rec:{w:0,d:0,l:0},fin:{},jobs:[],fired:false,events:0};
 club.mgr={n:o.name,nt:o.nat}; E.takeOver(cid,true);
 E.setupSeason(); E.mgrSeasonStart(true);
 E.news(`🎩 ${o.name} es el nuevo entrenador de ${club.n}`,true,'club');
};
E.takeOver = function(cid, first){
 const m=MG(), c=G.clubs[cid]; m.club=cid; G.me.club=cid; c.mgr={n:m.name,nt:m.nat}; m.wk0=G.wk||0; m.tfam=first?70:40; m.rel=[]; m.relIdx=null; m.inbox=[];
 const sq=E.sq(); sq.forEach(p=>{ p.sr=null; initPl(p,false); }); sq.forEach(p=>genRelsFor(p,sq)); E.autoRoles();
 const a=E.autoXI({}); m.lu.xi=a.xi; m.lu.subs=a.subs; m.lu.roles=new Array(11).fill(0); E.autoSetPieces(); m.lu.locked=false;
 m.incBase=null; m.conf=65; m.fired=false;
};
E.autoSetPieces = function(){
 const lu=MG().lu; const xi=lu.xi.filter(x=>x!=null).map(id=>G.players[id]);
 const by=(f)=>[...xi].sort((a,b)=>f(b)-f(a))[0]; if(!xi.length) return;
 lu.cap=by(p=>E.traits(p).lid+p.o*0.3+Math.min(150,(G.wk||0)-(p.js??-100))*0.1).id; lu.vice=by(p=>p.id===lu.cap?-1:E.traits(p).lid+p.o*0.2).id;
 lu.pk=by(p=>p.o*(GRP[p.p]==='A'?1.1:GRP[p.p]==='M'?1.05:0.8)).id; lu.fk=by(p=>p.o*(['MCO','ED','EI','MC'].includes(p.p)?1.08:0.9)+E.tr(p,90)/10).id; lu.ck=by(p=>p.o*(['MC','MCO','ED','EI','LD','LI'].includes(p.p)?1.06:0.85)+E.tr(p,91)/10).id;
};
E.onJoin = function(p,buyer,seller){
 if(G.mode!=='mgr'||!G.mgr) return;
 if(E.isUser(seller&&seller.id)){ const m=MG(); m.rel=m.rel.filter(r=>r[0]!==p.id&&r[1]!==p.id); m.relIdx=null; m.lu.xi=m.lu.xi.map(x=>x===p.id?null:x); m.lu.subs=m.lu.subs.filter(x=>x!==p.id); ['cap','vice','pk','fk','ck'].forEach(k=>{ if(m.lu[k]===p.id) m.lu[k]=null; }); p.sr=null; p.tl=0; p.cl=0; }
 if(E.isUser(buyer&&buyer.id)){ p.mor=null; p.ad=null; p.wg=0; initPl(p,true,seller);
  if(p.preT){ p.wg=p.preT.wage; p.cy=p.preT.years; p.sr=p.preT.role; p.preT=null; }
  else { const xi=E.sq().filter(q=>q!==p).sort((a,b)=>b.o-a.o); const t=xi[10]?xi[10].o:0; p.sr = p.a<=20&&p.o<t ? 'Promesa' : p.o>=t ? 'Titular' : 'Jugador de rotación'; }
  genRelsFor(p,E.sq());
  E.sq().forEach(q=>{ if(q.id!==p.id&&GRP[q.p]===GRP[p.p]&&q.o<p.o&&['Titular','Superestrella','Titular rotacional'].includes(q.sr)) q.mor=clamp(q.mor-4,0,100); }); }
};

// ---------- evaluación del once ----------
E.effM = function(p,pos,roleIdx,opt={}){
 const fit=E.posFit(p,pos); const ft=opt.cond&&opt.cond[p.id]!=null?opt.cond[p.id]:(p.ft??100);
 const fm=p.fm&&p.fm.length?p.fm.reduce((a,b)=>a+b,0)/p.fm.length:6.6;
 let e=p.o-FITPEN[fit]-Math.max(0,70-ft)/5-(100-(p.ad??100))/100*4+((p.mor??60)-60)/20+(fm-6.6)*0.8;
 if(roleIdx!=null && !opt.noRole) e+=E.roleFit(p,pos,roleIdx);
 return e;
};
function pairChem(a,b){ const pa=G.players[a], pb=G.players[b]; const tog=Math.max(0,Math.min(150,(G.wk||0)-Math.max(pa.js??-100,pb.js??-100)));
 let c=45+tog/150*30+(pa.nt===pb.nt?8:0)+((pa.ad??100)+(pb.ad??100)-200)/20; const r=E.relOf(a,b); if(r) c+=RELB[r]; return clamp(c,0,100); }
function avgPairs(A,B){ let s=0,n=0; for(let i=0;i<A.length;i++) for(let j=(B?0:i+1);j<(B?B.length:A.length);j++){ const x=A[i], y=B?B[j]:A[j]; if(x===y) continue; s+=pairChem(x,y); n++; } return n?s/n:50; }
E.teamMor = () => { const sq=E.sq(); return sq.length? sq.reduce((s,p)=>s+(p.mor??60),0)/sq.length : 60; };
E.lockerStats = function(){
 const m=MG(), sq=E.sq(), ids=new Set(sq.map(p=>p.id)); const rel=m.rel.filter(r=>ids.has(r[0])&&ids.has(r[1]));
 const conf=rel.filter(r=>r[2]==='conflicto'||r[2]==='mala').length, fr=rel.filter(r=>['amigo','confianza','entendimiento'].includes(r[2])).length;
 const leaders=sq.filter(p=>E.traits(p).lid>=80); const cap=m.lu.cap&&G.players[m.lu.cap];
 const tm=E.teamMor(); const sd=Math.sqrt(sq.reduce((s,p)=>s+Math.pow((p.mor??60)-tm,2),0)/Math.max(1,sq.length));
 const vest=clamp(50+(tm-60)*0.6-conf*4+fr*1.2+leaders.length*2+(cap?(E.traits(cap).lid-50)/8:0),0,100);
 const unhappy=sq.filter(p=>(p.mor??60)<35).length; const st=MC_().st||0;
 const tags=[]; if(conf>=3||sd>18) tags.push('Vestuario dividido'); else if(vest>=68) tags.push('Vestuario unido');
 if(st>=3||tm>=75) tags.push('Vestuario motivado'); if(st<=-3||unhappy>=5) tags.push('Vestuario frustrado');
 return {tm, lvl:tm>=70?'Alta':tm>=45?'Normal':'Baja', tags, vest, conf, fr, leaders, unhappy, sd};
};
E.chem = function(xi){
 const ids=xi.filter(x=>x!=null); const f=FORMS[MG().tac.form]; const by={G:[],D:[],M:[],A:[]};
 xi.forEach((id,i)=>{ if(id!=null) by[GRP[f[i][0]]].push(id); });
 const tit=avgPairs(ids), def=avgPairs(by.G.concat(by.D)), mid=avgPairs(by.M), att=avgPairs(by.A);
 const links=(avgPairs(by.D,by.M)+avgPairs(by.M,by.A))/2; const L=E.lockerStats();
 const coach=clamp(((G.wk||0)-MG().wk0)/30*100,20,100); const adapt=ids.length?ids.reduce((s,id)=>s+(G.players[id].ad??100),0)/ids.length:100;
 const gen=0.4*tit+0.15*links+0.15*L.vest+0.12*MG().tfam+0.1*coach+0.08*adapt;
 return {gen,tit,def,mid,att,links,vest:L.vest,tfam:MG().tfam,coach,adapt};
};
E.mgrEval = function(xi, opt={}){
 const m=MG(), f=FORMS[m.tac.form]; let sum=0, n=0; const ln={G:[],D:[],M:[],A:[]}; const warns=[]; let attB=0, defB=0, fat=0, nf=0; const out=[];
 xi.forEach((id,i)=>{ const pos=f[i][0]; if(id==null){ ln[GRP[pos]].push(40); sum+=40; return; }
  const p=G.players[id]; const e=E.effM(p,pos,m.lu.roles[i]||0,opt); sum+=e; n++; ln[GRP[pos]].push(e);
  const r=ROLES[pos][m.lu.roles[i]||0]||ROLES[pos][0]; attB+=r[1]; defB+=r[2];
  const ft=opt.cond&&opt.cond[id]!=null?opt.cond[id]:(p.ft??100); fat+=ft; nf++;
  const fit=E.posFit(p,pos); if(fit==='adapt'||fit==='out') out.push(`${p.n} (${pos})`); });
 const av=a=>a.length?a.reduce((s,x)=>s+x,0)/a.length:40;
 const gk=av(ln.G), dl=av(ln.D); const def=(gk*1.5+dl*ln.D.length)/(1.5+ln.D.length)+defB*0.6, mid=av(ln.M), att=av(ln.A)+attB*0.6;
 const ch=E.chem(xi); const tm=E.teamMor();
 const trn=m.train.focus; const tb=(trn==='ataque'?0.3:0)+(trn==='defensa'?0.3:0);
 let str=sum/11 + clamp((ch.gen-60)/10,-3,3) + clamp((tm-60)/15,-2,2) + clamp((m.tfam-70)/20,-2,0.5) + PRESS[m.tac.press][1] + tb;
 const unb = mid < Math.min(def,att)-4; if(unb) str-=1.2;
 const fatA = nf?fat/nf:100;
 if(def>=sum/11+1) warns.push(['Buena defensa','acc']); if(att>=sum/11+1) warns.push(['Buen ataque','acc']);
 if(unb) warns.push(['Mediocampo desequilibrado','bad']); if(ch.gen<50) warns.push(['Baja química','bad']); else if(ch.gen>=72) warns.push(['Gran química','acc']);
 if(fatA<72||xi.some(id=>id!=null&&((opt.cond&&opt.cond[id])??G.players[id].ft??100)<55)) warns.push(['Fatiga alta','bad']);
 out.forEach(o=>warns.push(['Fuera de posición: '+o,'bad'])); if(xi.some(x=>x==null)) warns.push(['Once incompleto','bad']);
 return {str, def, mid, att, chem:ch, warns, fat:fatA, base:sum/11};
};

// ---------- alineación automática y rotación ----------
E.available = p => p && !(p.inj>0) && !(p.ban>0);
E.autoXI = function(ctx={}, base){
 const m=MG(), f=FORMS[m.tac.form], club=MC_(); const pol=ctx.pol||m.rot.pol;
 let thr={best:45,manual:40,balanced:62,heavy:72}[pol]||60; if(ctx.imp==='alta') thr-=15; if(ctx.imp==='baja') thr+=8; if(ctx.busy) thr+=5;
 const cupRot=m.rot.cup&&ctx.imp==='baja'; const used=new Set(); const xi=new Array(11).fill(null);
 if(base) base.forEach((id,i)=>{ const p=G.players[id]; if(id!=null&&p&&p.c===club.id&&E.available(p)&&(p.ft??100)>=40&&!used.has(id)){ xi[i]=id; used.add(id); } });
 const order=[...f.keys()].sort((a,b)=>'GDMA'.indexOf(GRP[f[a][0]])-'GDMA'.indexOf(GRP[f[b][0]]));
 for(const i of order){ if(xi[i]!=null) continue; const pos=f[i][0]; let best=null,bs=-1e9;
  for(const id of club.sq){ if(used.has(id)) continue; const p=G.players[id]; if(!E.available(p)) continue;
   let sc=E.effM(p,pos,null,{noRole:1}); const ft=p.ft??100; if(ft<thr) sc-=(thr-ft)*0.6+(p.a>=32?3:0);
   if(cupRot&&['Superestrella','Titular'].includes(p.sr)) sc-=5; if(cupRot&&['Jugador de rotación','Suplente','Promesa','Titular rotacional'].includes(p.sr)) sc+=3;
   if(p.sr==='Reserva') sc-=3; if(p.sr==='Transferible'||p.sr==='Cedible') sc-=2; if(p.prm&&G.wk<=p.prm.until) sc+=2.5;
   if(sc>bs){ bs=sc; best=id; } }
  if(best!=null){ xi[i]=best; used.add(best); } }
 const rest=club.sq.filter(id=>!used.has(id)&&E.available(G.players[id])).sort((a,b)=>G.players[b].o-G.players[a].o);
 const subs=[]; const gk=rest.find(id=>G.players[id].p==='POR'); if(gk!=null) subs.push(gk);
 for(const id of rest){ if(subs.length>=9) break; if(!subs.includes(id)) subs.push(id); }
 return {xi,subs};
};
E.mgrImportance = function(fx){
 if(fx.k==='KO'){ const c=G.comps[fx.ref]; const left=c.ko.n-fx.round; if(left<=2) return 'alta'; if(c.type==='cup'&&left>=4) return 'baja'; return 'media'; }
 if(E.rival(fx.h,fx.a)) return 'alta';
 if(fx.k==='L'){ const lg=G.leagues[fx.ref]; const ord=E.sortTable(lg.table,lg); const a=ord.indexOf(fx.h), b=ord.indexOf(fx.a); if(a<3&&b<3&&lg.table[ord[0]].p>=10) return 'alta'; }
 return 'media';
};
E.mgrMatchday = function(fx){
 const m=MG(); const imp=E.mgrImportance(fx); const nx=G.tl[G.slot+1]; const busy=nx&&['CG','CK','K'].includes(nx.t);
 let r;
 if(m.lu.locked||m.rot.pol==='manual'){ r=E.autoXI({imp,busy,pol:'manual'}, m.lu.xi); const keep=m.lu.subs.filter(id=>{ const p=G.players[id]; return p&&p.c===m.club&&E.available(p)&&!r.xi.includes(id); }); r.subs=keep.concat(r.subs.filter(x=>!keep.includes(x))).slice(0,9); }
 else r=E.autoXI({imp,busy}, null);
 m.md={xi:r.xi,subs:r.subs,imp,busy}; return m.md;
};
E.luPlace = function(pid, slot){ const lu=MG().lu; const cur=lu.xi[slot]; const j=lu.xi.indexOf(pid); const k=lu.subs.indexOf(pid);
 if(j>=0){ lu.xi[j]=cur; } else if(k>=0){ if(cur!=null) lu.subs[k]=cur; else lu.subs.splice(k,1); }
 lu.xi[slot]=pid; lu.locked=true; };
E.luBench = function(pid){ const lu=MG().lu; const j=lu.xi.indexOf(pid); if(j>=0) lu.xi[j]=null; if(!lu.subs.includes(pid)){ if(lu.subs.length>=9) lu.subs.pop(); lu.subs.push(pid); } lu.locked=true; };
E.luOut = function(pid){ const lu=MG().lu; const j=lu.xi.indexOf(pid); if(j>=0) lu.xi[j]=null; lu.subs=lu.subs.filter(x=>x!==pid); lu.locked=true; };
E.setForm = function(f){ const m=MG(); if(!FORMS[f]||m.tac.form===f) return; m.tac.form=f; m.tfam=Math.max(30,m.tfam-22); const r=E.autoXI({pol:'best'}); m.lu.xi=r.xi; m.lu.subs=r.subs; m.lu.roles=new Array(11).fill(0); m.lu.locked=true; };
E.setStyle = function(k,v){ const m=MG(); if(m.tac[k]===v) return; m.tac[k]=v; m.tfam=Math.max(30,m.tfam-(k==='style'?8:k==='play'?12:5)); };

// ---------- partido dirigido ----------
E.mgrMatchStart = function(){
 const fx=G.cur.user, m=MG(), myC=m.club, home=fx.h===myC, opp=home?fx.a:fx.h;
 const md=m.md||E.mgrMatchday(fx); const ox=buildXI(opp);
 let oppStr=ox.str; const derby=E.rival(myC,opp);
 const L={fx,home,opp,oppXI:ox.xi,oppStr,on:md.xi.slice(),bench:md.subs.slice(),subsLeft:5,min:0,gf:0,ga:0,style:m.tac.style,
  log:[],rat:{},mins:{},cond:{},sc:[],oc:[],yc:{},red:[],inj:[],oppRed:0,talk:0,done:false,derby,imp:md.imp,subOut:[],pend:null};
 for(const id of L.on) if(id!=null){ L.cond[id]=G.players[id].ft??100; L.mins[id]=0; L.rat[id]=6.3; }
 const ev=E.mgrEval(L.on); fx.sh=home?ev.str:oppStr; fx.sa=home?oppStr:ev.str;
 L.log.push({m:0,c:'info',t:`🏟️ ${E.teamName(fx.h)} vs ${E.teamName(fx.a)} · ${fx.lbl}${derby?` · 🔥 ${derby}`:''}`});
 G.live=L; return L;
};
function slotPos(L,id){ const i=L.on.indexOf(id); return i>=0?FORMS[MG().tac.form][i][0]:G.players[id].p; }
E.mgrTick = function(L){
 if(L.done||L.pend) return [];
 L.min++; const out=[]; const m=MG(); const pm=PRESS[m.tac.press][2]; const tf=m.train.focus==='fisico'?0.85:1;
 for(const id of L.on) if(id!=null){ const p=G.players[id]; L.cond[id]=Math.max(15,L.cond[id]-0.21*pm*tf*(p.a>=31?1.2:1)); L.mins[id]++; L.rat[id]+=gauss()*0.012; }
 const ev=E.mgrEval(L.on,{cond:L.cond}); const st=STYLES[L.style];
 const my=ev.str+L.talk-(11-L.on.filter(x=>x!=null).length)*3.5; const op=L.oppStr-L.oppRed*3.5;
 let d=my-op+(L.fx.neutral?0:(L.home?2.5:-2.5)); if(L.derby) d*=0.6; const ad=Math.abs(d); if(ad>12) d=Math.sign(d)*(12+(ad-12)*0.35);
 const la=clamp(1.35*Math.pow(1.1,d/2),0.15,4.2)*st[1]*(1+(ev.att-ev.base)/45), lb=clamp(1.35*Math.pow(1.1,-d/2),0.15,4.2)*st[2]*(1-(ev.def-ev.base)/45);
 const onIds=L.on.filter(x=>x!=null); const myN=E.teamName(MG().club), opN=E.teamName(L.opp);
 const lu=m.lu;
 if(R()<la/90){
  let sc, as=null, how='';
  const r=R();
  if(r<0.09 && lu.pk && onIds.includes(lu.pk)){ sc=lu.pk; how='de penal'; }
  else if(r<0.14 && lu.fk && onIds.includes(lu.fk)){ sc=lu.fk; how='de tiro libre'; }
  else { sc=wPick(onIds,id=>GOALW[slotPos(L,id)]*Math.pow(Math.max(40,E.effM(G.players[id],slotPos(L,id),null,{cond:L.cond,noRole:1}))/75,4)+0.01);
   if(R()<0.78){ const ap=onIds.filter(x=>x!==sc); if(ap.length){ if(R()<0.18&&lu.ck&&ap.includes(lu.ck)){ as=lu.ck; how='tras un córner'; } else as=wPick(ap,id=>ASTW[slotPos(L,id)]*Math.pow(G.players[id].o/75,3)+0.01); } } }
  L.gf++; L.sc.push([sc,as]); L.rat[sc]+=1.05; if(as!=null) L.rat[as]+=0.6;
  out.push({m:L.min,c:'goal',t:`⚽ ¡GOL de ${myN}! ${G.players[sc].n} ${how||pick(['define cruzado','la mete de cabeza','remata desde fuera del área','empuja el rechace'])}${as!=null?` (asist. ${G.players[as].n})`:''}. ${L.home?L.gf+'-'+L.ga:L.ga+'-'+L.gf}`});
 }
 if(R()<lb/90){ const sc=wPick(L.oppXI,gW); L.ga++; L.oc.push(sc);
  onIds.forEach(id=>{ const g=GRP[slotPos(L,id)]; if(g==='G') L.rat[id]-=0.35; else if(g==='D') L.rat[id]-=0.12; });
  out.push({m:L.min,c:'goalc',t:`⚽ Gol de ${opN}: ${G.players[sc].n}. ${L.home?L.gf+'-'+L.ga:L.ga+'-'+L.gf}`}); }
 // tarjetas
 if(R()<0.022*(L.derby?1.35:1)*(L.talk<0?1.15:1)){ const pid=wPick(onIds,id=>{ const g=GRP[slotPos(L,id)]; return (g==='D'?1.4:g==='M'?1.2:g==='G'?0.3:0.8)*(0.7+E.traits(G.players[id]).tmp/200)*(L.yc[id]?0.35:1); });
  L.yc[pid]=(L.yc[pid]||0)+1; L.rat[pid]-=0.2;
  if(L.yc[pid]>=2){ L.red.push(pid); L.on[L.on.indexOf(pid)]=null; out.push({m:L.min,c:'goalc',t:`🟥 ¡Expulsado ${G.players[pid].n} por doble amarilla!`}); }
  else out.push({m:L.min,c:'flav',t:`🟨 Amarilla para ${G.players[pid].n}.`}); }
 else if(R()<0.0004){ const pid=pick(onIds); L.red.push(pid); L.on[L.on.indexOf(pid)]=null; L.rat[pid]-=1; out.push({m:L.min,c:'goalc',t:`🟥 Roja directa a ${G.players[pid].n}.`}); }
 if(R()<0.0015){ L.oppRed++; out.push({m:L.min,c:'info',t:`🟥 Expulsado un jugador de ${opN}. ¡Juegan con uno menos!`}); }
 if(R()<0.03) out.push({m:L.min,c:'flav',t:pick([`🧤 Atajada del portero de ${pick([myN,opN])}.`,`💥 Remate al palo de ${pick([myN,opN])}.`,`📣 La hinchada empuja.`,`🚩 Fuera de juego de ${pick([myN,opN])}.`])});
 // lesión
 const injM=(m.train.focus==='fisico'?0.7:1)*(m.train.int==='intensa'?1.3:1);
 for(const id of L.on){ if(id==null) continue; if(R()<0.00011*injM*(L.cond[id]<50?2:1)){ L.inj.push(id); out.push({m:L.min,c:'goalc',t:`🚑 ${G.players[id].n} se lesiona y no puede seguir.`}); L.pend={inj:id}; break; } }
 if(L.min===45) out.push({m:45,c:'info',t:`⏸️ Descanso: ${E.teamName(L.fx.h)} ${L.home?L.gf:L.ga} - ${L.home?L.ga:L.gf} ${E.teamName(L.fx.a)}`,ht:1});
 if(L.min>=90){ L.done=true; out.push({m:90,c:'info',t:`🔚 Final: ${E.teamName(L.fx.h)} ${L.home?L.gf:L.ga} - ${L.home?L.ga:L.gf} ${E.teamName(L.fx.a)}`}); }
 L.log.push(...out); return out;
};
E.mgrSub = function(L,outId,inId){
 if(L.subsLeft<=0) return 'No te quedan cambios.'; const i=L.on.indexOf(outId); if(i<0||!L.bench.includes(inId)) return 'Cambio no válido.';
 L.on[i]=inId; L.bench=L.bench.filter(x=>x!==inId); L.subsLeft--; L.subOut.push(outId); L.cond[inId]=G.players[inId].ft??100; L.mins[inId]=0; L.rat[inId]=6.3; L.pend=null;
 const l={m:L.min,c:'me',t:`🔁 Cambio: entra ${G.players[inId].n}, sale ${G.players[outId].n}.`}; L.log.push(l); return l;
};
E.mgrForceInjSub = function(L){ const id=L.pend&&L.pend.inj; if(id==null) return; const i=L.on.indexOf(id); const g=GRP[FORMS[MG().tac.form][i][0]];
 const cand=L.bench.filter(b=>GRP[G.players[b].p]===g).concat(L.bench); if(L.subsLeft>0&&cand.length) E.mgrSub(L,id,cand[0]); else { L.on[i]=null; L.pend=null; } };
E.mgrTalk = function(L,k){ const diff=L.gf-L.ga; let t='';
 if(k==='motivar'){ L.talk+= diff<=0?1.1:0.4; t='Los jugadores salen encendidos.'; }
 else if(k==='exigir'){ const pro=onAvg(L,'pro'); if(diff<0&&pro>50){ L.talk+=1.6; t='El vestuario reacciona a tu enojo.'; } else { L.talk-=0.4; E.sq().forEach(p=>{ if(L.on.includes(p.id)) p.mor=clamp((p.mor??60)-3,0,100); }); t='Tus palabras no cayeron bien.'; } }
 else { L.talk+= diff>0?0.9:0.2; t='El equipo sale tranquilo y concentrado.'; }
 const l={m:45,c:'me',t:'🗣️ Charla del descanso: '+t}; L.log.push(l); return l; };
function onAvg(L,k){ const ids=L.on.filter(x=>x!=null); return ids.reduce((s,id)=>s+E.traits(G.players[id])[k],0)/Math.max(1,ids.length); }
E.mgrAutoSubs = function(L){
 if(L.pend) E.mgrForceInjSub(L);
 if(L.min<58||L.subsLeft<=0) return;
 const cand=L.on.filter(x=>x!=null&&(L.cond[x]<58||L.rat[x]<5.9)).sort((a,b)=>L.cond[a]-L.cond[b]);
 for(const id of cand.slice(0,1)){ if(R()>0.25) continue; const g=GRP[slotPos(L,id)]; const b=L.bench.filter(x=>GRP[G.players[x].p]===g&&G.players[x].p!=='POR'||(g==='G'&&G.players[x].p==='POR')).sort((a,b2)=>G.players[b2].o-G.players[a].o)[0]; if(b!=null&&L.subsLeft>2-(L.min>75?2:0)) E.mgrSub(L,id,b); }
};
E.mgrSimRest = function(L){ while(!L.done){ if(L.min===45&&!L.htDone){ L.htDone=1; E.mgrTalk(L,'motivar'); } E.mgrAutoSubs(L); E.mgrTick(L); } };
E.mgrFinish = function(L){
 const m=MG(), fx=L.fx, club=MC_(); const kind=fx.k==='L'?'L':(fx.k==='G'||(fx.k==='KO'&&CONT[fx.ref]))?'C':'K';
 const won=L.gf>L.ga, lost=L.gf<L.ga;
 const played=Object.keys(L.mins).map(Number);
 for(const [sc,as] of L.sc){ const p=G.players[sc]; p.s.g++; if(kind==='L') p.s.lg++; if(kind==='C') p.s.cg++; if(as!=null) G.players[as].s.a++; }
 for(const sc of L.oc){ const p=G.players[sc]; p.s.g++; if(kind==='L') p.s.lg++; if(kind==='C') p.s.cg++; }
 L.oppXI.forEach(id=>G.players[id].s.ap++); injRoll(L.oppXI);
 const rating={};
 for(const id of played){ const p=G.players[id]; p.s.ap++; const g=GRP[slotPos(L,id)]||GRP[p.p];
  let r=L.rat[id]+(won?0.3:lost?-0.3:0)+(L.ga===0&&(g==='D'||g==='G')&&L.mins[id]>=60?0.45:0)+gauss()*0.3; r=6+(r-6)*Math.min(1,0.45+L.mins[id]/90*0.55);
  r=Math.round(clamp(r,3.5,10)*10)/10; rating[id]=r; p.fm=(p.fm||[]).concat(r).slice(-5); p.ft=Math.round(L.cond[id]??p.ft); p.sm=(p.sm||0)+L.mins[id]; }
 const bans=[]; for(const p of E.sq()){ if(p.ban>0 && !played.includes(p.id)) p.ban--; p.ml=(p.ml||[]).concat(L.mins[p.id]||0).slice(-6); }
 for(const id in L.yc){ const p=G.players[id]; if(L.red.includes(+id)) continue; p.yc=(p.yc||0)+L.yc[id]; if(p.yc>=5){ p.yc=0; p.ban=1; bans.push(`${p.n} (acumulación de amarillas)`); } }
 for(const id of L.red){ const p=G.players[id]; p.ban=L.yc[id]>=2?1:ri(1,3); bans.push(`${p.n} (${p.ban} ${p.ban===1?'partido':'partidos'})`); }
 for(const id of L.inj){ const p=G.players[id]; p.inj=ri(1,6)+(R()<0.15?ri(3,8):0); (G.injList=G.injList||[]).push(id); E.news(`🚑 ${p.n} se lesiona: ${p.inj} semanas de baja`,true,'inj'); }
 // moral
 const motm = played.sort((a,b)=>rating[b]-rating[a])[0];
 for(const p of E.sq()){ const pl=L.mins[p.id]||0; let d=(won?1.2:lost?-1.5:0)+(L.derby?(won?2:lost?-2:0):0)+(pl>=45?1:0);
  if(rating[p.id]>=8) d+=2; if(rating[p.id]!=null&&rating[p.id]<5.5) d-=1.5; if(p.id===motm) d+=2; p.mor=clamp((p.mor??60)+d,0,100); }
 if(won) m.rec.w++; else if(lost) m.rec.l++; else m.rec.d++;
 const [gh,ga]=L.home?[L.gf,L.ga]:[L.ga,L.gf]; recordFx(fx,gh,ga);
 G.me.mlog=(G.me.mlog||[]).concat({lbl:fx.lbl,opp:L.opp,home:L.home,gf:L.gf,ga:L.ga,r:rating[motm]??null,g:0,a:0,min:90,pen:fx.pen?(fx.pen===club.id?'W':'L'):null});
 if(m.rot.pol!=='manual') m.lu.locked=false; m.md=null;
 const rep={gf:L.gf,ga:L.ga,home:L.home,fx,opp:L.opp,rating,motm,sc:L.sc,oc:L.oc,bans,inj:L.inj.slice(),pen:fx.pen,derby:L.derby};
 G.live=null; G.lastMgr=rep; return rep;
};
E.mgrQuick = function(){ const L=E.mgrMatchStart(); E.mgrSimRest(L); return E.mgrFinish(L); };

// ---------- semana del mánager ----------
E.mgrWeek = function(s){
 const m=MG(); if(!m||m.fired) return null; const club=MC_(); const sq=E.sq(); const tr=m.train;
 const rec=tr.focus==='recuperacion'?8:tr.focus==='fisico'?3:0, intF=tr.int==='intensa'?-4:tr.int==='suave'?4:0;
 for(const p of sq){
  p.ft=clamp((p.ft??100)+12+rec+intF,0,100);
  if((p.ad??100)<100){ const mates=sq.filter(q=>q!==p&&q.nt===p.nt).length; p.ad=Math.min(100,(p.ad??100)+3+Math.min(3,mates*0.7)+(tr.focus==='tactico'?1:0)-(p.a<=19?1:0)); if(p.ad>=100) E.news(`🧩 ${p.n} ya se adaptó por completo a ${club.n}`,true,'club'); }
  if(p.trp){ p.alt=p.alt||{}; p.alt[p.trp]=(p.alt[p.trp]||0)+5+E.traits(p).pro/40+(tr.int==='intensa'?2:0); if(p.alt[p.trp]>=100){ p.p2=(p.p2||[]).concat(p.trp); E.news(`🎯 ${p.n} ya domina la posición de ${POSNAME[p.trp]}`,true,'club'); p.trp=null; } }
  // moral individual
  const t=E.traits(p); const exp=SQEXP[p.sr]??0.3; const share=p.ml&&p.ml.length>=3?p.ml.reduce((a,b)=>a+b,0)/(p.ml.length*90):exp;
  let d=(60-(p.mor??60))*0.06;
  if(share<exp-0.25) d-=0.9+t.amb/100; else if(share>exp+0.1) d+=0.4;
  if(p.o>=club.rep-2 && p.wg<E.wantWage(p)*0.65) d-=0.6;
  if(p.prm && G.wk>p.prm.until){ if(share<0.5){ d-=15; E.news(`💔 ${p.n} se siente engañado: no cumpliste tu promesa de minutos`,true,'club'); } else d+=4; p.prm=null; }
  for(const [q,rt] of E.relsOfPlayer(p.id)){ const qq=G.players[q]; if(rt==='amigo'||rt==='confianza') d+=((qq.mor??60)-60)/120; if(rt==='conflicto') d-=0.4; }
  p.mor=clamp((p.mor??60)+d,0,100);
  if(p.mor<22&&!p.wo&&R()<0.3){ p.wo=1; E.news(`📢 ${p.n} está descontento y pide salir de ${club.n}`,true,'club'); }
  if(p.mor>50&&p.wo&&p.sr!=='Transferible'&&R()<0.1) p.wo=0;
 }
 m.tfam=Math.min(100,m.tfam+2+(tr.focus==='tactico'?3:0));
 // relaciones que evolucionan
 if(R()<0.12&&sq.length>3){ const a=pick(sq), b=pick(sq); if(a!==b){ const r=E.relOf(a.id,b.id); if(!r){ const t=(GRP[a.p]===GRP[b.p]&&Math.abs(a.o-b.o)<=3)?'rival':pick(['amigo','confianza','entendimiento','mala']); E.setRel(a.id,b.id,t); } else if(r==='conflicto'&&R()<0.3){ E.setRel(a.id,b.id,'mala'); } else if(r==='mala'&&R()<0.3) E.setRel(a.id,b.id,null); } }
 // finanzas
 const wages=sq.reduce((a,p)=>a+(p.wg||0),0);
 if(!m.incBase) m.incBase=Math.round(wages*1.05+E.inc(club)*0.04);
 const lr=G.leagues[club.lg].table[club.id]; const f=lr&&lr.f[lr.f.length-1];
 const income=s.t==='L'?Math.round(m.incBase*(1+(club.rep-(club.rep0||club.rep))/50)*(f==='W'?1.08:f==='L'?0.95:1)*rf(0.97,1.03)):0;
 const net=income-(s.t==='L'?wages:0); club.money+=net;
 m.fin={income, wages, net, season:(m.fin.season||0)+net};
 // directiva
 if(s.t==='L'&&m.obj){ const lg=G.leagues[club.lg]; const ord=E.sortTable(lg.table,lg); const pos=ord.indexOf(club.id)+1; const n=ord.length;
  const target=clamp(62+(m.obj.pos-pos)/n*80,0,100); m.conf=clamp(m.conf+(target-m.conf)*0.08+(f==='W'?1:f==='L'?-1.2:0)-(club.money<0?0.4:0),0,100);
  if(m.conf<10&&lr.p>=10){ m.fired=true; E.news(`🚪 ${club.n} despide a ${m.name}`,true,'club'); E.event(`${club.n} despide a ${m.name}`); return {fired:true}; } }
 // ofertas por tus jugadores
 const w=E.winAt(G.slot); if(w) E.mgrIncoming(w);
 m.inbox=m.inbox.filter(o=>{ if(o.st==='open'&&(o.exp<=G.slot||(w&&w.last))){ o.st='exp'; } return o.st==='open'||G.slot-o.at<12; });
 if(R()<0.17){ const ev=E.lockerEvent(); if(ev) return ev; }
 return null;
};
E.mgrIncoming = function(w){
 const m=MG(), club=MC_(); const rich=Object.values(G.clubs).filter(c=>c.lg&&!E.isUser(c.id)&&!c.crisis);
 for(const p of E.sq()){
  if(m.inbox.some(o=>o.pid===p.id&&o.st==='open')) continue;
  const tl=p.sr==='Transferible', cl=p.sr==='Cedible';
  const pr=tl?0.35:cl?0.3:p.wo?0.15:(p.o>=club.rep+3?0.05:0.015);
  if(R()>pr) continue;
  const val=E.value(p.o,p.a,p.pt);
  if(cl){ const lc=rich.filter(c=>c.rep<=p.o+2&&c.rep>=p.o-10); if(lc.length){ const c=pick(lc); m.inbox.push({id:G.oid++,pid:p.id,cid:c.id,fee:0,type:'loan',st:'open',at:G.slot,exp:G.slot+3}); E.news(`📨 ${c.n} pide a ${p.n} en préstamo`,true,'tr'); } continue; }
  const bs=rich.filter(c=>c.rep>=p.o-6&&c.rep<=p.o+8&&c.money>val*0.5); if(!bs.length) continue; const c=pick(bs);
  const fee=Math.round(val*(tl?rf(0.75,1.05):rf(0.9,1.3))/1e5)*1e5;
  m.inbox.push({id:G.oid++,pid:p.id,cid:c.id,fee,type:'buy',st:'open',at:G.slot,exp:G.slot+3,lm:w.last});
  E.news(`📨 ${c.n} ofrece ${E.money(fee)} por ${p.n}`,true,'tr');
 }
};
E.mgrOfferResp = function(id, act, counter){
 const m=MG(); const o=m.inbox.find(x=>x.id===id); if(!o||o.st!=='open') return 'La oferta ya no está disponible.';
 const p=G.players[o.pid], c=G.clubs[o.cid]; if(!p||p.c!==m.club){ o.st='exp'; return 'El jugador ya no está en tu club.'; }
 if(act==='reject'){ o.st='rej'; if(p.wo){ p.mor=clamp(p.mor-8,0,100); } return `Rechazaste la oferta de ${c.n}.`; }
 if(act==='counter'){ if(counter<=o.fee*1.3&&R()<0.6){ o.fee=counter; } else { o.st='dead'; return `${c.n} no acepta tu contraoferta y se retira.`; } }
 o.st='done';
 if(o.type==='loan'){ const club=MC_(); club.sq=club.sq.filter(x=>x!==p.id); c.sq.push(p.id); p.lf=club.id; p.c=c.id; E.onJoin(p,c,club); E.log(p.n,club.id,c.id,0,'cesión',p.id); E.news(`🔄 ${p.n} sale cedido a ${c.n}`,true,'tr'); return `${p.n} se va cedido a ${c.n}.`; }
 E.transfer(p,c,o.fee); return `Vendiste a ${p.n} a ${c.n} por ${E.money(o.fee)}.`;
};

// ---------- fichajes del mánager ----------
E.mgrSearch = function(f){
 const club=MC_(); const out=[];
 for(const id in G.players){ const p=G.players[id]; if(p.me||!p.c||p.c===club.id) continue; const c=G.clubs[p.c]; if(!c||!c.lg) continue;
  if(f.pos&&f.pos!=='all'&&(f.pos.length===1?GRP[p.p]!==f.pos:p.p!==f.pos)) continue;
  if(f.maxAge&&p.a>f.maxAge) continue; if(f.minO&&p.o<f.minO) continue; if(f.lg&&f.lg!=='all'&&c.lg!==f.lg) continue;
  if(f.q&&!p.n.toLowerCase().includes(f.q.toLowerCase())) continue;
  const val=E.value(p.o,p.a,p.pt); if(f.maxVal&&val>f.maxVal) continue; out.push(p); }
 return out.sort((a,b)=>b.o-a.o).slice(0,40);
};
E.mgrAsk = p => { const s=G.clubs[p.c]; const inXI=buildXI(s.id).xi.includes(p.id); return Math.round(E.value(p.o,p.a,p.pt)*(p.wo?0.9:1.25)*((p.cy??3)<=1?0.6:1)*(s.crisis?0.8:1)*(inXI?1.2:1)/1e5)*1e5; };
E.mgrWill = function(p, wage, role){
 const me=MC_(), s=G.clubs[p.c]; const want=E.wantWage(p);
 let w=55+(me.rep-s.rep)*2.5+(me.rep-p.o)*1.5+(wage/want-1)*120+({Superestrella:8,Titular:4,'Titular rotacional':0,'Jugador de rotación':-4,Suplente:-10,Promesa:0,Reserva:-15}[role]||0)+(me.boom?5:0)+(p.wo?10:0)+(MG().rep-60)/5;
 if(E.rival(me.id,s.id)) w-=60; return w;
};
E.mgrBid = function(pid, fee){
 const p=G.players[pid]; const club=MC_(); if(!p||!p.c) return {r:'err',msg:'Jugador no disponible.'};
 if(!E.winInfo().isOpen) return {r:'err',msg:'El mercado de fichajes está cerrado.'};
 if(club.money<fee) return {r:'err',msg:`No te alcanza: tienes ${E.money(club.money)}.`};
 const ask=E.mgrAsk(p); const s=G.clubs[p.c];
 if(fee>=ask) return {r:'accept',msg:`${s.n} acepta ${E.money(fee)} por ${p.n}. Ahora negocia con el jugador.`,fee};
 if(fee>=ask*0.82) return {r:'counter',msg:`${s.n} rechaza la oferta, pero vendería por ${E.money(ask)}.`,ask};
 return {r:'reject',msg:`${s.n} rechaza la oferta: está muy lejos de lo que pide.`};
};
E.mgrSign = function(pid, fee, wage, years, role, kind){
 const p=G.players[pid], club=MC_(), s=G.clubs[p.c]; const will=E.mgrWill(p,wage,role);
 if(will<50) return {ok:false,msg:`${p.n} rechaza tu propuesta${E.rival(club.id,s.id)?': jamás jugaría en el eterno rival':'. Pide más sueldo o un rol más importante'}.`};
 if(kind==='pre'){ p.pre=club.id; p.preT={wage,years,role}; E.news(`📝 ${p.n} firma un precontrato con ${club.n}: llegará libre en verano`,true,'tr'); return {ok:true,msg:`${p.n} firmó un precontrato: llegará al terminar la temporada.`}; }
 if(kind==='loan'){ s.sq=s.sq.filter(x=>x!==p.id); club.sq.push(p.id); p.lf=s.id; p.c=club.id; p.js=G.wk||0; E.onJoin(p,club,s); p.wg=wage; p.sr=role; E.log(p.n,s.id,club.id,0,'cesión',p.id); E.news(`🔄 ${p.n} llega cedido a ${club.n} desde ${s.n}`,true,'tr'); return {ok:true,msg:`${p.n} llega cedido.`}; }
 E.transfer(p,club,fee); p.wg=wage; p.cy=years; p.sr=role; return {ok:true,msg:`¡${p.n} es nuevo jugador de ${club.n}!`};
};
E.mgrLoanAsk = function(pid){ const p=G.players[pid], s=G.clubs[p.c], club=MC_();
 if(!E.winInfo().isOpen) return {ok:false,msg:'El mercado está cerrado.'};
 if(p.a>23) return {ok:false,msg:`${s.n} solo presta jugadores jóvenes.`};
 if(s.rep<club.rep-3||buildXI(s.id).xi.includes(p.id)) return {ok:false,msg:`${s.n} no quiere prestar a ${p.n}.`};
 return {ok:true,msg:`${s.n} acepta prestar a ${p.n}. Ahora convence al jugador.`}; };
E.mgrRelease = function(pid){ const p=G.players[pid], club=MC_(); const cost=Math.round((p.wg||0)*52*Math.max(1,p.cy||1)*0.5);
 const d=Object.values(G.clubs).filter(c=>c.lg&&!E.isUser(c.id)&&c.rep<=p.o+2&&c.rep>=p.o-12); club.money-=cost;
 if(d.length) E.transfer(p,pick(d),0,'rescisión','libre'); else { club.sq=club.sq.filter(x=>x!==p.id); delete G.players[p.id]; }
 E.sq().forEach(q=>{ if(E.relOf(q.id,pid)==='amigo') q.mor=clamp(q.mor-5,0,100); });
 return `Rescindiste el contrato de ${p.n} (${E.money(cost)}).`; };
E.mgrRenewInfo = p => ({want:Math.round(E.wantWage(p)*((p.mor??60)<40?1.25:1)*(p.wo?1.4:1)/100)*100, years:p.a<=27?4:p.a<=31?3:1});
E.mgrRenew = function(pid,wage,years){ const p=G.players[pid]; const inf=E.mgrRenewInfo(p);
 if(wage<inf.want){ p.mor=clamp(p.mor-2,0,100); return {ok:false,msg:`${p.n} rechaza: quiere al menos ${E.money(inf.want)}/sem.`}; }
 p.wg=wage; p.cy=years; p.mor=clamp(p.mor+6,0,100); p.wo=0; E.news(`✍️ ${p.n} renueva con ${MC_().n} por ${years} ${years===1?'temporada':'temporadas'}`,true,'tr'); return {ok:true,msg:`${p.n} renovó su contrato.`}; };
E.mgrSetRole = function(pid,role){ const p=G.players[pid]; const old=SQEXP[p.sr]??0.3, nw=SQEXP[role]??0; p.sr=role;
 if(nw<old-0.15) p.mor=clamp(p.mor-(4+E.traits(p).amb/12),0,100); else if(nw>old) p.mor=clamp(p.mor+5,0,100);
 if(role==='Transferible') p.mor=clamp(p.mor-6,0,100); };
E.mgrPromise = function(pid){ const p=G.players[pid]; if(p.prm) return 'Ya le prometiste minutos.'; p.prm={until:(G.wk||0)+8}; p.mor=clamp(p.mor+12,0,100); return `Prometiste minutos a ${p.n} durante las próximas 8 semanas.`; };
E.mgrTalkPl = function(pid,k){ const p=G.players[pid]; const t=E.traits(p); const fm=p.fm&&p.fm.length?p.fm.reduce((a,b)=>a+b,0)/p.fm.length:6.6;
 if(p.talkWk===G.wk) return 'Ya hablaste con él esta semana.'; p.talkWk=G.wk;
 if(k==='elogiar'){ const d=fm>=6.9?5:1; p.mor=clamp(p.mor+d,0,100); return d>1?`${p.n} agradece el reconocimiento.`:`${p.n} sabe que no está en su mejor momento.`; }
 if(fm<6.4&&t.pro>55){ p.mor=clamp(p.mor-2,0,100); p.fm=p.fm.map(x=>x+0.15); return `${p.n} acepta la crítica y promete mejorar.`; }
 p.mor=clamp(p.mor-8,0,100); return `${p.n} se molesta por tus críticas.`; };
E.mgrTeamTalk = function(k){ const m=MG(); if(m.talkWk===G.wk) return 'Ya diste una charla esta semana.'; m.talkWk=G.wk; const L=E.lockerStats();
 E.sq().forEach(p=>{ const t=E.traits(p); p.mor=clamp(p.mor+(k==='motivar'?(L.tm<60?4:1.5):k==='exigir'?(t.pro>55?2:-3):(L.tm<45?3:1)),0,100); });
 return {motivar:'El grupo sale motivado de la charla.',exigir:'Exigiste más compromiso: los profesionales responden, otros se molestan.',calma:'Transmitiste calma al vestuario.'}[k]; };

// ---------- eventos de vestuario ----------
E.lockerEvent = function(){
 const sq=E.sq(); if(sq.length<6) return null; const m=MG(); const club=MC_();
 const share=p=>p.ml&&p.ml.length>=3?p.ml.reduce((a,b)=>a+b,0)/(p.ml.length*90):0.5;
 const opts=[];
 const confl=m.rel.filter(r=>(r[2]==='conflicto'||r[2]==='rival')&&G.players[r[0]]&&G.players[r[1]]&&G.players[r[0]].c===club.id&&G.players[r[1]].c===club.id);
 if(confl.length) opts.push(()=>{ const r=pick(confl); return {k:'pelea',a:r[0],b:r[1],t:'Pelea en el entrenamiento',d:`${G.players[r[0]].n} y ${G.players[r[1]].n} terminaron a los empujones en la práctica.`,o:['Multar a ambos','Mediar y hablar con ellos','Ignorarlo']}; });
 const bench=sq.filter(p=>['Superestrella','Titular','Titular rotacional'].includes(p.sr)&&share(p)<0.45&&!(p.inj>0));
 if(bench.length) opts.push(()=>{ const p=pick(bench); return {k:'minutos',a:p.id,t:'Reclamo por minutos',d:`${p.n} pide hablar contigo: siente que juega menos de lo que merece.`,o:['Prometerle minutos','Pedirle paciencia','Ponerlo transferible']}; });
 const paid=sq.filter(p=>p.o>=club.rep-2&&p.wg<E.wantWage(p)*0.75);
 if(paid.length) opts.push(()=>{ const p=pick(paid); return {k:'sueldo',a:p.id,t:'Reclamo salarial',d:`${p.n} se enteró de lo que ganan otros y pide un aumento (quiere ${E.money(E.wantWage(p))}/sem).`,o:['Subirle el sueldo','Prometer revisarlo al renovar','Negarte']}; });
 opts.push(()=>{ const a=pick(sq), b=pick(sq.filter(x=>x!==a)); return {k:'fiesta',a:a.id,b:b.id,t:'Salida nocturna',d:`${a.n} y ${b.n} fueron fotografiados de fiesta dos noches antes del partido.`,o:['Multarlos','Hablar en privado','Dejarlo pasar']}; });
 if(m.lu.cap&&G.players[m.lu.cap]&&G.players[m.lu.cap].c===club.id) opts.push(()=>({k:'capitan',a:m.lu.cap,t:'Reunión con el capitán',d:`${G.players[m.lu.cap].n}, tu capitán, dice que el grupo necesita sentir más confianza.`,o:['Hacer una reunión con todo el plantel','Escuchar solo al capitán','Rechazar la reunión']}));
 const young=sq.filter(p=>p.a<=21&&share(p)<0.2);
 if(young.length) opts.push(()=>{ const p=pick(young); return {k:'joven',a:p.id,t:'Una promesa quiere jugar',d:`${p.n} (${p.a} años) te pide salir cedido para sumar minutos.`,o:['Buscarle una cesión','Prometerle minutos aquí','Negarte']}; });
 const vets=sq.filter(p=>p.a>=30&&E.traits(p).lid>=60), kids=sq.filter(p=>p.a<=20);
 if(vets.length&&kids.length) opts.push(()=>{ const a=pick(vets), b=pick(kids); return {k:'mentor',a:a.id,b:b.id,t:'Un veterano quiere ayudar',d:`${a.n} se ofrece a guiar a ${b.n} en su adaptación al primer equipo.`,o:['Aceptar','Declinar']}; });
 const exp=sq.filter(p=>(p.cy??3)<=1&&p.o>=club.rep-4);
 if(exp.length) opts.push(()=>{ const p=pick(exp); return {k:'renovar',a:p.id,t:'Contrato por vencer',d:`${p.n} quiere saber si contarás con él: le queda su última temporada de contrato.`,o:['Abrir la negociación','Decirle que no seguirá','Lo hablamos más adelante']}; });
 if(club.st<=-2) opts.push(()=>({k:'prensa',t:'La prensa aprieta',d:`Tras la mala racha, la prensa cuestiona tus decisiones y a tus jugadores.`,o:['Respaldar a los jugadores','Criticar al equipo','No hacer comentarios']}));
 const a=sq[ri(0,sq.length-1)], b=sq[ri(0,sq.length-1)];
 if(a!==b&&!E.relOf(a.id,b.id)) opts.push(()=>({k:'amistad',a:a.id,b:b.id,t:'Nace una amistad',d:`${a.n} y ${b.n} se han hecho muy amigos dentro y fuera de la cancha.`,o:['¡Excelente!']}));
 return pick(opts)();
};
E.lockerApply = function(ev,i){
 const A=ev.a!=null?G.players[ev.a]:null, B=ev.b!=null?G.players[ev.b]:null, club=MC_(), m=MG(); const all=E.sq(); const mo=(p,d)=>{ if(p) p.mor=clamp((p.mor??60)+d,0,100); };
 switch(ev.k){
  case 'pelea': if(i===0){ mo(A,-6); mo(B,-6); club.money+=40000; return 'Multaste a ambos. El grupo entiende que hay reglas.'; } if(i===1){ if(R()<0.6){ E.setRel(ev.a,ev.b,'confianza'); mo(A,2); mo(B,2); return 'Se dieron la mano: el conflicto quedó atrás.'; } return 'Hablaste con ellos, pero la tensión sigue.'; } E.setRel(ev.a,ev.b,'conflicto'); all.forEach(p=>mo(p,-1)); return 'Lo ignoraste y el conflicto se agrava.';
  case 'minutos': if(i===0) return E.mgrPromise(ev.a); if(i===1){ mo(A,E.traits(A).pro>60?-2:-8); return 'Le pediste paciencia.'; } E.mgrSetRole(ev.a,'Transferible'); A.wo=1; return `${A.n} queda transferible.`;
  case 'sueldo': if(i===0){ A.wg=E.wantWage(A); mo(A,10); return `Subiste el sueldo de ${A.n} a ${E.money(A.wg)}/sem.`; } if(i===1){ mo(A,3); return 'Prometiste revisarlo en la renovación.'; } mo(A,-10); return `${A.n} queda molesto.`;
  case 'fiesta': if(i===0){ mo(A,-5); mo(B,-5); club.money+=30000; return 'Los multaste. Los demás toman nota.'; } if(i===1){ [A,B].forEach(p=>mo(p,E.traits(p).pro>50?1:-1)); return 'Hablaste con ellos en privado.'; } all.forEach(p=>mo(p,-1)); return 'Lo dejaste pasar; algunos compañeros lo ven como favoritismo.';
  case 'capitan': if(i===0){ all.forEach(p=>mo(p,4)); m.tfam=Math.min(100,m.tfam+2); return 'La reunión une al grupo.'; } if(i===1){ mo(A,6); return 'El capitán se siente escuchado.'; } all.forEach(p=>mo(p,-3)); return 'El vestuario no entiende tu negativa.';
  case 'joven': if(i===0){ E.mgrSetRole(ev.a,'Cedible'); mo(A,6); return `${A.n} queda como cedible: llegarán ofertas de préstamo en el mercado.`; } if(i===1) return E.mgrPromise(ev.a); mo(A,-8); return `${A.n} se queda, pero desanimado.`;
  case 'mentor': if(i===0){ E.setRel(ev.a,ev.b,'confianza'); B.ad=Math.min(100,(B.ad??100)+15); mo(B,4); mo(A,2); return `${A.n} será el guía de ${B.n}.`; } return 'Declinaste la propuesta.';
  case 'renovar': if(i===0) return 'open-renew'; if(i===1){ mo(A,-10); E.mgrSetRole(ev.a,'Transferible'); return `${A.n} sabe que no seguirá.`; } mo(A,-3); return 'Lo dejas para más adelante.';
  case 'prensa': if(i===0){ all.forEach(p=>mo(p,3)); m.conf=clamp(m.conf-2,0,100); return 'Tus jugadores valoran tu respaldo.'; } if(i===1){ all.forEach(p=>mo(p,-4)); m.conf=clamp(m.conf+2,0,100); return 'La directiva aprueba tu dureza; el vestuario no tanto.'; } return 'Sin comentarios.';
  case 'amistad': E.setRel(ev.a,ev.b,'amigo'); return 'Su química en el campo mejorará.';
 }
 return '';
};

// ---------- revisión de plantilla ----------
E.mgrReview = function(){
 const sq=E.sq(), m=MG(), f=FORMS[m.tac.form]; const share=p=>p.ml&&p.ml.length>=3?p.ml.reduce((a,b)=>a+b,0)/(p.ml.length*90):null;
 const needPos=new Set(f.map(x=>x[0]));
 const L={
  desc:sq.filter(p=>(p.mor??60)<40), sin:sq.filter(p=>share(p)!=null&&share(p)<0.15&&p.sr!=='Reserva'&&!(p.inj>0)),
  venc:sq.filter(p=>(p.cy??3)<=1), lesion:sq.filter(p=>p.inj>0), vuelven:sq.filter(p=>!(p.inj>0)&&(p.ft??100)<75&&p.ml&&p.ml.slice(-2).every(x=>x===0)),
  crecen:sq.filter(p=>p.a<=23&&p.o>(p.o0??p.o)), bajan:sq.filter(p=>p.o<(p.o0??p.o)||(p.a>=32)),
  cesion:sq.filter(p=>p.a<=21&&(share(p)??0)<0.2&&['Promesa','Reserva','Suplente'].includes(p.sr)),
  noencaja:sq.filter(p=>!needPos.has(p.p)&&!f.some(x=>['nat','comp'].includes(E.posFit(p,x[0])))),
  adapt:sq.filter(p=>(p.ad??100)<100), sanc:sq.filter(p=>p.ban>0)};
 const w=[]; const n=sq.length; const cnt=k=>sq.filter(p=>p.p===k).length; const grp=g=>sq.filter(p=>GRP[p.p]===g).length;
 if(n>30) w.push(`Plantilla demasiado grande (${n}): sobran jugadores sin minutos.`); if(n<20) w.push(`Plantilla demasiado corta (${n}): hay riesgo con lesiones.`);
 if(cnt('POR')<2) w.push('Falta de porteros: tienes menos de 2.'); if(cnt('DFC')<3) w.push('Falta de centrales: tienes menos de 3.');
 if(cnt('LD')+cnt('LI')<3) w.push('Falta de laterales.'); if(grp('M')<5) w.push('Falta de mediocampistas.'); if(grp('A')<4||cnt('DC')<1) w.push('Falta de delanteros.');
 for(const k of POS){ if(cnt(k)>=6) w.push(`Exceso de jugadores en ${POSNAME[k]} (${cnt(k)}).`); }
 const goals=sq.reduce((s,p)=>s+p.s.g,0); const top=[...sq].sort((a,b)=>b.s.g-a.s.g)[0]; if(top&&goals>=8&&top.s.g/goals>0.45) w.push(`Dependencia de ${top.n}: marca el ${Math.round(top.s.g/goals*100)}% de los goles.`);
 const best=[...sq].sort((a,b)=>b.o-a.o); if(best.length>1&&best[0].o-best[1].o>=8) w.push(`Dependencia de ${best[0].n}: es muy superior al resto.`);
 return {L,w};
};

// ---------- temporada del mánager ----------
E.mgrSeasonStart = function(first){
 const m=MG(), club=MC_(), lg=G.leagues[club.lg]; const n=lg.clubs.length, exp=club.exp||Math.ceil(n/2), rel=lg.rel||0;
 let obj;
 if(lg.tier===2) obj = exp<=Math.max(2,rel)?{t:'Conseguir el ascenso',pos:Math.max(2,rel)}:{t:'Terminar en la mitad superior',pos:Math.floor(n/2)};
 else if(exp<=1) obj={t:'Ganar la liga',pos:1}; else if(exp<=3) obj={t:'Terminar entre los 3 primeros',pos:3}; else if(exp<=6) obj={t:'Clasificar a copas internacionales',pos:6};
 else if(exp<=n/2) obj={t:'Terminar en la mitad superior',pos:Math.floor(n/2)}; else if(rel&&exp>n-rel-2) obj={t:'Evitar el descenso',pos:n-rel}; else obj={t:'Una temporada tranquila',pos:n-rel-1};
 m.obj=obj; m.conf=Math.max(m.conf,first?65:55); m.rec={w:0,d:0,l:0}; m.fin={season:0}; m.incBase=null; m.jobs=[]; G.me.mlog=[];
 const sq=E.sq(); sq.forEach(p=>{ initPl(p,false); p.o0=p.o; p.sm=0; p.yc=0; p.ban=0; p.ml=[]; });
 if(!first&&!E.academyOn){ const youth=[]; for(let k=0;k<ri(2,3);k++){ const g=pick(['D','M','A']); const tgt={G:0,D:0,M:0,A:0}; const c=grpCount(club.sq); tgt.G=c.G; tgt.D=c.D; tgt.M=c.M; tgt.A=c.A; tgt[g]++; fillSquad(club,tgt,true); const id=club.sq[club.sq.length-1]; const p=G.players[id]; initPl(p,true); p.o=Math.min(p.pt,p.o+ri(3,7)); p.cy=3; p.ad=80; p.sr='Promesa'; youth.push(p.n+` (${p.p}, ${p.o})`); }
  E.news(`🌱 Suben de la cantera: ${youth.join(', ')}`,true,'club'); E.autoRoles(); }
 const a=E.autoXI({}); if(!m.lu.locked){ m.lu.xi=a.xi; m.lu.subs=a.subs; } E.autoSetPieces();
};
const _endSeasonT=E.endSeason; E.endSeason=function(){
 const sum=_endSeasonT(); if(G.mode!=='mgr') return sum;
 const m=MG(), club=MC_(), lg=G.leagues[club.lg]; const ord=E.sortTable(lg.table,lg); const pos=ord.indexOf(club.id)+1;
 const met = pos<=m.obj.pos; const tr=[];
 if(sum.lg[club.lg]&&sum.lg[club.lg].ch===club.id) tr.push(lg.n);
 for(const k in G.comps){ const c=G.comps[k]; if(c&&c.winner===club.id) tr.push(c.n); }
 tr.forEach(n=>m.trophies.push({n,s:G.season,club:club.id}));
 if(tr.length) E.sq().forEach(p=>p.mor=clamp((p.mor??60)+10,0,100));
 m.conf=clamp(m.conf+(met?18:-22)+tr.length*10,0,100);
 m.rep=clamp(m.rep+(met?3:-3)+tr.length*4+Math.max(0,m.obj.pos-pos)*0.5,20,99);
 for(const p of E.sq()) if(p.a<=23&&(p.sm||0)>900){ p.o=Math.min(p.pt+2,p.o+Math.min(2,Math.round((p.sm||0)/1500))+(m.train.int==='intensa'?1:0)); }
 const rec={s:G.season,club:club.id,lgn:lg.n,pos,obj:m.obj.t,met,w:m.rec.w,d:m.rec.d,l:m.rec.l,tr,fin:Math.round(m.fin.season||0)};
 m.seasons.push(rec);
 const fired = m.conf<20 && !met;
 if(fired){ m.fired=true; E.news(`🚪 ${club.n} no renueva la confianza en ${m.name}`,true,'club'); }
 const over = (club.exp||pos)-pos;
 m.jobs=[]; const lvl=Math.max(club.rep, m.rep);
 const pool=Object.values(G.clubs).filter(c=>c.lg&&!E.isUser(c.id));
 if(fired) m.jobs=shuffle(pool.filter(c=>c.rep<=club.rep-2&&c.rep>=club.rep-15)).slice(0,3).map(c=>c.id);
 else if(over>=3||tr.length) m.jobs=shuffle(pool.filter(c=>c.rep>club.rep+2&&c.rep<=lvl+6)).slice(0,ri(1,3)).map(c=>c.id);
 sum.mgr={pos,met,obj:m.obj.t,tr,fired,jobs:m.jobs.slice(),conf:m.conf};
 return sum;
};
const _newSeasonT=E.newSeason; E.newSeason=function(){ _newSeasonT(); if(G.mode==='mgr') E.mgrSeasonStart(false); };
E.mgrTakeJob = function(cid){ const m=MG(); const old=MC_(); if(old){ old.mgr=genMgr(old.ct); old.sec=60; }
 E.news(`🤝 ${m.name} deja ${old?old.n:''} y firma como entrenador de ${G.clubs[cid].n}`,true,'club'); E.event(`${m.name} llega al banquillo de ${G.clubs[cid].n}`);
 E.takeOver(cid,false); m.fired=false; m.conf=60; };
