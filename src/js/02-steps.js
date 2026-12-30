/* ---------- Checkar i to-dos (v3.28) ----------
   x.st=[{t,d}] på raden i S.rem. Ringen delas i lika många bitar som checkar. Tryck på raden: bitarna glider ner och blir checkarnas cirklar,
   och exakt samma väg tillbaka. Allt räknas ur fjädrarna i TK[id] (tkPaint), så rörelsen går att vända när som helst utan hopp.
   Radens box får sin sluthöjd direkt. Glaset (.tkg) ritas i rätt höjd, och allt under flyttas med translate tills det är framme.
   x.sb = checkarna som de var innan raden blev klar, så att de kommer tillbaka om man ångrar. */
const TK={};let tkRaf=0,tkRev=null,tkLp=null;
const tkSp=(x,w)=>({x,t:x,v:0,w}),tkC=x=>Math.max(0,Math.min(1,x)),tkS=x=>{x=tkC(x);return x*x*(3-2*x)},tkM=(a,b,t)=>a+(b-a)*t,tkN=x=>Math.round(x*100)/100;
const tkX=id=>S.rem.find(r=>r.id===id),tkSw=id=>document.querySelector(`#app .swipe[data-id="${id}"]:not(.tom)`);
const tkHas=x=>!!(x.st&&x.st.length)||ui.tkOpen===x.id;
/* Data: raden blir klar eller öppnas igen. Används överallt där S.doneLog ändras */
function tkDone(x){if(x&&x.st){x.sb=x.st.map(s=>s.d?1:0);x.st.forEach(s=>{s.d=1})}}
function tkUndone(x){if(!x||!x.st)return;const b=x.sb||[];x.st.forEach((s,i)=>{s.d=x.sb&&b[i]?1:0});delete x.sb;if(x.st.length&&x.st.every(s=>s.d))x.st[x.st.length-1].d=0}
const tkKeep=x=>x&&x.st&&x.st.length?{st:x.st,...(x.sb?{sb:x.sb}:{})}:{};
const tkStep=s=>`<button class="tks" data-act="tks" aria-pressed="${!!s.d}"><span>${esc(s.t)}</span></button>`;
function tkRow(x,mid){const op=ui.tkOpen===x.id;
  return `<div class="habit tkr" data-act="tktog" data-id="${x.id}"><div class="tkg"><svg class="tkv" width="70" height="10" aria-hidden="true"></svg><div class="tkl">${(x.st||[]).map(tkStep).join('')}<label class="tka"><input class="tki" placeholder="${$t('Add a step')}" aria-label="${$t('Add a step')}" autocomplete="off" enterkeyhint="next"></label></div></div>
    <button class="tkh" data-act="tktog" aria-expanded="${op}"><span class="dot"></span>${mid}</button><button class="tkb" data-act="tkall" aria-label="${esc($t('Mark as done: {0}',x.t))}"></button></div>`}
/* Mäter raden och sätter fjädrarnas mål. Nya checkar börjar där skrivfältet stod, fältet glider ner en rad */
function tkFit(id){const sw=tkSw(id),h=sw&&sw.querySelector('.tkr'),x=tkX(id);if(!h||!x)return null;const st=x.st||[],op=ui.tkOpen===id;
  let r=TK[id];if(!r)r=TK[id]={p:{x:op?1:0,t:op?1:0,v:0,T:1},l:null,add:null,s:[],dead:[],H:0};
  r.sw=sw;r.h=h;r.g=h.querySelector('.tkg');r.svg=h.querySelector('.tkv');r.list=h.querySelector('.tkl');r.hd=h.querySelector('.tkh');r.mid=r.hd.querySelector('.mid');r.ta=h.querySelector('.tka');r.b=h.querySelector('.tkb');
  r.els=[...r.list.querySelectorAll('.tks')];r.w=sw.offsetWidth;r.H0=r.hd.offsetHeight;r.list.style.top=(r.H0-6)+'px';
  let y=0;st.forEach((s,i)=>{const hh=r.els[i].offsetHeight;let q=r.s.find(q=>q.o===s);if(!q)q={o:s,f:tkSp(s.d?1:0,20),e:tkSp(1,16),y:tkSp(y,13)};if(!r.busy)q.f.t=s.d?1:0;q.y.t=y;q.hh=hh;q.k=i;y+=hh});
  r.s=st.map(s=>r.s.find(q=>q.o===s)||{o:s,f:tkSp(s.d?1:0,20),e:tkSp(1,16),y:tkSp(0,13)});
  y=0;r.s.forEach((q,i)=>{q.hh=r.els[i].offsetHeight;if(!q.in){q.in=1;q.y.x=y}q.y.t=y;y+=q.hh});
  r.ah=r.ta.offsetHeight;if(!r.add)r.add=tkSp(y,13);r.add.t=y;if(!r.l)r.l=tkSp(y+r.ah,13);r.l.t=y+r.ah;r.p.t=op?1:0;
  r.hd.setAttribute('aria-expanded',op);r.n=-1;return r}
