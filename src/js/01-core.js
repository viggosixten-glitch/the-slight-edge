const HEROES=[];
let HIDX=null;
const PAL={
  aqua:'--g1:12,120,190;--g2:22,190,210;--g3:120,240,215',
  violet:'--g1:96,32,240;--g2:196,48,200;--g3:255,105,170',
  blue:'--g1:28,62,225;--g2:40,140,255;--g3:96,230,240',
  green:'--g1:10,160,66;--g2:16,217,91;--g3:70,236,128',
  fire:'--g1:220,30,55;--g2:255,120,25;--g3:255,215,70',
  dim:'--g1:40,44,62;--g2:58,62,84;--g3:88,92,116'
};
const HEROGLOW=[];
/* Exempelbild i hjälten tills man lagt in egna */
const DEF_HERO=null;
/* Egna bilder från kamerarullen (sparas i telefonen, följer med i backupfilen) */
const IMGK='lifedesigner:img';
/* Bilderna ligger i IndexedDB (inte localStorage, vars ca 5 MB annars fylls av bilderna så att resten av datan inte kan sparas).
   imgLoad() läser in dem i minnet före första render och flyttar över gamla bilder från localStorage. */
let IMGS=[],imgIDB=false,IDB=null;
const idbOpen=()=>IDB||(IDB=new Promise((res,rej)=>{if(!window.indexedDB)return rej(new Error('idb'));const r=indexedDB.open('edge',1);r.onupgradeneeded=()=>r.result.createObjectStore('kv');
  r.onsuccess=()=>{const db=r.result;db.onclose=()=>{IDB=null};db.onversionchange=()=>{db.close();IDB=null};res(db)};r.onerror=()=>rej(r.error)}));
