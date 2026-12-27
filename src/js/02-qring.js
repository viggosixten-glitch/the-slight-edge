/* ---------- Regnbågsringen (v3.26, ägarens idé) ----------
   Frågorna öppnas från en liten regnbågsring mitt i bilden som växer ut till rutans ram. När allt är besvarat går ramen tillbaka till den lilla ringen, runt checken.
   Ringen och det frostade glaset (.qbg) är en enda sak: glasets kant följer mitten av ringens linje i varje bildruta, så att det aldrig blir en glipa (v3.26, ägarens krav). Bilden ligger orörd bakom.
   Ringen är en SVG-kurva med samma form (sqPath) och samma färger som rutans ram, så bytet mellan dem syns inte. Den ritas om i rätt storlek i stället för att skalas, så att den är skarp hela tiden. */
/* Regnbågen är alltid brandfärgerna (ägarens beslut): sand, lila, blå, grön, som kurvan i appikonen. Två varv, så att alla fyra syns i ramen samtidigt. Samma lista står i .qbox::before i app.css */
const QRB=['#F4A65A','#D946EF','#3E7BFF','#10D95B','#F4A65A','#D946EF','#3E7BFF','#10D95B','#F4A65A'],QRR=60;
const qrLerp=(a,b,u)=>a+(b-a)*u;
const qrPath=(w,h,R,x,y)=>window.sqPath?sqPath(w,h,R,x,y):`M${x+R} ${y}h${w-2*R}a${R} ${R} 0 0 1 ${R} ${R}v${h-2*R}a${R} ${R} 0 0 1 ${-R} ${R}h${2*R-w}a${R} ${R} 0 0 1 ${-R} ${-R}v${2*R-h}a${R} ${R} 0 0 1 ${R} ${-R}Z`;
/* Ändpunkterna för linear-gradient(115deg) över en yta med mitten i cx,cy */
const qrEnds=(cx,cy,w,h)=>{const a=115*Math.PI/180,s=Math.sin(a),c=-Math.cos(a),l=(Math.abs(w*s)+Math.abs(h*c))/2;return[cx-s*l,cy-c*l,cx+s*l,cy+c*l]};
let qrN=0;
const qrSvg=cls=>{const id='qrg'+(++qrN);return `<svg class="${cls}" aria-hidden="true"><defs><linearGradient id="${id}" gradientUnits="userSpaceOnUse">${QRB.map((c,i)=>`<stop offset="${i/8}" stop-color="${c}"/>`).join('')}</linearGradient></defs><path fill="url(#${id})" fill-rule="evenodd"/></svg>`};
const qrClip=(box,p)=>{box.style.clipPath=box.style.webkitClipPath=p},qrGl=box=>box.previousElementSibling;
/* u = 0: ingenting. u = qrP0: liten ring. u = 1: rutans ram. En enda mjuk rörelse: ringen är rund upp till liten ring och får sedan rutans form utan att farten bryts.
   px = var ramens färger står just nu (0–1). box = rutan: glaset bakom får ringens storlek och innehållet klipps till den */
const qrP0=W=>2*QRR/W;
function qrDraw(svg,W,H,R1,u,px=0,box){
  const p0=qrP0(W),k=p0<1?Math.min(1,Math.max(0,(u-p0)/(1-p0))):0,e=k*k*(3-2*k),w=Math.max(1,W*u),h=w*qrLerp(1,H/W,e),R=qrLerp(w/2,R1,e),t=Math.min(w/2,qrLerp(5,3,k)*Math.min(1,u/p0*1.6)),x=(W-w)/2,y=(H-h)/2,m=t/2;
  svg.querySelector('path').setAttribute('d',qrPath(w,h,R,x,y)+qrPath(w-2*t,h-2*t,Math.max(0,R-t),x+t,y+t));
  if(box){qrClip(box,`path("${qrPath(w-t,h-t,Math.max(0,R-m),x+m,y+m)}")`);
    Object.assign(qrGl(box).style,{inset:'auto',left:x+m+'px',top:y+m+'px',width:w-t+'px',height:h-t+'px',borderRadius:Math.max(0,R-m)+'px'})}
  /* Den lilla ringen visar ett varv (halva listan), därför dubbel längd */
  const a=qrEnds(W/2,H/2,2*w,2*w),b=qrEnds(.9*W-.8*W*px,.5*H,1.8*W,1.8*H),g=svg.querySelector('linearGradient');
  ['x1','y1','x2','y2'].forEach((n,i)=>g.setAttribute(n,qrLerp(a[i],b[i],e).toFixed(1)))}
