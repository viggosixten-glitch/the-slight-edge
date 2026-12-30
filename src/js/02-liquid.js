/* ---------- Flytande glas (v3.27, ägarens önskan) ----------
   Dina tre senaste why under skrivfältet. Varje svar är en droppe klart glas på den frostade rutan: bilden bakom syns igenom och bryts mot kanten.
   backdrop-filter kan inte bryta ljus på iPhone och ser inte ut genom rutans klippning, så droppen räknas ut en gång på en liten canvas. Den ligger sedan stilla och kostar inget. */
const LIQR=32;
/* De senaste olika svaren, nyast först. Dagen man svarar på just nu räknas inte */
function whyLast(t,n=3){const out=[],seen=new Set(),add=v=>{v=(v||'').trim();const k=v.toLowerCase();if(v&&!seen.has(k)){seen.add(k);out.push(v)}};
  add(S.why);for(const k of Object.keys(S.days).sort().reverse()){if(out.length>=n)break;const d=S.days[k];if(k<=t&&d.a&&(k!==t||d.q))add(d.a.why)}
  return out.slice(0,n)}
const liqHTML=l=>l.length?`<div class="liqs" role="group" aria-label="${$t('Your latest answers')}">${l.map(t=>`<button class="liq${t.length>60?' lng':''}" data-why="${esc(t)}"><canvas aria-hidden="true"></canvas><span>${esc(t)}</span></button>`).join('')}</div>`:'';
/* Bilden bakom droppen i liten storlek, mjukt suddig. Suddet räknas här och inte av webbläsaren, för Safari förstorar i rutor. Ger [pixlar, bredd, höjd] */
const LIQS=3.5;
function liqBack(im,ir,x,y,w,h){
  const W=Math.ceil(w/LIQS)+2,H=Math.ceil(h/LIQS)+2,a=document.createElement('canvas'),g=a.getContext('2d',{willReadFrequently:true});a.width=W;a.height=H;
  g.fillStyle='#2B2B35';g.fillRect(0,0,W,H);
  if(im&&im.naturalWidth){const s=Math.max(ir.width/im.naturalWidth,ir.height/im.naturalHeight),ox=ir.x+(ir.width-im.naturalWidth*s)*.5,oy=ir.y+(ir.height-im.naturalHeight*s)*.28;
    g.imageSmoothingQuality='high';g.drawImage(im,(x-LIQS-ox)/s,(y-LIQS-oy)/s,W*LIQS/s,H*LIQS/s,0,0,W,H)}
  let p=Float32Array.from(g.getImageData(0,0,W,H).data);
  for(let n=0;n<2;n++)for(const [dx,dy] of [[1,0],[0,1]]){const q=new Float32Array(p.length);
    for(let j=0;j<H;j++)for(let i=0;i<W;i++){const e=(j*W+i)*4,l=(Math.max(0,j-dy)*W+Math.max(0,i-dx))*4,r=(Math.min(H-1,j+dy)*W+Math.min(W-1,i+dx))*4;for(let c=0;c<3;c++)q[e+c]=(p[l+c]+2*p[e+c]+p[r+c])/4}p=q}
  return [p,W,H]}
function liqPaint(b,im,ir,x,y){
  const w=b.offsetWidth,h=b.offsetHeight,D=Math.min(2,window.devicePixelRatio||1),W=Math.round(w*D),H=Math.round(h*D);if(!W||!H)return;
  const [P,PW,PH]=liqBack(im,ir,x,y,w,h),cv=b.querySelector('canvas'),g=cv.getContext('2d');cv.width=W;cv.height=H;
  const out=g.createImageData(W,H),o=out.data,r=Math.min(h/2,LIQR),BAND=20,PUSH=22;
  for(let j=0;j<H;j++)for(let i=0;i<W;i++){
    const px=(i+.5)/D,py=(j+.5)/D,cx=Math.min(Math.max(px,r),w-r),cy=Math.min(Math.max(py,r),h-r);
    let nx=px-cx,ny=py-cy,l=Math.hypot(nx,ny);const d=r-l,al=Math.min(1,Math.max(0,d*D+.5));if(!al)continue;
    if(l){nx/=l;ny/=l}
    /* Kanten är rundad som på en droppe: ju närmare kanten, desto mer bryts bilden */
    const t=d<BAND?1-Math.max(0,d)/BAND:0,q=(1-Math.sqrt(1-t*t))*PUSH,sx=Math.min(PW-1.01,Math.max(0,(px-nx*q)/LIQS+.5)),sy=Math.min(PH-1.01,Math.max(0,(py-ny*q)/LIQS+.5)),ix=sx|0,iy=sy|0,fx=sx-ix,fy=sy-iy,p=(iy*PW+ix)*4,e=(j*W+i)*4;
    /* Ljuset kommer uppifrån vänster. En tunn ljus kant där det träffar, en svagare där det går ut igen */
    const nl=-.5*nx-.866*ny,rim=Math.exp(-d*d/1.3),hi=nl>0?nl*nl:0,lo=nl<0?nl*nl:0,sp=Math.min(.8,rim*(.1+.62*hi+.3*lo)+Math.exp(-d/5)*.1*lo),sh=1-.07*Math.exp(-(d-4)*(d-4)/14)*(1-.5*hi);
    const mix=c=>(P[p+c]*(1-fx)+P[p+4+c]*fx)*(1-fy)+(P[p+PW*4+c]*(1-fx)+P[p+PW*4+4+c]*fx)*fy,R=mix(0),G2=mix(1),B=mix(2),Y=.3*R+.59*G2+.11*B;
    /* Mörkare där bilden är ljus, så att texten alltid går att läsa */
    const m=.84-.36*Y/255,f=v=>{v=(Y+(v-Y)*1.25)*m*sh+9;return v+(255-v)*sp};
    o[e]=f(R);o[e+1]=f(G2);o[e+2]=f(B);o[e+3]=255*al}
  g.putImageData(out,0,0);b.classList.add('clear')}