/* iOS stänger databasen när appen legat i bakgrunden (t.ex. medan man väljer bild). Då öppnas den på nytt och försöket görs om en gång (v3.26). */
async function idbTry(f){for(let i=0;;i++){try{return await f(await idbOpen())}catch(e){if(i||(e&&e.name==='QuotaExceededError'))throw e;const p=IDB;IDB=null;if(p)p.then(db=>db.close()).catch(()=>{})}}}
const kvGet=k=>idbTry(db=>new Promise((res,rej)=>{const q=db.transaction('kv').objectStore('kv').get(k);q.onsuccess=()=>res(q.result);q.onerror=()=>rej(q.error)}));
const kvSet=(k,v)=>idbTry(db=>new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').put(v,k);tx.oncomplete=()=>res();tx.onerror=tx.onabort=()=>rej(tx.error||new Error('idb'))}));
async function imgLoad(){let ls=[];try{const a=JSON.parse(localStorage.getItem(IMGK)||'[]');if(Array.isArray(a))ls=a}catch(e){}
  try{const v=await kvGet(IMGK);let L=Array.isArray(v)?v:[];
    if(ls.length){const ids=new Set(L.map(x=>x.id));L=[...L,...ls.filter(x=>!ids.has(x.id))];await kvSet(IMGK,L);try{localStorage.removeItem(IMGK)}catch(e){}}
    IMGS=L;imgIDB=true}catch(e){IMGS=ls;imgIDB=false}}
async function imgSave(L){if(imgIDB)await kvSet(IMGK,L);else localStorage.setItem(IMGK,JSON.stringify(L));IMGS=L.slice()}
function imgList(){return IMGS.slice()}
function heroPick(){const L=imgList();if(!L.length){HIDX=null;return null}
  if(HIDX!==null){const f=L.find(x=>x.id===HIDX);if(f)return f}
  let seen=[];try{seen=JSON.parse(localStorage.getItem('lifedesigner:h')||'[]')}catch(e){}
  const pool=L.filter(x=>!seen.includes(x.id)),pick=(pool.length?pool:L)[Math.floor(Math.random()*(pool.length||L.length))];
  HIDX=pick.id;seen=[...seen.filter(id=>L.some(x=>x.id===id)),pick.id].slice(-Math.max(1,L.length-1));
  try{localStorage.setItem('lifedesigner:h',JSON.stringify(seen))}catch(e){}return pick}
function heroGlow(){const p=heroPick();return p&&p.c?p.c:'62,62,80'}
function heroSrc(){const p=heroPick();return p?p.d:''}
function heroURL(){return heroSrc()}
/* Bild → JPEG max 2000 px (~450 kB, v3.26: skarp på 3x-skärm, utan IndexedDB 1200 px) + medelfärg till skenet */
const imgRead=file=>new Promise((res,rej)=>{const u=URL.createObjectURL(file),im=new Image();im.onload=()=>res([im,u]);im.onerror=()=>{URL.revokeObjectURL(u);rej(new Error('bild'))};im.src=u});
async function imgShrink(file,max){
  let im,u=null;try{[im,u]=await imgRead(file)}catch(e){if(!window.createImageBitmap)throw e;im=await createImageBitmap(file)}
  try{const W=im.naturalWidth||im.width,H=im.naturalHeight||im.height,M=max||(imgIDB?2000:1200);if(!W||!H)throw new Error('bild');
    const cv=(m,cap)=>{const k=Math.min(1,m/Math[cap](W,H)),c=document.createElement('canvas');c.width=Math.round(W*k);c.height=Math.round(H*k);c.getContext('2d').drawImage(im,0,0,c.width,c.height);return c};
    const c=cv(M,'max'),th=cv(300,'min'),t=document.createElement('canvas');t.width=t.height=8;const tx=t.getContext('2d');tx.drawImage(th,0,0,8,8);const px=tx.getImageData(0,0,8,8).data;let r=0,g=0,b=0;for(let i=0;i<px.length;i+=4){r+=px[i];g+=px[i+1];b+=px[i+2]}
    const n=px.length/4;return{id:'i'+Date.now().toString(36)+Math.random().toString(36).slice(2,6),d:c.toDataURL('image/jpeg',M>1200?.82:.74),t:th.toDataURL('image/jpeg',.72),c:[r,g,b].map(v=>Math.round(v/n)).join(',')}}
  finally{if(u)URL.revokeObjectURL(u);else if(im.close)im.close()}}
/* En bild som inte går att läsa hoppas över, de andra läggs till ändå. Ryms bilden inte provas en mindre. Går det inte att spara alls visas bilden ändå, och det sägs rakt ut. */
async function imgAdd(files){if(!imgIDB)await imgLoad();const L=imgList();let added=0,bad=0,full=false,lost=false;
  for(const f of [...files]){if(L.length>=12){full=true;break}
    let it;try{it=await imgShrink(f)}catch(e){bad++;logErr('img-read',e);continue}
    try{await imgSave([...L,it])}
    catch(e){logErr('img-save',e);try{it=await imgShrink(f,1200);await imgSave([...L,it])}catch(e2){lost=true;IMGS=[...L,it]}}
    L.push(it);added++}
  if(added){HIDX=L[L.length-1].id;render();vib(10)}
  const m=lost?$t('The photo is shown now but could not be saved on this phone'):full?$t('Max 12 photos'):bad?$t('Could not read that photo'):added>1?$t('{0} photos added',added):added?$t('Photo added'):'';if(m)toast(m);
  return added}
function imgPick(after){const i=document.createElement('input');i.type='file';i.accept='image/*';i.multiple=true;i.style.cssText='position:fixed;left:0;top:0;width:1px;height:1px;opacity:0;pointer-events:none';document.body.appendChild(i);
  i.oncancel=()=>i.remove();i.onchange=async()=>{const n=i.files&&i.files.length?await imgAdd(i.files):0;i.remove();after&&after(n)};i.click()}
function imgSheet(){
  const L=imgList();if(!L.length){imgPick();return}
  sheet(`<h3>${$t('Your photos')}</h3><p>${$t('What drives you. One photo is shown per day. Photos stay on this phone and are included in backups.')}</p>
    <div class="imgg">${L.map(x=>`<div class="imgt" data-id="${esc(x.id)}"><img src="${x.t||x.d}" alt="" decoding="async"><button data-x="rm" aria-label="${$t('Remove photo')}">${ico('x',14)}</button></div>`).join('')}</div>
    <div class="acts"><button class="btn" data-x="no">${$t('Done')}</button><button class="btn fill" data-x="add" style="background:var(--tx)" ${L.length>=12?'disabled':''}>${L.length>=12?$t('Max 12 photos'):$t('Add photo')}</button></div>`,
  o=>{o.querySelector('[data-x=no]').onclick=()=>o.remove();
    o.querySelector('[data-x=add]').onclick=()=>{o.remove();imgPick()};
    o.querySelectorAll('[data-x=rm]').forEach(b=>b.onclick=async()=>{const t=b.closest('.imgt'),id=t.dataset.id,all=imgList(),it=all.find(x=>x.id===id),ix=all.indexOf(it);
      try{await imgSave(all.filter(x=>x.id!==id))}catch(e){saveFail();return}t.remove();if(HIDX===id)HIDX=null;render();
      showUndo($t('Photo removed'),async()=>{const a=imgList();a.splice(Math.min(ix,a.length),0,it);try{await imgSave(a)}catch(e){saveFail();return}HIDX=it.id;render()})})});
}

/* Ögonblicksbild av Påminnelser – uppdateras av Claude i chatten */
const REM={lists:[{items:[]}]};


const Q=$l([
["Easy to do. Easy not to do.","The Slight Edge principle"],
["Every day you stand on one of two curves. Choose the one going up.","The Slight Edge principle"],
["You don't see the result of one day. You see the result of 365.","The Slight Edge principle"],
["What makes you successful is simple. That is exactly why most people skip it.","The Slight Edge principle"],
["Small errors in judgment, repeated every day, are the whole explanation for failure.","The Slight Edge principle"],
["Time is the multiplier. Your daily choices are the stake.","The Slight Edge principle"],
["Success is a process, not an event.","The Slight Edge principle"],
["No single day decides it. All the days together do.","The Slight Edge principle"],
["Success is nothing more than a few simple disciplines, practiced every day.","Jim Rohn"],
["We must all suffer one of two things: the pain of discipline or the pain of regret.","Jim Rohn"],
["Discipline is the bridge between goals and accomplishment.","Jim Rohn"],
["Motivation is what gets you started. Habit is what keeps you going.","Jim Rohn"],
["Don't wish it were easier. Wish you were better.","Jim Rohn"],
["Work harder on yourself than you do on your job.","Jim Rohn"],
["If you are not willing to risk the usual, you will have to settle for the ordinary.","Jim Rohn"],
["Either you run the day or the day runs you.","Jim Rohn"],
["Income seldom exceeds personal development.","Jim Rohn"],
["Take care of your body. It's the only place you have to live.","Jim Rohn"],
["If you really want to do something, you'll find a way. If you don't, you'll find an excuse.","Jim Rohn"],
["Success is not to be pursued; it is to be attracted by the person you become.","Jim Rohn"],
["Formal education will make you a living; self-education will make you a fortune.","Jim Rohn"],
["Don't let your learning lead to knowledge. Let your learning lead to action.","Jim Rohn"],
["Your life does not get better by chance, it gets better by change.","Jim Rohn"],
["Every discipline affects every other discipline.","Jim Rohn"],
["Discipline weighs ounces while regret weighs tons.","Jim Rohn"],
["The few who do are the envy of the many who only watch.","Jim Rohn"],
["If you don't design your own life plan, chances are you'll fall into someone else's plan.","Jim Rohn"],
["Learn how to be happy with what you have while you pursue all that you want.","Jim Rohn"],
["Time is more valuable than money. You can get more money, but you cannot get more time.","Jim Rohn"],
["For things to change, you have to change.","Jim Rohn"],
["Give whatever you are doing and whoever you are with the gift of your attention.","Jim Rohn"],
["I am not what happened to me, I am what I choose to become.","Carl Jung"],
["Until you make the unconscious conscious, it will direct your life and you will call it fate.","Carl Jung"],
["Who looks outside, dreams; who looks inside, awakes.","Carl Jung"],
["The privilege of a lifetime is to become who you truly are.","Carl Jung"],
["No tree, it is said, can grow to heaven unless its roots reach down to hell.","Carl Jung"],
["Everything that irritates us about others can lead us to an understanding of ourselves.","Carl Jung"],
["There is no coming to consciousness without pain.","Carl Jung"],
["We cannot change anything until we accept it.","Carl Jung"],
["Your vision will become clear only when you can look into your own heart.","Carl Jung"],
["In all chaos there is a cosmos, in all disorder a secret order.","Carl Jung"],
["Man needs difficulties; they are necessary for health.","Carl Jung"],
["Knowing your own darkness is the best method for dealing with the darknesses of other people.","Carl Jung"],
["Nothing lasts, nothing is finished, and nothing is perfect.","Richard Powell, on wabi-sabi"],
["The imperfect, the impermanent and the incomplete are beautiful too.","Wabi-sabi"],
["What breaks and is mended with gold becomes stronger than before.","Kintsugi"],
["Fall seven times, stand up eight.","Japanese proverb"],
["Even monkeys fall from trees.","Japanese proverb"],
["Continuance is power.","Japanese proverb"],
["Dust amassed will make a mountain.","Japanese proverb"],
["Beginning is easy, continuing is hard.","Japanese proverb"],
["Vision without action is a daydream. Action without vision is a nightmare.","Japanese proverb"],
["The bamboo that bends is stronger than the oak that resists.","Japanese proverb"],
["A journey of a thousand miles begins with a single step.","Lao Tzu"],
["Nature does not hurry, yet everything is accomplished.","Lao Tzu"],
["Dripping water hollows out stone.","Ovid"],
["We are what we repeatedly do. Excellence, then, is not an act, but a habit.","Will Durant, on Aristotle"],
["Waste no more time arguing what a good man should be. Be one.","Marcus Aurelius"],
["What stands in the way becomes the way.","Marcus Aurelius"],
["Very little is needed to make a happy life; it is all within yourself.","Marcus Aurelius"],
["You have power over your mind, not outside events. Realize this, and you will find strength.","Marcus Aurelius"],
["It is not that we have a short time to live, but that we waste a lot of it.","Seneca"],
["Luck is what happens when preparation meets opportunity.","Seneca"],
["Begin at once to live.","Seneca"],
["Difficulties strengthen the mind, as labor does the body.","Seneca"],
["First say to yourself what you would be; and then do what you have to do.","Epictetus"],
["No man is free who is not master of himself.","Epictetus"],
["Well-being is realized by small steps, but is truly no small thing.","Zeno of Citium"],
["It does not matter how slowly you go as long as you do not stop.","Confucius"],
["The man who moves a mountain begins by carrying away small stones.","Confucius"],
["Drop by drop is the water pot filled.","Buddha"],
["Great things are not done by impulse, but by a series of small things brought together.","Vincent van Gogh"],
["Success is the sum of small efforts, repeated day in and day out.","Robert Collier"],
["Small deeds done are better than great deeds planned.","Peter Marshall"],
["You will never change your life until you change something you do daily.","John C. Maxwell"],
["The secret of your success is found in your daily routine.","John C. Maxwell"],
["Chains of habit are too light to be felt until they are too heavy to be broken.","Samuel Johnson"],
["The best time to plant a tree was 20 years ago. The second best time is now.","Chinese proverb"],
["Someone's sitting in the shade today because someone planted a tree a long time ago.","Warren Buffett"],
["Do what you can, with what you have, where you are.","Theodore Roosevelt"],
["Well done is better than well said.","Benjamin Franklin"],
["Energy and persistence conquer all things.","Benjamin Franklin"],
["An investment in knowledge pays the best interest.","Benjamin Franklin"],
["Lost time is never found again.","Benjamin Franklin"],
["What you do every day matters more than what you do once in a while.","Gretchen Rubin"],
["You do not rise to the level of your goals. You fall to the level of your systems.","James Clear"],
["Every action you take is a vote for the type of person you wish to become.","James Clear"],
["Habits are the compound interest of self-improvement.","James Clear"],
["The expert in anything was once a beginner.","Helen Hayes"],
["Discipline equals freedom.","Jocko Willink"],
["Amateurs sit and wait for inspiration, the rest of us just get up and go to work.","Stephen King"],
["Simplicity is the ultimate sophistication.","Leonardo da Vinci"],
["Knowing is not enough; we must apply. Being willing is not enough; we must do.","Leonardo da Vinci"],
["Perfection is achieved not when there is nothing more to add, but when there is nothing left to take away.","Antoine de Saint-Exupéry"],
["Do the thing and you shall have the power.","Ralph Waldo Emerson"],
["The creation of a thousand forests is in one acorn.","Ralph Waldo Emerson"],
["Go confidently in the direction of your dreams. Live the life you have imagined.","Henry David Thoreau"],
["The unexamined life is not worth living.","Socrates"],
["Rome wasn't built in a day.","Proverb"],
["Most people overestimate what they can do in one year and underestimate what they can do in ten years.","Attributed to Bill Gates"],
["Patience is bitter, but its fruit is sweet.","Attributed to Jean-Jacques Rousseau"]
]);

/* Inbakad data – uppdateras av Claude vid varje bygge */
const BAKED={};

/* ---------- datum ---------- */
const pad=n=>String(n).padStart(2,'0');
const keyOf=d=>d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate());
const parseKey=k=>{const[y,m,d]=k.split('-').map(Number);return new Date(y,m-1,d,12)};
const addDays=(k,n)=>{const d=parseKey(k);d.setDate(d.getDate()+n);return keyOf(d)};
const diffDays=(a,b)=>Math.round((parseKey(b)-parseKey(a))/864e5);
/* Ny dag kl 04:00 på väggklockan. Förr drogs 4 timmar av, vilket gav dagbyte 05:00 natten sommartid börjar och 03:00 natten den slutar */
const today=()=>{const n=new Date(),k=keyOf(n);return n.getHours()<4?addDays(k,-1):k};
const MON=$l(['January','February','March','April','May','June','July','August','September','October','November','December']);
const DOW=$l(['Sunday','Monday','Tuesday','Wednesday','Thursday','Friday','Saturday']);
const monthName=mk=>MON[+mk.slice(5,7)-1];
const ordn=n=>LANG==='sv'?n+(/^[12]$/.test(n%10)&&n%100!==11&&n%100!==12?':a':':e'):n+(n%100>=11&&n%100<=13?'th':['th','st','nd','rd','th','th','th','th','th','th'][n%10]);
/* Valuta: väljs i Inställningar. Symbol före eller efter, och tusentalsavgränsare som i valutans land. */
const CUR={SEK:['kr',0,'sv-SE',$t('Swedish krona')],NOK:['kr',0,'nb-NO',$t('Norwegian krone')],DKK:['kr',0,'da-DK',$t('Danish krone')],EUR:['€',1,'en-IE',$t('Euro')],GBP:['£',1,'en-GB',$t('British pound')],CHF:['CHF',1,'de-CH',$t('Swiss franc')],PLN:['zł',0,'pl-PL',$t('Polish złoty')],USD:['$',1,'en-US',$t('US dollar')]};
const curOf=()=>CUR[(S&&S.cur)||'SEK']||CUR.SEK,CS=()=>curOf()[0];
function curGuess(){const l=(navigator.language||'').toLowerCase();return /^sv/.test(l)?'SEK':/^(nb|nn|no)/.test(l)?'NOK':/^da/.test(l)?'DKK':/^en-gb/.test(l)?'GBP':/^(de-ch|fr-ch|it-ch)/.test(l)?'CHF':/^pl/.test(l)?'PLN':/^en(-us)?$/.test(l)?'USD':'EUR'}
const kr=n=>{const c=curOf(),v=Math.round(n||0),a=Math.abs(v).toLocaleString(c[2]).replace(/\s/g,'\u00a0'),m=v<0?'−':'';return c[1]?m+c[0]+a:m+a+'\u00a0'+c[0]};
const dec=(n,d=1)=>n.toLocaleString(LANG==='sv'?'sv-SE':'en-US',{minimumFractionDigits:d,maximumFractionDigits:d,useGrouping:false});
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));

