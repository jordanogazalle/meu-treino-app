// Login and sync with Firebase, only at the address of the synced app. Rules: docs/domain/data.md.
// Plain script: the page reads the global `Cloud`; the tests load it with require.
const Cloud=(()=>{
// These values name the project and are public. The password and the rules of the database protect the data.
const CONFIG={apiKey:'AIzaSyBBTqGsdUeXUi4x8vlt7kjjL-2xcN5MWJ0',authDomain:'meu-treino-6e61c.firebaseapp.com',projectId:'meu-treino-6e61c',appId:'1:530047661831:web:a0f9eec6b331a798f877a2'};
const SDK='13.5.1';
// The other copies of the page (claude.ai, the test copy, a local page) keep their own way to save.
const active=l=>l.hostname==='jordanogazalle.github.io'?l.pathname.startsWith('/meu-treino-app/'):/^(localhost|127\.0\.0\.1)$/.test(l.hostname)&&new URLSearchParams(l.search).has('nuvem');
const obj=v=>!!v&&typeof v==='object'&&!Array.isArray(v),clean=v=>JSON.parse(JSON.stringify(v));
// The server can return the fields in another order.
const same=(a,b)=>a===b||!!a&&!!b&&typeof a==='object'&&typeof b==='object'&&Array.isArray(a)===Array.isArray(b)&&Object.keys(a).length===Object.keys(b).length&&Object.keys(a).every(k=>k in b&&same(a[k],b[k]));
// The part of `now` that is different from `was`, for a write that keeps the rest; null when nothing changed. `del` marks a field to remove.
function patch(was,now,del){
  const o={};
  for(const k of Object.keys(was))if(!(k in now))o[k]=del;
  for(const[k,v]of Object.entries(now)){
    if(k in was&&obj(was[k])&&obj(v)){const p=patch(was[k],v,del);if(p)o[k]=p}
    else if(!(k in was)||!same(was[k],v))o[k]=v;
  }
  return Object.keys(o).length?o:null;
}
// Keeps `base`, the documents the screens show, and writes only the difference from it.
// A write goes to this device at once and to the server when there is signal, so `set` does not wait for the server.
function sync(col,{del,defer,data,state,refused,ended}){
  let base=null,timer=0;
  const ready=()=>{if(!base)throw new Error('no answer yet')};
  const stop=col.onSnapshot({includeMetadataChanges:true},s=>{
    // An empty answer from the cache does not mean that nothing is saved.
    if(!base&&s.metadata.fromCache&&s.empty)return;
    state({pending:s.metadata.hasPendingWrites});
    clearTimeout(timer);
    // After the write in progress, so the screens and `base` always change together.
    timer=defer(()=>{const l=s.docs.map(c=>[c.id,c.data()]),n=Object.fromEntries(l.map(([id,d])=>[id,clean(d)]));if(base&&same(n,base))return;base=n;data(l)});
  },ended);
  return{stop,
    async set(id,v){ready();const now=clean(v),was=base[id],p=was?patch(was,now,del):now;if(!p)return;clearTimeout(timer);base[id]=now;col.doc(id).set(p,{merge:true}).catch(refused)},
    async del(id){ready();clearTimeout(timer);delete base[id];col.doc(id).delete().catch(refused)}};
}
const load=f=>new Promise((ok,no)=>{const s=document.createElement('script');s.src=`firebase/firebase-${f}-compat.js?v=${SDK}`;s.onload=ok;s.onerror=no;document.head.append(s)});
let auth,db,store,pending=false;
const WHY={'auth/network-request-failed':'Sem internet. Tente de novo quando houver sinal.','auth/too-many-requests':'Muitas tentativas. Espere alguns minutos e tente de novo.','auth/user-disabled':'Este acesso foi desligado.'};
const why=e=>WHY[e&&e.code]||(/invalid-credential|wrong-password|user-not-found|invalid-email|invalid-login/.test(e&&e.code)?'E-mail ou senha errados.':'Não deu certo. Tente de novo.');
// `on`: out(), user(email, store), and the calls of `sync`.
async function start(on){
  await load('app');await Promise.all([load('auth'),load('firestore')]);
  firebase.initializeApp(CONFIG);auth=firebase.auth();auth.languageCode='pt-BR';db=firebase.firestore();
  // Keeps the data and the changes not sent yet in this browser, also after the page closes.
  try{await db.enablePersistence({synchronizeTabs:true})}catch{}
  let was=null;
  auth.onAuthStateChanged(u=>{
    if(was&&(!u||u.uid!==was))return location.reload();
    if(!u)return on.out();
    if(was)return;was=u.uid;
    store=sync(db.collection(`users/${u.uid}/docs`),{...on,del:firebase.firestore.FieldValue.delete(),defer:f=>setTimeout(f),state:s=>{pending=s.pending;on.state(s)}});
    on.user(u.email,store);
  });
}
const login=(mail,pass)=>auth.signInWithEmailAndPassword(mail,pass);
const reset=mail=>auth.sendPasswordResetEmail(mail);
// Leaves no data on this device. With changes not sent yet it refuses, because they would be lost.
async function logout(){
  if(pending)return false;
  store.stop();
  try{await db.terminate();await db.clearPersistence()}catch{}
  await auth.signOut();location.reload();return true;
}
return{on:typeof location!=='undefined'&&active(location),active,patch,sync,start,login,reset,logout,why};
})();
if(typeof module!=='undefined')module.exports=Cloud;