/* Ritar alla droppar på nytt. Läget räknas utan pågående rörelser, så att det blir rätt även medan de glider in */
function liqDraw(st){
  const hr=document.querySelector('#app .hero');if(!hr||!st.isConnected)return;
  const im=hr.querySelector(':scope>img'),H=hr.getBoundingClientRect(),I=im&&im.getBoundingClientRect(),ir=I&&{x:I.x-H.x,y:I.y-H.y,width:I.width,height:I.height};
  st.querySelectorAll('.liq').forEach(b=>{let x=0,y=-st.scrollTop,e=b;while(e&&e!==hr){x+=e.offsetLeft;y+=e.offsetTop;e=e.offsetParent}
    const k=[x,y,b.offsetWidth,b.offsetHeight].join();if(b.lqk===k)return;b.lqk=k;try{liqPaint(b,im,ir,x,y)}catch(_){}})}
/* En droppe är aldrig bredare än sin längsta rad */
const liqFit=b=>{const s=b.querySelector('span'),r=document.createRange();b.style.width='';r.selectNodeContents(s);const w=Math.max(0,...[...r.getClientRects()].map(x=>x.width)),c=getComputedStyle(b);
  if(w&&r.getClientRects().length>1)b.style.width=Math.ceil(w+8+parseFloat(c.paddingLeft)+parseFloat(c.paddingRight))+'px'};
let liqRO=null;
const liqOff=()=>{if(liqRO){liqRO.disconnect();liqRO=null}};
/* Dropparna rinner ner ur skrivfältet, en i taget */
function liqOn(st){
  liqOff();const L=[...st.querySelectorAll('.liq')],inp=st.querySelector('input');if(!L.length)return;
  L.forEach(liqFit);liqDraw(st);if(window.ResizeObserver){liqRO=new ResizeObserver(()=>liqDraw(st));liqRO.observe(st);L.forEach(b=>liqRO.observe(b))}
  if(RM()||!L[0].animate)return;
  const top=e=>{let y=0;while(e&&!e.matches('.qbox')){y+=e.offsetTop;e=e.offsetParent}return y},mid=e=>top(e)+e.offsetHeight/2;
  L.forEach((b,i)=>b.animate([{opacity:0,transform:`translateY(${(mid(inp)-mid(b)).toFixed(1)}px) scale(.8,.6)`},{opacity:1,offset:.45},{transform:'translateY(3px) scale(1.01,1.08)',offset:.72},{opacity:1,transform:'none'}],{duration:640,delay:140+i*80,easing:'cubic-bezier(.32,.72,0,1)',fill:'backwards'}))}
/* Vald droppe glider upp på skrivfältets plats och är svaret, de andra och fältet tonas bort */
function liqPick(b,then){
  const st=b.closest('.qstage'),inp=st.querySelector('input'),L=[...st.querySelectorAll('.liq')];
  if(RM()||!b.animate){setTimeout(then,120);return}
  const B=b.getBoundingClientRect(),I=inp.getBoundingClientRect(),y=(I.top+I.height/2-B.top-B.height/2).toFixed(1);
  L.forEach(x=>{if(x!==b)x.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.94)'}],{duration:260,easing:'ease-out',fill:'forwards'})});
  inp.animate([{opacity:1},{opacity:0}],{duration:240,easing:'ease-out',fill:'forwards'});b.style.zIndex=2;
  b.animate([{transform:'none'},{transform:`translateY(${y}px)`}],{duration:520,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'});setTimeout(then,640)}
