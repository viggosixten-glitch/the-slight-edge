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
