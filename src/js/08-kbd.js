/* ---------- Tangentbordet (v3.30) ----------
   Regel (ägaren 29 dec): raden man skriver i glider alltid mjukt till precis ovanför tangentbordet, och tillbaka när man är klar.
   iOS säger till först när tangentbordet är uppe. Därför har appen höjden från början (kbStd) och börjar i samma tryck, innan man skrivit något.
   När tangentbordet väl är uppe sparas den riktiga höjden, för bokstäver och siffror var för sig, och skillnaden på några pixlar glider med i samma rörelse.
   Ägaren 31 dec (v3.37): raden ska ALLTID stå på samma höjd, tydligt ovanför Safaris list, innan man skrivit något. På iPhone gäller därför den
   inbyggda höjden, och det telefonen uppger får bara lyfta raden högre, aldrig sänka den.
   En fjäder drar sidan. Målet mäts i varje bildruta, så att det blir rätt även när raden själv växer eller flyttar sig. */
const KB={on:false,i:null,row:null,box:null,raf:0,x:0,v:0,y0:0,pad:0,t0:0,free:false,back:false,no:false,fix:0,ih:0};
const KB_GAP=12,KB_W=15;
const kbVV=()=>window.visualViewport,kbOpen=()=>{const v=kbVV();return !!v&&innerHeight-v.height>80};
const kbTouch=()=>window.matchMedia&&matchMedia('(pointer:coarse)').matches;
/* Även när telefonen utger sig för att vara en Mac ("Begär datorwebbplats") */
const kbPhone=/iPhone|iPod/.test(navigator.userAgent)||/Apple/.test(navigator.vendor||'')&&navigator.maxTouchPoints>1&&Math.min(screen.width,screen.height)<=500;
const kbNum=i=>!!i&&/^(numeric|decimal|tel)$/.test(i.inputMode||''),kbKey=i=>kbNum(i)?'edge:kbn':'edge:kb';
/* iOS 26 och senare: Safaris list med pilar och bock svävar ovanför tangenterna och räknas inte in i höjden som telefonen uppger */
const kb26=kbPhone&&!!window.CSS&&CSS.supports('animation-timeline:scroll()'),KB_BAR=58;
const kbHome=()=>navigator.standalone===true||!!window.matchMedia&&matchMedia('(display-mode:standalone)').matches;
/* Höjden från start (v3.35), stående iPhone: tangentbordet med förslagsraden (iOS 26–27: 328 och 347, äldre iOS: 336 och 346, med hemknapp 260 och 271)
   plus Safaris list ovanför (58 från iOS 26, uppmätt på ägarens iPhone, annars 45). Från iOS 26 samma höjd för bokstäver och siffror */
function kbStd(i){if(!kbPhone||innerWidth>innerHeight)return 0;const w=Math.min(screen.width,screen.height),h=Math.max(screen.width,screen.height),n=kbNum(i);
  if(kb26)return h<=736?(w>=414?329:318):w>=414?405:386;
  return h<=736?(w>=414?(n?271:316):(n?261:305)):w>=414?(n?356:392):(n?342:378)}
/* Rättar höjden som telefonen uppger (v3.36). I hemskärmsappen börjar sidan under statusraden, men iOS räknar den synliga höjden från skärmens
   överkant, så höjden blir en statusrad för låg (242 i stället för 301). Ett tangentbord är aldrig så lågt, därför rättas bara omöjliga värden.
   Sedan läggs Safaris list till om den saknas. En redan rättad höjd ändras inte */
function kbFix(r){if(!kbPhone||r<=80||innerWidth>innerHeight)return r;const w=Math.min(screen.width,screen.height),sh=Math.max(screen.width,screen.height),old=sh<=736,o=sh-innerHeight;
  if(kbHome()&&o>=20&&o<=80&&r<(old?212:290))r+=o;
  if(kb26&&r<(old?262:w>=414?356:340))r+=KB_BAR;return r}