/* p går i jämn takt 0–1 på 1 s (.8 s tillbaka). Höjden är klar först, sedan hinner man se varje bit bli en cirkel */
const tkE=p=>tkS(p/.6);
function tkStepP(s,dt){const d=Math.sign(s.t-s.x);if(!d){s.v=0;return}s.v+=(d/(d>0?s.T:s.T*.79)-s.v)*(1-Math.exp(-dt*24));s.x=tkC(s.x+s.v*dt);if((s.t-s.x)*d<=0||(s.v*d<0&&s.x===1-s.t)){if((s.t-s.x)*d<=0)s.x=s.t;s.v=0}}
const tkH=r=>r.H0+tkE(r.p.x)*(r.l.x+4),tkSprings=r=>[r.p,r.l,r.add,...r.s.flatMap(q=>[q.f,q.e,q.y]),...r.dead.map(q=>q.e)];
function tkArcs(r){const n=r.s.length+r.dead.length+(r.s.length?0:1),a='<circle fill="none" class="tkc"/><circle fill="#10D95B"/><circle fill="none" stroke="#10D95B"/><path d="M7.6 12.4l3 3 5.8-6.3" fill="none" stroke="#08080B" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1 2"/>';
  r.svg.innerHTML=`<g>${a}</g>`.repeat(n)+'<path d="M29 0h12M35 -6v12" fill="none" stroke="#9B9AA6" stroke-width="2" stroke-linecap="round"/>';r.n=n;r.gs=[...r.svg.querySelectorAll('g')].map(g=>[g,...g.children]);r.plus=r.svg.lastElementChild}
