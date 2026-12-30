/* Röktester för att skriva direkt på plats (v3.29, src/js/02-write.js, 04-write-money.js, 07-write-gym.js).
   Regeln: ingen ruta kommer upp när man skriver. Raden växer fram, fokus kommer i samma tryck, tomt fält ändrar inget. */
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {serve,browser,openApp,base} from '../lib.mjs';
let srv,b;
before(async()=>{srv=await serve();b=await browser()});
after(async()=>{await b.close();await srv.close()});
const user=()=>{const d=base(new Date(),30);d.rem=[{id:'r1',t:'Ett'},{id:'r2',t:'Två'}];d.hintRow=1;d.salarySnooze=d.plDay;d.salary={amount:30000,month:d.plDay.slice(0,7)};d.salaryHist={[d.plDay.slice(0,7)]:30000};d.fixed=[{n:'Hyra',a:8000,d:28}];return d};
async function start(data=user(),media){const a=await openApp(b,srv.url,{data});const p=a.page;if(media)await p.emulateMedia(media);
  await p.waitForFunction(()=>!document.getElementById('pl'),null,{timeout:8000});await p.waitForTimeout(500);return a}
const jsc=(p,s)=>p.evaluate(s=>document.querySelector(s).click(),s);
/* Fokus i samma tryck (annars kommer inte tangentbordet upp på iPhone) och ingen ruta */
const live=async(p,s,m)=>assert.ok(await p.evaluate(s=>{document.querySelector(s).click();return !!WR&&WR.row.contains(document.activeElement)&&document.activeElement.matches('.wri')&&!document.querySelector('.bs')},s),m);
const type=async(p,t,k='Enter')=>{await p.keyboard.press('Control+a');await p.keyboard.type(t);await p.keyboard.press(k)};
const shut=p=>p.waitForFunction(()=>!WR);
const end=async a=>{assert.deepEqual(a.errors,[]);await a.ctx.close()};

test('to-do: raden växer ur pluset, tom rad försvinner, tryck utanför sparar, Escape ångrar',async()=>{
  const a=await start(),p=a.page,rem=()=>p.evaluate(()=>S.rem.map(x=>x.t).join());
  await live(p,'#remh .rbtn','ny rad');await p.keyboard.press('Enter');await shut(p);await p.waitForTimeout(600);
  assert.equal(await rem(),'Ett,Två');assert.equal(await p.locator('#app .swipe[data-id]').count(),2,'tom rad är borta');
  await live(p,'#remh .rbtn');await p.keyboard.type('<b>Tre</b>');await p.mouse.click(195,90);await shut(p);assert.equal(await rem(),'Ett,Två,<b>Tre</b>');await p.waitForTimeout(600);
  assert.equal(await p.locator('.bs').count(),0,'trycket utanför gör inget annat');
  for(const [t,k,w] of [['Nytt','Enter','Nytt'],['Fel','Escape','Nytt'],[' ','Enter','Nytt']]){await p.evaluate(()=>wrRemEdit('r1'));await type(p,t,k);await shut(p);await p.waitForTimeout(250);assert.equal(await rem(),w+',Två,<b>Tre</b>')}
  await p.waitForTimeout(500);await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded===true);assert.equal(await rem(),'Nytt,Två,<b>Tre</b>');
  await end(a)});

test('to-do: texten står still när den blir skrivbar och när den sparas',async()=>{
  const a=await start(),p=a.page;await p.evaluate(()=>document.querySelector('#remh').scrollIntoView({block:'center'}));await p.waitForTimeout(1500);
  const pos=()=>p.evaluate(()=>{const e=document.querySelector('#app .swipe[data-id=r1] .txt'),i=e.querySelector('.wri')||e,r=i.getBoundingClientRect(),s=document.querySelector('#app .swipe[data-id=r2]').getBoundingClientRect();return[r.left,r.top,s.top]});
  const x=await pos();await p.evaluate(()=>wrRemEdit('r1'));const y=await pos();await p.keyboard.press('Enter');await shut(p);await p.waitForTimeout(500);const z=await pos();
  for(const q of [y,z])q.forEach((v,i)=>assert.ok(Math.abs(v-x[i])<1,`${q} mot ${x}`));await end(a)});