function qrRun(svg,box,from,to,dur,ease,px,end){
  const R1=parseFloat(getComputedStyle(box).borderTopLeftRadius)||40;let t0=0;
  const draw=u=>{box.qu=u;qrDraw(svg,box.offsetWidth,box.offsetHeight,R1,u,px,box)};
  const f=n=>{if(!svg.parentNode||!document.getElementById('qo'))return;t0=t0||n;const k=Math.min(1,(n-t0)/dur);draw(qrLerp(from,to,ease(k)));if(k<1)requestAnimationFrame(f);else end&&end()};
  draw(from);requestAnimationFrame(f)}
/* Ny ring över ramen. box.qr säger åt 12-squircle.js att inte röra glasets form så länge */
function qrNew(o,box){o.querySelectorAll('.qring').forEach(x=>x.remove());box.qr=1;o.insertAdjacentHTML('beforeend',qrSvg('qring'));return o.querySelector('.qring')}
/* Ramen är framme: rutan får tillbaka sin egen form */
function qrFree(box){box.qr=0;qrClip(box,box.qrc||'');qrGl(box).style.cssText=''}
/* Frågorna öppnas: ringen med glaset i växer från ingenting till ramen i en enda rörelse */
function qrOpen(o){
  if(RM()||!o.animate)return;
  const box=o.querySelector('.qbox');o.classList.add('qintro','qring0');o.querySelectorAll('.qin').forEach(x=>x.style.animation='none');
  const svg=qrNew(o,box);requestAnimationFrame(()=>o.classList.add('qgrow'));
  qrRun(svg,box,0,1,950,pbEase(.45,0,.12,1),0,()=>{qrFree(box);o.classList.remove('qintro','qgrow');svg.remove()});
}
const qrPx=box=>(parseFloat(getComputedStyle(box,'::before').backgroundPositionX)||0)/100;
/* Texten tonas ut och ringen tar över ramen */
function qrTake(o,box){const px=box.qr?0:qrPx(box),u=box.qr?box.qu:1,svg=qrNew(o,box);
  [...box.children].forEach(x=>{if(!x.matches('.qsky'))x.animate([{opacity:getComputedStyle(x).opacity},{opacity:0}],{duration:200,easing:'ease-out',fill:'forwards'})});
  o.classList.remove('qintro','qgrow');o.classList.add('qout');return{svg,px,u}}
