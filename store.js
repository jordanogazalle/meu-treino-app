// The documents of a local page, and the check of a copy before it is restored. Rules: docs/domain/data.md.
// Plain script: the page reads the global `Store`; the tests load it with require.
const Store=(()=>{
// Reads again before each write, so a tab keeps what another tab saved. A text that cannot be read is never written over.
const local=storage=>{
  const read=()=>storage.treino?JSON.parse(storage.treino):{};
  const change=f=>{const o=read();f(o);storage.treino=JSON.stringify(o)};
  return{read,set:async(id,v)=>change(o=>{o[id]=v}),del:async id=>change(o=>{delete o[id]})};
};
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),none=v=>v===undefined||v===null;
const text=v=>typeof v==='string',opt=(v,f)=>none(v)||f(v),list=f=>v=>Array.isArray(v)&&v.every(f),map=f=>v=>obj(v)&&Object.values(v).every(f);
const date=v=>text(v)&&/^20\d\d-\d\d-\d\d$/.test(v),texts=list(text),days=f=>v=>obj(v)&&Object.keys(v).every(date)&&Object.values(v).every(f);
const meal=m=>obj(m)&&text(m.id)&&text(m.name)&&opt(m.time,text)&&opt(m.items,texts)&&opt(m.week,map(texts));
// Only the shapes that the screens need to draw; the values are text and are checked where they are used.
const SHAPE=[
  [/^_agenda$/,d=>date(d.base)&&opt(d.over,days(text))&&opt(d.last,text)],
  [/^_dieta$/,d=>opt(d.meals,list(meal))&&opt(d.goals,obj)&&opt(d.extra,map(x=>none(x)||obj(x)&&opt(x.items,texts)))&&opt(d.swaps,list(s=>obj(s)&&text(s.t)&&texts(s.items)))&&opt(d.shop,texts)],
  [/^_dia-/,days(l=>obj(l)&&opt(l.done,obj)&&opt(l.ate,texts))],
  [/^_treino-/,days(l=>obj(l)&&opt(l.act,text)&&opt(l.sets,map(Array.isArray)))],
  [/^_peso$/,d=>opt(d.list,list(obj))],
  [/^_compras$/,d=>opt(d.done,texts)],
  [/^_[a-z][\w-]*$/,()=>true],
  // The id of an exercise goes into the page, so it has no other character.
  [/^[a-z\d][\w-]*$/i,d=>text(d.name)&&Array.isArray(d.hist)],
];
// The documents of a copy, or null when the text is not a complete copy.
function parse(t){
  let o;try{o=JSON.parse(t)}catch{return null}
  if(!obj(o)||!Object.keys(o).length)return null;
  return Object.entries(o).every(([id,d])=>{const s=SHAPE.find(([re])=>re.test(id));return s&&obj(d)&&s[1](d)})?o:null;
}
const count=o=>{
  const ids=Object.keys(o),dates=ids.filter(i=>/^_(dia|treino)-/.test(i)).flatMap(i=>Object.keys(o[i]));
  return{exercises:ids.filter(i=>i[0]!=='_').length,meals:((o._dieta||{}).meals||[]).length,days:new Set(dates).size,weights:((o._peso||{}).list||[]).length};
};
// The goals of calories: 'none' while a kind of day has no goal; 'check' when they can be the 2000 that older versions saved by themselves; else 'ok'.
const goalState=d=>{const g=(d||{}).goals||{},v=['F','W','T','TB'].map(k=>+g[k]);return v.some(n=>!(n>0))?'none':!d.goalsOk&&v.every(n=>n===2000)?'check':'ok'};
return{local,parse,count,goalState};
})();
if(typeof module!=='undefined')module.exports=Store;
