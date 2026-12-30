/* Röktester för checkarna i to-dos (v3.28, src/js/02-steps.js): öppna, bocka av, lägga till, ändra, ta bort, ångra. */
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {serve,browser,openApp,base,appDay} from '../lib.mjs';
let srv,b;
before(async()=>{srv=await serve();b=await browser()});
after(async()=>{await b.close();await srv.close()});
const user=()=>{const d=base(new Date(),30);d.rem=[{id:'r1',t:'Test 1'},{id:'r2',t:'Test 2',st:[{t:'A',d:1},{t:'B',d:0},{t:'C',d:0}]},{id:'r3',t:'Test 3'}];d.hintRow=1;d.salarySnooze=d.plDay;return d};
async function start(data=user(),media){const a=await openApp(b,srv.url,{data});const p=a.page;if(media)await p.emulateMedia(media);
  await p.waitForFunction(()=>!document.getElementById('pl'),null,{timeout:8000});await p.waitForTimeout(500);
  await p.evaluate(()=>scrollTo(0,document.querySelector('#app .tdh').getBoundingClientRect().top+scrollY-110));await p.waitForTimeout(1500);return a}
const R='#app .swipe[data-id=r2] ';
const still=p=>p.waitForFunction(()=>!tkRaf);
const st=(p,id='r2')=>p.evaluate(id=>{const x=S.rem.find(x=>x.id===id);return x&&x.st?x.st.map(s=>s.t+s.d).join(' '):null},id);
const hold=async(p,sel)=>{await p.evaluate(s=>document.querySelector(s).scrollIntoView({block:'center'}),sel);await p.waitForTimeout(250);const e=await p.locator(sel).first().boundingBox();await p.mouse.move(e.x+120,e.y+Math.min(28,e.height/2));await p.mouse.down();await p.waitForTimeout(520);await p.mouse.up();await p.waitForSelector('.cm')};
const boxes=p=>p.evaluate(()=>[...document.querySelectorAll('#app .swipe[data-id]')].map(e=>{const r=e.getBoundingClientRect();return[e.dataset.id,Math.round((r.top+scrollY-document.getElementById('app').getBoundingClientRect().top-scrollY)*2)/2,Math.round(r.height)]}));

