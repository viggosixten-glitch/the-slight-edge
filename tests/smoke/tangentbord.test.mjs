/* Röktester för tangentbordet (v3.30, src/js/08-kbd.js). Chromium har inget skärmtangentbord, så visualViewport ersätts med ett låtsat som är 380 px högt. */
import {test,before,after} from 'node:test';
import assert from 'node:assert/strict';
import {serve,browser,base,appDay} from '../lib.mjs';
let srv,b;
before(async()=>{srv=await serve();b=await browser()});
after(async()=>{await b.close();await srv.close()});
const MOCK=()=>{const v=new EventTarget();let h=null,t=0,up=0;for(const [k,g] of Object.entries({height:()=>h??innerHeight,width:()=>innerWidth,offsetTop:()=>0,offsetLeft:()=>0,scale:()=>1}))Object.defineProperty(v,k,{get:g});
  Object.defineProperty(window,'visualViewport',{value:v});const c=()=>setTimeout(()=>{const a=document.activeElement,u=+!!(a&&a.matches('input,textarea'));if(u===up)return;up=u;clearTimeout(t);t=setTimeout(()=>{h=u?innerHeight-380:null;v.dispatchEvent(new Event('resize'))},u?300:60)},0);
  document.addEventListener('focusin',c);document.addEventListener('focusout',c)};
async function start({mock=MOCK,ua,size=[390,844],scr=size,ls={}}={}){const u=base(new Date(),30);u.rem=[1,2,3].map(i=>({id:'r'+i,t:'Sak '+i}));u.hintRow=1;u.salarySnooze=u.plDay;u.days[appDay(new Date())]={q:true,h:[],a:{top3:['','',''],why:''}};
  const ctx=await b.newContext({viewport:{width:size[0],height:size[1]},hasTouch:true,isMobile:true,locale:'en-US',serviceWorkers:'block',...(ua?{userAgent:ua,screen:{width:scr[0],height:scr[1]}}:{})}),p=await ctx.newPage(),errors=[];p.on('pageerror',e=>errors.push(String(e)));
  await p.addInitScript(mock);await p.addInitScript(o=>{for(const k in o)if(!localStorage.getItem(k))localStorage.setItem(k,o[k])},ls);await p.addInitScript(d=>{if(!localStorage.getItem('lifedesigner:v1'))localStorage.setItem('lifedesigner:v1',d)},JSON.stringify(u));await p.goto(srv.url);
  await p.waitForFunction(()=>typeof loaded!=='undefined'&&loaded===true&&!document.getElementById('pl'));await p.waitForTimeout(700);
  await p.evaluate(()=>scrollTo(0,document.querySelector('#app .tdh').getBoundingClientRect().top+scrollY-110));await p.waitForTimeout(500);return{ctx,p,errors}}
const bot=p=>p.evaluate(()=>KB.row&&KB.row.getBoundingClientRect().bottom);
const over=async(p,m)=>{const y=await bot(p);assert.ok(Math.abs(y-452)<1.5,`${m}: ${y}`)};

test('raden hamnar 12 px ovanför tangentbordet, följer med när den växer, och sidan går tillbaka',async()=>{
  const {ctx,p,errors}=await start(),y0=await p.evaluate(()=>Math.round(scrollY));
  /* Första gången vet appen inte hur högt tangentbordet är */
  await p.evaluate(()=>document.querySelector('#remh .rbtn').click());await p.waitForTimeout(1400);await over(p,'ny to-do');
  await p.keyboard.type('En väldigt lång sak som behöver flera rader för att få plats i rutan, verkligen');await p.waitForTimeout(800);await over(p,'tre rader');
  await p.keyboard.press('Enter');await p.waitForTimeout(1300);assert.equal(await p.evaluate(()=>Math.round(scrollY)),y0);
  /* Överst på sidan: ner till tangentbordet. Rörelsen är jämn, utan hopp */
  const hop=await p.evaluate(async()=>{let m=0,l=scrollY;wrRemEdit('r1');const t=performance.now();await new Promise(k=>{const f=()=>{m=Math.max(m,Math.abs(scrollY-l));l=scrollY;performance.now()-t<1300?requestAnimationFrame(f):k()};f()});return m});
  await over(p,'ändra överst');assert.ok(hop<90,'jämn rörelse: '+hop);await p.keyboard.press('Enter');await p.waitForTimeout(1200);
  await p.evaluate(()=>tkAdd('r2'));await p.waitForTimeout(1500);for(const t of ['A','B','C']){await over(p,'check '+t);await p.keyboard.type(t);await p.keyboard.press('Enter');await p.waitForTimeout(900)}await over(p,'checkar');
  assert.deepEqual(errors,[]);await ctx.close()});