/* ---------- lagring ---------- */
const KEY='lifedesigner:v1',APP_V='3.26';
let S=null, ui={range:'30',tab:0,cost:'priv',chart:'edge',tl:{},anim:'',canim:'',page:2,pday:'t',phv:'w',pwk:0,pmo:0,prr:'30',openEx:{}}, storageOK=false, undoT=null, lastDel=null, noClick=0;
function fresh(){const t=today();return{v:DATA_V,start:t,r3:t,north:'',target:addDays(t,365),goal:3,doneLog:{},fixed:[],bizFixed:[],invoices:[],days:{},salary:null,revenue:{},refl:{},salarySnooze:null}}
const MAIN_KEYS=['start','startV','north','target','goal','goalHist','doneLog','fixed','bizFixed','invoices','salary','salaryHist','revenue','refl','salarySnooze','rem','archive','logs','gsolved','gsteps','bestStreak','lastExport','doneAt','stairSeen','goals','pctDay','poffDay','tom','tomPre','ob','biz','payDay','cur','plDay','lang','r3','hp','qOff','why'];
let loaded=false,saveT=null,saving=Promise.resolve();
const clone=o=>JSON.parse(JSON.stringify(o));
/* ---------- Lagring (sedan v3.12) ----------
   Allt går genom store. Varje dokument skrivs till IndexedDB (stort, beständigt) och speglas i localStorage
   (synkront, hinner skrivas när appen sveps bort). Vid start vinner den nyaste kopian (tidsstämpel t).
   Dokument: main = S, gym = {G,L}, pr = {PR,PRD}, pb = PB. Ett native-lager kan senare ersätta backend utan att resten ändras. */
