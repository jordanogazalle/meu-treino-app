// Sets done, best set and the summary of the week. Rules: docs/domain/training.md.
// Plain script: the page reads the global `History`; the tests load it with require.
// `logs` is { date: { sets: { exercise id: [{ r: reps, kg }] }, act: kind of day done } }.
const History=(()=>{
const valid=s=>s&&+s.r>0&&(s.kg===null||+s.kg>=0);
// The highest number of a text such as "10 a 12"; null when there is none.
const topReps=t=>{const n=(String(t||'').match(/\d+/g)||[]).map(Number);return n.length?Math.max(...n):null};
const lowReps=t=>{const n=(String(t||'').match(/\d+/g)||[]).map(Number);return n.length?Math.min(...n):null};
const setsOf=(logs,d,id)=>{const l=((logs[d]||{}).sets||{})[id];return Array.isArray(l)?l.filter(valid).map(s=>({r:+s.r,kg:s.kg===null?null:+s.kg})):[]};
const sessions=(logs,id)=>Object.keys(logs).sort().map(d=>({d,sets:setsOf(logs,d,id)})).filter(s=>s.sets.length);
// The last session before day d.
const last=(logs,id,d)=>sessions(logs,id).filter(s=>s.d<d).pop()||null;
// Compares sets of different loads and reps (Epley). Without a load, more reps is better.
const score=s=>s.kg?s.kg*(1+s.r/30):s.r/1000;
// The best set before day d (or of all days).
const best=(logs,id,d)=>{let b=null;for(const s of sessions(logs,id))if(!d||s.d<d)for(const x of s.sets)if(!b||score(x)>score(b))b={...x,d:s.d};return b};
// All the sets of the plan, each with the highest number of reps: time to raise the load.
const reached=(ses,sets,reps)=>{const t=topReps(reps);return!!(ses&&t&&ses.sets.length>=(topReps(sets)||1)&&ses.sets.every(s=>s.r>=t))};
// Time to raise the load `kg` before its date: every rep was done with it, after the last change of load (`since`) and after "Manter" (`rev`).
const ready=(ses,sets,reps,kg,since,rev)=>kg!==null&&reached(ses,sets,reps)&&ses.sets.every(s=>s.kg===kg)&&ses.d>=since&&ses.d>(rev||'');
// Days done from `from` to `to`: gym, tennis and boxing.
function week(logs,from,to){
  const o={W:0,T:0,B:0,sets:0};
  for(const d of Object.keys(logs))if(d>=from&&d<=to){
    const a=String(logs[d].act||''),n=Object.keys(logs[d].sets||{}).reduce((t,id)=>t+setsOf(logs,d,id).length,0);
    o.sets+=n;if(a[0]==='W'||n)o.W++;if(a==='T'||a==='TB')o.T++;if(a==='B'||a==='TB')o.B++;
  }
  return o;
}
return{topReps,lowReps,setsOf,last,best,score,reached,ready,week};
})();
if(typeof module!=='undefined')module.exports=History;
