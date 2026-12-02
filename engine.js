// ===================== MOTOR DEL SIMULADOR =====================
let G = null;
const R = Math.random;
const ri = (a,b)=>a+Math.floor(R()*(b-a+1));
const rf = (a,b)=>a+R()*(b-a);
const pick = a=>a[Math.floor(R()*a.length)];
const clamp = (x,a,b)=>x<a?a:x>b?b:x;
const shuffle = a=>{for(let i=a.length-1;i>0;i--){const j=Math.floor(R()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
function poisson(l){const L=Math.exp(-l);let k=0,p=1;do{k++;p*=R();}while(p>L);return k-1;}
function gauss(){return (R()+R()+R()+R()-2)/0.577;}

const POS = ['POR','DFC','LD','LI','MCD','MC','MCO','ED','EI','DC'];
const GRP = {POR:'G',DFC:'D',LD:'D',LI:'D',MCD:'M',MC:'M',MCO:'M',ED:'A',EI:'A',DC:'A'};
const POSNAME = {POR:'Portero',DFC:'Defensa central',LD:'Lateral derecho',LI:'Lateral izquierdo',MCD:'Pivote',MC:'Mediocentro',MCO:'Mediapunta',ED:'Extremo derecho',EI:'Extremo izquierdo',DC:'Delantero centro'};
const XI = {G:1,D:4,M:3,A:3};
const NATSQ = {G:3,D:8,M:8,A:7};
const AT_OUT = ['pac','sho','pas','dri','def','phy'];
const AT_GK = ['div','han','ref','pos','kic','phy'];
const AT_NAME = {pac:'Ritmo',sho:'Tiro',pas:'Pase',dri:'Regate',def:'Defensa',phy:'Físico',div:'Estirada',han:'Manejo',ref:'Reflejos',pos:'Colocación',kic:'Saque'};
const W = {
 POR:{div:.25,han:.2,ref:.25,pos:.2,kic:.05,phy:.05},
 DFC:{def:.45,phy:.25,pac:.1,pas:.12,dri:.04,sho:.04},
 LD:{def:.3,pac:.25,pas:.15,phy:.13,dri:.12,sho:.05}, LI:{def:.3,pac:.25,pas:.15,phy:.13,dri:.12,sho:.05},
 MCD:{def:.32,pas:.25,phy:.2,dri:.1,pac:.05,sho:.08},
 MC:{pas:.3,dri:.2,def:.14,sho:.14,phy:.11,pac:.11},
 MCO:{pas:.3,dri:.3,sho:.2,pac:.1,phy:.05,def:.05},
 ED:{pac:.3,dri:.3,sho:.2,pas:.14,phy:.06,def:0}, EI:{pac:.3,dri:.3,sho:.2,pas:.14,phy:.06,def:0},
 DC:{sho:.4,pac:.15,dri:.15,phy:.15,pas:.1,def:.05},
};
const GOALW = {POR:0,DFC:.6,LD:.8,LI:.8,MCD:1,MC:2,MCO:3.5,ED:5,EI:5,DC:7};
const ASTW = {POR:.05,DFC:.6,LD:2,LI:2,MCD:1.2,MC:3,MCO:4.5,ED:3.5,EI:3.5,DC:2.5};
const GBCOEF = {ENG:2,ESP:2,ITA:2,GER:2,FRA:2,POR:1.5,NED:1.5,BRA:1.5,ARG:1.5,KSA:1,USA:1,MEX:1,CHI:1};
const CONT = {
 UCL:{n:'UEFA Champions League',conf:'UEFA',q:{ENG:6,ESP:5,ITA:5,GER:5,FRA:4,POR:4,NED:3},groups:8},
 UEL:{n:'UEFA Europa League',conf:'UEFA',q:{ENG:5,ESP:5,ITA:5,GER:5,FRA:4,POR:4,NED:4},groups:8},
 LIB:{n:'Copa Libertadores',conf:'CONMEBOL',q:{BRA:7,ARG:7,CHI:4},guests:14,groups:8},
 SUD:{n:'Copa Sudamericana',conf:'CONMEBOL',q:{BRA:4,ARG:4,CHI:3},guests:5,groups:4},
 CCC:{n:'Concacaf Champions Cup',conf:'CONCACAF',q:{USA:8,MEX:8},groups:0},
};
const SINGLE_RR = {ARG:1,USA:1};

const E = {};
E.nat = c => NATIONS[c] || [c,'🏳️','OTRA',60];
E.flag = c => E.nat(c)[1];
E.club = id => G.clubs[id];
E.P = id => G.players[id];
E.isNat = id => typeof id==='string' && id.startsWith('NT_');
E.teamName = id => E.isNat(id) ? E.nat(id.slice(3))[0] : (G.clubs[id]?G.clubs[id].n:'?');
E.seasonLabel = (s=G.season) => `${s}/${String((s+1)%100).padStart(2,'0')}`;
E.money = v => { const a=Math.abs(v); const s=v<0?'-':''; if(a>=1e9) return s+'€'+(a/1e9).toFixed(2)+'MM'; if(a>=1e6) return s+'€'+(a/1e6).toFixed(a>=1e8?0:1)+'M'; if(a>=1e3) return s+'€'+Math.round(a/1e3)+'K'; return s+'€'+Math.round(a); };
E.value = (o,a,pt) => { let v=0.5e6*Math.pow(10,(o-60)/12); const af=a<=21?1.5:a<=25?1.25:a<=28?1:a<=30?0.75:a<=32?0.5:0.3; v*=af; if(a<=22&&pt>o) v*=1+(pt-o)/35; return Math.round(v/1e4)*1e4; };
E.wageFor = (o,rep) => Math.round(1500*Math.pow(10,(o-55)/14)*(0.6+rep/100)/100)*100;

// ---------- creación del mundo ----------
function genName(nat, used){
 const pool = NAMEPOOLS[nat] || NAMEPOOLS[{URU:'URU',COL:'COL',ECU:'COL',PER:'CHI',PAR:'ARG',BOL:'CHI',VEN:'COL'}[nat]] || NAMEPOOLS.GEN;
 const F=pool.f.split(' '), L=pool.l.split(' ');
 for(let i=0;i<20;i++){ const n=pick(F)+' '+pick(L); if(!used.has(n)){used.add(n);return n;} }
 return pick(F)+' '+pick(L)+' '+ri(2,9);
}
const MGR_POOLS=['ESP','ARG','ITA','POR','GER','FRA','ENG','NED','BRA'];
function genMgr(ct){ const nat = R()<0.6 ? ct : pick(MGR_POOLS); return {n:genName(nat,new Set()), nt:nat}; }
function initClub(c){ c.money=Math.round(1e6*Math.pow(10,(c.rep-50)/20)*rf(0.6,1.6)); c.mgr=genMgr(c.ct); c.sec=60; c.bounce=0; c.crisis=0; c.boom=0; c.st=0; c.pal=[]; c.rep0=c.rep; }
E.allL = () => G.lgOrder.concat(G.lg2||[]);
E.inc = c => 1e5*Math.pow(10,(c.rep-50)/20);
let RIVMAP=null;
E.rival = (a,b) => { if(!RIVMAP){ RIVMAP={}; for(const [x,y,n] of RIVALS){ RIVMAP[x+'|'+y]=n; RIVMAP[y+'|'+x]=n; } } return RIVMAP[a+'|'+b]||null; };
E.rivalsOf = cid => RIVALS.filter(r=>r[0]===cid||r[1]===cid).map(r=>[r[0]===cid?r[1]:r[0], r[2]]).filter(r=>G.clubs[r[0]]);
E.fmtDate = d => d? new Date(d).toLocaleDateString('es-CL',{weekday:'short',day:'numeric',month:'short',year:'numeric',timeZone:'UTC'}) : '';
function addP(o){ o.id=G.nid++; o.s={ap:0,g:0,a:0,lg:0,cg:0}; o.js = (G.wk||0)>0 ? G.wk : -ri(0,250); G.players[o.id]=o; return o.id; }
E.isUser = cid => !!(G && G.mode==='mgr' && G.mgr && cid===G.mgr.club);
function potFor(o,a){ return a<=23 ? Math.min(94, o+ri(1, Math.max(2, Math.round((25-a)*1.6)))) : o; }
function grpCount(sq){ const c={G:0,D:0,M:0,A:0}; sq.forEach(id=>c[GRP[G.players[id].p]]++); return c; }
const GRP_POS = {G:['POR'],D:['DFC','DFC','LD','LI'],M:['MCD','MC','MC','MCO'],A:['ED','EI','DC','DC']};
function fillSquad(club, target={G:3,D:8,M:7,A:6}, regen=false){
 const used = new Set(club.sq.map(id=>G.players[id].n));
 const c = grpCount(club.sq);
 const reals = club.sq.map(id=>G.players[id].o).sort((a,b)=>b-a);
 const base = reals.length>=9 ? reals.slice(0,11).reduce((a,b)=>a+b,0)/Math.min(11,reals.length)-6 : club.rep-4;
 const confNats = Object.keys(NATIONS).filter(k=>NATIONS[k][2]===E.nat(club.ct)[2]);
 for(const g of ['G','D','M','A']){
  while(c[g]<target[g]){
   const p = pick(GRP_POS[g]);
   const nat = R()<0.78 ? club.ct : pick(confNats.length?confNats:Object.keys(NATIONS));
   const a = regen ? ri(17,19) : ri(18,33);
   let o = Math.round(base + rf(-6,3) - (regen?8:0)); o = clamp(o,42,86);
   const pt = regen ? clamp(o+ri(4,22),50,93) : potFor(o,a);
   const id = addP({n:genName(nat,used),p,a,o,pt,nt:nat,c:club.id,rl:0});
   club.sq.push(id); c[g]++;
  }
 }
}
E.newWorld = function(){
 G = {v:2, season:2026, slot:0, nid:1, clubs:{}, players:{}, leagues:{}, lgOrder:[], comps:{}, news:[], hist:{leagues:{},cups:{},conts:{},awards:[],intl:[]}, me:null, qual:null, offers:null, cur:null, live:null, opts:{speed:110}};
 for(const L of [...LEAGUES_EU, ...LEAGUES_OT]){
  const lg = {id:L.id, n:L.name, ct:L.country, cup:L.cup, conf:L.conf, clubs:[], rr: SINGLE_RR[L.id]?1:2};
  G.leagues[L.id]=lg; G.lgOrder.push(L.id);
  for(const c of L.clubs){
   let cid = L.id+'_'+c[1].replace(/[^A-Z0-9]/gi,''); while(G.clubs[cid]) cid+='x';
   const club = {id:cid,n:c[0],sh:c[1],c1:c[2],c2:c[3],rep:c[4],lg:L.id,ct:L.country,sq:[]};
   G.clubs[cid]=club; lg.clubs.push(cid);
   for(const s of c[5].split(';')){
    const f=s.split(','); if(f.length<5) continue; const a=+f[2], o=+f[3]; if(!o||!a) continue;
    if(!POS.includes(f[1])) continue;
    club.sq.push(addP({n:f[0],p:f[1],a,o,pt:potFor(o,a),nt:f[4],c:cid,rl:1}));
   }
   fillSquad(club); initClub(club);
  }
  lg.tier=1; lg.rel=RELEG[L.id]||0;
 }
 G.lg2=[];
 for(const L of LEAGUES_2){
  const lg={id:L.id,n:L.name,ct:L.country,cup:null,conf:G.leagues[L.parent].conf,clubs:[],rr:2,tier:2,parent:L.parent,rel:RELEG[L.parent]||0};
  G.leagues[L.id]=lg; G.lg2.push(L.id); G.leagues[L.parent].child=L.id;
  for(const c of L.clubs){ let cid=L.id+'_'+c[1].replace(/[^A-Z0-9]/gi,''); while(G.clubs[cid]) cid+='x';
   const club={id:cid,n:c[0],sh:c[1],c1:c[2],c2:c[3],rep:c[4],lg:L.id,ct:L.country,sq:[]}; G.clubs[cid]=club; lg.clubs.push(cid);
   fillSquad(club,{G:2,D:6,M:6,A:4}); initClub(club); }
 }
 G.rec={}; G.rumors=[]; G.injList=[]; G.res=[]; G.resPrev=null; G.h2h={};
 for(const g of GUEST_CLUBS){
  const cid='GST_'+g[1]; const club={id:cid,n:g[0],sh:g[1],c1:g[2],c2:g[3],rep:g[4],lg:null,ct:g[5],conf:g[6],sq:[]};
  G.clubs[cid]=club; fillSquad(club); initClub(club);
 }
};

// ---------- jugador del usuario ----------
E.atKeys = p => p==='POR'?AT_GK:AT_OUT;
E.ovrOf = (p,at) => { const w=W[p]; let s=0,t=0; for(const k in w){ s+=w[k]*(at[k]||0); t+=w[k]; } return Math.round(s/t); };
E.createMe = function(o){
 const keys = E.atKeys(o.pos); const w=W[o.pos]; const at={};
 keys.forEach(k=>at[k]=38+(w[k]||0)*85+rf(-5,5));
 const target = ri(58,61); const d = target - E.ovrOf(o.pos,at);
 keys.forEach(k=>at[k]=clamp(at[k]+d,25,90));
 const pot = ri(82,95); const potEst = clamp(pot+ri(-4,4),70,99);
 const pid = addP({n:o.first+' '+o.last,p:o.pos,a:17,o:E.ovrOf(o.pos,at),pt:pot,nt:o.nat,c:null,rl:1,me:1});
 G.me = {pid, first:o.first, last:o.last, nat:o.nat, pos:o.pos, foot:o.foot, height:o.height, at, pot,
  club:null, loanFrom:null, contract:null, fit:100, mor:70, trust:50, form:[], fame:0, fol:1200, money:15000,
  owned:[], inj:0, s:null, car:{ap:0,g:0,a:0,caps:0,ig:0,motm:0}, seasons:[], trophies:[], awards:[],
  train:{focus:keys[0], int:'normal'}, potEst, transferReq:false, startLg:o.league, retired:false, intlCalled:false, lastOffers:0 };
 E.resetMySeason();
 return G.me;
};
E.me = () => G.me;
E.myP = () => G.players[G.me.pid];
E.resetMySeason = ()=>{ G.me.s={ap:0,st:0,g:0,a:0,min:0,rs:0,motm:0,cs:0,ig:0,caps:0}; G.me.mlog=[]; };
E.syncMe = ()=>{ const p=E.myP(); p.o=E.ovrOf(G.me.pos,G.me.at); p.a=p.a; p.pt=G.me.pot; };
E.firstOffers = function(lgId){
 const lg=G.leagues[lgId]; const cl=[...lg.clubs].sort((a,b)=>G.clubs[a].rep-G.clubs[b].rep);
 const n=cl.length, t=Math.floor(n/3);
 const picks = new Set([pick(cl.slice(0,t)), pick(cl.slice(t,2*t)), pick(cl.slice(Math.floor(n/2)))]);
 while(picks.size<3) picks.add(pick(cl));
 return [...picks].map(cid=>({cid, type:'youth', wage:Math.max(800,Math.round(E.wageFor(60,G.clubs[cid].rep)*0.5/100)*100), years:3, fee:0}));
};
E.joinClub = function(cid, off){
 const me=G.me, p=E.myP();
 if(me.club){ const old=G.clubs[me.club]; old.sq=old.sq.filter(x=>x!==me.pid); }
 me.club=cid; p.c=cid; G.clubs[cid].sq.push(me.pid);
 me.contract={wage:off.wage, years:off.years, ovr:p.o, clause:Math.round(E.value(p.o,p.a,me.pot)*3.5/1e5)*1e5};
 me.trust = off.type==='youth'?45:50; me.transferReq=false;
 if(off.type==='loan'){ me.loanFrom = me.loanFrom||off.from; }
};

// ---------- fuerza y alineaciones ----------
E.effO = id => { const p=G.players[id]; if(!p.me) return p.o; const m=G.me; return p.o - Math.max(0,(55-m.fit)/4) + (m.mor-60)/30; };
function buildXI(cid, me){ // me: 'in' | 'out' | undefined
 const club=G.clubs[cid]; const by={G:[],D:[],M:[],A:[]};
 for(const id of club.sq){ const p=G.players[id]; if(p.me && (me==='out'||G.me.inj>0)) continue; if(!p.me && p.inj>0) continue; by[GRP[p.p]].push(id); }
 const xi=[]; let sum=0;
 for(const g of ['G','D','M','A']){
  const arr=by[g].sort((a,b)=>E.effO(b)-E.effO(a));
  let sel=arr.slice(0,XI[g]);
  if(me==='in'){ const mid=G.me.pid; if(GRP[G.me.pos]===g && !sel.includes(mid)){ sel[sel.length-1]=mid; } }
  for(let i=0;i<XI[g];i++){ if(sel[i]!=null){ xi.push(sel[i]); sum+=E.effO(sel[i]); } else sum+=55; }
 }
 let ten=0; for(const id of xi){ ten+=Math.min(150,(G.wk||0)-(G.players[id].js??-100)); } ten/=Math.max(1,xi.length);
 return {xi, str:sum/11 + (club.bounce>0?1.2:0) - (club.crisis?1:0) + clamp((ten-40)/40,-1.5,1.5), ten};
}
E.buildXI = buildXI;
E.clubStr = cid => buildXI(cid).str;
E.natSquad = function(code){
 const by={G:[],D:[],M:[],A:[]};
 for(const id in G.players){ const p=G.players[id]; if(p.nt===code && !(p.me && G.me.inj>0) && !(!p.me && p.inj>0)) by[GRP[p.p]].push(+id); }
 const out={};
 for(const g in by){ out[g]=by[g].sort((a,b)=>E.effO(b)-E.effO(a)).slice(0,NATSQ[g]); }
 return out;
};
E.natStr = (code, meIn) => { let b=E.nat(code)[3]; if(meIn) b += (E.effO(G.me.pid)-b)/11; return b; };
function simGoals(sa, sb, homeAdv){
 let d = sa - sb + (homeAdv?2.5:0); const ad=Math.abs(d); if(ad>12) d=Math.sign(d)*(12+(ad-12)*0.35);
 const la = clamp(1.35*Math.pow(1.1,d/2),0.15,4.2), lb = clamp(1.35*Math.pow(1.1,-d/2),0.15,4.2);
 return [poisson(la), poisson(lb), la, lb];
}
function wPick(ids, wf){ let t=0; const ws=ids.map(id=>{const w=wf(id); t+=w; return w;}); let r=R()*t; for(let i=0;i<ids.length;i++){ r-=ws[i]; if(r<=0) return ids[i]; } return ids[ids.length-1]; }
const gW = id => { const p=G.players[id]; return GOALW[p.p]*Math.pow(p.o/75,4); };
const aW = id => { const p=G.players[id]; return ASTW[p.p]*Math.pow(p.o/75,3); };
function attribute(xi, goals, kind, excludeMe){ // devuelve lista de [goleador, asistente]
 const pool = excludeMe ? xi.filter(id=>!G.players[id].me) : xi;
 const res=[];
 for(let i=0;i<goals;i++){
  const sc = wPick(pool,gW); let as=null;
  if(R()<0.78){ const ap=pool.filter(x=>x!==sc); if(ap.length) as=wPick(ap,aW); }
  const ps=G.players[sc]; ps.s.g++; if(kind==='L') ps.s.lg++; if(kind==='C') ps.s.cg++;
  if(as!=null) G.players[as].s.a++;
  res.push([sc,as]);
 }
 return res;
}

// ---------- calendario ----------
function rrRounds(ids, legs){
 const t=[...ids]; if(t.length%2) t.push(null); const n=t.length; const rounds=[];
 const arr=shuffle(t);
 for(let r=0;r<n-1;r++){
  const rd=[];
  for(let i=0;i<n/2;i++){ const a=arr[i], b=arr[n-1-i]; if(a!=null&&b!=null) rd.push(r%2?[b,a]:[a,b]); }
  rounds.push(rd); arr.splice(1,0,arr.pop());
 }
 if(legs===2) return rounds.concat(rounds.map(rd=>rd.map(([a,b])=>[b,a])));
 return rounds;
}
const CG_AT={2:0,5:1,8:2,11:3,14:4,17:5}, CK_AT={22:0,27:1,31:2,36:3}, K_AT={4:0,10:1,15:2,21:3,26:4,33:5}, N_AT={9:0,20:1,29:2};
E.tourYear = () => { const y=G.season+1; if(y%4===2) return 'WC'; if(y%4===0) return 'CONT'; return null; };
E.buildTimeline = function(){
 const tl=[{t:'MW'}];
 for(let n=0;n<38;n++){
  tl.push({t:'L',n});
  if(CG_AT[n]!=null) tl.push({t:'CG',md:CG_AT[n]});
  if(K_AT[n]!=null) tl.push({t:'K',k:K_AT[n]});
  if(CK_AT[n]!=null) tl.push({t:'CK',k:CK_AT[n]});
  if(N_AT[n]!=null) tl.push({t:'N',k:N_AT[n]});
  if(n===19) tl.push({t:'MI'});
 }
 const tc = G.comps.TOUR;
 if(tc){ for(let m=0;m<tc.g.nmd;m++) tl.push({t:'TG',md:m}); for(let k=0;k<tc.ko.n;k++) tl.push({t:'TK',k}); }
 tl.push({t:'END'});
 const DAY=864e5; let sat=Date.UTC(G.season,7,13); while(new Date(sat).getUTCDay()!==6) sat+=DAY; let lastL=sat-7*DAY, brk=false, td=0;
 for(const s of tl){
  if(s.t==='MW') s.d=Date.UTC(G.season,7,8);
  else if(s.t==='L'){ lastL+=7*DAY*(brk?2:1); brk=false; s.d=lastL; }
  else if(s.t==='N'){ s.d=lastL+7*DAY; brk=true; }
  else if(s.t==='MI') s.d=lastL+2*DAY;
  else if(s.t==='TG'||s.t==='TK'){ td = td? td+4*DAY : lastL+21*DAY; s.d=td; }
  else if(s.t==='END') s.d=(td||lastL)+3*DAY;
  else s.d=lastL+3*DAY;
 }
 G.tl=tl;
};
E.lgRound = (lg,n) => { const R2=lg.fix.length; const a=Math.floor(n*R2/38), b=Math.floor((n+1)*R2/38); return b>a?a:-1; };
function newTable(ids){ const t={}; ids.forEach(id=>t[id]={p:0,w:0,d:0,l:0,gf:0,ga:0,pts:0,f:[]}); return t; }
E.sortTable = (t, lg) => {
 const dg=c=>t[c].gf-t[c].ga, gf=c=>t[c].gf;
 const ids=Object.keys(t);
 if(!lg||!lg.res) return ids.sort((a,b)=>t[b].pts-t[a].pts || dg(b)-dg(a) || gf(b)-gf(a) || (a<b?-1:1));
 ids.sort((a,b)=>t[b].pts-t[a].pts); const out=[]; let i=0;
 while(i<ids.length){ let j=i+1; while(j<ids.length && t[ids[j]].pts===t[ids[i]].pts) j++; const grp=ids.slice(i,j);
  if(grp.length>1){ const set=new Set(grp), h={}; grp.forEach(c=>h[c]=0);
   for(const rd of lg.res) if(rd) for(const [a,b,x,y] of rd){ if(set.has(a)&&set.has(b)){ if(x>y) h[a]+=3; else if(x<y) h[b]+=3; else {h[a]++;h[b]++;} } }
   grp.sort((a,b)=>h[b]-h[a] || dg(b)-dg(a) || gf(b)-gf(a) || (a<b?-1:1)); }
  out.push(...grp); i=j; }
 return out;
};
function makeComp(id, name, type, teams, groups, legs){
 const c={id,n:name,type,teams:[...teams],winner:null,runner:null,g:null,ko:null};
 const strOf = t => E.isNat(t)? E.nat(t.slice(3))[3] : G.clubs[t].rep;
 const sorted=[...teams].sort((a,b)=>strOf(b)-strOf(a)+rf(-2,2));
 if(groups>0){
  const gl=[]; for(let i=0;i<groups;i++) gl.push([]);
  for(let pot=0;pot<4;pot++){ const pt=shuffle(sorted.slice(pot*groups,(pot+1)*groups)); pt.forEach((t,i)=>gl[i].push(t)); }
  const md=[[[0,1],[2,3]],[[0,2],[1,3]],[[0,3],[1,2]]];
  const mds = legs===2 ? md.concat(md.map(r=>r.map(([a,b])=>[b,a]))) : md;
  c.g={list:gl, nmd:mds.length, md:0, sched:mds, table:newTable(teams)};
  const q=groups*2; c.ko={n:Math.round(Math.log2(q)), rounds:[], byes:[], cur:0};
 } else {
  const P=Math.pow(2,Math.ceil(Math.log2(teams.length))); const byes=P-teams.length;
  c.ko={n:Math.round(Math.log2(P)), rounds:[], byes:sorted.slice(0,byes), cur:0};
  const rest=shuffle(sorted.slice(byes)); const ties=[];
  for(let i=0;i<rest.length;i+=2) ties.push({a:rest[i],b:rest[i+1]});
  c.ko.rounds.push(ties);
 }
 return c;
}
const KO_NAMES = n => n===1?'Final':n===2?'Semifinal':n===4?'Cuartos de final':n===8?'Octavos de final':n===16?'Dieciseisavos':'Ronda de '+(n*2);
E.koName = (c,r) => { const left = Math.pow(2, c.ko.n - r - 1); return KO_NAMES(left); };
E.compKoIndex = (c,k,maxK) => { const r = k-(maxK-c.ko.n); return r; };

E.setupSeason = function(){
 for(const lid of E.allL()){ const lg=G.leagues[lid]; lg.fix=rrRounds(lg.clubs, lg.rr); lg.table=newTable(lg.clubs); lg.played=0; lg.res=[]; lg.pend=[]; lg.decided=false;
  [...lg.clubs].sort((a,b)=>G.clubs[b].rep-G.clubs[a].rep).forEach((c,i)=>{ const cl=G.clubs[c]; cl.exp=i+1; cl.st=0; }); }
 G.comps={};
 for(const lid of G.lgOrder){ const lg=G.leagues[lid]; const tm=lg.clubs.concat(lg.child?G.leagues[lg.child].clubs:[]); G.comps['CUP_'+lid]=makeComp('CUP_'+lid, lg.cup, 'cup', tm, 0, 1); G.comps['CUP_'+lid].lg=lid; }
 const q = G.qual || E.initialQual();
 for(const k in CONT){ const ct=CONT[k]; G.comps[k]=makeComp(k, ct.n, 'cont', q[k], ct.groups, 2); }
 const ty=E.tourYear(); G.comps.TOUR=null;
 if(ty){
  const myConf = E.nat(G.me.nat)[2];
  let name, nats;
  const all=Object.keys(NATIONS);
  const byStr = arr => arr.sort((a,b)=>NATIONS[b][3]-NATIONS[a][3]+rf(-3,3));
  if(ty==='WC'){ name='Copa Mundial de la FIFA '+(G.season+1); nats=byStr(all).slice(0,32); }
  else {
   if(myConf==='UEFA'){ name='Eurocopa '+(G.season+1); nats=byStr(all.filter(c=>NATIONS[c][2]==='UEFA')).slice(0,16); }
   else if(myConf==='CONMEBOL'||myConf==='CONCACAF'&&false){ name='Copa América '+(G.season+1); nats=all.filter(c=>NATIONS[c][2]==='CONMEBOL').concat(byStr(all.filter(c=>NATIONS[c][2]==='CONCACAF')).slice(0,6)); }
   else if(myConf==='CONCACAF'){ name='Copa Oro '+(G.season+1); nats=all.filter(c=>NATIONS[c][2]==='CONCACAF').concat(['QAT']).slice(0,8); }
   else if(myConf==='CAF'){ name='Copa Africana de Naciones '+(G.season+1); nats=byStr(all.filter(c=>NATIONS[c][2]==='CAF')).slice(0,8); }
   else if(myConf==='AFC'){ name='Copa Asiática '+(G.season+1); nats=byStr(all.filter(c=>NATIONS[c][2]==='AFC')).slice(0,8); }
  }
  if(nats && nats.length>=8){ const sz=nats.length>=32?32:nats.length>=16?16:8; G.comps.TOUR=makeComp('TOUR',name,'intl',nats.slice(0,sz).map(c=>'NT_'+c), sz/4, 1); }
 }
 E.buildTimeline();
 G.slot=0; G.offers=null; G.cur=null;
};
E.initialQual = function(){
 const q={};
 const usedUEFA=new Set(), usedSA=new Set();
 const top = (lid,n,used) => G.leagues[lid].clubs.filter(c=>!used.has(c)).sort((a,b)=>G.clubs[b].rep-G.clubs[a].rep+rf(-1.5,1.5)).slice(0,n);
 for(const k of ['UCL','UEL','LIB','SUD','CCC']){
  const ct=CONT[k]; const used = ct.conf==='UEFA'?usedUEFA:usedSA; q[k]=[];
  for(const lid in ct.q){ const t=top(lid,ct.q[lid],used); t.forEach(c=>used.add(c)); q[k].push(...t); }
  if(ct.guests){ const gs=Object.keys(G.clubs).filter(c=>c.startsWith('GST_')&&!used.has(c)).sort((a,b)=>G.clubs[b].rep-G.clubs[a].rep+rf(-3,3)).slice(0,ct.guests); gs.forEach(c=>used.add(c)); q[k].push(...gs); }
 }
 return q;
};
E.qualFromTables = function(){
 const q={}; const usedUEFA=new Set(), usedSA=new Set();
 const order = {}; for(const lid of G.lgOrder) order[lid]=E.sortTable(G.leagues[lid].table, G.leagues[lid]);
 for(const k of ['UCL','UEL','LIB','SUD','CCC']){
  const ct=CONT[k]; const used=ct.conf==='UEFA'?usedUEFA:usedSA; q[k]=[];
  for(const lid in ct.q){ const t=order[lid].filter(c=>!used.has(c)).slice(0,ct.q[lid]); t.forEach(c=>used.add(c)); q[k].push(...t); }
  if(ct.guests){ const gs=Object.keys(G.clubs).filter(c=>c.startsWith('GST_')&&!used.has(c)).sort((a,b)=>G.clubs[b].rep-G.clubs[a].rep+rf(-4,4)).slice(0,ct.guests); gs.forEach(c=>used.add(c)); q[k].push(...gs); }
 }
 return q;
};

// ---------- fixtures del slot ----------
E.slotDesc = function(s){
 if(!s) return '';
 switch(s.t){
  case 'MW': return 'Mercado de verano · Pretemporada';
  case 'MI': return 'Mercado de invierno';
  case 'L': return 'Jornada '+(s.n+1)+' de liga';
  case 'CG': return 'Copas internacionales · Fase de grupos (fecha '+(s.md+1)+')';
  case 'CK': return 'Copas internacionales · Eliminatorias';
  case 'K': return 'Copa nacional';
  case 'N': return 'Fecha FIFA (selecciones)';
  case 'TG': return (G.comps.TOUR?G.comps.TOUR.n:'Torneo')+' · Grupos (fecha '+(s.md+1)+')';
  case 'TK': return (G.comps.TOUR?G.comps.TOUR.n:'Torneo')+' · Eliminatorias';
  case 'END': return 'Fin de temporada';
 }
};
function slotFixtures(s){
 const fx=[];
 if(s.t==='L'){
  for(const lid of E.allL()){ const lg=G.leagues[lid]; const r=E.lgRound(lg,s.n);
   if(lg.pend && lg.pend.length){ const due=lg.pend.filter(p=>p.due<=s.n); lg.pend=lg.pend.filter(p=>p.due>s.n); for(const p of due) fx.push({k:'L',ref:lid,h:p.h,a:p.a,r:p.r,lbl:lg.n+' · Jornada '+(p.r+1)+' (aplazado)'}); }
   if(r<0) continue;
   for(const [h,a] of lg.fix[r]){
    const mine = G.me && (h===G.me.club||a===G.me.club);
    if(!mine && s.n<33 && R()<0.006){ lg.pend.push({h,a,r,due:s.n+ri(2,5)}); if(lg.tier===1) E.news(`🌧️ Aplazado: ${G.clubs[h].n} vs ${G.clubs[a].n} (${lg.n}). Se jugará más adelante.`,false,'res'); continue; }
    fx.push({k:'L',ref:lid,h,a,r,lbl:lg.n+' · Jornada '+(r+1)}); }
  }
 } else if(s.t==='CG' || s.t==='TG'){
  const comps = s.t==='TG' ? [G.comps.TOUR] : Object.keys(CONT).map(k=>G.comps[k]);
  for(const c of comps){ if(!c||!c.g||c.g.md!==s.md||s.md>=c.g.nmd) continue;
   c.g.list.forEach((grp,gi)=>{ for(const [x,y] of c.g.sched[s.md]) fx.push({k:'G',ref:c.id,h:grp[x],a:grp[y],neutral:c.type==='intl',lbl:c.n+' · Grupo '+String.fromCharCode(65+gi)}); });
  }
 } else if(s.t==='CK' || s.t==='K' || s.t==='TK'){
  const comps = s.t==='TK' ? [G.comps.TOUR] : s.t==='CK' ? Object.keys(CONT).map(k=>G.comps[k]) : G.lgOrder.map(l=>G.comps['CUP_'+l]);
  const maxK = s.t==='CK'?4: s.t==='K'?6: (G.comps.TOUR?G.comps.TOUR.ko.n:0);
  for(const c of comps){ if(!c||c.winner) continue; const r=E.compKoIndex(c,s.k,maxK); if(r<0||r!==c.ko.cur||!c.ko.rounds[r]) continue;
   const final = r===c.ko.n-1;
   c.ko.rounds[r].forEach((t,ti)=>{ if(t.w) return; fx.push({k:'KO',ref:c.id,h:t.a,a:t.b,tie:ti,round:r,neutral:final||c.type==='intl',lbl:c.n+' · '+E.koName(c,r)}); });
  }
 } else if(s.t==='N'){
  if(G.me && !G.me.retired && E.isCalled()){
   const mine=G.me.nat, ms=E.nat(mine)[3];
   const opp=pick(Object.keys(NATIONS).filter(c=>c!==mine && Math.abs(NATIONS[c][3]-ms)<=9));
   fx.push({k:'N',ref:null,h:R()<0.5?'NT_'+mine:'NT_'+opp,a:null,lbl:pick(['Amistoso internacional','Eliminatorias','Partido amistoso'])});
   const f=fx[fx.length-1]; f.a = f.h==='NT_'+mine?'NT_'+opp:'NT_'+mine;
  }
 }
 return fx;
}
E.myTeamIn = fx => { if(G.mode==='mgr'){ const c=G.mgr&&G.mgr.club; return c&&(fx.h===c||fx.a===c)?c:null; } const me=G.me; if(!me||me.retired) return null; if(E.isNat(fx.h)) return (fx.h==='NT_'+me.nat||fx.a==='NT_'+me.nat) && E.isCalled() ? 'NT_'+me.nat : null; return (fx.h===me.club||fx.a===me.club)?me.club:null; };

// ---------- convocatoria ----------
E.natRank = function(){ // posición del usuario en su grupo de la selección
 const code=G.me.nat, g=GRP[G.me.pos]; const arr=[];
 for(const id in G.players){ const p=G.players[id]; if(p.nt===code && GRP[p.p]===g) arr.push(E.effO(+id)); }
 const mine=E.effO(G.me.pid); return arr.filter(o=>o>mine).length;
};
E.isCalled = () => G.me.inj<=0 && E.myP().o>=60 && E.natRank()<NATSQ[GRP[G.me.pos]];

// ---------- rol en el club ----------
E.myRank = function(cid=G.me.club){
 const g=GRP[G.me.pos]; const mine=E.effO(G.me.pid)+(G.me.trust-50)/12+(E.formAvg()-6.6)*1.5;
 return G.clubs[cid].sq.filter(id=>id!==G.me.pid && GRP[G.players[id].p]===g && G.players[id].o>mine).length;
};
E.roleAt = function(cid){
 const g=GRP[G.me.pos]; const o=E.myP().o; const k=G.clubs[cid].sq.filter(id=>id!==G.me.pid && GRP[G.players[id].p]===g && G.players[id].o>o).length;
 if(k===0 && o>=82) return 'Estrella'; if(k<XI[g]) return 'Titular'; if(k<XI[g]+2) return 'Rotación'; if(E.myP().a<=20) return 'Promesa'; return 'Suplente';
};
E.formAvg = () => { const f=G.me.form; return f.length? f.reduce((a,b)=>a+b,0)/f.length : 6.6; };
function myPart(fx){
 const me=G.me; if(me.inj>0) return {start:false,min:0,on:0,off:0};
 let k, slots;
 if(E.isNat(fx.h)){ k=E.natRank(); slots=XI[GRP[me.pos]]; }
 else { k=E.myRank(); slots=XI[GRP[me.pos]]; }
 let ps = k<slots?0.93 : k===slots?0.45 : k===slots+1?0.22 : 0.06;
 if(me.fit<55) ps*=0.5;
 if(R()<ps){ const off = R()<0.25 ? ri(60,85) : 90; return {start:true,min:off,on:0,off}; }
 const subP = k<=slots+2?0.6:0.3;
 if(R()<subP){ const on=ri(55,80); return {start:false,min:90-on,on,off:90}; }
 return {start:false,min:0,on:0,off:0};
}

// ---------- registro de resultados ----------
function recordFx(fx, gh, ga){
 fx.done=true; fx.gh=gh; fx.ga=ga;
 if(fx.k==='L'){ const lg=G.leagues[fx.ref]; const t=lg.table; upd(t[fx.h],gh,ga); upd(t[fx.a],ga,gh); (lg.res[fx.r]=lg.res[fx.r]||[]).push([fx.h,fx.a,gh,ga]); }
 else if(fx.k==='G'){ const t=G.comps[fx.ref].g.table; upd(t[fx.h],gh,ga); upd(t[fx.a],ga,gh); }
 else if(fx.k==='KO'){
  const c=G.comps[fx.ref]; const t=c.ko.rounds[fx.round][fx.tie]; t.gh=gh; t.ga=ga;
  if(gh!==ga) t.w = gh>ga?fx.h:fx.a; else { const sh=teamStr(fx.h), sa=teamStr(fx.a); t.pen=true; t.w = R()<0.5+(sh-sa)/60 ? fx.h : fx.a; fx.pen=t.w; }
 }
 worldAfterMatch(fx, gh, ga);
}
function worldAfterMatch(fx, gh, ga){
 (G.res=G.res||[]).push([fx.lbl, fx.h, fx.a, gh, ga, fx.pen||null, fx.k==='L'?fx.ref:fx.ref||'N']);
 if(E.isNat(fx.h)||!G.clubs[fx.h]||!G.clubs[fx.a]) return;
 const ch=G.clubs[fx.h], ca=G.clubs[fx.a];
 const top = fx.k==='L' ? G.leagues[fx.ref].tier===1 : true;
 const stk=(c,r)=>{ c.st = r>0 ? (c.st>0?c.st+1:1) : r<0 ? (c.st<0?c.st-1:-1) : 0; };
 stk(ch, gh-ga); stk(ca, ga-gh);
 G.cur && (G.cur.nn = G.cur.nn||0);
 const lim = () => !G.cur || G.cur.nn++ < 4;
 const mine = G.me && (fx.h===G.me.club||fx.a===G.me.club);
 // rivalidad
 const rv = E.rival(fx.h, fx.a);
 if(rv){ const key=[fx.h,fx.a].sort().join('|'); const h=G.h2h[key]=G.h2h[key]||{a:[fx.h,fx.a].sort()[0],w:0,l:0,d:0,last:[]};
  if(gh===ga) h.d++; else if((gh>ga)===(fx.h===h.a)) h.w++; else h.l++;
  h.last.unshift([G.season,fx.h,fx.a,gh,ga]); if(h.last.length>8) h.last.length=8;
  if(top) E.news(`🔥 ${rv}: ${ch.n} ${gh}-${ga} ${ca.n}${fx.pen?` (penales: ${E.teamName(fx.pen)})`:''}`, mine, 'res'); }
 // sorpresas y goleadas
 if(top && fx.sh!=null){ const w = gh>ga?'h':ga>gh?'a':null;
  if(w){ const ws = w==='h'?fx.sh:fx.sa, ls = w==='h'?fx.sa:fx.sh; const wc=w==='h'?ch:ca, lc=w==='h'?ca:ch;
   if(ls-ws>=8 && lim()) E.news(`😮 Sorpresa: ${wc.n} derrota a ${lc.n} (${Math.max(gh,ga)}-${Math.min(gh,ga)})`, mine, 'res');
   const m=Math.abs(gh-ga); if(m>=5){ if(lim()) E.news(`💥 Goleada histórica: ${ch.n} ${gh}-${ga} ${ca.n}`, mine, 'res'); E.record('win', m, `${ch.n} ${gh}-${ga} ${ca.n}`); }
  } }
 for(const c of [ch,ca]){ if(c.st>=6 && c.st%2===0 && c.lg && G.leagues[c.lg].tier===1 && lim()) E.news(`📈 ${c.n} encadena ${c.st} victorias seguidas`, c.id===(G.me&&G.me.club), 'res'); if(c.st>0) E.record('streak', c.st, c.n); }
}
E.record = function(k, v, txt, extra){
 const r=G.rec=G.rec||{}; const cur=r[k];
 if(cur && v<=cur.v) return false;
 r[k]={v, t:txt, s:G.season, ...(extra||{})};
 if(cur){ const lbl={win:'Mayor goleada',streak:'Racha de victorias más larga',gs:'Más goles de liga en una temporada',pts:'Más puntos en una temporada',fee:'Fichaje más caro'}[k];
  E.news(`📜 Nuevo récord de tu partida — ${lbl}: ${txt} (${v})`, false, 'rec'); E.event(`Récord: ${lbl} — ${txt} (${v})`); }
 return true;
};
E.event = t => { (G.hist.ev=G.hist.ev||[]).unshift({s:G.season,d:G.tl&&G.tl[G.slot]?G.tl[G.slot].d:null,t}); if(G.hist.ev.length>300) G.hist.ev.length=300; };
function upd(r,f,a){ r.p++; r.gf+=f; r.ga+=a; if(f>a){r.w++;r.pts+=3;r.f.push('W');} else if(f===a){r.d++;r.pts++;r.f.push('D');} else {r.l++;r.f.push('L');} if(r.f.length>5) r.f.shift(); }
function teamStr(id){ return E.isNat(id)? E.natStr(id.slice(3)) : E.clubStr(id); }
function derbyAdj(h,a,sh,sa){ if(!E.rival(h,a)) return [sh,sa]; const m=(sh+sa)/2; return [m+(sh-m)*0.6, m+(sa-m)*0.6]; }
function injRoll(xi){ for(const id of xi){ const p=G.players[id]; if(p.me||p.inj>0) continue; if(R()<0.011){ p.inj=ri(1,8); (G.injList=G.injList||[]).push(id); if(p.o>=82 && p.c && G.clubs[p.c] && (!G.cur||G.cur.nn++<5)) E.news(`🚑 Golpe para ${G.clubs[p.c].n}: ${p.n} estará ${p.inj} ${p.inj>1?'semanas':'semana'} de baja`, p.c===G.me.club, 'inj'); } } }
function simAI(fx){
 if(E.isNat(fx.h)){ const [gh,ga]=simGoals(E.natStr(fx.h.slice(3)),E.natStr(fx.a.slice(3)),!fx.neutral); recordFx(fx,gh,ga); return; }
 const xh=buildXI(fx.h), xa=buildXI(fx.a);
 fx.sh=xh.str; fx.sa=xa.str; const [s1,s2]=derbyAdj(fx.h,fx.a,xh.str,xa.str);
 const [gh,ga]=simGoals(s1,s2,!fx.neutral);
 injRoll(xh.xi); injRoll(xa.xi);
 const kind = fx.k==='L'?'L':(fx.k==='G'||(fx.k==='KO'&&CONT[fx.ref]))?'C':'K';
 xh.xi.forEach(id=>G.players[id].s.ap++); xa.xi.forEach(id=>G.players[id].s.ap++);
 fx.sc=[attribute(xh.xi,gh,kind),attribute(xa.xi,ga,kind)];
 recordFx(fx,gh,ga);
}
function advanceComps(s){
 const comps = Object.values(G.comps).filter(Boolean);
 for(const c of comps){
  if((s.t==='CG'&&c.type==='cont'||s.t==='TG'&&c.type==='intl') && c.g && c.g.md===s.md){
   c.g.md++;
   if(c.g.md===c.g.nmd){ // armar eliminatoria
    const W=[],Rn=[]; c.g.list.forEach(grp=>{ const ord=E.sortTable(Object.fromEntries(grp.map(t=>[t,c.g.table[t]]))); W.push(ord[0]); Rn.push(ord[1]); });
    const ties=[]; const n=W.length; for(let i=0;i<n;i++) ties.push({a:W[i],b:Rn[(i+1)%n]});
    c.ko.rounds=[ties]; c.ko.cur=0;
   }
  }
  if(c.ko && !c.winner && c.ko.rounds[c.ko.cur] && c.ko.rounds[c.ko.cur].length && c.ko.rounds[c.ko.cur].every(t=>t.w)){
   const r=c.ko.cur; const ws=c.ko.rounds[r].map(t=>t.w);
   if(r===c.ko.n-1){ c.winner=ws[0]; const t=c.ko.rounds[r][0]; c.runner = t.w===t.a?t.b:t.a;
    const wn=E.teamName(c.winner); E.news(`🏆 ${wn} campeón de ${c.n}`, c.winner===G.me.club||c.winner==='NT_'+G.me.nat, 'res'); if(c.type!=='cup') E.event(`${wn} gana la ${c.n}`); if(G.clubs[c.winner]) G.clubs[c.winner].pal.push({s:G.season,n:c.n}); if(G.clubs[c.winner]&&c.type==='cont') G.clubs[c.winner].money+=E.inc(G.clubs[c.winner])*15;
   } else {
    const nxt = r===0 && c.ko.byes.length ? shuffle(ws.concat(c.ko.byes)) : shuffle(ws);
    const ties=[]; for(let i=0;i<nxt.length;i+=2) ties.push({a:nxt[i],b:nxt[i+1]});
    c.ko.rounds.push(ties); c.ko.cur=r+1;
   }
  }
 }
}
E.news = (txt, mine=false, cat='gen') => { G.news.unshift({t:txt, s:G.season, sl:G.slot, m:mine?1:0, c:mine?'me':cat, d:G.tl&&G.tl[G.slot]?G.tl[G.slot].d:null}); if(G.news.length>700) G.news.length=700; };

// ---------- flujo de slots ----------
E.curSlot = () => G.tl[G.slot];
E.beginSlot = function(){
 const s=E.curSlot(); G.res=[]; G.cur={s, fx:slotFixtures(s), user:null, nn:0};
 if(s.t==='MW'||s.t==='MI') return 'market';
 if(s.t==='END') return 'end';
 const uf = G.cur.fx.find(f=>E.myTeamIn(f));
 if(uf){ G.cur.user=uf; if(G.mode!=='mgr') uf.part=myPart(uf); return 'match'; }
 return 'none';
};
E.matchInfo = function(){
 const fx=G.cur.user; const myT=E.myTeamIn(fx); const home=fx.h===myT;
 const opp = home?fx.a:fx.h;
 let myStr = E.isNat(myT)?E.natStr(myT.slice(3),fx.part.start):buildXI(myT, fx.part.start?'in':'out').str, oppStr=teamStr(opp);
 fx.sh = home?myStr:oppStr; fx.sa = home?oppStr:myStr;
 const derby = E.isNat(myT)?null:E.rival(myT,opp);
 if(derby){ [myStr,oppStr]=derbyAdj(myT,opp,myStr,oppStr); }
 return {fx, myT, opp, home, part:fx.part, oppStr, myStr, derby};
};

// rating y efectos post partido
function myRating(info, myG, myA, gf, ga, extra){
 const pt=info.part; if(pt.min<=0) return null;
 const g=GRP[G.me.pos];
 let r = 6.35 + myG*1.05 + myA*0.65 + (gf>ga?0.35:gf<ga?-0.3:0) + (ga===0&&(g==='D'||g==='G')?0.6:0) - (g==='G'||g==='D'?ga*0.12:0) + (E.myP().o-72)/35 + gauss()*0.45 + (extra||0);
 r = 6 + (r-6)*Math.min(1, 0.45+pt.min/90*0.55);
 return Math.round(clamp(r,3.5,10)*10)/10;
}
function postMatch(info, res){
 const me=G.me, pt=info.part, intl=E.isNat(info.myT);
 const won=res.gf>res.ga, lost=res.gf<res.ga;
 (me.mlog=me.mlog||[]).push({lbl:info.fx.lbl, opp:info.opp, home:info.home, gf:res.gf, ga:res.ga, r:res.rating, g:res.myG, a:res.myA, min:pt.min, pen:info.fx.pen?(info.fx.pen===info.myT?'W':'L'):null});
 if(pt.min>0){
  me.fit = clamp(me.fit - pt.min/90*24, 0, 100);
  me.s.ap++; if(pt.start) me.s.st++; me.s.g+=res.myG; me.s.a+=res.myA; me.s.min+=pt.min; me.s.rs+=res.rating;
  me.car.ap++; me.car.g+=res.myG; me.car.a+=res.myA;
  if(intl){ me.car.caps++; me.car.ig+=res.myG; me.s.caps++; me.s.ig+=res.myG; }
  if(res.motm){ me.s.motm++; me.car.motm++; }
  if(res.ga===0 && (GRP[me.pos]==='G'||GRP[me.pos]==='D') && pt.start) me.s.cs++;
  me.form.push(res.rating); if(me.form.length>5) me.form.shift();
  me.trust = clamp(me.trust + (res.rating-6.6)*2.2, 0, 100);
  me.mor = clamp(me.mor + (pt.start?1.5:0.5) + (won?1.5:lost?-1.5:0) + (res.rating>=8?2:res.rating<5.8?-2:0), 0, 100);
  const p=E.myP(); p.s.ap++; p.s.g+=res.myG; p.s.a+=res.myA; if(info.fx.k==='L') p.s.lg+=res.myG; if(info.fx.k==='G'||(info.fx.k==='KO'&&CONT[info.fx.ref])) p.s.cg+=res.myG;
  const clubRep = intl? 85 : G.clubs[me.club].rep;
  if(info.derby){ me.mor=clamp(me.mor+(won?4:lost?-4:0),0,100); me.trust=clamp(me.trust+res.myG*2,0,100); }
  me.fol = Math.round((info.derby&&res.myG?1.03:1)*me.fol*(1+ (res.rating-6.3)*0.006) + res.myG*clubRep*35*Math.pow(clubRep/70,3) + (res.motm?me.fol*0.01:0) + (intl?2000:0));
  me.fol=Math.max(500,me.fol);
  // lesión
  const im = me.train.int==='intensa'?1.8: me.train.int==='suave'?0.6:1;
  if(R() < 0.018*im*(me.fit<45?2:1)*(pt.min/90)){ me.inj=ri(1,7); res.injury=me.inj; E.news(`🚑 ${E.myP().n} se lesiona: baja por ${me.inj} ${me.inj>1?'semanas':'semana'}`,true); }
 } else {
  me.mor = clamp(me.mor - (info.fx.k==='N'?0:2), 0, 100);
  me.fit = clamp(me.fit+6,0,100);
 }
 me.fame = clamp(Math.round((Math.log10(me.fol)-3)/5*100),0,100);
 if(pt.min>0 && !intl && E.matchBonus) E.matchBonus(res);
}
E.playQuick = function(){
 const info=E.matchInfo(); const fx=info.fx; const pt=info.part;
 const pm=E.pmMatch?E.pmMatch(info):null;
 const [g1,g2]=pm?[pm.gf,pm.ga]:simGoals(info.myStr, info.oppStr, info.home && !fx.neutral);
 const gf=g1, ga=g2;
 let myG=0,myA=0; const ev=[];
 const intl=E.isNat(info.myT);
 const myXI = intl? natXI(info.myT.slice(3), pt.start) : buildXI(info.myT, pt.start?'in':'out').xi;
 const kind = fx.k==='L'?'L':(fx.k==='G'||(fx.k==='KO'&&CONT[fx.ref]))?'C':'K';
 // mis goles
 if(pt.min>0){
  const frac=pt.min/90; const xiW = myXI.filter(id=>id!==G.me.pid).reduce((s,id)=>s+gW(id),0);
  const mw = GOALW[G.me.pos]*Math.pow(E.effO(G.me.pid)/75,4)*(0.8+ (G.me.at.sho||40)/250);
  const ma = ASTW[G.me.pos]*Math.pow(E.effO(G.me.pid)/75,3)*(0.8+(G.me.at.pas||40)/250);
  const aw = myXI.filter(id=>id!==G.me.pid).reduce((s,id)=>s+aW(id),0);
  for(let i=0;i<gf;i++){ if(R()< mw*frac/(xiW+mw)) myG++; else if(R()< 0.78*ma*frac/(aw+ma)) myA++; }
 }
 const others = gf-myG;
 const sc = intl? [] : attribute(myXI, others, kind, true);
 if(!intl){ myXI.forEach(id=>{ if(!G.players[id].me) G.players[id].s.ap++; }); const ox=buildXI(info.opp); ox.xi.forEach(id=>G.players[id].s.ap++); attribute(ox.xi, ga, kind); injRoll(myXI); injRoll(ox.xi); }
 const res={gf,ga,myG,myA, sc};
 res.rating = myRating(info,myG,myA,gf,ga);
 res.motm = res.rating!=null && res.rating>=8.3;
 const [gh,gA] = info.home?[gf,ga]:[ga,gf];
 recordFx(fx,gh,gA);
 postMatch(info,res);
 res.info=info; res.pen=fx.pen;
 G.lastMatch=res;
 return res;
};
function natXI(code, meIn){ const sq=E.natSquad(code); const xi=[]; for(const g of ['G','D','M','A']){ let s=sq[g].slice(0,XI[g]); if(meIn===true && GRP[G.me.pos]===g && !s.includes(G.me.pid)) s[s.length-1]=G.me.pid; if(meIn===false) s=sq[g].filter(x=>x!==G.me.pid).slice(0,XI[g]); xi.push(...s); } return xi; }
E.natXI = natXI;

// ---------- partido en vivo ----------
const CH = {
 A:[
  {t:'Recibes un centro al corazón del área, el balón cae a tu pie...',o:[['Rematar colocado','sho',0.02,'shot'],['Rematar fuerte al primer palo','sho',-0.04,'shot'],['Pase de la muerte a un compañero','pas',0.02,'pass']]},
  {t:'¡Te quedas mano a mano con el portero!',o:[['Definir cruzado','sho',0.12,'shot'],['Regatear al portero','dri',0.06,'drib'],['Picarla por encima','sho',0.0,'shot']]},
  {t:'Contragolpe: arrancas desde tu campo con espacio por delante.',o:[['Conducir y rematar','pac',-0.02,'drib'],['Filtrar un pase al desmarque','pas',0.02,'pass'],['Frenar y esperar apoyo','pas',0,'keep']]},
  {t:'Falta en la frontal. El balón es tuyo.',o:[['Por encima de la barrera','sho',-0.08,'shot'],['Al palo del portero','sho',-0.1,'shot'],['Jugada ensayada','pas',0.0,'pass']]},
  {t:'Encaras a tu marcador en la banda.',o:[['Regate y centro','dri',0.0,'pass'],['Recortar hacia dentro y disparar','dri',-0.03,'drib'],['Asegurar la posesión','pas',0,'keep']]},
 ],
 M:[
  {t:'Ves un hueco entre las líneas rivales.',o:[['Pase filtrado al delantero','pas',0.0,'pass'],['Cambio de orientación','pas',0.05,'keep'],['Conducir y probar de lejos','sho',-0.12,'shot']]},
  {t:'Rechace en la frontal del área, el balón te queda botando.',o:[['Disparar de primera','sho',-0.1,'shot'],['Controlar y buscar el pase','pas',0.02,'pass'],['Asegurar y reiniciar','pas',0,'keep']]},
  {t:'El rival sale jugando rápido por tu zona.',o:[['Presionar al portador','def',0.0,'def'],['Cortar la línea de pase','def',0.04,'def'],['Hacer falta táctica','phy',0.1,'defk']]},
  {t:'Llegas desde segunda línea al área.',o:[['Rematar','sho',-0.02,'shot'],['Pase atrás al compañero','pas',0.0,'pass'],['Buscar el penal','dri',-0.15,'drib']]},
 ],
 D:[
  {t:'Un delantero rival te encara a toda velocidad.',o:[['Entrar al balón','def',-0.02,'def'],['Temporizar y cerrar el ángulo','def',0.04,'def'],['Falta táctica','phy',0.12,'defk']]},
  {t:'Centro peligroso al área propia.',o:[['Despejar de cabeza','phy',0.04,'def'],['Anticipar al delantero','def',0.0,'def'],['Marcar al hombre','def',0.02,'def']]},
  {t:'Córner a favor, subes a rematar.',o:[['Rematar de cabeza','phy',-0.12,'shot'],['Bloquear para un compañero','phy',-0.02,'pass'],['Ir al segundo palo','pac',-0.1,'shot']]},
  {t:'Balón largo a la espalda de tu defensa.',o:[['Carrera para cortar','pac',0.0,'def'],['Mantener la línea (fuera de juego)','def',-0.05,'def'],['Despejar a donde sea','phy',0.06,'def']]},
 ],
 G:[
  {t:'¡Disparo potente desde la frontal!',o:[['Lanzarte a la escuadra','div',0.0,'save'],['Quedarte firme al centro','pos',-0.03,'save'],['Desviar con reflejos','ref',0.0,'save']]},
  {t:'Delantero rival solo frente a ti.',o:[['Achicar el espacio','pos',0.0,'save'],['Esperar en la línea','ref',-0.06,'save'],['Tirarte a los pies','div',-0.02,'save']]},
  {t:'Centro llovido al área chica.',o:[['Salir a cortar','han',0.02,'save'],['Despejar de puños','phy',0.04,'save'],['Quedarte bajo palos','ref',-0.06,'save']]},
 ]
};
const TXT_GOAL_TEAM = ['remata de cabeza a la red','define con frialdad ante el portero','la clava desde fuera del área','empuja el balón tras un rechace','marca tras una gran jugada colectiva','convierte el penal'];
E.liveStart = function(){
 const info=E.matchInfo(); const fx=info.fx; const pt=info.part;
 const pm=E.pmMatch?E.pmMatch(info):null;
 const [g1,g2,la,lb]=pm?[pm.gf,pm.ga,pm.st.st[pm.my].xg,pm.st.st[1-pm.my].xg]:simGoals(info.myStr, info.oppStr, info.home&&!fx.neutral);
 const plan=[];
 const intl=E.isNat(info.myT);
 const myXI = intl? natXI(info.myT.slice(3), pt.start) : buildXI(info.myT, pt.start?'in':'out').xi;
 const oppXI = intl? natXI(info.opp.slice(3)) : buildXI(info.opp).xi;
 const pool = myXI.filter(id=>id!==G.me.pid);
 const nMy = poisson(la*(pt.min>0?0.72:1)), nOpp = poisson(lb*(pt.min>0&&(GRP[G.me.pos]==='G'||GRP[G.me.pos]==='D')?0.75:0.9));
 for(let i=0;i<nMy;i++) plan.push({m:ri(1,90),e:'gMy'});
 for(let i=0;i<nOpp;i++) plan.push({m:ri(1,90),e:'gOpp'});
 if(pt.min>0){
  const g=GRP[G.me.pos]; const n = Math.max(1, Math.round((g==='G'?ri(2,4):ri(3,5))*pt.min/90));
  for(let i=0;i<n;i++) plan.push({m:ri(pt.on+2, Math.max(pt.on+3,pt.off-1)),e:'ch'});
  if(!pt.start) plan.push({m:pt.on,e:'subIn'});
  if(pt.start && pt.off<90) plan.push({m:pt.off,e:'subOut'});
 } else plan.push({m:1,e:'bench'});
 for(let i=0;i<ri(2,4);i++) plan.push({m:ri(5,88),e:'flav'});
 plan.push({m:45,e:'ht'});
 plan.sort((a,b)=>a.m-b.m);
 G.live={pm, info, plan, i:0, min:0, gf:0, ga:0, myG:0, myA:0, extra:0, log:[], myXI, oppXI, pool, wait:null, sc:[], oc:[], done:false, onPitch:pt.start};
 return G.live;
};
function lname(id){ return G.players[id]?G.players[id].n:'Un jugador'; }
E.liveTick = function(){ // avanza un minuto; devuelve {lines, chance}
 const L=G.live; if(L.done||L.wait) return {lines:[]};
 if(L.min<90) L.min++; const out=[];
 const myN=E.teamName(L.info.myT), opN=E.teamName(L.info.opp);
 while(L.i<L.plan.length && L.plan[L.i].m<=L.min){
  const ev=L.plan[L.i++];
  if(ev.e==='gMy'){ L.gf++; const sc=L.pool.length?wPick(L.pool,gW):null; const ap=L.pool.filter(x=>x!==sc); const as=(ap.length&&R()<0.75)?wPick(ap,aW):null; L.sc.push([sc,as]); out.push({m:L.min,c:'goal',t:`⚽ ¡GOL de ${myN}! ${lname(sc)} ${pick(TXT_GOAL_TEAM)}${as?` (asist. ${lname(as)})`:''}.`}); }
  else if(ev.e==='gOpp'){ L.ga++; const sc=wPick(L.oppXI,gW); L.oc.push(sc); out.push({m:L.min,c:'goalc',t:`⚽ Gol de ${opN}. ${lname(sc)} ${pick(TXT_GOAL_TEAM)}.`}); if(L.onPitch) L.extra-=0.08; }
  else if(ev.e==='ht') out.push({m:45,c:'info',t:`⏸️ Descanso: ${myN} ${L.gf} - ${L.ga} ${opN}`});
  else if(ev.e==='subIn'){ L.onPitch=true; out.push({m:L.min,c:'me',t:`🔁 ¡Entras al campo! El DT confía en ti.`}); }
  else if(ev.e==='subOut'){ L.onPitch=false; out.push({m:L.min,c:'info',t:`🔁 Eres sustituido. Aplausos de la grada.`}); }
  else if(ev.e==='bench') out.push({m:1,c:'info',t:`🪑 Empiezas en el banquillo${L.info.part.min===0?' y no entrarás hoy':''}.`});
  else if(ev.e==='flav') out.push({m:L.min,c:'flav',t:pick([`🟨 Tarjeta amarilla para ${lname(pick(L.oppXI))}.`,`🟨 Amarilla para ${lname(pick(L.pool.length?L.pool:L.oppXI))}.`,`🧤 Gran atajada del portero de ${pick([myN,opN])}.`,`📣 La afición aprieta en las gradas.`,`🚩 Fuera de juego señalado a ${pick([myN,opN])}.`,`💥 Disparo al palo de ${pick([myN,opN])}!`])});
  else if(ev.e==='ch'){ const g=GRP[G.me.pos]; const c=pick(CH[g]); L.wait=c; out.push({m:L.min,c:'me',t:'⭐ '+c.t}); return {lines:out, chance:c}; }
 }
 if(L.min>=90 && L.i>=L.plan.length){ L.done=true; out.push({m:90,c:'info',t:`🔚 Final: ${myN} ${L.gf} - ${L.ga} ${opN}`});
  if(L.pm){ const a=L.pm.st.st[L.pm.my], b=L.pm.st.st[1-L.pm.my]; const pp=E.ME.posPct(L.pm.st); const mp=L.pm.my===0?pp:[pp[1],pp[0]];
   out.push({m:90,c:'flav',t:`📊 Posesión ${mp[0]}%-${mp[1]}% · Remates ${a.sh}-${b.sh} · Estilo de ${opN}: ${E.PLAY[L.pm.st.S[1-L.pm.my].tac.play][0]}`}); } }
 return {lines:out};
};
E.liveChoose = function(i){
 const L=G.live; const c=L.wait; if(!c) return null; const o=c.o[i]; L.wait=null;
 const me=G.me; const av = me.at[o[1]]!=null? me.at[o[1]] : E.myP().o;
 const base = {shot:0.30,pass:0.45,drib:0.36,def:0.56,defk:0.72,save:0.5,keep:0.8}[o[3]];
 const oppF = (L.info.oppStr - L.info.myStr)/90;
 const p = clamp(base + (av-65)/90 + o[2] - oppF - Math.max(0,(50-me.fit)/200), 0.05, 0.93);
 const ok = R()<p; let t='', cls='me';
 const myN=E.teamName(L.info.myT), opN=E.teamName(L.info.opp);
 if(o[3]==='shot'||o[3]==='drib'){
  const goal = ok && (o[3]==='shot' || R()<0.75);
  if(goal){ L.gf++; L.myG++; L.extra+=0.15; t=`⚽ ¡¡GOOOL TUYO!! ${pick(['La mandas al fondo de la red','Golazo imparable','Definición perfecta','El estadio explota'])}. ${myN} ${L.gf}-${L.ga}`; cls='goal'; }
  else if(ok){ t='El portero salva en el último segundo. ¡Casi!'; L.extra+=0.05; }
  else { t=pick(['El balón se va desviado.','Tu disparo se estrella en un defensa.','Remate flojo, fácil para el portero.','¡Al travesaño!']); L.extra-=0.05; }
 } else if(o[3]==='pass'){
  if(ok && R()<0.58){ L.gf++; L.myA++; const sc=L.pool.length?wPick(L.pool,gW):null; L.sc.push([sc,G.me.pid]); t=`🅰️ ¡Asistencia! ${lname(sc)} marca tras tu pase. ${myN} ${L.gf}-${L.ga}`; cls='goal'; }
  else if(ok){ t='Gran pase, pero el remate de tu compañero se va fuera.'; L.extra+=0.12; }
  else { t='El pase es interceptado por la defensa.'; L.extra-=0.08; }
 } else if(o[3]==='keep'){
  if(ok){ t='Decisión inteligente: tu equipo mantiene la posesión.'; L.extra+=0.04; } else { t='Pierdes el balón en una zona comprometida.'; L.extra-=0.1; }
 } else if(o[3]==='def'||o[3]==='defk'){
  if(ok){ t=o[3]==='defk'?'Cortas la jugada con falta. Amarilla, pero evitas el peligro.':pick(['¡Recuperación perfecta!','Cierras con autoridad, el peligro termina.','Gran intervención defensiva.']); L.extra+=o[3]==='defk'?0.05:0.3; }
  else if(R()<0.42){ L.ga++; const sc=wPick(L.oppXI,gW); L.oc.push(sc); t=`❌ Te superan y ${lname(sc)} marca para ${opN}. ${myN} ${L.gf}-${L.ga}`; L.extra-=0.55; cls='goalc'; }
  else { t='Te superan, pero el remate rival se va fuera.'; L.extra-=0.15; }
 } else if(o[3]==='save'){
  if(ok){ t=pick(['🧤 ¡PARADÓN!','🧤 Atajada espectacular, la grada se pone de pie.','🧤 Desvías el balón al córner.']); L.extra+=0.45; }
  else if(R()<0.75){ L.ga++; const sc=wPick(L.oppXI,gW); L.oc.push(sc); t=`❌ Gol de ${opN}: ${lname(sc)} te supera. ${myN} ${L.gf}-${L.ga}`; L.extra-=0.3; cls='goalc'; }
  else { t='No llegas, pero el balón pega en el poste. ¡Suerte!'; }
 }
 return {m:L.min,c:cls,t:`${o[0]} → ${t}`};
};
E.liveSimRest = function(){ const L=G.live; while(!L.done){ const r=E.liveTick(); if(r.chance){ E.liveChoose(ri(0,r.chance.o.length-1)); } } };
E.liveEnd = function(){
 const L=G.live; const info=L.info; const fx=info.fx; const intl=E.isNat(info.myT);
 const kind = fx.k==='L'?'L':(fx.k==='G'||(fx.k==='KO'&&CONT[fx.ref]))?'C':'K';
 if(!intl){
  for(const [sc,as] of L.sc){ if(sc!=null&&!G.players[sc].me){ const p=G.players[sc]; p.s.g++; if(kind==='L')p.s.lg++; if(kind==='C')p.s.cg++; } if(as!=null&&!G.players[as].me) G.players[as].s.a++; }
  for(const sc of L.oc){ const p=G.players[sc]; p.s.g++; if(kind==='L')p.s.lg++; if(kind==='C')p.s.cg++; }
  L.myXI.forEach(id=>{ if(!G.players[id].me) G.players[id].s.ap++; }); L.oppXI.forEach(id=>G.players[id].s.ap++); injRoll(L.myXI); injRoll(L.oppXI);
 }
 const res={gf:L.gf,ga:L.ga,myG:L.myG,myA:L.myA,sc:L.sc};
 res.rating=myRating(info,L.myG,L.myA,L.gf,L.ga,L.extra);
 res.motm = res.rating!=null && res.rating>=8.3;
 const [gh,ga]=info.home?[L.gf,L.ga]:[L.ga,L.gf];
 recordFx(fx,gh,ga); postMatch(info,res);
 res.info=info; res.pen=fx.pen; res.log=L.log; G.lastMatch=res; G.live=null;
 return res;
};

// ---------- entrenamiento y semana ----------
function ageRate(a){ return a<=19?0.33:a<=21?0.27:a<=23?0.2:a<=26?0.12:a<=29?0.05:0; }
function ageCap(a){ return a<=21?9:a<=23?6:a<=26?4:a<=29?2:0; }
function ageDecline(a){ return a<=30?0:a<=32?-0.8:a<=34?-1.8:a<=36?-2.8:-4; }
const SLOTS_PER_SEASON = 64;
E.trainWeek = function(played){
 const me=G.me, p=E.myP(); if(me.inj>0) return 0;
 const tr=me.train; if(tr.int==='descanso'){ me.fit=clamp(me.fit+12,0,100); me.mor=clamp(me.mor+0.5,0,100); return 0; }
 const gap=Math.max(0, me.pot - p.o);
 let season = p.a<=29 ? Math.min(gap*ageRate(p.a)*1.25, ageCap(p.a)) : ageDecline(p.a);
 if(gap<=0 && season>0) season=0.1;
 let mult = tr.int==='intensa'?1.35: tr.int==='suave'?0.7:1;
 mult *= played===2?1.15: played===1?1.02:0.88;
 mult *= 0.85 + E.formAvg()/40;
 const dO = season/SLOTS_PER_SEASON * (season>0?mult:1);
 const keys=E.atKeys(me.pos); const w=W[me.pos];
 const pts = dO*6;
 if(pts>0){
  const dim = k => clamp((100-me.at[k])/30, 0.12, 1);
  me.at[tr.focus] = Math.min(99, me.at[tr.focus] + pts*0.45*dim(tr.focus));
  const others=keys.filter(k=>k!==tr.focus); const tw=others.reduce((s,k)=>s+(w[k]||0)+0.05,0);
  others.forEach(k=>me.at[k]=Math.min(99, me.at[k]+pts*0.55*((w[k]||0)+0.05)/tw*dim(k)));
 } else if(pts<0){
  const phys = me.pos==='POR'?['ref','div']:['pac','phy'];
  phys.forEach(k=>me.at[k]=Math.max(20,me.at[k]+pts*0.3)); keys.filter(k=>!phys.includes(k)).forEach(k=>me.at[k]=Math.max(20,me.at[k]+pts*0.1));
 }
 me.fit = clamp(me.fit + (tr.int==='intensa'?-4: tr.int==='suave'?6:0), 0, 100);
 E.syncMe(); return dO;
};
E.finishSlot = function(){
 const s=G.cur?G.cur.s:E.curSlot(); const me=G.me;
 if(G.cur){ for(const fx of G.cur.fx) if(!fx.done) simAI(fx); }
 advanceComps(s);
 if(s.t==='L') weeklyWorld(s);
 if(E.marketSlot) E.marketSlot(s);
 if(G.injList && G.injList.length){ G.injList=G.injList.filter(id=>{ const p=G.players[id]; if(!p) return false; p.inj--; return p.inj>0; }); }
 G.resPrev = {d:s.d, desc:E.slotDesc(s), list:G.res||[], t:s.t}; G.res=[];
 let played=0;
 if(G.cur&&G.cur.user&&G.cur.user.part){ played = G.cur.user.part.start?2: G.cur.user.part.min>0?1:0; }
 if(!me.retired && s.t!=='END'){
  if(me.inj>0){ me.inj--; me.fit=clamp(me.fit+8,0,100); if(me.inj===0) E.news('✅ Recibes el alta médica.',true); }
  else { E.trainWeek(played); me.fit=clamp(me.fit+15,0,100); }
  if(me.contract) me.money += Math.round(me.contract.wage*0.82*(1-(E.agent?E.agent().com:0)));
  me.mor = clamp(me.mor + (60-me.mor)*0.04, 0, 100);
 }
 let ev=null;
 if(!me.retired && ['L','K','CG','CK'].includes(s.t) && R()<0.11) ev=E.randomEvent();
 if(G.mode==='mgr' && E.mgrWeek) ev=E.mgrWeek(s);
 G.wk=(G.wk||0)+1;
 G.cur=null; G.slot++;
 return ev;
};

// ---------- mundo vivo: DTs, finanzas, crisis, rumores, mercado IA ----------
function weeklyWorld(s){
 const me=G.me;
 for(const lid of E.allL()){
  const lg=G.leagues[lid]; const ord=E.sortTable(lg.table, lg); const n=ord.length;
  const played = lg.table[ord[0]].p;
  ord.forEach((cid,i)=>{ const c=G.clubs[cid]; const r=lg.table[cid]; const f=r.f[r.f.length-1];
   if(c.bounce>0) c.bounce--;
   // DT
   const diff = clamp((c.exp-(i+1))/n*10,-5,5);
   c.sec = clamp(c.sec + (f==='W'?2.2:f==='L'?-3.4:-0.4) + diff*0.35 - (c.rep>=82&&f==='L'?1.5:0), 0, 100);
   if(E.isUser(cid)) return;
   if(played>=6 && c.sec<12 && R()<0.45){
    const old=c.mgr.n; c.mgr=genMgr(c.ct); c.sec=56; c.bounce=5;
    const mine=cid===me.club;
    E.news(`🔴 ${c.n} destituye a su entrenador ${old} (${i+1}º en ${lg.n}). Llega ${c.mgr.n}.`, mine, 'club');
    if(c.rep>=80) E.event(`${c.n} despide a ${old}`);
    if(mine){ me.trust=45; me.newCoach=c.mgr.n; }
   }
   // finanzas
   const inc=E.inc(c); c.money += inc*(0.015 + (f==='W'?0.05:f==='L'?-0.045:0) + rf(-0.03,0.03));
   if(!c.crisis && c.money < -inc*12){
    c.crisis=1; c.rep=Math.max(45,c.rep-1); const mine=cid===me.club;
    E.news(`📉 Crisis económica en ${c.n}: deudas por ${E.money(-c.money)}. El club deberá vender.`, mine, 'club'); E.event(`Crisis económica en ${c.n}`);
    if(mine) me.mor=clamp(me.mor-5,0,100);
    E.forceSale(c);
    if(R()<0.2){ const d=ri(3,8); r.pts-=d; r.ded=(r.ded||0)+d; E.news(`⚖️ ${c.n} sancionado con ${d} puntos menos por sus finanzas`, mine, 'club'); E.event(`${c.n} pierde ${d} puntos por sanción`); }
   } else if(c.crisis && c.money>0){ c.crisis=0; E.news(`✅ ${c.n} sale de la crisis económica`, cid===me.club, 'club'); }
  });
  // campeón anticipado
  if(lg.tier===1 && !lg.decided && played>=10){ const a=lg.table[ord[0]], b=lg.table[ord[1]]; const left=lg.fix.length-a.p; const left2=lg.fix.length-b.p;
   if(a.pts > b.pts + 3*left2 && left>0){ lg.decided=true; E.news(`🏆 ¡${G.clubs[ord[0]].n} se proclama campeón de ${lg.n} a falta de ${left} ${left===1?'jornada':'jornadas'}!`, ord[0]===me.club, 'res'); } }
 }
 if(((s.n>=12&&s.n<=18)||(s.n>=31)) && R()<0.4) genRumor();
}
function bestSeller(c){ return c.sq.filter(id=>!G.players[id].me).sort((a,b)=>G.players[b].o-G.players[a].o)[0]; }
E.forceSale = function(c){
 if(E.isUser(c.id)) return;
 const pid=bestSeller(c); if(pid==null) return; const p=G.players[pid];
 const buyers=Object.values(G.clubs).filter(b=>b.lg && b.id!==c.id && !E.isUser(b.id) && !b.crisis && b.rep>=p.o-4 && b.money>E.value(p.o,p.a,p.pt)*0.5);
 if(!buyers.length) return; const b=pick(buyers); E.transfer(p, b, Math.round(E.value(p.o,p.a,p.pt)*rf(0.75,1)/1e5)*1e5, 'venta forzada');
};
E.transfer = function(p, buyer, fee, why){
 const seller=G.clubs[p.c]; if(!seller||seller.id===buyer.id) return;
 seller.sq=seller.sq.filter(x=>x!==p.id); buyer.sq.push(p.id); p.c=buyer.id;
 buyer.money-=fee; seller.money+=fee;
 const mine = G.me && (seller.id===G.me.club||buyer.id===G.me.club);
 if(p.o>=75 || mine) E.news(`💰 ${p.n} deja ${seller.n} y ficha por ${buyer.n}${fee?` por ${E.money(fee)}`:''}${why?` (${why})`:''}`, mine, 'tr');
 E.record('fee', fee, `${p.n}: ${seller.n} → ${buyer.n}`);
 if(seller.sq.length<18) fillSquad(seller,{G:2,D:6,M:6,A:4},true);
 while(buyer.sq.length>30){ const w=buyer.sq.filter(id=>!G.players[id].me).sort((a,b)=>G.players[a].o-G.players[b].o)[0]; buyer.sq=buyer.sq.filter(x=>x!==w); delete G.players[w]; }
};
function genRumor(){
 const stars=Object.values(G.players).filter(p=>!p.me&&p.c&&G.clubs[p.c]&&G.clubs[p.c].lg&&p.o>=79&&p.a<=31);
 if(!stars.length) return; const p=pick(stars); const from=G.clubs[p.c]; const fee=E.value(p.o,p.a,p.pt);
 const buyers=Object.values(G.clubs).filter(b=>b.lg&&b.id!==from.id&&b.rep>=p.o-3&&b.rep>=from.rep-2&&b.money>fee*0.4);
 if(!buyers.length) return; const b=pick(buyers);
 G.rumors=(G.rumors||[]).filter(r=>G.players[r.p]); G.rumors.push({p:p.id,b:b.id,s:G.season}); if(G.rumors.length>14) G.rumors.shift();
 E.news(`🗞️ Rumor: ${b.n} sigue de cerca a ${p.n} (${from.n}, ${p.o})`, from.id===G.me.club||b.id===G.me.club, 'rum');
}
E.aiMarket = function(kind){
 // rumores que se concretan
 for(const r of (G.rumors||[])){ const p=G.players[r.p], b=G.clubs[r.b]; if(!p||!b||p.c===b.id||p.me) continue;
  if(R()<0.5){ E.transfer(p,b,Math.round(E.value(p.o,p.a,p.pt)*rf(1.05,1.35)/1e5)*1e5,'se confirma el rumor'); } }
 G.rumors=[];
 const deals = kind==='MW'?50:16;
 const rich = Object.values(G.clubs).filter(c=>c.lg && !c.crisis).sort((a,b)=>b.money*(b.boom?2.5:1)-a.money*(a.boom?2.5:1)).slice(0,140);
 const pool = Object.values(G.players).filter(p=>!p.me && p.c && G.clubs[p.c] && G.clubs[p.c].lg && !(p.inj>0) && p.a<=31);
 for(let i=0;i<deals;i++){
  const b = rich[Math.floor(Math.pow(R(),1.6)*rich.length)]; if(!b) continue;
  const x=buildXI(b.id).xi; let worst=null;
  for(const id of x){ const p=G.players[id]; if(p.me) continue; if(!worst||p.o<G.players[worst].o) worst=id; }
  if(worst==null) continue; const wp=G.players[worst]; const g=GRP[wp.p];
  const cands=[]; for(let k=0;k<500&&cands.length<12;k++){ const p=pool[Math.floor(R()*pool.length)]; if(p.c!==b.id && GRP[p.p]===g && p.o>=wp.o+2 && p.o<=b.rep+5 && G.clubs[p.c].rep<=b.rep+1) cands.push(p); }
  if(!cands.length) continue; const p=pick(cands); const fee=Math.round(E.value(p.o,p.a,p.pt)*rf(1,1.3)/1e5)*1e5;
  if(b.money>=fee*0.6) E.transfer(p,b,fee);
 }
};

// ---------- eventos aleatorios ----------
const EVENTS = [
 {id:'prensa',t:'Rueda de prensa',d:'Un periodista te pregunta por tu momento en el equipo y por los rumores de mercado.',o:[['Mostrar humildad y compromiso',{trust:4,mor:1}],['Decir que mereces más minutos',{trust:-6,mor:3,fame:2}],['Responder con humor',{fol:0.03,mor:1}]]},
 {id:'fiesta',t:'Fiesta del plantel',d:'Tus compañeros organizan una fiesta la noche antes del entrenamiento.',o:[['Ir y disfrutar',{mor:6,fit:-12,trust:-2}],['Ir un rato y volver temprano',{mor:3,fit:-4}],['Quedarte a descansar',{fit:8,mor:-1}]]},
 {id:'dt',t:'Charla con el entrenador',d:'El DT te llama a su oficina: quiere más intensidad en los entrenamientos.',o:[['Prometer trabajo extra',{trust:6,fit:-6}],['Pedirle más confianza',{trust:-2,mor:2}],['Pedir consejos tácticos',{trust:3,at:1}]]},
 {id:'redes',t:'Polémica en redes',d:'Un video tuyo se viraliza y genera críticas de algunos hinchas.',o:[['Pedir disculpas públicamente',{mor:-1,fol:0.01}],['Ignorarlo',{mor:-2,fol:0.02}],['Responder con ironía',{fol:0.05,trust:-3}]]},
 {id:'hospital',t:'Visita solidaria',d:'El club te invita a visitar un hospital infantil con regalos.',o:[['Ir con gusto',{mor:4,fol:0.04,trust:2}],['Excusarte por cansancio',{fit:3,mor:-1}]]},
 {id:'veterano',t:'Consejo de un veterano',d:'El capitán del equipo se ofrece a quedarse después del entrenamiento contigo.',o:[['Aceptar y entrenar juntos',{at:1.5,fit:-4,mor:2}],['Agradecer pero descansar',{fit:4}]]},
 {id:'sponsor',t:'Propuesta de patrocinio',d:'Una marca quiere que seas imagen de su campaña.',o:[['Aceptar el contrato',{money:'spons',fol:0.03}],['Rechazar para centrarte en el fútbol',{trust:2,mor:1}]],cond:()=>G.me.fame>=15},
 {id:'agente',t:'Tu representante',d:'Tu agente dice que varios clubes preguntan por ti.',o:[['Dejar que mueva el mercado',{offers:1,trust:-2}],['Decirle que estás feliz aquí',{trust:4,mor:2}]],cond:()=>E.myP().o>=66},
 {id:'cumple',t:'Cumpleaños de un compañero',d:'Te toca organizar la sorpresa para el cumpleaños del arquero.',o:[['Organizar algo épico',{mor:4,money:-3000}],['Algo sencillo',{mor:2}]]},
];
E.randomEvent = () => { const opts=EVENTS.filter(e=>!e.cond||e.cond()); return pick(opts); };
E.applyEvent = function(ev, i){
 const me=G.me, fx=ev.o[i][1]; const out=[];
 if(fx.trust){ me.trust=clamp(me.trust+fx.trust,0,100); out.push(`Confianza DT ${fx.trust>0?'+':''}${fx.trust}`); }
 if(fx.mor){ me.mor=clamp(me.mor+fx.mor*2,0,100); out.push(`Moral ${fx.mor>0?'+':''}${fx.mor*2}`); }
 if(fx.fit){ me.fit=clamp(me.fit+fx.fit,0,100); out.push(`Físico ${fx.fit>0?'+':''}${fx.fit}`); }
 if(fx.fol){ const d=Math.round(me.fol*fx.fol); me.fol+=d; out.push(`+${d.toLocaleString('es')} seguidores`); }
 if(fx.fame){ me.fol=Math.round(me.fol*1.03); }
 if(fx.at){ const k=pick(E.atKeys(me.pos)); me.at[k]=Math.min(99,me.at[k]+fx.at); E.syncMe(); out.push(`${AT_NAME[k]} +${fx.at}`); }
 if(fx.money){ const v = fx.money==='spons' ? Math.round(me.fol*rf(0.4,1.2)/1000)*1000+20000 : fx.money; me.money+=v; out.push(`${v>0?'+':''}${E.money(v)}`); }
 if(fx.offers){ me.agentPush=true; out.push('Más ofertas en el próximo mercado'); }
 return out.join(' · ') || 'Sin cambios';
};

// ---------- mercado ----------
E.myLevel = () => { const p=E.myP(), me=G.me; return p.o + (p.a<=22?(me.pot-p.o)*0.3:0) + (E.formAvg()-6.7)*3 + me.fame/30; };
E.genOffers = function(kind){
 const me=G.me, p=E.myP(); if(me.retired) return [];
 const lvl=E.myLevel(); const offers=[];
 const cands = Object.values(G.clubs).filter(c=>c.lg && c.id!==me.club && c.rep>=lvl-6 && c.rep<=lvl+5);
 shuffle(cands);
 let n = me.transferReq||me.agentPush ? ri(2,4) : E.formAvg()>=7.1 ? ri(1,3) : ri(0,2);
 if(kind==='MI') n=Math.max(0,n-1);
 if(me.free) n=Math.max(3,n);
 const myVal=E.value(p.o,p.a,me.pot);
 for(const c of cands.slice(0,n)){
  const fee = me.free?0: Math.round(myVal*rf(0.9,1.5)/1e5)*1e5;
  offers.push({cid:c.id,type:'transfer',fee,wage:Math.round(E.wageFor(p.o,c.rep)*rf(1.0,1.35)/100)*100,years:ri(2,5)});
 }
 if(!me.free && p.a<=21 && me.s.ap>0 && me.s.st/Math.max(1,me.s.ap)<0.35 || (!me.free && p.a<=21 && kind==='MW' && E.roleAt(me.club)==='Promesa')){
  const lc=Object.values(G.clubs).filter(c=>c.lg && c.id!==me.club && c.rep>=lvl-10 && c.rep<=lvl-2);
  if(lc.length) { const c=pick(lc); offers.push({cid:c.id,type:'loan',fee:0,wage:me.contract.wage,years:1,from:me.club}); }
 }
 if(me.free && offers.length<3){ const extra=Object.values(G.clubs).filter(c=>c.lg && c.rep<=lvl && c.rep>=lvl-12); shuffle(extra).slice(0,3-offers.length).forEach(c=>offers.push({cid:c.id,type:'transfer',fee:0,wage:E.wageFor(p.o,c.rep),years:ri(1,3)})); }
 if(!me.free && me.contract && !me.loanFrom && (me.contract.years<=1 || p.o>=me.contract.ovr+4) && me.trust>=35){
  offers.push({cid:me.club,type:'renew',fee:0,wage:Math.max(me.contract.wage, Math.round(E.wageFor(p.o,G.clubs[me.club].rep)*1.1/100)*100),years:ri(3,5)});
 }
 offers.forEach(o=>o.role=E.roleAt(o.cid));
 me.agentPush=false;
 return offers;
};
E.acceptOffer = function(o){
 const me=G.me, p=E.myP();
 if(o.type==='renew'){ me.contract.wage=o.wage; me.contract.years=o.years; me.contract.ovr=p.o; me.contract.clause=Math.round(E.value(p.o,p.a,me.pot)*3.5/1e5)*1e5; me.mor=clamp(me.mor+8,0,100); E.news(`✍️ ${p.n} renueva con ${G.clubs[me.club].n} hasta ${G.season+o.years+1}`,true); return; }
 const from=me.club;
 if(o.type==='loan'){ const pc={...me.contract}; me.loanFrom=from; E.joinClub(o.cid,o); me.contract=pc; E.news(`🔄 ${p.n} se marcha cedido a ${G.clubs[o.cid].n}`,true); }
 else { me.loanFrom=null; if(o.fee&&from){ G.clubs[from].money+=o.fee; G.clubs[o.cid].money-=o.fee; E.record('fee',o.fee,`${p.n}: ${G.clubs[from].n} → ${G.clubs[o.cid].n}`); } E.joinClub(o.cid,o); E.news(`💰 ¡Fichaje! ${p.n} firma por ${G.clubs[o.cid].n}${o.fee?` por ${E.money(o.fee)}`:' como agente libre'}`,true); me.fol=Math.round(me.fol*1.08); }
 me.free=false; me.mor=clamp(me.mor+6,0,100);
};
E.askRenewal = function(){
 const me=G.me,p=E.myP(); if(!me.contract||me.loanFrom) return 'No puedes renovar estando cedido.';
 if(me.askedRenew===G.season+'-'+G.slot) return 'Ya lo pediste esta semana.';
 me.askedRenew=G.season+'-'+G.slot;
 if(me.trust>=55 && p.o>=me.contract.ovr+2){ const w=Math.round(E.wageFor(p.o,G.clubs[me.club].rep)*1.08/100)*100; me.contract={...me.contract,wage:Math.max(w,me.contract.wage),years:Math.max(me.contract.years,4),ovr:p.o}; E.news(`✍️ ${p.n} renueva su contrato`,true); return `¡Aceptado! Nuevo sueldo: ${E.money(me.contract.wage)}/sem por ${me.contract.years} temporadas.`; }
 me.mor=clamp(me.mor-3,0,100); return 'El club rechaza la petición. Necesitas más confianza del DT o mejorar tu media.';
};

// ---------- tienda ----------
const SHOP = [
 ['car1','🚗','Auto compacto',25000,1],['car2','🚙','SUV deportivo',90000,2],['car3','🏎️','Deportivo alemán',190000,3],['car4','🏁','Superdeportivo italiano',480000,5],['car5','💎','Hiperdeportivo',3200000,8],
 ['h1','🏢','Departamento en la ciudad',320000,2],['h2','🏡','Casa con jardín',1200000,4],['h3','🏰','Mansión',6500000,7],['h4','🏝️','Isla privada',42000000,12],
 ['w1','⌚','Reloj de lujo',55000,1],['y1','🛥️','Yate',9000000,8],['j1','✈️','Jet privado',28000000,10],['f1','🎗️','Fundación benéfica',2000000,9],
];
E.SHOP=SHOP;
E.buy = function(id){ const it=SHOP.find(s=>s[0]===id); const me=G.me; if(!it||me.owned.includes(id)) return 'Ya lo tienes.'; if(me.money<it[3]) return 'No tienes suficiente dinero.'; me.money-=it[3]; me.owned.push(id); me.mor=clamp(me.mor+it[4],0,100); me.fol=Math.round(me.fol*(1+it[4]/100)); return `¡Compraste: ${it[2]}!`; };

// ---------- fin de temporada ----------
E.endSeason = function(){
 const me=G.me, sum={season:G.season, lg:{}, cups:{}, conts:{}, awards:{}, mine:[]};
 for(const lid of E.allL()){ const lg=G.leagues[lid]; for(const p of (lg.pend||[])) simAI({k:'L',ref:lid,h:p.h,a:p.a,r:p.r,lbl:lg.n}); lg.pend=[]; }
 const CH={};
 // ligas
 for(const lid of E.allL()){
  const lg=G.leagues[lid]; const ord=E.sortTable(lg.table, lg); CH[lid]=ord[0];
  const champ=G.clubs[ord[0]]; champ.pal.push({s:G.season,n:lg.n});
  if(lg.tier===1){ E.news(`🏆 ${champ.n} campeón de ${lg.n} ${E.seasonLabel()}`, ord[0]===me.club, 'res'); champ.money+=E.inc(champ)*10;
   const h=G.hist.leagues[lid]||[]; let k=1; for(let i=h.length-1;i>=0&&h[i].ch===ord[0];i--) k++;
   if(k>=3){ E.news(`👑 ${champ.n} suma ${k} títulos seguidos en ${lg.n}: una era de dominio`, ord[0]===me.club, 'res'); E.event(`${champ.n}: ${k} ligas seguidas (${lg.n})`); }
   const t=lg.table[ord[0]]; E.record('pts', t.pts, `${champ.n} (${lg.n})`);
  } else E.news(`🥇 ${champ.n} gana la ${lg.n}`, ord[0]===me.club, 'res');
  const scorers = lg.clubs.flatMap(c=>G.clubs[c].sq).map(id=>G.players[id]).sort((a,b)=>b.s.lg-a.s.lg);
  const top=scorers[0];
  const rec={s:G.season,ch:ord[0],nd:ord[1],rd:ord[2],ts:top?[top.n,top.s.lg,top.c]:null};
  (G.hist.leagues[lid]=G.hist.leagues[lid]||[]).push(rec); sum.lg[lid]=rec;
  if(lg.tier===1 && top && top.s.lg>0) E.record('gs', top.s.lg, `${top.n} (${lg.n})`);
 }
 for(const id in G.players){ const p=G.players[id]; p.tg=(p.tg||0)+p.s.g; }
 for(const k in G.comps){ const c=G.comps[k]; if(!c) continue; if(c.type==='cup'){ (G.hist.cups[c.lg]=G.hist.cups[c.lg]||[]).push({s:G.season,w:c.winner,r:c.runner}); sum.cups[k]=c.winner; } else if(c.type==='cont'){ (G.hist.conts[k]=G.hist.conts[k]||[]).push({s:G.season,w:c.winner,r:c.runner}); sum.conts[k]=c.winner; } else if(c.type==='intl'){ G.hist.intl.push({s:G.season,n:c.n,w:c.winner,r:c.runner}); sum.tour={n:c.n,w:c.winner,r:c.runner}; } }
 // trofeos del usuario
 const myClub=me.club;
 if(myClub && !me.retired){
  const lg=G.leagues[G.clubs[myClub].lg]; if(lg && CH[lg.id]===myClub && me.s.ap>0) me.trophies.push({n:lg.n,s:G.season});
  for(const k in G.comps){ const c=G.comps[k]; if(c&&c.winner===myClub&&me.s.ap>0) me.trophies.push({n:c.n,s:G.season}); }
  const tc=G.comps.TOUR; if(tc && tc.winner==='NT_'+me.nat && me.s.caps>0) me.trophies.push({n:tc.n,s:G.season});
 }
 // premios
 const bonus = id => { const p=G.players[id]; let b=0; const c=p.c; if(!c) return 0; const club=G.clubs[c];
  if(club.lg && CH[club.lg]===c) b+=G.leagues[club.lg].tier===1?7:1;
  for(const k in CONT){ const cc=G.comps[k]; if(cc&&cc.winner===c) b+= k==='UCL'?15: k==='LIB'?10: 6; else if(cc&&cc.runner===c) b+= k==='UCL'?6:3; }
  const cup=club.lg&&G.comps['CUP_'+club.lg]; if(cup&&cup.winner===c) b+=2;
  const tc=G.comps.TOUR; if(tc&&tc.winner==='NT_'+p.nt) b+=9;
  const lgq = {ENG:1,ESP:1,ITA:0.97,GER:0.96,FRA:0.94,POR:0.9,NED:0.88,BRA:0.86,ARG:0.85,KSA:0.83,USA:0.8,MEX:0.82,CHI:0.78}[club.lg]||(G.leagues[club.lg].tier===2?0.6:0.75);
  return b*lgq - (1-lgq)*25; };
 const score = id => { const p=G.players[id]; let sc=p.o*1.2 + p.s.g*0.55 + p.s.a*0.3 + bonus(id);
  if(p.me){ const avg=me.s.ap?me.s.rs/me.s.ap:6; sc += (avg-6.9)*9 + (me.s.ap<15?-30:0); } else if(p.s.ap<15) sc-=30; return sc; };
 const all = Object.keys(G.players).map(Number).filter(id=>G.players[id].c && G.clubs[G.players[id].c].lg);
 const ranked = all.map(id=>[id,score(id)]).sort((a,b)=>b[1]-a[1]);
 sum.awards.bdo = ranked.slice(0,10).map(r=>r[0]);
 sum.awards.gb = ranked.filter(r=>G.players[r[0]].a<=21).slice(0,3).map(r=>r[0]);
 const gs = all.map(id=>[id, G.players[id].s.lg*(GBCOEF[G.clubs[G.players[id].c].lg]||1)]).sort((a,b)=>b[1]-a[1]);
 sum.awards.boot = gs.slice(0,3).map(r=>r[0]);
 const gks = ranked.filter(r=>G.players[r[0]].p==='POR'); sum.awards.gk = gks[0]?gks[0][0]:null;
 sum.awards.lgMvp={}; for(const lid of G.lgOrder){ const r=ranked.find(x=>G.clubs[G.players[x[0]].c].lg===lid); if(r) sum.awards.lgMvp[lid]=r[0]; }
 const myId=me.pid; const pos=myId==null?-1:sum.awards.bdo.indexOf(myId);
 if(myId!=null){
 if(pos===0) me.awards.push({n:'Balón de Oro',s:G.season}); else if(pos>0) me.awards.push({n:`Balón de Oro (${pos+1}º)`,s:G.season,minor:1});
 if(sum.awards.gb[0]===myId) me.awards.push({n:'Golden Boy',s:G.season});
 if(sum.awards.boot[0]===myId) me.awards.push({n:'Bota de Oro',s:G.season});
 if(sum.awards.gk===myId) me.awards.push({n:'Mejor portero del año',s:G.season});
 for(const lid in sum.awards.lgMvp) if(sum.awards.lgMvp[lid]===myId) me.awards.push({n:'MVP de '+G.leagues[lid].n,s:G.season});
 for(const lid in sum.lg){ const t=sum.lg[lid].ts; if(t&&t[0]===E.myP().n&&t[2]===me.club&&t[1]>0) me.awards.push({n:'Pichichi / Goleador de '+G.leagues[lid].n,s:G.season}); }
 }
 G.hist.awards.push({s:G.season,bdo:sum.awards.bdo.slice(0,3).map(id=>[G.players[id].n,G.players[id].c]),boot:sum.awards.boot[0]?[G.players[sum.awards.boot[0]].n,G.players[sum.awards.boot[0]].s.lg]:null,gb:sum.awards.gb[0]?G.players[sum.awards.gb[0]].n:null});
 sum.ballonNames = sum.awards.bdo.map(id=>({n:G.players[id].n,c:G.players[id].c,o:G.players[id].o,g:G.players[id].me?me.s.g:G.players[id].s.g,me:!!G.players[id].me}));
 // temporada del usuario
 if(!me.retired){
  const p=E.myP(); const lgId = me.club?G.clubs[me.club].lg:null;
  const posT = lgId? E.sortTable(G.leagues[lgId].table, G.leagues[lgId]).indexOf(me.club)+1 : null;
  me.seasons.push({s:G.season, club:me.club, lgn:lgId?G.leagues[lgId].n:'', loan:!!me.loanFrom, ap:me.s.ap, st:me.s.st, g:me.s.g, a:me.s.a, avg:me.s.ap?Math.round(me.s.rs/me.s.ap*100)/100:0, o:p.o, motm:me.s.motm, caps:me.s.caps, ig:me.s.ig, pos:posT, val:E.value(p.o,p.a,me.pot)});
  sum.mine = me.seasons[me.seasons.length-1];
 }
 G.qual = E.qualFromTables();
 G.lastSummary = sum;
 return sum;
};
E.newSeason = function(){
 const me=G.me;
 for(const c of Object.values(G.clubs)) c.rep0=c.rep;
 // ascensos y descensos (con las tablas finales)
 const swaps=[];
 for(const lid of G.lgOrder){ const top=G.leagues[lid]; if(!top.child||!top.rel) continue; const sec=G.leagues[top.child];
  const down=E.sortTable(top.table,top).slice(-top.rel); const up=E.sortTable(sec.table,sec).filter(c=>!G.clubs[c].n.startsWith('Jong ')&&!/ B$/.test(G.clubs[c].n)).slice(0,top.rel);
  swaps.push([top,sec,down,up]); }
 // evolución de la IA
 const retired=[];
 for(const id in G.players){ const p=G.players[id]; if(p.me) continue;
  p.a++;
  let d = p.a<=29 ? Math.min((p.pt-p.o)*ageRate(p.a)*1.25, ageCap(p.a)) : ageDecline(p.a);
  d += rf(-1.2,1.2); p.o = clamp(Math.round(p.o+d), 40, 95); if(p.o>p.pt) p.pt=p.o;
  const rp = p.a>=38?0.85: p.a>=36?0.45: p.a>=35?0.25: p.a>=34&&p.o<74?0.2: (!p.rl&&p.a>=33)?0.3:0;
  if(R()<rp) retired.push(+id);
 }
 for(const id of retired){ const p=G.players[id]; if((p.tg||0)>=100) (G.hist.legends=G.hist.legends||[]).push({n:p.n,tg:p.tg,nt:p.nt,c:p.c,s:G.season}); if(p.rl&&p.o>=80){ E.news(`👋 ${p.n} anuncia su retiro del fútbol profesional`,false,'gen'); if(p.o>=86) E.event(`Se retira ${p.n}`); } const c=G.clubs[p.c]; if(c) c.sq=c.sq.filter(x=>x!==id); delete G.players[id]; }
 // traspasos de la IA (equilibrio)
 const clubsL=Object.values(G.clubs).filter(c=>c.lg);
 const movers = Object.values(G.players).filter(p=>!p.me && p.c && G.clubs[p.c] && !E.isUser(p.c) && p.a<=31 && p.o-G.clubs[p.c].rep>=6 && R()<0.4);
 for(const p of movers.slice(0,120)){
  const dest = clubsL.filter(c=>c.id!==p.c && !E.isUser(c.id) && Math.abs(c.rep-p.o)<=3 && c.sq.length<30);
  if(!dest.length) continue; const d=pick(dest); const from=G.clubs[p.c];
  from.sq=from.sq.filter(x=>x!==p.id); d.sq.push(p.id); if(p.rl&&p.o>=80) E.news(`🔁 ${p.n} deja ${from.n} y ficha por ${d.n}`);
  p.c=d.id;
 }
 for(const c of Object.values(G.clubs)){
  while(c.sq.length>(E.isUser(c.id)?36:30)){ const w=c.sq.filter(id=>!G.players[id].me).sort((a,b)=>G.players[a].o-G.players[b].o)[0]; c.sq=c.sq.filter(x=>x!==w); delete G.players[w]; }
  fillSquad(c,{G:3,D:8,M:7,A:6},true);
  if(c.lg){ const t=G.leagues[c.lg].table; const ord=E.sortTable(t); const pos=ord.indexOf(c.id); const n=ord.length;
   const xi=buildXI(c.id).str; c.rep = clamp(Math.round(c.rep + clamp((xi+3-c.rep)*0.25 + (n/2-pos)/n*2, -3, 3) + (c.boom>0?2:0)), 45, 95); }
  if(c.boom>0) c.boom--;
  c.sec = clamp(c.sec+12, 25, 85);
 }
 for(const id in G.players){ const p=G.players[id]; p.s={ap:0,g:0,a:0,lg:0,cg:0}; }
 // usuario
 if(!me.retired){
  const p=E.myP(); p.a++;
  E.seasonMoves();
  if(me.contract){ me.contract.years--; if(me.contract.years<=0){ me.free=true; E.news(`📄 Termina tu contrato con ${G.clubs[me.club].n}. Eres agente libre.`,true); } }
  E.resetMySeason(); me.fit=100; me.inj=0; me.form=[]; me.transferReq=false;
 }
 // aplicar ascensos y descensos
 for(const [top,sec,down,up] of swaps){
  top.clubs=top.clubs.filter(c=>!down.includes(c)).concat(up); sec.clubs=sec.clubs.filter(c=>!up.includes(c)).concat(down);
  for(const c of down){ const cl=G.clubs[c]; cl.lg=sec.id; cl.rep=Math.max(45,cl.rep-3); E.news(`⬇️ ${cl.n} desciende a ${sec.n}`, c===me.club, 'res'); if(cl.rep>=74) E.event(`Descenso histórico de ${cl.n}`); }
  for(const c of up){ const cl=G.clubs[c]; cl.lg=top.id; cl.rep=Math.min(95,cl.rep+2); E.news(`⬆️ ${cl.n} asciende a ${top.n}`, c===me.club, 'res'); fillSquad(cl,{G:3,D:8,M:7,A:6},true); }
 }
 // nuevos dueños millonarios
 const cand=Object.values(G.clubs).filter(c=>c.lg&&c.rep>=52&&c.rep<=76&&!c.boom);
 for(let i=0;i<ri(1,2);i++){ const c=pick(cand); if(!c) break; c.boom=4; c.crisis=0; c.money+=Math.round(rf(1.5e8,4e8)); E.news(`🤑 Un fondo de inversión compra ${c.n}: ${E.money(c.money)} para fichar. ¿Nace un nuevo grande?`, c.id===me.club, 'club'); E.event(`Nuevos dueños millonarios en ${c.n}`); }
 // destituciones de verano
 for(const c of Object.values(G.clubs)){ if(c.lg && c.sec<30 && R()<0.6){ const old=c.mgr.n; c.mgr=genMgr(c.ct); c.sec=60; E.news(`🔄 ${c.n} cambia de entrenador: sale ${old}, llega ${c.mgr.n}`, c.id===me.club, 'club'); if(c.id===me.club){ me.trust=45; } } }
 for(const p of Object.values(G.players)) if(p.inj) p.inj=0; G.injList=[];
 E.aiContracts();
 G.season++; E.setupSeason();
};
E.retire = function(){ const me=G.me; me.retired=true; const c=G.clubs[me.club]; if(c) c.sq=c.sq.filter(x=>x!==me.pid); E.myP().c=null; };

// ---------- utilidades para la interfaz ----------
E.topScorers = (lid,n=10) => G.leagues[lid].clubs.flatMap(c=>G.clubs[c].sq).map(id=>G.players[id]).filter(p=>p.s.lg>0).sort((a,b)=>b.s.lg-a.s.lg||b.s.a-a.s.a).slice(0,n);
E.myNextMatches = function(n=6){
 const out=[]; const me=G.me; if(!me.club) return out;
 for(let i=G.slot;i<G.tl.length&&out.length<n;i++){
  const s=G.tl[i];
  if(s.t==='L'){ const lg=G.leagues[G.clubs[me.club].lg]; const r=E.lgRound(lg,s.n); if(r<0) continue; const f=lg.fix[r].find(x=>x[0]===me.club||x[1]===me.club); if(f) out.push({sl:i,h:f[0],a:f[1],l:lg.n+' J'+(r+1)}); }
  else if(s.t==='CG'){ for(const k in CONT){ const c=G.comps[k]; if(!c||!c.g) continue; c.g.list.forEach(grp=>{ const ix=grp.indexOf(me.club); if(ix<0||!c.g.sched[s.md]) return; const pr=c.g.sched[s.md].find(([x,y])=>x===ix||y===ix); if(pr) out.push({sl:i,h:grp[pr[0]],a:grp[pr[1]],l:c.n}); }); } }
 }
 return out;
};
E.save = () => JSON.stringify(G);
E.load = s => { G = JSON.parse(s); return G; };
if(typeof module!=='undefined') module.exports = {E, get G(){return G;}};
