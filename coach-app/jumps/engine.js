// The brain of the jumps plan. Same rules as the jumps workbook, in the same order.
(function(root){
const R0=x=>Math.floor(x+0.5+1e-9), DAY=86400000;
const day=s=>Math.round(Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10))/DAY);
const iso=n=>new Date(n*DAY).toISOString().slice(0,10);
// work: 0 strength min, 1 general jumps, 2 bounds, 3 speed m, 4 run-ups, 5 jumps, 6 easy running km
function make(D,c){
  // c: g, ac, type, n, days, start, evs (main first), sex, peaks, meetsIn, meets, hol, pit, mx, jmp (own jump limit), lim, use
  const ac=c.ac,n=c.type===0?1:c.n,DP={3:[0,2,4],4:[0,1,2,3],5:[0,1,2,3,4]},wd=(c.wd&&c.wd.length>=3&&c.wd.length<=5?c.wd.slice():DP[Math.max(3,Math.min(5,c.days))]).sort((a,b)=>a-b),days=wd.length,start=c.start-((c.start+3)%7),evs=c.evs,ev=evs[0];
  const P={c,cfg:c,bad:'',n,days,start,ev,evs,ac,g:c.g,sex:c.sex,type:c.type,kid:c.type===0,pit:c.pit,mx:Math.max(20,c.mx||50)};
  // the days: wd = the weekdays they train (0 Monday .. 6 Sunday); own(k) = the days the coach gave to one kind of work
  const own=k=>{const l=((c.on&&c.on[k])||[]).filter(d=>wd.includes(d)).sort((a,b)=>a-b);return l.length?l:null};
  // how the days share one kind of work when the coach picks them: the main day gets the most
  const SPLIT={2:[,,,[.45,.55],[.45,.55],[.35,.65]],3:[,,,[.3,.4,.3],[.35,.45,.2],[.3,.45,.25]]};SPLIT[2][2]=[.35,.65];
  const sh=D.share[days].map((r,i)=>{const o=own(i),v=Array(7).fill(0);if(!o)wd.forEach((d,j)=>v[d]=r[DP[days][j]]);else{const q=(SPLIT[o.length]||[])[i];o.forEach((d,j)=>v[d]=q?q[j]:1/o.length)}return v});
  const dl=sh.map(r=>wd.filter(d=>r[d]>0)),mainD=dl.map((l,i)=>{const m=Math.max(...l.map(d=>sh[i][d]));const t=l.filter(d=>sh[i][d]>=m-1e-9);return l.length<2?l[0]:t.length>1?t[1]:t[0]});
  P.wd=wd;P.week=dl;P.mine=k=>!!own(k);
  // builds
  const names=(c.peaks||[]).slice(0,n),pk=names.map(x=>{const m=c.meetsIn&&x?c.meets.find(m=>m.nm===x):null;return m&&m.f>start?{nm:x,d:m.f}:null}).filter(Boolean).sort((a,b)=>a.d-b.d);
  const real=c.meetsIn&&pk.length===n;P.real=real;P.macros=[];let end0=0;
  for(let m=0;m<n;m++){const end=real?Math.floor((pk[m].d-start)/7)+1:D.nat[n-1].slice(0,m+1).reduce((a,b)=>a+b,0);
    const len=Math.max(0,end-end0),comp=len>=10?3:len>=6?2:1,B=Math.min(45,Math.max(1,len-comp)),gen=R0(B*D.gen[c.type][m]);
    P.macros.push({m,start:end0+1,end,len,comp,B,gen,spec:B-gen,pre:0,cy:D.cyc[B-1],peak:real?pk[m]:null});end0=end}
  P.weeks=Math.min(48,end0);
  if(c.meetsIn&&!real)P.bad='peaks';else if(P.macros.some(m=>m.len<6)||end0>48)P.bad='short';
  if(P.macros.some(m=>m.len<2)||end0>48){P.dead=true;P.w=[];P.weeks=0;P.it=D.IT.map(()=>({top:0}));P.meets=[];return P}
  const act=c.meetsIn?c.meets.filter(m=>m.nm&&(names.includes(m.nm)||(m.ty&&c.g>=m.a&&c.g<=m.b))):[];P.meets=act;
  const big=m=>names.includes(m.nm)||m.ty==='Peak'?2:m.ty==='Main'?1:0, hit=(w,k)=>act.some(m=>big(m)>=k&&Math.floor((m.f-start)/7)+1===w);
  const limT=(c.lim||D.lim)[c.sex],use=c.use||D.use;
  const it=D.IT.map((_,i)=>{const lim=(i===5&&c.jmp?c.jmp:limT[i][ac])*(i===5&&ev===2?D.tri:1);const a=lim*use[i][ac],wkd=a/Math.max(...D.share[days][i]);return{lim,top:Math.min(wkd,a/Math.max(...sh[i]))}});P.it=it;
  const W=[];
  for(let w=1;w<=P.weeks;w++){const M=P.macros.find(m=>w<=m.end),k=w-M.start+1,left=k>M.B?M.len-k+1:0,mon=start+7*(w-1);
    let cl=0,pos=0,cn=0;if(!left){let a=0;for(const q of M.cy){cn++;if(k<=a+q){cl=q;pos=k-a;break}a+=q}}
    const st=left?4:k<=M.gen?1:2,wave=left?0:D.wav[(ac<=5?0:4)+4-cl][pos];
    const u=left?1:Math.max(1,Math.min(44,R0(k<=M.gen?k/M.gen*34:34+(k-M.gen)/(M.B-M.gen)*10)));
    const hol=(c.hol||[]).includes(mon),mk=hit(w,1),cut=left?1:Math.min(mk?D.cut[0]:1,hit(w+1,2)?D.cut[1]:1,hol?D.cut[2]:1);
    const step=left?6:Math.max(M.m?3:1,Math.min(6,Math.ceil(k/Math.max(1,M.B)*6-1e-9)));
    W.push({w,M,m:M.m,k,left,mon,cl,pos,cn,st,wave,u,hol,cut,step,main:mk?1:0,peak:0,
      raw:D.IT.map((_,i)=>left?0:wave*(M.m?D.floor+(1-D.floor)*D.curve[i][u-1]:[0,1,3,6].includes(i)?D.first+(1-D.first)*D.curve[i][u-1]:D.curve[i][u-1]))})}
  for(const x of W){x.g=D.IT.map((_,i)=>{if(!it[i].top)return 0;if(x.left)return D.cmp[3-x.left][i];if(!x.raw[i])return 0;
      const mx=Math.max(0,...W.filter(y=>y.m===x.m&&y.cut===1).map(y=>y.raw[i]));return mx?Math.min(1,x.raw[i]/mx)*x.cut:0});
    x.wk=x.g.map((v,i)=>v*it[i].top*([0,1,6].includes(i)?D.fac[x.m]:1))}
  P.w=W;
  const on=d=>{let r=null;for(const m of act)if(m.f<=d&&m.t>=d&&(!r||big(m)>big(r)))r=m;return r};
  const LT=[.5,.5,0,.5,.5,0,0],rnd=(i,v)=>{if(v<=0)return 0;const cap=it[i].lim;
    return i===0?Math.max(5,R0(v/5)*5):i===1?Math.max(20,Math.min(Math.floor(cap/20)*20,R0(v/20)*20)):i===2?Math.max(10,Math.min(Math.floor(cap/10)*10,R0(v/10)*10)):i===3?R0(v/10)*10:i<6?Math.max(2,R0(v)):Math.max(.2,R0(v*10)/10)};
  const fm=D.full[ac],fj=D.fjump[ac];P.rl=e=>e===3?Math.min(18,D.rlen[ac]):D.rlen[ac];
  P.at=(w,d)=>{const x=W[w-1];if(!x)return{off:true};const date=x.mon+d,o={w,d,date,x,st:0,meet:on(date)};
    if(o.meet)o.st=1;else if(!sh.some(r=>r[d]))o.st=5;else{const fr=d===4&&!wd.includes(5)&&!wd.includes(6)?3:d===5&&!wd.includes(6)?2:1;
      if(0);
      else if(act.some(m=>big(m)&&m.t===date-1&&m.t>m.f))o.st=4;
      else if(act.some(m=>m.f>date&&m.f<=date+fr))o.st=2;
      else if(act.some(m=>big(m)&&m.f>date&&m.f<=date+(d===3?4:2)))o.st=3}
    o.v=D.IT.map((_,i)=>rnd(i,x.wk[i]*sh[i][d]*(o.st===0?1:o.st===3?LT[i]:0)));
    o.train=(o.st===0||o.st===3)&&o.v.some(v=>v>0);
    // which event today: the main one leads, the others take a Monday every 2 weeks and a Wednesday every 3 weeks
    const r=evs.slice(1);o.ev=ev;
    // the part of this day in the week: before = the small piece, main = the big day, after = short and few
    const part=i=>!sh[i][d]?'':d===mainD[i]?'main':d<mainD[i]?'before':'after';o.pS=part(3);o.pR=part(4);o.pJ=part(5);
    const jd=o.pJ||o.pR;if(r.length&&x.st<3){if(jd&&jd!=='main'&&w%2===0)o.ev=r[(w/2-1)%r.length];if(jd==='main'&&w%3===0)o.ev=r[(w/3-1)%r.length]}
    const ed=((c.evd||{})[d]||[]).filter(e=>evs.includes(e));if(ed.length)o.ev=ed[(w-1)%ed.length];
    o.g2=dl[1].indexOf(d)>0;o.b2=d===mainD[2];o.s2=dl[0].indexOf(d)>0&&dl[0].indexOf(d)%2===1;
    const[S,G,B,Sp,N,J]=o.v,kid=ac<=1;
    o.F=(o.pR==='main'||o.pR==='after')&&N>0&&x.step>2?Math.min(fm,R0(N*.35)):0;o.sN=N-o.F;
    o.dist=kid?20:o.pS==='before'?(x.st===1?20:30):o.pS==='main'?Math.min(P.mx,ac<=4?40:x.st===1?40:50):Math.min(P.mx,30);
    const fullLen=P.rl(o.ev),speedCap=it[3].lim;
    o.F=Math.min(o.F,fullLen<=P.mx?Math.floor(speedCap/fullLen):0);o.sN=N-o.F;
    o.reps=Sp?Math.max(0,Math.min(Math.floor((speedCap-o.F*fullLen)/o.dist),R0(Math.max(0,Sp-o.F*fullLen)/o.dist))):0;
    o.v[3]=o.reps*o.dist+o.F*fullLen;
    if(o.ev===2&&ev!==2)o.v[5]=Math.min(J,Math.floor((c.jmp||limT[5][ac])*D.tri));
    o.FJ=!c.pit||o.pJ!=='main'||x.step<5?0:Math.min(o.ev===2?Math.min(4,fj):fj,R0(o.v[5]*.4));
    o.train=(o.st===0||o.st===3)&&o.v.some(v=>v>0);o.touch=G+B+o.v[5];return o};
  for(const x of W){x.a=D.IT.map((_,i)=>0);for(let d=0;d<7;d++){P.at(x.w,d).v.forEach((v,i)=>x.a[i]+=v)}}
  for(const M of P.macros){M.top=D.IT.map((_,i)=>{const r=W.filter(x=>x.m===M.m&&!x.left);const mx=Math.max(...r.map(x=>x.g[i]));const t=r.find(x=>x.g[i]>=mx-1e-9);return mx>0&&t?t.w:0})}
  for(const x of W)x.top=D.IT.map((_,i)=>x.M.top[i]===x.w);
  P.total=D.IT.map((_,i)=>W.reduce((s,x)=>s+x.a[i],0));P.max=D.IT.map((_,i)=>Math.max(...W.map(x=>x.a[i])));
  P.find=dn=>{const k=dn-start;return k<0||k>=7*P.weeks?null:{w:Math.floor(k/7)+1,d:k%7}};
  P.over=()=>D.IT.map((_,i)=>i).filter(i=>W.some(x=>[0,1,2,3,4,5,6].some(d=>P.at(x.w,d).v[i]>it[i].lim+.5)));
  return P}
root.ENG={make,day,iso,R0};
if(typeof module!=='undefined')module.exports=root.ENG;
})(typeof window!=='undefined'?window:globalThis);
