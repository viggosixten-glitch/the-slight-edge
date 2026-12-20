/* ================= WOW: resan, ringen, trappan ================= */
const effTxt=f=>f>1.009?'+1%':f>1?'+0.5%':f<1?'−1%':'0%';
const longDate=k=>{const d=parseKey(k);return DOW[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()]};

/* ---- Resan: Slight Edge-kurvan som stig, varje dag en punkt ---- */
const pctFmt=x=>{const p=(x-1)*100;return (p>0?'+':'')+(Math.abs(p)>=100?Math.round(p).toLocaleString('en-GB'):p.toLocaleString('en-GB',{minimumFractionDigits:p&&Math.abs(p)<10?1:0,maximumFractionDigits:p&&Math.abs(p)<10?1:0}))+'%'};
/* Resan (v3.9): en linje i fokus, som Aktier. Stor siffra överst som följer fingret, svag 1 %-linje som mål,
   rött ljus under missade dagar. Lägen: 30 dagar, allt, 1 år (prognos i din egen takt). */
const jPace=()=>{const v=curve(),n=v.length-1,done=dayFactor(today())===1?n-1:n;return done>0?Math.pow(v[done],1/done):1};
function jWin(){const v=curve(),n=v.length-1,r=ui.range==='365'?'365':ui.range==='all'?'all':'30';
  const a=r==='30'?Math.max(0,n-30):0,xmax=r==='365'?Math.max(365,n+1):Math.max(n,a+1);return{v,n,r,a,xmax}}
function jHead(){return dcScope(jHeadNow)}
function jHeadNow(){const {v,n,r,a,xmax}=jWin(),t=today();
  const up=[...Array(n-a)].map((_,i)=>addDays(S.start,a+i)).filter(k=>dayFactor(k)>1).length,days=n-a;
  if(r==='365'){const g=jPace(),pr=v[n]*Math.pow(g,xmax-n);return{x:pr,big:pctFmt(pr),sub:`by day ${xmax} at your pace · ${effPct(g)} a day`}}
  if(r==='all')return{x:v[n],big:pctFmt(v[n]),sub:`since ${dlabel(S.start)} · ${up} of ${days} ${days===1?'day':'days'} up`};
  return{x:v[n]/v[a],big:pctFmt(v[n]/v[a]),sub:`last ${days} ${days===1?'day':'days'} · ${up} up`}}
const effPct=g=>{const p=(g-1)*100;return (p>0?'+':p<0?'−':'')+Math.abs(p).toFixed(Math.abs(p)<10?1:0)+'%'};
function jStat(){return jHead().sub}
/* Procenten som vattenstämpel bakom kurvan: så stor som får plats */
const jWmSize=t=>{const u=[...t].reduce((m,c)=>m+(c==='%'?.8:c===','||c==='.'?.22:.53),0);return Math.round(Math.min(190,350/Math.max(2,u)))};
const jLab=n=>`Day ${n}`;
/* Färgen visar riktningen (grön upp, röd ner), så vattenstämpeln visar ingen + eller − */
const jNoSign=t=>String(t).replace(/^[+\-−]/,'');
function jWmSet(big,x){cancelAnimationFrame(jCntRaf);const w=document.getElementById('jbig');if(!w)return;big=jNoSign(big);w.firstChild?w.firstChild.textContent=big:w.textContent=big;w.style.color=x<1?'var(--red)':'#10D95B';jWmFit()}
/* Mät den riktiga bredden och gör siffran så stor som kortet tillåter (max 190 px), utan att den klipps */
function jWmFit(){const w=document.getElementById('jbig'),sp=w&&w.firstElementChild;if(!sp)return;
  const avail=w.clientWidth-8;sp.style.fontSize='100px';const bw=sp.getBoundingClientRect().width;if(!bw)return;
  w.style.fontSize=Math.round(Math.min(190,100*avail/bw))+'px';sp.style.fontSize=''}
addEventListener('resize',()=>{if(ui.page===2)jWmFit()});
/* Stora pluset: mitt i den tomma ytan mellan datumet och citatet, så det aldrig hamnar över texten */
function hbigPos(){const b=document.querySelector('.hero .hbig');if(!b)return;const h=b.parentElement,t=h.querySelector('.hero-top'),q=h.querySelector('.hero-q');if(!t||!q)return;
  const H=h.getBoundingClientRect(),T=t.getBoundingClientRect(),Q=q.getBoundingClientRect();if(!H.height)return;
  const y=((T.bottom+Q.top)/2-H.top),r=b.offsetHeight/2;b.style.top=Math.max(T.bottom-H.top+r,Math.min(y,Q.top-H.top-r))+'px'}
addEventListener('resize',hbigPos);if(document.fonts)document.fonts.ready.then(()=>hbigPos());
/* Procenten räknar snabbt upp från 0 när kurvan ritas. Storleken sätts efter slutvärdet, så siffran aldrig hoppar i storlek. */
let jCntRaf=0,jCntIO=null;
const jCntFmt=(h,p)=>{const d=/\.\d/.test(h.big)?1:0,p1=(h.x-1)*100;return Math.abs(p).toLocaleString('en-GB',{minimumFractionDigits:d,maximumFractionDigits:d})+'%'};
function jCount(delay=0){const h=jHead();jWmSet(h.big,h.x);if(RM())return;const sp=document.querySelector('#jbig>span');if(!sp)return;
  const p1=(h.x-1)*100,t0=performance.now()+delay,D=750;sp.textContent=jCntFmt(h,0);
  const step=now=>{const t=Math.max(0,Math.min(1,(now-t0)/D)),e=1-Math.pow(1-t,4);
    if(t<1){sp.textContent=jCntFmt(h,p1*e);jCntRaf=requestAnimationFrame(step)}else sp.textContent=jNoSign(h.big)};
  jCntRaf=requestAnimationFrame(step)}
/* Första gången Resan syns efter start: vänta tills kortet är i bild, räkna sedan upp */
function jCountWatch(){if(ui.jCounted||RM()||!('IntersectionObserver' in window))return;const c=document.getElementById('jcard'),sp=document.querySelector('#jbig>span');if(!c||!sp)return;
  if(jCntIO)jCntIO.disconnect();sp.textContent=jCntFmt(jHead(),0);
  jCntIO=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){jCntIO.disconnect();jCntIO=null;ui.jCounted=true;jCount(120)}},{threshold:.5});jCntIO.observe(c)}
function journeyCard(){
  const draw=!!ui.draw;ui.draw=false;
  const h=jHead(),{n}=jWin(),R=ui.range==='365'?'365':ui.range==='all'?'all':'30';
  return `<section class="card jcard" id="jcard">
    <div class="jtop"><div class="h2">Your journey</div><div class="jlab" id="jlbl" aria-live="polite">${jLab(n)}</div></div>
    <div class="jwrap"><div class="jwm" id="jbig" aria-label="${h.big}, ${esc(h.sub)}" style="font-size:${jWmSize(jNoSign(h.big))}px;color:${h.x<1?'var(--red)':'#10D95B'}"><span>${jNoSign(h.big)}</span></div>
    <div class="jch" id="jch">${journeySVG(draw)}</div></div>
    <div class="jseg" role="tablist" style="--ji:${['30','all','365'].indexOf(R)}">${[['30','30 days'],['all','All'],['365','1 year']].map(([k,l])=>`<button data-act="range" data-r="${k}" class="${R===k?'on':''}" role="tab" aria-selected="${R===k}">${l}</button>`).join('')}<i class="jind" aria-hidden="true"></i></div>
  </section>`;
}
/* Lystret under linjen: ytan OVANFÖR linjen suddas bara på höjden (färgen stannar på sin dag), så alfa under
   linjen faller jämnt som Φ(−d/σ). Sedan mappas alfa om så att styrkan på djupet d blir A0·e^(−d/λ). En yta, inga skarvar. */
