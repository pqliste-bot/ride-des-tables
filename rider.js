/* Ride des tables : le personnage.
   Squelette articulé (cinématique inverse) dessiné en SVG, tissu simulé, figures décrites par images clés.
   Aucune dépendance. creerRider(parent) renvoie {habiller, jouer, animer}. */
const INK='#14163a';
const TRAIT=`stroke="${INK}" stroke-width="1.3" stroke-linejoin="round" stroke-linecap="round"`;
const teinte=(h,k)=>'#'+[1,3,5].map(i=>{const v=parseInt(h.slice(i,i+2),16);return Math.round(k<0?v*(1+k):v+(255-v)*k).toString(16).padStart(2,'0')}).join('');

/* ---------- Choix de base, disponibles dès le départ ---------- */
const PEAUX=['#ffdcbf','#f2bd92','#d0935f','#9a6240','#643d29'];
const CHEVEUX_COUL=['#2b1d1a','#6b3f22','#d98b3a','#f3d27a','#e8467c','#3f7bff'];
const SWEATS=['#ff4d6d','#3b82ff','#17b890','#8a5cf6','#ff8a3d','#30345f'];
const COIFFURES={
 court:{nom:'Courts',back:()=>'',hat:()=>'',front:c=>`<path d="M-9.8 -5 C-12 -8 -12 -12 -11 -15 C-13.4 -17 -13 -19 -12.6 -20 C-10 -20 -9.6 -21 -8.6 -22 C-9 -24 -8 -26 -7 -26.6 C-5 -25 -3 -25.4 -1 -26 C6 -28.6 14.6 -24 14 -13.6 C12.6 -14.6 11.6 -16 11 -17.6 C10 -15.4 8.4 -14.4 6.8 -14 C7 -15.4 6.8 -16.4 6.2 -17.4 C4 -14.6 .6 -13.6 -2.4 -13.8 C-3.6 -12 -4.4 -10.8 -4.8 -9 L-6.6 -4.4Z" fill="${c}" ${TRAIT}/><path d="M-5 -20 C-1 -24 5 -24.6 9 -21.6" stroke="#fff" stroke-opacity=".28" stroke-width="1.6" fill="none" stroke-linecap="round"/>`},
 queue:{nom:'Queue',back:c=>`<path d="M-7 -17 C-17 -22 -23 -13 -20 -2 C-18.6 -5 -17 -6 -15.6 -6.4 C-14 -10 -11 -11 -7 -12Z" fill="${c}" ${TRAIT}/><circle cx="-9" cy="-15.6" r="2.2" fill="#ffd23f" ${TRAIT}/>`,hat:c=>COIFFURES.queue.back(c),front:c=>COIFFURES.court.front(c)},
 long:{nom:'Longs',back:c=>`<path d="M-6 -22 C-17 -16 -14 0 -15.4 7 C-10 10.4 -3 9 .6 5 L3 -8Z" fill="${c}" ${TRAIT}/><path d="M-10.6 -8 C-11.4 -2 -11 2 -11.6 6" stroke="${INK}" stroke-opacity=".3" stroke-width="1" fill="none"/>`,hat:c=>COIFFURES.long.back(c),front:c=>COIFFURES.court.front(c)},
 boucles:{nom:'Bouclés',back:c=>`<path d="M-9 -1 C-15 -1 -17 -6 -14.6 -9.4 C-19 -13 -17 -19.6 -12.6 -20 C-12.4 -26 -5 -29 -1 -26.4 C3 -30.4 10.6 -28.6 11.8 -24 C17 -23 18.4 -16 14.6 -13 L4 -8Z" fill="${c}" ${TRAIT}/>`,hat:c=>`<path d="M-8 1 C-14 1 -17 -4 -14.4 -7.6 C-17 -11 -15 -15 -11 -15 L2 -12Z" fill="${c}" ${TRAIT}/>`,front:c=>`<path d="M-9 -8 C-13 -13 -10 -19 -6 -19.6 C-4 -24 3 -25 6 -22 C11 -23 14.6 -18.6 13 -14.4 C10.4 -13.4 8.6 -15.4 7.6 -16.4 C6 -13.6 2.4 -13.6 1 -15.4 C-.4 -12.4 -3.4 -12 -4.8 -13 C-4.4 -10 -5.4 -7.4 -7 -6.4Z" fill="${c}"/>`},
};

