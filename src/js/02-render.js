/* ---------- render ---------- */
const CHECK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.2 4.2L19 7" pathLength="1" stroke="currentColor" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

/* Bildens rörelse räknas från en fast starttid, så den fortsätter mjukt när sidan ritas om */
let HT0=null;
function render(){return dcScope(renderNow)}
function renderNow(){
  openSw=null;
  const t=today(),mk=t.slice(0,7),dt=parseKey(t);
  const [qt,qa]=quote();
  const total=Math.max(1,diffDays(S.start,S.target));
  const left=Math.max(0,diffDays(t,S.target));
  const pct=Math.min(100,Math.max(0,(1-left/total)*100));
  const rev=revOf(mk);
  const cnt=doneCount(t),hb=hbCount(t);
  const td=day(t);
  if(!document.getElementById('qo'))heroGo();
  if(ui.boot||HT0===null)HT0=performance.now()+(ui.boot?1600:0);

  let h=`
  <section class="hero${heroSrc()?'':' noimg'}${heroWait()?' tall':''}" data-act="heroans" style="--gc:${heroGlow()}">
    ${heroSrc()?`<img src="${heroURL()}" alt="" decoding="async" style="--dd:${((HT0-(ui.hp||performance.now()))/1000).toFixed(2)}s">`:''}
    <div class="hero-top"><span class="d">${DOW[dt.getDay()]} ${dt.getDate()} ${MON[dt.getMonth()]}</span></div>
    ${S.ob===0?'':`<button class="hwhy${S.why?'':' add'}" data-act="why">${S.why?`<small>${$t('Your why')}</small><span>${esc(S.why)}</span>`:`${ico('plus',16)}<span>${$t('Add your why')}</span>`}</button>`}
    ${imgList().length?'':`<button class="hbig" data-act="heroimg"><i>${ico('plus',34)}</i><span>${$t('Add a photo')}</span></button>`}
    <div class="hero-q"><p>${$t('“')}${esc(qt)}”</p><span>${esc(qa)}</span></div>
  </section>



  ${edgeCard()}
  <div class="tc3 rst"><div class="tts"><span class="tq${cnt>=S.goal?' on':''}"><span><span data-roll="cnt" data-v="${cnt}">${cnt}</span>/${S.goal}</span> ${$t('to-dos')}</span><i>·</i>${answered(t)?`<span class="tq on">${ico('check',14)}${$t('Questions')}</span>`:`<button class="tq" data-act="openq">${$t('Questions')}</button>`}<i>·</i><span class="tq${hb>=HBGOAL?' on':''}">${hb}/${HBGOAL} ${$t('habits')}</span></div></div>
  ${nuCard()}

  <div class="today-h tdh">
    <div class="tth"><div class="h2">${$t('To-do')}</div></div>
    <div id="remh">${S.rem.length?`<button class="rbtn" data-act="addrem" aria-label="${$t('New to-do')}">${ico('plus')}</button>`:''}</div>
  </div>`;

  const RC='#10D95B';
  const order=[...S.rem.filter(x=>!S.doneLog[x.id]),...S.rem.filter(x=>S.doneLog[x.id])];
  if(!order.length)h+=`<button class="card mu tdnil" data-act="addrem" aria-label="${$t('New to-do')}"><span>${$t('Nothing here. Tap + to add.').replace('+',GPLUS)}</span></button>`;
  order.forEach(x=>{
    const d=!!S.doneLog[x.id];
    const over=x.due&&x.due<t, dueTxt=x.due?$t(over?'Overdue {0}':'Due {0}',dlabel(x.due)):'';
    h+=`<div class="swipe${(ui.fresh||[]).includes(x.id)?' rise':''}${ui.arriving===x.id?' arriving':''}" data-id="${x.id}"><button class="del" data-act="delrem" tabindex="-1"><span class="dt">${$t('Delete')}</span></button><button class="habit ${d?'done':''}${d&&ui.justDone===x.id?' justdone':''}" data-act="rem" data-id="${x.id}" aria-pressed="${d}" style="${d?'background:var(--green)':''}">
      <span class="dot" style="background:${d?'var(--bg)':'transparent'};color:${d?'var(--green)':RC}${d?'':';box-shadow:inset 0 0 0 var(--lw) rgba(245,244,247,.3)'}">${CHECK}</span>
      <span class="mid"><span class="txt" style="display:block;font-size:17px">${esc(x.t)}</span>
      ${x.w&&!d?`<span class="due when">${esc(x.w)}</span>`:''}${dueTxt?`<span class="due" style="background:${over?'var(--red)':'var(--s2)'};color:${over?'var(--bg)':'var(--tx)'}">${dueTxt}</span>`:''}</span>
    </button></div>`;
  });

  const doneN=S.rem.filter(x=>S.doneLog[x.id]).length;
  if(doneN)h+=`<button class="clearbtn" data-act="cleardone"><span class="cbi">${CHECK}</span><span>${$t('Clear {0} done',`<span data-roll="clr" data-v="${doneN}">${doneN}</span>`)}</span></button>`;
  else if(typeof ROLL!=='undefined')delete ROLL.clr;
  {const tom=S.tom||[],tn=tom.length,op=!!(ui.tomOpen&&tn),an=ui.tomAnim&&op;
    h+=`<div class="tomh${op?' open':''}${an?' anim':''}"><button class="tomt" data-act="tomtog" aria-expanded="${op}"><span>${$t('Tomorrow')}</span></button><button class="tomp" data-act="addtom" aria-label="${$t('Add for tomorrow')}">${ico('plus',16)}</button>${tn?`<button class="tomt tomn" data-act="tomtog" aria-label="${$t(op?'Collapse tomorrow':'Show tomorrow')}"><span class="tc">${tn}</span><i class="tch">${CHEV}</i></button>`:''}</div>`;
    if(op)tom.forEach((x,i)=>{const fr=(ui.fresh||[]).includes(x.id);
      h+=`<div class="swipe tom${an?' tin':fr?' rise':''}" data-id="${x.id}"${an?` style="animation-delay:${130+i*55}ms"`:''}><button class="del" data-act="deltom" tabindex="-1"><span class="dt">${$t('Delete')}</span></button><button class="habit" data-act="tomedit" data-id="${x.id}"><span class="dot"></span><span class="mid"><span class="txt" style="display:block;font-size:17px">${esc(x.t)}</span></span></button></div>`});
    ui.tomAnim=false}
  h+=`
  ${journeyCard()}
  ${costCard()}
`;





  /* Engångshint (v3.12): första gången listan har två rader */
  if(S.rem.length>=2&&!S.hintRow&&S.ob!==0&&typeof OB!=='undefined'&&!OB&&loaded){S.hintRow=1;save();setTimeout(()=>bubble($t('Hold a row to edit it. Swipe left to delete.'),{ms:5000,key:'hint'}),1400)}
  if(loaded&&!storageOK)h+=`<div class="warnbar">${$t('Saving is not available in this view. What you enter disappears when you close.')}</div>`;
  else if(ui.saveErr)h+=`<div class="warnbar serr">${SERR}</div>`;
  h+=`<div class="sig" aria-label="${$t('Edge, 1 percent every day')}"><b>Edge</b><i>·</i><span>${$t('1% every day')}</span></div>`;
  /* Frågerutan lyfts ur innan bilden ritas om och sätts tillbaka efteråt, med fokus kvar */
  const app=document.getElementById('app'),kept=heroKeep(app,h);
  const qo=kept?null:document.getElementById('qo'),qf=qo&&qo.contains(document.activeElement)?document.activeElement:null;if(qo)qo.remove();
  const qaO=kept?null:document.getElementById('qa');if(qaO)qaO.remove();
  if(!kept)app.innerHTML=h;ui.heroId=HIDX;ui.heroKept=kept;
  if(ui.boot){[...app.children].forEach((el,i)=>{if(i<9){el.classList.add('rise');el.style.animationDelay=(i*55)+'ms'}});
    const hr=app.querySelector('.hero');if(hr)hr.classList.add('boot');countUps(app)}
  ui.justDone=null;ui.fresh=null;ui.popDot=false;ui.arriving=null;
  if(ui.cf)cfRender();
  ringSync();stairHop();pctWatch();jWmFit();jCountWatch();hbigPos();hbigWatch();qPos(qo);if(qaO){const hr=document.querySelector('#app .hero');if(hr)hr.appendChild(qaO)}if(qf)try{qf.focus({preventScroll:true})}catch(e){}
  /* Flytten startar om rutans intoning – hoppa direkt till slutet så den inte blinkar */
  if(qo&&qo.getAnimations)try{qo.getAnimations({subtree:true}).forEach(a=>{if(a.effect&&a.effect.getTiming().iterations!==Infinity)a.finish()})}catch(e){}
}