test('varför: skrivs i bilden, tömd text ger tillbaka den gamla',async()=>{
  const u=user();u.why='Familjen';const a=await start(u),p=a.page;
  await live(p,'[data-act=why]');await type(p,'Friheten');await shut(p);assert.equal(await p.evaluate(()=>S.why),'Friheten');await p.waitForTimeout(300);
  await live(p,'[data-act=why]');await p.keyboard.press('Control+a');await p.keyboard.press('Delete');await p.keyboard.press('Enter');await shut(p);await p.waitForTimeout(300);
  assert.equal(await p.textContent('[data-act=why] span'),'Friheten');await end(a)});

test('ekonomi: ny fast kostnad och faktura på plats, ändra, ta bort och ångra',async()=>{
  const a=await start(),p=a.page;await p.evaluate(()=>cfOpen());await p.waitForTimeout(1100);
  await live(p,'#cfv [data-c=addfix]');await p.keyboard.type('Gym');await p.keyboard.press('Enter');await p.keyboard.type('12500');assert.equal(await p.evaluate(()=>document.activeElement.value.replace(/\D/g,'')),'12500');
  await p.keyboard.press('Enter');await p.keyboard.press('Enter');await shut(p);await p.waitForTimeout(700);
  assert.deepEqual(await p.evaluate(()=>S.fixed.map(f=>f.n+f.a)),['Hyra8000','Gym12500']);
  await p.evaluate(()=>{const r=[...document.querySelectorAll('#cfv .cfr[data-c=fix]')].find(r=>r.textContent.includes('Hyra'));r.querySelector('.cfa').click()});await type(p,'9000');await p.evaluate(()=>document.activeElement.blur());await shut(p);await p.waitForTimeout(700);
  assert.equal(await p.evaluate(()=>S.fixed[0].a),9000);
  await p.evaluate(()=>[...document.querySelectorAll('#cfv .cfr[data-c=fix]')].find(r=>r.textContent.includes('Hyra')).click());await jsc(p,'#cfv .cfx');await p.waitForTimeout(900);assert.equal(await p.evaluate(()=>S.fixed.length),1);
  await p.evaluate(()=>document.querySelector('#bubw .bub[data-key=undo] button').click());await p.waitForTimeout(500);assert.equal(await p.evaluate(()=>S.fixed.map(f=>f.n).join()),'Hyra,Gym');
  assert.equal(await p.locator('.bs').count(),0);await end(a)});

test('lönedagen: frågan är en rad i Finances, beloppet skrivs i den, krysset döljer den',async()=>{
  const u=user(),t=u.plDay.slice(0,7),q=new Date(t+'-01T12:00');q.setMonth(q.getMonth()-3);const old=q.toISOString().slice(0,7);u.salarySnooze=null;u.payDay=1;u.salary={amount:30000,month:old};u.salaryHist={[old]:30000};
  let a=await start(u),p=a.page;assert.equal(await p.locator('.bs').count(),0,'ingen ruta');assert.equal(await p.locator('#cost .salq').count(),1);
  await live(p,'[data-act=salask]');await p.keyboard.type('31500');await p.keyboard.press('Enter');await shut(p);await p.waitForTimeout(900);
  assert.equal(await p.evaluate(()=>S.salary.amount),31500);assert.equal(await p.locator('#cost .salq').count(),0);await end(a);
  a=await start(u);p=a.page;await jsc(p,'[data-act=salskip]');await p.waitForTimeout(900);assert.equal(await p.locator('#cost .salq').count(),0);assert.equal(await p.evaluate(()=>S.salary.amount),30000);await end(a)});

