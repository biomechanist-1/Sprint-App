// Biomechanics Distance App. data.js = numbers and words, engine.js = the plan, this file = the pages.
{
D.CO=D.CO.map(c=>c[0]==='#'?c:'#'+c);
const $=s=>document.querySelector(s), main=$('#main'), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const {make,day,iso,paces,liPct,clk,sec}=ENG, MON=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], LD=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const missing=window.__missing=new Set();
const T=s=>{if(S.lang!=='es'||!s)return s;const x=ES[s];if(x===undefined){if(/[a-z]{3}/i.test(s)||/^[A-Z]?[a-z]+$/.test(s)&&!/^(kg|km|g|m)$/.test(s))missing.add(s);return s}return x};
const H=s=>esc(T(s));
const today=()=>{const d=new Date();return day(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)};
const dt=n=>{const d=new Date(n*864e5);return `${d.getUTCDate()} ${T(MN[d.getUTCMonth()])}`}, dty=n=>dt(n)+' '+new Date(n*864e5).getUTCFullYear(), wd=n=>(n+3)%7;
const nf=(v,d=0)=>Number(v||0).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);

/* ---------- storage: this phone first, and the owner's private store when the page has one ---------- */
const COL=['set','athletes','checks','results','tests'], KEY='bcd_v1', DBN=c=>'d_'+c;
let S={lang:'en'}, A={}, C={}, R={}, X={}; // set, athletes, checks by day, results, tests
const box={set:{},athletes:{},checks:{},results:{},tests:{}}; let db=null, wait={};
const loadLocal=()=>{try{const j=JSON.parse(localStorage.getItem(KEY)||'{}');for(const c of COL)Object.assign(box[c],j[c]||{})}catch(e){}};
const saveLocal=()=>{try{localStorage.setItem(KEY,JSON.stringify(box))}catch(e){}};
const alive=c=>Object.fromEntries(Object.entries(box[c]).filter(([,v])=>!v.del).map(([k,v])=>[k,v.d]));
const sync=()=>{S=Object.assign({lang:'en',g:4,ath:'',groups:{},lim:{},tg:{},meets:null},(box.set.main&&box.set.main.d)||{});A=alive('athletes');C=alive('checks');R=alive('results');X=alive('tests');cache={}};
const push=(c,id)=>{if(!db)return;const k=DBN(c)+'/'+id;if(wait[k]){wait[k]=2;return}wait[k]=1;
  Promise.resolve(db.doc(k).set(JSON.parse(JSON.stringify(box[c][id])))).catch(()=>toast(T('Saved on this phone only. It did not reach your account.'))).then(()=>{const again=wait[k]===2;delete wait[k];if(again)push(c,id)})};
const put=(c,id,d)=>{box[c][id]={d,t:Date.now()};saveLocal();push(c,id);cache={}};
const drop=(c,id)=>{box[c][id]={del:1,d:{},t:Date.now()};saveLocal();push(c,id);sync()};
const saveS=()=>put('set','main',S);
async function connect(){}

/* ---------- who and which plan ---------- */
const AGES=['up to 6','7 to 8','9 to 10','11 to 12','13 to 14','15 to 16','17 to 19','20 and up'], PER=['Single','Double','Triple'], SX=['Boys / Men','Girls / Women'];
const grp=g=>Object.assign({},D.DEF[g],{ev:1,sex:0,start:'2026-09-07',meetsIn:true,tot:''},S.groups[g]||{});
const TGT=(g,sx)=>(S.tg&&S.tg[g+'-'+sx])||(D.TG[g]||[])[sx]||[0,0,0,0];
const meetsL=()=>(S.meets||D.MEETS);
const gi=x=>D.GR.indexOf(x);
let cache={};
const daysOf=(a,q)=>{const ad=a&&(a.wd&&a.wd.length||+a.days),w=ad?(a.wd&&a.wd.length?a.wd:DD[+a.days]):q.wd&&q.wd.length?q.wd:DD[+q.days];return{wd:w,days:w.length,on:Object.assign({},q.on,a&&a.on)}};
function planOf(id,g,form){ // id = athlete or '' for the group g
  const a=form||(id?A[id]:null); g=a?+a.g:g; const k=(id||'g')+g; if(!form&&cache[k])return cache[k];
  const q=grp(g),ms=meetsL().map(m=>({f:day(m[0]),t:day(m[1]||m[0]),ty:m[2],nm:m[3],ve:m[4],a:m[5]?gi(m[5]):0,b:m[6]?gi(m[6]):7}));
  const pv=(n,d)=>a&&a[n]!==undefined&&a[n]!==''&&a[n]!==null?a[n]:d;
  const cfg={g,type:+pv('type',q.type),n:+pv('n',q.n),days:+pv('days',q.days),start:day(q.start),ev:+pv('ev',q.ev)||1,sex:+pv('sex',q.sex),peaks:(a&&a.peaks&&a.peaks.some(x=>x)?a.peaks:q.peaks)||[],meetsIn:q.meetsIn,tot:+pv('tot',q.tot)||0,meets:ms,...daysOf(a,q),hol:S.hol||[day('2026-12-21')],lim:S.lim.lim};
  const P=make(D,cfg); P.cfg=cfg; P.name=a?a.name:D.GR[g];
  const own=a?[0,1,2,3].map(i=>{const b=form?0:bestT(id,D.RD[i]);return b||sec(a['t'+i])||0}):[0,0,0,0]; P.own=own.some(x=>x>0);
  P.pc=g<3?null:paces(D,P.own?own:TGT(g,cfg.sex),cfg.ev,g); return form?P:cache[k]=P}
const cur=()=>planOf(S.ath&&A[S.ath]?S.ath:'',S.g);
const evName=P=>P.g<3?T('All the running'):P.g===3?T('Middle distance'):D.EV[P.ev-1]+' m';
const who=P=>(S.ath&&A[S.ath]?esc(A[S.ath].name)+' · ':'')+`${D.GR[P.g]} · ${esc(evName(P))} · ${H(SX[P.sex])}`;

/* ---------- the session in words ---------- */
const NM=D.NM, MK=['ci','sq','di','tr','x','tr0','sq0','di0','ci0'];
const COLR={warm:'#607D8B',gym:'#6D4C41',circ:'#8D6E63',flex:'#00796B'};
const pk=(v,l)=>clk(l/v,l<=400), kmp=v=>clk(1000/v); // a run of l metres, and a km, at speed v
const rng=(P,a,b)=>P.pc?`${kmp(P.pc.V*b).replace(' s','')} - ${kmp(P.pc.V*a)} ${T('a km')}`:'';
const rest={li:l=>l<=400?'90 s easy jog':l<=600?'2 min easy jog':l<=1000?'2-3 min easy jog':'3 min easy jog',sp:l=>l<=200?'90 s to 2 min walk':l<=300?'3 min walk':l<=400?'4-5 min walk':'4-5 min walk and jog'};
function items(P,o){ const x=o.x,L=[],g=P.g,pc=P.pc; if(o.st!==0||!o.train)return L;
  const add=(k,n,t,c,l)=>L.push({k,n,t,c,l}),hard=o.hn||o.v3||o.sn||o.ln||o.en||o.steady,dr=D.DRL[(o.w+o.d)%3];
  if(P.kid){add('warm','Warm-up',T('Chasing game, joint mobility, 2 x 20 m skips'),COLR.warm);
    if(o.v3)add('sp','Fast runs',`${o.v3} x 30 m, ${T('as a relay or a race')}`,D.CO[6]);
    if(o.easy)add('easy','Running game',`${T(D.KG[(o.w*3+o.d)%10])}. ${T('About')} ${nf(o.easy,1)} km ${T('in all, walking when they want')}`,D.CO[0]);
    if(o.hn)add('hill','Hills',`${o.hn} x ${o.hl} m`,D.CO[1])}
  else if(hard)add('warm','Warm-up',`${T('Easy jog, joint mobility')}. ABC: ${dr.map(T).join(', ')}. ${T('3-4 strides of 60 m')}`,COLR.warm);
  if(!P.kid){
    if(o.v3)add('sp','Speed',`${o.v3} x 30 m${o.v6?` + ${o.v6} x 60 m`:''} (${o.sum[6]} m), ${T('fast and relaxed')}. ${T('Walk back')}, ${T('1-2 min')}`,D.CO[6]);
    if(o.hn)add('hill','Hills',`${o.hn} x ${o.hl} m (${o.sum[1]} m), ${T(o.hl>60?'strong, tall, about 85%':'fast, about 90-95%')}. ${T('Walk down')}`,D.CO[1]);
    if(o.sn)add('race','Race-pace runs',`${o.sn} x ${o.sl} m${pc?` ${T('in')} ${pk(pc.race,o.sl)}`:''} (${nf(o.sum[4],1)} km). ${T('Rest')}: ${T(rest.sp(o.sl))}`,D.CO[4]);
    if(o.ln)add('li',g===3?'Pace runs':'Long intervals',`${o.ln} x ${o.ll} m${pc?` ${T('in')} ${pk(pc.V*liPct(g,o.ll),o.ll)}`:''} (${nf(o.sum[3],1)} km)${g===3?', '+T('relaxed, all the same time'):''}. ${T('Rest')}: ${T(rest.li(o.ll))}`,D.CO[3]);
    if(o.en)add('se','Speed endurance',`${o.en} x ${o.el} m (${o.sum[5]} m), ${T('about 90-95% of their best')}. ${T('Rest')}: ${T(o.el<=100?'2-3 min':'4-5 min')}`,D.CO[5]);
    if(o.steady)add('st',o.fart?'Fartlek':'Steady run',o.fart?`${nf(o.steady,1)} km: ${T(g<=3?'1 min faster, 2 min easy, again and again':x.step<=3?'2 min faster, 2 min easy, again and again':'1 min faster, 1 min easy, again and again')}`:`${nf(o.steady,1)} km, ${T('strong but under control')}${pc?`, ${rng(P,.8,.87)}`:''}`,D.CO[2]);
    const jl=D.JU[g<=2?0:g<=5?1:2],md=()=>{if(o.jn)add('jump','Jumps',`${T('3 exercises')}, ${o.jn} ${T('each')}:`,D.CO[7],jl[(o.w+o.jo)%2]);if(o.mn)add('mb','Med ball',`${T('5 different throws')}, ${o.mn} ${T('each')}:`,D.CO[8],D.MBT)};
    if(!hard)add('warm','Warm-up',`${T('Joint mobility')}. ABC: ${dr.map(T).join(', ')}`,COLR.warm);
    md();
    if(o.gym)add('gym','Gym',`${T('6 exercises')}, ${T(D.gymT[g===5?0:1][x.gy-1])}:`,COLR.gym,D.GYM);
    if(o.circ)add('circ','Circuit',`${T('Circuit')} ${o.str===1?'A':'B'}: ${T('10 exercises, 15 reps each')}, ${o.circ} ${T(o.circ===1?'round':'rounds')}`,COLR.circ);
    if(o.easy)add('easy',hard?'Easy running today':o.long?'Long easy run':'Easy run',hard?`${nf(o.easy,1)} km ${T('in all: part in the warm-up, the rest to cool down')}`:`${nf(o.easy,1)} km, ${T('can talk while running')}${pc&&g>3?`, ${rng(P,.65,.75)}`:''}`,D.CO[0]);
  }else{ if(o.jn)add('jump','Jumps',`${T('3 exercises')}, ${o.jn} ${T('each')}:`,D.CO[7],D.JU[0][o.w%2]);if(o.mn)add('mb','Med ball',`${T('5 different throws')}, ${o.mn} ${T('each')}:`,D.CO[8],D.MBT);
    if(o.str)add('circ','Strength games',T('10 minutes: bear walk, crab walk, wheelbarrow, tug of war, climbing'),COLR.circ)}
  add('flex','Stretch',T(P.kid?'5 minutes easy stretch':'15 minutes: calves, hamstrings, hips, back'),COLR.flex);
  return L}