const RM=()=>!!(window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches);
/* Reducerad rörelse (v3.12): alla JS-animationer (Web Animations) blir direkta, inte bara de som kollar RM() själva */
{const A=Element.prototype.animate;Element.prototype.animate=function(k,o){if(RM())o=typeof o==='number'?0:{...(o||{}),duration:0,delay:0,endDelay:0};return A.call(this,k,o)}}
const GOAL=200000;
const GOALS=[1000,5000,10000,20000,50000,100000,200000];
const months=()=>{const out=[];let m=S.start.slice(0,7);const end=today().slice(0,7);while(m<=end){out.push(m);m=addDays(m+'-01',32).slice(0,7)}return out};
const totalRev=()=>months().reduce((s,m)=>s+revOf(m),0);
const salOf=m=>{const hs=S.salaryHist||{};const k=Object.keys(hs).filter(x=>x<=m).sort().pop();return k?hs[k]:(S.salary?S.salary.amount:0)};
const krK=n=>n>=1000?dec(n/1000,n>=100000||n%1000===0?0:1)+'k':String(Math.round(n));
const ICP={globe:'<circle cx="12" cy="12" r="9"/><path d="M3 12h18M12 3c2.6 2.6 3.9 5.6 3.9 9s-1.3 6.4-3.9 9c-2.6-2.6-3.9-5.6-3.9-9s1.3-6.4 3.9-9"/>',coin:'<circle cx="12" cy="12" r="8.5"/><path d="M14.6 9.2c-.5-.9-1.5-1.4-2.6-1.4-1.5 0-2.7.8-2.7 2 0 2.8 5.5 1.4 5.5 4.3 0 1.2-1.2 2.1-2.8 2.1-1.2 0-2.3-.6-2.8-1.6M12 6.3v1.5M12 16.2v1.5"/>',back:'<path d="M15 5l-7 7 7 7"/>',gear:'<circle cx="12" cy="12" r="3.2"/><path d="M10.03 4.66L10.26 2.15A10.0 10.0 0 0 1 13.74 2.15L13.97 4.66A7.6 7.6 0 0 1 15.80 5.42L17.74 3.81A10.0 10.0 0 0 1 20.19 6.26L18.58 8.20A7.6 7.6 0 0 1 19.34 10.03L21.85 10.26A10.0 10.0 0 0 1 21.85 13.74L19.34 13.97A7.6 7.6 0 0 1 18.58 15.80L20.19 17.74A10.0 10.0 0 0 1 17.74 20.19L15.80 18.58A7.6 7.6 0 0 1 13.97 19.34L13.74 21.85A10.0 10.0 0 0 1 10.26 21.85L10.03 19.34A7.6 7.6 0 0 1 8.20 18.58L6.26 20.19A10.0 10.0 0 0 1 3.81 17.74L5.42 15.80A7.6 7.6 0 0 1 4.66 13.97L2.15 13.74A10.0 10.0 0 0 1 2.15 10.26L4.66 10.03A7.6 7.6 0 0 1 5.42 8.20L3.81 6.26A10.0 10.0 0 0 1 6.26 3.81L8.20 5.42A7.6 7.6 0 0 1 10.03 4.66Z"/>',image:'<rect x="3.5" y="4.5" width="17" height="15" rx="3"/><circle cx="9" cy="10" r="1.8"/><path d="M20.5 15.5l-4.8-4.8-9.7 8.8"/>',target:'<circle cx="12" cy="12" r="8.5"/><circle cx="12" cy="12" r="4.2"/><circle cx="12" cy="12" r=".6" fill="currentColor"/>',
  checkc:'<circle cx="12" cy="12" r="8.5"/><path d="M8.3 12.3l2.6 2.6 5-5.2"/>',
  up:'<path d="M12 14.5V3.8M8.2 7.4L12 3.8l3.8 3.6"/><path d="M8 10.5H7a2 2 0 0 0-2 2V18a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-5.5a2 2 0 0 0-2-2h-1"/>',
  down:'<path d="M12 3.8v11M8.2 11.2L12 15l3.8-3.8"/><path d="M5 19.8h14"/>',
  help:'<circle cx="12" cy="12" r="8.5"/><path d="M9.5 9.6a2.6 2.6 0 0 1 5 .9c0 1.8-2.5 2.2-2.5 3.8"/><circle cx="12" cy="17.1" r=".7" fill="currentColor" stroke="none"/>',list:'<rect x="5" y="4" width="14" height="17" rx="3"/><path d="M9 4.5V3.5h6v1"/><path d="M8.5 10l1.3 1.3L12 9M14 10.5h2M8.5 15.5l1.3 1.3L12 14.5M14 16h2"/>',moon:'<path d="M19.5 14.6A7.6 7.6 0 0 1 9.4 4.5a7.6 7.6 0 1 0 10.1 10.1z"/>',plus:'<path d="M12 5v14M5 12h14"/>',check:'<path d="M5 12.5l4.2 4.2L19 7"/>',undo:'<path d="M9 14L4 9l5-5"/><path d="M4 9h10.5a5.5 5.5 0 0 1 0 11H11"/>',minus:'<path d="M5 12h14"/>',x:'<path d="M6.5 6.5l11 11M17.5 6.5l-11 11"/>',
  pencil:'<path d="M4 20h4L19 9a2.1 2.1 0 0 0-4-4L4 16v4z"/><path d="M13.5 6.5l4 4"/>',top:'<path d="M5 4.5h14"/><path d="M12 20V9"/><path d="M7 13.5l5-5 5 5"/>',
  cal:'<rect x="4" y="5.5" width="16" height="14.5" rx="3"/><path d="M8.5 3.5v4M15.5 3.5v4M4 10.5h16"/>',
  folder:'<path d="M3.5 7.6a2 2 0 0 1 2-2h3.8l2.1 2.2h7.1a2 2 0 0 1 2 2V17a2 2 0 0 1-2 2h-13a2 2 0 0 1-2-2z"/>',
  trash:'<path d="M4.5 7h15"/><path d="M9.5 7V5.2c0-.7.5-1.2 1.2-1.2h2.6c.7 0 1.2.5 1.2 1.2V7"/><path d="M6.5 7l.9 11.4A2 2 0 0 0 9.4 20h5.2a2 2 0 0 0 2-1.6L17.5 7"/>'};