const jGlowSig=22;
const jGlowTab=(A0=.42,lam=13)=>{const s=jGlowSig,Phi=z=>.5*(1+Math.tanh(z*.7978845608*(1+.044715*z*z))),
  p=d=>Phi(-d/s),p0=p(0),t=[];
  for(let i=0;i<64;i++){const al=i/63;if(al>=p0){t.push(A0);continue}let lo=0,hi=200;for(let k=0;k<30;k++){const m=(lo+hi)/2;p(m)>al?lo=m:hi=m}t.push(al<.004?0:A0*Math.exp(-lo/lam))}
  return t.map(x=>x.toFixed(4)).join(' ')};
/* Framritning (v3.10): linjen växer från vänster och lystret avslöjas exakt fram till linjens spets, så att ljuset aldrig hinner före.
   0,9 s efter 0,1 s, samma kurva som förut. */
const jEase=(()=>{const x1=.45,y1=0,x2=.2,y2=1,bx=t=>3*x1*t*(1-t)**2+3*x2*t*t*(1-t)+t**3,by=t=>3*y1*t*(1-t)**2+3*y2*t*t*(1-t)+t**3;
  return x=>{if(x<=0)return 0;if(x>=1)return 1;let lo=0,hi=1;for(let i=0;i<24;i++){const m=(lo+hi)/2;bx(m)<x?lo=m:hi=m}return by((lo+hi)/2)}})();
function jDrawRun(W){
  const ch=document.getElementById('jch'),ln=ch&&ch.querySelector('.jln'),rc=ch&&ch.querySelector('.jrv');if(!ln||!rc)return;
  const L=ln.getTotalLength(),t0=performance.now()+100,D=900;
  const step=now=>{if(!ln.isConnected)return;const k=jEase(Math.max(0,Math.min(1,(now-t0)/D)));
    ln.style.strokeDashoffset=(1.05*(1-k)).toFixed(4);rc.setAttribute('width',k>=1?W+8:(ln.getPointAtLength(L*Math.max(0,1.05*k-.05)).x+4).toFixed(1));
    if(k<1)requestAnimationFrame(step);else{ln.style.strokeDasharray='';ln.style.strokeDashoffset=''}};
  requestAnimationFrame(step)}
