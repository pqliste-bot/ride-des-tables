/* Ride des tables : le jeu (caméra, météo, effets, écrans, questions). */

/* ---------- Route : décors normaux, puis bizarreries pas encore trouvées (par niveau), puis les autres ---------- */
const STEP=220,BASE=290,MAXP=130;
peindreFonds();
const near=$('#near');
const pud=el('g',{id:'puddles',opacity:0},near);
for(let i=0;i<MAXP*.8;i++){const x=60+i*300+srand()*80,y=199+srand()*12,r=13+srand()*16;pud.insertAdjacentHTML('beforeend',`<ellipse cx="${x}" cy="${y}" rx="${r}" ry="3.2" fill="#7fa6c9"/><ellipse cx="${x-r*.25}" cy="${y-.8}" rx="${r*.45}" ry="1" fill="#fff" opacity=".5"/>`)}
const arch=el('g',{transform:'translate(110,182)'},near);
arch.innerHTML=`<rect x="-28" y="-124" width="5" height="124" rx="2" fill="#f4f1ff" ${TRAIT}/><rect x="25" y="-124" width="5" height="124" rx="2" fill="#f4f1ff" ${TRAIT}/><rect x="-37" y="-142" width="76" height="20" rx="5" fill="#ff4d6d" ${TRAIT}/><path d="M-34 -125.6 h70" stroke="#c9304f" stroke-width="3"/><text x="1" y="-127.4" text-anchor="middle" font-family="Bungee,Impact,sans-serif" font-size="12.5" fill="#fff">DÉPART</text>`;
let road=[],propEls=[];
// contour sombre autour d'un décor, assorti au personnage : une copie épaissie glissée dessous
function contour(dessin){
  const c=dessin.cloneNode(true),herite=(e,a)=>{for(;e&&e!==c.parentNode;e=e.parentNode)if(e.getAttribute&&e.getAttribute(a))return e.getAttribute(a);return null};
  c.querySelectorAll('.nothumb,[opacity],[fill-opacity],[fill^="url(#gBeam"],[fill^="url(#gUfo"],[fill^="url(#gPortal"]').forEach(e=>e.remove());
  const traits=[...c.querySelectorAll('path,rect,circle,ellipse,line,text')].map(e=>{const t=e.classList.contains('sst')||(herite(e,'stroke')||'none')!=='none';return [e,herite(e,'fill')==='none',(t?+(herite(e,'stroke-width')||1):0)+2.6]});
  traits.forEach(([e,creux,w])=>{e.style.cssText=`stroke:${INK};stroke-width:${w};stroke-linejoin:round;fill:${creux?'none':INK}`});
  c.querySelectorAll('[filter]').forEach(e=>e.removeAttribute('filter'));
  return c;
}
function buildRoad(){
  propEls.forEach(g=>g.remove());
  const P=prof(),f=new Set(P?P.found:[]),order=[];
  [1,2,3].forEach(t=>order.push(...shuffle(WEIRD.filter(w=>w.tier===t&&!f.has(w.id)))));
  [1,2,3].forEach(t=>order.push(...shuffle(WEIRD.filter(w=>w.tier===t&&f.has(w.id)))));
  road=[...NORMAL,...order];while(road.length<MAXP)road.push(pick(WEIRD));
  propEls=road.map((it,k)=>{const g=el('g',{transform:`translate(${BASE+k*STEP},183)`},near);g.innerHTML=`<ellipse cx="0" cy="1" rx="38" ry="3" fill="#0a0b22" opacity=".2"/><g class="prop"><g>${it.svg}</g></g>`;const pr=g.lastChild;pr.prepend(contour(pr.firstChild));g.style.display='none';return g});
  lastCull=-9999;
}

/* ---------- Personnages ---------- */
const lookActuel=()=>lookPropre(prof()&&prof().look);
const rider=creerRider($('#riderPos'),{look:LOOK_BASE});
const rhabiller=()=>rider.habiller(lookActuel());
const trick=n=>{if(!reduced)rider.jouer(n)};
// l'amie en BMX qui passe au combo x5
const velo=(()=>{
  const g=$('#bmx'),b=el('g',{transform:'scale(.94)'},g);
  const roue=x=>`<g transform="translate(${x} -11.4)"><circle r="10.6" fill="none" stroke="${INK}" stroke-width="4"/><circle r="10.4" fill="none" stroke="#f4f1ff" stroke-width="1"/><g class="ray"><path d="M-9 0 H9 M0 -9 V9 M-6.4 -6.4 L6.4 6.4 M6.4 -6.4 L-6.4 6.4" stroke="#c9ccff" stroke-width=".8"/></g><circle r="2" fill="#ffd23f" ${TRAIT}/></g>`;
  const cadre='M-21 -11.4 L-2 -11.4 L13 -27 L-9 -25 Z M-2 -11.4 L-9 -25 M21 -11.4 L13 -29';
  b.innerHTML=`<ellipse cy="1" rx="30" ry="2.8" fill="#0a0b22" opacity=".3"/>${roue(-21)}${roue(21)}<path d="${cadre}" fill="none" stroke="${INK}" stroke-width="5.4" stroke-linejoin="round" stroke-linecap="round"/><path d="${cadre}" fill="none" stroke="#3ee0a0" stroke-width="2.8" stroke-linejoin="round" stroke-linecap="round"/><path d="M13 -29 L12 -36 L18 -37" fill="none" stroke="${INK}" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><path d="M-15 -27.6 H-4" stroke="${INK}" stroke-width="4" stroke-linecap="round"/>`;
  const p=creerRider(g,{sansPlanche:true,chaussures:'#4dd6ff',look:{skin:3,hair:'queue',hairc:0,top:3,head:'casque',back:'dosnu'}}),rays=b.querySelectorAll('.ray');
  let t=-1;g.style.display='none';
  return {passe(){if(!reduced){t=0;g.style.display=''}},
    animer(dt){if(t<0)return;t+=dt/3.1;if(t>=1){t=-1;g.style.display='none';return}
      const x=-60+t*530,s=Math.max(0,Math.min(1,(t-.5)/.26)),y=Math.sin(s*Math.PI)*46,a=s>0&&s<1?-16+s*30:0,ph=x*.09;
      g.setAttribute('transform',`translate(${x.toFixed(1)} ${(186-y).toFixed(1)}) rotate(${a.toFixed(1)})`);rays.forEach(r=>r.setAttribute('transform',`rotate(${(x*5.4%360).toFixed(1)})`));
      p.animer(dt,260,0,q=>{q.free=1;q.hx=-9;q.crouch=11-y*.08;q.lean=30;q.head=-14;q.f1x=-2+Math.cos(ph)*5;q.f1y=-9+Math.sin(ph)*5;q.f2x=-2-Math.cos(ph)*5;q.f2y=-9-Math.sin(ph)*5;q.ax=12;q.ay=7;q.bx=19;q.by=10;return 'joie'})}};
})();

