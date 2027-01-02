// Biomechanics Throws App. data.js = numbers and words, engine.js = the plan, this file = the pages.
{
D.CO=D.CO.map(c=>c[0]==='#'?c:'#'+c);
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
const COL=['set','athletes','checks','results','tests'], KEY='but_v1';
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
const AGES=['up to 6','7 to 8','9 to 10','11 to 12','13 to 14','15 to 16','17 to 19','20 and up'], PER=['Single','Double','Triple'], SX=['Boys / Men','Girls / Women'];
const grp=g=>Object.assign({},D.DEF[g],{ev:1,ev2:0,sex:0,start:'2026-09-07',meetsIn:true,tot:{}},S.groups[g]||{});
// the events: main first. Nothing picked = the usual for the plan type: all four up to Event Group, one event after
const evsOf=(o,type)=>{if(type===0)return[1,2,3,4];if(o.evs&&o.evs.length)return o.evs;if(type===1||!o.ev)return[1,2,3,4];if(type===2){const b=+o.ev2||[2,1,1,2][o.ev-1];return[+o.ev,b,...[1,2,3,4].filter(x=>x!==+o.ev&&x!==b)]}return[+o.ev]};
const tap=(l,v)=>l.includes(v)?l.filter(x=>x!==v):[...l,v];
const meetsL=()=>(S.meets||D.MEETS);
const gi=x=>D.GR.indexOf(x);
let cache={};
const settings=()=>{const o={};for(const k of ['lim','tim','use'])if(S.lim[k])o[k]=S.lim[k];return o};
function planOf(id,g){ // id = athlete or '' for the group g
  const a=id?A[id]:null; g=a?a.g:g; const k=(id||'g')+g; return cache[k]||(cache[k]=planFrom(a,g))}
function planFrom(a,g){ // a = an athlete (saved, or still on the form)
  const q=grp(g), ac=a&&a.age>=12&&a.age<=17?a.age-9:D.AG.indexOf(D.agOf[g]);
  const ms=meetsL().map(m=>({f:day(m[0]),t:day(m[1]||m[0]),ty:m[2],nm:m[3],ve:m[4],a:m[5]?gi(m[5]):0,b:m[6]?gi(m[6]):7}));
  const pv=(n,d)=>a&&a[n]!==undefined&&a[n]!==''&&a[n]!==null?a[n]:d;
  const cfg={g,ac,type:+pv('type',q.type),n:+pv('n',q.n),days:+pv('days',q.days),start:day(q.start),ev:+pv('ev',q.ev),ev2:+pv('ev2',q.ev2)||0,sex:+pv('sex',q.sex),peaks:(a&&a.peaks&&a.peaks.some(x=>x)?a.peaks:q.peaks)||[],meetsIn:q.meetsIn,tech:a&&+a.tech||0,tot:a?null:q.tot,meets:ms,hol:S.hol||[day('2026-12-21')],set:settings()};
  const ad=a&&(a.wd&&a.wd.length||+a.days);cfg.wd=ad?(a.wd&&a.wd.length?a.wd:DD[+a.days]):q.wd&&q.wd.length?q.wd:DD[+q.days];cfg.days=cfg.wd.length;cfg.on=Object.assign({},q.on,a&&a.on);cfg.evd=a&&a.evd&&Object.keys(a.evd).length?a.evd:q.evd||{};
  cfg.evs=evsOf(a&&(a.evs&&a.evs.length||+a.ev)?a:q,cfg.type);
  const P=make(D,cfg); P.evs=cfg.evs; P.cfg=cfg; P.name=a?a.name:D.GR[g]; return P}
const cur=()=>planOf(S.ath&&A[S.ath]?S.ath:'',S.g);
const evName=P=>P.evs.length<4?P.evs.map(e=>T(D.EV[e-1])).join(' + '):P.ev?`${T(D.EV[P.ev-1])} ${T('and the other three')}`:T('All four throws');
const who=P=>(S.ath&&A[S.ath]?esc(A[S.ath].name)+' · ':'')+`${D.GR[P.g]} · ${esc(evName(P))} · ${H(SX[P.sex])}`;

/* ---------- the session in words ---------- */
const NM=['Light throws','Normal throws','Heavy throws','Special throws','General throws','Jumps','Short runs','Longer runs','Easy running'];
const MK=['sq','ci','x','tr','di','sq0','ci0','tr0','di0'];
const COLR={drills:'#1F3A93',warm:'#607D8B',gym:'#6D4C41',circ:'#8D6E63',flex:'#00796B'};
const wt=(P,ev,k)=>D.WT[P.g*2+P.sex][(ev-1)*3+k];
const imp=(P,ev)=>{const n=wt(P,ev,1);return n==='-'?wt(P,ev,0):n};
function items(P,o){ const x=o.x,L=[],ac=P.ac,es=S.lang==='es',e=o.ev,kid=P.kid; if(o.st!==0||!o.train)return L;
  const add=(k,n,t,c,l)=>L.push({k,n,t,c,l}), ab=(o.d%2===0)?1:2;
  add('warm','Warm-up',ac<=2?T('Chasing game, joint mobility, 2 x 20 m skips'):T('800 m easy jog, joint mobility')+`, ABC ${ab}`,COLR.warm);
  if(o.s1)kid?add('drills','Skill of the day',T(D.SK[o.kn]),COLR.drills):o.evs.forEach(e=>add('drills',T('Drills')+': '+T(D.EV[e-1]),T(D.DR[e-1][x.step-1]),COLR.drills));
  if(o.ra)add('sprint','Short runs',`${o.ra} x ${o.rl} m${o.rb?` + ${o.rb} x 50 m`:''} (${o.sum[6]} m), ${T(x.st>=3?'fast, from standing or 3-point start':'smooth and fast, standing start')}`,D.CO[6]);
  const part=[.7,.7,.5,.5,.4,.25][x.step-1];
  o.by.forEach(({ev:e,...by})=>[['normal',1],['heavy',2],['light',0]].forEach(([k,i])=>{const v=by[k];if(!v)return;
    if(kid){add(k,'Throwing game',`${v} ${T('throws with')} ${T(wt(P,e,0))}. ${T(D.KID[o.kn])}. ${T('Use both hands')}`,D.CO[i]);return}
    const s=ENG.R0(v*part/2)*2;add(k,o.by.length>1?T(D.EV[e-1])+': '+T(NM[i]):NM[i],`${v} ${T('throws with')} ${T(wt(P,e,i))}: ${s} ${T('standing or part')}, ${v-s} ${T('full')}`,D.CO[i])}));
  const three=(n,a,u)=>`${n*3} ${T(u)}. ${T('3 exercises')}, ${n} ${T('each')}:`;
  if(o.spec)add('spec',P.evs.length>1&&!kid?T('Special throws')+': '+T(D.EV[o.sev-1]):'Special throws',three(o.spec,0,'throws'),D.CO[3],D.SP[o.sev-1][(x.cn+x.left)%3]);
  if(o.jump){const jl=D.JU[ac<=2?0:ac<=6?1:2];add('jump','Jumps',three(o.jump,0,'contacts'),D.CO[5],jl[(o.w+o.s4)%(ac<=2?2:3)])}
  if(o.gen)add('gen','General throws',`${o.gen*6} ${T('throws with')} ${T(D.MB[P.g][P.sex])}. ${T('6 different throws')}, ${o.gen} ${T('each')}:`,D.CO[4],D.GEN);
  if(o.gym)add('gym','Gym',`${T('6 exercises')}, ${T(D.gym[x.gy-1][P.band*2-2])}:`,COLR.gym,(P.band===1?D.GYL:D.GY[(P.ev||e)-1][(o.s8+1)%2]).split(', '));
  if(o.circ)add('circ',!P.band?'Strength games':'Circuit',!P.band?T('10 minutes: bear walk, crab walk, wheelbarrow, tug of war, climbing'):`${T('Circuit')} ${o.s9===1?'A':'B'}: ${T('10 exercises, 10 reps each')}, ${o.circ} ${T(o.circ===1?'round':'rounds')}`,COLR.circ,null);
  if(o.long)add('long','Longer runs',`${o.long} x ${o.ll} m (${o.sum[7]} m), ${T(ac<=4||x.st<=2?'easy-fast, about 70-75%':'about 85%')}. ${T('On a track or round the edge of the field')}`,D.CO[7]);
  if(o.cont)add('cont',ac<=2?'Running games':'Easy running',ac<=2?`${T('about')} ${nf(o.cont,1)} km`:`${nf(o.cont,1)} km, ${T('can talk while running')}`,D.CO[8]);
  add('flex','Stretch',T(kid?'5 minutes easy stretch':'Opposite twists, 5 each side, then 15 minutes stretch'),COLR.flex);
  return L}
function notes(P,o){if(o.st||!o.train)return'';const h=[],r=[];
  if(P.kid)h.push('Short turns, no long lines. Everybody throws on the same call and collects on the same call.');
  else{const t=o.light+o.normal+o.heavy;
    if(o.heavy&&P.g===4)h.push('Heavy implements only for athletes aged 14 or older. Set the exact age for each athlete.');
    if(t)h.push(o.heavy?'Throws: normal first, then heavy, and finish with the light one, fast. Stop when the technique goes.':'Throws: normal first, then the light one, fast. Stop when the technique goes.');
    if(o.spec)h.push('Special throws: same movement as the event, fast.');if(o.gen)h.push('General throws: legs first, then the arms, throw far.');if(o.jump)h.push('Jumps: land soft and quiet.');
    if(t)r.push('Throws: 1-2 min between throws, 4-5 min after every 6.');if(o.spec||o.gen)r.push('Med ball and special: 1-2 min after every 10.');if(o.jump)r.push('Jumps: 1-2 min between sets.');if(o.ra)r.push('Sprints: 1 min for every 10 m.');if(o.long)r.push('Runs: walk back, 3-5 min.');if(o.gym)r.push('Gym: 2-3 min between sets.');if(o.circ)r.push('Circuit: 30-60 s between exercises.')}
  const ul=a=>`<ul>${a.map(s=>`<li>${H(s)}</li>`).join('')}</ul>`;
  return `<details data-k="how"><summary>${H('How to do it, and the rest')}</summary><div><b>${H('How')}</b>${ul(h)}${r.length?`<b>${H('Rest')}</b>${ul(r)}`:''}</div></details>`}
const dayCard=(P,o)=>{ if(!o||o.off)return `<p>${H('Outside the season.')}</p>`;
  if(o.st===1)return `<div class="cmp">${H('Competition')}: ${esc(o.meet.nm)}</div><p>${H('See Meet day in More for the plan of the day.')}</p>`;
  if(o.st===2)return `<div class="eve">${H('Day before the meet: rest, or warm-up and 4-6 easy throws.')}</div>`;
  if(!o.train)return `<p>${H('Rest day.')}</p>`;
  return items(P,o).map(i=>`<div class="it" style="--c:${i.c}"><small>${H(i.n)}</small><div>${esc(i.t)}${i.l?`<ul>${i.l.map(s=>`<li>${H(s)}</li>`).join('')}</ul>`:''}</div></div>`).join('')+notes(P,o)};
const sumLine=o=>{const t=o.light+o.normal+o.heavy,b=[];if(t)b.push(`${t} ${T('technical')}`);if(o.spec)b.push(`${o.spec*3} ${T('special')}`);if(o.gen)b.push(`${o.gen*6} ${T('general')}`);return b.join(' · ')};

/* ---------- the season graph: every line shows, never one under another ---------- */
const mark=(k,x,y,c,r=4.2)=>({sq:`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" fill="${c}"/>`,sq0:`<rect x="${x-r}" y="${y-r}" width="${2*r}" height="${2*r}" fill="#fff" stroke="${c}" stroke-width="2"/>`,ci:`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}"/>`,ci0:`<circle cx="${x}" cy="${y}" r="${r}" fill="#fff" stroke="${c}" stroke-width="2"/>`,tr:`<path d="M${x} ${y-r-1}l${r+1} ${2*r}h${-2*r-2}z" fill="${c}"/>`,tr0:`<path d="M${x} ${y-r-1}l${r+1} ${2*r}h${-2*r-2}z" fill="#fff" stroke="${c}" stroke-width="2"/>`,di:`<path d="M${x} ${y-r-1}l${r+1} ${r+1}l${-r-1} ${r+1}l${-r-1} ${-r-1}z" fill="${c}"/>`,di0:`<path d="M${x} ${y-r-1}l${r+1} ${r+1}l${-r-1} ${r+1}l${-r-1} ${-r-1}z" fill="#fff" stroke="${c}" stroke-width="2"/>`,x:`<path d="M${x-r} ${y-r}l${2*r} ${2*r}m0 ${-2*r}l${-2*r} ${2*r}" stroke="${c}" stroke-width="2.6" fill="none"/>`})[k];
const SC=['','#C6E0B4','#BDD7EE','#F8CBAD','#D9C3E9'], SD=['','#548235','#2E75B6','#C55A11','#7030A0'], SN=['','General','Specific','Pre-competition','Competition'];
/* Sprint-style season chart: display only; all quantities come from existing plans. */
const ssES={'Season graph, full screen':'Gráfico de temporada, pantalla completa','Full screen':'Pantalla completa','Close':'Cerrar','Each line is a percentage of its own highest scheduled week.':'Cada línea es un porcentaje de su propia semana de mayor carga programada.','Tap a week or stage to open the full graph. Tap a line name to isolate it.':'Pulsa una semana o etapa para abrir el gráfico completo. Pulsa el nombre de una línea para aislarla.','Grey bars':'Barras grises','Jump contacts and completed jumps':'Contactos y saltos completos','Counted running (km)':'Carrera contabilizada (km)','Top weeks here':'Semanas máximas aquí','Week':'Semana','of':'de','weeks':'semanas','Open week':'Abrir semana','training':'entrenamiento','All lines':'Todas las líneas','Progress graph, full screen':'Gráfico de progreso, pantalla completa','No scheduled load':'Sin carga programada','Peak':'Pico','Main meet':'Competición principal','Development meet':'Competición de desarrollo','General':'General','Specific':'Específica','Special':'Especial','Pre-competition':'Precompetición','Competition':'Competición','minutes':'minutos','throws':'lanzamientos','contacts':'contactos','approaches':'carreras de aproximación','jumps':'saltos','drills':'ejercicios','This week':'Esta semana'};
Object.assign(ssES,{"General preparation": "Preparación general", "Specific preparation": "Preparación específica", "Pre-competition": "Precompetición", "Main competition": "Competición principal", "Preparatory": "Preparatoria", "Competitive": "Competitiva", "Phase": "Fase", "Stage": "Etapa", "Mesocycle": "Mesociclo", "Load": "Carga", "Meets": "Competiciones", "Macrocycle board": "Plan del macrociclo", "Weekly load numbers": "Cargas numéricas por semana", "Bar height": "Altura de la barra", "Natural peak of the plan": "Pico natural del plan", "Outside the season.": "Fuera de la temporada.", "Open plan": "Abrir plan", "Today's session": "Sesión de hoy", "Open the week": "Abrir semana", "No check": "Sin control", "Watch": "Vigilar", "Hold": "Parar", "Ready": "Listo", "Graph": "Gráfico", "This week": "Esta semana", "Season": "Temporada", "PBs": "Marcas personales", "Next peak": "Próximo pico", "All the throws": "Todos los lanzamientos", "All the km": "Todos los km", "Macro": "Macro", "All athletes": "Todos los atletas", "Week": "Semana", "Loading": "Cargando", "Main meet": "Competición principal", "Development meet": "Competición de desarrollo"});
const ssT=s=>S.lang==='es'&&ssES[s]?esc(ssES[s]):H(s);
const ssColors=()=>uniKind==='multi'?CO:D.CO;
const ssRow=x=>uniKind==='throws'?x.actual:uniKind==='distance'?x.r.t:x.a;
const ssBarName=()=>({throws:'All the throws',jumps:'Jump contacts and completed jumps',distance:'All the km',multi:'Counted running (km)'})[uniKind];
const ssAmount=(i,v)=>{if(uniKind==='multi')return amt(i,v);if(uniKind==='distance')return nf(v,2)+' '+H(D.U[i]);if(uniKind==='throws')return nf(v,2)+' '+(i<5?ssT('throws'):i===5?ssT('contacts'):i===8?'km':'m');return nf(v,2)+' '+ssT(['minutes','contacts','contacts','m','approaches','jumps','km','drills','jumps'][i])};
const ssTitle=P=>{const a=ui.p==='athletes'&&A[ui.ath]?A[ui.ath]:S.ath&&A[S.ath]?A[S.ath]:null;return (a?esc(a.name)+' · ':'')+D.GR[P.g]+' · '+esc(evName(P))};
function ssData(P){const rows=P.w.map(x=>NM.map((_,i)=>Math.max(0,Number(ssRow(x)[i])||0))),max=NM.map((_,i)=>Math.max(0,...rows.map(r=>r[i]))),spans=[];
 P.w.forEach((x,i)=>{const b=spans[spans.length-1];if(b&&b.m===x.m&&b.k===x.st)b.n++;else spans.push({m:x.m,k:x.st,s:i,n:1})});
 const tops=[];P.macros.forEach(M=>max.forEach((v,i)=>{if(!v)return;let j=-1,q=0;for(let k=M.start-1;k<M.end;k++){if(rows[k]&&rows[k][i]>q){j=k;q=rows[k][i]}}if(j>=0)tops.push({i,j})}));
 return {P,rows,max,spans,tops,bars:P.w.map(uniMetric),shown:max.flatMap((v,i)=>v>0?[i]:[]),now:(P.find(today())||{w:0}).w-1}}
function ssSel(D){return Math.max(0,Math.min(D.rows.length-1,(ui.w||D.now+1||1)-1))}
function ssSvg(D,W,Ht,sel){W=Math.max(290,W);Ht=Math.max(235,Ht);const N=D.rows.length,L=38,R=8,T=60,B=68,ph=Ht-T-B,cw=(W-L-R)/N,X=i=>L+cw*(i+.5),Y=v=>T+ph-v*ph,C=ssColors(),focus=ui.only;
 let s='<svg class="ss-svg" viewBox="0 0 '+W+' '+Ht+'" width="100%" height="'+Ht+'" role="img" aria-label="'+ssTitle(D.P)+'">';
 D.P.macros.forEach(M=>{const w=(M.end-M.start+1)*cw;s+='<text class="ss-m" x="'+(L+cw*(M.start-1)+w/2)+'" y="15" text-anchor="middle">'+H('Macro')+' '+(M.m+1)+(w>100?' · '+M.len+' '+H('wks'):'')+'</text>'});
 D.spans.forEach(x=>{const x0=L+cw*x.s,w=cw*x.n,c=SD[x.k]||'#79889d',nm=ssT(SN[x.k]||'Competition');s+='<rect x="'+x0+'" y="'+T+'" width="'+w+'" height="'+ph+'" fill="'+c+'" fill-opacity=".16"/><g data-ssw="'+x.s+'" class="ss-t"><rect x="'+(x0+.75)+'" y="22" width="'+Math.max(1,w-1.5)+'" height="30" rx="4" fill="'+c+'"/><text x="'+(x0+w/2)+'" y="42" text-anchor="middle" class="ss-b">'+(w>nm.length*6.4+20?nm+' '+x.n:w>13?x.n:'')+'</text></g>'});
 [0,.5,1].forEach(v=>{s+='<line x1="'+L+'" x2="'+(W-R)+'" y1="'+Y(v)+'" y2="'+Y(v)+'" stroke="#1d2433" stroke-opacity=".16"/><text x="'+(L-4)+'" y="'+(Y(v)+4)+'" text-anchor="end">'+v*100+(v===1?'%':'')+'</text>'});
 s+='<rect x="'+(L+cw*sel)+'" y="'+T+'" width="'+cw+'" height="'+ph+'" fill="#fcd116" fill-opacity=".48"/>';if(D.now>=0)s+='<path d="M'+(X(D.now)-5)+' '+(T-1)+'h10l-5 7z" fill="#00a651"/>';
 if(focus<0||focus===NM.length){const mx=Math.max(...D.bars,.001);D.bars.forEach((v,i)=>{const h=v/mx*ph;s+='<rect x="'+(L+cw*(i+.16))+'" y="'+(T+ph-h)+'" width="'+cw*.68+'" height="'+h+'" fill="#5d6675" fill-opacity="'+(focus===NM.length?.60:.22)+'"/>'})}
 // Use the Sprint technique: separate coincident lines visually but keep selected line exact.
 const raw=D.shown.map(i=>D.rows.map(r=>Y(r[i]/D.max[i]))),ys=raw.map(a=>a.slice()),gap=cw>15?3.8:2.6;
 for(let j=0;j<N;j++){let order=raw.map((a,k)=>({k,y:a[j]})).sort((a,b)=>a.y-b.y||a.k-b.k);for(let k=1;k<order.length;k++)order[k].y=Math.max(order[k].y,order[k-1].y+gap);if(order.length){const shift=Math.max(0,order[order.length-1].y-(T+ph));order.forEach(o=>ys[o.k][j]=Math.max(T-4,o.y-shift))}}
 D.shown.map((i,k)=>({i,k})).sort((a,b)=>(a.i===focus)-(b.i===focus)).forEach(({i,k})=>{const on=focus===i,points=D.rows.map((_,j)=>[X(j),on?raw[k][j]:ys[k][j]]),pt=points.map(p=>p.map(v=>v.toFixed(1)).join(',')).join(' '),lw=cw>16?2.8:2;
 s+='<g opacity="'+(focus<0||on?1:.12)+'">'+(on?'<polyline fill="none" stroke="#fff" stroke-width="'+(lw+3.5)+'" points="'+pt+'"/>':'')+'<polyline fill="none" stroke="'+C[i]+'" stroke-width="'+(on?lw+1.6:lw)+'" stroke-linejoin="round" stroke-linecap="round" points="'+pt+'"/>';
 points.forEach(([x,y],j)=>{if(on||j%(cw>22?1:cw>13?2:4)===k%(cw>22?1:cw>13?2:4))s+=mark(MK[i],x,y,C[i],cw>16||on?3.7:2.5)});D.tops.filter(t=>t.i===i).forEach(t=>{const p=points[t.j];s+='<circle cx="'+p[0]+'" cy="'+p[1]+'" r="4.8" fill="'+C[i]+'" stroke="#fff" stroke-width="1.6"/>'});s+='</g>'});
 const step=Math.max(1,Math.ceil(26/cw));let lm=-1,lx=-99;
 D.P.w.forEach((x,i)=>{if(i%step===0)s+='<text x="'+X(i)+'" y="'+(T+ph+15)+'" text-anchor="middle">'+(S.lang==='es'?'S':'W')+x.w+'</text>';const m=new Date((x.mon+3)*864e5).getUTCMonth();if(m!==lm){const xx=L+cw*i;if(xx-lx>27&&xx<W-22){s+='<text x="'+xx+'" y="'+(T+ph+31)+'">'+H(MN[m])+'</text>';lx=xx}lm=m}
 const mt=D.P.meets.filter(m=>m.f>=x.mon&&m.f<=x.mon+6);if(mt.length&&!D.P.macros.some(M=>M.end===x.w)){const type=mt.some(m=>m.ty==='Peak')?3:mt.some(m=>m.ty==='Main')?2:1;s+='<text x="'+X(i)+'" y="'+(T+ph+47)+'" text-anchor="middle" style="fill:#7030a0;font-size:14px">'+(['','◆','▲','★'][type])+'<title>'+mt.map(m=>esc(m.nm)).join(' · ')+'</title></text>'}});
 D.P.macros.forEach(M=>{const x=L+cw*M.end;s+='<line x1="'+x+'" x2="'+x+'" y1="'+T+'" y2="'+(T+ph)+'" stroke="#1d2433" stroke-width="1.6" stroke-dasharray="6 4"/>';if(M.peak)s+='<text class="ss-p" x="'+Math.min(x,W-6)+'" y="'+(T+ph+62)+'" text-anchor="end">★ '+dt(M.peak.d)+'</text>'});
 for(let i=0;i<N;i++)s+='<rect data-ssw="'+i+'" x="'+(L+cw*i)+'" y="'+T+'" width="'+cw+'" height="'+(ph+B-6)+'" fill="transparent" class="ss-t"/>';return s+'</svg>'}
function ssStrip(P,now){const d=ssData(P),n=d.rows.length;return '<div class="sst" role="img" aria-label="'+H('Season progress')+'"><div class="sst-b">'+d.spans.map(x=>'<span style="flex:'+x.n+';background:'+SD[x.k]+'"></span>').join('')+'</div>'+P.macros.map(M=>'<i class="sst-p" style="left:'+100*M.end/n+'%" title="'+esc(M.peak?M.peak.nm:T('Natural peak of the plan'))+'">★</i>').join('')+'<i class="sst-n" style="left:'+100*(now+.5)/n+'%"></i></div>'}
function ssLines(D){const C=ssColors(),b=(i,t,ic)=>'<button type="button" data-ssl="'+i+'" aria-pressed="'+(ui.only===i)+'" class="'+(ui.only>=0&&ui.only!==i?'dim':'')+'">'+ic+t+'</button>';
 return b(-1,ssT('All lines'),'')+D.shown.map(i=>b(i,H(NM[i]),'<svg width="28" height="14" aria-hidden="true"><line x1="1" x2="27" y1="7" y2="7" stroke="'+C[i]+'" stroke-width="3"/>'+mark(MK[i],14,7,C[i],3.7)+'</svg>')).join('')+b(NM.length,ssT(ssBarName()),'<svg width="16" height="14" aria-hidden="true"><rect x="2" y="1" width="11" height="11" fill="#aab1bd"/></svg>')}
function ssInfo(D,sel){const P=D.P,x=D.spans.find(b=>sel>=b.s&&sel<b.s+b.n),row=P.w[sel],C=ssColors(),mt=P.meets.filter(m=>m.f>=row.mon&&m.f<=row.mon+6),purposes=['','Build the general base.','Develop event-specific work.','Prepare for competition.','Compete and maintain form.'],top=D.tops.filter(t=>t.j>=x.s&&t.j<x.s+x.n);
 return '<div class="ss-i uni-stagebox" style="--c:'+SD[x.k]+'"><b class="ss-h">'+ssT(mcStage[x.k])+'</b><span class="ss-d">'+dt(P.w[x.s].mon)+' – '+dty(P.w[x.s+x.n-1].mon+6)+' · '+x.n+' '+ssT('weeks')+'</span><p>'+H(purposes[x.k])+'</p>'+(top.length?'<p><b>'+ssT('Top weeks here')+':</b> '+top.map(t=>H(NM[t.i])+' ('+ssT('Week')+' '+P.w[t.j].w+')').join(' · ')+'</p>':'')+'</div><div class="ss-w"><b>'+ssT('Week')+' '+row.w+' '+ssT('of')+' '+D.rows.length+(sel===D.now?' · '+ssT('This week'):'')+'</b><span>'+dt(row.mon)+' – '+dty(row.mon+6)+' · '+nf(D.bars[sel],2)+' '+ssT(ssBarName())+'</span><div class="ss-v">'+(D.shown.length?D.shown.map(i=>'<span><i style="background:'+C[i]+'"></i>'+H(NM[i])+'<b>'+ssAmount(i,D.rows[sel][i])+' · '+Math.round(D.rows[sel][i]/D.max[i]*100)+'%</b></span>').join(''):ssT('No scheduled load'))+'</div>'+(mt.length?'<p>'+mt.map(m=>(m.ty==='Peak'?'★ ':m.ty==='Main'?'▲ ':'◆ ')+esc(m.nm)+' · '+dt(m.f)).join('<br>')+'</p>':'')+'<button class="ss-open" data-sso="1">'+ssT('Open week')+' '+row.w+' '+ssT('training')+' ›</button></div>'}
function graph(P){if(P.dead||!P.w.length)return '';const D=ssData(P),sel=ssSel(D),W=Math.max(290,Math.min(1180,(main.clientWidth||390)-48)),used=[...new Set(D.spans.map(x=>x.k))];
 return '<section class="ss" id="gcard"><div class="ss-top"><div><b>'+ssTitle(P)+'</b><small>'+H(PER[P.n-1])+' · '+H(D_TYPES(P))+'</small><small>'+dt(P.w[0].mon)+' – '+dty(P.w[P.w.length-1].mon+6)+' · <b>'+P.w.length+' '+ssT('weeks')+'</b></small></div><button type="button" data-ssf="1" aria-label="'+ssT('Full screen')+'">⤢ '+ssT('Full screen')+'</button></div><div class="ss-k">'+used.map(k=>'<span><i style="background:'+SD[k]+'"></i>'+ssT(mcStage[k])+' <b>'+D.spans.filter(x=>x.k===k).map(x=>x.n).join(' + ')+' '+H('wks')+'</b></span>').join('')+'</div>'+ssSvg(D,W,W>700?430:372,sel)+'<p class="ss-c">'+ssT('Each line is a percentage of its own highest scheduled week.')+' '+ssT('Grey bars')+': '+ssT(ssBarName())+'. ★ '+ssT('Peak')+' · ▲ '+ssT('Main meet')+' · ◆ '+ssT('Development meet')+'. '+ssT('Tap a week or stage to open the full graph. Tap a line name to isolate it.')+'</p>'+ssInfo(D,sel)+'<div class="ss-l">'+ssLines(D)+'</div></section>'}
function D_TYPES(P){return D.TYPES[P.type]}
let ssModal=null,ssOldOverflow='',ssFocus=null;
function ssCurrent(){return ui.p==='athletes'&&A[ui.ath]?planOf(ui.ath):cur()}
function ssPaint(){if(!ssModal)return;let el=document.getElementById('ssFull');if(!el){el=document.createElement('div');el.id='ssFull';el.setAttribute('role','dialog');el.setAttribute('aria-modal','true');document.body.appendChild(el)}
 const w=innerWidth,h=innerHeight,rot=h>w,LW=rot?h:w,LH=rot?w:h;el.setAttribute('aria-label',ssT(ssModal.kind==='season'?'Season graph, full screen':'Progress graph, full screen'));const D=ssModal.kind==='season'?ssData(ssCurrent()):null;
 el.innerHTML='<div class="ssf" style="width:'+LW+'px;height:'+LH+'px;'+(rot?'transform:rotate(90deg) translateY(-'+w+'px);transform-origin:0 0':'')+'"><div class="ssf-t"><b>'+(D?ssTitle(D.P)+' · '+ssT('Week')+' '+(ssSel(D)+1)+' / '+D.rows.length:esc(ssModal.a.label))+'</b>'+(D?'<div class="ss-l">'+ssLines(D)+'</div>':'<span class="ssf-note">'+H(ssModal.a.lower?'Lower time is better.':'Higher mark is better.')+'</span>')+'<button type="button" data-ssx="1">✕ '+ssT('Close')+'</button></div>'+(D?ssSvg(D,LW-24,LH-62,ssSel(D)):ssProgressSvg(ssModal.a,LW-24,LH-62))+'</div>'}
function ssOpen(kind='season',a){if(!ssModal){ssOldOverflow=document.body.style.overflow;ssFocus=document.activeElement;document.body.style.overflow='hidden'}ssModal={kind,a};ssPaint();document.querySelector('#ssFull [data-ssx]')?.focus()}
function ssClose(){if(!ssModal)return;ssModal=null;document.getElementById('ssFull')?.remove();document.body.style.overflow=ssOldOverflow;if(ssFocus&&ssFocus.isConnected)ssFocus.focus({preventScroll:true});else document.querySelector('#gcard [data-ssf]')?.focus({preventScroll:true})}
function ssOpenWeek(){ssClose();if(ui.p==='athletes'){const d=$('#uni-week');if(d){ui.open.add('athletes'+ui.ath+':uni-week');d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}}else $('#week')?.scrollIntoView({behavior:'smooth',block:'start'})}
function ssProgressSvg(a,W,Ht){W=Math.max(290,W);Ht=Math.max(160,Ht);const v=a.values,lo=Math.min(...v.map(r=>r.v)),hi=Math.max(...v.map(r=>r.v)),L=64,R=18,T=24,B=40,ph=Ht-T-B,range=hi-lo||1,X=i=>v.length===1?W/2:L+(W-L-R)*i/(v.length-1),Y=r=>lo===hi?T+ph/2:T+ph-(a.lower?hi-r:r-lo)/range*ph,pts=v.map((r,i)=>[X(i),Y(r.v)]);
 let s='<svg class="ss-svg uni-plot" width="100%" height="'+Ht+'" viewBox="0 0 '+W+' '+Ht+'" role="img" aria-label="'+esc(a.label)+'">';[0,.5,1].forEach(t=>{let y=T+ph*(1-t),value=a.lower?hi-t*(hi-lo):lo+t*(hi-lo);s+='<path d="M'+L+' '+y+'H'+(W-R)+'" stroke="#1d2433" opacity=".15"/><text x="'+(L-5)+'" y="'+(y+4)+'" text-anchor="end">'+esc(a.format(value))+'</text>'});
 s+='<polyline fill="none" stroke="#397bc9" stroke-width="2.8" points="'+pts.map(p=>p.join(',')).join(' ')+'"/>';const step=Math.max(1,Math.ceil(v.length/Math.max(2,Math.floor((W-L-R)/88))));pts.forEach(([x,y],i)=>{s+='<circle cx="'+x+'" cy="'+y+'" r="4" fill="#397bc9"><title>'+esc(v[i].date+' '+a.format(v[i].v))+'</title></circle>';if(i%step===0||i===v.length-1){if(i===v.length-1&&i%step!==0&&i%step<step/2)return;s+='<text x="'+x+'" y="'+(Ht-15)+'" text-anchor="'+(i===0?'start':i===v.length-1?'end':'middle')+'">'+esc(v[i].date)+'</text>'}});return s+'</svg>'}
function ssProgressOpen(i){const P=ssCurrent(),a=uniMarks(ui.ath,P)[i];if(a&&a.values.length)ssOpen('progress',a)}
document.addEventListener('click',e=>{const q=s=>e.target.closest&&e.target.closest(s);let b;if(q('[data-ssx]')){ssClose();return}if(q('[data-ssf]')){ssOpen();return}if((b=q('[data-ssp]'))){ssProgressOpen(+b.dataset.ssp);return}if(q('[data-sso]')){ssOpenWeek();return}if((b=q('[data-ssl]'))){const i=+b.dataset.ssl;ui.only=ui.only===i?-1:i;if(ui.p==='athletes')ui.open.add('athletes'+ui.ath+':uni-season');render(true);ssPaint();return}if((b=q('[data-ssw]'))){ui.w=+b.dataset.ssw+1;ui.d=-1;if(ui.p==='athletes')ui.open.add('athletes'+ui.ath+':uni-season');render(true);if(ssModal)ssPaint();else ssOpen()}});
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&ssModal)ssClose()});addEventListener('resize',()=>{if(ssModal)ssPaint();if(document.getElementById('gcard'))render(true)});