const DOCS={main:'lifedesigner:v1',gym:'lifedesigner:gym',pr:'lifedesigner:pr',pb:'lifedesigner:pb'};
const store={mem:{},last:{},ok:false,idb:false,ls:false,
  async init(){
    try{localStorage.setItem('lifedesigner:t','1');this.ls=true}catch(e){logErr('ls',e)}
    for(const k of Object.keys(DOCS)){
      let a=null,b=null;
      if(this.ls){try{const r=localStorage.getItem('edge:'+k);if(r)a=JSON.parse(r);else{const o=localStorage.getItem(DOCS[k]);if(o)a={t:0,d:JSON.parse(o)}}}catch(e){logErr('ls-read '+k,e)}}
      try{b=await kvGet('doc:'+k);this.idb=true}catch(e){logErr('idb-read '+k,e)}
      const w=(b&&a)?(b.t>=a.t?b:a):(b||a);if(w)this.mem[k]=w.d;
    }
    this.ok=this.ls||this.idb;
    try{if(navigator.storage&&navigator.storage.persist)navigator.storage.persist().catch(()=>{})}catch(e){}
  },
  get(k){return this.mem[k]},
  /* Sparar ett dokument. Lyckas minst en av kopiorna räknas det som sparat. */
  async set(k,d){
    const j=JSON.stringify(d);if(j===this.last[k])return true;
    const t=Date.now(),w=`{"t":${t},"d":${j}}`;let okL=false,okI=false;
    if(this.ls){try{localStorage.setItem('edge:'+k,w);okL=true;if(DOCS[k])localStorage.removeItem(DOCS[k])}catch(e){try{localStorage.removeItem('edge:'+k)}catch(e2){}logErr('ls-write '+k,e)}}
    try{await kvSet('doc:'+k,{t,d:JSON.parse(j)});okI=true;this.idb=true}catch(e){logErr('idb-write '+k,e)}
    if(okL||okI){this.last[k]=j;saveOk();return true}
    saveFail();return false;
  }
};
/* Schemaversion: S.v. Varje migrering tar datan från version v till v+1 och körs vid start och vid import */
const DATA_V=2;
const MIG={
  /* v3.11 och äldre → 2: samlar det som förut migrerades utspritt i koden */
  1(){['fixed','bizFixed'].forEach(k=>(S[k]||[]).forEach(f=>{if(!f.d){const n=(f.n||'').toLowerCase(),hit=CF_PH.find(([x])=>n.includes(x));f.d=hit?hit[1]:1}}));
    if(!Array.isArray(S.invoices))S.invoices=[];
    if(PR&&Array.isArray(PR.list))PR.list.forEach(p=>{if(p.c&&PCOLOLD[p.c]&&!PCOL.some(c=>c[0]===p.c))p.c=pcNear(PCOLOLD[p.c],PR.list.filter(q=>q!==p&&!PCOLOLD[q.c]).map(q=>q.c));if(!p.c)p.c=prNextCol(p);if(p.freq==='w'&&!p.u)p.u='n'})}
};
function runMigrations(){let v=+S.v||1;if(v>=DATA_V){S.v=v;return false}
  while(v<DATA_V){try{MIG[v]()}catch(e){logErr('migrate '+v,e)}v++}
  S.v=DATA_V;return true}