const ico=(n,sz=20)=>`<svg width="${sz}" height="${sz}" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${ICP[n]}</svg>`;
const DOTS='<svg width="20" height="20" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><circle cx="5.5" cy="12" r="1.7"/><circle cx="12" cy="12" r="1.7"/><circle cx="18.5" cy="12" r="1.7"/></svg>';
function tlHTML(){
  const keys=Object.keys(S.days).filter(k=>S.days[k].a&&(S.days[k].q||Object.values(S.days[k].a).some(v=>Array.isArray(v)?v.some(x=>x&&x.trim()):v&&v.trim()))).sort().reverse();
  if(!keys.length)return `<p class="mu" style="margin-top:10px;font-size:15px">${$t('Your answers collect here, day by day.')}</p>`;
  const t=today();
  return keys.map(k=>{const d=S.days[k],dt=parseKey(k),open=ui.tl[k],a=d.a,c=doneCount(k);
    return `<button class="tl" data-act="tl" data-k="${k}" aria-expanded="${!!open}">
      <div class="row"><b>${k===t?$t('Today'):DOW[dt.getDay()]+' '+dt.getDate()+' '+MON[dt.getMonth()]}</b>
      <span class="cnt"><span style="background:${d.q?'var(--green)':'var(--s1)'};color:${d.q?'var(--bg)':'var(--mu)'}">${$t('Questions')}</span><span style="background:${c>=goalOn(k)?'var(--green)':'var(--s1)'};color:${c>=goalOn(k)?'var(--bg)':'var(--mu)'}">${c}/${goalOn(k)}</span></span></div>
      ${open?QS.map(x=>{const v=a[x.k];if(!v||(Array.isArray(v)&&!v.some(s=>s&&s.trim())))return'';
        return `<div class="ans"><h4>${x.h}</h4>${Array.isArray(v)?v.filter(s=>s&&s.trim()).map((s,j)=>`<p>${j+1}. ${esc(s)}</p>`).join(''):`<p>${esc(v)}</p>`}</div>`}).join(''):''}
    </button>`}).join('');
}
function gymBtn(){
  const on=!!(((G&&G.sess)||{})[today()]);
  return `<button class="habit gymb${on?' done':''}" data-act="gym" aria-pressed="${on}">
    <span class="dot">${CHECK}</span>
    <span class="mid"><span class="txt" style="display:block;font-size:22px">Gym</span><span class="gs">${on?$t('Today’s workout logged'):$t('Tap when you have trained today')}</span></span>
  </button>`;
}
/* ---------- Dagens svar i hjälten (v3.10) ----------
   Tryck på hjälten: dagens svar i samma glasruta som frågorna. Tryck på ett svar för att ändra det, någon annanstans för att stänga.
   Inte besvarat än: frågorna öppnas i stället. */
function heroAns(quiet){
  if(document.getElementById('qa')||document.getElementById('qo'))return;
  const t=today();if(!answered(t)){openQ();return}
  const hr=document.querySelector('#app .hero');if(!hr)return;
  const a=day(t).a||{},dt=parseKey(t),isDone=x=>{const v=(x||'').trim().toLowerCase();return !!v&&S.rem.some(r=>S.doneLog[r.id]&&r.t.trim().toLowerCase()===v)};
  const o=document.createElement('div');o.className='qo inhero qa'+(quiet?' still':'');o.id='qa';
  o.innerHTML=`<div class="qbox qabox" role="dialog" aria-label="${$t('Today’s answers')}">
    <div class="qdate">${DOW[dt.getDay()]} ${dt.getDate()} ${MON[dt.getMonth()]}</div>
    <div class="qas">
      <button class="qar" data-qs="0"><span class="qal">${QS[0].h}</span>${(a.top3||[]).filter(x=>x&&x.trim()).map((x,i)=>`<span class="qa3${isDone(x)?' on':''}"><i>${isDone(x)?ico('check',12):''}</i><span>${esc(x)}${i===0&&a.when?` <em>${esc(a.when)}</em>`:''}</span></span>`).join('')}</button>
      ${QS.slice(1).map((x,i)=>a[x.k]&&a[x.k].trim()?`<button class="qar" data-qs="${i+1}"><span class="qal">${x.h}</span><span class="qat">${esc(a[x.k])}</span></button>`:'').join('')}
    </div></div>`;
  hr.appendChild(o);vib(6);
  o.addEventListener('click',e=>{const r=e.target.closest('[data-qs]');heroAnsClose(r?()=>+r.dataset.qs===1?whySheet():openQ(t,+r.dataset.qs,true):null)});
}
function heroAnsClose(then){const o=document.getElementById('qa');if(!o||o.classList.contains('fade'))return;
  o.querySelector('.qbox').classList.add('away');o.classList.add('fade');setTimeout(()=>{o.remove();then&&then()},RM()?0:240)}