/* Ringens bitar i listans ordning: den översta biten hör till den översta checken (höger före vänster på samma höjd), så att bitarna aldrig korsar varandra. Ger bitens mitt i grader från kl 12 */
const tkMid={};
function tkSlots(n){return tkMid[n]||(tkMid[n]=[...Array(n).keys()].map(k=>(k+.5)*360/n).sort((a,b)=>{const d=Math.cos(b*Math.PI/180)-Math.cos(a*Math.PI/180);return Math.abs(d)<1e-6?a-b:d}))}
function tkPaint(r){
  const p=r.p.x,n=r.s.length,cnt=Math.max(1,n),H0=r.H0,h=tkH(r),R0=H0/2,seg=360/cnt,gap=n?Math.min(7.5,seg*.2):0,mids=tkSlots(cnt);
  if(r.n!==n+r.dead.length+(n?0:1))tkArcs(r);
  r.g.style.height=tkN(h)+'px';if(window.sqPath&&document.documentElement.classList.contains('sq'))r.g.style.clipPath=`path("${sqPath(r.w,h,28)}")`;
  r.svg.setAttribute('height',Math.ceil(h));
  const shut=p<=0&&!r.p.t;r.list.style.visibility=shut?'hidden':'';r.b.style.display=r.p.t?'none':'';
  const wait=j=>cnt>1?.17*(cnt-1-j)/(cnt-1):0;/* den understa biten går först */
  /* Två tydliga steg: biten glider ner till sin check (q), sedan ritar den klart sin egen cirkel (full) och fylls (fo) */
  const arc=(els,j,y,f,op,at)=>{const [g,c1,c2,c3,ck]=els,w0=wait(j),q=at?1:tkS((p-w0-.06)/.5),full=at?1:tkS((p-w0-.43)/.4),sw=tkM(tkM(seg-gap,Math.max(seg-gap,130),tkS(q*1.25-.1)),360,full)/* korta bitar växer redan på vägen, så att de syns */,cy=tkN(tkM(R0,y,q)),rad=tkN(tkM(18,10,q)),w=2,rot=`rotate(${tkN(mids[j]-90-sw/2)} 35 ${cy})`,fo=tkN(f*tkS((full-.55)/.45)),k=rad/10.5;
    g.setAttribute('opacity',tkN(op));
    [c1,c3].forEach(c=>{c.setAttribute('cx',35);c.setAttribute('cy',cy);c.setAttribute('r',rad);c.setAttribute('stroke-width',w);const L=2*Math.PI*rad;c.setAttribute('stroke-dasharray',sw>=359.9?'none':`${tkN(L*sw/360)} ${tkN(L)}`);c.setAttribute('transform',rot)});
    c1.setAttribute('opacity',tkN(1-f));c3.setAttribute('opacity',tkN(f));
    c2.setAttribute('cx',35);c2.setAttribute('cy',cy);c2.setAttribute('r',tkN(rad*(.6+.4*f)+.6));c2.setAttribute('opacity',fo);
    ck.setAttribute('transform',`translate(${tkN(35-12*k)} ${tkN(cy-12*k)}) scale(${tkN(k)})`);ck.setAttribute('stroke-dashoffset',tkN(1-f));ck.setAttribute('opacity',fo)};
  const base=H0-6;
  r.s.forEach((q,j)=>{const L=tkS((p-wait(j)-.34)/.3),el=r.els[j];
    /* En check som kommer tillbaka syns först när raden under har gjort plats */
    const nx=j<n-1?r.s[j+1].y:r.add,gr=q.gr?tkS(((nx.x-q.y.x)/q.hh-.6)/.4):1;if(q.gr&&nx.x===nx.t)q.gr=0;
    arc(r.gs[j],j,base+q.y.x+q.hh/2,q.f.x,q.e.x*gr);
    if(el){el.style.opacity=tkN(L*gr*(1-.5*q.f.x));el.style.transform=L>=1&&q.y.x===q.y.t?'':`translate3d(0,${tkN(q.y.x-q.y.t-(1-L)*12)}px,0)`}});
  r.dead.forEach((q,j)=>arc(r.gs[n+j],0,base+q.y.x+q.hh/2,q.f.x,q.e.x*tkE(p),1));
  /* Efter en ny check: skrivfältet syns igen först när det glidit ner under den */
  const la=r.s[n-1],ga=r.ga&&la?tkS(((r.add.x-la.y.x)/la.hh-.6)/.4):1;if(r.ga&&r.add.x===r.add.t)r.ga=0;
  const aL=tkS((p-.5)/.35),ay=base+r.add.x+r.ah/2;
  if(!n)arc(r.gs[r.gs.length-1],0,ay,0,1-tkS((p-.6)/.3));
  const old=r.ga&&la&&!ga;/* pluset tonar över i den nya checkens cirkel innan det dyker upp på raden under */
  r.plus.setAttribute('transform',`translate(0 ${tkN(old?base+la.y.x+la.hh/2:ay-(1-aL)*(n?12:0))})`);r.plus.setAttribute('opacity',tkN(old?aL*(1-tkS(la.e.x*1.6)):n?aL*ga:tkS((p-.55)/.3)));
  r.ta.style.opacity=tkN(aL*ga);r.ta.style.transform=aL>=1&&r.add.x===r.add.t?'':`translate3d(0,${tkN(r.add.x-r.add.t-(1-aL)*12)}px,0)`;
  const tx=-44*tkS((p-.42)/.42);r.mid.style.transform=tx?`translate3d(${tkN(tx)}px,0,0)`:''}
