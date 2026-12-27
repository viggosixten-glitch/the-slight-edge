/* ================= PLAYBOOK ================= */
/* Widgets per tillstånd man vill nå (närmandemål: "Calm", inte "Stress"). Varje widget har if-then-regler
   (implementation intentions) som får en tumme upp varje gång de funkat. Bäst regel hamnar överst och syns på widgeten.
   Utseende: mesh-gradient med filmkorn. Öppnas som helskärm med samma morph som Cashflow. */
const PBC=[['sky','#2F6FD0','#7CC8F7','#1F3FA8','#5FD0E0'],['seafoam','#138E80','#68E0C4','#0E5E78','#9BE3A6'],['sage','#3E8656','#A2D894','#25604E','#CFCB6E'],
  ['moss','#7A8636','#C6CF62','#4E6A30','#E0A955'],['sand','#CC7A2E','#F6C772','#B8452F','#F29A50'],['clay','#C8523A','#F49473','#9A2C48','#F4AE6A'],
  ['periwinkle','#5A52CC','#A5A4F6','#3A2DA4','#D184D6'],['dusk','#2E40BE','#7894F4','#1A1478','#C062A8'],['mist','#56708C','#A8BDD2','#36465E','#C8AFC0'],
  ['stone','#82685A','#C8AC92','#56423E','#D9A58E']];
const pbCol=c=>PBC.find(x=>x[0]===c)||PBC[0];
/* Varje widget får egna lägen på färgfläckarna (från id:t), så att ingen mesh ser likadan ut */
function pbPos(id){let h=7;for(const ch of String(id))h=(h*31+ch.charCodeAt(0))>>>0;const r=k=>(h>>>(k*3))%100;
  return `--p1:${8+r(0)%30}% ${6+r(1)%26}%;--p2:${68+r(2)%30}% ${22+r(3)%40}%;--p3:${18+r(4)%55}% ${88+r(5)%20}%`}
const pbVars=(c,id)=>{const x=pbCol(c);return `--m0:${x[1]};--m1:${x[2]};--m2:${x[3]};--m3:${x[4]};${pbPos(id)}`};
/* Ikoner (24-rutnät, linjer). Ligger i bakgrunden: grå, 20 %, ungefär lika stor som rutan, lite förskjuten */
const PBI={
  rocket:'<path d="M4.5 16.5c-1.5 1.26-2 5-2 5s3.74-.5 5-2c.71-.84.7-2.13-.09-2.91a2.18 2.18 0 0 0-2.91-.09z"/><path d="m12 15-3-3a22 22 0 0 1 2-3.95A12.88 12.88 0 0 1 22 2c0 2.72-.78 7.5-6 11a22.35 22.35 0 0 1-4 2z"/><path d="M9 12H4s.55-3.03 2-4c1.62-1.08 5 0 5 0"/><path d="M12 15v5s3.03-.55 4-2c1.08-1.62 0-5 0-5"/><circle cx="16.2" cy="7.8" r="1.7"/>',
  wave:'<path d="M2 6c.6.5 1.2 1 2.5 1C7 7 7 5 9.5 5c2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 12c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/><path d="M2 18c.6.5 1.2 1 2.5 1 2.5 0 2.5-2 5-2 2.6 0 2.4 2 5 2 2.5 0 2.5-2 5-2 1.3 0 1.9.5 2.5 1"/>',
  water:'<path d="M12 2.7 17.7 8.4a8 8 0 1 1-11.3 0z"/>',
  cloud:'<path d="M6.5 19A4 4 0 1 1 7 11.03A5 5 0 0 1 16.91 10.03A4.5 4.5 0 1 1 17.5 19Z"/>',
  guitar:'<path d="M8.04 11.53A5 5 0 1 0 12.47 15.96A3.3 3.3 0 1 0 8.04 11.53Z"/><circle cx="9.3" cy="14.7" r="1.3"/><path d="m5.6 17.1 1.8 1.8"/><path d="M10.2 13.8 18.6 5.4"/><path d="M18.1 4.9 19.6 3.4 20.9 4.7 19.4 6.2Z"/><path d="m19.6 3.4-.8-.8M20.9 4.7l.8.8"/>',
  bolt:'<path d="M4 14a1 1 0 0 1-.78-1.63l9.9-10.2a.5.5 0 0 1 .86.46l-1.92 6.02A1 1 0 0 0 13 10h7a1 1 0 0 1 .78 1.63l-9.9 10.2a.5.5 0 0 1-.86-.46l1.92-6.02A1 1 0 0 0 11 14z"/>',
  bulb:'<path d="M15 14c.2-1 .7-1.7 1.5-2.5 1-.9 1.5-2.2 1.5-3.5A6 6 0 0 0 6 8c0 1 .2 2.2 1.5 3.5.7.7 1.3 1.5 1.5 2.5"/><path d="M9 18h6"/><path d="M10 22h4"/>',
  target:'<g fill="currentColor" stroke="none" fill-rule="evenodd"><path d="M12 1.5a10.5 10.5 0 1 0 0 21.0a10.5 10.5 0 1 0 0 -21.0Zm0 2.1999999999999993a8.3 8.3 0 1 1 0 16.6a8.3 8.3 0 1 1 0 -16.6Z M12 5.9a6.1 6.1 0 1 0 0 12.2a6.1 6.1 0 1 0 0 -12.2Zm0 2.0999999999999996a4.0 4.0 0 1 1 0 8.0a4.0 4.0 0 1 1 0 -8.0Z"/><circle cx="12" cy="12" r="1.8"/></g>',
  moon:'<path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z"/>',
  crown:'<g transform="translate(0 1.9)"><path d="M11.562 3.266a.5.5 0 0 1 .876 0L15.39 8.87a1 1 0 0 0 1.516.294L21.183 5.5a.5.5 0 0 1 .798.519l-2.834 10.246a1 1 0 0 1-.956.734H5.81a1 1 0 0 1-.957-.734L2.02 6.02a.5.5 0 0 1 .798-.519l4.276 3.664a1 1 0 0 0 1.516-.294z"/></g>',
  heart:'<path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z"/>',
  flame:'<path d="M8.5 14.5A2.5 2.5 0 0 0 11 12c0-1.38-.5-2-1-3-1.072-2.143-.224-4.054 2-6 .5 2.5 2 4.9 4 6.5 2 1.6 3 3.5 3 5.5a7 7 0 1 1-14 0c0-1.153.433-2.294 1-3a2.5 2.5 0 0 0 2.5 2.5z"/>',
  mountain:'<path d="m8 3 4 8 5-5 5 15H2L8 3z"/>',
  leaf:'<path d="M11 20A7 7 0 0 1 9.8 6.1C15.5 5 17 4.48 19 2c1 2 2 4.18 2 8 0 5.5-4.78 10-10 10Z"/><path d="M2 21c0-3 1.85-5.36 5.08-6C9.5 14.52 12 13 13 12"/>',
  sun:'<circle cx="12" cy="12" r="4"/><path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/>',
  star:'<path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.5 1.3 6.6L12 17.2l-5.9 3.3 1.3-6.6L2.5 9.4l6.6-.8z"/>',
  dumbbell:'<path d="M14.4 14.4 9.6 9.6"/><path d="M18.66 21.49a2 2 0 1 1-2.83-2.83l-1.77 1.77a2 2 0 1 1-2.83-2.83l6.37-6.37a2 2 0 1 1 2.83 2.83l-1.77 1.77a2 2 0 1 1 2.83 2.83z"/><path d="m21.5 21.5-1.4-1.4"/><path d="M3.9 3.9 2.5 2.5"/><path d="M6.4 12.77a2 2 0 1 1-2.83-2.83l1.77-1.77a2 2 0 1 1-2.83-2.83l2.83-2.83a2 2 0 1 1 2.83 2.83l1.77-1.77a2 2 0 1 1 2.83 2.83z"/>',
  compass:'<circle cx="12" cy="12" r="10"/><path d="m16.24 7.76-1.804 5.411a2 2 0 0 1-1.265 1.265L7.76 16.24l1.804-5.411a2 2 0 0 1 1.265-1.265z"/>',
  book:'<path d="M12 7v14"/><path d="M3 18a1 1 0 0 1-1-1V4a1 1 0 0 1 1-1h5a4 4 0 0 1 4 4 4 4 0 0 1 4-4h5a1 1 0 0 1 1 1v13a1 1 0 0 1-1 1h-6a3 3 0 0 0-3 3 3 3 0 0 0-3-3z"/>',
  infinity:'<path d="M12 12c-2-2.67-4-4-6-4a4 4 0 1 0 0 8c2 0 4-1.33 6-4Zm0 0c2 2.67 4 4 6 4a4 4 0 0 0 0-8c-2 0-4 1.33-6 4Z"/>'};
const PBIDEF={wmot:'rocket',wcalm:'cloud',wen:'bolt',wcre:'bulb',wfoc:'target',wcla:'water',wwd:'moon',wcon:'crown'};
const pbIc=w=>PBI[w&&w.ic]?w.ic:(PBIDEF[w&&w.id]||'star');
const pbIcon=k=>`<svg class="pbic" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width=".85" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PBI[k]||PBI.star}</svg>`;
/* Namnen pressas inte ihop: alla rutor får samma textstorlek, vald så att det längsta namnet ryms. Helskärmen likadant fast större. */
const pbMC=document.createElement('canvas').getContext('2d'),pbMeas={};let pbFont='';
function pbTW(t){const k=(t||'').trim()||' ';if(pbMeas[k])return pbMeas[k];
  if(!pbFont)pbFont=getComputedStyle(document.documentElement).getPropertyValue('--disp').trim()||'system-ui,sans-serif';
  pbMC.font=`800 100px ${pbFont}`;return pbMeas[k]=Math.max(1,pbMC.measureText(k).width)}
const PBFS=34,PBFSB=52;
function pbFit(){
  const g=document.getElementById('pbg'),gut=parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--gut'))||16,pw=Math.min(innerWidth-2*gut,520),gw=(()=>{if(!g||!g.clientWidth)return pw;const c=getComputedStyle(g);return g.clientWidth-parseFloat(c.paddingLeft)-parseFloat(c.paddingRight)})(),tw=gw/2-8-36,bw=gw-48;
  const mx=Math.max(...PB.list.map(w=>pbTW(w.n)),pbTW($t('Motivation')))*1.02;
  const r=document.documentElement.style,fs=Math.min(PBFS,Math.floor(tw*100/mx));r.setProperty('--pbfs',fs+'px');
  pbMC.font=`800 100px ${pbFont}`;const fm=pbMC.measureText('Hg'),A=fm.fontBoundingBoxAscent||92,D=fm.fontBoundingBoxDescent||24;
  r.setProperty('--pbdes',(((100-A-D)/2+D)*fs/100).toFixed(2)+'px');r.setProperty('--pbfsb',Math.min(PBFSB,Math.floor(bw*100/mx))+'px');r.setProperty('--pbbig',gw+'px');
}
window.addEventListener('resize',()=>{if(PB){pbFit()}});
let PB=null,pbSaveT=null;
/* Förvalda widgets. r = regeln man börjar med: [id, om, då, namnet den får som habit]. x = fler färdiga regler (v3.18), man behåller dem som passar. */
const PB_DEF=[
  {id:'wmot',ic:'rocket',n:'Motivation',c:'sand',r:['rmot','losing drive','Write down 3 small wins from today','3 small wins'],
    x:[['rmot2','can’t get started','Do only the first 2 minutes','2-minute start'],['rmot3','the goal feels far away','Split it and do one small part today','One small part'],['rmot4','the task is boring','Save a podcast you love for only this task','Podcast for boring tasks']]},
  {id:'wcalm',ic:'cloud',n:'Calm',c:'sky',r:['rcalm','stressed','Physiological sigh for 5 min: double inhale through the nose, long exhale','Breathe 5 min'],
    x:[['rcalm2','angry','Say what you feel out loud, in one word','Name the feeling'],['rcalm3','worried','Write down the worry and what you will do about it','Write down worries'],['rcalm4','overwhelmed','Walk outside for 10 min, without your phone','10 min walk, no phone']]},
  {id:'wen',ic:'bolt',n:'Energy',c:'sage',r:['ren','no energy','Move for 20 min, even if you don’t feel like it','Move 20 min'],
    x:[['ren2','tired after lunch','Get 10 min of daylight','10 min daylight'],['ren3','sleepy in the afternoon','Nap for 20 min, alarm on, before 3 pm','20 min nap'],['ren4','foggy','Drink a glass of water and stand up for 5 min','Water and stand up']]},
  {id:'wcre',ic:'bulb',n:'Creativity',c:'periwinkle',r:['rcre','out of ideas','Go for a walk and brainstorm as you go','Idea walk'],
    x:[['rcre2','stuck on one idea','Write 10 bad ideas in 5 min','10 bad ideas'],['rcre3','nothing works','Leave it and do something easy for 15 min','15 min away from it'],['rcre4','staring at a blank page','Set one strict limit, then start','One strict limit']]},
  {id:'wfoc',ic:'target',n:'Focus',c:'moss',r:['rfoc','jumping between tasks','Put your phone in another room','Focus, no phone'],
    x:[['rfoc2','interrupted','Write where you stopped and the next step','Write the next step'],['rfoc3','the task is too big','Pick a part you can finish in 25 min','One 25 min part'],['rfoc4','opening new tabs','Close everything you don’t need right now','Close all tabs']]},
  {id:'wcla',ic:'water',n:'Clarity',c:'seafoam',r:['rcla','overthinking','Write down everything on your mind for 10 min','Write 10 min'],
    x:[['rcla2','facing a hard choice','Ask what you would tell a friend to do','Advise a friend'],['rcla3','too much to do','Pick the one thing that makes the rest easier','The one thing'],['rcla4','unsure why you do it','Write one sentence: why does this matter?','One sentence why']]},
  {id:'wwd',ic:'moon',n:'Wind down',c:'stone',r:['rwd','mind racing in bed','Write tomorrow’s to-do list, as specific as possible','Write tomorrow’s list'],
    x:[['rwd2','scrolling in bed','Charge your phone outside the bedroom','Phone outside the bedroom'],['rwd3','still wired','Take a warm shower 1–2 hours before bed','Warm evening shower'],['rwd4','lying awake','Get up, sit in dim light, go back when sleepy','Up when I can’t sleep']]},
  {id:'wcon',ic:'crown',n:'Confidence',c:'clay',r:['rcon','nervous before','Say out loud "I\'m excited" instead of trying to calm down','Say "I\'m excited"'],
    x:[['rcon2','doubting yourself','Write down 3 hard things you have done','3 hard things I did'],['rcon3','afraid to fail','Write the worst case and what you would do then','Write the worst case'],['rcon4','facing something new','Practise the first 30 seconds out loud','Practise the start']]}];