/* ---------- Frågerutan ---------- */
/* Morgonen (v3.20): en fråga per skärm och ett tryck som svar. Vad (en sak ur To-do, eller skriv en ny), när, två saker till om man vill, och varför (v3.26). */
let qs=null;
const GPLUS='<i class="gplus"></i>';
const QWHEN={k:'when',q:$t('When?')},QTWO={k:'top3',two:1,q:$t('Two more things?')};
/* Frågorna väntar på svar idag: bilden har redan den höjd som rutan behöver, så att inget flyttar sig när de öppnas */
const heroWait=()=>loaded&&S.ob!==0&&!(typeof OB!=='undefined'&&OB)&&!answered(today())&&S.qOff!==today();
const qQ=()=>qs.list[qs.step];
const QT=$l({now:'Now',morning:'Morning',lunch:'Lunch',afternoon:'Afternoon',evening:'Evening'});
/* Listan bakom Choose from To-do. Den visas aldrig av sig själv: ägaren vill inte ha gissade förslag på första skärmen (v3.21). Det som ligger överst i To-do, eller det man gjorde om frågan gäller en tidigare dag */
const qRows=()=>[...new Set((qs.past?[...S.rem,...(S.archive||[])].filter(x=>(S.doneLog[x.id]||x.done)===qs.t):S.rem.filter(x=>!S.doneLog[x.id]&&(!x.due||x.due<=qs.t))).map(x=>x.t.trim()))].slice(0,4);
/* k = dagen frågorna gäller. Utan k: idag. En tidigare dag kan avbrytas och lägger inget i Att göra. */
function openQ(k,st,edit){
  const t0=today();k=typeof k==='string'?k:t0;
  {const ex=document.getElementById('qo');if(ex){if(qs&&qs.t===k)return;sunOff(true);ex.remove()}}
  {const qa=document.getElementById('qa');if(qa)qa.remove()}
  const t=k,d=day(t);d.a=d.a||{top3:['','',''],why:'',disc:'',self:''};
  qs={list:edit?(st||t<t0?[QS[st||0]]:[QS[0],QWHEN]):t<t0?[QS[0]]:[QS[0],QWHEN,QTWO,QS[1]],step:0,t,past:t<t0,edit:!!edit};
  if(edit){qs.orig=JSON.parse(JSON.stringify(d.a[qQ().k]));qs.origW=d.a.when||''}
  const o=document.createElement('div');o.className='qo inhero'+(edit?' qed':'');o.id='qo';const dt=parseKey(t);
  o.innerHTML=`<div class="qbg"></div><div class="qbox" role="dialog" aria-modal="true" aria-label="${$t('Today’s questions')}">
    <div class="qdate">${dt.getDate()} ${MON[dt.getMonth()]}</div>
    ${qs.past||edit?'':`<button class="qx" data-q="off" aria-label="${$t('Close')}">${ico('x',18)}</button>`}
    <button class="qx qbk" data-q="back" aria-label="${$t('Back')}">${CHEV}</button>
    <div class="qstage"></div>
    <div class="qnav"><button class="qback" data-q="back">${$t('Back')}</button><button class="qnext" data-q="next">${$t('Next')}</button></div></div>`;
  qPos(o);{const hr=document.querySelector('#app .hero'),hb=hr&&hr.getBoundingClientRect();if(hr&&(hb.top<0||hb.bottom>innerHeight))scrollTo({top:Math.max(0,hr.getBoundingClientRect().top+scrollY-12),behavior:RM()?'auto':'smooth'})}
  o.addEventListener('click',e=>{
    /* Tryck på en rad = svaret. Kort grön blink så att man ser vad man valde. */
    const r=e.target.closest('[data-qr]');if(r&&!qs.pick){const v=r.dataset.qr,a=day(qs.t).a;vib(8);
      a.top3=[v,(a.top3||[])[1]||'',(a.top3||[])[2]||''];save();qs.pick=1;r.classList.add('on');const q=qs;setTimeout(()=>{if(qs===q){qs.pick=0;qGo(1)}},RM()?0:220);return}
    const b=e.target.closest('[data-q]');if(!b)return;
    /* Stängd för idag: frågorna öppnas inte av sig själva igen förrän imorgon */
    if(b.dataset.q==='off'){S.qOff=qs.t;save();closeQ();return}
    if(b.dataset.q==='later')closeQ(false);else if(b.dataset.q==='same'){day(qs.t).a.why=S.why;save();vib(8);qGo(1)}else if(b.dataset.q==='list'){qs.lst=true;vib(6);qDraw(1)}
    else if(b.dataset.q==='back'){if(qs.lst){qs.lst=false;qDraw(-1)}else qGo(-1)}else if(b.dataset.q==='next')qGo(1)});
  o.addEventListener('input',e=>{const el=e.target,d=day(qs.t),x=qQ();
    if(el.dataset.i!==undefined)d.a[x.k][+el.dataset.i]=el.value;else d.a[x.k]=el.value;o.querySelector('.qstage').classList.toggle('typed',!qs.edit&&(!!x.two||!!el.value.trim()));save();qValid()});
  o.addEventListener('keydown',e=>{if(e.key!=='Enter'||e.shiftKey)return;const el=e.target;if(!el.matches('input,textarea'))return;e.preventDefault();
    const all=[...o.querySelectorAll('.qstage input,.qstage textarea')].filter(x=>x.offsetParent),i=all.indexOf(el);if(i<all.length-1)all[i+1].focus();else if(!o.querySelector('.qnext').disabled)qGo(1)});
  if(!ui.hp)ui.hp=performance.now();qDraw(0);if(!edit)qrOpen(o);
}
function qValid(){const d=day(qs.t),x=qQ(),v=d.a[x.k];if(x.k==='when')return true;if(x.two){const b=document.querySelector('#qo .qnext'),e=!(v[1]||'').trim()&&!(v[2]||'').trim();if(b){b.disabled=false;b.textContent=e?$t('Skip'):$t('Next');b.classList.toggle('skip',e)}return true}const ok=Array.isArray(v)?!!(v[0]&&v[0].trim()):!!(v&&v.trim());
  const n=document.querySelector('#qo .qnext');if(n)n.disabled=!ok;return ok}
