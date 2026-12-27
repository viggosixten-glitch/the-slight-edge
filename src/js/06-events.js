/* ---------- events ---------- */
document.addEventListener('click',e=>{
  if(openSw&&!e.target.closest('[data-act]')){closeSw(openSw);return}
  const b=e.target.closest('[data-act]');if(!b)return;
  anchorEl=b;const a=b.dataset.act,t=today();
  if(a==='delrem'||a==='deltom'){const sw=b.closest('.swipe'),card=sw.querySelector('.habit'),id=sw.dataset.id,delF=a==='deltom'?deleteTom:deleteRem;openSw=null;vib(8);
    if(RM()){delF(id);return}
    b.classList.add('full');card.style.transition='opacity .18s var(--ease-out)';card.style.opacity='0';
    const ck=document.createElement('span');ck.className='ck';
    ck.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="#FFE1DC" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 7h16" pathLength="1"/><path d="M9 7V5.5A1.5 1.5 0 0 1 10.5 4h3A1.5 1.5 0 0 1 15 5.5V7" pathLength="1"/><path d="M6 7l1 12a2 2 0 0 0 2 2h6a2 2 0 0 0 2-2l1-12" pathLength="1"/><path d="M10 11v6M14 11v6" pathLength="1"/></svg>';
    b.appendChild(ck);
    setTimeout(()=>{let g=null;delF(id,()=>{g=ghost(sw)});if(!g)return;g.animate([{transform:'none',opacity:1},{transform:'translateX(-112%)',opacity:0}],{duration:450,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).onfinish=()=>g.remove()},620);return}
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
  if(a==='rem'&&Date.now()-noClick<450)return;
  if(a==='addrem'){addRemSheet();return}
  if(a==='addtom'){addTomSheet();return}
  if(a==='tomtog'){tomToggle();return}
  if(a==='tomedit'){if(Date.now()-noClick<450)return;tomEditSheet(b.dataset.id);return}
  if(a==='editrem'){editRemSheet();return}
  if(a==='rem'){const id=b.dataset.id;
    if(S.doneLog[id]){delete S.doneLog[id];if(S.doneAt)delete S.doneAt[id];save();flipRender();return}
    S.doneLog[id]=t;S.doneAt=S.doneAt||{};S.doneAt[id]=new Date().toISOString();{const k=S.rem.findIndex(x=>x.id===id);if(k>-1)S.rem.push(...S.rem.splice(k,1))}save();vib(10);
    if(RM()){ui.popDot=true;render();return}
    const sw=b.closest('.swipe'),from=sw.getBoundingClientRect(),txt=(S.rem.find(x=>x.id===id)||{}).t||'';
    b.blur();ui.popDot=true;ui.arriving=id;flipRender();flyBubble(from,id,txt);
  }
  else if(a==='editcost'){anchorEl=document.getElementById('cost');costSheet()}
  else if(a==='cfopen'){cfOpen()}
  else if(a==='side'){setSide(b.dataset.s)}
  else if(a==='tl'){const k=b.dataset.k;ui.tl[k]=!ui.tl[k];document.getElementById('tlw').innerHTML=tlHTML()}
  else if(a==='openq')openQ();
  else if(a==='why'){vib(6);whySheet()}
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
  else if(a==='editgoals'){goalsSheet()}
  else if(a==='ringrem'){const th=document.querySelector('.today-h');if(th){th.scrollIntoView({behavior:RM()?'auto':'smooth',block:'start'});setTimeout(()=>pulse(th),350)}}
  else if(a==='step'){ui.stSel=+b.dataset.i;const si=document.getElementById('stinfo');if(si)si.innerHTML=stairInfo(ui.stSel);const r=b.querySelector('rect');if(r&&r.animate&&!RM())r.animate([{opacity:1},{opacity:.55},{opacity:1}],{duration:320});vib(6)}
  else if(a==='salary')salarySheet(null,false);
  else if(a==='revenue')revenueSheet();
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
function swSet(card,o,q,anim){if(!card||!card.parentNode)return;const sw=card.parentNode,del=sw.querySelector('.del');
  card.classList.toggle('snap',!!anim);if(del)del.classList.toggle('snap',!!anim);
  card.style.transform=o?`translateX(${o}px)`:'';
  if(del){const vis=-o+26;del.style.clipPath=o<0?`inset(0 0 0 ${Math.max(0,card.offsetWidth-2-vis)}px round 0 28px 28px 0)`:''}}
function closeSw(card){if(!card||!card.isConnected){openSw=null;return}swSet(card,0,0,true);const sw=card.parentNode;openSw=null;setTimeout(()=>{if(openSw!==card&&sw)sw.classList.remove('sw')},340)}
document.addEventListener('touchstart',e=>{const b=e.target.closest('.swipe>.habit');
  if(openSw&&openSw!==b&&!e.target.closest('.del'))closeSw(openSw);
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