async function initStorage(){
  const imgP=imgLoad().catch(()=>{});
  try{await store.init()}catch(e){logErr('init',e)}
  storageOK=store.ok?'local':false;
  const m=store.get('main');if(m){Object.assign(S,m);S.v=+m.v||1}else obNew();
  if(langSync())await new Promise(()=>{});
  loadGym(store.get('gym'));loadPR(store.get('pr'));loadPB(store.get('pb'));
  if(!S.rem)S.rem=clone(REM.lists[0].items);
  if(!S.cur)S.cur=S.ob===0?curGuess():'SEK';
  /* Kopia av datan som den var innan en uppgradering ändrar den (syns i Restore som Before update) */
  if(m&&(+S.v||1)<DATA_V)await snapTake('x-migrate');
  if(runMigrations()&&m){save();gsave();prsave();pbsave()}
  checkData();
  await imgP;
  loaded=true;
}
async function flush(){
  if(!loaded||!storageOK)return;
  await store.set('main',S);
  widgetPush();
}
/* ---------- Native-förberedelse (sedan v3.12) ----------
   NATIVE: sant när appen körs i ett iOS-skal (Capacitor). Webben fungerar som förut.
   isPro(): allt är upplåst på webben. edge:pro=0 i localStorage låser, för att testa en framtida betalvägg.
   widgetData(): det en hemskärmswidget visar. Sparas som eget dokument; native-lagret kopierar det till appgruppen. */