/* Verktygen: regeln görs direkt i rutan. breath = andning, focus = timer, tom = skriver till Tomorrow */
const PBT={rcalm:'breath',rfoc:'focus',rwd:'tom'};
const pbDefR=id=>{for(const d of PB_DEF)for(const r of [d.r,...d.x])if(r[0]===id)return r;return null};
const pbDefMk=([id,i,t])=>({id,i:$t(i),t:$t(t),u:0});
function pbFresh(){return{v:1,list:PB_DEF.map(({id,ic,n,c,r})=>({id,ic,n:$t(n),c,r:[pbDefMk(r)]}))}}
/* De förvalda boxarna och reglerna följer språket så länge man inte ändrat dem. Egen text rörs aldrig. */
function pbLang(){if(!PB||!Array.isArray(PB.list))return;
  const f=(v,en)=>v!==en&&v!==SV[en]?v:$t(en);
  for(const w of PB.list){const d=PB_DEF.find(x=>x.id===w.id);if(d)w.n=f(w.n,d.n);
    for(const r of w.r||[]){const x=pbDefR(r.id);if(x){r.i=f(r.i,x[1]);r.t=f(r.t,x[2])}}}}
function loadPB(o){if(o)PB=Object.assign(pbFresh(),o);pbLang();
  /* En fokustimer som startades innan appen stängdes. Äldre än sex timmar glöms den. */
  if(PB.run){if(Date.now()-PB.run.e>216e5||!pbW(PB.run.w)){PB.run=null;pbsave()}else pbTickOn()}
  /* Skill tree är ersatt av Playbook: den gamla datan slängs */
  try{localStorage.removeItem('lifedesigner:tree')}catch(e){}
}
async function flushPB(){
  if(!loaded||!PB||!storageOK)return;
  await store.set('pb',PB);
}
function pbsave(){clearTimeout(pbSaveT);pbSaveT=setTimeout(()=>{pbSaveT=null;saving=saving.then(flushPB)},500)}
onHide(()=>{if(pbSaveT){clearTimeout(pbSaveT);pbSaveT=null;flushPB()}});

(()=>{const st=document.createElement('style');st.textContent=`.pbgrain::after{background-image:url(data:image/png;base64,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)}`;document.head.appendChild(st)})();
/* ---------- rutnätet ---------- */
let pbMorphing=false,pbMorphT=0,pbOpen=null,pbEd=null,pbAdd=false,pbREd=null,pbPress=null,pbNoClick=0,pbPick=null,pbAsk=null;
const pbW=id=>PB.list.find(x=>x.id===id);
/* Det som har hjälpt oftast ligger överst: u = hjälpte, n = hjälpte inte */
const pbSc=r=>(r.u||0)-(r.n||0);
const pbSorted=w=>(w.r||[]).map((r,i)=>[r,i]).sort((a,b)=>pbSc(b[0])-pbSc(a[0])||a[1]-b[1]).map(x=>x[0]);
/* Färdiga regler man inte har behållit eller tagit bort (w.no) */
const pbIdeas=w=>{const d=PB_DEF.find(x=>x.id===w.id);return d?[d.r,...d.x].filter(x=>!(w.r||[]).some(r=>r.id===x[0])&&!(w.no||[]).includes(x[0])).map(pbDefMk):[]};
const pbAll=w=>[...pbSorted(w),...pbIdeas(w)];
/* Lägena i rutan står alltid i samma ordning, så att de aldrig byter plats när en regel hjälpt: de färdiga först, sedan de egna */
const pbChips=w=>{const d=PB_DEF.find(x=>x.id===w.id),o=d?[d.r,...d.x].map(x=>x[0]):[],at=r=>{const i=o.indexOf(r.id);return i<0?99:i};return [...(w.r||[]),...pbIdeas(w)].map((r,i)=>[r,i]).sort((a,b)=>at(a[0])-at(b[0])||a[1]-b[1]).map(x=>x[0])};
const pbShort=(t,n=32)=>t.length>n?t.slice(0,n).replace(/\s+\S*$/,'')+'…':t;
const pbMain=w=>{const a=pbAll(w);return a.find(r=>r.id===pbPick)||a[0]||null};
function pbKeep(w,id){let r=(w.r||[]).find(x=>x.id===id);if(!r){r=pbIdeas(w).find(x=>x.id===id);if(!r)return null;(w.r=w.r||[]).push(r);pbsave()}return r}
function pbTile(w){
  if(pbEd&&pbEd.id===w.id)return pbBig(w,pbEdHtml());
  if(pbOpen===w.id)return pbBig(w,pbOpenHtml(w));
  /* Stängd widget = bara titeln, som en app-ikon. Reglerna syns när den öppnas. */
  return `<div class="pbw pbgl" data-wid="${w.id}" style="${pbVars(w.c,w.id)}" role="button" tabindex="0" aria-label="${esc(w.n)}">${pbIcon(pbIc(w))}<b class="pbn"><span>${esc(w.n)}</span></b>${PB.run&&PB.run.w===w.id?`<em class="pbtl" data-pbt>${pbLeft()}</em>`:''}</div>`;
}
/* Öppen widget = en stor Apple-widget (hela bredden, minst kvadratisk) där den stod. Rutorna runt skjuts undan. */
function pbBig(w,inner){const e=pbEd&&pbEd.id===w.id?pbEd:w;
  return `<div class="pbw pbgl big${pbEd&&pbEd.id===w.id?' ed':''}" data-wid="${w.id}" style="${pbVars(e.c,w.id)}"><div class="pbin">${inner}</div></div>`}
/* Ny regel och ändra regel är samma ruta: när det händer, och vad man gör då */
const pbFmH=r=>`<div class="pbfm ${r?'ed':'pbnew'}"${r?` data-rid="${r.id}"`:''}><label><span>${$t('If')}</span><input class="pbii" maxlength="80" autocomplete="off" placeholder="${$t('unmotivated')}" value="${r?esc(r.i||''):''}" enterkeyhint="next"></label>
    <label><span>${$t('Then')}</span><input class="pbti" maxlength="160" autocomplete="off" placeholder="${$t('Give it 5 minutes, then choose whether to keep going')}" value="${r?esc(r.t):''}" enterkeyhint="done"></label>
    <div class="pbea">${r?`<button class="pbrd" data-pbx="delr">${$t('Delete')}</button>`:''}<button class="pbok" data-pbx="okr">${$t('Done')}</button></div></div>`;
/* Hur ofta regeln har hjälpt: en prick per gång (fylld = hjälpte), siffror när det blir många */
function pbStat(r){const u=r.u||0,n=r.n||0,t=u+n;if(!t)return '';
  return `<div class="pbst">${t<=10?`<span class="pbds" aria-hidden="true">${'<i class="on"></i>'.repeat(u)}${'<i></i>'.repeat(n)}</span>`:''}<span>${$t('Helped {0} of {1}',u,t)}</span></div>`}
const pbHab=r=>r.hid&&PR&&PR.list.some(p=>p.id===r.hid);
const pbGoTxt=r=>{const k=PBT[r.id];return k==='tom'?$t('Write it now'):k==='focus'?$t('Start 25 min'):k?$t('Start'):$t('I did it')};
/* En sak att göra: det man ska göra stort, en knapp */
const pbMainHtml=r=>`<div class="pbm" data-rid="${r.id}"><p${r.t.length>58?' class="ln"':''}>${esc(r.t)}</p>${pbStat(r)}</div>
    <div class="pbacts"><button class="pbgo" data-pbx="go">${pbGoTxt(r)}</button></div>
    <div class="pbsec"><button data-pbx="habit">${pbHab(r)?ico('check',16)+$t('In Habits'):$t('Make it a habit')}</button><button data-pbx="edr">${$t('Edit')}</button><button class="pbplus" data-pbx="add" aria-label="${$t('New rule')}">${ico('plus',20)}</button></div>`;
