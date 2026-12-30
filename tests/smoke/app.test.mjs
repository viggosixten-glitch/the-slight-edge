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

test('dagens frågor: tomt fält utan förslag, dra solen till när, klart. Två till går att hoppa över. Går att välja ur To-do, backa och stänga, och why visas i bilden (v3.27)',async()=>{
  const u=user();u.salarySnooze=u.plDay;delete u.why;u.days=u.days||{};const y=new Date(Date.now()-864e5).toISOString().slice(0,10);u.days[y]={h:[],q:true};u.days[y].a={top3:['x','',''],why:'Mitt varför',disc:'',self:''};
  const a=await openApp(b,srv.url,{data:u});const p=a.page;
  assert.equal(await p.evaluate(()=>S.why),'Mitt varför','förra dagens why följer med');
  assert.match(await p.textContent('.hero .hwhy'),/Mitt varför/);
  /* Ringen och glaset växer ihop: glasets kant ligger alltid under ringens linje, och bilden bakom byts aldrig ut */
  const gap=await p.evaluate(()=>new Promise(R=>{openQ();const L=[];const f=()=>{const r=document.querySelector('.qring path'),g=document.querySelector('#qo .qbg');if(!r)return R(L);
    const a=r.getBoundingClientRect(),b=g.getBoundingClientRect();L.push(Math.max(...['left','top','right','bottom'].map(k=>Math.abs(a[k]-b[k]))));requestAnimationFrame(f)};f()}));
  assert.ok(gap.length>5&&Math.max(...gap)<=3,`glasets kant under ringen, som mest ${Math.max(...gap)} px från ytterkanten`);
  await p.waitForSelector('#qo .qstage input');
  /* Stäng: öppnas inte av sig själv igen idag */
  await p.click('#qo [data-q=off]');await p.waitForTimeout(700);
  assert.equal(await p.$('#qo'),null);assert.equal(await p.evaluate(()=>S.qOff===today()&&!answered(today())),true);
  await p.click('#app [data-act=openq]');await p.waitForSelector('#qo .qstage input');
  assert.equal(await p.locator('#qo [data-qr]').count(),0,'inga förslag på första skärmen');
  assert.equal(await p.locator('#qo .qnext').isVisible(),false,'Next syns först när man skrivit');
  await p.fill('#qo input[data-i="0"]','Ett');assert.equal(await p.locator('#qo .qls').isVisible(),false);
  await p.click('#qo .qnext');await p.waitForFunction(()=>/When/.test(document.querySelector('#qo h2').textContent));
  assert.equal(await p.textContent('#qo .qth'),'Ett');
  await p.click('#qo .qbk');await p.waitForSelector('#qo input');assert.equal(await p.inputValue('#qo input'),'Ett');
  await p.fill('#qo input','');
  await p.click('#qo .qls');await p.waitForSelector('#qo [data-qr]');await p.click('#qo .qbk');await p.waitForSelector('#qo input');await p.click('#qo .qls');await p.waitForSelector('#qo [data-qr]');
  const t=await p.textContent('#qo [data-qr]:nth-child(2)'),n=await p.evaluate(()=>S.rem.length);
  await p.click('#qo [data-qr]:nth-child(2)');await p.waitForSelector('#qo .qth');
  /* When? är en sol: dra den till kvällen. Himlen följer med och texten byter. */
  await p.waitForTimeout(700);await p.evaluate(()=>scrollTo(0,0));const bx=await p.locator('#qo .spad').boundingBox();
  await p.mouse.move(bx.x+bx.width*.6,bx.y+60);await p.mouse.down();await p.mouse.move(bx.x+bx.width*.97,bx.y+90,{steps:6});await p.mouse.up();
  await p.waitForFunction(()=>document.querySelector('#qo .snm').textContent==='Evening'&&+document.querySelector('.qsky .sky .sk5').style.opacity>.9,null,{timeout:5000});
  await p.click('#qo .qnext');
  /* Två till efter solen: tomma fält, inget krävs. Tomt = Skip, något skrivet = Next */
  await p.waitForFunction(()=>/Two more things/.test(document.querySelector('#qo h2').textContent));
  assert.equal(await p.locator('#qo input').count(),2);assert.equal(await p.textContent('#qo .qnext'),'Skip');
  await p.click('#qo .qnext');await p.waitForFunction(()=>/Why are you doing this/.test(document.querySelector('#qo h2').textContent),null,{timeout:4000});
  await p.waitForTimeout(500);await p.click('#qo .qbk');await p.waitForFunction(()=>document.querySelectorAll('#qo input').length===2);
  await p.locator('#qo input').nth(1).fill('Extra');assert.equal(await p.textContent('#qo .qnext'),'Next');
  await p.waitForTimeout(500);await p.click('#qo .qnext');
  /* Sista frågan: why, med en rad om varför den ställs. De senaste svaren syns som droppar av glas och går att välja (v3.27). */
  await p.waitForFunction(()=>/Why are you doing this/.test(document.querySelector('#qo h2').textContent));assert.match(await p.textContent('#qo .qwx'),/easier to do/);assert.equal(await p.inputValue('#qo input'),'');
  assert.deepEqual(await p.locator('#qo .liq.clear span').allTextContents(),['Mitt varför']);assert.equal(await p.locator('#qo .qnext').isVisible(),false);
  await p.fill('#qo input','Nytt varför');await p.click('#qo .qnext');
  /* Ramen går tillbaka till den lilla regnbågsringen: glaset ligger kvar och checken ritas på det */
  await p.waitForSelector('#qo .qdone.go .qck');assert.equal(await p.evaluate(()=>{const g=document.querySelector('#qo .qbg');return g.offsetWidth>100&&g.offsetWidth<200&&/blur/.test(getComputedStyle(g).backdropFilter)&&!document.querySelector('.qck circle')}),true,'frostad cirkel');
  await p.waitForFunction(()=>!document.querySelector('#qo'),null,{timeout:8000});assert.match(await p.textContent('.hero .hwhy'),/Nytt varför/);
  const r=await p.evaluate(()=>({q:answered(today()),t:S.rem[0].t,w:S.rem[0].w,n:S.rem.length,why:day(today()).a.why,row:document.querySelector('#app .swipe .due.when').textContent}));
  assert.equal(await p.evaluate(()=>document.querySelectorAll('.samb,.qsky,.qring,#app .hero.tall').length),0,'himlen och ringen städas bort');
  assert.deepEqual(r,{q:true,t,w:'Evening',n:n+1,why:'Nytt varför',row:'Evening'});
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('habits: tryck bockar av, men för att ta bort måste man hålla in rutan, på alla sorter (v3.26)',async()=>{
  const u=user();u.salarySnooze=u.plDay;const a=await openApp(b,srv.url,{data:u});const p=a.page;
  await p.evaluate(()=>{const o=document.getElementById('qo');if(o)o.remove();S.qOff=today();const t=today();PR.sugOff=true;PR.list=[{id:'hd',t:'Read',kind:'main',freq:'d',per:1,gym:false,c:'edgeviolet',start:addDays(t,-20)},{id:'hw',t:'Run',kind:'main',freq:'w',per:3,gym:false,c:'mint',start:addDays(t,-20)},{id:'hg',t:'Gym',kind:'main',freq:'w',per:4,gym:true,c:'cyan',start:addDays(t,-20)}];PRD={};G.sess={};renderPr();goPage(1)});await p.waitForTimeout(1600);
  for(const id of ['hd','hw','hg']){
    const n=()=>p.evaluate(id=>cnt(PR.list.find(x=>x.id===id),today()),id),cell=async()=>{const x=await p.evaluate(id=>{const r=document.querySelector(`#pr .prr[data-pid="${id}"] .pc[data-k="${today()}"]`).getBoundingClientRect();return[r.left+r.width/2,r.top+r.height/2]},id);return x};
    let c=await cell();await p.mouse.click(...c);await p.waitForTimeout(700);assert.equal(await n(),1,id+' avbockad');
    if(id!=='hw'){c=await cell();await p.mouse.click(...c);await p.waitForTimeout(300);assert.equal(await n(),1,id+' ligger kvar efter ett tryck')}
    c=await cell();await p.mouse.move(...c);await p.mouse.down();await p.waitForTimeout(550);await p.mouse.up();await p.waitForTimeout(300);assert.equal(await n(),0,id+' borttagen med håll in')}
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('habits: redigera en habit när exemplen syns: inget annat ligger kvar bakom, och allt är tillbaka efteråt (v3.26)',async()=>{
  const u=user();u.salarySnooze=u.plDay;const a=await openApp(b,srv.url,{data:u});const p=a.page;
  await p.evaluate(()=>{const o=document.getElementById('qo');if(o)o.remove();S.qOff=today();PR.sugOff=false;PRD={};G.sess={};PR.list=[{id:'hg',t:'Gym',kind:'main',freq:'w',per:4,gym:true,c:'cyan',start:today()}];renderPr();goPage(1)});await p.waitForTimeout(900);
  assert.equal(await p.locator('#pr .psug').count(),1,'exemplen syns');assert.equal(await p.locator('#pr .ehint').count(),1);
  await p.evaluate(()=>prEdit('hg'));await p.waitForTimeout(2300);
  /* Allt i #pr utom redigeringen är osynligt, och redigeringens delar håller sig inom sin egen bredd utan att nå färgerna */
  const r=await p.evaluate(()=>{const f=document.querySelector('.prform'),b=f.getBoundingClientRect(),c=Math.min(...[...document.querySelectorAll('.pcs')].map(x=>x.getBoundingClientRect().left));
    return{vis:[...document.querySelectorAll('#pr>*:not(.pov)')].map(x=>getComputedStyle(x).opacity),w:[...f.querySelectorAll('#prt,.seg2,#prw,#prex,.acts')].map(x=>Math.abs(x.getBoundingClientRect().width-b.width)<1),seg:[...f.querySelectorAll('.seg2 button')].every(x=>{const q=x.getBoundingClientRect(),g=x.parentElement.getBoundingClientRect();return x.scrollWidth<=x.clientWidth&&q.left>=g.left+1&&q.right<=g.right-1}),free:b.right<=c}});
  assert.deepEqual(r,{vis:['0'],w:[true,true,true,true,true],seg:true,free:true});
  await p.fill('#prt','Lift');await p.click('.prform [data-x=ok]');await p.waitForFunction(()=>!document.querySelector('.pov'),null,{timeout:6000});await p.waitForTimeout(300);
  assert.deepEqual(await p.evaluate(()=>[getComputedStyle(document.querySelector('#pr>.pwrap')).opacity,document.querySelector('#pr .prn').textContent,document.querySelectorAll('#pr .psug').length]),['1','Lift',1]);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('edge: utan bild står "Add a photo" under pluset och krockar aldrig med datumet eller ditt why (v3.27)',async()=>{
  const u=user();u.salarySnooze=u.plDay;const a=await openApp(b,srv.url,{data:u});const p=a.page;await p.setViewportSize({width:375,height:667});
  const r=await p.evaluate(()=>{const o=document.getElementById('qo');if(o)o.remove();S.qOff=today();IMGS.length=0;HIDX=null;const bad=[],W=['','Fri','To become the best version of myself for my family','Build something that outlasts me, and be able to take care of all the people that I love the most in the whole wide world'.slice(0,120),'WWWWWWWWWWWWWWWWWWWWWWWW'.repeat(5)];
    for(const w of W){S.why=w;render();hbigPos();const h=document.querySelector('.hero'),B=h.querySelector('.hbig').getBoundingClientRect(),T=h.querySelector('.hero-top').getBoundingClientRect(),C=h.querySelector('.hwhy').getBoundingClientRect(),H=h.getBoundingClientRect();
      if(B.top<T.bottom-1||B.bottom>C.top+1||C.bottom>H.bottom||C.right>H.right||h.querySelector('.hwhy').scrollWidth>C.width+1)bad.push([w,Math.round(T.bottom),Math.round(B.top),Math.round(B.bottom),Math.round(C.top)])}
    return{txt:document.querySelector('.hbig').textContent,n:W.length,bad}});
  assert.equal(r.txt,'Add a photo');assert.deepEqual(r.bad,[]);
  /* Ett tryck på texten öppnar bildväljaren direkt, och när bilden är vald försvinner pluset */
  const png=Buffer.from(await p.evaluate(()=>{const c=document.createElement('canvas');c.width=c.height=80;c.getContext('2d').fillRect(0,0,80,80);return c.toDataURL('image/png').split(',')[1]}),'base64');
  const [fc]=await Promise.all([p.waitForEvent('filechooser',{timeout:4000}),p.click('.hbig span')]);await fc.setFiles({name:'a.png',mimeType:'image/png',buffer:png});
  await p.waitForSelector('.hero:not(.noimg)>img',{state:'attached',timeout:6000});assert.equal(await p.locator('.hbig').count(),0);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('varför: de tre senaste olika svaren syns, ett tryck väljer svaret, det hamnar i bilden, och citaten är borta (v3.27)',async()=>{
  const u=user();u.salarySnooze=u.plDay;const a=await openApp(b,srv.url,{data:u});const p=a.page;
  const l=await p.evaluate(()=>{const o=document.getElementById('qo');if(o){sunOff(true);o.remove();qs=null}const t=today();S.days={};S.qOff=t;
    ['B','a','A ','C','','D'].forEach((x,i)=>{S.days[addDays(t,-1-i)]={h:[],q:true,a:{top3:['x','',''],why:x}}});S.why='B';render();const none=whyLast(t,9);return[none,whyLast(t)]});
  assert.deepEqual(l,[['B','a','C','D'],['B','a','C']]);
  await p.evaluate(()=>{openQ();const d=day(today());d.a.top3=['Write','',''];d.a.when='Morning';qs.step=3;qDraw(1)});await p.waitForTimeout(1600);
  assert.deepEqual(await p.locator('#qo .liq.clear span').allTextContents(),['B','a','C']);
  /* Dropparna ska inte likna skrivfältet: smalare än fältet, eget typsnitt, och inget klipps nertill */
  assert.deepEqual(await p.evaluate(()=>{const i=document.querySelector('#qo input'),s=document.querySelector('#qo .qstage').getBoundingClientRect(),L=[...document.querySelectorAll('#qo .liq')];
    return[L.every(b=>b.offsetWidth<i.offsetWidth*.8),getComputedStyle(L[0]).fontFamily!==getComputedStyle(i).fontFamily,L.at(-1).getBoundingClientRect().bottom+10<=s.bottom]}),[true,true,true]);
  /* Inget flyttar sig när man börjar skriva: Done tar förklaringens plats */
  const pos=()=>p.evaluate(()=>[...document.querySelectorAll('#qo h2,#qo input,#qo .liq')].map(e=>Math.round(e.getBoundingClientRect().top-document.querySelector('.hero').getBoundingClientRect().top)));
  const p0=await pos();await p.fill('#qo input','x');await p.waitForTimeout(400);assert.deepEqual(await pos(),p0);assert.equal(await p.locator('#qo .qnext').isVisible(),true);await p.fill('#qo input','');
  await p.locator('#qo .liq').nth(2).click();await p.waitForFunction(()=>!document.querySelector('#qo'),null,{timeout:8000});
  assert.deepEqual(await p.evaluate(()=>[S.why,day(today()).a.why,document.querySelector('.hero .hwhy').innerText.replace(/\s*\n\s*/g,'|'),getComputedStyle(document.querySelector('.hero .hwhy')).textAlign,answered(today()),typeof quote,document.querySelectorAll('.hero-q').length]),['C','C','C|Why are you doing this?','center',true,'undefined',0]);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('edge: kortet ligger kvar bakom frågorna utan egen bild, och stora pluset finns bara när listan inte är tom (v3.26)',async()=>{
  const u=user();u.salarySnooze=u.plDay;u.rem=[];const a=await openApp(b,srv.url,{data:u});const p=a.page;
  await p.evaluate(()=>{const o=document.getElementById('qo');if(o)o.remove();S.qOff=today();render()});
  assert.deepEqual(await p.evaluate(()=>[document.querySelectorAll('#remh .rbtn').length,document.querySelectorAll('.tdnil .gplus').length]),[0,1]);
  const L=await p.evaluate(async()=>{const h=document.querySelector('.hero'),L=[];let on=1;const f=()=>{L.push(+getComputedStyle(h,'::after').opacity);if(on)requestAnimationFrame(f)};const w=t=>new Promise(R=>setTimeout(R,t));openQ();f();await w(1300);closeQ();await w(1300);on=0;return Math.min(...L)});
  assert.equal(L,1,'kortet tonas aldrig bort');
  await p.click('.tdnil');await p.waitForTimeout(500);assert.ok(await p.evaluate(()=>!!document.activeElement.classList.contains('wri')&&!document.querySelector('.bs')),'raden blir skrivbar på plats');
  await p.evaluate(()=>{S.rem=[{id:'z',t:'A'}];S.doneLog={z:today()};render()});assert.equal(await p.locator('#remh .rbtn').count(),1,'pluset finns även när allt är avklarat');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('bilder: går att lägga till fler, även när databasen stängts och en bild är trasig. Bilden ligger still bakom frågorna (v3.26)',async()=>{
  const u=user();u.salarySnooze=u.plDay;const a=await openApp(b,srv.url,{data:u});const p=a.page;
  await p.evaluate(()=>{const o=document.getElementById('qo');if(o)o.remove();S.qOff=today();render();
    window.mk=c=>new Promise(R=>{const x=document.createElement('canvas');x.width=2400;x.height=3200;const g=x.getContext('2d');g.fillStyle=c;g.fillRect(0,0,2400,3200);x.toBlob(b=>R(new File([b],'a.jpg',{type:'image/jpeg'})),'image/jpeg')})});
  const r=await p.evaluate(async()=>{const o=[];o.push(await imgAdd([await mk('red')]));(await IDB).close();o.push(await imgAdd([await mk('blue')]));o.push(await imgAdd([new File(['x'],'b.heic'),await mk('green')]));o.push(IMGS.length,(await kvGet(IMGK)).length);
    const im=new Image();im.src=IMGS[0].d;await im.decode();o.push(im.naturalHeight);return o});
  assert.deepEqual(r,[1,1,1,3,3,2000]);
  /* Samma <img>, samma mått och samma läge i bilden genom hela vägen in, omritning och ut */
  const q=await p.evaluate(async()=>{S.qOff=null;delete S.days[today()];render();const im=document.querySelector('.hero>img'),L=new Set();let on=1;const f=()=>{const e=document.querySelector('.hero>img');L.add([e===im,e.offsetTop,e.offsetHeight].join());if(on)requestAnimationFrame(f)};f();
    const w=t=>new Promise(R=>setTimeout(R,t));openQ();await w(500);render();await w(900);const d=day(today());d.a.top3=['x','',''];d.a.when='Lunch';d.a.why='y';finishQ();await w(3200);on=0;return{L:[...L],q:!!document.getElementById('qo'),rest:document.querySelectorAll('.qfly,.qring').length}});
  assert.equal(q.L.length,1,'bilden rörde sig: '+q.L.join(' | '));assert.match(q.L[0],/^true,0,/);assert.equal(q.q,false);assert.equal(q.rest,0);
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
  /* loaded blir sant strax före första ritningen */
  await p.waitForFunction(()=>document.querySelector('#app').children.length>0||!!document.querySelector('.ob,#ob'),null,{timeout:5000});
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

test('habits: datumen överst står rakt över rutorna, även söndagarna (v3.26)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  const r=await p.evaluate(()=>{const t=today();PR.list.push({id:'hx',t:'Read',kind:'main',freq:'d',per:1,gym:false,c:'edgeviolet',start:addDays(t,-20)});renderPr();goPage(1);
    const x=e=>{const r=e.getBoundingClientRect();return Math.round(r.left+r.width/2)};
    return {h:[...document.querySelectorAll('.prh .wkd')].map(x),c:[...document.querySelectorAll('.prr[data-pid=hx] .pc')].map(x),sun:document.querySelectorAll('.prh .wkd.sun').length}});
  assert.equal(r.h.length,9);assert.ok(r.sun>=1);assert.equal(r.c.length,9);
  r.h.forEach((v,i)=>assert.ok(Math.abs(v-r.c[i])<=1,`kolumn ${i}: ${v} mot ${r.c[i]}`));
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
  await p.click('#gv .pbadd');await p.waitForTimeout(300);await p.keyboard.type('100');await p.keyboard.press('Enter');await p.keyboard.type('Bench press');await p.keyboard.press('Enter');await p.waitForTimeout(700);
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
  assert.equal(await p.$$eval('#gv .ex .wri',x=>x.length),1,'bara namnfältet');
  await p.keyboard.type('Hack squat');await p.keyboard.press('Enter');await p.waitForTimeout(400);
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

test('v3.15: färgmoln per sida, habits-prickar väljer fokus, klar rad lyser grönt, PB glider upp',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.evaluate(()=>goPage(3));await p.waitForTimeout(700);
  assert.equal(await p.evaluate(()=>getComputedStyle(document.querySelector('.mesh i:nth-child(4)')).opacity),'1','gymmets blå moln syns');
  assert.equal(await p.evaluate(()=>{goPage(1);return 0}),0);await p.waitForTimeout(700);
  /* Toningen är klar på 0,7 s i telefonen men inte alltid i molnet: vänta in den, högst 3 s */
  await p.waitForFunction(()=>[...document.querySelectorAll('.mesh i')].every(i=>getComputedStyle(i).opacity==='0'),null,{timeout:3000}).catch(()=>{});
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
  await p.waitForTimeout(1100);
  assert.deepEqual(await p.evaluate(()=>['h1','h0'].map(i=>getComputedStyle(document.querySelector(`#pr .prr[data-pid="${i}"]`),'::before').opacity)),['1','0'],'grönt ljus på den klara raden (v3.18)');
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

/* Byter språk som användaren gör: Settings → Language → språket. Appen startar om */
async function pickLang(p,l){
  await p.evaluate(()=>{const q=document.getElementById('qo');if(q)q.remove();settingsSheet()});await p.click('.smenu [data-sm="lang"]');
  await p.waitForSelector(`[data-lang="${l}"]`);await p.waitForTimeout(500);
  await Promise.all([p.waitForNavigation(),p.click(`[data-lang="${l}"]`)]);
  await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded===true&&document.querySelector('#app .tth'));
}
test('språk: engelska som standard, svenska i hela appen, sidnamnen alltid engelska, egen text orörd (v3.17)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.waitForSelector('#app .tth');
  assert.equal(await p.evaluate(()=>document.documentElement.lang),'en');
  assert.match(await p.textContent('#app .tth'),/To-do/);
  /* En egen regel och en ändrad förvald ruta ska överleva bytet */
  await p.evaluate(()=>{PB.list.find(w=>w.id==='wfoc').n='Deep focus';PB.list.find(w=>w.id==='wcalm').r.push({id:'mine',i:'late',t:'Go to bed',u:2});pbsave()});
  await p.evaluate(()=>langSheet());assert.equal(await p.locator('[data-lang] .flag svg').count(),2,'en flagga per språk');await p.click('.curl ~ .acts [data-x=no]');await p.waitForTimeout(400);
  await pickLang(p,'sv');
  const r=await p.evaluate(()=>({lang:document.documentElement.lang,s:S.lang,todo:document.querySelector('#app .tth').textContent,date:document.querySelector('#app .hero-top').textContent,
    rem:S.rem.map(x=>x.t),pills:[...document.querySelectorAll('.pager button')].map(x=>x.getAttribute('aria-label')),
    calm:PB.list.find(w=>w.id==='wcalm'),foc:PB.list.find(w=>w.id==='wfoc'),dec:dec(2.5),ord:[1,2,3,11,12,21,22].map(ordn)}));
  assert.equal(r.lang,'sv');assert.equal(r.s,'sv');assert.match(r.todo,/Att göra/);assert.match(r.date,/dag \d+ [a-z]/);
  assert.deepEqual(r.rem,['Test 1','Test 2','Test 3']);
  assert.deepEqual(r.pills,['Playbook','Habits','My Edge','Gym']);
  assert.equal(r.calm.n,'Lugn');assert.equal(r.calm.r[0].i,'stressad');assert.equal(r.calm.r[1].t,'Go to bed');
  assert.equal(r.foc.n,'Deep focus','ändrad ruta översätts inte');
  assert.equal(r.dec,'2,5');assert.deepEqual(r.ord,['1:a','2:a','3:e','11:e','12:e','21:a','22:a']);
  await pickLang(p,'en');
  assert.match(await p.textContent('#app .tth'),/To-do/);
  assert.equal(await p.evaluate(()=>PB.list.find(w=>w.id==='wcalm').n),'Calm');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('språk: import byter inte språk, och valet överlever att localStorage rensas (v3.17)',async()=>{
  const a=await openApp(b,srv.url,{data:user()});const p=a.page;
  await p.waitForSelector('#app .tth');await pickLang(p,'sv');
  await p.evaluate(async()=>{const d=clone(backupOf());d.lang='en';d.pb.list.find(w=>w.id==='wcalm').n='Calm';await applyBackup(d);await flush();await flushPB()});
  assert.deepEqual(await p.evaluate(()=>[S.lang,LANG,PB.list.find(w=>w.id==='wcalm').n]),['sv','sv','Lugn']);
  /* iOS kan rensa localStorage men behålla IndexedDB */
  await p.evaluate(()=>{for(const k of Object.keys(localStorage))localStorage.removeItem(k)});
  await p.reload();
  await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded===true&&LANG==='sv',null,{timeout:15000});
  assert.equal(await p.evaluate(()=>S.lang),'sv');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('ringen: tre delar, habits räknas från Habits-sidan och ringen stängs när allt är klart (v3.18)',async()=>{
  const u=user();u.salarySnooze=u.plDay;const a=await openApp(b,srv.url,{data:u});const p=a.page;
  await p.evaluate(()=>{S.qOff=today();const q=document.getElementById('qo');if(q)q.remove();render()});
  assert.equal(await p.locator('#ring .rgap').count(),3,'ringen har alltid tre block, även utan habits');
  await p.evaluate(()=>{['a','b','c'].forEach(i=>PR.list.push({id:i,t:i,kind:'main',freq:'d',per:4,gym:false,c:'mint',start:today()}));goPage(1)});await p.waitForTimeout(700);
  await p.evaluate(()=>prToggle('a'));
  await p.evaluate(()=>goPage(2));await p.waitForTimeout(1500);
  assert.equal(await p.locator('#ring .rgap').count(),3,'tre block med tre gluggar');
  assert.equal(await p.evaluate(()=>document.querySelector('#ring .rh').style.strokeDasharray.split(/[ ,]+/)[0].slice(0,5)),'0.333');
  /* Tryck på en ring som inte är full: delarnas namn syns ett par sekunder */
  await p.click('#ring .rback');await p.waitForFunction(()=>getComputedStyle(document.querySelector('#ring .rlab')).opacity==='1');
  assert.deepEqual(await p.locator('#ring .rlab textPath').allTextContents(),['To-do list','Habits','Today’s questions']);
  await p.waitForFunction(()=>getComputedStyle(document.querySelector('#ring .rlab')).opacity==='0',null,{timeout:6000});
  assert.equal(await p.textContent('#ring .eff'),'+0.1%');
  /* Allt klart utom habits: ringen får inte bli full (v3.24) */
  assert.deepEqual(await p.evaluate(()=>[ringAll({q:1,r:1,h:0}),ringAll({q:1,r:1,h:2/3}),ringAll({q:1,r:1,h:1})]),[false,false,true]);
  await p.evaluate(()=>{prToggle('b');prToggle('c');S.rem.forEach(r=>S.doneLog[r.id]=today());day(today()).q=true;render()});await p.waitForTimeout(900);
  assert.equal(await p.evaluate(()=>dayFactor(today())),1.01);
  assert.equal(await p.locator('#ring .rgap.on').count()===3||await p.locator('.pctmode').count()===1,true,'gluggarna fylls när allt är klart');
  assert.equal(await p.evaluate(()=>document.querySelector('#ring .rfull')?.classList.contains('on')??!!document.querySelector('.pctmode')),true);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('playbook: läge → en sak att göra → "Did it help?", två chanser, egen regel, regel blir habit, timern överlever omstart (v3.19)',async()=>{
  const u=user();u.salarySnooze=u.plDay;const a=await openApp(b,srv.url,{data:u});const p=a.page;const w=t=>p.waitForTimeout(t);
  await p.waitForFunction(()=>!document.getElementById('pl'),null,{timeout:8000});
  await p.evaluate(()=>{S.qOff=today();const q=document.getElementById('qo');if(q)q.remove();goPage(0)});await w(800);
  await p.click('#pbg [data-wid=wcalm]');await w(900);
  await p.click('#pbg .pbgo');await w(500);assert.ok(await p.$('.pbbr'),'andningen startar');
  await p.click('[data-pbx=end]');await w(400);await p.click('[data-pbx=yes]');await w(500);
  assert.equal(await p.evaluate(()=>pbW('wcalm').r[0].u),1);
  await p.click('[data-pbx=habit]');await w(200);
  assert.deepEqual(await p.evaluate(()=>{const h=PR.list.at(-1);return [h.t,h.freq,isChk(h,today())]}),['Breathe 5 min','d',true],'gjord idag = habiten är avbockad');
  /* Två chanser: första "Not really" sänker regeln, andra tar bort den */
  const chip=id=>`.pbch [data-rid=${id}]`,ord=()=>p.$$eval('.pbch button',x=>x.map(b=>b.dataset.rid)),o0=await ord();
  for(const kvar of [true,false]){await p.click(chip('rcalm2'));await w(500);await p.click('#pbg .pbgo');await w(400);await p.click('[data-pbx=nope]');await w(500);
    assert.equal(!!(await p.$(chip('rcalm2'))),kvar)}
  await p.click(chip('rcalm3'));await w(500);await p.click('#pbg .pbgo');await w(400);await p.click('[data-pbx=yes]');await w(500);
  assert.deepEqual(await ord(),o0.filter(x=>x!=='rcalm2'),'lägena byter aldrig plats');
  /* Egen regel, ändra, ta bort och ångra */
  await p.click('#pbg .pbplus');await w(500);await p.fill('#pbg .pbii','sen');await p.fill('#pbg .pbti','Ring och säg till');await p.keyboard.press('Enter');await w(500);
  assert.equal(await p.textContent('#pbg .pbm p'),'Ring och säg till');assert.equal(await p.textContent('.pbch [aria-pressed=true]'),'sen');
  await p.click('[data-pbx=edr]');await w(500);await p.fill('#pbg .pbti','Ring direkt');await p.click('[data-pbx=okr]');await w(500);assert.equal(await p.textContent('#pbg .pbm p'),'Ring direkt');
  await p.click('[data-pbx=edr]');await w(500);await p.click('[data-pbx=delr]');await w(500);assert.equal(await p.evaluate(()=>pbW('wcalm').r.some(r=>r.i==='sen')),false);
  /* Det som hjälpt samlas längst ner, och en rad öppnar rätt regel */
  assert.deepEqual(await p.$$eval('#pbwk [data-rid]',x=>x.map(b=>b.dataset.rid)),['rcalm','rcalm3']);
  await p.evaluate(()=>pbClose());await w(800);
  /* Wind down skriver till Tomorrow */
  await p.evaluate(()=>pbOpenW('wwd'));await w(800);await p.evaluate(()=>pbGo());await w(400);
  await p.fill('.pbti2','Ring banken');await p.keyboard.press('Enter');await p.fill('.pbti2','Träna');await p.evaluate(()=>pbClose());await w(800);
  assert.deepEqual(await p.evaluate(()=>S.tom.map(x=>x.t+(x.d===addDays(today(),1)))),['Ring bankentrue','Tränatrue'],'halvskrivet sparas när rutan stängs');
  /* Fokustimern */
  await p.evaluate(()=>pbOpenW('wfoc'));await w(800);await p.evaluate(()=>pbGo());await w(300);await p.evaluate(async()=>{pbClose();await flush();await flushPB()});
  await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded===true);
  assert.ok(await p.evaluate(()=>PB.run&&PB.run.e-Date.now()>24*60000),'tiden räknas från sluttiden');
  assert.match(await p.evaluate(()=>{renderPb();return document.querySelector('#pbg .pbtl').textContent}),/^2[45]:\d\d$/);
  await p.evaluate(()=>{PB.run.e=Date.now()-1000;goPage(0);pbOpenW('wfoc')});await w(900);assert.ok(await p.$('.pbask'),'klar tid ger frågan');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});
