// Shared source for the Biomechanics event pace references.
// Race shares: Ozari's Coaching Reference Book, REF 200M / 400M RACE / 800M / 1500M SPLITS.
// Cumulative checkpoints are derived from the segments, not independently rounded ratios.
(function(root){
const shares={200:[.2704,.2378,.2418,.25],400:[.25,.2394,.261,.2496],800:[.2435,.25,.25,.2565],1500:[.2599,.2632,.2666,.2103]};
const lens={200:[50,50,50,50],400:[100,100,100,100],800:[200,200,200,200],1500:[400,400,400,300]};
const offset=d=>d<=200?.24:.14;
const bounds={30:[2,40],50:[3,60],60:[4,70],100:[8,100],200:[16,200],400:[38,400],600:[65,600],800:[90,800],1000:[120,1000],1200:[145,1200],1500:[180,1500],2000:[240,2000],3000:[360,3000],5000:[600,5000]};
const valid=(d,t)=>Number.isFinite(t)&&t>0&&(!bounds[d]||(t>=bounds[d][0]&&t<=bounds[d][1]));
const electronic=(d,t,timing='FAT')=>timing==='Hand'?t+offset(d):t;
const seconds=(d,time,rep,pct=1)=>valid(d,time)&&Number.isFinite(rep)&&rep>0&&Number.isFinite(pct)&&pct>0?rep*time/d/pct:null;
function splits(d,time,timing='FAT'){
 if(!valid(d,time))return [];
 const t=timing==='Hand'?time-offset(d):time;
 // time is electronic; hand reference is the supplied workbook convention.
 const ds=lens[d]||Array.from({length:Math.ceil(d/400)},(_,i)=>Math.min(400,d-400*i));
 const ss=shares[d]||ds.map(n=>n/d);
 let m=0,s=0;return ds.map((n,i)=>{m+=n;const prev=s;s=i===ds.length-1?t:t*ss.slice(0,i+1).reduce((a,b)=>a+b,0);return{distance:m,segment:s-prev,time:s}});
}
function conflict(ds,times){for(let i=0;i<ds.length;i++)for(let j=i+1;j<ds.length;j++)if(times[i]>0&&times[j]>0&&ds[j]/times[j]>ds[i]/times[i]*1.025)return true;return false}
const P={shares,lens,offset,valid,electronic,seconds,splits,conflict};
root.BioPace=P;if(typeof module!=='undefined')module.exports=P;
})(typeof window!=='undefined'?window:globalThis);