function pbAskHtml(r){return `<div class="pbask" data-rid="${r.id}"><small>${esc(r.t)}</small><p>${$t('Did it help?')}</p><div class="pbacts"><button class="pbgo" data-pbx="yes">${$t('Yes')}</button><button class="pbhb" data-pbx="nope">${$t('Not really')}</button></div></div>`}
const pbName=w=>`<b class="pbn pbbn" data-pbx="close"><span>${esc(w.n)}</span></b>`;
function pbOpenHtml(w){
  const run=pbRunOf(w),ask=pbAsk&&pbAll(w).find(r=>r.id===pbAsk);
  if(run)return pbName(w)+pbToolHtml(run);
  if(ask)return pbName(w)+pbAskHtml(ask);
  /* Lägena överst (v3.19): man väljer hur det är, så byts det man ska göra under */
  const m=pbAdd?null:pbMain(w),ed=m&&pbREd===m.id;
  return `${pbName(w)}<div class="pbch">${pbChips(w).map(r=>`<button data-pbx="pick" data-rid="${r.id}" aria-pressed="${!!m&&m.id===r.id}">${esc(pbShort(r.i||r.t))}</button>`).join('')}</div>${pbAdd?pbFmH():ed?pbFmH(m):m?pbMainHtml(m):`<div class="pbacts"><button class="pbgo pbplus" data-pbx="add">${$t('New rule')}</button></div>`}`;
}
function pbEdHtml(){const e=pbEd;
  return `<b class="pbn pbbn" id="pbvn"><span>${esc(e.n||$t('New widget'))}</span></b>
    <input class="pbnm" maxlength="28" autocomplete="off" placeholder="${$t('Name')}" value="${esc(e.n)}" enterkeyhint="done">
    <div class="pbis">${Object.keys(PBI).map(k=>`<button data-pbi="${k}" class="${e.ic===k?'on':''}" aria-label="${$t('Icon {0}',$t(k))}" aria-pressed="${e.ic===k}"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">${PBI[k]}</svg></button>`).join('')}</div>
    <div class="acts"><button class="btn" data-pbx="no">${$t('Cancel')}</button><button class="btn fill" data-pbx="ok">${e.isNew?$t('Add'):$t('Save')}</button></div>
    ${e.isNew?'':'<button class="pbwdel" data-pbx="delw">'+$t('Delete widget')+'</button>'}`;
}
/* Visningsordning: står den öppna widgeten till höger flyttas den till radens början, så att den växer där den står
   och grannen skjuts ned i stället för att lämna ett hål. */
function pbOrder(){const l=PB.list.slice();if(pbEd&&pbEd.isNew)l.push({id:pbEd.id,n:pbEd.n,c:pbEd.c,ic:pbEd.ic,r:[]});
  const id=pbEd?pbEd.id:pbOpen,i=l.findIndex(x=>x.id===id);if(i>0&&i%2===1){const t=l[i];l[i]=l[i-1];l[i-1]=t}return l}
function renderPb(){
  const el=document.getElementById('pb');if(!el||!PB)return;
  let g=document.getElementById('pbg');
  if(!g||!el.contains(g)){el.innerHTML=`<div class="pbwrap"><section id="pbnow"></section><div class="today-h tc3 pbhd"><span></span><div class="h2">${$t('What do you need?')}</div><button class="padd pbgl" data-pba="add" aria-label="${$t('New widget')}">${ico('plus')}</button></div><div class="pbg" id="pbg"></div><section id="pbwk"></section></div>`;g=document.getElementById('pbg')}
  const old=new Map([...g.children].map(c=>[c.dataset.wid,c])),tmp=document.createElement('div');
  pbOrder().forEach((w,i)=>{const h=pbTile(w);let c=old.get(w.id);
    if(!c||c._h!==h){tmp.innerHTML=h;const n=tmp.firstElementChild;n._h=h;if(c)c.replaceWith(n);c=n}
    old.delete(w.id);if(g.children[i]!==c)g.insertBefore(c,g.children[i]||null)});
  old.forEach(c=>c.remove());
  g.classList.toggle('hasbig',!!(pbOpen||pbEd));
  pbFit();pbSides();
}
/* Det som passar just nu (v3.19): pågående fokustimer, annars samma förslag som på Edge, annars efter klockan.
   I rutan väljs regeln som hjälpt oftast. */
function pbNow(){
  if(PB.run){const w=pbW(PB.run.w),r=w&&pbAll(w).find(x=>x.id===PB.run.id);if(r)return{w,r,run:1}}
  const k=nuKey();if(k)return{w:pbW(NU[k].w),r:pbAll(pbW(NU[k].w)).find(r=>r.id===NU[k].r)};
  const h=new Date().getHours(),id=h>=20||h<4?'wwd':h<12?'wfoc':h<16?'wen':'wmot';
  for(const w of [pbW(id),...PB.list]){const r=w&&pbAll(w)[0];if(r)return{w,r}}
  return null}
/* Raden om vad som hjälper: alla rutor ihop, det som hjälpt oftast överst */
const pbBest=()=>PB.list.flatMap(w=>(w.r||[]).filter(r=>r.u).map(r=>({w,r}))).sort((a,b)=>pbSc(b.r)-pbSc(a.r)||b.r.u-a.r.u).slice(0,5);
function pbSides(){
  const a=document.getElementById('pbnow'),b=document.getElementById('pbwk'),n=pbNow(),l=pbBest();if(!a||!b)return;
  const set=(e,h)=>{if(e._h!==h){e._h=h;e.innerHTML=h}};
  set(a,n?`<div class="h2">${$t('Right now')}</div><div class="pbnc pbgl" style="${pbVars(n.w.c,n.w.id)}" data-pba="now" data-wid="${n.w.id}" data-rid="${n.r.id}"><p>${esc(n.r.t)}</p><button class="pbgo" data-pba="${n.run?'now':'nowgo'}"${n.run?' data-pbtx':''}>${n.run?pbLeft():pbGoTxt(n.r)}</button></div>`:'');
  set(b,l.length?`<div class="h2">${$t('What works for you')}</div><div class="pbwl">${l.map(({w,r})=>`<button data-pba="now" data-wid="${w.id}" data-rid="${r.id}"><span class="nui pbgl" style="${pbVars(w.c,w.id)}">${pbIcon(pbIc(w))}</span><span class="nut"><b>${esc(r.t)}</b>${pbStat(r)}</span></button>`).join('')}</div>`:'');
}
/* Öppna rutan på en viss regel, och starta den direkt om man bett om det */
function pbShow(wid,rid,go){
  if(pbEd||!pbW(wid))return;const run=()=>{if(go&&pbOpen===wid&&!pbAsk&&!pbRunOf(pbW(wid)))pbGo()};
  if(pbOpen===wid){pbSwap(()=>{pbPick=rid;pbAsk=null;pbAdd=false;pbREd=null});pbIntoView(wid);run();return}
  pbOpenW(wid);if(!pbAsk){pbPick=rid;pbRefresh()}if(go)setTimeout(run,RM()?0:PBD+40)}
const pbV=()=>document.querySelector('#pbg .pbw.big');
function pbRefresh(){const o=pbV();if(!o)return;const w=pbOpen&&pbW(pbOpen);if(!w&&!pbEd)return;const i=o.querySelector('.pbin');if(i)i.innerHTML=pbEd?pbEdHtml():pbOpenHtml(w)}
const PBEZ='cubic-bezier(.32,.72,0,1)',PBR=39,PBD=620;
const PBPOP=[{transform:'scale(.3)',opacity:0,easing:'cubic-bezier(.23,1,.32,1)'},{transform:'scale(1.12)',opacity:1,offset:.38,easing:'cubic-bezier(.65,0,.35,1)'},{transform:'none',opacity:1}];
/* Namnet glider mellan liten och stor widget och växer proportionerligt på vägen */
const pbHost=()=>{const pb=document.getElementById('pb'),r=pb.getBoundingClientRect();let h=pb.querySelector(':scope>.pblay');if(!h){h=document.createElement('div');h.className='pblay';pb.appendChild(h)}return{h,x:r.left,y:r.top}};
function pbNameFly(a,b,txt,fs,dur){
  const H=pbHost(),f=document.createElement('div');f.className='pbnfly';f.textContent=txt;f.style.fontSize=fs;H.h.appendChild(f);
  const k=b.width/a.width,T=(r,sc)=>`translate3d(${r.left-H.x}px,${r.top-H.y}px,0) scale(${sc})`;
  f.style.transform=T(a,1);f.animate([{transform:T(a,1)},{transform:T(b,k)}],{duration:dur,easing:PBEZ,fill:'forwards'}).onfinish=()=>f.remove();return f;
}
/* Morph i rutnätet (FLIP): mut() ändrar läget, sedan glider alla rutor från gamla till nya platser.
   Den som öppnas växer ut (klipps upp från sin gamla storlek), den som stängs krymper som en kopia ovanpå. */
let pbHgtR=0;
const pbEase=(x1,y1,x2,y2)=>t=>{let a=t;for(let i=0;i<8;i++){const x=3*(1-a)*(1-a)*a*x1+3*(1-a)*a*a*x2+a*a*a-t,dx=3*(1-a)*(1-a)*x1+6*(1-a)*a*(x2-x1)+3*a*a*(1-x2);if(Math.abs(dx)<1e-6)break;a-=x/dx;a=Math.min(1,Math.max(0,a))}return 3*(1-a)*(1-a)*a*y1+3*(1-a)*a*a*y2+a*a*a};
/* Glaskanten under morphen (v3.21). Rutan växer med clip-path, och då skulle högerkanten och nederkanten saknas hela vägen.
   Därför ritas kanten i fyra hörnbitar som följer med det synliga måttet: a och b är [bredd, höjd] före och efter. Bara transform och clip-path. */
function pbEdge(e,W,H,a,b,dur){
  const s=document.createElement('div');s.className='pbeg';e.classList.add('pbmo');
  [[0,0],[1,0],[0,1],[1,1]].forEach(([r,d])=>{const i=document.createElement('i');i.className='pbgl';
    const K=([w,h])=>{const x=(W-w/2).toFixed(2)+'px',y=(H-h/2).toFixed(2)+'px';return{transform:`translate3d(${r?w-W:0}px,${d?h-H:0}px,0)`,clipPath:`inset(${d?y:0} ${r?0:x} ${d?0:y} ${r?x:0})`}};
    s.appendChild(i);i.animate([K(a),K(b)],{duration:dur,easing:PBEZ,fill:'forwards'})});
  e.appendChild(s);setTimeout(()=>{s.remove();e.classList.remove('pbmo')},dur)}
function pbMorph(mut,o={}){
  const g=document.getElementById('pbg');
  if(!g||RM()||o.fast||!g.animate){mut();renderPb();return}
  const F=new Map();g.querySelectorAll('.pbw').forEach(e=>F.set(e.dataset.wid,e.getBoundingClientRect()));
  const wk=document.getElementById('pbwk'),wkT=wk&&wk.getBoundingClientRect().top;
  const nameOf=e=>e&&e.querySelector('.pbn span');
  let ghost=null,gr=null,gName=null;
  if(o.shrink){const e=g.querySelector(`.pbw[data-wid="${o.shrink}"]`);if(e){gr=e.getBoundingClientRect();const ns=nameOf(e);if(ns)gName={r:ns.getBoundingClientRect(),fs:getComputedStyle(ns).fontSize,t:ns.textContent};
    const H=pbHost();ghost=e.cloneNode(true);ghost.classList.add('pbghost');ghost.removeAttribute('data-wid');
    Object.assign(ghost.style,{position:'absolute',left:(gr.left-H.x)+'px',top:(gr.top-H.y)+'px',width:gr.width+'px',height:gr.height+'px',margin:'0',zIndex:'30'});
    const ins=e.querySelectorAll('input');ghost.querySelectorAll('input').forEach((x,i)=>{x.value=ins[i]?ins[i].value:''});H.h.appendChild(ghost)}}
  let txtG=null;if(o.grow){const e=g.querySelector(`.pbw[data-wid="${o.grow}"]:not(.big)`);if(e){const r=e.getBoundingClientRect(),H=pbHost();txtG=e.cloneNode(true);txtG.className='pbw pbtxtg';txtG.removeAttribute('data-wid');txtG.removeAttribute('style');
    Object.assign(txtG.style,{left:(r.left-H.x)+'px',top:(r.top-H.y)+'px',width:r.width+'px',height:r.height+'px'});H.h.appendChild(txtG)}}
  pbMorphing=true;clearTimeout(pbMorphT);pbMorphT=setTimeout(()=>{pbMorphing=false},PBD+60);
  pbSprReset();
  /* Sidan får inte krympa på en gång (då hoppar scrollen när en ruta långt ner stängs). Höjden hålls och krymper i takt med morphen. */
  const pg=document.getElementById('pb');cancelAnimationFrame(pbHgtR);const h0=pg.offsetHeight,gh0=g.offsetHeight;pg.style.minHeight=h0+'px';
  mut();renderPb();
  /* Glaset är genomskinligt. Rutorna får en mörk botten medan de glider över varandra, annars syns texten under. */
  {const G=document.getElementById('pbg');G.classList.add('pbmv');setTimeout(()=>G.classList.remove('pbmv'),PBD-60)}
  if(txtG){const x=txtG;x.animate([{opacity:1},{opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'}).onfinish=()=>x.remove()}
  const g2=document.getElementById('pbg'),h1=Math.max(0,h0-(gh0-g2.offsetHeight));
  if(h1<h0-.5){const t0=performance.now(),E=pbEase(.32,.72,0,1),f=now=>{const u=Math.min(1,(now-t0)/PBD);pg.style.minHeight=(h0+(h1-h0)*E(u)).toFixed(1)+'px';if(u<1)pbHgtR=requestAnimationFrame(f);else pg.style.minHeight=''};pbHgtR=requestAnimationFrame(f)}
  else pg.style.minHeight='';
  if(wk){const d=wkT-wk.getBoundingClientRect().top;if(Math.abs(d)>.5)wk.animate([{transform:`translate3d(0,${d}px,0)`},{transform:'none'}],{duration:PBD,easing:PBEZ})}
  g2.querySelectorAll('.pbw').forEach(e=>{
    const id=e.dataset.wid,f=F.get(id),l=e.getBoundingClientRect();
    if(id===o.grow){
      const tn=nameOf(e),tnr=tn&&tn.getBoundingClientRect();
      if(f)e.animate([{transform:`translate3d(${f.left-l.left}px,${f.top-l.top}px,0)`,clipPath:`inset(0 ${Math.max(0,l.width-f.width)}px ${Math.max(0,l.height-f.height)}px 0 round ${PBR}px)`},
        {transform:'none',clipPath:`inset(0 0 0 0 round ${PBR}px)`}],{duration:PBD,easing:PBEZ}),pbEdge(e,l.width,l.height,[Math.min(f.width,l.width),Math.min(f.height,l.height)],[l.width,l.height],PBD);
      else e.animate([{transform:'scale(.92)',opacity:0},{transform:'none',opacity:1}],{duration:480,easing:PBEZ});
      [...e.querySelectorAll('.pbin>*')].forEach((c,k)=>{
        c.animate([{opacity:0,transform:'translate3d(0,14px,0)'},{opacity:1,transform:'none'}],{duration:420,delay:(o.edit?170:140)+k*(o.edit?90:45),easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'})});
      if(o.edit)e.querySelectorAll('.pbis button').forEach((b,i)=>b.animate(PBPOP,{duration:700,delay:320+(i%6)*40+Math.floor(i/6)*50,easing:'linear',fill:'backwards'}));
      return}
    if(id===o.shrink&&ghost){const gh=ghost;ghost=null;
      gh.animate([{transform:'none',clipPath:`inset(0 0 0 0 round ${PBR}px)`},
        {transform:`translate3d(${l.left-gr.left}px,${l.top-gr.top}px,0)`,clipPath:`inset(0 ${Math.max(0,gr.width-l.width)}px ${Math.max(0,gr.height-l.height)}px 0 round ${PBR}px)`}],{duration:PBD-80,easing:PBEZ,fill:'forwards'});
      pbEdge(gh,gr.width,gr.height,[gr.width,gr.height],[Math.min(gr.width,l.width),Math.min(gr.height,l.height)],PBD-80);
      const gi=gh.querySelector('.pbin');if(gi)gi.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'});
      gh.animate([{opacity:1},{opacity:1,offset:.75},{opacity:0}],{duration:PBD-80,fill:'forwards'}).onfinish=()=>gh.remove();
      e.animate([{opacity:0},{opacity:0,offset:.5},{opacity:1}],{duration:PBD-80,easing:'ease-out'});
      return}
    if(!f){e.animate([{transform:'scale(.92)',opacity:0},{transform:'none',opacity:1}],{duration:420,easing:PBEZ});return}
    const dx=f.left-l.left,dy=f.top-l.top;
    if(Math.abs(dx)>.5||Math.abs(dy)>.5)e.animate([{transform:`translate3d(${dx}px,${dy}px,0)`},{transform:'none'}],{duration:PBD,easing:PBEZ});
  });
  if(ghost){const gh=ghost;gh.animate([{transform:'none',opacity:1},{transform:'scale(.9)',opacity:0}],{duration:260,easing:'ease-in',fill:'forwards'}).onfinish=()=>gh.remove()}
  if(o.grow)setTimeout(()=>pbIntoView(o.grow),80);
}
function pbIntoView(id){
  const e=document.querySelector(`#pbg .pbw[data-wid="${id}"]`);if(!e)return;
  const r=e.getBoundingClientRect(),pg=document.querySelector('.pager'),top=(pg?pg.getBoundingClientRect().bottom:0)+12;
  if(r.top<top||r.bottom>innerHeight-24){const d=r.height>innerHeight-top-24?r.top-top:r.bottom-(innerHeight-24);scrollTo({top:Math.max(0,scrollY+(r.top<top?r.top-top:d)),behavior:RM()?'auto':'smooth'})}
}
function pbOpenW(id){if(pbOpen===id||pbEd)return;const old=pbOpen;pbRunStop();
  if(old){if(document.querySelector('#pbg .pbnew'))pbAddCommit(true);if(document.querySelector('#pbg .pbfm.ed'))pbRuleCommit(true);
    const a=document.activeElement;if(a&&a.blur&&a.closest&&a.closest('#pb'))a.blur()}
  vib(6);const over=PB.run&&PB.run.w===id&&Date.now()>=PB.run.e;
  pbMorph(()=>{pbOpen=id;pbAdd=false;pbREd=null;pbAsk=null;pbPick=null;if(over){pbAsk=pbPick=PB.run.id;PB.run=null;pbsave()}},{grow:id,shrink:old||null})}
