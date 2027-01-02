// The brain of the plan. Same rules as the distance workbook, in the same order:
// periodization, plan type, limits, the handover, and the meets last.
(function(root){
const R0=x=>Math.floor(x+0.5+1e-9), DAY=86400000, r5=x=>R0(x*2)/2;
const day=s=>Math.round(Date.UTC(+s.slice(0,4),+s.slice(5,7)-1,+s.slice(8,10))/DAY), iso=n=>new Date(n*DAY).toISOString().slice(0,10);
function make(D,c){
  // c: g (age group 0-7), type 0-4, n, days 3-6, start, ev 1-3, sex, peaks[names], meetsIn, meets, hol[mondays], lim (own limits), tot (km total)
  const g=c.g,type=c.type,n=type===0?1:c.n,DP={3:[0,2,4],4:[0,1,2,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5]},wd=(c.wd&&c.wd.length>=3&&c.wd.length<=6?c.wd.slice():DP[Math.max(3,Math.min(6,c.days))]).sort((a,b)=>a-b),days=wd.length,ev=c.ev||1,start=c.start-((c.start+3)%7);
  const P={c,g,type,n,days,ev,sex:c.sex,start,kid:type===0||g<2,bad:''};
  const names=(c.peaks||[]).slice(0,n),pk=names.map(x=>{const m=c.meetsIn&&x?c.meets.find(m=>m.nm===x):null;return m?{nm:x,d:m.f}:null}).filter(Boolean).sort((a,b)=>a.d-b.d);
  const real=c.meetsIn&&pk.length===n;P.macros=[];let end0=0;
  for(let m=0;m<n;m++){const end=real?Math.floor((pk[m].d-start)/7)+1:D.nat[n-1].slice(0,m+1).reduce((a,b)=>a+b,0),len=end-end0,comp=len>=10?3:len>=6?2:1,B=Math.min(45,Math.max(1,len-comp)),pre=B>=7?2:1,gen=R0(Math.max(0,B-pre)*D.gen[type][m]);
    P.macros.push({m,end,start:end0+1,len,comp,B,pre,gen,spec:Math.max(0,B-pre-gen),cy:D.cyc[B-1],peak:real?pk[m]:null});end0=end}
  P.weeks=end0;
  if(c.meetsIn&&!real)P.bad='peaks';else if(P.macros.some(m=>m.len<6)||end0>48)P.bad='short';
  if(P.macros.some(m=>m.len<2)||end0>48){P.dead=true;P.w=[];P.weeks=0;P.meets=[];return P}
  const act=c.meetsIn?c.meets.filter(m=>m.nm&&(names.includes(m.nm)||(m.ty&&g>=m.a&&g<=m.b))):[];P.meets=act;
  // limits of this athlete: age x group x girls
  const L=P.lim=D.lim.map((r,i)=>{const x=(c.lim&&c.lim[i]?c.lim[i]:r)[g]*(g>=4?D.evm[i][ev-1]*(c.sex&&i!==7&&i!==8?D.girl:1):1);return i===0||i===2||i===3||i===4?R0(x*10)/10:R0(x)});
  if(P.kid)for(const i of [1,2,3,4,5])L[i]=0;
  // the days: wd = the weekdays they train (0 Monday .. 6 Sunday). The plan puts its own work on them in order; own(k) = days the coach picked for one work
  const own=k=>{const l=((c.on&&c.on[k])||[]).filter(d=>wd.includes(d)).sort((a,b)=>a-b);return l.length?l:null};P.mine=k=>!!own(k);P.wd=wd;
  const slot=l=>l.map(d=>DP[days].indexOf(d)).filter(x=>x>=0).map(x=>wd[x]),sd0=slot(days>=5?[1,3]:days===4?[1]:g<3?[2]:[]);
  const base=D.share[days],long0=Math.max(...base),sh=P.sh=Array(7).fill(0);wd.forEach((d,j)=>sh[d]=base[DP[days][j]]);
  const ld0=wd.filter(d=>sh[d]===long0).slice(0,1),ol=own(0);
  if(ol){const o=wd.map(d=>sh[d]).filter((v,j)=>wd[j]!==ld0[0]),nl=wd.filter(d=>!ol.includes(d));ol.forEach(d=>sh[d]=long0);nl.forEach((d,j)=>sh[d]=o[j]);const t=sh.reduce((a,b)=>a+b,0);sh.forEach((v,d)=>sh[d]=v*100/t)}
  const long=Math.max(...sh),WK=P.week={0:ol||ld0,1:own(1)||slot([0,4]),2:own(2)||slot([4]),3:own(3)||slot([2]),4:own(4)||slot([0]),5:own(5)||slot([4]),6:own(6)||slot([0,4]),7:own(7)||sd0,8:own(8)||sd0,9:own(9)||sd0};
  const many=k=>own(k)?WK[k].length:1,st2=sd0.length,jd=own(7)?Math.min(2,WK[7].length):st2,md=own(8)?Math.min(2,WK[8].length):st2;
  // top week of each work
  P.times=[1,1,1,1,1,1,Math.min(2,WK[6].length),jd,md];P.topw=L.map((l,i)=>i===0?Math.min(l*100/long,l*100/long0):l*P.times[i]);
  const ws=g<=4?0:1,W=[];
  for(let w=1;w<=end0;w++){const M=P.macros.find(m=>w<=m.end),k=w-M.start+1,left=k>M.B?M.len-k+1:0,mon=start+7*(w-1);let cl=0,pos=0;if(!left){let a=0;for(const l of M.cy){if(k<=a+l){cl=l;pos=k-a;break}a+=l}}
    const inW=(ty,x)=>act.filter(m=>m.ty===ty&&m.f>=x&&m.f<x+7).length,big=inW('Main',mon)+inW('Peak',mon)+(M.peak&&M.peak.d>=mon&&M.peak.d<mon+7?1:0),nxt=w<end0&&(inW('Peak',mon+7)>0),hol=(c.hol||[]).includes(mon);
    const cut=left?1:Math.min(big?D.mt[0]:1,nxt?D.mt[1]:1,hol?D.mt[2]:1),sg=left?4:k<=M.gen?1:k<=M.B-M.pre?2:3;
    W.push({w,M,m:M.m,k,left,mon,cl,pos,big,hol,cut,st:sg,wv:left?100:D.wave[ws][cl-1][pos-1],step:left?6:Math.max(1,Math.ceil(k/M.B*5-1e-9)),gy:big&&!left?4:left?4:k<=Math.ceil(M.B*.3)?1:k<=Math.ceil(M.B*.65)?2:3,g:[],a:[],top:[]})}
  // the handover: speed tops last, and each work before it tops in an earlier week when there is one
  for(const M of P.macros){const X=W.filter(x=>x.m===M.m&&!x.left),c2=M.m?1:0;M.top=Array(9).fill(0);let nx=M.B+1;
    for(const i of [6,5,4,3,2,1,0,7,8]){let p=i<3?.3+.35*D.gen[type][M.m]+D.pos[i]:D.pos[i];if(i===1&&L[5]>0)p=Math.min(p,.4);
      const tg=1+p*(M.B-1),line=i<7&&i!==1;let b=null,bs=1e9;
      for(const x of X){const s=Math.abs(x.k-tg)+(x.wv===100?0:x.wv>=80?.4:100)+(x.cut===1?0:1000)+(line&&x.k>nx?1e5:line&&i>1&&x.k===nx?20:0)+(M.m&&x.k===1&&M.B>2?50:0)+x.k/1000;if(s<bs){bs=s;b=x}}
      M.top[i]=b.k;if(line&&L[i]>0)nx=b.k}
    for(let i=0;i<9;i++){const T=M.top[i],q0=Math.min(T,1+Math.floor(D.q[c2][i]*M.B)),s0=D.s[c2][i],e=D.e[i];
      for(const x of W)if(x.m===M.m){let v;if(x.left)v=e*D.cmp[x.left-1][i];else if(x.k===T)v=1;else{v=x.k<q0?0:x.k<T?s0+(1-s0)*(x.k-q0)/(T-q0):1-(1-e)*(x.k-T)/Math.max(1,M.B-T);v=v*(i?x.wv/100:1-(1-x.wv/100)*D.soft)*x.cut}
        x.g[i]=L[i]?v:0;x.top[i]=!x.left&&x.k===T&&L[i]>0}}}
  // hills stop when speed endurance starts
  const pc=v=>Math.floor(v*100+.500000001)/100; // whole-number %, as on the PLAN page of the Excel
  for(const x of W){for(let i=1;i<9;i++)x.g[i]=pc(x.g[i]*D.fac[i][x.m])/D.fac[i][x.m];if(x.g[5]>0&&!x.top[1])x.g[1]=0;for(let i=0;i<9;i++)x.a[i]=x.g[i]*D.fac[i][x.m]*P.topw[i]}
  // all the km: never more than 25% over the biggest of the last 6 weeks. The easy km give way, so the fast work stays
  W.forEach((x,j)=>{const a=x.a,k=P.topw[0]*D.fac[0][x.m],rest=a[2]+a[3]+a[4]+(a[1]+a[5]+a[6])/1000;if(j&&a[0]>0){const mx=Math.max(...W.slice(Math.max(0,j-6),j).map(y=>y.tk));a[0]=Math.min(a[0],Math.max(a[0]*.6,D.rise*mx-rest));}x.tk=a[0]+rest;if(k&&x.g[0]>0){x.g[0]=pc(a[0]/k);a[0]=x.g[0]*k}});
  // his own season total for the easy km
  if(c.tot){const s=W.reduce((t,x)=>t+x.a[0],0);if(s)for(const x of W)x.a[0]*=c.tot/s}
  P.w=W;const lens=(o,s)=>{const t=g>=5?o[5]:g===4?o[4]:o[3];return !t?0:Array.isArray(t[0])?t[ev-1][s-1]:t[s-1]};
  const on=d=>{let r=null;for(const m of act)if(m.f<=d&&m.t>=d)r=m;return r},imp=m=>m.ty!=='Development';
  P.at=(w,d)=>{const x=W[w-1];if(!x)return{off:true};const date=x.mon+d,o={w,d,date,x,st:0,meet:on(date),dow:d};
    if(o.meet)o.st=1;else{const q=on(date+1),p=on(date-1);if(q&&imp(q))o.st=2;else if(p&&p.t>p.f&&(d===0||c.wd&&c.wd.length))o.st=3}
    const go=o.st===0,s=x.step,rep=(a,len,lim,mn)=>!len||a<=0?0:Math.min(Math.floor(lim/len+1e-9),Math.max(mn,R0(a/len)));
    const ez=go&&sh[d]?x.a[0]*sh[d]/100:0;o.easy=x.easyBy?x.easyBy[d]:ez>0?Math.min(Math.floor(L[0]*2+1e-9)/2,Math.max(.5,r5(ez))):0;o.long=ol?ol.includes(d):sh[d]===long&&days>3;o.train=go&&o.easy>0;
    const is=k=>go&&WK[k].includes(d),mo=is(4),we=is(3);
    o.sl=lens(D.sp,s);o.sn=mo?rep(x.a[4]*1000/many(4),o.sl,L[4]*1000,many(4)>1?1:2):0;
    const hh=own(1)?is(1):go&&(d===WK[1][0]?!(x.a[4]>0):d===WK[1][1]&&x.a[4]>0&&!(x.a[5]>0));o.hl=(D.hl[Math.min(4,g)]||[])[s-1]||0;o.hn=hh?rep(x.a[1]/many(1),o.hl,L[1],many(1)>1?2:3):0;
    o.ll=lens(D.li,s);o.ln=we&&g>=3?rep(x.a[3]*1000/many(3),o.ll,L[3]*1000,many(3)>1?1:2):0;
    o.el=D.se[s-1];o.en=is(5)?rep(x.a[5]/many(5),o.el,L[5],many(5)>1?1:2):0;
    const sp=is(6)?x.a[6]/WK[6].length:0;o.v6=sp>0&&g>=3&&s>2?Math.floor(sp*.4/60+1e-9):0;o.v3=sp>0?Math.max(2,Math.min(Math.floor((L[6]-o.v6*60)/30),R0((sp-o.v6*60)/30))):0;
    o.steady=is(2)&&x.a[2]>0?Math.max(.5,Math.min(Math.floor(L[2]*2+1e-9)/2,r5(x.a[2]/many(2)))):0;o.fart=g<=3||s<=2||w%2===0;
    const sd=is(9)?WK[9].indexOf(d)%2+1:0;o.str=sd;o.jo=is(7)?WK[7].indexOf(d)+1:0;
    o.jn=is(7)&&x.a[7]>0?Math.min(Math.floor(L[7]/3),Math.max(3,R0(x.a[7]/WK[7].length/3))):0;o.mn=is(8)&&x.a[8]>0?Math.min(Math.floor(L[8]/5),Math.max(3,R0(x.a[8]/WK[8].length/5))):0;
    const rd=D.rounds[x.gy-1]-(x.wv<80?1:0);o.gym=sd&&g>=5&&(sd===2||WK[9].length===1)?1:0;o.circ=sd&&!o.gym&&g>=3&&x.left!==1?Math.max(1,rd):0;if(x.left===1)o.gym=0;
    o.sum=[o.easy,o.hn*o.hl,o.steady,o.ln*o.ll/1000,o.sn*o.sl/1000,o.en*o.el,o.v3*30+o.v6*60,o.jn*3,o.mn*5];
    o.train=go&&(o.sum.some(v=>v>0)||o.gym||o.circ);o.km=o.sum[0]+o.sum[2]+o.sum[3]+o.sum[4]+(o.sum[1]+o.sum[5]+o.sum[6])/1000;return o};
  P.wk=w=>{const t=Array(9).fill(0);let km=0;for(let d=0;d<7;d++){const o=P.at(w,d);o.sum.forEach((v,i)=>t[i]+=v);km+=o.km}return{t,km}};
  P.riseViolations=[];W.forEach((x,j)=>{x.easyBy=Array.from({length:7},(_,d)=>P.at(x.w,d).easy); // snapshot after rounding and meet-day exclusions
    x.r=P.wk(x.w);if(!j)return;const cap=D.rise*Math.max(...W.slice(Math.max(0,j-6),j).map(y=>y.r.km));while(x.r.km>cap+1e-8){const m=Math.max(...x.easyBy);if(m<.5)break;const d=x.easyBy.indexOf(m);x.easyBy[d]-=.5;x.r=P.wk(x.w)}if(x.r.km>cap+1e-8)P.riseViolations.push({week:x.w,km:x.r.km,cap})});P.total=L.map((_,i)=>W.reduce((s,x)=>s+x.r.t[i],0));P.km=W.reduce((s,x)=>s+x.r.km,0);P.max=Math.max(...W.map(x=>x.r.km));
  P.over=()=>{const r=[];for(const x of W)for(let d=0;d<7;d++)P.at(x.w,d).sum.forEach((v,i)=>{if(v>L[i]*(i?1.001:1.15)+(i?0:.3))r.push([x.w,d,i,v,L[i]])});return r};
  P.find=dn=>{const k=dn-start;return k<0||k>=7*end0?null:{w:Math.floor(k/7)+1,d:k%7}};
  return P}
// paces. times = seconds for 800, 1500, 3000, 5000 (0 = not known). Speeds in m/s
function paces(D,times,ev,g){const mins=[90,180,360,600];if(times.some((t,i)=>!Number.isFinite(t)||t<0||(t>0&&t<mins[i])))return null;const main=ev===1?[0,1,2,3]:ev===2?[1,0,2,3]:[2,3,1,0],i=main.find(k=>times[k]>0);if(i===undefined)return null;
  const V=D.RD[i]/times[i]/D.vf[i],ri=ev===1?0:ev===2?1:g>=6?3:2,race=times[ri]>0?D.RD[ri]/times[ri]:V*D.vf[ri];return{V,race,ri,from:D.RD[i]}}
const liPct=(g,l)=>g===3?.85:(l<=500?1:l<=800?.97:l<=1200?.95:.92)*(g===4?.93:1);
const clk=(s,t)=>{s=Math.round(s*(t?10:1))/(t?10:1);const m=Math.floor(s/60),r=s-m*60;return m?`${m}:${t?r.toFixed(1).padStart(4,'0'):String(Math.round(r)).padStart(2,'0')}`:(t?r.toFixed(1):Math.round(r))+' s'};
const sec=t=>{t=String(t||'').trim().replace(',','.');if(!/^(\d+:)?\d+(\.\d+)?$/.test(t))return 0;const p=t.split(':');return p.length>1?(+p[1]<60?+p[0]*60+ +p[1]:NaN):+p[0]};
root.ENG={make,day,iso,R0,paces,liPct,clk,sec};if(typeof module!=='undefined')module.exports=root.ENG;
})(typeof window!=='undefined'?window:globalThis);