test('checkar: raden fälls ut och ihop utan hopp, även när man vänder mitt i, och landar exakt där den började (v3.28)',async()=>{
  const a=await start(),p=a.page,b0=await boxes(p);
  await p.evaluate(()=>{window.__mx=0;window.__on=1;let last=null;(function f(){if(!__on)return;
    const now=['#app .swipe[data-id=r3]','#app .tomh'].map(s=>document.querySelector(s).getBoundingClientRect().top+scrollY),g=document.querySelector('#app .tkg').getBoundingClientRect();now.push(g.bottom+scrollY);
    /* Glaset under raden r2 och raden efter ska alltid ha samma mellanrum */
    window.__gap=[...(window.__gap||[]),now[0]-now[2]];
    if(last)now.forEach((v,i)=>{__mx=Math.max(__mx,Math.abs(v-last[i]))});last=now;requestAnimationFrame(f)})()});
  await p.click(R+'.tkh');await p.waitForTimeout(140);await p.click(R+'.tkh');await p.waitForTimeout(90);await p.click(R+'.tkh');await still(p);
  const open=await boxes(p);assert.ok(open[1][2]>b0[1][2]+4*40,'raden är öppen: '+open[1][2]);
  await p.click(R+'.tkh');await still(p);
  const m=await p.evaluate(()=>{__on=0;return{mx:__mx,lo:Math.min(...__gap),hi:Math.max(...__gap)}});
  assert.ok(m.mx<40,'största steg på en bildruta: '+m.mx.toFixed(1)+' px');
  assert.ok(m.hi-m.lo<1,'mellanrummet under raden ändras: '+m.lo.toFixed(2)+'–'+m.hi.toFixed(2));
  assert.deepEqual(await boxes(p),b0);
  assert.equal(await p.evaluate(()=>[...document.getElementById('app').children].filter(e=>e.style.translate).length),0,'inget ligger kvar flyttat');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('checkar: sista checken gör hela to-don klar, den räknas som en, och Ångra ger tillbaka checkarna (v3.28)',async()=>{
  const a=await start(),p=a.page,n=await p.evaluate(()=>doneCount(today()));
  await p.click(R+'.tkh');await still(p);
  await p.click(R+'.tks:nth-child(2)');await p.waitForTimeout(300);
  assert.equal(await st(p),'A1 B1 C0');assert.equal(await p.evaluate(()=>doneCount(today())),n,'en check räknas inte');
  await p.click(R+'.tks:nth-child(3)');await p.waitForSelector(R+'>.habit.done',{timeout:5000});await p.waitForTimeout(1500);
  assert.equal(await p.evaluate(()=>doneCount(today())),n+1);assert.equal(await p.locator('#app .tkr').count(),0);
  await p.click(R+'>.habit');await p.waitForTimeout(900);
  assert.equal(await st(p),'A1 B1 C0');assert.equal(await p.evaluate(()=>doneCount(today())),n);
  /* Ringen gör allt klart på en gång */
  await p.click(R+'.tkb');await p.waitForSelector(R+'>.habit.done',{timeout:5000});assert.equal(await st(p),'A1 B1 C1');
  await p.waitForTimeout(1500);await p.click(R+'>.habit');await p.waitForTimeout(900);assert.equal(await st(p),'A1 B1 C0');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('checkar: lägg till från hållmenyn, ändra, ta bort och ångra, och allt finns kvar efter omstart (v3.28)',async()=>{
  const a=await start(),p=a.page,T='#app .swipe[data-id=r3] ',b0=await boxes(p);
  await hold(p,T);await p.click('.cm [data-cm=steps]');await still(p);
  assert.ok(await p.evaluate(()=>document.activeElement.classList.contains('tki')),'skrivfältet har fokus');
  /* Inget skrivet: raden blir en vanlig rad igen */
  await p.keyboard.press('Enter');await p.waitForFunction(()=>!document.querySelector('#app .swipe[data-id=r3] .tkr'));assert.deepEqual(await boxes(p),b0);
  await p.waitForTimeout(500);await hold(p,T);await p.click('.cm [data-cm=steps]');
  for(const t of ['Ett','Två','<b>Tre</b>']){await p.keyboard.type(t);await p.keyboard.press('Enter')}
  await still(p);assert.equal(await st(p,'r3'),'Ett0 Två0 <b>Tre</b>0');assert.equal(await p.locator(T+'.tks b').count(),0);
  /* Text som inte hunnit bekräftas sparas när fältet lämnas */
  await p.keyboard.type('Fyra');await p.evaluate(()=>document.activeElement.blur());await still(p);assert.equal(await p.locator(T+'.tks').count(),4);
  await hold(p,T+'.tks:nth-child(1)');await p.click('.cm [data-cm=edit]');await p.waitForSelector('.tks .wri');await p.fill('.tks .wri','Nytt');await p.keyboard.press('Enter');await p.waitForTimeout(400);
  assert.equal(await st(p,'r3'),'Nytt0 Två0 <b>Tre</b>0 Fyra0');
  await hold(p,T+'.tks:nth-child(2)');await p.click('.cm [data-cm=del]');await p.waitForTimeout(700);assert.equal(await st(p,'r3'),'Nytt0 <b>Tre</b>0 Fyra0');
  await p.click('#bubw .bub[data-key=undo] button');await p.waitForTimeout(500);assert.equal(await st(p,'r3'),'Nytt0 Två0 <b>Tre</b>0 Fyra0');
  await p.waitForTimeout(400);await p.reload();await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded===true);
  assert.equal(await st(p,'r3'),'Nytt0 Två0 <b>Tre</b>0 Fyra0');assert.equal(await p.locator('#app .tkh[aria-expanded=true]').count(),0,'stängd efter omstart');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('checkar: en rad öppen åt gången, svep för att ta bort fungerar på en öppen rad, och minskad rörelse går direkt (v3.28)',async()=>{
  const d=user();d.rem[2].st=[{t:'X',d:0}];
  const a=await start(d),p=a.page;
  await p.click(R+'.tkh');await still(p);await p.click('#app .swipe[data-id=r3] .tkh');await still(p);
  assert.deepEqual(await p.evaluate(()=>[...document.querySelectorAll('#app .tkh')].map(e=>e.getAttribute('aria-expanded'))),['false','true']);
  const e=await p.locator('#app .swipe[data-id=r3] .tkr').boundingBox();
const cdp=await a.ctx.newCDPSession(p),tp=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y:e.y+28}]});
  await tp('touchStart',e.x+320);for(let i=1;i<=10;i++){await tp('touchMove',e.x+320-i*14);await p.waitForTimeout(16)}await p.waitForTimeout(120);await tp('touchEnd');await p.waitForTimeout(700);
  if(await p.evaluate(()=>S.rem.some(x=>x.id==='r3'))){{const q=await p.locator('#app .swipe[data-id=r3] .del').boundingBox();await p.mouse.click(q.x+q.width-30,q.y+q.height/2)}await p.waitForTimeout(900)}
  assert.equal(await p.evaluate(()=>S.rem.map(x=>x.id).join()),'r1,r2');
  assert.deepEqual(a.errors,[]);await a.ctx.close();
  const c=await start(user(),{reducedMotion:'reduce'}),q=c.page;
  await q.click(R+'.tkh');assert.ok((await boxes(q))[1][2]>200);await q.click(R+'.tks:nth-child(2)');await q.click(R+'.tks:nth-child(3)');await q.waitForSelector(R+'>.habit.done');
  assert.deepEqual(c.errors,[]);await c.ctx.close();
});

test('checkar: följer med till arkivet och tillbaka, och trasig data städas (v3.28)',async()=>{
  const d=user(),y=appDay(new Date(),1);d.rem.push({id:'r4',t:'Test 4',st:'fel'},{id:'r5',t:'Test 5',st:[{t:'ok',d:0},null,{d:1}]});
  const a=await start(d),p=a.page;
  assert.equal(await st(p,'r4'),null);assert.equal(await st(p,'r5'),'ok0');
  const r=await p.evaluate(y=>{const o=[];taskDone('r2',y);const x=S.archive.find(x=>x.id==='r2');o.push(x.st.map(s=>s.d).join(''));taskUndone('r2');const z=S.rem.find(x=>x.id==='r2');o.push(z.st.map(s=>s.d).join(''),z.sb===undefined);return o},y);
  assert.deepEqual(r,['111','100',true]);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('checkar: ringens bitar ligger i samma ordning som listan och korsar aldrig varandra, med 2 till 12 checkar (v3.28)',async()=>{
  const d=user();d.rem=[2,3,4,5,6,8,12].map(n=>({id:'n'+n,t:'T'+n,st:[...Array(n).keys()].map(i=>({t:'S'+i,d:i%3?0:1}))}));
  d.rem.forEach(x=>{x.st[x.st.length-1].d=0});
  const a=await start(d),p=a.page;
  const r=await p.evaluate(()=>{const o={};for(const id in TK){const r=TK[id],n=r.s.length;let mn=1e9,at=0,ord=true;
    for(let i=0;i<=100;i++){r.p.x=i/100;tkPaint(r);
      const arcs=r.gs.map(([g,c])=>{const v=k=>+c.getAttribute(k),R=v('r'),cy=v('cy'),ds=c.getAttribute('stroke-dasharray'),sw=ds==='none'?360:parseFloat(ds)/(2*Math.PI*R)*360,s=parseFloat(c.getAttribute('transform').slice(7)),pt=[];
        const N=Math.ceil(sw/6);for(let t=0;t<=N;t++){const w=(s+sw*t/N)*Math.PI/180;pt.push([R*Math.cos(w),cy+R*Math.sin(w)])}pt.y=pt.reduce((s,q)=>s+q[1],0)/pt.length;return pt});
      for(let j=0;j<n;j++)for(let k=j+1;k<n;k++){if(arcs[j].y>arcs[k].y+.1)ord=false;for(const u of arcs[j])for(const v of arcs[k]){const q=Math.hypot(u[0]-v[0],u[1]-v[1]);if(q<mn){mn=q;at=i/100}}}}
    r.p.x=0;tkPaint(r);o[n]=[+mn.toFixed(2),at,ord]}return o});
  assert.deepEqual(Object.keys(r).map(Number),[2,3,4,5,6,8,12]);
  for(const n in r){assert.ok(r[n][0]>1.7,n+' checkar: bitarna är '+r[n][0]+' px från varandra vid '+r[n][1]);assert.ok(r[n][2],n+' checkar: fel ordning')}
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('morgonfrågorna: ingen notis om dagens procent efteråt (v3.28)',async()=>{
  const a=await start(),p=a.page;
  await p.evaluate(()=>{S.doneLog={};S.days={};S.hp={};qReceipt()});await p.waitForTimeout(400);
  assert.equal(await p.locator('.rcpt').count(),0);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('svep: Steps ligger bredvid Delete, öppnar raden med fokus i ett tryck, och avklarade rader har bara Delete. Pluset ligger mellan kvar och klart (v3.28)',async()=>{
  const d=user();d.rem.push({id:'r4',t:'Test 4'});d.doneLog={r4:d.plDay};
  const a=await start(d),p=a.page,T='#app .swipe[data-id=r3] ',cdp=await a.ctx.newCDPSession(p);
  const swipe=async sel=>{await p.evaluate(s=>document.querySelector(s).scrollIntoView({block:'center'}),sel);await p.waitForTimeout(200);const e=await p.locator(sel).boundingBox(),tp=(type,x)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y:e.y+28}]});
    await tp('touchStart',e.x+320);for(let i=1;i<=10;i++){await tp('touchMove',e.x+320-i*14);await p.waitForTimeout(16)}await tp('touchEnd');await p.waitForTimeout(600);return e};
  const ids=()=>p.evaluate(()=>[...document.querySelectorAll('#app>.swipe[data-id],#app>#remh')].map(e=>e.dataset.id||'+').join());
  assert.equal(await ids(),'r1,r2,r3,+,r4');
  await swipe(T+'>.habit');
  const g=await p.evaluate(()=>{const s=document.querySelector('#app .swipe[data-id=r3]').getBoundingClientRect(),q=c=>{const t=document.querySelector('#app .swipe[data-id=r3] '+c+' .dt').getBoundingClientRect();return[(t.left-s.left)/s.width,(t.right-s.left)/s.width].map(x=>Math.round(x*100))};
    const c=document.querySelector('#app .swipe[data-id=r3]>.habit').getBoundingClientRect();return{steps:q('.adst'),del:q('.del'),kort:Math.round((c.right-s.left)/s.width*100)}});
  assert.deepEqual(g,{steps:[55,80],del:[80,100],kort:55});
  assert.equal(await p.locator(T+'.adst svg').count()+await p.locator(T+'.del svg').count(),2,'ikoner, ingen text');assert.equal((await p.textContent(T+'.adst')+await p.textContent(T+'.del')).trim(),'');
  /* Ett riktigt fingertryck: raden får inte glida in under fingret */
  {await p.waitForTimeout(400);const q=await p.locator(T+'.adst .dt').boundingBox(),t=(type,on)=>cdp.send('Input.dispatchTouchEvent',{type,touchPoints:on?[{x:q.x+q.width/2,y:q.y+q.height/2}]:[]});await t('touchStart',1);await p.waitForTimeout(120);await t('touchEnd');await p.waitForTimeout(150)}
  assert.ok(await p.evaluate(()=>document.activeElement.classList.contains('tki')),'fokus i samma tryck');
  await still(p);await p.waitForTimeout(400);assert.equal(await p.locator('#app .swipe.sw').count(),0);
  await p.keyboard.type('Ett');await p.keyboard.press('Enter');assert.equal(await st(p,'r3'),'Ett0');
  assert.equal(await p.locator('#app .swipe[data-id=r4] .adst').count(),0,'avklarad rad har bara Delete');
  await p.evaluate(()=>document.activeElement.blur());await still(p);
  await p.click('#remh .rbtn');await p.waitForSelector('#app .wri');await p.fill('#app .wri','Ny');await p.keyboard.press('Enter');await p.waitForTimeout(1200);
  assert.match(await ids(),/^r1,r2,r3,[^,+]+,\+,r4$/);
  assert.deepEqual(a.errors,[]);await a.ctx.close();
});

test('svepet: raden, Steps och Delete möts exakt i varje läge, och Steps och Delete har sina hela färger (v3.33)',async()=>{
  const a=await start(),p=a.page;
  const r=await p.evaluate(()=>{const sw=document.querySelector('#app .swipe[data-id=r2]'),card=sw.querySelector('.habit'),q=c=>sw.querySelector(c);sw.classList.add('sw');swSet(card,-90,90,false);
    /* Klippets kanter i radens mått: M x1 … L x2 … */
    const cut=e=>{const n=e.style.clipPath.match(/-?[\d.]+/g).map(Number),t=new DOMMatrix(getComputedStyle(e).transform).e;return[n[0]+t,n[2]+t]},w=sw.offsetWidth,out=[];
    for(const [o,f] of [[1,0],[12,0],[45.3,0],[90,0],[90,.2],[90,.7],[90,1]]){const s=SWR.get(sw);s.o=o;s.f=f;swDraw(sw);const st=cut(q('.adst')),de=cut(q('.del')),k=new DOMMatrix(getComputedStyle(card).transform).e+w;out.push([o,f,+(st[1]-de[0]).toFixed(2),+((k-st[0])-(w+60-de[1])).toFixed(2)])}
    const bg=e=>{const c=getComputedStyle(e);return[c.backgroundColor,c.backgroundImage,c.boxShadow,c.borderTopRightRadius].join(' ')},res={out,bg:[bg(q('.adst')),bg(q('.del'))]};SWR.get(sw).f=0;closeSw(card);return res});
  for(const [o,f,st,k] of r.out){assert.ok(st>-.03&&st<1.53&&(o<12||f>.2||st>1.47),`Delete ska gå högst 1,5 px in under Steps ${o} ${f}: ${st}`);assert.ok(Math.abs(k)<.03,`raden mot Steps ${o} ${f}: ${k}`)}
  assert.deepEqual(r.bg,['rgb(255, 169, 33) none none 0px','rgb(255, 91, 74) none none 0px']);
  await p.waitForTimeout(700);assert.equal(await p.locator('#app .swipe.sw').count(),0);
  /* Ringens bitar är lika tunna som den vanliga ringen */
  assert.equal(await p.evaluate(()=>+document.querySelector('#app .swipe[data-id=r2] .tkc').getAttribute('stroke-width')),await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lw'))));
  assert.deepEqual(a.errors,[]);await a.ctx.close()});

test('svepet: rutan blinkar aldrig till, och ikonerna ligger mitt i sina ytor (v3.34)',async()=>{
  const a=await start(),p=a.page,e=await p.locator('#app .swipe[data-id=r2]').boundingBox(),y=e.y+e.height/2;
  /* Varje gång svepet ritas: knapparna får aldrig täcka mer än det raden har lämnat */
  await p.evaluate(()=>{const f=swDraw;window.__sw=[];swDraw=sw=>{f(sw);const k=-new DOMMatrix(getComputedStyle(sw.querySelector('.habit')).transform).e;for(const c of ['.adst','.del']){const b=sw.querySelector(c),cp=b.style.clipPath;__sw.push([c,+k.toFixed(2),cp.startsWith('path')?'ritad':cp])}}});
  const c=await a.ctx.newCDPSession(p),tp=(type,x)=>c.send('Input.dispatchTouchEvent',{type,touchPoints:x==null?[]:[{x,y}]});
  const drag=async(x0,x1)=>{await tp('touchStart',x0);for(let i=1;i<=6;i++){await tp('touchMove',x0+(x1-x0)*i/6);await p.waitForTimeout(16)}await tp('touchEnd');await p.waitForTimeout(700)};
  const bf=()=>p.evaluate(()=>getComputedStyle(document.querySelector('#app .swipe[data-id=r2]>.habit')).backdropFilter);assert.equal(await bf(),'none');
  await drag(300,180);assert.equal(await bf(),'none');
  const g=await p.evaluate(()=>{const sw=document.querySelector('#app .swipe[data-id=r2]'),R=e=>e.getBoundingClientRect(),w=R(sw),mid=c=>{const r=R(sw.querySelector(c+' svg'));return w.right-(r.left+r.width/2)};return{w:w.width,h:w.height,st:mid('.adst'),de:mid('.del')}});
  const ox=340/g.h,d=g.w*.2,o=g.w*.25;assert.ok(Math.abs(g.de-(d/2+ox))<.6,'Delete: '+JSON.stringify(g));assert.ok(Math.abs(g.st-(d+o/2+ox))<.6,'Steps: '+JSON.stringify(g));
  await drag(120,260);assert.equal(await p.locator('#app .swipe.sw').count(),0);
  const l=await p.evaluate(()=>__sw);assert.ok(l.length>10);for(const [c,k,cp] of l)assert.equal(cp,k>0?'ritad':'inset(0px 0px 0px 100%)',c+' '+k);
  assert.deepEqual(a.errors,[]);await a.ctx.close()});
