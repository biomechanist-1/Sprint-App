// The brain of the plan: periodization, plan type, limits, the handover from work to work, and the meets last.
(function(root){
const DAY=864e5,day=s=>Math.round(Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10))/DAY),iso=n=>new Date(n*DAY).toISOString().slice(0,10),R0=x=>Math.floor(x+.5+1e-9);
const KEY=['aer','gen','jump','bound','tj','tt','hur','sp','se','spd'],LAY=k=>k==='sp'||k==='se'?'end':k;
function make(D,c){ // c: g, ac (0-11), sex, type, n, wd[days], on{work:[days]}, evs[], weak[], have{pit,mat,hur,vault,space}, start, peaks, meetsIn, meets, hol, lim, use
  const S=Object.assign({},D,c.set||{}),ac=c.ac,n=c.type===0?1:c.n,wd=c.wd.slice().sort((a,b)=>a-b),days=wd.length,start=c.start-((c.start+3)%7),kid=c.type===0;
  const P={c,ac,g:c.g,sex:c.sex,type:c.type,n,wd,days,start,kid,bad:'',evs:c.evs,weak:c.weak||[],have:c.have},K=e=>D.EV[e][1];
  const J=c.evs.filter(e=>K(e)==='j'),Th=c.evs.filter(e=>K(e)==='t'),Hu=c.evs.filter(e=>K(e)==='h'),En=c.evs.filter(e=>K(e)==='e'),Ru=c.evs.filter(e=>K(e)==='r');Object.assign(P,{J,Th,Hu,En,Ru});
  // macros
  const names=(c.peaks||[]).slice(0,n),pk=names.map(x=>{const m=c.meetsIn&&x?c.meets.find(m=>m.nm===x):null;return m?{nm:x,d:m.f}:null}).filter(Boolean).sort((a,b)=>a.d-b.d),real=c.meetsIn&&pk.length===n;
  P.real=real;P.macros=[];let e0=0;
  for(let m=0;m<n;m++){const end=real?Math.floor((pk[m].d-start)/7)+1:S.nat[n-1].slice(0,m+1).reduce((a,b)=>a+b,0),len=end-e0,comp=len>=10?3:len>=6?2:1,B=Math.min(45,Math.max(1,len-comp)),pre=B>=7?2:1,gen=R0(Math.max(0,B-pre)*S.gen[c.type][m]);
    P.macros.push({m,end,start:e0+1,len,comp,B,pre,gen,spec:Math.max(0,B-pre-gen),cy:S.cyc[B-1],peak:real?pk[m]:null});e0=end}
  P.weeks=e0;if(c.meetsIn&&!real)P.bad='peaks';else if(P.macros.some(m=>m.len<6)||e0>48)P.bad='short';
  if(P.macros.some(m=>m.len<2)||e0>48){P.dead=true;P.w=[];P.weeks=0;return P}
  const act=c.meetsIn?c.meets.filter(m=>m.nm&&(names.includes(m.nm)||(m.ty&&c.g>=m.a&&c.g<=m.b))):[];P.meets=act;
  // the days of each work
  const base=D.lay[days],own=k=>{const l=((c.on||{})[k]||[]).filter(d=>wd.includes(d)).sort((a,b)=>a-b);return l.length?l:null},off=k=>k==='tj'&&!J.length||k==='tt'&&!Th.length||k==='hur'&&!Hu.length&&c.g>3||k==='end'&&ac<5||k==='bound'&&ac<2;
  P.week={};P.nat={};for(const k in base){const b=base[k].map(i=>wd[i]);P.nat[k]=b;P.week[k]=off(k)?[]:own(k)||b}P.mine=k=>!!own(k);P.canHave=k=>!off(k);
  const band=ac<=2?0:ac<=4?1:ac<=6?2:ac<=8?3:4;P.band=band;if(!band)P.week.gym=[];
  // limits: the amount of one session in the top week. More days share the same week, fewer days never pass the limit
  const it=KEY.map((k,i)=>{const l=S.lim[i][c.sex][ac],d=P.week[LAY(k)],t0=P.nat[LAY(k)].length,use=S.use[i][ac];return{k,lim:l,t:d.length,ses:d.length?l*use*Math.min(1,t0/d.length):0,use}});P.it=it;
  const Wv=S.wave[ac<=4?0:1],W=[];
  for(let w=1;w<=e0;w++){const M=P.macros.find(m=>w<=m.end),k=w-M.start+1,left=k>M.B?M.len-k+1:0,mon=start+7*(w-1);let cn=0,cl=0,pos=0,a=0;if(!left)for(let j=0;j<M.cy.length;j++){if(k<=a+M.cy[j]){cn=j+1;cl=M.cy[j];pos=k-a;break}a+=M.cy[j]}
    const inW=(ty,x)=>act.filter(m=>m.ty===ty&&m.f>=x&&m.f<x+7).length,main=inW('Main',mon),peak=inW('Peak',mon),hol=(c.hol||[]).includes(mon),cut=left?1:Math.min(main+peak?S.mt[0]:1,inW('Peak',mon+7)?S.mt[1]:1,hol?S.mt[2]:1),st=left?4:k<=M.gen?1:k<=M.B-M.pre?2:3;
    const gy=left||main+peak?4:st===1?(k<=M.gen/2?1:2):k>M.B-M.pre-2?3:2;
    W.push({w,M,m:M.m,k,left,mon,cn,cl,pos,main,peak,hol,cut,st,gy,step:left?6:Math.max(1,Math.ceil(k/M.B*5-1e-9)),g:[],top:[],a:[]})}
  P.w=W;
  // the handover: every work climbs to its own top week, then gives way to the next one
  for(const M of P.macros){const X=W.filter(x=>x.M===M&&!x.left);M.top=[];let last=0;
    for(let i=0;i<10;i++){const f=S.top[M.m?1:0][i];let T=Math.max(1,R0(f*M.B));const ok=k=>{const x=X[k-1];return x&&x.cut===1&&!(x.pos===x.cl&&x.cl>1&&f<1)};
      if(!ok(T)){let u=T,d=T;while(u<=M.B&&!ok(u))u++;while(d>=1&&!ok(d))d--;T=u<=M.B&&(u-T<=T-d||d<1)?u:d>=1?d:T}T=Math.min(M.B,Math.max(T,last));last=Math.max(last,T);M.top[i]=T;
      for(const x of X){const s=S.from[M.m?1:0][i],e=x.k<=T?(T>1?s+(1-s)*(x.k-1)/(T-1):1):1-(1-S.aft[i])*(x.k-T)/Math.max(1,M.B-T),v=Wv[x.cl][x.pos-1]/100;x.g[i]=x.k===T?x.cut:Math.min(.97,e)*v*x.cut;x.top[i]=x.k===T&&it[i].ses>0}}
    for(const x of W.filter(x=>x.M===M&&x.left))for(let i=0;i<10;i++)x.g[i]=S.cmp[Math.min(3,x.left)-1][i];}
  for(const x of W)for(let i=0;i<10;i++)if(!it[i].ses)x.g[i]=0;
  P.gymMax=band?2:0;
  const on=d=>{let r=null;for(const m of act)if(m.f<=d&&m.t>=d)r=m;return r},multi=d=>act.some(m=>m.t>m.f&&m.t===d-1&&m.ty!=='Development');
  // which events on the i-th day of T: more events than days = two on a day, the weak ones more often when there is room
  const share=(L,i,T,w)=>{const o=L.slice().sort((a,b)=>P.weak.includes(b)-P.weak.includes(a)),k=o.length;if(!k)return[];if(T===1)return k<=2?o:[o[w%k],o[(w+1)%k]];if(k<=T)return[o[i%k]];const q=Array.from({length:T},()=>[]);o.forEach((e,j)=>q[(j%(2*T)<T?j%(2*T):2*T-1-j%(2*T))].push(e));if(k>2*T)return q[i].slice(0,0).concat([o[(w*T*2+i*2)%k],o[(w*T*2+i*2+1)%k]]);return q[i]};
  const wgt=(e,L)=>L.some(x=>P.weak.includes(x))?(P.weak.includes(e)?1.25:.85):1;
  P.at=(w,d)=>{const x=W[w-1];if(!x)return{off:true};const date=x.mon+d,o={w,d,date,x,st:0,meet:on(date)};
    if(o.meet)o.st=1;else if(wd.includes(d)||d<5){const q=on(date+1);if(q&&q.ty!=='Development')o.st=2;else if(multi(date))o.st=3}
    const go=o.st===0&&wd.includes(d),idx=k=>go?P.week[k].indexOf(d):-1,am=(i,k)=>{const j=idx(k||KEY[i]);return j<0?0:it[i].ses*x.g[i]};
    o.aer=Math.round(am(0)*10)/10;if(o.aer<.5)o.aer=am(0)>0?.5:0;
    o.gen=am(1)?Math.min(Math.floor(it[1].lim/6),Math.max(2,R0(am(1)/6))):0;o.jump=am(2)?Math.min(Math.floor(it[2].lim/3),Math.max(4,R0(am(2)/3))):0;o.bound=am(3)?Math.min(Math.floor(it[3].lim/30),Math.max(3,R0(am(3)/30))):0;
    o.tj=[];o.tt=[];const j=idx('tj'),t=idx('tt');
    if(j>=0&&x.g[4]>0)for(const e of share(J,j,P.week.tj.length,w))o.tj.push([e,Math.min(Math.floor(it[4].lim),Math.max(3,R0(it[4].ses*x.g[4]*wgt(e,J))))]);
    if(t>=0&&x.g[5]>0)for(const e of share(Th,t,P.week.tt.length,w))o.tt.push([e,Math.min(Math.floor(it[5].lim),Math.max(4,R0(it[5].ses*x.g[5]*wgt(e,Th))))]);
    // The category's published session cap is shared across all selected events.
    const capShare=(q,lim)=>{const total=q.reduce((s,e)=>s+e[1],0),cap=Math.floor(lim);if(total<=cap)return q;const f=q.map(([e,v])=>[e,v*cap/total]),r=f.map(([e,v])=>[e,Math.floor(v)]);let left=cap-r.reduce((s,e)=>s+e[1],0);const order=f.map((e,i)=>i).sort((a,b)=>(f[b][1]%1-f[a][1]%1)||((a+w)%q.length-(b+w)%q.length));for(const i of order)if(left>0){r[i][1]++;left--}return r.filter(e=>e[1]>0)};
    o.tj=capShare(o.tj,it[4].lim);o.tt=capShare(o.tt,it[5].lim);
    const h=am(6);o.hh=kid?6:x.st===1?3:x.st===2?4:5;if(c.have.space<75&&!kid)o.hh=Math.min(o.hh,4);o.hr=h?Math.min(Math.floor(it[6].lim/o.hh),Math.max(1,R0(h/o.hh))):0;
    // the two hard runs take turns by week. With two days for them in the week, each has its own day
    const ed=P.week.end,q=idx('end');let run='';if(q>=0){run=ed.length>1?(q%2?'sp':'se'):x.top[8]?'se':x.top[7]?'sp':w%2?'sp':'se';if(!En.length)run='se';}
    const L9=ac<=2?20:x.st===1&&idx('spd')===0?20:30;
    o.se=0;o.sl=0;if(run==='se'&&x.g[8]>0){const big=(Ru.includes('r400')||Ru.includes('r200'))&&ac>=7;o.sl=x.st===1?100:x.step<=4?150:x.left?100:big&&w%4<2?200:120;if(c.have.space<100&&o.sl===120)o.sl=150;const a=it[8].ses*x.g[8];o.se=Math.min(Math.floor(it[8].lim/o.sl),Math.max(1,R0(a/o.sl)))}
    o.sp=0;o.pl=0;if(run==='sp'&&x.g[7]>0){const E=+(En[0]||'e800').slice(1);o.pl=x.st===1?400:x.left?300:E<=800?(x.st===2?400:500):(x.st===2?500:600);const a=it[7].ses*x.g[7];o.sp=Math.min(Math.floor(it[7].lim/o.pl),Math.max(1,R0(a/o.pl)))}
    o.spdA=idx('spd')%2===0;const s=am(9);o.vl=o.spdA||ac<=2?L9:x.step<=2?40:c.have.space>=50&&x.step>=4&&ac>=5?50:40;o.spd=s?Math.min(Math.floor(it[9].lim/o.vl),Math.max(2,R0(s/o.vl))):0;
    o.gym=band&&idx('gym')>=0?1:0;o.gi=idx('gym');if(o.gym&&x.gy===4&&o.gi>0)o.gym=0;
    o.ci=idx('circ');o.circ=o.ci<0?0:!band?1:Math.max(0,S.cir[band<=2?0:1][x.gy-1]-(x.pos===x.cl&&x.cl>1&&!x.left?1:0));
    o.train=go&&!!(o.aer||o.gen||o.jump||o.bound||o.tj.length||o.tt.length||o.hr||o.se||o.sp||o.spd||o.gym||o.circ);
    o.sum=[o.aer,o.gen*6,o.jump*3,o.bound*30,o.tj.reduce((a,b)=>a+b[1],0),o.tt.reduce((a,b)=>a+b[1],0),o.hr*o.hh,o.sp*o.pl,o.se*o.sl,o.spd*o.vl];
    o.combo=go&&x.st>=3&&!x.left&&(o.tj.length+o.tt.length+(o.hr?1:0)>=2);
    o.evs=[...(o.hr&&Hu.length?Hu.slice(0,1):[]),...o.tj.map(q=>q[0]),...o.tt.map(q=>q[0])];o.load=[o.spd,o.hr,o.tj.length,o.tt.length,o.jump,o.bound,o.se||o.sp,o.gym].filter(Boolean).length;
    return o};
  for(const x of W){x.a=Array(10).fill(0);for(let d=0;d<7;d++){const s=P.at(x.w,d).sum;if(s)s.forEach((v,i)=>x.a[i]+=v)}}
  P.total=it.map((_,i)=>W.reduce((s,x)=>s+x.a[i],0));P.max=it.map((_,i)=>Math.max(...W.map(x=>x.a[i])));
  P.byEv=()=>{const r={};for(const x of W)for(let d=0;d<7;d++){const o=P.at(x.w,d);if(o.tj)[...o.tj,...o.tt].forEach(([e,v])=>r[e]=(r[e]||0)+v)}return r};
  P.find=dn=>{const k=dn-start;return k<0||k>=7*e0?null:{w:Math.floor(k/7)+1,d:k%7}};
  P.over=()=>{const mx=Array(10).fill(0);for(const x of W)for(let d=0;d<7;d++){const o=P.at(x.w,d);if(!o.sum)continue;o.sum.forEach((v,i)=>{mx[i]=Math.max(mx[i],v)})}return mx.map((v,i)=>v>it[i].lim*1.001&&v>0?i:-1).filter(i=>i>=0)};
  return P}
// points: World Athletics tables. v = seconds, or metres
const points=(D,e,sex,v)=>{const q=D.EV[e]&&D.EV[e][2+sex];if(!q||!(v>0))return null;const[A,B,C]=q,k=D.EV[e][1],x='rhe'.includes(k)?B-v:(k==='j'?v*100:v)-B;return x<=0?0:Math.floor(A*Math.pow(x,C)+1e-9)};
root.ENG={make,day,iso,R0,KEY,points};if(typeof module!=='undefined')module.exports=root.ENG;
})(typeof window!=='undefined'?window:globalThis);