test('raden längst ner i Cash flow får plats ovanför tangentbordet, och extrautrymmet försvinner efteråt',async()=>{
  const {ctx,p,errors}=await start();await p.evaluate(()=>cfOpen());await p.waitForTimeout(1100);const h=await p.evaluate(()=>document.getElementById('cfv').scrollHeight);
  await p.evaluate(()=>document.querySelector('#cfv [data-c=addfix]').click());await p.waitForTimeout(1700);await over(p,'fast kostnad');
  await p.keyboard.press('Escape');await p.waitForTimeout(1600);assert.equal(await p.evaluate(()=>document.getElementById('cfv').scrollHeight),h);assert.equal(await p.evaluate(()=>KB.on||KB.pad>0),false);
  assert.deepEqual(errors,[]);await ctx.close()});

const IPHONE='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/26.0 Mobile/15E148 Safari/604.1';
/* Följer raden bild för bild från trycket, utan att något skrivs */
const follow=(p,act,ms=1300)=>p.evaluate(async([act,ms])=>{const y0=scrollY,t0=performance.now(),T=[];(0,eval)(act);await new Promise(k=>{const f=()=>{const t=performance.now()-t0;T.push([t,KB.row?KB.row.getBoundingClientRect().bottom:0,scrollY-y0]);t<ms?requestAnimationFrame(f):k()};requestAnimationFrame(f)});return T},[act,ms]);

test('iPhone, allra första gången: raden glider direkt i trycket och är på plats innan man skriver (v3.35)',async()=>{
  /* Telefonen meddelar tangentbordet (381 px) först efter 900 ms. Appen räknar med 386 från början (328 + Safaris list 58) */
  const slow=`(${MOCK})()`.replace('innerHeight-380','innerHeight-381').replace('u?300:60','u?900:60');
  const {ctx,p,errors}=await start({mock:slow,ua:IPHONE});assert.equal(await p.evaluate(()=>localStorage.getItem('edge:kb')),null);
  const T=await follow(p,"wrRemEdit('r1')",1600);
  const first=T.find(x=>Math.abs(x[2])>1);assert.ok(first&&first[0]<150,'börjar direkt: '+(first&&first[0]));
  const b=T.filter(x=>x[0]<880).at(-1);assert.ok(Math.abs(b[1]-446)<1.5,'framme före beskedet: '+b);
  /* De sista pixlarna rättas mjukt */
  const after=T.filter(x=>x[0]>880);for(let i=1;i<after.length;i++)assert.ok(Math.abs(after[i][1]-after[i-1][1])<2.5,'inget hopp när beskedet kommer');
  assert.ok(Math.abs(T.at(-1)[1]-451)<1.5,'slutläge: '+T.at(-1));assert.equal(await p.evaluate(()=>+localStorage.getItem('edge:kb')),381);
  assert.deepEqual(errors,[]);await ctx.close()});

