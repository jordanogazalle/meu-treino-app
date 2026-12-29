// The 7-day agenda: tennis, boxing, workouts and rest. Rules: docs/domain/agenda.md.
// Plain script: the page reads the global `Agenda`; the tests load it with require.
const Agenda=(()=>{
const day=s=>new Date(s+'T12:00');
const iso=d=>[d.getFullYear(),String(d.getMonth()+1).padStart(2,0),String(d.getDate()).padStart(2,0)].join('-');
const shift=(s,n)=>{const d=day(s);d.setDate(d.getDate()+n);return iso(d)};
// Weekday of boxing (0 = Sunday); -1 = no boxing. Default: Thursday.
const boxDay=ag=>ag.box===undefined?4:+ag.box;
// The 7 days from `from`. Kinds: T tennis, B boxing, TB both, F rest, W:<name> workout.
// `first` is 0 or 1 (see docs/domain/agenda.md); -1 = no tennis.
// `last` and `cnt` are the last workout and the workouts of the week before that day.
function plan(ag,workouts,from){
  if(!ag)return[];
  const ws=workouts.length?workouts:['A','B','C'],end=shift(from,6),out=[];
  let last=ag.last||'',cnt=+ag.cnt||0;
  // A base after `from` happens when the person travels west: go back to `from`, with no workout before the base.
  const back=Math.max(0,Math.round((day(ag.base)-day(from))/864e5));
  for(let d=back?from:ag.base,i=-back;d<=end;d=shift(d,1),i++){
    if(i>0&&day(d).getDay()===1)cnt=0;
    const ten=Math.abs(i%2)===(+ag.first||0),box=day(d).getDay()===boxDay(ag);
    const k=(ag.over||{})[d]||(box?(ten?'TB':'B'):ten?'T':i<0||cnt>=3?'F':'W:'+ws[(ws.indexOf(last)+1)%ws.length]);
    if(d>=from)out.push({d,k,last,cnt});
    if(k[0]==='W'){last=k.slice(2);cnt++}
  }
  return out;
}
// Tennis on day d and every other day after it. Keeps the days before d.
function anchor(ag,workouts,from,d){
  const p=plan(ag,workouts,from),n=p.findIndex(e=>e.d===d),over={};p.slice(0,n).forEach(e=>over[e.d]=e.k);
  return{...ag,base:p[0].d,first:n%2,last:p[0].last,cnt:p[0].cnt,over};
}
// No tennis from `from` on. The order of the workouts and the days changed by hand stay.
function stopTennis(ag,workouts,from){
  const p=plan(ag,workouts,from)[0];
  return{...ag,base:from,first:-1,last:p.last,cnt:p.cnt,over:Object.fromEntries(Object.entries(ag.over||{}).filter(([d])=>d>=from))};
}
return{plan,anchor,stopTennis,boxDay};
})();
if(typeof module!=='undefined')module.exports=Agenda;