/* Ritar alla rader och flyttar allt under dem. on = rörelsen pågår */
function tkDraw(on){const app=document.getElementById('app');if(!app)return;let off=0;
  const by=new Map();for(const id in TK){const r=TK[id];if(!r.h||!r.h.isConnected){if(!tkFit(id)){delete TK[id];continue}}by.set(r.sw,r)}
  for(const el of app.children){const r=by.get(el);
    const v=off?`0 ${tkN(off)}px`:'';if((el.tkv||'')!==v){el.style.translate=v;el.tkv=v}
    if(!r)continue;
    const h=tkH(r),end=r.H0+r.p.t*(r.l.t+4);r.H=on?Math.max(r.H||0,h,end):end;
    const hs=!on&&!r.p.t?'':tkN(r.H)+'px';if(r.h.style.height!==hs)r.h.style.height=hs;
    tkPaint(r);if(on)off+=h-r.H}}
function tkGo(){
  if(RM()){for(const id in TK)tkSprings(TK[id]).forEach(s=>{s.x=s.t;s.v=0});tkEnd();return}
  if(tkRaf)return;let last=performance.now();
  const loop=now=>{const dt=Math.min(.034,Math.max(.001,(now-last)/1000));last=now;let on=false;
    for(const id in TK)tkSprings(TK[id]).forEach(s=>{if(s.T){tkStepP(s,dt);if(s.x!==s.t)on=true;return}const d=s.x-s.t;if(!d&&!s.v)return;const q=(s.v+s.w*d)*dt,e=Math.exp(-s.w*dt);s.x=s.t+(d+q)*e;s.v=(s.v-s.w*q)*e;
      const eps=Math.abs(s.t)>1?.02:.0002;if(Math.abs(s.x-s.t)<eps&&Math.abs(s.v)<eps*20){s.x=s.t;s.v=0}else on=true});
    /* Raden är klar och har fällts ihop: nu flyger bubblan som vanligt */
    for(const id in TK){const r=TK[id];if(r.busy===2&&r.p.x<.03){r.busy=3;tkFly(id)}}
    if(tkRev){const r=TK[tkRev.id];if(!r||!r.p.t)tkRev=null;else{scrollTo(0,tkRev.y+tkRev.n*tkE(r.p.x));if(r.p.x===1)tkRev=null}}
    if(on){tkRaf=requestAnimationFrame(loop);tkDraw(true)}else{tkRaf=0;tkEnd()}};
  tkDraw(true);tkRaf=requestAnimationFrame(loop)}
function tkEnd(){for(const id in TK){const r=TK[id];r.dead=[];r.H=0}tkDraw(false);
  /* En rad utan checkar som stängts blir en vanlig rad igen (ser likadan ut, så inget syns) */
  for(const id in TK){const x=tkX(id);if(x&&!tkHas(x)){delete TK[id];render();break}}}
/* Efter varje omritning. Skrivfältet får tillbaka text och fokus */
function tkGrab(){const i=document.activeElement;return i&&i.classList&&i.classList.contains('tki')?{id:i.closest('.swipe').dataset.id,v:i.value}:null}
function tkSync(k){const ids=new Set([...document.querySelectorAll('#app .tkr')].map(e=>e.dataset.id));for(const id in TK)if(!ids.has(id))delete TK[id];
  if(!ids.size)return;ids.forEach(id=>tkFit(id));for(const el of document.getElementById('app').children)el.tkv='';tkDraw(!!tkRaf);
  if(k){const sw=tkSw(k.id),i=sw&&sw.querySelector('.tki');if(i&&ui.tkOpen===k.id){i.value=k.v;try{i.focus({preventScroll:true})}catch(e){}}}}