function journeySVG(draw){return dcScope(()=>journeySVGNow(draw))}
function journeySVGNow(draw){
  const {v,n,r,a,xmax}=jWin(),W=340,H=196,L=0,Rr=74,T=14,B=30,yr=r==='365';
  const g=jPace(),base=v[a],tg=x=>base*Math.pow(1.01,x-a),proj=x=>v[n]*Math.pow(g,x-n);
  const vals=[base];for(let j=a;j<=n;j++)vals.push(v[j]);
  const xEnd=yr?xmax:n;vals.push(tg(xEnd));if(yr)vals.push(proj(xmax));
  let lo=Math.min(...vals),hi=Math.max(...vals);if(hi-lo<1e-6){hi+=.02;lo-=.02}const pad=(hi-lo)*.08;hi+=pad;lo-=pad*.6;
  const X=x=>L+((x-a)/Math.max(1,xEnd-a))*(W-L-Rr),Y=y=>T+(1-(y-lo)/(hi-lo))*(H-T-B),f=z=>z.toFixed(1);
  const pts=[];for(let j=a;j<=n;j++)pts.push([X(j),Y(v[j])]);
  const line=pts.length>2?bsplinePath(pts):pts.map((p,i)=>(i?'L':'M')+f(p[0])+' '+f(p[1])).join('');
  const area=line+`L${f(pts[pts.length-1][0])} ${f(H-B)}L${f(pts[0][0])} ${f(H-B)}Z`;
  let tgd='';const st=Math.max(1,Math.floor((xEnd-a)/90));for(let x=a;x<=xEnd;x+=st)tgd+=(tgd?'L':'M')+f(X(x))+' '+f(Y(tg(x)));tgd+='L'+f(X(xEnd))+' '+f(Y(tg(xEnd)));
  let pj='';if(yr){const s2=Math.max(1,Math.floor((xmax-n)/90));for(let x=n;x<=xmax;x+=s2)pj+=(pj?'L':'M')+f(X(x))+' '+f(Y(proj(x)));pj+='L'+f(X(xmax))+' '+f(Y(proj(xmax)))}
  const tx=X(n),ty=Y(v[n]),cid='jc'+(++cfUid),gid='jg'+(++cfUid),fid='jf'+(++cfUid),mid='jm'+(++cfUid);
  /* Ljuset under kurvan: grönt, men svagt rött under de dagar som misslyckades. Hårda stopp per dag längs x. */
  let stops='',prevC=null;const x0=L,x1=X(n),span=Math.max(1,x1-x0),off=x=>Math.max(0,Math.min(1,(x-x0)/span)).toFixed(4);
  /* Färgen räknas i block om minst 4 px (v3.10): är en dag smalare än så (1 year, All) avgör de flesta dagarna i blocket.
     Annars blev det flimrande gröna/röda streck när dagarna bara var bråkdelar av en pixel. */
  const dw=(X(a+1)-X(a))||1,per=Math.max(1,Math.ceil(4/dw));
  for(let j=a+1;j<=n;j+=per){let bad=0,cnt=0;for(let q=j;q<Math.min(n+1,j+per);q++){cnt++;if(dayFactor(addDays(S.start,q-1))<1)bad++}
    const c=bad*2>cnt?'#FF5B4A':'#10D95B';
    if(c!==prevC){if(prevC)stops+=`<stop offset="${off(X(j-1))}" stop-color="${prevC}" stop-opacity="${prevC==='#FF5B4A'?.6:.5}"/>`;stops+=`<stop offset="${off(X(j-1))}" stop-color="${c}" stop-opacity="${c==='#FF5B4A'?.6:.5}"/>`;prevC=c}}
  /* Lystret faller ner från linjen som från en lampa och avtar exponentiellt. Färgen följer dagen längs x, så grönt och rött aldrig blandas. */
  if(!stops)stops='<stop offset="0" stop-color="#10D95B" stop-opacity=".5"/>';stops+=`<stop offset="1" stop-color="${prevC||'#10D95B'}" stop-opacity="${prevC==='#FF5B4A'?.6:.5}"/>`;
  const tgEnd=tg(xEnd),tgLbl=yr?pctFmt(Math.pow(1.01,xmax)):pctFmt(tgEnd/base);
  const lbl=(x,anchor,txt,c)=>`<text x="${f(x)}" y="${H-4}" fill="${c||'#8E8D98'}" font-size="11" font-weight="700" font-family="inherit" text-anchor="${anchor}">${txt}</text>`;
  ui.jS={X,Y,v,n,W,L,R:Rr,a,xmax,xEnd};
  if(draw)requestAnimationFrame(()=>jDrawRun(W));
  return `<svg viewBox="0 0 ${W} ${H}" shape-rendering="geometricPrecision" role="img" aria-label="Your journey: ${esc(jHead().big)} ${ui.range==='365'?'over 1 year':ui.range==='all'?'since day 1':'over 30 days'}, day ${n}. Drag to see a day, tap to open it.">
    <defs><linearGradient id="${gid}" gradientUnits="userSpaceOnUse" x1="${f(x0)}" x2="${f(x1)}" y1="0" y2="0">${stops}</linearGradient>
    <linearGradient id="${fid}" gradientUnits="userSpaceOnUse" x1="${f(x0)}" x2="${f(x1)}" y1="0" y2="0">${stops.replace(/stop-opacity="[^"]*"/g,'stop-opacity="1"')}</linearGradient>
    <clipPath id="${mid}"><path d="${area}"/></clipPath>
    <linearGradient id="${mid}g" gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="${f(H-B-14)}" y2="${f(H-B)}"><stop offset="0" stop-color="#fff"/><stop offset="1" stop-color="#fff" stop-opacity="0"/></linearGradient>
    <mask id="${mid}f" maskUnits="userSpaceOnUse" x="0" y="-80" width="${W}" height="${H+80}"><rect x="0" y="-80" width="${W}" height="${H+80}" fill="url(#${mid}g)"/></mask>
    <filter id="${mid}b" filterUnits="userSpaceOnUse" x="0" y="-80" width="${W}" height="${H+80}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 ${jGlowSig}"/><feComponentTransfer><feFuncA type="table" tableValues="${jGlowTab()}"/></feComponentTransfer></filter>
    <clipPath id="${cid}"><rect class="jrv" x="-4" y="-80" height="${H+80}" width="${draw?0:W+8}"/></clipPath></defs>
    <line x1="${L}" x2="${W-Rr}" y1="${f(Y(base))}" y2="${f(Y(base))}" stroke="#F5F4F7" stroke-opacity=".14" stroke-width="1" stroke-dasharray="2 5"/>
    <path d="${tgd}" fill="none" stroke="#10D95B" stroke-opacity=".5" stroke-width="1.8" stroke-dasharray="5 6" stroke-linecap="round"/>
    <text x="${W-Rr+8}" y="${f(Math.max(T+4,Y(tgEnd))+4)}" fill="#10D95B" fill-opacity=".75" font-size="11" font-weight="800" font-family="inherit">${tgLbl}</text>
    <text x="${W-Rr+8}" y="${f(Math.max(T+4,Y(tgEnd))+17)}" fill="#10D95B" fill-opacity=".5" font-size="11" font-weight="700" font-family="inherit">1%/day</text>
    ${yr?`<path d="${pj}" fill="none" stroke="#F5F4F7" stroke-opacity=".7" stroke-width="2.4" stroke-dasharray="1 6" stroke-linecap="round"/><text x="${W-Rr+8}" y="${f(Math.min(H-B-2,Math.max(Y(tgEnd)+34,Y(proj(xmax))+4)))}" fill="#F5F4F7" font-size="11" font-weight="800" font-family="inherit">${pctFmt(proj(xmax))}</text><text x="${W-Rr+8}" y="${f(Math.min(H-B+11,Math.max(Y(tgEnd)+47,Y(proj(xmax))+17)))}" fill="#F5F4F7" fill-opacity=".55" font-size="11" font-weight="700" font-family="inherit">your pace</text>`:''}
    <g clip-path="url(#${cid})"><g clip-path="url(#${mid})"><path d="${line}L${f(pts[pts.length-1][0])} -80L${f(pts[0][0])} -80Z" fill="url(#${fid})" filter="url(#${mid}b)" mask="url(#${mid}f)"/></g></g>
    <path class="jln" d="${line}" pathLength="1" fill="none" stroke="#10D95B" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"${draw?' style="stroke-dasharray:1 1.1;stroke-dashoffset:1.05"':''}/>
    ${lbl(L,'start',r==='30'&&a>0?dlabel(addDays(S.start,a)):'Day 1')}${lbl(yr?W-Rr:tx,'end',yr?'Day '+xmax:'Today',yr?'':'#F5F4F7')}
    <g class="jsel" style="opacity:0"><line y1="${T-6}" y2="${H-B}" stroke="#F5F4F7" stroke-width="1" opacity=".5"/><circle r="4.5" fill="#F5F4F7"/></g>
    <g transform="translate(${f(tx)} ${f(ty)})"><g class="jyou"${draw?' style="animation:fade .3s ease .95s both"':''}><circle r="4.5" fill="#F5F4F7"/></g></g>
  </svg>`;
}
function jZoom(to){
  ui.range=to;const card=document.getElementById('jcard');if(!card)return;vib(6);
  card.querySelectorAll('[data-act=range]').forEach(x=>{const on=x.dataset.r===to;x.classList.toggle('on',on);x.setAttribute('aria-selected',on)});
  {const sg=card.querySelector('.jseg');if(sg)sg.style.setProperty('--ji',['30','all','365'].indexOf(to))}
  const ch=document.getElementById('jch');jCount(100);
  if(ch)ch.innerHTML=journeySVG(!RM());
}
/* Prickens lyft när dagen blir bättre */
function journeyLift(delay){
  const g=document.querySelector('#jcard .jyou'),s=ui.jS;if(!g||!s)return;
  if(ui.liftHold&&!RM()){const w=ui.jShown;if(w!=null&&s.v[s.n]>w+1e-9)g.style.transform=`translate(0px,${(s.Y(w)-s.Y(s.v[s.n])).toFixed(2)}px)`;return}
  g.style.transform='';
  const now=s.v[s.n],was=ui.jShown;ui.jShown=now;
  if(was==null||now<=was+1e-9||RM()||!g.animate)return;
  const dy=s.Y(was)-s.Y(now);
  g.animate([{transform:`translate(0px,${dy}px)`},{transform:'translate(0px,-5px)',offset:.72},{transform:'translate(0px,0px)'}],{duration:720,delay,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'});
  setTimeout(()=>{const r=g.getBoundingClientRect();const t=document.createElement('div');t.className='jplus';t.textContent=effTxt(dayFactor(today()));
    t.style.left=(r.left+r.width/2)+'px';t.style.top=(r.top-6)+'px';document.body.appendChild(t);
    t.animate([{opacity:0,transform:'translate(-50%,6px) scale(.8)'},{opacity:1,transform:'translate(-50%,-14px) scale(1)',offset:.3},{opacity:0,transform:'translate(-50%,-34px)'}],{duration:1400,easing:'cubic-bezier(.23,1,.32,1)'}).onfinish=()=>t.remove();
    sparks(g,['#10D95B','#F5F4F7','#5BE38A'],12)},delay+520);
}
/* Dra över resan = siffran överst följer fingret, en liten knäpp per dag. Tryck = öppna dagen. */
(function(){
  let p=null,lastJ=null;
  const dayAt=e=>{const s=ui.jS,ch=document.getElementById('jch');if(!s||!ch)return null;const r=ch.getBoundingClientRect(),x=(e.clientX-r.left)*(s.W/r.width);
    const j=Math.round(s.a+(x-s.L)/((s.W-s.L-s.R)/Math.max(1,s.xEnd-s.a)));return clampV(j,Math.max(1,s.a+1),s.n)};
  const mark=j=>{const s=ui.jS,g=document.querySelector('#jcard .jsel'),l=document.getElementById('jlbl'),b=document.getElementById('jbig');if(!g||!s)return;
    if(j==null){g.style.opacity='0';lastJ=null;const h=jHead();if(l)l.textContent=jLab(s.n);jWmSet(h.big,h.x);return}
    const x=s.X(j),y=s.Y(s.v[j]);g.style.opacity='1';g.querySelector('line').setAttribute('x1',x);g.querySelector('line').setAttribute('x2',x);
    const c=g.querySelector('circle');c.setAttribute('cx',x);c.setAttribute('cy',y);
    const k=addDays(S.start,j-1),d=parseKey(k),val=ui.range==='30'?s.v[j]/s.v[s.a]:s.v[j];
    jWmSet(pctFmt(val),val);
    if(l)l.innerHTML=`<b>Day ${j}</b> · ${DOW[d.getDay()].slice(0,3)} ${d.getDate()} ${MON[d.getMonth()].slice(0,3)} · <b>${effTxt(dayFactor(k))}</b>`;
    if(j!==lastJ){if(lastJ!=null)vib(3);lastJ=j}};
  document.addEventListener('pointerdown',e=>{if(!e.target.closest||!e.target.closest('#jch'))return;p={x:e.clientX,y:e.clientY,mv:false,j:dayAt(e)}});
  document.addEventListener('pointermove',e=>{if(!p)return;if(!p.mv&&Math.hypot(e.clientX-p.x,e.clientY-p.y)>8){if(Math.abs(e.clientY-p.y)>Math.abs(e.clientX-p.x)){p=null;mark(null);return}p.mv=true}if(p.mv){p.j=dayAt(e);mark(p.j)}});
  const up=e=>{if(!p)return;const q=p;p=null;if(!q.mv&&q.j!=null){mark(q.j);setTimeout(()=>{daySheet(addDays(S.start,q.j-1));mark(null)},120)}else setTimeout(()=>mark(null),900)};
  document.addEventListener('pointerup',up);document.addEventListener('pointercancel',()=>{if(p){p=null;mark(null)}});
})();
/* En dag i resan: svar, påminnelser, effekt */
/* ---------- Uppgifter i efterhand ----------
   En uppgift finns antingen i Att göra (S.rem) eller i Färdiga påminnelser (S.archive). S.doneLog[id] = dagen den blev klar
   och är det som räknas i kurvan, ringen och serien. Funktionerna nedan håller de tre i takt. */
const taskSnap=()=>clone({rem:S.rem,archive:S.archive||[],doneLog:S.doneLog,doneAt:S.doneAt||{}});
const taskRestore=s=>{S.rem=s.rem;S.archive=s.archive;S.doneLog=s.doneLog;S.doneAt=s.doneAt};
/* Klar dag k: idag ligger den kvar avbockad i Att göra, en tidigare dag flyttas den direkt till Färdiga påminnelser */
function taskDone(id,k){
  const t=today();S.doneLog[id]=k;S.doneAt=S.doneAt||{};S.doneAt[id]=k===t?new Date().toISOString():k+'T12:00:00';
  const i=S.rem.findIndex(x=>x.id===id);if(i<0)return;
  if(k<t){const x=S.rem.splice(i,1)[0];S.archive=[{id:x.id,t:x.t,done:k,at:S.doneAt[id]},...(S.archive||[])]}
  else S.rem.push(...S.rem.splice(i,1));
}
/* Inte klar: tillbaka överst i Att göra */
function taskUndone(id){
  delete S.doneLog[id];if(S.doneAt)delete S.doneAt[id];
  const a=S.archive||[],i=a.findIndex(x=>x.id===id);
  if(i>-1){const x=a.splice(i,1)[0];S.rem.unshift({id:x.id,t:x.t})}
  else{const j=S.rem.findIndex(x=>x.id===id);if(j>-1)S.rem.unshift(...S.rem.splice(j,1))}
}
function taskAdd(k,txt){const id=newId();S.rem.push({id,t:txt});taskDone(id,k);return id}
function taskText(id,txt){const x=S.rem.find(r=>r.id===id)||(S.archive||[]).find(r=>r.id===id);if(x)x.t=txt}
function taskDel(id){S.rem=S.rem.filter(x=>x.id!==id);S.archive=(S.archive||[]).filter(x=>x.id!==id);delete S.doneLog[id];if(S.doneAt)delete S.doneAt[id]}
/* Liten meny som öppnas när man håller in en rad i ett ark */
function dMenu(row,items,cb){
  const r=row.getBoundingClientRect(),mh=items.length*51,below=r.bottom+mh+24<innerHeight;
  const top=below?r.bottom+8:Math.max(16,r.top-8-mh),left=Math.min(Math.max(12,r.left),innerWidth-262);
  const o=document.createElement('div');o.className='cm over';
  o.innerHTML=`<div class="cm-bg"></div><div class="cm-card drow" style="left:${r.left-12}px;top:${r.top}px;width:${r.width+24}px;height:${r.height}px"></div><div class="cm-menu" role="menu" style="left:${left}px;top:${top}px;transform-origin:30px ${below?'0':'100%'}">${items.map(([a,l,ic,dg])=>`<button role="menuitem" data-cm="${a}"${dg?' class="danger"':''}><span>${l}</span>${ico(ic,19)}</button>`).join('')}</div>`;
  /* Raden lyfts skarp ovanför oskärpan, som i påminnelselistan */
  {const cl=row.cloneNode(true);cl.classList.remove('hold');cl.removeAttribute('data-tid');o.querySelector('.cm-card').appendChild(cl)}
  document.body.appendChild(o);row.classList.add('lift');
  const close=a=>{if(o.classList.contains('out'))return;o.classList.add('out');row.classList.remove('lift');setTimeout(()=>{o.remove();if(a)cb(a)},200)};
  o.addEventListener('click',e=>{const b=e.target.closest('[data-cm]');close(b?b.dataset.cm:null)});
  o.addEventListener('keydown',e=>{if(e.key==='Escape'){e.stopPropagation();close()}});
  const f=o.querySelector('button');if(f)f.focus({preventScroll:true});
}
/* En dag i resan: effekt, uppgifter (klara + ogjorda), svar */
function dayBody(k){
  const t=today(),f=dayFactor(k),d=S.days[k]||{},a=d.a||{},c=doneCount(k),ed=ui.dEdit;
  const done=[...S.rem.filter(x=>S.doneLog[x.id]===k),...(S.archive||[]).filter(x=>x.done===k&&!S.rem.some(r=>r.id===x.id))];
  const open=S.rem.filter(x=>!S.doneLog[x.id]);
  const row=(x,on)=>ed===x.id?`<div class="dedit"><input data-eid="${x.id}" value="${esc(x.t)}" autocomplete="off" enterkeyhint="done" aria-label="Uppgift"></div>`
    :`<button class="${on?'ddone':'dopen'}" data-tid="${x.id}">${on?CHECK:'<i></i>'}<span>${esc(x.t)}</span></button>`;
  const ans=QS.map(x=>{const val=a[x.k];if(!val||(Array.isArray(val)&&!val.some(s=>s&&s.trim())))return'';
    return `<div class="dans"><h4>${x.h}</h4>${Array.isArray(val)?val.filter(s=>s&&s.trim()).map((s,j)=>`<p>${j+1}. ${esc(s)}</p>`).join(''):`<p>${esc(val)}</p>`}</div>`}).join('');
  const col=f>1.009?'var(--green)':f>1?'#10D95B':'var(--mu)';
  return `<div class="dhead"><b style="color:${col}">${effTxt(f)}</b>
      <span class="dpill ${d.q?'ok':''}">${d.q?'Questions done':'Questions not answered'}</span><span class="dpill ${c>=goalOn(k)?'ok':''}">${Math.min(c,goalOn(k))} of ${goalOn(k)} to-dos</span></div>
    <div class="dsec"><span>Done that day</span><button class="dplus" data-x="add" aria-label="Add something you did">${ico('plus',16)}</button></div>
    ${ui.dAdd?`<div class="dedit"><input id="dnew" placeholder="What did you do?" autocomplete="off" enterkeyhint="done"></div>`:''}
    ${done.map(x=>row(x,true)).join('')}
    ${open.length?`<div class="dsec"><span>To-do</span></div>${open.map(x=>row(x,false)).join('')}`:''}
    ${ans?`<div class="dsec"><span>Your answers</span></div>${ans}`:''}
    <div class="acts">${!d.q?`<button class="btn fill" data-x="q" style="background:var(--green)">Answer the questions</button>`:''}<button class="btn" data-x="no">Close</button></div>`;
}
function daySheet(k){
  ui.dEdit=null;ui.dAdd=false;const t=today(),no=diffDays(S.start,k)+1;
  sheet(`<h3>${k===t?'Today':longDate(k)}</h3><p>Day ${no} of your journey${k===t?' · in progress':''}</p><div id="dsb">${dayBody(k)}</div>`,
  o=>{
    const b=o.querySelector('#dsb');
    const redraw=sel=>{b.innerHTML=dayBody(k);const i=sel&&b.querySelector(sel);if(i){i.focus({preventScroll:true});if(i.setSelectionRange)i.setSelectionRange(i.value.length,i.value.length)}};
    /* Varje ändring räknar om kurvan, ringen och serien, och ritar om sidan bakom arket */
    const changed=(msg,snap)=>{bumpBest();save();render();redraw();
      if(msg)showUndo(msg,()=>{taskRestore(snap);save();render();if(b.isConnected)redraw()})};
    const act=(a,id)=>{const s=taskSnap();
      if(a==='done'){taskDone(id,k);vib(8);changed()}
      else if(a==='undone'){taskUndone(id);changed('Moved to To-do',s)}
      else if(a==='del'){taskDel(id);changed('Task deleted',s)}
      else if(a==='edit'){ui.dEdit=id;redraw(`[data-eid="${id}"]`)}};
    const menu=r=>dMenu(r,r.classList.contains('ddone')
      ?[['edit','Edit','pencil'],['undone','Not done','undo'],['del','Delete','trash',1]]
      :[['done',k===t?'Done today':'Done that day','check'],['edit','Edit','pencil']],a=>act(a,r.dataset.tid));
    /* Håll in en rad = meny. Kort tryck på en ogjord = klar den dagen. */
    let lp=null;
    b.addEventListener('pointerdown',e=>{const r=e.target.closest('[data-tid]');if(!r||e.button>0)return;
      lp={r,x:e.clientX,y:e.clientY,fired:false,ring:holdRing(r,350)};r.classList.add('hold');
      lp.t=setTimeout(()=>{if(!lp||lp.r!==r)return;lp.fired=true;lp.ring.done();r.classList.remove('hold');vib(10);menu(r)},350)});
    b.addEventListener('pointermove',e=>{if(lp&&Math.hypot(e.clientX-lp.x,e.clientY-lp.y)>8){clearTimeout(lp.t);lp.ring.cancel();lp.r.classList.remove('hold');lp=null}});
    const up=e=>{if(!lp)return;const p=lp;lp=null;clearTimeout(p.t);if(!p.fired)p.ring.cancel();p.r.classList.remove('hold');
      if(!p.fired&&e.type==='pointerup'&&p.r.classList.contains('dopen'))act('done',p.r.dataset.tid)};
    b.addEventListener('pointerup',up);b.addEventListener('pointercancel',up);
    b.addEventListener('contextmenu',e=>{if(e.target.closest('[data-tid]'))e.preventDefault()});
    b.addEventListener('click',e=>{
      const r=e.target.closest('[data-tid]');if(r&&e.detail===0){if(r.classList.contains('dopen'))act('done',r.dataset.tid);else menu(r);return}
      const x=e.target.closest('[data-x]');if(!x)return;
      if(x.dataset.x==='add'){ui.dAdd=true;ui.dEdit=null;redraw('#dnew')}
      else if(x.dataset.x==='q'){o.remove();setTimeout(()=>openQ(k),200)}
      else if(x.dataset.x==='no')o.remove()});
    const saveEdit=el=>{const id=el.dataset.eid;if(ui.dEdit!==id)return;ui.dEdit=null;const v=el.value.trim();
      if(v){taskText(id,v);save();render()}setTimeout(()=>{if(b.isConnected)redraw()},0)};
    b.addEventListener('keydown',e=>{if(e.key!=='Enter')return;const el=e.target;
      if(el.id==='dnew'){e.preventDefault();const v=el.value.trim();if(!v)return;taskAdd(k,v);vib(8);changed();redraw('#dnew')}
      else if(el.dataset.eid!==undefined){e.preventDefault();saveEdit(el)}});
    b.addEventListener('focusout',e=>{const el=e.target;
      if(el.dataset&&el.dataset.eid!==undefined)saveEdit(el);
      else if(el.id==='dnew'&&!el.value.trim()&&ui.dAdd){ui.dAdd=false;setTimeout(()=>{if(b.isConnected&&!ui.dAdd)redraw()},0)}});
  });
}

/* ---- Ringen: två halvor, frågor och påminnelser ---- */
function arcD(cx,cy,r,a0,a1){const p=a=>[cx+r*Math.sin(a*Math.PI/180),cy-r*Math.cos(a*Math.PI/180)];const[x0,y0]=p(a0),[x1,y1]=p(a1);
  return `M${x0.toFixed(2)} ${y0.toFixed(2)}A${r} ${r} 0 ${Math.abs(a1-a0)>180?1:0} ${a1>a0?1:0} ${x1.toFixed(2)} ${y1.toFixed(2)}`}
/* Gröna ljuset stiger med hur mycket av dagen som är klart: frågorna är ena halvan, påminnelserna den andra */
function eGlow(p){
  if(p<=0)return PAL.dim+';--gh:130px;--ga:1';if(p>=1)return PAL.green+';--gh:130px;--ga:1';
  return `${PAL.green};--gh:${Math.round(34+96*p)}px;--ga:${(.35+.65*p).toFixed(2)}`}
function eGlowSet(el,p){eGlow(p).split(';').forEach(s=>{const i=s.indexOf(':');if(i>0)el.style.setProperty(s.slice(0,i).trim(),s.slice(i+1).trim())})}
function edgeCard(){
  const t=today(),q=answered(t),c=doneCount(t),rf=Math.min(1,c/S.goal),f=dayFactor(t),full=q&&rf>=1;
  const sh=ui.rShown||{q:q?1:0,r:rf};
  const col=f>1.009?'var(--green)':f>1?'#10D95B':'var(--mu)';
  /* Ritas med förra värdet; ringSync låter sedan ljuset glida upp till det nya. Från 0 börjar det grönt men släckt. */
  const p0=(sh.q+sh.r)/2,p1=((q?1:0)+rf)/2;
  const gc=full?eGlow(1):p0<=0&&p1>0?PAL.green+';--gh:0px;--ga:0':eGlow(p0);
  const R=46,C=60;
  const wasFull=!ui.rShown||(ui.rShown.q>=1&&ui.rShown.r>=1);
  const pctOn=f>1.009&&S.pctDay===t&&!ui.showRing&&!ui.pctForce&&wasFull;
  return `<section class="card edgecard glow nobox ${f>1.009?'lit':''}${pctOn?' pctmode':''}" id="edgecard" style="${gc}">
    <div class="ewrap"><div class="ring${full?' full':''}" id="ring" role="img" aria-label="Today ${esc(effTxt(f))}${q?', questions done':''}, ${Math.min(c,S.goal)} of ${S.goal} to-dos">
      <svg viewBox="0 0 120 120" aria-hidden="true">
        <circle cx="${C}" cy="${C}" r="${R}" class="rt"/>
        <path d="${arcD(C,C,R,180,359.999)}" class="rf rq${sh.q>0?'':' e0'}" pathLength="1" style="stroke-dasharray:${sh.q} 2"/>
        <path d="${arcD(C,C,R,180,.001)}" class="rf rr${sh.r>0?'':' e0'}" pathLength="1" style="stroke-dasharray:${sh.r} 2"/>
        <circle cx="${C}" cy="${C}" r="${R}" class="rfull${sh.q>=1&&sh.r>=1?' on':''}"/>
      </svg>
      <div class="rmid"><b class="eff" style="color:${col}${f>1&&f<=1.009?';font-size:22px':''}" data-roll="eff" data-v="${effTxt(f)}">${effTxt(f)}</b><small>today</small></div>
      ${f>1.009?`<div class="rback" role="button" tabindex="0" data-act="showpct" aria-label="Show 1%"></div>`:''}
    </div>
</div>${f>1.009?pctSVG():''}</section>`;
}
/* Kör ringens fyllnad efter render och lyft på resan när ringen sluts */
function ringSync(){
  const t=today(),q=answered(t)?1:0,r=Math.min(1,doneCount(t)/S.goal),was=ui.rShown;ui.rShown={q,r};
  const fly=ui.ringFly||0;ui.ringFly=0;
  const go=()=>{const a=document.querySelector('#ring .rq'),b=document.querySelector('#ring .rr');if(!a||!b)return;
    {const ec=document.getElementById('edgecard');if(ec&&!ec.classList.contains('lit'))eGlowSet(ec,(q+r)/2)}
    a.style.strokeDasharray=q+' 2';b.style.strokeDasharray=r+' 2';a.classList.toggle('e0',!(q>0));b.classList.toggle('e0',!(r>0));{const fc=document.querySelector('#ring .rfull');if(fc)fc.classList.toggle('on',q>=1&&r>=1)};
    const closed=was&&!(was.q>=1&&was.r>=1)&&q>=1&&r>=1;
    const willPct=closed&&dayFactor(t)>1.009;if(willPct){ui.pctForce=true;ui.showRing=false;if(!RM())ui.liftHold=true}
    if(closed)ui.pctHold=Date.now()+(willPct?700:2300);
    if(willPct)setTimeout(()=>playPct(),730);
    if(closed&&!willPct&&!RM()){setTimeout(()=>{const g=document.getElementById('ring');if(!g)return;g.classList.add('closing');sparks(g,['#10D95B','#F5F4F7','#FFD04D'],22);vib([10,40,16]);setTimeout(()=>g.classList.remove('closing'),900)},560)}
    journeyLift(closed?900:560)};
  if(!was||RM()){go();return}
  setTimeout(()=>requestAnimationFrame(go),fly?fly:40);
}
/* En liten prick flyger från påminnelsen in i ringens högra halva */
function ringFly(fr){
  if(RM()||!document.body.animate)return;
  const tg=document.querySelector('#ring svg');if(!tg)return;
  const tr=tg.getBoundingClientRect();if(tr.bottom<0||tr.top>innerHeight)return;
  const x0=fr.left+30,y0=fr.top+fr.height/2,x1=tr.left+tr.width*.93,y1=tr.top+tr.height/2;
  const d=document.createElement('div');d.className='rfly';d.style.left=(x0-6)+'px';d.style.top=(y0-6)+'px';document.body.appendChild(d);
  const cx=(x1-x0)/2+60,cy=Math.min(0,y1-y0)-80,kf=[];
  for(let i=0;i<=12;i++){const s=i/12,u=1-s,x=2*u*s*cx+s*s*(x1-x0),y=2*u*s*cy+s*s*(y1-y0);kf.push({transform:`translate(${x}px,${y}px) scale(${1-.4*s})`,opacity:i===12?.2:1})}
  d.animate(kf,{duration:620,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).onfinish=()=>d.remove();
  ui.ringFly=560;
}

/* ---- Vinsttrappan: omsättningen klättrar månadens steg ---- */
function stairCard(){
  if(!GOALS.length)return `<section class="card stcard" id="stcard"><div class="row" style="align-items:center"><div><div class="h2" style="font-size:22px">Goal ladder</div><div class="mu" style="font-size:13px;font-weight:700;margin-top:2px">No revenue goals yet</div></div><div class="stbtns"><button class="stamt" data-act="editgoals" aria-label="Add goals"><b>Goals</b>${ico('plus',16)}</button></div></div></section>`;
  const mk=today().slice(0,7),rev=revOf(mk),idx=GOALS.filter(g=>rev>=g).length-1,next=GOALS[idx+1];
  const W=340,H=206,L=6,Rr=6,B=26,top=46,n=GOALS.length,sw=(W-L-Rr)/n,sh=(H-B-top)/n;
  let cols='';
  GOALS.forEach((g,i)=>{const x=L+i*sw+2,h=(i+1)*sh,y=H-B-h,ok=i<=idx,isN=i===idx+1;
    const prev=i?GOALS[i-1]:0,pf=isN?clampV((rev-prev)/(g-prev),0,1):0;
    cols+=`<g class="stp${ok?' ok':''}" data-act="step" data-i="${i}" role="button" aria-label="Steg ${krK(g)}">
      <rect x="${x}" y="${y}" width="${sw-4}" height="${h}" rx="10" fill="${ok?'#1A8FE3':'rgba(255,255,255,.07)'}"/>
      ${pf>0?`<rect x="${x}" y="${y+h-h*pf}" width="${sw-4}" height="${h*pf}" rx="10" fill="#1A8FE3" opacity=".35"/>`:''}
      <text x="${x+(sw-4)/2}" y="${H-8}" fill="${ok?'#F5F4F7':'#8E8D98'}" font-size="11" font-weight="800" font-family="inherit" text-anchor="middle">${krK(g)}</text>
    </g>`});
  const mi=Math.max(0,idx),mx=L+mi*sw+2+(sw-4)/2,my=idx<0?H-B-6:H-B-(idx+1)*sh-11;
  ui.stS={L,sw,sh,H,B};
  const seen=S.stairSeen&&S.stairSeen.m===mk?S.stairSeen.i:null;
  const sel=ui.stSel!=null?ui.stSel:null;
  return `<section class="card stcard" id="stcard">
    <div class="row" style="align-items:flex-start"><div><div class="h2" style="font-size:22px">Vinsttrappan</div>
      <div class="mu" style="font-size:13px;font-weight:700;margin-top:2px">Revenue ${monthName(mk)} · step ${idx+1} of ${n}</div></div>
      <div class="stbtns"><button class="stamt" data-act="revenue" aria-label="Add revenue"><b>${krK(rev)}</b>${ico('plus',16)}</button><button class="more" data-act="editgoals" aria-label="Edit steps">${DOTS}</button></div></div>
    <div class="stch"><svg viewBox="0 0 ${W} ${H}" role="img" aria-label="Revenue goals, step ${idx+1} of ${n}">
      <text x="${L+(n-1)*sw+(sw-4)/2+2}" y="${H-B-n*sh-10}" fill="${idx>=n-1?'#1A8FE3':'#8E8D98'}" font-size="11" font-weight="800" font-family="inherit" text-anchor="middle">${VIG()?'Salary from company':''}</text>
      ${cols}
      <g transform="translate(${mx.toFixed(1)} ${my.toFixed(1)})"><g class="stme" data-from="${seen!=null&&seen<idx?seen:''}">${idx<0?'':`<circle r="9" fill="#F5F4F7"/><circle r="3.6" fill="#1A8FE3"/>`}</g></g>
    </svg></div>
    <div class="stinfo" id="stinfo">${stairInfo(sel)}</div>
  </section>`;
}
function stairInfo(i){
  const mk=today().slice(0,7),rev=revOf(mk),idx=GOALS.filter(g=>rev>=g).length-1;
  if(i==null)i=Math.min(GOALS.length-1,idx+1);
  const g=GOALS[i],ok=rev>=g,sal=salOf(mk);
  let s=ok?`<b>The ${krK(g)} step</b> is reached in ${monthName(mk)}.`:`<b>The ${krK(g)} step</b> · <b>${kr(g-rev)}</b> to go.`;
  if(i===GOALS.length-1&&VIG())s+=' This is where you start paying yourself a salary.';
  if(i===idx+1&&!ok)s+=` ${Math.round(clampV((rev-(i?GOALS[i-1]:0))/(g-(i?GOALS[i-1]:0)),0,1)*100)}% of the way from the last step.`;
  if(sal&&rev&&i===Math.min(GOALS.length-1,idx+1))s+=rev>=sal?` Revenue is ${(rev/sal).toFixed(1)} times your salary.`:` Revenue is ${Math.round(rev/sal*100)}% of your salary.`;
  return s;
}
/* Markören hoppar till det nya steget */
function stairHop(){
  const g=document.querySelector('#stcard .stme');if(!g)return;const mk=today().slice(0,7),rev=revOf(mk),idx=GOALS.filter(x=>rev>=x).length-1;
  const from=g.dataset.from;
  if(!S.stairSeen||S.stairSeen.m!==mk||S.stairSeen.i!==idx){S.stairSeen={m:mk,i:idx};save()}
  if(from===''||from==null||RM()||!g.animate)return;
  const s=ui.stS,f=+from,pos=i=>[s.L+i*s.sw+2+(s.sw-4)/2,s.H-s.B-(i+1)*s.sh-11];
  const [x0,y0]=pos(f),[x1,y1]=pos(idx),kf=[],N=14,peak=Math.min(y0,y1)-34;
  for(let i=0;i<=N;i++){const t=i/N,u=1-t,x=x0+(x1-x0)*t,y=u*u*y0+2*u*t*peak+t*t*y1;kf.push({transform:`translate(${(x-x1).toFixed(1)}px,${(y-y1).toFixed(1)}px)`})}
  g.animate(kf,{duration:720,delay:350,easing:'cubic-bezier(.65,0,.35,1)',fill:'backwards'});
  setTimeout(()=>{sparks(g,['#1A8FE3','#F5F4F7','#7FC2FF'],18);vib(10);
    const st=document.querySelector(`#stcard .stp[data-i="${idx}"] rect`);if(st)st.animate([{fill:'#F5F4F7'},{fill:'#1A8FE3'}],{duration:600,easing:'ease-out'})},1070);
}

/* ================= WOW 2 ================= */
const DEF_GOALS=[...GOALS];
const VIG=()=>S.biz===undefined;
function goalsApply(){const g=Array.isArray(S.goals)&&(S.goals.length||!VIG())?S.goals:DEF_GOALS;if(g.join()!==GOALS.join())GOALS.splice(0,GOALS.length,...g)}
function stairMonth(from,to){const t=today();return (t>=from&&t<=to)?t.slice(0,7):from.slice(0,7)}
/* Trappan som bakgrund i diagram */
function stairBars(W,H,L,R,T,B,mk,sp){
  const rev=revOf(mk),n=GOALS.length,bw=(W-L-R)/n,gap=sp?2:4;let s='';
  GOALS.forEach((g,i)=>{const h=(i+1)/n*(H-T-B)*(sp?1:.94),x=L+i*bw+gap/2,y=H-B-h,ok=rev>=g;
    s+=`<rect x="${x.toFixed(1)}" y="${y.toFixed(1)}" width="${(bw-gap).toFixed(1)}" height="${h.toFixed(1)}" rx="${sp?3:9}" fill="${ok?'#1A8FE3':'#FFFFFF'}" fill-opacity="${ok?(sp?.2:.16):(sp?.05:.04)}"/>`});
  return `<g aria-hidden="true">${s}</g>`;
}
function goalsSheet(o2={}){
  let rows=(o2.rows||GOALS).map(a=>({a}));
  const draw=o=>{o.querySelector('#gl').innerHTML=rows.map((r,i)=>`<div class="fx"><input data-ga="${i}" inputmode="numeric" value="${r.a}" placeholder="${CS()} per month" aria-label="Step ${i+1}"><button data-rm="${i}" aria-label="Remove step">${ico('x',18)}</button></div>`).join('')};
  sheet(`<h3>${o2.title||'Goal ladder steps'}</h3><p>${o2.lead||('Revenue per month.'+(VIG()?' The top step is when you start paying yourself.':' Each step fills when a month reaches it.'))}</p>
    <div id="gl" class="fld"></div>
    <div class="acts"><button class="btn" data-x="add">Add step</button>${VIG()?'<button class="btn" data-x="def">Reset</button>':''}</div>
    <div class="acts"><button class="btn" data-x="no">Cancel</button><button class="btn fill" data-x="ok" style="background:var(--biz)">Save steps</button></div>`,
  o=>{draw(o);
    o.addEventListener('input',e=>{const el=e.target;if(el.dataset.ga!==undefined)rows[+el.dataset.ga].a=el.value});
    o.addEventListener('click',e=>{const r=e.target.closest('[data-rm]');if(r&&rows.length>1){rows.splice(+r.dataset.rm,1);draw(o)}});
    o.querySelector('[data-x=add]').onclick=()=>{rows.push({a:''});draw(o);const l=o.querySelectorAll('[data-ga]');l[l.length-1].focus()};
    {const df=o.querySelector('[data-x=def]');if(df)df.onclick=()=>{rows=DEF_GOALS.map(a=>({a}));draw(o)}}
    o.querySelector('[data-x=no]').onclick=()=>{o.remove();o2.done&&o2.done()};
    o.querySelector('[data-x=ok]').onclick=()=>{const g=[...new Set(rows.map(r=>Math.round(num(r.a))).filter(x=>x>0))].sort((a,b)=>a-b);if(!g.length)return;
      S.goals=VIG()&&g.join()===DEF_GOALS.join()?null:g;goalsApply();save();o.remove();if(o2.done)o2.done();else{render();if(ui.cf)cfRender()}toast('Goal ladder saved')};
  });
}

/* ---- 1 %-tecknet: ringen blir övre cirkeln i % ---- */
function pctSVG(){
  return `<div class="pct" role="button" tabindex="0" data-act="showring" aria-label="Plus one percent today. Tap to show the ring."><svg viewBox="0 0 400 100" aria-hidden="true">
    <g class="pg">
      <path class="p1" d="M136 8 H157 V92 H135 V35.5 C128.5 40.5 120 42.5 108.5 42.5 V27.5 C122 27 132.5 21 136 8 Z"/>
      <circle class="pu" cx="218" cy="31" r="17"/>
      <path class="ps" d="M270 8 L210 92" pathLength="1"/>
      <circle class="pl2" cx="262" cy="69" r="17" pathLength="1"/>
    </g>
  </svg></div>`;
}
let pctIO=null,pctRaf=0;
window.addEventListener('scroll',()=>{if(!ui.pctForce||ui.pctBusy||pctRaf)return;pctRaf=requestAnimationFrame(()=>{pctRaf=0;setTimeout(()=>playPct(),120)})},{passive:true});
function pctWatch(){
  if(!('IntersectionObserver' in window))return;
  if(!pctIO)pctIO=new IntersectionObserver(es=>es.forEach(e=>{if(e.isIntersecting&&e.intersectionRatio>=.8)setTimeout(playPct,280)}),{threshold:[.2,.4,.6,.8,.9,1]});
  pctIO.disconnect();const c=document.getElementById('edgecard');if(c)pctIO.observe(c);
}
function playPct(force){
  const card=document.getElementById('edgecard'),t=today();force=force===true;
  if(ui.pctForce&&dayFactor(t)<=1.009)ui.pctForce=false;
  if(!card||!card.querySelector('.pct')||!card.querySelector('.ring svg')||ui.pctBusy||card.classList.contains('pctmode')||dayFactor(t)<=1.009||(!force&&!ui.pctForce&&(S.pctDay===t||ui.showRing)))return;
  if(!force){const hold=(ui.pctHold||0)-Date.now();if(hold>0){setTimeout(playPct,hold);return}
  const r0=card.getBoundingClientRect(),vis=(Math.min(innerHeight,r0.bottom)-Math.max(0,r0.top))/Math.max(1,r0.height);if(vis<.75)return}
  ui.showRing=false;ui.pctForce=false;
  S.pctDay=t;save();
  if(RM()){card.classList.add('pctmode');return}
  ui.pctBusy=1;pctAnim(card,false);
}
/* 1 % -> resan: en grön droppe lossnar ur procenttecknets nedre ring och landar som dagens punkt på kurvan */
function pctToCurve(){
  const rel=d=>{ui.liftHold=false;journeyLift(d)};
  const g=document.querySelector('#jcard .jyou'),src=document.querySelector('#edgecard .pct .pl2');
  if(!g||!src||RM()||!document.body.animate){rel(0);return}
  const gr=g.getBoundingClientRect(),sr=src.getBoundingClientRect();
  if(gr.top<24||gr.bottom>innerHeight-24||sr.bottom<0||sr.top>innerHeight){
    /* Resan syns inte: pricken lyfter i stället när du skrollar dit */
    const j=document.getElementById('jcard');if(!j||!('IntersectionObserver' in window)){rel(0);return}
    const io=new IntersectionObserver(es=>{if(es.some(e=>e.isIntersecting)){io.disconnect();rel(250)}},{threshold:.6});io.observe(j);return}
  const x0=sr.left+sr.width/2,y0=sr.top+sr.height/2,x1=gr.left+gr.width/2,y1=gr.top+gr.height/2;
  const D0=Math.max(14,sr.width*.62),D1=Math.max(6,gr.width),dx=x1-x0,dy=y1-y0;
  const d=document.createElement('div');d.className='pfly';Object.assign(d.style,{left:(x0-D0/2)+'px',top:(y0-D0/2)+'px',width:D0+'px',height:D0+'px'});document.body.appendChild(d);
  g.style.opacity='0';
  /* Bågen böjer sig utåt mot skärmens mitt, som ett kast */
  const cx=dx/2+(x0<innerWidth/2?70:-70),cy=Math.min(0,dy)-90,kf=[{transform:'translate(0px,0px) scale(.15)',background:'#10D95B',offset:0}];
  kf.push({transform:'translate(0px,-6px) scale(1.08)',background:'#10D95B',offset:.18});
  for(let i=1;i<=10;i++){const t=i/10,u=1-t,x=2*u*t*cx+t*t*dx,y=-6*u*u+2*u*t*cy+t*t*dy,sc=1.08+(D1/D0-1.08)*t;
    kf.push({transform:`translate(${x.toFixed(1)}px,${y.toFixed(1)}px) scale(${sc.toFixed(3)})`,background:t>.85?'#F5F4F7':'#10D95B',offset:.18+.82*t})}
  vib(8);
  d.animate(kf,{duration:900,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).onfinish=()=>{g.style.opacity='';d.remove();
    if(ui.liftHold)rel(0);else{sparks(g,['#10D95B','#F5F4F7','#5BE38A'],12);vib([8,30,12])}};
}
/* Ring <-> 1 %. rev=true spelar exakt samma animation baklänges (1 % -> ringen). */
function pctAnim(card,rev){
  const D=1500,EZ='cubic-bezier(.65,0,.35,1)';
  const A=(el,kf,o)=>{o=Object.assign({duration:D},o);const du=o.duration,dl=o.delay||0;
    if(rev){o.direction='reverse';o.delay=Math.max(0,D-dl-du)}o.fill='both';return el.animate(kf,o)};
  const ring=card.querySelector('.ring svg'),pct=card.querySelector('.pct'),svg=pct.querySelector('svg'),up=pct.querySelector('.pu'),wrap=card.querySelector('.ewrap');
  const rr=ring.getBoundingClientRect();
  const h0=card.offsetHeight,h1=Math.round(card.offsetWidth/4);
  pct.style.opacity='1';Object.assign(pct.style,{inset:'auto',left:'0',right:'0',top:'0',height:h1+'px',padding:'4px 14px 16px'});
  card.style.height=h0+'px';
  /* Ringen flyttas som vektor: cx, cy, r och tjocklek räknas om varje bildruta (ingen skalad bild) */
  const ctm=svg.getScreenCTM(),k=ctm.a,inv=ctm.inverse(),pt=svg.createSVGPoint();
  pt.x=rr.left+rr.width/2;pt.y=rr.top+rr.height/2;const p0=pt.matrixTransform(inv);
  const G0={cx:p0.x,cy:p0.y,r:(46*rr.width/120)/k,w:(17*rr.width/120)/k},G1={cx:+up.getAttribute('cx'),cy:+up.getAttribute('cy'),r:+up.getAttribute('r'),w:15};
  const orig={cx:up.getAttribute('cx'),cy:up.getAttribute('cy'),r:up.getAttribute('r')};
  const bez=(x1,y1,x2,y2)=>t=>{let a=t;for(let i=0;i<8;i++){const x=3*(1-a)*(1-a)*a*x1+3*(1-a)*a*a*x2+a*a*a-t,dx=3*(1-a)*(1-a)*x1+6*(1-a)*a*(x2-x1)+3*a*a*(1-x2);if(Math.abs(dx)<1e-6)break;a-=x/dx;a=Math.min(1,Math.max(0,a))}return 3*(1-a)*(1-a)*a*y1+3*(1-a)*a*a*y2+a*a*a};
  const ez=bez(.55,0,.25,1),prog=u=>u<=.2?0:u>=.86?1:ez((u-.2)/.66);
  const geo=u=>{const p=prog(u),L=(a,b)=>a+(b-a)*p;up.setAttribute('cx',L(G0.cx,G1.cx).toFixed(2));up.setAttribute('cy',L(G0.cy,G1.cy).toFixed(2));up.setAttribute('r',L(G0.r,G1.r).toFixed(2));up.style.strokeWidth=L(G0.w,G1.w).toFixed(2)};
  geo(rev?1:0);
  {const t0=performance.now();const f=now=>{const t=Math.min(1,(now-t0)/D);geo(rev?1-t:t);if(t<1&&ui.pctBusy)requestAnimationFrame(f)};requestAnimationFrame(f)}
  ['.p1','.ps','.pl2'].forEach(q=>pct.querySelector(q).style.opacity='0');
  ring.style.visibility='hidden';
  /* Fas 1 (0–0,3 s): ringen lyser upp */
  wrap.querySelectorAll('.rmid,.rside').forEach(x=>A(x,[{opacity:1,transform:'none'},{opacity:0,transform:'scale(.9)'}],{duration:240,easing:'cubic-bezier(.4,0,1,1)'}));
  A(up,[{stroke:'#10D95B'},{stroke:'#7DF5A8',offset:.12},{stroke:'#10D95B',offset:.2},{stroke:'#10D95B'}],{easing:'ease-in-out'});
  /* Fas 2 (0,4–1,25 s): ringen flyger upp, kortet krymper till 4:1 och bakgrunden tonas bort */
  A(card,[{height:h0+'px'},{height:h0+'px',offset:.2,easing:'cubic-bezier(.65,0,.35,1)'},{height:h1+'px',offset:.86},{height:h1+'px'}]);  const bg={remove(){}};card.classList.add('pcting');
  const fl=document.createElement('div');fl.className='pctfloor';pct.appendChild(fl);
  A(fl,[{opacity:0,transform:'scaleX(.2)'},{opacity:0,transform:'scaleX(.2)',offset:.6},{opacity:1,transform:'scaleX(1.06)',offset:.9},{opacity:1,transform:'scaleX(1)'}],{easing:'ease-out'});
  /* Fas 3: först snedstrecket (uppifrån), sedan 1:an och nedre ringen samtidigt */
  const ps=pct.querySelector('.ps');
  A(ps,[{opacity:0,strokeDasharray:'0 1.2'},{opacity:1,strokeDasharray:'0.001 1.2',offset:.01},{opacity:1,strokeDasharray:'1.2 0'}],{duration:270,delay:D*.58,easing:'cubic-bezier(.65,0,.35,1)'});
  A(pct.querySelector('.p1'),[{opacity:0,transform:'translateY(26px) scaleY(.6)'},{opacity:1,transform:'translateY(-4px) scaleY(1.04)',offset:.7},{opacity:1,transform:'none'}],{duration:330,delay:D*.77,easing:'cubic-bezier(.23,1,.32,1)'});
  const pl=pct.querySelector('.pl2');
  A(pl,[{opacity:0,strokeDasharray:'0 1.2'},{opacity:1,strokeDasharray:'0.001 1.2',offset:.01},{opacity:1,strokeDasharray:'1.2 0'}],{duration:330,delay:D*.77,easing:'cubic-bezier(.23,1,.32,1)'});
  if(!rev&&S.poffDay!==today()){S.poffDay=today();save();ui.pctFly=1;setTimeout(()=>vib(12),170);setTimeout(()=>{sparks(up,['#10D95B','#F5F4F7','#5BE38A'],26);vib([10,30,14])},D*.97)}
  setTimeout(()=>{
    bg.remove();ring.style.visibility='';
    up.setAttribute('cx',orig.cx);up.setAttribute('cy',orig.cy);up.setAttribute('r',orig.r);
    if(rev){card.getAnimations().forEach(a=>a.cancel());card.style.height='';fl.remove();card.classList.remove('pcting');
      pct.removeAttribute('style');svg.getAnimations().forEach(a=>a.cancel());pct.querySelectorAll('*').forEach(x=>{x.getAnimations().forEach(a=>a.cancel());x.removeAttribute('style')});
      wrap.querySelectorAll('.rmid,.rside').forEach(x=>x.getAnimations().forEach(a=>a.cancel()))}
    else{card.classList.add('pctmode','held');card.classList.remove('pcting');
      if(ui.pctFly){ui.pctFly=0;setTimeout(()=>pctToCurve(),260)}
      /* skarp slutbild: släpp transform/filter-lagren (de står redan i neutralläge), behåll layouten */
      svg.getAnimations().forEach(a=>a.cancel());
      pct.querySelectorAll('*').forEach(x=>{x.getAnimations().forEach(a=>a.cancel());x.removeAttribute('style')});
      wrap.querySelectorAll('.rmid,.rside').forEach(x=>x.getAnimations().forEach(a=>a.cancel()))}
    ui.pctBusy=0},D+40);
}

/* ---- Rubriken vid start: vita Edge tonar upp till sin centrerade plats (inga färgade Edge över pillren) ---- */
function pagerIntro(){
  if(RM())return;
  const br=document.querySelector('#brand [data-bt="2"]');if(!br||!document.body.animate)return;
  const bw=br.closest('.bw')||br;
  bw.animate([{opacity:0,transform:'translateY(10px) scale(.96)'},{opacity:1,transform:'none'}],{duration:520,easing:'cubic-bezier(.23,1,.32,1)'});
}
/* ---- Frågorna i bildrutan ---- */
/* Rutan ligger inuti bilden, så den följer med vid skroll, flikbyte och omritning */
function qPos(o){
  o=o||document.getElementById('qo');if(!o||!o.classList.contains('inhero'))return;
  const hr=document.querySelector('#app .hero');
  if(hr){if(o.parentNode!==hr)hr.appendChild(o)}else if(!o.isConnected)document.body.appendChild(o);
}