function qDraw(dir){
  const o=document.getElementById('qo'),x=qQ(),a=day(qs.t).a,v=a[x.k],st=o.querySelector('.qstage'),w=x.k==='when';
  o.querySelector('.qbk').hidden=!qs.step&&!qs.lst;
  o.querySelector('.qnav').innerHTML=(qs.edit&&!qs.step?`<button class="qback" data-q="later">${$t('Cancel')}</button>`:'')+`<button class="qnext" data-q="next">${qs.step<qs.list.length-1?$t('Next'):qs.edit?$t('Save'):$t('Done')}</button>`;
  sunOff();
  const rows=(l,on)=>`<div class="qrs">${l.map(t=>`<button data-qr="${esc(t)}" class="${t===on?'on':''}">${esc(t)}</button>`).join('')}</div>`;
  const rs=qRows(),lst=!!qs.lst&&!w;
  st.classList.toggle('typed',!qs.edit&&!w&&!lst&&(!!x.two||!!(v&&v[0]||'').trim()));
  st.innerHTML=`<div class="qin" style="--qx:${dir<0?'-30px':dir>0?'30px':'0px'}"><h2>${qs.past?$t('What mattered most that day?'):x.q}</h2>${
    w?`<p class="qth">${esc((a.top3||[])[0]||'')}</p><div class="spad" role="slider" tabindex="0" aria-label="${$t('When?')}" aria-valuemin="0" aria-valuemax="100"></div><div class="snm"></div><div class="shint">${$t('Drag the sun')}</div>`
    :x.two?qInp(v,1)+qInp(v,2):Array.isArray(v)?(qs.edit?v.map((t,i)=>i&&!(t||'').trim()?'':qInp(v,i)).join(''):lst?rows(rs,(v[0]||'').trim()):qInp(v,0)+(rs.length?`<button class="qls" data-q="list">${$t('Choose from To-do')}</button>`:''))
    :x.k==='why'||x.k==='disc'?qInp([v||''],-1)+(x.k==='why'&&S.why?`<button class="qls" data-q="same">${$t('Same as last time')}</button>`:''):`<textarea placeholder="${x.ph}" enterkeyhint="done">${esc(v)}</textarea>`}</div>${x.x?`<p class="qwx" style="--qx:${dir<0?'-30px':dir>0?'30px':'0px'}">${x.x}</p>`:''}`;
  if(w)sunOn(o);else qValid();
}
const qInp=(v,i)=>`<input${i<0?'':` data-i="${i}"`} value="${esc(v[Math.max(0,i)]||'')}" placeholder="${$t('Write it here')}" aria-label="${$t('Write it here')}" autocomplete="off" maxlength="120" enterkeyhint="${qs.edit?'done':'next'}">`;
function qGo(n){
  if(n>0&&!qValid())return;
  if(qs.edit&&n>0&&qs.step===qs.list.length-1){qEditEnd(true);return}
  const s=qs.step+n;if(s<0)return;
  if(s>=qs.list.length){finishQ();return}
  qs.lst=false;qs.step=s;qDraw(n);
}
function closeQ(){const o=document.getElementById('qo');if(!o)return;if(qs&&qs.edit){qEditEnd(false);return}const past=qs&&qs.past?qs.t:null;sunOff();
  const end=()=>{o.remove();heroGo();{const e=document.querySelector('#app .hero.tall');if(e)e.classList.remove('tall')}document.body.style.overflow='';if(past)qPastEnd(past);else afterQ()};
  if(RM()||!o.animate)end();else qrClose(o,end)}
/* Ändra ett svar från svarsvyn (v3.10). Spara: en ogjord påminnelse med det gamla namnet byter namn med.
   Avbryt: svaret återställs (det sparas medan man skriver). Sedan tillbaka till svarsvyn. */
function qEditEnd(saved){
  const o=document.getElementById('qo'),k=qs.list[0].k,d=day(qs.t);sunOff();
  if(!saved){d.a[k]=qs.orig;if(k==='top3')d.a.when=qs.origW}
  else if(k==='top3'){const w=(d.a.when||'').trim(),m=(qs.orig[0]||'').trim().toLowerCase(),r0=S.rem.find(x=>!S.doneLog[x.id]&&x.t.trim().toLowerCase()===m);if(r0){if(w)r0.w=w;else delete r0.w}
    qs.orig.forEach((old,i)=>{const nw=(d.a.top3[i]||'').trim();if(!old||!nw||old.trim()===nw)return;
    const r=S.rem.find(x=>!S.doneLog[x.id]&&x.t.trim().toLowerCase()===old.trim().toLowerCase());if(r)r.t=nw});
    /* Nya saker som lagts till i svarsvyn hamnar också i To-do */
    if(qs.t===today())d.a.top3.forEach((s,i)=>{s=(s||'').trim();if(s&&!(qs.orig[i]||'').trim()&&!S.rem.some(r=>r.t.trim().toLowerCase()===s.toLowerCase()))S.rem.unshift({id:newId(),t:s,day:qs.t})})}
  save();if(saved)vib(8);qs=null;
  const fin=()=>{if(o)o.remove();document.body.style.overflow='';render();heroAns(true)};
  if(!o||RM()){fin();return}
  o.querySelector('.qbox').classList.add('away');o.classList.add('fade');setTimeout(fin,260)}