/* ---------- Accessoires : chaque décor trouvé (id) en débloque un ---------- */
const CASES=[['head','Tête'],['face','Visage'],['fit','Tenue'],['back','Dos'],['board','Planche'],['trail','Traînée']];
const dome=(c,o='')=>`<path d="M-10.8 -13 C-12.4 -28.6 15.8 -29.6 14.6 -13.4 C8 -16 -3 -16 -10.8 -13Z" fill="${c}" ${TRAIT}/>${o}`;
const ombreDome=c=>`<path d="M-10.2 -13.7 C-11 -21 -6 -25 0 -25 C-5 -22 -6.4 -18 -6 -14.9Z" fill="${c}"/>`;
const ACCESSOIRES={
 // tête
 casque:{slot:'head',nom:'Casque jaune',base:1,cache:1,art:dome('#ffd23f',ombreDome('#e5a91c')+`<path d="M1 -22.2 q3.6 -1.4 7 0 M.4 -18.8 q4.4 -1.5 9 -.2" stroke="${INK}" stroke-width="1.5" stroke-linecap="round" fill="none"/><path d="M-4.6 -14 L-3 -5 L2.6 .8" stroke="${INK}" stroke-width="1.2" fill="none"/>`)},
 tetenue:{slot:'head',nom:'Sans rien',base:1,art:''},
 goat:{slot:'head',nom:'Cornes de chèvre',art:`<path d="M-2 -20 C-3 -31 -12 -34 -17.4 -27 C-12 -28.6 -8.6 -25 -8 -18.6Z" fill="#e9dcc0" ${TRAIT}/><path d="M8 -22 C9 -34 0 -39 -6 -34.4 C-.6 -33.6 2 -28 1.6 -21.6Z" fill="#f6ecd6" ${TRAIT}/><path d="M-5.4 -24.6 l-4 1.4 M-8 -28 l-3 2.4 M6.8 -27 l-4.6 1 M4 -31.6 l-4 2" stroke="#a8946a" stroke-width="1.1" stroke-linecap="round"/><path d="M-10 -15 C-3 -20.6 8 -20.8 13.4 -16.4" stroke="#7a5636" stroke-width="2.6" fill="none" stroke-linecap="round"/>`},
 duck:{slot:'head',nom:'Casquette canard',cache:1,art:`<path d="M-1 -26 q-3 -5 -7 -4 M0 -26 q0 -5 -3 -7" stroke="#e5a91c" stroke-width="2" fill="none" stroke-linecap="round"/>`+dome('#ffe04d',ombreDome('#eebb2b'))+`<path d="M9 -17.4 C16 -20 25 -17.4 24 -13.6 C19 -11.4 13 -11.8 8.4 -13.8Z" fill="#ff8a3d" ${TRAIT}/><circle cx="5" cy="-20.6" r="2.1" fill="#fff" ${TRAIT}/><circle cx="10.4" cy="-20.8" r="1.8" fill="#fff" ${TRAIT}/><circle cx="5.8" cy="-20.4" r=".9" fill="${INK}"/><circle cx="11" cy="-20.6" r=".8" fill="${INK}"/>`},
 penguin:{slot:'head',nom:'Bonnet pingouin',cache:1,art:`<circle cx="1" cy="-29" r="4" fill="#fff" ${TRAIT}/>`+dome('#38b6e8',ombreDome('#2592c4'))+`<path d="M-4 -22 l3 -3 l3 3 l3 -3 l3 3 l3 -2.6" stroke="#fff" stroke-width="1.5" fill="none" stroke-linejoin="round" stroke-linecap="round"/><path d="M-11.6 -17.6 C-4 -20.6 8 -20.8 15.2 -17.8 L15 -12.4 C8 -15.4 -4 -15.2 -11.6 -12.2Z" fill="#f4f1ff" ${TRAIT}/><path d="M-7 -18.8 v5 M-2 -19.6 v5 M3 -19.8 v5 M8 -19.4 v5" stroke="#b9c2e8" stroke-width="1"/>`},
 cactus:{slot:'head',nom:'Chapeau de cow-boy',cache:1,art:`<path d="M-8 -17 C-9 -31 -3 -32.6 1.6 -29 C6 -32.6 12.6 -30.6 11.8 -17Z" fill="#b0763f" ${TRAIT}/><path d="M-8 -17 C-8.8 -27 -6 -31 -3 -30.6 C-5 -26 -5 -21 -4.4 -17Z" fill="#8c5a2c"/><path d="M-8.2 -20.4 C-2 -18.6 6 -18.6 11.9 -20.4 L11.8 -16 H-8Z" fill="#e0405e" ${TRAIT}/><path d="M-21 -18 C-16 -11 18 -11 23.6 -19 C20 -17 14 -17.4 11 -17.6 C5 -16 -2 -16 -8 -17.4 C-12 -17 -17 -16.4 -21 -18Z" fill="#c98a4e" ${TRAIT}/><path d="M2 -20.6 l1 1.9 2.1 .3 -1.5 1.4 .4 2 -2 -1 -1.8 1 .3 -2 -1.5 -1.4 2.1 -.3z" fill="#ffd23f"/>`},
 mushroom:{slot:'head',nom:'Chapeau champignon',cache:1,art:`<path d="M-17 -13 C-19 -36 22 -37 20 -13 C11 -9.6 -8 -9.6 -17 -13Z" fill="#ff4d4d" ${TRAIT}/><path d="M-16.4 -13.6 C-18 -26 -9 -30 -3 -30 C-10 -25 -11 -18 -10 -12Z" fill="#cf2e3d"/><g fill="#fff"><ellipse cx="-7" cy="-21" rx="3.4" ry="3.8"/><ellipse cx="4" cy="-25.4" rx="4" ry="3"/><ellipse cx="13" cy="-18.4" rx="2.8" ry="3.4"/><ellipse cx="3" cy="-15.6" rx="2.6" ry="2"/></g>`},
 lighthouse:{slot:'head',nom:'Lampe de phare',art:`<path class="nothumb" d="M16 -17 L74 -34 L74 4Z" fill="url(#gBeamH)"/><path d="M-10 -14.6 C-3 -19.4 8 -19.8 13.4 -16.6" stroke="${INK}" stroke-width="5.2" fill="none" stroke-linecap="round"/><path d="M-10 -14.6 C-3 -19.4 8 -19.8 13.4 -16.6" stroke="#ff4d6d" stroke-width="3" fill="none" stroke-linecap="round" stroke-dasharray="4 5"/><rect x="8.4" y="-22" width="7" height="8.4" rx="2.4" fill="#f4f1ff" ${TRAIT}/><ellipse cx="15.6" cy="-17.8" rx="2.1" ry="3.5" fill="#fff3b0" ${TRAIT}/>`},
 giraffe:{slot:'head',nom:'Casque de DJ',art:`<path d="M-4.6 -12 C-8.6 -29 8 -32 11 -20" stroke="${INK}" stroke-width="5.4" fill="none" stroke-linecap="round"/><path d="M-4.6 -12 C-8.6 -29 8 -32 11 -20" stroke="#ff4d6d" stroke-width="3" fill="none" stroke-linecap="round"/><ellipse cx="-4.4" cy="-9.4" rx="4.6" ry="5.8" fill="#30345f" ${TRAIT}/><ellipse cx="-3.6" cy="-9.4" rx="2.7" ry="3.8" fill="#4dd6ff"/>`},
 pyramid:{slot:'head',nom:'Coiffe de pharaon',cache:1,art:`<path d="M-10 -14 C-12 -29 15.4 -30 14.6 -14.4 C8 -17.6 -1 -17 -4.6 -12 L-3 6 C-8 9 -13.6 8 -16 5.6 C-15 -1 -13 -7 -10 -14Z" fill="#ffc93c" ${TRAIT}/><path d="M-9.6 -18 C-3 -24 7 -24.4 13.6 -20 M-6 -23.6 C-1 -27 6 -27 10.6 -24.4 M-11.6 -9.6 L-4.8 -8.6 M-13.2 -4.6 L-4.2 -3.6 M-14.8 .6 L-3.6 1.6" stroke="#2f6fe0" stroke-width="2.3" fill="none"/><path d="M12 -18 C16 -20 14.6 -25 11.6 -24 C14 -22.6 11 -20.6 11 -18Z" fill="#17b890" ${TRAIT}/>`},
 cat:{slot:'head',nom:'Oreilles de chat',art:`<path d="M-9.6 -17 L-9 -31 L1 -23Z" fill="#ff9b4d" ${TRAIT}/><path d="M-7.6 -20 L-7.2 -27 L-2 -22.6Z" fill="#ffc2cf"/><path d="M4.6 -23.6 L13.4 -31 L14 -18Z" fill="#ff9b4d" ${TRAIT}/><path d="M7.6 -23 L12 -27.2 L12.2 -20.6Z" fill="#ffc2cf"/><path d="M-10.4 -14.4 C-6 -24 10 -25 14 -16" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`},
 astro:{slot:'head',nom:'Casque d’astronaute',art:`<circle cx="1.6" cy="-11.4" r="17" fill="#bfe9ff" fill-opacity=".26" stroke="${INK}" stroke-width="3.6"/><circle cx="1.6" cy="-11.4" r="17" fill="none" stroke="#f4f1ff" stroke-width="2"/><path d="M8 -24.6 C13 -22 15.6 -17 15.4 -12" stroke="#fff" stroke-width="2.6" fill="none" stroke-linecap="round" opacity=".9"/><path d="M-11 3 C-4 7 8 7 13.6 3 L13 7.4 C6 10.6 -4 10.6 -10.4 7.4Z" fill="#f4f1ff" ${TRAIT}/><rect x="-18" y="-15" width="4.6" height="8" rx="2" fill="#ff4d6d" ${TRAIT}/>`},
 // visage
 rien:{slot:'face',nom:'Sans rien',base:1,art:''},
 flamingo:{slot:'face',nom:'Lunettes flamant',art:`<path d="M-.6 -11 L-6.4 -12" stroke="${INK}" stroke-width="1.8"/><path d="M-1.4 -14.6 C-5 -17 -5 -20 -3.4 -21.4 C-1 -20 .4 -18 1 -15.4Z M12.6 -14.8 C15 -18 17 -18.6 18.4 -18 C18 -15 16 -13 13.6 -12.6Z" fill="#ff8fb8" ${TRAIT}/><ellipse cx="3" cy="-10.6" rx="4.4" ry="4.1" fill="#7a2150" stroke="${INK}" stroke-width="3.6"/><ellipse cx="11" cy="-10.6" rx="3.2" ry="3.9" fill="#7a2150" stroke="${INK}" stroke-width="3.6"/><ellipse cx="3" cy="-10.6" rx="4.4" ry="4.1" fill="#a13a78" stroke="#ff6fa5" stroke-width="2"/><ellipse cx="11" cy="-10.6" rx="3.2" ry="3.9" fill="#a13a78" stroke="#ff6fa5" stroke-width="2"/><path d="M1 -12.4 l2 -1 M9.8 -12.4 l1.6 -.8" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/>`},
 moai:{slot:'face',nom:'Lunettes noires',art:`<path d="M-6.6 -12.6 L0 -12.4" stroke="${INK}" stroke-width="2"/><path d="M-1.8 -14.2 H15 L14.4 -10 C13.6 -6.6 9.4 -6.4 8.2 -10.2 H7 C6 -5.8 .2 -5.8 -.8 -9.8Z" fill="#11132a" ${TRAIT}/><path d="M1 -12.4 l2.8 0 M10 -12.4 l2 0" stroke="#4dd6ff" stroke-width="1.3" stroke-linecap="round"/>`},
 snowman:{slot:'face',nom:'Nez carotte',art:`<path d="M7.4 -9.6 L22.6 -6.2 L7.8 -4.8 C6.4 -6 6.4 -8.4 7.4 -9.6Z" fill="#ff8a3d" ${TRAIT}/><path d="M10.4 -8.4 l.6 1.6 M14 -7.6 l.4 1.4" stroke="#c95f1b" stroke-width="1" stroke-linecap="round"/>`},
 sub:{slot:'face',nom:'Masque et tuba',art:`<path d="M2 -1 C-6 2 -9 -2 -9 -8 L-10.4 -30" stroke="${INK}" stroke-width="4.8" fill="none" stroke-linecap="round"/><path d="M2 -1 C-6 2 -9 -2 -9 -8 L-10.4 -30" stroke="#ffd23f" stroke-width="2.6" fill="none" stroke-linecap="round"/><path d="M-10.2 -26 L-10.4 -30" stroke="#ff4d6d" stroke-width="2.8" stroke-linecap="round"/><path d="M-1 -11 L-9 -13" stroke="${INK}" stroke-width="2.6"/><rect x="-1.8" y="-15.6" width="16.6" height="9.6" rx="4.4" fill="#7fe3ff" fill-opacity=".5" stroke="${INK}" stroke-width="4"/><rect x="-1.8" y="-15.6" width="16.6" height="9.6" rx="4.4" fill="none" stroke="#ff8a3d" stroke-width="2.2"/><path d="M1 -13 l3.4 0" stroke="#fff" stroke-width="1.5" stroke-linecap="round"/>`},
 // tenue
 sweat:{slot:'fit',nom:'Sweat',base:1,manche:null},
 cowroof:{slot:'fit',nom:'Pyjama vache',manche:'#f6f3ff'},
 llama:{slot:'fit',nom:'Poncho du lama',manche:null},
 robot:{slot:'fit',nom:'Armure robot',manche:'#aab4e0'},
 donut:{slot:'fit',nom:'Bouée donut',manche:null},
 // dos
 echarpe:{slot:'back',nom:'Écharpe',base:1,tissu:{n:7,l:4.6,w:4.4,c:'#4dd6ff'}},
 dosnu:{slot:'back',nom:'Sans rien',base:1},
 trex:{slot:'back',nom:'Queue de dino',art:`<g class="sway"><path d="M-13 -1.6 l-1.6 -7 l-6 5.6z M-21 -2.6 l-3.6 -6 l-4 6z M-29 -6 l-5.4 -4 l-1.4 5.4z" fill="#ffd23f" ${TRAIT}/><path d="M-3 -7 C-14 -1 -26 1 -39 -11 C-37 5 -18 13 -1 5Z" fill="#3fa36b" ${TRAIT}/><path d="M-4 3 C-14 7 -26 4 -34 -3 C-28 6 -14 10 -3 5Z" fill="#8fd6a0"/></g><path d="M-7 -4 l-6 -1.6 l5 -4z M-8 -9.4 l-6 -2 l5.6 -3.8z M-7.4 -14.8 l-5.4 -3 l6.4 -2.6z" fill="#ffd23f" ${TRAIT}/>`},
 igloo:{slot:'back',nom:'Écharpe polaire',tissu:{n:9,l:4.8,w:6.4,c:'#ff4d6d',raies:'#ffffff'}},
 octopus:{slot:'back',nom:'Sac à dos poulpe',art:`<g transform="translate(-2 0) scale(1.3)"><g class="sway"><path d="M-12 -4 C-15 1 -19 0 -20 4 M-9 -3 C-10 3 -14 3 -14 8 M-15 -6 C-20 -5 -22 -8 -25 -5" stroke="${INK}" stroke-width="4.8" fill="none" stroke-linecap="round"/><path d="M-12 -4 C-15 1 -19 0 -20 4 M-9 -3 C-10 3 -14 3 -14 8 M-15 -6 C-20 -5 -22 -8 -25 -5" stroke="#9b6bff" stroke-width="2.8" fill="none" stroke-linecap="round"/></g><path d="M-7 -2 C-17 -1 -20 -7 -18.6 -13 C-17 -20 -9 -21 -5 -18Z" fill="#9b6bff" ${TRAIT}/><circle cx="-15" cy="-11" r="2.3" fill="#fff"/><circle cx="-15.6" cy="-10.8" r="1.1" fill="${INK}"/><path d="M-15 -6 q2 1.6 4 0" stroke="${INK}" stroke-width="1.1" fill="none" stroke-linecap="round"/></g>`},
 rocket:{slot:'back',nom:'Jetpack',art:`<g transform="translate(-1 2) scale(1.32)"><g class="jet"><path d="M-16.4 2 Q-13 17 -9.6 2Z" fill="#ff8a3d"/><path d="M-15 2 Q-13 11 -11 2Z" fill="#ffe28a"/></g><path d="M-17 -2 L-18.6 3 H-7.4 L-9 -2Z" fill="#5b5f8f" ${TRAIT}/><path d="M-18 -3 V-14 C-18 -20 -13 -23 -13 -23 C-13 -23 -8 -20 -8 -14 V-3Z" fill="#f4f1ff" ${TRAIT}/><path d="M-17.2 -15 C-17 -19 -13 -22.2 -13 -22.2 C-13 -22.2 -9 -19 -8.8 -15Z" fill="#ff4d6d"/><circle cx="-13" cy="-9.6" r="2.3" fill="#4dd6ff" ${TRAIT}/></g>`},
 ghost:{slot:'back',nom:'Cape fantôme',tissu:{n:7,l:5.4,cape:1,c:'#f4f1ff'}},
 // planche
 classique:{slot:'board',nom:'Classique',base:1,b:{deck:'#ff4d6d',under:'#ffd23f',wheel:'#ffd23f'}},
 snail:{slot:'board',nom:'Planche Turbo 7',b:{deck:'#c9e86b',under:'#e8955a',wheel:'#ff8a3d',art:`<path d="M-24 -1 L-6 -1 L-9 1.6 H-22Z M6 -1 H12 L9 1.6 H3Z" fill="#b5643a"/><circle cy="1.2" r="4.4" fill="#fff" ${TRAIT}/><text y="3.8" text-anchor="middle" font-family="Bungee,Impact,sans-serif" font-size="6.6" fill="${INK}">7</text>`}},
 burger:{slot:'board',nom:'Planche burger',b:{wheel:'#e8a75a',under:'#d9944a',plein:`<path d="M-26 5 C-28 2 -26 1.6 -24 1.6 H24 C27 1.6 28 2 26 5 C22 7 -22 7 -26 5Z" fill="#d9944a" ${TRAIT}/><path d="M-27 1.8 q4.5 3.4 9 0 q4.5 3.4 9 0 q4.5 3.4 9 0 q4.5 3.4 9 0 q4.5 3.4 9 0 q4.5 3.4 9 0 v-2.4 h-54z" fill="#3fbf5f"/><path d="M-26 -.4 H26 L18 2.2 L12 -.4Z" fill="#ffd23f"/><path d="M-27 -.4 C-29 -5 -24 -4.4 -18 -2 H18 C24 -4.4 29 -5 27 -.4Z" fill="#f0b266" ${TRAIT}/><g fill="#fff3d6"><ellipse cx="-22" cy="-1.8" rx="1.1" ry=".7"/><ellipse cx="0" cy="-1" rx="1.1" ry=".6"/><ellipse cx="22" cy="-1.8" rx="1.1" ry=".7"/></g>`}},
 mammoth:{slot:'board',nom:'Rondin préhistorique',b:{wheel:'#c9ccd8',under:'#7a4d32',roue:'pierre',plein:`<path d="M-25 -2 H25 C28 -2 28 4 25 4 H-25 C-28 4 -28 -2 -25 -2Z" fill="#9a6640" ${TRAIT}/><path d="M-20 0 H-6 M-2 1.6 H12 M4 -.4 H20 M-16 2.4 H-8" stroke="#6b4226" stroke-width="1" stroke-linecap="round"/><ellipse cx="25.4" cy="1" rx="2.4" ry="3" fill="#e2b98a" ${TRAIT}/><path d="M-26 1 C-33 2 -35 -4 -32 -8 C-32 -4 -29 -3 -26 -2Z" fill="#f6ecd6" ${TRAIT}/>`}},
 ufo:{slot:'board',nom:'Soucoupe volante',b:{vole:1,under:'#5b5f8f',plein:`<ellipse class="lueur" cy="10.6" rx="19" ry="2.6" fill="#7fe9ff" opacity=".7"/><path d="M-12 5 L-18 11 H18 L12 5Z" fill="#7fe9ff" opacity=".3"/><path d="M-29 1 C-20 -3 20 -3 29 1 C20 8 -20 8 -29 1Z" fill="#c3c8ee" ${TRAIT}/><path d="M-27 1.6 C-18 4 18 4 27 1.6 C20 7 -20 7 -27 1.6Z" fill="#7d83bb"/><g fill="#ffd23f"><circle cx="-18" cy="2.6" r="1.5"/><circle cx="-6" cy="3.6" r="1.5"/><circle cx="6" cy="3.6" r="1.5"/><circle cx="18" cy="2.6" r="1.5"/></g>`}},
 // traînée
 sanstrace:{slot:'trail',nom:'Sans rien',base:1,art:''},
 whale:{slot:'trail',nom:'Bulles de baleine',t:'bulle',art:`<g fill="#bfeaff" fill-opacity=".5" stroke="#7fd6ff" stroke-width="1.6"><circle cx="0" cy="0" r="8"/><circle cx="13" cy="-9" r="5"/><circle cx="12" cy="7" r="3.4"/></g><path d="M-4 -3 q1.4 -2.4 4 -2.6" stroke="#fff" stroke-width="1.8" fill="none" stroke-linecap="round"/>`},
 volcano:{slot:'trail',nom:'Traînée de lave',t:'feu',art:`<path d="M0 12 C-11 12 -12 1 -5 -5 C-4 -1 -2 -1 -2 -4 C-3 -10 1 -14 5 -16 C4 -9 12 -5 11 4 C10.4 10 6 12 0 12Z" fill="#ff6a1a" ${TRAIT}/><path d="M.6 10 C-5 10 -5 4 -1 1 C0 3 2 2 2 -2 C6 1 7 10 .6 10Z" fill="#ffd23f"/>`},
 portal:{slot:'trail',nom:'Arc-en-ciel',t:'arc',art:`<g fill="none" stroke-width="3"><path d="M-15 8 A15 15 0 0 1 15 8" stroke="#ff4d6d"/><path d="M-12 8 A12 12 0 0 1 12 8" stroke="#ffd23f"/><path d="M-9 8 A9 9 0 0 1 9 8" stroke="#3ee0a0"/><path d="M-6 8 A6 6 0 0 1 6 8" stroke="#4dd6ff"/><path d="M-3 8 A3 3 0 0 1 3 8" stroke="#9b6bff"/></g>`},
 saturn:{slot:'trail',nom:'Poussière d’étoiles',t:'etoile',art:`<path d="M0 -13 Q1.6 -1.6 13 0 Q1.6 1.6 0 13 Q-1.6 1.6 -13 0 Q-1.6 -1.6 0 -13Z" fill="#ffe28a" ${TRAIT}/><path d="M13 -13 q.6 4 4.6 4.6 q-4 .6 -4.6 4.6 q-.6 -4 -4.6 -4.6 q4 -.6 4.6 -4.6z" fill="#fff"/>`},
};
const LOOK_BASE={skin:1,hair:'court',hairc:1,top:0,head:'casque',face:'rien',fit:'sweat',back:'echarpe',board:'classique',trail:'sanstrace'};
// ne garde que des choix connus : une sauvegarde ancienne ou abîmée reste jouable
function lookPropre(l){
  const o={...LOOK_BASE,...(l&&typeof l==='object'?l:{})};
  if(!PEAUX[o.skin])o.skin=1;if(!CHEVEUX_COUL[o.hairc])o.hairc=1;if(!SWEATS[o.top])o.top=0;if(!Object.hasOwn(COIFFURES,o.hair))o.hair='court';
  CASES.forEach(([s])=>{if(!Object.hasOwn(ACCESSOIRES,o[s])||ACCESSOIRES[o[s]].slot!==s)o[s]=LOOK_BASE[s]});
  return o;
}
const FORME='M-7.6 2.4 C-9.4 -6 -9.2 -13 -6.8 -17.6 C-4 -21.6 5 -21.6 7.6 -17.8 C9.8 -13 9.6 -6 8.8 2.4 C4 4.4 -3 4.4 -7.6 2.4Z';
const OMBRE='M-7 2.2 C-8.8 -6 -8.6 -13 -6.2 -17.2 C-5 -18.8 -3.6 -19.6 -2 -20 C-5.4 -13 -5 -5 -3.4 3.4 C-5 3.2 -6 2.8 -7 2.2Z';
function torse(fit,c){
  const s=teinte(c,-.24),h=teinte(c,.22);
  const sweat=`<path d="${FORME}" fill="${c}" ${TRAIT}/><path d="${OMBRE}" fill="${s}"/><path d="M-7.9 -.4 C-3 1.4 4 1.4 9 -.4 L8.8 2.4 C4 4.4 -3 4.4 -7.6 2.4Z" fill="${s}"/><path d="M-2.6 -1 L-1 -6.4 H6.6 L8 -1" fill="none" stroke="${s}" stroke-width="1.3" stroke-linejoin="round"/><path d="M3.6 -16 L.6 -11.2 H3 L1.8 -7.6 L6 -12.6 H3.4 L5 -16Z" fill="#fff"/><path d="M-1 -19.6 C0 -18 .2 -17 0 -15 M5.4 -19.4 C5.8 -18 6.6 -17 6.4 -15" stroke="${h}" stroke-width="1.1" fill="none" stroke-linecap="round"/>`;
  if(fit==='cowroof')return `<path d="${FORME}" fill="#f6f3ff" ${TRAIT}/><path d="${OMBRE}" fill="#d2cfe8"/><path d="M-6 -14 C-3 -18 1 -15 -1 -12 C-2 -9 -7 -9 -6 -14Z M3 -9 C6 -11 9 -8 8 -5 C6 -2 1 -5 3 -9Z M-5 -4 C-3 -6 0 -4 -1 -2 C-3 0 -6 -1 -5 -4Z M5 -19 C8 -18 8.6 -15 7 -14.4 C5 -14 3 -17 5 -19Z" fill="#23264a"/><path d="M-7.9 -.2 C-3 1.6 4 1.6 9 -.2 L8.8 2.4 C4 4.4 -3 4.4 -7.6 2.4Z" fill="#ffb3c7"/><circle cx="2.4" cy="-19" r="2" fill="#ffd23f" ${TRAIT}/>`;
  if(fit==='robot')return `<path d="${FORME}" fill="#b8c0e6" ${TRAIT}/><path d="${OMBRE}" fill="#8b95c6"/><rect x="-3" y="-15.4" width="10.4" height="7.4" rx="1.8" fill="#1e2133" ${TRAIT}/><path d="M-1.4 -11.6 h2 l1 -2 l1.4 3.6 l1 -1.6 h2" stroke="#3ee0a0" stroke-width="1.2" fill="none" stroke-linejoin="round" stroke-linecap="round"/><circle cx="-1.2" cy="-4.4" r="1.4" fill="#ff4d6d"/><circle cx="2.6" cy="-4.4" r="1.4" fill="#ffd23f"/><circle cx="6.2" cy="-4.4" r="1.4" fill="#4dd6ff"/><path d="M-7.9 -.6 C-3 1.2 4 1.2 9 -.6" stroke="#5b6296" stroke-width="1.6" fill="none"/>`;
  if(fit==='llama')return sweat+`<path d="M-5.6 -19.4 C-3 -22 5 -22 6.8 -19.4 L14 -4.4 L11 -2.6 L9 -4.6 L6 -1.4 L3 -3.8 L0 -.8 L-3 -3.6 L-6 -1.4 L-9 -4.6 L-12.4 -3Z" fill="#ffb347" ${TRAIT}/><path d="M-7.6 -14.6 C-3 -12.6 5 -12.6 9.2 -14.6 L10.4 -12 C5 -9.8 -4 -9.8 -8.8 -12Z" fill="#e0405e"/><path d="M-9.8 -9.6 C-4 -7.4 6 -7.4 11.6 -9.6 L12.4 -7.8 C6 -5.4 -4 -5.4 -10.6 -7.8Z" fill="#17b890"/><path d="M-6 -16.6 l2 1 2 -1 2 1 2 -1 2 1 2 -1" stroke="#fff" stroke-width="1" fill="none"/>`;
  if(fit==='donut')return sweat+`<path d="M-15.6 -3 C-16 -8 -10 -8.4 -8.4 -6 C-4 -3.4 6 -3.4 9.6 -6 C11 -8.4 17 -8 16.6 -3 C16 6 -15 6 -15.6 -3Z" fill="#e7a65a" ${TRAIT}/><path d="M-14.4 -3.4 C-14.4 -7 -10 -7 -8.6 -5 C-4 -2.4 6 -2.4 9.8 -5 C11.4 -7 15.4 -7 15.4 -3.4 C14 -.4 11 -2 9 .6 C6 -.6 4 2.8 1 1 C-2 3 -4 -.4 -7 .8 C-9 -1.6 -13 -.4 -14.4 -3.4Z" fill="#ff6fae"/><path d="M-11 -4.6 l1.6 1.2 M-5 -1.6 l2 -.6 M1 -1.4 l1.8 .8 M7 -2.2 l1.6 -1.2 M12 -4.8 l1.4 1.2" stroke="#fff" stroke-width="1.4" stroke-linecap="round"/>`;
  return sweat;
}
// vignette du vestiaire
function vignette(id,look){
  const a=ACCESSOIRES[id];
  if(a.slot==='fit')return torse(id,SWEATS[look.top]);
  if(a.slot==='board'){const b=a.b;return (b.vole?'':[-15,15].map(x=>`<circle cx="${x}" cy="5.6" r="3.8" fill="${b.wheel}" ${TRAIT}/>`).join(''))+(b.plein||`<path d="M-28 -4.5 C-25 -2.4 -21 -1.6 -17 -1.6 H17 C21 -1.6 25 -2.4 28 -4.5 C26 1.3 21 1.8 17 1.8 H-17 C-21 1.8 -26 1.3 -28 -4.5Z" fill="${b.deck}" ${TRAIT}/>${b.art||''}`)}
  if(a.tissu){const t=a.tissu;if(t.cape)return `<path d="M-6 -14 H8 C14 2 14 10 17 16 L10 13 L5 17 L-1 13 L-7 17 L-15 14 C-9 4 -8 -4 -6 -14Z" fill="${t.c}" ${TRAIT}/><ellipse cx="-1" cy="-2" rx="1.7" ry="2.8" fill="${INK}"/><ellipse cx="5" cy="-2" rx="1.7" ry="2.8" fill="${INK}"/><ellipse cx="2" cy="4.6" rx="2" ry="2.2" fill="${INK}"/>`;
    const d='M12 -6 C2 -10 -4 0 -14 -3 M12 -6 C4 0 0 8 -10 9';return `<path d="${d}" stroke="${INK}" stroke-width="${t.w+2.6}" fill="none" stroke-linecap="round"/><path d="${d}" stroke="${t.c}" stroke-width="${t.w}" fill="none" stroke-linecap="round"/>`+(t.raies?`<path d="${d}" stroke="${t.raies}" stroke-width="${t.w}" fill="none" stroke-dasharray="4 5"/>`:'')}
  return a.art||'<path d="M-7 -7 L7 7 M7 -7 L-7 7" stroke="#6d73a8" stroke-width="3" stroke-linecap="round"/>';
}