const NATIVE=!!(window.Capacitor&&Capacitor.isNativePlatform&&Capacitor.isNativePlatform());
function isPro(){try{const t=localStorage.getItem('edge:pro');if(t!=null)return t==='1'}catch(e){}return NATIVE?!!(window.EdgeNative&&EdgeNative.pro):true}
function widgetData(){return dcScope(()=>{const t=today(),c=curveNow();
  return{v:1,day:diffDays(S.start,t)+1,date:t,pct:+((c[c.length-1]-1)*100).toFixed(1),
    questions:answered(t),done:doneCount(t),goal:goalOn(t),streak:streakDaysNow(),
    todo:(S.rem||[]).filter(r=>!S.doneLog[r.id]).slice(0,3).map(r=>r.t),updated:Date.now()}})}
function widgetPush(){try{const w=widgetData();store.set('widget',w);if(window.EdgeNative&&EdgeNative.widget)EdgeNative.widget(w)}catch(e){logErr('widget',e)}}
/* Misslyckad sparning visas (förr svaldes felet tyst och ändringen försvann vid nästa start) */
let saveErrAt=0;const SERR=$t("Your latest changes couldn't be saved. Storage is full. Export a backup in Settings.");
function saveFail(){ui.saveErr=true;const n=Date.now();if(n-saveErrAt>20000){saveErrAt=n;toast($t("Couldn't save. Storage is full. Export a backup in Settings."))}const sg=document.querySelector('#app .sig');if(sg&&!document.querySelector('#app .warnbar.serr')){const w=document.createElement('div');w.className='warnbar serr';w.textContent=SERR;sg.before(w)}}
function saveOk(){if(ui.saveErr){ui.saveErr=false;const w=document.querySelector('#app .warnbar.serr');if(w)w.remove()}}
/* Fellogg i telefonen (sedan v3.12): de 100 senaste felen, följer med backupen. Inget lämnar telefonen. */
const ERRK='edge:log';
function errLog(){try{const a=JSON.parse(localStorage.getItem(ERRK)||'[]');return Array.isArray(a)?a:[]}catch(e){return []}}
function logErr(w,e){try{const a=errLog();a.push({t:new Date().toISOString(),w:String(w).slice(0,60),m:String((e&&(e.message||e.name))||e).slice(0,200)});localStorage.setItem(ERRK,JSON.stringify(a.slice(-100)))}catch(x){}}
window.addEventListener('error',e=>logErr('js',e.error||e.message));
window.addEventListener('unhandledrejection',e=>logErr('promise',e.reason));
/* Kontroll vid start (sedan v3.12): lagar datum och trasiga dagar, loggar det som ändrats */
const isKey=k=>typeof k==='string'&&/^\d{4}-\d{2}-\d{2}$/.test(k)&&!isNaN(parseKey(k));
function checkData(){const t=today();let fix=[];
  if(!S.days||typeof S.days!=='object'||Array.isArray(S.days)){S.days={};fix.push('days')}
  for(const k of Object.keys(S.days)){const d=S.days[k];if(!isKey(k)||!d||typeof d!=='object'){delete S.days[k];fix.push('day '+k)}else if(!Array.isArray(d.h))d.h=[]}
  if(!S.doneLog||typeof S.doneLog!=='object'){S.doneLog={};fix.push('doneLog')}
  for(const id of Object.keys(S.doneLog))if(!isKey(S.doneLog[id])){delete S.doneLog[id];fix.push('done '+id)}
  if(!isKey(S.start)||S.start>t){const ks=[...Object.keys(S.days),...Object.values(S.doneLog)].filter(k=>k<=t).sort();S.start=ks[0]||t;fix.push('start')}
  if(!isKey(S.target))S.target=addDays(t,365);
  if(!(+S.goal>0))S.goal=3;
  if(!Array.isArray(S.rem))S.rem=[];
  if(!isKey(S.r3)||S.r3<S.start)S.r3=S.r3?S.start:t;if(!S.hp||typeof S.hp!=='object')S.hp={};
  if(PR&&Array.isArray(PR.list))PR.list.forEach(p=>{if(!isKey(p.start)){p.start=S.start;fix.push('habit '+p.id)}});
  /* Ditt why (v3.20) låg förut som svar i varje dags frågor: det senaste följer med */
  if(typeof S.why!=='string'){const d=Object.keys(S.days).filter(k=>S.days[k].a&&(S.days[k].a.why||'').trim()).sort().pop();S.why=d?S.days[d].a.why.trim():''}
  hbFreeze();
  if(fix.length){logErr('checkData',fix.slice(0,20).join(', '));if(loaded||store.ok){save();prsave()}}
  return fix}
