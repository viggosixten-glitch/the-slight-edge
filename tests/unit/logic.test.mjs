/* Enhetstester för logiken som resten av appen står på: dagbytet 04:00, sommartid, dagens effekt,
   dagsmålet per dag, lönedagen, migreringar och importkontrollen. Körs i Chromium mot den byggda appen. */
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {serve,browser,openApp,base} from '../lib.mjs';
let srv,b;
before(async()=>{srv=await serve();b=await browser()});
after(async()=>{await b.close();await srv.close()});
const at=s=>new Date(s);
async function app(now,data){const a=await openApp(b,srv.url,{now:at(now),data:data||base(at(now))});return a}

test('ny dag börjar 04:00, inte vid midnatt',async()=>{
  const a=await app('2026-03-10T03:59:00+01:00');
  assert.equal(await a.page.evaluate(()=>today()),'2026-03-09');
  await a.page.clock.setFixedTime(at('2026-03-10T04:00:00+01:00'));
  assert.equal(await a.page.evaluate(()=>today()),'2026-03-10');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('sommartid: dagar räknas rätt över omställningen (mars och oktober)',async()=>{
  const a=await app('2026-03-29T04:30:00+02:00');
  const r=await a.page.evaluate(()=>({t:today(),
    sp:[diffDays('2026-03-28','2026-03-30'),addDays('2026-03-28',1),addDays('2026-03-29',1)],
    au:[diffDays('2026-10-24','2026-10-26'),addDays('2026-10-25',1),addDays('2026-10-26',-1)],
    year:diffDays('2026-01-01','2027-01-01')}));
  assert.equal(r.t,'2026-03-29');
  assert.deepEqual(r.sp,[2,'2026-03-29','2026-03-30']);
  assert.deepEqual(r.au,[2,'2026-10-26','2026-10-25']);
  assert.equal(r.year,365);
  await a.ctx.close();
});

test('sommartid i oktober: dagbytet 04:00 gäller den lokala klockan',async()=>{
  const a=await app('2026-10-25T03:30:00+01:00');
  assert.equal(await a.page.evaluate(()=>today()),'2026-10-24');
  await a.page.clock.setFixedTime(at('2026-10-25T04:30:00+01:00'));
  assert.equal(await a.page.evaluate(()=>today()),'2026-10-25');
  await a.ctx.close();
});

test('dagens effekt: +1 % båda klara, +0,5 % ena, −1 % tom dag, idag aldrig minus',async()=>{
  const now='2026-06-15T12:00:00+02:00',d=base(at(now),5);
  d.days={'2026-06-11':{h:[],q:true},'2026-06-12':{h:[],q:true}};
  d.doneLog={a:'2026-06-11',b:'2026-06-11',c:'2026-06-11',e:'2026-06-13',f:'2026-06-13',g:'2026-06-13'};
  const a=await app(now,d);
  const r=await a.page.evaluate(()=>['2026-06-11','2026-06-12','2026-06-13','2026-06-14','2026-06-15'].map(dayFactor));
  assert.deepEqual(r,[1.01,1.005,1.005,.99,1]);
  const c=await a.page.evaluate(()=>curve());
  assert.equal(c.length,7);
  assert.ok(Math.abs(c.at(-1)-.99*1.01*1.005*1.005*.99)<1e-12); // 10 juni tom, 15 juni idag
  await a.ctx.close();
});

test('dagsmålet som gällde dagen används, inte dagens mål',async()=>{
  const now='2026-06-15T12:00:00+02:00',d=base(at(now),5);
  d.goal=5;d.goalHist=[{from:'2026-06-01',g:2},{from:'2026-06-13',g:5}];
  d.doneLog={a:'2026-06-12',b:'2026-06-12'};
  const a=await app(now,d);
  const r=await a.page.evaluate(()=>[goalOn('2026-06-12'),goalOn('2026-06-13'),goalOn('2026-05-01'),dayFactor('2026-06-12')]);
  assert.deepEqual(r,[2,5,2,1.005]);
  await a.ctx.close();
});

test('lönedagen: perioden går från lönedag till dagen före nästa, och kortas i korta månader',async()=>{
  const d=base(at('2026-12-11T12:00:00+01:00'));d.payDay=25;
  let a=await app('2026-12-11T12:00:00+01:00',d);
  assert.deepEqual(await a.page.evaluate(()=>payRange()),{from:'2026-11-25',to:'2026-12-24',next:'2026-12-25'});
  assert.deepEqual(await a.page.evaluate(()=>payRange(1)),{from:'2026-12-25',to:'2027-01-24',next:'2027-01-25'});
  await a.ctx.close();
  const e=base(at('2027-02-28T12:00:00+01:00'));e.payDay=31;
  a=await app('2027-02-28T12:00:00+01:00',e);
  const r=await a.page.evaluate(()=>[PD(),payRange()]);
  assert.equal(r[0],28);
  assert.deepEqual(r[1],{from:'2027-02-28',to:'2027-03-27',next:'2027-03-28'});
  await a.ctx.close();
});

test('lönen frågas efter dagen före lönedagen, och bara en gång per månad',async()=>{
  const d=base(at('2026-12-23T12:00:00+01:00'));d.payDay=25;
  let a=await app('2026-12-23T12:00:00+01:00',d);
  assert.equal(await a.page.evaluate(()=>salaryDue()),'2026-11');
  await a.page.clock.setFixedTime(at('2026-12-24T12:00:00+01:00'));
  assert.equal(await a.page.evaluate(()=>salaryDue()),'2026-12');
  assert.equal(await a.page.evaluate(()=>{S.salary={month:'2026-12',a:1};return salaryDue()}),null);
  await a.ctx.close();
});

test('migrering v1 → 2 och kontrollen vid start lagar gammal data',async()=>{
  const now='2026-06-15T12:00:00+02:00',d=base(at(now));
  delete d.v;d.fixed=[{n:'Hyra',a:8000}];d.days['nonsense']={h:[]};d.doneLog.bad='xx';
  const a=await app(now,d);
  const r=await a.page.evaluate(()=>({v:S.v,fd:S.fixed[0].d,inv:Array.isArray(S.invoices),days:Object.keys(S.days),bad:'bad' in S.doneLog,log:errLog().map(x=>x.w)}));
  assert.equal(r.v,2);assert.ok(r.fd>=1&&r.fd<=31);assert.ok(r.inv);
  assert.ok(!r.days.includes('nonsense'));assert.equal(r.bad,false);
  assert.ok(r.log.includes('checkData'));
  const snap=await a.page.evaluate(async()=>(await kvGet('snap:x-migrate')).d);
  assert.equal(snap.v,1);assert.equal(snap.fixed[0].d,undefined); // kopian är datan före migreringen
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('importkontrollen: godkänner en riktig backup, stoppar trasiga och för nya',async()=>{
  const a=await app('2026-06-15T12:00:00+02:00');
  const r=await a.page.evaluate(()=>{const ok=backupCheck(backupOf());return{
    ok:ok.ok,bad1:backupCheck({start:'x',days:{}}).ok,bad2:backupCheck([]).ok,bad3:backupCheck({start:'2026-01-01'}).ok,
    newer:backupCheck({...backupOf(),v:DATA_V+1}).why}});
  assert.equal(r.ok,true);assert.equal(r.bad1,false);assert.equal(r.bad2,false);assert.equal(r.bad3,false);
  assert.match(r.newer,/newer version/);
  await a.ctx.close();
});

test('sparat ligger kvar efter omstart (IndexedDB och spegel i localStorage)',async()=>{
  const a=await app('2026-06-15T12:00:00+02:00');
  await a.page.evaluate(async()=>{S.north='Test';await flush()});
  await a.page.reload();await a.page.waitForFunction(()=>loaded===true);
  assert.equal(await a.page.evaluate(()=>S.north),'Test');
  assert.ok(await a.page.evaluate(()=>!!localStorage.getItem('edge:main')));
  await a.ctx.close();
});

test('native-förberedelse: Pro-flaggan och widgetdatan',async()=>{
  const now='2026-06-15T12:00:00+02:00',d=base(at(now),4);
  d.rem=[{id:'a',t:'Läsa'},{id:'b',t:'Träna'}];d.doneLog={a:'2026-06-15'};d.days={'2026-06-15':{h:[],q:true}};
  const a=await app(now,d);
  const r=await a.page.evaluate(async()=>{const pro=[isPro()];localStorage.setItem('edge:pro','0');pro.push(isPro());localStorage.removeItem('edge:pro');
    await flush();return{pro,w:widgetData(),saved:JSON.parse(localStorage.getItem('edge:widget')).d}});
  assert.deepEqual(r.pro,[true,false]);
  assert.equal(r.w.day,5);assert.equal(r.w.questions,true);assert.equal(r.w.done,1);assert.deepEqual(r.w.todo,['Träna']);
  assert.equal(r.saved.day,5);
  await a.ctx.close();
});