const kbRaw=()=>{const v=kbVV();return v?Math.round(innerHeight-v.height):0};
const kbLast=(i=KB.i)=>{const s=kbStd(i);let h=0;try{h=kbFix(+localStorage.getItem(kbKey(i))||0)}catch(e){}return s?Math.max(s,Math.min(h,s+60)):h};
/* Höjden som gäller när tangentbordet är uppe */
const kbNow=(i=KB.i)=>Math.max(kbStd(i),kbFix(kbRaw()));
/* Tangentbordets överkant. 0 = det är inte uppe och väntas inte upp */
/* iPhone (v3.38): visualViewport.offsetTop räknas ALDRIG. I hemskärmsappen uppger iOS en förskjutning (117 på ägarens telefon) som redan är inräknad i
   radernas läge, så i v3.35–v3.37 gled raden först upp rätt och sedan ner lika mycket. I stället räknas radens plats i dokumentet (kbDoc) mot sidans scroll. */
function kbTop(){const v=kbVV();if(!v)return 0;if(kbOpen())return kbPhone&&kbStd()?(KB.ih||innerHeight)-kbNow():v.offsetTop+v.height;
  const h=kbLast();return h&&!KB.no&&kbTouch()&&h<innerHeight*.7?innerHeight-h:0}
/* Frågorna, arken och guiden ligger redan ovanför tangentbordet */
const kbSkip=i=>!i.matches||!i.matches('input:not([type=date]):not([type=file]):not([type=checkbox]):not([type=range]),textarea')||i.readOnly||!!i.closest('.bso,.bs,.qo,#wk');
/* Det som ska synas: raden, eller bara fältet när raden är hög */
function kbRow(i){const p=i.closest('.tka')?i.closest('.tkr'):i.closest('.pedl,.tks,.wrlr,.pbfm');if(p)return p;const w=WR&&WR.row.contains(i)?WR.row:null;return w&&w.offsetHeight<230?w:i}
const kbY=()=>KB.box?KB.box.scrollTop:scrollY;
const kbTo=y=>{if(KB.box)KB.box.scrollTop=y;else scrollTo(0,y)};
const kbMax=()=>KB.box?KB.box.scrollHeight-KB.box.clientHeight:document.documentElement.scrollHeight-innerHeight;
/* Extra plats längst ner när sidan är för kort för att raden ska nå upp */
function kbPad(n){n=Math.max(0,Math.ceil(n));if(n===KB.pad)return;KB.pad=n;const e=KB.box||document.body;if(n)e.style.setProperty('--kbp',n+'px');else e.style.removeProperty('--kbp');e.classList.toggle('kbpad',!!n)}
/* Var raden står på skärmen: läget i dokumentet minus scrollen. Oberoende av vilken yta iOS räknar getBoundingClientRect från */
function kbDoc(e){const r=e.getBoundingClientRect();if(!kbPhone||KB.box)return r;const o=document.documentElement.getBoundingClientRect().top+scrollY;return{top:r.top-o,bottom:r.bottom-o,height:r.height}}
function kbGoal(){
  if(KB.back)return Math.max(0,Math.min(KB.y0,kbMax()-KB.pad));
  const top=kbTop();if(!top||!KB.row||!KB.row.isConnected)return null;
  const r=kbDoc(KB.row),d=Math.max(Math.min(r.bottom+KB_GAP-top,r.top-76),r.bottom+KB_GAP-top>0&&r.height>top-90?kbDoc(KB.i).bottom+KB_GAP-top:-1e5);
  const y=kbY()+d,over=y-(kbMax()-KB.pad);if(over>KB.pad)kbPad(over);return Math.max(0,Math.min(y,kbMax()))}
function kbRun(){KB.t0=performance.now();KB.free=false;if(KB.raf)return;KB.x=kbY();KB.v=0;let last=performance.now(),still=0;
  const f=now=>{KB.raf=0;if(KB.free)return;const g=kbGoal();const dt=Math.min(.034,Math.max(.001,(now-last)/1000));last=now;
    if(g!=null){quiet(150);
      if(RM()){KB.x=g;KB.v=0}else{const n=4;for(let k=0;k<n;k++){const h=dt/n;KB.v+=(KB_W*KB_W*(g-KB.x)-2*KB_W*KB.v)*h;KB.x+=KB.v*h}}
      if(Math.abs(g-KB.x)<.4&&Math.abs(KB.v)<6){KB.x=g;KB.v=0;still++}else still=0;
      if(Math.abs(kbY()-KB.x)>.2)kbTo(KB.x)}
    else still++;
    if(still>3&&(KB.back||now-KB.t0>700&&!tkRaf)){if(KB.back){kbPad(0);KB.back=false;KB.on=false;KB.box=null}return}
    KB.raf=requestAnimationFrame(f)};
  KB.raf=requestAnimationFrame(f)}
