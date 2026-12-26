/* Sauvegarde : joueurs et stats restent sur cet appareil, dans le navigateur. */
const KEY='ride-v2';
const parseDB=s=>{try{const d=typeof s==='string'?JSON.parse(s):s;if(d&&d.p&&typeof d.p==='object')return d}catch(e){}return null};
let DB=parseDB(store.get(KEY))||{cur:null,p:{}};
const save=()=>store.set(KEY,JSON.stringify(DB));
const prof=()=>DB.cur&&DB.p[DB.cur]?DB.p[DB.cur]:null;
// mode hors ligne + demande de stockage durable
function initSauvegarde(){
  if('serviceWorker' in navigator)addEventListener('load',()=>navigator.serviceWorker.register('sw.js').catch(()=>{}));
  if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{});
}