function notes(P,o){if(o.st||!o.train||P.kid)return'';const h=[];
  if(o.v3)h.push('Speed first, always with fresh legs.');if(o.sn||o.ln)h.push('Same time for every run. If two in a row are slower, stop there.');if(o.sn)h.push('No track today? Run the time, not the metres.');if(o.easy&&!(o.sn||o.ln))h.push('Easy means easy: they can talk.');if(o.steady)h.push('The steady run comes last.');if(o.jn)h.push('Jumps: land soft and quiet.');
  return `<details data-k="how"><summary>${H('How to do it')}</summary><div><ul>${h.map(s=>`<li>${H(s)}</li>`).join('')}</ul></div></details>`}
const dayCard=(P,o)=>{ if(!o||o.off)return `<p>${H('Outside the season.')}</p>`;
  if(o.st===1)return `<div class="cmp">${H('Competition')}: ${esc(o.meet.nm)}</div><p>${H('See Meet day in More for the plan of the day.')}</p>`;
  if(o.st===2)return `<div class="eve">${H('Day before the meet: rest, or 10-15 minutes very easy and 3 strides.')}</div>`;
  if(o.st===3)return `<div class="eve">${H('They raced the whole weekend: rest, or 15-20 minutes very easy.')}</div>`;
  if(!o.train)return `<p>${H('Rest day.')}</p>`;
  return items(P,o).map(i=>`<div class="it" style="--c:${i.c}"><small>${H(i.n)}</small><div>${esc(i.t)}${i.l?`<ul>${i.l.map(s=>`<li>${H(s)}</li>`).join('')}</ul>`:''}</div></div>`).join('')+notes(P,o)};
const main1=o=>o.sn?`${o.sn} x ${o.sl} m`:o.ln?`${o.ln} x ${o.ll} m`:o.en?`${o.en} x ${o.el} m`:o.hn?`${T('Hills')} ${o.hn} x ${o.hl} m`:o.steady?`${T(o.fart?'Fartlek':'Steady run')} ${nf(o.steady,1)} km`:o.long?T('Long easy run'):T('Easy run');
const sumLine=(o,P)=>P&&P.kid?`${T('Running games')}, ${nf(o.km,1)} km`:`${main1(o)} · ${nf(o.km,1)} km ${T('in all')}`;

