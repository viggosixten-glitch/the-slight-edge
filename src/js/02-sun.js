/* ---------- When? som en sol (v3.22, ägarens idé) ----------
   Man drar solen över himlen och skärmen följer med: gryning, förmiddag, mitt på dagen, eftermiddag, kväll.
   t går från 0 (kl. 06, soluppgång) till 1 (kl. 21, solnedgång). Solen börjar där den är just nu, och tiden som gått kan man inte välja.
   Himlen är sju färdiga lager som tonas med opacity. Solen, skenet och marken flyttas med transform. Inget målas om medan man drar. */
const SUNK=[0,.17,.42,.66,.84,.95,1];
const SUNZ=[['morning',.17,.3],['lunch',.42,.54],['afternoon',.66,.79],['evening',.95,1.01]];
const sunHour=(d=new Date())=>{const h=d.getHours()+d.getMinutes()/60;return h<4?.88:Math.max(0,Math.min(.88,(h-6)/15))};
let sunSt=null;
/* Tiden på dagen för ett läge. Där solen står just nu heter det Now. */
const sunKey=(t,min)=>min!=null&&t<=min+.03?'now':SUNZ.find(z=>t<z[2])[0];
/* Vart solen glider när man släpper: mitt i tiden man valt, men aldrig bakåt i dagen */
function sunSnap(t,min){const k=sunKey(t,min);if(k==='now')return min;const z=SUNZ.find(x=>x[0]===k);return Math.max(z[1],min==null?0:Math.min(min+.075,z[2]-.01))}
function sunHtml(){
  const sky=SUNK.map((_,i)=>`<i class="sk${i}"></i>`).join('');
  return `<div class="sky">${sky}<b class="stars"></b></div><svg class="sarc" aria-hidden="true"><path class="sa0"/><path class="sa1"/></svg>
    <div class="shz"></div><div class="qsun"><i class="sbl"></i><i class="sbw"></i><i class="sdl"></i><i class="sdw"></i></div>
    <svg class="shl" viewBox="0 0 400 200" preserveAspectRatio="none" aria-hidden="true"><path d="M0 30C38 22 66 11 104 15S168 32 206 26 280 5 318 10 372 24 400 18V200H0Z"/><path d="M0 42C46 32 92 30 138 39S224 52 270 42 356 28 400 36V200H0Z"/><path d="M0 57C60 47 120 50 176 57S300 63 400 49V200H0Z"/></svg>`;
}
/* Sätter himlen i rutan och ljuset på resten av skärmen */
function sunOn(o){
  sunOff(true);
  const box=o.querySelector('.qbox'),a=day(qs.t).a,min=qs.edit?null:sunHour(),el=document.createElement('div');el.className='qsky';el.innerHTML=sunHtml();box.prepend(el);o.classList.add('sunq');
  const amb=document.createElement('div');amb.className='samb';amb.innerHTML=SUNK.map((_,i)=>`<i class="sk${i}"></i>`).join('');document.body.appendChild(amb);
  const lab=o.querySelector('.snm'),hint=o.querySelector('.shint'),pad=o.querySelector('.spad');
  const was=Object.keys(QT).find(k=>QT[k]===a.when),z=was&&was!=='now'&&SUNZ.find(x=>x[0]===was),t0=z&&(min==null||z[2]>min+.05)?sunSnap(z[1],min):sunHour();
  const st=sunSt={el,amb,min,t:t0,to:t0,k:'',raf:0,sky:[...el.querySelectorAll('.sky i')],am:[...amb.children]};
  const $=s=>el.querySelector(s),sun=$('.qsun'),bl=$('.sbl'),bw=$('.sbw'),dl=$('.sdl'),dw=$('.sdw'),hz=$('.shz'),stars=$('.stars');
  const geo=()=>{const w=box.clientWidth,h=box.clientHeight,p=pad.getBoundingClientRect(),b=box.getBoundingClientRect(),hy=h*.63;st.g={w,h,cx:w/2,rx:w/2-40,hy,ry:Math.min(hy-(p.top-b.top)-20,w*.4)};
    const g=st.g,P=(a,b)=>{let d='';for(let i=0;i<=48;i++){const q=XY(a+(b-a)*i/48);d+=(i?'L':'M')+q[0].toFixed(1)+' '+q[1].toFixed(1)}return d};
    el.style.setProperty('--hy',hy+'px');$('.sa0').setAttribute('d',min==null?'':P(0,min));$('.sa1').setAttribute('d',P(min||0,1))};
  const XY=t=>{const g=st.g,r=Math.PI*t;return[g.cx-Math.cos(r)*g.rx,g.hy-Math.sin(r)*g.ry]};
  const draw=()=>{const t=st.t,[x,y]=XY(t),up=Math.sin(Math.PI*t),low=Math.max(0,1-up/.62);
    [st.sky,st.am].forEach(L=>L.forEach((e,i)=>{e.style.opacity=i?Math.max(0,Math.min(1,(t-SUNK[i-1])/(SUNK[i]-SUNK[i-1]))).toFixed(3):1}));
    sun.style.transform=`translate3d(${x.toFixed(1)}px,${y.toFixed(1)}px,0) scale(${(1+low*.2).toFixed(3)})`;
    dl.style.opacity=Math.min(1,low*3).toFixed(3);bl.style.opacity=low.toFixed(3);bw.style.opacity=(1-low*.75).toFixed(3);dw.style.opacity=Math.max(0,1-low*1.25).toFixed(3);
    hz.style.transform=`translate3d(${(x-st.g.cx).toFixed(1)}px,0,0)`;hz.style.opacity=(low*.95).toFixed(3);
    stars.style.opacity=Math.max(0,(t-.9)/.1).toFixed(3);
    const k=sunKey(t,min);if(k!==st.k){const first=!st.k;st.k=k;lab.textContent=QT[k];pad.setAttribute('aria-valuetext',QT[k]);if(!first&&!st.in){vib(6);if(!RM())lab.animate([{opacity:0,transform:`translateY(${st.to>=t?8:-8}px)`},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.23,1,.32,1)'})}}
    pad.setAttribute('aria-valuenow',Math.round(t*100))};
  st.put=(t,k=.2)=>{st.to=t;st.sp=k;if(RM()){st.t=t;draw();return}if(!st.raf){let l=performance.now();const f=n=>{const dt=Math.min(40,n-l);l=n;st.t+=(st.to-st.t)*(1-Math.pow(1-st.sp,dt/16.7));if(Math.abs(st.to-st.t)<.0006)st.t=st.to;draw();st.raf=st.t===st.to||!el.isConnected?0:requestAnimationFrame(f)};st.raf=requestAnimationFrame(f)}};
  st.pick=()=>{a.when=QT[sunKey(st.to,min)];save()};
  st.fit=()=>{geo();draw()};addEventListener('resize',st.fit);
  geo();
  /* Solen går upp till sin plats när frågan öppnas, så att man ser att den rör sig */
  if(RM())draw();else{st.t=Math.max(-.02,t0-.16);st.in=true;draw();st.k='';setTimeout(()=>{if(sunSt===st){st.put(t0,.07);lab.textContent=QT[sunKey(t0,min)]}},120);lab.textContent=QT[sunKey(t0,min)]}
  if(!a.when||!qs.edit){a.when=QT[sunKey(t0,min)];save()}
  const at=e=>{const b=box.getBoundingClientRect(),c=(st.g.cx-(e.clientX-b.left))/st.g.rx;return Math.max(min||0,Math.min(1,Math.acos(Math.max(-1,Math.min(1,c)))/Math.PI))};
  let dn=false;
  pad.addEventListener('pointerdown',e=>{if(e.button>0)return;dn=true;st.in=false;try{pad.setPointerCapture(e.pointerId)}catch(x){}hint.classList.add('off');el.classList.add('drag');st.put(at(e),.22)});
  pad.addEventListener('pointermove',e=>{if(dn)st.put(at(e),.42)});
  const up=()=>{if(!dn)return;dn=false;el.classList.remove('drag');st.put(sunSnap(st.to,min),.14);st.pick()};
  pad.addEventListener('pointerup',up);pad.addEventListener('pointercancel',up);
  pad.addEventListener('keydown',e=>{const d=e.key==='ArrowRight'||e.key==='ArrowUp'?1:e.key==='ArrowLeft'||e.key==='ArrowDown'?-1:0;if(!d)return;e.preventDefault();st.in=false;hint.classList.add('off');
    const L=(min==null?[]:[min]).concat(SUNZ.filter(z=>min==null||z[2]>min+.05).map(z=>sunSnap(z[1],min))),i=L.reduce((b,x,j)=>Math.abs(x-st.to)<Math.abs(L[b]-st.to)?j:b,0);st.put(L[Math.max(0,Math.min(L.length-1,i+d))],.14);st.pick()});
}
/* Tar bort himlen när frågan är besvarad, stängd eller när man backar */
function sunOff(now){const st=sunSt;if(!st)return;sunSt=null;removeEventListener('resize',st.fit);const o=st.el.closest('.qo');if(o)o.classList.remove('sunq');
  [st.amb,st.el].forEach(e=>{if(now||RM()||!e.animate)e.remove();else e.animate([{opacity:1},{opacity:0}],{duration:e===st.amb?700:320,easing:'ease-out',fill:'forwards'}).onfinish=()=>{cancelAnimationFrame(st.raf);e.remove()}})}