test('gym: ny övning, namn och set ändras i kortet, ta bort och ångra',async()=>{
  const a=await start(),p=a.page;await p.evaluate(()=>{G.ex=[{id:'e1',cat:'legs',name:'Squat',w:100,sets:3,thr:6,step:2.5}];renderGym();goPage(3)});await p.waitForTimeout(600);
  await p.evaluate(()=>openCat('legs',document.querySelector('#gym [data-part="legs"]')));await p.waitForTimeout(1300);
  await live(p,'#gv [data-g=addex]');await p.keyboard.press('Enter');await shut(p);await p.waitForTimeout(700);assert.equal(await p.locator('#gv .ex').count(),1,'tomt kort försvinner');
  await live(p,'#gv [data-g=addex]');await p.keyboard.type('Hack squat');await p.keyboard.press('Enter');await p.waitForTimeout(700);
  await live(p,'#gv .ex.open [data-g=editex]');await jsc(p,'#gv .exset [data-d="1"]');await type(p,'Leg press');await shut(p);await p.waitForTimeout(600);
  assert.deepEqual(await p.evaluate(()=>G.ex.map(e=>e.name+e.sets)),['Squat3','Leg press4']);
  await jsc(p,'#gv .ex.open [data-g=editex]');await jsc(p,'#gv .exdel');await p.waitForTimeout(900);assert.equal(await p.evaluate(()=>G.ex.length),1);
  await p.evaluate(()=>document.querySelector('#bubw .bub[data-key=undo] button').click());assert.equal(await p.evaluate(()=>G.ex.length),2);await end(a)});

test('personbästa: skrivs på pelaren, tom pelare sjunker, ta bort och ångra',async()=>{
  const a=await start(),p=a.page;await p.evaluate(()=>{const t=today();G.pb=[{id:'p1',n:'Deadlift',kg:180,d:t},{id:'p2',n:'Squat',kg:140,d:t}];renderGym();goPage(3)});await p.waitForTimeout(600);
  await p.evaluate(()=>openCat('pb',document.querySelector('#gym [data-part="pb"]')));await p.waitForTimeout(1200);
  await p.mouse.click(...await p.evaluate(()=>{const r=document.querySelector('.ped[data-id=p2] .pedl b').getBoundingClientRect();return[r.left+r.width/2,r.top+10]}));
  assert.ok(await p.evaluate(()=>!!WR&&document.activeElement.matches('.ped .wri')));await type(p,'142.5');await p.keyboard.press('Enter');await shut(p);await p.waitForTimeout(600);assert.equal(await p.evaluate(()=>G.pb[1].kg),142.5);
  await live(p,'#gv .pbadd');await p.keyboard.press('Escape');await shut(p);await p.waitForTimeout(900);assert.equal(await p.locator('#gv .ped:not(.ghost)').count(),2);
  await live(p,'.ped[data-id=p1]');await jsc(p,'.pedx');await p.waitForTimeout(900);assert.equal(await p.evaluate(()=>G.pb.length),1);
  await p.evaluate(()=>document.querySelector('#bubw .bub[data-key=undo] button').click());assert.equal(await p.evaluate(()=>G.pb.map(x=>x.n).join()),'Deadlift,Squat');await end(a)});

test('mindre rörelse: samma resultat utan animationer',async()=>{
  const a=await start(user(),{reducedMotion:'reduce'}),p=a.page;await live(p,'#remh .rbtn');await p.keyboard.type('Tre');await p.keyboard.press('Enter');await shut(p);assert.equal(await p.evaluate(()=>S.rem.length),3);
  await p.evaluate(()=>cfOpen());await p.waitForTimeout(300);await live(p,'#cfv [data-c=addfix]');await p.keyboard.type('Gym');await p.keyboard.press('Escape');await shut(p);assert.equal(await p.evaluate(()=>S.fixed.length),1);assert.equal(await p.locator('#cfv .cfnew').count(),0);await end(a)});