/* ---------- the season graph: every line shows, never one under another ---------- */
const mark=(k,x,y,c,r=4.2)=>({sq:`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" fill="${c}"/>`,sq0:`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" fill="#fff" stroke="${c}" stroke-width="2"/>`,ci:`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,ci0:`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${c}" stroke-width="2"/>`,tr:`<path d="M${x} ${y-r-1}l${r+1} ${2*r}h${-2*r-2}z" fill="${c}"/>`,tr0:`<path d="M${x} ${y-r-1}l${r+1} ${2*r}h${-2*r-2}z" fill="#fff" stroke="${c}" stroke-width="2"/>`,di:`<path d="M${x} ${y-r-1}l${r+1} ${r+1}l${-r-1} ${r+1}l${-r-1} ${-r-1}z" fill="${c}"/>`,di0:`<path d="M${x} ${y-r-1}l${r+1} ${r+1}l${-r-1} ${r+1}l${-r-1} ${-r-1}z" fill="#fff" stroke="${c}" stroke-width="2"/>`,x:`<path d="M${x-r} ${y-r}l${2*r} ${2*r}m0 ${-2*r}l${-2*r} ${2*r}" stroke="${c}" stroke-width="2.6" fill="none"/>`})[k];
const SC=['','#dcebcf','#d5e6f6','#fbdcc6','#e6d5f2'], SD=['','#48752b','#226199','#b4510c','#6b2f9c'], SN=['','General','Specific','Pre-competition','Competition'];
function graph(P){ const W=P.w,n=W.length,vw=Math.min((main.clientWidth-parseFloat(getComputedStyle(main).paddingLeft)*2-28)||310,846),big=ui.big?Math.max(vw,n*30):vw,l=36,r=8,cw=(big-l-r)/n,top=104,h=230,bot=top+h,X0=w=>l+(w-.5)*cw,Y=v=>bot-v*h;
  const tw=W.map(x=>x.r.km),mx=Math.max(...tw,1); let s=`<text x="${l-5}" y="${top-12}" text-anchor="end">${H('Top')}</text>`;
  P.macros.forEach(M=>{const a=l+(M.start-1)*cw;s+=`<text x="${a+2}" y="14" style="font-weight:800">${H('Macro')} ${M.m+1} · ${M.len} ${H('wks')}</text>`;let w=M.start;[[1,M.gen],[2,M.spec],[3,M.pre],[4,M.comp]].forEach(([k,c])=>{if(!c)return;const x=l+(w-1)*cw;s+=`<rect x="${x}" y="${top}" width="${c*cw}" height="${h}" fill="${SC[k]}"/><rect x="${x+.7}" y="22" width="${c*cw-1.4}" height="22" rx="4" fill="${SD[k]}"/><text x="${x+c*cw/2}" y="38" text-anchor="middle" style="fill:#fff">${c*cw>75?H(SN[k])+' ':''}${c}</text>`;w+=c})});
  [0,.5,1].forEach(v=>s+=`<path d="M${l} ${Y(v)}H${big-r}" stroke="#fff" stroke-width="1.5"/><text x="${l-5}" y="${Y(v)+4}" text-anchor="end">${v*100}%</text>`);
  W.forEach((x,i)=>s+=`<rect x="${X0(x.w)-cw*.34}" y="${Y(tw[i]/mx*.9)}" width="${cw*.68}" height="${tw[i]/mx*.9*h}" fill="#7f8ba0" opacity=".28"/>`);
  P.macros.slice(0,-1).forEach(M=>s+=`<path d="M${l+M.end*cw} ${top}V${bot}" stroke="#0d1a2e" stroke-dasharray="5 4"/>`);
  const shown=NM.map((_,i)=>i).filter(i=>P.lim[i]>0), off={};
  W.forEach(x=>{const m={};shown.forEach(i=>{if(x.g[i]<=0)return;const k=Math.round(x.g[i]*50);(m[k]=m[k]||[]).push(i)});Object.values(m).forEach(a=>a.forEach((i,j)=>{(off[i]=off[i]||{})[x.w]=(j-(a.length-1)/2)*4}))});
  shown.forEach(i=>{const dim=ui.only>=0&&ui.only!==i;let p='',open=false,ms='';W.forEach(x=>{const v=x.g[i];if(v<=0){open=false;return}const X=X0(x.w),y=Math.max(top+3,Y(v)+(off[i][x.w]||0));p+=(open?'L':'M')+X.toFixed(1)+' '+y.toFixed(1);open=true;if(x.top[i]){const k=shown.filter(j=>j<i&&x.top[j]).length;ms+=mark(MK[i],X,y,D.CO[i],3.4)+mark(MK[i],X,top-10-k*13,D.CO[i],4.3)}else if(x.w%3===i%3||ui.only===i)ms+=mark(MK[i],X,y,D.CO[i],3.1)});
    s+=`<g opacity="${dim?.1:1}"><path d="${p}" fill="none" stroke="${D.CO[i]}" stroke-width="${ui.only===i?3.4:2.2}" stroke-linejoin="round"/>${ms}</g>`});
  const st=ui.big?1:n>40?4:3;let lm=-1,lx=-1;
  W.forEach(x=>{if((x.w-1)%st===0)s+=`<text x="${X0(x.w)}" y="${bot+15}" text-anchor="middle">${x.w}</text>`;const m=new Date((x.mon+3)*864e5).getUTCMonth();if(m!==lm){const mx0=X0(x.w)-cw/2,end=mx0>big-34;if(mx0-lx>=27||lx<0){s+=`<text x="${end?big-2:mx0}" y="${bot+32}"${end?' text-anchor="end"':''}>${H(MN[m])}</text>`;lx=mx0}lm=m}});
  P.macros.forEach(M=>{if(M.peak)s+=`<text x="${X0(M.end)}" y="${bot+50}" text-anchor="end" style="fill:#c62828;font-weight:800">★ ${dt(M.peak.d)}</text>`});
  const nw=P.find(today()),sel=W[ui.w-1];
  if(nw)s+=`<path d="M${X0(nw.w)} ${top-6}V${bot}" stroke="#009e60" stroke-width="3" opacity=".75"/>`;
  if(sel)s+=`<rect x="${l+(ui.w-1)*cw}" y="${top}" width="${cw}" height="${h}" fill="none" stroke="#0d1a2e" stroke-width="2"/>`;
  s+=W.map(x=>`<rect data-a="wk" data-v="${x.w}" x="${l+(x.w-1)*cw}" y="${top}" width="${cw}" height="${h+20}" fill="transparent"/>`).join('');
  return `<div class="scroll" id="gs"><svg class="g" width="${big}" height="${bot+58}" role="img" aria-label="${H('Season graph')}">${s}</svg></div>
  <div class="lg">${NM.map((t,i)=>shown.includes(i)?`<button data-a="only" data-v="${i}" class="${ui.only>=0&&ui.only!==i?'off':''}"><svg width="22" height="14"><path d="M0 7h22" stroke="${D.CO[i]}" stroke-width="2"/>${mark(MK[i],11,7,D.CO[i],4)}</svg>${H(t)}</button>`:`<span class="none">${H(t)}: ${H('none for')} ${D.GR[P.g]}</span>`).join('')}</div>`}

/* ---------- pages ---------- */
const ui={wo:-1,p:'today',w:0,d:-1,only:-1,big:false,open:new Set(),ctab:'before',cday:0,ath:'',lib:'',mf:'',lg:-1};
const ic={today:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',plan:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 2v5M16 2v5"/>',check:'<path d="M4 12l5 5L20 6"/>',athletes:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 4a4 4 0 010 8M18 14c3 1 4 3 4 7"/>',more:'<path d="M4 6h16M4 12h16M4 18h16"/>'};
const NAV=[['today','Today'],['plan','Plan'],['check','Check in'],['athletes','Athletes'],['more','More']];
// ---- your week: which days, and the work of each day. Simple: tap a day, switch its work on or off.
const DD={3:[0,2,4],4:[0,1,2,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5]},EVK=-1;
const WK=[6,4,3,5,2,1,0,9,7,8].map(i=>[i,i===0?'Long easy run':i===9?'Strength':NM[i],i===9?COLR.gym:D.CO[i]]);
const workN=(P,k,l)=>k===3&&P.g===3?'Pace runs':l;
const dayPick=(P,own)=>{if(P.dead)return'';const mv=WK.some(([k])=>P.mine(k))||Object.values(P.cfg.evd||{}).some(l=>l.length),many=false,K=WK.filter(([k])=>k===9||P.lim[k]>0);
  const evt=d=>many&&((P.cfg.evd||{})[d]||[]).length?': '+P.cfg.evd[d].map(e=>T(D.EV[e-1])).join(' + '):'';
  return `<p><b>1. ${H('How many days a week?')}</b></p><div class="chips three">${[3,4,5,6].map(x=>`<button class="chip ${own!==false&&P.days===x?'on':''}" data-a="wdn" data-v="${x}">${x}</button>`).join('')}${own===null?'':`<button class="chip ${own?'':'on'}" data-a="wdn" data-v="0">${H('As the group')}</button>`}</div>
  <p><b>2. ${H('Which days?')}</b></p><div class="chips wd">${MON.map((x,d)=>`<button class="chip ${P.wd.includes(d)?'on':''}" data-a="wd" data-v="${d}" aria-pressed="${P.wd.includes(d)}" aria-label="${H(LD[d])}">${H(x)}</button>`).join('')}</div>
  <p><b>3. ${H('What work on each day?')}</b> <span class="sm">${H('Tap a day to change it.')}</span></p><div class="wkc">${P.wd.map(d=>{const on=K.filter(([k])=>P.week[k].includes(d)),op=ui.wo===d;
    return `<div class="wkr ${op?'op':''}"><button class="wkh" data-a="wo" data-v="${d}" aria-expanded="${op}"><b>${H(LD[d])}</b><span>${on.length?on.map(([k,l,c])=>`<i style="--c:${c}">${H(workN(P,k,l))}${k===EVK?esc(evt(d)):''}</i>`).join(''):`<em>${H('No work on this day. Tap to add some.')}</em>`}</span></button>${op?`<div class="wke">${K.map(([k,l,c])=>{const y=P.week[k].includes(d);return `<button class="sw ${y?'on':''}" style="--c:${c}" data-a="onw" data-k="${k}" data-v="${d}" role="switch" aria-checked="${y}"><span>${H(workN(P,k,l))}</span><i></i></button>`}).join('')}
      ${many&&P.week[EVK].includes(d)?`<p><b>${H('Which event on this day?')}</b></p><div class="chips">${[].sort().map(x=>{const m=((P.cfg.evd||{})[d]||[]).includes(x);return `<button class="chip ${m?'on':''}" data-a="evd" data-k="${d}" data-v="${x}" aria-pressed="${m}">${H(D.EV[x-1])}</button>`}).join('')}<button class="chip ${((P.cfg.evd||{})[d]||[]).length?'':'on'}" data-a="evd" data-k="${d}" data-v="0">${H('The plan picks')}</button></div>`:''}</div>`:''}</div>`}).join('')}</div>
  ${hard(P)}<p class="sm">${H('The days share the work of the week. No session goes over the limit of the age.')} ${H('Easy running is included where the load limit permits.')}</p>${mv?`<button class="btn g full" data-a="onreset">${H('Back to the days of the plan')}</button>`:''}`};
// the heavy days should not stand side by side: a word, never a lock
const hard=P=>{const h=P.wd.filter(d=>[3,4,5].some(k=>P.lim[k]>0&&P.week[k].includes(d))),b=h.filter(d=>h.includes(d+1)).map(d=>`${T(LD[d])} ${T('and')} ${T(LD[d+1])}`);return b.length?`<div class="warn">${H('Two hard days together')}: ${esc(b.join(', '))}. ${H('An easier day between them is better. You decide.')}</div>`:''};
const dayFold=(P,own)=>`<details data-k="days"><summary><span>${H('Choose the days and the work')}<small>${P.wd?P.wd.map(d=>H(MON[d])).join(' · '):''}</small></span></summary><div>${dayPick(P,own)}</div></details>`;
const wkKv=P=>{const x=P.w[ui.w-1],q=x.r.t[3]+x.r.t[4]+(x.r.t[5]+x.r.t[6]+x.r.t[1])/1000;return [[nf(x.r.km,1),'km of running'],[nf(x.r.t[0],1),'easy km'],[nf(x.r.t[2],1),'steady km'],[nf(q,1),'fast km']]};
const weekBlock=P=>{const x=P.w[ui.w-1];if(!x)return'';const t=today();if(ui.d<0||ui.d>6)ui.d=x.mon<=t&&t<x.mon+7?t-x.mon:0;
  const tags=[x.left?'come-down':'',x.big?'meet week':'',x.hol?'holiday: easy week':'',!x.left&&x.pos===x.cl&&x.cl>1?'easy week':'',x.top.some(Boolean)?'top week':''].filter(Boolean);
  const os=[0,1,2,3,4,5,6].map(d=>P.at(x.w,d)),o=os[ui.d];
  return `<div id="week" class="wk st${x.st}"><h2>${H('Week')} ${x.w} ${H('of')} ${P.weeks}</h2><p>${dt(x.mon)} - ${dty(x.mon+6)} · ${H('macro')} ${x.m+1}, ${H('week')} ${x.k}</p><div class="tags"><span>${H(SN[x.st])}</span>${tags.map(s=>`<span>${H(s)}</span>`).join('')}</div></div>
  <div class="row"><button class="btn g" data-a="wkstep" data-v="-1">‹ ${H('Before')}</button><button class="btn g" data-a="wknow">${H('This week')}</button><button class="btn g" data-a="wkstep" data-v="1">${H('Next')} ›</button></div>
  <div class="kv">${wkKv(P).map(([v,l])=>`<div><span class="big">${v}</span><small>${H(l)}</small></div>`).join('')}</div>
  <div class="days">${os.map((q,d)=>`<button data-a="d" data-v="${d}" class="${d===ui.d?'on':''} ${q.st===1?'comp':!q.train&&q.st<2?'rest':''} ${q.date===t?'now':''}">${H(MON[d])}<small>${new Date(q.date*864e5).getUTCDate()}</small></button>`).join('')}</div>
  <h3>${H(LD[ui.d])} ${dt(o.date)}</h3>${o.st===0&&o.train?`<p class="sm">${esc(sumLine(o,P))}</p>`:''}<div style="margin-top:10px">${dayCard(P,o)}</div>`};
const nextPeak=(P,t)=>{const M=P.macros.find(M=>M.peak?M.peak.d>=t:P.cfg.start+M.end*7-2>=t);return M&&{d:M.peak?M.peak.d:P.start+M.end*7-2,nm:M.peak?M.peak.nm:T('Natural peak of the plan'),real:!!M.peak}};
const advOf=c=>{if(!c||!['pain','sleep','energy','sore'].some(k=>c[k]))return'';if(c.pain==='Yes'||+c.p10>=4)return'HOLD';if(!(c.pain&&c.sleep&&c.energy&&c.sore))return'INC';return c.sleep==='Poor'||c.energy==='Low'||c.sore==='High'?'LESS':'READY'};
const AV={READY:'Ready',LESS:'Less work?',HOLD:'Hold, look at it first',INC:'Not finished'};
const aList=()=>Object.entries(A).sort((a,b)=>a[1].g-b[1].g||a[1].name.localeCompare(b[1].name));

const pages={
today(){const P=cur(),t=today(),f=P.find(t),np=nextPeak(P,t),hr=new Date().getHours(),o=f&&P.at(f.w,f.d),al=aList(),ck=C['d'+iso(t)]||{};
  const nm=P.meets.filter(m=>m.f>=t).sort((a,b)=>a.f-b.f)[0];
  return `<p class="sm">${H(LD[wd(t)])}, ${dty(t)}</p><h1>${H(hr<12?'Good morning, Coach':hr<18?'Good afternoon, Coach':'Good evening, Coach')}</h1>
  <button class="ath" data-a="go" data-v="plan"><span><b>${who(P)}</b><small>${H(PER[P.n-1])} · ${H(D.TYPES[P.type])}</small></span><small>${H('Change')} ›</small></button>
  ${P.bad?`<div class="warn">${H(P.bad==='peaks'?'Pick the peak meets of this group on Plan.':'Check the peak meets on Plan: a macro is too short, or the season is too long.')}</div>`:''}
  ${np?`<div class="hero"><div class="n">${Math.floor((np.d-t)/7)}<small>${H('wks')}</small>${(np.d-t)%7}<small>${H('days')}</small></div><div><span>${H('To the next peak')}</span><b>★ ${esc(np.nm).replace(/\//g,'/&#8203;')}</b><span>${dty(np.d)}</span></div></div>`:''}
  ${nm&&(!np||nm.nm!==np.nm)?`<p><b>${H('Next meet')}:</b> ${esc(nm.nm)}, ${dt(nm.f)}</p>`:''}
  <h2>${H("Today's work")}</h2>${f?`<p class="sm">${H('Week')} ${f.w} ${H('of')} ${P.weeks} · ${H(SN[o.x.st])}${o.st===0&&o.train?' · '+esc(sumLine(o,P)):''}</p>`:''}<div class="card">${f?dayCard(P,o):`<p>${H('Outside the season.')}</p>`}</div>
  <h2>${H('Athletes today')}</h2>${al.length?`<div class="chips">${al.map(([id,a])=>`<button class="chip" data-a="ckopen" data-v="${id}"><span style="display:flex;gap:8px;align-items:center"><i class="dot ${advOf(ck[id])}"></i>${esc(a.name)}</span></button>`).join('')}</div><button class="btn full" data-a="go" data-v="check">${H('Check in the athletes')}</button>`:`<p>${H('No athletes yet. Add them once and the check-in, the log and the results fill from there.')}</p><button class="btn full" data-a="addath">${H('Add an athlete')}</button>`}`},

plan(){const P=cur(),g=P.g,q=grp(g),a=S.ath&&A[S.ath],t=today();if(!ui.w){const f=P.find(t);ui.w=f?f.w:1}if(ui.w>P.weeks)ui.w=P.weeks||1;
  const ms=meetsL().filter(m=>m[3]),opt=(v,l,s)=>`<option value="${esc(v)}"${String(v)===String(s)?' selected':''}>${esc(l)}</option>`;
  const ch=(k,v,l,s,on)=>`<button class="chip ${on?'on':''}" data-a="gset" data-k="${k}" data-v="${v}">${H(l)}${s?`<small>${H(s)}</small>`:''}</button>`;
  const fit=['Single','Single','Single','Single','Double','Double','Double','Triple'][g];
  return `<section class="set"><h2>${H('Who is the plan for?')}</h2><div class="groups">${D.GR.map((x,i)=>`<button class="chip ${i===g&&!a?'on':''}" data-a="grp" data-v="${i}">${x}<small>${H(AGES[i])}</small></button>`).join('')}</div>
  ${aList().length?`<label class="f" style="margin-bottom:0">${H('Or one athlete')}<select id="pAth" data-c="path">${opt('',T('The whole group'),S.ath||'')}${aList().map(([id,x])=>opt(id,x.name,S.ath||'')).join('')}</select></label>`:''}
  ${a?`<p>${H('This is the own plan of this athlete.')} <button class="btn full" data-a="athopen" data-v="${S.ath}">${H('Change this athlete')}</button></p>`:`
  <details data-k="setup"><summary><span>${H('Set up this plan')}<small>${D.GR[g]} · ${esc(evName(P))} · ${H(SX[P.sex])} · ${H(PER[P.n-1])} · ${H(D.TYPES[P.type])} · ${P.days} ${H('days')}</small></span></summary><div>
  ${g>=4?`<h3>${H('Races')}</h3><div class="chips">${D.EV.map((x,i)=>ch('ev',i+1,x+' m','',P.ev===i+1)).join('')}</div><p class="sm">${H(['Fast middle distance.','Middle distance, longer side.','Distance. Under 18 the 3000 is the longest race.'][P.ev-1])}</p>`:`<p class="sm">${H('Up to U13 everybody does the same running. The group is chosen from U15.')}</p>`}
  <h3>${H('Boys or girls')}</h3><div class="chips">${SX.map((x,i)=>ch('sex',i,x,'',q.sex===i)).join('')}</div>
  <h3>${H('How many peaks?')}</h3><div class="chips">${PER.map((x,i)=>ch('n',i+1,x,['1 peak','2 peaks','3 peaks'][i],P.n===i+1)).join('')}</div><p class="sm">${H('Good fit for')} ${D.GR[g]}: ${H(fit)}. ${P.type===0?H("Kids' Athletics is always Single."):''}</p>
  <h3>${H('Plan type')}</h3><div class="chips">${D.TYPES.map((x,i)=>ch('type',i,x,'',P.type===i)).join('')}</div>
  ${dayFold(P,null)}
  <h3>${H('Put the meets in?')}</h3><div class="chips">${ch('meetsIn',1,'Yes','',q.meetsIn)}${ch('meetsIn',0,'No, the natural plan','',!q.meetsIn)}</div>
  ${q.meetsIn?[0,1,2].slice(0,P.n).map(i=>`<label class="f">${H('Peak meet')} ${i+1}<select id="pk${i}" data-c="peak" data-i="${i}">${opt('',T('Pick a meet'),q.peaks[i]||'')}${ms.map(m=>opt(m[3],dt(day(m[0]))+' · '+m[3],q.peaks[i]||'')).join('')}</select></label>`).join(''):''}
  <label class="f">${H('Season starts (a Monday)')}<input id="pStart" type="date" data-c="start" value="${q.start}"></label>
  <button class="btn full" data-a="done">${H('Done. Show me the plan')}</button></div></details>`}</section>
  ${P.bad?`<div class="warn">${H(P.bad==='peaks'?'Pick the peak meets in Set up this plan. Until then you see the natural length.':'Check the peak meets: a macro is shorter than 6 weeks, or the season is longer than 48.')}</div>`:''}
  ${P.dead?'':`<div class="sheet" id="gcard"><div class="row"><div><h3>${who(P)}</h3><small>${H(PER[P.n-1])} · ${H(D.TYPES[P.type])} · ${P.weeks} ${H('weeks')}</small></div><button class="chip" data-a="big">${H(ui.big?'Fit the screen':'Bigger')}</button></div>${graph(P)}<p><small>${H('Tap a week to see it. Tap a name to see only that line. The marks over the graph show the top week of each work. Grey bars = all the km.')}</small></p>${readout(P)}</div>
  ${weekBlock(P)}
  <details data-k="board"><summary>${H('The whole macrocycle, week by week')}</summary><div>${board(P)}</div></details>
  <details data-k="tot"><summary>${H('Season totals')}</summary><div>${totals(P,q,!a)}</div></details>`}`},

check(){const al=aList(),t=today();if(!ui.cday)ui.cday=t;const key='d'+iso(ui.cday),ck=C[key]||{};
  if(!al.length)return `<h1>${H('Check in')}</h1><p>${H('Add your athletes first. Then they are all here every day, ready to tap.')}</p><button class="btn full" data-a="addath">${H('Add an athlete')}</button>`;
  const head=`<h1>${H('Check in')}</h1><div class="row" style="margin-top:8px;flex-wrap:nowrap"><button class="btn g" data-a="cday" data-v="-1" aria-label="${H('Day before')}">‹</button><input type="date" id="cDate" data-c="cdate" value="${iso(ui.cday)}"><button class="btn g" data-a="cday" data-v="1" aria-label="${H('Day after')}">›</button></div>
  <div class="sub">${[['before','Before'],['after','After'],['report','Report']].map(([k,l])=>`<button data-a="ctab" data-v="${k}" class="${ui.ctab===k?'on':''}">${H(l)}</button>`).join('')}</div><p class="sm">${H(LD[wd(ui.cday)])} ${dty(ui.cday)}${ui.cday===t?' · '+H('today'):''}</p>`;
  const c3=(id,k,v,cls,l)=>`<button class="chip ${cls} ${String((ck[id]||{})[k])===String(v)?'on':''}" data-a="ck" data-id="${id}" data-k="${k}" data-v="${v}">${H(l||v)}</button>`;
  if(ui.ctab==='report')return head+report(al);
  if(ui.ctab==='before')return head+`<button class="btn b full" data-a="allgood">${H('Everybody is good')}</button>`+al.map(([id,a])=>{const c=ck[id]||{},v=advOf(c),w=workOf(id,ui.cday);
    return `<details data-k="c${id}" class="ck"><summary><i class="dot ${v}"></i><span>${esc(a.name)}<small>${esc(w.txt)}</small></span>${v?`<span class="adv ${v}">${H(AV[v])}</span>`:''}</summary><div><button class="btn full" data-a="good" data-id="${id}">${H('All good')}</button>
    <div class="q" style="margin-top:10px"><b>${H('Pain or ill')}</b><div class="chips">${c3(id,'pain','No','ok')}${c3(id,'pain','Yes','no')}</div><b>${H('Sleep')}</b><div class="chips">${c3(id,'sleep','Good','ok')}${c3(id,'sleep','Fair','md')}${c3(id,'sleep','Poor','no')}</div><b>${H('Energy')}</b><div class="chips">${c3(id,'energy','High','ok')}${c3(id,'energy','Normal','ok')}${c3(id,'energy','Low','no')}</div><b>${H('Soreness')}</b><div class="chips">${c3(id,'sore','None','ok')}${c3(id,'sore','Mild','md')}${c3(id,'sore','High','no')}</div></div>
    ${c.pain==='Yes'?`<p><b>${H('Where?')}</b></p><div class="chips">${['Foot','Ankle','Achilles','Shin','Calf','Knee','Hamstring','Hip or groin','Back','Sick'].map(x=>c3(id,'where',x,'no')).join('')}</div><p><b>${H('How much, 0 to 10?')}</b></p><div class="chips">${[1,2,3,4,5,6,7,8,9,10].map(x=>c3(id,'p10',x,'no',String(x))).join('')}</div>`:''}
    <p><b>${H('Your decision')}</b></p><div class="chips">${['Train as planned','Less work','Easy day','Rest','See therapist'].map(x=>c3(id,'dec',x,'')).join('')}</div>
    <label class="f">${H('Note')}<input id="n${id}" data-c="cnote" data-id="${id}" value="${esc(c.note)}"></label></div></details>`}).join('');
  return head+`<button class="btn b full" data-a="alldid">${H('Everybody did all of it')}</button>`+al.map(([id,a])=>{const c=ck[id]||{},w=workOf(id,ui.cday),s=SH[c.tr],tech=c.tech!==undefined&&c.tech!==''?+c.tech:s===undefined?null:Math.round(w.tech*s*10)/10;
    return `<details data-k="l${id}" class="ck"><summary><i class="dot ${s===undefined?'':s>=.75?'READY':s>0?'LESS':'HOLD'}"></i><span>${esc(a.name)}<small>${esc(w.txt)}</small></span>${c.tr?`<span class="adv INC">${H(c.tr)}</span>`:''}</summary><div><p><b>${H('Did they train?')}</b></p><div class="chips">${Object.keys(SH).map(x=>c3(id,'tr',x,SH[x]>=.75?'ok':SH[x]>0?'md':'no')).join('')}</div>
    ${w.tech?`<label class="f">${H('Km done')} <small>${H('planned')} ${w.tech}</small><input id="t${id}" inputmode="decimal" data-c="ctech" data-id="${id}" value="${tech===null?'':tech}"></label>`:''}
    <p><b>${H('Effort, 1 to 10')}</b></p><div class="chips">${[1,2,3,4,5,6,7,8,9,10].map(x=>c3(id,'eff',x,'',String(x))).join('')}</div>
    <p><b>${H('What you saw')}</b></p><div class="chips">${['Good today','Started too fast','Could not hold the pace','Heavy feet','Shoulders tight','Sitting, hips low','Strong finish'].map(x=>c3(id,'seen',x,'')).join('')}</div>
    ${s!==undefined&&s<1?`<p><b>${H('Why not all?')}</b></p><div class="chips">${['Tired','Pain','Sick','School','Travel','Rain','Meet','Came late','Did not come'].map(x=>c3(id,'why',x,'')).join('')}</div>`:''}
    <label class="f">${H('Note')}<input id="m${id}" data-c="cnote2" data-id="${id}" value="${esc(c.note2)}"></label></div></details>`}).join('')},

athletes(){if(ui.ath==='new'||ui.ath&&A[ui.ath]&&ui.edit)return athForm(ui.ath);if(ui.ath&&A[ui.ath])return athPage(ui.ath);
  const al=aList();return `<div class="row"><h1>${H('Athletes')}</h1><button class="btn" data-a="addath">+ ${H('Add')}</button></div>${al.length?al.map(([id,a])=>{const P=planOf(id),b=best(id,P);return `<button class="ath" data-a="athopen" data-v="${id}"><span><b>${esc(a.name)}</b><small>${D.GR[a.g]}${a.age?`, ${esc(a.age)} ${H('years')}`:''} · ${esc(evName(P))}</small></span>${b?`<span style="flex:none;text-align:right"><b>${ft(b.v)}</b><small>${b.ds} m</small></span>`:''}</button>`}).join(''):`<div class="card"><p>${H('Name, age, boy or girl, and one race time. That is enough: the season and the paces build themselves.')}</p><button class="btn full" data-a="addath">${H('Add an athlete')}</button></div>`}`},

more(){const t=[['paces','Paces','target times and training times','#c62828'],['results','Results','times and bests','#0a3a8c'],['meets','Meets','the season calendar','#6b2f9c'],['tests','Tests','Cuban tests, 12 to 16','#00695c'],['stages','Stages','from young to senior','#2e7d32'],['library','Exercises','running drills, strength, games','#1f3a93'],['warm','Warm-up','before and after','#455a64'],['safe','Safety','heat, road, growing bodies','#b4510c'],['mday','Meet day','how to warm up and race','#7b1fa2'],['limits','Limits','the numbers behind the plan','#226199'],['data','Your data','save a copy, load a copy','#37474f'],['sources','Sources','where the numbers come from','#6d4c41']];
  return `<h1>${H('More')}</h1><div class="tiles" style="margin-top:12px">${t.map(([k,n,x,c])=>`<button data-a="go" data-v="${k}" style="--c:${c}">${H(n)}<small>${H(x)}</small></button>`).join('')}</div><p class="sm" style="margin-top:20px">Biomechanics Distance App · ${H('test version')} 2 · 1 ${H('Jan')} 2027<br>© 2027 Ozari Williams · Biomechanics Track and Field</p><p class="sm">${H('Every athlete should be cleared by a doctor before starting. This is a guide, not medical advice.')}</p>`},

paces(){const P=cur(),a=S.ath&&A[S.ath],g=P.g,sx=P.sex,tt=TGT(g,sx),pc=P.pc;
  if(g<3)return back()+`<h1>${H('Paces')}</h1><p>${H('Up to U11 there are no paces. They run and play.')}</p>`;
  const row=(n,l,v)=>`<tr><td><b>${H(n)}</b></td><td>${l}</td><td class="n"><b>${v}</b></td></tr>`;
  return back()+`<h1>${H('Paces')}</h1><p>${who(P)}</p>${a?`<p>${H(P.own?'From the best times of this athlete.':'This athlete has no time yet, so the group target is used. Add a time on the athlete page.')}</p>`:`<div class="card"><h3>${H('Target times of this group')}</h3><p class="sm">${H('Type the time you want. All the training times change. The time of the main race is used first.')}</p><div class="two">${D.RD.map((d,i)=>`<label class="f">${d} m<input id="tg${i}" data-c="tg" data-i="${i}" value="${tt[i]?ft(tt[i]):''}"></label>`).join('')}</div>${S.tg&&S.tg[g+'-'+sx]?`<button class="btn g full" data-a="tgreset">${H('Back to the first times')}</button>`:''}</div>`}
  ${pc?`<h2>${H('Training times')}</h2><div class="sheet"><table>${row('Easy running','1 km',`${kmp(pc.V*.75)} - ${kmp(pc.V*.65)}`)}${row('Steady run','1 km',`${kmp(pc.V*.87)} - ${kmp(pc.V*.8)}`)}${[400,600,800,1000,1200,1600].slice(0,g===3?1:g===4?4:6).map((l,i)=>row(i?'':'Long intervals',l+' m',pk(pc.V*liPct(g,l),l))).join('')}${g>3?[200,300,400,500,600,800,1000].slice(0,P.ev===1?3:P.ev===2?5:7).map((l,i)=>row(i?'':'Race-pace runs',l+' m',pk(pc.race,l))).join(''):''}</table></div><p class="sm">${H('Worked out from the')} ${pc.from} m. ${H('Race pace is the')} ${D.RD[pc.ri]} m.</p>`:`<p>${H('Type at least one time.')}</p>`}`},

results(){const rs=Object.entries(R).sort((a,b)=>b[1].date.localeCompare(a[1].date)||a[1].ds-b[1].ds),al=aList();
  return back()+`<h1>${H('Results')}</h1>${al.length?resForm(''):`<p>${H('Add your athletes first.')}</p>`}${rs.length?`<h2>${H('All the results')}</h2>${rs.map(([id,r])=>resRow(id,r)).join('')}`:`<p>${H('No results yet.')}</p>`}`},

meets(){const gF=ui.mf,L=meetsL().map((m,i)=>({m,i})).sort((a,b)=>a.m[0].localeCompare(b.m[0]));const mo={};L.forEach(x=>{const k=x.m[0].slice(0,7);(mo[k]=mo[k]||[]).push(x)});const now=iso(today()).slice(0,7);
  return back()+`<h1>${H('Meets')}</h1><p>${H('Peak and Main cut the work of that week. Development: train through it. None: only on the calendar.')}</p><button class="btn full" data-a="addmeet">+ ${H('Add a meet')}</button>${Object.entries(mo).map(([k,v])=>`<details data-k="m${k}"><summary><span>${H(MN[+k.slice(5)-1])} ${k.slice(0,4)}<small>${v.length} ${H(v.length===1?'meet':'meets')}${k===now?' · '+H('this month'):''}</small></span></summary><div>${v.map(({m,i})=>`<div class="card" style="margin:8px 0"><b>${esc(m[3]||T('New meet'))}</b><br><small>${dt(day(m[0]))}${m[1]?' - '+dt(day(m[1])):''}${m[4]?' · '+esc(m[4]):''}</small><div class="chips">${['','Development','Main','Peak'].map(x=>`<button class="chip ${m[2]===x?'on':''}" data-a="mty" data-i="${i}" data-v="${x}">${H(x||'None')}</button>`).join('')}</div>
   ${ui.me===i?`<label class="f">${H('Name')}<input id="mn" data-c="mset" data-i="${i}" data-k="3" value="${esc(m[3])}"></label><div class="two"><label class="f">${H('From')}<input id="mf" type="date" data-c="mset" data-i="${i}" data-k="0" value="${m[0]}"></label><label class="f">${H('To')}<input id="mt" type="date" data-c="mset" data-i="${i}" data-k="1" value="${m[1]||''}"></label><label class="f">${H('Ages from')}<select id="ma" data-c="mset" data-i="${i}" data-k="5"><option value="">U7</option>${D.GR.slice(1).map(x=>`<option${m[5]===x?' selected':''}>${x}</option>`).join('')}</select></label><label class="f">${H('Ages to')}<select id="mb" data-c="mset" data-i="${i}" data-k="6"><option value="">Senior</option>${D.GR.slice(0,7).map(x=>`<option${m[6]===x?' selected':''}>${x}</option>`).join('')}</select></label></div><label class="f">${H('Place')}<input id="mp" data-c="mset" data-i="${i}" data-k="4" value="${esc(m[4])}"></label><div class="row"><button class="btn" data-a="medit" data-v="-1">${H('Done')}</button><button class="btn r" data-a="mdel" data-i="${i}">${H('Remove')}</button></div>`:`<button class="back" data-a="medit" data-v="${i}">${H('Change name, dates and ages')}</button>`}</div>`).join('')}</div></details>`).join('')}`},

tests(){const al=aList(),ts=Object.entries(X).sort((a,b)=>b[1].date.localeCompare(a[1].date));
  return back()+`<h1>${H('Tests')}</h1><p>${H('Test in an easy week. Pick the athlete and the test, type the result, and it gives the grade.')}</p>${al.length?`<div class="card"><label class="f">${H('Athlete')}<select id="tA">${al.map(([id,a])=>`<option value="${id}">${esc(a.name)}</option>`).join('')}</select></label><label class="f">${H('Test')}<select id="tT">${D.TN.map((x,i)=>`<option value="${i}">${H(x)}</option>`).join('')}</select></label><div class="two"><label class="f">${H('Date')}<input id="tD" type="date" value="${iso(today())}"></label><label class="f">${H('Result')}<input id="tV"></label></div><button class="btn full" data-a="addtest">${H('Save')}</button></div>`:`<p>${H('Add your athletes first.')}</p>`}
  ${ts.map(([id,t])=>{const a=A[t.aid];if(!a)return'';const g=gradeT(a,t);return `<div class="ath"><span><b>${esc(a.name)}: ${t.test===3?ft(t.val):esc(t.val)}</b><small>${H(D.TN[t.test])} · ${dty(day(t.date))}</small></span>${g?`<span class="adv ${g==='Excellent'||g==='Good'?'READY':g==='Fair'?'LESS':'HOLD'}" style="flex:none">${H(g)}</span>`:''}<button class="back" data-a="deltest" data-v="${id}" aria-label="${H('Remove')}">✕</button></div>`}).join('')}
  <h2>${H('800 minus 400')}</h2><p>${H('Take the 400 time away from the 800 time. It shows the endurance of an 800 runner.')}</p><table><tr><th></th><th>${H('Excellent')}</th><th>${H('Good')}</th><th>${H('Fair')}</th></tr>${[0,1].map(i=>`<tr><td>${H(i?'Girls':'Boys')}</td>${D.IDX[i].map(v=>`<td>${v} s</td>`).join('')}</tr>`).join('')}</table>${al.map(([id,a])=>{const x=idx(id);return x?`<p><b>${esc(a.name)}</b>: ${nf(x.v,1)} s, ${H(x.g)}</p>`:''}).join('')}
  <h2>${H('The norms')}</h2><p class="sm">${H('Fair / Good / Excellent')}</p><div class="scroll"><table><tr><th>${H('Test')}</th>${Object.keys(D.NORM).map(k=>`<th>${H(k[0]==='F'?'Girls':'Boys')} ${k.slice(1)}</th>`).join('')}</tr>${D.TN.map((x,i)=>`<tr><td>${H(x)}</td>${Object.keys(D.NORM).map(k=>`<td>${D.NORM[k][i].join(' / ')}</td>`).join('')}</tr>`).join('')}</table></div>`},

stages(){return back()+`<h1>${H('From young to senior')}</h1><p>${H('One system. Each stage prepares the next one.')}</p>${D.LAD.map((l,i)=>`<div class="lad"><b>${l[0]}</b><div><h3>${H(l[3])}</h3><small>${D.AGE2[i]} ${H('years')} · ${H(l[1])} · ${H(l[2])}</small><p>${H(l[4])}</p>${l[5]!=='-'?`<p class="sm"><b>${H('Ready for the next step')}:</b> ${H(l[5])}</p>`:''}</div></div>`).join('')}`},
library(){const ul=a=>`<ul>${a.map(x=>`<li>${H(x)}</li>`).join('')}</ul>`,fd=(k,t,h)=>`<details data-k="${k}"><summary>${H(t)}</summary><div>${h}</div></details>`;
  return back()+`<h1>${H('Exercises')}</h1>${D.DRL.map((a,i)=>fd('d'+i,T('ABC of running')+' '+(i+1),ul(a)+`<p class="sm">${H('20-30 m each, walk back.')}</p>`)).join('')}${fd('ca','Circuit A',ul(D.CA))}${fd('cb','Circuit B',ul(D.CB))}${fd('gy','Gym',ul(D.GYM)+`<p class="sm">${H('U17 uses light weights and learns the movement. Heavier from U20.')}</p>`)}${fd('mb','Med ball: the 5 throws',ul(D.MBT))}${fd('ju','Jumps',['U7 - U11','U13 - U17','U20 +'].map((t,i)=>`<b>${t}</b>${ul(D.JU[i].flat())}`).join(''))}${fd('kg','Running games',ul(D.KG))}`},
warm(){return list('Warm-up',D.warm)},safe(){return list('Safety',D.safe)},mday(){return list('Meet day',D.mday)},sources(){return list('Sources',D.sources)},
limits(){const g=ui.lg<0?cur().g:ui.lg,L=i=>(S.lim.lim||D.lim)[i][g];
  return back()+`<h1>${H('Limits')}</h1><p>${H('The most in one session sets the top week. Change a number and the whole plan changes. Purple = an estimate, because the book has no number.')}</p><div class="groups" style="margin:12px 0">${D.GR.map((x,i)=>`<button class="chip ${i===g?'on':''}" data-a="lg" data-v="${i}">${x}</button>`).join('')}</div>${D.LN.map((n,i)=>`<label class="num"><span>${H(n)}</span><input id="l${i}" class="${D.mine[i].includes(g)?'mine':''}" inputmode="decimal" data-c="lim" data-i="${i}" value="${L(i)}"></label>`).join('')}<p class="sm">${H('These are for boys, 800-1500. From U15 the longer groups get more km and less speed, and girls get 10% less km, by themselves.')}</p><p class="sm">${H('0 = that work is not in the plan.')}</p><button class="btn r full" data-a="limreset">${H('Back to the first numbers')}</button>`},
data(){return back()+`<h1>${H('Your data')}</h1><p>${H(db?'Saved on this phone and in your account.':'Saved on this phone.')}</p><button class="btn full" data-a="copy">${H('Copy all my data')}</button><p class="sm">${H('Paste it in a note or a message to yourself. To bring it back, paste it here.')}</p><label class="f">${H('Paste a copy here')}<textarea id="dIn"></textarea></label><button class="btn g full" data-a="paste">${H('Load this copy')}</button>`}
};
const back=()=>`<button class="back" data-a="go" data-v="more">‹ ${H('More')}</button>`;
const list=(t,a)=>back()+`<h1>${H(t)}</h1>${a.map(([x,y])=>y===null?`<h2>${H(x)}</h2>`:`<p><b>${H(x)}</b><br>${H(y)}</p>`).join('')}`;
const SH={'All of it':1,'Most':.75,'Half':.5,'A little':.25,'Nothing':0};
const ft=v=>{v=+v;const m=Math.floor(v/60+1e-9),r=Math.round((v-m*60)*100)/100,d=r%1?(r*10%1?2:1):0;return m?`${m}:${r.toFixed(d).padStart(d?3+d:2,'0')}`:r.toFixed(d)};
const val=(i,v)=>nf(v,i===0||i===2||i===3||i===4?1:0);
function readout(P){const x=P.w[ui.w-1];if(!x)return'';return `<h3>${H('Week')} ${x.w} · ${dt(x.mon)}</h3><div class="pc">${NM.map((t,i)=>P.lim[i]?`<div style="--c:${D.CO[i]}" class="${x.top[i]?'top':''}"><span>${H(t)}${x.top[i]?' ★':''}</span><b>${Math.round(x.g[i]*100)}%</b></div>`:'').join('')}</div><button class="btn full" data-a="toweek">${H('Open the training of week')} ${x.w}</button>`}
function board(P){const nw=P.find(today());const r=(n,f,c)=>`<tr><th class="name" style="--c:${c||'#1f3864'}">${H(n)}</th>${P.w.map(f).join('')}</tr>`;
  return `<div class="scroll sheet" style="padding:0"><table class="bd">${r('Week',x=>`<td class="s${x.st} ${nw&&nw.w===x.w?'cur':''}"><button data-a="wkgo" data-v="${x.w}">${x.w}</button></td>`)}${r('Dates',x=>`<td class="s${x.st}">${dt(x.mon)}</td>`)}${r('Stage',x=>`<td class="s${x.st}">${H(SN[x.st])}</td>`)}${r('Meets',x=>{const m=P.meets.filter(m=>m.f>=x.mon&&m.f<x.mon+7);return `<td style="white-space:normal;min-width:92px">${m.map(m=>(x.M.peak&&x.M.peak.nm===m.nm?'★ ':'')+esc(m.nm)).join('<br>')}</td>`})}${NM.map((t,i)=>P.lim[i]?r(T(t)+' ('+T(D.U[i])+')',x=>`<td class="${x.top[i]?'top':''}">${val(i,x.r.t[i])}</td>`,D.CO[i]):'').join('')}${r('All the km',x=>`<td><b>${nf(x.r.km,1)}</b></td>`)}</table></div>`}
function totals(P,q,ed){const ov=P.over();return `<table><tr><th></th><th class="n">${H('Season')}</th><th class="n">${H('Biggest week')}</th></tr>${NM.map((t,i)=>P.lim[i]?`<tr><td><b>${H(t)}</b> <small>${H(D.U[i])}</small></td><td class="n">${val(i,P.total[i])}</td><td class="n">${val(i,Math.max(...P.w.map(x=>x.r.t[i])))}</td></tr>`:'').join('')}<tr><td><b>${H('All the km')}</b></td><td class="n"><b>${nf(P.km)}</b></td><td class="n"><b>${nf(P.max,1)}</b></td></tr></table>
  ${P.riseViolations.length?`<p><b>${H('Weekly rise limit exceeded by non-easy running; coach review required.')}</b> ${P.riseViolations.map(v=>v.week).join(', ')}</p>`:''}<p><b>${ov.length?H('A session is over its limit. Look at your own season total.'):H('Every session is inside the limit of its age.')}</b></p>${ed?`<label class="f">${H('Your own total of easy km for the season')}<small>${H('The plan aims for your number within training limits. Empty = the plan.')}</small><input id="own" inputmode="decimal" data-c="own" value="${q.tot||''}"></label>`:''}`}
function workOf(id,dn){const P=planOf(id),f=P.find(dn),z=t=>({txt:t,tech:0,all:0});if(!f)return z(T('Outside the season.'));const o=P.at(f.w,f.d);if(o.st===1)return z(T('Competition')+': '+o.meet.nm);if(o.st===2)return z(T('Day before the meet'));if(o.st===3)return z(T('Easy day after the meet'));if(!o.train)return z(T('Rest day.'));const k=Math.round(o.km*10)/10;return{txt:sumLine(o,P),tech:k,all:k}}
function bestT(id,ds){let b=0;for(const k in R){const r=R[k];if(r.aid===id&&+r.ds===ds&&(!b||r.v<b))b=r.v}const a=A[id],i=D.RD.indexOf(ds),t=a&&i>=0?sec(a['t'+i]):0;return t&&(!b||t<b)?t:b}
function best(id,P){for(const i of P.ev===1?[0,1,2,3]:P.ev===2?[1,2,0,3]:[3,2,1,0]){const v=bestT(id,D.RD[i]);if(v)return{v,ds:D.RD[i]}}return null}
function idx(id){const a=bestT(id,800),b=bestT(id,400)||sec(A[id].t4);if(!a||!b)return null;const v=a-b,n=D.IDX[+A[id].sex||0];return{v,g:v<=n[0]?'Excellent':v<=n[1]?'Good':v<=n[2]?'Fair':'Endurance is the gap'}}
const gradeT=(a,t)=>{const g=+t.age||+a.age,n0=D.NORM[(+a.sex?'F':'M')+g];if(!n0)return'';const n=n0[t.test].map(x=>t.test===3?sec(x):+x),v=+t.val,lo=t.test===0||t.test===3,ok=x=>lo?v<=x:v>=x;return ok(n[2])?'Excellent':ok(n[1])?'Good':ok(n[0])?'Fair':'Below'};
const DS=[400,600,800,1000,1200,1500,2000,3000,5000];
const resForm=aid=>{const al=aList(),f=ui.rf=Object.assign({aid:aid||S.ath||al[0][0],meet:'',date:iso(today()),ds:0,time:'',place:''},ui.rf||{});if(aid)f.aid=aid;if(!A[f.aid])f.aid=al[0][0];const P=planOf(f.aid),ds=+f.ds||D.RD[P.ev-1],ms=meetsL().filter(m=>m[3]).slice().sort((a,b)=>Math.abs(day(a[0])-today())-Math.abs(day(b[0])-today()));
  return `<div class="card"><h3>${H('New result')}</h3>${aid?'':`<label class="f">${H('Athlete')}<select id="rA" data-c="rf" data-k="aid">${al.map(([id,a])=>`<option value="${id}"${id===f.aid?' selected':''}>${esc(a.name)}</option>`).join('')}</select></label>`}<label class="f">${H('Meet')}<select id="rM" data-c="rmeet"><option value="">${H('Training test')}</option>${ms.map(m=>`<option value="${esc(m[3])}"${m[3]===f.meet?' selected':''}>${dt(day(m[0]))} · ${esc(m[3])}</option>`).join('')}</select></label><label class="f">${H('Date')}<input id="rD" type="date" data-c="rf" data-k="date" value="${f.date}"></label><p><b>${H('Race')}</b></p><div class="chips">${DS.map(d=>`<button class="chip ${ds===d?'on':''}" data-a="rf" data-k="ds" data-v="${d}">${d} m</button>`).join('')}</div><div class="two"><label class="f">${H('Time, like 2:05.50')}<input id="rV" data-c="rf" data-k="time" value="${esc(f.time)}"></label><label class="f">${H('Place')}<input id="rP" inputmode="numeric" data-c="rf" data-k="place" value="${esc(f.place)}"></label></div><button class="btn full" data-a="addres">${H('Save the result')}</button></div>`};
const resRow=(id,r)=>{const a=A[r.aid];if(!a)return'';let pv=null;for(const k in R){const q=R[k];if(k!==id&&q.aid===r.aid&&+q.ds===+r.ds&&(q.date<r.date||q.date===r.date&&q.t<r.t)&&(pv===null||q.v<pv))pv=q.v}const t0=sec(a['t'+D.RD.indexOf(+r.ds)]||(+r.ds===400?a.t4:''));if(t0&&(pv===null||t0<pv))pv=t0;
  const x=pv===null?T('First time'):r.v<pv?`${T('Best')} -${nf(pv-r.v,2)} s`:r.v===pv?T('Same as best'):`+${nf(r.v-pv,2)} s`;
  return `<div class="ath"><span><b>${esc(a.name)} · ${ft(r.v)}</b><small>${r.ds} m · ${esc(r.meet||T('Training test'))}, ${dty(day(r.date))}${r.place?` · ${H('place')} ${esc(r.place)}`:''}</small></span><span class="adv ${pv!==null&&r.v<pv?'READY':'INC'}" style="flex:none">${esc(x)}</span><button class="back" data-a="delres" data-v="${id}" aria-label="${H('Remove')}">✕</button></div>`};
function stats(id,f,t){let pl=0,dn=0,came=0,tot=0;for(const k in C){const d=day(k.slice(1));if(d<f||d>t)continue;const c=C[k][id];if(!c||!c.tr)continue;const w=workOf(id,d),x=SH[c.tr];tot++;if(x>0)came++;pl+=w.all;dn+=c.tech!==undefined&&c.tech!==''?+c.tech:w.tech*x}return{pl,dn,came,tot}}
function report(al){const m=ui.cday-wd(ui.cday);return [['This week',m,m+6],['The whole season',0,1e6]].map(([t,f,e])=>`<h2>${H(t)}</h2><table><tr><th>${H('Athlete')}</th><th class="n">${H('Came')}</th><th class="n">Km</th><th class="n">%</th></tr>${al.map(([id,a])=>{const s=stats(id,f,e);return `<tr><td>${esc(a.name)}</td><td class="n">${s.came} ${H('of')} ${s.tot}</td><td class="n">${nf(s.dn,1)} / ${nf(s.pl,1)}</td><td class="n">${s.pl?Math.round(s.dn/s.pl*100)+'%':'-'}</td></tr>`}).join('')}</table>`).join('')+`<p class="sm">${H('Counted from the days you logged. Missed work is lost: nobody makes it up.')}</p>`}
function athPage(id){const a=A[id],P=planOf(id),t=today(),b=best(id,P),f=P.find(t),rs=Object.entries(R).filter(([,r])=>r.aid===id).sort((x,y)=>y[1].date.localeCompare(x[1].date)),s=stats(id,0,1e6),cs=Object.entries(C).filter(([,c])=>c[id]&&(advOf(c[id])||c[id].tr)).sort((x,y)=>y[0].localeCompare(x[0])).slice(0,10);if(!ui.w)ui.w=f?f.w:1;if(ui.w>P.weeks)ui.w=P.weeks||1;
  return `<button class="back" data-a="athclose">‹ ${H('Athletes')}</button><div class="row"><h1>${esc(a.name)}</h1><button class="btn g" data-a="athedit">${H('Change')}</button></div><p>${D.GR[a.g]}${a.age?`, ${esc(a.age)} ${H('years')}`:''} · ${esc(evName(P))} · ${H(PER[P.n-1])} · ${H(D.TYPES[P.type])}</p>
  <div class="kv">${[400,800,1500,3000,5000].map(d=>{const v=bestT(id,d)||(d===400?sec(a.t4):0);return v?`<div><span class="big">${ft(v)}</span><small>${d} m</small></div>`:''}).join('')}<div><span class="big">${s.came}</span><small>${H('days trained')}</small></div><div><span class="big">${s.pl?Math.round(s.dn/s.pl*100)+'%':'-'}</span><small>${H('of the km done')}</small></div>${a.goal?`<div><span class="big">${esc(a.goal)}</span><small>${H('goal')}</small></div>`:''}</div>${(x=>x?`<p><b>${H('800 minus 400')}:</b> ${nf(x.v,1)} s, ${H(x.g)}</p>`:'')(idx(id))}${P.g>2?`<button class="btn g full" data-a="apace" data-v="${id}">${H('The paces of this athlete')}</button>`:''}
  ${P.bad?`<div class="warn">${H('Check the peak meets of this athlete.')}</div>`:''}${P.dead?'':`<div class="sheet">${graph(P)}${readout(P)}</div>${weekBlock(P)}`}
  <h2>${H('Results')}</h2><details data-k="nr"><summary>+ ${H('New result')}</summary><div>${resForm(id)}</div></details>${rs.map(([i,r])=>resRow(i,r)).join('')||`<p>${H('No results yet.')}</p>`}
  <h2>${H('Last days')}</h2>${cs.length?`<table>${cs.map(([k,c])=>{const q=c[id],v=advOf(q);return `<tr><td>${dt(day(k.slice(1)))}</td><td>${v?`<span class="adv ${v}">${H(AV[v])}</span>`:''}</td><td>${H(q.tr||'')}${q.seen?'<br><small>'+H(q.seen)+'</small>':''}${q.where?'<br><small>'+H(q.where)+' '+esc(q.p10||'')+'</small>':''}</td></tr>`}).join('')}</table>`:`<p>${H('Nothing logged yet.')}</p>`}${a.notes?`<h2>${H('Notes')}</h2><p>${esc(a.notes)}</p>`:''}`}
function athForm(id){const f=ui.af=ui.af||Object.assign({name:'',sex:0,age:'',g:S.g,ev:1,t0:'',t1:'',t2:'',t3:'',t4:'',n:'',type:'',days:'',peaks:['','',''],tot:'',goal:'',notes:''},id!=='new'?JSON.parse(JSON.stringify(A[id])):{});
  const ch=(k,v,l)=>`<button class="chip ${String(f[k])===String(v)?'on':''}" data-a="af" data-k="${k}" data-v="${v}">${H(l)}</button>`,inp=(k,l,x='')=>`<label class="f">${H(l)}<input id="a_${k}" data-c="af" data-k="${k}" value="${esc(f[k])}" ${x}></label>`,ms=meetsL().filter(m=>m[3]);ui.fp=planOf('',+f.g,Object.assign({},f));
  return `<button class="back" data-a="athclose">‹ ${H('Athletes')}</button><h1>${id==='new'?H('New athlete'):esc(f.name)}</h1>${inp('name','Name','autocomplete="off"')}<div class="two">${inp('age','Age','inputmode="numeric"')}</div><p><b>${H('Boy or girl')}</b></p><div class="chips">${SX.map((x,i)=>ch('sex',i,x)).join('')}</div><p><b>${H('Age group')}</b></p><div class="groups">${D.GR.map((x,i)=>ch('g',i,x)).join('')}</div>${+f.g>=4?`<p><b>${H('Races')}</b></p><div class="chips">${D.EV.map((x,i)=>ch('ev',i+1,x+' m')).join('')}</div>`:''}
  <h3>${H('Best times, like 2:05.50')}</h3><p class="sm">${H('One is enough. The paces come from here, and from the results you add later.')}</p><div class="two">${inp('t4','400 m')}${inp('t0','800 m')}${inp('t1','1500 m')}${inp('t2','3000 m')}${inp('t3','5000 m')}</div>
  ${dayFold(ui.fp,!!(f.wd&&f.wd.length||+f.days))}
  <button class="btn full" data-a="athsave">${H('Save. Build the season')}</button>
  <details data-k="amore"><summary>${H('More, only if you need it')}</summary><div><p>${H('What you leave alone follows the group.')}</p><p><b>${H('How many peaks?')}</b></p><div class="chips">${PER.map((x,i)=>ch('n',i+1,x)).join('')}${ch('n','','As the group')}</div><p><b>${H('Plan type')}</b></p><div class="chips">${D.TYPES.map((x,i)=>ch('type',i,x)).join('')}${ch('type','','As the group')}</div>${[0,1,2].map(i=>`<label class="f">${H('Peak meet')} ${i+1}<select id="a_p${i}" data-c="apk" data-i="${i}"><option value="">${H('As the group')}</option>${ms.map(m=>`<option value="${esc(m[3])}"${f.peaks[i]===m[3]?' selected':''}>${dt(day(m[0]))} · ${esc(m[3])}</option>`).join('')}</select></label>`).join('')}${inp('goal','Goal time')}${inp('tot','Your own total of easy km for the season','inputmode="decimal"')}${inp('notes','Notes')}<button class="btn full" data-a="athsave">${H('Save. Build the season')}</button></div></details>${id!=='new'?(ui.sure?`<div class="warn">${H('Remove this athlete? The results and the check-ins go with the name.')}</div><div class="row"><button class="btn r" data-a="athdel">${H('Yes, remove')}</button><button class="btn g" data-a="nosure">${H('No')}</button></div>`:`<button class="btn r full" data-a="sure">${H('Remove this athlete')}</button>`):''}`}

/* ---------- draw and act ---------- */
let tt;const toast=s=>{const e=$('#toast');e.textContent=s;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1900)};
function render(keep){const y=scrollY,gx=$('#gs')?$('#gs').scrollLeft:0,bx=[...main.querySelectorAll('.scroll')].map(e=>e.scrollLeft),fid=document.activeElement&&document.activeElement.id;
  let h;try{h=(pages[ui.p]||pages.today)()}catch(e){console.error(e);h=`<div class="warn">${H('Something went wrong on this page. Your data is safe.')}</div><button class="btn full" data-a="go" data-v="today">${H('Today')}</button>`}
  main.innerHTML=h;main.querySelectorAll('details[data-k]').forEach(d=>{const k=ui.p+ui.ath+':'+d.dataset.k;if(ui.open.has(k))d.open=true;d.addEventListener('toggle',()=>d.open?ui.open.add(k):ui.open.delete(k))});
  if($('#gs'))$('#gs').scrollLeft=gx;main.querySelectorAll('.scroll').forEach((e,i)=>{if(bx[i])e.scrollLeft=bx[i]});
  document.documentElement.lang=S.lang;$('#langBtn').textContent=S.lang==='es'?'EN':'ES';const P=cur();$('#hdWho').textContent=`${S.ath&&A[S.ath]?A[S.ath].name:D.GR[P.g]} · ${evName(P)}`;
  const top=NAV.some(n=>n[0]===ui.p)?ui.p:'more';$('#nav').innerHTML=NAV.map(([k,l])=>`<button data-a="go" data-v="${k}"${k===top?' aria-current="page"':''}><svg viewBox="0 0 24 24" aria-hidden="true">${ic[k]}</svg>${H(l)}</button>`).join('');
  scrollTo(0,keep?y:0);if(keep&&fid&&document.getElementById(fid))document.getElementById(fid).focus({preventScroll:true})}
const go=p=>{ui.p=p;if(p!=='athletes'){ui.ath='';ui.edit=false;ui.af=null}ui.rf=null;ui.sure=false;ui.lg=-1;if(p==='check'){ui.cday=today()}try{history.replaceState(null,'','#'+p)}catch(e){}render()};
const gset=(k,v)=>{const g=S.g;S.groups[g]=Object.assign({},S.groups[g],{[k]:v});saveS()};
const ck=(id,o)=>{const k='d'+iso(ui.cday),d=Object.assign({},C[k]);d[id]=Object.assign({},d[id],o);C[k]=d;put('checks',k,d)};
const num=v=>{const x=parseFloat(String(v).replace(',','.'));return isFinite(x)?x:null};
const act={
 go:e=>go(e.v),lang(){S.lang=S.lang==='es'?'en':'es';saveS();render(true)},
 grp(e){S.g=+e.v;S.ath='';ui.w=0;ui.d=-1;ui.only=-1;saveS();render(true)},
 gset(e){const v=e.k==='meetsIn'?e.v==='1':+e.v;gset(e.k,v);render(true)},
 wo(e){ui.wo=ui.wo===+e.v?-1:+e.v;render(true)},
 ...(()=>{const P=()=>ui.p==='athletes'?ui.fp:cur(),set=o=>{if(ui.p==='athletes')Object.assign(ui.af,o);else for(const k in o)gset(k,o[k]);render(true)};return{
  wdn(e){const v=+e.v;ui.wo=-1;set(v?{days:v,wd:DD[v]}:{days:'',wd:[]})},
  wd(e){const l=P().wd,v=+e.v,n=(l.includes(v)?l.filter(x=>x!==v):[...l,v]).sort((a,b)=>a-b);if(n.length<3){toast(T('Three days is the least. Put the new day on first.'));return}if(n.length>6){toast(T('Six days is the most. Take one off first.'));return}set({wd:n,days:n.length})},
  onw(e){const p=P(),k=e.k,v=+e.v,l=p.week[k],n=(l.includes(v)?l.filter(x=>x!==v):[...l,v]).sort((a,b)=>a-b);if(!n.length){toast(T('Keep at least one day. Put the new day on first.'));return}set({on:Object.assign({},p.cfg.on,{[k]:n})})},
  onreset(){ui.wo=-1;set({on:ui.p==='athletes'?Object.fromEntries(Object.keys(grp(+ui.af.g).on||{}).map(k=>[k,[]])):{}})}}})(),
 done(){ui.open.delete('plan:setup');render(true);const c=$('#gcard');if(c)c.scrollIntoView()},
 big(){ui.big=!ui.big;render(true);if(ui.big&&$('#gs')){const s=$('#gs');s.scrollLeft=Math.max(0,(ui.w-4)*30)}},
 only(e){ui.only=ui.only===+e.v?-1:+e.v;render(true)},wk(e){ui.w=+e.v;ui.d=-1;render(true)},wkgo(e){ui.w=+e.v;ui.d=-1;render(true);$('#week').scrollIntoView()},
 toweek(){$('#week').scrollIntoView({behavior:'smooth'})},wkstep(e){const P=ui.p==='athletes'?planOf(ui.ath):cur();ui.w=Math.max(1,Math.min(P.weeks,ui.w+ +e.v));ui.d=-1;render(true)},wknow(){const P=ui.p==='athletes'?planOf(ui.ath):cur(),f=P.find(today());ui.w=f?f.w:1;ui.d=-1;render(true)},d(e){ui.d=+e.v;render(true)},
 ctab(e){ui.ctab=e.v;render(true)},cday(e){ui.cday+=+e.v;render(true)},ckopen(e){go('check');ui.ctab='before';ui.open.add('check:c'+e.v);render();const d=main.querySelector(`[data-k="c${e.v}"]`);if(d)d.scrollIntoView()},
 ck(e){const c=(C['d'+iso(ui.cday)]||{})[e.id]||{},o={[e.k]:String(c[e.k])===e.v?'':e.v};if(e.k==='tr')o.tech='';if(e.k==='pain'&&e.v==='No'){o.where='';o.p10=''}ck(e.id,o);render(true)},
 good(e){ck(e.id,{pain:'No',sleep:'Good',energy:'Normal',sore:'None',dec:'Train as planned',where:'',p10:''});ui.open.delete('check:c'+e.id);render(true)},
 allgood(){aList().forEach(([id])=>{if(!advOf((C['d'+iso(ui.cday)]||{})[id]))ck(id,{pain:'No',sleep:'Good',energy:'Normal',sore:'None',dec:'Train as planned'})});render(true);toast(T('Done. Change only who is not good.'))},
 alldid(){aList().forEach(([id])=>{if(!((C['d'+iso(ui.cday)]||{})[id]||{}).tr)ck(id,{tr:'All of it',tech:''})});render(true);toast(T('Done. Change only who did less.'))},
 addath(){ui.p='athletes';ui.ath='new';ui.edit=true;ui.af=null;render()},athopen(e){ui.p='athletes';ui.ath=e.v;ui.edit=false;ui.af=null;ui.w=0;ui.d=-1;ui.only=-1;ui.rf=null;render()},athclose(){if(ui.edit&&ui.ath!=='new'){ui.edit=false;ui.af=null;render()}else{ui.ath='';ui.edit=false;ui.af=null;render()}},athedit(){ui.edit=true;ui.af=null;ui.sure=false;render()},
 af(e){ui.af[e.k]=e.v===''?'':+e.v;render(true)},
 apace(e){S.ath=e.v;S.g=+A[e.v].g;saveS();cache={};go('paces')},tgreset(){const P=cur();delete S.tg[P.g+'-'+P.sex];saveS();render(true)},
 athsave(){const f=ui.af;f.name=f.name.trim();if(!f.name){toast(T('Write the name first.'));return}for(const k of ['t0','t1','t2','t3','t4'])if(f[k]&&!sec(f[k])){toast(T('Write the time like 2:05.50'));return}f.age=num(f.age)||'';const id=ui.ath==='new'?uid():ui.ath;A[id]=f;put('athletes',id,f);ui.ath=id;ui.edit=false;ui.af=null;ui.w=0;render();toast(T('Saved. The season is ready.'))},
 sure(){ui.sure=true;render(true)},nosure(){ui.sure=false;render(true)},athdel(){const id=ui.ath;drop('athletes',id);if(S.ath===id){S.ath='';saveS()}ui.ath='';ui.edit=false;ui.af=null;render();toast(T('Removed.'))},
 rf(e){ui.rf[e.k]=e.k==='ds'?+e.v:e.v;render(true)},
 addres(){const f=ui.rf,P=planOf(f.aid),v=sec(f.time);if(!v){toast(T('Write the time like 2:05.50'));return}const ds=+f.ds||D.RD[P.ev-1],b=bestT(f.aid,ds),r={aid:f.aid,meet:f.meet,date:f.date,ds,v:Math.round(v*100)/100,place:f.place,t:Date.now()},id=uid();R[id]=r;put('results',id,r);ui.rf=Object.assign({},f,{time:'',place:''});render(true);toast(b&&r.v<b?`${T('New best')}! -${nf(b-r.v,2)} s`:T('Saved.'))},
 delres(e){drop('results',e.v);render(true);toast(T('Removed.'))},
 addtest(){const a=$('#tA').value,v=+$('#tT').value===3?sec($('#tV').value)||null:num($('#tV').value);if(v===null){toast(T('Type the result first.'));return}const id=uid();X[id]={aid:a,test:+$('#tT').value,date:$('#tD').value||iso(today()),val:v,age:A[a].age};put('tests',id,X[id]);render(true);toast(T('Saved.'))},deltest(e){drop('tests',e.v);render(true)},
 mty(e){const m=JSON.parse(JSON.stringify(meetsL()));m[+e.i][2]=e.v;S.meets=m;saveS();render(true)},medit(e){ui.me=+e.v;render(true)},mdel(e){const m=JSON.parse(JSON.stringify(meetsL()));m.splice(+e.i,1);S.meets=m;ui.me=-1;saveS();render(true);toast(T('Removed.'))},
 addmeet(){const m=JSON.parse(JSON.stringify(meetsL())),d=iso(today());m.push([d,null,'Development','','','','']);S.meets=m;ui.me=m.length-1;ui.open.add('meets:m'+d.slice(0,7));saveS();render(true);$('#mn').scrollIntoView({block:'center'});$('#mn').focus()},
 lg(e){ui.lg=+e.v;render(true)},limreset(){S.lim={};saveS();render(true);toast(T('The first numbers are back.'))},
 copy(){const t=JSON.stringify(box);const ok=()=>toast(T('Copied.')),no=()=>{$('#dIn').value=t;$('#dIn').select();toast(T('Copy the text in the box.'))};try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}},
 paste(){try{const j=JSON.parse($('#dIn').value);if(!COL.some(c=>j[c]))throw 0;for(const c of COL)for(const id in j[c]||{}){box[c][id]=j[c][id];push(c,id)}saveLocal();sync();render();toast(T('Loaded.'))}catch(e){toast(T('That text is not a copy from this app.'))}}
};
const chg={
 path(e){S.ath=e.v;if(e.v)S.g=+A[e.v].g;ui.w=0;ui.d=-1;saveS();render(true)},peak(e){const p=(grp(S.g).peaks||[]).slice();while(p.length<3)p.push('');p[+e.i]=e.v;gset('peaks',p);render(true)},start(e){if(e.v){gset('start',e.v);render(true)}},
 cdate(e){if(e.v){ui.cday=day(e.v);render(true)}},cnote(e){ck(e.id,{note:e.v})},cnote2(e){ck(e.id,{note2:e.v})},ctech(e){ck(e.id,{tech:num(e.v)??''});render(true)},
 af(e){ui.af[e.k]=e.v;const n=num(e.v);if(e.k==='age'&&n>=3){ui.af.g=n<=6?0:n<=8?1:n<=10?2:n<=12?3:n<=14?4:n<=16?5:n<=19?6:7;render(true)}},apk(e){ui.af.peaks[+e.i]=e.v},rf(e){ui.rf[e.k]=e.v;if(e.k==='aid'){ui.rf.ds=0;render(true)}},rmeet(e){ui.rf.meet=e.v;const m=meetsL().find(m=>m[3]===e.v);ui.rf.date=m?m[0]:iso(today());render(true)},
 mset(e){const m=JSON.parse(JSON.stringify(meetsL()));if(e.k==='0'&&!e.v)return;m[+e.i][+e.k]=e.v||(e.k==='1'?null:'');S.meets=m;saveS();render(true)},
 lage(e){ui.lg=+e.v;render(true)},lim(e){const v=num(e.v),g=ui.lg<0?cur().g:ui.lg;if(v===null||v<0){render(true);return}const t=JSON.parse(JSON.stringify(S.lim.lim||D.lim));t[+e.i][g]=v;S.lim={lim:t};saveS();render(true);toast(T('Saved. The plan changed.'))},
 tg(e){const P=cur(),k=P.g+'-'+P.sex,t=TGT(P.g,P.sex).slice(),v=sec(e.v);if(e.v&&!v){toast(T('Write the time like 2:05.50'));render(true);return}t[+e.i]=v;S.tg=Object.assign({},S.tg,{[k]:t});saveS();render(true);toast(T('Saved. The times changed.'))},
 own(e){gset('tot',num(e.v)||'');render(true)}
};
const arg=el=>({v:el.dataset.v??el.value,k:el.dataset.k,i:el.dataset.i,id:el.dataset.id});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!act[b.dataset.a])return;const k=['a','k','v','id','i'].filter(x=>b.dataset[x]!==undefined).map(x=>`[data-${x}="${CSS.escape(b.dataset[x])}"]`).join(''),y=b.getBoundingClientRect().top,fix=!/^(wkgo|done|toweek|ckopen|addmeet|go|athopen|big)$/.test(b.dataset.a);
  act[b.dataset.a](arg(b));if(fix){const e2=main.querySelector(k);if(e2&&e2.getBoundingClientRect().height)scrollBy(0,e2.getBoundingClientRect().top-y)}});
document.addEventListener('change',e=>{const b=e.target.closest('[data-c]');if(b&&chg[b.dataset.c])chg[b.dataset.c]({v:b.value,k:b.dataset.k,i:b.dataset.i,id:b.dataset.id})});
document.addEventListener('input',e=>{const b=e.target.closest('[data-c="af"],[data-c="rf"]');if(b&&b.tagName==='INPUT'){const o=b.dataset.c==='af'?ui.af:ui.rf;if(o)o[b.dataset.k]=b.value}});
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;render(true)}});
addEventListener('hashchange',()=>{const p=location.hash.slice(1);if(pages[p]&&p!==ui.p)go(p)});
loadLocal();sync();const h0=location.hash.slice(1);if(pages[h0])ui.p=h0;render();connect();
window.__app={ui,go,render,get S(){return S},get A(){return A},planOf,cur,items};
}
