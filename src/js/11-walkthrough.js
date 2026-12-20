/* ================= WALKTHROUGH (v3.3) =================
   Helskärmar (intro + en titelbild per sida i sidans färg) och däremellan riktiga appen: panelen ligger kvar
   nederst (eller överst om målet sitter längst ner) och ett hål i dimningen visar vad man ska trycka på.
   Allt görs på riktigt med användarens egen data. Startas för nya användare (S.ob===0) och från Inställningar. */
const OBC={
  intro:{m0:'#1E3FAF',m1:'#10D95B',m2:'#C026D3',m3:'#F4A65A',g:'linear-gradient(90deg,#F5F4F7,#F5F4F7)'},
  edge:{m0:'#0A9E42',m1:'#5BE38A',m2:'#066B2D',m3:'#13C957',g:'linear-gradient(90deg,#0A9E42,#10D95B)'},
  gym:{m0:'#2563EB',m1:'#22D3EE',m2:'#1838B0',m3:'#3E7BFF',g:'linear-gradient(90deg,#2563EB,#22D3EE)'},
  pr:{m0:'#7C3AED',m1:'#D946EF',m2:'#4C1D95',m3:'#A855F7',g:'linear-gradient(90deg,#7C3AED,#D946EF)'},
  pb:{m0:'#E8964E',m1:'#F4CF82',m2:'#C2622A',m3:'#F7B267',g:'linear-gradient(90deg,#E8964E,#F4CF82)'},
  end:{m0:'#1E3FAF',m1:'#10D95B',m2:'#C026D3',m3:'#F4A65A',g:'linear-gradient(90deg,#F5F4F7,#F5F4F7)'}
};
const OB_SECS=['intro','edge','gym','pr','pb','end'];
const PILLS=[OBC.pb.g,OBC.pr.g,OBC.edge.g,OBC.gym.g];
let OB=null;
const obQ=s=>document.querySelector(s);
const obIOS=()=>/iPhone|iPad|iPod/.test(navigator.userAgent)||(navigator.platform==='MacIntel'&&navigator.maxTouchPoints>1);
/* I iOS-appen (NATIVE) är Edge redan installerad: ingen hemskärmsskärm */
const obStand=()=>!!(NATIVE||navigator.standalone||(window.matchMedia&&matchMedia('(display-mode: standalone)').matches));
const obBusy=()=>!!(obQ('.bso,.cm,.gchoice')||(typeof prEd!=='undefined'&&prEd));
const obVotes=()=>((PB&&PB.list)||[]).reduce((s,w)=>s+(w.r||[]).reduce((a,r)=>a+(r.u||0),0),0);
const obRow=()=>obQ(`#app .swipe[data-id="${OB&&OB.g.nid}"]:not(.tom)>.habit`)||obQ('#app .swipe:not(.tom)>.habit:not(.done)')||obQ('#app .swipe:not(.tom)>.habit');
const obCell=()=>OB&&OB.g.pid?obQ(`#pgin .prr[data-pid="${OB.g.pid}"] .pc[data-k="${today()}"]`):null;
const obAni=(el,k,o)=>{if(!el||RM()||!el.animate)return null;try{return el.animate(k,o)}catch(e){return null}};
const obUp=(el,d=0,y=14)=>obAni(el,[{opacity:0,transform:`translateY(${y}px)`},{opacity:1,transform:'none'}],{duration:560,delay:d,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'});
const obDraw=(p,dur,d)=>{if(!p)return;p.style.strokeDasharray='1';if(RM()){p.style.strokeDashoffset=0;return}obAni(p,[{strokeDashoffset:1},{strokeDashoffset:0}],{duration:dur,delay:d,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'})};
const obLater=(fn,ms)=>{const id=OB&&OB.id;const t=setTimeout(()=>{if(OB&&OB.id===id)fn()},RM()?0:ms);if(OB)OB.timers.push(t)};
const obArc=(cx,cy,r,a0,a1)=>{const p=a=>[cx+r*Math.sin(a*Math.PI/180),cy-r*Math.cos(a*Math.PI/180)],[x0,y0]=p(a0),[x1,y1]=p(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} ${a1>a0?1:0} ${x1.toFixed(2)} ${y1.toFixed(2)}`};
const OB_BOOK='<svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M4 5.5A2.5 2.5 0 0 1 6.5 3H20v15H6.5A2.5 2.5 0 0 0 4 20.5z"/><path d="M4 20.5A2.5 2.5 0 0 0 6.5 23H20v-5"/></svg>';
/* Ny användare: tomt från början, inga mål förifyllda */
function obNew(){S.ob=0;S.biz=null;S.goals=[];S.north=''}

/* ---------- Exempel: skrivs fram i vitt och blir sedan grå platshållare, så att man skriver själv ---------- */
const OBT=new Set();
function obType(el,ex,delay=0){
  if(!el||!ex||el.value||el.dataset.obt)return;el.dataset.obt='1';
  el.placeholder='';let j=0,stop=false,ours=false,t=0;
  const halt=()=>{if(stop)return;stop=true;clearTimeout(t);OBT.delete(halt);if(ours&&el.value===ex.slice(0,j))el.value='';el.classList.remove('obtw','obtg');el.placeholder=ex};
  OBT.add(halt);['pointerdown','keydown','beforeinput'].forEach(ev=>el.addEventListener(ev,halt,{once:true,capture:true}));
  if(RM()){halt();return}
  el.classList.add('obtw');
  const tick=()=>{if(stop)return;if(!el.isConnected||!OB){halt();return}ours=true;el.value=ex.slice(0,++j);
    if(j<ex.length)t=setTimeout(tick,42);else t=setTimeout(()=>{if(stop)return;el.classList.add('obtg');t=setTimeout(halt,520)},900)};
  t=setTimeout(tick,delay);
}
function obTypeStop(){[...OBT].forEach(h=>h())}
document.addEventListener('pointerdown',e=>{if(OBT.size&&!(e.target.closest&&e.target.closest('#wk')))obTypeStop()},true);

/* ---------- Dagens frågor: varför, med siffra där forskningen har en ---------- */
const OB_Q={
  top3:{k:'Question 1 of 4 · why',t:'A plan makes it happen',stat:['32 %','71 %','finished a task without a plan, and with a plan for when and where'],
    p:'Decide in advance what will get done today, and ideally when. Your three go straight into To-do.',src:'Gollwitzer & Brandstätter (1997), Journal of Personality and Social Psychology',ex:['Work out before lunch','Send the quote','Study chapter 4']},
  why:{k:'Question 2 of 4 · why',t:'A why keeps you going',p:'A purpose makes the boring parts easier to stick with. Students with a clear why kept at a boring task longer and dropped out of school less often.',src:'Yeager et al. (2014), Journal of Personality and Social Psychology',ex:['To become who I want to be a year from now.']},
  disc:{k:'Question 3 of 4 · why',t:'Think of the regret first',p:'The question is Jim Rohn\'s. Research backs the idea: the more regret people expect to feel if they skip something, the more often they do it.',src:'Brewer et al. (2016), meta-analysis of 81 studies, Health Psychology',ex:['The gym, even though I\'m tired.']},
  self:{k:'Question 4 of 4 · why',t:'Specific beats do your best',p:'Also Jim Rohn. Decades of research show that a specific goal achieves more than "do your best". Answer with something you actually do today.',src:'Locke & Latham (2002), American Psychologist',ex:['Read 10 pages before bed.']}
};
function obTypeEx(step){
  const x=OB_Q[QS[step].k];if(!x)return;let d=450;
  [...document.querySelectorAll('#qo .qstage input,#qo .qstage textarea')].forEach((el,i)=>{const ex=x.ex[i];if(!ex)return;obType(el,ex,d);d+=ex.length*42+350});
}

/* ---------- Stegen ----------
   fs: helskärm · cur: sidans rubrik i mitten som dras upp · sel: hål runt det man ska se eller trycka på
   Läs-steg (next eller ingen wait) har Fortsätt. Göra-steg har ingen knapp: man gör det, eller trycker Hoppa över.
   page: steget byter sida, pillret lyser och man går vidare genom att trycka på det. sub: läge inne i ett steg (t.ex. när editorn är öppen). */
const PG={pb:0,pr:1,edge:2,gym:3};
const obFixN=()=>(S.fixed||[]).length+(S.bizFixed||[]).length;
const obRules=()=>((PB&&PB.list)||[]).reduce((s,w)=>s+(w.r||[]).length,0);
const OB_STEPS=[
 {fs:'welcome'},{fs:'epik'},{fs:'curve'},{fs:'twice'},{fs:'pages'},
 {sec:'edge',cur:'My Edge',t:'This is where you take your edge',p:'Every day you answer the questions and check off your three things. Here you also see your journey and your finances.'},
 {sec:'edge',sel:'#app .hero',t:'What drives you',p:'Something you dream of is shown here, with today\'s quote. A trip, something you want, the person you want to become. Tap + to add your own photos. You change them later under Photos in Settings.',btn:1,
   init:f=>{f.n=imgList().length},wait:f=>imgList().length>f.n},
 {sec:'edge',sel:'#app .hero',q:1,align:'bottom',t:'Today\'s questions',p:'',init:()=>{const q=obQ('#qo');if(!q||(typeof qs!=='undefined'&&qs&&qs.t!==today()))openQ()},wait:()=>!obQ('#qo')},
 {sec:'edge',sel:'#ring',t:()=>answered(today())?'Half of today\'s edge':'The ring',
   p:()=>`Your answers ${answered(today())?'filled':'fill'} the left half of the ring: +0.5 %. Three things done fill the right half and give the full 1 %. Nothing at all: −1 %. Do the most important one first, and the day is won even if the rest falls apart.`,next:1},
 {sec:'edge',sel:()=>obQ('#app .swipe:not(.tom)>.habit:not(.done)'),t:'Check off',p:'Your three things are in To-do. Tap one when it\'s done.',skip:()=>!obQ('#app .swipe:not(.tom)>.habit:not(.done)'),init:f=>{f.d=doneCount(today())},wait:f=>doneCount(today())>f.d},
 {sec:'edge',sel:'#remh .rbtn',t:'Add',p:'Something new comes up during the day? Tap +.',init:f=>{f.n=S.rem.length},wait:f=>{if(S.rem.length>f.n){OB.g.nid=S.rem[0].id;return true}}},
 {sec:'edge',sel:obRow,t:'Hold to edit',p:'Keep your finger down until the white line has gone all the way around. That\'s how you edit things all over the app.',skip:()=>!obRow(),init:f=>{f.cm=0},watch:f=>{if(obQ('.cm'))f.cm=1},wait:f=>f.cm&&!obQ('.cm')},
 {sec:'edge',sel:()=>{const r=obRow();return r&&r.parentNode},t:'Swipe to delete',p:'Drag the row to the left and tap Delete.',skip:()=>!obRow(),init:f=>{f.n=S.rem.length},wait:f=>S.rem.length<f.n},
 {sec:'edge',sel:'.bubw .bub button',t:'Undo',p:'Changed your mind? Tap Undo before it disappears. It works everywhere you delete something.',pad:5,skip:()=>!obQ('.bubw .bub button'),wait:()=>!obQ('.bubw .bub button')},
 {sec:'edge',sel:'#app .tomh',t:'Tomorrow',p:'Write tomorrow\'s things in the evening with +. At 04:00 they move into the day\'s three. In a sleep study, people who wrote a to-do list before bed fell asleep about nine minutes faster.',src:'Scullin et al. (2018), Journal of Experimental Psychology: General',next:1},
 {sec:'edge',sel:'#jcard',t:'Your journey',p:'Your curve. The dashed line is 1 % a day. Red light under the curve marks missed days. Drag across the curve to see a day, tap to open it.',next:1},
 {sec:'edge',sel:'#cost .full',t:'Finances',p:'Salary and fixed costs in one line, so you see what\'s left. Tap to open.',wait:()=>!!obQ('#cfv:not([data-closing])')},
 {sec:'edge',sel:'#cfv [data-c="fix"]',t:'Fixed costs',p:'Rent, phone, gym. Add them once and they are deducted every month. Optional, but then the line is right.',skip:()=>!obQ('#cfv'),
   init:f=>{f.n=obFixN()},watch:f=>{const r=obQ('.bso #fl .fx');if(r&&!f.ty){f.ty=1;const [a,b,c]=r.querySelectorAll('input');obType(a,'Rent',350);obType(b,'8500',800);obType(c,'27',1250)}if(!obQ('.bso #fl'))f.ty=0},
   wait:f=>obFixN()>f.n&&!obQ('.bso')},
 {sec:'edge',sel:'#cfv .cfsd',t:'Do you run a business?',p:'Switch to Business here. Then you follow revenue, invoices and your business goals.',next:1,skip:()=>!obQ('#cfv .cfsd')},
 {sec:'edge',sel:'#cfv .gback',t:'Back',p:'Tap Back.',skip:()=>!obQ('#cfv'),wait:()=>!obQ('#cfv')},
 {sec:'edge',sel:'.pager [data-page="3"]',page:3,t:'Switch page',p:'The pills at the top switch pages. Tap the glowing blue one, Gym.',wait:()=>ui.page===3},
 {sec:'gym',cur:'Gym',t:'Your body is the menu',p:'You tap instead of typing. What you trained in the last seven days glows, the crown is your personal bests and the scale is your weight.'},
 {sec:'gym',sel:'#gym svg.fig',t:'Tap a muscle',p:'Any one. Each muscle group has its own exercises.',pad:4,wait:()=>!!obQ('#gv')||!!ui.bwc},
 {sec:'gym',sel:'#gv [data-g="addex"]',t:'Your exercises',p:'Add exercises here. You scroll to set weight and reps, and when the first set reaches 8 reps the app suggests a heavier weight.',next:1,skip:()=>!obQ('#gv [data-g="addex"]')},
 {sec:'gym',sel:'#gv .gback',t:'Back',p:'Tap Back.',skip:()=>!obQ('#gv'),wait:()=>!obQ('#gv')},
 {sec:'gym',sel:'#gym [data-part="vikt"]',t:'The scale',p:'Tap the scale to log your weight.',allow:'.cam',pause:()=>obBusy()||!!obQ('#gv')||(!!ui.bwc&&!!ui.bwc.closing),
   sub:{when:()=>!!ui.bwc&&!ui.bwc.closing,sel:'.cam .bwzone',t:'Your weight',p:'Scroll to set your weight. Tap Done at the top left when you\'re finished.'},
   watch:f=>{if(ui.bwc)f.op=1},wait:f=>!!f.op&&!ui.bwc&&(G.bw||{})[today()]!=null},
 {sec:'gym',sel:'.cam .camx,#gv .gback',t:'Saved',p:'Tap the button at the top left to go back.',skip:()=>!ui.bwc&&!obQ('#gv'),wait:()=>!ui.bwc&&!obQ('#gv')},
 {sec:'gym',sel:'#gym .gdt.td',block:1,pad:6,t:'Today\'s workout',p:'The dot furthest to the right at the top is today. Tap it when you\'ve trained: it turns blue, the workout is logged and Gym in Habits is filled in.',next:1,skip:()=>!obQ('#gym .gdt.td')},
 {sec:'gym',sel:'.pager [data-page="1"]',page:1,t:'Habits',p:'Tap the glowing purple pill.',wait:()=>ui.page===1},
 {sec:'pr',cur:'Habits',t:'One row per habit',p:'Every day, hours or times a week. The row turns green when the day\'s or the week\'s goal is done.'},
 {sec:'pr',sel:'#pgin .prr[data-pid="pgym"]',t:'Gym is already here',p:'It fills in by itself when you log a workout. The goal is 4 workouts a week, and you change it by holding the row.',next:1,skip:()=>!obQ('#pgin .prr[data-pid="pgym"]')},
 {sec:'pr',sel:'#pr .padd',t:'Your first habit',p:'Tap +.',pause:()=>!!obQ('.bso,.cm,.gchoice'),
   sub:{when:()=>typeof prEd!=='undefined'&&!!prEd&&!!obQ('#pr .ped'),sel:'#pr .ped',t:'Four kinds of habits',
     p:'<b>Every day:</b> one box per day. <b>Hours:</b> time toward a weekly goal. <b>Times:</b> number of times a week, like three runs. <b>Experiment:</b> try the habit for 14 days before you decide.',
     enter:()=>obType(obQ('#prt'),'Read 10 pages',500)},
   init:f=>{f.ids=PR.list.map(p=>p.id)},wait:f=>{const p=PR.list.find(x=>!f.ids.includes(x.id));if(p&&!prEd){OB.g.pid=p.id;return true}}},
 {sec:'pr',sel:obCell,t:'Check off today',p:'Tap today\'s box when it\'s done.',skip:()=>!obCell(),wait:()=>{const p=PR.list.find(x=>x.id===OB.g.pid);return !!p&&(isChk(p,today())||cnt(p,today())>0)}},
 {sec:'pr',sel:'.pager [data-page="0"]',page:0,t:'Playbook',p:'Tap the last glowing pill.',wait:()=>ui.page===0},
 {sec:'pb',cur:'Playbook',t:'Rules that get you there',p:'States you want to reach, like calm, focus and energy. Each widget collects rules: if this happens, do this.'},
 {sec:'pb',sel:'#pbg .pbw:not(.big)',t:'Open a widget',p:'Tap a state you want to reach.',wait:()=>!!pbOpen&&!!obQ('#pbg .pbw.big .pbrc')},
 {sec:'pb',sel:'#pbg .pbw.big .pbru .pbrc',t:'Like what works',p:'Tap a rule when it has worked for you, and the best ones rise to the top. If–then plans help people reach their goals; across 94 tests the effect was medium to large.',src:'Gollwitzer & Sheeran (2006), Advances in Experimental Social Psychology',
   skip:()=>!obQ('#pbg .pbw.big .pbru .pbrc'),init:f=>{f.v=obVotes()},wait:f=>obVotes()>f.v},
 {sec:'pb',sel:'#pbg .pbw.big .pbplus',t:'Add your own',p:'The rules are just examples. Add your own with +, for example: if unmotivated, give it 5 minutes and then choose whether to keep going. Once started, people often want to continue: we tend to resume an interrupted task when we get the chance.',src:'Ghibellini & Meier (2025), meta-analysis, Humanities and Social Sciences Communications',skip:()=>!pbOpen,
   sub:{when:()=>!!obQ('#pbg .pbw.big .pbnew'),sel:'#pbg .pbw.big',t:'Your own rule',
     p:'First when it happens, then what you do. Tap return to save.',
     enter:()=>{const n=obQ('#pbg .pbw.big .pbnew');if(!n)return;const w=n.querySelector('.pbifw'),b=n.querySelector('.pbifc');if(w&&w.hidden){w.hidden=false;if(b)b.hidden=true}
       obType(n.querySelector('.pbii'),'unmotivated',450);obType(n.querySelector('.pbti'),'Give it 5 minutes, then choose whether to keep going',450+11*42+400)}},
   init:f=>{f.n=obRules()},wait:f=>obRules()>f.n&&!obQ('#pbg .pbw.big .pbnew')},
 {sec:'pb',sel:'#pbg .pbw.big .pbbn',t:'Close',p:'Tap the name to close the widget.',skip:()=>!pbOpen,wait:()=>!pbOpen},
 {fs:'data'},{fs:'end'}
];

/* ---------- Helskärmar ---------- */
const OB_FS={
  install:{s:'intro',t:'Put Edge on your Home Screen',p:'Tap Share in Safari, then Add to Home Screen. Open Edge from there, and everything is saved in the app.',b:'Continue in the browser anyway',
    scene:()=>`<div class="obph"><div class="home">${'<i></i>'.repeat(4)}<img alt="" src="${(obQ('link[rel="apple-touch-icon"]')||{}).href||''}">${'<i></i>'.repeat(4)}</div>
      <div class="bar"><span>${ico('undo',18)}</span><span class="shr"><svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><path d="M8 9H6.5A1.5 1.5 0 0 0 5 10.5v9A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5v-9A1.5 1.5 0 0 0 17.5 9H16"/><path d="M12 14V3M8.5 6.5L12 3l3.5 3.5"/></svg></span><span>${ico('folder',18)}</span></div>
      <div class="sh"><div>Copy</div><div class="hl">Add to Home Screen <b>＋</b></div><div>Add Bookmark</div></div><i class="tap"></i></div>`,
    play:o=>{const ph=o.querySelector('.obph');if(!ph)return;const sh=ph.querySelector('.sh'),hm=ph.querySelector('.home'),im=hm.querySelector('img'),tp=ph.querySelector('.tap'),bar=ph.querySelector('.bar'),s=ph.querySelector('.shr');
      if(RM()){hm.style.opacity=1;im.style.transform='none';bar.style.opacity=0;return}
      const loop=()=>{if(!ph.isConnected)return;const r=ph.getBoundingClientRect(),a=s.getBoundingClientRect(),hl=sh.querySelector('.hl');
        tp.style.left=(a.left-r.left)+'px';tp.style.top=(a.top-r.top)+'px';
        tp.animate([{opacity:0,transform:'scale(.6)'},{opacity:1,transform:'scale(1)',offset:.4},{opacity:0,transform:'scale(1.3)'}],{duration:700,delay:600,fill:'both'});
        sh.animate([{transform:'translateY(110%)'},{transform:'none'}],{duration:520,delay:1300,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'});
        hl.animate([{transform:'scale(1)'},{transform:'scale(.96)'},{transform:'scale(1)'}],{duration:380,delay:2300,fill:'both'});
        sh.animate([{transform:'none'},{transform:'translateY(110%)'}],{duration:380,delay:2900,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
        bar.animate([{opacity:1},{opacity:0}],{duration:300,delay:3100,fill:'forwards'});
        hm.animate([{opacity:0},{opacity:1}],{duration:300,delay:3200,fill:'forwards'});
        im.animate([{transform:'scale(0)'},{transform:'scale(1.12)',offset:.7},{transform:'scale(1)'}],{duration:540,delay:3500,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'});
        setTimeout(()=>{if(!ph.isConnected)return;[sh,hm,im,bar].forEach(x=>x.getAnimations().forEach(a=>a.cancel()));loop()},6600)};loop()}},
  welcome:{s:'intro',t:'Welcome to Edge',p:'One place for your whole life. Not to do more, but to get a little better every day.',
    scene:()=>`<div class="mk"><b>Edge</b><div class="pills">${PILLS.map((g,i)=>`<i class="${i===2?'m':''}" style="background:${g}"></i>`).join('')}</div></div>`,
    play:o=>{obUp(o.querySelector('.mk b'),120,18);[...o.querySelectorAll('.pills i')].forEach((p,i)=>obAni(p,[{opacity:0,transform:'scaleX(.2)'},{opacity:1,transform:'none'}],{duration:620,delay:480+i*90,easing:'cubic-bezier(.32,.72,0,1)',fill:'backwards'}))}},
  epik:{s:'intro',t:'Every day is a choice',p:'The Stoic Epictetus held that there will never be a better moment than now. Every day you choose: a little better or a little worse. Standing still doesn\'t exist.',src:'Epictetus, Enchiridion ch. 51 (free translation)',
    scene:()=>`<div class="quote">“How long will you wait before you demand the best of yourself?”<small>Epictetus, c. AD 125</small></div>`,
    play:o=>{obUp(o.querySelector('.quote'),150,20);obUp(o.querySelector('.quote small'),900,8)}},
  curve:{s:'intro',t:'1 % a day',p:'Full edge: 1 % better. Half: 0.5 %. Nothing: 1 % worse. After a year, 1 % a day has grown 38 times, 0.5 % six times, and −1 % leaves barely 3 %.',src:'The idea comes from the book The Slight Edge by Jeff Olson.',
    scene:()=>{const W=330,H=250,x0=10,x1=W-74,y1=120,f=[[1.01,'#10D95B','38×',5],[1.005,'#fff','6×',3.5],[.99,'#FF5B4A','0,03×',3.5]];
      const top=Math.pow(1.01,365),Y=v=>v>=1?y1-(v-1)/(top-1)*(y1-12):y1+(1-v)*(H-34-y1);
      const pth=b=>{let d='';for(let i=0;i<=73;i++){const t=i/73,x=x0+(x1-x0)*t;d+=(i?'L':'M')+x.toFixed(1)+' '+Y(Math.pow(b,t*365)).toFixed(1)}return d};
      return `<svg class="cv" viewBox="0 0 ${W} ${H}" aria-hidden="true"><path d="M${x0} ${y1}H${x1}" stroke="rgba(255,255,255,.4)" stroke-width="1.6" stroke-dasharray="2 6" stroke-linecap="round"/>
        ${f.map(([b,c,l,w],i)=>`<path class="l${i}" d="${pth(b)}" pathLength="1" fill="none" stroke="${c}" stroke-width="${w}" stroke-linecap="round"/><text class="t${i}" x="${x1+10}" y="${Y(Math.pow(b,365))+5}" font-size="15" font-weight="800" fill="${c}">${l}</text>`).join('')}
        <text x="${x0}" y="${H-6}" font-size="12" font-weight="700" fill="#fff" fill-opacity=".7">Dag 1</text><text class="dn" x="${x1}" y="${H-6}" text-anchor="end" font-size="12" font-weight="700" fill="#fff" fill-opacity=".7">Dag 1</text></svg>`},
    play:o=>{const s=o.querySelector('svg');if(!s)return;[0,1,2].forEach(i=>{obDraw(s.querySelector('.l'+i),1700,250+i*150);obUp(s.querySelector('.t'+i),1900+i*150,6)});
      const dn=s.querySelector('.dn'),t0=performance.now()+250;const f=now=>{if(!dn.isConnected)return;const k=Math.min(1,Math.max(0,(now-t0)/1700));dn.textContent='Dag '+Math.max(1,Math.round(365*(1-Math.pow(1-k,2))));if(k<1)requestAnimationFrame(f)};RM()?dn.textContent='Dag 365':requestAnimationFrame(f)}},
  twice:{s:'intro',t:'Never miss twice',p:'One missed day barely matters: in a study of how habits form, a single miss didn\'t change the outcome. Two in a row is the start of a new habit. That\'s why the curve dips on an empty day, so you turn it around tomorrow.',src:'Lally et al. (2010), European Journal of Social Psychology. The rule: James Clear, Atomic Habits.',
    scene:()=>`<div class="tw"><div><small>En miss</small><div class="dots a">${'ggggggrggggggg'.split('').map(c=>`<i data-c="${c}"></i>`).join('')}</div><em>Tillbaka dagen efter. Ingen skada skedd.</em></div>
      <div><small>Two in a row</small><div class="dots b">${('ggggggrr'+'r'.repeat(20)).split('').map(c=>`<i data-c="${c}"></i>`).join('')}</div><em class="re">Two becomes three, then four. A new habit has started.</em></div></div>`,
    play:o=>{[...o.querySelectorAll('.tw>div')].forEach((d,i)=>obUp(d,100+i*150));
      const pop=(d,big)=>{d.classList.add(d.dataset.c);obAni(d,[{transform:'scale(.2)'},{transform:`scale(${big?1.45:1.25})`},{transform:'scale(1)'}],{duration:big?420:300})};
      [...o.querySelectorAll('.dots.a i')].forEach((d,i)=>{RM()?d.classList.add(d.dataset.c):obLater(()=>pop(d,d.dataset.c==='r'),450+i*95)});
      const ea=o.querySelector('.tw>div:first-child em'),eb=o.querySelector('em.re');
      RM()?0:obLater(()=>{ea.style.opacity=1;obUp(ea,0,6)},450+14*95+150);
      const B=[...o.querySelectorAll('.dots.b i')];let t=450+14*95+500;
      B.forEach((d,i)=>{if(RM()){d.classList.add(d.dataset.c);return}const at=t;obLater(()=>pop(d,i===6||i===7),at);t+=i<8?110:Math.max(28,90-i*3)});
      if(!RM())obLater(()=>{eb.style.opacity=1;obUp(eb,0,6);const b=o.querySelector('.dots.b');obAni(b,[{transform:'none'},{transform:'translateX(-4px)'},{transform:'translateX(4px)'},{transform:'none'}],{duration:260})},t+120);
      else{ea.style.opacity=eb.style.opacity=1}}},
  pages:{s:'intro',t:'Four pages',p:'The pills at the top switch pages. Only My Edge affects the curve. The rest are tools you use when you need them. Now let\'s go through them for real.',
    scene:()=>`<div class="pg4">${[[OBC.edge.g,'My Edge','The day, the journey and your finances'],[OBC.gym.g,'Gym','Your body and training'],[OBC.pr.g,'Habits','Your habits every week'],[OBC.pb.g,'Playbook','What gets you in the right state']].map(x=>`<div><i style="background:${x[0]}"></i><div><b>${x[1]}</b><span>${x[2]}</span></div></div>`).join('')}</div>`,
    play:o=>[...o.querySelectorAll('.pg4>div')].forEach((d,i)=>obUp(d,150+i*110))},
  data:{s:'end',t:'Your data is yours',p:'Everything is saved on your phone, nothing in the cloud. Export a backup in Settings now and then, and never remove the app from your Home Screen without one. Your photos are included in the backup.',
    scene:()=>`<div class="dt"><div class="ph"><svg width="42" height="42" viewBox="0 0 24 24" fill="none" stroke="#fff" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"><rect x="5" y="10.5" width="14" height="10" rx="2.5"/><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3"/></svg></div><div class="bkp">${ico('up',18)}Export backup</div></div>`,
    play:o=>{obUp(o.querySelector('.ph'),100);obUp(o.querySelector('.bkp'),400)}},
  end:{s:'end',t:'You\'re all set',p:'The only thing that counts is today. To see this again, find Walkthrough in Settings.',b:'Start',
    scene:()=>`<div class="mk"><b>Edge</b><small>1 % every day</small><div class="pills">${PILLS.map((g,i)=>`<i class="${i===2?'m':''}" style="background:${g}"></i>`).join('')}</div></div>`,
    play:o=>{[...o.querySelectorAll('.pills i')].forEach((p,i)=>obAni(p,[{transform:`translateX(${(i-1.5)*40}px) scaleX(.4)`,opacity:0},{transform:'none',opacity:1}],{duration:700,delay:120+i*70,easing:'cubic-bezier(.32,.72,0,1)',fill:'backwards'}));obUp(o.querySelector('.mk b'),500);obUp(o.querySelector('.mk small'),660)}}
};

/* ---------- Motor ---------- */
const SECN={edge:'My Edge',gym:'Gym',pr:'Habits',pb:'Playbook'};
const obT=v=>typeof v==='function'?v():v;
function obRoot(){let o=obQ('#wk');if(o)return o;o=document.createElement('div');o.id='wk';o.setAttribute('role','dialog');o.setAttribute('aria-label','Walkthrough');
  o.innerHTML=`<div class="wkbg">${OB_SECS.map(s=>`<div class="wkl pbmesh pbgrain" data-s="${s}" style="--m0:${OBC[s].m0};--m1:${OBC[s].m1};--m2:${OBC[s].m2};--m3:${OBC[s].m3}"></div>`).join('')}</div>
    <div class="wksc"></div><svg class="wkdim" aria-hidden="true"><path fill-rule="evenodd"/></svg><div class="wkring"></div><div class="wkblk"></div>
    <div class="wkp"><div class="wkt"><button class="wkall" aria-label="End the guide"><svg width="13" height="13" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button class="bk" aria-label="Back" hidden>${ico('back',20)}</button><div class="wkpr">${OB_SECS.map(s=>`<i style="flex:${OB_STEPS.filter(x=>obSec(x)===s).length};--g:${OBC[s].g}"><b></b></i>`).join('')}</div><button class="wkskip">Skip</button></div>
      <div class="wkc"></div><div class="wkb"><button class="go">Continue</button></div>
      <div class="wkcf" hidden role="alertdialog" aria-label="End the guide?"><b>End the guide?</b><p>You can start it again under Walkthrough in Settings.</p><div class="wkcfb"><button class="wkcf-no">Keep going</button><button class="wkcf-yes">End guide</button></div></div></div><div class="wksafe"></div>
    <div class="wkpill"><button class="wkx" aria-label="Avsluta guiden"><svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg></button><button class="wkpo" aria-label="Show the guide again"><svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg><i></i><span></span></button></div>`;
  document.body.appendChild(o);
  o.querySelector('.wkskip').onclick=()=>obSkip();
  /* Det röda krysset till vänster avslutar hela guiden, men först efter en bekräftelse */
  const cf=o.querySelector('.wkcf');
  o.querySelector('.wkall').onclick=()=>{if(!OB)return;vib(6);cf.hidden=false;cf.animate&&!RM()&&cf.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.23,1,.32,1)'});cf.querySelector('.wkcf-no').focus()};
  cf.querySelector('.wkcf-no').onclick=()=>{vib(5);cf.hidden=true};
  cf.querySelector('.wkcf-yes').onclick=()=>{cf.hidden=true;obSkipAll()};
  o.querySelector('.bk').onclick=()=>{if(!OB)return;vib(6);obTypeStop();let j=OB.i-1;while(j>0&&!OB_STEPS[j].fs&&!OB_STEPS[j].cur&&OB_STEPS[j].wait&&!OB_STEPS[j].next&&!OB_STEPS[j].btn&&!OB_STEPS[j].q)j--;obGo(Math.max(0,j),-1)};
  o.querySelector('.go').onclick=()=>{if(!OB)return;vib(6);obTypeStop();
    if(OB.fsKey==='install'){obGo(0);return}
    if(OB.st&&OB.st.fs==='end'){obEnd();return}obNext()};
  o.querySelector('.wkc').onclick=()=>{const n=o.querySelector('.wkc').lastElementChild;if(n&&n.dataset.c){vib(6);n.classList.toggle('cmp');obFit()}};
  o.querySelector('.wkpill .wkpo').onclick=()=>{vib(6);obMin(false)};
  o.querySelector('.wkpill .wkx').onclick=()=>{vib(8);obEnd()};
  /* svep i panelen = nästa/förra helskärm */
  let sx=null;const pnl=o.querySelector('.wkp');pnl.addEventListener('pointerdown',e=>{sx={x:e.clientX,y:e.clientY}});
  pnl.addEventListener('pointerup',e=>{if(!sx||!OB||!OB.st||!OB.st.fs)return sx=null;const dx=e.clientX-sx.x,dy=e.clientY-sx.y;sx=null;if(Math.abs(dx)>60&&Math.abs(dx)>Math.abs(dy)*1.5){dx<0?obNext():o.querySelector('.bk').click()}});
  return o}
function obSec(st){return st.fs?(OB_FS[st.fs]||{}).s:st.sec}
function obStart(replay){
  if(OB)return;
  OB={i:-1,g:{},f:{},replay:!!replay,raf:0,st:null,timers:[],id:0,min:false,cur:0};
  document.documentElement.classList.add('wkon');
  document.querySelectorAll('.bso,.cm').forEach(x=>x.remove());
  if(ui.page!==2)goPage(2);scrollTo(0,0);
  obRoot();
  if(!replay&&obIOS()&&!obStand()){obShowFs('install',1);return}
  obGo(0,1);
}
function obNext(){if(!OB)return;OB.i>=OB_STEPS.length-1?obEnd():obGo(OB.i+1,1)}
/* Hoppa över: bara det här steget (eller den här frågan) */
function obSkip(){
  if(!OB)return;vib(6);obTypeStop();const st=OB.st;
  if(OB.fsKey==='install'){obGo(0);return}
  if(!st)return;if(st.fs){st.fs==='end'?obEnd():obNext();return}
  if(st.q&&obQ('#qo')&&typeof qs!=='undefined'&&qs){if(qs.step<QS.length-1){qs.step++;qDraw(1)}else closeQ();return}
  document.querySelectorAll('.bso,.cm').forEach(x=>x.remove());
  if(obQ('.gchoice'))closeChoice(true);
  if(typeof prEd!=='undefined'&&prEd)prEd.close(prEd.id);
  if(pbAdd){pbAdd=false;pbRefresh()}
  if(st.page!=null){OB.min=false;goPage(st.page);return}
  obNext();
}
function obSkipAll(){if(!OB)return;vib(8);obTypeStop();
  document.querySelectorAll('.bso,.cm').forEach(x=>x.remove());if(obQ('.gchoice'))closeChoice(true);
  if(typeof prEd!=='undefined'&&prEd)prEd.close(prEd.id);if(pbAdd){pbAdd=false;pbRefresh()}
  if(obQ('#gv')&&typeof closeCat==='function')closeCat();if(ui.bwc&&typeof camClose==='function')camClose();
  obEnd()}
function obGo(i,dir){
  if(!OB)return;const st=OB_STEPS[i];if(!st){obEnd();return}
  OB.timers.forEach(clearTimeout);OB.timers=[];OB.id++;cancelAnimationFrame(OB.raf);
  if(!st.fs){let sk=false;try{sk=!!(st.skip&&st.skip())}catch(e){sk=true}if(sk){obGo(i+(dir<0?-1:1),dir);return}}
  OB.i=i;OB.st=st;OB.f={};OB.done=false;OB.sc=0;OB.lk='';OB.t0=performance.now();OB.qstep=-1;OB.subOn=false;OB.ex=null;OB.exW=null;OB.exEl=null;obMinBase();
  if(OB.glow){OB.glow.classList.remove('wkglow');OB.glow=null}
  const o=obRoot();o.querySelectorAll('.wkcur').forEach(x=>x.remove());OB.cur=0;o.classList.remove('cur');
  o.querySelector('.bk').hidden=i===0;
  if(st.init)try{st.init(OB.f)}catch(e){}
  /* framsteg */
  const bars=[...o.querySelectorAll('.wkpr i b')];OB_SECS.forEach((s,k)=>{const idx=OB_STEPS.map((x,j)=>obSec(x)===s?j:-1).filter(j=>j>=0);bars[k].style.width=(idx.filter(j=>j<=i).length/idx.length*100)+'%'});
  const sk=o.querySelector('.wkskip');sk.style.visibility=st.fs==='end'?'hidden':'visible';sk.classList.remove('glint');
  if(st.fs){OB.min=false;o.classList.remove('min');obShowFs(st.fs,dir)}else{obShowApp(st,dir)}
}
/* Panelen växer om texten inte får plats, och krymper när det inte finns någon knapp */
/* Regel: --wph är panelens höjd UTAN skärmens säkra zoner (notch/hemindikator). CSS lägger till rätt zon beroende på om panelen
   ligger nederst eller överst, så ett lägesbyte kan aldrig äta upp textens plats. */
let obSafeC=null;addEventListener('resize',()=>{obSafeC=null});addEventListener('orientationchange',()=>{obSafeC=null});
function obSafe(){if(obSafeC)return obSafeC;const p=obQ('#wk .wksafe');if(!p)return{t:0,b:0};const c=getComputedStyle(p);return obSafeC={t:parseFloat(c.paddingTop)||0,b:parseFloat(c.paddingBottom)||0}}
function obFit(){const o=obRoot(),pn=o.querySelector('.wkp'),box=o.querySelector('.wkc'),n=box.lastElementChild;if(!n)return;
  n.style.bottom='auto';n.style.overflow='visible';const need=n.scrollHeight;n.style.bottom='';n.style.overflow='';
  const sf=obSafe(),cs=getComputedStyle(pn),btn=o.querySelector('.wkb .go').style.display!=='none',base=(btn?Math.min(300,Math.max(250,innerHeight*.34)):170)-sf.b;
  const chrome=pn.offsetHeight-box.offsetHeight-(parseFloat(cs.paddingTop)||0)-(parseFloat(cs.paddingBottom)||0)+28;
  o.style.setProperty('--wph',Math.round(Math.min(Math.max(base,need+chrome+6),innerHeight*.62-Math.max(sf.t,sf.b)))+'px');if(OB)OB.lk=''}
function obPanel(c,dir){
  const o=obRoot(),box=o.querySelector('.wkc'),C=OBC[c.s]||OBC.edge;const olds=[...box.children];const n=document.createElement('div');n.className='wkci';
  const nb=v=>v&&String(v).replace(/ %/g,'\u00a0%').replace(/ (→)/g,'\u00a0$1');c={...c,t:nb(c.t),p:nb(c.p)};
  n.innerHTML=`${c.k?`<div class="wkk" style="--g:${C.g}">${c.k}</div>`:''}<h2>${c.t}</h2>${c.stat?`<div class="wkst"><b>${c.stat[0]}</b><span>→</span><b class="b">${c.stat[1]}</b><small>${c.stat[2]}</small></div>`:''}${c.p?`<p>${c.p}</p>`:''}${c.src?`<div class="wksrc">${OB_BOOK}<span>${c.src}</span></div>`:''}`;
  box.appendChild(n);obFit();
  olds.forEach(x=>{const a=obAni(x,[{opacity:1},{opacity:0}],{duration:180,fill:'forwards'});if(a)a.onfinish=()=>x.remove();else x.remove()});
  [...n.children].forEach((x,k)=>obAni(x,[{opacity:0,transform:`translateX(${12*(dir||1)}px)`},{opacity:1,transform:'none'}],{duration:420,delay:60+k*40,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'}));
  const sb=n.querySelector('.wkst .b');if(sb)obAni(sb,[{transform:'scale(.6)',opacity:0},{transform:'scale(1.12)',opacity:1,offset:.7},{transform:'none',opacity:1}],{duration:560,delay:700,easing:'cubic-bezier(.32,.72,0,1)',fill:'backwards'});
}
/* Liten skärm: får frågan och hela förklaringen inte plats samtidigt visas rubrik och siffra, och man trycker för att läsa varför */
function obQCmp(){const o=obRoot(),pn=o.querySelector('.wkp'),box=o.querySelector('.wkc'),n=box.lastElementChild,h=obQ('#app .hero');if(!n||!h)return;
  n.style.bottom='auto';const full=n.offsetHeight;n.style.bottom='';const chrome=pn.offsetHeight-box.offsetHeight;
  if(full+chrome+6>innerHeight-h.offsetHeight-34){n.classList.add('cmp');n.dataset.c='1';obFit()}}
addEventListener('resize',()=>{if(OB)obFit()});
function obButtons({go,hide}){const o=obRoot(),g=o.querySelector('.go');g.textContent=go||'Continue';g.style.display=hide?'none':'';obFit()}
function obShowFs(key,dir){
  const o=obRoot(),d=OB_FS[key];OB.fsKey=key;if(key==='install'){OB.st={fs:'install'};}
  o.classList.add('fs');o.classList.remove('app','hole','paused','min','cur');o.querySelector('.wkp').classList.remove('top');
  o.querySelectorAll('.wkl').forEach(l=>l.classList.toggle('on',l.dataset.s===d.s));
  const stage=o.querySelector('.wksc'),old=[...stage.children],sc=document.createElement('div');sc.className='wks';
  sc.innerHTML=d.scene();stage.appendChild(sc);
  old.forEach(x=>{const a=obAni(x,[{opacity:1,transform:'none'},{opacity:0,transform:`translateX(${-36*(dir||1)}px)`}],{duration:280,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});if(a)a.onfinish=()=>x.remove();else x.remove()});
  obAni(sc,[{opacity:0,transform:`translateX(${40*(dir||1)}px)`},{opacity:1,transform:'none'}],{duration:520,delay:120,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'});
  obButtons({go:d.b||'Continue'});obPanel({s:d.s,k:d.k,t:d.t,p:d.p,src:d.src},dir);
  try{d.play&&d.play(sc)}catch(e){}
}
/* Sidans rubrik i mitten på sidans färg, som efter 1,5 s dras upp och visar sidan */
function obCurtain(st){
  const o=obRoot(),C=OBC[st.sec],pi=PG[st.sec];OB.min=false;o.classList.remove('min');OB.cur=1;o.classList.add('cur');
  if(ui.page!==pi)goPage(pi);
  const cu=document.createElement('div');cu.className='wkcur pbmesh pbgrain';cu.style.cssText=`--m0:${C.m0};--m1:${C.m1};--m2:${C.m2};--m3:${C.m3}`;cu.innerHTML=`<b>${st.cur}</b>`;o.appendChild(cu);
  const pb=obQ(`.pager [data-page="${pi}"]`),r=pb&&pb.getBoundingClientRect(),cx=r&&r.width?r.left+r.width/2:innerWidth/2,cy=r&&r.width?r.top+r.height/2:innerHeight/2;
  const R=Math.hypot(Math.max(cx,innerWidth-cx),Math.max(cy,innerHeight-cy))+20;
  obAni(cu,[{clipPath:`circle(0px at ${cx}px ${cy}px)`},{clipPath:`circle(${R}px at ${cx}px ${cy}px)`}],{duration:620,easing:'cubic-bezier(.32,.72,0,1)'});
  obUp(cu.querySelector('b'),240,26);
  const id=OB.id,up=()=>{if(!OB||OB.id!==id){cu.remove();return}
    const fin=()=>{cu.remove();if(OB&&OB.id===id){OB.cur=0;o.classList.remove('cur');OB.lk=''}};
    const a=obAni(cu,[{transform:'none'},{transform:'translateY(-100%)'}],{duration:760,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
    obAni(cu.querySelector('b'),[{transform:'none',opacity:1},{transform:'translateY(-22vh)',opacity:0}],{duration:600,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
    if(a)a.onfinish=fin;else fin()};
  OB.timers.push(setTimeout(up,1500));
}
function obShowApp(st,dir){
  const o=obRoot();OB.fsKey=null;
  o.classList.remove('fs');o.classList.add('app');
  o.querySelectorAll('.wkl').forEach(l=>l.classList.remove('on'));
  const stage=o.querySelector('.wksc');[...stage.children].forEach(x=>{const a=obAni(x,[{opacity:1},{opacity:0}],{duration:260,fill:'forwards'});if(a)a.onfinish=()=>x.remove();else x.remove()});
  const C={s:st.sec,k:SECN[st.sec],t:obT(st.t),p:obT(st.p),src:st.src};OB.pc=C;
  if(st.cur)obCurtain(st);else if(!OB.min&&ui.page!==PG[st.sec])goPage(PG[st.sec]);
  o.querySelector('.wkpill span').textContent='Guiden: '+C.t;o.querySelector('.wkpill i').style.background=(OBC[st.sec]||OBC.edge).g;
  obAppButtons();obPanel(C,dir);
  if(st.glint)obLater(()=>o.querySelector('.wkskip').classList.add('glint'),1000);
  OB.raf=requestAnimationFrame(obTick);
}
function obAppButtons(){const st=OB.st;if(!st||st.fs)return;
  if(OB.subOn||OB.ex||(st.q&&obQ('#qo'))){obButtons({hide:true});return}
  obButtons(st.next||st.btn||!st.wait?{go:'Continue'}:{hide:true})}
/* Tryck utanför panelen: guiden krymper till en liten pill nederst. Tryck på pillen för att fortsätta där du var. */
function obMin(on){if(!OB)return;const o=obRoot();OB.min=!!on;o.classList.toggle('min',OB.min);OB.lk='';OB.sc=0;if(!on){quiet(900);obMinBase()}
  if(!on&&OB.st&&!OB.st.fs&&PG[OB.st.sec]!=null&&ui.page!==PG[OB.st.sec])goPage(PG[OB.st.sec])}
document.addEventListener('pointerdown',e=>{
  if(!OB||OB.min||!OB.st||OB.st.fs||OB.cur||OB.kb)return;const o=obQ('#wk');if(!o||o.classList.contains('paused'))return;
  const t=e.target;if(!t||!t.closest||t.closest('#wk .wkp,#wk .wkpill,#wk .wkblk,.bso,.cm,.gchoice'))return;
  const el=obEl(OB.st);if(el&&el.contains(t))return;
  if(OB.st.q&&t.closest('#qo'))return;
  if(OB.st.allow&&t.closest(OB.st.allow))return;
  obTap={x:e.clientX,y:e.clientY,t:performance.now(),id:OB.id}},true);
/* Regel: guiden krymper vid ett rent tryck utanför panelen, eller när man har scrollat minst en hel skärmhöjd. Ett litet svep gör ingenting. */
let obTap=null;
document.addEventListener('pointermove',e=>{if(obTap&&Math.hypot(e.clientX-obTap.x,e.clientY-obTap.y)>10)obTap=null},true);
document.addEventListener('pointercancel',()=>{obTap=null},true);
document.addEventListener('pointerup',e=>{const p=obTap;obTap=null;if(!p||!OB||OB.min||OB.id!==p.id||OB.kb)return;
  /* trycket kan vara det som för guiden vidare (t.ex. Ta bort bredvid raden): vänta och se innan den krymper */
  if(Math.hypot(e.clientX-p.x,e.clientY-p.y)<=10&&performance.now()-p.t<500)setTimeout(()=>{if(OB&&OB.id===p.id&&!OB.done&&!OB.min&&!OB.kb)obMin(true)},320)},true);
const obScB=new WeakMap();let obScWin=0;
function obMinBase(){obScWin=scrollY}
document.addEventListener('scroll',e=>{if(!OB||OB.min||!OB.st||OB.st.fs||OB.cur||OB.kb)return;
  const tg=e.target,win=tg===document||tg===document.documentElement||tg===document.body,y=win?scrollY:tg.scrollTop;
  if(tg&&tg.closest&&tg.closest('#wk'))return;
  if(isQuiet()){if(win)obScWin=y;else obScB.set(tg,y);return}
  const b=win?obScWin:(obScB.has(tg)?obScB.get(tg):(obScB.set(tg,y),y));
  if(Math.abs(y-b)>=innerHeight*.95)obMin(true)},true);
function obEl0(st){const s0=OB&&OB.subOn&&st.sub&&st.sub.sel?st.sub.sel:st.sel;let s=null;try{s=typeof s0==='function'?s0():obQ(s0)}catch(e){}return s&&s.isConnected?s:null}
function obEl(st){if(OB&&OB.ex&&OB.exEl&&OB.exEl.isConnected)return OB.exEl;return obEl0(st)}
/* Regel: täcks det guiden pekar på av en öppen vy (vågen, en muskel, ekonomin, en stor widget) pekar guiden först på vyns
   tillbaka-knapp. Gäller alla steg, så man kan aldrig fastna bakom en vy man glömt att gå ut ur. */
const OB_EXIT=[
  {when:()=>!!ui.bwc&&!ui.bwc.closing,sel:'.cam .camx',p:'Tap Done to leave the scale.'},
  {when:()=>!!obQ('#gv'),sel:'#gv .gback',p:'Tap Back.'},
  {when:()=>!!obQ('#cfv:not([data-closing])'),sel:'#cfv .gback',p:'Tap Back.'},
  {when:()=>typeof pbOpen!=='undefined'&&!!pbOpen,sel:'#pbg .pbw.big .pbbn',p:'Tap the name to close the widget.'}];
function obCovered(el){const r=el.getBoundingClientRect(),l=Math.max(0,r.left),t=Math.max(0,r.top),rr=Math.min(innerWidth,r.right),b=Math.min(innerHeight,r.bottom);
  if(rr-l<4||b-t<4)return false;const top=document.elementsFromPoint((l+rr)/2,(t+b)/2).find(n=>!n.closest('#wk'));
  return !!top&&!el.contains(top)&&!top.contains(el)}
function obExitCheck(st,now){
  if(now-(OB.exC||0)<180)return;OB.exC=now;   /* räcker 5 ggr/s; elementsFromPoint varje bildruta laggar */
  let want=null;const el=obEl0(st);
  if(el&&!st.q&&!OB.subOn&&obCovered(el))want=OB_EXIT.find(x=>{try{if(!x.when())return false}catch(e){return false}const b=obQ(x.sel);return !!b&&!el.contains(b)})||null;
  if(want!==OB.exW){OB.exW=want;OB.exT=now}
  if(want===OB.ex||now-OB.exT<300)return;
  OB.ex=want;OB.exEl=want?obQ(want.sel):null;OB.lk='';OB.sc=0;
  if(want){obButtons({hide:true});obPanel({s:st.sec,k:SECN[st.sec],t:'Go back first',p:want.p},1)}else{obAppButtons();obPanel(OB.pc,-1)}}
function obTick(now){
  if(!OB||!OB.st||OB.st.fs)return;OB.raf=requestAnimationFrame(obTick);
  const st=OB.st,o=obQ('#wk');if(!o)return;
  if(st.watch)try{st.watch(OB.f)}catch(e){}
  /* frågorna: panelen visar varför för den fråga som är öppen */
  if(st.q){const qo=obQ('#qo');if(qo&&typeof qs!=='undefined'&&qs&&OB.qstep!==qs.step){OB.qstep=qs.step;OB.sc=0;const x=OB_Q[QS[qs.step].k];
      if(document.activeElement&&document.activeElement.blur&&qo.contains(document.activeElement))document.activeElement.blur();
      obAppButtons();obPanel({s:'edge',k:x.k,t:x.t,stat:x.stat,p:x.p,src:x.src},1);obQCmp();obTypeEx(qs.step)}}
  /* läge inne i steget, t.ex. editorn öppen */
  if(st.sub&&!OB.cur){let on=false;try{on=!!st.sub.when()}catch(e){}
    if(on!==OB.subOn){OB.subOn=on;OB.lk='';OB.sc=0;obAppButtons();
      if(on){obPanel({s:st.sec,k:SECN[st.sec],t:st.sub.t,p:st.sub.p,src:st.sub.src},1);if(st.sub.enter)setTimeout(()=>{try{st.sub.enter(OB.f)}catch(e){}},60)}
      else obPanel(OB.pc,-1)}}
  const paused=!OB.cur&&(st.pause?st.pause():obBusy());o.classList.toggle('paused',paused&&!OB.min);
  /* Tangentbordet uppe: panelen går undan så att den aldrig täcker fältet man skriver i */
  const ae=document.activeElement,kb=!!(ae&&ae.matches&&ae.matches('input,textarea,[contenteditable="true"]')&&!ae.closest('#wk'));
  /* Regel: guiden scrollar aldrig medan man skriver, och inte heller när tangentbordet stängs (sidan står kvar där iOS lämnade den) */
  if(kb!==!!OB.kb){OB.kb=kb;o.classList.toggle('kb',kb);OB.lk='';if(kb)OB.sc=1}
  if(!paused&&!OB.done&&st.wait&&now-(OB.lc||0)>45){OB.lc=now;let ok=false;try{ok=st.wait(OB.f)}catch(e){}
    if(ok){OB.done=true;vib(8);if(!st.next){const id=OB.id;setTimeout(()=>{if(OB&&OB.id===id)obNext()},st.page!=null?0:st.q?150:280)}}}
  if(st.page!=null&&!OB.glow){const g=obEl(st);if(g){g.classList.add('wkglow');OB.glow=g}}
  const blk=o.querySelector('.wkblk');
  if(paused||OB.min||OB.cur||OB.kb){blk.classList.remove('on');return}
  obExitCheck(st,now);
  const el=obEl(st);const W=innerWidth,H=innerHeight,pn=o.querySelector('.wkp');
  if(!el){o.classList.remove('hole');blk.classList.remove('on');return}
  let r=el.getBoundingClientRect();if(r.width<2||r.height<2){o.classList.remove('hole');return}
  const sf=obSafe(),wph=parseFloat(o.style.getPropertyValue('--wph'))||pn.offsetHeight-sf.b,phB=wph+sf.b,phT=wph+sf.t;
  /* panelen nederst, eller överst om målet sitter längst ner */
  const canScroll=!el.closest('#gym,#cfv,#gv,.gv,.cam,.pager,.bubw,#pbg .pbw.big');
  const wantTop=!canScroll&&r.bottom>H-phB-8&&r.top>Math.min(phT+8,H*.4);
  if(pn.classList.contains('top')!==wantTop){pn.classList.toggle('top',wantTop);OB.lk=''}
  /* Den fasta pillerraden täcker toppen när man har scrollat: målet ska hamna under den, aldrig bakom */
  const pgr=canScroll&&!el.closest('.pager')&&ui.page!==3?document.querySelector('.pager'):null,hb=pgr?Math.max(0,pgr.getBoundingClientRect().bottom):0;
  const vt=wantTop?Math.max(phT,hb):hb,vb=wantTop?H:H-phB;
  /* Får målet inte plats mellan panelen och kanten: toppen (eller botten, för frågorna) visas, aldrig mitten */
  const pad0=st.pad!=null?st.pad:7,tall=r.height+2*pad0>vb-vt-16,al=tall?(st.align||'top'):'center';
  if(!OB.sc&&(r.top-pad0<vt+4||r.bottom+pad0>vb-4)){OB.sc=1;const inner=el.closest('#cfv,#gv,.gv');
    quiet(900);if(inner)el.scrollIntoView({block:al==='center'?'center':al==='top'?'start':'end',behavior:RM()?'auto':'smooth'});
    else if(!el.closest('.pager')){const y=al==='top'?scrollY+r.top-pad0-(vt+10):al==='bottom'?scrollY+r.bottom+pad0-(vb-10):scrollY+r.top+r.height/2-(vt+vb)/2;scrollTo({top:Math.max(0,y),behavior:RM()?'auto':'smooth'})}}
  o.classList.add('hole');
  const pad=st.pad!=null?st.pad:7,x=r.left-pad,y=r.top-pad,w=r.width+pad*2,h=r.height+pad*2;
  let rad=el instanceof SVGElement?22:(parseFloat(getComputedStyle(el).borderTopLeftRadius)||12)+pad;rad=Math.min(rad,w/2,h/2);
  const key=[x,y,w,h,W,H].map(v=>Math.round(v)).join(',');if(key===OB.lk)return;OB.lk=key;const f=n=>n.toFixed(1);
  o.querySelector('.wkdim path').setAttribute('d',`M-10 -10H${W+10}V${H+10}H-10Z M${f(x+rad)} ${f(y)}H${f(x+w-rad)}A${f(rad)} ${f(rad)} 0 0 1 ${f(x+w)} ${f(y+rad)}V${f(y+h-rad)}A${f(rad)} ${f(rad)} 0 0 1 ${f(x+w-rad)} ${f(y+h)}H${f(x+rad)}A${f(rad)} ${f(rad)} 0 0 1 ${f(x)} ${f(y+h-rad)}V${f(y+rad)}A${f(rad)} ${f(rad)} 0 0 1 ${f(x+rad)} ${f(y)}Z`);
  Object.assign(o.querySelector('.wkring').style,{transform:`translate(${f(x)}px,${f(y)}px)`,width:f(w)+'px',height:f(h)+'px',borderRadius:f(rad)+'px'});
  blk.classList.toggle('on',!!st.block&&!OB.ex);if(st.block)Object.assign(blk.style,{transform:`translate(${f(x)}px,${f(y)}px)`,width:f(w)+'px',height:f(h)+'px'});
}
function obEnd(){
  if(!OB)return;cancelAnimationFrame(OB.raf);OB.timers.forEach(clearTimeout);obTypeStop();if(OB.glow)OB.glow.classList.remove('wkglow');OB=null;
  const o=obQ('#wk');if(o){const a=obAni(o,[{opacity:1},{opacity:0}],{duration:320,fill:'forwards'});if(a)a.onfinish=()=>o.remove();else o.remove()}
  document.documentElement.classList.remove('wkon');
  S.ob=1;save();
  if(ui.page!==2)goPage(2);setTimeout(()=>scrollTo({top:0,behavior:RM()?'auto':'smooth'}),60);
  if(!answered(today()))setTimeout(()=>{if(!OB&&!document.getElementById('qo'))openQ()},700);else afterQ();
}

(async()=>{
  S=Object.assign(fresh(),JSON.parse(JSON.stringify(BAKED)));G=gFresh();PR=prFresh();PB=pbFresh();prInit();pbInit();
  S.rem=clone(REM.lists[0].items);
  let done=false;const st=initStorage().then(()=>{done=true});
  /* Preloadern styr tiden: vänta bara tills dess egen animation är klar (max ~1,1 s), aldrig en fast väntetid */
  const plLeft=()=>{const el=document.getElementById('pl');if(!el||!el.getAnimations)return null;let m=0;
    try{el.getAnimations({subtree:true}).forEach(a=>{const c=a.effect&&a.effect.getComputedTiming();if(c)m=Math.max(m,(c.endTime||0)-(a.currentTime||0))})}catch(e){return null}return m};
  let left=plLeft();if(left==null)left=Math.max(0,1240-(performance.now()-PRE_T0));
  const T_END=performance.now()+(RM()?Math.min(250,left):Math.min(1300,left));
  /* Dagens bild avkodas medan preloadern spelar, så att den syns direkt */
  const heroReady=new Promise(r=>{try{if(!heroURL()){r();return}const im=new Image();im.src=heroURL();(im.decode?im.decode():Promise.resolve()).then(r,r)}catch(e){r()}});
  const sleep=t=>new Promise(r=>setTimeout(r,Math.max(0,t-performance.now())));
  const boot0=()=>{const hs=document.getElementById('hset');document.body.dataset.pg=ui.page;if(hs&&!hs.firstChild)hs.innerHTML=ico('gear',22);day(today());autoClear();promoteTom();ui.boot=true;ui.draw=true;render();renderGym();renderPr();renderPb();setTrack(-2*pagesW());ui.boot=false};
  /* Mjuk start (v3.10): appen byggs bakom preloadern så fort datan finns. Preloaderns rörelser är bara transform/opacitet
     och körs på grafikkretsen, så bygget syns aldrig som ett hack. Tidigare byggdes allt precis innan Edge flög upp (paus). */
  let booted=false;const boot=()=>{if(booted)return;booted=true;boot0()};
  st.then(()=>requestAnimationFrame(boot));
  /* Dagräknaren (v3.9): avgörs när vita Edge är klar (där studsen annars börjar). Appen byggs bakom medan "Day N-1" står still,
     sedan rullar siffran till N. Bara när datan redan är laddad, annars vanlig start. */
  const T_CNT=T_END-300;
  await Promise.race([st,sleep(T_CNT)]);await sleep(T_CNT);
  const cntN=done?plDayN():0;
  if(cntN){
    S.plDay=today();
    const cols=await plMorph(cntN);
    const tRoll=performance.now()+180;
    await Promise.race([heroReady,sleep(performance.now()+250)]);
    boot();await new Promise(r=>requestAnimationFrame(()=>requestAnimationFrame(r)));await sleep(tRoll);
    await plRoll(cols);await sleep(performance.now()+300);
    preEnd(true);
  }else{
  /* Väntar på data + bild, men högst 0,6 s efter att animationen är klar */
  await Promise.race([Promise.all([st,heroReady]),sleep(T_END+600)]);
  await sleep(T_END);
  const early=done;
  if(early){await new Promise(r=>setTimeout(r,Math.max(0,T_END-performance.now())));boot();requestAnimationFrame(preEnd)}
  else{document.getElementById('app').innerHTML=SKEL;setTrack(-2*pagesW());requestAnimationFrame(preEnd);await st;boot()}
  }
  if(!navigator.onLine)netPill('Offline · changes save when you are back online');
  save();gsave();prsave();pbsave();
  setTimeout(snapDaily,3000);
  if(S.ob===0)setTimeout(()=>obStart(false),RM()?0:650);
  else if(!answered(today()))setTimeout(openQ,RM()?0:900);else afterQ();
  let last=today();
  /* Ny dag (04:00): kollas varje minut och direkt när appen kommer tillbaka från bakgrunden */
  const newDay=()=>{if(today()!==last){last=today();day(last);{const c=autoClear(),p=promoteTom();if(c||p)save()}render();renderPr();updGymHead();if(!answered(last)&&!OB)openQ()}};
  setInterval(newDay,60000);
  document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='visible')newDay()});
})();