/* Efter frågor för en tidigare dag: tillbaka till den dagen i resan, och dagens frågor igen om de inte är besvarade */
function qPastEnd(k){qs=null;render();daySheet(k);if(!answered(today()))setTimeout(openQ,400)}
function finishQ(){
  sunOff();
  if(qs.past){const k=qs.t,o=document.getElementById('qo');day(k).q=true;bumpBest();save();
    const fin=()=>{if(o)o.remove();qPastEnd(k)};if(!o||RM()){fin();return}
    qrDone(o,(m,q)=>qrGone(m,q,fin));return}
  const t=qs.t,d=day(t);d.q=true;S.why=(d.a.why||'').trim()||S.why||'';d.a.why=S.why;
  /* En vald ogjord påminnelse flyttas upp i stället för att dubbleras */
  const wh=(d.a.when||'').trim(),m1=(d.a.top3[0]||'').trim();
  const add=d.a.top3.map(s=>(s||'').trim()).filter(Boolean).map(s=>{const old=S.rem.find(r=>!S.doneLog[r.id]&&r.t.trim().toLowerCase()===s.toLowerCase());const r=old||{id:newId(),t:s,day:t};if(s===m1&&wh)r.w=wh;return r});
  S.rem=[...add,...S.rem.filter(r=>!add.includes(r))];save();
  const o=document.getElementById('qo');
  const done=()=>{const e=document.querySelector('#app .hero'),h0=e?e.offsetHeight:0;if(o)o.remove();document.body.style.overflow='';heroGo();render();heroBack(h0,ui.heroKept);qReceipt();sparks(document.querySelector('.rcpt'),['#10D95B','#5BE38A','#FFD04D']);afterQ()};
  if(!o||RM()){done();return}
  qrDone(o,(m,q)=>{
    /* Den lilla ringen med glas och check flyger in i dagens rings fråge-del. Syns den inte krymper allt på plats */
    const ring=document.querySelector('#ring svg'),tr=ring&&ring.getBoundingClientRect(),cr=m.getBoundingClientRect();
    if(!tr||!tr.width||tr.top<=0||tr.bottom>=innerHeight){qrGone(m,q,done);return}
    const fl=qrLift(m,q),dx=tr.left+tr.width*.17-cr.left-cr.width/2,dy=tr.top+tr.height*.31-cr.top-cr.height/2,s1=12/cr.width,cx=dx/2-70,cy=Math.min(0,dy)-40,kf=[];
    for(let i=0;i<=12;i++){const t=i/12,u=1-t;kf.push({transform:`translate(${(2*u*t*cx+t*t*dx).toFixed(1)}px,${(2*u*t*cy+t*t*dy).toFixed(1)}px) scale(${(1+(s1-1)*Math.pow(t,.8)).toFixed(3)})`})}
    fl.animate(kf,{duration:740,easing:'cubic-bezier(.6,0,.3,1)',fill:'forwards'}).onfinish=()=>fl.remove();
    ui.ringFly=1;setTimeout(done,660);
  });
}
/* Ditt why: frågas varje morgon (v3.24), senaste svaret syns överst på Edge och ändras med ett tryck */
function whySheet(){
  sheet(`<h3>${$t('Your why')}</h3><p>${$t('Why do you want to get better every day? You see it at the top of Edge.')}</p><div class="fld"><textarea id="why" rows="3" maxlength="120" placeholder="${$t('I do this because…')}" enterkeyhint="done">${esc(S.why)}</textarea></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--green)">${$t('Save')}</button></div>`,
  o=>{const i=o.querySelector('#why'),ok=()=>{S.why=i.value.trim();const d=S.days[today()];if(d&&d.q&&d.a)d.a.why=S.why;save();vib(8);o.remove();render()};
    o.querySelector('[data-x=no]').onclick=()=>o.remove();o.querySelector('[data-x=ok]').onclick=ok;
    i.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();ok()}});setTimeout(()=>{try{i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}catch(_){}},60)})}
