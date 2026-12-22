/* Röktester: de viktigaste flödena som en användare gör, mot den byggda appen.
   Ny användare (introt), dagens frågor, avbockning, alla fyra sidorna, backup → import, offlinestart och integritet. */
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {serve,browser,openApp,base} from '../lib.mjs';
let srv,b;
before(async()=>{srv=await serve();b=await browser()});
after(async()=>{await b.close();await srv.close()});

function user(){const now=new Date(),d=base(now,30);d.rem=[{id:'r1',t:'Test 1'},{id:'r2',t:'Test 2'},{id:'r3',t:'Test 3'}];d.hintRow=1;return d}

test('ny användare: introt startar och går att stega igenom utan fel',async()=>{
  const a=await openApp(b,srv.url,{});
  const n=await a.page.evaluate(()=>typeof OB_STEPS!=='undefined'?OB_STEPS.length:0);
  assert.ok(n>10,'introt har steg');
  for(let i=1;i<n;i+=3){await a.page.evaluate(i=>obGo(i,1),i);await a.page.waitForTimeout(250)}
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('dagens frågor: alla fyra besvaras och dagen räknas som besvarad',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>openQ());await p.waitForSelector('#qo .qstage input');
  for(const [i,v] of ['Ett','Två','Tre'].entries())await p.fill(`#qo .qstage input[data-i="${i}"]`,v);
  for(let s=0;s<4;s++){
    if(s>0){await p.waitForSelector('#qo .qstage textarea');await p.locator('#qo .qstage textarea').last().fill('Svar '+s)}
    await p.waitForFunction(()=>!document.querySelector('#qo .qnext').disabled);
    await p.click('#qo .qnext');await p.waitForTimeout(500);
  }
  assert.equal(await p.evaluate(()=>answered(today())),true);
  assert.deepEqual(await p.evaluate(()=>day(today()).a.top3),['Ett','Två','Tre']);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('avbockning: en påminnelse bockas av och räknas för idag',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  const before=await p.evaluate(()=>doneCount(today()));
  await p.click('#app .swipe[data-id=r1] .habit');await p.waitForTimeout(900);
  assert.equal(await p.evaluate(()=>doneCount(today())),before+1);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('alla fyra sidorna ritas utan fel',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  for(const i of [0,1,3,2]){await p.evaluate(i=>goPage(i),i);await p.waitForTimeout(700);
    assert.equal(await p.evaluate(()=>document.body.dataset.pg),String(i))}
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('backup → import: allt kommer tillbaka och en kopia sparas före',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>{S.north='Original';S.doneLog.x1=today()});
  const bk=await p.evaluate(()=>JSON.stringify({...backupOf(),img:[]}));
  await p.evaluate(()=>{S.north='Ändrad';delete S.doneLog.x1});
  await p.evaluate(()=>importSheet());await p.waitForSelector('#imp');
  await p.fill('#imp',bk);await p.click('[data-x=ok]');await p.waitForTimeout(500);
  await p.click('[data-x=ok]');await p.waitForTimeout(1200);
  assert.equal(await p.evaluate(()=>S.north),'Original');
  assert.equal(await p.evaluate(()=>S.doneLog.x1),await p.evaluate(()=>today()));
  assert.ok((await p.evaluate(()=>kvKeys())).includes('snap:x-import'));
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('offlinestart: appen startar från service workern utan nät',async()=>{
  const ctx=await b.newContext({viewport:{width:390,height:844}});const p=await ctx.newPage();const errs=[];
  p.on('pageerror',e=>errs.push(String(e)));
  await p.goto(srv.url);await p.evaluate(()=>navigator.serviceWorker.ready);
  await p.waitForFunction(async()=>(await caches.keys()).length>0);
  await ctx.setOffline(true);await p.reload();
  await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded===true,null,{timeout:15000});
  assert.ok(await p.evaluate(()=>document.querySelector('#app').children.length>0||!!document.querySelector('.ob,#ob')));
  assert.deepEqual(errs,[]);await ctx.close();
});

test('integritet: appen anropar inga andra domäner',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  for(const i of [0,1,3,2]){await p.evaluate(i=>goPage(i),i);await p.waitForTimeout(500)}
  await p.evaluate(()=>{settingsSheet()});await p.waitForTimeout(500);
  assert.deepEqual(a.requests,[],'anrop till andra domäner: '+a.requests.join(', '));
  await a.ctx.close();
});

test('habits: ofyllda dagar är bara kontur i habitens färg, inget orange (v3.13)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  const r=await p.evaluate(()=>{const t=today();PR.list.push({id:'hx',t:'Read',kind:'main',freq:'d',per:1,gym:false,c:'edgeviolet',start:addDays(t,-20)});PRD={};renderPr();goPage(1);
    const cells=[...document.querySelectorAll('.prr[data-pid=hx] .pc.miss')];
    return cells.map(c=>{const s=getComputedStyle(c);return {bg:s.backgroundImage+s.backgroundColor,mask:s.maskImage||s.webkitMaskImage||''}})});
  assert.ok(r.length>=3,'missade dagar finns');
  for(const c of r){assert.ok(!/255, 91, 74/.test(c.bg),'inget orange');assert.ok(/gradient/.test(c.mask),'kontur (mask)')}
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('gym: ett loggat set markerar dagen, minikurvan finns och ingen progress-sektion (v3.13, v3.14)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>{const t=today();G.ex=[{id:'e1',cat:'legs',name:'Squat',w:100,sets:3,thr:6,step:2.5}];G.sess={};
    L={[addDays(t,-7)]:{e1:{w:95,r:[6,6,6]}},[addDays(t,-3)]:{e1:{w:97.5,r:[6,6,5]}}};ui.openEx={};renderGym();goPage(3)});
  await p.waitForTimeout(600);
  await p.evaluate(()=>openCat('legs',document.querySelector('#gym [data-part="legs"]')));await p.waitForTimeout(1200);
  /* Ingen småtext i korten (v3.14): bara namnet, minikurvan och seten */
  assert.equal(await p.$('#gv .ex .exn small'),null);assert.ok(await p.$('#gv .ex .exsp'),'minikurvan');
  await p.click('#gv .ex .exh');await p.waitForTimeout(300);
  assert.equal(await p.$('#gv .ex .exm'),null);assert.equal(await p.$('#gv .ex .last'),null);
  /* v3.14: ingen progress-sektion i muskelgrupperna, och sidan går inte att röra i sidled */
  assert.equal(await p.$('#gv .gprog'),null);
  assert.deepEqual(await p.evaluate(()=>{const g=document.getElementById('gv'),c=getComputedStyle(g);return [g.scrollWidth<=g.clientWidth,c.overflowX,c.touchAction]}),[true,'hidden','pan-y']);
  await p.click('#gv .setb[data-i="0"]');await p.waitForTimeout(500);
  await p.evaluate(()=>{const e=G.ex[0],card=document.querySelector('#gv .ex');repSave(e,card,6)});await p.waitForTimeout(800);
  assert.equal(await p.evaluate(()=>!!G.sess[today()]),true,'dagen markerad');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('gym: posen är inzoomad på vald muskelgrupp och statistiken ligger under den (v3.16)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>goPage(3));await p.waitForTimeout(600);
  for(const k of ['chest','back','legs','armar','core']){
    await p.evaluate(k=>openCat(k,document.querySelector(`#gym [data-part="${k==='back'?'chest':k}"]`)),k);await p.waitForTimeout(1200);
    const r=await p.evaluate(k=>{const v=document.querySelector('#gv .gpose svg'),m=v.getScreenCTM(),w=v.parentNode.getBoundingClientRect(),[x,y,bw,bh]=POSE_ZOOM[k],st=document.querySelector('#gv .gpst').getBoundingClientRect();
      return {zoom:POSE_FIG[k].vb[3]*m.d/w.height,l:x*m.a+m.e,r:(x+bw)*m.a+m.e,t:y*m.d+m.f-w.top,b:w.bottom-(y+bh)*m.d-m.f,under:st.top>=w.bottom,vis:getComputedStyle(v).visibility,left:document.querySelectorAll('.pmo').length,W:innerWidth}},k);
    assert.ok(r.zoom>1.5,k+' inzoomad: '+r.zoom);
    assert.ok(r.l>=-1&&r.r<=r.W+1&&r.t>=-1&&r.b>=-1,k+' ryms: '+JSON.stringify(r));
    assert.ok(r.under,k+' statistik under posen');assert.equal(r.vis,'visible');assert.equal(r.left,0);
    await p.evaluate(()=>closeCat());await p.waitForTimeout(1000);
    assert.equal(await p.$('#gv'),null);assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('#gym svg.fig .lnb')).visibility),'visible');
  }
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('gym: tom muskelgrupp visar förslag som lägger till en övning (v3.13)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>{G.ex=[];renderGym();goPage(3)});await p.waitForTimeout(600);
  await p.evaluate(()=>openCat('core',document.querySelector('#gym [data-part="core"]')));await p.waitForTimeout(1200);
  await p.click("#gv .gsug button",{force:true});await p.waitForTimeout(800);
  assert.equal(await p.evaluate(()=>G.ex.filter(e=>e.cat==='core').length),1);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('gym: ett tryck på ett tomt set loggar samma reps som förra gången (v3.13)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>{const t=today();G.ex=[{id:'e1',cat:'legs',name:'Squat',w:100,sets:3,thr:6,step:2.5}];G.sess={};
    L={[addDays(t,-3)]:{e1:{w:100,r:[7,6,5]}}};ui.openEx={};renderGym();goPage(3)});await p.waitForTimeout(600);
  await p.evaluate(()=>openCat('legs',document.querySelector('#gym [data-part="legs"]')));await p.waitForTimeout(1200);
  assert.ok(await p.$('#gv .glamp'),'lampan finns');
  /* Sidtiteln är lika stor som Gym-titeln (40 px) när den får plats */
  assert.equal(await p.$eval('#gv .gmt',x=>getComputedStyle(x).fontSize),'40px');
  await p.click('#gv .qset[data-i="1"]');await p.waitForTimeout(400);
  assert.deepEqual(await p.evaluate(()=>L[today()].e1.r[1]),6);
  assert.equal(await p.evaluate(()=>!!G.sess[today()]),true);
  /* Samma tryck öppnar linjalen direkt, så reps kan ändras utan ett andra tryck (v3.14) */
  assert.ok(await p.evaluate(()=>ui.rul&&ui.rul.id==='e1'&&ui.rul.k==='r'),'linjalen är öppen');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('personbästa: pedestaler, nytt PR ger en ny pedestal (v3.13)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>{const t=today();G.pb=[{id:'p1',n:'Deadlift',kg:180,d:t},{id:'p2',n:'Squat',kg:140,d:t}];renderGym();goPage(3)});await p.waitForTimeout(600);
  await p.evaluate(()=>openCat('pb',document.querySelector('#gym [data-part="pb"]')));await p.waitForTimeout(900);
  assert.equal(await p.$$eval('#gv .ped:not(.ghost)',x=>x.length),2);
  await p.click('#gv .pbadd');await p.waitForTimeout(300);await p.fill('#gv [data-f=n]','Bench press');await p.fill('#gv [data-f=kg]','100');await p.click('#gv [data-g=pbsave]');await p.waitForTimeout(400);
  assert.equal(await p.$$eval('#gv .ped:not(.ghost)',x=>x.length),3);
  /* Ett enda PR: en tom pelare med plus bredvid */
  await p.evaluate(()=>{G.pb=G.pb.slice(0,1);G.pbOrder=null;gvRender()});await p.waitForTimeout(200);
  assert.equal(await p.$$eval('#gv .ped.ghost[data-g=addpb]',x=>x.length),1);
  /* En lång titel krymps bara så mycket som behövs för att få plats mellan knapparna (hur mycket beror på typsnittet) */
  const t=await p.$eval('#gv .gvh h2',x=>[parseFloat(getComputedStyle(x).fontSize),x.scrollWidth<=x.clientWidth+1]);
  assert.ok(t[0]<=40&&t[1],String(t));
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('iOS-toppen: osynlig fast remsa överst så att statusfältet blir svart utan suddig toning (v3.14)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  assert.equal(await p.$('meta[name="apple-mobile-web-app-status-bar-style"]'),null,'inte black-translucent');
  const top=()=>p.evaluate(()=>{const s=document.createElement('style');s.textContent='*{pointer-events:auto!important}';document.head.appendChild(s);const e=document.elementFromPoint(innerWidth/2,4);s.remove();const r=e.getBoundingClientRect(),cs=getComputedStyle(e);return [e.id,cs.position,r.width>=.9*(innerWidth-8),cs.backgroundColor]});
  assert.deepEqual(await top(),['sbstrip','fixed',true,'rgb(8, 8, 11)']);
  await p.evaluate(()=>{renderGym();goPage(3)});await p.waitForTimeout(600);
  await p.evaluate(()=>openCat('pb',document.querySelector('#gym [data-part="pb"]')));await p.waitForTimeout(900);
  assert.equal((await top())[3],'rgb(248, 198, 74)');
  await p.evaluate(()=>closeCat());await p.waitForTimeout(1200);
  assert.equal((await top())[3],'rgb(8, 8, 11)');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('guiden: krysset avslutar hela guiden efter en bekräftelse, muskelgruppens kort blir blå först när lampan lyser (v3.14)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>obStart(true));await p.waitForTimeout(900);
  await p.click('#wk .wkall');await p.waitForTimeout(300);
  assert.ok(await p.evaluate(()=>OB!==null&&!document.querySelector('#wk .wkcf').hidden),'frågar först');
  await p.click('#wk .wkcf-no');assert.ok(await p.evaluate(()=>OB!==null),'Keep going fortsätter guiden');
  await p.click('#wk .wkall');await p.waitForTimeout(300);await p.click('#wk .wkcf-yes');await p.waitForTimeout(700);
  assert.ok(await p.evaluate(()=>OB===null&&S.ob===1&&!document.getElementById('wk')),'guiden är stängd');
  await p.evaluate(()=>{const q=document.getElementById('qo');if(q&&typeof closeQ==='function')closeQ();G.ex=[{id:'e1',cat:'legs',name:'Squat',w:100,sets:3,thr:6,step:2.5}];renderGym();goPage(3)});await p.waitForTimeout(600);
  await p.evaluate(()=>openCat('legs',document.querySelector('#gym [data-part="legs"]')));await p.waitForTimeout(60);
  assert.ok(!(await p.evaluate(()=>document.getElementById('gv').classList.contains('lit'))),'inte blå innan lampan tänds');
  await p.waitForTimeout(1500);
  assert.ok(await p.evaluate(()=>document.getElementById('gv').classList.contains('lit')),'blå när lampan lyser');
  assert.ok(await p.evaluate(()=>+document.querySelector('#gv .ex').style.getPropertyValue('--la')>0),'översta kortet lyses upp');
  await p.evaluate(()=>closeCat());await p.waitForTimeout(30);
  assert.ok(await p.evaluate(()=>{const o=document.getElementById('gv');return !o||!o.classList.contains('lit')}),'släcks direkt vid tillbaka');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('gym: ny övning behöver bara ett namn, tom vikt och 3 set (v3.14)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>{G.ex=[];renderGym();goPage(3)});await p.waitForTimeout(600);
  await p.evaluate(()=>{ui.gsugOff={legs:1};openCat('legs',document.querySelector('#gym [data-part="legs"]'))});await p.waitForTimeout(1200);
  await p.click('#gv [data-g=addex]',{force:true});await p.waitForTimeout(300);
  assert.equal(await p.$$eval('#gv .gform input',x=>x.length),1,'bara namnfältet');
  await p.fill('#gv [data-f=name]','Hack squat');await p.click('#gv [data-g=fsave]');await p.waitForTimeout(400);
  assert.deepEqual(await p.evaluate(()=>{const e=G.ex.find(x=>x.name==='Hack squat');return [e.w,e.sets]}),[0,3]);
  assert.equal(await p.textContent('#gv .ex .wv'),'–');
  assert.equal(await p.$$eval('#gv .ex [data-g=set]',x=>x.length),3);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('pull-ups: händer som dras speglat, tryck byter grepp, håll in vilar handen, greppet sparas med setet (v3.14)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>{G.ex=[{id:'e7',cat:'onearm',name:'Pull-ups',w:0,sets:3,thr:5,step:2.5,plates:[],band:null}];renderGym();goPage(3)});await p.waitForTimeout(600);
  await p.evaluate(()=>openCat('onearm',document.querySelector('#gym [data-part="onearm"]')));await p.waitForTimeout(1600);
  assert.equal(await p.textContent('#gv .gmt'),'Pull-ups');
  const c=s=>p.evaluate(s=>{const r=document.querySelector(`#gv .phands.front .phand[data-side=${s}] .phin rect`).getBoundingClientRect();return [r.left+r.width/2,r.top+r.height/2]},s);
  let [x,y]=await c('l');await p.mouse.move(x,y);await p.mouse.down();await p.mouse.move(x+10,y,{steps:3});await p.mouse.move(x+25,y,{steps:3});await p.mouse.up();await p.waitForTimeout(150);
  const g=await p.evaluate(()=>G.ex[0].grip);assert.ok(g.d<66,'smalare grepp');
  const [lx]=await c('l'),[rx]=await c('r');const mid=await p.evaluate(()=>{const r=document.querySelector('#gv .pubw svg').getBoundingClientRect();return r.left+r.width/2});
  assert.ok(Math.abs((mid-lx)-(rx-mid))<2,'händerna speglar varandra');
  [x,y]=await c('r');await p.mouse.click(x,y);await p.waitForTimeout(200);
  assert.equal(await p.evaluate(()=>G.ex[0].grip.g),'under');
  [x,y]=await c('r');await p.mouse.move(x,y);await p.mouse.down();await p.waitForTimeout(600);await p.mouse.up();await p.waitForTimeout(200);
  assert.equal(await p.evaluate(()=>G.ex[0].grip.off),'r');
  await p.click('#gv .setb[data-i="0"]');await p.waitForTimeout(300);
  assert.deepEqual(await p.evaluate(()=>{const q=L[today()].e7.grip;return [q.g,q.off]}),['under','r']);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('v3.15: färgmoln per sida, habits-prickar väljer fokus, ingen grön rad, PB glider upp',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>goPage(3));await p.waitForTimeout(700);
  assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('.mesh i:nth-child(4)')).opacity),'1','gymmets blå moln syns');
  assert.equal(await p.evaluate(()=>{goPage(1);return 0}),0);await p.waitForTimeout(700);
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('.mesh i')].map(i=>getComputedStyle(i).opacity).join()),'0,0,0,0','Habits har ingen bakgrund');
  await p.evaluate(()=>goPage(3));await p.waitForTimeout(500);
  await p.evaluate(()=>{const t=today();['Read','Run'].forEach((n,j)=>PR.list.push({id:'h'+j,t:n,kind:'main',freq:'d',per:1,gym:false,c:PCOL[j*4][0],start:addDays(t,-20)}));
    for(let d=1;d<20;d++)setChk(PR.list.find(x=>x.id==='h0'),addDays(t,-d),true);PR.sugOff=1;renderPr();goPage(1)});
  await p.waitForTimeout(900);
  assert.equal(await p.$('#pchdots'),null,'inga väljar-prickar');
  /* Håll i diagrammet och släpp på linjen som ska få fokus */
  const pt=await p.evaluate(()=>{const w=document.getElementById('pchw').getBoundingClientRect(),s=PCH.series.find(x=>x.t==='Run'),i=Math.floor(PCH.days.length/2);return [w.left+PCH.X(i)*w.width/PCH.W,w.top+PCH.Y(s.cv[i])*w.height/PCH.H]});
  await p.mouse.move(pt[0],pt[1]);await p.mouse.down();await p.waitForTimeout(650);await p.mouse.up();await p.waitForTimeout(300);
  assert.equal(await p.evaluate(()=>PCH.fo.t),'Run','håll och släpp väljer fokus');
  /* Ingen ruta andas/blinkar, och ett tryck ger en våg i samma kolumn i de andra raderna */
  assert.equal(await p.evaluate(()=>[...document.querySelectorAll('#pr .prr .pc')].some(c=>c.getAnimations().length>0)),false,'inget blinkar');
  await p.evaluate(()=>prToggle('h1'));
  assert.ok(await p.evaluate(()=>{const k=today();return [...document.querySelectorAll(`#pr .prr:not([data-pid="h1"]) .pc[data-k="${k}"]`)].some(c=>c.getAnimations().length>0)}),'vågen går åt båda hållen i kolumnen');
  await p.waitForTimeout(300);
  assert.equal(await p.evaluate(()=>{const r=document.querySelector('#pr .prr[data-pid="h1"]');return getComputedStyle(r,'::before').opacity}),'0','ingen grön rad');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('v3.15.3: varje muskelgrupp går att trycka på (hover-klippet får inte ta träffytan)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.waitForFunction(()=>!document.getElementById('pl'),null,{timeout:8000});
  await p.evaluate(()=>goPage(3));await p.waitForTimeout(1500);
  const miss=await p.evaluate(()=>[...document.querySelectorAll('#gym svg.fig [data-part]')].filter(e=>{const R=e.getBoundingClientRect();
    for(let i=1;i<10;i++)for(let j=1;j<10;j++){const x=R.left+R.width*i/10,y=R.top+R.height*j/10;if(x<0||x>innerWidth)continue;const h=document.elementFromPoint(x,y);if(h&&h.closest('[data-part]')===e)return false}
    return true}).map(e=>e.dataset.part));
  assert.deepEqual(miss,[],'alla delar har en träffyta');
  const pt=await p.evaluate(()=>{const R=document.querySelector('#gym [data-part="legs"] .zh').getBoundingClientRect();for(let i=1;i<20;i++)for(let j=1;j<20;j++){const x=R.left+R.width*i/20,y=R.top+R.height*j/20,h=document.elementFromPoint(x,y);if(h&&h.closest('[data-part="legs"]'))return [x,y]}});
  await p.mouse.click(pt[0],pt[1]);await p.waitForTimeout(400);
  assert.equal(await p.evaluate(()=>ui.gv&&ui.gv.cat),'legs','ett tryck på benen öppnar Legs');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('v3.15.4: rensa klara glider (inget block hoppar), bara Ångra efteråt, haptik går via Capacitor när den finns',async()=>{
  const d=user();d.rem.push({id:'r4',t:'Test 4'},{id:'r5',t:'Test 5'});d.doneLog={r3:d.plDay,r4:d.plDay,r5:d.plDay};
  const a=await openApp(b,srv.url,{data:d});const p=a.page;
  await p.waitForFunction(()=>!document.getElementById('pl'),null,{timeout:8000});await p.waitForTimeout(600);
  await p.evaluate(()=>{const c=document.querySelector('#app .clearbtn');scrollTo(0,c.getBoundingClientRect().top+scrollY-500)});await p.waitForTimeout(300);
  /* Spåra blocken under listan varje bildruta: inget får flytta sig mer än 40 px mellan två bildrutor */
  await p.evaluate(()=>{window.__mx=0;window.__on=1;let last=null;(function f(){if(!__on)return;const els=['.tomh','#jcard','#cost'].map(s=>document.querySelector('#app '+s)).filter(Boolean);
    const now=els.map(e=>e.getBoundingClientRect().top+scrollY);if(last&&last.length===now.length)now.forEach((v,i)=>{__mx=Math.max(__mx,Math.abs(v-last[i]))});last=now;requestAnimationFrame(f)})()});
  await p.click('#app .clearbtn');await p.waitForTimeout(2200);
  const mx=await p.evaluate(()=>{__on=0;return __mx});
  assert.ok(mx<40,'största steg på en bildruta: '+mx.toFixed(1)+' px');
  assert.equal(await p.evaluate(()=>document.querySelectorAll('#app .swipe[data-id]').length),2,'de klara raderna är borta');
  assert.equal(await p.evaluate(()=>document.querySelectorAll('.rcpt').length),0,'inget kvittokort');
  assert.ok(await p.evaluate(()=>!!document.querySelector('#bubw .bub[data-key=undo]')),'Ångra syns');
  /* Haptik: med en Capacitor-liknande miljö går vib() till Haptics i stället för navigator.vibrate */
  const calls=await p.evaluate(()=>{const c=[];window.Capacitor={isNativePlatform:()=>true,Plugins:{Haptics:{selectionStart:()=>c.push('start'),selectionChanged:()=>c.push('sel'),impact:o=>c.push(o.style),notification:o=>c.push(o.type)}}};HAPX=undefined;vib(4);vib(8);vib(12);vib([10,30,14]);delete window.Capacitor;HAPX=undefined;return c});
  assert.deepEqual(calls,['start','sel','LIGHT','MEDIUM','SUCCESS']);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('v3.15.6: gymfigurens fyllning kommer in osynlig och suddig och blir skarp, suddiga kopian ligger exakt på figuren och tas bort',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.waitForFunction(()=>!document.getElementById('pl'),null,{timeout:8000});
  await p.evaluate(()=>goPage(3));await p.waitForTimeout(2500);
  const r=await p.evaluate(async()=>{gymDraw();await new Promise(ok=>requestAnimationFrame(()=>ok()));const f=document.querySelector('#gym svg.fig'),c=document.querySelector('#gym .figblur');if(!c)return null;
    const A=f.querySelector('.zb').getBoundingClientRect(),B=c.querySelector('.zb').getBoundingClientRect();
    return {op:getComputedStyle(f.querySelector('.zb')).opacity,blur:getComputedStyle(c).filter,lines:c.querySelectorAll('.zl,.floor').length,dx:Math.abs(A.x-B.x)+Math.abs(A.width-B.width)+Math.abs(A.y-B.y)}});
  assert.ok(r,'suddig kopia finns');
  assert.equal(r.op,'0','fyllningen börjar osynlig');
  assert.match(r.blur,/blur/);assert.equal(r.lines,0,'kopian har ingen kontur');
  assert.ok(r.dx<2,'kopian ligger på figuren');
  await p.waitForTimeout(1700);
  assert.equal(await p.evaluate(()=>document.querySelectorAll('#gym .figblur').length),0,'kopian tas bort');
  assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('#gym svg.fig .zb')).opacity),'1','fyllningen är skarp och synlig');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});
