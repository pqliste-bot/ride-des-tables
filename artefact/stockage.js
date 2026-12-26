/* Sauvegarde, variante pour l'artefact claude.ai : base de l'artefact, copie locale en secours.
   Seul fichier du jeu qui dépend de Claude ; il remplace stockage.js à la publication de l'artefact. */
const KEY='ride-v2';
const parseDB=s=>{try{const d=typeof s==='string'?JSON.parse(s):s;if(d&&d.p&&typeof d.p==='object')return d}catch(e){}return null};
let DB=parseDB(store.get(KEY))||{cur:null,p:{}};
const cloud={ref:null,busy:false,dirty:false,timer:0};
const save=()=>{store.set(KEY,JSON.stringify(DB));if(cloud.ref){clearTimeout(cloud.timer);cloud.timer=setTimeout(push,700)}};
async function push(){
  if(!cloud.ref)return;
  if(cloud.busy){cloud.dirty=true;return}
  cloud.busy=true;cloud.dirty=false;
  try{await cloud.ref.set({v:2,json:JSON.stringify(DB),at:Date.now()});syncHint(true)}
  catch(e){if(!e||e.code==='unavailable'||e.code==='resource_exhausted'){cloud.busy=false;setTimeout(push,2000+Math.random()*2000);return}else syncHint(false)}
  cloud.busy=false;if(cloud.dirty)push();
}
function syncHint(ok){const h=$('#syncHint');h.hidden=false;h.textContent=ok?'Joueurs et stats sauvegardés dans ton compte Claude.':'Sauvegarde en ligne indisponible : les joueurs ne sont gardés que sur cet appareil.'}
const answers=p=>Object.values(p.tabs||{}).reduce((s,t)=>s+(t.ok||0)+(t.ko||0),0)+(p.sessions||0);
function mergeDB(remote,local){
  const out={cur:local.cur&&(local.p[local.cur]||remote.p[local.cur])?local.cur:remote.cur,p:{...remote.p}};
  for(const k in local.p)if(!out.p[k]||answers(local.p[k])>answers(out.p[k]))out.p[k]=local.p[k];
  if(!out.p[out.cur])out.cur=Object.keys(out.p)[0]||null;
  return out;
}
const withTimeout=(p,ms)=>Promise.race([p,new Promise((_,r)=>setTimeout(()=>r({code:'timeout'}),ms))]);
async function initSauvegarde(){
  try{
    if(!window.claude||typeof claude.use!=='function'){syncHint(false);return}
    const [db,user]=await Promise.all([claude.use('db'),claude.use('user')]);
    if(!db||!user){syncHint(false);return}
    const id=await user.id();if(!id){syncHint(false);return}
    const ref=db.doc('data/users/'+id+'/ride');
    let snap;
    try{snap=await withTimeout(ref.get(),10000)}catch(e){await new Promise(r=>setTimeout(r,1500));snap=await withTimeout(ref.get(),10000)}
    const remote=snap.exists?parseDB(snap.data().json):null;
    const before=JSON.stringify(DB);
    DB=remote?mergeDB(remote,DB):DB;cloud.ref=ref;store.set(KEY,JSON.stringify(DB));
    if(JSON.stringify(DB)!==before){rhabiller();if(!$('#setup').hidden){loadTables();renderWho();buildRoad()}}
    if(!remote||JSON.stringify(remote)!==JSON.stringify(DB)){if(Object.keys(DB.p).length||remote)await push();else syncHint(true)}else syncHint(true);
  }catch(e){syncHint(false)}
}
const prof=()=>DB.cur&&DB.p[DB.cur]?DB.p[DB.cur]:null;