// état de la partie en cours
const G={pos:0,maxPos:0,newFound:0,loot:[],zones:new Set([0]),fig:-1,locked:true,depuis:0};

/* ---------- Caméra ---------- */
let camX=0,camT=0,camV=0,lastCull=-9999,nearOff=0,zoneCour=-1,ecranCour='setup',secousse=0;
const vue={sc:1,rx:150,x:150,z:1,cx:200};
function layout(){
  const r=$('#scene').getBoundingClientRect();if(!r.width||!r.height)return;
  const sc=Math.max(r.width/400,r.height/220),vw=Math.min(400,r.width/sc),left=(400-vw)/2;
  vue.sc=sc;vue.rx=left+vw*.31;const px=left+vw*.79;nearOff=px-BASE;
  arch.setAttribute('transform',`translate(${(vue.rx-nearOff+(vw>300?46:26)).toFixed(1)},183)`);
  lastCull=-9999;
}
if('ResizeObserver' in window)new ResizeObserver(layout).observe($('#scene'));else addEventListener('resize',layout);
function updateCam(dt){
  if(reduced){camX=camT;camV=0}
  else{const w=4.4;let n=4;while(n--){camV+=(w*w*(camT-camX)-2*w*camV)*dt/4;camX+=camV*dt/4}if(Math.abs(camT-camX)<.2&&Math.abs(camV)<2){camX=camT;camV=0}}
  const mod=(a,b)=>((a%b)+b)%b;
  near.setAttribute('transform',`translate(${(nearOff-camX).toFixed(2)} 0)`);
  $('#far').setAttribute('transform',`translate(${(-mod(camX*.12,T2)).toFixed(2)} 0)`);
  $('#mid').setAttribute('transform',`translate(${(-mod(camX*.35,T2)).toFixed(2)} 0)`);
  $('#dash').setAttribute('stroke-dashoffset',mod(camX,60).toFixed(2));$('#joints').setAttribute('stroke-dashoffset',mod(camX,55).toFixed(2));
  if(Math.abs(camX-lastCull)>15){lastCull=camX;propEls.forEach((g,k)=>{const x=BASE+k*STEP-camX+nearOff;g.style.display=x>-160&&x<560?'':'none'})}
  // cadrage : gros plan au vestiaire, plan moyen dans les menus
  const vest=ecranCour==='vest',z=vest?1.6:ecranCour==='game'?1.08:1.3,x=vest?200:vue.rx,k=reduced?1:1-Math.exp(-dt*6);
  vue.z+=(z-vue.z)*k;vue.x+=(x-vue.x)*k;
  $('#riderPos').setAttribute('transform',`translate(${vue.x.toFixed(2)} 187) scale(${vue.z.toFixed(3)})`);
  const pos=Math.round(camX/STEP);let zi=0;ZONES.forEach((zz,i)=>{if(pos>=zz.de)zi=i});if(zi!==zoneCour)changerZone(zi);
}
function changerZone(i){
  zoneCour=i;document.querySelectorAll('.zone').forEach(g=>g.classList.toggle('on',+g.dataset.z===i));renderMood();
  if(ecranCour==='game'&&!G.zones.has(i)){G.zones.add(i);if(i){const b=$('#zone');b.textContent=ZONES[i].nom;replay(b,'go');SON.zone()}}
}

/* ---------- Météo ---------- */
let mood=1;
const FX={rainUntil:0,stormUntil:0,rainBase:0};
const hex=h=>[1,3,5].map(i=>parseInt(h.slice(i,i+2),16));
const mix=(a,b,t)=>{const A=hex(a),B=hex(b);return 'rgb('+A.map((v,i)=>Math.round(v+(B[i]-v)*t)).join(',')+')'};
function renderMood(){
  const Z=ZONES[Math.max(0,zoneCour)],t=mood>=0?.8+mood*.04:.8+mood*.14,r=document.documentElement.style;
  VARS.forEach((v,i)=>r.setProperty(v,mix(ORAGE[i],Z.c[i],t)));
  if(Z.astre)r.setProperty('--astre',Z.astre);
  const sun=$('#sun');sun.style.opacity=Z.astre?Math.max(0,Math.min(1,(mood+3)/3)):0;sun.style.transform=`translateY(${Math.max(0,-mood)*8}px)`;
  $('#astres').style.opacity=Z.espace?1:zoneCour<=0?.45*t:0;
  const n=Z.espace?2:Math.round(7-4*t);document.querySelectorAll('.cloud').forEach((c,i)=>c.style.opacity=i<n?(Z.espace?.35:.95):0);
  $('#puddles').style.opacity=mood<=-2?Math.min(1,(-mood-1)/3):0;
  FX.rainBase=mood<=-2?(-mood-1)/4:0;
}
function replay(e,cls,others=[]){e.classList.remove(cls,...others);e.getBoundingClientRect();e.classList.add(cls)}
let toastTimer;
function toast(msg,loot){
  msg=msg.replace(/ ([!?…])/g,'\u00a0$1');
  const t=$('#toast');t.classList.toggle('loot',!!loot);
  if(loot){t.innerHTML='<span class="vig"></span><span class="tx"><b></b><i></i></span>';poserVignette(t.querySelector('.vig'),loot);t.querySelector('b').textContent=msg;t.querySelector('i').textContent='Débloqué : '+ACCESSOIRES[loot].nom}
  else t.textContent=msg;
  t.classList.add('show');clearTimeout(toastTimer);toastTimer=setTimeout(()=>t.classList.remove('show'),loot?4200:3000);
}
const palier=n=>n>=10?3:n>=5?2:1;
const COUL=['','#ffd23f','#ff8a3d','#ff5d8f'];
function combo(txt,bad,sub,n=0){
  const c=$('#combo'),p=palier(n),r=$('#rayons');c.className='combo '+(bad?'bad':'p'+p);
  c.innerHTML=[...txt].map((l,i)=>`<b style="--i:${i}">${l===' '?'&nbsp;':l}</b>`).join('')+(sub?`<span class="bonus">${sub}</span>`:'');
  if(bad||reduced)return;
  r.style.setProperty('--c',COUL[p]);replay(r,'go');
  ralenti=performance.now()+(p===3?1100:800);
  const [x,y]=surRider(0,-60);onde(x,y,COUL[p]);if(p>1)setTimeout(()=>onde(x,y,'#ffffff'),130);
  eclats(x,y,14+p*10);
}
// jauge : cinq crans jusqu'au prochain bonus de 10 secondes
function jauge(n,perdu){
  const j=$('#jauge');
  if(perdu){j.className='jauge '+(perdu>=2?'casse p'+palier(perdu):'');return}
  const k=n?(n-1)%5+1:0;j.className='jauge p'+palier(n)+(n>=2?' on':'');j.querySelector('b').textContent='x'+n;
  j.querySelectorAll('i').forEach((e,i)=>e.className=(i<k?'on':'')+(i===k-1?' neuf':''));
  if(n>=2)replay(j,'coup');
}
// une vignette SVG cadrée sur son dessin
function cadrer(svg){try{const b=svg.firstChild.getBBox(),p=3;if(b.width)svg.setAttribute('viewBox',`${b.x-p} ${b.y-p} ${b.width+2*p} ${b.height+2*p}`)}catch(e){}}
function poserVignette(boite,id){boite.innerHTML=`<svg aria-hidden="true"><g>${vignette(id,lookActuel())}</g></svg>`;cadrer(boite.firstChild)}