function afterQ(){
  if(OB)return;
  const due=salaryDue();if(due){anchorEl=null;salarySheet(due,true)}
}
function qReceipt(){
  if(OB)return;
  const s=streakDays(),rec=bumpBest();save();
  const d=Object.keys(S.days).filter(k=>S.days[k].q).length;
  if(s>=2)receipt($t('{0} days in a row',s),rec?$t('Your longest streak yet. It lasts as long as you fill one part of the ring every day.'):$t('Longest streak: {0} days.',S.bestStreak));
  else receipt($t('{0} today',effTxt(dayFactor(today()))),$t('Fill the whole ring for the full 1%.'));
}
function countUps(root){
  if(RM())return;
  root.querySelectorAll('.amt,.cost .sum,.edge b').forEach(el=>{
    const txt=el.textContent,m=txt.replace(/\s/g,'').match(/^(\d+)(kr)?$/);if(!m)return;
    const to=+m[1],isKr=!!m[2];if(!to)return;const t0=performance.now()+250,dur=900;
    const f=now=>{const p=Math.min(1,Math.max(0,(now-t0)/dur)),e=1-Math.pow(1-p,3),v=Math.round(to*e);
      el.textContent=isKr?kr(v):String(v);if(p<1)requestAnimationFrame(f)};
    el.textContent=isKr?kr(0):'0';requestAnimationFrame(f);
  });
}
function flyBubble(fr,id,text){
  /* Bubblans diameter är radens höjd, så den bara behöver växa på bredden när den glider in */
  const R=Math.random,tgs=document.querySelector(`.swipe[data-id="${id}"]`),th=tgs?tgs.offsetHeight:62,size=Math.max(40,th),s2=size/2;
  const cx0=fr.left+fr.width/2,cy0=fr.top+fr.height/2;
  const b=document.createElement('div');b.className='bubble';
  Object.assign(b.style,{left:fr.left+'px',top:fr.top+'px',width:fr.width+'px',height:fr.height+'px',borderRadius:'28px',background:'#1B1B21'});
  b.innerHTML=`<span class="bt" style="left:68px">${esc(text)}</span><svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.2 4.2L19 7" stroke="#1F1F23" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  document.body.appendChild(b);
  const reveal=()=>{b.remove();const t2=document.querySelector(`.swipe[data-id="${id}"]`);if(t2){t2.classList.add('arrived');t2.classList.remove('arriving');setTimeout(()=>t2.classList.remove('arrived'),340)}};
  if(!b.animate){reveal();return}
  const M=240,E='cubic-bezier(.23,1,.32,1)';
  b.animate([{left:fr.left+'px',top:fr.top+'px',width:fr.width+'px',height:fr.height+'px',borderRadius:'28px',backgroundColor:'#1B1B21'},
    {left:(cx0-s2)+'px',top:(cy0-s2)+'px',width:size+'px',height:size+'px',borderRadius:s2+'px',backgroundColor:'#10D95B'}],{duration:M,easing:E,fill:'forwards'});
  b.querySelector('.bt').animate([{opacity:1},{opacity:0}],{duration:M*.45,easing:E,fill:'forwards'});
  b.querySelector('svg').animate([{opacity:0,transform:'scale(.5)'},{opacity:1,transform:'scale(1)'}],{duration:M*.8,delay:M*.35,easing:E,fill:'forwards'});
  setTimeout(()=>{
    const tg=document.querySelector(`.swipe[data-id="${id}"]`);const tr=tg?tg.getBoundingClientRect():{left:cx0-s2,top:innerHeight,width:size,height:size};
    const ty=tr.top+tr.height/2,cl=ty>innerHeight-s2-24||ty<s2,x1=tr.left+tr.width/2-cx0,y1=Math.min(ty,innerHeight-s2-24)-cy0;
    const dir=R()<.5?-1:1,cx=x1/2+dir*(50+R()*110),cy=y1*(.25+R()*.3)-(10+R()*50);
    const peak=1.05+R()*.4,rot=dir*(10+R()*28),dur=620+R()*300;
    /* Raden syns inte: bubblan flyger iväg och tonar bort som förut */
    if(cl||!tg){const N=10,kf=[];
      for(let i=0;i<=N;i++){const t=i/N,u=1-t,x=2*u*t*cx+t*t*x1,y=2*u*t*cy+t*t*y1;
        kf.push({transform:`translate(${x}px,${y}px) scale(${1+(peak-1)*Math.sin(Math.PI*t)}) rotate(${rot*Math.sin(Math.PI*t)}deg)`,opacity:1,offset:t*.9})}
      kf.push({transform:`translate(${x1}px,${y1}px) scale(1.25)`,opacity:0,offset:1});
      b.animate(kf,{duration:dur,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).onfinish=reveal;return}
    flyLand(tg,dur,cx,cy,x1,y1,peak,rot);
  },M);
  /* Flygtur + landning i en enda rörelse, styrd bildruta för bildruta.
     Ett lager lika stort som den färdiga raden ligger på radens plats; formen ritas med clip-path (ingen layout per bildruta).
     Utbredningen startar medan bubblan fortfarande är på väg in och fjädrar ut från mitten med en liten överstuds. */
  function flyLand(tg,dur,qx,qy,x1,y1,peak,rot){
    /* Raden står förminskad (scale .96) medan den väntar, så storleken tas från offsetWidth/-Height och läget från mitten */
    const box=el=>{const q=el.getBoundingClientRect(),w=el.offsetWidth,h=el.offsetHeight;return{left:q.left+q.width/2-w/2,top:q.top+q.height/2-h/2,width:w,height:h}};
    const hb=tg.querySelector('.habit');let r=box(tg);const W=r.width,H=r.height,RAD=H/2;
    const L=document.createElement('div');L.className='bubland';
    const PAD=24;/* lite luft runt raden för formen */
    Object.assign(L.style,{left:(r.left-PAD)+'px',top:r.top+'px',width:(W+2*PAD)+'px',height:H+'px'});
    const sw2=Math.round(size*.52),dotX=35-W/2;
    L.innerHTML=`<svg viewBox="0 0 24 24" fill="none" style="width:${sw2}px;height:${sw2}px;margin:${-sw2/2}px 0 0 ${-sw2/2}px"><path d="M5 12.5l4.2 4.2L19 7" stroke="#1F1F23" stroke-width="3.2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
    const cln=hb.cloneNode(true);cln.removeAttribute('data-act');cln.className+=' blc';Object.assign(cln.style,{left:PAD+'px',width:W+'px',height:H+'px',clipPath:'none'});L.prepend(cln);
    document.body.appendChild(L);b.remove();
    const sv=L.querySelector(':scope>svg');
    /* Startpunkten är där den gamla bubblan var, mätt från radens mitt */
    const ox=cx0-(r.left+W/2),oy=cy0-(r.top+H/2);
    /* Först flyger bubblan ner till radens höjd, sedan vecklas den ut åt sidorna.
       Flygningen bromsar inte ända till stopp (in-ut-kurvan kapas vid 82 %), och utbredningen startar snabbt,
       så att farten går över från glidningen till utbredningen utan paus. */
    const f=x=>x<.5?2*x*x:1-Math.pow(-2*x+2,2)/2,CUT=.82,ease=t=>f(t*CUT)/f(CUT);
    /* Samma totala tid som förut: flygning + utbredning ryms i den ursprungliga flygtiden */
    const SP=Math.round(Math.min(340,dur*.4)),FD=dur-SP,es=x=>1-Math.pow(1-x,3);let t0=null,buzz=false;
    const step=now=>{
      if(!L.isConnected)return;
      if(t0===null)t0=now;
      const el=now-t0,t=Math.min(1,el/FD),e=ease(t),u=1-e,p=es(Math.max(0,Math.min(1,(el-FD)/SP)));
      if(p>0&&!buzz){buzz=true;vib(6)}
      /* Ritas sidan om under tiden byts raden ut – följ den nya och håll den dold tills bubblan är klar */
      if(!tg.isConnected){const n=document.querySelector(`.swipe[data-id="${id}"]`);if(n){tg=n;tg.classList.add('arriving')}}
      const rr=tg.isConnected?box(tg):r;if(rr.left!==r.left||rr.top!==r.top){r=rr;L.style.left=(r.left-PAD)+'px';L.style.top=r.top+'px'}
      const bx=ox+2*u*e*qx+e*e*x1,by=oy+2*u*e*qy+e*e*y1;
      const ang=rot*Math.sin(Math.PI*t),sc=1+(peak-1)*Math.sin(Math.PI*t);
      const q=p,w=size+(W-size)*q,h=size+(H-size)*q;
      const ix=(W+2*PAD-w)/2,iy=(H-h)/2,rd=Math.min(h/2,RAD);
      L.style.clipPath=`inset(${iy.toFixed(2)}px ${ix.toFixed(2)}px round ${rd.toFixed(2)}px)`;
      L.style.transform=`translate(${bx.toFixed(2)}px,${by.toFixed(2)}px) rotate(${ang.toFixed(2)}deg) scale(${sc.toFixed(4)})`;
      const k=Math.min(1,q);
      sv.style.transform=`translateX(${(dotX*k).toFixed(2)}px) scale(${(1-.25*k).toFixed(3)})`;sv.style.opacity=String(Math.max(0,1-Math.max(0,k-.35)/.3));
      cln.style.opacity=String(Math.min(1,Math.max(0,(k-.3)/.35)));
      if(el>=dur){tg.classList.remove('arriving');tg.classList.add('landed');requestAnimationFrame(()=>{L.remove();setTimeout(()=>tg.classList.remove('landed'),50)});return}
      requestAnimationFrame(step)};
    requestAnimationFrame(step);
  }
}
/* v3.15.4: allt i listan OCH allt under den glider på plats när något läggs till eller tas bort.
   Förut gled bara to-do-raderna; Clear-knappen, Tomorrow, Your journey och kostnadskortet hoppade på en bildruta.
   Nycklar: rader efter id, övriga block efter id/klass + ordning. Rörelsen går på CSS-egenskapen translate
   (inte transform), så den krockar inte med blockens egna animationer. */