/* ---------- pages ---------- */
const ui={wo:-1,p:'today',w:0,d:-1,only:-1,big:false,open:new Set(),ctab:'before',cday:0,ath:'',lib:'',mf:'',lg:-1};
const ic={today:'<path d="M3 11l9-8 9 8v10h-6v-6H9v6H3z"/>',plan:'<rect x="3" y="5" width="18" height="16" rx="2"/><path d="M3 10h18M8 2v5M16 2v5"/>',check:'<path d="M4 12l5 5L20 6"/>',athletes:'<circle cx="9" cy="8" r="4"/><path d="M2 21c0-5 3-7 7-7s7 2 7 7M16 4a4 4 0 010 8M18 14c3 1 4 3 4 7"/>',more:'<path d="M4 6h16M4 12h16M4 18h16"/>'};
const NAV=[['today','Today'],['plan','Plan'],['check','Check in'],['athletes','Athletes'],['more','More']];
// tap every event: one, two, three or all four

// ---- your week: which days, and the work of each day. Simple: tap a day, switch its work on or off.
const DD={3:[0,2,4],4:[0,1,3,4],5:[0,1,2,3,4]};
const WK=[['tech','Technical throws',D.CO[1]],['spec','Special throws',D.CO[3]],['gen','General throws',D.CO[4]],['jump','Jumps',D.CO[5]],['sprint','Short runs',D.CO[6]],['long','Longer runs',D.CO[7]],['cont','Easy running',D.CO[8]],['gym','Gym',COLR.gym],['circ','Circuit',COLR.circ]];
const EVK='tech'; // the work that carries the events
const workN=(P,k,l)=>P.kid&&k==='tech'?'Throwing game':k==='circ'&&!P.band?'Strength games':l;
const dayPick=(P,own)=>{if(P.dead)return'';const mv=WK.some(([k])=>P.mine(k))||Object.values(P.cfg.evd||{}).some(l=>l.length),many=P.evs.length>1&&!P.kid,K=WK.filter(([k])=>P.week[k].length);
  const evt=d=>many&&((P.cfg.evd||{})[d]||[]).length?': '+P.cfg.evd[d].map(e=>T(D.EV[e-1])).join(' + '):'';
  return `<p><b>1. ${H('How many days a week?')}</b></p><div class="chips three">${[3,4,5].map(x=>`<button class="chip ${own!==false&&P.days===x?'on':''}" data-a="wdn" data-v="${x}">${x}</button>`).join('')}${own===null?'':`<button class="chip ${own?'':'on'}" data-a="wdn" data-v="0">${H('As the group')}</button>`}</div>
  <p><b>2. ${H('Which days?')}</b></p><div class="chips wd">${MON.map((x,d)=>`<button class="chip ${P.wd.includes(d)?'on':''}" data-a="wd" data-v="${d}" aria-pressed="${P.wd.includes(d)}" aria-label="${H(LD[d])}">${H(x)}</button>`).join('')}</div>
  <p><b>3. ${H('What work on each day?')}</b> <span class="sm">${H('Tap a day to change it.')}</span></p><div class="wkc">${P.wd.map(d=>{const on=K.filter(([k])=>P.week[k].includes(d)),op=ui.wo===d;
    return `<div class="wkr ${op?'op':''}"><button class="wkh" data-a="wo" data-v="${d}" aria-expanded="${op}"><b>${H(LD[d])}</b><span>${on.length?on.map(([k,l,c])=>`<i style="--c:${c}">${H(workN(P,k,l))}${k===EVK?esc(evt(d)):''}</i>`).join(''):`<em>${H('No work on this day. Tap to add some.')}</em>`}</span></button>${op?`<div class="wke">${K.map(([k,l,c])=>{const y=P.week[k].includes(d);return `<button class="sw ${y?'on':''}" style="--c:${c}" data-a="onw" data-k="${k}" data-v="${d}" role="switch" aria-checked="${y}"><span>${H(workN(P,k,l))}</span><i></i></button>`}).join('')}
      ${many&&P.week[EVK].includes(d)?`<p><b>${H('Which event on this day?')}</b></p><div class="chips">${P.evs.slice().sort().map(x=>{const m=((P.cfg.evd||{})[d]||[]).includes(x);return `<button class="chip ${m?'on':''}" data-a="evd" data-k="${d}" data-v="${x}" aria-pressed="${m}">${H(D.EV[x-1])}</button>`}).join('')}<button class="chip ${((P.cfg.evd||{})[d]||[]).length?'':'on'}" data-a="evd" data-k="${d}" data-v="0">${H('The plan picks')}</button></div>`:''}</div>`:''}</div>`}).join('')}</div>
  ${hard(P)}<p class="sm">${H('The days share the work of the week. No session goes over the limit of the age.')} ${P.band?H('Near the meets the plan does the gym on fewer days.'):''}</p>${mv?`<button class="btn g full" data-a="onreset">${H('Back to the days of the plan')}</button>`:''}`};
