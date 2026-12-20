/* ================= GEMENSAMT: fjädrar och bladark ================= */
/* Haptik (v3.15.4): iPhone har ingen navigator.vibrate (varken Safari eller iOS-appens webbvy).
   I iOS-appen används Capacitors Haptics (Apples Taptic Engine), på Android/webben vibrate som förut.
   Styrka: <=5 = litet urvalsklick, 6–9 = lätt stöt, 10+ = mellan, mönster (lista) = lyckat-signal. */
let HAPX;function hapx(){if(HAPX!==undefined)return HAPX;HAPX=null;
  try{const C=window.Capacitor;if(C&&C.isNativePlatform&&C.isNativePlatform()){HAPX=(C.Plugins&&C.Plugins.Haptics)||(C.registerPlugin?C.registerPlugin('Haptics'):null);
    if(HAPX&&HAPX.selectionStart){const p=HAPX.selectionStart();if(p&&p.catch)p.catch(()=>{})}}}catch(e){HAPX=null}
  return HAPX}
const vib=n=>{try{const H=hapx();
  if(H){const p=Array.isArray(n)?H.notification({type:'SUCCESS'}):n<=5?H.selectionChanged():H.impact({style:n>=10?'MEDIUM':'LIGHT'});if(p&&p.catch)p.catch(()=>{});return}
  navigator.vibrate&&navigator.vibrate(n)}catch(e){}};
/* Håll in: en vit linje ritas runt det man håller i. Hel linje = åtgärden sker. Används i hela appen. */
function holdRing(el,ms,pad=4){
  const r=el.getBoundingClientRect(),cs=getComputedStyle(el),W=r.width+pad*2,H=r.height+pad*2,sw=2.5,o=pad-sw/2;
  /* Varje hörn får elementets egen radie + luften, så linjen följer kanten exakt (runt = runt, kantigt = kantigt) */
  const rv=(v,d)=>{v=String(v).split(' ')[0];return v.endsWith('%')?parseFloat(v)/100*d:parseFloat(v)||0};
  const x0=sw/2,y0=sw/2,w=W-sw,h=H-sw,mx=Math.min(w,h)/2,cr=v=>Math.min(mx,Math.max(0,v+o));
  const tl=cr(rv(cs.borderTopLeftRadius,r.width)),tr=cr(rv(cs.borderTopRightRadius,r.width)),br=cr(rv(cs.borderBottomRightRadius,r.width)),bl=cr(rv(cs.borderBottomLeftRadius,r.width));
  const d=`M${x0+tl} ${y0}H${x0+w-tr}A${tr} ${tr} 0 0 1 ${x0+w} ${y0+tr}V${y0+h-br}A${br} ${br} 0 0 1 ${x0+w-br} ${y0+h}H${x0+bl}A${bl} ${bl} 0 0 1 ${x0} ${y0+h-bl}V${y0+tl}A${tl} ${tl} 0 0 1 ${x0+tl} ${y0}Z`;
  const svg=document.createElementNS('http://www.w3.org/2000/svg','svg');svg.setAttribute('class','hring');svg.setAttribute('aria-hidden','true');
  Object.assign(svg.style,{left:(r.left-pad)+'px',top:(r.top-pad)+'px',width:W+'px',height:H+'px'});svg.setAttribute('viewBox',`0 0 ${W} ${H}`);
  svg.innerHTML=`<path d="${d}" pathLength="1"/>`;
  document.body.appendChild(svg);const rc=svg.firstChild,lead=Math.min(180,ms*.36);
  let a=null;if(!RM()&&rc.animate){a=rc.animate([{strokeDashoffset:1,opacity:0},{strokeDashoffset:1,opacity:.95,offset:lead/ms},{strokeDashoffset:0,opacity:.95}],{duration:ms,easing:'linear',fill:'forwards'})}else{rc.style.strokeDashoffset='0';rc.style.opacity='.95'}
  const kill=d=>{if(!svg.isConnected)return;if(a)a.pause();const f=svg.animate&&!RM()?svg.animate([{opacity:1},{opacity:0}],{duration:d,fill:'forwards'}):null;if(f)f.onfinish=()=>svg.remove();else svg.remove()};
  return {cancel:()=>kill(120),done:()=>kill(220)};
}
function springTo(st,to,o,onF,onDone){
  cancelAnimationFrame(st.raf);st.raf=0;
  if(RM()){st.x=to;st.v=0;onF(to);onDone&&onDone();return}
  const w=2*Math.PI/(o.response||.4),k=w*w,c=2*(o.damping==null?1:o.damping)*w;let last=performance.now();
  const f=now=>{const dt=Math.min(.064,Math.max(0,(now-last)/1000));last=now;
    const n=Math.max(1,Math.ceil(dt*240)),h=dt/n;
    for(let i=0;i<n;i++){const a=-k*(st.x-to)-c*st.v;st.v+=a*h;st.x+=st.v*h}
    if(Math.abs(st.x-to)<.08&&Math.abs(st.v)<2){st.x=to;st.v=0;st.raf=0;onF(to);onDone&&onDone();return}
    onF(st.x);st.raf=requestAnimationFrame(f)};
  st.raf=requestAnimationFrame(f);
}
const rubber=(o,d,c=.55)=>(o*d*c)/(d+c*Math.abs(o));
const rbClamp=(v,a,b,d)=>v<a?a-rubber(a-v,d):v>b?b+rubber(v-b,d):v;
const clampV=(v,a,b)=>Math.min(b,Math.max(a,v));
function pushS(s,e){const t=performance.now();s.push({t,x:e.clientX,y:e.clientY});while(s.length>2&&t-s[0].t>100)s.shift()}
function velOf(s){const n=s.length;if(n<2)return{x:0,y:0};const a=s[0],b=s[n-1],dt=Math.max(.008,(b.t-a.t)/1000);if(performance.now()-b.t>80)return{x:0,y:0};return{x:(b.x-a.x)/dt,y:(b.y-a.y)/dt}}
const project=(v,d=.998)=>(v/1000)*d/(1-d);
const ARROW='<svg width="16" height="16" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12h13M13 6l6 6-6 6" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const CHECKS='<svg viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';