test('iPhone: raden ligger kvar ovanför tangentbordet även om telefonen aldrig säger till, och rutan längst ner glider med (v3.35)',async()=>{
  const tyst=()=>{const v=new EventTarget();for(const [k,g] of Object.entries({height:()=>innerHeight,width:()=>innerWidth,offsetTop:()=>0,offsetLeft:()=>0,scale:()=>1}))Object.defineProperty(v,k,{get:g});Object.defineProperty(window,'visualViewport',{value:v})};
  const {ctx,p,errors}=await start({mock:tyst,ua:IPHONE}),y0=await p.evaluate(()=>Math.round(scrollY));
  const T=await follow(p,"wrRemEdit('r1')",2300);assert.ok(Math.abs(T.at(-1)[1]-446)<1.5,'ligger kvar: '+T.at(-1));
  await p.keyboard.press('Enter');await p.waitForTimeout(1200);assert.equal(await p.evaluate(()=>Math.round(scrollY)),y0);
  const kb=()=>p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb'))||0);
  await p.evaluate(()=>{importSheet();document.querySelector('#imp').focus({preventScroll:true})});await p.waitForTimeout(900);assert.equal(await kb(),386);
  await p.evaluate(()=>document.activeElement.blur());await p.waitForTimeout(900);assert.equal(await kb(),0);
  assert.deepEqual(errors,[]);await ctx.close()});

/* Ägarens iPhone 30 dec, uppmätt på skärmbild: skärm 852, sidan börjar under statusraden (793 hög), tangenterna 301, Safaris list 58 ovanför.
   iOS uppger 551 som synlig höjd (852-301), alltså 59 för mycket. Raden låg då bakom tangentbordet */
const HEM=`Object.defineProperty(navigator,'standalone',{value:true});(${MOCK})()`.replace('innerHeight-380','551').replace('u?300:60','u?500:60');
const HEMUA='Mozilla/5.0 (iPhone; CPU iPhone OS 18_7 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Mobile/15E148';
test('hemskärmsappen: raden ligger ovanför både tangenterna och Safaris list, före och efter att telefonen sagt till (v3.36)',async()=>{
  /* 1: telefonen har kvar den felaktiga höjden 242 från v3.35. 2: helt ny */
  for(const [ls,fore] of [[{'edge:kb':'242'},422],[{},395]]){
    const {ctx,p,errors}=await start({mock:HEM,ua:HEMUA,size:[393,793],scr:[393,852],ls});
    const T=await follow(p,"document.querySelector('#remh .rbtn').click()",1900);
    const b=T.filter(x=>x[0]<490).at(-1),max=Math.max(...T.filter(x=>x[0]>700).map(x=>x[1]));
    assert.ok(b[1]<fore+14,'på väg eller framme före beskedet: '+b);
    assert.ok(max<434,'aldrig bakom listen (434): '+max);assert.ok(Math.abs(T.at(-1)[1]-422)<1.5,'slutläge: '+T.at(-1));
    assert.equal(await p.evaluate(()=>kbLast({inputMode:''})),359);
    await p.keyboard.press('Escape');await p.waitForTimeout(1200);
    await p.evaluate(()=>{importSheet();document.querySelector('#imp').focus({preventScroll:true})});await p.waitForTimeout(1300);
    assert.equal(await p.evaluate(()=>parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--kb'))),359);
    assert.deepEqual(errors,[]);await ctx.close()}});

test('höjden rättas bara när den är omöjlig (v3.36)',async()=>{
  const hem=`Object.defineProperty(navigator,'standalone',{value:true});(${MOCK})()`;
  const A=await start({mock:hem,ua:HEMUA,size:[393,793],scr:[393,852]});assert.deepEqual(await A.p.evaluate(()=>[242,269,301,328,359,386].map(kbFix)),[359,386,359,386,359,386]);await A.ctx.close();
  const B=await start({mock:hem,ua:HEMUA,size:[440,894],scr:[440,956]});assert.deepEqual(await B.p.evaluate(()=>[258,285,320,347,378,405].map(kbFix)),[378,405,378,405,378,405]);await B.ctx.close();
  /* Dator och Android: oförändrat */
  const C=await start();assert.deepEqual(await C.p.evaluate(()=>[242,301,380].map(kbFix)),[242,301,380]);await C.ctx.close()});