// the heavy days should not stand side by side: a word, never a lock
const hard=P=>{const h=P.wd.filter(d=>P.week.gym.includes(d)&&P.week.tech.includes(d)&&P.mine('gym')),b=h.filter(d=>h.includes(d+1)).map(d=>`${T(LD[d])} ${T('and')} ${T(LD[d+1])}`);return b.length?`<div class="warn">${H('Two hard days together')}: ${esc(b.join(', '))}. ${H('An easier day between them is better. You decide.')}</div>`:''};
const dayFold=(P,own)=>`<details data-k="days"><summary><span>${H('Choose the days and the work')}<small>${P.wd?P.wd.map(d=>H(MON[d])).join(' · '):''}</small></span></summary><div>${dayPick(P,own)}</div></details>`;
const evPick=(l,type,a,m,asG)=>type===0?`<p>${H("Kids' Athletics always plays all four throws.")}</p>`:`<p class="sm">${H('Tap every event this plan is for: 1, 2, 3 or all four.')}</p><div class="chips">${D.EV.map((x,i)=>`<button class="chip ${l.includes(i+1)?'on':''}" data-a="${a}" data-v="${i+1}" aria-pressed="${l.includes(i+1)}">${l.includes(i+1)?'✓ ':''}${H(x)}</button>`).join('')}${asG===false?'':`<button class="chip ${asG?'on':''}" data-a="${a}" data-v="0">${H('As the group')}</button>`}</div>${l.length>1&&!(type===1&&l.length===4)?`<p class="sm"><b>${H('Which one is the main event?')}</b></p><div class="chips">${D.EV.map((x,i)=>l.includes(i+1)?`<button class="chip ${l[0]===i+1?'on':''}" data-a="${m}" data-v="${i+1}">${l[0]===i+1?'★ ':''}${H(x)}</button>`:'').join('')}</div>`:''}`;
const evNote=P=>{if(P.dead)return'';const r=P.byEv();return `<p class="sm">${P.evs.length>1?`${H('Technical throws in the season')}: ${P.evs.map(e=>`${H(D.EV[e-1])} ${nf(r[e-1])}`).join(' · ')}. ${H('The events share the same throws. More events does not mean more throws.')}`:P.g<=4?H('One event only. At this age it is good to keep a second one too.'):''}${P.type===2&&P.evs.length===4?' '+H('The first two lead. The others stay early in the season.'):''}</p>`};
const legacyWeekBlock=P=>{const x=P.w[ui.w-1];if(!x)return'';const t=today();if(ui.d<0||ui.d>6)ui.d=x.mon<=t&&t<x.mon+7?t-x.mon:0;
  const tags=[x.left?'come-down':'',x.main+x.peak?'meet week':'',x.hol?'holiday: easy week':'',!x.left&&x.pos===x.cl&&x.cl>1?'easy week':'',x.top.some(Boolean)?'top week':''].filter(Boolean);
  const os=[0,1,2,3,4,5,6].map(d=>P.at(x.w,d)),o=os[ui.d],tot=i=>os.reduce((s,q)=>s+(q.sum?q.sum[i]:0),0),tech=tot(0)+tot(1)+tot(2);
  return `<div id="week" class="wk st${x.st}"><h2>${H('Week')} ${x.w} ${H('of')} ${P.weeks}</h2><p>${dt(x.mon)} - ${dty(x.mon+6)} · ${H('macro')} ${x.m+1}, ${H('week')} ${x.k}</p><div class="tags"><span>${H(SN[x.st])}</span>${tags.map(s=>`<span>${H(s)}</span>`).join('')}</div></div>
  <div class="row"><button class="btn g" data-a="wkstep" data-v="-1">‹ ${H('Before')}</button><button class="btn g" data-a="wknow">${H('This week')}</button><button class="btn g" data-a="wkstep" data-v="1">${H('Next')} ›</button></div>
  <div class="kv"><div><span class="big">${nf(tech)}</span><small>${H('technical throws')}</small></div><div><span class="big">${nf(tech+tot(3)+tot(4))}</span><small>${H('all the throws')}</small></div><div><span class="big">${nf(tot(5))}</span><small>${H('jumps')}</small></div><div><span class="big">${nf((tot(6)+tot(7))/1000+tot(8),1)}</span><small>${H('km of running')}</small></div></div>
  <div class="days">${os.map((q,d)=>`<button data-a="d" data-v="${d}" class="${d===ui.d?'on':''} ${q.st===1?'comp':!q.train&&q.st!==2?'rest':''} ${q.date===t?'now':''}">${H(MON[d])}<small>${new Date(q.date*864e5).getUTCDate()}</small></button>`).join('')}</div>
  ${P.evs.length>1&&!P.kid?`<p class="sm">${os.map((q,d)=>q.s1&&q.st===0?`<b>${H(MON[d])}</b> ${q.evs.map(e=>H(D.EV[e-1])).join(' + ')}`:'').filter(Boolean).join(' · ')}</p>`:''}<h3>${H(LD[ui.d])} ${dt(o.date)}</h3>${o.st===0&&o.train&&sumLine(o)?`<p class="sm">${esc(sumLine(o))}</p>`:''}<div style="margin-top:10px">${dayCard(P,o)}</div>`};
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
  const ms=meetsL().filter(m=>m[3]),opt=(v,l,s)=>`<option value="${esc(v)}"${String(v)===String(s)?' selected':''}>${esc(l)}</option>`;
  const ch=(k,v,l,s,on)=>`<button class="chip ${on?'on':''}" data-a="gset" data-k="${k}" data-v="${v}">${H(l)}${s?`<small>${H(s)}</small>`:''}</button>`;
  const fit=['Single','Single','Single','Single','Double','Double','Double','Triple'][g];
  return `<section class="set"><h2>${H('Who is the plan for?')}</h2><div class="groups">${D.GR.map((x,i)=>`<button class="chip ${i===g&&!a?'on':''}" data-a="grp" data-v="${i}">${x}<small>${H(AGES[i])}</small></button>`).join('')}</div>
  ${aList().length?`<label class="f" style="margin-bottom:0">${H('Or one athlete')}<select id="pAth" data-c="path">${opt('',T('The whole group'),S.ath||'')}${aList().map(([id,x])=>opt(id,x.name,S.ath||'')).join('')}</select></label>`:''}
  ${a?`<p>${H('This is the own plan of this athlete.')} <button class="btn full" data-a="athopen" data-v="${S.ath}">${H('Change this athlete')}</button></p>`:`
  <details data-k="setup"><summary><span>${H('Set up this plan')}<small>${D.GR[g]} · ${esc(evName(P))} · ${H(SX[P.sex])} · ${H(PER[P.n-1])} · ${H(D.TYPES[P.type])} </small></span></summary><div>
  <h3>${H('Events')}</h3>${evPick(P.evs,P.type,'gev','gmain',false)}${P.type?evNote(P):''}
  <h3>${H('Boys or girls')}</h3><div class="chips">${SX.map((x,i)=>ch('sex',i,x,'',q.sex===i)).join('')}</div>
  <h3>${H('How many peaks?')}</h3><div class="chips">${PER.map((x,i)=>ch('n',i+1,x,['1 peak','2 peaks','3 peaks'][i],P.n===i+1)).join('')}</div><p class="sm">${H('Good fit for')} ${D.GR[g]}: ${H(fit)}. ${P.type===0?H("Kids' Athletics is always Single."):''}</p>
  <h3>${H('Plan type')}</h3><div class="chips">${D.TYPES.map((x,i)=>ch('type',i,x,'',P.type===i)).join('')}</div>
  <h3>${H('Put the meets in?')}</h3><div class="chips">${ch('meetsIn',1,'Yes','',q.meetsIn)}${ch('meetsIn',0,'No, the natural plan','',!q.meetsIn)}</div>
  ${q.meetsIn?[0,1,2].slice(0,P.n).map(i=>`<label class="f">${H('Peak meet')} ${i+1}<select id="pk${i}" data-c="peak" data-i="${i}">${opt('',T('Pick a meet'),q.peaks[i]||'')}${ms.map(m=>opt(m[3],dt(day(m[0]))+' · '+m[3],q.peaks[i]||'')).join('')}</select></label>`).join(''):''}
  <label class="f">${H('Season starts (a Monday)')}<input id="pStart" type="date" data-c="start" value="${q.start}"></label>
  <button class="btn full" data-a="done">${H('Done. Show me the plan')}</button></div></details>
  ${dayFold(P,null)}`}</section>
  ${P.bad?`<div class="warn">${H(P.bad==='peaks'?'Pick the peak meets in Set up this plan. Until then you see the natural length.':'Check the peak meets: a macro is shorter than 6 weeks, or the season is longer than 48.')}</div>`:''}
  ${P.dead?'':`${graph(P)}
  ${weekBlock(P)}
  <details data-k="board"><summary>${H('The whole macrocycle, week by week')}</summary><div>${board(P)}</div></details>
  <details data-k="tot"><summary>${H('Season totals and the Cuban book')}</summary><div>${totals(P,q,!a)}</div></details>`}`},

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
  return head+`<button class="btn b full" data-a="alldid">${H('Everybody did all of it')}</button>`+al.map(([id,a])=>{const c=ck[id]||{},w=workOf(id,ui.cday),s=SH[c.tr],tech=c.tech!==undefined&&c.tech!==''?+c.tech:s===undefined?null:Math.round(w.tech*s);
    return `<details data-k="l${id}" class="ck"><summary><i class="dot ${s===undefined?'':s>=.75?'READY':s>0?'LESS':'HOLD'}"></i><span>${esc(a.name)}<small>${esc(w.txt)}</small></span>${c.tr?`<span class="adv INC">${H(c.tr)}</span>`:''}</summary><div><p><b>${H('Did they train?')}</b></p><div class="chips">${Object.keys(SH).map(x=>c3(id,'tr',x,SH[x]>=.75?'ok':SH[x]>0?'md':'no')).join('')}</div>
    ${w.tech?`<label class="f">${H('Technical throws done')} <small>${H('planned')} ${w.tech}</small><input id="t${id}" type="number" inputmode="numeric" data-c="ctech" data-id="${id}" value="${tech===null?'':tech}"></label>`:''}
    <p><b>${H('Effort, 1 to 10')}</b></p><div class="chips">${[1,2,3,4,5,6,7,8,9,10].map(x=>c3(id,'eff',x,'',String(x))).join('')}</div>
    <p><b>${H('Technique seen')}</b></p><div class="chips">${['Good today','Rushed','Arm too early','Front leg soft','Lost balance','Too low','Too high','Hip not used'].map(x=>c3(id,'seen',x,'')).join('')}</div>
    ${s!==undefined&&s<1?`<p><b>${H('Why not all?')}</b></p><div class="chips">${['Tired','Pain','Sick','School','Travel','Rain','Meet','Came late','Did not come'].map(x=>c3(id,'why',x,'')).join('')}</div>`:''}
    <label class="f">${H('Note')}<input id="m${id}" data-c="cnote2" data-id="${id}" value="${esc(c.note2)}"></label></div></details>`}).join('')},

