/* ---------- events ---------- */
document.addEventListener('click',e=>{
  if(WR&&WR.row.contains(e.target)&&!e.target.closest('[data-wr]'))return;/* man skriver i raden */
  if(openSw&&!e.target.closest('[data-act]')){closeSw(openSw);return}
  const b=e.target.closest('[data-act]');if(!b)return;
  anchorEl=b;const a=b.dataset.act,t=today();
  if(a==='delrem'||a==='deltom'){const sw=b.closest('.swipe'),card=sw.querySelector('.habit'),id=sw.dataset.id,delF=a==='deltom'?deleteTom:deleteRem;openSw=null;vib(8);
    if(RM()){delF(id);return}
    b.classList.add('full');swRun(sw,SWR.has(sw)?SWR.get(sw).o:0,1,420);
    setTimeout(()=>{let g=null;delF(id,()=>{g=ghost(sw)});if(!g)return;g.animate([{transform:'none',opacity:1},{transform:'translateX(-112%)',opacity:0}],{duration:450,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).onfinish=()=>g.remove()},620);return}
  /* Checkar från svepet: raden glider tillbaka medan den fälls ut. Fokus sätts i samma tryck (tkAdd), annars visar iOS inget tangentbord */
  if(a==='addst'){const id=b.closest('.swipe').dataset.id,old=b.closest('.swipe').querySelector('.habit');vib(8);tkAdd(id);
    const sw=tkSw(id),c=sw&&sw.querySelector('.habit');if(!c)return;if(c!==old){sw.classList.add('sw');swSet(c,-c.offsetWidth/4,c.offsetWidth/4,false);c.offsetWidth}
    closeSw(c);return}
  if(a==='cleardone'){clearDone();return}
  else if(a==='addlog'){const i=document.getElementById('logi');if(!i.value.trim())return;addLog(i.value);save();render();return}
  else if(a==='logall'){ui.logAll=!ui.logAll;render();return}
  else if(a==='logdone'){const g=b.dataset.g,was=solvedMin();S.gsolved=S.gsolved||{};
    const on=!S.gsolved[g];if(on){S.gsolved[g]=t;vib(8)}else delete S.gsolved[g];
    save();if(on)sparks(b,['#22D3C5','#10D95B','#F5F4F7'],14);render();
    if(on){pulse('#dlgcard');const now=solvedMin();countTo(document.querySelector('.dlg .big'),was,now,v=>fmtMin(Math.round(v)));
      receipt($t('You bought back {0}',fmtMin(now-was)),$t('{0} in total that is no longer your job.',fmtMin(now)))}
    return}
  else if(a==='stepsok'||a==='stepsno'){const sec=b.closest('#sunday'),g=sec.dataset.g,v=sec.querySelector('[data-steps]').value;
    S.gsteps=S.gsteps||{};S.gsteps[g]=v;if(a==='stepsok'){S.gsolved=S.gsolved||{};S.gsolved[g]=t}save();render();return}
  if(openSw){closeSw(openSw);return}
  if((a==='rem'||a==='tktog'||a==='tkall'||a==='tks')&&Date.now()-noClick<450)return;
  if(a==='tktog'||a==='tkall'||a==='tks'){const sw=b.closest('.swipe'),id=sw&&sw.dataset.id;if(!id||e.target.closest('.tka'))return;
    if(a==='tktog')tkToggle(id);else if(a==='tkall')tkFinish(id,((tkX(id)||{}).st||[]).map(s=>s.d?1:0));else tkTick(id,[...b.parentNode.querySelectorAll('.tks')].indexOf(b));return}
  if(a==='addrem'){wrRemNew();return}
  if(a==='addtom'){wrTomNew();return}
  if(a==='tomtog'){tomToggle();return}
  if(a==='tomedit'){if(Date.now()-noClick<450)return;wrTomEdit(b.dataset.id);return}
  if(a==='rem'){const id=b.dataset.id;
    if(S.doneLog[id]){tkUndone(S.rem.find(x=>x.id===id));delete S.doneLog[id];if(S.doneAt)delete S.doneAt[id];save();flipRender();return}
    S.doneLog[id]=t;S.doneAt=S.doneAt||{};S.doneAt[id]=new Date().toISOString();{const k=S.rem.findIndex(x=>x.id===id);if(k>-1)S.rem.push(...S.rem.splice(k,1))}save();vib(10);
    if(RM()){ui.popDot=true;render();return}
    const sw=b.closest('.swipe'),from=sw.getBoundingClientRect(),txt=(S.rem.find(x=>x.id===id)||{}).t||'';
    b.blur();ui.popDot=true;ui.arriving=id;flipRender();flyBubble(from,id,txt);
  }
  else if(a==='salask'){salAskGo(b)}
  else if(a==='salskip'){S.salarySnooze=b.dataset.m;save();vib(6);salShut()}
  else if(a==='cfopen'){cfOpen()}
  else if(a==='side'){setSide(b.dataset.s)}
  else if(a==='tl'){const k=b.dataset.k;ui.tl[k]=!ui.tl[k];document.getElementById('tlw').innerHTML=tlHTML()}
  else if(a==='openq')openQ();
  else if(a==='why'){vib(6);wrWhy()}
  else if(a==='nu')nuGo(b.dataset.k);
  else if(a==='nux'){nuOff(b.dataset.k);vib(5);flipRender(()=>{const n=document.getElementById('nu');if(n&&!RM()){const g=ghost(n);g.animate([{opacity:1},{opacity:0}],{duration:200,fill:'forwards'}).onfinish=()=>g.remove()}})}
  else if(a==='tl0'){daySheet(today());return}
  else if(a==='range'){if(b.dataset.r!==ui.range)jZoom(b.dataset.r)}
  else if(a==='today'){daySheet(today())}
  else if(a==='gymday'){G.sess=G.sess||{};const k=today(),on=!G.sess[k];if(on)G.sess[k]=1;else delete G.sess[k];gsave();updGymHead();hbTouch(k);
    const nd=document.querySelector('#ghd .gdt');if(on&&nd){vib(10);if(!RM())nd.animate([{transform:'scale(.85)'},{transform:'scale(1.15)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.23,1,.32,1)'});sparks(nd,['#3E7BFF','#9DBBFF','#F5F4F7'],14)}
    if(typeof renderPr==='function')renderPr()}
  else if(a==='ringlab')ringLab();
  else if(a==='showpct'){if(!ui.pctBusy){vib(6);playPct(true)}}
  else if(a==='showring'&&!ui.pctBusy&&!RM()){ui.showRing=true;const c=document.getElementById('edgecard');if(c){c.outerHTML=edgeCard();ringSync();pctWatch();const n=document.getElementById('edgecard');ui.pctBusy=1;pctAnim(n,true)}}
  else if(a==='showring'&&!ui.pctBusy){ui.showRing=true;const c=document.getElementById('edgecard');if(c){const h0=c.offsetHeight;c.outerHTML=edgeCard();ringSync();pctWatch();
    const n=document.getElementById('edgecard');if(n&&!RM()&&n.animate){const h1=n.offsetHeight;n.animate([{height:h0+'px'},{height:h1+'px'}],{duration:380,easing:'cubic-bezier(.23,1,.32,1)'});n.querySelectorAll('.ewrap').forEach(x=>x.animate([{opacity:0,transform:'scale(.96)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.23,1,.32,1)'}))}vib(6)}}
  else if(a==='editgoals'){goalsWrite()}
  else if(a==='ringrem'){const th=document.querySelector('.today-h');if(th){th.scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'});setTimeout(()=>pulse(th),350)}}
  else if(a==='step'){ui.stSel=+b.dataset.i;const si=document.getElementById('stinfo');if(si)si.innerHTML=stairInfo(ui.stSel);const r=b.querySelector('rect');if(r&&r.animate&&!RM())r.animate([{opacity:1},{opacity:.55},{opacity:1}],{duration:320});vib(6)}
  else if(a==='revenue')revWrite();
  else if(a==='settings')settingsSheet();
  else if(a==='heroimg')imgSheet();
  else if(a==='heroans'){if(e.target.closest('.qo'))return;heroAns()}
  else if(a==='gym'){G.sess=G.sess||{};const k=today(),on=!G.sess[k];if(on)G.sess[k]=1;else delete G.sess[k];gsave();hbTouch(k);
    const tmp=document.createElement('div');tmp.innerHTML=gymBtn();const nb=tmp.firstElementChild;b.replaceWith(nb);updGymHead();
    if(on){vib(10);if(!RM())nb.querySelector('.dot').animate([{transform:'scale(.9)'},{transform:'scale(1.08)'},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.23,1,.32,1)'});sparks(nb.querySelector('.dot'),['#3E7BFF','#9DBBFF','#F5F4F7'],16)}}
});
/* Private/Business: färgen sträcks mjukt ut mot den andra knappen, drar ihop sig där och tonar över till den nya färgen.
   Pillret ligger bakom knapparnas text. I Edge-kortet ligger det fast bakom sidan (kortet byts ut under tiden),
   i kassaflödesvyn ligger det inne i den nya väljaren. */
const SIDE_C={priv:'#10D95B',biz:'#1A8FE3'};
function segPill(a,b,c0,c1,host,ox,oy){
  const p=document.createElement('i');p.className='segpill';
  const R=getComputedStyle(document.documentElement).getPropertyValue('--r1')||'12px';
  Object.assign(p.style,{left:(a.left-ox)+'px',top:(a.top-oy)+'px',width:a.width+'px',height:a.height+'px',borderRadius:R,background:c1});
  host.appendChild(p);document.documentElement.classList.add('segmv');
  const L=Math.min(a.left,b.left)-ox,W=Math.max(a.right,b.right)-Math.min(a.left,b.left);
  const an=p.animate([{left:(a.left-ox)+'px',width:a.width+'px',background:c0},{left:L+'px',width:W+'px',offset:.42},{left:(b.left-ox)+'px',width:b.width+'px',background:c1}],{duration:480,easing:'cubic-bezier(.65,0,.35,1)'});
  const on=host.querySelector('button.on');if(on){on.classList.add('segin');setTimeout(()=>on.classList.remove('segin'),300)}
  const end=()=>{p.remove();if(!document.querySelector('.segpill'))document.documentElement.classList.remove('segmv')};an.onfinish=end;an.oncancel=end}
function segSlide(seg,to,after){
  const from=seg&&seg.querySelector('button.on'),tb=seg&&seg.querySelector(`button[data-s="${to}"]`);
  if(RM()||!from||!tb||from===tb){after();return}
  const a=from.getBoundingClientRect(),b=tb.getBoundingClientRect(),c0=getComputedStyle(from).backgroundColor,c1=SIDE_C[to];
  after();
  /* Pillret ligger i väljaren som syns efter bytet (kassaflödet ritas om, Edge-kortet flyttar med sin väljare) */
  const ns=(after.seg&&after.seg())||seg,r=ns.getBoundingClientRect(),cl=ns.clientLeft||0,ct=ns.clientTop||0;segPill(a,b,c0,c1,ns,r.left+cl,r.top+ct)}
function setSide(s){if(s==='biz'&&S.biz===null){bizAsk(()=>setSide('biz'));return}const el=document.getElementById('cost');if(ui.cost===s||(el&&el.dataset.busy))return;ui.cost=s;vib(6);
  const go=()=>{if(el)el.querySelectorAll('.cfseg button').forEach(b=>{const on=b.dataset.s===s;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});swapCard(el,costCard,s==='biz','.full',null)};segSlide(el&&el.querySelector('.cfseg'),s,go)}
let sx=null,sy=null;
let rs=null,openSw=null;
/* Svepet (v3.31): raden, Steps och Delete ritas i samma bildruta med samma kant, så att de aldrig glider isär en pixel.
   Raden är genomskinlig, så inget får ligga under den: Steps börjar exakt där raden slutar. Steps är heltäckande, så Delete går u px in under Steps, annars syns en mörk söm i kurvan.
   Ytterhörnen klipps bara av rutan (.swipe). Knapparna har inga egna hörn, annars smalnar färgen av i hörnen.
   Innan raden har rört sig är knapparna helt bortklippta, annars lyser de igenom hela raden i en bildruta (blinket före v3.34).
   Steps är en fjärdedel av raden och Delete DELW av det. s.o = hur långt Steps har glidit, s.f = det röda har tagit hela raden (0–1). */
const SWR=new WeakMap(),DELW=.8;
function swDraw(sw){const s=SWR.get(sw),card=sw.querySelector('.habit'),st=sw.querySelector('.adst'),de=sw.querySelector('.del');if(!s||!card||!de)return;
  const r=TK[sw.dataset.id],tk=r&&r.h===card,w=sw.offsetWidth,h=tk?tkH(r):card.getBoundingClientRect().height||card.offsetHeight,px=x=>Math.round(x*devicePixelRatio)/devicePixelRatio,o=px(s.o),d=px(s.o*DELW),on=o||s.f,full=x=>x-s.f*(x+80);
  /* c = radens högerkant, m = Steps högerkant. När man tar bort fortsätter raden ut till vänster, och det röda tar först Steps plats och följer sedan raden */
  const c=full(w-d-(st?o:0)),m=st?c+o*Math.max(0,1-2.4*s.f):c,u=Math.min(1.5,(m-c)/2);
  card.style.transform=on?`translateX(${c-w}px)`:'';
  const gap=(x1,x2)=>window.sqGap?sqGap(h,28,x1,x2):`inset(0 ${Math.max(0,w-x2)}px 0 ${Math.max(0,x1-14)}px round 0 28px 28px 0)`;
  const no='inset(0 0 0 100%)';de.style.clipPath=on?gap(m-u,w+60):no;if(st){st.style.transform=d?`translateX(${-d}px)`:'';st.style.clipPath=on?gap(c+d,m+d):no}
  /* --ox: rutorna är rundade åt höger, så deras mitt ligger en bit till vänster om halva bredden */
  [de,st].forEach(b=>{if(b){b.style.height=on?h+'px':'';b.style.setProperty('--ox',(340/h).toFixed(1)+'px')}});
  /* En rad som fälls ut är högre än det som ritas: rutan klipps efter det som ritas */
  if(window.sqPath&&(tk||sw.qr)){sw.qr=on?1:0;sw.style.clipPath=on?`path("${sqPath(w,h,28)}")`:sw.qrc||''}}
function swRun(sw,to,f,ms,then){let s=SWR.get(sw);if(!s)SWR.set(sw,s={o:0,f:0});cancelAnimationFrame(s.raf);const o0=s.o,f0=s.f,E=pbEase(.23,1,.32,1);let t0=null;
  if(!o0&&to){/* raden börjar på en hel pixel, annars blir över- och underkanten suddig */const y=sw.getBoundingClientRect().top*devicePixelRatio,d=(Math.round(y)-y)/devicePixelRatio;sw.style.translate=Math.abs(d)>.01?`0 ${d}px`:''}
  const step=now=>{if(t0==null&&now!=null)t0=now;const p=ms&&!RM()?now==null?0:Math.min(1,Math.max(0,(now-t0)/ms)):1,e=p<1?E(p):1;s.o=o0+(to-o0)*e;s.f=f0+(f-f0)*e;if(sw.isConnected)swDraw(sw);if(p<1&&sw.isConnected)s.raf=requestAnimationFrame(step);else{if(!to&&!f)sw.style.translate='';if(then)then()}};step()}
function swSet(card,o,q,anim,then){if(!card||!card.parentNode)return;swRun(card.parentNode,-o,0,anim?360:0,then)}
function closeSw(card){if(!card||!card.isConnected){openSw=null;return}const sw=card.parentNode;openSw=null;swSet(card,0,0,true,()=>{if(openSw!==sw.querySelector('.habit'))sw.classList.remove('sw')})}
document.addEventListener('touchstart',e=>{const b=e.target.closest('.swipe>.habit:not(.wron)');
  if(openSw&&openSw!==b&&!e.target.closest('.del,.adst'))closeSw(openSw);/* fingret på en av knapparna stänger inte svepet, annars glider raden in under det */
  rs=b?{b,x:e.touches[0].clientX,y:e.touches[0].clientY,drag:false,hist:[],base:b===openSw?-b.offsetWidth/4:0,o:0}:null},{passive:true});
document.addEventListener('touchmove',e=>{if(!rs)return;if(cmPress&&cmPress.lifted){rs=null;return}const dx=e.touches[0].clientX-rs.x,dy=e.touches[0].clientY-rs.y;
  /* Bara två lägen: stängd och öppen. Så fort riktningen är tydlig animeras raden dit – ingen mellanposition som kan hacka. */
  if(rs.drag)return;
  if(!(Math.abs(dx)>16&&Math.abs(dx)>Math.abs(dy)*1.5))return;
  rs.drag=true;noClick=Date.now();const q=rs.b.offsetWidth/4;
  if(dx<0){if(rs.base<0)return;rs.b.parentNode.classList.add('sw');swSet(rs.b,-q,q,true);openSw=rs.b;vib(6)}
  else if(rs.base<0)closeSw(rs.b);
},{passive:true});
function swEnd(cancel){if(!rs)return;const r=rs;rs=null;if(r.drag)noClick=Date.now()}
document.addEventListener('touchend',()=>swEnd(false),{passive:true});
document.addEventListener('touchcancel',()=>swEnd(true),{passive:true});
let swEl=null;
document.addEventListener('touchstart',e=>{swEl=e.target.closest('.cost');if(swEl){sx=e.touches[0].clientX;sy=e.touches[0].clientY}else sx=null},{passive:true});
document.addEventListener('touchend',e=>{if(sx===null)return;const dx=e.changedTouches[0].clientX-sx,dy=e.changedTouches[0].clientY-sy;sx=null;if(Math.abs(dx)>40&&Math.abs(dx)>Math.abs(dy)*1.3){setSide(dx<0?'biz':'priv')}},{passive:true});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='logi'){e.preventDefault();if(e.target.value.trim()){addLog(e.target.value);save();render()}}});
document.addEventListener('input',e=>{
  const el=e.target,t=today();
  if(el.dataset.steps!==undefined){const sec=el.closest('#sunday');S.gsteps=S.gsteps||{};S.gsteps[sec.dataset.g]=el.value;save()}
});