/* ---------- Particules (positions en pixels, vitesses en pixels par seconde) ---------- */
const cv=$('#fx'),ctx=cv.getContext('2d');let W,H,P=[],emis=0;
function size(){const d=Math.min(2,devicePixelRatio||1);W=innerWidth;H=innerHeight;cv.width=W*d;cv.height=H*d;ctx.setTransform(d,0,0,d,0,0)}
addEventListener('resize',size);size();
const SPRAY=['#ff4d6d','#ffd23f','#4dd6ff','#3ee0a0','#9b6bff','#ffffff'];
const ARC=['#ff4d6d','#ff9b3d','#ffd23f','#3ee0a0','#4dd6ff','#9b6bff'];
let ralenti=0;
let sr={left:0,top:0,width:0,bottom:0};
const surScene=(x,y)=>[sr.left+sr.width/2+(x-200)*vue.sc,sr.bottom-(220-y)*vue.sc];
const surRider=(x,y)=>surScene(vue.x+x*vue.z,187+y*vue.z);
const alea=(a,b)=>a+Math.random()*(b-a);
function etoile(x,y,r,a,c){ctx.save();ctx.translate(x,y);ctx.rotate(a);ctx.fillStyle=c;ctx.beginPath();ctx.moveTo(0,-r);ctx.quadraticCurveTo(0,0,r,0);ctx.quadraticCurveTo(0,0,0,r);ctx.quadraticCurveTo(0,0,-r,0);ctx.quadraticCurveTo(0,0,0,-r);ctx.fill();ctx.restore()}
const DESSIN={
 pluie(p){ctx.strokeStyle='rgba(205,220,255,.6)';ctx.lineWidth=1.4;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+p.vx*.028,p.y+p.vy*.028);ctx.stroke()},
 goutte(p){ctx.fillStyle='rgba(150,195,238,.9)';ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill()},
 confetti(p){ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.scale(1,Math.cos(p.a*2.3));ctx.fillStyle=p.c;ctx.fillRect(-4.5,-3,9,6);ctx.restore()},
 poussiere(p,k){ctx.fillStyle=`rgba(255,246,232,${.5*k})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1.7-k),0,7);ctx.fill()},
 eclat(p,k){etoile(p.x,p.y,p.r*k,p.a,p.c)},
 onde(p,k){ctx.strokeStyle=p.c;ctx.globalAlpha=k;ctx.lineWidth=1+13*k;ctx.beginPath();ctx.arc(p.x,p.y,p.r*(1-k*k),0,7);ctx.stroke();ctx.globalAlpha=1},
 vitesse(p,k){ctx.strokeStyle=`rgba(255,255,255,${.4*k})`;ctx.lineWidth=1.6;ctx.beginPath();ctx.moveTo(p.x,p.y);ctx.lineTo(p.x+p.l,p.y);ctx.stroke()},
 bulle(p,k){ctx.globalAlpha=Math.min(1,k*2);ctx.strokeStyle='#d6f3ff';ctx.fillStyle='rgba(150,225,255,.28)';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(p.x,p.y,p.r,0,7);ctx.fill();ctx.stroke();ctx.fillStyle='#fff';ctx.beginPath();ctx.arc(p.x-p.r*.35,p.y-p.r*.35,p.r*.2,0,7);ctx.fill();ctx.globalAlpha=1},
 feu(p,k){ctx.fillStyle=k>.65?`rgba(255,226,110,${k})`:k>.35?`rgba(255,130,40,${k+.15})`:`rgba(225,60,60,${k+.1})`;ctx.beginPath();ctx.arc(p.x,p.y,p.r*k,0,7);ctx.fill()},
 arc(p,k){ctx.globalAlpha=Math.min(1,k*1.6)*.9;ARC.forEach((c,i)=>{ctx.fillStyle=c;ctx.fillRect(p.x-p.r,p.y+i*p.h,p.r*2,p.h+.5)});ctx.globalAlpha=1},
 etoile(p,k){etoile(p.x,p.y,p.r*Math.sin(k*Math.PI),p.a,p.c)},
};
const ajouter=(k,x,y,o)=>{if(P.length<600)P.push({k,x,y,vx:0,vy:0,g:0,a:0,va:0,v:0,d:0,...o})};
function poussiere(n,x=0){if(reduced)return;const [X,Y]=surRider(x,0);for(let i=0;i<n;i++){const s=i%2?1:-1;ajouter('poussiere',X+s*alea(4,24)*vue.sc,Y,{vx:s*alea(20,120),vy:alea(-60,-8),g:60,r:alea(3,7),d:alea(.35,.7)})}}
const onde=(x,y,c)=>ajouter('onde',x,y,{c,r:190*vue.sc/1.9,d:.65});
function eclats(x,y,n=16){for(let i=0;i<n;i++){const a=Math.random()*7,v=alea(60,240);ajouter('eclat',x,y,{vx:Math.cos(a)*v,vy:Math.sin(a)*v,g:120,r:alea(6,13),d:alea(.5,1.1),va:alea(-4,4),c:pick(SPRAY)})}}
function trainee(dt){
  const t=ACCESSOIRES[rider.L().trail].t;if(!t||reduced)return;
  const vit=Math.abs(camV)+(ecranCour==='vest'?190:ecranCour==='setup'?60:0);emis+=dt*Math.min(1,vit/160)*(t==='arc'?70:t==='feu'?60:26);
  while(emis>1){emis--;const [x,y]=surRider(-24,-7-rider.etat.y),fil=ecranCour==='game'?0:-190,s=vue.sc*vue.z;
    if(t==='bulle')ajouter('bulle',x,y+alea(-6,4)*s,{vx:fil+alea(-30,10),vy:alea(-55,-15),r:alea(2,6)*s*.7,d:alea(.8,1.6)});
    if(t==='feu')ajouter('feu',x+alea(-2,3)*s,y+alea(-2,5)*s,{vx:fil+alea(-40,0),vy:alea(-70,-10),r:alea(3,6.5)*s*.8,d:alea(.3,.7)});
    if(t==='arc')ajouter('arc',x,y-3*s,{vx:fil,r:3.2*s,h:1.7*s,d:.8});
    if(t==='etoile')ajouter('etoile',x,y+alea(-12,6)*s,{vx:fil+alea(-20,20),vy:alea(-20,20),r:alea(4,9)*s*.7,va:alea(-3,3),d:alea(.6,1.3),c:pick(['#ffe28a','#fff','#b9c8ff'])})}
}
// le combo se voit sur la planche : étincelles, puis flammes, puis arc-en-ciel
let chaud=0;
function feuDeCombo(dt){
  const n=G.good||0;if(reduced||ecranCour!=='game'||n<3)return;
  const roule=Math.min(1,Math.abs(camV)/200),s=vue.sc*vue.z,p=palier(n);chaud+=dt*(p===1?26*roule:p===2?14+46*roule:20+60*roule);
  while(chaud>1){chaud--;const bx=pick([-15,15])+alea(-4,4),[x,y]=surRider(bx,-2-rider.etat.y);
    if(p===1)ajouter('eclat',x,y,{vx:alea(-160,-30),vy:alea(-150,-20),g:420,r:alea(2,4.5)*s*.6,d:alea(.25,.5),c:pick(['#ffd23f','#fff'])});
    else ajouter('feu',x,y,{vx:alea(-30,10),vy:alea(-95,-25),r:alea(2.4,5.2)*s*.8,d:alea(.28,.6)});
    if(p===3&&roule>.15)ajouter('arc',surRider(-24,0)[0],y-9*s,{r:4*s,h:1.5*s,d:.6})}
}
let avant=performance.now(),pense=0;
function frame(){
  const now=performance.now(),dt=Math.min(.05,(now-avant)/1000)||.016;avant=now;
  sr=$('#scene').getBoundingClientRect();updateCam(dt);
  const attend=ecranCour==='game'&&!G.locked&&now-G.depuis>5500;pense+=((attend?1:0)-pense)*(1-Math.exp(-dt*5));
  const ev=rider.animer(reduced?0:now<ralenti?dt*.62:dt,camV,camX,q=>{if(pense>.02){const k=pense;q.ax+=(3-q.ax)*k;q.ay+=(-5-q.ay)*k;q.lean+=(2-q.lean)*k;q.head+=(7-q.head)*k}return pense>.4?'pense':null});
  ev.forEach(e=>{if(e==='pop'){poussiere(6,-16);SON.pop()}else{const p=ecranCour==='game'?palier(G.good||0):1;poussiere(10+p*6);secousse=.7+p*.45;SON.reception();if(p>1)onde(...surRider(0,0),COUL[p])}});
  secousse*=Math.exp(-dt*9);$('#svg').style.transform=secousse>.02?`translateY(${(Math.sin(now*.05)*secousse*3+secousse*3).toFixed(1)}px)`:'';
  velo.animer(dt);trainee(dt);feuDeCombo(dt);
  ctx.clearRect(0,0,W,H);
  let r=FX.rainBase;if(now<FX.rainUntil)r=Math.max(r,.55);if(now<FX.stormUntil)r=1;SON.ambiance(camV,rider.etat.y<2,r);if(reduced)r*=.4;
  for(let n=r*300*dt;n>0;n--)if(Math.random()<n)ajouter('pluie',sr.left+Math.random()*(sr.width+120),-20,{vx:-120,vy:alea(560,860)});
  if(!reduced&&camV>170&&Math.random()<dt*26)ajouter('vitesse',sr.left+sr.width*alea(.5,1.1),sr.top+(sr.bottom-sr.top)*alea(.2,.8),{vx:-1100,l:alea(30,90),d:.45});
  const fond=camV*vue.sc;
  P=P.filter(p=>{
    p.v+=dt;p.vy+=p.g*dt;const solidaire=p.k!=='confetti'&&p.k!=='pluie'&&p.k!=='vitesse';p.x+=(p.vx-(solidaire?fond:0))*dt;p.y+=p.vy*dt;p.a+=p.va*dt;
    const k=p.d?1-p.v/p.d:1;if(k<=0)return false;
    DESSIN[p.k](p,k);
    return p.k==='pluie'?p.y<sr.bottom-24*vue.sc:p.k==='goutte'?p.y<p.sol:p.y<H+20;
  });
  requestAnimationFrame(frame);
}
function confetti(n=130){if(reduced)n=30;for(let i=0;i<n;i++)ajouter('confetti',Math.random()*W,-10-Math.random()*H*.3,{vx:alea(-120,120),vy:alea(0,120),g:260*alea(.6,1),a:Math.random()*6,va:alea(-8,8),c:pick(SPRAY)})}
function splash(){const [x,y]=surRider(0,0);for(let i=0;i<30;i++)ajouter('goutte',x,y,{vx:alea(-200,200),vy:alea(-420,-160),g:900,r:alea(1.6,3.4),sol:y+6})}

/* ---------- Avancer / reculer ---------- */
function move(dir){
  G.pos=Math.max(0,G.pos+dir);camT=G.pos*STEP;
  if(G.pos>G.maxPos){
    G.maxPos=G.pos;const it=road[G.pos],Pr=prof(),k=G.pos;
    if(it&&it.id){
      if(Pr&&!Pr.found.includes(it.id)){
        Pr.found.push(it.id);G.newFound++;G.loot.push(it.id);(Pr.neuf=Pr.neuf||[]).push(it.id);save();
        setTimeout(()=>{toast(it.msg,it.id);SON.tresor();const g=propEls[k]&&propEls[k].querySelector('.prop');if(g)replay(g,'hello');const [x,y]=surScene(nearOff+BASE,130);eclats(x,y)},700);
      }else setTimeout(()=>toast(it.msg),650);
    }
  }
}
const PETITES=['ollie','grab','shove','manual'];
const GRANDES={3:['kick','Kickflip'],5:['spin','360'],7:['double','Double flip'],10:['flip','Backflip'],12:['tre','360 flip']};
function onGood(n){
  move(1);jauge(n);SON.bon(n);
  const bonus=n>=5&&n%5===0,f=GRANDES[n]||(bonus?GRANDES[n%10?5:10]:n>12&&n%4===0?GRANDES[n%3?12:7]:null);
  if(bonus){G.left+=10;replay($('#hudTime'),'bonus')}
  if(f){
    trick(f[0]);combo(f[1]+' x'+n,false,bonus?'+10 s':'',n);n>=10?SON.grand():SON.combo(n);
    if(n===5||n===15){velo.passe();setTimeout(SON.sonnette,900)}
    if(n>=10)confetti(n>=20?200:130);
  }
  else if(n===1)trick('push');
  else{G.fig=(G.fig+1)%PETITES.length;trick(PETITES[G.fig])}
}
function onBad(n,perdu){
  move(-1);jauge(0,perdu||1);SON.rate();$('#combo').innerHTML='';
  if(perdu>=3){setTimeout(SON.casse,120);const [x,y]=surScene(200,205);for(let i=0;i<18;i++)ajouter('eclat',sr.left+alea(15,110),y,{vx:alea(-90,160),vy:alea(-260,-60),g:700,r:alea(4,9),va:alea(-5,5),d:.9,c:COUL[palier(perdu)]})}
  if(n===3){trick('wobble');SON.glisse();FX.rainUntil=performance.now()+4500;setTimeout(splash,150);combo('Glissade',true);toast('Ça glisse, attention aux flaques !')}
  else if(n===5){trick('bail');SON.chute();combo('Chute !',true);toast('Le skate s’échappe… on remonte dessus.')}
  else if(n>=10&&n%5===0){trick('bail');SON.tonnerre();FX.stormUntil=performance.now()+5000;replay($('#flash'),'go');combo('Averse !',true);toast('Averse sur la route. On sèche et on repart !')}
  else trick('wobble');
}

/* ---------- Écran de départ ---------- */
let selected=new Set();
const tablesEl=$('#tables');
for(let t=2;t<=9;t++){
  const b=document.createElement('button');b.className='tbl';b.textContent=t;b.setAttribute('aria-label','Table de '+t);b.setAttribute('aria-pressed','false');
  b.onclick=()=>{selected.has(t)?selected.delete(t):selected.add(t);b.setAttribute('aria-pressed',selected.has(t));refreshSetup()};
  tablesEl.appendChild(b);
}
function loadTables(){const Pr=prof();selected=new Set(Pr?Pr.tables:[]);tablesEl.querySelectorAll('.tbl').forEach((b,i)=>b.setAttribute('aria-pressed',selected.has(i+2)))}
function refreshSetup(){
  const Pr=prof(),n=selected.size;
  if(Pr){const before=JSON.stringify(Pr.tables||[]);Pr.tables=[...selected];if(JSON.stringify(Pr.tables)!==before)save()}
  $('#startBtn').disabled=!n||!Pr;
  $('#setupHint').textContent=!Pr?'Ajoute ton prénom.':n?'Session de 5 minutes':'Choisis au moins une table.';
  $('#allBtn').textContent=n===8?'Tout enlever':'Tout sélectionner';
  $('#bilanBtn').disabled=$('#collBtn').disabled=$('#vestBtn').disabled=!Pr;
}
function renderWho(){
  const c=$('#chips');c.innerHTML='';
  Object.keys(DB.p).forEach(n=>{
    const b=document.createElement('button');b.className='chip';b.textContent=n;b.setAttribute('aria-pressed',n===DB.cur);
    b.onclick=()=>{DB.cur=n;save();loadTables();renderWho();buildRoad();rhabiller();trick('salut')};c.appendChild(b);
  });
  const a=document.createElement('button');a.className='chip add';a.textContent='+ Ajouter';
  a.onclick=()=>{$('#newp').hidden=false;$('#nameIn').focus()};c.appendChild(a);
  if(!Object.keys(DB.p).length)$('#newp').hidden=false;
  refreshSetup();
}
function addProfile(){
  const n=$('#nameIn').value.trim().slice(0,14);if(!n)return;
  if(!DB.p[n])DB.p[n]={dist:0,combo:0,sessions:0,found:[],ops:{},tabs:{},tables:[]};
  DB.cur=n;save();$('#nameIn').value='';$('#newp').hidden=true;loadTables();renderWho();buildRoad();rhabiller();trick('cheer');
}
$('#addBtn').onclick=addProfile;
$('#nameIn').addEventListener('keydown',e=>{if(e.key==='Enter')addProfile()});
$('#allBtn').onclick=()=>{const all=selected.size<8;selected=new Set(all?[2,3,4,5,6,7,8,9]:[]);tablesEl.querySelectorAll('.tbl').forEach(b=>b.setAttribute('aria-pressed',all));refreshSetup()};
const SCREENS=['setup','game','end','bilan','coll','vest'];
function show(id){ecranCour=id;$('.app').classList.toggle('vest',id==='vest');SCREENS.forEach(s=>$('#'+s).hidden=s!==id);if(id==='setup')renderWho()}

/* ---------- Bilan ---------- */
function renderBilan(){
  const Pr=prof();if(!Pr)return;
  $('#bName').textContent=DB.cur;
  $('#bInfo').textContent=`${Pr.sessions} session${Pr.sessions>1?'s':''}, record ${Pr.dist} m, meilleur combo x${Pr.combo}, ${Pr.found.length} / ${WEIRD.length} bizarreries.`;
  const tb=$('#bTables');tb.innerHTML='';
  for(let t=2;t<=9;t++){
    const o=Pr.tabs[t],row=document.createElement('div');row.className='trow';
    if(!o||o.ok+o.ko===0)row.innerHTML=`<span>Table de ${t}</span><div class="bar"></div><span class="pct">–</span>`;
    else{const pc=Math.round(100*o.ok/(o.ok+o.ko)),col=pc>=85?'var(--ok)':pc>=60?'var(--accent)':'var(--ko)';
      row.innerHTML=`<span>Table de ${t}</span><div class="bar"><i style="width:${pc}%;background:${col}"></i></div><span class="pct">${pc} %</span>`}
    tb.appendChild(row);
  }
  const weak=Object.entries(Pr.ops).map(([k,o])=>({k,o,w:o.ko-o.ok/2})).filter(x=>x.o.ko>0&&x.w>0).sort((a,b)=>b.w-a.w).slice(0,8);
  const ul=$('#bWeak');ul.innerHTML='';
  if(!weak.length)ul.innerHTML='<li>Rien à retravailler pour l’instant. Bravo !</li>';
  weak.forEach(({k,o})=>{const [lo,hi]=k.split('-').map(Number),li=document.createElement('li');
    li.innerHTML=`<b>${hi} × ${lo} = ${hi*lo}</b> <small>${o.ko} erreur${o.ko>1?'s':''} sur ${o.ok+o.ko} essai${o.ok+o.ko>1?'s':''}</small>`;ul.appendChild(li)});
  const d=$('#bDel');d.textContent='Supprimer ce profil';d.dataset.armed='';
}
$('#bDel').onclick=e=>{
  const b=e.currentTarget;
  if(!b.dataset.armed){b.dataset.armed='1';b.textContent='Toucher encore pour supprimer '+DB.cur;return}
  delete DB.p[DB.cur];DB.cur=Object.keys(DB.p)[0]||null;save();loadTables();buildRoad();rhabiller();show('setup');
};

/* ---------- Collection ---------- */
function renderColl(){
  const Pr=prof(),f=new Set(Pr?Pr.found:[]);
  $('#cCount').textContent=`${f.size} / ${WEIRD.length} découvertes.`+(f.size<WEIRD.length?' Va plus loin sur la route pour trouver les autres !':' Collection complète, bravo !');
  const g=$('#cGrid');g.innerHTML='';
  WEIRD.forEach(w=>{const has=f.has(w.id),d=document.createElement('div');d.className='citem'+(has?'':' locked');
    d.innerHTML=`<svg aria-hidden="true"><g>${w.svg}</g></svg><span>${has?w.name:'???'}</span>${has?`<small>${ACCESSOIRES[w.id].nom}</small>`:''}`;g.appendChild(d)});
  requestAnimationFrame(()=>g.querySelectorAll('svg').forEach(s=>{cadrer(s)}));
}
let backTo='setup';
const openBilan=from=>{backTo=from;renderBilan();show('bilan')};
const openColl=from=>{backTo=from;show('coll');renderColl()};
$('#bilanBtn').onclick=()=>openBilan('setup');$('#collBtn').onclick=()=>openColl('setup');
$('#endBilan').onclick=()=>openBilan('end');$('#endColl').onclick=()=>openColl('end');
$('#bBack').onclick=$('#cBack').onclick=()=>show(backTo);
$('#menuBtn').onclick=()=>show('setup');

/* ---------- Vestiaire : un accessoire par décor trouvé ---------- */
let rayon='style';
const debloque=id=>ACCESSOIRES[id].base||!!(prof()&&prof().found.includes(id));
function choisir(cle,val,figure){
  const Pr=prof();if(!Pr)return;Pr.look={...lookActuel(),[cle]:val};save();rhabiller();SON.tenue();trick(figure);renderVest();
}
function renderVest(){
  const Pr=prof(),L=lookActuel(),neuf=new Set(Pr&&Pr.neuf||[]),ids=Object.keys(ACCESSOIRES);
  $('#vCount').textContent=WEIRD.filter(w=>debloque(w.id)).length+' / '+WEIRD.length+' accessoires. Chaque décor trouvé sur la route en débloque un.';
  const o=$('#vTabs');o.innerHTML='';
  [['style','Style'],...CASES].forEach(([k,nom])=>{const b=document.createElement('button');b.className='chip';b.textContent=nom;b.setAttribute('aria-pressed',k===rayon);
    if(ids.some(i=>ACCESSOIRES[i].slot===k&&neuf.has(i)))b.classList.add('neuf');
    b.onclick=()=>{rayon=k;renderVest();$('#vGrid').scrollTop=0};o.appendChild(b)});
  const actif=o.querySelector('[aria-pressed="true"]');o.scrollLeft=actif.offsetLeft-o.clientWidth/2+actif.clientWidth/2;
  const g=$('#vGrid');g.innerHTML='';g.className=rayon==='style'?'vstyle':'cgrid';
  if(rayon==='style'){
    const rang=(titre,cle,liste)=>{const p=document.createElement('p');p.className='label';p.textContent=titre;g.appendChild(p);const r=document.createElement('div');r.className='pastilles';
      liste.forEach(([val,nom,coul])=>{const b=document.createElement('button');b.className=coul?'pastille':'chip';if(coul){b.style.background=coul;b.setAttribute('aria-label',titre+' '+nom)}else b.textContent=nom;b.setAttribute('aria-pressed',L[cle]===val);b.onclick=()=>choisir(cle,val,'salut');r.appendChild(b)});g.appendChild(r)};
    rang('Peau','skin',PEAUX.map((c,i)=>[i,i+1,c]));rang('Coiffure','hair',Object.keys(COIFFURES).map(k=>[k,COIFFURES[k].nom]));
    rang('Cheveux','hairc',CHEVEUX_COUL.map((c,i)=>[i,i+1,c]));rang('Sweat','top',SWEATS.map((c,i)=>[i,i+1,c]));
    if(ACCESSOIRES[L.head].cache){const n=document.createElement('p');n.className='sub left';n.textContent='Pour bien voir la coiffure, choisis « Sans rien » dans Tête.';g.appendChild(n)}
    return;
  }
  const fig={board:'kick',trail:'grab',back:'spin',fit:'cheer',head:'cheer',face:'salut'}[rayon];
  const liste=ids.filter(i=>ACCESSOIRES[i].slot===rayon);
  [...liste.filter(debloque),...liste.filter(i=>!debloque(i))].forEach(id=>{
    const a=ACCESSOIRES[id],ok=debloque(id),b=document.createElement('button');b.className='citem'+(ok?'':' locked')+(neuf.has(id)?' neuf':'');b.disabled=!ok;b.setAttribute('aria-pressed',L[rayon]===id);
    b.innerHTML='<div class="vig"></div><span></span>';b.lastChild.textContent=ok?a.nom:'Décor à trouver';g.appendChild(b);poserVignette(b.firstChild,id);
    b.onclick=()=>choisir(rayon,id,fig)});
  if(Pr&&neuf.size&&liste.some(i=>neuf.has(i))){Pr.neuf=Pr.neuf.filter(i=>!liste.includes(i));save()}
}
const openVest=from=>{backTo=from;show('vest');renderVest()};
$('#vestBtn').onclick=()=>openVest('setup');$('#vBack').onclick=()=>show(backTo);
$('#endVest').onclick=$('#lootBtn').onclick=()=>{if(G.loot.length)rayon=ACCESSOIRES[G.loot[G.loot.length-1]].slot;openVest('end')};

/* ---------- Jeu ---------- */
const PRAISE=['Propre !','Clean !','Grind !','Bien posé !','Stylé !','Ça roule !','Nickel !'];
const DURATION=300;
const opKey=(a,b)=>Math.min(a,b)+'-'+Math.max(a,b);
function makeQ(t,n,retry){const sw=Math.random()<.5,a=sw?n:t,b=sw?t:n,r=Math.random();return {t,a,b,c:a*b,hide:r<.55?'c':r<.8?'b':'a',retry:!!retry}}
// une manche = toutes les opérations des tables choisies ; les opérations souvent ratées reviennent plus souvent
function newRound(){
  const Pr=prof(),d=[];
  for(const t of G.tables)for(let n=1;n<=10;n++){
    d.push(makeQ(t,n));
    const o=Pr&&Pr.ops[opKey(t,n)],extra=o?Math.max(0,Math.min(2,Math.ceil(o.ko-o.ok/2))):0;
    for(let e=0;e<extra;e++)d.push(makeQ(t,n));
  }
  shuffle(d);
  for(let i=1;i<d.length;i++)if(opKey(d[i].a,d[i].b)===opKey(d[i-1].a,d[i-1].b)){const j=rnd(d.length);[d[i],d[j]]=[d[j],d[i]]}
  return d;
}
function distractors(q){
  const ans=q[q.hide],s=new Set();let c;
  if(q.hide==='c')c=[ans+q.a,ans-q.a,ans+q.b,ans-q.b,ans+1,ans-1,ans+2,ans-2,ans+10,ans-10,(q.a+1)*(q.b+1)-1];
  else c=[ans+1,ans-1,ans+2,ans-2,ans+3,ans-3];
  for(const v of shuffle(c)){if(v>0&&v!==ans&&(q.hide==='c'||v<=10))s.add(v);if(s.size===3)break}
  for(let k=1;s.size<3;k++)s.add(ans+k);
  return [...s];
}
function start(){
  G.tables=[...selected];
  Object.assign(G,{i:0,score:0,answered:0,good:0,bad:0,best:0,mistakes:new Map(),left:DURATION,ended:false,lastWrong:false,pos:0,maxPos:0,newFound:0,loot:[],zones:new Set([0]),fig:-1,depuis:performance.now()});
  G.deck=newRound();
  buildRoad();camT=0;camX=0;camV=0;mood=1;P=[];show('game');changerZone(0);jauge(0);$('#combo').innerHTML='';SON.depart();
  clearInterval(G.timer);G.timer=setInterval(tick,1000);
  next();
}
function tick(){G.left--;if(G.left<=5&&G.left>0)SON.tic();updateHud();if(G.left<=0)end(true)}
const ic=n=>`<svg class="ic" aria-hidden="true"><use href="#i-${n}"/></svg>`;
function updateHud(){
  $('#hudDist').innerHTML=ic('lieu')+'<b>'+G.pos*10+' m</b>';
  $('#hudProg').innerHTML=ic('etoile')+G.score;
  const m=Math.max(0,G.left);$('#hudTime').innerHTML=ic('temps')+Math.floor(m/60)+':'+String(m%60).padStart(2,'0');
}
function next(){
  if(G.ended)return;
  if(G.i>=G.deck.length){
    const r=newRound(),last=G.deck[G.deck.length-1];
    if(r.length>1&&last&&opKey(r[0].a,r[0].b)===opKey(last.a,last.b))[r[0],r[1]]=[r[1],r[0]];
    G.deck.push(...r);
  }
  const q=G.cur=G.deck[G.i];q.ans=q[q.hide];G.locked=false;G.typed='';G.depuis=performance.now();
  $('#game').classList.remove('ok','ko');$('#feedback').textContent='';
  let p=.2+.5*Math.min(1,G.score/12)+(G.good>=3?.15:0);if(G.lastWrong)p=0;
  G.mode=Math.random()<Math.min(p,.8)?'key':'qcm';
  const part=k=>k===q.hide?'<span class="hole" id="hole">?</span>':q[k];
  $('#question').innerHTML=part('a')+' × '+part('b')+' = '+part('c');
  const ch=$('#choices'),kp=$('#keypad');
  if(G.mode==='qcm'){
    ch.innerHTML='';
    shuffle([q.ans,...distractors(q)]).forEach(v=>{const b=document.createElement('button');b.className='choice';b.textContent=v;b.onclick=()=>answer(v,b);ch.appendChild(b)});
    ch.hidden=false;kp.hidden=true;
  }else{ch.hidden=true;kp.hidden=false}
  updateHud();
}
['1','2','3','4','5','6','7','8','9','del','0','ok'].forEach(k=>{
  const b=document.createElement('button');b.className='key'+(k==='del'?' del':k==='ok'?' ok':'');b.dataset.k=k;
  b.textContent=k==='del'?'⌫ Effacer':k==='ok'?'Valider':k;if(k==='del')b.setAttribute('aria-label','Effacer');
  $('#keypad').appendChild(b);
});
$('#keypad').addEventListener('click',e=>{const b=e.target.closest('button');if(b)press(b.dataset.k)});
function press(k){
  if(G.locked||G.mode!=='key')return;
  if(k==='ok'){if(G.typed)answer(+G.typed);return}
  if(k==='del')G.typed=G.typed.slice(0,-1);else if(G.typed.length<3)G.typed+=k;
  $('#hole').textContent=G.typed||'?';SON.touche();
}
document.addEventListener('keydown',e=>{
  if($('#game').hidden)return;
  if(/^[0-9]$/.test(e.key))press(e.key);
  else if(e.key==='Backspace')press('del');
  else if(e.key==='Enter'&&G.mode==='key'){e.preventDefault();press('ok')}
});
function answer(v,btn){
  if(G.locked||G.ended)return;G.locked=true;G.answered++;
  const q=G.cur,ok=v===q.ans,Pr=prof();
  $('#hole').textContent=q.ans;
  if(G.mode==='qcm')$('#choices').querySelectorAll('.choice').forEach(b=>{
    if(+b.textContent===q.ans)b.classList.add('right');else if(b===btn)b.classList.add('wrong');b.disabled=true});
  if(Pr){
    const k=opKey(q.a,q.b),o=Pr.ops[k]||(Pr.ops[k]={ok:0,ko:0}),tt=Pr.tabs[q.t]||(Pr.tabs[q.t]={ok:0,ko:0});
    if(ok){o.ok++;tt.ok++}else{o.ko++;tt.ko++}save();
  }
  if(ok){
    G.score++;G.good++;G.bad=0;G.best=Math.max(G.best,G.good);G.lastWrong=false;mood=Math.min(5,mood+1);
    $('#game').classList.add('ok');$('#feedback').textContent=pick(PRAISE);onGood(G.good);
  }else{
    const perdu=G.good;G.bad++;G.good=0;G.lastWrong=true;mood=Math.max(-5,mood-1);
    $('#game').classList.add('ko');$('#feedback').textContent='Raté ! '+q.a+' × '+q.b+' = '+q.c;
    const lo=Math.min(q.a,q.b),hi=Math.max(q.a,q.b);G.mistakes.set(lo+'-'+hi,hi+' × '+lo+' = '+q.c);
    // révision ciblée : l'opération ratée revient deux fois dans les questions suivantes
    if(!q.retry){
      G.deck.splice(Math.min(G.deck.length,G.i+3+rnd(3)),0,makeQ(q.t,q.t===q.a?q.b:q.a,true));
      G.deck.splice(Math.min(G.deck.length,G.i+9+rnd(4)),0,makeQ(q.t,q.t===q.a?q.b:q.a,true));
    }
    onBad(G.bad,perdu);
  }
  renderMood();G.i++;updateHud();
  setTimeout(next,ok?1000:2200);
}
function end(timeUp){
  if(G.ended)return;G.ended=true;clearInterval(G.timer);
  const ratio=G.answered?G.score/G.answered:0,st=ratio>=.9?3:ratio>=.7?2:1,Pr=prof(),dist=G.pos*10;
  const recD=Pr?Pr.dist:0,recC=Pr?Pr.combo:0;
  if(Pr){Pr.sessions++;Pr.dist=Math.max(Pr.dist,dist);Pr.combo=Math.max(Pr.combo,G.best);save()}
  $('#stars').innerHTML=[0,1,2].map(i=>'<span class="'+(i<st?'on':'')+'">★</span>').join('');
  $('#stars').setAttribute('aria-label',st+' étoile'+(st>1?'s':'')+' sur 3');
  $('#endTitle').textContent=st===3?'Ride légendaire !':st===2?'Belle session !':'Continue à rider !';
  $('#endScore').textContent=G.score+' bonne'+(G.score>1?'s':'')+' réponse'+(G.score>1?'s':'')+' sur '+G.answered;
  $('#endDist').textContent='Distance : '+dist+' m'+(dist>recD?' (nouveau record !)':' (record : '+recD+' m)');
  $('#endSub').textContent=(timeUp?'Temps écoulé. ':'')+'Meilleur combo : x'+G.best+(G.best>recC&&G.best>2?' (record !)':'');
  const nf=Pr?Pr.found.length:0;
  $('#endFound').textContent=(G.newFound?G.newFound+' nouvelle'+(G.newFound>1?'s':'')+' bizarrerie'+(G.newFound>1?'s':'')+' ! ':'')+'Collection : '+nf+' / '+WEIRD.length;
  const list=$('#reviewList');list.innerHTML='';
  [...G.mistakes.values()].sort().forEach(t=>{const li=document.createElement('li');li.textContent=t;list.appendChild(li)});
  $('#review').hidden=!G.mistakes.size;
  jauge(0);SON.fin(st);const lt=$('#loot');lt.hidden=!G.loot.length;const lv=$('#lootVig');lv.innerHTML='';
  show('end');
  G.loot.slice(-6).forEach(id=>{const v=document.createElement('span');v.className='vig';lv.appendChild(v);poserVignette(v,id)});
  $('#lootTxt').textContent=G.loot.length>1?G.loot.length+' accessoires débloqués':'Accessoire débloqué';
  if(st===3&&G.answered){mood=5;renderMood();trick('flip');confetti()}else trick(st===2?'cheer':'salut')
}
$('#startBtn').onclick=start;
$('#againBtn').onclick=start;
$('#stopBtn').onclick=()=>end(false);

loadTables();renderWho();buildRoad();rhabiller();layout();changerZone(0);requestAnimationFrame(frame);
if(prof())setTimeout(()=>trick('salut'),700);
const sonBtn=$('#sonBtn');
function majSon(){sonBtn.innerHTML=ic(SON.muet?'muet':'son');sonBtn.setAttribute('aria-label',SON.muet?'Remettre le son':'Couper le son')}
sonBtn.onclick=()=>{SON.couper(!SON.muet);majSon()};majSon();
initSauvegarde();