athletes(){if(ui.ath==='new'||ui.ath&&A[ui.ath]&&ui.edit)return athForm(ui.ath);if(ui.ath&&A[ui.ath])return athPage(ui.ath);
  const al=aList();return `<div class="row"><h1>${H('Athletes')}</h1><button class="btn" data-a="addath">+ ${H('Add')}</button></div>${al.length?al.map(([id,a])=>{const P=planOf(id),b=best(id,P);return `<button class="ath" data-a="athopen" data-v="${id}"><span><b>${esc(a.name)}</b><small>${D.GR[a.g]}${a.age?`, ${esc(a.age)} ${H('years')}`:''} · ${esc(evName(P))}</small></span>${b?`<span style="flex:none;text-align:right"><b>${nf(b.dist,2)} m</b><small>${H('best')}</small></span>`:''}</button>`}).join(''):`<div class="card"><p>${H('Name, age, boy or girl, and event. That is enough: the whole season builds itself.')}</p><button class="btn full" data-a="addath">${H('Add an athlete')}</button></div>`}`},

more(){const t=[['results','Results','distances and bests','#0a3a8c'],['meets','Meets','the season calendar','#6b2f9c'],['tests','Tests','Cuban tests, 12 to 17','#00695c'],['stages','Stages','from young to senior','#2e7d32'],['weights','Weights','the implement for every age','#b4510c'],['library','Exercises','drills, throws, gym, games','#1f3a93'],['warm','Warm-up','the ABC of the thrower','#455a64'],['safe','Safety','read before anybody throws','#c62828'],['mday','Meet day','night before to cool-down','#7b1fa2'],['limits','Limits','the numbers behind the plan','#226199'],['data','Your data','save a copy, load a copy','#37474f'],['sources','Sources','where the numbers come from','#6d4c41']];
  return `<h1>${H('More')}</h1><div class="tiles" style="margin-top:12px">${t.map(([k,n,s,c])=>`<button data-a="go" data-v="${k}" style="--c:${c}">${H(n)}<small>${H(s)}</small></button>`).join('')}</div><p class="sm" style="margin-top:20px">Biomechanics Throws App · ${H('test version')} 4 · 1 ${H('Jan')} 2027<br>© 2027 Ozari Williams · Biomechanics Track and Field</p><p class="sm">${H('Every athlete should be cleared by a doctor before starting. This is a guide, not medical advice.')}</p>`},

results(){const rs=Object.entries(R).sort((a,b)=>b[1].date.localeCompare(a[1].date)||b[1].dist-a[1].dist),al=aList();
  return back()+`<h1>${H('Results')}</h1>${al.length?resForm(''):`<p>${H('Add your athletes first.')}</p>`}${rs.length?`<h2>${H('All the results')}</h2>${rs.map(([id,r])=>resRow(id,r)).join('')}`:`<p>${H('No results yet.')}</p>`}`},

meets(){const gF=ui.mf,L=meetsL().map((m,i)=>({m,i})).sort((a,b)=>a.m[0].localeCompare(b.m[0]));const mo={};L.forEach(x=>{const k=x.m[0].slice(0,7);(mo[k]=mo[k]||[]).push(x)});const now=iso(today()).slice(0,7);
  return back()+`<h1>${H('Meets')}</h1><p>${H('Peak and Main cut the work of that week. Development: train through it. None: only on the calendar.')}</p><button class="btn full" data-a="addmeet">+ ${H('Add a meet')}</button>${Object.entries(mo).map(([k,v])=>`<details data-k="m${k}"><summary><span>${H(MN[+k.slice(5)-1])} ${k.slice(0,4)}<small>${v.length} ${H(v.length===1?'meet':'meets')}${k===now?' · '+H('this month'):''}</small></span></summary><div>${v.map(({m,i})=>`<div class="card meet-card" style="--mc:${m[2]==='Peak'?'#7030A0':m[2]==='Main'?'#C55A11':'#2E75B6'};margin:8px 0"><div class="meet-head"><span class="meet-date">${dt(day(m[0]))}</span><div><b>${esc(m[3]||T('New meet'))}</b><br><small>${dt(day(m[0]))}${m[1]?' - '+dt(day(m[1])):''}${m[4]?' · '+esc(m[4]):''}</small></div></div><div class="chips">${['','Development','Main','Peak'].map(x=>`<button class="chip ${m[2]===x?'on':''}" data-a="mty" data-i="${i}" data-v="${x}">${H(x||'None')}</button>`).join('')}</div>
   ${ui.me===i?`<label class="f">${H('Name')}<input id="mn" data-c="mset" data-i="${i}" data-k="3" value="${esc(m[3])}"></label><div class="two"><label class="f">${H('From')}<input id="mf" type="date" data-c="mset" data-i="${i}" data-k="0" value="${m[0]}"></label><label class="f">${H('To')}<input id="mt" type="date" data-c="mset" data-i="${i}" data-k="1" value="${m[1]||''}"></label><label class="f">${H('Ages from')}<select id="ma" data-c="mset" data-i="${i}" data-k="5"><option value="">U7</option>${D.GR.slice(1).map(x=>`<option${m[5]===x?' selected':''}>${x}</option>`).join('')}</select></label><label class="f">${H('Ages to')}<select id="mb" data-c="mset" data-i="${i}" data-k="6"><option value="">Senior</option>${D.GR.slice(0,7).map(x=>`<option${m[6]===x?' selected':''}>${x}</option>`).join('')}</select></label></div><label class="f">${H('Place')}<input id="mp" data-c="mset" data-i="${i}" data-k="4" value="${esc(m[4])}"></label><div class="row"><button class="btn" data-a="medit" data-v="-1">${H('Done')}</button><button class="btn r" data-a="mdel" data-i="${i}">${H('Remove')}</button></div>`:`<button class="back" data-a="medit" data-v="${i}">${H('Change name, dates and ages')}</button>`}</div>`).join('')}</div></details>`).join('')}`},

