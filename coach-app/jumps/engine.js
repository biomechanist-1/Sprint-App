// The brain of the jumps plan. Same rules as the jumps workbook, in the same order.
(function(root){
const R0=x=>Math.floor(x+0.5+1e-9), DAY=86400000;
const day=s=>Math.round(Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10))/DAY);
const iso=n=>new Date(n*DAY).toISOString().slice(0,10);
// Nine independent loads, with seven backward-compatible coach settings.
const BASE=[0,1,2,3,4,5,6,4,5], TARGET=[21,25,29,33,37,41,21,41,43];
const speedCache=new Map();
// Preserve the exact 10 m budget where a valid set arrangement exists.
function speedSets(total,preferred){
  const key=total+':'+preferred;if(speedCache.has(key))return speedCache.get(key);
  const opts=[];for(let d=10;d<=preferred;d+=10)for(let r=d<=30?3:2;r<=Math.floor(120/d);r++)opts.push({d,r,m:d*r});
  const dp=Array(total+1).fill(null);dp[0]={cost:0,list:[]};
  for(let m=10;m<=total;m+=10)for(const q of opts){const prev=dp[m-q.m];if(!prev)continue;
    const cost=prev.cost+(q.d===preferred?0:q.m*100)+10+Math.abs(q.r-4)*.01;
    if(!dp[m]||cost<dp[m].cost)dp[m]={cost,list:[...prev.list,q]}}
  let out=null;if(dp[total]){out=[];for(const d of [...new Set(dp[total].list.map(q=>q.d))].sort((a,b)=>a-b)){
    const r=dp[total].list.filter(q=>q.d===d).reduce((a,q)=>a+q.r,0),k=Math.ceil(r/Math.floor(120/d)),base=Math.floor(r/k),extra=r%k;
    for(let j=0;j<k;j++)out.push({d,r:base+(j<extra?1:0)})}}
  speedCache.set(key,out);return out
}
// Reallocate rounded speed budgets within the same week. Every active day is
// either zero or a valid set budget (at least 30 m). Keep competition/rest days
// locked, never increase a light pre-meet day, and never add weekly metres.
function allocateSpeed(raw,caps,main){
  if(raw.every(v=>v===0||v>=30))return raw.slice();
  const budget=raw.reduce((a,v)=>a+v,0)/10;
  if(budget<3)return raw.map(()=>0);
  let states=Array(budget+1).fill(null);states[0]={cost:0,list:[]};
  for(let d=0;d<7;d++){
    const next=Array(budget+1).fill(null),cap=Math.min(budget,Math.floor(caps[d]/10)),orig=raw[d]/10;
    const options=[0];for(let q=3;q<=cap;q++)options.push(q);
    for(let b=0;b<=budget;b++)if(states[b])for(const q of options){
      if(b+q>budget)break;
      const diff=q-orig,cost=states[b].cost+diff*diff+(q===0&&orig>=3?2:0)+(q>0&&orig===0?2:0)+(d===main?0:Math.max(0,diff)*.001);
      if(!next[b+q]||cost<next[b+q].cost)next[b+q]={cost,list:[...states[b].list,q*10]}
    }
    states=next;
  }
  // For a very small or tightly restricted week, use the greatest feasible
  // volume, not an invalid set or an increase into another week.
  for(let b=budget;b>=0;b--)if(states[b])return states[b].list;
  return raw.map(()=>0);
}
function make(D,c){
  // c: g, ac, type, n, days, start, evs (main first), sex, peaks, meetsIn, meets, hol, pit, mx, jmp (own jump limit), lim, use
  const ac=c.ac,n=c.type===0?1:c.n,DP={3:[0,2,4],4:[0,1,2,3],5:[0,1,2,3,4]},wd=(c.wd&&c.wd.length>=3&&c.wd.length<=5?c.wd.slice():DP[Math.max(3,Math.min(5,c.days))]).sort((a,b)=>a-b),days=wd.length,start=c.start-((c.start+3)%7),evs=c.evs,ev=evs[0];
  const P={c,cfg:c,bad:'',n,days,start,ev,evs,ac,g:c.g,sex:c.sex,type:c.type,kid:c.type===0,pit:c.pit,mx:Math.max(20,c.mx||50)};
  // the days: wd = the weekdays they train (0 Monday .. 6 Sunday); own(k) = the days the coach gave to one kind of work
  const own=k=>{const l=((c.on&&c.on[k])||[]).filter(d=>wd.includes(d)).sort((a,b)=>a-b);return l.length?l:null};
  // how the days share one kind of work when the coach picks them: the main day gets the most
  const SPLIT={2:[,,,[.45,.55],[.45,.55],[.35,.65]],3:[,,,[.3,.4,.3],[.35,.45,.2],[.3,.45,.25]]};SPLIT[2][2]=[.35,.65];
  const sh0=D.share[days].map((r,i)=>{const o=own(i),v=Array(7).fill(0);if(!o)wd.forEach((d,j)=>v[d]=r[DP[days][j]]);else{const q=(SPLIT[o.length]||[])[i];o.forEach((d,j)=>v[d]=q?q[j]:1/o.length)}return v});
  const sh=BASE.map(i=>sh0[i]);
  const dl=sh.map(r=>wd.filter(d=>r[d]>0)),mainD=dl.map((l,i)=>{const m=Math.max(...l.map(d=>sh[i][d]));const t=l.filter(d=>sh[i][d]>=m-1e-9);return l.length<2?l[0]:t.length>1?t[1]:t[0]});
  P.wd=wd;P.week=dl;P.mine=k=>!!own(BASE[k]);
  // builds
  const names=(c.peaks||[]).slice(0,n),pk=names.map(x=>{const m=c.meetsIn&&x?c.meets.find(m=>m.nm===x):null;return m&&m.f>start?{nm:x,d:m.f}:null}).filter(Boolean).sort((a,b)=>a.d-b.d);
  const real=c.meetsIn&&pk.length===n;P.real=real;P.macros=[];let end0=0;
  for(let m=0;m<n;m++){const end=real?Math.floor((pk[m].d-start)/7)+1:D.nat[n-1].slice(0,m+1).reduce((a,b)=>a+b,0);
    const len=Math.max(0,end-end0),comp=len>=10?3:len>=6?2:1,B=Math.min(45,Math.max(1,len-comp)),gen=R0(B*D.gen[c.type][m]);
    P.macros.push({m,start:end0+1,end,len,comp,B,gen,spec:B-gen,pre:0,cy:D.cyc[B-1],peak:real?pk[m]:null});end0=end}
  P.weeks=Math.min(48,end0);
  if(c.meetsIn&&!real)P.bad='peaks';else if(P.macros.some(m=>m.len<6)||end0>48)P.bad='short';
  if(P.macros.some(m=>m.len<2)||end0>48){P.dead=true;P.w=[];P.weeks=0;P.it=BASE.map(()=>({top:0}));P.meets=[];return P}
  const act=c.meetsIn?c.meets.filter(m=>m.nm&&(names.includes(m.nm)||(m.ty&&c.g>=m.a&&c.g<=m.b))):[];P.meets=act;
  const big=m=>names.includes(m.nm)||m.ty==='Peak'?2:m.ty==='Main'?1:0, hit=(w,k)=>act.some(m=>big(m)>=k&&Math.floor((m.f-start)/7)+1===w);
  const limT=(c.lim||D.lim)[c.sex],use=c.use||D.use;
  // Retain existing combined technical ceilings; the split is provisional, not a new source-derived limit.
  const cap0=limT.map((v,i)=>Math.max(0,Number(i===5&&c.jmp?c.jmp:v[ac])||0));
  cap0[3]=Math.min(cap0[3], [100,200,300,400,500,600,600,600][c.g]||600,
    [100,200,300,400,400,500,600,600,600,600,600][ac],(ac===5||ac===6)&&c.sex===1?400:600);
  if(ev===2)cap0[5]=Math.floor(cap0[5]*D.tri);
  const work0=cap0.map((v,i)=>v*Math.max(0,Math.min(1,Number(use[i][ac])||0)));
  const noCap=ac<=1?0:Math.min(Math.floor(cap0[4]*.45+.5),ac===3?14:ac===4?18:Infinity);
  const noWork=Math.min(noCap,R0(Math.floor(work0[4])*.45));
  const allowJ=c.pit&&ac>=2&&!P.kid&&!(ev===2&&ac<5);
  const fullCap=allowJ?Math.min(D.fjump[ac],Math.floor(cap0[5]),ev===2?4:Infinity):0;
  const shortCap=allowJ?Math.floor(cap0[5])-fullCap:0;
  const fullWork=Math.min(fullCap,R0(Math.floor(work0[5])*.3));
  const shortWork=Math.min(shortCap,Math.floor(work0[5])-fullWork);
  const caps=cap0.slice();caps[4]=noCap;caps[5]=shortCap;caps[7]=Math.floor(cap0[4])-noCap;caps[8]=fullCap;
  const work=work0.slice();work[4]=noWork;work[5]=shortWork;work[7]=Math.min(caps[7],Math.floor(work0[4])-noWork);work[8]=fullWork;
  const it=BASE.map((i,j)=>({lim:caps[j],top:Math.min(work[j]/Math.max(...D.share[days][i]),work[j]/Math.max(...sh[j]))}));P.it=it;
  P.techLimits={approaches:cap0[4],jumps:cap0[5],speed:cap0[3]};
  const W=[];
  for(let w=1;w<=P.weeks;w++){const M=P.macros.find(m=>w<=m.end),k=w-M.start+1,left=k>M.B?M.len-k+1:0,mon=start+7*(w-1);
    let cl=0,pos=0,cn=0;if(!left){let a=0;for(const q of M.cy){cn++;if(k<=a+q){cl=q;pos=k-a;break}a+=q}}
    const st=left?4:k<=M.gen?1:2,wave=left?0:D.wav[(ac<=5?0:4)+4-cl][pos];
    const u=left?1:Math.max(1,Math.min(44,R0(k<=M.gen?k/M.gen*34:34+(k-M.gen)/(M.B-M.gen)*10)));
    const hol=(c.hol||[]).includes(mon),mk=hit(w,1),cut=left?1:Math.min(mk?D.cut[0]:1,hit(w+1,2)?D.cut[1]:1,hol?D.cut[2]:1);
    const step=left?6:Math.max(M.m?3:1,Math.min(6,Math.ceil(k/Math.max(1,M.B)*6-1e-9)));
    W.push({w,M,m:M.m,k,left,mon,cl,pos,cn,st,wave,u,hol,cut,step,main:mk?1:0,peak:0,
      raw:[]})}
  // Align separate curve peaks with loading weeks; compact macros may share a peak week.
  for(const M of P.macros){
    const build=W.filter(x=>x.m===M.m&&!x.left);
    let highs=build.filter(x=>x.wave===1&&x.cut===1);if(!highs.length)highs=build.filter(x=>x.cut===1);if(!highs.length)highs=build;
    const levels=[21,25,29,33,37,41,43],peak={};let prev=0;
    for(let j=0;j<levels.length;j++){
      const target=levels[j]*M.B/44;
      const room=highs.length>=levels.length?levels.length-1-j:0;
      const lo=Math.min(prev,highs.length-1),hi=Math.max(lo,highs.length-1-room);
      let q=lo;for(let h=lo;h<=hi;h++)if(Math.abs(highs[h].k-target)<Math.abs(highs[q].k-target))q=h;
      peak[levels[j]]=highs[q].k;prev=Math.min(highs.length-1,q+(highs.length>=levels.length?1:0))
    }
    for(const x of build)x.raw=BASE.map((i,j)=>{
      const curve=D.curve[i],end=curve.length,top=curve.indexOf(Math.max(...curve))+1,k0=peak[TARGET[j]];
      const u=x.k<=k0?1+(top-1)*(x.k-1)/Math.max(1,k0-1):top+(end-top)*(x.k-k0)/Math.max(1,M.B-k0);
      const a=Math.floor(u)-1,f=u-Math.floor(u);let v=curve[a]*(1-f)+(curve[Math.min(end-1,a+1)]||0)*f;
      if(x.k===k0)v=1;else v=Math.min(v,.99999);
      const base=M.m?D.floor+(1-D.floor)*v:[0,1,3,6].includes(i)?D.first+(1-D.first)*v:v;
      return x.wave*base
    });
    const norm=BASE.map((_,i)=>Math.max(0,...build.map(y=>y.raw[i])));
    for(const x of W.filter(x=>x.m===M.m)){
      x.g=BASE.map((i,j)=>{if(!it[j].top)return 0;
        if(x.left){const prior=W[x.w-2];return Math.min(D.cmp[3-x.left][i],(prior?.g[j]||0)*.85)}
        return norm[j]?Math.min(1,x.raw[j]/norm[j])*x.cut:0});
      x.wk=x.g.map((v,j)=>v*it[j].top*([0,1,6].includes(j)?D.fac[x.m]:1))
    }
  }
  P.w=W;
  const on=d=>{let r=null;for(const m of act)if(m.f<=d&&m.t>=d&&(!r||big(m)>big(r)))r=m;return r};
  const LT=[.5,.5,0,.5,.5,0,0,0,0],rnd=(i,v)=>{if(v<=0)return 0;const cap=it[i].lim;
    const unit=i===0?5:i===1?20:i===2||i===3?10:i===6?.1:1;
    return Math.min(Math.floor((cap+1e-9)/unit),R0(v/unit))*unit};
  const fm=D.full[ac],fj=D.fjump[ac];P.rl=e=>e===3?Math.min(18,D.rlen[ac]):D.rlen[ac];
  const status=(x,d)=>{const date=x.mon+d,meet=on(date);let st=0;
    if(meet)st=1;else if(!sh.some(r=>r[d]))st=5;else{const fr=d===4&&!wd.includes(5)&&!wd.includes(6)?3:d===5&&!wd.includes(6)?2:1;
      if(act.some(m=>big(m)&&m.t===date-1&&m.t>m.f))st=4;
      else if(act.some(m=>m.f>date&&m.f<=date+fr))st=2;
      else if(act.some(m=>big(m)&&m.f>date&&m.f<=date+(d===3?4:2)))st=3}
    return {date,meet,st}
  };
  // Precompute once: all views consume the same allocated daily speed metres.
  for(const x of W){
    const days=Array.from({length:7},(_,d)=>status(x,d));
    const raw=days.map((o,d)=>rnd(3,x.wk[3]*sh[3][d]*(o.st===0?1:o.st===3?LT[3]:0)));
    const caps=days.map((o,d)=>!sh[3][d]?0:o.st===0?Math.floor(it[3].lim/10)*10:o.st===3?raw[d]:0);
    x.speedOriginal=raw;x.speedAlloc=allocateSpeed(raw,caps,mainD[3]);
    x.speedRequested=raw.reduce((s,v)=>s+v,0);
    x.speedOmitted=x.speedRequested-x.speedAlloc.reduce((s,v)=>s+v,0);
    x.speedRedistributed=x.speedAlloc.some((v,d)=>v!==raw[d])&&x.speedOmitted<x.speedRequested;
  }
  P.at=(w,d)=>{const x=W[w-1];if(!x)return{off:true};const o={w,d,x,...status(x,d)};
    o.v=BASE.map((_,i)=>rnd(i,x.wk[i]*sh[i][d]*(o.st===0?1:o.st===3?LT[i]:0)));
    o.v[3]=x.speedAlloc[d];
    o.train=(o.st===0||o.st===3)&&o.v.some(v=>v>0);
    // which event today: the main one leads, the others take a Monday every 2 weeks and a Wednesday every 3 weeks
    const r=evs.slice(1);o.ev=ev;
    // the part of this day in the week: before = the small piece, main = the big day, after = short and few
    const part=i=>!sh[i][d]?'':d===mainD[i]?'main':d<mainD[i]?'before':'after';o.pS=part(3);o.pR=part(4);o.pJ=part(5);
    const jd=o.pJ||o.pR;if(r.length&&x.st<3){if(jd&&jd!=='main'&&w%2===0)o.ev=r[(w/2-1)%r.length];if(jd==='main'&&w%3===0)o.ev=r[(w/3-1)%r.length]}
    const ed=((c.evd||{})[d]||[]).filter(e=>evs.includes(e));if(ed.length)o.ev=ed[(w-1)%ed.length];
    o.g2=dl[1].indexOf(d)>0;o.b2=d===mainD[2];o.s2=dl[0].indexOf(d)>0&&dl[0].indexOf(d)%2===1;
    const[S,G,B,Sp,N,J]=o.v,kid=ac<=1;
    const fullLen=P.rl(o.ev);
    o.F=(o.pR==='main'||o.pR==='after')&&N>0&&x.step>2&&fullLen<=P.mx?Math.min(fm,R0(N*.35)):0;o.sN=N-o.F;
    // No approach metres are subtracted from pure speed.
    const preferred=kid?20:o.pS==='before'?(x.st===1?20:30):o.pS==='main'?(ac<=4||x.st===1?40:50):30;
    o.dist=Math.min(Math.floor(P.mx/10)*10,preferred);
    o.speedTarget=Sp;o.speedSets=speedSets(Sp,o.dist)||[];o.reps=o.speedSets.reduce((s,q)=>s+q.r,0);
    o.speedReview=0; // allocator guarantees that every nonzero budget can form valid sets
    // Only completed jumps with suitable landing facilities; no whole triple under age 14.
    if(!c.pit||P.kid||kid||o.ev===2&&ac<5){o.v[5]=0;o.v[8]=0}
    if(o.ev===2&&ev!==2){const cap=Math.floor(cap0[5]*D.tri);o.v[8]=Math.min(o.v[8],4,cap);o.v[5]=Math.min(o.v[5],Math.max(0,cap-o.v[8]))}
    if(x.step<5||fullLen>P.mx)o.v[8]=0;
    o.FJ=o.v[8];o.approachCount=o.v[4]+o.v[7]+o.v[5]+o.v[8];
    o.fullApproachM=(o.F+o.v[8])*fullLen; // estimated full approach distance, not actual measured metres
    o.train=(o.st===0||o.st===3)&&o.v.some(v=>v>0);o.touch=G+B+o.v[5]+o.v[8];return o};
  for(const x of W){x.a=BASE.map((_,i)=>0);for(let d=0;d<7;d++){P.at(x.w,d).v.forEach((v,i)=>x.a[i]+=v)}}
  for(const M of P.macros){M.top=BASE.map((_,i)=>{const r=W.filter(x=>x.m===M.m&&!x.left);const mx=Math.max(...r.map(x=>x.g[i]));const t=r.find(x=>x.g[i]>=mx-1e-9);return mx>0&&t?t.w:0})}
  for(const x of W)x.top=BASE.map((_,i)=>x.M.top[i]===x.w);
  P.total=BASE.map((_,i)=>W.reduce((s,x)=>s+x.a[i],0));P.max=BASE.map((_,i)=>Math.max(...W.map(x=>x.a[i])));
  P.find=dn=>{const k=dn-start;return k<0||k>=7*P.weeks?null:{w:Math.floor(k/7)+1,d:k%7}};
  P.over=()=>BASE.map((_,i)=>i).filter(i=>W.some(x=>[0,1,2,3,4,5,6].some(d=>P.at(x.w,d).v[i]>it[i].lim+.5)));
  return P}
root.ENG={make,day,iso,R0,allocateSpeed,speedSets};
if(typeof module!=='undefined')module.exports=root.ENG;
})(typeof window!=='undefined'?window:globalThis);