function save(){clearTimeout(saveT);saveT=setTimeout(()=>{saving=saving.then(flush)},600)}
/* Spara direkt när appen göms. iOS skickar inte alltid pagehide när man sveper bort en hemskärmsapp, men visibilitychange kommer före */
function onHide(f){window.addEventListener('pagehide',f);document.addEventListener('visibilitychange',()=>{if(document.visibilityState==='hidden')f()})}
onHide(()=>{if(saveT){clearTimeout(saveT);saveT=null;flush()}});

/* ---------- data ---------- */
const getDay=k=>S.days[k]||null;
function day(k){if(!S.days[k])S.days[k]={h:[]};return S.days[k]}
const QS=[
 {k:'top3',q:$t('What’s the one thing today?'),h:$t('Today')},
 /* Tredje morgonfrågan (v3.24): ditt why, varje dag. x = varför den ställs. Discipline och Growth frågas inte, men finns kvar för gamla svar. */
 {k:'why',q:$t('Why are you doing this?'),x:$t('When you know why you do it, it gets easier to do.'),h:$t('Why')},
 {k:'disc',q:$t('What will you do even if you don’t feel like it?'),h:$t('Discipline')},
 {k:'self',q:$t('How are you working on yourself today?'),s:$t('Work harder on yourself than on your job.'),ph:$t('Today I am improving…'),h:$t('Growth')}
];
const STOP=['och','att','med','för','till','den','det','ett','en','min','minuter','timmar','timme','tim','igar','igår','som','har','jag','var','gjorde','pa','på','av','nya','ny'];
const toks=s=>s.toLowerCase().replace(/[^a-zå-ö0-9\s]/g,' ').split(/\s+/).filter(w=>w.length>2&&!/^\d+$/.test(w)&&!STOP.includes(w));
function parseMin(s){let m=s.match(/(\d+(?:[.,]\d+)?)\s*(h|tim|timme|timmar)\b/i);if(m)return Math.round(parseFloat(m[1].replace(',','.'))*60);
  m=s.match(/(\d+)\s*(min|minuter|m)\b/i);return m?+m[1]:0}