tests(){const al=aList(),ts=Object.entries(X).sort((a,b)=>b[1].date.localeCompare(a[1].date));
  return back()+`<h1>${H('Tests')}</h1><p>${H('Test in an easy week. Pick the athlete and the test, type the result, and it gives the grade.')}</p>${al.length?`<div class="card"><label class="f">${H('Athlete')}<select id="tA">${al.map(([id,a])=>`<option value="${id}">${esc(a.name)}</option>`).join('')}</select></label><label class="f">${H('Test')}<select id="tT">${D.TN.map((x,i)=>`<option value="${i}">${H(x)}</option>`).join('')}</select></label><div class="two"><label class="f">${H('Date')}<input id="tD" type="date" value="${iso(today())}"></label><label class="f">${H('Result')}<input id="tV" inputmode="decimal"></label></div><button class="btn full" data-a="addtest">${H('Save')}</button></div>`:`<p>${H('Add your athletes first.')}</p>`}
  ${ts.map(([id,t])=>{const a=A[t.aid];if(!a)return'';const g=gradeT(a,t);return `<div class="ath"><span><b>${esc(a.name)}: ${esc(t.val)}</b><small>${H(D.TN[t.test])} · ${dty(day(t.date))}</small></span>${g?`<span class="adv ${g==='Excellent'||g==='Good'?'READY':g==='Fair'?'LESS':'HOLD'}" style="flex:none">${H(g)}</span>`:''}<button class="back" data-a="deltest" data-v="${id}" aria-label="${H('Remove')}">✕</button></div>`}).join('')}
  <h2>${H('The norms')}</h2><p class="sm">${H('Fair / Good / Excellent')}</p>${['F','M'].map(s=>`<details data-k="n${s}"><summary>${H(s==='F'?'Girls':'Boys')}</summary><div class="scroll"><table><tr><th>${H('Test')}</th>${[12,13,14,15,16,17].map(a=>`<th>${a}</th>`).join('')}</tr>${D.TN.map((x,i)=>`<tr><td>${H(x)}</td>${[12,13,14,15,16,17].map(a=>`<td>${D.NORM[s+a][i].join(' / ')}</td>`).join('')}</tr>`).join('')}</table></div></details>`).join('')}`},

stages(){return back()+`<h1>${H('From young to senior')}</h1><p>${H('One system. Each stage prepares the next one.')}</p>${D.LAD.map(l=>`<div class="lad"><b>${l[0]}</b><div><h3>${H(l[4])}</h3><small>${H(l[1]==='20 and over'?'20 and over':l[1])} ${H('years')} · ${H(l[2])} · ${H(l[3])}</small><p>${H(l[5])}</p><p class="sm"><b>${H('Ready for the next step')}:</b> ${H(l[6])}</p></div></div>`).join('')}`},
weights(){const g=ui.lg<0?cur().g:ui.lg;return back()+`<h1>${H('Weights')}</h1><div class="groups" style="margin:12px 0">${D.GR.map((x,i)=>`<button class="chip ${i===g?'on':''}" data-a="lg" data-v="${i}">${x}</button>`).join('')}</div>${[0,1].map(s=>`<h2>${H(SX[s])}</h2><table><tr><th>${H('Event')}</th><th>${H('Light')}</th><th>${H('Normal')}</th><th>${H('Heavy')}</th></tr>${D.EV.map((e,i)=>`<tr><td><b>${H(e)}</b></td>${[0,1,2].map(k=>`<td>${k===1?'<b>':''}${H(D.WT[g*2+s][i*3+k])}${k===1?'</b>':''}</td>`).join('')}</tr>`).join('')}</table><p class="sm">${H('General throws')}: ${H(D.MB[g][s])}</p>`).join('')}${D.notes.map(n=>`<p class="sm">${H(n)}</p>`).join('')}`},
library(){const ul=a=>`<ul>${a.map(s=>`<li>${H(s)}</li>`).join('')}</ul>`,fd=(k,t,h)=>`<details data-k="${k}"><summary>${H(t)}</summary><div>${h}</div></details>`,STEP=['First weeks','Step 2','Step 3','Step 4','Last weeks of the build','Come-down'];
  return back()+`<h1>${H('Exercises')}</h1><h2>${H('Drills of each event')}</h2>${D.EV.map((e,i)=>fd('d'+i,e,D.DR[i].map((s,j)=>`<p><b>${H(STEP[j])}</b><br>${H(s)}</p>`).join(''))).join('')}<h2>${H('Special throws')}</h2>${D.EV.map((e,i)=>fd('s'+i,e,D.SP[i].map((a,j)=>`<b>${H('Set')} ${j+1}</b>${ul(a)}`).join(''))).join('')}<h2>${H('General work')}</h2>${fd('gen','The 6 general throws',D.GEN.map((s,i)=>`<p><b>${H(s)}</b><br>${H(D.GENH[i])}</p>`).join(''))}${fd('ca','Circuit A',ul(D.CA))}${fd('cb','Circuit B',ul(D.CB))}${D.EV.map((e,i)=>fd('g'+i,T('Gym')+': '+T(e),D.GY[i].map((s,j)=>`<b>${H('Gym day')} ${j+1}</b>${ul(s.split(', '))}`).join(''))).join('')}${fd('gl','Gym, 12 and 13 years',`<p>${H('Light bar or stick. Learn the movement.')}</p>`+ul(D.GYL.split(', ')))}${fd('ju','Jumps',['U7 - U11','12 - 15','16 +'].map((t,i)=>`<b>${t}</b>${ul(D.JU[i].flat())}`).join('')+`<p>${H('No depth jumps before 16.')}</p>`)}<h2>${H('Games for the little ones')}</h2>${fd('kg','Throwing games',ul(D.KID))}${fd('ks','Skills',ul(D.SK))}<h2>${H('When you want a change')}</h2>${D.MORE.map(([a,b])=>`<p><b>${H(a)}</b><br>${H(b)}</p>`).join('')}`},
warm(){return list('Warm-up',D.warm)},safe(){return list('Safety',D.safe)},mday(){return list('Meet day',D.mday)},sources(){return list('Sources',D.sources)},
limits(){const P=cur(),ac=ui.lg<0?P.ac:ui.lg,L=(k,i)=>(S.lim[k]||D[k])[i][ac],U=['throws','throws','throws','contacts','m','m','km'];
  return back()+`<h1>${H('Limits')}</h1><p>${H('The most in one session sets the top week. Change a number and the whole plan changes. Purple = an estimate, because the book has no number.')}</p><label class="f">${H('Age')}<select id="lAge" data-c="lage">${D.AG.map((x,i)=>`<option value="${i}"${i===ac?' selected':''}>${/^\d/.test(x)?H('Age')+' '+x:x}</option>`).join('')}</select></label>
  ${[['lim','Most in one session'],['tim','Times a week in the top week'],['use','How much of the limit the top week uses (%)']].map(([k,t])=>`<h2>${H(t)}</h2>${D.limName.map((n,i)=>`<label class="num"><span>${H(n)}${k==='lim'?` <small>${H(U[i])}</small>`:''}</span><input id="l${k}${i}" class="${k!=='lim'||D.limMine[i].includes(ac)?'mine':''}" inputmode="decimal" data-c="lim" data-k="${k}" data-i="${i}" value="${k==='use'?Math.round(L(k,i)*100):L(k,i)}"></label>`).join('')}`).join('')}<button class="btn r full" data-a="limreset">${H('Back to the first numbers')}</button>`},
data(){return back()+`<h1>${H('Your data')}</h1><p>${H(db?'Saved on this phone and in your account.':'Saved on this phone.')}</p><button class="btn full" data-a="copy">${H('Copy all my data')}</button><p class="sm">${H('Paste it in a note or a message to yourself. To bring it back, paste it here.')}</p><label class="f">${H('Paste a copy here')}<textarea id="dIn"></textarea></label><button class="btn g full" data-a="paste">${H('Load this copy')}</button>`}
};
const back=()=>`<button class="back" data-a="go" data-v="more">‹ ${H('More')}</button>`;
const list=(t,a)=>back()+`<h1>${H(t)}</h1>${a.map(([x,y])=>y===null?`<h2>${H(x)}</h2>`:`<p><b>${H(x)}</b><br>${H(y)}</p>`).join('')}`;
const SH={'All of it':1,'Most':.75,'Half':.5,'A little':.25,'Nothing':0};
function readout(P){const x=P.w[ui.w-1];if(!x)return'';return `<h3>${H('Week')} ${x.w} · ${dt(x.mon)}</h3><div class="pc">${NM.map((t,i)=>P.it[i].top?`<div style="--c:${D.CO[i]}" class="${x.top[i]?'top':''}"><span>${H(t)}${x.top[i]?' ★':''}</span><b>${Math.round(x.g[i]*100)}%</b></div>`:'').join('')}</div><button class="btn full" data-a="toweek">${H('Open the training of week')} ${x.w}</button>`}
function board(P){const nw=P.find(today());const r=(n,f,c)=>`<tr><th class="name" style="--c:${c||'#1f3864'}">${H(n)}</th>${P.w.map(f).join('')}</tr>`;const CY=x=>P.kid?(x.left?'Competition':'Games'):x.left?'Getting form':x.gst===2?(P.ac<=6?'Strength':'Max strength'):x.gst===1?(x.m===0&&x.cn===1?'Conditioning':'General prep'):x.cn===x.M.C?'Speed + special':'Technique + fast strength';
  return `<div class="scroll sheet" style="padding:0"><table class="bd">${r('Week',x=>`<td class="s${x.st} ${nw&&nw.w===x.w?'cur':''}"><button data-a="wkgo" data-v="${x.w}">${x.w}</button></td>`)}${r('Dates',x=>`<td class="s${x.st}">${dt(x.mon)}</td>`)}${r('Stage',x=>`<td class="s${x.st}">${H(SN[x.st])}</td>`)}${r('Cycle',x=>`<td class="s${x.st}">${H(CY(x))}</td>`)}${r('Meets',x=>{const m=P.meets.filter(m=>m.f>=x.mon&&m.f<x.mon+7);return `<td style="white-space:normal;min-width:92px">${m.map(m=>(x.M.peak&&x.M.peak.nm===m.nm?'★ ':'')+esc(m.nm)).join('<br>')}</td>`})}${NM.map((t,i)=>P.it[i].top?r(t,x=>`<td class="${x.top[i]?'top':''}">${i>=6?nf(i===8?x.actual[i]:x.actual[i]/1000,1)+' km':nf(x.actual[i])}</td>`,D.CO[i]):'').join('')}${r('All the throws',x=>`<td><b>${nf(x.actual.slice(0,5).reduce((a,b)=>a+b,0))}</b></td>`)}</table></div>`}
function totals(P,q,ed){const ov=P.over(),km=i=>i===6||i===7?1000:1;return `<div class="scroll"><table><tr><th></th><th class="n">${H('Season')}</th><th class="n">${H('Top week')}</th><th class="n">${H('Book, 1 year')}</th></tr>${NM.map((t,i)=>P.it[i].top?`<tr><td><b>${H(t)}</b></td><td class="n">${nf(P.total[i]/km(i),i>=6?1:0)}${i>=6?' km':''}</td><td class="n">${nf(P.max[i]/km(i),i>=6?1:0)}</td><td class="n">${H(D.yr[i][P.ac])}</td></tr>`:'').join('')}</table></div>${P.evs.length>1?`<p><b>${H('Technical throws by event')}:</b> ${(r=>P.evs.map(e=>`${H(D.EV[e-1])} ${nf(r[e-1])}`).join(' · '))(P.byEv())}</p>`:''}
  <p><b>${ov.length?H('Over the limit of one session')+': '+ov.map(i=>H(D.limName[i])).join(', '):H('Every session is inside the limit of its age.')}</b></p>${ed?`<details data-k="own"><summary>${H('Type your own season total')}</summary><div><p class="sm">${H('The plan stretches or shrinks to your number with the same ups and downs. Empty = the plan.')}</p>${NM.map((t,i)=>P.it[i].top?`<label class="num"><span>${H(t)}${i>=6?' <small>km</small>':''}</span><input id="o${i}" inputmode="decimal" data-c="own" data-i="${i}" value="${q.tot[i]?q.tot[i]/km(i):''}"></label>`:'').join('')}</div></details>`:''}`}
function workOf(id,dn){const P=planOf(id),f=P.find(dn);if(!f)return{txt:T('Outside the season.'),tech:0,all:0};const o=P.at(f.w,f.d);if(o.st===1)return{txt:T('Competition')+': '+o.meet.nm,tech:0,all:0};if(o.st===2)return{txt:T('Day before the meet'),tech:0,all:0};if(!o.train)return{txt:T('Rest day.'),tech:0,all:0};const s=sumLine(o),t=o.light+o.normal+o.heavy;return{txt:(t||o.spec?o.evs.map(e=>T(D.EV[e-1])).join(' + ')+': ':'')+(s||T('Runs, jumps or gym')),tech:t,all:t+o.spec*3+o.gen*6}}
function best(id,P,ev,im,not){ev=ev||P.ev;im=im||(ev?imp(P,ev):'');let b=null;for(const k in R){const r=R[k];if(k!==not&&r.aid===id&&(!ev||r.ev===ev&&r.imp===im)&&(!b||r.dist>b.dist))b=r}return b}
const gradeT=(a,t)=>{const g=+t.age||+a.age;if(!(g>=12&&g<=17))return'';const n=D.NORM[(+a.sex?'F':'M')+g][t.test],v=+t.val,lo=t.test<2,ok=x=>lo?v<=x:v>=x;return ok(n[2])?'Excellent':ok(n[1])?'Good':ok(n[0])?'Fair':'Below'};
const resForm=aid=>{const al=aList(),f=ui.rf=Object.assign({aid:aid||S.ath||al[0][0],meet:'',date:iso(today()),ev:0,imp:'',dist:'',place:''},ui.rf||{});if(aid)f.aid=aid;if(!A[f.aid])f.aid=al[0][0];const P=planOf(f.aid),ev=+f.ev||P.ev||1,im=f.imp||imp(P,ev),t=iso(today()),ws=[...new Set([0,1,2].map(k=>wt(P,ev,k)).filter(x=>x!=='-'))];
  const ms=meetsL().filter(m=>m[3]).slice().sort((a,b)=>Math.abs(day(a[0])-today())-Math.abs(day(b[0])-today()));
  return `<div class="card"><h3>${H('New result')}</h3>${aid?'':`<label class="f">${H('Athlete')}<select id="rA" data-c="rf" data-k="aid">${al.map(([id,a])=>`<option value="${id}"${id===f.aid?' selected':''}>${esc(a.name)}</option>`).join('')}</select></label>`}<label class="f">${H('Meet')}<select id="rM" data-c="rmeet"><option value="">${H('Training test')}</option>${ms.map(m=>`<option value="${esc(m[3])}"${m[3]===f.meet?' selected':''}>${dt(day(m[0]))} · ${esc(m[3])}</option>`).join('')}</select></label><label class="f">${H('Date')}<input id="rD" type="date" data-c="rf" data-k="date" value="${f.date}"></label><p><b>${H('Event')}</b></p><div class="chips">${D.EV.map((e,i)=>`<button class="chip ${ev===i+1?'on':''}" data-a="rf" data-k="ev" data-v="${i+1}">${H(e)}</button>`).join('')}</div><p><b>${H('Implement')}</b></p><div class="chips">${ws.map(x=>`<button class="chip ${im===x?'on':''}" data-a="rf" data-k="imp" data-v="${esc(x)}">${H(x)}</button>`).join('')}</div><div class="two"><label class="f">${H('Distance in metres')}<input id="rV" inputmode="decimal" data-c="rf" data-k="dist" value="${esc(f.dist)}"></label><label class="f">${H('Place')}<input id="rP" inputmode="numeric" data-c="rf" data-k="place" value="${esc(f.place)}"></label></div><button class="btn full" data-a="addres">${H('Save the result')}</button></div>`};