/* Stängd med krysset: samma väg tillbaka, ända till ingenting */
function qrClose(o,then){const box=o.querySelector('.qbox'),q=qrTake(o,box);qrRun(q.svg,box,q.u,0,620,pbEase(.5,0,.3,1),q.px,then)}
/* Allt besvarat: samma rörelse baklänges till den lilla ringen. Glaset är frostat hela tiden och checken ritas i grönt på det. then(m,q) när checken stått klar en stund */
/* Checken avtäcks med två motsatta förflyttningar (bara transform, sköts av grafikkretsen). Att rita linjen bit för bit hackade på telefonen */
const QCK='<div class="qckw"><svg class="qck" viewBox="0 0 120 120"><path d="M35 62l17 17 34-37" fill="none" stroke="#10D95B" stroke-width="11" stroke-linecap="round" stroke-linejoin="round"/></svg></div>';
function qrDone(o,then){
  const box=o.querySelector('.qbox'),q=qrTake(o,box),p0=qrP0(box.offsetWidth),c=document.createElement('div');c.className='qdone';c.innerHTML=`<div class="qmini">${QCK}</div>`;
  o.appendChild(c);const chk=()=>{c.classList.add('go');vib([12,40,18])},m=c.firstChild;q.box=box;q.p0=p0;
  if(RM()||!o.animate){qrDraw(q.svg,box.offsetWidth,box.offsetHeight,40,p0,0,box);chk();setTimeout(()=>then(m,q),900);return}
  qrRun(q.svg,box,q.u,p0,680,pbEase(.5,0,.15,1),q.px,chk);setTimeout(()=>then(m,q),1480);
}
/* Ringen, glaset och checken lyfts ur bilden som en enda sak, för att kunna flyga till dagens ring */
function qrLift(m,q){const r=m.getBoundingClientRect(),f=document.createElement('div');f.className='qfly';f.innerHTML=`<i class="qmg"></i>${qrSvg('qmr')}${QCK}`;
  Object.assign(f.style,{left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});qrDraw(f.querySelector('.qmr'),2*QRR,2*QRR,QRR,1);
  document.body.appendChild(f);qrGl(q.box).style.display=q.box.style.display='none';q.svg.style.display=m.style.display='none';return f}
/* Syns inte dagens ring krymper allt till ingenting på plats */
function qrGone(m,q,end){if(RM()||!m.animate){end();return}
  m.animate([{transform:'scale(1)'},{transform:'scale(0)'}],{duration:420,easing:'cubic-bezier(.5,0,.3,1)',fill:'forwards'});qrRun(q.svg,q.box,q.p0,0,420,pbEase(.5,0,.3,1),0,end)}
/* Bilden glider sakta och står still under frågorna. Tiden den stod still räknas bort, annars hoppar den vid nästa ritning */
const heroGo=()=>{if(ui.hp){HT0+=performance.now()-ui.hp;ui.hp=0}};
/* När frågorna är klara tonas citat och why in igen. Bilden själv ligger still, bara dess nederkant glider upp (CSS). kept = samma .hero som förut */
function heroBack(h0,kept){const e=document.querySelector('#app .hero');if(!e||RM()||!h0)return;
  e.querySelectorAll('.hero-top,.hwhy,.hero-q').forEach(x=>x.animate([{opacity:0},{opacity:1}],{duration:480,delay:120,easing:'ease',fill:'backwards'}));
  if(kept||e.offsetHeight>=h0-1)return;
  e.animate([{opacity:0},{opacity:1}],{duration:500,easing:'ease',pseudoElement:'::after'});
  e.style.transition='none';e.style.height=h0+'px';e.offsetHeight;e.style.transition='';e.style.height='';}
/* Ny ritning runt den bild som redan visas: .hero, bilden, glaset och frågan rörs inte alls. En bild som lyfts ut och in blinkar till på telefonen (v3.26). false = måste ritas från början */
function heroKeep(app,h){
  const H=app.querySelector(':scope>.hero'),im=H&&H.querySelector(':scope>img');if(!H||ui.boot||(im&&ui.heroId!==HIDX))return false;
  const T=document.createElement('template');T.innerHTML=h;const N=T.content.querySelector('.hero');if(!N||!im!==!N.querySelector(':scope>img'))return false;
  [...app.childNodes].forEach(x=>{if(x!==H)x.remove()});
  [...H.childNodes].forEach(x=>{if(x!==im&&!(x.classList&&x.classList.contains('qo')))x.remove()});
  const top=H.querySelector(':scope>.qo');[...N.childNodes].forEach(x=>{if(x.tagName!=='IMG')H.insertBefore(x,top)});
  if(H.className!==N.className)H.className=N.className;H.style.setProperty('--gc',N.style.getPropertyValue('--gc'));
  let aft=false;[...T.content.childNodes].forEach(x=>{if(x===N)aft=true;else if(aft)app.appendChild(x);else app.insertBefore(x,H)});
  return true}