function tkToggle(id,open){const x=tkX(id);if(!x||(TK[id]&&TK[id].busy))return;
  if(open==null)open=ui.tkOpen!==id;const was=ui.tkOpen;if(!open&&was!==id)return;
  if(!open){const i=TK[id]&&TK[id].h.querySelector('.tki');if(i&&i===document.activeElement)i.blur();if(ui.tkOpen!==id)return}
  ui.tkOpen=open?id:null;
  if(open&&!TK[id]){ui.tkOpen=was;const keep=ui.tkOpen;ui.tkOpen=id;render();ui.tkOpen=id;TK[id].p.x=0;if(keep&&TK[keep])TK[keep].p.t=0}
  for(const k in TK)tkFit(k);vib(5);
  tkRev=null;if(open){const r=TK[id],b=r.sw.getBoundingClientRect(),need=Math.min(b.top+r.H0+r.l.t+4+24-innerHeight,b.top-110);if(need>4){quiet(1200);tkRev={id,y:scrollY,n:need};if(RM()){tkGo();scrollBy(0,need);return}}}
  tkGo()}
['touchstart','wheel'].forEach(e=>document.addEventListener(e,()=>{tkRev=null},{passive:true}));
/* Från hållmenyn. Fokus sätts i samma tryck, annars visar iOS inget tangentbord */
function tkAdd(id){if(ui.tkOpen!==id)tkToggle(id,true);const r=TK[id],i=r&&r.h.querySelector('.tki');if(i)i.focus({preventScroll:true})}
function tkCommit(i){const id=i.closest('.swipe').dataset.id,x=tkX(id),v=i.value.trim();if(!x||!v)return false;
  i.value='';x.st=x.st||[];x.st.push({t:v,d:0});save();i.closest('.tka').insertAdjacentHTML('beforebegin',tkStep({t:v}));
  tkFit(id);const q=TK[id].s[x.st.length-1];q.e.x=0;q.e.t=1;TK[id].ga=1;tkGo();return true}
function tkTick(id,k){const x=tkX(id),r=TK[id];if(!x||!r||r.busy||!x.st[k])return;const was=x.st.map(s=>s.d?1:0),s=x.st[k];
  s.d=s.d?0:1;r.els[k].setAttribute('aria-pressed',!!s.d);r.s[k].f.t=s.d;vib(6);
  if(x.st.every(s=>s.d)){tkFinish(id,was,300);return}save();tkGo()}
/* Hela raden klar. Datan sparas direkt, sen samlas ringen och bubblan flyger */
function tkFinish(id,was,wait){const x=tkX(id),r=TK[id],t=today();if(!x||!r||r.busy)return;const n=(x.st||[]).length;
  r.busy=1;if(r.h.contains(document.activeElement))document.activeElement.blur();
  if(n){x.st.forEach(s=>{s.d=1});x.sb=was||[]}else delete x.st;
  S.doneLog[id]=t;S.doneAt=S.doneAt||{};S.doneAt[id]=new Date().toISOString();{const k=S.rem.indexOf(x);if(k>-1)S.rem.push(...S.rem.splice(k,1))}save();vib(10);
  if(RM()){if(ui.tkOpen===id)ui.tkOpen=null;delete TK[id];ui.popDot=true;render();return}
  let m=0;r.s.forEach(q=>{if(!q.f.t){setTimeout(()=>{q.f.t=1;tkGo()},55*m++)}});
  setTimeout(()=>{if(TK[id]!==r)return;if(ui.tkOpen===id)ui.tkOpen=null;r.p.t=0;r.busy=2;if(r.p.x<.03){r.busy=3;tkFly(id)}else tkGo()},wait!=null?wait:n?180+55*m:0)}
function tkFly(id){const sw=tkSw(id),x=tkX(id);if(!sw||!x||!sw.querySelector('.tkr'))return;
  const r=TK[id],b=sw.getBoundingClientRect(),from={left:b.left,top:b.top,width:b.width,height:r.H0};
  delete TK[id];ui.popDot=true;ui.arriving=id;flipRender();flyBubble(from,id,x.t)}
