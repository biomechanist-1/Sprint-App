// Biomechanics Multi-Events App. data.js = numbers and words, engine.js = the plan, this file = the pages.
{
const $=s=>document.querySelector(s), main=$('#main'), esc=s=>String(s??'').replace(/[&<>"']/g,c=>'&#'+c.charCodeAt(0)+';');
const {make,day,iso}=ENG, MON=['Mon','Tue','Wed','Thu','Fri','Sat','Sun'], MN=['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'], LD=['Monday','Tuesday','Wednesday','Thursday','Friday','Saturday','Sunday'];
const missing=window.__missing=new Set();
const T=s=>{if(S.lang!=='es'||!s)return s;const x=ES[s];if(x===undefined){if(/[a-z]{3}/i.test(s)||/^[A-Z]?[a-z]+$/.test(s)&&!/^(kg|km|g|m)$/.test(s))missing.add(s);return s}return x};
const H=s=>esc(T(s));
const today=()=>{const d=new Date();return day(`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,'0')}-${String(d.getDate()).padStart(2,'0')}`)};
const dt=n=>{const d=new Date(n*864e5);return `${d.getUTCDate()} ${T(MN[d.getUTCMonth()])}`}, dty=n=>dt(n)+' '+new Date(n*864e5).getUTCFullYear(), wd=n=>(n+3)%7;
const nf=(v,d=0)=>Number(v||0).toLocaleString('en-US',{minimumFractionDigits:d,maximumFractionDigits:d});
const uid=()=>Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);

/* ---------- storage: this phone first, and the owner's private store when the page has one ---------- */
const COL=['set','athletes','checks','results','tests'], KEY='bum_v1';
let S={lang:'en'}, A={}, C={}, R={}, X={}; // set, athletes, checks by day, results, tests
const box={set:{},athletes:{},checks:{},results:{},tests:{}}; let db=null, wait={};
const loadLocal=()=>{try{const j=JSON.parse(localStorage.getItem(KEY)||'{}');for(const c of COL)Object.assign(box[c],j[c]||{})}catch(e){}};
const saveLocal=()=>{try{localStorage.setItem(KEY,JSON.stringify(box))}catch(e){}};
const alive=c=>Object.fromEntries(Object.entries(box[c]).filter(([,v])=>!v.del).map(([k,v])=>[k,v.d]));
const sync=()=>{S=Object.assign({lang:'en',g:4,ath:'',groups:{},lim:{},meets:null},(box.set.main&&box.set.main.d)||{});A=alive('athletes');C=alive('checks');R=alive('results');X=alive('tests');cache={}};
const push=(c,id)=>{if(!db)return;const k=c+'/'+id;if(wait[k]){wait[k]=2;return}wait[k]=1;
  Promise.resolve(db.doc(k).set(JSON.parse(JSON.stringify(box[c][id])))).catch(()=>toast(T('Saved on this phone only. It did not reach your account.'))).then(()=>{const again=wait[k]===2;delete wait[k];if(again)push(c,id)})};
const put=(c,id,d)=>{box[c][id]={d,t:Date.now()};saveLocal();push(c,id);cache={}};
const drop=(c,id)=>{box[c][id]={del:1,d:{},t:Date.now()};saveLocal();push(c,id);sync()};
const saveS=()=>put('set','main',S);
async function connect(){}

/* ---------- who and which plan ---------- */
const AGES=['up to 6','7 to 8','9 to 10','11 to 12','13 to 14','15 to 16','17 to 19','20 and up'],PER=['Single','Double','Triple'],SX=['Boys / Men','Girls / Women'];
const DD={3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4],6:[0,1,2,3,4,5]},HV={pit:false,mat:false,hur:false,vault:false,space:50},SP={50:'50 m',75:'75 m',100:'100 m',400:'A track'};
const grp=g=>Object.assign({},D.DEF[g],{sex:0,start:'2026-09-07',meetsIn:true},S.groups[g]||{});
const setsOf=(g,sex)=>D.SETS.filter(s=>g>=s[1]&&g<=s[2]&&(s[3]===2||s[3]===sex)),EN=e=>D.EV[e][0],EK=e=>D.EV[e][1];
const gi=x=>D.GR.indexOf(x),meetsL=()=>(S.meets||D.MEETS),tap=(l,v)=>l.includes(v)?l.filter(x=>x!==v):[...l,v];
let cache={};
const settings=()=>{const o={};for(const k of ['lim','use'])if(S.lim[k])o[k]=S.lim[k];return o};
function planOf(id,g){const a=id?A[id]:null;g=a?a.g:g;const k=(id||'g')+g;if(cache[k])return cache[k];const P=planFrom(a,g);P.athId=id||'';return cache[k]=P}
function planFrom(a,g){ // a = an athlete, or null for the whole group
  const q=grp(g),has=(n)=>a&&a[n]!==undefined&&a[n]!==''&&a[n]!==null,pv=(n,d)=>has(n)?a[n]:d;
  const ac=a&&a.age>=12&&a.age<=19?a.age-9:D.agOf[g],sex=+pv('sex',q.sex),type=+pv('type',q.type),mine=a&&a.evs&&a.evs.length,ge=q.evs&&q.evs[sex],evs=mine?a.evs:ge&&ge.length?ge:setsOf(g,sex)[0][4];
  const ms=meetsL().map(m=>({f:day(m[0]),t:day(m[1]||m[0]),ty:m[2],nm:m[3],a:m[5]?gi(m[5]):0,b:m[6]?gi(m[6]):7}));
  const aw=a&&a.wd&&a.wd.length,wd=aw?a.wd:q.wd&&q.wd.length?q.wd:DD[q.days];
  const cfg={g,ac,sex,type,n:+pv('n',q.n),wd,on:aw?a.on||{}:Object.assign({},q.on,a&&a.on),evs,weak:(mine||a&&a.weak&&a.weak.length?a.weak||[]:q.weak||[]).filter(e=>evs.includes(e)),have:Object.assign({},HV,q.have,a&&a.have),start:day(q.start),peaks:(a&&a.peaks&&a.peaks.some(x=>x)?a.peaks:q.peaks)||[],meetsIn:q.meetsIn,meets:ms,hol:[day('2026-12-21')],set:settings()};
  const P=make(D,cfg);P.name=a?a.name:D.GR[g];return P}
const cur=()=>planOf(S.ath&&A[S.ath]?S.ath:'',S.g);
const setOf=P=>D.SETS.find(s=>P.g>=s[1]&&P.g<=s[2]&&(s[3]===2||s[3]===P.sex)&&s[4].length===P.evs.length&&s[4].every(e=>P.evs.includes(e)));
const evName=P=>{const s=setOf(P);return s?T(s[0]):`${P.evs.length} ${T(P.evs.length===1?'event':'events')}`};
const who=P=>(S.ath&&A[S.ath]?esc(A[S.ath].name)+' · ':'')+`${D.GR[P.g]} · ${esc(evName(P))} · ${H(SX[P.sex])}`;

/* ---------- the session in words ---------- */
const NM=D.WK.map(w=>w[1]),CO=D.WK.map(w=>w[2]),WI=Object.fromEntries(D.WK.map((w,i)=>[w[0],i])),MK=['di0','tr','sq0','ci0','di','x','tr0','sq','ci','ci'];
const COLR={warm:'#607D8B',gym:'#6D4C41',circ:'#8D6E63',flex:'#00796B'};
const WTI={sp:0,dt:1,jt:2},wt=(P,e,k)=>D.WT[P.g*2+P.sex][WTI[e]*3+k];
const LJR=[[3,5,5,7,9],[5,7,9,11,13],[5,7,9,13,15],[7,9,11,15,17]];
function jumpText(P,o,e,n){const x=o.x,s=x.step,h=P.have,ac=P.ac,k=Math.min(4,s-1),r=LJR[ac<=2?0:ac<=4?1:ac<=6?2:3][s===6?2:k],es=S.lang==='es',st=es?'pasos':'steps';
  if(P.kid)return `${n} ${T('jumps')}: ${T(['into hoops, one foot then two','over a low elastic line, run and jump','who lands most quietly?'][o.w%3])}`;
  if(e==='lj')return h.pit?`${n} ${T('jumps into the pit')}: ${Math.ceil(n/2)} ${T('from')} ${Math.max(3,r-4)} ${st}, ${Math.floor(n/2)} ${T('from')} ${r} ${st}`:`${n} ${T('take-offs on grass')}, ${Math.min(r,11)} ${st}, ${T('land on the swing leg and run on. Jump for real when there is a pit')}`;
  if(e==='hj'){const q=ac<=2?3:Math.min([5,5,7,8,9][k]||7,ac<=4?7:9);return h.mat?`${n} ${T('jumps')}, ${q} ${st} ${T('on the curve')}. ${T(s<=2?'Scissors first, then flop':'Flop, bar at 85-95% of the best')}`:`${n} ${T('jumps')}, ${Math.min(q,5)} ${st} ${T('on the curve')}: ${T('scissors over a low elastic line, land on the feet. Flop only on a real mat')}`}
  return h.vault?`${n} ${T('vaults')}, ${[3,5,7,9,11][k]||7} ${st}. ${T('With the pole vault coach')}`:`${n} ${T('run-ups with the plant, low in the grass. No vaulting without a landing bed and a coach')}`}
function throwText(P,o,e,n){const x=o.x;if(e==='bt')return `${n} ${T('throws with')} ${T(P.ac<=2?'a tennis or soft ball':'a baseball or cricket ball')}: ${Math.ceil(n/2)} ${T('from 3 steps')}, ${Math.floor(n/2)} ${T('with the full run')}`;
  const L=wt(P,e,0),N=wt(P,e,1),V=wt(P,e,2);if(N==='-')return `${n} ${T('throws with')} ${T(L)}`;
  const hv=P.ac>=5&&V!=='-'&&x.st===2?Math.max(1,Math.round(n*.15)):0,li=Math.round((n-hv)*(x.st===1?.6:x.st===2?.4:.25)),no=n-hv-li;
  return [no&&`${no} ${T('normal')} (${T(N)})`,hv&&`${hv} ${T('heavy')} (${T(V)})`,li&&`${li} ${T('light, fast')} (${T(L)})`].filter(Boolean).join(', ')+'. '+T(x.step<=2?'Mostly standing throws':x.step<=4?'Half standing, half full':'Mostly full throws')}
const H1=P=>{const a=P.ac,g=P.sex,gen=w=>w;return a<=4?['11-12 m','6-6.5 m','50-60 cm']:a<=6?(g?['12-13 m','7-7.5 m','60-76 cm']:['12-13 m','7.5-8 m','68-84 cm']):g?['13 m','8-8.5 m',a<=8?'76 cm':'84 cm']:['13.72 m','8.5-9.1 m',a<=8?'91 cm':a<=10?'99 cm':'107 cm']};
function hurText(P,o){const h=H1(P),r=`${o.hr} x ${o.hh} ${T('hurdles')}`;
  if(P.kid)return `${r}, ${T('mini ones, one foot in every gap, fast feet')}`;if(P.ac<=2)return `${r}, ${T('mini or 30 cm ones, 3 steps in between, both legs leading')}`;
  if(!P.have.hur)return `${r}, ${T('mini ones or a low soft bar, about')} ${h[1]} ${T('apart, 3 steps. Start')} ${h[0]} ${T('before the first. Real hurdles as soon as you get them')}`;
  return `${r}: ${T('start to the first')} ${h[0]}, ${h[1]} ${T('apart, 3 steps')}, ${o.x.st===1?T('low, about 50 to 76 cm'):h[2]}. ${o.x.st===1?T('Bring them closer so the rhythm is easy'):T('Check the height and spacing of your meet')}`}
const groupSets=sets=>{const a=[];for(const q of sets){const t=q.n+' × '+q.d+' m',last=a[a.length-1];if(last&&last.t===t)last.n++;else a.push({t,n:1})}return a.map(({t,n})=>n>1?n+' × ('+t+')':'('+t+')').join(' + ')};
function spdText(P,o){
 const text=groupSets(o.speedSets)+' = '+o.speedM+' m '+T('counted speed');
 const rest=[...new Set(o.speedSets.map(q=>q.d+q.build))].sort((a,b)=>a-b).map(m=>m+' m: '+(m/10)+' '+T('min')).join(' · ');
 const kind=P.ac<=2?T(['races from funny starts','chase the partner','relay, team against team'][o.w%3]):o.spdA?T(o.x.st===1?'standing or 3-point start, smooth and strong':'from the crouch start, full speed'):o.speedSets[0].build+' m '+T('to build up')+', '+o.speedSets[0].d+' m '+T('flat out, tall and relaxed')+'. '+T('Run-ins not counted')+'; '+o.speedPhysical+' m '+T('actual distance');
 return text+'. '+kind+'. '+T('Rest')+': '+rest+'; '+T('6-8 min between sets. Stop if speed or technique drops.')
}
const pieceText=a=>{const b=[];for(const v of a){const last=b[b.length-1];if(last&&last.v===v)last.n++;else b.push({v,n:1})}return b.map(q=>(q.n>1?q.n+' × ':'')+q.v+' m').join(' + ')};
const brk=a=>a.length>1?' ('+pieceText(a)+'; '+T('10 s between the parts')+')':'';
const paceRef=(P,e,rep,pct)=>{if(!P.athId||!e||!window.BioPace)return '';const b=bests(P.athId)[e],dist=+e.slice(1),v=BioPace.seconds(dist,b,rep,pct);return v===null?'':T('Target moving time')+': '+fm(e,v)+' ('+T('from recorded best')+')'};
const paceNote=(P,e,r,pct)=>{const p=paceRef(P,e,r,pct);return p?' · '+p:' · '+T('No matching result; use controlled effort.')};
function items(P,o){const x=o.x,L=[],ac=P.ac;if(o.st!==0||!o.train)return L;const add=(k,n,t,c,l,d)=>L.push({k,n,t,c,l,d});
  const cap={lj:P.have.pit?6:4,hj:P.have.mat?6:2,pv:P.have.vault?6:2},dr=e=>WTI[e]!==undefined?D.DRT[WTI[e]][x.step-1]:D.DR[e][Math.min(x.step,cap[e]||6)-1];
  add('warm','Warm-up',ac<=2?T('Chasing game, joint mobility, 2 x 20 m skips'):`${T('800 m easy jog, joint mobility, running drills')}, ${T(o.d%2?'drill set 2':'drill set 1')}`,COLR.warm);
  if(o.spd)add('spd',ac<=2?'Races':o.spdA?'Starts and acceleration':'Top speed',spdText(P,o),CO[9]);
  if(o.hr)add('hur',o.hurEvent?EN(o.hurEvent):'Hurdles',hurText(P,o),CO[6],null,P.kid?'':D.DR.h[x.step-1]);
  o.tj.forEach(([e,n])=>add(e,EN(e),jumpText(P,o,e,n)+(P.kid?'':'. '+n+' '+T('approaches included in technical attempts')),CO[4],null,P.kid?'':dr(e)));
  o.tt.forEach(([e,n])=>add(e,EN(e),P.kid?`${n} ${T('throws')}: ${T(D.KID[(o.w*3+o.d)%12])}. ${T('Use both hands')}`:throwText(P,o,e,n),CO[5],null,P.kid?'':dr(e)));
  if(o.se)add('se','Speed endurance',`${o.se} x ${o.sl} m${brk(o.sePieces)}, ${T(x.st===1?'about 85%':'90-95%')}`+paceNote(P,P.Ru.find(e=>+e.slice(1)===o.sl),o.sl,x.st===1?.85:.9),CO[8]);
  if(o.sp)add('sp',`${T('Long-run work')}: ${o.spEvent?T(EN(o.spEvent)):'800 m'}`,`${o.sp} x ${o.pl} m, ${T(x.st===1?'even pace, about 80% of race speed':x.st===2?'about 90% of race speed':'race speed')}. ${T('On a track or round the edge of a field')}`+(o.spPieces.length>1?' · '+T('If only the straight is available, broken option')+brk(o.spPieces):'')+paceNote(P,o.spEvent,o.pl,x.st===1?.8:x.st===2?.9:1),CO[7]);
  const three=(n,u,l)=>`${n*3} ${T(u)}. ${T('3 exercises')}, ${n} ${T('each')}:`;
  if(o.jump)add('jump','General jumps',three(o.jump,'contacts'),CO[2],D.JU[ac<=2?0:ac<=6?1:2][o.w%(ac<=2?2:3)]);
  if(o.gen)add('gen','Med ball throws',`${o.gen*6} ${T('throws with')} ${T(D.MB[P.g][P.sex])}. ${T('6 different throws')}, ${o.gen} ${T('each')}:`,CO[1],D.GEN);
  if(o.bound)add('bound','Bounds',`${o.bound} x 30 m. ${T('Take turns')}:`,CO[3],D.BO[o.w%3]);
  if(o.gym)add('gym','Gym',`${T('6 exercises')}, ${T(D.gym[x.gy-1][P.band*2-2])}:`,COLR.gym,(P.band===1?D.GYL:D.GYM[o.gi%2]).split(', '));
  if(o.circ)add('circ',!P.band?'Strength games':'Circuit',!P.band?T('10 minutes: bear walk, crab walk, wheelbarrow, tug of war, climbing'):`${T('Circuit')} ${o.ci%2?'B':'A'}: ${T('10 exercises, 10 reps each')}, ${o.circ} ${T(o.circ===1?'round':'rounds')}`,COLR.circ);
  if(o.aer)add('aer',ac<=2?'Running games':'Easy running',ac<=2?`${T('about')} ${nf(o.aer,1)} km`:`${nf(o.aer,1)} km, ${T('can talk while running')}`,CO[0]);
  add('flex','Stretch',T(P.kid?'5 minutes easy stretch':'15 minutes, all the big muscles'),COLR.flex);return L}
function notes(P,o){if(o.st||!o.train||P.kid)return'';const r=[];for(const [k,on] of [['spd',o.spd],['hur',o.hr],['tj',o.tj.length],['tt',o.tt.length],['se',o.se],['sp',o.sp],['gen',o.gen],['jump',o.jump],['gym',o.gym],['circ',o.circ]])if(on&&k!=='spd')r.push(D.REST[k]);
  return `<details data-k="how-${o.date}"><summary>${H('The rest between')}</summary><div><ul>${r.map(s=>`<li>${H(s)}</li>`).join('')}</ul><p>${H('Stop an event when the technique goes. Better less than too much.')}</p></div></details>`}
const dayCard=(P,o)=>{if(!o||o.off)return `<p>${H('Outside the season.')}</p>`;
  if(o.st===1)return `<div class="cmp">${H('Competition')}: ${esc(o.meet.nm)}</div><p>${H('See Meet day in More for the plan of the day.')}</p>`;
  if(o.st===2)return `<div class="eve">${H('Day before the meet: rest, or an easy warm-up and check the run-ups.')}</div>`;
  if(o.st===3)return `<div class="eve">${H('Day after a two-day meet: rest or an easy walk.')}</div>`;
  if(!o.train)return `<p>${H('Rest day.')}</p>`;
  return (o.speedUnallocated?`<p class="warn">${H('Speed physical distance reduced to fit valid sets')}: ${o.speedUnallocated} m.</p>`:'')+(o.tj.length+o.tt.length>1?`<p class="sm">${H('Shared technical budget')}: ${o.sum[4]} ${H('jump attempts')} · ${o.sum[5]} ${H('throws')}. ${H('Review the full workload and rest before training.')}</p>`:'')+(o.combo?`<div class="eve">${H('Practise the switch: do the events one after the other, 10 to 15 minutes between them, like in the meet.')}</div>`:'')+items(P,o).map(i=>`<div class="it" style="--c:${i.c}"><small>${H(i.n)}</small><div>${esc(i.t)}${i.l?`<ul>${i.l.map(s=>`<li>${H(s)}</li>`).join('')}</ul>`:''}</div>${i.d?`<div class="dr"><b>${H('Drills')}:</b> ${H(i.d)}</div>`:''}</div>`).join('')+notes(P,o)};
const sumLine=o=>{const b=[];if(o.spd)b.push(T('Speed'));if(o.hr)b.push(T('Hurdles'));[...o.tj,...o.tt].forEach(q=>b.push(T(EN(q[0]))));if(o.se)b.push(T('Speed endurance'));if(o.sp)b.push(T('Long-run work'));if(!b.length){if(o.jump||o.bound)b.push(T('Jumps'));if(o.gen)b.push(T('Med ball'));if(o.gym)b.push(T('Gym'));else if(o.circ)b.push(T('Circuit'));if(o.aer)b.push(T('Easy running'))}return b.join(' · ')};

/* ---------- the season graph: every line shows, never one under another ---------- */
const mark=(k,x,y,c,r=4.2)=>({sq:`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" fill="${c}"/>`,sq0:`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" fill="#fff" stroke="${c}" stroke-width="2"/>`,ci:`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,ci0:`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${c}" stroke-width="2"/>`,tr:`<path d="M${x} ${y-r-1}l${r+1} ${2*r}h${-2*r-2}z" fill="${c}"/>`,tr0:`<path d="M${x} ${y-r-1}l${r+1} ${2*r}h${-2*r-2}z" fill="#fff" stroke="${c}" stroke-width="2"/>`,di:`<path d="M${x} ${y-r-1}l${r+1} ${r+1}l${-r-1} ${r+1}l${-r-1} ${-r-1}z" fill="${c}"/>`,di0:`<path d="M${x} ${y-r-1}l${r+1} ${r+1}l${-r-1} ${r+1}l${-r-1} ${-r-1}z" fill="#fff" stroke="${c}" stroke-width="2"/>`,x:`<path d="M${x-r} ${y-r}l${2*r} ${2*r}m0 ${-2*r}l${-2*r} ${2*r}" stroke="${c}" stroke-width="2.6" fill="none"/>`})[k];
const SC=['','#dcebcf','#d5e6f6','#fbdcc6','#e6d5f2'], SD=['','#48752b','#226199','#b4510c','#6b2f9c'], SN=['','General','Specific','Pre-competition','Competition'];
function graph(P){ const shown=NM.map((_,i)=>i).filter(i=>P.it[i].ses>0),W=P.w,n=W.length,vw=Math.min(Math.max(290,main.clientWidth-parseFloat(getComputedStyle(main).paddingLeft)*2-28)||310,846),big=ui.big?Math.max(vw,n*30):vw,l=36,r=8,cw=(big-l-r)/n,top=132,h=230,bot=top+h,X0=w=>l+(w-.5)*cw,Y=v=>bot-v*h;
  const tw=W.map(x=>shown.reduce((s,i)=>s+x.actualG[i],0)),mx=Math.max(...tw,.1); let s=`<text x="${l-5}" y="${top-12}" text-anchor="end">${H('Top')}</text>`;
  P.macros.forEach(M=>{const a=l+(M.start-1)*cw;s+=`<text x="${a+2}" y="14" style="font-weight:800">${H('Macro')} ${M.m+1} · ${M.len} ${H('wks')}</text>`;let w=M.start;[[1,M.gen],[2,M.spec],[3,M.pre],[4,M.comp]].forEach(([k,c])=>{if(!c)return;const x=l+(w-1)*cw;s+=`<rect x="${x}" y="${top}" width="${c*cw}" height="${h}" fill="${SC[k]}"/><rect x="${x+.7}" y="22" width="${c*cw-1.4}" height="22" rx="4" fill="${SD[k]}"/><text x="${x+c*cw/2}" y="38" text-anchor="middle" style="fill:#fff">${c*cw>75?H(SN[k])+' ':''}${c}</text>`;w+=c})});
  [0,.5,1].forEach(v=>s+=`<path d="M${l} ${Y(v)}H${big-r}" stroke="#fff" stroke-width="1.5"/><text x="${l-5}" y="${Y(v)+4}" text-anchor="end">${v*100}%</text>`);
  W.forEach((x,i)=>s+=`<rect x="${X0(x.w)-cw*.34}" y="${Y(tw[i]/mx*.9)}" width="${cw*.68}" height="${tw[i]/mx*.9*h}" fill="#7f8ba0" opacity=".28"/>`);
  P.macros.slice(0,-1).forEach(M=>s+=`<path d="M${l+M.end*cw} ${top}V${bot}" stroke="#0d1a2e" stroke-dasharray="5 4"/>`);
  const off={};
  W.forEach(x=>{const m={};shown.forEach(i=>{if(x.actualG[i]<=0)return;const k=Math.round(x.actualG[i]*50);(m[k]=m[k]||[]).push(i)});Object.values(m).forEach(a=>a.forEach((i,j)=>{(off[i]=off[i]||{})[x.w]=(j-(a.length-1)/2)*4}))});
  shown.forEach(i=>{const dim=ui.only>=0&&ui.only!==i;let p='',open=false,ms='';W.forEach(x=>{const v=x.actualG[i];if(v<=0){open=false;return}if(v<=0)return;const X=X0(x.w),y=Math.max(top+3,Y(v)+(off[i][x.w]||0));p+=(open?'L':'M')+X.toFixed(1)+' '+y.toFixed(1);open=true;if(x.top[i]){const k=shown.filter(j=>j<i&&x.top[j]).length;ms+=mark(MK[i],X,y,CO[i],3.4)+mark(MK[i],X,top-10-k*13,CO[i],4.3)}else if(x.w%3===i%3||ui.only===i)ms+=mark(MK[i],X,y,CO[i],3.1)});
    s+=`<g opacity="${dim?.1:1}"><path d="${p}" fill="none" stroke="${CO[i]}" stroke-width="${ui.only===i?3.4:2.2}" stroke-linejoin="round"/>${ms}</g>`});
  const st=ui.big?1:n>40?4:3;let lm=-1,lx=-1;
  W.forEach(x=>{if((x.w-1)%st===0)s+=`<text x="${X0(x.w)}" y="${bot+15}" text-anchor="middle">${x.w}</text>`;const m=new Date((x.mon+3)*864e5).getUTCMonth();if(m!==lm){const mx0=X0(x.w)-cw/2,end=mx0>big-34;if(mx0-lx>=27||lx<0){s+=`<text x="${end?big-2:mx0}" y="${bot+32}"${end?' text-anchor="end"':''}>${H(MN[m])}</text>`;lx=mx0}lm=m}});
  P.macros.forEach(M=>{if(M.peak)s+=`<text x="${X0(M.end)}" y="${bot+50}" text-anchor="end" style="fill:#c62828;font-weight:800">★ ${dt(M.peak.d)}</text>`});
  const nw=P.find(today()),sel=W[ui.w-1];
  if(nw)s+=`<path d="M${X0(nw.w)} ${top-6}V${bot}" stroke="#009e60" stroke-width="3" opacity=".75"/>`;
  if(sel)s+=`<rect x="${l+(ui.w-1)*cw}" y="${top}" width="${cw}" height="${h}" fill="none" stroke="#0d1a2e" stroke-width="2"/>`;
  s+=W.map(x=>`<rect data-a="wk" data-v="${x.w}" x="${l+(x.w-1)*cw}" y="${top}" width="${cw}" height="${h+20}" fill="transparent"/>`).join('');
  return `<div class="scroll" id="gs"><svg class="g" width="${big}" height="${bot+58}" role="img" aria-label="${H('Season graph')}">${s}</svg></div>
  <div class="lg">${NM.map((t,i)=>shown.includes(i)?`<button data-a="only" data-v="${i}" class="${ui.only>=0&&ui.only!==i?'off':''}"><svg width="22" height="14"><path d="M0 7h22" stroke="${CO[i]}" stroke-width="2"/>${mark(MK[i],11,7,CO[i],4)}</svg>${H(t)}</button>`:`<span class="none">${H(t)}: ${H('none for')} ${D.GR[P.g]}</span>`).join('')}</div>`}

/* ---------- pages ---------- */
const ui={p:'today',w:0,d:-1,only:-1,big:false,open:new Set(),ctab:'before',cday:0,ath:'',lib:'',mf:'',lg:-1,dd:-1,pc:{},ps:-1};
const ic={today:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',plan:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 2v5M16 2v5"/>',check:'<path d="M4 12l5 5L20 6"/>',athletes:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 4a4 4 0 010 8M18 14c3 1 4 3 4 7"/>',more:'<path d="M4 6h16M4 12h16M4 18h16"/>'};
const NAV=[['today','Today'],['plan','Plan'],['check','Check in'],['athletes','Athletes'],['more','More']];
// the events: a ready-made set, or tap your own
const KN=[['r','Sprints'],['h','Hurdles'],['j','Jumps'],['t','Throws'],['e','Last run']];
const evPick=(P,asG)=>{const ss=setsOf(P.g,P.sex),c=setOf(P),l=P.evs,te=l.filter(e=>'jt'.includes(EK(e)));return `<div class="chips">${asG===undefined?'':`<button class="chip ${asG?'on':''}" data-a="evs" data-v="0">${H('As the group')}</button>`}${ss.map(s=>`<button class="chip ${c===s&&!asG?'on':''}" data-a="evs" data-v="${D.SETS.indexOf(s)}">${H(s[0])}<small>${s[4].length} ${H('events')}</small></button>`).join('')}</div>
  <details data-k="evd"><summary><span>${H('Change the events')}<small>${l.map(e=>H(EN(e))).join(', ')}</small></span></summary><div><p class="sm">${H('Tap an event to put it in or take it out.')}</p>${KN.map(([k,n])=>`<p><b>${H(n)}</b></p><div class="chips">${Object.keys(D.EV).filter(e=>EK(e)===k).map(e=>`<button class="chip ${l.includes(e)?'on':''}" data-a="ev1" data-v="${e}" aria-pressed="${l.includes(e)}">${H(EN(e))}</button>`).join('')}</div>`).join('')}</div></details>
  ${te.length>1&&!P.kid?`<p style="margin-top:12px"><b>${H('Weak jumps and throws')}</b></p><p class="sm">${H('Tap the weak ones. They get more technique, the others give a little.')}</p><div class="chips">${te.map(e=>`<button class="chip md ${P.weak.includes(e)?'on':''}" data-a="weak" data-v="${e}" aria-pressed="${P.weak.includes(e)}">${H(EN(e))}</button>`).join('')}</div>`:''}`};
const havePick=P=>`<p class="sm">${H('The plan writes the work for what you have.')}</p><div class="chips">${[['pit','Sand pit'],['mat','High jump mat'],['hur','Real hurdles'],['vault','Vault bed and coach']].map(([k,l])=>`<button class="chip ok ${P.have[k]?'on':''}" data-a="have" data-k="${k}" aria-pressed="${!!P.have[k]}">${P.have[k]?'✓ ':''}${H(l)}</button>`).join('')}</div><p><b>${H('Longest straight for fast running')}</b></p><div class="chips">${Object.keys(SP).map(s=>`<button class="chip ${P.have.space===+s?'on':''}" data-a="space" data-v="${s}">${H(SP[s])}</button>`).join('')}</div>`;
const WL=[['spd','Speed'],['hur','Hurdles'],['tj','Jumping events'],['tt','Throwing events'],['end','Hard runs'],['jump','General jumps'],['bound','Bounds'],['gen','Med ball'],['gym','Gym'],['circ','Circuit'],['aer','Easy running']],WC=k=>k==='end'?CO[8]:COLR[k]||CO[WI[k]];
const dn=l=>l.map(d=>T(MON[d])).join(' ');
const dayPick=(P,own)=>{const mv=WL.some(([k])=>P.mine(k)),hard=P.wd.filter(d=>P.week.spd.includes(d)||P.week.end.includes(d)||P.week.hur.includes(d)),two=hard.find(d=>hard.includes(d+1)),full=P.wd.filter(d=>WL.filter(([k])=>P.week[k].includes(d)).length>=7),emp=P.wd.filter(d=>!WL.some(([k])=>P.week[k].includes(d)));
  return `<p><b>1. ${H('How many days a week?')}</b></p><div class="chips">${[3,4,5,6].map(x=>`<button class="chip ${own!==false&&P.days===x?'on':''}" data-a="wdn" data-v="${x}">${x}</button>`).join('')}${own===null?'':`<button class="chip ${own?'':'on'}" data-a="wdn" data-v="0">${H('As the group')}</button>`}</div>
  <p><b>2. ${H('Which days?')}</b></p><div class="chips wd">${MON.map((x,d)=>`<button class="chip ${P.wd.includes(d)?'on':''}" data-a="wd" data-v="${d}" aria-pressed="${P.wd.includes(d)}">${H(x)}</button>`).join('')}</div>
  <p><b>3. ${H('The work of each day')}</b></p><p class="sm">${H('Tap a day to change its work.')}</p>${P.wd.map(d=>{const op=ui.dd===d;return `<div class="wkd"><button class="dayb" data-a="dd" data-v="${d}" aria-expanded="${op}"><b>${H(LD[d])}</b><span>${WL.filter(([k])=>P.week[k].includes(d)&&!(k==='gym'&&!P.band)).map(([k,l])=>`<i style="background:${WC(k)}">${H(l)}</i>`).join('')}</span></button>${op?`<div class="chips">${WL.filter(([k])=>P.canHave(k)&&(k!=='gym'||P.band)).map(([k,l])=>`<button class="chip ${P.week[k].includes(d)?'on':''}" data-a="onw" data-k="${k}" data-v="${d}" aria-pressed="${P.week[k].includes(d)}">${H(l)}</button>`).join('')}</div>`:''}</div>`}).join('')}
  ${emp.length?`<div class="warn">${H('No work on')}: ${emp.map(d=>H(LD[d])).join(', ')}.</div>`:''}${full.length?`<div class="warn">${H('A very full day')}: ${full.map(d=>H(LD[d])).join(', ')}. ${H('Move some work if you can.')}</div>`:''}${two!==undefined?`<p class="sm">${H('Two fast days together')}: ${H(LD[two])}, ${H(LD[two+1])}. ${H('Better with a day between, if you can.')}</p>`:''}
  ${mv?`<button class="btn g full" data-a="onreset">${H('Back to the days of the plan')}</button>`:''}`};
const legacyWeekBlock=P=>{const x=P.w[ui.w-1];if(!x)return'';const t=today();if(ui.d<0||ui.d>6)ui.d=x.mon<=t&&t<x.mon+7?t-x.mon:0;
  const tags=[x.left?'come-down':'',x.main+x.peak?'meet week':'',x.hol?'holiday: easy week':'',!x.left&&x.pos===x.cl&&x.cl>1?'easy week':'',x.top.some(Boolean)?'top week':''].filter(Boolean),os=[0,1,2,3,4,5,6].map(d=>P.at(x.w,d)),o=os[ui.d];
  return `<div id="week" class="wk st${x.st}"><h2>${H('Week')} ${x.w} ${H('of')} ${P.weeks}</h2><p>${dt(x.mon)} - ${dty(x.mon+6)} · ${H('macro')} ${x.m+1}, ${H('week')} ${x.k}</p><div class="tags"><span>${H(SN[x.st])}</span>${tags.map(s=>`<span>${H(s)}</span>`).join('')}</div></div>
  <div class="row"><button class="btn g" data-a="wkstep" data-v="-1">‹ ${H('Before')}</button><button class="btn g" data-a="wknow">${H('This week')}</button><button class="btn g" data-a="wkstep" data-v="1">${H('Next')} ›</button></div>
  <div class="kv"><div><span class="big">${nf(x.a[4])}</span><small>${H('technical jumps')}</small></div><div><span class="big">${nf(x.a[5])}</span><small>${H('technical throws')}</small></div>${P.it[6].ses?`<div><span class="big">${nf(x.a[6])}</span><small>${H('hurdles')}</small></div>`:''}<div><span class="big">${nf((x.a[7]+x.a[8]+x.a[9])/1000+x.a[0],1)}</span><small>${H('km of running')}</small></div></div>
  <div class="days">${os.map((q,d)=>`<button data-a="d" data-v="${d}" class="${d===ui.d?'on':''} ${q.st===1?'comp':!q.train&&q.st!==2?'rest':''} ${q.date===t?'now':''}">${H(MON[d])}<small>${new Date(q.date*864e5).getUTCDate()}</small></button>`).join('')}</div>
  <h3>${H(LD[ui.d])} ${dt(o.date)}</h3>${o.st===0&&o.train?`<p class="sm">${esc(sumLine(o))}</p>`:''}<div style="margin-top:10px">${dayCard(P,o)}</div>`};
const order=P=>{const s=setOf(P);return s?[s[4].slice(0,s[5]),s[4].slice(s[5])]:[P.evs,[]]};
const nextPeak=(P,t)=>{const M=P.macros.find(M=>M.peak?M.peak.d>=t:P.start+M.end*7-2>=t);return M&&{d:M.peak?M.peak.d:P.start+M.end*7-2,nm:M.peak?M.peak.nm:T('Natural peak of the plan'),real:!!M.peak}};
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
  <h2>${H("Today's work")}</h2>${f?`<p class="sm">${H('Week')} ${f.w} ${H('of')} ${P.weeks} · ${H(SN[o.x.st])}${o.st===0&&sumLine(o)?' · '+esc(sumLine(o)):''}</p>`:''}<div class="card">${f?dayCard(P,o):`<p>${H('Outside the season.')}</p>`}</div>
  <h2>${H('Athletes today')}</h2>${al.length?`<div class="chips">${al.map(([id,a])=>`<button class="chip" data-a="ckopen" data-v="${id}"><span style="display:flex;gap:8px;align-items:center"><i class="dot ${advOf(ck[id])}"></i>${esc(a.name)}</span></button>`).join('')}</div><button class="btn full" data-a="go" data-v="check">${H('Check in the athletes')}</button>`:`<p>${H('No athletes yet. Add them once and the check-in, the log and the results fill from there.')}</p><button class="btn full" data-a="addath">${H('Add an athlete')}</button>`}`},

plan(){const P=cur(),g=P.g,q=grp(g),a=S.ath&&A[S.ath],t=today();if(!ui.w){const f=P.find(t);ui.w=f?f.w:1}if(ui.w>P.weeks)ui.w=P.weeks||1;
  const ms=meetsL().filter(m=>m[3]),opt=(v,l,s)=>`<option value="${esc(v)}"${String(v)===String(s)?' selected':''}>${esc(l)}</option>`,ch=(k,v,l,s,on)=>`<button class="chip ${on?'on':''}" data-a="gset" data-k="${k}" data-v="${v}">${H(l)}${s?`<small>${H(s)}</small>`:''}</button>`,fit=['Single','Single','Single','Single','Double','Double','Double','Triple'][g],fd=(k,t,s,h)=>`<details data-k="${k}"><summary><span>${H(t)}<small>${s}</small></span></summary><div>${h}</div></details>`;
  return `<section class="set"><h2>${H('Who is the plan for?')}</h2><div class="groups">${D.GR.map((x,i)=>`<button class="chip ${i===g&&!a?'on':''}" data-a="grp" data-v="${i}">${x}<small>${H(AGES[i])}</small></button>`).join('')}</div>
  ${aList().length?`<label class="f">${H('Or one athlete')}<select id="pAth" data-c="path">${opt('',T('The whole group'),S.ath||'')}${aList().map(([id,x])=>opt(id,x.name,S.ath||'')).join('')}</select></label>`:''}
  ${a?`<p>${H('This is the own plan of this athlete.')} <button class="btn full" data-a="athopen" data-v="${S.ath}">${H('Change this athlete')}</button></p>`:`<div class="chips">${SX.map((x,i)=>ch('sex',i,x,'',q.sex===i)).join('')}</div>
  ${fd('events','Events',esc(evName(P))+': '+P.evs.map(e=>H(EN(e))).join(', '),evPick(P))}
  ${fd('days','Choose the days and the work',dn(P.wd),dayPick(P,null))}
  ${fd('have','What do you have?',[P.have.pit&&'Sand pit',P.have.mat&&'High jump mat',P.have.hur&&'Real hurdles',P.have.vault&&'Vault bed and coach'].filter(Boolean).map(x=>H(x)).concat(H(SP[P.have.space])).join(', '),havePick(P))}
  ${fd('peaks','Peaks, plan type and meets',H(PER[P.n-1])+' · '+H(D.TYPES[P.type]),`<p><b>${H('How many peaks?')}</b></p><div class="chips">${PER.map((x,i)=>ch('n',i+1,x,['1 peak','2 peaks','3 peaks'][i],P.n===i+1)).join('')}</div><p class="sm">${H('Good fit for')} ${D.GR[g]}: ${H(fit)}. ${P.type===0?H("Kids' Athletics is always Single."):''}</p><p><b>${H('Plan type')}</b></p><div class="chips">${D.TYPES.map((x,i)=>ch('type',i,x,'',P.type===i)).join('')}</div><p><b>${H('Put the meets in?')}</b></p><div class="chips">${ch('meetsIn',1,'Yes','',q.meetsIn)}${ch('meetsIn',0,'No, the natural plan','',!q.meetsIn)}</div>${q.meetsIn?[0,1,2].slice(0,P.n).map(i=>`<label class="f">${H('Peak meet')} ${i+1}<select id="pk${i}" data-c="peak" data-i="${i}">${opt('',T('Pick a meet'),q.peaks[i]||'')}${ms.map(m=>opt(m[3],dt(day(m[0]))+' · '+m[3],q.peaks[i]||'')).join('')}</select></label>`).join(''):''}<label class="f">${H('Season starts (a Monday)')}<input id="pStart" type="date" data-c="start" value="${q.start}"></label>`)}`}</section>
  ${P.bad?`<div class="warn">${H(P.bad==='peaks'?'Pick the peak meets in Peaks, plan type and meets. Until then you see the natural length.':'Check the peak meets: a macro is shorter than 6 weeks, or the season is longer than 48.')}</div>`:''}
  ${P.dead?'':`<div class="sheet" id="gcard"><div class="row"><div><h3>${who(P)}</h3><small>${H(PER[P.n-1])} · ${H(D.TYPES[P.type])} · ${P.weeks} ${H('weeks')}</small></div><button class="chip" data-a="big">${H(ui.big?'Fit the screen':'Bigger')}</button></div>${graph(P)}<p><small>${H('Tap a week to see it. Tap a name to see only that line. The marks over the graph show the top week of each work. Grey bars = the whole load.')}</small></p>${readout(P)}</div>
  ${weekBlock(P)}<details data-k="board"><summary>${H('The whole macrocycle, week by week')}</summary><div>${board(P)}</div></details><details data-k="tot"><summary>${H('Season totals')}</summary><div>${totals(P)}</div></details>`}`},

check(){const al=aList(),t=today();if(!ui.cday)ui.cday=t;const key='d'+iso(ui.cday),ck=C[key]||{};
  if(!al.length)return `<h1>${H('Check in')}</h1><p>${H('Add your athletes first. Then they are all here every day, ready to tap.')}</p><button class="btn full" data-a="addath">${H('Add an athlete')}</button>`;
  const head=`<h1>${H('Check in')}</h1><div class="row" style="margin-top:8px;flex-wrap:nowrap"><button class="btn g" data-a="cday" data-v="-1" aria-label="${H('Day before')}">‹</button><input type="date" id="cDate" data-c="cdate" value="${iso(ui.cday)}"><button class="btn g" data-a="cday" data-v="1" aria-label="${H('Day after')}">›</button></div>
  <div class="sub">${[['before','Before'],['after','After'],['report','Report']].map(([k,l])=>`<button data-a="ctab" data-v="${k}" class="${ui.ctab===k?'on':''}">${H(l)}</button>`).join('')}</div><p class="sm">${H(LD[wd(ui.cday)])} ${dty(ui.cday)}${ui.cday===t?' · '+H('today'):''}</p>`;
  const c3=(id,k,v,cls,l)=>`<button class="chip ${cls} ${String((ck[id]||{})[k])===String(v)?'on':''}" data-a="ck" data-id="${id}" data-k="${k}" data-v="${v}">${H(l||v)}</button>`;
  if(ui.ctab==='report')return head+report(al);
  if(ui.ctab==='before')return head+`<button class="btn b full" data-a="allgood">${H('Everybody is good')}</button>`+al.map(([id,a])=>{const c=ck[id]||{},v=advOf(c),w=workOf(id,ui.cday);
    return `<details data-k="c${id}" class="ck"><summary><i class="dot ${v}"></i><span>${esc(a.name)}<small>${esc(w.txt)}</small></span>${v?`<span class="adv ${v}">${H(AV[v])}</span>`:''}</summary><div><button class="btn full" data-a="good" data-id="${id}">${H('All good')}</button>
    <div class="q" style="margin-top:10px"><b>${H('Pain or ill')}</b><div class="chips">${c3(id,'pain','No','ok')}${c3(id,'pain','Yes','no')}</div><b>${H('Sleep')}</b><div class="chips">${c3(id,'sleep','Good','ok')}${c3(id,'sleep','Fair','md')}${c3(id,'sleep','Poor','no')}</div><b>${H('Energy')}</b><div class="chips">${c3(id,'energy','High','ok')}${c3(id,'energy','Normal','ok')}${c3(id,'energy','Low','no')}</div><b>${H('Soreness')}</b><div class="chips">${c3(id,'sore','None','ok')}${c3(id,'sore','Mild','md')}${c3(id,'sore','High','no')}</div></div>
    ${c.pain==='Yes'?`<p><b>${H('Where?')}</b></p><div class="chips">${['Elbow','Shoulder','Wrist or hand','Back','Hip or groin','Hamstring','Knee','Ankle or foot','Head','Sick'].map(x=>c3(id,'where',x,'no')).join('')}</div><p><b>${H('How much, 0 to 10?')}</b></p><div class="chips">${[1,2,3,4,5,6,7,8,9,10].map(x=>c3(id,'p10',x,'no',String(x))).join('')}</div>`:''}
    <p><b>${H('Your decision')}</b></p><div class="chips">${['Train as planned','Less work','Easy day','Rest','See therapist'].map(x=>c3(id,'dec',x,'')).join('')}</div>
    <label class="f">${H('Note')}<input id="n${id}" data-c="cnote" data-id="${id}" value="${esc(c.note)}"></label></div></details>`}).join('');
  return head+`<button class="btn b full" data-a="alldid">${H('Everybody did all of it')}</button>`+al.map(([id,a])=>{const c=ck[id]||{},w=workOf(id,ui.cday),s=SH[c.tr];
    return `<details data-k="l${id}" class="ck"><summary><i class="dot ${s===undefined?'':s>=.75?'READY':s>0?'LESS':'HOLD'}"></i><span>${esc(a.name)}<small>${esc(w.txt)}</small></span>${c.tr?`<span class="adv INC">${H(c.tr)}</span>`:''}</summary><div><p><b>${H('Did they train?')}</b></p><div class="chips">${Object.keys(SH).map(x=>c3(id,'tr',x,SH[x]>=.75?'ok':SH[x]>0?'md':'no')).join('')}</div>
    <p><b>${H('Effort, 1 to 10')}</b></p><div class="chips">${[1,2,3,4,5,6,7,8,9,10].map(x=>c3(id,'eff',x,'',String(x))).join('')}</div>
    <p><b>${H('Technique seen')}</b></p><div class="chips">${['Good today','Rushed','Last steps slow','Lost the rhythm','Hips low','Arm too early','Hit the hurdles','Lost balance'].map(x=>c3(id,'seen',x,'')).join('')}</div>
    ${s!==undefined&&s<1?`<p><b>${H('Why not all?')}</b></p><div class="chips">${['Tired','Pain','Sick','School','Travel','Rain','Meet','Came late','Did not come'].map(x=>c3(id,'why',x,'')).join('')}</div>`:''}
    <label class="f">${H('Note')}<input id="m${id}" data-c="cnote2" data-id="${id}" value="${esc(c.note2)}"></label></div></details>`}).join('')},

athletes(){if(ui.ath==='new'||ui.ath&&A[ui.ath]&&ui.edit)return athForm(ui.ath);if(ui.ath&&A[ui.ath])return athPage(ui.ath);
  const al=aList();return `<div class="row"><h1>${H('Athletes')}</h1><button class="btn" data-a="addath">+ ${H('Add')}</button></div>${al.length?al.map(([id,a])=>{const P=planOf(id),b=total(bests(id),P.sex);return `<button class="ath" data-a="athopen" data-v="${id}"><span><b>${esc(a.name)}</b><small>${D.GR[a.g]}${a.age?`, ${esc(a.age)} ${H('years')}`:''} · ${esc(evName(P))}</small></span>${b.n>1?`<span style="flex:none;text-align:right"><b>${nf(b.s)}</b><small>${H('points')}</small></span>`:''}</button>`}).join(''):`<div class="card"><p>${H('Name, age, boy or girl, and age group. That is enough: the whole season builds itself.')}</p><button class="btn full" data-a="addath">${H('Add an athlete')}</button></div>`}`},

more(){const t=[['results','Results','marks, bests and points','#0a3a8c'],['points','Points','add up a combined event','#c62828'],['events','Events','what each age does','#7b1fa2'],['meets','Meets','the season calendar','#6b2f9c'],['tests','Tests','Cuban tests, 12 to 19','#00695c'],['stages','Stages','from young to senior','#2e7d32'],['library','Exercises','drills, jumps, gym, games','#1f3a93'],['warm','Warm-up','and between two events','#455a64'],['safe','Safety','read before anybody jumps','#b4510c'],['mday','Meet day','two days, hour by hour','#5d4037'],['limits','Limits','the numbers behind the plan','#226199'],['data','Your data','save a copy, load a copy','#37474f'],['sources','Sources','where the numbers come from','#6d4c41']];
  return `<h1>${H('More')}</h1><div class="tiles" style="margin-top:12px">${t.map(([k,n,s,c])=>`<button data-a="go" data-v="${k}" style="--c:${c}">${H(n)}<small>${H(s)}</small></button>`).join('')}</div><p class="sm" style="margin-top:20px">Biomechanics Multi-Events App · ${H('test version')} 1 · 1 ${H('Jan')} 2027<br>© 2027 Ozari Williams · Biomechanics Track and Field</p><p class="sm">${H('Every athlete should be cleared by a doctor before starting. This is a guide, not medical advice.')}</p>`},

points(){const ss=D.SETS.map((s,i)=>({s,i})).filter(x=>x.s[4].filter(e=>x.s[3]<2&&D.EV[e][2+x.s[3]]).length>=4),i=ui.ps<0?D.SETS.findIndex(s=>s[0]==='Decathlon'):ui.ps,s=D.SETS[i];
  return back()+`<h1>${H('Points')}</h1><p>${H('Pick the event, type the marks, and the points add up.')}</p><label class="f">${H('Combined event')}<select id="pS" data-c="pset">${ss.map(x=>`<option value="${x.i}"${x.i===i?' selected':''}>${H(x.s[0])} · ${H(SX[x.s[3]])}</option>`).join('')}</select></label><div class="card">${markGrid(s[4],s[3],ui.pc,'pm')}${sumPts(s[4],s[3],ui.pc)}</div><button class="btn g full" data-a="pclear">${H('Clear')}</button><p class="sm">${H('World Athletics tables, electronic times. For hand times add 0.24 s up to 200 m and hurdles, 0.14 s at 400 m.')}</p>`},

events(){return back()+`<h1>${H('Events')}</h1><p>${H('The order is the order of the meet. Your federation can use another list: change it on Plan.')}</p>${D.SETS.map(s=>`<div class="card"><h3>${H(s[0])}</h3><small>${D.GR[s[1]]}${s[2]>s[1]?' - '+D.GR[s[2]]:''} · ${H(s[3]===2?'Boys and girls':SX[s[3]])}</small><p><b>${H(s[5]<s[4].length?'Day 1':'In this order')}:</b> ${s[4].slice(0,s[5]).map(e=>H(EN(e))).join(', ')}</p>${s[5]<s[4].length?`<p><b>${H('Day 2')}:</b> ${s[4].slice(s[5]).map(e=>H(EN(e))).join(', ')}</p>`:''}</div>`).join('')}`},

results(){const rs=Object.entries(R).sort((a,b)=>b[1].date.localeCompare(a[1].date)),al=aList();
  return back()+`<h1>${H('Results')}</h1>${al.length?resForm(''):`<p>${H('Add your athletes first.')}</p>`}${rs.length?`<h2>${H('All the results')}</h2>${rs.map(([id,r])=>resRow(id,r)).join('')}`:`<p>${H('No results yet.')}</p>`}`},

meets(){const gF=ui.mf,L=meetsL().map((m,i)=>({m,i})).sort((a,b)=>a.m[0].localeCompare(b.m[0]));const mo={};L.forEach(x=>{const k=x.m[0].slice(0,7);(mo[k]=mo[k]||[]).push(x)});const now=iso(today()).slice(0,7);
  return back()+`<h1>${H('Meets')}</h1><p>${H('Peak and Main cut the work of that week. Development: train through it. None: only on the calendar.')}</p><button class="btn full" data-a="addmeet">+ ${H('Add a meet')}</button>${Object.entries(mo).map(([k,v])=>`<details data-k="m${k}"><summary><span>${H(MN[+k.slice(5)-1])} ${k.slice(0,4)}<small>${v.length} ${H(v.length===1?'meet':'meets')}${k===now?' · '+H('this month'):''}</small></span></summary><div>${v.map(({m,i})=>`<div class="card" style="margin:8px 0"><b>${esc(m[3]||T('New meet'))}</b><br><small>${dt(day(m[0]))}${m[1]?' - '+dt(day(m[1])):''}${m[4]?' · '+esc(m[4]):''}</small><div class="chips">${['','Development','Main','Peak'].map(x=>`<button class="chip ${m[2]===x?'on':''}" data-a="mty" data-i="${i}" data-v="${x}">${H(x||'None')}</button>`).join('')}</div>
   ${ui.me===i?`<label class="f">${H('Name')}<input id="mn" data-c="mset" data-i="${i}" data-k="3" value="${esc(m[3])}"></label><div class="two"><label class="f">${H('From')}<input id="mf" type="date" data-c="mset" data-i="${i}" data-k="0" value="${m[0]}"></label><label class="f">${H('To')}<input id="mt" type="date" data-c="mset" data-i="${i}" data-k="1" value="${m[1]||''}"></label><label class="f">${H('Ages from')}<select id="ma" data-c="mset" data-i="${i}" data-k="5"><option value="">U7</option>${D.GR.slice(1).map(x=>`<option${m[5]===x?' selected':''}>${x}</option>`).join('')}</select></label><label class="f">${H('Ages to')}<select id="mb" data-c="mset" data-i="${i}" data-k="6"><option value="">Senior</option>${D.GR.slice(0,7).map(x=>`<option${m[6]===x?' selected':''}>${x}</option>`).join('')}</select></label></div><label class="f">${H('Place')}<input id="mp" data-c="mset" data-i="${i}" data-k="4" value="${esc(m[4])}"></label><div class="row"><button class="btn" data-a="medit" data-v="-1">${H('Done')}</button><button class="btn r" data-a="mdel" data-i="${i}">${H('Remove')}</button></div>`:`<button class="back" data-a="medit" data-v="${i}">${H('Change name, dates and ages')}</button>`}</div>`).join('')}</div></details>`).join('')}`},

tests(){const al=aList(),ts=Object.entries(X).sort((a,b)=>b[1].date.localeCompare(a[1].date));
  return back()+`<h1>${H('Tests')}</h1><p>${H('Test in an easy week. Pick the athlete and the test, type the result, and it gives the grade.')}</p>${al.length?`<div class="card"><label class="f">${H('Athlete')}<select id="tA">${al.map(([id,a])=>`<option value="${id}">${esc(a.name)}</option>`).join('')}</select></label><label class="f">${H('Test')}<select id="tT">${D.TN.map((x,i)=>`<option value="${i}">${H(x)}</option>`).join('')}</select></label><div class="two"><label class="f">${H('Date')}<input id="tD" type="date" value="${iso(today())}"></label><label class="f">${H('Result')}<input id="tV" inputmode="decimal"></label></div><button class="btn full" data-a="addtest">${H('Save')}</button></div>`:`<p>${H('Add your athletes first.')}</p>`}
  ${ts.map(([id,t])=>{const a=A[t.aid];if(!a)return'';const g=gradeT(a,t);return `<div class="ath"><span><b>${esc(a.name)}: ${esc(t.val)}</b><small>${H(D.TN[t.test])} · ${dty(day(t.date))}</small></span>${g?`<span class="adv ${g==='Excellent'||g==='Good'?'READY':g==='Fair'?'LESS':'HOLD'}" style="flex:none">${H(g)}</span>`:''}<button class="back" data-a="deltest" data-v="${id}" aria-label="${H('Remove')}">✕</button></div>`}).join('')}
  <h2>${H('Marks to move up')}</h2>${D.UP.map(([t,l],k)=>`<details data-k="u${k}"><summary>${H(t)}</summary><div><table><tr><th></th><th>${H('Girls')}</th><th>${H('Boys')}</th></tr>${l.map(r=>`<tr><td>${H(r[0])}</td><td>${H(r[1])}</td><td>${H(r[2])}</td></tr>`).join('')}</table></div></details>`).join('')}<h2>${H('The norms')}</h2><p class="sm">${H('Fair / Good / Excellent')}</p>${['F','M'].map(s=>`<details data-k="n${s}"><summary>${H(s==='F'?'Girls':'Boys')}</summary><div class="scroll"><table><tr><th>${H('Test')}</th>${[12,13,14,15,16,17,18,19].map(a=>`<th>${a}</th>`).join('')}</tr>${D.TN.map((x,i)=>`<tr><td>${H(x)}</td>${[12,13,14,15,16,17,18,19].map(a=>`<td>${(D.NORM[s+a][i]||['-']).join(' / ')}</td>`).join('')}</tr>`).join('')}</table></div></details>`).join('')}`},

stages(){return back()+`<h1>${H('From young to senior')}</h1><p>${H('One system. Each stage prepares the next one.')}</p>${D.LAD.map(l=>`<div class="lad"><b>${l[0]}</b><div><h3>${H(l[4])}</h3><small>${H(l[1]==='20 and over'?'20 and over':l[1])} ${H('years')} · ${H(l[2])} · ${H(l[3])}</small><p>${H(l[5])}</p><p class="sm"><b>${H('Ready for the next step')}:</b> ${H(l[6])}</p></div></div>`).join('')}`},
library(){const ul=a=>`<ul>${a.map(s=>`<li>${H(s)}</li>`).join('')}</ul>`,fd=(k,t,h)=>`<details data-k="${k}"><summary>${H(t)}</summary><div>${h}</div></details>`,STEP=['First weeks','Step 2','Step 3','Step 4','Last weeks of the build','Come-down'],st=l=>l.map((s,j)=>`<p><b>${H(STEP[j])}</b><br>${H(s)}</p>`).join('');
  return back()+`<h1>${H('Exercises')}</h1><h2>${H('Drills of each event')}</h2>${[['h','Hurdles'],['lj','Long jump'],['hj','High jump'],['pv','Pole vault']].map(([k,n])=>fd('d'+k,n,st(D.DR[k]))).join('')}${['Shot put','Discus','Javelin'].map((n,i)=>fd('t'+i,n,st(D.DRT[i]))).join('')}${fd('dbt','Ball throw',st(D.DR.bt))}<h2>${H('General work')}</h2>${fd('gen','The 6 med ball throws',D.GEN.map((s,i)=>`<p><b>${H(s)}</b><br>${H(D.GENH[i])}</p>`).join(''))}${fd('ju','General jumps',['U7 - U11','12 - 15','16 +'].map((t,i)=>`<b>${t}</b>${ul(D.JU[i].flat())}`).join('')+`<p>${H('No depth jumps before 16.')}</p>`)}${fd('bo','Bounds',ul([...new Set(D.BO.flat())]))}${fd('ca','Circuit A',ul(D.CA))}${fd('cb','Circuit B',ul(D.CB))}${fd('gy','Gym, from 14',D.GYM.map((s,j)=>`<b>${H('Gym day')} ${j+1}</b>${ul(s.split(', '))}`).join(''))}${fd('gl','Gym, 12 and 13 years',`<p>${H('Light bar or stick. Learn the movement.')}</p>`+ul(D.GYL.split(', ')))}${fd('kg','Throwing games',ul(D.KID))}<h2>${H('Weights of the throws')}</h2><div class="scroll"><table><tr><th></th><th>${H('Shot put')}</th><th>${H('Discus')}</th><th>${H('Javelin')}</th></tr>${D.GR.slice(3).map((x,i)=>[0,1].map(s=>`<tr><td><b>${x}</b> <small>${H(s?'Girls':'Boys')}</small></td>${[0,1,2].map(e=>`<td>${H(D.WT[(i+3)*2+s][e*3+1])}</td>`).join('')}</tr>`).join('')).join('')}</table></div>`},
warm(){return list('Warm-up',D.warm)},safe(){return list('Safety',D.safe)},mday(){return list('Meet day',D.mday)},sources(){return list('Sources',D.sources)},
limits(){const P=cur(),ac=ui.lg<0?P.ac:ui.lg,sx=P.sex,V=(k,i)=>k==='lim'?(S.lim.lim||D.lim)[i][sx][ac]:(S.lim.use||D.use)[i][ac];
  return back()+`<h1>${H('Limits')}</h1><p>${H('The most in one session sets the top week. Change a number and the whole plan changes. Purple = an estimate, because the book has no number.')} ${H('Technical events share their calculated session budget.')}</p><label class="f">${H('Age')}<select id="lAge" data-c="lage">${D.AG.map((x,i)=>`<option value="${i}"${i===ac?' selected':''}>${/^\d/.test(x)?H('Age')+' '+x:x}</option>`).join('')}</select></label><p class="sm">${H(SX[sx])}</p>
  ${[['lim','Most in one session'],['use','How much of the limit the top week uses (%)']].map(([k,t])=>`<h2>${H(t)}</h2>${D.limName.map((n,i)=>`<label class="num"><span>${H(n)}</span><input id="l${k}${i}" class="${k==='use'||D.limMine[i].includes(ac)?'mine':''}" inputmode="decimal" data-c="lim" data-k="${k}" data-i="${i}" value="${k==='use'?Math.round(V(k,i)*100):V(k,i)}"></label>`).join('')}`).join('')}<button class="btn r full" data-a="limreset">${H('Back to the first numbers')}</button>`},
data(){return back()+`<h1>${H('Your data')}</h1><p>${H(db?'Saved on this phone and in your account.':'Saved on this phone.')}</p><button class="btn full" data-a="copy">${H('Copy all my data')}</button><p class="sm">${H('Paste it in a note or a message to yourself. To bring it back, paste it here.')}</p><label class="f">${H('Paste a copy here')}<textarea id="dIn"></textarea></label><button class="btn g full" data-a="paste">${H('Load this copy')}</button>`}
};
const back=()=>`<button class="back" data-a="go" data-v="more">‹ ${H('More')}</button>`;
const list=(t,a)=>back()+`<h1>${H(t)}</h1>${a.map(([x,y])=>y===null?`<h2>${H(x)}</h2>`:`<p><b>${H(x)}</b><br>${H(y)}</p>`).join('')}`;
const SH={'All of it':1,'Most':.75,'Half':.5,'A little':.25,'Nothing':0};
function readout(P){const x=P.w[ui.w-1];if(!x)return'';return `<h3>${H('Week')} ${x.w} · ${dt(x.mon)}</h3><div class="pc">${NM.map((t,i)=>P.it[i].ses?`<div style="--c:${CO[i]}" class="${x.top[i]?'top':''}"><span>${H(t)}${x.top[i]?' ★':''}</span><b>${Math.round(x.actualG[i]*100)}%</b></div>`:'').join('')}</div><button class="btn full" data-a="toweek">${H('Open the training of week')} ${x.w}</button>`}
const amt=(i,v)=>i===0?nf(v,1)+' km':[3,7,8,9].includes(i)?(v>=1000?nf(v/1000,1)+' km':nf(v)+' m'):nf(v);
function board(P){const nw=P.find(today()),r=(n,f,c)=>`<tr><th class="name" style="--c:${c||'#1f3864'}">${H(n)}</th>${P.w.map(f).join('')}</tr>`;
  return `<div class="scroll sheet" style="padding:0"><table class="bd">${r('Week',x=>`<td class="s${x.st} ${nw&&nw.w===x.w?'cur':''}"><button data-a="wkgo" data-v="${x.w}">${x.w}</button></td>`)}${r('Dates',x=>`<td class="s${x.st}">${dt(x.mon)}</td>`)}${r('Stage',x=>`<td class="s${x.st}">${H(SN[x.st])}</td>`)}${r('Meets',x=>`<td style="white-space:normal;min-width:92px">${P.meets.filter(m=>m.f>=x.mon&&m.f<x.mon+7).map(m=>(x.M.peak&&x.M.peak.nm===m.nm?'★ ':'')+esc(m.nm)).join('<br>')}</td>`)}${NM.map((t,i)=>P.it[i].ses?r(t,x=>`<td class="${x.top[i]?'top':''}">${amt(i,x.a[i])}</td>`,CO[i]):'').join('')}</table></div>`}
function totals(P){const ov=P.over(),r=P.byEv();return `<div class="scroll"><table><tr><th></th><th class="n">${H('Season')}</th><th class="n">${H('Top week')}</th><th class="n">${H('Most in a session')}</th></tr>${NM.map((t,i)=>P.it[i].ses?`<tr><td><b>${H(t)}</b></td><td class="n">${amt(i,P.total[i])}</td><td class="n">${amt(i,P.max[i])}</td><td class="n">${amt(i,P.it[i].lim)}</td></tr>`:'').join('')}</table></div>${Object.keys(r).length?`<p><b>${H('Jumps and throws of the season, by event')}:</b> ${Object.entries(r).map(([e,v])=>`${H(EN(e))} ${nf(v)}`).join(' · ')}</p>`:''}<p><b>${ov.length?H('Over the limit of one session')+': '+ov.map(i=>H(NM[i])).join(', '):H('Every session is inside the limit of its age.')}</b></p>`}
function workOf(id,dn){const P=planOf(id),f=P.find&&P.find(dn);if(!f)return{txt:T('Outside the season.'),all:0};const o=P.at(f.w,f.d);if(o.st===1)return{txt:T('Competition')+': '+o.meet.nm,all:0};if(o.st===2)return{txt:T('Day before the meet'),all:0};if(o.st===3||!o.train)return{txt:T('Rest day.'),all:0};return{txt:sumLine(o),all:1}}
/* marks: seconds or metres. 2:15.3 is two minutes 15.3 */
const isT=e=>'rhe'.includes(EK(e)),pm=s=>{s=String(s??'').trim().replace(',','.');if(!/^\d+(?:\.\d+)?(?::\d+(?:\.\d+)?)?$/.test(s))return null;const q=s.split(':').map(Number);if(q.length>1&&q[1]>=60)return null;const v=q.reduce((a,x)=>a*60+x,0);return v>0?Math.round(v*100)/100:null};
const validMark=(e,v)=>ENG.validMark(D,e,v),parseMark=(e,s)=>!isT(e)&&String(s).includes(':')?null:((v)=>v!==null&&validMark(e,v)?v:null)(pm(s));
const fm=(e,v)=>v==null?'-':!isT(e)?nf(v,2)+' m':v>=60?`${Math.floor(v/60)}:${(v%60).toFixed(2).padStart(5,'0')}`:nf(v,2)+' s';
const pts=(e,sex,v)=>ENG.points(D,e,sex,v),better=(e,a,b)=>b==null||(isT(e)?a<b:a>b);
const bests=(id,not,bef)=>{const b={};for(const k in R){const r=R[k];if(r.aid!==id||k===not||bef&&(r.date>bef.date||r.date===bef.date&&(r.t||0)>=(bef.t||0)))continue;for(const e in r.m)if(validMark(e,r.m[e])&&better(e,r.m[e],b[e]))b[e]=r.m[e]}return b};
const total=(m,sex)=>{let s=0,n=0,z=0;for(const e in m){const p=pts(e,sex,m[e]);if(p===null)z++;else{s+=p;n++}}return{s,n,z}};
const markGrid=(evs,sex,m,c)=>`<div class="marks">${evs.map(e=>{const v=parseMark(e,m[e]),p=v===null?null:pts(e,sex,v);return `<label><span>${H(EN(e))}</span><input id="${c}_${e}" data-c="${c}" data-k="${e}" value="${esc(m[e]??'')}" inputmode="${isT(e)?'text':'decimal'}" placeholder="${EK(e)==='e'?'2:30.5':isT(e)?H('seconds'):H('metres')}"><b>${p===null?'':nf(p)}</b></label>`}).join('')}</div>`;
const sumPts=(evs,sex,m)=>{const q={};for(const e of evs){const v=parseMark(e,m[e]);if(v!==null)q[e]=v}const t=total(q,sex);return t.n?`<p class="tot"><span class="big">${nf(t.s)}</span> ${H('points')}${t.z?` <small>(${t.z} ${H(t.z===1?'event has no official points':'events have no official points')})</small>`:''}</p>`:`<p class="sm">${H(t.z?'These events have no official points. Use the table of your meet.':'Type the marks and the points add up here.')}</p>`};
const resForm=aid=>{const al=aList(),f=ui.rf=Object.assign({aid:aid||(S.ath&&A[S.ath]?S.ath:al[0][0]),meet:'',date:iso(today()),m:{}},ui.rf||{});if(aid)f.aid=aid;if(!A[f.aid])f.aid=al[0][0];const P=planOf(f.aid),ms=meetsL().filter(m=>m[3]).slice().sort((a,b)=>Math.abs(day(a[0])-today())-Math.abs(day(b[0])-today()));
  return `<div class="card"><h3>${H('New result')}</h3>${aid?'':`<label class="f">${H('Athlete')}<select id="rA" data-c="rf" data-k="aid">${al.map(([id,a])=>`<option value="${id}"${id===f.aid?' selected':''}>${esc(a.name)}</option>`).join('')}</select></label>`}<label class="f">${H('Meet')}<select id="rM" data-c="rmeet"><option value="">${H('Training test')}</option>${ms.map(m=>`<option value="${esc(m[3])}"${m[3]===f.meet?' selected':''}>${dt(day(m[0]))} · ${esc(m[3])}</option>`).join('')}</select></label><label class="f">${H('Date')}<input id="rD" type="date" data-c="rf" data-k="date" value="${f.date}"></label><p><b>${H('Marks')}</b></p><p class="sm">${H('Fill only the events that were done. Time as 11.85 or 2:45.3, distance in metres.')}</p>${markGrid(P.evs,P.sex,f.m,'rm')}${sumPts(P.evs,P.sex,f.m)}<button class="btn full" data-a="addres">${H('Save the result')}</button></div>`};
const resRow=(id,r)=>{const a=A[r.aid];if(!a)return'';const sex=planOf(r.aid).sex,t=total(r.m,sex),b=bests(r.aid,id,r);return `<div class="ath" style="align-items:flex-start"><span><b>${esc(a.name)}${t.n?` · ${nf(t.s)} ${H('points')}`:''}</b><small>${esc(r.meet||T('Training test'))}, ${dty(day(r.date))}</small><small>${Object.entries(r.m).map(([e,v])=>`${H(EN(e))} <b style="display:inline;font-size:inherit">${fm(e,v)}</b>${!validMark(e,v)?' · '+H('Check the mark'):b[e]!==undefined&&better(e,v,b[e])?' ★':''}`).join(' · ')}</small></span><button class="back" data-a="delres" data-v="${id}" aria-label="${H('Remove')}">✕</button></div>`};
const gradeT=(a,t)=>{const g=+t.age||+a.age;if(!(g>=12&&g<=19))return'';const n=(D.NORM[(+a.sex?'F':'M')+g]||[])[t.test];if(!n)return'';const v=+t.val,lo=t.test<2||t.test>3,ok=x=>lo?v<=x:v>=x;return ok(n[2])?'Excellent':ok(n[1])?'Good':ok(n[0])?'Fair':'Below'};
function stats(id,f,t){let pl=0,done=0,came=0,tot=0;for(const k in C){const d=day(k.slice(1));if(d<f||d>t)continue;const c=C[k][id];if(!c||!c.tr||!workOf(id,d).all)continue;tot++;if(SH[c.tr]>0)came++;pl++;done+=SH[c.tr]}return{pl,dn:done,came,tot}}
function report(al){const m=ui.cday-wd(ui.cday);return [['This week',m,m+6],['The whole season',0,1e6]].map(([t,f,e])=>`<h2>${H(t)}</h2><table><tr><th>${H('Athlete')}</th><th class="n">${H('Came')}</th><th class="n">${H('Work done')}</th></tr>${al.map(([id,a])=>{const s=stats(id,f,e);return `<tr><td>${esc(a.name)}</td><td class="n">${s.came} ${H('of')} ${s.tot}</td><td class="n">${s.pl?Math.round(s.dn/s.pl*100)+'%':'-'}</td></tr>`}).join('')}</table>`).join('')+`<p class="sm">${H('Counted from the days you logged. Missed work is lost: nobody makes it up.')}</p>`}
const bestTable=(id,P)=>{const b=bests(id),a=A[id],g=a.goals||{},t=total(Object.fromEntries(P.evs.filter(e=>b[e]!==undefined).map(e=>[e,b[e]])),P.sex),low=P.evs.filter(e=>b[e]!==undefined&&pts(e,P.sex,b[e])!==null).sort((x,y)=>pts(x,P.sex,b[x])-pts(y,P.sex,b[y]));
  return `<table><tr><th>${H('Event')}</th><th class="n">${H('Best')}</th><th class="n">${H('Points')}</th></tr>${P.evs.map(e=>{const p=b[e]!==undefined?pts(e,P.sex,b[e]):null;return `<tr><td><b>${H(EN(e))}</b>${P.weak.includes(e)?` <small>${H('weak')}</small>`:''}</td><td class="n">${b[e]!==undefined?fm(e,b[e]):'-'}</td><td class="n">${p===null?'-':nf(p)}</td></tr>`}).join('')}</table>${t.n?`<p class="tot"><span class="big">${nf(t.s)}</span> ${H('points with all the bests together')}</p>`:''}${low.length>=3?`<p class="sm">${H('Fewest points now')}: <b>${low.slice(0,2).map(e=>H(EN(e))).join(', ')}</b>. ${H('That is where the next points are.')}</p>`:''}`};
function athPage(id){const a=A[id],P=planOf(id),f=P.find(today()),rs=Object.entries(R).filter(([,r])=>r.aid===id).sort((x,y)=>y[1].date.localeCompare(x[1].date)),s=stats(id,0,1e6),cs=Object.entries(C).filter(([,c])=>c[id]&&(advOf(c[id])||c[id].tr)).sort((x,y)=>y[0].localeCompare(x[0])).slice(0,10),od=order(P);if(!ui.w)ui.w=f?f.w:1;if(ui.w>P.weeks)ui.w=P.weeks||1;
  return `<button class="back" data-a="athclose">‹ ${H('Athletes')}</button><div class="row"><h1>${esc(a.name)}</h1><button class="btn g" data-a="athedit">${H('Change')}</button></div><p>${D.GR[a.g]}${a.age?`, ${esc(a.age)} ${H('years')}`:''} · ${esc(evName(P))} · ${H(PER[P.n-1])} · ${H(D.TYPES[P.type])} · ${dn(P.wd)}</p>
  ${s.tot?`<div class="kv"><div><span class="big">${s.came}</span><small>${H('days trained')}</small></div><div><span class="big">${Math.round(s.dn/s.pl*100)}%</span><small>${H('of the work done')}</small></div></div>`:''}
  ${P.bad?`<div class="warn">${H('Check the peak meets of this athlete.')}</div>`:''}${P.dead?'':`<div class="sheet">${graph(P)}${readout(P)}</div>${weekBlock(P)}`}
  <h2>${H('The events')}</h2>${bestTable(id,P)}<h2>${H('Results')}</h2><details data-k="nr"><summary>+ ${H('New result')}</summary><div>${resForm(id)}</div></details>${rs.map(([i,r])=>resRow(i,r)).join('')||`<p>${H('No results yet.')}</p>`}
  <h2>${H('Last days')}</h2>${cs.length?`<table>${cs.map(([k,c])=>{const q=c[id],v=advOf(q);return `<tr><td>${dt(day(k.slice(1)))}</td><td>${v?`<span class="adv ${v}">${H(AV[v])}</span>`:''}</td><td>${H(q.tr||'')}${q.seen?'<br><small>'+H(q.seen)+'</small>':''}${q.where?'<br><small>'+H(q.where)+' '+esc(q.p10||'')+'</small>':''}</td></tr>`}).join('')}</table>`:`<p>${H('Nothing logged yet.')}</p>`}${a.notes?`<h2>${H('Notes')}</h2><p>${esc(a.notes)}</p>`:''}`}
function athForm(id){const f=ui.af=ui.af||Object.assign({name:'',sex:0,age:'',g:S.g,evs:[],weak:[],n:'',type:'',wd:[],on:{},peaks:['','',''],notes:''},id!=='new'?JSON.parse(JSON.stringify(A[id])):{});
  const ch=(k,v,l)=>`<button class="chip ${String(f[k])===String(v)?'on':''}" data-a="af" data-k="${k}" data-v="${v}">${H(l)}</button>`,inp=(k,l,x='')=>`<label class="f">${H(l)}<input id="a_${k}" data-c="af" data-k="${k}" value="${esc(f[k])}" ${x}></label>`,ms=meetsL().filter(m=>m[3]),P=ui.fp=planFrom(Object.assign({},f,{age:num(f.age)||''}),+f.g);
  return `<button class="back" data-a="athclose">‹ ${H('Athletes')}</button><h1>${id==='new'?H('New athlete'):esc(f.name)}</h1>${inp('name','Name','autocomplete="off"')}<div class="two">${inp('age','Age','inputmode="numeric"')}</div><p><b>${H('Boy or girl')}</b></p><div class="chips">${SX.map((x,i)=>ch('sex',i,x)).join('')}</div><p><b>${H('Age group')}</b></p><div class="groups">${D.GR.map((x,i)=>ch('g',i,x)).join('')}</div><h3 style="margin-top:14px">${H('Events')}</h3>${evPick(P,!(f.evs&&f.evs.length))}
  <h3 style="margin-top:14px">${H('Days')}</h3>${dayPick(P,!!(f.wd&&f.wd.length))}<h3 style="margin-top:14px">${H('What do you have?')}</h3>${havePick(P)}<button class="btn full" data-a="athsave">${H('Save. Build the season')}</button>
  <details data-k="amore"><summary>${H('More, only if you need it')}</summary><div><p>${H('What you leave alone follows the group.')}</p><p><b>${H('How many peaks?')}</b></p><div class="chips">${PER.map((x,i)=>ch('n',i+1,x)).join('')}${ch('n','','As the group')}</div><p><b>${H('Plan type')}</b></p><div class="chips">${D.TYPES.map((x,i)=>ch('type',i,x)).join('')}${ch('type','','As the group')}</div>${[0,1,2].map(i=>`<label class="f">${H('Peak meet')} ${i+1}<select id="a_p${i}" data-c="apk" data-i="${i}"><option value="">${H('As the group')}</option>${ms.map(m=>`<option value="${esc(m[3])}"${f.peaks[i]===m[3]?' selected':''}>${dt(day(m[0]))} · ${esc(m[3])}</option>`).join('')}</select></label>`).join('')}${inp('notes','Notes')}<button class="btn full" data-a="athsave">${H('Save. Build the season')}</button></div></details>${id!=='new'?(ui.sure?`<div class="warn">${H('Remove this athlete? The results and the check-ins go with the name.')}</div><div class="row"><button class="btn r" data-a="athdel">${H('Yes, remove')}</button><button class="btn g" data-a="nosure">${H('No')}</button></div>`:`<button class="btn r full" data-a="sure">${H('Remove this athlete')}</button>`):''}`}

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
 ...(()=>{const ath=()=>ui.p==='athletes',P=()=>ath()?ui.fp:cur(),set=o=>{if(ath())Object.assign(ui.af,o);else for(const k in o)gset(k,o[k]);render(true)},
   evs=l=>{if(!l.length){toast(T('Keep at least one event.'));return}if(ath())set({evs:l});else set({evs:Object.assign({},grp(S.g).evs,{[P().sex]:l})})};return{
  evs(e){const s=D.SETS[+e.v];if(ath()&&e.v==='0'&&!(s&&setsOf(P().g,P().sex).includes(s)))set({evs:[],weak:[]});else evs(s[4].slice())},
  ev1(e){evs(tap(P().evs,e.v))},weak(e){const p=P(),l=tap(p.weak,e.v);if(l.length&&l.length===p.evs.filter(x=>'jt'.includes(EK(x))).length){toast(T('Leave at least one that is not weak.'));return}set({weak:l})},
  have(e){const h=Object.assign({},P().have);h[e.k]=!h[e.k];set({have:h})},space(e){set({have:Object.assign({},P().have,{space:+e.v})})},dd(e){ui.dd=ui.dd===+e.v?-1:+e.v;render(true)},
  wdn(e){const v=+e.v;set({wd:v?DD[v]:[],on:{}})},
  wd(e){const l=P().wd,v=+e.v,n=(l.includes(v)?l.filter(x=>x!==v):[...l,v]).sort((a,b)=>a-b);if(n.length<3){toast(T('Three days is the least. Put the new day on first.'));return}if(n.length>6){toast(T('Six days is the most. Rest one day.'));return}set({wd:n,on:{}})},
  onw(e){const p=P(),k=e.k,v=+e.v,l=p.week[k],n=(l.includes(v)?l.filter(x=>x!==v):[...l,v]).sort((a,b)=>a-b);if(!n.length){toast(T('Keep at least one day. Put the new day on first.'));return}if(k==='gym'&&n.length>p.gymMax){toast(`${T('Most gym days for this age')}: ${p.gymMax}. ${T('Take one off first.')}`);return}const o=Object.assign({},p.c.on,{[k]:n});set(ath()?{on:o,wd:p.wd}:{on:o})},
  onreset(){set({on:{}})}}})(),
 pclear(){ui.pc={};render(true)},
 done(){render(true);const c=$('#gcard');if(c)c.scrollIntoView()},
 big(){ui.big=!ui.big;render(true);if(ui.big&&$('#gs')){const s=$('#gs');s.scrollLeft=Math.max(0,(ui.w-4)*30)}},
 only(e){ui.only=ui.only===+e.v?-1:+e.v;render(true)},wk(e){ui.w=+e.v;ui.d=-1;render(true)},wkgo(e){ui.w=+e.v;ui.d=-1;render(true);$('#week').scrollIntoView()},
 toweek(){$('#week').scrollIntoView({behavior:'smooth'})},wkstep(e){const P=ui.p==='athletes'?planOf(ui.ath):cur();ui.w=Math.max(1,Math.min(P.weeks,ui.w+ +e.v));ui.d=-1;render(true)},wknow(){const P=ui.p==='athletes'?planOf(ui.ath):cur(),f=P.find(today());ui.w=f?f.w:1;ui.d=-1;render(true)},d(e){ui.d=+e.v;render(true)},
 ctab(e){ui.ctab=e.v;render(true)},cday(e){ui.cday+=+e.v;render(true)},ckopen(e){go('check');ui.ctab='before';ui.open.add('check:c'+e.v);render();const d=main.querySelector(`[data-k="c${e.v}"]`);if(d)d.scrollIntoView()},
 ck(e){const c=(C['d'+iso(ui.cday)]||{})[e.id]||{},o={[e.k]:String(c[e.k])===e.v?'':e.v};if(e.k==='pain'&&e.v==='No'){o.where='';o.p10=''}ck(e.id,o);render(true)},
 good(e){ck(e.id,{pain:'No',sleep:'Good',energy:'Normal',sore:'None',dec:'Train as planned',where:'',p10:''});ui.open.delete('check:c'+e.id);render(true)},
 allgood(){aList().forEach(([id])=>{if(!advOf((C['d'+iso(ui.cday)]||{})[id]))ck(id,{pain:'No',sleep:'Good',energy:'Normal',sore:'None',dec:'Train as planned'})});render(true);toast(T('Done. Change only who is not good.'))},
 alldid(){aList().forEach(([id])=>{if(workOf(id,ui.cday).all&&!((C['d'+iso(ui.cday)]||{})[id]||{}).tr)ck(id,{tr:'All of it'})});render(true);toast(T('Done. Change only who did less.'))},
 addath(){ui.p='athletes';ui.ath='new';ui.edit=true;ui.af=null;render()},athopen(e){ui.p='athletes';ui.ath=e.v;ui.edit=false;ui.af=null;ui.w=0;ui.d=-1;ui.only=-1;ui.rf=null;render()},athclose(){if(ui.edit&&ui.ath!=='new'){ui.edit=false;ui.af=null;render()}else{ui.ath='';ui.edit=false;ui.af=null;render()}},athedit(){ui.edit=true;ui.af=null;ui.sure=false;render()},
 af(e){ui.af[e.k]=e.v===''?'':+e.v;if(e.k==='g'||e.k==='sex'){ui.af.evs=[];ui.af.weak=[]}if(e.k==='g'){const a=num(ui.af.age);if(a&&!(e.v==='7'?a>=20:a>=[0,7,9,11,13,15,17][+e.v]&&a<=[6,8,10,12,14,16,19][+e.v]))ui.af.age=''}render(true)},
 athsave(){const f=ui.af;f.name=f.name.trim();if(!f.name){toast(T('Write the name first.'));return}f.age=num(f.age)||'';if(f.age)f.g=f.age>=20?7:f.age>=17?6:f.age>=15?5:f.age>=13?4:f.age>=11?3:f.age>=9?2:f.age>=7?1:0;const id=ui.ath==='new'?uid():ui.ath;A[id]=f;put('athletes',id,f);ui.ath=id;ui.edit=false;ui.af=null;ui.w=0;render();toast(T('Saved. The season is ready.'))},
 sure(){ui.sure=true;render(true)},nosure(){ui.sure=false;render(true)},athdel(){const id=ui.ath;drop('athletes',id);if(S.ath===id){S.ath='';saveS()}ui.ath='';ui.edit=false;ui.af=null;render();toast(T('Removed.'))},
 addres(){const f=ui.rf,P=planOf(f.aid),m={};for(const e of P.evs){const s=f.m[e];if(s===undefined||String(s).trim()==='')continue;const v=parseMark(e,s);if(v===null){toast(`${T('Check the mark')}: ${T(EN(e))}`);return}m[e]=v}if(!Object.keys(m).length){toast(T('Type at least one mark first.'));return}const b=bests(f.aid),nb=Object.keys(m).filter(e=>b[e]!==undefined&&better(e,m[e],b[e])).length,id=uid();R[id]={aid:f.aid,meet:f.meet,date:f.date,m,t:Date.now()};put('results',id,R[id]);ui.rf=Object.assign({},f,{m:{}});render(true);toast(nb?`${nb} ${T(nb===1?'new best!':'new bests!')}`:T('Saved.'))},
 delres(e){drop('results',e.v);render(true);toast(T('Removed.'))},
 addtest(){const a=$('#tA').value,v=num($('#tV').value);if(v===null){toast(T('Type the result first.'));return}const id=uid();X[id]={aid:a,test:+$('#tT').value,date:$('#tD').value||iso(today()),val:v,age:A[a].age};put('tests',id,X[id]);render(true);toast(T('Saved.'))},deltest(e){drop('tests',e.v);render(true)},
 mty(e){const m=JSON.parse(JSON.stringify(meetsL()));m[+e.i][2]=e.v;S.meets=m;saveS();render(true)},medit(e){ui.me=+e.v;render(true)},mdel(e){const m=JSON.parse(JSON.stringify(meetsL()));m.splice(+e.i,1);S.meets=m;ui.me=-1;saveS();render(true);toast(T('Removed.'))},
 addmeet(){const m=JSON.parse(JSON.stringify(meetsL())),d=iso(today());m.push([d,null,'Development','','','','']);S.meets=m;ui.me=m.length-1;ui.open.add('meets:m'+d.slice(0,7));saveS();render(true);$('#mn').scrollIntoView({block:'center'});$('#mn').focus()},
 lg(e){ui.lg=+e.v;render(true)},limreset(){S.lim={};saveS();render(true);toast(T('The first numbers are back.'))},
 copy(){const t=JSON.stringify(box);const ok=()=>toast(T('Copied.')),no=()=>{$('#dIn').value=t;$('#dIn').select();toast(T('Copy the text in the box.'))};try{navigator.clipboard.writeText(t).then(ok,no)}catch(e){no()}},
 paste(){try{const j=JSON.parse($('#dIn').value);if(!COL.some(c=>j[c]))throw 0;for(const c of COL)for(const id in j[c]||{}){box[c][id]=j[c][id];push(c,id)}saveLocal();sync();render();toast(T('Loaded.'))}catch(e){toast(T('That text is not a copy from this app.'))}}
};
const chg={
 path(e){S.ath=e.v;if(e.v)S.g=A[e.v].g;ui.w=0;ui.d=-1;saveS();render(true)},peak(e){const p=(grp(S.g).peaks||[]).slice();while(p.length<3)p.push('');p[+e.i]=e.v;gset('peaks',p);render(true)},start(e){if(e.v){gset('start',e.v);render(true)}},
 cdate(e){if(e.v){ui.cday=day(e.v);render(true)}},cnote(e){ck(e.id,{note:e.v})},cnote2(e){ck(e.id,{note2:e.v})},
 af(e){ui.af[e.k]=e.v;if(e.k==='age')render(true)},apk(e){ui.af.peaks[+e.i]=e.v},rf(e){ui.rf[e.k]=e.v;if(e.k==='aid'){ui.rf.m={};render(true)}},rm(e){ui.rf.m[e.k]=e.v;render(true)},pm(e){ui.pc[e.k]=e.v;render(true)},pset(e){ui.ps=+e.v;render(true)},rmeet(e){ui.rf.meet=e.v;const m=meetsL().find(m=>m[3]===e.v);ui.rf.date=m?m[0]:iso(today());render(true)},
 mset(e){const m=JSON.parse(JSON.stringify(meetsL()));if(e.k==='0'&&!e.v)return;m[+e.i][+e.k]=e.v||(e.k==='1'?null:'');S.meets=m;saveS();render(true)},
 lage(e){ui.lg=+e.v;render(true)},lim(e){const v=num(e.v),P=cur(),ac=ui.lg<0?P.ac:ui.lg;if(v===null||v<0){render(true);return}const t=JSON.parse(JSON.stringify(S.lim[e.k]||D[e.k]));if(e.k==='use')t[+e.i][ac]=Math.min(100,v)/100;else t[+e.i][P.sex][ac]=v;S.lim[e.k]=t;saveS();render(true);toast(T('Saved. The plan changed.'))},
};
const arg=el=>({v:el.dataset.v??el.value,k:el.dataset.k,i:el.dataset.i,id:el.dataset.id});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!act[b.dataset.a])return;const k=['a','k','v','id','i'].filter(x=>b.dataset[x]!==undefined).map(x=>`[data-${x}="${CSS.escape(b.dataset[x])}"]`).join(''),y=b.getBoundingClientRect().top,fix=!/^(wkgo|done|toweek|ckopen|addmeet|go|athopen|big|unijump|unifull)$/.test(b.dataset.a);
  act[b.dataset.a](arg(b));if(fix){const e2=main.querySelector(k);if(e2&&e2.getBoundingClientRect().height)scrollBy(0,e2.getBoundingClientRect().top-y)}});
document.addEventListener('change',e=>{const b=e.target.closest('[data-c]');if(b&&chg[b.dataset.c])chg[b.dataset.c]({v:b.value,k:b.dataset.k,i:b.dataset.i,id:b.dataset.id})});
document.addEventListener('input',e=>{const b=e.target.closest('[data-c="af"],[data-c="rf"],[data-c="rm"],[data-c="pm"]');if(b&&b.tagName==='INPUT'){const c=b.dataset.c,o=c==='af'?ui.af:c==='rm'?ui.rf.m:c==='pm'?ui.pc:ui.rf;if(o)o[b.dataset.k]=b.value}});
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;render(true)}});
addEventListener('hashchange',()=>{const p=location.hash.slice(1);if(pages[p]&&p!==ui.p)go(p)});
/* Universal interface: presentations only; all work comes from the existing plan. */
const uniKind='multi';
const uniBtn=(p,l)=>`<button class="btn g" data-a="go" data-v="${p}">${H(l)}</button>`;
const uniInitial=a=>esc(String(a.name||'').trim().split(/\s+/).slice(0,2).map(s=>s[0]||'').join('').toUpperCase());
const uniWeek=P=>{if(!ui.w||ui.w>P.weeks)ui.w=(P.find(today())||{}).w||1;return ui.w};
const uniStageChip=x=>x?`<span class="uni-stage" style="--stage:${SD[x.st]}">${H(SN[x.st])}</span>`:`<small>${H('Outside the season.')}</small>`;
const uniFold=(key,label,html)=>`<details id="uni-${key}" data-k="uni-${key}"><summary>${H(label)}</summary><div>${html}</div></details>`;
const uniKey=P=>`<div class="uni-stage-key">${SN.slice(1).map((s,i)=>{const n=P.w.filter(w=>w.st===i+1).length;return n?`<span style="--stage:${SD[i+1]}">${H(s)} · ${n} ${H('weeks')}</span>`:''}).join('')}</div>`;
function uniStageBox(P){
 const x=P.w[uniWeek(P)-1];if(!x)return '';
 const ws=P.w.filter(w=>w.m===x.m&&w.st===x.st),first=ws[0],last=ws[ws.length-1];
 const peaks=NM.map((n,i)=>{const a=ws.filter(w=>w.top&&w.top[i]).map(w=>w.w);return a.length?`<li>${H(n)}: ${H('Week')} ${a.join(', ')}</li>`:''}).join('');
 const purposes=['','Build the general base.','Develop event-specific work.','Prepare for competition.','Compete and maintain form.'];
 return `<section class="card uni-stagebox" style="--stage:${SD[x.st]}"><h3>${H(SN[x.st])} · ${H('Macro')} ${x.m+1}</h3><p>${H(purposes[x.st])}</p><p class="sm">${dt(first.mon)} – ${dty(last.mon+6)} · ${ws.length} ${H('weeks')}</p>${peaks?`<b>${H('Top weeks')}</b><ul>${peaks}</ul>`:`<p class="sm">${H('No top week in this stage.')}</p>`}</section>${uniKey(P)}`
}
const uniMetric=x=>uniKind==='throws'?x.actual.slice(0,5).reduce((a,b)=>a+b,0):uniKind==='jumps'?x.a[1]+x.a[2]+x.a[5]+x.a[8]:uniKind==='distance'?x.r.km:(x.actualG||x.g).reduce((a,b)=>a+b,0);
function uniBoard(P,roster=true){
 const row=(label,fn)=>`<tr><th class="name">${H(label)}</th>${P.w.map(fn).join('')}</tr>`;
 const max=Math.max(1,...P.w.map(uniMetric)),barLabel={throws:'All the throws',jumps:'All the foot touches',distance:'All the km',multi:'Relative load'}[uniKind];
 let meso=0,macro=-1;const extra=row('Phase',x=>`<td class="s${x.st}">${H(x.st===4?'Competition':'Preparation')}</td>`)+row('Mesocycle',x=>{if(x.m!==macro){macro=x.m;meso=0}if(x.pos===1)meso++;return `<td class="s${x.st}">${x.pos&&x.cl? (x.m+1)+'.'+(x.cn||meso)+' · '+x.pos+'/'+x.cl:'–'}</td>`})+row(barLabel,x=>`<td><div class="uni-loadbar" title="${esc(nf(uniMetric(x),1))}"><i style="height:${100*uniMetric(x)/max}%"></i></div></td>`);
 const athletes=roster?aList().map(([id,a])=>{const ap=planOf(id);return `<tr><th class="name"><button class="uni-link" data-a="athopen" data-v="${esc(id)}">${esc(a.name)}</button></th>${P.w.map(x=>{const f=ap.find(x.mon),aw=f&&ap.w[f.w-1];return aw?`<td class="s${aw.st}" title="${H(SN[aw.st])}">${aw.w}</td>`:'<td>–</td>'}).join('')}</tr>`}).join(''):'';
 return board(P).replace('</table>',extra+athletes+'</table>');
}
function uniWeekBlock(P){uniWeek(P);const x=P.w[ui.w-1];if(!x)return'';const base=legacyWeekBlock(P),at=base.indexOf('<div class="days">');
 if(at<0)return base;
 return base.slice(0,at)+`<div class="row uni-week-tools"><button class="btn g" data-a="unishare">${H('Share as a picture')}</button></div><div class="uni-days">${LD.map((l,d)=>{const o=P.at(x.w,d);return `<article class="card uni-day ${o.date===today()?'uni-now':''}"><h3>${H(l)} · ${dt(o.date)}</h3>${o.st===0&&o.train&&sumLine(o)?`<p class="sm">${esc(sumLine(o))}</p>`:''}${dayCard(P,o)}</article>`}).join('')}</div>`
}
const weekBlock=P=>{const h=uniWeekBlock(P),x=P.w[ui.w-1];return !x||!x.approaches?h:h.replace('<div class="uni-week-tools">',`<p class="sm"><b>${H('Approaches already included in technical attempts')}:</b> ${x.approaches}${x.approachOnly?' · '+x.approachOnly+' '+H('approach-only attempts'):''}</p><div class="uni-week-tools">`)};
const uniBasePlan=pages.plan;
pages.plan=()=>{let html=uniBasePlan(),P=cur();if(P.dead)return html;
 html=html.replace(/(<button class="chip" data-a="big"[^>]*>[^<]*<\/button>)/,'$1'+`<button class="chip" data-a="unifull">${H(ui.uniFull?'Exit full screen':'Full screen')}</button>`);
 const oldBoard=board(P),newBoard=uniBoard(P);
 html=html.replace(oldBoard,newBoard);
 const oldFold=`<details data-k="board"><summary>${H('The whole macrocycle, week by week')}</summary><div>${newBoard}</div></details>`;
 // Move the complete board above the daily plan, not hidden under the week.
 if(html.includes(oldFold)) html=html.replace(oldFold,'');
 else if(html.includes(newBoard))html=html.replace(newBoard,'');
 if(ui.uniFull)html=html.replace('class="sheet" id="gcard"','class="sheet uni-full" id="gcard"');
 const pos=html.indexOf('<div id="week"');
 if(pos>=0)html=html.slice(0,pos)+uniStageBox(P)+`<h2>${H('Macrocycle board')}</h2>`+newBoard+html.slice(pos);
 return html;
};
const uniBaseToday=pages.today;
pages.today=()=>{const P=cur();if(P.dead)return `<h1>${H('Today')}</h1><div class="warn">${H('Check the peak meets on Plan: a macro is too short, or the season is too long.')}</div>${uniBtn('plan','Plan')}`;const t=today(),f=P.find(t),x=f&&P.w[f.w-1],np=nextPeak(P,t),m=P.meets.filter(m=>m.f>=t).sort((a,b)=>a.f-b.f)[0],n=P.weeks;
 const card=m?`<button class="ath uni-nextmeet" data-a="go" data-v="meets"><span><small>${H('Next meet')}</small><b>${esc(m.nm)}</b><small>${dty(m.f)}</small></span><span>›</span></button>`:'';
 const pr=n&&x?`<div class="card"><div class="row"><b>${H('Season progress')}</b><small>${H('Week')} ${f.w} ${H('of')} ${n}</small></div><div class="uni-progress"><i style="width:${100*f.w/n}%"></i>${P.macros.map(M=>`<span style="left:${Math.min(100,Math.max(0,100*M.end/n))}%" title="${esc(M.peak?M.peak.nm:T('Natural peak of the plan'))}">★</span>`).join('')}</div>${uniStageChip(x)}${uniKey(P)}</div>`:'';
 let h=uniBaseToday();if(m&&(!np||m.nm!==np.nm))h=h.replace(`<p><b>${H('Next meet')}:</b> ${esc(m.nm)}, ${dt(m.f)}</p>`,'');
 const heading=`<h2>${H("Today's work")}</h2>`;
 return h.replace(heading,card+pr+`<div class="row uni-tools">${uniBtn('check','Check in')}${uniBtn('week','Week')}</div>`+heading)
};
const uniBaseAthletes=pages.athletes;
const uniMarks=(id,P)=>{
 const m={};const add=(k,label,v,lower,date,format)=>{if(!Number.isFinite(+v)||+v<=0)return;(m[k]||(m[k]={label,lower,format,values:[]})).values.push({v:+v,date})};
 for(const r of Object.values(R)){if(r.aid!==id)continue;
  if(uniKind==='throws')add(r.ev+'|'+r.imp,T(D.EV[r.ev-1])+' · '+T(r.imp||''),r.dist,false,r.date,v=>nf(v,2)+' m');
  if(uniKind==='jumps')add(r.ev,T(D.EV[r.ev-1]),r.dist,false,r.date,v=>nf(v,2)+' m');
  if(uniKind==='distance'&&BP.valid(+r.ds,+r.v))add(r.ds+'|'+(r.timing||'FAT'),r.ds+' m · '+T(r.timing||'FAT'),r.v,true,r.date,v=>ft(v));
  if(uniKind==='multi')for(const [e,v] of Object.entries(r.m||{}))if(validMark(e,v))add(e,T(EN(e)),v,isT(e),r.date,v=>fm(e,v));
 }
 return Object.values(m).map(a=>({...a,values:a.values.sort((a,b)=>a.date.localeCompare(b.date))}));
};
function uniProgress(m){
 if(!m.length)return `<p>${H('No results yet.')}</p>`;
 return m.map(a=>{const v=a.values,lo=Math.min(...v.map(r=>r.v)),hi=Math.max(...v.map(r=>r.v)),range=hi-lo||1,
 pts=v.map((r,i)=>[v.length===1?180:16+i*328/(v.length-1),hi===lo?60:104-(a.lower?hi-r.v:r.v-lo)/range*88]);
 return `<div class="card"><b>${esc(a.label)}</b><p class="sm">${H(a.lower?'Lower time is better.':'Higher mark is better.')}</p><svg class="uni-plot" role="img" aria-label="${esc(a.label)}" viewBox="0 0 360 120"><path d="M16 104H344" stroke="currentColor" opacity=".25"/><polyline fill="none" stroke="#397bc9" stroke-width="3" points="${pts.map(p=>p.join(',')).join(' ')}"/>${pts.map(([x,y],i)=>`<circle cx="${x}" cy="${y}" r="4" fill="#397bc9"><title>${esc(v[i].date+' '+a.format(v[i].v))}</title></circle>`).join('')}</svg><div class="row"><small>${esc(v[0].date)} · ${esc(a.format(v[0].v))}</small><small>${esc(v[v.length-1].date)} · ${esc(a.format(v[v.length-1].v))}</small></div><p><b>${H('best')}:</b> ${esc(a.format(a.lower?lo:hi))}</p></div>`
 }).join('')
}
function uniAth(id){
 const a=A[id],P=planOf(id);if(P.dead)return `<button class="back" data-a="athclose">‹ ${H('Athletes')}</button><h1>${esc(a.name)}</h1><div class="warn">${H('Check the peak meets of this athlete.')}</div><button class="btn full" data-a="athedit">${H('Change')}</button>`;const f=P.find(today()),np=nextPeak(P,today()),marks=uniMarks(id,P),rs=Object.entries(R).filter(([,r])=>r.aid===id).sort((x,y)=>y[1].date.localeCompare(x[1].date)),cs=Object.entries(C).filter(([,c])=>c[id]).sort((x,y)=>y[0].localeCompare(x[0])),s=stats(id,0,1e6);
 uniWeek(P);
 const marksText=uniKind==='distance'?[400,800,1500,3000,5000].map(d=>{const v=bestT(id,d);return v?`<span>${d} m · ${ft(v)}</span>`:''}).join(''):marks.map(a=>`<span>${esc(a.label)} · ${esc(a.format((a.lower?Math.min:Math.max)(...a.values.map(r=>r.v))))}</span>`).join('');
 const tests=Object.values(X).filter(t=>t.aid===id).sort((a,b)=>b.date.localeCompare(a.date)).map(t=>`<p><b>${H(D.TN[t.test])}</b> · ${esc(t.val)} · ${esc(t.date)}</p>`).join('');
 const journal=cs.filter(([,c])=>c[id].tr||c[id].seen||c[id].dec||c[id].note).map(([k,c])=>{const q=c[id];return `<p><b>${dt(day(k.slice(1)))}</b> · ${H(q.tr||'')} ${H(q.dec||'')} ${H(q.seen||'')} ${esc(q.note||'')}</p>`}).join('');
 const ready=cs.filter(([,c])=>advOf(c[id])).map(([k,c])=>{const q=c[id],v=advOf(q);return `<p><b>${dt(day(k.slice(1)))}</b> · <span class="adv ${v}">${H(AV[v])}</span> ${H(q.sleep||'')} · ${H(q.energy||'')} · ${H(q.sore||'')} ${H(q.where||'')} ${esc(q.p10||'')}</p>`}).join('');
 const noLog=`<p>${H('Nothing logged yet.')}</p>`,noRes=`<p>${H('No results yet.')}</p>`;
 const peaks=P.macros.map(M=>`<p><b>${H('Macro')} ${M.m+1}</b> · ${M.peak?esc(M.peak.nm)+' · '+dty(M.peak.d):H('Natural peak of the plan')+' · '+dty(P.start+M.end*7-2)}</p>`).join('');
 const meetList=P.meets.map(m=>`<p><b>${esc(m.nm)}</b> · ${dty(m.f)}</p>`).join('');
 const sections=[
 ['week',"This week's training",P.dead?'':weekBlock(P)],
 ['limits','Limits',`<button class="btn g full" data-a="unilimits" data-v="${esc(id)}">${H('Limits')} · ${D.GR[a.g]}</button>`],
 ['edit','Change event / PBs / meets',`<button class="btn full" data-a="athedit">${H('Change')}</button>`+(uniKind==='distance'&&P.g>2?`<button class="btn g full" data-a="apace" data-v="${esc(id)}">${H('The paces of this athlete')}</button>`:'')],
 ['season','Season and peaks',P.dead?'':`<div class="sheet ${ui.uniFull?'uni-full':''}" id="gcard"><div class="row"><button class="chip" data-a="big">${H(ui.big?'Fit the screen':'Bigger')}</button><button class="chip" data-a="unifull">${H(ui.uniFull?'Exit full screen':'Full screen')}</button></div>${graph(P)}${readout(P)}</div>${uniStageBox(P)}${peaks}`],
 ['weeks','All the weeks',P.dead?'':uniBoard(P,false)],
 ['load','Load each week',P.dead?'':totals(P,grp(a.g),false)],
 ['journal','Journal',(a.notes?`<p>${esc(a.notes)}</p>`:'')+(journal||noLog)],
 ['ready','Readiness',ready||noLog],
 ['progress','Progress',uniProgress(marks)],
 ['tests','Tests and results',uniBtn('tests','Tests')+tests+`<details data-k="nr"><summary>+ ${H('New result')}</summary><div>${resForm(id)}</div></details>`+(rs.map(([i,r])=>resRow(i,r)).join('')||noRes)],
 ['done','Planned against done',`<div class="kv"><div><span class="big">${nf(s.dn,1)} / ${nf(s.pl,1)}</span><small>${H({throws:'Throws',jumps:'Foot touches',distance:'km',multi:'Sessions'}[uniKind])}</small></div><div><span class="big">${s.came} / ${s.tot}</span><small>${H('days trained')}</small></div></div><p class="sm">${H('Counted from the days you logged. Missed work is lost: nobody makes it up.')}</p>`],
 ['pb','PBs and targets',uniKind==='multi'?bestTable(id,P):`<div class="uni-pbs">${marksText||noRes}</div>${a.goal?`<p>${H('goal')}: ${esc(a.goal)}</p>`:''}`],
 ['meets','Meets',meetList||`<p>${H('No meets')}</p>`]
 ];
 return `<button class="back" data-a="athclose">‹ ${H('Athletes')}</button><div class="uni-athhero" style="--stage:${f?SD[P.w[f.w-1].st]:'#1f4f99'}"><div class="row"><div class="uni-avatar">${uniInitial(a)}</div><div class="uni-athname"><h1>${esc(a.name)}</h1><p>${D.GR[a.g]}${a.age?', '+esc(a.age)+' '+H('years'):''} · ${esc(evName(P))}</p></div></div><div class="uni-pbs">${marksText}</div>${np?`<p>★ ${H('To the next peak')}: ${esc(np.nm)} · ${dty(np.d)}</p>`:''}</div>${P.bad?`<div class="warn">${H('Check the peak meets of this athlete.')}</div>`:''}<div class="chips uni-jump">${sections.map(([k,l])=>`<button class="chip" data-a="unijump" data-v="${k}">${H(l)}</button>`).join('')}</div>${sections.map(([k,l,h])=>uniFold(k,l,h)).join('')}`
}
pages.athletes=()=>{if(ui.ath==='new'||ui.edit)return uniBaseAthletes();if(ui.ath&&A[ui.ath])return uniAth(ui.ath);const al=aList();if(!al.length)return uniBaseAthletes();
 return `<div class="row"><h1>${H('Athletes')}</h1><button class="btn" data-a="addath">+ ${H('Add')}</button></div>${al.map(([id,a])=>{const P=planOf(id),f=P.find(today());return `<button class="ath uni-roster" data-a="athopen" data-v="${esc(id)}"><span class="uni-avatar">${uniInitial(a)}</span><span><b>${esc(a.name)}</b><small>${D.GR[a.g]}${a.age?', '+esc(a.age)+' '+H('years'):''} · ${esc(evName(P))}</small></span>${uniStageChip(f&&P.w[f.w-1])}</button>`}).join('')}`
};
pages.week=()=>{const P=cur();return `<h1>${H('Week')}</h1><div class="groups">${D.GR.map((g,i)=>`<button class="chip ${P.g===i&&!S.ath?'on':''}" data-a="grp" data-v="${i}">${g}</button>`).join('')}</div>${aList().length?`<label class="f">${H('Or one athlete')}<select data-c="path"><option value="">${H('The whole group')}</option>${aList().map(([id,a])=>`<option value="${esc(id)}" ${id===S.ath?'selected':''}>${esc(a.name)}</option>`).join('')}</select></label>`:''}${P.dead?`<p>${H('Outside the season.')}</p>`:weekBlock(P)}`};
const uniMore=pages.more;
pages.more=()=>uniMore().replace(`<h1>${H('More')}</h1>`,`<h1>${H('More')}</h1><div class="row uni-tools">${uniBtn('check','Check in')}${uniBtn('week','Week')}${uniBtn('watch','Stopwatch')}${uniBtn('rest','Rest countdown')}</div>`);
NAV.splice(2,1,['meets','Meets']);ic.meets='<path d="M5 3h14v5c0 5-3 7-7 7S5 13 5 8V3zM5 5H2v3c0 3 2 4 4 4m13-7h3v3c0 3-2 4-4 4M12 15v5m-5 1h10"/>';
const uniGo=act.go;act.go=e=>{ui.uniFull=false;uniGo(e)};
act.unijump=e=>{const d=$('#uni-'+e.v);if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}};
act.unilimits=e=>{const a=A[e.v],p=planOf(e.v);go('limits');ui.lg=uniKind==='distance'?p.g:p.ac;render(true)};
act.unifull=()=>{const el=$('#gcard');if(!el)return;ui.uniFull=!ui.uniFull;render(true)};
const oldWkgo=act.wkgo;act.wkgo=e=>{ui.uniFull=false;if(ui.p==='athletes')ui.open.add('athletes'+ui.ath+':uni-week');oldWkgo(e)};
const oldToweek=act.toweek;act.toweek=()=>{if(ui.uniFull){ui.uniFull=false;render(true)}if(ui.p==='athletes'){const el=$('#uni-week');if(el)el.open=true}oldToweek()};
const uniClocks={watch:{elapsed:0,start:0,run:false},rest:{elapsed:0,start:0,run:false,duration:60}};
const uniTime=k=>{const c=uniClocks[k],v=c.elapsed+(c.run?Math.max(0,Date.now()-c.start):0);return k==='rest'?Math.max(0,c.duration*1000-v):v};
const uniFmt=ms=>{const s=Math.floor(ms/1000);return String(Math.floor(s/60)).padStart(2,'0')+':'+String(s%60).padStart(2,'0')};
function uniTimer(k){const c=uniClocks[k];return `<h1>${H(k==='rest'?'Rest countdown':'Stopwatch')}</h1><div class="card uni-timer"><output id="uni-clock">${uniFmt(uniTime(k))}</output>${k==='rest'?`<label class="f">${H('Seconds')}<input id="uni-seconds" type="number" min="1" max="7200" value="${c.duration}" data-c="uniduration" ${c.run?'disabled':''}></label>`:''}<div class="row"><button class="btn" data-a="uniclok" data-v="${k}">${H(c.run?'Pause':'Start')}</button><button class="btn g" data-a="unireset" data-v="${k}">${H('Reset')}</button></div><p id="uni-clock-end" aria-live="polite">${k==='rest'&&!uniTime(k)?H('Rest complete'):''}</p></div>`}
pages.watch=()=>uniTimer('watch');pages.rest=()=>uniTimer('rest');
act.uniclok=e=>{const c=uniClocks[e.v];if(c.run){c.elapsed+=Date.now()-c.start;c.run=false}else{if(!uniTime(e.v)&&e.v==='rest')c.elapsed=0;c.start=Date.now();c.run=true}render(true)};
act.unireset=e=>{const c=uniClocks[e.v];c.elapsed=0;c.run=false;render(true)};
chg.uniduration=e=>{const v=Number(e.v);if(Number.isFinite(v)&&v>=1&&v<=7200){uniClocks.rest.duration=Math.round(v);uniClocks.rest.elapsed=0}render(true)};
if(typeof setInterval==='function')setInterval(()=>{const c=uniClocks.rest;if(c.run&&!uniTime('rest')){c.run=false;c.elapsed=c.duration*1000;if(ui.p==='rest')render(true)}if(ui.p==='watch'||ui.p==='rest'){const e=$('#uni-clock');if(e)e.textContent=uniFmt(uniTime(ui.p))}},200);
act.unishare=()=>{try{
 const P=ui.p==='athletes'&&A[ui.ath]?planOf(ui.ath):cur(),x=P.w[ui.w-1];if(!x)return;
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),lines=[];
 const wrap=(s,font)=>{ctx.font=font;let l='';for(const w of String(s).split(/\s+/)){if(ctx.measureText(l+' '+w).width>930&&l){lines.push([l,font]);l=w}else l+=(l?' ':'')+w}if(l)lines.push([l,font])};
 wrap(T('Week')+' '+x.w+' · '+dty(x.mon)+' – '+dty(x.mon+6),'bold 32px sans-serif');wrap(evName(P)+' · '+D.GR[P.g],'26px sans-serif');
 for(let d=0;d<7;d++){const o=P.at(x.w,d),html=dayCard(P,o),doc=document.createElement('div');doc.innerHTML=html.replace(/<\/(div|p|li|small|h[1-6])>/g,'</$1>\n').replace(/<br\s*\/?\s*>/g,'\n');lines.push(['','24px sans-serif']);wrap(T(LD[d])+' · '+dt(o.date),'bold 28px sans-serif');for(const line of doc.textContent.split('\n').map(s=>s.trim()).filter(Boolean))wrap(line,'24px sans-serif')}
 canvas.width=1000;canvas.height=lines.length*37+70;ctx.fillStyle='#07152e';ctx.fillRect(0,0,canvas.width,canvas.height);ctx.fillStyle='#fcd116';ctx.fillRect(0,0,1000,9);lines.forEach(([s,font],i)=>{ctx.font=font;ctx.fillStyle=font.startsWith('bold')?'#fcd116':'#eef2f8';ctx.fillText(s,35,50+i*37)});
 canvas.toBlob(async blob=>{if(!blob)return;const file=new File([blob],'training-week-'+x.w+'.png',{type:'image/png'});try{if(navigator.canShare&&navigator.canShare({files:[file]})){await navigator.share({files:[file]});return}}catch(e){if(e.name==='AbortError')return}const url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=file.name;a.click();setTimeout(()=>URL.revokeObjectURL(url),10000)},'image/png')
 }catch(e){toast(T('Picture could not be created.'))}};

loadLocal();sync();const h0=location.hash.slice(1);if(pages[h0])ui.p=h0;render();connect();
window.__app={ui,go,render,get S(){return S},get A(){return A},planOf,cur,items};
}