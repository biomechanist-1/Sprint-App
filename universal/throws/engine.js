// The brain of the plan. Same rules as the throws workbook, in the same order:
// periodization, plan type, limits, the handover, and the meets last.
(function(root){
const R0=x=>Math.floor(x+0.5+1e-9), DAY=86400000;
const day=s=>Math.round(Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10))/DAY);      // '2027-01-04' -> day number
const iso=n=>new Date(n*DAY).toISOString().slice(0,10);
const FR=[0,0,1,0,2,2,0,1,2], LR=[0,0,0,1,2,3,4,5,6];
const KEY=['tech','tech','tech','spec','gen','jump','sprint','long','cont'];
function make(D,c){
  // c: g, ac, type(0-4), n, days, start(day no.), ev(0=all,1-4), ev2, sex(0,1), peaks[names], meetsIn, tech, tot[9], meets[{f,t,ty,nm,a,b}], lim,tim,use,...
  const P={c,bad:''}, S=Object.assign({},D,c.set||{}), ac=c.ac, n=c.type===0?1:c.n, wd=(c.wd&&c.wd.length>=3&&c.wd.length<=5?c.wd.slice():({3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4]})[Math.max(3,Math.min(5,c.days))]).sort((a,b)=>a-b), days=wd.length;
  // the days: wd = the weekdays he trains (0 Monday .. 6 Sunday); own(k) = the days the coach gave to one kind of work, if any
  const DP={3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4]}[days], own=k=>{const l=((c.on&&c.on[k])||[]).filter(d=>wd.includes(d)).sort((a,b)=>a-b);return l.length?l:null};
  const start=c.start-((c.start+3)%7), evs=c.type===0?null:c.evs&&c.evs.length?c.evs:null,
    // one, two or three events, or all four (main first). All four in Multi-Event = equal turns; in Event Group = the first two lead, the others early in the season
    EL=evs&&(evs.length<4||c.type>2)?evs:null, ev=EL?EL[0]:c.type<=1?0:evs?evs[0]:c.ev, ev2=EL?(EL[1]||0):ev?((evs?evs[1]:c.ev2)||[2,1,1,2][ev-1]):0;
  const oth=ev?[1,2,3,4].filter(x=>x!==ev&&x!==ev2):[0,0];
  const o1=ev?(ev!==1&&ev2!==1?1:ev!==2&&ev2!==2?2:3):0, o2=ev?(ev!==4&&ev2!==4?4:ev!==3&&ev2!==3?3:2):0;
  // the events of throwing day i (1..T). More events than days: a day takes two, so every event is thrown every week
  const share=(i,T,w)=>{const k=EL.length;if(k<=T)return[EL[(i-1)%k]];if(T<2)return[EL[(w-1)%k]];return EL.filter((_,j)=>(j<T?j:2*T-1-j)===i-1)};
  Object.assign(P,{evs:evs||[1,2,3,4],n,days,start,ev,ev2,ac,type:c.type,kid:c.type===0,g:c.g,sex:c.sex});
  // macros
  const names=(c.peaks||[]).slice(0,n), pk=names.map(x=>{const m=c.meetsIn&&x?c.meets.find(m=>m.nm===x):null;return m?{nm:x,d:m.f}:null}).filter(Boolean).sort((a,b)=>a.d-b.d);
  const real=c.meetsIn&&pk.length===n; P.real=real; P.macros=[]; let end0=0;
  for(let m=0;m<n;m++){
    const end=real?Math.floor((pk[m].d-start)/7)+1:S.nat[n-1].slice(0,m+1).reduce((a,b)=>a+b,0);
    const len=end-end0, comp=len>=10?3:len>=6?2:1, B=Math.min(45,Math.max(1,len-comp)), pre=B>=7?2:1;
    const gen=R0(Math.max(0,B-pre)*S.gen[c.type][m]), cy=S.cyc[B-1];
    P.macros.push({m,end,start:end0+1,len,comp,B,pre,gen,spec:Math.max(0,B-pre-gen),C:cy.length,cy,hv:S.hv[cy.length-1],peak:real?pk[m]:null}); end0=end;
  }
  P.weeks=end0;
  if(c.meetsIn&&!real)P.bad='peaks'; else if(P.macros.some(m=>m.len<6)||end0>48)P.bad='short';
  if(P.macros.some(m=>m.len<2)||end0>48){P.dead=true;P.w=[];P.weeks=0;return P}
  // meets that count for this age
  const act=c.meetsIn?c.meets.filter(m=>m.nm&&(names.includes(m.nm)||(m.ty&&c.g>=m.a&&c.g<=m.b))):[]; P.meets=act;
  const big=m=>m.ty==='Main'||m.ty==='Peak';
  // work items: top week = limit x times a week x share of the limit
  const sh=[0,1,2].map(i=>S.spl[i][ac]/(S.spl[0][ac]+S.spl[1][ac]+S.spl[2][ac]));
  const it=KEY.map((k,i)=>{const l=LR[i],lim=l===0&&c.tech?c.tech:S.lim[l][ac],o=own(k),t0=Math.min(days,S.tim[l][ac]),t=o?o.length:t0;return{k,lim,t,top:lim*Math.min(t,t0)*S.use[l][ac]*(i<3?sh[i]:1)}}); P.it=it;
  const ws=ac<=4?1:2, W=[];
  for(let w=1;w<=end0;w++){
    const M=P.macros.find(m=>w<=m.end), k=w-M.start+1, left=k>M.B?M.len-k+1:0, mon=start+7*(w-1);
    let cn=0,cl=0,pos=0; if(!left){let a=0;for(let j=0;j<M.cy.length;j++){if(k<=a+M.cy[j]){cn=j+1;cl=M.cy[j];pos=k-a;break}a+=M.cy[j]}}
    const inW=(ty,x)=>act.filter(m=>m.ty===ty&&m.f>=x&&m.f<x+7).length;
    const main=inW('Main',mon),peak=inW('Peak',mon),nxt=w<48&&inW('Peak',mon+7)>0,hol=(c.hol||[]).includes(mon);
    const cut=left?1:Math.min(main+peak?S.mt[0]:1,nxt?S.mt[1]:1,hol?S.mt[2]:1);
    const st=left?4:k<=M.gen?1:k<=M.B-M.pre?2:3, gst=left?4:(cn===M.hv||(M.C>=8&&cn===M.hv-1))?2:cn<M.hv?1:3;
    W.push({w,M,m:M.m,k,left,mon,cn,cl,pos,main,peak,hol,cut,st,gst,gy:main+peak?4:gst,step:left?6:Math.max(1,Math.ceil(cn/M.C*5-1e-9)),b:[],p:[],a:[],top:[]});
  }
  for(let j=W.length-1;j>=0;j--){const x=W[j];x.nx=x.left?0:x.cut===1?x.w:(W[j+1]&&W[j+1].m===x.m?W[j+1].nx:0)}
  const cls=x=>c.type===0?2:x.m===0?0:1;
  for(let i=0;i<9;i++){
    for(const x of W){
      if(x.left)x.b[i]=S.cmp[x.left-1][i]/100*(c.type===0&&(i===1||i===2||i===7)?0:1);
      else{const early=(i===0||i===3||i===6)&&x.cn===x.M.C&&x.M.C<=5&&c.type>0?1:0;x.b[i]=S.meso[cls(x)][i][x.M.C-1][x.cn-1]*S.wave[ws][early][x.cl][x.pos-1]/10000}
    }
  }
  const t0=(i,m)=>{const x=W.find(x=>x.m===m&&!x.left&&x.b[i]>=0.9999);return x?x.w:0};
  for(const M of P.macros){M.top=[];for(let i=0;i<9;i++){const t=t0(i,M.m);if(!t){M.top[i]=0;continue}
    let mv=W[t-1].nx||t; if([2,4,5,8].includes(i)&&mv!==t&&mv>=t0(0,M.m))mv=t; M.top[i]=mv}}
  for(let i=0;i<9;i++){let sum=0;
    for(const x of W){const T=x.M.top[i],full=!x.left&&x.w===T&&x.cut===1;x.g=x.g||[];x.g[i]=(x.left?x.b[i]:full?1:x.b[i]*x.cut)*(it[i].top?1:0);x.top[i]=!x.left&&x.w===T&&it[i].top>0;x.p[i]=(x.left?x.b[i]:full?1:x.b[i]*x.cut)*S.fac[FR[i]][x.m];sum+=x.p[i]}
    const base=sum*it[i].top, sc=c.tot&&c.tot[i]&&base?c.tot[i]/base:1;
    for(const x of W)x.a[i]=x.p[i]*it[i].top*sc;
  }
  P.w=W;
  P.target=it.map((_,i)=>W.reduce((s,x)=>s+x.a[i],0));
  // the days of one kind of work, t times a week. The gym does fewer days near the meets, whatever days were picked
  const daysOf=(k,t)=>{let o=own(k);if(o){if(k==='gym')o=o.slice(0,Math.max(1,P.gymMax));if(k!=='gym'||t>=o.length)return o;return t<=0?[]:t===1?[o[0]]:t===2?[o[0],o[o.length-1]]:o.slice(0,t)}
    if(t<=0)return[];const m=S.mask[k][days-3][Math.min(days,t)-1];return wd.filter((_,i)=>m[DP[i]]==='1')};
  const mask=(k,t,d)=>daysOf(k,t).indexOf(d)+1;
  const on=d=>{let r=null;for(const m of act)if(m.f<=d&&m.t>=d)r=m;return r};
  const band=ac<=2?0:ac<=4?1:ac<=6?2:ac<=8?3:4; P.band=band; P.gymMax=band?Math.max(...[0,1,2].map(j=>S.gym[j][band*2-1])):0;
  P.at=(w,d)=>{ // one day: w = week 1.., d = 0 Monday .. 6 Sunday
    const x=W[w-1]; if(!x)return{off:true}; const date=x.mon+d,o={w,d,date,x,st:0,meet:on(date)};
    if(o.meet)o.st=1; else if(d<=4||wd.includes(d)){const q=on(date+1);if(q&&q.ty!=='Development'&&W[w-1+(d===6?1:0)])o.st=2}
    const go=o.st===0, s=(k,t)=>go?mask(k,t,d):0, T=it[0].t;
    const s1=s('tech',T),s2=s('spec',it[3].t),s3=s('gen',it[4].t),s4=s('jump',it[5].t),s5=s('sprint',it[6].t),s6=s('long',it[7].t),s7=s('cont',it[8].t);
    const s8=s('gym',band?S.gym[x.gy-1][band*2-1]:S.gym[x.gy-1][1]),s9=s('circ',2);
    const sl=Math.max(1,s1),rot=((w-1)*T+sl-1)%4+1,odd=w%2===1;
    o.ev=!ev?rot:c.type!==2?ev:sl===1?ev:sl===2?(odd?ev2:ev):x.st>=3?ev:odd?o1:o2;
    o.evs=[o.ev];if(EL){o.evs=s1||!s2?share(sl,T,w):share(s2,it[3].t,w);o.ev=o.evs[0]}
    if(!EL&&c.type===2&&ev&&x.st===1&&s1&&sl===T&&T<=2&&oth.length)o.evs=[...new Set([o.ev,oth[(w-1)%oth.length]])];
    const ed=c.evd&&c.type>0&&(s1||s2)?(c.evd[d]||[]).filter(e=>(c.evs||[1,2,3,4]).includes(e)):[];if(ed.length){o.evs=ed;o.ev=ed[0]}
    const ses=(i,sl,div,mn)=>!sl||x.a[i]<=0?0:Math.max(mn,R0(x.a[i]/it[i].t/div));
    o.light=ses(0,s1,2,2)*2;o.normal=ses(1,s1,2,2)*2;o.heavy=ses(2,s1,2,1)*2;
    o.spec=ses(3,s2,3,4);o.gen=Math.min(Math.floor(it[4].lim/6),ses(4,s3,6,2));o.jump=Math.min(Math.floor(it[5].lim/3),ses(5,s4,3,4));
    o.rl=ac<=2?20:30;o.ll=ac<=4?100:x.st<=2?(x.step<=3?200:150):100;
    const am=x.a[6]/it[6].t; o.rb=!s5||x.a[6]<=0||ac<=2||x.step<=2?0:Math.max(1,Math.floor(am*0.5/50+1e-9));
    o.ra=!s5||x.a[6]<=0?0:ac<=2?Math.max(2,Math.min(Math.floor(it[6].lim/20),R0(am/20))):Math.max(2,Math.min(Math.floor((it[6].lim-o.rb*50)/30),R0((am-o.rb*50)/30)));
    o.long=!s6||x.a[7]<=0?0:Math.max(1,R0(x.a[7]/it[7].t/o.ll)); o.cont=!s7||x.a[8]<=0?0:Math.max(0.5,R0(x.a[8]/it[8].t*10)/10);
    o.gym=s8&&band?1:0;o.s8=s8;o.s9=s9;o.s4=s4;o.s1=s1;
    o.circ=!s9?0:!band?1:Math.max(0,S.cir[band<=2?0:1][x.gy-1]-(x.pos===x.cl&&x.cl>1&&!x.left?1:0));
    // a shared day: the same throws, split between its two events (whole pairs); the special throws take turns by week
    const m2=o.evs.length, r0=(w-1)%m2, ord=o.evs.slice(r0).concat(o.evs.slice(0,r0));
    o.by=o.evs.map(e=>{const r={ev:e};for(const k of ['light','normal','heavy']){const p=o[k]/2,j=ord.indexOf(e);r[k]=(Math.floor(p/m2)+(j<p%m2?1:0))*2}return r}); o.sev=ord[0];
    o.kn=(w*3+d+1)%12; o.train=go&&(s1+s2+s3+s4+s5+s6+s7+s8+s9>0);
    o.sum=[o.light,o.normal,o.heavy,o.spec*3,o.gen*6,o.jump*3,o.ra*o.rl+o.rb*50,o.long*o.ll,o.cont];
    return o};
  // for the set-up page: the days trained, and the days of each kind of work in a full week
  P.wd=wd;
  P.week={tech:daysOf('tech',it[0].t),spec:it[3].top?daysOf('spec',it[3].t):[],gen:daysOf('gen',it[4].t),jump:daysOf('jump',it[5].t),sprint:daysOf('sprint',it[6].t),long:it[7].top?daysOf('long',it[7].t):[],cont:it[8].top?daysOf('cont',it[8].t):[],gym:daysOf('gym',P.gymMax),circ:daysOf('circ',2)};
  P.mine=k=>!!own(k);
  for(const x of W){x.actual=Array(9).fill(0);for(let d=0;d<7;d++)P.at(x.w,d).sum.forEach((v,i)=>x.actual[i]+=v)}
  P.total=it.map((_,i)=>W.reduce((s,x)=>s+x.actual[i],0));P.max=it.map((_,i)=>Math.max(...W.map(x=>x.actual[i])));
  // technical throws of the season by event
  P.byEv=()=>{const r=[0,0,0,0];for(const x of W)for(let d=0;d<7;d++){const o=P.at(x.w,d);if(o.by&&o.st===0)o.by.forEach(b=>r[b.ev-1]+=b.light+b.normal+b.heavy)}return r};
  P.find=dn=>{const k=dn-start;return k<0||k>=7*end0?null:{w:Math.floor(k/7)+1,d:k%7}};
  // is a session over its limit?
  P.over=()=>{const mx=Array(7).fill(0);for(const x of W)for(let d=0;d<7;d++){const s=P.at(x.w,d).sum;if(!s)continue;[s[0]+s[1]+s[2],s[3],s[4],s[5],s[6],s[7],s[8]].forEach((v,i)=>mx[i]=Math.max(mx[i],v))}
    return mx.map((v,i)=>v>it[[0,3,4,5,6,7,8][i]].lim*1.1?i:-1).filter(i=>i>=0)};
  return P}
root.ENG={make,day,iso,R0};
if(typeof module!=='undefined')module.exports=root.ENG;
})(typeof window!=='undefined'?window:globalThis);