function tkDel(id,k){const x=tkX(id),r=TK[id];if(!x||!r||!x.st[k])return;const s=x.st[k],el=r.els[k],q=r.s[k];
  x.st.splice(k,1);if(!x.st.length)delete x.st;q.e.t=0;q.e.w=45;r.dead.push(q);const g=ghost(el);if(RM())g.remove();else g.animate([{opacity:+el.style.opacity||1},{opacity:0}],{duration:160,fill:'forwards'}).onfinish=()=>g.remove();
  save();tkFit(id);tkGo();
  showUndo($t('Step deleted'),()=>{const y=tkX(id);if(!y)return;y.st=y.st||[];y.st.splice(Math.min(k,y.st.length),0,s);if(S.doneLog[id])s.d=1;save();render();
    const r=TK[id],i=y.st.indexOf(s),q=r&&r.s[i];if(!q)return;if(!RM()&&r.p.t)q.gr=1;tkGo()});
  if(x.st&&x.st.every(s=>s.d))tkFinish(id,x.st.map((s,i)=>i<x.st.length-1?1:0),420)}
document.addEventListener('keydown',e=>{const i=e.target;if(!i.classList||!i.classList.contains('tki'))return;
  if(e.key==='Enter'&&!e.isComposing){e.preventDefault();if(!tkCommit(i))i.blur()}else if(e.key==='Escape'){i.value='';i.blur()}});
document.addEventListener('focusout',e=>{const i=e.target;if(!i.classList||!i.classList.contains('tki')||!i.isConnected)return;tkCommit(i);
  const id=i.closest('.swipe').dataset.id;setTimeout(()=>{const x=tkX(id);if(x&&!(x.st&&x.st.length)&&ui.tkOpen===id&&!(document.activeElement&&document.activeElement.classList.contains('tki')))tkToggle(id,false)},0)});
/* Håll in en check: ändra eller ta bort */
document.addEventListener('pointerdown',e=>{const b=e.target.closest&&e.target.closest('#app .tks');if(!b||e.button>0||wrP||WR&&WR.row.contains(b))return;
  const l=tkLp={b,x:e.clientX,y:e.clientY,ring:holdRing(b,350,-2)};
  l.t=setTimeout(()=>{if(tkLp!==l||openSw)return;l.on=true;l.ring.done();vib(10);noClick=Date.now();const id=b.closest('.swipe').dataset.id,k=[...b.parentNode.querySelectorAll('.tks')].indexOf(b);
    dMenu(b,[['edit',$t('Edit'),'pencil'],['del',$t('Delete'),'trash',1]],a=>a==='edit'?wrStep(id,k):tkDel(id,k));
    /* Cirkeln följer med upp, på samma plats som i raden */
    const r=TK[id],c=document.querySelector('.cm-card.drow>.tks'),g=r&&r.gs[k];if(c&&g){const y=tkN(r.H0-6+r.s[k].y.x+r.s[k].hh/2),v=r.svg.cloneNode(false);v.setAttribute('height',r.s[k].hh);v.setAttribute('viewBox',`0 ${y-r.s[k].hh/2} 70 ${r.s[k].hh}`);v.append(g[0].cloneNode(true));c.prepend(v)}},350)});
document.addEventListener('pointermove',e=>{const l=tkLp;if(l&&!l.on&&Math.hypot(e.clientX-l.x,e.clientY-l.y)>8){clearTimeout(l.t);l.ring.cancel();tkLp=null}});
['pointerup','pointercancel'].forEach(n=>document.addEventListener(n,()=>{const l=tkLp;tkLp=null;if(!l)return;clearTimeout(l.t);if(l.on)noClick=Date.now();else l.ring.cancel()}));
let tkRz=0;addEventListener('resize',()=>{clearTimeout(tkRz);tkRz=setTimeout(()=>{if(Object.keys(TK).length&&!tkRaf)tkSync(null)},120)});