const kbRO=window.ResizeObserver?new ResizeObserver(()=>{if(KB.on&&!KB.back&&!KB.free&&kbTop())kbRun()}):null;
function kbFocus(i){if(kbSkip(i))return;const box=i.closest('.cfv,.gv');clearTimeout(KB.out);
  if(KB.on&&KB.box!==box){kbPad(0);KB.on=false;cancelAnimationFrame(KB.raf);KB.raf=0}
  if(!KB.on){KB.on=true;KB.box=box;KB.y0=kbY();KB.moved=false;KB.ih=kbOpen()?KB.ih||innerHeight:innerHeight}
  KB.back=false;KB.fix=0;KB.i=i;KB.row=kbRow(i);if(kbRO){kbRO.disconnect();kbRO.observe(KB.row)}
  if(kbTop())kbRun();
  /* Inget tangentbord kom upp (t.ex. ett Bluetooth-tangentbord): gå tillbaka och gissa inte igen */
  clearTimeout(KB.w);if(!kbPhone&&!kbOpen()&&kbTop())KB.w=setTimeout(()=>{if(KB.on&&!kbOpen()&&kbLast()){KB.no=true;kbBack()}},1400)}
/* Klar: sidan går tillbaka dit den var, om man inte scrollat själv */
function kbBack(){clearTimeout(KB.w);if(!KB.on)return;if(kbRO)kbRO.disconnect();KB.row=KB.i=null;
  if(KB.moved)KB.y0=kbY();KB.back=true;if(KB.box&&!KB.box.isConnected){KB.on=KB.back=false;KB.box=null;KB.pad=0;return}kbRun()}
/* Rutor längst ner (--kb): de glider upp i samma stund som man trycker i fältet, med samma fjäder */
const KV={x:0,v:0,to:0,raf:0};
function kbVar(to,now){KV.to=to;document.documentElement.classList.toggle('kbd',to>0);const set=()=>document.documentElement.style.setProperty('--kb',KV.x.toFixed(1)+'px');
  if(RM()||now&&!KV.raf){KV.x=to;KV.v=0;set();return}if(KV.raf||KV.x===to)return;let last=performance.now();
  const f=now=>{KV.raf=0;const h=Math.min(.034,Math.max(.001,(now-last)/1000))/4;last=now;for(let k=0;k<4;k++){KV.v+=(KB_W*KB_W*(KV.to-KV.x)-2*KB_W*KV.v)*h;KV.x+=KV.v*h}
    if(Math.abs(KV.to-KV.x)<.3&&Math.abs(KV.v)<6){KV.x=KV.to;KV.v=0;set();return}set();KV.raf=requestAnimationFrame(f)};KV.raf=requestAnimationFrame(f)}
