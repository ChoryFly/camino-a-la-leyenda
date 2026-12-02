// ===================== MOTOR DE PARTIDO POR POSESIONES =====================
// Cada partido es una secuencia de posesiones. Cada posesión avanza por zonas
// (salida → medio → último tercio) y puede terminar en pérdida, falta, balón parado
// o remate. Cada remate tiene su calidad (xG), y el portero y el rematador deciden
// si es gol. Los estilos de juego, la presión, la línea defensiva, el juego aéreo,
// el cansancio y los errores cambian las probabilidades de cada paso.
(function(){
const ATT=['fin','cab','pas','vis','reg','vel','def','pos','fis','com','por'];
// perfil de cada posición: diferencia de cada atributo respecto a la media del jugador
const AOFF={
 POR:{fin:-60,cab:-22,pas:-16,vis:-40,reg:-45,vel:-28,def:-40,pos:-30,fis:-12,com:-3,por:0},
 DFC:{fin:-26,cab:3,pas:-10,vis:-22,reg:-24,vel:-8,def:2,pos:1,fis:1,com:-5,por:-55},
 LD:{fin:-22,cab:-12,pas:-5,vis:-13,reg:-9,vel:3,def:-3,pos:-5,fis:-5,com:-7,por:-55},
 LI:{fin:-22,cab:-12,pas:-5,vis:-13,reg:-9,vel:3,def:-3,pos:-5,fis:-5,com:-7,por:-55},
 MCD:{fin:-18,cab:-7,pas:-3,vis:-8,reg:-11,vel:-9,def:-2,pos:0,fis:-1,com:-2,por:-55},
 MC:{fin:-11,cab:-11,pas:1,vis:-2,reg:-5,vel:-7,def:-10,pos:-8,fis:-5,com:0,por:-55},
 MCO:{fin:-5,cab:-15,pas:0,vis:2,reg:1,vel:-5,def:-24,pos:-18,fis:-10,com:0,por:-55},
 ED:{fin:-6,cab:-15,pas:-5,vis:-4,reg:2,vel:4,def:-25,pos:-20,fis:-8,com:-5,por:-55},
 EI:{fin:-6,cab:-15,pas:-5,vis:-4,reg:2,vel:4,def:-25,pos:-20,fis:-8,com:-5,por:-55},
 DC:{fin:2,cab:-3,pas:-11,vis:-11,reg:-5,vel:-3,def:-31,pos:-24,fis:-1,com:-2,por:-55}};
// peso de cada posición en cada fase del juego
const LW={
 bld:{POR:.3,DFC:1,LD:.8,LI:.8,MCD:1.2,MC:1,MCO:.4},
 prg:{LD:.4,LI:.4,MCD:.6,MC:1,MCO:1.1,ED:1,EI:1,DC:.4},
 crt:{LD:.3,LI:.3,MC:.6,MCO:1.2,ED:1,EI:1,DC:.7},
 dfn:{POR:.2,DFC:1.3,LD:.9,LI:.9,MCD:.8,MC:.3},
 blk:{DFC:.3,LD:.4,LI:.4,MCD:1.2,MC:1,MCO:.4,ED:.3,EI:.3},
 prs:{MCD:.5,MC:.8,MCO:.9,ED:1,EI:1,DC:1},
 air:{DFC:1.2,LD:.4,LI:.4,MCD:.6,MC:.4,DC:1.1},
 spd:{DFC:1,LD:1,LI:1},
 wid:{LD:.8,LI:.8,ED:1.2,EI:1.2,MC:.2}};
const MET={bld:a=>a.pas*.6+a.com*.4, prg:a=>a.pas*.4+a.vis*.3+a.reg*.3, crt:a=>a.vis*.45+a.pas*.25+a.reg*.3, dfn:a=>a.def*.5+a.pos*.35+a.fis*.15,
 blk:a=>a.def*.4+a.pos*.4+a.fis*.2, prs:a=>a.vel*.4+a.fis*.4+a.def*.2, air:a=>a.cab, spd:a=>a.vel, wid:a=>a.pas*.5+a.vel*.3+a.reg*.2};
// estilos de juego
const PLAY={
 equilibrado:['Equilibrado','Ni muy directo ni muy elaborado.',{dir:.22,wid:.5,line:.5,ctr:.45,pat:1,risk:.5}],
 posesion:['Posesión','Salida corta, pases y paciencia. Más control, menos contragolpes.',{dir:.07,wid:.45,line:.65,ctr:.25,pat:1.55,risk:.35}],
 contra:['Contraataque','Cede el balón y sale rápido al espacio cuando lo recupera.',{dir:.4,wid:.45,line:.3,ctr:.85,pat:.7,risk:.55}],
 directo:['Juego directo','Balones largos a los delanteros y segundas jugadas.',{dir:.72,wid:.55,line:.5,ctr:.55,pat:.65,risk:.6}],
 bandas:['Por las bandas','Abre la cancha y busca centros al área.',{dir:.25,wid:.9,line:.5,ctr:.45,pat:1.05,risk:.5}],
 bloque:['Bloque bajo','Línea defensiva baja y compacta. Concede pocos espacios, pero ataca con poca gente.',{dir:.35,wid:.45,line:.15,ctr:.55,pat:.8,risk:.3}]};
const PRESSI={baja:.2,media:.6,alta:1.1};
const MENT={def:{att:-.35,exp:.7,dfn:1.6},eq:{att:0,exp:1,dfn:0},of:{att:.3,exp:1.2,dfn:-.8},all:{att:.6,exp:1.45,dfn:-2.2}};
const K=55; // puntos de diferencia por unidad logística
const lg=x=>1/(1+Math.exp(-x));
const XGL=x=>x>=.3?'ocasión clarísima':x>=.13?'buena ocasión':'';

function strHash(s){ let h=2166136261; for(let i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0)%1000/1000; }
// estilo de los clubes que no maneja el usuario
E.aiTac = function(cid){
 if(E.isUser&&E.isUser(cid)&&G.mgr){ const t=G.mgr.tac; return {play:t.play||'equilibrado',press:t.press,ment:t.style}; }
 const c=G.clubs[cid]; if(!c) return {play:'equilibrado',press:'media',ment:'eq'};
 const lgc=c.lg&&G.leagues[c.lg]; const avg=lgc?lgc.clubs.reduce((s,id)=>s+(G.clubs[id]?G.clubs[id].rep:c.rep),0)/lgc.clubs.length:c.rep;
 const rel=c.rep-avg, h=strHash(cid), h2=strHash(cid+'p');
 let play; if(rel>=6) play=h<.6?'posesion':h<.8?'equilibrado':'bandas'; else if(rel<=-6) play=h<.4?'bloque':h<.75?'contra':'directo';
 else play=['equilibrado','equilibrado','contra','directo','bandas','posesion'][Math.floor(h*6)];
 const press=rel>=6?(h2<.6?'alta':'media'):rel<=-6?(h2<.5?'baja':'media'):(h2<.25?'alta':h2<.75?'media':'baja');
 return {play,press,ment:'eq'};
};
E.PLAY=PLAY;
// atributos visibles de un jugador (los mismos que usa el motor)
E.attrsOf=function(p){ const a=attrs(p,p.p,p.o); const r={}; for(const k in a) r[k]=Math.round(clamp(a[k],15,99)); return r; };
E.cardStats=function(p){ const a=E.attrsOf(p); const c=v=>Math.round(clamp(v,20,99));
 if(p.p==='POR') return [['EST',c(a.por+2)],['PAR',c(a.por)],['SAQ',c(a.pas+8)],['REF',c(a.por+3)],['VEL',c(a.vel+5)],['COL',c(a.por-2)]];
 return [['RIT',c(a.vel)],['TIR',c(a.fin*.8+a.com*.2)],['PAS',c(a.pas*.6+a.vis*.4)],['REG',c(a.reg*.7+a.com*.3)],['DEF',c(a.def*.6+a.pos*.4)],['FÍS',c(a.fis*.7+a.cab*.3)]]; };
// atributos 1–20 estilo mánager
E.fmAttrs=function(p){ const a=E.attrsOf(p), t=E.traits(p); const v=x=>Math.round(clamp((x-18)/3.9,1,20)); const tv=x=>Math.round(clamp(x/5,1,20));
 const tec=p.p==='POR'?[['Estirada',a.por+2],['Reflejos',a.por+3],['Mano a mano',a.por],['Juego aéreo',a.por-3+a.cab*.1],['Saque',a.pas+8],['Juego con el pie',a.pas+4]]
  :[['Definición',a.fin],['Remate de cabeza',a.cab],['Pase',a.pas],['Regate',a.reg],['Entradas',a.def],['Marcaje',a.def*.5+a.pos*.5],['Centros',a.pas*.6+a.vel*.4],['Técnica',a.reg*.5+a.pas*.5]];
 return {Técnicos:tec.map(([k,x])=>[k,v(x)]),
  Mentales:[['Visión',v(a.vis)],['Compostura',v(a.com)],['Colocación',v(a.pos)],['Liderazgo',tv(t.lid)],['Determinación',tv(t.pro*.6+t.amb*.4)],['Agresividad',tv(t.tmp)],['Trabajo en equipo',tv(t.loy*.5+t.pro*.5)]],
  Físicos:[['Velocidad',v(a.vel)],['Aceleración',v(a.vel+2)],['Fuerza',v(a.fis)],['Resistencia',v(a.fis+3)],['Salto',v(a.cab+2)],['Agilidad',v(a.reg*.5+a.vel*.5)]]}; };


// ---------- construcción de un equipo ----------
function attrs(p,pos,base){ const o=AOFF[p.p]||AOFF.MC, a={}; ATT.forEach((k,i)=>{ a[k]=base+o[k]+(E.tr(p,300+i)-50)/7; }); if(p.p!=='POR'&&pos==='POR') a.por=base-30; return a; }
function mkSide(o){
 // o: {cid, name, ids:[...], pos:[...], tac:{play,press,ment}, base(id,pos), cond:{}, coh, bonus, pk,fk,ck}
 const S={cid:o.cid,name:o.name,tac:o.tac,pl:[],bonus:o.bonus||0,coh:o.coh||0,pk:o.pk,fk:o.fk,ck:o.ck,user:!!o.user,red:0};
 o.ids.forEach((id,i)=>{ if(id==null) return; const p=G.players[id]; const pos=o.pos[i]||p.p; S.pl.push({id,pos,b:o.base(id,pos)}); });
 S.W0={}; for(const k in LW){ S.W0[k]=0; S.pl.forEach(x=>S.W0[k]+=LW[k][x.pos]||0); if(S.W0[k]<0.5) S.W0[k]=0.5; }
 S.cond=o.cond||{}; refresh(S); return S;
}
function refresh(S){
 for(const x of S.pl){ const c=S.cond[x.id]??100; x.a=attrs(G.players[x.id],x.pos,x.b-Math.max(0,88-c)*0.1); x.a.vel-=Math.max(0,72-c)*0.15; x.a.fis-=Math.max(0,72-c)*0.15; }
 const ag={}; for(const k in LW){ let s=0,w=0; for(const x of S.pl){ const wk=LW[k][x.pos]||0; if(wk){ s+=MET[k](x.a)*wk; w+=wk; } }
  ag[k]=(w?s/w:45)+(w/S.W0[k]-1)*25+S.bonus+(['bld','prg','crt','blk','dfn'].includes(k)?S.coh:0); }
 const gk=S.pl.find(x=>x.pos==='POR'); ag.gk=gk?gk.a.por+S.bonus*.5:30; ag.gkp=gk?gk.a.pas:40; ag.com=S.pl.reduce((s,x)=>s+x.a.com,0)/Math.max(1,S.pl.length);
 S.ag=ag; S.P=PLAY[S.tac.play]?PLAY[S.tac.play][2]:PLAY.equilibrado[2]; S.pi=PRESSI[S.tac.press]??.6; S.M=MENT[S.tac.ment]||MENT.eq;
}
function pickPl(S,wf,excl){ let t=0; const ws=S.pl.map(x=>{ const w=(excl&&excl===x.id)?0:Math.max(0,wf(x)); t+=w; return w; }); if(t<=0) return S.pl[0]; let r=R()*t; for(let i=0;i<ws.length;i++){ r-=ws[i]; if(r<=0) return S.pl[i]; } return S.pl[S.pl.length-1]; }
const P2=v=>Math.pow(Math.max(20,v)/70,4);
const byId=(S,id)=>S.pl.find(x=>x.id===id);

// ---------- estado del partido ----------
function newState(S0,S1,opt){
 const mk=()=>({poss:0,sh:0,sot:0,xg:0,big:0,cor:0,fk:0,fou:0,yc:0,rc:0,off:0,sav:0,tk:0,aer:0,aerT:0,pa:0,pc:0,err:0,cnt:0,prs:0});
 return {flip:!!opt.flip,S:[S0,S1],t:0,g:[0,0],st:[mk(),mk()],ev:[],ball:{s:R()<.5?0:1,z:0,type:'ko'},narr:!!opt.narr,derby:!!opt.derby,pp:{},sc:[[],[]],cards:{},reds:[],ps:{},shots:[],tr:[],pd:0};
}
function ps(st,id){ return st.ps[id]||(st.ps[id]={sh:0,sot:0,g:0,a:0,kp:0,tk:0,aer:0,drb:0,err:0,sav:0,fou:0,xg:0}); }
function say(st,s,k,t,ex){ if(st.narr) st.ev.push(Object.assign({m:Math.min(90,Math.floor(st.t/60)+1),s,k,t},ex||{})); }
const nm=id=>{ const p=G.players[id]; return p?p.n:'?'; };

// faltas y tarjetas
function foul(st,d,x,tactical){
 const D=st.S[d]; st.st[d].fou++; ps(st,x.id).fou++;
 const tmp=E.traits(G.players[x.id]).tmp; const yc=st.cards[x.id]||0;
 let py=(0.12+tmp/800)*(st.derby?1.3:1)*(yc?0.5:1); if(tactical) py=0.55;
 if(R()<py){ st.cards[x.id]=yc+1; st.st[d].yc++;
  if(yc+1>=2){ sendOff(st,d,x,'doble amarilla'); return 'red'; }
  say(st,d,'yc',`🟨 Amarilla para ${nm(x.id)} (${D.name})${tactical?' por cortar el contragolpe':''}.`,{id:x.id}); return 'yc'; }
 return 'f';
}
function sendOff(st,d,x,why){ const D=st.S[d]; st.st[d].rc++; st.reds.push(x.id); D.pl=D.pl.filter(y=>y.id!==x.id); D.red++; refresh(D);
 say(st,d,'red',`🟥 ¡Expulsado ${nm(x.id)} (${D.name}) por ${why}! ${D.name} se queda con ${D.pl.length}.`,{id:x.id}); }

// ---------- remate ----------
const SPOT={one:[[6,14],[35,65]],head:[[4,13],[33,67]],open:[[8,17],[28,72]],reb:[[3,9],[38,62]],err:[[6,14],[32,68]],long:[[19,30],[22,78]],pen:[[11,11],[50,50]],fkd:[[17,26],[25,75]]};
function trk(st,s,z,k,ex){ if(st.narr) st.tr.push(Object.assign({t:st.t+st.pd,s,z,k},ex||{})); }
function logShot(st,a,shooter,xg,kind,res){ const sp=SPOT[kind]||SPOT.open; st.shots.push({s:a,m:Math.min(90,Math.floor(st.t/60)+1),xg:Math.round(xg*100)/100,k:kind,r:res,id:shooter.id,
 d:Math.round(sp[0][0]+R()*(sp[0][1]-sp[0][0])),w:Math.round(sp[1][0]+R()*(sp[1][1]-sp[1][0]))}); const L=st.shots[st.shots.length-1]; st.pd+=4; trk(st,a,3,'shot',{r:res,d:L.d,w:L.w,id:shooter.id}); }
function shoot(st,a,shooter,xg,kind,creator,txt){
 const A=st.S[a], b=1-a, B=st.S[b], sA=st.st[a], sB=st.st[b];
 if(!shooter) return 'lost';
 if(kind!=='pen') xg*=0.8; xg=clamp(xg,0.01,0.85); const fin=kind==='head'?shooter.a.cab*.55+shooter.a.fin*.45:shooter.a.fin;
 // bloqueo
 if(!['pen','one','reb','err','fkd'].includes(kind) && R()<0.2*Math.exp((B.ag.dfn-fin)/40)){
  const bl=pickPl(B,x=>LW.dfn[x.pos]||0.1); sA.sh++; sA.xg+=xg*0.5; ps(st,shooter.id).sh++; ps(st,bl.id).tk++; sB.tk++;
  say(st,a,'block',`${txt}: ${nm(bl.id)} bloquea el remate.`,{xg}); logShot(st,a,shooter,xg*0.5,kind,'block');
  return R()<0.3?'corner':'lost'; }
 const gk=B.pl.find(x=>x.pos==='POR');
 const pg=clamp(xg*Math.exp((fin-B.ag.gk)/70),0.005,0.93); const pon=clamp(0.3+xg*0.85+(fin-70)/160,pg+0.05,0.97);
 sA.sh++; sA.xg+=xg; if(xg>=0.3) sA.big++; const p1=ps(st,shooter.id); p1.sh++; p1.xg+=xg;
 if(creator) ps(st,creator.id).kp++;
 const r=R(); const lbl=XGL(xg);
 if(r<pg){ st.g[a]++; sA.sot++; p1.sot++; p1.g++; if(creator&&creator.id!==shooter.id) ps(st,creator.id).a++;
  st.sc[a].push([shooter.id,creator&&creator.id!==shooter.id?creator.id:null,Math.min(90,Math.floor(st.t/60)+1)]);
  if(gk) ps(st,gk.id).ga=(ps(st,gk.id).ga||0)+1; logShot(st,a,shooter,xg,kind,'goal');
  say(st,a,'goal',`⚽ ¡GOL de ${A.name}! ${txt}${creator&&creator.id!==shooter.id&&!['pen','fkd'].includes(kind)?` (asist. ${nm(creator.id)})`:''}. ${st.flip?st.g[1]+'-'+st.g[0]:st.g[0]+'-'+st.g[1]}`,{id:shooter.id,as:creator&&creator.id,xg});
  return 'goal'; }
 if(r<pon){ logShot(st,a,shooter,xg,kind,'save'); sA.sot++; p1.sot++; sB.sav++; if(gk){ ps(st,gk.id).sav++; ps(st,gk.id).svx=(ps(st,gk.id).svx||0)+xg; }
  say(st,a,'save',`🧤 ${txt}${lbl?' ('+lbl+')':''}: ataja ${gk?nm(gk.id):'el portero'}.`,{xg});
  if(R()<0.12&&!['pen','reb'].includes(kind)){ const rb=pickPl(A,x=>GOALW[x.pos]*P2(x.a.fin),shooter.id); return shoot(st,a,rb,0.18,'reb',null,`${nm(rb.id)} toma el rechace`); }
  return R()<0.2?'corner':'held'; }
 const post=R()<0.08; logShot(st,a,shooter,xg,kind,post?'post':'miss'); say(st,a,post?'post':'miss',`${post?'💥':'↗️'} ${txt}${lbl?' ('+lbl+')':''}: ${post?'¡el balón da en el poste!':'se va afuera.'}`,{xg});
 return 'out';
}

// ---------- balón parado ----------
function setPiece(st,a,kind){ // kind: corner | fk | pen
 const A=st.S[a], b=1-a, B=st.S[b]; const sA=st.st[a];
 if(kind==='pen'){ trk(st,a,2,'pen'); const tk=(A.pk&&byId(A,A.pk))||pickPl(A,x=>P2(x.a.fin)*P2(x.a.com)); say(st,a,'pen',`❗ ¡Penal para ${A.name}!`); return shoot(st,a,tk,0.76,'pen',null,`${nm(tk.id)} lanza el penal`); }
 const tk=(kind==='fk'?(A.fk&&byId(A,A.fk)):(A.ck&&byId(A,A.ck)))||pickPl(A,x=>P2(x.a.pas)*(x.pos==='POR'?0:1));
 if(kind==='fk'&&R()<0.4){ sA.fk++; return shoot(st,a,tk,0.05+(tk.a.fin+tk.a.pas-140)/700,'fkd',null,`${nm(tk.id)} saca el tiro libre directo`); }
 if(kind==='corner') sA.cor++; else sA.fk++; trk(st,a,2,kind==='corner'?'cor':'fk');
 // centro al área: duelo aéreo
 if(B.ag.gk>66&&R()<0.06*(B.ag.gk-60)/15){ return 'held'; }
 const hd=pickPl(A,x=>Math.pow(Math.max(20,x.a.cab)/70,6)*(x.pos==='POR'?0:1)*(x.id===tk.id?0:1));
 const dd=pickPl(B,x=>(LW.air[x.pos]||0.15)*P2(x.a.cab)); sA.aerT++; st.st[b].aerT++;
 if(R()<lg((hd.a.cab-dd.a.cab)/9-0.25)){ sA.aer++; ps(st,hd.id).aer++;
  if(R()<0.62) return shoot(st,a,hd,0.06*Math.exp((hd.a.cab-B.ag.air)/40),'head',tk,`${kind==='corner'?'Córner':'Tiro libre'} de ${nm(tk.id)} y cabezazo de ${nm(hd.id)}`);
  return 'lost'; }
 st.st[b].aer++; ps(st,dd.id).aer++;
 if(R()<0.15){ const ls=pickPl(A,x=>(x.pos==='MC'||x.pos==='MCO'||x.pos==='MCD')?P2(x.a.fin):0.1); return shoot(st,a,ls,0.035,'long',null,`Segunda jugada y ${nm(ls.id)} remata de lejos`); }
 return 'lost';
}

// ---------- una posesión ----------
function possession(st){
 const a=st.ball.s, b=1-a, A=st.S[a], B=st.S[b], sA=st.st[a], sB=st.st[b];
 let z=st.ball.z, type=st.ball.type; let dur=0; const P=A.P, PB=B.P;
 const pace=P.pat; let res=null, next={s:b,z:0,type:'n'};
 const counter=type==='counter'||type==='press';
 if(counter) sA.cnt++; st.pd=0; trk(st,a,z,counter?'ctr':'start');
 const lost=(zz,tt)=>{ next={s:b,z:zz,type:tt||'n'}; };
 const tackle=(zone)=>{ const w=zone===2?'dfn':zone===1?'blk':'prs'; const x=pickPl(B,y=>(LW[w][y.pos]||0.05)*P2(MET[w](y.a))); if(R()<0.45) ps(st,x.id).tk++; sB.tk++; return x; };
 const tryFoul=(zone,mult)=>{ if(R()<(zone===0?0.09*(0.4+B.pi):zone===1?0.2:0.15)*(mult||1)*(st.derby?1.2:1)){ const x=tackle(zone); const r=foul(st,b,x,counter&&zone>=1&&R()<0.35); return r; } return null; };
 const sAdj=A.M.att, dB=B.M.dfn;
 // salida
 if(z===0){
  if(R()<P.dir+(B.pi>1?0.08:0)){ dur+=8; sA.pa+=2; const w=lg((A.ag.air-B.ag.air)/K+(A.tac.play==='directo'?0.4:0)-0.1)*0.85;
   sA.aerT++; sB.aerT++; if(R()<w){ sA.aer++; sA.pc+=2; z=((B.P.line>0.6||B.pi>=1)&&R()<0.45)?2:1; } else { sB.aer++; lost(1); return fin(); } }
  else { const pas=Math.round(4*pace); dur+=13*pace; sA.pa+=pas;
   const pe=0.002+0.004*B.pi+Math.max(0,68-A.ag.com)/1400+(P.risk>0.5?0.002:0);
   if(R()<pe){ const ex=pickPl(A,x=>(LW.bld[x.pos]||0)*Math.max(0.2,(100-x.a.com)/30)); ps(st,ex.id).err++; sA.err++;
    say(st,a,'err',`😱 Error en la salida de ${A.name}: ${nm(ex.id)} pierde el balón en zona peligrosa.`);
    const sh=pickPl(B,x=>GOALW[x.pos]*P2(x.a.fin)); res=shoot(st,b,sh,0.3,'err',null,`${nm(sh.id)} aprovecha el regalo`); afterShot(st,b,res); return dur+20; }
   const ok=lg(1.7+(A.ag.bld-B.ag.prs)/K-B.pi*0.9+(A.tac.play==='posesion'?0.3:0)+(A.ag.gkp-60)/120);
   if(R()<ok){ sA.pc+=pas; z=1; if(B.pi>=1) type='broke'; }
   else { sA.pc+=pas-1; const x=tackle(0); const f=tryFoul(0,1.6); if(f){ dur+=15; z=1; }
    else { if(B.pi>=1&&R()<0.4){ sB.prs++; lost(2,'press'); if(st.narr&&R()<0.5) say(st,b,'info',`🏃 Presión alta de ${B.name}: ${nm(x.id)} roba arriba.`); } else lost(1); return fin(); } } }
 }
 // medio campo
 if(z===1){ st.pd=dur; trk(st,a,1,'m'); const pas=Math.round(3*pace); dur+=9*pace; sA.pa+=pas;
  const ok=lg(0.1+(A.ag.prg-B.ag.blk-dB)/K+sAdj*0.4-(B.tac.play==='bloque'?0.2:0)-(A.tac.play==='bloque'&&!counter?0.3:0)+(counter?1.1:0)+(type==='broke'?0.45:0));
  if(R()<ok){ sA.pc+=pas; z=2; }
  else { sA.pc+=pas-1; const f=tryFoul(1); if(f){ dur+=15; }
   else { tackle(1); const pc=(0.04+0.2*PB.ctr)*(0.55+P.line*0.8)*A.M.exp; if(R()<pc) lost(1,'counter'); else lost(R()<0.5?0:1); return fin(); } }
 }
 if(z===1){ // falta en medio campo: una segunda oportunidad
  const ok=lg(0.2+(A.ag.prg-B.ag.blk-dB)/K+sAdj*0.4); dur+=8; if(R()<ok) z=2; else { tackle(1); lost(0); return fin(); } }
 // último tercio
 if(z===2){ st.pd=dur; trk(st,a,2,'m'); dur+=7; sA.pa+=2;
  const f=R()<0.07*(st.derby?1.2:1);
  if(f){ const x=tackle(2); const inBox=R()<0.2; const r=foul(st,b,x,false); dur+=20;
   res=setPiece(st,a,inBox?'pen':'fk'); afterShot(st,a,res); return dur; }
  const ok=lg(-0.95+(A.ag.crt-B.ag.dfn-dB)/K+sAdj*0.35+(counter?0.85:0)-(B.tac.play==='bloque'?0.15:0)-(A.tac.play==='bloque'&&!counter?0.25:0)+(type==='broke'?0.2:0));
  if(R()>=ok){ const r=R(); tackle(2);
   if(r<0.14){ dur+=25; res=setPiece(st,a,'corner'); afterShot(st,a,res); return dur; }
   if(r<0.14+0.05*(0.5+B.P.line)){ sA.off++; lost(0); return fin(); }
   const pc=(0.03+0.1*PB.ctr)*A.M.exp*(0.6+P.line*0.6); lost(R()<pc?1:0,R()<pc?'counter':'n'); return fin(); }
  sA.pc+=2;
  // tipo de ocasión
  const w={cross:0.22+P.wid*0.5*(A.ag.wid/70),thr:0.12+B.P.line*0.35+(counter?0.45:0),cut:0.2,drb:0.12,long:0.1+(B.tac.play==='bloque'?0.15:0),combo:0.2};
  let tw=0; for(const k in w) tw+=w[k]; let rr=R()*tw, kind='combo'; for(const k in w){ rr-=w[k]; if(rr<=0){ kind=k; break; } }
  const q=Math.exp((A.ag.crt-B.ag.dfn-dB)/120)*(counter?1.35:1); const pre=counter?'Contragolpe: ':'';
  const cr=pickPl(A,x=>(LW.crt[x.pos]||0.1)*P2(MET.crt(x.a)));
  if(kind==='cross'){ const cx=pickPl(A,x=>(LW.wid[x.pos]||0.05)*P2(x.a.pas)); const hd=pickPl(A,x=>(GOALW[x.pos]+(x.pos==='DFC'?0:0))*P2(x.a.cab)*(x.id===cx.id?0:1));
   const dd=pickPl(B,x=>(LW.air[x.pos]||0.1)*P2(x.a.cab)); sA.aerT++; sB.aerT++;
   if(B.ag.gk>62&&R()<0.07*(B.ag.gk-55)/15){ lost(0); return fin(); }
   if(R()<lg((hd.a.cab-dd.a.cab)/9)){ sA.aer++; ps(st,hd.id).aer++; res=shoot(st,a,hd,0.07*q*Math.exp((hd.a.cab-B.ag.air)/40),'head',cx,`${pre}Centro de ${nm(cx.id)} y cabezazo de ${nm(hd.id)}`); }
   else { sB.aer++; ps(st,dd.id).aer++; if(R()<0.2){ dur+=25; res=setPiece(st,a,'corner'); } else { lost(0); return fin(); } } }
  else if(kind==='thr'){ const sh=pickPl(A,x=>GOALW[x.pos]*P2(x.a.vel)*P2(x.a.fin));
   if(R()<lg((sh.a.vel-B.ag.spd)/K+(B.P.line-0.5)*1.4+(counter?0.5:0)-0.45)){
    if(R()<0.015){ const x=pickPl(B,y=>LW.dfn[y.pos]||0.05); sendOff(st,b,x,'cortar una ocasión manifiesta'); const pen=R()<0.4; dur+=25; res=setPiece(st,a,pen?'pen':'fk'); afterShot(st,a,res); return dur; }
    res=shoot(st,a,sh,0.27*q,'one',cr,`${pre}${nm(cr.id===sh.id?sh.id:cr.id)}${cr.id===sh.id?' se va solo':` habilita a ${nm(sh.id)}`} y queda mano a mano`); }
   else { if(R()<0.25){ sA.off++; } else tackle(2); lost(0); return fin(); } }
  else if(kind==='drb'){ const dr=pickPl(A,x=>(GOALW[x.pos]+1)*P2(x.a.reg)); const dx=pickPl(B,x=>(LW.dfn[x.pos]||0.05)*P2(x.a.def));
   if(R()<lg((dr.a.reg-dx.a.def)/9)){ ps(st,dr.id).drb++; if(R()<0.09){ foul(st,b,dx,false); dur+=25; res=setPiece(st,a,'pen'); } else res=shoot(st,a,dr,0.09*q,'open',null,`${pre}${nm(dr.id)} gana el mano a mano y remata`); }
   else { ps(st,dx.id).tk++; sB.tk++; lost(1,R()<0.3*PB.ctr?'counter':'n'); return fin(); } }
  else if(kind==='long'){ const ls=pickPl(A,x=>(['MC','MCO','MCD','ED','EI','DC'].includes(x.pos)?1:0.1)*P2(x.a.fin)); res=shoot(st,a,ls,0.035*Math.sqrt(q),'long',null,`${nm(ls.id)} prueba desde fuera del área`); }
  else { const sh=pickPl(A,x=>GOALW[x.pos]*P2(x.a.fin),cr.id); const base=kind==='cut'?0.11:0.075;
   res=shoot(st,a,sh,base*q,'open',cr,kind==='cut'?`${pre}Pase atrás de ${nm(cr.id)} y remate de ${nm(sh.id)}`:`${pre}${nm(sh.id)} remata dentro del área tras una combinación`); }
  afterShot(st,a,res); return dur+12;
 }
 return fin();
 function fin(){ st.ball=next; return dur; }
}
function afterShot(st,a,res){
 const b=1-a;
 if(res==='corner'){ const r2=setPiece(st,a,'corner'); if(r2==='goal'){ st.ball={s:b,z:0,type:'ko'}; return; } }
 if(res==='goal'){ st.ball={s:b,z:0,type:'ko'}; return; }
 if(res==='lost'){ const pc=(0.04+0.12*st.S[b].P.ctr)*st.S[a].M.exp; st.ball={s:b,z:R()<pc?1:0,type:R()<pc?'counter':'n'}; return; }
 st.ball={s:b,z:0,type:'n'};
}

// ---------- reloj ----------
function runTo(st,tEnd){ while(st.t<tEnd){ const a=st.ball.s; const d=possession(st); const live=Math.max(4,d); st.st[a].poss+=live; st.t+=live+7; } }
E.ME={mkSide,refresh,newState,runTo,ps,PLAY,PRESSI,attrs,
 posPct(st){ const t=st.st[0].poss+st.st[1].poss||1; return [Math.round(st.st[0].poss/t*100),100-Math.round(st.st[0].poss/t*100)]; }};

// ---------- lado de un club de la IA ----------
function aiSide(cid,name,opt={}){
 const x=buildXI(cid,opt.me); const ids=x.xi.filter(id=>!opt.excl||id!==opt.excl);
 const mean=x.xi.reduce((s,id)=>s+E.effO(id),0)/Math.max(1,x.xi.length);
 return mkSide({cid,name,ids:x.xi,pos:x.xi.map(id=>G.players[id].p),tac:Object.assign({},E.aiTac(cid)),base:(id)=>E.effO(id),coh:clamp(x.str-mean,-3,3),bonus:opt.bonus||0});
}
E.aiSide=aiSide;
// ---------- selecciones ----------
const NATXI={G:[1,['POR']],D:[4,['DFC','DFC','LD','LI']],M:[4,['MC','MC','ED','EI']],A:[2,['DC','DC']]};
function natSide(code,name,o={}){
 const str=E.natStr(code,o.meIn), sq=E.natSquad(code); const ids=[], pos=[], ghosts=[]; const used=new Set();
 for(const g of ['G','D','M','A']){ const [n,slots]=NATXI[g]; const real=(sq[g]||[]).filter(id=>!(o.meOut&&G.players[id].me)).slice(0,n);
  real.forEach(id=>{ ids.push(id); pos.push(G.players[id].p); });
  for(let i=real.length;i<n;i++){ const gid=-(900000+Object.keys(G.players).length+ghosts.length*7+ri(1,99999)); const pp=slots[i];
   G.players[gid]={id:gid,n:genName(code,used),p:pp,a:ri(22,31),o:Math.round(str),pt:Math.round(str),nt:code,s:{ap:0,g:0,a:0}}; ghosts.push(gid); ids.push(gid); pos.push(pp); } }
 const base=id=>id<0?str:E.effO(id); const mean=ids.reduce((s,id)=>s+base(id),0)/ids.length;
 const rel=str-72, h=strHash(code), h2=strHash(code+'p');
 const play=rel>=8?(h<.6?'posesion':'equilibrado'):rel<=-8?(h<.5?'bloque':'contra'):['equilibrado','contra','directo','bandas','posesion'][Math.floor(h*5)];
 const press=rel>=8?(h2<.5?'alta':'media'):rel<=-8?'baja':'media';
 const S=mkSide({cid:'NT_'+code,name,ids,pos,tac:{play,press,ment:'eq'},base,bonus:(str-mean)*0.6+(o.bonus||0)});
 S.ghosts=ghosts; return S;
}
E.simNats = function(h,a,o={}){
 const hc=h.slice(3), ac=a.slice(3); const home=o.neutral?0:3.5;
 const S0=natSide(hc,E.teamName(h),{bonus:home,meIn:o.meH==='in',meOut:o.meH==='out'||o.meH===undefined&&G.mode!=='mgr'}), S1=natSide(ac,E.teamName(a),{meIn:o.meA==='in',meOut:o.meA==='out'||o.meA===undefined&&G.mode!=='mgr'});
 const st=newState(S0,S1,{narr:!!o.narr});
 for(const t of [1800,2700,3600,4500,5400]){ runTo(st,t); const m=st.t/60; for(const S of st.S){ for(const x of S.pl) S.cond[x.id]=100-m*0.22*(0.8+S.pi*0.4); }
  if(m>=65){ const df=st.g[0]-st.g[1]; [0,1].forEach(i=>{ const own=i===0?df:-df; st.S[i].tac.ment=own<0?(m>=80?'all':'of'):own===1&&m>=75?'def':'eq'; }); } st.S.forEach(refresh); }
 st.cleanup=()=>{ for(const S of st.S) for(const gid of S.ghosts) delete G.players[gid]; };
 return st;
};
// partido completo sin narración (IA contra IA, o modo jugador)
E.simClubs = function(h,a,o={}){
 const derby=!!E.rival(h,a); const home=o.neutral?0:3.5;
 const S0=aiSide(h,E.teamName(h),{bonus:home,me:o.meH}), S1=aiSide(a,E.teamName(a),{me:o.meA});
 if(derby){ const m=(S0.ag.bld+S1.ag.bld)/2; } // los clásicos igualan un poco las fuerzas
 if(derby){ const d=((S0.pl.reduce((s,x)=>s+x.b,0)/S0.pl.length)-(S1.pl.reduce((s,x)=>s+x.b,0)/S1.pl.length))*0.25; S0.bonus-=d; S1.bonus+=d; refresh(S0); refresh(S1); }
 const st=newState(S0,S1,{narr:!!o.narr,derby});
 for(const t of [1800,2700,3600,4500,5400]){ runTo(st,t);
  const m=st.t/60; for(const S of st.S){ for(const x of S.pl) S.cond[x.id]=100-m*0.22*(0.8+S.pi*0.4); }
  if(m>=65){ const df=st.g[0]-st.g[1]; [0,1].forEach(i=>{ const own=i===0?df:-df; st.S[i].tac.ment=own<0?(m>=80?'all':'of'):own===1&&m>=75?'def':'eq'; }); }
  st.S.forEach(refresh); }
 return st;
};
// ataja la vieja función: goles + goleadores con el nuevo motor
const _simAI=simAI;
simAI=function(fx){
 if(E.isNat(fx.h)){ const st=E.simNats(fx.h,fx.a,{neutral:fx.neutral}); st.cleanup(); fx.xg=[Math.round(st.st[0].xg*10)/10,Math.round(st.st[1].xg*10)/10]; recordFx(fx,st.g[0],st.g[1]); return; }
 const st=E.simClubs(fx.h,fx.a,{neutral:fx.neutral});
 const [gh,ga]=st.g; fx.sh=E.clubStr(fx.h); fx.sa=E.clubStr(fx.a);
 st.S.forEach(S=>S.pl.forEach(x=>G.players[x.id].s.ap++)); st.reds.forEach(id=>G.players[id].s.ap++);
 injRoll(buildXI(fx.h).xi); injRoll(buildXI(fx.a).xi);
 const kind=fx.k==='L'?'L':(fx.k==='G'||(fx.k==='KO'&&CONT[fx.ref]))?'C':'K';
 fx.sc=st.sc.map(arr=>arr.map(([s,as])=>{ const p=G.players[s]; p.s.g++; if(kind==='L') p.s.lg++; if(kind==='C') p.s.cg++; if(as!=null) G.players[as].s.a++; return [s,as]; }));
 fx.xg=[Math.round(st.st[0].xg*10)/10,Math.round(st.st[1].xg*10)/10];
 recordFx(fx,gh,ga);
};

// ===================== PARTIDO DIRIGIDO POR EL MÁNAGER =====================
function rateOf(st,id,pos,conc,yc){ const q=st.ps[id]||{}; const g=GRP[pos];
 let r=6.2+(q.g||0)*1.0+(q.a||0)*0.65+(q.kp||0)*0.18+((q.sot||0)-(q.g||0))*0.1+(q.drb||0)*0.12+(q.tk||0)*(g==='D'||g==='G'?0.1:0.13)+(q.aer||0)*0.07+(q.sav||0)*0.28+(q.svx||0)*0.9-(q.err||0)*0.9-(q.fou||0)*0.05-((q.sh||0)-(q.sot||0))*0.05-(yc?0.2:0);
 if(g==='G') r-=conc*0.3; else if(g==='D') r-=conc*0.16; return r; }
function userBase(L){ const m=MG(); return (id,pos)=>{ const i=L.on.indexOf(id); const p=G.players[id]; return E.effM(p,pos,i>=0?(m.lu.roles[i]||0):null,{cond:L.cond})+FITPEN[E.posFit(p,pos)]*0.5; }; }
function syncUser(L){ const S=L.st.S[0]; const f=FORMS[MG().tac.form]; const base=userBase(L); let ch=false;
 const want=new Set(L.on.filter(x=>x!=null));
 S.pl=S.pl.filter(x=>{ if(!want.has(x.id)){ ch=true; return false; } return true; });
 L.on.forEach((id,i)=>{ if(id==null||S.pl.some(x=>x.id===id)) return; S.pl.push({id,pos:f[i][0],b:base(id,f[i][0])}); ch=true; });
 return ch; }
E.mgrMatchStart = function(){
 const fx=G.cur.user, m=MG(), myC=m.club, home=fx.h===myC, opp=home?fx.a:fx.h;
 const md=m.md||E.mgrMatchday(fx); const derby=E.rival(myC,opp); const f=FORMS[m.tac.form];
 const L={fx,home,opp,on:md.xi.slice(),bench:md.subs.slice(),subsLeft:5,min:0,gf:0,ga:0,style:m.tac.style,play:m.tac.play||'equilibrado',press:m.tac.press,
  log:[],rat:{},mins:{},cond:{},sc:[],oc:[],yc:{},red:[],inj:[],oppRed:0,talk:0,done:false,derby,imp:md.imp,subOut:[],pend:null,evi:0};
 for(const id of L.on) if(id!=null){ L.cond[id]=G.players[id].ft??100; L.mins[id]=0; L.rat[id]=6.2; }
 const ev=E.mgrEval(L.on); const hb=fx.neutral?0:3.5;
 L.hb=home?hb:0;
 const S0=mkSide({cid:myC,name:E.teamName(myC),ids:L.on,pos:f.map(x=>x[0]),tac:{play:L.play,press:L.press,ment:L.style},base:userBase(L),cond:L.cond,
  coh:clamp((ev.chem.gen-65)/10,-3,3),bonus:L.hb,pk:m.lu.pk,fk:m.lu.fk,ck:m.lu.ck,user:1});
 const S1=aiSide(opp,E.teamName(opp),{bonus:home?0:hb}); L.oppHb=home?0:hb;
 if(derby){ const d=(S0.pl.reduce((s,x)=>s+x.b,0)/S0.pl.length-S1.pl.reduce((s,x)=>s+x.b,0)/S1.pl.length)*0.25; L.hb-=d; S0.bonus-=d; S1.bonus+=d; L.oppHb+=d; refresh(S0); refresh(S1); }
 L.st=newState(S0,S1,{narr:true,derby,flip:!home});
 S1.cond0={}; S1.pl.forEach(x=>{ S1.cond0[x.id]=88+ri(0,6); S1.cond[x.id]=S1.cond0[x.id]; }); refresh(S1); L.oppXI=S1.pl.map(x=>x.id); L.oppOn=L.oppXI.slice(); L.oppStr=E.clubStr(opp); L.oppTac=Object.assign({},S1.tac);
 L.oppBench=G.clubs[opp].sq.filter(id=>!L.oppXI.includes(id)&&!(G.players[id].inj>0)).sort((a,b)=>G.players[b].o-G.players[a].o).slice(0,9); L.oppSubs=5;
 fx.sh=home?ev.str:L.oppStr; fx.sa=home?L.oppStr:ev.str;
 L.log.push({m:0,c:'info',t:`🏟️ ${E.teamName(fx.h)} vs ${E.teamName(fx.a)} · ${fx.lbl}${derby?` · 🔥 ${derby}`:''}`});
 L.log.push({m:0,c:'flav',t:`📋 ${E.teamName(opp)} juega: ${PLAY[S1.tac.play][0]} · ${E.PRESS?E.PRESS[S1.tac.press][0]:S1.tac.press}.`});
 G.live=L; return L;
};
function oppAI(L){ const st=L.st, S=st.S[1]; const min=L.min;
 for(const x of S.pl) S.cond[x.id]=Math.min(S.cond0[x.id]??90,90)-min*0.22*(0.8+S.pi*0.4);
 if(min>=65){ const own=st.g[1]-st.g[0]; S.tac.ment=own<0?(min>=80?'all':'of'):own===1&&min>=75?'def':'eq'; }
 if(L.oppSubs>0&&[60,70,78,85].includes(min)){ const tired=S.pl.filter(x=>x.pos!=='POR').sort((a,b)=>rateOf(st,a.id,a.pos,0)-rateOf(st,b.id,b.pos,0))[0];
  if(tired){ const g=GRP[tired.pos]; const inn=L.oppBench.find(id=>GRP[G.players[id].p]===g)||L.oppBench.find(id=>G.players[id].p!=='POR');
   if(inn!=null){ L.oppBench=L.oppBench.filter(x=>x!==inn); L.oppSubs--; tired.id=inn; tired.b=E.effO(inn); S.cond[inn]=100; L.oppXI.push(inn);
    return {m:min,c:'flav',t:`🔁 Cambio en ${S.name}: entra ${G.players[inn].n}.`}; } } }
 return null; }
E.mgrTick = function(L){
 if(L.done||L.pend) return [];
 L.min++; const out=[]; const m=MG(); const pm=E.PRESS[L.press||m.tac.press][2]; const tf=m.train.focus==='fisico'?0.85:1; const st=L.st, S0=st.S[0];
 for(const id of L.on) if(id!=null){ const p=G.players[id]; L.cond[id]=Math.max(15,L.cond[id]-0.21*pm*tf*(p.a>=31?1.2:1)); L.mins[id]++; }
 let ch=syncUser(L);
 const tac={play:L.play,press:L.press,ment:L.style}; if(S0.tac.play!==tac.play||S0.tac.press!==tac.press||S0.tac.ment!==tac.ment){ S0.tac=tac; ch=true; }
 if(S0.bonus!==L.hb+L.talk){ S0.bonus=L.hb+L.talk; ch=true; }
 if(ch||L.min%5===0){ const base=userBase(L); S0.pl.forEach(x=>x.b=base(x.id,x.pos)); refresh(S0); refresh(st.S[1]); }
 const os=oppAI(L); if(os){ out.push(os); refresh(st.S[1]); }
 runTo(st,L.min*60); L.trNew=st.tr.slice(L.tri||0); L.tri=st.tr.length;
 for(;L.evi<st.ev.length;L.evi++){ const e=st.ev[L.evi]; const mine=e.s===0;
  let c=e.k==='goal'?(mine?'goal':'goalc'):(e.k==='red'?(mine?'goalc':'info'):(e.k==='err'&&mine?'goalc':'flav'));
  out.push({m:Math.min(e.m,L.min),c,t:e.t});
  if(e.k==='red'){ if(mine){ const i=L.on.indexOf(e.id); if(i>=0) L.on[i]=null; L.red.push(e.id); } else L.oppRed++; } }
 L.gf=st.g[0]; L.ga=st.g[1]; L.sc=st.sc[0].map(x=>[x[0],x[1]]); L.oc=st.sc[1].map(x=>x[0]);
 for(const id in st.cards){ if(L.mins[id]!=null) L.yc[id]=st.cards[id]; }
 const conc=st.g[1]; for(const id in L.mins){ const x=S0.pl.find(y=>y.id===+id); const pos=x?x.pos:slotPos(L,+id); L.rat[id]=rateOf(st,+id,pos,conc,L.yc[id]); }
 // lesión
 const injM=(m.train.focus==='fisico'?0.7:1)*(m.train.int==='intensa'?1.3:1);
 for(const id of L.on){ if(id==null) continue; if(R()<0.00011*injM*(L.cond[id]<50?2:1)){ L.inj.push(id); out.push({m:L.min,c:'goalc',t:`🚑 ${G.players[id].n} se lesiona y no puede seguir.`}); L.pend={inj:id}; break; } }
 if(L.min===45) out.push({m:45,c:'info',t:`⏸️ Descanso: ${E.teamName(L.fx.h)} ${L.home?L.gf:L.ga} - ${L.home?L.ga:L.gf} ${E.teamName(L.fx.a)}`,ht:1});
 if(L.min>=90){ L.done=true; const ss=E.mgrStats(L); out.push({m:90,c:'info',t:`🔚 Final: ${E.teamName(L.fx.h)} ${L.home?L.gf:L.ga} - ${L.home?L.ga:L.gf} ${E.teamName(L.fx.a)} · ${(()=>{ const o=L.home?[0,1]:[1,0]; return `Posesión ${ss.poss[o[0]]}%-${ss.poss[o[1]]}% · Remates ${ss.sh[o[0]]}-${ss.sh[o[1]]} · xG ${ss.xg[o[0]]}-${ss.xg[o[1]]}`; })()}`}); }
 L.log.push(...out); return out;
};
// estadísticas en orden [mi equipo, rival]
E.mgrStats = function(L){ const st=L.st, a=st.st[0], b=st.st[1]; const pp=E.ME.posPct(st); const r1=x=>Math.round(x*10)/10;
 const pc=s=>s.pa?Math.round(s.pc/s.pa*100):0;
 return {poss:pp,sh:[a.sh,b.sh],sot:[a.sot,b.sot],xg:[r1(a.xg),r1(b.xg)],big:[a.big,b.big],cor:[a.cor,b.cor],fou:[a.fou,b.fou],yc:[a.yc,b.yc],rc:[a.rc,b.rc],off:[a.off,b.off],sav:[a.sav,b.sav],
  pas:[a.pa,b.pa],pac:[pc(a),pc(b)],tk:[a.tk,b.tk],aer:[a.aerT?Math.round(a.aer/a.aerT*100):0,b.aerT?Math.round(b.aer/b.aerT*100):0],cnt:[a.cnt,b.cnt],err:[a.err,b.err],prs:[a.prs,b.prs]}; };
const _fin=E.mgrFinish;
E.mgrFinish = function(L){ const rep=_fin(L); if(L.st){ rep.stats=E.mgrStats(L); rep.ps=L.st.ps; rep.shots=L.st.shots; L.fx.xg=L.home?[rep.stats.xg[0],rep.stats.xg[1]]:[rep.stats.xg[1],rep.stats.xg[0]]; } return rep; };

// ===================== MODO JUGADOR =====================
// goles del partido del jugador con el motor nuevo: [mis goles, goles rivales, eventos, stats]
E.pmMatch = function(info){
 const fx=info.fx; const myHome=fx.h===info.myT; const meIn=info.part&&info.part.min>0?'in':'out';
 if(E.isNat(info.myT)||E.isNat(info.opp)){ const st=E.simNats(fx.h,fx.a,{neutral:fx.neutral,meH:myHome?meIn:'out',meA:myHome?'out':meIn}); st.cleanup(); const my=myHome?0:1; return {gf:st.g[my],ga:st.g[1-my],my,st}; }
 const st=E.simClubs(fx.h,fx.a,{neutral:fx.neutral,meH:myHome?meIn:undefined,meA:myHome?undefined:meIn});
 const my=myHome?0:1; return {gf:st.g[my],ga:st.g[1-my],my,st};
};
})();