const resRow=(id,r)=>{const a=A[r.aid];if(!a)return'';let pv=null;for(const k in R){const q=R[k];if(k!==id&&q.aid===r.aid&&q.ev===r.ev&&q.imp===r.imp&&(q.date<r.date||q.date===r.date&&q.t<r.t)&&(pv===null||q.dist>pv))pv=q.dist}
  const s=pv===null?T('First mark'):r.dist>pv?`${T('Best')} +${nf(r.dist-pv,2)} m`:r.dist===pv?T('Same as best'):`${nf(pv-r.dist,2)} m ${T('under best')}`;
  return `<div class="ath"><span><b>${esc(a.name)} · ${nf(r.dist,2)} m</b><small>${H(D.EV[r.ev-1])}, ${H(r.imp)} · ${esc(r.meet||T('Training test'))}, ${dty(day(r.date))}${r.place?` · ${H('place')} ${esc(r.place)}`:''}</small></span><span class="adv ${pv!==null&&r.dist>pv?'READY':'INC'}" style="flex:none">${esc(s)}</span><button class="back" data-a="delres" data-v="${id}" aria-label="${H('Remove')}">✕</button></div>`};
function stats(id,f,t){let pl=0,dn=0,came=0,tot=0;for(const k in C){const d=day(k.slice(1));if(d<f||d>t)continue;const c=C[k][id];if(!c||!c.tr)continue;const w=workOf(id,d),s=SH[c.tr],te=c.tech!==undefined&&c.tech!==''?+c.tech:Math.round(w.tech*s);tot++;if(s>0)came++;pl+=w.all;dn+=te+Math.round((w.all-w.tech)*s)}return{pl,dn,came,tot}}
function report(al){const m=ui.cday-wd(ui.cday);return [['This week',m,m+6],['The whole season',0,1e6]].map(([t,f,e])=>`<h2>${H(t)}</h2><table><tr><th>${H('Athlete')}</th><th class="n">${H('Came')}</th><th class="n">${H('Throws')}</th><th class="n">%</th></tr>${al.map(([id,a])=>{const s=stats(id,f,e);return `<tr><td>${esc(a.name)}</td><td class="n">${s.came} ${H('of')} ${s.tot}</td><td class="n">${nf(s.dn)} / ${nf(s.pl)}</td><td class="n">${s.pl?Math.round(s.dn/s.pl*100)+'%':'-'}</td></tr>`}).join('')}</table>`).join('')+`<p class="sm">${H('Counted from the days you logged. Missed work is lost: nobody makes it up.')}</p>`}
function athPage(id){const a=A[id],P=planOf(id),t=today(),b=best(id,P),f=P.find(t),rs=Object.entries(R).filter(([,r])=>r.aid===id).sort((x,y)=>y[1].date.localeCompare(x[1].date)),s=stats(id,0,1e6),cs=Object.entries(C).filter(([,c])=>c[id]&&(advOf(c[id])||c[id].tr)).sort((x,y)=>y[0].localeCompare(x[0])).slice(0,10);if(!ui.w)ui.w=f?f.w:1;if(ui.w>P.weeks)ui.w=P.weeks||1;
  return `<button class="back" data-a="athclose">‹ ${H('Athletes')}</button><div class="row"><h1>${esc(a.name)}</h1><button class="btn g" data-a="athedit">${H('Change')}</button></div><p>${D.GR[a.g]}${a.age?`, ${esc(a.age)} ${H('years')}`:''} · ${esc(evName(P))} · ${H(PER[P.n-1])} · ${H(D.TYPES[P.type])}</p>
  <div class="kv">${P.evs.length>1&&P.evs.length<4?P.evs.map(e=>{const q=best(id,P,e);return `<div><span class="big">${q?nf(q.dist,2):'-'}</span><small>${H(D.EV[e-1])}: ${H('best, m')}</small></div>`}).join(''):`<div><span class="big">${b?nf(b.dist,2):'-'}</span><small>${H('best this season, m')}</small></div>`}<div><span class="big">${s.came}</span><small>${H('days trained')}</small></div><div><span class="big">${s.pl?Math.round(s.dn/s.pl*100)+'%':'-'}</span><small>${H('of the throws done')}</small></div>${a.goal?`<div><span class="big">${esc(a.goal)}</span><small>${H('goal, m')}</small></div>`:''}</div>
  ${P.bad?`<div class="warn">${H('Check the peak meets of this athlete.')}</div>`:''}${P.dead?'':`<div class="sheet">${graph(P)}${readout(P)}</div>${weekBlock(P)}`}
  <h2>${H('Results')}</h2><details data-k="nr"><summary>+ ${H('New result')}</summary><div>${resForm(id)}</div></details>${rs.map(([i,r])=>resRow(i,r)).join('')||`<p>${H('No results yet.')}</p>`}
  <h2>${H('Last days')}</h2>${cs.length?`<table>${cs.map(([k,c])=>{const q=c[id],v=advOf(q);return `<tr><td>${dt(day(k.slice(1)))}</td><td>${v?`<span class="adv ${v}">${H(AV[v])}</span>`:''}</td><td>${H(q.tr||'')}${q.seen?'<br><small>'+H(q.seen)+'</small>':''}${q.where?'<br><small>'+H(q.where)+' '+esc(q.p10||'')+'</small>':''}</td></tr>`}).join('')}</table>`:`<p>${H('Nothing logged yet.')}</p>`}${a.notes?`<h2>${H('Notes')}</h2><p>${esc(a.notes)}</p>`:''}`}
function athForm(id){const f=ui.af=ui.af||Object.assign({name:'',sex:0,age:'',g:S.g,ev:'',ev2:'',n:'',type:'',days:'',peaks:['','',''],tech:'',goal:'',notes:''},id!=='new'?JSON.parse(JSON.stringify(A[id])):{});
  const ch=(k,v,l)=>`<button class="chip ${String(f[k])===String(v)?'on':''}" data-a="af" data-k="${k}" data-v="${v}">${H(l)}</button>`,inp=(k,l,x='')=>`<label class="f">${H(l)}<input id="a_${k}" data-c="af" data-k="${k}" value="${esc(f[k])}" ${x}></label>`,ms=meetsL().filter(m=>m[3]),own=!!(f.evs&&f.evs.length||+f.ev),ft=+(f.type===''||f.type===undefined?grp(+f.g).type:f.type),fe=evsOf(own?f:grp(+f.g),ft);ui.fe=fe;ui.own=own;ui.fp=planFrom(Object.assign({},f,{age:num(f.age)||''}),+f.g);
  return `<button class="back" data-a="athclose">‹ ${H('Athletes')}</button><h1>${id==='new'?H('New athlete'):esc(f.name)}</h1>${inp('name','Name','autocomplete="off"')}<div class="two">${inp('age','Age','inputmode="numeric"')}</div><p><b>${H('Boy or girl')}</b></p><div class="chips">${SX.map((x,i)=>ch('sex',i,x)).join('')}</div><p><b>${H('Age group')}</b></p><div class="groups">${D.GR.map((x,i)=>ch('g',i,x)).join('')}</div><p><b>${H('Events')}</b></p>${evPick(fe,ft,'afev','afmain',!own)}
  ${dayFold(ui.fp,!!(f.wd&&f.wd.length||+f.days))}
  <button class="btn full" data-a="athsave">${H('Save. Build the season')}</button>
  <details data-k="amore"><summary>${H('More, only if you need it')}</summary><div><p>${H('What you leave alone follows the group.')}</p><p><b>${H('How many peaks?')}</b></p><div class="chips">${PER.map((x,i)=>ch('n',i+1,x)).join('')}${ch('n','','As the group')}</div><p><b>${H('Plan type')}</b></p><div class="chips">${D.TYPES.map((x,i)=>ch('type',i,x)).join('')}${ch('type','','As the group')}</div>${[0,1,2].map(i=>`<label class="f">${H('Peak meet')} ${i+1}<select id="a_p${i}" data-c="apk" data-i="${i}"><option value="">${H('As the group')}</option>${ms.map(m=>`<option value="${esc(m[3])}"${f.peaks[i]===m[3]?' selected':''}>${dt(day(m[0]))} · ${esc(m[3])}</option>`).join('')}</select></label>`).join('')}${inp('tech','Most technical throws in one session','inputmode="numeric"')}${inp('goal','Goal (m)','inputmode="decimal"')}${inp('notes','Notes')}<button class="btn full" data-a="athsave">${H('Save. Build the season')}</button></div></details>${id!=='new'?(ui.sure?`<div class="warn">${H('Remove this athlete? The results and the check-ins go with the name.')}</div><div class="row"><button class="btn r" data-a="athdel">${H('Yes, remove')}</button><button class="btn g" data-a="nosure">${H('No')}</button></div>`:`<button class="btn r full" data-a="sure">${H('Remove this athlete')}</button>`):''}`}

/* ---------- draw and act ---------- */
let tt;const toast=s=>{const e=$('#toast');e.textContent=s;e.classList.add('on');clearTimeout(tt);tt=setTimeout(()=>e.classList.remove('on'),1900)};
function render(keep){const y=scrollY,gx=$('#gs')?$('#gs').scrollLeft:0,bx=[...main.querySelectorAll('.scroll')].map(e=>e.scrollLeft),fid=document.activeElement&&document.activeElement.id;
  let h;try{h=(pages[ui.p]||pages.today)()}catch(e){console.error(e);h=`<div class="warn">${H('Something went wrong on this page. Your data is safe.')}</div><button class="btn full" data-a="go" data-v="today">${H('Today')}</button>`}
  main.setAttribute('data-page',ui.p);main.innerHTML=h;main.querySelectorAll('details[data-k]').forEach(d=>{const k=ui.p+ui.ath+':'+d.dataset.k;if(ui.open.has(k))d.open=true;d.addEventListener('toggle',()=>d.open?ui.open.add(k):ui.open.delete(k))});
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
 ...(()=>{const P=()=>ui.p==='athletes'?ui.fp:cur(),set=o=>{if(ui.p==='athletes')Object.assign(ui.af,o);else for(const k in o)gset(k,o[k]);render(true)};return{
  wo(e){ui.wo=ui.wo===+e.v?-1:+e.v;render(true)},
  wdn(e){const v=+e.v;ui.wo=-1;set(v?{days:v,wd:DD[v]}:{days:'',wd:[]})},
  wd(e){const l=P().wd,v=+e.v,n=(l.includes(v)?l.filter(x=>x!==v):[...l,v]).sort((a,b)=>a-b);if(n.length<3){toast(T('Three days is the least. Put the new day on first.'));return}if(n.length>5){toast(T('Five days is the most. Take one off first.'));return}set({wd:n,days:n.length})},
  onw(e){const p=P(),k=e.k,v=+e.v,l=p.week[k],n=(l.includes(v)?l.filter(x=>x!==v):[...l,v]).sort((a,b)=>a-b);if(!n.length){toast(T('Keep at least one day. Put the new day on first.'));return}if(k==='gym'&&n.length>p.gymMax){toast(`${T('Most gym days for this age')}: ${p.gymMax}. ${T('Take one off first.')}`);return}set({on:Object.assign({},p.cfg.on,{[k]:n})})},
  evd(e){const p=P(),d=+e.k,v=+e.v,m=(p.cfg.evd||{})[d]||[];set({evd:Object.assign({},p.cfg.evd,{[d]:v?tap(m,v):[]})})},
  onreset(){set({on:ui.p==='athletes'?Object.fromEntries(Object.keys(grp(+ui.af.g).on||{}).map(k=>[k,[]])):{},evd:{}})}}})(),
 gev(e){const l=tap(cur().evs,+e.v);if(!l.length){toast(T('Keep at least one event.'));return}gset('evs',l);render(true)},gmain(e){const v=+e.v;gset('evs',[v,...cur().evs.filter(x=>x!==v)]);render(true)},
 afev(e){const v=+e.v,f=ui.af;if(!v){f.evs=[];f.ev='';f.ev2='';render(true);return}const l=ui.own?tap(ui.fe,v):[v];if(!l.length){toast(T('Keep at least one event.'));return}f.evs=l;f.ev='';f.ev2='';render(true)},afmain(e){const v=+e.v;ui.af.evs=[v,...ui.fe.filter(x=>x!==v)];ui.af.ev='';ui.af.ev2='';render(true)},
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
 athsave(){const f=ui.af;f.name=f.name.trim();if(!f.name){toast(T('Write the name first.'));return}f.age=num(f.age)||'';const id=ui.ath==='new'?uid():ui.ath;A[id]=f;put('athletes',id,f);ui.ath=id;ui.edit=false;ui.af=null;ui.w=0;render();toast(T('Saved. The season is ready.'))},
 sure(){ui.sure=true;render(true)},nosure(){ui.sure=false;render(true)},athdel(){const id=ui.ath;drop('athletes',id);if(S.ath===id){S.ath='';saveS()}ui.ath='';ui.edit=false;ui.af=null;render();toast(T('Removed.'))},
 rf(e){ui.rf[e.k]=e.k==='ev'?+e.v:e.v;if(e.k==='ev')ui.rf.imp='';render(true)},
 addres(){const f=ui.rf,P=planOf(f.aid),v=num(f.dist);if(!v||v<=0){toast(T('Type the distance first.'));return}const ev=+f.ev||P.ev||1,r={aid:f.aid,meet:f.meet,date:f.date,ev,imp:f.imp||imp(P,ev),dist:Math.round(v*100)/100,place:f.place,t:Date.now()},b=best(f.aid,P,ev,r.imp),id=uid();R[id]=r;put('results',id,r);ui.rf=Object.assign({},f,{dist:'',place:''});render(true);toast(b&&r.dist>b.dist?`${T('New best')}! +${nf(r.dist-b.dist,2)} m`:T('Saved.'))},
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
 cdate(e){if(e.v){ui.cday=day(e.v);render(true)}},cnote(e){ck(e.id,{note:e.v})},cnote2(e){ck(e.id,{note2:e.v})},ctech(e){ck(e.id,{tech:num(e.v)??''});render(true)},
 af(e){ui.af[e.k]=e.v},apk(e){ui.af.peaks[+e.i]=e.v},rf(e){ui.rf[e.k]=e.v;if(e.k==='aid'){ui.rf.ev=0;ui.rf.imp='';render(true)}},rmeet(e){ui.rf.meet=e.v;const m=meetsL().find(m=>m[3]===e.v);ui.rf.date=m?m[0]:iso(today());render(true)},
 mset(e){const m=JSON.parse(JSON.stringify(meetsL()));if(e.k==='0'&&!e.v)return;m[+e.i][+e.k]=e.v||(e.k==='1'?null:'');S.meets=m;saveS();render(true)},
 lage(e){ui.lg=+e.v;render(true)},lim(e){const v=num(e.v),ac=ui.lg<0?cur().ac:ui.lg;if(v===null||v<0){render(true);return}const t=JSON.parse(JSON.stringify(S.lim[e.k]||D[e.k]));t[+e.i][ac]=e.k==='use'?v/100:e.k==='tim'?Math.max(1,Math.min(5,Math.round(v))):v;S.lim[e.k]=t;saveS();render(true);toast(T('Saved. The plan changed.'))},
 own(e){const i=+e.i,t=Object.assign({},grp(S.g).tot),v=num(e.v);if(v)t[i]=v*(i===6||i===7?1000:1);else delete t[i];gset('tot',t);render(true)}
};
const arg=el=>({v:el.dataset.v??el.value,k:el.dataset.k,i:el.dataset.i,id:el.dataset.id});
document.addEventListener('click',e=>{const b=e.target.closest('[data-a]');if(!b||!act[b.dataset.a])return;const k=['a','k','v','id','i'].filter(x=>b.dataset[x]!==undefined).map(x=>`[data-${x}="${CSS.escape(b.dataset[x])}"]`).join(''),y=b.getBoundingClientRect().top,fix=!/^(wkgo|done|toweek|ckopen|addmeet|go|athopen|big|unijump|unifull|mcweek)$/.test(b.dataset.a);
  act[b.dataset.a](arg(b));if(fix){const e2=main.querySelector(k);if(e2&&e2.getBoundingClientRect().height)scrollBy(0,e2.getBoundingClientRect().top-y)}});
