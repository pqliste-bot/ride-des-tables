/* Sons du jeu, fabriqués à la volée avec Web Audio : aucun fichier à charger.
   Le navigateur n'autorise le son qu'après un premier toucher. SON.couper(true) rend le jeu muet. */
const SON=(()=>{
  const AC=window.AudioContext||window.webkitAudioContext;
  let c=null,sortie,bruit,roue=null,pluie=null,muet=store.get('ride-son')==='0';
  /* iPhone : le mode silencieux coupe Web Audio, sauf si la page se déclare en « lecture ».
     audioSession le demande sur les iOS récents ; la piste muette en boucle l'obtient sur les autres. */
  const IOS=/iP(hone|ad|od)/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
  let piste=null,demande=0,vuT=-1,vuA=0;
  function session(actif){
    try{if(navigator.audioSession)navigator.audioSession.type=actif?'playback':'auto'}catch(e){}
    if(!IOS)return;
    if(actif){
      if(!piste){
        const n=8000,o=new Uint8Array(44+n).fill(128),v=new DataView(o.buffer),t=(p,x)=>[...x].forEach((l,i)=>o[p+i]=l.charCodeAt(0));
        t(0,'RIFF');v.setUint32(4,36+n,true);t(8,'WAVEfmt ');v.setUint32(16,16,true);v.setUint16(20,1,true);v.setUint16(22,1,true);v.setUint32(24,8000,true);v.setUint32(28,8000,true);v.setUint16(32,1,true);v.setUint16(34,8,true);t(36,'data');v.setUint32(40,n,true);
        let b='';o.forEach(x=>b+=String.fromCharCode(x));
        piste=document.createElement('audio');piste.setAttribute('playsinline','');piste.setAttribute('x-webkit-airplay','deny');piste.preload='auto';piste.loop=true;piste.src='data:audio/wav;base64,'+btoa(b);
      }
      if(piste.paused)piste.play().catch(()=>{});
    }else if(piste)piste.pause();
  }
  // à appeler dans un vrai geste (fin de toucher, clic, touche) : iOS refuse le son autrement
  function ouvrir(){
    if(!AC||muet)return;
    session(true);
    const la=performance.now();
    // après un appel ou une mise en veille, iOS peut laisser un contexte « running » dont l'horloge est figée : on repart à neuf
    if(c&&c.state==='running'&&la-vuA>400){if(vuT>=0&&c.currentTime===vuT){c.close().catch(()=>{});c=null}vuA=la;vuT=c?c.currentTime:-1}
    if(!c||c.state==='closed'){
      try{c=new AC()}catch(e){c=null;return}
      vuT=-1;
      const comp=c.createDynamicsCompressor();sortie=c.createGain();sortie.gain.value=.8;sortie.connect(comp);comp.connect(c.destination);
      bruit=c.createBuffer(1,c.sampleRate*2,c.sampleRate);const d=bruit.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1;
      roue=boucle('bandpass',420,.8);pluie=boucle('highpass',2600,.3);
    }
    if(c.state!=='running'){demande=la;c.resume().catch(()=>{})}
  }
  function boucle(type,f,q){const s=c.createBufferSource(),fi=c.createBiquadFilter(),g=c.createGain();s.buffer=bruit;s.loop=true;fi.type=type;fi.frequency.value=f;fi.Q.value=q;g.gain.value=0;s.connect(fi);fi.connect(g);g.connect(sortie);s.start();return {fi,g}}
  // les sons demandés pendant que le contexte démarre partent dès qu'il est prêt
  const pret=()=>c&&!muet&&(c.state==='running'||performance.now()-demande<1000);
  function enveloppe(t,v,att,d){const g=c.createGain();g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(v,t+att);g.gain.exponentialRampToValueAtTime(.0001,t+d);g.connect(sortie);return g}
  // note : fréquence f, vers f2, dans `quand` secondes
  function note(f,d,o={}){if(!pret())return;const {type='triangle',v=.22,quand=0,f2=0,att=.006}=o,t=c.currentTime+quand,s=c.createOscillator();s.type=type;s.frequency.setValueAtTime(f,t);if(f2)s.frequency.exponentialRampToValueAtTime(f2,t+d);s.connect(enveloppe(t,v,att,d));s.start(t);s.stop(t+d+.02)}
  function souffle(d,o={}){if(!pret())return;const {type='bandpass',f=1000,f2=0,q=1,v=.2,quand=0,att=.004}=o,t=c.currentTime+quand,s=c.createBufferSource(),fi=c.createBiquadFilter();s.buffer=bruit;fi.type=type;fi.Q.value=q;fi.frequency.setValueAtTime(f,t);if(f2)fi.frequency.exponentialRampToValueAtTime(f2,t+d);s.connect(fi);fi.connect(enveloppe(t,v,att,d));s.start(t,Math.random());s.stop(t+d+.02)}
  // gamme pentatonique : chaque bonne réponse de suite monte d'un degré
  const GAMME=[0,2,4,7,9],degre=n=>523.25*2**((GAMME[n%5]+12*Math.floor(n/5))/12);
  const cloche=(f,quand=0,v=.2)=>{note(f,.5,{quand,v});note(f*2,.35,{quand,v:v*.4,type:'sine'})};
  const arpege=(l,pas=.075,v=.17)=>l.forEach((n,i)=>cloche(degre(n),i*pas,v));
  const J={
    touche(){note(620,.05,{type:'sine',v:.12})},
    bon(n){const k=Math.min(n-1,10);cloche(degre(k));cloche(degre(k+2),.08,.17)},
    rate(){note(233,.24,{f2:165,v:.2});note(196,.34,{f2:123,quand:.13,v:.2})},
    pop(){souffle(.05,{f:1900,v:.5,q:.7});note(210,.09,{f2:90,v:.3,type:'sine'});souffle(.38,{f:500,f2:1700,v:.1,q:1.4,quand:.05,att:.12})},
    reception(){note(120,.16,{f2:48,v:.55,type:'sine'});souffle(.07,{f:900,v:.35,q:.6});souffle(.05,{f:2400,v:.16,quand:.045})},
    combo(n){const h=Math.min(3,Math.floor(n/5));arpege([0,2,3,5,7].map(x=>x+h),.07);note(98,.5,{type:'sawtooth',v:.07,quand:.3,att:.02});souffle(.6,{type:'highpass',f:5200,v:.12,quand:.3})},
    grand(){arpege([0,2,3,5,7,8,10],.07,.18);[0,2,3].forEach(k=>note(degre(k+5),1.1,{quand:.52,v:.1,att:.02}));souffle(1.2,{type:'highpass',f:4600,v:.17,quand:.5})},
    casse(){[9,7,5,2].forEach((k,i)=>note(degre(k),.14,{quand:i*.055,v:.12,type:'square'}));souffle(.3,{f:3200,f2:700,v:.2,quand:.1})},
    tresor(){[7,8,10,12,14].forEach((k,i)=>note(degre(k),.42,{quand:i*.06,v:.12,type:'sine'}))},
    zone(){note(262,.9,{f2:523,v:.09,type:'sine',att:.2});souffle(.9,{f:400,f2:2600,v:.09,q:1.2,att:.35})},
    glisse(){souffle(.5,{f:2200,f2:500,v:.22,q:2.4});note(900,.4,{f2:300,type:'sine',v:.09})},
    chute(){note(880,.38,{f2:190,type:'sine',v:.14});note(95,.25,{f2:42,quand:.42,v:.6,type:'sine'});souffle(.18,{f:500,v:.4,quand:.42});souffle(.6,{f:1500,f2:500,v:.1,quand:.5});[0,.17,.34].forEach((q,i)=>note(1300+i*160,.12,{quand:.75+q,v:.06,type:'sine'}))},
    tonnerre(){souffle(1.8,{type:'lowpass',f:320,f2:60,v:.75,att:.03})},
    sonnette(){[0,.13].forEach(q=>{note(2093,.4,{quand:q,v:.09,type:'sine'});note(3150,.28,{quand:q,v:.04,type:'sine'})})},
    tic(){note(1050,.045,{type:'square',v:.05})},
    depart(){[0,0,0,5].forEach((k,i)=>cloche(degre(k),i*.16,i===3?.2:.12))},
    fin(st){if(st===3)J.grand();else arpege(st===2?[0,2,3,5]:[2,0,2],.12)},
    tenue(){cloche(degre(4),0,.13);cloche(degre(7),.07,.13)},
  };
  const api={
    get muet(){return muet},
    couper(m){muet=m;store.set('ride-son',m?'0':'1');if(m){session(false);if(c)c.suspend().catch(()=>{})}else{ouvrir();if(pret())J.tenue()}},
    // bruits continus, réglés à chaque image : vitesse, au sol ou en l'air, force de la pluie
    ambiance(vit,sol,averse){if(!pret())return;const t=c.currentTime,k=Math.min(1,Math.abs(vit)/420);roue.g.gain.setTargetAtTime(sol?k*.3:0,t,.04);roue.fi.frequency.setTargetAtTime(260+k*620,t,.06);pluie.g.gain.setTargetAtTime(averse*.13,t,.3)},
  };
  for(const n in J)api[n]=(...a)=>{if(pret())J[n](...a)};
  ['touchend','click','keydown'].forEach(e=>addEventListener(e,ouvrir,{passive:true,capture:true}));
  document.addEventListener('visibilitychange',()=>{if(!c)return;if(document.hidden){if(piste)piste.pause();c.suspend().catch(()=>{})}else if(!muet){vuT=-1;c.resume().catch(()=>{})}});
  return api;
})();
