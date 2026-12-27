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

test('ringen i tre delar: habits räknas från S.r3, hela delen kräver tre klara habits, gamla dagar räknas inte om (v3.24)',async()=>{
  const now=at('2026-06-15T12:00:00+02:00'),d=base(now,30);d.goal=1;const a=await app('2026-06-15T12:00:00+02:00',d);
  const r=await a.page.evaluate(()=>{
    const t=today(),D=n=>addDays(t,-n),old=dayFactor(D(10)),o={old};S.r3=D(5);S.hp={};S.days={};S.doneLog={};G.sess={};PRD={};
    PR.list=[{id:'g',t:'Gym',kind:'main',freq:'w',per:4,gym:true,start:D(20)},...['a','b','c','d'].map(i=>({id:i,t:i,kind:'main',freq:'d',per:4,start:D(20)}))];
    const chk=(k,...ids)=>ids.forEach(i=>setChk(PR.list.find(p=>p.id===i),k,true)),q=k=>day(k).q=true,done=k=>S.doneLog['x'+k]=k,f=k=>+((dayFactor(k)-1)*100).toFixed(3);
    q(D(4));done(D(4));chk(D(4),'a','b','c','d');q(D(3));chk(D(3),'a','b');chk(D(2),'g');
    o.full=f(D(4));o.part=f(D(3));o.gym=f(D(2));o.none=f(D(5));o.nyss=f(t);
    chk(D(3),'g');o.gymFyller=f(D(3));
    /* före r3 gäller två delar */
    chk(D(8),'a','b','c','d');o.fore=f(D(8));
    /* inga klara habits: frågor och to-dos räcker aldrig till hela dagen */
    const L=PR.list;PR.list=L.slice(0,1);S.hp={};q(D(1));done(D(1));o.vila=f(D(1));
    /* borttagen habit ändrar inte gamla dagar */
    PR.list=L;S.hp={};hbFreeze(true);const c0=JSON.stringify(curve().slice(0,-1));PR.list=[L[0]];o.fryst=JSON.stringify(curve().slice(0,-1))===c0;
    o.txt=[1.01,1.005,1+.01/12,1+.0099,1,.99].map(effTxt);return o});
  assert.deepEqual(r,{old:r.old,full:1,part:.556,gym:.111,none:-1,nyss:0,gymFyller:.667,fore:-1,vila:.667,fryst:true,txt:['+1%','+0.5%','+0.1%','+0.9%','0%','−1%']});
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('to-dos räknas bit för bit, och sviten kräver en hel del av ringen (v3.19)',async()=>{
  const now=at('2026-06-15T12:00:00+02:00'),d=base(now,30);d.goal=3;const a=await app('2026-06-15T12:00:00+02:00',d);
  const r=await a.page.evaluate(()=>{const t=today(),D=n=>addDays(t,-n);S.r3=D(5);S.hp={};S.days={};S.doneLog={};G.sess={};PRD={};S.goalHist=null;
    PR.list=['a','b','c'].map(i=>({id:i,t:i,kind:'main',freq:'d',per:4,start:D(20)}));let n=0;
    const done=(k,x)=>{while(x--)S.doneLog['x'+n++]=k},chk=(k,...ids)=>ids.forEach(i=>setChk(PR.list.find(p=>p.id===i),k,true)),f=k=>+((dayFactor(k)-1)*100).toFixed(3),o={};
    done(D(1),2);o.tva=f(D(1));done(D(7),2);o.fore=f(D(7));o.fler=(done(D(2),5),f(D(2)));
    o.s0=streakDays();day(D(1)).q=true;o.s1=streakDays();chk(D(3),'a');o.s2=streakDays();chk(D(3),'b','c');o.s3=streakDays();done(t,1);o.idag=streakDays();done(t,2);o.idag3=streakDays();return o});
  assert.deepEqual(r,{tva:.222,fore:-1,fler:.333,s0:0,s1:2,s2:2,s3:3,idag:3,idag3:4});
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('Playbook-förslaget på Edge: rätt läge, högst en gång per dag (v3.18)',async()=>{
  const key=async(s,f)=>{const now=at(s),d=base(now,10);d.rem=[{id:'r1',t:'x'}];d.ob=1;d.doneLog={...(d.doneLog||{}),};const a=await app(s,d);
    const r=await a.page.evaluate(f=>{const y=addDays(today(),-1);S.days[y]={h:[],q:f!=='miss'};if(f==='miss')for(const k in S.doneLog)if(S.doneLog[k]===y)delete S.doneLog[k];
      const o=[nuKey()];if(o[0]){nuOff(o[0]);o.push(nuKey())}S.tom=[{id:'t',t:'x',d:addDays(today(),1)}];PB.nu=null;o.push(nuKey());return o},f);await a.ctx.close();return r};
  assert.deepEqual(await key('2026-06-15T21:00:00+02:00'),['eve',null,null]);
  assert.deepEqual(await key('2026-06-15T09:00:00+02:00','miss'),['miss',null,'miss']);
  assert.deepEqual(await key('2026-06-15T13:00:00+02:00'),['noon',null,'noon']);
  assert.deepEqual(await key('2026-06-15T09:00:00+02:00'),[null,null]);
});

test('regnbågen är brandfärgerna, samma i ringen och i ramen (v3.26)',async()=>{
  const a=await app('2026-06-15T09:00:00+02:00');
  const r=await a.page.evaluate(()=>{const e=document.createElement('div');e.className='qbox';document.body.appendChild(e);const c=getComputedStyle(e,'::before').backgroundImage.match(/rgb\([^)]*\)/g);e.remove();
    return{ring:QRB,ram:c.map(x=>'#'+x.match(/\d+/g).map(n=>(+n).toString(16).padStart(2,'0')).join('').toUpperCase())}});
  assert.deepEqual(r.ring.slice(0,4),['#F4A65A','#D946EF','#3E7BFF','#10D95B']);
  assert.deepEqual(r.ram,r.ring);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});