const GLIDE='cubic-bezier(.65,0,.35,1)',GLIDE_MS=480;
/* Längre sträcka = lite längre tid, så att stora flyttar inte rusar (560–900 ms, v3.15.6: mjukare) */
const glideMs=dy=>Math.round(Math.min(900,Math.max(560,520+Math.abs(dy)*1.2)));
function flipMap(){const m=new Map(),n={};document.querySelectorAll('#app>*').forEach(el=>{let k;
  if(el.classList.contains('swipe')&&el.dataset.id)k='r:'+el.dataset.id;else{const b=el.id?'#'+el.id:'.'+(el.classList[0]||el.tagName);n[b]=(n[b]||0)+1;k=b+n[b]}m.set(k,el)});return m}
/* pre: körs efter mätningen men före omritningen, t.ex. för att lyfta ut rader som ska glida bort (ghost) */
function flipRender(pre){
  const before=flipMap(),first=new Map();
  if(!RM())before.forEach((el,k)=>{const r=el.getBoundingClientRect();first.set(k,{r,op:+getComputedStyle(el).opacity,rv:el.classList.contains('rv')})});
  if(pre)pre();
  const sy=scrollY;render();if(scrollY!==sy)scrollTo(0,sy);
  if(RM())return;
  const after=flipMap();
  let mv=0;/* v3.15.6: blocken startar lite efter varandra uppifrån och ner, så listan sätter sig ihop som en mjuk våg */
  after.forEach((el,k)=>{const f=first.get(k);
    if(!f){/* Nytt block (t.ex. Clear-knappen): tonas in medan resten glider undan */
      if(el.classList.contains('swipe')||el.classList.contains('rise')||el.classList.contains('tin')||!el.animate)return;
      el.animate([{opacity:0,transform:'scale(.97)'},{opacity:1,transform:'none'}],{duration:320,delay:90,easing:GLIDE,fill:'backwards'});return}
    /* Redan visat block ska inte göra sin intoning igen när det ritas om */
    if(!f.rv)el.dataset.rvd='1';
    if(el.classList.contains('arriving')||!el.animate)return;
    const dy=f.r.top-el.getBoundingClientRect().top;if(Math.abs(dy)<.5)return;
    el.animate([{translate:`0 ${dy}px`},{translate:'0 0'}],{duration:glideMs(dy),delay:Math.min(mv++,6)*40,easing:GLIDE,fill:'backwards'});
  });
  /* Block som försvann och fortfarande syntes (t.ex. Clear-knappen när sista bocken tas bort): tonas ut där de stod */
  before.forEach((el,k)=>{if(after.has(k)||el.parentElement===document.body)return;const f=first.get(k);if(!f||f.op<.05||el.classList.contains('swipe')||f.r.height>300||!el.animate)return;
    const g=ghost(el,f.r);g.animate([{opacity:f.op,transform:'none'},{opacity:0,transform:'scale(.97)'}],{duration:200,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=()=>g.remove()});
}
/* Lyfter ut ett block ur flödet till ett fast lager där det står, så att det kan animeras bort (bara transform/opacity)
   medan sidan redan ritats om och allt under glider på plats samtidigt */
function ghost(el,r){r=r||el.getBoundingClientRect();
  el.style.cssText+=`;position:fixed;left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px;margin:0;pointer-events:none;z-index:3`;
  document.body.appendChild(el);return el}


function swapCard(old,build,toRight,fs='.full',ms='.mini'){
  if(!old)return;
  if(RM()){old.outerHTML=build();return}
  old.dataset.busy='1';
  const h0=old.offsetHeight,ease='cubic-bezier(.23,1,.32,1)',dx=toRight?-38:38;
  old.style.height=h0+'px';old.style.overflow='hidden';
  const f=old.querySelector(fs),m=ms?old.querySelector(ms):null;
  f.style.transition=`transform .16s ${ease},opacity .16s ${ease},filter .16s ${ease}`;f.style.transform=`translateX(${dx}%)`;f.style.opacity='0';f.style.filter='blur(3px)';
  if(m){m.style.transition=`opacity .12s ${ease},transform .16s ${ease}`;m.style.opacity='0';m.style.transform=`translateX(${toRight?40:-40}px)`}
  setTimeout(()=>{
    const tmp=document.createElement('div');tmp.innerHTML=build();const nw=tmp.firstElementChild;
    const nf=nw.querySelector(fs),nm=ms?nw.querySelector(ms):null;
    nf.style.transform=`translateX(${-dx}%)`;nf.style.opacity='0';nf.style.filter='blur(3px)';
    if(nm){nm.style.transform=`translateX(${toRight?-40:40}px)`;nm.style.opacity='0'}
    {const os=old.querySelector('.cfseg'),ns=nw.querySelector('.cfseg');if(os&&ns)ns.replaceWith(os)} /* väljaren följer med så att dess animation inte bryts */
    nw.style.overflow='hidden';old.replaceWith(nw);
    const h1=nw.offsetHeight;nw.style.height=h0+'px';void nw.offsetHeight;
    requestAnimationFrame(()=>{
      nw.style.transition=`height .3s ${ease}`;nw.style.height=h1+'px';
      nf.style.transition=`transform .3s ${ease},opacity .24s ${ease},filter .24s ${ease}`;nf.style.transform='none';nf.style.opacity='1';nf.style.filter='none';
      if(nm){nm.style.transition=`transform .3s ${ease},opacity .22s linear`;nm.style.transform='none';nm.style.opacity='1'}
      setTimeout(()=>{nw.style.height='';nw.style.overflow='';nw.style.transition='';[nf,nm].filter(Boolean).forEach(x=>{x.style.transition='';x.style.transform='';x.style.opacity='';x.style.filter=''})},320);
    });
  },160);
}

