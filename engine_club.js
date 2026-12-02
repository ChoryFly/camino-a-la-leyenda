// ===================== OJEADORES, CANTERA Y RUEDAS DE PRENSA =====================
(function(){
const MGc=()=>G.mgr, CLc=()=>G.clubs[G.mgr.club];
const sqStr=()=>{ const xi=(MGc().lu.xi||[]).filter(x=>x!=null).map(id=>G.players[id]); return xi.length?xi.reduce((s,p)=>s+p.o,0)/xi.length:CLc().rep; };
const conf=c=>NATIONS[c]?NATIONS[c][2]:'';
E.academyOn=true;

// ---------- estado ----------
function ensure(){ const m=MGc(); if(!m) return; const c=CLc();
 if(!m.ac) m.ac={lvl:c.rep>=82?4:c.rep>=72?3:c.rep>=62?2:1,list:[],seq:1,last:null};
 if(!m.sc){ m.sc={list:[],reps:{},seq:1,cand:null,newR:0}; const n=c.rep>=78?3:2; for(let i=0;i<n;i++) m.sc.list.push(newScout(clamp(Math.round((c.rep-50)/12)+ri(0,1),1,5))); }
 if(m.pressFx===undefined) m.pressFx=null; }
E.clubEnsure=ensure;

// ---------- ojeadores ----------
const REG=()=>{ const c=CLc(); const r=[['local','Liga y país del club'],['CONMEBOL','Sudamérica'],['UEFA','Europa'],['all','Todo el mundo']]; for(const l of E.allL()) r.push(['L:'+l,G.leagues[l].n]); return r; };
E.scoutRegions=REG;
E.SC_FOCUS=[['jovenes','Jóvenes con potencial'],['titulares','Titulares para ya'],['gangas','Gangas y fin de contrato']];
function newScout(lvl){ const m=MGc(); const nat=pick(Object.keys(NAMEPOOLS).filter(k=>k!=='GEN'&&NATIONS[k]))||'CHI';
 return {id:m.sc?m.sc.seq++:ri(1,9999),n:genName(nat,new Set()),nat,lvl,reg:'local',foc:'jovenes',task:null,wg:Math.round(600*lvl*lvl/100)*100}; }
function inRegion(p,reg){ const cl=G.clubs[p.c]; if(!cl||!cl.lg) return false; const me=CLc();
 if(reg==='all') return true; if(reg==='local') return cl.ct===me.ct||p.nt===me.ct;
 if(reg.startsWith('L:')) return cl.lg===reg.slice(2); return conf(cl.ct)===reg||conf(p.nt)===reg; }
function desir(p,foc,base){ const v=E.value(p.o,p.a,p.pt);
 if(foc==='jovenes') return p.a<=21&&p.pt>=base+1?(p.pt-base)+R()*4:0;
 if(foc==='titulares') return p.o>=base+1&&p.a<=31?(p.o-base)+R()*4:0;
 return ((p.cy??3)<=1?6:0)+Math.max(0,p.o-base+6)*(v<CLc().money*0.25?1:0.2)+R()*3; }
function report(p,lvl){ const e=(6-lvl)*1.3; const r=x=>Math.round(x+(R()*2-1)*e*0.6);
 const ol=r(p.o)-Math.ceil(e/2), oh=ol+Math.ceil(e), est=r(p.pt), pl=Math.max(ol,est-Math.ceil(e*0.8)), ph=Math.max(pl,est+Math.ceil(e*0.8));
 const base=sqStr(); const fit=Math.max(oh-base, (ph-base)-(p.a<=21?4:99));
 const afford=E.mgrAsk(p)<=CLc().money*0.9;
 const grade=fit>=4&&afford?'A':fit>=1?'B':fit>=-4?'C':'D';
 const A=E.fmAttrs(p); const all=[].concat(A.Técnicos,A.Físicos,A.Mentales.slice(0,3)).sort((a,b)=>b[1]-a[1]);
 const t=E.traits(p); const pers=[]; if(t.lid>70) pers.push('líder natural'); if(t.pro>70) pers.push('muy profesional'); if(t.pro<30) pers.push('poco profesional'); if(t.tmp>72) pers.push('temperamental'); if(t.amb>72) pers.push('muy ambicioso'); if(t.loy>75) pers.push('leal a su club');
 const will=E.mgrWill(p,E.wantWage(p),'Titular');
 return {wk:G.wk||0,lvl,ol,oh,pl,ph,grade,str:all.slice(0,3).map(x=>x[0]),weak:all.slice(-2).map(x=>x[0]),pers,will:will>=60?'Vendría encantado':will>=50?'Habría que convencerlo':'Difícil que acepte',afford}; }
E.scoutAssign=function(pid){ ensure(); const m=MGc(); const p=G.players[pid]; if(!p) return 'Jugador no encontrado.';
 const free=m.sc.list.filter(s=>!s.task).sort((a,b)=>b.lvl-a.lvl)[0]; const s=free||m.sc.list.slice().sort((a,b)=>b.lvl-a.lvl)[0];
 if(!s) return 'No tienes ojeadores. Contrata uno en Ojeadores y cantera.';
 s.task={pid,left:ri(1,2)}; return `${s.n} irá a ver a ${p.n}. El informe llegará en ${s.task.left===1?'una semana':'dos semanas'}.`; };
E.scoutCands=function(){ ensure(); const m=MGc(); if(!m.sc.cand||m.sc.cand.wk!==G.wk) m.sc.cand={wk:G.wk,list:[1,2,3].map(()=>newScout(ri(1,5)))}; return m.sc.cand.list; };
E.scoutHire=function(id){ const m=MGc(); const max=2+Math.floor(CLc().rep/22); if(m.sc.list.length>=max) return `La directiva permite un máximo de ${max} ojeadores.`;
 const c=m.sc.cand&&m.sc.cand.list.find(x=>x.id===id); if(!c) return 'Ese ojeador ya no está disponible.'; m.sc.list.push(c); m.sc.cand.list=m.sc.cand.list.filter(x=>x!==c); return `${c.n} se une a tu red de ojeadores.`; };
E.scoutFire=function(id){ const m=MGc(); const s=m.sc.list.find(x=>x.id===id); if(!s) return ''; m.sc.list=m.sc.list.filter(x=>x!==s); return `${s.n} deja el club.`; };
function scoutWeek(){ const m=MGc(); const base=sqStr(); let got=0;
 for(const s of m.sc.list){
  if(s.task){ if(--s.task.left<=0){ const p=G.players[s.task.pid]; if(p&&p.c!==m.club){ m.sc.reps[p.id]=report(p,s.lvl); got++; } s.task=null; } continue; }
  if(R()>0.35+s.lvl*0.1) continue;
  const top=[]; for(const id in G.players){ const p=G.players[id]; if(p.me||!p.c||p.c===m.club||!inRegion(p,s.reg)) continue; const r=m.sc.reps[p.id]; if(r&&(G.wk||0)-r.wk<20) continue; const d=desir(p,s.foc,base); if(d<=0) continue; top.push([d,p]); }
  top.sort((a,b)=>b[0]-a[0]); const ch=top.slice(0,10); if(ch.length){ const best=pick(ch)[1]; m.sc.reps[best.id]=report(best,s.lvl); got++; } }
 for(const id in m.sc.reps){ if((G.wk||0)-m.sc.reps[id].wk>40||!G.players[id]||G.players[id].c===m.club) delete m.sc.reps[id]; }
 m.sc.newR+=got; return got; }
E.scoutReports=function(){ ensure(); const m=MGc(); return Object.entries(m.sc.reps).map(([id,r])=>({p:G.players[id],r})).filter(x=>x.p).sort((a,b)=>a.r.grade.localeCompare(b.r.grade)||b.r.wk-a.r.wk); };

// ---------- cantera ----------
E.AC_COST=lvl=>Math.round(1.2e6*lvl*lvl/1e5)*1e5;
function prospect(){ const m=MGc(), c=CLc(), lvl=m.ac.lvl; const nat=R()<0.85?c.ct:pick([c.ct,'ARG','BRA','URU','COL','ESP','FRA'].filter(k=>NATIONS[k]));
 const pos=pick(['POR','DFC','DFC','LD','LI','MCD','MC','MC','MCO','ED','EI','DC','DC']); const a=ri(15,17);
 const o=Math.round(clamp(36+lvl*3+(c.rep-60)*0.18+gauss()*4,32,64)); let pt=Math.round(clamp(o+14+lvl*2+gauss()*8,o+5,93)); if(R()<0.03+lvl*0.01) pt=Math.min(94,pt+ri(6,12));
 return {id:9e8+(m.ac.seq++),n:genName(nat,new Set()),p:pos,a,o,pt,nt:nat,wk:G.wk||0}; }
function starsOf(x){ const m=MGc(); const err=(6-m.ac.lvl)*1.6; const est=x.pt+(E.tr(x,91)-50)/50*err; const b=sqStr();
 return est>=b+8?5:est>=b+3?4:est>=b-2?3:est>=b-7?2:1; }
E.acList=function(){ ensure(); return MGc().ac.list.map(x=>Object.assign({},x,{st:starsOf(x)})); };
E.acIntake=function(){ ensure(); const m=MGc(); const n=ri(3,4)+Math.floor(m.ac.lvl/2); const neu=[]; for(let i=0;i<n;i++){ const x=prospect(); m.ac.list.push(x); neu.push(x); }
 m.ac.list.sort((a,b)=>b.pt-a.pt); while(m.ac.list.length>16) m.ac.list.pop(); m.ac.last=G.season; return neu; };
E.acPromote=function(id){ const m=MGc(), c=CLc(); const x=m.ac.list.find(y=>y.id===id); if(!x) return 'No encontrado.'; if(c.sq.length>=36) return 'La plantilla está completa (36). Libera a alguien antes.';
 const pid=addP({n:x.n,p:x.p,a:x.a,o:x.o,pt:x.pt,nt:x.nt,c:c.id,rl:false,cy:3}); const p=G.players[pid]; c.sq.push(pid); initPl(p,true); p.wg=Math.round(400+x.o*12); p.cy=3; p.sr='Promesa'; p.ad=85; p.o0=p.o;
 m.ac.list=m.ac.list.filter(y=>y!==x); E.news(`🌱 ${x.n} (${x.a} años, ${x.p}) sube de la cantera al primer equipo de ${c.n}.`,true,'club'); return `${x.n} ya entrena con el primer equipo.`; };
E.acRelease=function(id){ const m=MGc(); const x=m.ac.list.find(y=>y.id===id); m.ac.list=m.ac.list.filter(y=>y!==x); return x?`${x.n} deja la cantera.`:''; };
E.acUpgrade=function(){ ensure(); const m=MGc(), c=CLc(); if(m.ac.lvl>=5) return 'La cantera ya tiene las mejores instalaciones.'; const cost=E.AC_COST(m.ac.lvl+1);
 if(c.money<cost) return `Necesitas ${E.money(cost)} para mejorar la cantera.`; c.money-=cost; m.ac.lvl++; return `La cantera sube a nivel ${m.ac.lvl}: mejores juveniles y crecimiento más rápido.`; };
function academyWeek(){ const m=MGc(); for(const x of m.ac.list){ if(x.o<x.pt&&R()<0.05+m.ac.lvl*0.02) x.o++; } }

// ---------- gastos semanales y gancho semanal ----------
const _week=E.mgrWeek;
E.mgrWeek=function(s){ ensure(); const r=_week(s); const m=MGc(); if(!m||m.fired) return r;
 scoutWeek(); academyWeek(); const cost=m.sc.list.reduce((a,x)=>a+x.wg,0)+m.ac.lvl*2500; CLc().money-=cost; return r; };
const _ss=E.mgrSeasonStart;
E.mgrSeasonStart=function(first){ _ss(first); ensure(); const m=MGc(); if(m.ac.last!==G.season){ m.ac.list.forEach(x=>x.a++); m.ac.list=m.ac.list.filter(x=>x.a<=19); const neu=E.acIntake(); if(!first) E.news(`🌱 Llega una nueva camada a la cantera de ${CLc().n}: ${neu.length} juveniles.`,true,'club'); }
 m.presentPending=true; };

// ---------- ruedas de prensa ----------
function streak(){ const fx=G.me&&G.me.mlog||[]; let w=0,l=0; for(let i=fx.length-1;i>=0;i--){ const r=fx[i]; if(!r||r.gf==null) break; if(r.gf>r.ga){ if(l) break; w++; } else if(r.gf<r.ga){ if(w) break; l++; } else break; } return {w,l}; }
E.pressPre=function(fx){ const m=MGc(); if(!m) return null; const opp=fx.h===m.club?fx.a:fx.h; const dv=E.rival(fx.h,fx.a); const imp=m.md&&m.md.imp;
 if(!(dv||(imp==='alta'&&R()<0.7)||R()<0.12)) return null;
 const on=E.teamName(opp); const qs=[]; const sq=E.sq(); const star=sq.slice().sort((a,b)=>(b.fm&&b.fm.length?b.fm.reduce((x,y)=>x+y,0)/b.fm.length:6.5)-(a.fm&&a.fm.length?a.fm.reduce((x,y)=>x+y,0)/a.fm.length:6.5)||b.o-a.o)[0];
 const sad=sq.filter(p=>(p.mor??60)<35).sort((a,b)=>b.o-a.o)[0]; const k=streak();
 if(dv) qs.push({q:`Se viene el ${dv} ante ${on}. ¿Qué significa este partido para usted?`,o:[['Es el partido del año para nuestra gente.',{tm:3,me:0.4}],['Es un partido más, son tres puntos.',{tm:-1,op:-0.3}],['Les vamos a pasar por encima.',{tm:2,me:0.6,op:0.8}]]});
 else qs.push({q:`¿Cómo ve el partido ante ${on}?`,o:[['Respeto mucho al rival, será muy difícil.',{tm:1,op:-0.2}],['Somos superiores y vamos a ganar.',{tm:2,me:0.3,op:0.6}],['No hablo del rival, solo de lo que hacemos nosotros.',{tm:1}]]});
 if(k.l>=2) qs.push({q:`Llevan ${k.l} derrotas seguidas. ¿Siente que peligra su puesto?`,o:[['Confío plenamente en mis jugadores.',{tm:3,conf:-2}],['Asumo toda la responsabilidad.',{tm:2,conf:2}],['Los jugadores tienen que dar mucho más.',{tm:-4,me:0.3}]]});
 else if(k.w>=3) qs.push({q:`Llevan ${k.w} victorias seguidas. ¿Ya son candidatos?`,o:[['Vamos partido a partido.',{tm:1}],['Sí, vamos por el título.',{tm:2,conf:2,op:0.4}],['Todavía no hemos ganado nada.',{me:0.2}]]});
 if(sad&&R()<0.6) qs.push({q:`Se comenta que ${sad.n} está molesto con su situación. ¿Lo confirma?`,o:[['Lo hablaré con él en privado.',{pl:[sad.id,5]}],['Nadie está por encima del club.',{pl:[sad.id,-6],tm:1}],['Tendrá su oportunidad muy pronto.',{pl:[sad.id,8]}]]});
 else if(star) qs.push({q:`${star.n} vive un gran momento. ¿Es el mejor jugador del campeonato?`,o:[['Sin duda, es un jugador único.',{pl:[star.id,6],tm:-1}],['Es clave, pero el equipo está primero.',{pl:[star.id,-1],tm:2}],['Puede dar todavía mucho más.',{pl:[star.id,-3],me:0.1}]]});
 return {t:'Rueda de prensa previa',sub:`${E.teamName(fx.h)} vs ${E.teamName(fx.a)}`,qs:qs.slice(0,3)}; };
E.pressPost=function(r){ const m=MGc(); if(!m||!r) return null; const d=r.gf-r.ga; const big=Math.abs(d)>=3; if(!(r.derby||big||R()<0.06)) return null;
 const on=E.teamName(r.opp); const qs=[];
 if(d>0) qs.push({q:big?`Goleada ante ${on}. ¿Un mensaje para la hinchada?`:`Victoria ante ${on}. ¿Qué destaca del equipo?`,o:[['Esta victoria es para ellos.',{tm:2,rep:0.3}],['Hay que seguir con los pies en la tierra.',{tm:1,me:0.2}],['Que los rivales tomen nota.',{tm:2,conf:1,op:0.3}]]});
 else if(d<0) qs.push({q:`Derrota ante ${on}. ¿Qué falló?`,o:[['La responsabilidad es mía.',{tm:2,conf:-1}],['No estuvimos a la altura, hay que mejorar.',{tm:-2,me:0.3}],['El arbitraje nos perjudicó.',{tm:1,conf:-2,rep:-0.4}]]});
 else qs.push({q:`Empate ante ${on}. ¿Sabe a poco?`,o:[['Es un punto valioso.',{tm:1}],['Merecimos ganar.',{tm:1,me:0.1}],['Así no nos alcanza.',{tm:-2,me:0.3}]]});
 if(r.motm&&G.players[r.motm]&&G.players[r.motm].c===m.club) qs.push({q:`${G.players[r.motm].n} fue la figura. ¿Qué le dice?`,o:[['Partidazo, se lo merece.',{pl:[r.motm,5]}],['Es su trabajo, tiene que seguir así.',{pl:[r.motm,1],tm:1}],['Mañana hay que volver a demostrarlo.',{pl:[r.motm,-1],me:0.1}]]});
 return {t:'Rueda de prensa',sub:`Tras el partido ante ${on}`,qs}; };
E.pressApply=function(fx){ const m=MGc(); const sq=E.sq(); const out=[];
 if(fx.tm){ sq.forEach(p=>p.mor=clamp((p.mor??60)+fx.tm,0,100)); out.push(fx.tm>0?'Al vestuario le gustó tu respuesta.':'Algunos jugadores no se sintieron respaldados.'); }
 if(fx.pl){ const p=G.players[fx.pl[0]]; if(p){ p.mor=clamp((p.mor??60)+fx.pl[1],0,100); out.push(fx.pl[1]>0?`${p.n} agradece tus palabras.`:`${p.n} no se tomó bien tus palabras.`); } }
 if(fx.me||fx.op){ m.pressFx=m.pressFx||{me:0,op:0}; m.pressFx.me+=fx.me||0; m.pressFx.op+=fx.op||0; if(fx.op>0.3) out.push('El rival usará tus palabras como motivación.'); else if(fx.me>0.25) out.push('Tus jugadores saldrán con más hambre.'); }
 if(fx.conf){ m.conf=clamp(m.conf+fx.conf*1.5,0,100); out.push(fx.conf>0?'La directiva valora tu mensaje.':'A la directiva no le gustó tu respuesta.'); }
 if(fx.rep){ m.rep=clamp(m.rep+fx.rep,1,99); }
 return out.join(' ')||'Tu respuesta pasó sin mayor ruido.'; };
const _ms=E.mgrMatchStart;
E.mgrMatchStart=function(){ const L=_ms(); const m=MGc(); if(m&&m.pressFx&&L.st){ L.hb+=m.pressFx.me; const S1=L.st.S[1]; S1.bonus+=m.pressFx.op; E.ME.refresh(S1); m.pressFx=null; } return L; };

// ---------- presentación de la temporada ----------
E.seasonPreview=function(){ ensure(); const m=MGc(), c=CLc(), lg=G.leagues[c.lg];
 const rank=lg.clubs.slice().sort((a,b)=>E.clubStr(b)-E.clubStr(a)); const pred=rank.indexOf(c.id)+1;
 const sq=E.sq(); const stars=sq.slice().sort((a,b)=>b.o-a.o).slice(0,3); const prom=sq.filter(p=>p.a<=21).sort((a,b)=>b.pt-a.pt)[0];
 const rivals=Object.keys(G.clubs).filter(id=>id!==c.id&&E.rival(c.id,id)).map(id=>[id,E.rival(c.id,id)]);
 const wages=sq.reduce((s,p)=>s+(p.wg||0),0); const last=m.seasons[m.seasons.length-1];
 const nx=E.myNextMatches?E.myNextMatches(1)[0]:null;
 return {c,lg,pred,n:lg.clubs.length,stars,prom,rivals,wages,last,nx,cap:m.lu.cap&&G.players[m.lu.cap],obj:m.obj,ac:m.ac.lvl,sc:m.sc.list.length,favs:rank.slice(0,3)}; };
})();