function bsheet(html,onMount,style){
  document.querySelectorAll('.bso').forEach(x=>x.remove());
  const o=document.createElement('div');o.className='bso';
  o.innerHTML=`<div class="scrim"></div><div class="bs" role="dialog" aria-modal="true" style="${style||''}"><div class="grab" aria-hidden="true"><i></i></div>${html}</div>`;
  document.body.appendChild(o);
  const bs=o.querySelector('.bs'),st={x:0,v:0,raf:0},set=y=>{bs.style.transform=`translate3d(0,${y.toFixed(2)}px,0)`};
  st.x=bs.offsetHeight+30;set(st.x);
  requestAnimationFrame(()=>{o.classList.add('on');springTo(st,0,{damping:1,response:.38},set)});
  let closed=false;
  o.close=cb=>{if(closed)return;closed=true;o.classList.remove('on');springTo(st,bs.offsetHeight+30,{damping:1,response:.3},set,()=>{o.remove();cb&&cb()})};
  o.querySelector('.scrim').addEventListener('click',()=>o.close());
  let d=null;
  bs.addEventListener('pointerdown',e=>{if(!e.target.closest('.grab,h3'))return;d={y0:e.clientY,x0:st.x,s:[]};cancelAnimationFrame(st.raf);st.raf=0;try{bs.setPointerCapture(e.pointerId)}catch(_){}pushS(d.s,e)});
  bs.addEventListener('pointermove',e=>{if(!d)return;pushS(d.s,e);let y=d.x0+e.clientY-d.y0;if(y<0)y=-rubber(-y,240);st.x=y;set(y)});
  const end=()=>{if(!d)return;const v=velOf(d.s).y;d=null;st.v=v;if(st.x+project(v,.99)>bs.offsetHeight*.33)o.close();else springTo(st,0,{damping:1,response:.35},set)};
  bs.addEventListener('pointerup',end);bs.addEventListener('pointercancel',end);
  onMount&&onMount(bs,o);
  return o;
}
document.addEventListener('keydown',e=>{if(e.key==='Escape'){const o=document.querySelector('.bso');if(o&&o.close)o.close()}});