document.addEventListener('change',e=>{const b=e.target.closest('[data-c]');if(b&&chg[b.dataset.c])chg[b.dataset.c]({v:b.value,k:b.dataset.k,i:b.dataset.i,id:b.dataset.id})});
document.addEventListener('input',e=>{const b=e.target.closest('[data-c="af"],[data-c="rf"]');if(b&&b.tagName==='INPUT'){const o=b.dataset.c==='af'?ui.af:ui.rf;if(o)o[b.dataset.k]=b.value}});
let rw=innerWidth;addEventListener('resize',()=>{if(innerWidth!==rw){rw=innerWidth;render(true)}});
addEventListener('hashchange',()=>{const p=location.hash.slice(1);if(pages[p]&&p!==ui.p)go(p)});
/* Universal interface: presentations only; all work comes from the existing plan. */
const uniKind='throws';
const uniBtn=(p,l)=>`<button class="btn g" data-a="go" data-v="${p}">${H(l)}</button>`;
const uniInitial=a=>esc(String(a.name||'').trim().split(/\s+/).slice(0,2).map(s=>s[0]||'').join('').toUpperCase());
const uniWeek=P=>{if(!ui.w||ui.w>P.weeks)ui.w=(P.find(today())||{}).w||1;return ui.w};
const uniStageChip=x=>x?`<span class="uni-stage" style="--stage:${SD[x.st]}">${H(SN[x.st])}</span>`:`<small>${H('Outside the season.')}</small>`;
const uniFold=(key,label,html)=>`<details class="afold" style="--fc:${({week:'#548235',limits:'#2E75B6',edit:'#1F3864',season:'#1F3A93',weeks:'#548235',load:'#1F3A93',journal:'#455a64',ready:'#009e60',progress:'#00897B',tests:'#C62828',done:'#C55A11',pb:'#7030A0',meets:'#7030A0'})[key]||'#1F3864'}" id="uni-${key}" data-k="uni-${key}"><summary>${H(label)}</summary><div>${html}</div></details>`;
const uniKey=P=>`<div class="uni-stage-key">${SN.slice(1).map((s,i)=>{const n=P.w.filter(w=>w.st===i+1).length;return n?`<span style="--stage:${SD[i+1]}">${H(s)} · ${n} ${H('weeks')}</span>`:''}).join('')}</div>`;
function uniStageBox(P){
 const x=P.w[uniWeek(P)-1];if(!x)return '';
 const ws=P.w.filter(w=>w.m===x.m&&w.st===x.st),first=ws[0],last=ws[ws.length-1];
 const peaks=NM.map((n,i)=>{const a=ws.filter(w=>w.top&&w.top[i]).map(w=>w.w);return a.length?`<li>${H(n)}: ${H('Week')} ${a.join(', ')}</li>`:''}).join('');
 const purposes=['','Build the general base.','Develop event-specific work.','Prepare for competition.','Compete and maintain form.'];
 return `<section class="card uni-stagebox" style="--stage:${SD[x.st]}"><h3>${H(SN[x.st])} · ${H('Macro')} ${x.m+1}</h3><p>${H(purposes[x.st])}</p><p class="sm">${dt(first.mon)} – ${dty(last.mon+6)} · ${ws.length} ${H('weeks')}</p>${peaks?`<b>${H('Top weeks')}</b><ul>${peaks}</ul>`:`<p class="sm">${H('No top week in this stage.')}</p>`}</section>${uniKey(P)}`
}
const uniMetric=x=>uniKind==='throws'?x.actual.slice(0,5).reduce((a,b)=>a+b,0):uniKind==='jumps'?x.a[1]+x.a[2]+x.a[5]+x.a[8]:uniKind==='distance'?x.r.km:x.g.reduce((a,b)=>a+b,0);
const mcStage=['','General preparation','Specific preparation','Pre-competition','Main competition'];
const mcText=s=>ssT(s);
const mcPh=x=>x.st===4?'Competitive':'Preparatory';
const mcPhColor={'Preparatory':'#0070C0','Competitive':'#2F5496'};
const mcRuns=(items,f)=>{const out=[];items.forEach((w,i)=>{const v=f(w,i),last=out[out.length-1];if(last&&last.v===v)last.n++;else out.push({v,s:i,n:1})});return out};
function mcItems(P){
 let macro=-1,meso=0,lastStage=-1;
 return P.w.map(x=>{if(x.m!==macro){macro=x.m;meso=0;lastStage=-1}if(x.pos===1||!meso||x.st!==lastStage)meso++;lastStage=x.st;
 const mt=P.meets.filter(m=>m.f>=x.mon&&m.f<=x.mon+6);
 const natural=x.M.peak?0:(x.w===x.M.end?3:0);
 const mk=Math.max(natural,...mt.map(m=>x.M.peak&&m.nm===x.M.peak.nm?3:m.ty==='Peak'?3:m.ty==='Main'?2:m.ty==='Development'?1:0));
 const id=x.cl?(x.cn||(Number.isInteger(x.meso)?x.meso+1:meso)):0;
 return {w:x.w,mon:x.mon,m:x.m,k:x.st,ph:mcPh(x),meso:id,cl:x.cl,pos:x.pos,load:uniMetric(x),mk,mt};});
}
const mcAmount=x=>nf(x,uniKind==='distance'||uniKind==='multi'?2:0);
const mcSymbol=k=>k===3?'★':k===2?'●':k===1?'◆':'';
function uniBoard(P,roster=true){
 if(!P.w.length)return '';
 const items=mcItems(P),n=items.length,max=Math.max(...items.map(x=>x.load||0),1),now=(P.find(today())||{}).w;
 const rows=roster?aList().map(([id,a])=>({id,a,P:planOf(id)})):[];
 const blk=(r,row,txt,style)=>'<div class="mc-b" style="grid-row:'+row+';grid-column:'+(r.s+2)+'/span '+r.n+';'+style+'" title="'+txt+'">'+txt+'</div>';
 let h='<div class="scroll bars mc-scroll" tabindex="0" aria-label="'+mcText('Macrocycle board')+'"><div class="mc" role="group" aria-label="'+mcText('Macrocycle board')+': '+n+' '+mcText('weeks')+'" style="width:max(100%,'+(108+n*36)+'px);grid-template-columns:var(--lab) repeat('+n+',minmax(34px,1fr));grid-template-rows:30px 30px 36px 96px 24px 26px'+' 30px'.repeat(rows.length)+'">';
 [['Phase',1],['Stage',2],['Mesocycle',3],['Load',4],['Week',5],['Meets',6]].forEach(([t,r])=>h+='<div class="mc-l" style="grid-row:'+r+'">'+mcText(t)+'</div>');
 mcRuns(items,x=>x.m+'|'+x.ph).forEach(r=>{const x=items[r.s];h+=blk(r,1,mcText(x.ph),'background:'+mcPhColor[x.ph]+';color:#fff;font-weight:700')});
 mcRuns(items,x=>x.m+'|'+x.k).forEach(r=>{const x=items[r.s];h+=blk(r,2,mcText(mcStage[x.k]),'background:'+SD[x.k]+';color:#fff;font-weight:700')});
 mcRuns(items,x=>x.m+'|'+x.k+'|'+x.meso).forEach(r=>{const x=items[r.s];h+=blk(r,3,x.meso?mcText('Mesocycle')+' '+(x.m+1)+'.'+x.meso:mcText('Competition'),'background:'+SC[x.k]+';color:#1d2433')});
 items.forEach((x,i)=>{const label=mcText('Week')+' '+x.w+' · '+dt(x.mon)+' · '+mcAmount(x.load)+' '+ssT(ssBarName());
 const ht=x.load?Math.max(4,x.load/max*70):0;
 h+='<button type="button" class="mc-w '+(x.w===now?'now ':'')+(x.w===ui.w?'sel':'')+'" data-a="mcweek" data-v="'+x.w+'" style="grid-row:4/span 2;grid-column:'+(i+2)+';background:'+SC[x.k]+'" aria-label="'+label+'" title="'+label+'"><span class="mc-bar" style="height:'+ht+'px;min-height:0;background:'+SD[x.k]+'"></span><span class="mc-n">'+x.w+'</span></button>';
 const title=x.mt.length?x.mt.map(m=>esc(m.nm)+' · '+dt(m.f)).join(' / '):x.mk?mcText('Natural peak of the plan'):'';
 h+='<button type="button" class="mc-m'+(x.mk?' on':'')+'" data-a="mcweek" data-v="'+x.w+'" style="grid-row:6;grid-column:'+(i+2)+'" title="'+title+'" aria-label="'+(title||mcText('Week')+' '+x.w)+'">'+mcSymbol(x.mk)+'</button>';
 });
 rows.forEach(({id,a,P:ap},j)=>{const rr=j+7;h+='<button type="button" class="mc-l mc-athlabel" data-a="athopen" data-v="'+esc(id)+'" style="grid-row:'+rr+'" title="'+esc(a.name)+'">'+esc(a.name)+'</button>';
 items.forEach((x,i)=>{const f=ap.find(x.mon),aw=f&&ap.w[f.w-1];const mt=ap.meets.filter(m=>m.f>=x.mon&&m.f<=x.mon+6);const mk=aw?Math.max(aw.M.peak?0:aw.w===aw.M.end?3:0,...mt.map(m=>aw.M.peak&&m.nm===aw.M.peak.nm?3:m.ty==='Peak'?3:m.ty==='Main'?2:m.ty==='Development'?1:0)):0;
 h+='<button type="button" class="mc-ar" data-a="athopen" data-v="'+esc(id)+'" style="grid-row:'+rr+';grid-column:'+(i+2)+';background:'+(aw?SC[aw.st]:'#f3f5f9')+'" title="'+esc(a.name)+' · '+(aw?mcText('Week')+' '+aw.w+' · '+mcText(mcStage[aw.st]):mcText('Outside the season.'))+(mt.length?' · '+mt.map(m=>esc(m.nm)).join(' / '):'')+'">'+(aw?aw.w+mcSymbol(mk):'–')+'</button>';});
 });
 h+='</div></div><div class="key mc-key">'+mcStage.slice(1).map((s,i)=>items.some(x=>x.k===i+1)?'<span><i class="sw" style="background:'+SD[i+1]+'"></i>'+mcText(s)+'</span>':'').join('')+'<span>★ '+mcText('Peak')+' · ● '+mcText('Main meet')+' · ◆ '+mcText('Development meet')+'</span><span><i class="sw" style="background:#009e60"></i>'+mcText('This week')+'</span><span>'+mcText('Bar height')+' = '+ssT(ssBarName())+'</span></div>';
 return h;
}
function uniWeekBlock(P){uniWeek(P);const x=P.w[ui.w-1];if(!x)return'';const base=legacyWeekBlock(P),at=base.indexOf('<div class="days">');
 if(at<0)return base;
 return base.slice(0,at)+`<div class="row uni-week-tools"><button class="btn g" data-a="unishare">${H('Share as a picture')}</button></div><div class="uni-days">${LD.map((l,d)=>{const o=P.at(x.w,d);return `<article class="card uni-day ${o.date===today()?'uni-now':''}"><h3>${H(l)} · ${dt(o.date)}</h3>${o.st===0&&o.train&&sumLine(o)?`<p class="sm">${esc(sumLine(o))}</p>`:''}${dayCard(P,o)}</article>`}).join('')}</div>`
}
const weekBlock=uniWeekBlock;
const uniBasePlan=pages.plan;
pages.plan=()=>{let html=uniBasePlan(),P=cur();if(P.dead)return html;
 const oldBoard=board(P);
 const oldFold='<details data-k="board"><summary>'+H('The whole macrocycle, week by week')+'</summary><div>'+oldBoard+'</div></details>';
 html=html.replace(oldFold,'');
 if(html.includes(oldBoard))html=html.replace(oldBoard,'');
 const pos=html.indexOf('<div id="week"');
 const block='<section class="mc-season"><div class="row mc-title"><h2>'+mcText('Macrocycle board')+'</h2></div>'+uniBoard(P)+'</section>';
 const nums='<details data-k="numbers" class="mc-numbers"><summary>'+mcText('Weekly load numbers')+'</summary><div>'+oldBoard+'</div></details>';
 if(pos>=0)html=html.slice(0,pos)+block+html.slice(pos)+nums;
 else html+=block+nums;
 return html;
};
const uniBaseToday=pages.today;
pages.today=()=>{
 const P=cur();if(P.dead)return uniBaseToday();const t=today(),f=P.find(t),x=f&&P.w[f.w-1],np=nextPeak(P,t),m=P.meets.filter(m=>m.f>=t).sort((a,b)=>a.f-b.f)[0],n=P.weeks,hr=new Date().getHours(),al=aList(),ck=C['d'+iso(t)]||{};
 const name=who(P),greeting=H(hr<12?'Good morning, Coach':hr<18?'Good afternoon, Coach':'Good evening, Coach');
 const head='<div class="thero"><small>'+H(LD[wd(t)])+', '+dty(t)+'</small><h1>'+greeting+'</h1></div><button class="ath today-choice" data-a="go" data-v="plan"><span><b>'+name+'</b><small>'+H(PER[P.n-1])+' · '+H(D.TYPES[P.type])+'</small></span><small>'+H('Change')+' ›</small></button>';
 const warn=P.bad?'<div class="warn">'+H(P.bad==='peaks'?'Pick the peak meets of this group on Plan.':'Check the peak meets on Plan: a macro is too short, or the season is too long.')+'</div>':'';
 const peak=np?'<div class="tcd"><div class="tcd-n"><b>'+Math.floor((np.d-t)/7)+'</b><small>'+H('wks')+'</small><b>'+((np.d-t)%7)+'</b><small>'+H('days')+'</small></div><div class="tcd-t"><small>'+H('To the next peak')+'</small><b>★ '+esc(np.nm).replace(/\//g,'/&#8203;')+'</b><span>'+dty(np.d)+'</span></div></div>':'';
 const meet=m?'<button type="button" class="tnext" data-a="go" data-v="meets" style="--mc:'+(m.ty==='Peak'?'#7030A0':m.ty==='Main'?'#C55A11':'#2E75B6')+'"><i></i><div><small>'+H('Next meet')+' · '+H(m.ty||'')+'</small><b>'+esc(m.nm)+'</b></div><em>'+dt(m.f)+'</em></button>':'';
 const where=x?'<div class="twhere" style="--sd:'+SD[x.st]+'"><div class="tw-top"><div><small>'+name+'</small><h3>'+H('Week')+' '+f.w+' '+H('of')+' '+n+'</h3><small>'+H('Macro')+' '+(x.m+1)+'</small></div><button class="tbtn" data-a="go" data-v="plan">'+mcText('Open plan')+' ›</button></div>'+ssStrip(P,f.w-1)+'<div class="tw-ch"><span style="background:'+mcPhColor[mcPh(x)]+'">'+mcText(mcPh(x))+'</span><span style="background:'+SD[x.st]+'">'+mcText(mcStage[x.st])+'</span><span class="lt">'+mcAmount(uniMetric(x))+' '+ssT(ssBarName())+'</span></div></div>':'<div class="twhere" style="--sd:#5a6678"><div class="tw-top"><h3>'+H('Outside the season.')+'</h3><button class="tbtn" data-a="go" data-v="plan">'+mcText('Open plan')+' ›</button></div></div>';
 const session='<div class="tcard2"><div class="tc-h"><h3>'+mcText("Today's session")+'<small>'+H(LD[wd(t)])+' · '+D.GR[P.g]+'</small></h3></div>'+(f?dayCard(P,P.at(f.w,f.d)):'<p>'+H('Outside the season.')+'</p>')+'<button class="tbtn wide" data-a="go" data-v="week">'+mcText('Open the week')+' ›</button></div>';
 const colors={READY:'#009e60',LESS:'#d99b00',HOLD:'#d64545',INC:'#8f9bb0','':'#8f9bb0'},counts={READY:0,LESS:0,HOLD:0,INC:0,'':0};
 const squad=al.map(([id,a])=>{const ap=planOf(id),af=ap.find(t),aw=af&&ap.w[af.w-1],v=advOf(ck[id]);counts[v]++;const star=aw&&ap.meets.some(m=>m.f>=aw.mon&&m.f<=aw.mon+6);
 return '<button class="sq" data-a="ckopen" data-v="'+esc(id)+'" style="--rc:'+colors[v]+';--sd:'+(aw?SD[aw.st]:'#5a6678')+'"><span class="sqd">'+uniInitial(a)+'</span><span class="sqn"><b>'+esc(a.name)+'</b><small>'+(v?H(AV[v]):mcText('No check'))+'</small></span>'+(star?'<span class="sqm">★</span>':'')+'</button>'}).join('');
 const sq='<div class="tcard2"><div class="tc-h"><h3>'+H('Athletes today')+'<small>'+al.length+' '+H('Athletes')+'</small></h3><button class="tbtn" data-a="go" data-v="check">'+H('Check in')+' ›</button></div>'+(al.length?'<div class="sqsum">'+['READY','LESS','HOLD',''].map(k=>'<span style="--c:'+colors[k]+'"><b>'+(k?counts[k]:counts['']+counts.INC)+'</b> '+mcText(k==='READY'?'Ready':k==='LESS'?'Watch':k==='HOLD'?'Hold':'No check')+'</span>').join('')+'</div><div class="sqg">'+squad+'</div>':'<p>'+H('No athletes yet. Add them once and the check-in, the log and the results fill from there.')+'</p><button class="btn full" data-a="addath">'+H('Add an athlete')+'</button>')+'</div>';
 const quick=[['watch','Stopwatch','#1d2433','◷'],['rest','Rest countdown','#00796b','◴'],['tests','Tests','#C62828','✓'],['meets','Meets','#C55A11','☆'],['plan','Plan','#1F3A93','▥']];
 return head+warn+peak+meet+where+session+sq+'<div class="qas">'+quick.map(([p,l,c,i])=>'<button class="qa" style="--tc:'+c+'" data-a="go" data-v="'+p+'"><span aria-hidden="true">'+i+'</span>'+H(l)+'</button>').join('')+'</div>';
};
const uniBaseAthletes=pages.athletes;
const uniMarks=(id,P)=>{
 const m={};const add=(k,label,v,lower,date,format)=>{if(!Number.isFinite(+v)||+v<=0)return;(m[k]||(m[k]={label,lower,format,values:[]})).values.push({v:+v,date})};
 for(const r of Object.values(R)){if(r.aid!==id)continue;
  if(uniKind==='throws')add(r.ev+'|'+r.imp,T(D.EV[r.ev-1])+' · '+T(r.imp||''),r.dist,false,r.date,v=>nf(v,2)+' m');
  if(uniKind==='jumps')add(r.ev,T(D.EV[r.ev-1]),r.dist,false,r.date,v=>nf(v,2)+' m');
  if(uniKind==='distance'&&BP.valid(+r.ds,+r.v))add(r.ds+'|'+(r.timing||'FAT'),r.ds+' m · '+T(r.timing||'FAT'),r.v,true,r.date,v=>ft(v));
  if(uniKind==='multi')for(const [e,v] of Object.entries(r.m||{}))add(e,T(EN(e)),v,isT(e),r.date,v=>fm(e,v));
 }
 return Object.values(m).map(a=>({...a,values:a.values.sort((a,b)=>a.date.localeCompare(b.date))}));
};
function uniProgress(m){
 if(!m.length)return `<p>${H('No results yet.')}</p>`;
 return m.map((a,i)=>{const v=a.values,lo=Math.min(...v.map(r=>r.v)),hi=Math.max(...v.map(r=>r.v)),W=Math.max(290,Math.min(1080,(main.clientWidth||390)-56));
 return `<div class="ss-progress"><div class="ss-top"><div><b>${esc(a.label)}</b><small>${H(a.lower?'Lower time is better.':'Higher mark is better.')}</small></div><button data-ssp="${i}">⤢ ${ssT('Full screen')}</button></div><div data-ssp="${i}">${ssProgressSvg(a,W,180)}</div><p><b>${H('best')}:</b> ${esc(a.format(a.lower?lo:hi))}</p></div>`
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
 ['season','Season and peaks',P.dead?'':peaks],
 ['weeks','All the weeks',P.dead?'':uniBoard(P,false)],
 ['load','Load each week',P.dead?'':board(P)+totals(P,grp(a.g),false)],
 ['journal','Journal',(a.notes?`<p>${esc(a.notes)}</p>`:'')+(journal||noLog)],
 ['ready','Readiness',ready||noLog],
 ['progress','Progress',uniProgress(marks)],
 ['tests','Tests and results',uniBtn('tests','Tests')+tests+`<details data-k="nr"><summary>+ ${H('New result')}</summary><div>${resForm(id)}</div></details>`+(rs.map(([i,r])=>resRow(i,r)).join('')||noRes)],
 ['done','Planned against done',`<div class="kv"><div><span class="big">${nf(s.dn,1)} / ${nf(s.pl,1)}</span><small>${H({throws:'Throws',jumps:'Foot touches',distance:'km',multi:'Sessions'}[uniKind])}</small></div><div><span class="big">${s.came} / ${s.tot}</span><small>${H('days trained')}</small></div></div><p class="sm">${H('Counted from the days you logged. Missed work is lost: nobody makes it up.')}</p>`],
 ['pb','PBs and targets',uniKind==='multi'?bestTable(id,P):`<div class="uni-pbs">${marksText||noRes}</div>${a.goal?`<p>${H('goal')}: ${esc(a.goal)}</p>`:''}`],
 ['meets','Meets',meetList||`<p>${H('No meets')}</p>`]
 ];
 return `<button class="back" data-a="athclose">‹ ${H('Athletes')}</button><div class="uni-athhero ahero" style="--stage:${f?SD[P.w[f.w-1].st]:'#1f4f99'}"><div class="row"><div class="uni-avatar">${uniInitial(a)}</div><div class="uni-athname"><h1>${esc(a.name)}</h1><p>${D.GR[a.g]}${a.age?', '+esc(a.age)+' '+H('years'):''} · ${esc(evName(P))}</p></div></div><div class="uni-pbs apb">${marksText}</div>${np?`<div class="acd">${mcText('Next peak')}<b>★ ${Math.floor((np.d-today())/7)} ${H('wks')} ${(np.d-today())%7} ${H('days')}</b>${esc(np.nm)} · ${dty(np.d)}</div>`:''}</div>${P.bad?`<div class="warn">${H('Check the peak meets of this athlete.')}</div>`:''}<div class="ajump">${[['graph','Graph'],['week','This week'],['limits','Limits'],['season','Season'],['meets','Meets'],['tests','Tests'],['progress','Progress'],['journal','Journal'],['ready','Readiness'],['pb','PBs']].map(([k,l])=>`<button data-a="unijump" data-v="${k}">${mcText(l)}</button>`).join('')}</div>${graph(P)}${sections.map(([k,l,h])=>uniFold(k,l,h)).join('')}`
}
pages.athletes=()=>{if(ui.ath==='new'||ui.edit)return uniBaseAthletes();if(ui.ath&&A[ui.ath])return uniAth(ui.ath);const al=aList();if(!al.length)return uniBaseAthletes();
 return `<div class="row"><h1>${H('Athletes')}</h1><button class="btn" data-a="addath">+ ${H('Add')}</button></div><div class="key roster-key">${mcStage.slice(1).map((t,i)=>`<span><i class="sw" style="background:${SD[i+1]}"></i>${mcText(t)}</span>`).join('')}</div><div class="acards">${al.map(([id,a])=>{const P=planOf(id),f=P.find(today()),x=f&&P.w[f.w-1],v=advOf((C['d'+iso(today())]||{})[id]);return `<button class="acard uni-roster" data-a="athopen" data-v="${esc(id)}" style="--sd:${x?SD[x.st]:'#5a6678'};--sl:${x?SC[x.st]:'#dfe4ec'}"><span class="av">${uniInitial(a)}</span><span><b>${esc(a.name)}</b><small>${D.GR[a.g]}${a.age?', '+esc(a.age)+' '+H('years'):''} · ${esc(evName(P))}</small>${x?`<span class="stg">${H('Week')} ${x.w} · ${mcText(mcStage[x.st])}</span>`:''}${v?`<small>${H(AV[v])}</small>`:''}</span></button>`}).join('')}</div>`
};
pages.week=()=>{const P=cur();return `<h1>${H('Week')}</h1><div class="groups">${D.GR.map((g,i)=>`<button class="chip ${P.g===i&&!S.ath?'on':''}" data-a="grp" data-v="${i}">${g}</button>`).join('')}</div>${aList().length?`<label class="f">${H('Or one athlete')}<select data-c="path"><option value="">${H('The whole group')}</option>${aList().map(([id,a])=>`<option value="${esc(id)}" ${id===S.ath?'selected':''}>${esc(a.name)}</option>`).join('')}</select></label>`:''}${P.dead?`<p>${H('Outside the season.')}</p>`:weekBlock(P)}`};
const uniMore=pages.more;
pages.more=()=>uniMore().replace(`<h1>${H('More')}</h1>`,`<h1>${H('More')}</h1><div class="row uni-tools">${uniBtn('check','Check in')}${uniBtn('week','Week')}${uniBtn('watch','Stopwatch')}${uniBtn('rest','Rest countdown')}</div>`);
NAV.splice(2,1,['meets','Meets']);ic.meets='<path d="M5 3h14v5c0 5-3 7-7 7S5 13 5 8V3zM5 5H2v3c0 3 2 4 4 4m13-7h3v3c0 3-2 4-4 4M12 15v5m-5 1h10"/>';
const uniGo=act.go;act.go=e=>{ssClose();uniGo(e)};
act.unijump=e=>{const d=e.v==='graph'?$('#gcard'):$('#uni-'+e.v);if(d){d.open=true;d.scrollIntoView({behavior:'smooth',block:'start'})}};
act.unilimits=e=>{const a=A[e.v],p=planOf(e.v);go('limits');ui.lg=uniKind==='distance'?p.g:p.ac;render(true)};
act.unifull=()=>ssOpen();
act.mcweek=e=>{ssClose();ui.w=+e.v;ui.d=-1;if(ui.p==='athletes')ui.open.add('athletes'+ui.ath+':uni-week');render(true);(ui.p==='athletes'?$('#uni-week'):$('#week'))?.scrollIntoView({behavior:'smooth',block:'start'})};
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