const kbField=i=>!!i&&!!i.matches&&i.matches('input:not([type=date]):not([type=file]):not([type=checkbox]):not([type=range]),textarea')&&!i.readOnly;
document.addEventListener('focusin',e=>{const i=e.target;kbFocus(i);if(kbPhone&&kbTouch()&&kbField(i)&&!kbOpen()&&i.closest('.bs,.qo'))kbVar(kbLast(i))});
document.addEventListener('focusout',()=>{clearTimeout(KB.out);KB.out=setTimeout(()=>{const a=document.activeElement;if(!kbField(a)&&KV.to&&!kbOpen())kbVar(0);if(!a||a===document.body||kbSkip(a))kbBack()},60)});
/* Alltid på plats, men högst två gånger i rad så att appen aldrig kan börja studsa mot iOS (v3.38): flyttar iOS sidan själv, eller hamnar raden snett av något annat skäl, glider den tillbaka. Har man dragit bort den kommer den tillbaka när man skriver */
let kbFing=0,kbTY=0;
['touchstart','touchend','touchcancel'].forEach(t=>document.addEventListener(t,e=>{kbFing=e.touches.length;if(t==='touchstart')kbTY=e.touches[0].clientY},{passive:true}));
setInterval(()=>{if(!KB.on||KB.back||KB.free||KB.raf||kbFing||!KB.row||KB.fix>=2)return;const g=kbGoal();if(g!=null&&Math.abs(g-kbY())>1.5){KB.fix++;kbRun()}},200);
document.addEventListener('input',e=>{if(KB.on&&!KB.back&&e.target===KB.i){KB.fix=0;if(KB.free)kbRun()}});
/* Drar man själv i sidan släpper appen direkt. Ett finger som bara darrar räknas inte */
document.addEventListener('touchmove',e=>{if(e.touches[0]&&Math.abs(e.touches[0].clientY-kbTY)<10)return;if(KB.on&&!KB.back&&!(e.target.closest&&e.target.closest('.wri,.tki'))){KB.free=true;KB.moved=true}else if(KB.back){KB.free=true;KB.back=false;KB.on=false;const m=kbMax()-KB.pad;if(kbY()<=m)kbPad(0)}},{passive:true});
/* Ett tryck i ett fält får iOS att hoppa med sidan själv. Appen sätter fokus i stället, så att det bara blir en rörelse */
let kbTap=null;
document.addEventListener('touchstart',e=>{const l=e.target.closest&&e.target.closest('.tka'),i=l?l.querySelector('.tki'):e.target,t=e.touches[0];kbTap=e.touches.length===1&&i.closest&&!kbOpen()&&i!==document.activeElement&&!kbSkip(i)?{i,x:t.clientX,y:t.clientY,t:performance.now()}:null},{passive:true});
document.addEventListener('touchend',e=>{const q=kbTap;kbTap=null;if(!q||!e.cancelable||performance.now()-q.t>450)return;const t=e.changedTouches[0];if(Math.hypot(t.clientX-q.x,t.clientY-q.y)>10)return;
  e.preventDefault();try{q.i.focus({preventScroll:true});q.i.setSelectionRange(q.i.value.length,q.i.value.length)}catch(_){}},{passive:false});
(function(){const vv=kbVV();if(!vv)return;let was=false;
  /* Om tangentbordet är uppe avgörs bara av dess höjd. Att man panorerar skärmen (offsetTop) får aldrig räknas som att det öppnas eller stängs. */
  const upd=()=>{const open=kbOpen(),h=kbFix(kbRaw()),kb=Math.max(0,Math.round(kbPhone&&kbStd()?kbNow(document.activeElement):h-vv.offsetTop));
    const a=document.activeElement;if(open||!(kbPhone&&KV.to&&kbField(a)&&a.closest('.bs,.qo')))kbVar(open?kb:0,open&&was);
    if(open!==was)quiet(900);
    if(open){KB.no=false;clearTimeout(KB.w);if(innerWidth<innerHeight&&kbField(a)&&h!==kbLast(a)){try{localStorage.setItem(kbKey(a),h)}catch(e){}}
      if(KB.on&&!KB.back&&!KB.free)kbRun()}
    was=open};
  vv.addEventListener('resize',upd);vv.addEventListener('scroll',upd);setTimeout(upd,0)})();
/* Mätning (v3.38): trycker man på versionen längst ner i Settings visas telefonens värden från senaste gången man skrev. Bara siffror, sparas inte i backupen */
let kbLog='';
document.addEventListener('focusin',e=>{const i=e.target;if(!kbPhone||!kbField(i))return;const y0=Math.round(scrollY),P=[];[0,300,600,900,1500].forEach(t=>setTimeout(()=>{const v=kbVV(),r=i.isConnected&&i.getBoundingClientRect();if(!v||!r)return;
  P.push([t,v.height,v.offsetTop,scrollY-y0,document.documentElement.getBoundingClientRect().top+scrollY,r.bottom].map(Math.round).join(' '));kbLog=[innerHeight,screen.height,KB.ih,kbStd(i),kbHome()?'h':'s'].join(' ')+' | '+P.join(' | ')},t))});
document.addEventListener('click',e=>{const s=e.target.closest&&e.target.closest('.sver');if(s&&kbLog)s.textContent='Edge '+APP_V+' · '+kbLog});