/* Andningen och listan avbryts när rutan stängs. Det man hunnit skriva sparas. */
function pbRunStop(){if(!pbRun)return;const i=document.querySelector('#pbg .pbti2');if(i)pbTomAdd(i);pbRun=null;pbAwake(false)}
function pbClose(fast){
  if(!pbOpen)return;const id=pbOpen;pbRunStop();
  if(document.querySelector('#pbg .pbnew'))pbAddCommit(true);
  if(document.querySelector('#pbg .pbfm.ed'))pbRuleCommit(true);
  const a=document.activeElement;if(a&&a.blur&&a.closest&&a.closest('#pb'))a.blur();
  pbMorph(()=>{pbOpen=null;pbAdd=false;pbREd=null;pbAsk=null;pbPick=null},{shrink:id,fast});
}

/* ---------- regler: tryck på ett läge = visa vad man gör, Edit eller håll in texten = ändra ---------- */
/* Byter innehåll i den öppna widgeten. Rutan får växa men krymper inte förrän den stängs, och rutorna under glider på plats. */
function pbSwap(mut){
  const o=pbV();if(!o){mut();return}
  const all=[...document.querySelectorAll('#pbg .pbw,#pbwk')].filter(e=>e!==o),y0=all.map(e=>e.getBoundingClientRect().top),h0=o.offsetHeight;
  mut();pbRefresh();pbSides();o.style.minHeight=h0+'px';if(RM()||!o.animate)return;
  const h1=o.offsetHeight;
  if(h1>h0+1){o.animate([{clipPath:`inset(0 0 ${h1-h0}px 0 round ${PBR}px)`},{clipPath:`inset(0 0 0 0 round ${PBR}px)`}],{duration:420,easing:PBEZ});{const W=o.offsetWidth;pbEdge(o,W,h1,[W,h0],[W,h1],420)}
    all.forEach((e,i)=>{const d=y0[i]-e.getBoundingClientRect().top;if(Math.abs(d)>.5)e.animate([{transform:`translate3d(0,${d}px,0)`},{transform:'none'}],{duration:420,easing:PBEZ})})}
  [...o.querySelectorAll('.pbin>*:not(.pbbn):not(.pbch)')].forEach((c,k)=>c.animate([{opacity:0,transform:'translate3d(0,10px,0)'},{opacity:1,transform:'none'}],{duration:340,delay:Math.min(k,4)*40,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'}));
}
function pbPickR(id){const m=pbMain(pbW(pbOpen));if(!pbAdd&&!pbREd&&m&&m.id===id)return;vib(6);if(pbAdd)pbAddCommit(true);if(pbREd)pbRuleCommit(true);pbSwap(()=>{pbPick=id;pbAsk=null});pbIntoView(pbOpen)}
/* Gör det nu: verktyget om regeln har ett, annars direkt till frågan om det hjälpte */
function pbGo(){const w=pbW(pbOpen),r=w&&pbMain(w);if(!r)return;const k=PBT[r.id];vib(10);
  pbSwap(()=>{pbPick=r.id;
    if(!k){pbAsk=r.id;return}
    if(k==='focus'){const n=Date.now();PB.run={id:r.id,w:w.id,s:n,e:n+25*60000};pbsave()}
    else pbRun={id:r.id,w:w.id,k,s:Date.now(),e:Date.now()+300000};
    pbTickOn();if(k==='breath')pbAwake(true)});
  pbIntoView(pbOpen);
  if(k==='tom')setTimeout(()=>{const i=document.querySelector('#pbg .pbti2');if(i)try{i.focus({preventScroll:true})}catch(e){}},60)}
/* Klar med verktyget: fråga om det hjälpte */
function pbToolEnd(){const w=pbW(pbOpen),run=w&&pbRunOf(w);if(!run)return;const i=document.querySelector('#pbg .pbti2');if(i&&i.value.trim())pbTomAdd(i);
  const a=document.activeElement;if(a&&a.blur&&a.closest&&a.closest('#pb'))a.blur();
  pbSwap(()=>{if(run===PB.run){PB.run=null;pbsave()}pbRun=null;pbAwake(false);pbAsk=run.id;pbPick=run.id});pbIntoView(pbOpen)}
function pbAnswer(yes){const w=pbW(pbOpen),id=pbAsk;if(!w||!id)return;
  const r=pbKeep(w,id);if(!r)return;
  if(yes)r.u=(r.u||0)+1;else r.n=(r.n||0)+1;r.d=today();if(pbHab(r)){const p=PR.list.find(x=>x.id===r.hid);if(p&&!isChk(p,today()))setChk(p,today(),true)}
  /* En färdig regel får två chanser (v3.19, Bullens beslut): hjälper den inte då heller tas den bort. Egna regler tas aldrig bort. */
  if(!yes&&pbSc(r)<=-2&&pbDefR(id)&&!pbHab(r)){w.r=w.r.filter(x=>x!==r);(w.no=w.no||[]).push(id)}
  pbsave();vib(yes?[10,30,14]:6);
  const nx=yes?null:pbAll(w).find(x=>x.id!==id);
  pbSwap(()=>{pbAsk=null;pbPick=yes?id:nx?nx.id:null});
  if(yes){const d=document.querySelector('#pbg .pbw.big .pbst');if(d)sparks(d,['#F5F4F7','#10D95B',getComputedStyle(pbV()||document.body).getPropertyValue('--m1')],12)}
  else if(nx)gToast($t('Try this one instead'))}
/* Regel → habit: en daglig habit med ett kort namn. Gör man regeln här bockas habiten av. */
function pbToHabit(){const w=pbW(pbOpen),m=w&&pbMain(w);if(!m)return;
  if(pbHab(m)){goPage(1);return}
  const r=pbKeep(w,m.id),d=pbDefR(r.id),same=d&&(r.t===d[2]||r.t===SV[d[2]]);let t=same?$t(d[3]):r.t.split(/[:;.(]/)[0].trim();
  if(t.length>32)t=t.slice(0,32).replace(/\s+\S*$/,'')+'…';
  const p={id:'p'+newId(),t,kind:'main',freq:'d',per:4,gym:false,c:prNextCol(null),start:today()};
  PR.list.push(p);r.hid=p.id;if(r.d===today())setChk(p,today(),true);ui.hbDirty=true;prsave();pbsave();vib(10);pbPick=r.id;pbRefresh();
  showUndo($t('Added to Habits: {0}',t),()=>{const i=PR.list.indexOf(p);if(i>-1)PR.list.splice(i,1);delete r.hid;ui.hbDirty=true;prsave();pbsave();if(pbOpen===w.id)pbRefresh()})}

/* ---------- verktygen (v3.18) ----------
   Andningen och listan finns bara medan rutan är öppen (pbRun). Fokustimern sparas med sin sluttid (PB.run),
   så att den stämmer även om telefonen varit låst eller appen stängd. */
let pbRun=null,pbTk=0,pbWL=null;
const pbRunOf=w=>pbRun&&pbRun.w===w.id?pbRun:PB.run&&PB.run.w===w.id?PB.run:null;
const pbMS=ms=>{const s=Math.max(0,Math.ceil(ms/1000));return Math.floor(s/60)+':'+String(s%60).padStart(2,'0')};
const pbLeft=()=>PB.run?(PB.run.e>Date.now()?pbMS(PB.run.e-Date.now()):$t('Time’s up')):'';
async function pbAwake(on){try{if(on&&navigator.wakeLock)pbWL=await navigator.wakeLock.request('screen');else if(!on&&pbWL){const l=pbWL;pbWL=null;await l.release()}}catch(e){}}
const PBC2=2*Math.PI*92;
/* Fysiologisk suck, 10 s per andetag: in genom näsan, lite till, lång utandning */
const pbBrW=ms=>{const t=(ms%10000)/1000;return t<2.4?$t('In through the nose'):t<3.6?$t('A little more'):$t('Slowly out')};
function pbToolHtml(run){const k=run===PB.run?'focus':run.k,done=k==='tom'?$t('Done'):$t('I’m done');
  let h='';
  if(k==='breath')h=`<div class="pbtb"><div class="pbbr" style="--bd:${-((Date.now()-run.s)%10000)}ms"><i></i><i></i></div><p class="pbtw2" data-pbw aria-live="off">${pbBrW(Date.now()-run.s)}</p><span class="pbtl2" data-pbt>${pbMS(run.e-Date.now())}</span></div>`;
  if(k==='focus'){const f=clampV((run.e-Date.now())/(run.e-run.s),0,1);
    h=`<div class="pbtb"><div class="pbfr"><svg viewBox="0 0 200 200" aria-hidden="true"><circle cx="100" cy="100" r="92"/><circle class="p" cx="100" cy="100" r="92" stroke-dasharray="${PBC2.toFixed(1)}" stroke-dashoffset="${(PBC2*(1-f)).toFixed(1)}"/></svg><b data-pbt>${pbMS(run.e-Date.now())}</b></div>
      <div class="pbpm"><button data-pbx="m5" aria-label="${$t('5 minutes less')}">−5</button><span>min</span><button data-pbx="p5" aria-label="${$t('5 minutes more')}">+5</button></div></div>`}
  if(k==='tom')h=`<div class="pbtm">${(S.tom||[]).map(x=>`<div class="pbti3"><span>${esc(x.t)}</span><button data-pbx="tomx" data-id="${x.id}" aria-label="${$t('Remove')}">${ico('x',16)}</button></div>`).join('')}
    <div class="pbtw"><input class="pbti2" maxlength="160" autocomplete="off" aria-label="${$t('What needs doing tomorrow?')}" placeholder="${$t('Tomorrow I will…')}" enterkeyhint="next"><button class="pbkp" data-pbx="tomadd" aria-label="${$t('Add')}">${ico('plus',18)}</button></div></div>`;
  return h+`<div class="pbacts"><button class="pbgo" data-pbx="end">${done}</button></div>`}
function pbTickOn(){if(!pbTk)pbTk=setInterval(pbTick,250)}
function pbTick(){
  const n=Date.now(),w=pbOpen&&pbW(pbOpen),run=w&&pbRunOf(w);
  if(!pbRun&&!PB.run){clearInterval(pbTk);pbTk=0;return}
  /* Tiden är slut: frågan kommer direkt om rutan är öppen, annars nästa gång man öppnar den */
  if(run&&run.k!=='tom'&&n>=run.e){vib([12,40,18]);pbToolEnd();return}
  if(PB.run&&!PB.run.d&&n>=PB.run.e){PB.run.d=1;pbsave();if(n-PB.run.e<60000)gToast($t('Time’s up. Take a short break.'))}
  const set=(el,t)=>{if(el&&el.textContent!==t)el.textContent=t};
  if(PB.run)document.querySelectorAll('#pbg .pbtl,#pbnow [data-pbtx]').forEach(e=>set(e,pbLeft()));
  if(!run||run.k==='tom')return;const o=pbV();if(!o)return;
  set(o.querySelector('[data-pbt]'),pbMS(run.e-n));
  if(run.k==='breath'){const e=o.querySelector('[data-pbw]'),t=pbBrW(n-run.s);if(e&&e.textContent!==t){e.textContent=t;vib(4);if(!RM())e.animate([{opacity:0},{opacity:1}],{duration:300})}}
  else{const c=o.querySelector('.pbfr .p');if(c)c.style.strokeDashoffset=(PBC2*(1-clampV((run.e-n)/(run.e-run.s),0,1))).toFixed(1)}
}
function pbFocMin(d){const r=PB.run;if(!r)return;const n=Date.now(),e=r.e+d*60000;if(e-n<60000||e-n>120*60000)return;r.e=e;r.s=Math.min(r.s,n);if(r.e-r.s<e-n)r.s=n;pbsave();vib(5);pbTick()}
function pbTomAdd(i){const v=i.value.trim();if(!v)return false;S.tom=[...(S.tom||[]),{id:newId(),t:v,d:addDays(today(),1)}];save();ui.hbDirty=true;vib(8);i.value='';return true}
function pbTomDraw(foc){pbSwapQ();if(foc){const i=document.querySelector('#pbg .pbti2');if(i)try{i.focus({preventScroll:true})}catch(e){}}}
/* Listan ritas om utan att fältet byts ut, annars stängs tangentbordet mellan raderna */
function pbSwapQ(){const o=pbV(),m=o&&o.querySelector('.pbtm');if(!m)return;const tmp=document.createElement('div');tmp.innerHTML=pbToolHtml(pbRun);
  const f=m.querySelector('.pbtw'),had=new Set([...m.querySelectorAll('.pbti3 button')].map(b=>b.dataset.id));m.querySelectorAll('.pbti3').forEach(x=>x.remove());
  tmp.querySelectorAll('.pbti3').forEach(x=>{m.insertBefore(x,f);if(!had.has(x.querySelector('button').dataset.id)&&!RM())x.animate([{opacity:0,transform:'translateY(8px)'},{opacity:1,transform:'none'}],{duration:320,easing:'cubic-bezier(.23,1,.32,1)'})})}

/* ---------- Playbook kommer till dig (v3.18) ----------
   Man tänker inte på Playbook när man behöver den. Därför visar Edge ett förslag, bara i tre lägen och högst en gång per dag och läge. */
const NU={
  eve:{w:'wwd',r:'rwd',t:$t('Clear your head before bed'),s:$t('Write tomorrow’s list')},
  miss:{w:'wmot',r:'rmot2',t:$t('Yesterday slipped by'),s:$t('Do only the first 2 minutes')},
  noon:{w:'wfoc',r:'rfoc',t:$t('Nothing checked off yet'),s:$t('25 min, phone in another room')}};
function nuKey(){
  if(!PB||OB||S.ob===0)return null;const t=today(),h=new Date().getHours(),y=addDays(t,-1),off=PB.nu&&PB.nu.d===t?PB.nu.off:[],c=doneCount(t);
  const has=k=>!off.includes(k)&&PB.list.some(w=>w.id===NU[k].w&&pbAll(w).some(r=>r.id===NU[k].r));
  if((h>=20||h<4)&&!(S.tom||[]).length)return has('eve')?'eve':null;
  if(h>=20||h<4||c)return null;
  if(y>=S.start&&dayFactor(y)<1&&has('miss'))return 'miss';
  return h>=12&&!PB.run&&!off.includes('miss')&&S.rem.some(r=>!S.doneLog[r.id])&&has('noon')?'noon':null}
function nuCard(){const k=ui.nu=nuKey();if(!k)return '';const n=NU[k],w=pbW(n.w);
  return `<div class="nu" id="nu"><button class="nub" data-act="nu" data-k="${k}"><span class="nui pbgl" style="${pbVars(w.c,w.id)}">${pbIcon(pbIc(w))}</span><span class="nut"><b>${n.t}</b><small>${n.s}</small></span></button><button class="nux" data-act="nux" data-k="${k}" aria-label="${$t('Hide')}">${ico('x',16)}</button></div>`}
function nuOff(k){const t=today();if(!PB.nu||PB.nu.d!==t)PB.nu={d:t,off:[]};PB.nu.off.push(k);pbsave()}
/* Till rätt ruta och rätt regel. Listan för imorgon öppnas direkt, det andra startar man själv. */
function nuGo(k){const n=NU[k];nuOff(k);ui.hbDirty=true;vib(8);hdHold=3;goPage(0);hdGrow(0);
  setTimeout(()=>{if(ui.page===0)pbShow(n.w,n.r,PBT[n.r]==='tom')},RM()?60:520)}
/* Klockan kan ha passerat en gräns sedan sidan ritades */
function nuTick(){if(ui.page!==2||ui.boot||document.getElementById('qo')||document.getElementById('qa')||document.querySelector('.bso,.cm')||nuKey()===ui.nu)return;flipRender()}

/* Fältet för en ny regel eller en ändring visas på samma plats som regeln */
function pbFocus(sel){const f=document.querySelector('#pbg .pbw.big .pbfm');if(!f)return;const i=f.querySelector(sel);
  try{i.focus({preventScroll:true});i.setSelectionRange(i.value.length,i.value.length)}catch(e){}setTimeout(()=>{try{f.scrollIntoView({block:'nearest',behavior:RM()?'auto':'smooth'})}catch(e){}},250)}
function pbStartAdd(){if(pbAdd)return;if(pbREd)pbRuleCommit(true);vib(6);pbSwap(()=>{pbAdd=true});pbFocus('.pbii')}
function pbAddCommit(quiet){
  const n=document.querySelector('#pbg .pbw.big .pbnew');if(!n){pbAdd=false;return}
  const t=n.querySelector('.pbti').value.trim(),i=n.querySelector('.pbii').value.trim(),w=pbW(pbOpen);pbAdd=false;
  if(t&&w){const r={id:newId(),i,t,u:0};(w.r=w.r||[]).push(r);pbsave();pbPick=r.id;vib(8)}
  if(!quiet)pbSwap(()=>{});
}
function pbRuleEdit(rid){
  if(pbAdd)pbAddCommit(true);const w=pbW(pbOpen);if(!w||!pbKeep(w,rid))return;pbSwap(()=>{pbPick=rid;pbREd=rid});pbFocus('.pbti')}
function pbRuleCommit(quiet){
  const row=document.querySelector('#pbg .pbw.big .pbfm.ed'),w=pbW(pbOpen),r=w&&row&&(w.r||[]).find(x=>x.id===row.dataset.rid);
  if(r){const t=row.querySelector('.pbti').value.trim(),i=row.querySelector('.pbii').value.trim();if(t){r.t=t;r.i=i}pbsave()}
  pbREd=null;if(!quiet)pbSwap(()=>{});
}
function pbDelRule(rid){
  const w=pbW(pbOpen);if(!w)return;const i=(w.r||[]).findIndex(x=>x.id===rid),def=!!pbDefR(rid);if(i<0)return;
  /* En färdig regel som tas bort ska inte komma tillbaka som förslag */
  const r=w.r.splice(i,1)[0];if(def)(w.no=w.no||[]).push(rid);pbsave();vib(8);
  pbSwap(()=>{pbREd=null;pbPick=null});
  showUndo($t('Rule deleted'),()=>{w.r.splice(Math.min(i,w.r.length),0,r);if(def)w.no=w.no.filter(x=>x!==rid);pbsave();if(pbOpen===w.id)pbSwap(()=>{pbPick=rid});else renderPb()});
}

/* ---------- widgets: håll in = lyft, dra = flytta, släpp utan att dra = redigera (som Habits) ---------- */
function pbEdit(id){
  if(pbEd)return;
  const w=id?pbW(id):null;
  const used=PB.list.map(x=>x.c),c=w?w.c:(PBC.find(x=>!used.includes(x[0]))||PBC[PB.list.length%PBC.length])[0];
  const usedI=PB.list.map(pbIc),ic=w?pbIc(w):(Object.keys(PBI).find(k=>!usedI.includes(k))||'star'),nid=w?w.id:'w'+newId();
  if(pbOpen){pbOpen=null;pbAdd=false;pbREd=null}
  pbMorph(()=>{pbEd={id:nid,isNew:!w,n:w?w.n:'',c,ic}},{grow:nid,edit:true});
  if(!w)setTimeout(()=>{const i=document.querySelector('#pbg .pbnm');try{i&&i.focus({preventScroll:true})}catch(e){}},PBD);
}
function pbEdClose(act){
  const e=pbEd;if(!e)return;const card=pbV(),inp=card&&card.querySelector('.pbnm');
  if(act==='ok'){
    const n=inp?inp.value.trim():'';
    if(!n){if(inp){inp.focus();if(inp.animate)inp.animate([{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:260})}return}
    if(e.isNew)PB.list.push({id:e.id,n,c:e.c,ic:e.ic,r:[]});else{const w=pbW(e.id);if(w){w.n=n;w.c=e.c;w.ic=e.ic}}
    pbsave();if(inp)inp.blur();pbMorph(()=>{pbEd=null},{shrink:e.id});gToast(e.isNew?$t('Widget added'):$t('Changes saved'));return}
  if(act==='del'){
    const i=PB.list.findIndex(x=>x.id===e.id);if(i<0)return;const w=PB.list.splice(i,1)[0];pbsave();if(inp)inp.blur();vib(8);
    pbMorph(()=>{pbEd=null},{shrink:e.id});showUndo($t('Widget deleted'),()=>{PB.list.splice(Math.min(i,PB.list.length),0,w);pbsave();renderPb()});return}
  if(inp)inp.blur();pbMorph(()=>{pbEd=null},{shrink:e.id,fast:act==='fast'});
}
function pbDragMove(p,dx,dy){
  if(!p.drag){if(Math.hypot(dx,dy)<6)return;
    pbSprReset();
    const tiles=[...document.querySelectorAll('#pbg .pbw')];
    p.drag={tiles,slots:tiles.map(t=>t.getBoundingClientRect()),from:tiles.indexOf(p.el),cur:tiles.indexOf(p.el)};
    tiles.forEach(t=>{if(t!==p.el)t.style.transition='transform .26s cubic-bezier(.23,1,.32,1)'});p.el.classList.add('drag')}
  const d=p.drag,s0=d.slots[d.from];
  p.el.style.transform=`translate3d(${dx.toFixed(1)}px,${dy.toFixed(1)}px,0) scale(1.05)`;
  const cx=s0.left+s0.width/2+dx,cy=s0.top+s0.height/2+dy;let best=d.cur,bd=1e9;
  d.slots.forEach((s,j)=>{const q=Math.hypot(s.left+s.width/2-cx,s.top+s.height/2-cy);if(q<bd){bd=q;best=j}});
  if(best===d.cur)return;d.cur=best;vib(4);
  const order=d.tiles.filter(t=>t!==p.el);order.splice(best,0,p.el);
  order.forEach((t,k)=>{if(t===p.el)return;const o=d.slots[d.tiles.indexOf(t)],n=d.slots[k];t.style.transform=Math.abs(n.left-o.left)+Math.abs(n.top-o.top)>.5?`translate3d(${n.left-o.left}px,${n.top-o.top}px,0)`:''});
}
function pbDragEnd(p){
  const t=p.el;t.classList.remove('lift','drag');
  if(!p.drag){t.style.transform='';pbEdit(t.dataset.wid);return}
  const d=p.drag,id=t.dataset.wid;
  /* Var varje ruta syns just nu (mitt i sin glidning) */
  const vis=new Map(d.tiles.map(x=>[x.dataset.wid,x.getBoundingClientRect()]));
  /* Rutorna återanvänds vid omritning: rensa all förskjutning först, annars hamnar de dubbelt förskjutna */
  d.tiles.forEach(x=>{x.getAnimations().forEach(a=>a.cancel());x.style.transition='';x.style.transform='';x.style.translate=''});
  if(d.cur!==d.from){const w=PB.list.splice(d.from,1)[0];PB.list.splice(d.cur,0,w);pbsave()}
  renderPb();
  if(RM()||!document.body.animate)return;
  document.querySelectorAll('#pbg .pbw').forEach(n=>{const b=vis.get(n.dataset.wid);if(!b)return;const a=n.getBoundingClientRect(),x=b.left-a.left+(b.width-a.width)/2,y=b.top-a.top+(b.height-a.height)/2;
    if(n.dataset.wid===id)n.animate([{transform:`translate3d(${x}px,${y}px,0) scale(1.05)`},{transform:'none'}],{duration:340,easing:PBEZ});
    else if(Math.abs(x)+Math.abs(y)>.5)n.animate([{transform:`translate3d(${x}px,${y}px,0)`},{transform:'none'}],{duration:260,easing:PBEZ})});
}

/* ---------- gummiband i hela appen: kort, rader och widgets hänger efter lite när man scrollar och fjädrar tillbaka.
   Ju längre från fingret, desto mer släpar de, så att de drar i varandra (som Apples Meddelanden). Gymmet scrollar inte. ---------- */
const pbSt=new WeakMap(),pbSpr={raf:0,t:0,lastY:0,anchor:null,live:new Set()};
/* Regel: gummibanden svarar bara på scroll som fingret gör. När ett fält får fokus, tangentbordet öppnas/stängs eller appen själv scrollar är de tysta. */
let quietT=0;const quiet=ms=>{quietT=Math.max(quietT,performance.now()+ms)},isQuiet=()=>performance.now()<quietT||document.documentElement.classList.contains('kbd');
document.addEventListener('focusin',e=>{if(e.target&&e.target.matches&&e.target.matches('input,textarea'))quiet(900)},true);
document.addEventListener('focusout',e=>{if(e.target&&e.target.matches&&e.target.matches('input,textarea'))quiet(900)},true);
const pbS=el=>{let v=pbSt.get(el);if(!v){v={y:0,v:0};pbSt.set(el,v)}return v};
const SPRSEL=['#pbg .pbw','#pgin > *, #pr .pch','#app > *',null];
window.addEventListener('touchstart',e=>{if(e.touches[0])pbSpr.anchor=e.touches[0].clientY},{passive:true});
let pbSprD=0;
function pbSprReset(){pbSpr.live.forEach(el=>{el.style.translate='';const st=pbS(el);st.y=0;st.v=0});pbSpr.live.clear();pbSprD=0}
window.addEventListener('scroll',()=>{
  const y=scrollY,d=y-pbSpr.lastY;pbSpr.lastY=y;
  if(!SPRSEL[ui.page]||RM()||!d||Math.abs(d)>160||pbMorphing||isQuiet()||document.body.style.overflow==='hidden')return;
  pbSprD+=d;if(!pbSpr.raf){pbSpr.t=performance.now();pbSpr.raf=requestAnimationFrame(pbSprStep)}
},{passive:true});
function pbSprStep(t){
  const dt=Math.min(.032,Math.max(.001,(t-pbSpr.t)/1000));pbSpr.t=t;
  if(pbSprD&&!pbMorphing){const sel=SPRSEL[ui.page],d=pbSprD;pbSprD=0;
    if(sel){const a=pbSpr.anchor==null?innerHeight/2:pbSpr.anchor,els=[...document.querySelectorAll(sel)],rs=els.map(el=>el.getBoundingClientRect());
      els.forEach((el,i)=>{const r=rs[i];if(!r.height||r.bottom<-120||r.top>innerHeight+120||el.matches('.lift,.drag,.dragging,.sw,.swo,.lifted'))return;
        const k=.02+Math.min(1,Math.abs(r.top+r.height/2-a)/innerHeight)*.16,st=pbS(el);st.y=Math.max(-16,Math.min(16,st.y+d*k));pbSpr.live.add(el)})}}
  pbSprD=0;
  pbSpr.live.forEach(el=>{const st=pbS(el);
    if(!el.isConnected||pbMorphing){st.y=0;st.v=0;el.style.translate='';pbSpr.live.delete(el);return}
    st.v+=(-190*st.y-24*st.v)*dt;st.y+=st.v*dt;
    if(Math.abs(st.y)<.06&&Math.abs(st.v)<.06){st.y=0;st.v=0;el.style.translate='';pbSpr.live.delete(el)}else el.style.translate=`0 ${st.y.toFixed(2)}px`});
  pbSpr.raf=pbSpr.live.size?requestAnimationFrame(pbSprStep):0;
}

/* ---------- händelser: rutnätet ---------- */
function pbInit(){
  const el=document.getElementById('pb');
  el.addEventListener('pointerdown',e=>{
    if(e.button!==0||pbEd)return;
    const t=e.target.closest('.pbw:not(.big)');if(!t)return;
    pbPress={el:t,x:e.clientX,y:e.clientY,id:e.pointerId};t.classList.add('press');if(pbOpen)return;
    pbPress.ring=holdRing(t,350);
    pbPress.t=setTimeout(()=>{const p=pbPress;if(!p||p.el!==t)return;p.fired=true;p.lifted=true;p.ring.done();vib(12);t.classList.remove('press');t.classList.add('lift');try{t.setPointerCapture(p.id)}catch(_){}},350);
  });
  el.addEventListener('pointermove',e=>{
    const p=pbPress;if(!p||p.k||e.pointerId!==p.id)return;const dx=e.clientX-p.x,dy=e.clientY-p.y;
    if(p.lifted){pbDragMove(p,dx,dy);return}
    if(Math.hypot(dx,dy)>10){clearTimeout(p.t);if(p.ring)p.ring.cancel();p.el.classList.remove('press');pbPress=null}
  });
  const up=e=>{
    const p=pbPress;if(!p||p.k||e.pointerId!==p.id)return;
    if(p.lifted){if(e.type==='pointercancel'&&!p.drag)return;pbPress=null;pbNoClick=Date.now();pbDragEnd(p);return}
    pbPress=null;clearTimeout(p.t);if(p.ring&&!p.fired)p.ring.cancel();p.el.classList.remove('press');
    if(!p.fired&&e.type==='pointerup'){pbNoClick=Date.now();pbOpenW(p.el.dataset.wid)}
  };
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('touchmove',e=>{if(pbPress&&pbPress.lifted)e.preventDefault()},{passive:false});
  el.addEventListener('click',e=>{
    const b=e.target.closest('[data-pba]');if(b){e.stopPropagation();const a=b.dataset.pba;pbNoClick=Date.now();
      if(a==='add'){if(pbOpen)pbClose(true);pbEdit(null)}else{const c=b.closest('[data-wid]');pbShow(c.dataset.wid,c.dataset.rid,a==='nowgo')}return}
    if(e.detail===0){const t=e.target.closest('.pbw:not(.big)');if(t)pbOpenW(t.dataset.wid)}
  });
  el.addEventListener('keydown',e=>{const t=e.target;if(e.key==='e'&&t.classList&&t.classList.contains('pbw')&&!t.classList.contains('big'))pbEdit(t.dataset.wid)});
  document.addEventListener('keydown',e=>{if(e.key!=='Escape'||ui.page!==0)return;if(pbEd)pbEdClose();else if(pbOpen)pbClose()});
  /* Tryck utanför den stora widgeten = stäng */
  document.addEventListener('click',e=>{
    if(ui.page!==0||Date.now()-pbNoClick<400||!(pbOpen||pbEd))return;
    if(!e.target.isConnected||e.target.closest('#wk,.pager,.bso,.bubw,.pbw.big,[data-pba]'))return;
    if(pbEd)pbEdClose();else pbClose();
  });
  pbBind(el);
}
/* ---------- händelser: helskärmen ---------- */
function pbBind(o){
  /* Knappar i inmatningsrader får inte ta fokus från fältet (annars sparas raden innan knappen hinner tryckas) */
  const keep=e=>{if(e.target.closest('.pbfm button,.pbtm button'))e.preventDefault()};
  o.addEventListener('mousedown',keep);
  o.addEventListener('pointerdown',e=>{
    keep(e);
    if(e.button!==0)return;const rc=e.target.closest('.pbw.big .pbm');if(!rc)return;
    pbPress={k:'rule',rc,x:e.clientX,y:e.clientY,id:e.pointerId,ring:holdRing(rc,350)};rc.classList.add('press');
    pbPress.t=setTimeout(()=>{const p=pbPress;if(!p||p.rc!==rc)return;p.fired=true;rc.classList.remove('press');p.ring.done();vib(10);pbRuleEdit(rc.dataset.rid)},350);
  });
  const off=e=>{const p=pbPress;if(!p||p.k!=='rule'||e.pointerId!==p.id)return;pbPress=null;clearTimeout(p.t);if(!p.fired)p.ring.cancel();p.rc.classList.remove('press')};
  o.addEventListener('pointermove',e=>{const p=pbPress;if(p&&p.k==='rule'&&!p.fired&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>10)off(e)});
  o.addEventListener('pointerup',off);o.addEventListener('pointercancel',off);
  o.addEventListener('click',e=>{
    const ib=e.target.closest('[data-pbi]');
    if(ib&&pbEd){e.stopPropagation();const card=pbV();pbEd.ic=ib.dataset.pbi;o.querySelectorAll('[data-pbi]').forEach(x=>{x.classList.toggle('on',x===ib);x.setAttribute('aria-pressed',x===ib)});vib(6);
      
      if(ib.animate&&!RM())ib.animate([{transform:'scale(.86)'},{transform:'scale(1.08)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.23,1,.32,1)'});return}
    const b=e.target.closest('[data-pbx]');
    if(!b)return;
    e.stopPropagation();const a=b.dataset.pbx;
    /* iOS skickar klicket efter att widgeten redan vuxit: det landar då på namnet (= stäng). Ignorera det klicket. */
    if(a==='close'&&(pbMorphing||Date.now()-pbNoClick<450))return;
    pbNoClick=Date.now();
    if(a==='close')pbClose();
    else if(a==='add')pbStartAdd();
    else if(a==='pick')pbPickR(b.dataset.rid);
    else if(a==='edr'){const m=pbMain(pbW(pbOpen));if(m)pbRuleEdit(m.id)}
    else if(a==='delr')pbDelRule(b.closest('.pbfm').dataset.rid);
    else if(a==='okr'){const f=b.closest('.pbfm').contains(document.activeElement)&&document.activeElement;if(pbAdd)pbAddCommit();else pbRuleCommit();if(f)f.blur()}
    else if(a==='go')pbGo();
    else if(a==='end')pbToolEnd();
    else if(a==='yes'||a==='nope')pbAnswer(a==='yes');
    else if(a==='habit')pbToHabit();
    else if(a==='m5')pbFocMin(-5);else if(a==='p5')pbFocMin(5);
    else if(a==='tomadd'){const i=o.querySelector('.pbti2');if(i){if(pbTomAdd(i))pbTomDraw();try{i.focus({preventScroll:true})}catch(_){}}}
    else if(a==='tomx'){S.tom=(S.tom||[]).filter(x=>x.id!==b.dataset.id);save();ui.hbDirty=true;pbTomDraw()}
    else if(a==='no')pbEdClose();
    else if(a==='ok')pbEdClose('ok');
    else if(a==='delw')pbEdClose('del');
  });
  o.addEventListener('input',e=>{if(e.target.classList.contains('pbnm')&&pbEd){pbEd.n=e.target.value;const h=o.querySelector('#pbvn'),t=e.target.value.trim()||$t('New widget');if(h){h.firstChild.textContent=t}}});
  o.addEventListener('keydown',e=>{
    const t=e.target;if(e.key!=='Enter'||!t.matches||!t.matches('input'))return;e.preventDefault();
    if(t.classList.contains('pbti2')){if(pbTomAdd(t))pbTomDraw();else pbToolEnd();return}
    if(t.classList.contains('pbii')){const n=t.closest('.pbfm').querySelector('.pbti');try{n.focus()}catch(_){}}
    else if(t.closest('.pbnew'))pbAddCommit();
    else if(t.closest('.pbfm.ed'))pbRuleCommit();
    else t.blur();
  });
  /* Lämnar man ett fält sparas raden (tom ny rad stängs bara) */
  o.addEventListener('focusout',()=>setTimeout(()=>{if(!o.isConnected)return;const a=document.activeElement;
    const n=o.querySelector('.pbnew');if(n&&!n.contains(a))pbAddCommit();
    const r=o.querySelector('.pbfm.ed');if(r&&!r.contains(a))pbRuleCommit()},0));
}

/* ---------- sidbyte ---------- */
const pg={pos:0,vel:0,raf:0};let PGI=null;
let PGW=0;const pagesW=()=>PGW||(PGW=document.getElementById('pages').clientWidth);
window.addEventListener('resize',()=>{PGW=0},true);
const PANES=['pb','pr','app','gym'];
let hdHold=0,hdT=0,pgLblT=0;
let HDT=null;function hdSet(p){(HDT||(HDT=[...document.querySelectorAll('#brand .hdt')])).forEach(el=>{const d=+el.dataset.bt-p,ad=Math.min(Math.abs(d),1);
  el.style.transform=`translate3d(${(-d*28).toFixed(2)}px,0,0) translateX(-50%) scale(${(1-.1*ad).toFixed(3)})`;el.style.opacity=Math.max(0,1-ad*2).toFixed(3)})}
function hdGrow(i){const pgr=document.querySelector('.pager'),lb=pgr&&pgr.querySelector(`[data-page="${i}"] .plbl`),to=document.querySelector(`#brand [data-bt="${i}"]`);
  if(!lb||!to||RM()){hdHold&=~1;hdSet(i);return}
  clearTimeout(hdT);document.querySelectorAll('.hdclone').forEach(c=>{c.classList.remove('hdclone');c.animate([{opacity:1},{opacity:0}],{duration:160,easing:'ease-out',fill:'forwards'}).onfinish=()=>c.remove()});
  document.querySelectorAll('#brand .hdt').forEach(el=>{if(el!==to&&+getComputedStyle(el).opacity>0){el.animate([{opacity:+getComputedStyle(el).opacity},{opacity:0}],{duration:180,easing:'ease-out'});el.style.opacity='0'}});
  to.style.transform='translate3d(0,0,0) translateX(-50%) scale(1)';to.style.opacity='0';
  const A=lb.getBoundingClientRect(),B=to.getBoundingClientRect();if(!A.width||!B.width){hdHold&=~1;hdSet(i);return}
  const c=to.cloneNode(true);c.className+=' hdclone';Object.assign(c.style,{position:'fixed',left:B.left+'px',top:B.top+'px',bottom:'auto',margin:'0',zIndex:60,transformOrigin:'0 0',opacity:'1',transform:'none'});
  document.body.appendChild(c);
  const sc=A.width/B.width;c.animate([{transform:`translate(${A.left-B.left}px,${A.top-B.top}px) scale(${sc})`},{transform:'translate(0,0) scale(1)'}],{duration:560,easing:'cubic-bezier(.32,.72,0,1)'});
  hdT=setTimeout(()=>{hdHold&=~1;hdSet(i);c.remove()},560);}
function pgFlash(){const pgr=document.querySelector('.pager');if(!pgr)return;pgr.classList.add('lbl');clearTimeout(pgLblT);pgLblT=setTimeout(()=>pgr.classList.remove('lbl'),1000)}
function setTrack(x){
  pg.pos=x;document.getElementById('track').style.transform=`translate3d(${x.toFixed(2)}px,0,0)`;
  const p=-x/pagesW();if(!PGI)PGI=[...document.querySelectorAll('.pager i')];PGI.forEach((b,i)=>{const c=Math.max(0,1-Math.abs(p-i)),o=(.3+.7*c).toFixed(3),g=(1+1.8*c).toFixed(3);if(b.__o!==o){b.__o=o;b.style.opacity=o}if(b.__g!==g){b.__g=g;b.parentNode.style.flexGrow=g}});
  if(!hdHold&&Math.abs(p-(pg.hp??-9))>.0005){pg.hp=p;hdSet(p)}
}
function goPage(i){
  document.body.dataset.pg=i;
  if(ui.page===i&&!pg.raf)return;
  /* Byter man sida stängs det som ligger ovanpå (ekonomin, gymmets vyer, ark) */
  if(ui.page!==i){if(document.getElementById('cfv'))cfClose();if(ui.bwc)bwClose();if(document.getElementById('gv'))closeCat();if(document.querySelector('.gchoice'))closeChoice(true);document.querySelectorAll('.bso,.cm').forEach(x=>x.remove())}
  if(i!==1&&typeof prEd!=='undefined'&&prEd)prEd.close(prEd.id);
  if(i!==0){if(pbEd)pbEdClose('fast');else if(pbOpen)pbClose(true)}
  if(!ui.boot)pgFlash();if(i!==3&&typeof gFillStop==='function')gFillStop();ui.page=i;document.documentElement.classList.toggle('gymmode',i===3);document.documentElement.classList.toggle('home',i===2);updGymHead();if(i===3){requestAnimationFrame(gymFit);gymDraw()}else if(i===2)requestAnimationFrame(()=>{jWmFit();hbigPos()});
  if(i===2){const gb=document.querySelector('.gymb');if(gb){const tmp=document.createElement('div');tmp.innerHTML=gymBtn();gb.replaceWith(tmp.firstElementChild)}}
  if(i===2&&ui.hbDirty&&!ui.boot){ui.hbDirty=false;if(!RM())ui.ringFly=460;render()}
  if(i===1){ui.pchAnim=true;renderPr()}
  if(i===0&&PB)pbSides();
  const to=-i*pagesW(),panes=PANES.map(id=>document.getElementById(id)),hide=()=>panes.forEach((p,j)=>{if(j!==i){p.classList.add('off');p.inert=true}});
  document.querySelectorAll('.pager button').forEach((b,j)=>b.setAttribute('aria-current',j===i?'page':'false'));
  const from=Math.round(-pg.pos/pagesW()),lo=Math.min(from,i),hi=Math.max(from,i);
  panes.forEach((p,j)=>{if(j>=lo&&j<=hi){p.classList.remove('off');p.inert=false}});
  paneIn(i);
  if(scrollY>0)scrollTo(0,0);
  cancelAnimationFrame(pg.raf);pg.raf=0;
  if(RM()){hdHold&=~2;setTrack(to);pg.vel=0;hide();panes[i].animate([{opacity:0},{opacity:1}],{duration:200});return}
  const w=2*Math.PI/.42,C1=pg.pos-to,C2=pg.vel+w*C1;let t0=0;
  const f=now=>{if(!t0)t0=now;const t=(now-t0)/1000,ex=Math.exp(-w*t),x=to+(C1+C2*t)*ex,v=(C2-w*(C1+C2*t))*ex;pg.vel=v;
    /* Fjädern får gå ända in (v3.15.3): tidigare släpptes den 0,4 px från målet, och sista hoppet syntes som ett ryck */
    if(Math.abs(x-to)<.02&&Math.abs(v)<1){hdHold&=~2;setTrack(to);pg.vel=0;pg.raf=0;hide();return}
    setTrack(x);pg.raf=requestAnimationFrame(f)};
  pg.raf=requestAnimationFrame(f);
}
document.addEventListener('click',e=>{const b=e.target.closest('.pager [data-page]');if(!b)return;const i=+b.dataset.page;pgFlash();if(i===ui.page){if(!pg.raf)scrollTo({top:0,behavior:RM()?'auto':'smooth'});return}hdHold=3;goPage(i);hdGrow(i)});
window.addEventListener('resize',()=>{if(!pg.raf)setTrack(-(ui.page||0)*pagesW())});


/* ---------- Proffsdetaljer ---------- */
const ROLL={};
function rollEl(el,from,to){
  const f=[...from],t=[...to],off=f.length-t.length;let h='';
  t.forEach((ch,i)=>{const fc=f[i+off];if(/\d/.test(ch)){const a=/\d/.test(fc||'')?+fc:0;h+=`<span class="od"><span class="odi" data-b="${ch}" style="transform:translateY(calc(${-a} * 1.1em))">${[0,1,2,3,4,5,6,7,8,9].map(d=>`<span>${d}</span>`).join('')}</span></span>`}else h+=esc(ch)});
  el.innerHTML=h;const cols=[...el.querySelectorAll('.odi')];void el.offsetWidth;
  cols.forEach((c,j)=>{c.style.transition=`transform .75s cubic-bezier(.23,1,.32,1) ${(cols.length-1-j)*45}ms`;c.style.transform=`translateY(calc(${-c.dataset.b} * 1.1em))`});
  setTimeout(()=>{if(el.isConnected&&el.dataset.rolled===to)el.textContent=to},1000);
}
function rollScan(){document.querySelectorAll('[data-roll]').forEach(el=>{const k=el.dataset.roll,v=el.dataset.v!=null?el.dataset.v:el.textContent,old=ROLL[k];ROLL[k]=v;
  if(old==null||old===v||RM()||el.dataset.rolled===v)return;el.dataset.rolled=v;rollEl(el,old,v)})}
const rvIO=('IntersectionObserver' in window)?new IntersectionObserver(es=>es.forEach(en=>{if(!en.isIntersecting)return;const el=en.target;rvIO.unobserve(el);el.classList.remove('rv');
  if(el.animate)el.animate([{opacity:0,transform:'translateY(18px)'},{opacity:1,transform:'none'}],{duration:560,easing:'cubic-bezier(.23,1,.32,1)'})}),{rootMargin:'0px 0px -6% 0px'}):null;
function rvScan(root){if(!rvIO||!root||RM())return;const H=innerHeight;[...root.children].forEach(el=>{if(el.dataset.rvd)return;el.dataset.rvd='1';const r=el.getBoundingClientRect();if(r.height&&r.top>H){el.classList.add('rv');rvIO.observe(el)}})}
let fxQ=0;function fxAfter(){if(fxQ)return;fxQ=requestAnimationFrame(()=>{fxQ=0;rollScan();rvScan(document.getElementById('app'));rvScan(document.querySelector('#pr .pwrap'))})}
new MutationObserver(fxAfter).observe(document.getElementById('app'),{childList:true,subtree:true});
new MutationObserver(fxAfter).observe(document.getElementById('pr'),{childList:true});
function paneIn(i){
  if(RM())return;
  const p=document.getElementById(PANES[i]);if(!p)return;
  const els=i===0?[...p.querySelectorAll('#pbnow,.pbhd,.pbg > .pbw,#pbwk')]:i===1?[...p.querySelectorAll('.pwrap > *')]:[...p.children];
  els.filter(Boolean).slice(0,9).forEach((el,j)=>{if(el.classList.contains('rv')||!el.animate)return;const r=el.getBoundingClientRect();if(r.top>innerHeight)return;
    el.animate([{opacity:0,transform:'translateY(14px)'},{opacity:1,transform:'none'}],{duration:440,delay:70+j*45,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'})});
}
addEventListener('scroll',()=>{const b=document.querySelector('.pager');if(!b)return;const br=document.getElementById('brand'),o=br?br.offsetHeight-12:0;b.classList.toggle('sc',scrollY>o+4);b.classList.toggle('st',scrollY>o+1)},{passive:true});
function netPill(msg,ok){bubble(msg,{dot:ok?'green':'red',persist:!ok,key:'net'})}
addEventListener('offline',()=>netPill($t('Offline · changes save when you are back online')));
addEventListener('online',async()=>{saving=saving.then(flush).then(flushGym).then(flushPR).then(flushPB).catch(()=>{});await saving;netPill($t('Back online · everything is synced'),true)});
(function(){ /* gummiband i sidans över- och underkant */
  const s={x:0,v:0,raf:0};let st=null;
  const el=()=>document.getElementById('pages'),set=y=>{const p=el();if(p)p.style.transform=Math.abs(y)<.3?'':`translate3d(0,${y.toFixed(2)}px,0)`};
  const blocked=(t,x)=>{if(!t.closest||t.closest('.bso,.qo,.gv,.gchoice,input,textarea,.cost,.pl,.bubw,.cm'))return true;
    const r=t.closest('#pgrid .prr');if(r){const b=r.getBoundingClientRect();return x<b.left+b.width*.4}return false};
  document.addEventListener('touchstart',e=>{st=null;if(e.touches.length!==1||document.documentElement.classList.contains('gymmode')||document.body.style.overflow==='hidden'||blocked(e.target,e.touches[0].clientX))return;
    st={x0:e.touches[0].clientX,y0:e.touches[0].clientY,mode:null,smp:[]}},{passive:true});
  document.addEventListener('touchmove',e=>{if(!st)return;const t=e.touches[0],dy=t.clientY-st.y0,dx=t.clientX-st.x0;
    if(!st.mode){if(Math.abs(dy)<6&&Math.abs(dx)<6)return;if(Math.abs(dx)>Math.abs(dy)){st=null;return}
      const top=scrollY<=0&&dy>0,bot=innerHeight+scrollY>=document.documentElement.scrollHeight-1&&dy<0;if(!top&&!bot){st=null;return}
      st.mode=top?1:-1;st.y0=t.clientY;cancelAnimationFrame(s.raf);s.raf=0}
    const d=t.clientY-st.y0;if(d*st.mode<0){s.x=0;set(0);st=null;return}
    e.preventDefault();pushS(st.smp,t);s.x=st.mode*rubber(Math.abs(d),innerHeight,.55);set(s.x)},{passive:false});
  const end=()=>{if(!st||!st.mode){st=null;return}st=null;s.v=0;springTo(s,0,{damping:1,response:.42},set)};
  document.addEventListener('touchend',end,{passive:true});document.addEventListener('touchcancel',end,{passive:true});
  let touching=false,vy=0,ly=scrollY,lt=performance.now(),kick=0;
  document.addEventListener('touchstart',()=>{touching=true},{passive:true});
  const off=()=>{touching=false};document.addEventListener('touchend',off,{passive:true});document.addEventListener('touchcancel',off,{passive:true});
  addEventListener('scroll',()=>{const t=performance.now(),y=scrollY,v=(y-ly)/Math.max(1,t-lt);vy=t-lt>120?v:vy*.4+v*.6;ly=y;lt=t;
    if(touching||st||RM()||isQuiet()||document.documentElement.classList.contains('gymmode')||document.body.style.overflow==='hidden')return;
    const max=document.documentElement.scrollHeight-innerHeight;if(max<4)return;
    const top=y<=0&&vy<-.3,bot=y>=max-1&&vy>.3;
    if((top||bot)&&t-kick>450){kick=t;s.x=0;s.v=Math.min(2.6,Math.abs(vy))*1000*(top?1:-1)*.6;springTo(s,0,{damping:.86,response:.46},set)}
  },{passive:true});
})();
const SKEL='<div class="sk" style="height:22px;width:72%;border-radius:12px;margin:8px 6px 4px"></div><div class="sk" style="aspect-ratio:3/4;max-height:560px;border-radius:40px"></div><div class="sk" style="height:84px"></div><div class="sk" style="height:220px;border-radius:40px"></div><div class="sk" style="height:70px"></div><div class="sk" style="height:70px"></div>';


/* ---------- Kontextmeny på påminnelser ---------- */
let cmPress=null,rd=null;
document.addEventListener('pointerdown',e=>{const h=e.target.closest&&e.target.closest('.swipe>.habit[data-act="rem"]');if(!h||e.button>0||rd)return;
  cmPress={h,x:e.clientX,y:e.clientY,lifted:false,touch:e.pointerType==='touch',ring:holdRing(h,350)};
  cmPress.t=setTimeout(()=>{if(!cmPress||cmPress.h!==h)return;if(openSw||(rs&&rs.drag)){cmPress.ring.cancel();return}cmPress.lifted=true;cmPress.ring.done();vib(10);h.parentNode.classList.add('lift')},350)});
function cmMove(x,y){if(!cmPress)return;
  if(!cmPress.lifted){if(Math.hypot(x-cmPress.x,y-cmPress.y)>8){clearTimeout(cmPress.t);cmPress.ring.cancel();cmPress=null}return}
  if(!rd){if(Math.hypot(x-cmPress.x,y-cmPress.y)<8)return;rd=dragStart(cmPress.h,cmPress.y);if(!rd)return}
  rd.cy=y;dragMove()}
document.addEventListener('pointermove',e=>cmMove(e.clientX,e.clientY));
document.addEventListener('touchmove',e=>{if(cmPress&&cmPress.lifted){e.preventDefault();const t=e.touches[0];cmMove(t.clientX,t.clientY)}},{passive:false});
function cmEnd(e){if(!cmPress)return;if(e&&e.type==='pointercancel'&&cmPress.lifted)return;clearTimeout(cmPress.t);const p=cmPress;cmPress=null;if(!p.lifted)p.ring.cancel();
  if(!p.lifted)return;noClick=Date.now();if(rd)dragEnd();else{p.h.parentNode.classList.remove('lift');openCM(p.h)}}
document.addEventListener('pointerup',cmEnd);document.addEventListener('pointercancel',cmEnd);document.addEventListener('touchend',cmEnd);document.addEventListener('touchcancel',()=>{if(cmPress&&!cmPress.lifted){cmPress.ring.cancel()}if(cmPress&&cmPress.lifted&&!rd){cmPress.h.parentNode.classList.remove('lift');clearTimeout(cmPress.t);cmPress=null}});
function dragStart(h,y){const sw=h.parentNode,list=[...document.querySelectorAll('#app .swipe[data-id]:not(.tom)')].filter(el=>!S.doneLog[el.dataset.id]),from=list.indexOf(sw);if(from<0)return null;
  const r={sw,list,from,to:from,tops:list.map(el=>el.getBoundingClientRect().top+scrollY),hs:list.map(el=>el.offsetHeight),y0:y+scrollY,cy:y,gap:12,raf:0};if(list.length>1){const a=list[0].getBoundingClientRect(),b2=list[1].getBoundingClientRect();r.gap=Math.max(0,b2.top-a.bottom)}
  list.forEach(el=>{if(el!==sw)el.style.transition='transform .26s cubic-bezier(.23,1,.32,1)'});sw.classList.add('dragging');
  const loop=()=>{if(rd!==r)return;const E=90;let d=0;if(r.cy<E)d=-Math.ceil((E-r.cy)/9);else if(r.cy>innerHeight-E)d=Math.ceil((r.cy-innerHeight+E)/9);if(d){scrollBy(0,d);dragMove()}r.raf=requestAnimationFrame(loop)};
  r.raf=requestAnimationFrame(loop);return r}
function dragMove(){const r=rd;if(!r)return;const dy=r.cy+scrollY-r.y0;r.sw.style.transform=`translate3d(0,${dy.toFixed(1)}px,0) scale(1.03)`;
  const mid=r.tops[r.from]+r.hs[r.from]/2+dy;let to=r.from;
  r.tops.forEach((tp,i)=>{const m=tp+r.hs[i]/2;if(i<r.from&&mid<m)to=Math.min(to,i);if(i>r.from&&mid>m)to=Math.max(to,i)});
  if(to!==r.to){r.to=to;vib(4)}
  const sh=r.hs[r.from]+r.gap;
  r.list.forEach((el,i)=>{if(i===r.from)return;let o=0;if(r.from<to&&i>r.from&&i<=to)o=-sh;if(r.from>to&&i<r.from&&i>=to)o=sh;el.style.transform=o?`translate3d(0,${o}px,0)`:''})}
function dragEnd(){const r=rd;rd=null;cancelAnimationFrame(r.raf);
  let off=0;if(r.to>r.from)for(let i=r.from+1;i<=r.to;i++)off+=r.hs[i]+r.gap;else for(let i=r.to;i<r.from;i++)off-=r.hs[i]+r.gap;
  r.sw.classList.remove('dragging','lift');r.sw.style.transition='transform .26s cubic-bezier(.23,1,.32,1)';r.sw.style.transform=`translate3d(0,${off}px,0)`;
  setTimeout(()=>{r.list.forEach(el=>{el.style.transition='';el.style.transform=''});
    if(r.to!==r.from){const ids=r.list.map(el=>el.dataset.id),[m]=ids.splice(r.from,1);ids.splice(r.to,0,m);
      S.rem=[...ids.map(id=>S.rem.find(x=>x.id===id)).filter(Boolean),...S.rem.filter(x=>!ids.includes(x.id))];save();render()}},280)}
function openCM(h){
  const id=h.dataset.id,x=S.rem.find(r=>r.id===id);if(!x)return;
  const r=h.getBoundingClientRect(),mh=4*51,below=r.bottom+mh+24<innerHeight;
  const top=below?r.bottom+10:Math.max(16,r.top-10-mh),left=Math.min(Math.max(12,r.left+8),innerWidth-262);
  const o=document.createElement('div');o.className='cm';
  o.innerHTML=`<div class="cm-bg"></div><div class="cm-card" style="left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px"></div>
    <div class="cm-menu" role="menu" style="left:${left}px;top:${top}px;transform-origin:30px ${below?'0':'100%'}">
    <button role="menuitem" data-cm="edit"><span>${$t('Edit')}</span>${ico('pencil',19)}</button>
    <button role="menuitem" data-cm="top"><span>${$t('Move to top')}</span>${ico('top',19)}</button>
    <button role="menuitem" data-cm="date"><span>${x.due?$t('Change date'):$t('Set date')}</span>${ico('cal',19)}</button>
    <button role="menuitem" data-cm="del" class="danger"><span>${$t('Delete')}</span>${ico('trash',19)}</button></div>`;
  const cl=h.cloneNode(true);cl.removeAttribute('data-act');cl.style.cssText+=';width:100%;height:100%;margin:0';o.querySelector('.cm-card').appendChild(cl);
  document.body.appendChild(o);h.style.visibility='hidden';
  const close=cb=>{if(o.classList.contains('out'))return;o.classList.add('out');setTimeout(()=>{h.style.visibility='';o.remove();cb&&cb()},200)};
  o.addEventListener('click',e=>{const b=e.target.closest('[data-cm]');if(!b){close();return}const a=b.dataset.cm;
    close(()=>{if(a==='edit')remEditSheet(id);else if(a==='date')remDateSheet(id);else if(a==='del')deleteRem(id);
      else if(a==='top'){const k=S.rem.findIndex(q=>q.id===id);if(k>-1){S.rem.unshift(...S.rem.splice(k,1));save();flipRender();bubble($t('Moved to top'))}}})});
  o.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
}
function remEditSheet(id){const x=S.rem.find(r=>r.id===id);if(!x)return;anchorEl=document.querySelector(`.swipe[data-id="${id}"]`);
  sheet(`<h3>${$t('Edit to-do')}</h3><div class="fld"><input id="er" value="${esc(x.t)}" autocomplete="off" enterkeyhint="done"></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--green)">${$t('Save')}</button></div>`,
  o=>{const ok=()=>{const v=o.querySelector('#er').value.trim();if(!v)return;x.t=v;save();o.remove();render();bubble($t('To-do saved'))};
    o.querySelector('[data-x=no]').onclick=()=>o.remove();o.querySelector('[data-x=ok]').onclick=ok;
    o.querySelector('#er').addEventListener('keydown',e=>{if(e.key==='Enter')ok()});setTimeout(()=>{try{o.querySelector('#er').focus({preventScroll:true})}catch(_){}},60)})}
function remDateSheet(id){const x=S.rem.find(r=>r.id===id);if(!x)return;anchorEl=document.querySelector(`.swipe[data-id="${id}"]`);
  sheet(`<h3>${x.due?$t('Change date'):$t('Set date')}</h3><p>${$t('The to-do shows when it is due.')}</p><div class="fld"><input id="ed" type="date" value="${x.due||''}"></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--green)">${$t('Save')}</button></div>
    ${x.due?'<div class="acts"><button class="btn" data-x="clr">'+$t('Remove date')+'</button></div>':''}`,
  o=>{o.querySelector('[data-x=no]').onclick=()=>o.remove();
    o.querySelector('[data-x=ok]').onclick=()=>{const v=o.querySelector('#ed').value;if(v)x.due=v;else delete x.due;save();o.remove();render();bubble(v?$t('Date set'):$t('Date removed'))};
    const c=o.querySelector('[data-x=clr]');if(c)c.onclick=()=>{delete x.due;save();o.remove();render();bubble($t('Date removed'))}})}


(function(){ /* tangentbordet: lyft ark och bubblor ovanför, håll fältet synligt */
  const vv=window.visualViewport;if(!vv)return;let was=false;
  /* Om tangentbordet är uppe avgörs bara av dess höjd. Att man panorerar skärmen (offsetTop) får aldrig räknas som att det öppnas eller stängs. */
  const upd=()=>{const open=innerHeight-vv.height>80,kb=Math.max(0,Math.round(innerHeight-vv.height-vv.offsetTop));
    document.documentElement.style.setProperty('--kb',kb+'px');document.documentElement.classList.toggle('kbd',open);
    if(open!==was)quiet(900);
    /* Regel: iOS flyttar redan fältet ovanför tangentbordet. Appen flyttar bara om fältet faktiskt är dolt, och då bara precis så mycket som behövs. */
    if(open&&!was){const a=document.activeElement;if(a&&a.matches&&a.matches('input,textarea')&&!a.closest('.bso,.qo,.gv')){setTimeout(()=>{const r=a.getBoundingClientRect(),top=vv.offsetTop+60,bot=vv.offsetTop+vv.height-16;
      const d=r.bottom>bot?r.bottom-bot:r.top<top?r.top-top:0;if(d){quiet(900);scrollBy({top:d,behavior:'auto'})}},120)}}
    was=open};
  vv.addEventListener('resize',upd);vv.addEventListener('scroll',upd);upd();
})();

/* ---------- start ---------- */
document.documentElement.classList.add('home');

try{document.fonts&&['500 20px EdgeRound','20px EdgeBlock'].forEach(f=>document.fonts.load(f))}catch(e){}
const PRE_T0=performance.now();
/* Uppvaknandet: när preloadern släpper tonas sidan in suddig och mörk, och skärps sedan som när man vaknar */
function wake(){
  const p=document.getElementById('pages');if(!p||!p.animate||RM())return;
  /* Bara opacitet och skala (v3.10): körs på grafikkretsen, så inget hackar även om appen jobbar samtidigt */
  p.animate([{opacity:0,transform:'scale(1.03)'},{opacity:1,transform:'none'}],{duration:900,easing:'cubic-bezier(.23,1,.32,1)'});
}
function preEnd(noFly){const el=document.getElementById('pl');if(!el)return;wake();
  /* Hjältens startrörelser (bilden som sätter sig, citatet som stiger) spelas om nu när appen syns, eftersom appen byggdes tidigare bakom preloadern */
  document.querySelectorAll('#app .hero.boot').forEach(h=>{h.classList.remove('boot');void h.offsetWidth;h.classList.add('boot')});
  const br=document.querySelector('#brand [data-bt="2"]'),w=el.querySelector('.pl-w'),ps=el.querySelector('.pl-s');
  if(noFly!==true&&br&&w&&ps&&ps.animate&&!RM()&&document.documentElement.classList.contains('home')){const a=w.getBoundingClientRect(),b=br.getBoundingClientRect();
    if(b.height>0&&a.height>0){
      /* Skala efter bokstävernas storlek, inte radhöjden (v3.15.3): radhöjderna skiljer sig, och flygande Edge landade 10 % för stort */
      const G=(e,r)=>{const c=getComputedStyle(e);return r.height*parseFloat(c.fontSize)/(parseFloat(c.lineHeight)||parseFloat(c.fontSize))};
      const sc=G(br,b)/G(w,a),ab=(w.querySelector('b')||w).getBoundingClientRect(),dx=(b.left+b.width/2)-(ab.left+ab.width/2),dy=(b.top+b.height/2)-(a.top+a.height/2);
      br.style.opacity='0';ps.style.animation='none';ps.animate([{transform:'translate(0,0) scale(1)'},{transform:`translate(${dx}px,${dy}px) scale(${sc})`}],{duration:400,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
      el.style.transition='background-color .34s ease';requestAnimationFrame(()=>{el.style.backgroundColor='rgba(8,8,11,0)'});el.style.pointerEvents='none';
      setTimeout(()=>{br.style.opacity='1';el.remove()},420);return}}
  el.classList.add('out');setTimeout(()=>el.remove(),320);setTimeout(pagerIntro,220)}
/* ---------- Dagräknaren (v3.9) ----------
   Dagens första öppning (ny dag kl 04:00): vita Edge morphar till "Day N-1", som rullar till "Day N" som en vägmätare
   (bara siffrorna som ändras rullar, högerifrån), sedan tonas preloadern ut. Inte för nya användare (guiden) eller dag 1. */
function plDayN(){if(RM()||S.ob===0)return 0;const t=today();if(S.plDay===t)return 0;const n=diffDays(S.start,t)+1;return n>=2?n:0}
function plMorph(n){
  const el=document.getElementById('pl'),ps=el&&el.querySelector('.pl-s');if(!ps||!ps.animate)return Promise.resolve(null);
  ps.getAnimations().forEach(a=>a.cancel());
  const a=String(n-1),b=String(n),pa=a.padStart(b.length,' ');let h='';
  for(let i=0;i<b.length;i++)h+=pa[i]===b[i]?b[i]:`<span class="oc"><span><b>${pa[i]===' '?'&nbsp;':pa[i]}</b><b>${b[i]}</b></span></span>`;
  const d=document.createElement('div');d.className='pl-d';d.setAttribute('aria-hidden','true');d.innerHTML=`${$t('Day {0}','')}&nbsp;${h}<span class="om"></span>`;ps.appendChild(d);
  /* Varje rullande kolumn börjar lika bred som gårdagens siffra och glider till dagens, så att raden centreras mjukt */
  const m=d.querySelector('.om'),wid=c=>{if(c===' ')return 0;m.textContent=c;return m.getBoundingClientRect().width};
  const cols=[...d.querySelectorAll('.oc')].map(c=>{const [o,nw]=c.querySelectorAll('b');const w0=wid(o.textContent.trim()||' '),w1=wid(nw.textContent);c.style.width=w0+'px';return{c,s:c.firstChild,w0,w1}});
  const e={duration:300,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'};
  el.querySelectorAll('.pl-w').forEach(w=>{w.style.transform='translateY(-50%)';w.style.opacity='1';w.style.animation='none';w.animate([{opacity:1,transform:'translateY(-50%) scale(1)'},{opacity:0,transform:'translateY(-50%) scale(.9)'}],{...e,duration:240})});
  const an=d.animate([{opacity:0,transform:'translateY(-50%) scale(1.1)'},{opacity:1,transform:'translateY(-50%) scale(1)'}],{...e,delay:60});
  return an.finished.then(()=>cols,()=>cols);
}
function plRoll(cols){
  if(!cols||!cols.length)return Promise.resolve();
  const last=cols.length-1;
  return Promise.all(cols.map((o,i)=>{const t={duration:520,delay:(last-i)*70,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'};
    o.c.animate([{width:o.w0+'px'},{width:o.w1+'px'}],t);
    return o.s.animate([{transform:'translateY(0)'},{transform:'translateY(-50%)'}],t).finished.catch(()=>{})}));
}