const fmtMin=m=>m>=60?`${Math.floor(m/60)} h${m%60?' '+(m%60)+' min':''}`:`${m} min`;
function addLog(text){
  const t=text.trim();if(!t)return;
  const tk=toks(t);let gid=null,best=0;
  (S.logs||[]).forEach(e=>{const o=toks(e.t),i=o.filter(w=>tk.includes(w)).length,sc=i/Math.max(1,Math.min(o.length,tk.length));
    if(i&&sc>=.5&&sc>best){best=sc;gid=e.gid}});
  S.logs=[{id:newId(),gid:gid||newId(),t,min:parseMin(t),ts:today()},...(S.logs||[])];
}
function groups(){
  const g={};(S.logs||[]).forEach(e=>{const x=g[e.gid]=g[e.gid]||{gid:e.gid,n:0,min:0,t:e.t};x.n++;x.min+=e.min;if(e.t.length<x.t.length)x.t=e.t});
  return Object.values(g).map(x=>({...x,solved:!!(S.gsolved||{})[x.gid]}));
}
const solvedMin=()=>groups().filter(x=>x.solved).reduce((s,x)=>s+x.min,0);
const answered=k=>!!(S.days[k]&&S.days[k].q);
/* Sviten (v3.19): minst en hel del av ringen, alltså frågorna, alla to-dos eller alla habits */
const dayWon=k=>dayParts(k).some(x=>x>=1);
function streakDays(){return dcScope(streakDaysNow)}
function streakDaysNow(){
  let k=today(),n=0;
  if(!dayWon(k))k=addDays(k,-1);
  while(k>=S.start&&dayWon(k)){n++;k=addDays(k,-1)}
  return n;
}
function bumpBest(){const s=streakDays();if(s>(S.bestStreak||0)){S.bestStreak=s;return true}return false}
/* En tom dag ger −1 % (även bakåt i historiken). Idag räknas bara uppåt tills dagen är slut. */
/* Dagsmålet som gällde dag k. S.goalHist = [{from,g}] sparas när målet ändras, så att gamla dagar inte räknas om */
function goalOn(k){const h=S.goalHist;if(!h||!h.length)return S.goal;let g=h[0].g;for(const x of h){if(x.from<=k)g=x.g;else break}return g}
/* Dagens andel (v3.18): frågor, to-dos och habits väger lika. To-dos och habits räknas bit för bit: 2 av 3 ger två tredjedelar av sin del.
   Habits-delen är hel när HBGOAL habits är klara (v3.24). Utan klara habits kan ringen aldrig bli full. Gäller från S.r3, så att gamla dagar inte räknas om. */
function dayParts(k){const q=answered(k)?1:0,n=k>=(S.r3||today()),c=doneCount(k)/goalOn(k),r=n?Math.min(1,c):c>=1?1:0,h=n?hbPart(k):null;return h==null?[q,r]:[q,r,h]}
function dayFactor(k){const p=dayParts(k),s=p.reduce((a,b)=>a+b,0);return s>=p.length?1.01:s>0?1+.01*s/p.length:k>=today()?1:.99}
/* Hela dagen klar (+1 %). 9 av 10 habits ger 1,0097, alltså nästan men inte helt */
const isFull=f=>f>1.00999;
/* Antal avbockade per dag. Inom dcScope byggs en karta datum → antal en gång (O(n)), annars gick render igenom hela doneLog för varje dag (O(n²), 2 s vid 3 år) */
let DC=null,DCd=0;
const doneCount=k=>DC?(DC[k]||0):Object.values(S.doneLog).filter(d=>d===k).length;
function dcScope(fn){if(!DCd++){DC={};for(const d of Object.values(S.doneLog))DC[d]=(DC[d]||0)+1}try{return fn()}finally{if(!--DCd)DC=null}}
const sumOf=l=>l.reduce((s,f)=>s+(+f.a||0),0);
const revOf=mk=>{const r=S.revenue[mk];return Array.isArray(r)?sumOf(r):(+r||0)};
const revRows=mk=>{const r=S.revenue[mk];return Array.isArray(r)?r:(r?[{n:'Shopify',a:+r}]:[])};
const fixedSum=()=>sumOf(S.fixed);
function curve(){return dcScope(curveNow)}
function curveNow(){const n=diffDays(S.start,today())+1;const v=[1];for(let j=0;j<n;j++)v.push(v[v.length-1]*dayFactor(addDays(S.start,j)));return v}
let QI=null;
function quote(){
  if(QI===null){
    let seen=[];try{seen=JSON.parse(localStorage.getItem('lifedesigner:q')||'[]')}catch(e){}
    const sv=i=>/[åäöÅÄÖ]|\b(och|att|det|du|är|inte|som)\b/.test(Q[i][0]),pool=Q.map((_,i)=>i).filter(i=>!seen.includes(i)&&!sv(i));
    QI=pool[Math.floor(Math.random()*pool.length)];
    seen=[...seen,QI].slice(-40);
    try{localStorage.setItem('lifedesigner:q',JSON.stringify(seen))}catch(e){}
  }
  return Q[QI];
}
function salaryDue(){
  const t=today(),mk=t.slice(0,7),d=+t.slice(8);
  const prev=addDays(mk+'-01',-1).slice(0,7);
  const want=d>=Math.max(1,PD()-1)?mk:prev;
  if(S.salarySnooze===t)return null;
  if(!S.salary||S.salary.month<want)return want;
  return null;
}

