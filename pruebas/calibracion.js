const fs=require('fs');global.window=global;global.localStorage={getItem(){},setItem(){}};
let code='';for(const f of ['nations','data_europa','data_otras','data_segundas','engine','engine_market','engine_team','engine_match','engine_club'])code+=fs.readFileSync(''+__dirname+'/../'+f+'.js','utf8')+'\n';
code+=`E.newWorld();
const pairs=[];for(const l of Object.keys(G.leagues)){const c=G.leagues[l].clubs;for(let i=0;i<40;i++){const h=c[ri(0,c.length-1)],a=c[ri(0,c.length-1)];if(h!==a)pairs.push([h,a]);}}
const T={n:0,g0:0,g1:0,w:0,d:0,l:0},S={};const bins={};const t0=Date.now();
for(const [h,a] of pairs){const st=E.simClubs(h,a,{});T.n++;T.g0+=st.g[0];T.g1+=st.g[1];if(st.g[0]>st.g[1])T.w++;else if(st.g[0]<st.g[1])T.l++;else T.d++;
 for(const i of [0,1])for(const k in st.st[i])S[k]=(S[k]||0)+st.st[i][k];
 const d=E.clubStr(h)-E.clubStr(a);const b=Math.max(-15,Math.min(15,Math.round(d/5)*5));(bins[b]=bins[b]||[0,0,0,0]);bins[b][0]++;bins[b][1]+=st.g[0]-st.g[1];bins[b][2]+=st.g[0]>st.g[1];bins[b][3]+=st.g[0]+st.g[1];}
const n=T.n;console.log('partidos',n,'ms/partido',((Date.now()-t0)/n).toFixed(2));
console.log('goles local',(T.g0/n).toFixed(2),'visita',(T.g1/n).toFixed(2),'W/D/L %',(T.w/n*100).toFixed(0),(T.d/n*100).toFixed(0),(T.l/n*100).toFixed(0));
const per=k=>(S[k]/(2*n)).toFixed(2);console.log('por equipo: remates',per('sh'),'a puerta',per('sot'),'xG',per('xg'),'grandes',per('big'),'corners',per('cor'),'faltas',per('fou'),'amarillas',per('yc'),'rojas',per('rc'),'offside',per('off'),'errores',per('err'),'contras',per('cnt'),'pases',per('pa'),'%pase',(S.pc/S.pa*100).toFixed(0));
const old=d=>1.35*(Math.pow(1.1,(d+2.5)/2)-Math.pow(1.1,-(d+2.5)/2));
for(const b of Object.keys(bins).map(Number).sort((x,y)=>x-y)){const v=bins[b];console.log('d',b,'n',v[0],'dif goles',(v[1]/v[0]).toFixed(2),'(antes',old(b).toFixed(2)+')','gana local',(v[2]/v[0]*100).toFixed(0)+'%','goles tot',(v[3]/v[0]).toFixed(2));}
`;new Function(code)();