/* ---------- Figures : [instant 0..1, valeurs, adoucissement] ----------
   y hauteur du saut, crouch flexion, lean buste, head tête, ax/ay main avant, bx/by main arrière,
   ba angle planche, roll tours de planche (kickflip), byaw demi-tours à plat, px/py planche décalée,
   ff/fb pieds levés, rot salto, yaw vrille, free pieds lâchés aux points f1/f2, wob panique, sq écrasement */
const POSE={x:0,y:0,crouch:0,lean:7,head:-3,ax:14,ay:8,bx:-13,by:9,ba:0,roll:0,byaw:0,px:0,py:0,ff:0,fb:0,ffx:0,fbx:0,rot:0,yaw:0,free:0,f1x:8,f1y:0,f2x:-8,f2y:0,f1a:0,f2a:0,wob:0,sq:0,dizzy:0};
const FIGURES={
 ollie:{d:.8,face:'joie',k:[[.17,{crouch:10,lean:17,ax:11,ay:14,bx:-12,by:14}],[.27,{y:7,crouch:-1,lean:3,ba:-26,ax:15,ay:-7,bx:-15,by:-4},'o'],[.5,{y:34,crouch:12,lean:9,ba:2,ax:17,ay:-6,bx:-16,by:-8},'o'],[.77,{y:0,crouch:3,ba:0,ax:16,ay:-9,bx:-15,by:-8},'i'],[.86,{y:0,crouch:12,lean:13,sq:.07,ax:14,ay:9,bx:-13,by:9},'o']],pop:.22,land:.77},
 push:{d:.95,face:'joie',k:[[.16,{free:0,crouch:4,lean:16}],[.26,{fb:-3,fbx:12,crouch:6,lean:22,ax:9,ay:12,bx:-15,by:2}],[.4,{fb:9.4,fbx:6,crouch:8,lean:25,ax:6,ay:13,bx:-17,by:0}],[.62,{fb:7,fbx:-15,crouch:5,lean:21,ax:16,ay:2,bx:-10,by:14}],[.8,{fb:-7,fbx:-8,crouch:4,lean:12}],[.92,{fb:0,fbx:0}]]},
 grab:{d:1,face:'joie',k:[[.15,{crouch:11,lean:18,ax:11,ay:14,bx:-12,by:14}],[.24,{y:9,crouch:0,ba:-22,ax:15,ay:-8,bx:-14,by:-2},'o'],[.46,{y:46,crouch:18,lean:26,ba:-10,ax:17,ay:-13,bx:-4,by:18},'o'],[.6,{y:42,crouch:18,lean:24,ba:-6,ax:18,ay:-14,bx:-4,by:18}],[.79,{y:0,crouch:3,ba:0,bx:-15,by:-8},'i'],[.87,{crouch:13,lean:14,sq:.08},'o']],pop:.19,land:.79},
 manual:{d:1.1,face:'effort',k:[[.2,{crouch:6,lean:-4,ba:-15,py:1.5,ax:17,ay:-6,bx:-16,by:-4}],[.42,{crouch:7,lean:-1,ba:-19,py:2.5,ax:17,ay:-1,bx:-16,by:-9}],[.66,{crouch:6,lean:-5,ba:-15,py:2,ax:17,ay:-8,bx:-16,by:-1}],[.82,{ba:0,py:0,crouch:8,lean:12}]]},
 shove:{d:.9,face:'joie',k:[[.16,{crouch:10,lean:15,ax:11,ay:13,bx:-12,by:13}],[.26,{y:8,crouch:4,byaw:0,ff:0,fb:0,ax:15,ay:-6,bx:-15,by:-6},'o'],[.48,{y:32,crouch:13,byaw:.5,ff:-7,fb:-7,ax:17,ay:-7,bx:-17,by:-7},'o'],[.66,{y:18,byaw:1,ff:-2,fb:-2},'i'],[.78,{y:0,crouch:4,byaw:1,ff:0,fb:0},'i'],[.87,{crouch:12,lean:13,sq:.07},'o'],[1,{byaw:1}]],pop:.2,land:.78},
 kick:{d:1.05,face:'joie',k:[[.15,{crouch:12,lean:18,ax:11,ay:15,bx:-12,by:14}],[.24,{y:9,crouch:0,ba:-24,roll:0,ff:0,fb:0,ax:15,ay:-8,bx:-15,by:-5},'o'],[.46,{y:42,crouch:13,ba:0,roll:.6,ff:-10,fb:-9,lean:8,ax:18,ay:-8,bx:-17,by:-9},'o'],[.62,{y:34,crouch:12,roll:1,ff:-4,fb:-4},'l'],[.7,{ff:0,fb:0,roll:1}],[.8,{y:0,crouch:3,ax:16,ay:-9,bx:-15,by:-8,roll:1},'i'],[.88,{crouch:13,lean:14,sq:.08},'o'],[1,{roll:1}]],pop:.19,land:.8},
 double:{d:1.2,face:'joie',k:[[.15,{crouch:13,lean:18,ax:11,ay:15,bx:-12,by:14}],[.24,{y:11,crouch:0,ba:-24,roll:0,ff:0,fb:0,ax:15,ay:-8,bx:-15,by:-5},'o'],[.5,{y:54,crouch:15,ba:0,roll:1.2,ff:-11,fb:-10,lean:8,ax:18,ay:-10,bx:-17,by:-11},'o'],[.67,{y:40,roll:2,ff:-3,fb:-3},'l'],[.72,{ff:0,fb:0,roll:2}],[.82,{y:0,crouch:3,ax:16,ay:-9,bx:-15,by:-8,roll:2},'i'],[.89,{crouch:14,lean:14,sq:.09},'o'],[1,{roll:2}]],pop:.19,land:.82},
 tre:{d:1.25,face:'joie',k:[[.15,{crouch:13,lean:17,ax:10,ay:15,bx:-13,by:14}],[.24,{y:11,crouch:0,ba:-20,roll:0,byaw:0,ff:0,fb:0,ax:15,ay:-9,bx:-15,by:-6},'o'],[.5,{y:56,crouch:16,ba:0,roll:.6,byaw:.55,ff:-12,fb:-11,lean:6,ax:18,ay:-12,bx:-18,by:-12},'o'],[.68,{y:38,roll:1,byaw:1,ff:-3,fb:-3},'l'],[.73,{ff:0,fb:0}],[.82,{y:0,crouch:3,ax:17,ay:-10,bx:-16,by:-9},'i'],[.89,{crouch:14,lean:14,sq:.09},'o'],[1,{roll:1,byaw:1}]],pop:.19,land:.82},
 spin:{d:1.15,face:'joie',k:[[.16,{crouch:13,lean:14,yaw:-.03,ax:2,ay:12,bx:-15,by:10}],[.26,{y:12,crouch:2,yaw:.08,ba:-12,ax:12,ay:-4,bx:-10,by:-4},'o'],[.5,{y:50,crouch:14,yaw:.55,ba:0,lean:4,ax:9,ay:6,bx:-9,by:6},'o'],[.78,{y:0,crouch:3,yaw:1,ax:17,ay:-9,bx:-16,by:-9},'i'],[.87,{crouch:14,lean:13,sq:.09},'o'],[1,{yaw:1}]],pop:.2,land:.78},
 flip:{d:1.35,face:'joie',k:[[.14,{crouch:15,lean:18,rot:0,ax:10,ay:16,bx:-13,by:15}],[.24,{y:16,crouch:-2,lean:-6,rot:-24,ax:10,ay:-17,bx:-8,by:-17},'o'],[.5,{y:64,crouch:19,lean:20,rot:-190,ax:9,ay:17,bx:-3,by:17},'o'],[.68,{y:42,crouch:15,rot:-318},'l'],[.8,{y:0,crouch:2,rot:-360,ax:17,ay:-9,bx:-16,by:-9},'i'],[.88,{crouch:16,lean:15,sq:.1},'o'],[1,{rot:-360}]],pop:.18,land:.8},
 wobble:{d:1,face:'peur',k:[[.14,{wob:1,lean:-15,crouch:4,ba:-8,ax:16,ay:-10,bx:-14,by:-10},'o'],[.38,{wob:1,lean:19,crouch:9,ba:6,ax:13,ay:2,bx:-16,by:-12}],[.62,{wob:.7,lean:-6,crouch:6,ba:-4,ax:16,ay:-6,bx:-15,by:-4}],[.84,{wob:0,lean:10,crouch:4,ba:0}]]},
 bail:{d:2.35,face:'peur',k:[[.05,{wob:1,lean:-18,px:4,ba:-12,ax:15,ay:-14,bx:-13,by:-14},'o'],[.13,{y:7,free:1,crouch:12,lean:-30,px:40,ba:-26,py:6,f1x:17,f1y:-13,f2x:9,f2y:-9,f1a:-42,f2a:-30,ax:12,ay:-14,bx:-14,by:-13},'o'],[.21,{y:0,x:-5,crouch:35,lean:-20,px:95,py:0,ba:0,wob:0,sq:.12,f1x:23,f1y:-6,f2x:16,f2y:-5,f1a:-62,f2a:-54,ax:7,ay:13,bx:-10,by:17,dizzy:0},'i'],[.28,{sq:0,crouch:34,lean:-10,dizzy:1,head:8}],[.42,{x:-5,crouch:35,lean:-13,px:150,dizzy:1,head:-12,f1x:23,f1y:-6,f2x:16,f2y:-5,f1a:-62,f2a:-54,ax:7,ay:13,bx:-10,by:17}],[.56,{x:-5,crouch:35,lean:-9,px:150,dizzy:1,head:8,f1x:23,f1y:-6,f2x:16,f2y:-5,f1a:-62,f2a:-54,ax:7,ay:13,bx:-10,by:17}],[.7,{x:0,crouch:20,lean:32,px:70,dizzy:0,head:-3,f1x:8,f1y:0,f2x:-7,f2y:0,f1a:0,f2a:0,ax:9,ay:15,bx:-6,by:16}],[.8,{y:0,crouch:18,lean:20,px:0,free:1,f1x:7,f2x:-8,ax:12,ay:13,bx:-13,by:12}],[.88,{y:12,crouch:6,free:.4,f1x:10,f2x:-10,py:0,ax:16,ay:-7,bx:-15,by:-6},'o'],[.94,{y:0,free:0,crouch:9,lean:12},'i']],land:.21},
 cheer:{d:1.3,face:'joie',k:[[.14,{crouch:9,ax:10,ay:13,bx:-10,by:13}],[.3,{y:14,crouch:-2,lean:0,ax:9,ay:-18,bx:-9,by:-18},'o'],[.44,{y:0,crouch:7,ax:10,ay:-17,bx:-10,by:-17},'i'],[.58,{y:9,crouch:-2,lean:2,ax:8,ay:-18,bx:-8,by:-18},'o'],[.7,{y:0,crouch:6,ax:10,ay:-16,bx:-10,by:-16},'i'],[.82,{crouch:0,ax:11,ay:-14,bx:-11,by:-14}]]},
 salut:{d:1.3,face:'joie',k:[[.18,{ax:12,ay:-15,lean:2,head:5}],[.32,{ax:17,ay:-12}],[.46,{ax:10,ay:-16}],[.6,{ax:17,ay:-12}],[.74,{ax:11,ay:-16,lean:2,head:5}]]},
};
const ADOUCI={s:t=>t*t*(3-2*t),o:t=>1-(1-t)*(1-t),i:t=>t*t,l:t=>t};
// pour chaque figure, une piste par paramètre
for(const f of Object.values(FIGURES)){
  f.p={};
  for(const [t,v,e='s'] of f.k)for(const n in v)(f.p[n]=f.p[n]||[[0,POSE[n],'s']]).push([t,v[n],e]);
  for(const n in f.p){const l=f.p[n];if(l[l.length-1][0]<1)l.push([1,POSE[n],'s'])}
}
function lire(f,t,q){
  for(const n in f.p){const l=f.p[n];let i=1;while(i<l.length-1&&t>l[i][0])i++;
    const a=l[i-1],b=l[i];q[n]=a[1]+(b[1]-a[1])*ADOUCI[b[2]](Math.max(0,Math.min(1,(t-a[0])/(b[0]-a[0]||1))))}
}
// articulation : coude ou genou entre a et b
function plier(ax,ay,bx,by,l1,l2,s){
  let dx=bx-ax,dy=by-ay,d=Math.hypot(dx,dy)||.001;const m=l1+l2-.05;
  if(d>m){bx=ax+dx/d*m;by=ay+dy/d*m;dx=bx-ax;dy=by-ay;d=m}
  const a=(l1*l1-l2*l2+d*d)/(2*d),h=Math.sqrt(Math.max(0,l1*l1-a*a));
  return [ax+dx/d*a+s*dy/d*h,ay+dy/d*a-s*dx/d*h,bx,by];
}
const n1=v=>v.toFixed(2);
const DEG=Math.PI/180;

