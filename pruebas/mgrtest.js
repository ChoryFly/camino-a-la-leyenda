const fs=require('fs');
const code=['nations.js','data_europa.js','data_otras.js','data_segundas.js','engine.js','engine_market.js','engine_team.js','engine_match.js','engine_club.js'].map(f=>fs.readFileSync(__dirname+'/../'+f,'utf8')).join('\n');
const {E,getG}=new Function(code+'\nreturn {E, getG:()=>G};')();
const own = process.argv[2]==='own';
E.newWorld(); let G=getG();
if(own) E.startMgr({name:'Lukas',nat:'CHI',own:{n:'Atlético Kishibe',sh:'AKI',c1:'#111',c2:'#ff0',lg:'CHI2',rep:60,budget:8e6}});
else E.startMgr({name:'Lukas',nat:'CHI',cid:'CHI_UCH'});
G=getG(); const m=G.mgr; const C=()=>G.clubs[m.club];
console.log('club',C().n,'obj',m.obj.t,'plantel',C().sq.length,'XI',m.lu.xi.filter(x=>x!=null).length,'subs',m.lu.subs.length);
const ev0=E.mgrEval(m.lu.xi); console.log('eval str',ev0.str.toFixed(1),'def',ev0.def.toFixed(1),'mid',ev0.mid.toFixed(1),'att',ev0.att.toFixed(1),'chem',ev0.chem.gen.toFixed(0),'warns',ev0.warns.map(w=>w[0]).join(', '));
let evs=0, bought=0, sold=0;
for(let season=0;season<3;season++){
 for(let guard=0;guard<200;guard++){
  const r=E.beginSlot();
  if(r==='end'){ const s=E.endSeason(); const rec=m.seasons[m.seasons.length-1]; console.log(E.seasonLabel(),C().n,'pos',rec.pos,'obj',rec.obj,rec.met?'CUMPLIDO':'NO','W-D-L',rec.w,rec.d,rec.l,'caja',E.money(C().money),'conf',Math.round(m.conf),'títulos',rec.tr.join(',')||'-','ofertas',s.mgr.jobs.length, s.mgr.fired?'DESPEDIDO':''); if(s.mgr.fired||s.mgr.jobs.length&&season===1){ E.mgrTakeJob(s.mgr.jobs[0]); console.log(' -> nuevo club',C().n); } E.newSeason(); break; }
  if(r==='match'){ E.mgrMatchday(G.cur.user); E.mgrQuick(); }
  let ev=E.finishSlot();
  if(ev&&ev.fired){ console.log(' DESPEDIDO a mitad de temporada'); const jobs=Object.values(G.clubs).filter(c=>c.lg&&c.rep<C().rep&&c.rep>C().rep-12); E.mgrTakeJob(jobs[0].id); }
  else if(ev){ evs++; E.lockerApply(ev,0); }
  for(const p of E.sq()) if((p.cy??3)<=1&&p.o>=C().rep-6){ const inf=E.mgrRenewInfo(p); E.mgrRenew(p.id,inf.want,inf.years); }
  for(const o of m.inbox) if(o.st==='open'&&Math.random()<0.3){ E.mgrOfferResp(o.id,'accept'); sold++; }
  if(E.winInfo().isOpen&&Math.random()<0.3){ const res=E.mgrSearch({pos:'A',maxAge:28,minO:C().rep-2,maxVal:C().money*0.8}); const p=res[res.length-1]; if(p){ const ask=E.mgrAsk(p); const b=E.mgrBid(p.id,ask); if(b.r==='accept'){ const w=E.wantWage(p)*1.1; const sres=E.mgrSign(p.id,ask,w,4,'Titular'); if(sres.ok) bought++; } } }
 }
}
const L=E.lockerStats(); const ch=E.chem(m.lu.xi); const rv=E.mgrReview();
console.log('vestuario',L.lvl,L.tags.join('/'),'conflictos',L.conf,'amistades',L.fr,'química',Math.round(ch.gen),'eventos',evs,'compras',bought,'ventas',sold);
console.log('alertas',rv.w.join(' | '));
console.log('mis noticias', G.news.filter(n=>n.m).slice(0,12).map(n=>n.t).join('\n'));
console.log('save KB',Math.round(E.save().length/1024));