function creerRider(parent,opt={}){
  const g=(cls,p)=>{const e=el('g',cls?{class:cls}:{},p);return e};
  const ombre=opt.sansPlanche?null:el('ellipse',{cx:0,cy:1,rx:26,ry:2.8,fill:'#0a0b22',opacity:.34},parent);
  const S=el('g',{transform:`scale(${opt.echelle||.94})`},parent);
  const tissuG=g('',S),R=g('',S);
  const dosG=g('',R),capuche=g('',R);
  const membre=(p,w)=>({o:el('path',{fill:'none',stroke:INK,'stroke-width':w+2.6,'stroke-linecap':'round','stroke-linejoin':'round'},p),c:el('path',{fill:'none','stroke-width':w,'stroke-linecap':'round','stroke-linejoin':'round'},p),h:el('path',{fill:'none','stroke-width':w*.3,'stroke-linecap':'round','stroke-linejoin':'round'},p)});
  const brasAv=g('',R),planche=g('',R),jambeB=g('',R),jambeA=g('',R),torseG=g('',R),teteG=g('',R),brasAr=g('',R),etoiles=g('',R);
  const bA=membre(brasAv,6.2),mainA=g('',brasAv),jB=membre(jambeB,8.4),piedB=g('',jambeB),jA=membre(jambeA,8.4),piedA=g('',jambeA),bB=membre(brasAr,6.2),mainB=g('',brasAr);
  [0,1,2].forEach(()=>el('path',{d:'M0 -3.4 L1 -1 L3.4 -1 L1.6 .7 L2.2 3 L0 1.7 L-2.2 3 L-1.6 .7 L-3.4 -1 L-1 -1Z',fill:'#ffd23f',stroke:INK,'stroke-width':.9},etoiles));
  let L=null,yeux,brows,bouche,sway,jet,tissu=null,bd=null,exprCour='';
  const chaussure=(c)=>`<path d="M-6.4 -2 C-7 -8.6 -5.8 -10.4 -2.4 -10.2 L1.2 -9.8 C2 -7 5 -6 7.2 -5 C8.8 -4.2 9 -2.6 8.6 -1.6 H-6.4Z" fill="${c}" ${TRAIT}/><path d="M4.6 -6 C7 -5.6 9 -4 8.6 -1.8 H4.4 C3.8 -3.4 4 -5 4.6 -6Z" fill="#fff"/><path d="M-.6 -7.4 l2.6 -1 M.8 -5.6 l2.6 -1.2" stroke="#fff" stroke-width="1.2" stroke-linecap="round"/><path d="M-7 -2.6 H8.8 C9.4 -.8 8.8 .3 7.8 .3 H-6 C-7.2 .3 -7.4 -1 -7 -2.6Z" fill="#fff" ${TRAIT}/>`;
  function habiller(look){
    L=lookPropre(look);
    const peau=PEAUX[L.skin],pO=teinte(peau,-.18),ch=CHEVEUX_COUL[L.hairc],cf=COIFFURES[L.hair],tete=ACCESSOIRES[L.head],top=SWEATS[L.top],mc=ACCESSOIRES[L.fit].manche||top;
    const peint=(m,c)=>{m.c.setAttribute('stroke',c);m.h.setAttribute('stroke',teinte(c,.2))};
    peint(bA,teinte(mc,-.2));peint(bB,mc);const pant=L.fit==='cowroof'?'#f6f3ff':L.fit==='robot'?'#8b95c6':(opt.pantalon||'#33407e');peint(jA,pant);peint(jB,teinte(pant,-.22));
    [mainA,mainB].forEach((m,i)=>m.innerHTML=`<path d="M-3 -2.4 C-1.4 -4 2.4 -3.8 3.4 -1.6 C4.2 1 2.4 3.4 -.4 3.4 C-3 3.2 -4 -.4 -3 -2.4Z" fill="${L.fit==='robot'?'#5b6296':i?peau:pO}" ${TRAIT}/>`);
    const sh=opt.chaussures||'#ff4d6d';piedA.innerHTML=chaussure(sh);piedB.innerHTML=chaussure(teinte(sh,-.18));
    torseG.innerHTML=torse(L.fit,top)+(ACCESSOIRES[L.back].tissu&&!ACCESSOIRES[L.back].tissu.cape?`<path d="M-6.4 -18.4 C-3 -15.6 5 -15.6 7.6 -18.8 L7.4 -22 C4 -19.6 -3 -19.6 -6 -21.6Z" fill="${ACCESSOIRES[L.back].tissu.c}" ${TRAIT}/>`:ACCESSOIRES[L.back].tissu?`<circle cx="1" cy="-18.6" r="2" fill="#9b6bff" ${TRAIT}/>`:'')+(L.back==='rocket'||L.back==='octopus'?`<path d="M-4.6 -19.4 C-3 -14 -4 -8 -7.6 -5" stroke="${INK}" stroke-width="2.4" fill="none" stroke-linecap="round"/>`:'');
    capuche.innerHTML=L.fit==='robot'||L.back==='igloo'||L.head==='astro'?'':`<path d="M-7.6 -15.6 C-12.6 -18 -10 -25 -3 -24 C2 -24 6 -22 6.6 -18Z" fill="${teinte(L.fit==='cowroof'?'#f6f3ff':top,-.3)}" ${TRAIT}/>`;
    dosG.innerHTML=ACCESSOIRES[L.back].art||'';sway=dosG.querySelector('.sway');jet=dosG.querySelector('.jet');
    teteG.innerHTML=(tete.cache?cf.hat(ch):cf.back(ch))+
      `<path d="M-3.4 -3 L-3.6 3 C-1 5 3 5 4.6 2.6 L4 -2Z" fill="${pO}" ${TRAIT}/><path d="M-8.6 -12 C-9 -23.6 13.6 -24.6 13.4 -11 C13.4 -3.6 9.6 1.4 4.6 1.4 C-2.6 1.4 -8.4 -4 -8.6 -12Z" fill="${peau}" ${TRAIT}/><path d="M-7.8 -11 C-7.4 -4.4 -2.4 .6 4.4 .6 C1 -1.4 -3.4 -4.4 -3.8 -11Z" fill="${pO}" opacity=".7"/>`+
      `<ellipse cx="2.2" cy="-5" rx="2.4" ry="1.5" fill="#ff5c7a" opacity=".34"/><ellipse cx="11" cy="-5" rx="1.5" ry="1.4" fill="#ff5c7a" opacity=".34"/>`+
      `<g class="yeux"><ellipse cx="3.4" cy="-9.6" rx="1.75" ry="2.7" fill="${INK}"/><ellipse cx="10" cy="-9.6" rx="1.5" ry="2.6" fill="${INK}"/><circle cx="4" cy="-10.7" r=".8" fill="#fff"/><circle cx="10.5" cy="-10.7" r=".7" fill="#fff"/></g><path class="brows" stroke="${teinte(ch,-.25)}" stroke-width="1.5" stroke-linecap="round" fill="none"/><path d="M7.4 -7.6 q1.3 .9 0 1.6" stroke="${teinte(peau,-.4)}" stroke-width="1.1" fill="none" stroke-linecap="round"/><path class="bouche" ${TRAIT}/>`+
      (tete.cache&&L.hair!=='boucles'?`<path d="M-9 -14 C-9.6 -8 -8 -5.6 -6.6 -5 C-5.4 -8 -4.4 -10 -4.4 -14Z" fill="${ch}"/>`:'')+(tete.cache?'':cf.front(ch))+
      `<path d="M-6.6 -9.6 C-7 -12.4 -2.8 -12.6 -2.8 -9 C-2.8 -6.4 -5.8 -5.6 -6.4 -7.4Z" fill="${peau}" ${TRAIT}/>`+ACCESSOIRES[L.face].art+(tete.art||'');
    yeux=teteG.querySelector('.yeux');brows=teteG.querySelector('.brows');bouche=teteG.querySelector('.bouche');exprCour='';
    // tissu : chaîne de points
    tissuG.innerHTML='';tissu=null;const T=ACCESSOIRES[L.back].tissu;
    if(T){tissu={T,p:null,o:el('path',{fill:'none',stroke:INK,'stroke-linecap':'round','stroke-linejoin':'round'},tissuG),c:el('path',{fill:'none','stroke-linecap':'round','stroke-linejoin':'round'},tissuG)};
      if(T.cape){tissu.o.setAttribute('stroke-width',1.3);tissu.o.setAttribute('fill',T.c);tissu.c.setAttribute('stroke','#c5c1e2');tissu.c.setAttribute('stroke-width',1.2)}
      else{tissu.o.setAttribute('stroke-width',T.w+2.6);tissu.c.setAttribute('stroke-width',T.w);tissu.c.setAttribute('stroke',T.c);if(T.raies)tissu.r=el('path',{fill:'none',stroke:T.raies,'stroke-width':T.w,'stroke-dasharray':'4 5'},tissuG)}}
    // planche
    planche.innerHTML='';bd=null;
    if(!opt.sansPlanche){const b=ACCESSOIRES[L.board].b;bd={b,plein:null,w:[]};
      if(!b.vole)[-15,15].forEach(x=>{const w=g('',planche);w.innerHTML=`<path d="M-2.4 -5 H2.4 L1.4 0 H-1.4Z" fill="#9aa0cf" ${TRAIT}/><circle r="3.8" fill="${b.wheel}" ${TRAIT}/><g class="ray">${b.roue==='pierre'?`<path d="M-1.6 -1 l2 1 M.6 1.6 l1.4 -1" stroke="${INK}" stroke-width="1" stroke-linecap="round"/>`:`<circle r="1.5" fill="#fff"/><path d="M0 -2.9 V-1.4 M0 2.9 V1.4" stroke="${INK}" stroke-width="1"/>`}</g>`;bd.w.push([x,w,w.querySelector('.ray')])});
      if(b.plein){bd.plein=g('',planche);bd.plein.innerHTML=b.plein}
      else{bd.d=el('path',{stroke:INK,'stroke-width':1.3,'stroke-linejoin':'round'},planche);bd.l=el('path',{fill:'none','stroke-width':1.6,'stroke-linecap':'round'},planche);bd.a=g('',planche);bd.a.innerHTML=b.art||''}
    }
  }
  const EXPR={
   calme:['M1.4 -14 q2 -1.4 4 -.4 M8.8 -14.4 q1.6 -.8 3 .2','M4.6 -3.8 Q7.4 -1.6 10 -4','none',1],
   joie:['M1.2 -15 q2 -1.8 4.2 -.6 M8.8 -15.4 q1.6 -1.2 3.2 0','M3.8 -4.4 Q7.4 -4.8 10.8 -4.6 Q10 .2 7 0 Q4.4 -.2 3.8 -4.4Z','#8c2440',1],
   peur:['M1.2 -15 L5.2 -16.2 M8.8 -16.2 L12.2 -15.2','M5 -2 Q5 -5.2 7.4 -5.2 Q9.8 -5.2 9.8 -2 Q7.4 -.8 5 -2Z','#5a1a34',1.25],
   effort:['M1.2 -15 L5.4 -13.6 M8.8 -13.6 L12.2 -14.8','M4.4 -3.4 H10.2','none',.8],
   pense:['M1.2 -14 q2 -.8 4 0 M8.8 -16 q1.6 -1.4 3.2 -.2','M6.4 -3 q2 -1 3.4 -.2','none',1]};
  const e0={...POSE},reste={};let clip=null,ct=0,temps=Math.random()*9,mains=null,cligne=2,dernierY=0,vy=0,signaux=[];
  const E={L:()=>L,habiller,etat:e0,get occupe(){return !!clip},
    jouer(n){if(!FIGURES[n])return;const avant={...e0};clip=FIGURES[n];ct=0;const q={...POSE};lire(clip,0,q);for(const k in q){let r=avant[k]-q[k];if(k==='rot')r=((r%360)+540)%360-180;if(k==='yaw'||k==='roll'||k==='byaw')r=r-Math.round(r);reste[k]=r}signaux=[clip.pop&&['pop',clip.pop],clip.land&&['land',clip.land]].filter(Boolean)},
    /* dt en secondes ; v vitesse de défilement ; roule distance parcourue ; surPose modifie la pose ; renvoie les évènements (saut, réception) */
    animer(dt,v=0,roule=0,surPose){
      temps+=dt;const t=temps,q={...POSE},ev=[];let face='calme';
      if(clip){ct+=dt/clip.d;while(signaux.length&&ct>=signaux[0][1])ev.push(signaux.shift()[0]);if(ct>=1)clip=null;else{lire(clip,ct,q);face=ct<.9?clip.face:'calme'}}
      for(const k in reste){reste[k]*=Math.exp(-dt*14);q[k]+=reste[k]}
      const libre=1-q.free,vv=Math.max(-1,Math.min(1,v/420));
      q.crouch+=Math.sin(t*2.3)*.7*libre+Math.abs(vv)*3;q.lean+=Math.sin(t*2.3+.6)*1.1+vv*9*libre;q.head+=Math.sin(t*1.5)*2-vv*5;
      q.ay+=Math.sin(t*2.3+.5)*1.1;q.by+=Math.sin(t*2.3+1.2)*1.1;q.ax-=vv*2;q.bx-=vv*3;
      if(q.wob){const w=q.wob;q.ax+=Math.cos(t*19)*5*w;q.ay+=Math.sin(t*19)*8*w;q.bx+=Math.cos(t*19+2)*5*w;q.by+=Math.sin(t*19+2)*8*w;q.head+=Math.sin(t*15)*7*w}
      if(surPose){const f=surPose(q,t);if(f&&!clip)face=f}
      Object.assign(e0,q);for(const k in reste)if(!clip)e0[k]=q[k];
      // mains en léger retard sur le corps
      const cible=[q.ax,q.ay,q.bx,q.by];mains=mains?mains.map((m,i)=>m+(cible[i]-m)*(1-Math.exp(-dt*22))):cible;
      vy+=((q.y-dernierY)/Math.max(dt,.001)-vy)*.4;dernierY=q.y;
      const bobB=bd&&bd.b.vole?Math.sin(t*3)*1.2-1:0;
      // planche
      const bx=q.px,by=-9.5-q.py+bobB,c=Math.cos(q.ba*DEG),s=Math.sin(q.ba*DEG);
      const ay=q.free>.5?q.y:0;  // planche restée au sol pendant une chute
      if(bd){
        const ro=q.roll*2*Math.PI,co=Math.cos(ro),si=Math.sin(ro),yw=Math.cos(q.byaw*2*Math.PI),b=bd.b;
        planche.setAttribute('transform',`translate(${n1(bx-q.x)} ${n1(by+ay)}) rotate(${n1(q.ba)}) scale(${n1(Math.abs(yw)<.12?.12:yw)} 1)`);
        bd.w.forEach(([x,w,r])=>{w.setAttribute('transform',`translate(${x} ${n1(5.7*co)}) scale(1 ${co<0?-1:1})`);r.setAttribute('transform',`rotate(${n1(roule/3.8/DEG%360)})`)});
        if(bd.plein)bd.plein.setAttribute('transform',`scale(1 ${n1(Math.abs(co)<.2?.2:co)})`);
        else{const h=1.7+Math.abs(si)*5.4,e=-4.6*co;
          bd.d.setAttribute('d',`M-28 ${n1(e)} C-25 ${n1(e*.45-h*.9)} -21 ${n1(-h)} -17 ${n1(-h)} L17 ${n1(-h)} C21 ${n1(-h)} 25 ${n1(e*.45-h*.9)} 28 ${n1(e)} C26 ${n1(h*.8)} 21 ${n1(h)} 17 ${n1(h)} L-17 ${n1(h)} C-21 ${n1(h)} -26 ${n1(h*.8)} -28 ${n1(e)}Z`);
          bd.d.setAttribute('fill',Math.abs(si)<.25?b.deck:si>0?b.under:'#2a2d52');
          bd.l.setAttribute('d',Math.abs(si)<.25?(co>0?'M-24 -3 C-21 -1.7 -19 -1.5 -17 -1.5 H17 C19 -1.5 21 -1.7 24 -3':''):si>0?`M-14 0 L-6 ${n1(-h*.5)} L2 ${n1(h*.5)} L10 ${n1(-h*.5)} L16 0`:'');
          bd.l.setAttribute('stroke',Math.abs(si)<.25?'#23264a':'#fff');bd.a.style.display=Math.abs(si)<.3&&co>0?'':'none'}
      }
      // racine : saut, salto, vrille, écrasement
      let cy=Math.cos(q.yaw*2*Math.PI);if(Math.abs(cy)<.14)cy=cy<0?-.14:.14;
      const sx=cy*(1+q.sq),sy=1-q.sq,Y=-q.y;
      R.setAttribute('transform',`translate(${n1(q.x)} ${n1(Y)}) rotate(${n1(q.rot)} 0 -44) scale(${n1(sx)} ${n1(sy)})`);
      const monde=(x,y)=>{x*=sx;y*=sy;const a=q.rot*DEG,dy=y+44;return [q.x+x*Math.cos(a)-dy*Math.sin(a),Y-44+x*Math.sin(a)+dy*Math.cos(a)]};
      // pieds
      const pied=(x0,dx,dy,lx,ly,la,gp)=>{const X=bx+(x0+dx)*c+1.6*s,YY=by+(x0+dx)*s-1.6*c+dy,f=q.free;const x=X+(lx-X)*f,y=YY+(ly-YY)*f,a=q.ba*(1-f)+la*f;gp.setAttribute('transform',`translate(${n1(x)} ${n1(y)}) rotate(${n1(a)})`);const r=a*DEG;return [x-2.2*Math.cos(r)+8*Math.sin(r),y-2.2*Math.sin(r)-8*Math.cos(r)]};
      const pA=pied(10.5,q.ffx,q.ff,q.f1x,q.f1y,q.f1a,piedA),pB=pied(-10.5,q.fbx,q.fb,q.f2x,q.f2y,q.f2a,piedB);
      // bassin, buste, tête
      const hx=q.hx||0,hy=-43+q.crouch,la=q.lean*DEG,cl=Math.cos(la),sl=Math.sin(la),B=(x,y)=>[hx+x*cl-y*sl,hy+x*sl+y*cl];
      const trace=(m,x1,y1,k)=>{const d=`M${n1(x1)} ${n1(y1)} L${n1(k[0])} ${n1(k[1])} L${n1(k[2])} ${n1(k[3])}`;m.o.setAttribute('d',d);m.c.setAttribute('d',d);m.h.setAttribute('d',`M${n1(x1+1.6)} ${n1(y1+1)} L${n1(k[0]+1.6)} ${n1(k[1])}`)};
      let h1=B(3.6,-.6),h2=B(-3,-.6);
      trace(jA,h1[0],h1[1],plier(h1[0],h1[1],pA[0],pA[1],13.4,13,1));trace(jB,h2[0],h2[1],plier(h2[0],h2[1],pB[0],pB[1],13.4,13,1));
      const tt=`translate(${n1(hx)} ${n1(hy)}) rotate(${n1(q.lean)})`;torseG.setAttribute('transform',tt);dosG.setAttribute('transform',tt);capuche.setAttribute('transform',tt);
      const s1=B(5.4,-16),s2=B(-4.6,-16),kA=plier(s1[0],s1[1],s1[0]+mains[0],s1[1]+mains[1],10,10,-1),kB=plier(s2[0],s2[1],s2[0]+mains[2],s2[1]+mains[3],10,10,-1);
      trace(bA,s1[0],s1[1],kA);trace(bB,s2[0],s2[1],kB);
      const am=(k)=>Math.atan2(k[3]-k[1],k[2]-k[0])/DEG;mainA.setAttribute('transform',`translate(${n1(kA[2])} ${n1(kA[3])}) rotate(${n1(am(kA))})`);mainB.setAttribute('transform',`translate(${n1(kB[2])} ${n1(kB[3])}) rotate(${n1(am(kB))})`);
      const co=B(.4,-21);teteG.setAttribute('transform',`translate(${n1(co[0])} ${n1(co[1])}) rotate(${n1(q.lean*.35+q.head)}) scale(1.06)`);
      // visage
      if(q.dizzy>.5)face='peur';const ex=EXPR[face]||EXPR.calme;
      if(exprCour!==face){exprCour=face;brows.setAttribute('d',ex[0]);bouche.setAttribute('d',ex[1]);bouche.setAttribute('fill',ex[2])}
      cligne-=dt;if(cligne<-.13)cligne=1.6+Math.random()*3.4;const ey=cligne<0?.12:ex[3];yeux.setAttribute('transform',`translate(0 ${n1(-9.6*(1-ey))}) scale(1 ${n1(ey)})`);
      etoiles.style.display=q.dizzy>.05?'':'none';if(q.dizzy>.05)[...etoiles.children].forEach((e,i)=>{const a=t*5+i*2.1;e.setAttribute('transform',`translate(${n1(co[0]+Math.cos(a)*15)} ${n1(co[1]-27+Math.sin(a)*4)}) scale(${n1(q.dizzy*(1+Math.sin(a)*.3))})`)});
      if(sway)sway.setAttribute('transform',`rotate(${n1(Math.sin(t*3)*6+vy*.03-vv*8)} -5 -4)`);
      if(jet)jet.setAttribute('transform',`translate(0 2) scale(1 ${n1(Math.max(.25,Math.min(1.8,.4+vy*.012+Math.abs(vv)*.6))+Math.sin(t*40)*.12)}) translate(0 -2)`);
      if(ombre){const k=Math.max(.35,1-q.y/110);ombre.setAttribute('rx',n1((q.free>.5?20:27)*k));ombre.setAttribute('opacity',n1(.36*k));ombre.setAttribute('cx',n1(q.x))}
      // tissu
      if(tissu){const T=tissu.T,an=B(-5,-19),A=monde(an[0],an[1]);let p=tissu.p;
        if(!p)p=tissu.p=Array.from({length:T.n},(_,i)=>({x:A[0]-i*T.l,y:A[1]+i*1.5,ox:A[0]-i*T.l,oy:A[1]+i*1.5}));
        const pas=Math.min(dt,.033),vent=-(150+Math.max(0,v)*1.5-Math.min(0,v)*-1.2);
        p.forEach((a,i)=>{if(!i){a.x=A[0];a.y=A[1];return}const vx=(a.x-a.ox)*.93,wy=(a.y-a.oy)*.93;a.ox=a.x;a.oy=a.y;const fl=Math.sin(t*7-i*.9)*(60+Math.abs(v)*.25)+Math.sin(t*3.1+i)*40;a.x+=vx+vent*pas*pas*6;a.y+=wy+(125+fl*6*(i/T.n))*pas*pas*5});
        for(let r=0;r<5;r++)for(let i=1;i<p.length;i++){const a=p[i-1],b=p[i],dx=b.x-a.x,dy=b.y-a.y,d=Math.hypot(dx,dy)||.01,k=(d-T.l)/d;if(i===1){b.x-=dx*k;b.y-=dy*k}else{a.x+=dx*k*.5;a.y+=dy*k*.5;b.x-=dx*k*.5;b.y-=dy*k*.5}}
        p[0].x=A[0];p[0].y=A[1];p.forEach(a=>{if(a.y>-3)a.y=-3});
        const lisse=l=>{let d=`M${n1(l[0][0])} ${n1(l[0][1])}`;for(let i=1;i<l.length-1;i++)d+=` Q${n1(l[i][0])} ${n1(l[i][1])} ${n1((l[i][0]+l[i+1][0])/2)} ${n1((l[i][1]+l[i+1][1])/2)}`;const z=l[l.length-1];return d+` L${n1(z[0])} ${n1(z[1])}`};
        const pts=p.map(a=>[a.x,a.y]);
        if(T.cape){const h=[],b=[];pts.forEach((a,i)=>{const n=pts[Math.min(i+1,pts.length-1)],m=pts[Math.max(0,i-1)],dx=n[0]-m[0],dy=n[1]-m[1],d=Math.hypot(dx,dy)||1,w=4+i*1.9;h.push([a[0]+dy/d*w*.5,a[1]-dx/d*w*.5]);b.push([a[0]-dy/d*w,a[1]+dx/d*w])});
          const f1=h[h.length-1],f2=b[b.length-1],u=pts[pts.length-1],w=pts[pts.length-3];const cx=(u[0]-w[0])*.35,cz=(u[1]-w[1])*.35;
          const M=(k,o)=>`${n1(f1[0]+(f2[0]-f1[0])*k-cx*o)} ${n1(f1[1]+(f2[1]-f1[1])*k-cz*o)}`;
          tissu.o.setAttribute('d',lisse(h)+` L${M(.17,1)} L${M(.34,0)} L${M(.5,1)} L${M(.67,0)} L${M(.84,1)} L${n1(f2[0])} ${n1(f2[1])} `+lisse(b.reverse()).replace('M','L')+'Z');
          tissu.c.setAttribute('d',lisse(pts.slice(1,-1)))}
        else{const d=lisse(pts);tissu.o.setAttribute('d',d);tissu.c.setAttribute('d',d);if(tissu.r)tissu.r.setAttribute('d',d)}
      }
      return ev;
    }};
  habiller(opt.look);
  return E;
}
