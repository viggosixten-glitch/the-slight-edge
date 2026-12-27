/* ---------- Cashflow ---------- */
const CF_PH=[['hyra',30],['ica',25],['spara',25],['sats',1],['icloud',15],['fortum',28],['ellevio',28],['sl',1],['svea',27],['capcut',10],['claude',5],['shopify',1]];
/* Datamigreringen ligger i MIG (v3.12). Här bara stegen för omsättningsmålen */
function cfMig(){goalsApply()}
const dimOf=(y,m)=>new Date(y,m,0).getDate();
const sgn=n=>(n>0?'+':'')+kr(n);
/* Minus som eget tecken (v3.10: vitt som beloppet, inte rött) */
const sgnH=n=>n<0?'<i class="neg">−</i>'+kr(-n):sgn(n);
const capF=s=>s[0].toUpperCase()+s.slice(1);
const CF_P={p:$t('Payday'),w:$t('Week'),m:$t('Month'),q:$t('3 mo')};
function cfRange(p,off){
  const t=today(),ty=+t.slice(0,4);
  if(p==='p'){const r=payRange(off);return{from:r.from,to:r.to,lbl:dlabel(r.from)+' – '+dlabel(r.to),sub:$t('Payday to payday'),net:$t('until payday')}}
  if(p==='w'){const s=addDays(wkStart(t),off*7),e=addDays(s,6);return{from:s,to:e,lbl:$t('Week {0}',weekNo(s)),sub:dlabel(s)+' – '+dlabel(e),net:$t('week {0}',weekNo(s))}}
  const n=p==='q'?3:1;let m=+t.slice(5,7)-1+off*n,y=ty+Math.floor(m/12);m=((m%12)+12)%12;
  let m2=m+n-1,y2=y+Math.floor(m2/12);m2%=12;
  const from=y+'-'+pad(m+1)+'-01',to=y2+'-'+pad(m2+1)+'-'+pad(dimOf(y2,m2+1));
  if(p==='m')return{from,to,lbl:capF(MON[m])+(y!==ty?' '+y:''),sub:String(y),net:MON[m]+(y!==ty?' '+y:'')};
  return{from,to,lbl:capF(MON[m].slice(0,3))+' – '+MON[m2].slice(0,3),sub:y===y2?String(y):y+'–'+y2,net:MON[m].slice(0,3)+'–'+MON[m2].slice(0,3)}
}
function cfEvents(side,from,to){
  const ev=[],biz=side==='biz',key=biz?'bizFixed':'fixed';let mk=from.slice(0,7);const end=to.slice(0,7);
  while(mk<=end){const n=dimOf(+mk.slice(0,4),+mk.slice(5,7));
    (S[key]||[]).forEach((f,i)=>{const dd=Math.min(n,Math.max(1,Math.round(+f.d||1)));ev.push({d:mk+'-'+pad(dd),n:f.n,a:-(+f.a||0),k:'fix',i,dd:+f.d||1})});
    if(!biz){const h=(S.salaryHist||{})[mk],a=h!=null?+h:(S.salary?+S.salary.amount:0);if(a)ev.push({d:mk+'-'+pad(Math.min(n,PD())),n:$t('Salary'),a,k:'sal',est:h==null,mk})}
    mk=addDays(mk+'-01',32).slice(0,7)}
  if(biz)(S.invoices||[]).forEach(v=>ev.push({d:v.d,n:v.n,a:+v.a||0,k:'inv',id:v.id}));
  return ev.filter(e=>e.d>=from&&e.d<=to).sort((a,b)=>a.d<b.d?-1:a.d>b.d?1:b.a-a.a);
}
function cfSeries(ev,from,to){const n=diffDays(from,to)+1,v=new Array(n);let i=0,c=0,k=from;
  for(let j=0;j<n;j++){while(i<ev.length&&ev[i].d===k){c+=ev[i].a;i++}v[j]=c;k=addDays(k,1)}return v}
let cfUid=0;
/* Linjen: startar på 0, går upp vid inkomst och dippar vid varje dragning. Passerad del hel, kommande del dämpad. */
function cfChart(v,from,o){
  const n=v.length,sp=!!o.spark,W=o.W||300,H=o.H||90,L=o.L||0,R=o.R||0,T=o.T||(sp?4:14),B=o.B||(sp?4:26),col=o.col,id='cf'+(++cfUid);
  let lo=Math.min(0,...v),hi=Math.max(0,...v);if(hi-lo<1){hi+=1;lo-=1}const padY=(hi-lo)*.12;hi+=padY;lo-=lo<0?padY:0;
  const X=j=>L+((j+.5)/n)*(W-L-R),Y=y=>T+(1-(y-lo)/(hi-lo))*(H-T-B);
  const tw=Math.min(sp?3:6,(W-L-R)/n*.45);
  let d=`M${L} ${Y(0).toFixed(1)}`,prev=0;
  v.forEach((y,j)=>{if(y!==prev){const x=X(j);d+=`L${Math.max(L,x-tw).toFixed(1)} ${Y(prev).toFixed(1)}L${x.toFixed(1)} ${Y(y).toFixed(1)}`;prev=y}});
  d+=`L${W-R} ${Y(prev).toFixed(1)}`;
  const area=d+`L${W-R} ${Y(0).toFixed(1)}L${L} ${Y(0).toFixed(1)}Z`;
  const ti=diffDays(from,today()),tin=ti>=0&&ti<n,cx=ti<0?L-1:ti>=n?W:X(ti);
  const ns=sp?' vector-effect="non-scaling-stroke"':'',dr=o.draw?' pathLength="1" class="draw"':'';
  let s=`<svg viewBox="0 0 ${W} ${H}"${sp?' preserveAspectRatio="none"':''} aria-hidden="true">
    <defs><linearGradient id="${id}g" x1="0" x2="0" y1="0" y2="1"><stop offset="0" stop-color="${col}" stop-opacity=".22"/><stop offset="1" stop-color="${col}" stop-opacity="0"/></linearGradient>
    <clipPath id="${id}p"><rect x="-20" y="-20" width="${Math.max(0,cx+20).toFixed(1)}" height="${H+40}"/></clipPath>
    <clipPath id="${id}f"><rect x="${cx.toFixed(1)}" y="-20" width="${W+20}" height="${H+40}"/></clipPath></defs>
    ${o.stairs?stairBars(W,H,L,R,T,B,o.stairs,sp):''}
    <line x1="${L}" x2="${W-R}" y1="${Y(0).toFixed(1)}" y2="${Y(0).toFixed(1)}" stroke="#45454D" stroke-width="1" stroke-dasharray="3 5"${ns}/>
    <path d="${area}" fill="url(#${id}g)" clip-path="url(#${id}p)"${o.draw?' class="fadein"':''}/>
    <path d="${d}" fill="none" stroke="${col}" stroke-width="${sp?2.5:3}" stroke-linecap="round" stroke-linejoin="round" stroke-dasharray="${sp?'0 6':'0 8'}" opacity=".9" clip-path="url(#${id}f)"${ns}/>
    <path d="${d}" fill="none" stroke="${col}" stroke-width="${sp?2.5:3}" stroke-linecap="round" stroke-linejoin="round" clip-path="url(#${id}p)"${ns}${dr}/>`;
  if(!sp){
    if(tin)s+=`<line x1="${X(ti).toFixed(1)}" x2="${X(ti).toFixed(1)}" y1="${T-4}" y2="${H-B}" stroke="#F5F4F7" stroke-width="1" stroke-dasharray="2 4" opacity=".35"/>`;
    const ev=o.ev||[];const seen={};ev.forEach(e=>{const j=diffDays(from,e.d);if(seen[j]||j<0||j>=n)return;seen[j]=1;
      s+=`<circle cx="${X(j).toFixed(1)}" cy="${Y(v[j]).toFixed(1)}" r="3" fill="${col}" opacity="${j<=ti?1:.55}"/>`});
    if(tin)s+=`<circle cx="${X(ti).toFixed(1)}" cy="${Y(v[ti]).toFixed(1)}" r="6" fill="${col}" stroke="#1C1C22" stroke-width="3"${o.draw?' class="popin" style="animation-delay:.8s"':''}/>`;
    const tx=(x,txt,a,c)=>`<text x="${x.toFixed(1)}" y="${H-7}" fill="${c||'#A2A1AB'}" font-size="11" font-weight="700" font-family="inherit" text-anchor="${a||'middle'}">${txt}</text>`;
    if(o.p==='w'){['M','T','W','T','F','S','S'].forEach((c,j)=>s+=tx(X(j),c,'middle',j===ti?'#F5F4F7':''))}
    else if(o.p==='m'){[0,7,14,21,n-1].forEach(j=>{s+=tx(X(j),String(j+1))})}
    else if(o.p==='p'){[0,Math.round((n-1)/3),Math.round((n-1)*2/3),n-1].forEach(j=>{const k=addDays(from,j);s+=tx(X(j),+k.slice(8)+' '+MON[+k.slice(5,7)-1].slice(0,3))})}
    else{for(let j=0;j<n;j++){const k=addDays(from,j);if(k.slice(8)==='01')s+=tx(X(j),MON[+k.slice(5,7)-1].slice(0,3),'start',k.slice(0,7)===today().slice(0,7)?'#F5F4F7':'')}}
    const yl=(y,lab)=>`<text x="${W-R+8}" y="${(Y(y)+4).toFixed(1)}" fill="#A2A1AB" font-size="11" font-weight="700" font-family="inherit">${lab}</text>`;
    const mx=Math.max(...v),mn=Math.min(...v);s+=yl(0,'0');
    if(mx>0&&Y(0)-Y(mx)>16)s+=yl(mx,krK(mx));if(mn<0&&Y(mn)-Y(0)>16)s+=yl(mn,'−'+krK(-mn));
    s+=`<g class="cfcur" style="opacity:0;pointer-events:none"><line y1="${T-6}" y2="${H-B}" stroke="#F5F4F7" stroke-width="1.5"/><circle r="6.5" fill="#F5F4F7" stroke="#1C1C22" stroke-width="3"/></g>`;
    ui.cfS={v,from,n,X,Y,W};
  }
  return s+'</svg>';
}
/* Lönedag till lönedag: perioden som pengarna ska räcka */
function payRange(off){const t=today(),pd=PD(),y=+t.slice(0,4),m=+t.slice(5,7),d=+t.slice(8);off=off||0;
  const at=(yy,mm)=>{yy+=Math.floor((mm-1)/12);mm=((mm-1)%12+12)%12+1;return yy+'-'+pad(mm)+'-'+pad(Math.min(pd,dimOf(yy,mm)))};
  const from=d>=Math.min(pd,dimOf(y,m))?at(y,m+off):at(y,m-1+off);const nxt=at(+from.slice(0,4),+from.slice(5,7)+1);
  return{from,to:addDays(nxt,-1),next:nxt}}
function costCard(){
  cfMig();
  const biz=ui.cost==='biz',c=biz?'var(--biz)':'var(--priv)',hex=biz?'#1A8FE3':'#10D95B';
  const t=today(),r=biz?cfRange('m',0):payRange(),ev=cfEvents(ui.cost,r.from,r.to),v=cfSeries(ev,r.from,r.to),net=v[v.length-1],nx=ev.find(e=>e.d>=t),dl=biz?0:diffDays(t,r.next);
  const seg=`<div class="seg2 cfseg" role="tablist"><button data-act="side" data-s="priv" class="${biz?'':'on'}" role="tab" aria-selected="${!biz}">${$t('Private')}</button><button data-act="side" data-s="biz" class="${biz?'on':''}" role="tab" aria-selected="${biz}">${$t('Business')}</button></div>`;
  const full=`<div class="full ${ui.anim||''}" data-act="cfopen" role="button" tabindex="0" aria-label="${$t(biz?'Open cash flow, business':'Open cash flow, private')}">
    <div class="top"><div><div class="st">${biz?$t('Net {0}',MON[+t.slice(5,7)-1]):$t(dl===1?'Left until payday · {0} day':'Left until payday · {0} days',dl)}</div></div></div>
    <div class="sum" data-roll="cf${ui.cost}" data-v="${sgn(net)}" style="color:var(--tx)">${sgnH(net)}</div>
    <div class="cfnx">${nx?`${nx.d===t?$t('Today'):dlabel(nx.d)}: <b>${esc(nx.n)} ${nx.a>0?'+':''}${kr(nx.a)}</b>`:biz?$t('Nothing more this month'):$t('Nothing more until payday')}</div>
    <div class="cfspark">${cfChart(v,r.from,{spark:true,col:hex,stairs:biz?t.slice(0,7):null})}</div>
  </div>`;
  ui.anim='';
  return `<section class="cost cfw glow" id="cost" style="${biz?PAL.violet:PAL.aqua};--gh:150px;--ga:.92;--sc:${c}"><div class="h2 cfhd">${$t('Finances')}</div>${seg}${full}</section>`;
}

/* Helskärm */
const CF_BIG={L:18,R:54,T:14,B:26};
/* Linjen i widgeten och linjen i helskärm är samma objekt: den sträcks ut till sin nya plats och krymper tillbaka vid stängning */
function cfMorph(o,back){
  const cf=ui.cf,w=document.getElementById('cost'),sp=w&&w.querySelector('.cfspark svg'),big=o&&o.querySelector('#cfch svg');
  if(!cf||!sp||!big||RM()||!document.body.animate||cf.p!==(ui.cost==='biz'?'m':'p')||cf.off!==0||cf.side!==ui.cost)return false;
  const vb=big.viewBox.baseVal,sv=sp.viewBox.baseVal,b=big.getBoundingClientRect(),a=sp.getBoundingClientRect();
  if(!vb||!sv||!b.width||!a.width||b.bottom<0||b.top>innerHeight||a.bottom<0||a.top>innerHeight)return false;
  const k=b.width/vb.width,dh=(vb.height-CF_BIG.T-CF_BIG.B)*k,hh=dh*sv.height/(sv.height-8);
  const tgt={left:b.left+CF_BIG.L*k,top:b.top+CF_BIG.T*k-4*hh/sv.height,width:(vb.width-CF_BIG.L-CF_BIG.R)*k,height:hh};
  const src={left:a.left,top:a.top,width:a.width,height:a.height};
  const px=r=>({left:r.left+'px',top:r.top+'px',width:r.width+'px',height:r.height+'px'});
  const cl=document.createElement('div');cl.className='cfmorph';
  /* Egna id:n i kopian – annars pekar klippningen på originalet, som är dolt under flygningen */
  const nid='cfm'+(++cfUid);cl.innerHTML=sp.outerHTML.replace(/\b(cf\d+)(?=[gpf]\b)/g,nid);
  Object.assign(cl.style,px(back?tgt:src));document.body.appendChild(cl);
  sp.style.visibility='hidden';big.style.opacity='0';
  const dur=back?380:520;
  cl.animate([px(back?tgt:src),px(back?src:tgt)],{duration:dur,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'}).onfinish=()=>{
    if(back){sp.style.visibility='';cl.remove();return}
    big.style.opacity='';big.animate([{opacity:0},{opacity:1}],{duration:160,easing:'ease-out'});
    cl.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).onfinish=()=>cl.remove();
    sp.style.visibility=''};
  return true;
}
function cfOpen(){
  if(document.getElementById('cfv'))return;
  /* Öppnar alltid på månaden – samma vy som widgeten visar, så att linjen kan bli densamma */
  ui.cf={p:ui.cost==='biz'?'m':'p',off:0,side:ui.cost,draw:RM()||!document.querySelector('#cost .cfspark svg')};
  const o=document.createElement('div');o.className='cfv';o.id='cfv';o.setAttribute('role','dialog');o.setAttribute('aria-modal','true');o.setAttribute('aria-label','Cash flow');
  document.body.appendChild(o);document.body.style.overflow='hidden';
  cfRender();cfBind(o);
  const bk=o.querySelector('.gback');if(bk)bk.focus({preventScroll:true});
  if(RM()){o.animate([{opacity:0},{opacity:1}],{duration:200});return}
  const w=document.getElementById('cost');if(!w)return;const r=w.getBoundingClientRect();
  if(!cfMorph(o,false)){const big=o.querySelector('#cfch svg');ui.cf.draw=true;if(big){const s2=o.scrollTop;cfRender();o.scrollTop=s2}}
  const from=`inset(${r.top.toFixed(0)}px ${(innerWidth-r.right).toFixed(0)}px ${(innerHeight-r.bottom).toFixed(0)}px ${r.left.toFixed(0)}px round 42px)`;
  o.animate([{clipPath:from},{clipPath:'inset(0px 0px 0px 0px round 0px)'}],{duration:520,easing:'cubic-bezier(.32,.72,0,1)'});
  const inn=o.querySelector('.cfin');inn.animate([{opacity:0,transform:'translateY(12px) scale(.97)'},{opacity:1,transform:'none'}],{duration:440,delay:60,easing:'cubic-bezier(.23,1,.32,1)',fill:'backwards'});
}
function cfClose(){
  const o=document.getElementById('cfv');if(!o||o.dataset.closing)return;o.dataset.closing='1';
  const side=ui.cf&&ui.cf.side;
  const fin=()=>{o.remove();document.body.style.overflow='';ui.cf=null;ui.cfS=null;
    if(side&&side!==ui.cost){ui.cost=side;const el=document.getElementById('cost');if(el)el.outerHTML=costCard()}
    const el=document.getElementById('cost');if(el){const f=el.querySelector('.full');if(f)try{f.focus({preventScroll:true})}catch(e){}}};
  const w=document.getElementById('cost');
  if(RM()||!w){o.animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'}).onfinish=fin;return}
  const r=w.getBoundingClientRect();
  cfMorph(o,true);
  const to=`inset(${r.top.toFixed(0)}px ${(innerWidth-r.right).toFixed(0)}px ${(innerHeight-r.bottom).toFixed(0)}px ${r.left.toFixed(0)}px round 42px)`;
  o.querySelector('.cfin').animate([{opacity:1},{opacity:0,transform:'scale(.97)'}],{duration:200,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'});
  o.animate([{clipPath:'inset(0px 0px 0px 0px round 0px)'},{clipPath:to}],{duration:380,easing:'cubic-bezier(.32,.72,0,1)',fill:'forwards'}).onfinish=fin;
}
function cfRow(e,t){
  const dt=parseKey(e.d),past=e.d<t,isT=e.d===t;
  const sub=e.k==='fix'?$t('Fixed · the {0} every month',ordn(e.dd)):e.k==='sal'?(e.est?$t('Forecast, latest salary'):$t('Take-home')):$t('Invoice');
  const act=e.k==='inv'?`data-c="inv" data-id="${e.id}"`:e.k==='fix'?'data-c="fix"':(e.mk<=t.slice(0,7)?`data-c="sal" data-m="${e.mk}"`:'data-c="salx"');
  return `<button class="cfr${past?' past':''}${isT?' today':''}" ${act}><span class="cfd"><b>${dt.getDate()}</b><small>${MON[dt.getMonth()].slice(0,3)}</small></span>
    <span class="cfm"><b>${esc(e.n)}</b><small>${sub}</small></span><span class="cfa" style="color:${e.a>0?(e.k==='inv'?'var(--biz)':'var(--priv)'):'var(--tx)'}">${e.a>0?'+':'−'}${kr(Math.abs(e.a))}</span></button>`;
}
function cfRender(){
  const o=document.getElementById('cfv');if(!o||!ui.cf)return;
  const st=o.scrollTop,cf=ui.cf,biz=cf.side==='biz',t=today(),col=biz?'#1A8FE3':'#10D95B';
  const r=cfRange(cf.p,cf.off),ev=cfEvents(cf.side,r.from,r.to),v=cfSeries(ev,r.from,r.to),net=v[v.length-1];
  const inn=ev.filter(e=>e.a>0).reduce((s,e)=>s+e.a,0),out=-ev.filter(e=>e.a<0).reduce((s,e)=>s+e.a,0);
  const left=-ev.filter(e=>e.a<0&&e.d>=t).reduce((s,e)=>s+e.a,0),fixM=sumOf(S[biz?'bizFixed':'fixed']);
  const up=ev.filter(e=>e.d>=t),done=ev.filter(e=>e.d<t).reverse(),est=ev.some(e=>e.est);
  cf.netLbl=cf.p==='p'?$t('Left until payday'):$t('Net {0}',r.net);cf.net=net;
  o.classList.toggle('biz',biz);o.classList.toggle('priv',!biz);
  o.innerHTML=`<div class="cfin">
    <div class="gvh"><div><h2>Cash flow</h2><small>${biz?$t('Business account'):$t('Personal finances')}</small></div><button class="gback" data-c="close">${CHEV}${$t('Back')}</button></div>
    <div class="seg2 cfsd" role="tablist"><button data-c="side" data-s="priv" class="${biz?'':'on'}" role="tab" aria-selected="${!biz}">${$t('Private')}</button><button data-c="side" data-s="biz" class="${biz?'on':''}" role="tab" aria-selected="${biz}">${$t('Business')}</button></div>
    <section class="cfc">
      <div class="cfhd"><div class="cfl" id="cfl">${cf.netLbl}</div><div class="cfbig" id="cfbig">${sgnH(net)}</div></div>
      <div class="cfch" id="cfch"></div>
      <div class="cfnav"><button data-c="prev" aria-label="${$t('Previous period')}">${CHEV}</button><div class="cfp"><b>${r.lbl}</b><small>${r.sub}</small></div><button data-c="next" aria-label="${$t('Next period')}" style="transform:scaleX(-1)">${CHEV}</button></div>
      <div class="seg2" role="tablist">${(biz?['w','m','q']:['p','w','m','q']).map(p=>`<button data-c="per" data-p="${p}" class="${cf.p===p?'on':''}" role="tab" aria-selected="${cf.p===p}">${CF_P[p]}</button>`).join('')}</div>
    </section>
    ${biz?stairCard():''}
    <div class="cfg">
      ${biz?`<button class="cfs wide" data-c="rev"><span style="color:var(--biz)">${$t('Revenue {0}',monthName(t.slice(0,7)))}</span><b>${kr(revOf(t.slice(0,7)))}</b><small>${$t('Tap to add')}</small></button>`
        :`<button class="cfs wide" data-c="salnow"><span style="color:var(--priv)">${$t('Latest salary')}</span><b>${S.salary?kr(S.salary.amount):$t('Add')}</b><small>${S.salary?$t('Take-home, {0}',monthName(S.salary.month)):$t('Take-home')}</small></button>`}
      <div class="cfs"><span>${$t('Income')}</span><b style="color:${biz?'var(--biz)':'var(--priv)'}">${inn?'+':''}${kr(inn)}</b><small>${biz?$t('Invoices'):est?$t('Salary as forecast'):$t('Take-home')}</small></div>
      <div class="cfs"><span>${$t('Costs')}</span><b>${out?'−':''}${kr(out)}</b><small>${$t('Fixed, whole period')}</small></div>
      <div class="cfs"><span>${$t('Still to be paid')}</span><b>${kr(left)}</b><small>${r.to<t?$t('Period is over'):$t('From today')}</small></div>
      <div class="cfs"><span>${$t('Fixed per month')}</span><b>${kr(fixM)}</b><small>${(S[biz?'bizFixed':'fixed']||[]).length} ${$t('items')}</small></div>
    </div>
    <div class="cfh"><h3>${$t('Upcoming')}</h3><small>${up.length?up.length:''}</small></div>
    ${up.length?up.map(e=>cfRow(e,t)).join(''):`<div class="cfe">${r.to<t?$t('This period has passed.'):$t('Nothing left this period.')}</div>`}
    ${done.length?`<div class="cfh"><h3>${$t('Earlier')}</h3><small>${done.length}</small></div>${done.map(e=>cfRow(e,t)).join('')}`:''}
    <div class="cfact">${biz?`<button class="btn" data-c="addinv">${$t('New invoice')}</button>`:''}<button class="btn" data-c="fix">${$t('Fixed costs')}</button></div>
  </div>`;
  const ch=o.querySelector('#cfch'),W=Math.max(240,Math.round(ch.clientWidth)),H=Math.round(clampV(innerHeight*.34,200,340));
  ch.innerHTML=cfChart(v,r.from,{W,H,...CF_BIG,col,ev,p:cf.p,draw:cf.draw,stairs:biz?stairMonth(r.from,r.to):null});
  if(biz)stairHop();
  cf.draw=false;o.scrollTop=st;
}
function cfShow(j){
  const s=ui.cfS,o=document.getElementById('cfv');if(!s||!o)return;const g=o.querySelector('.cfcur'),big=o.querySelector('#cfbig'),l=o.querySelector('#cfl');if(!g)return;
  if(j==null){g.style.opacity='0';big.innerHTML=sgnH(ui.cf.net);l.textContent=ui.cf.netLbl;return}
  const x=s.X(j),y=s.Y(s.v[j]);g.style.opacity='1';
  g.querySelector('line').setAttribute('x1',x);g.querySelector('line').setAttribute('x2',x);
  const c=g.querySelector('circle');c.setAttribute('cx',x);c.setAttribute('cy',y);
  const k=addDays(s.from,j),d=parseKey(k);
  l.textContent=(k===today()?$t('Today')+', ':'')+DOW[d.getDay()]+' '+d.getDate()+' '+MON[d.getMonth()];
  big.innerHTML=sgnH(s.v[j]);
}
function cfBind(o){
  o.addEventListener('click',e=>{const b=e.target.closest('[data-c]');if(!b)return;const c=b.dataset.c,cf=ui.cf;anchorEl=b;
    if(c==='close')cfClose();
    else if(c==='side'){if(cf.side===b.dataset.s)return;if(b.dataset.s==='biz'&&S.biz===null){bizAsk(()=>{cf.side='biz';if(cf.p==='p'){cf.p='m';cf.off=0}cf.draw=true;cfRender()});return}const to=b.dataset.s,go=()=>{cf.side=to;if(cf.side==='biz'&&cf.p==='p'){cf.p='m';cf.off=0}cf.draw=true;cfRender()};go.seg=()=>document.querySelector('#cfv .cfsd');segSlide(b.closest('.seg2'),to,go)}
    else if(c==='per'){if(cf.p===b.dataset.p)return;cf.p=ui.cfp=b.dataset.p;cf.off=0;cf.draw=true;cfRender()}
    else if(c==='prev'||c==='next'){cf.off+=c==='prev'?-1:1;cf.draw=true;cfRender();
      const nv=o.querySelector('.cfp');if(nv&&!RM())nv.animate([{opacity:0,transform:`translateX(${c==='prev'?-14:14}px)`},{opacity:1,transform:'none'}],{duration:260,easing:'cubic-bezier(.23,1,.32,1)'})}
    else if(c==='fix')costSheet(cf.side);
    else if(c==='addinv')invSheet(null);
    else if(c==='rev')revenueSheet();
    else if(c==='salnow')salarySheet(null,false);
    else if(c==='inv')invSheet(b.dataset.id);
    else if(c==='sal')salarySheet(b.dataset.m,false);
    else if(c==='salx')toast($t('Your salary is added when it arrives, on the {0}',ordn(PD())));
  });
  let on=null;
  const at=e=>{const s=ui.cfS,ch=o.querySelector('#cfch');if(!s||!ch)return;const r=ch.getBoundingClientRect(),x=(e.clientX-r.left)*(s.W/r.width);
    let j=0,best=1e9;for(let i=0;i<s.n;i++){const dd=Math.abs(s.X(i)-x);if(dd<best){best=dd;j=i}}if(on!==j){on=j;cfShow(j)}};
  o.addEventListener('pointerdown',e=>{if(!e.target.closest('#cfch'))return;on=-1;at(e)});
  o.addEventListener('pointermove',e=>{if(on===null)return;at(e)});
  const end=()=>{if(on===null)return;on=null;cfShow(null)};
  o.addEventListener('pointerup',end);o.addEventListener('pointercancel',end);o.addEventListener('pointerleave',end);
}
function invSheet(id){
  const v=id?(S.invoices||[]).find(x=>x.id===id):null;
  sheet(`<h3>${v?$t('Invoice'):$t('New invoice')}</h3><p>${$t('The day the money lands in the business account.')}</p>
    <div class="fld"><span>${$t('Client or name')}</span><input id="ivn" value="${v?esc(v.n):''}" placeholder="${$t('e.g. Acme Inc')}" autocomplete="off" enterkeyhint="next"></div>
    <div class="fld"><span>${$t('Amount')}</span><input id="iva" inputmode="numeric" value="${v?v.a:''}" placeholder="${CS()}" enterkeyhint="next"></div>
    <div class="fld"><span>${$t('Date')}</span><input id="ivd" type="date" value="${v?v.d:today()}"></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--biz)">${v?$t('Save'):$t('Add')}</button></div>
    ${v?'<button class="danger" data-x="del">'+$t('Delete invoice')+'</button>':''}`,
  o=>{
    const a=o.querySelector('#iva');
    o.querySelector('[data-x=no]').onclick=()=>o.remove();
    o.querySelector('[data-x=ok]').onclick=()=>{const n=o.querySelector('#ivn').value.trim()||$t('Invoice'),am=num(a.value),d=o.querySelector('#ivd').value;
      if(!am||!/^\d{4}-\d\d-\d\d$/.test(d)){toast(!am?$t('Enter an amount'):$t('Pick a date'));return}
      S.invoices=S.invoices||[];
      if(v)Object.assign(v,{n,a:am,d});else S.invoices.push({id:newId(),n,a:am,d});
      save();o.remove();if(ui.cf)ui.cf.draw=true;render();toast(v?$t('Invoice updated'):$t('Invoice added'))};
    if(v)o.querySelector('[data-x=del]').onclick=()=>{const i=S.invoices.indexOf(v);S.invoices.splice(i,1);save();o.remove();render();
      showUndo($t('Invoice deleted'),()=>{S.invoices.splice(Math.min(i,S.invoices.length),0,v);save();render()})};
    if(!v)o.querySelector('#ivn').focus();
  });
}
function costSheet(side){
  const biz=(side||ui.cost)==='biz',key=biz?'bizFixed':'fixed',color=biz?'var(--biz)':'var(--priv)';
  let rows=S[key].length?S[key].map(f=>({...f})):[{n:'',a:'',d:''}];
  const draw=o=>{o.querySelector('#fl').innerHTML=rows.map((f,i)=>`<div class="fx fx3"><input data-fn="${i}" value="${esc(f.n)}" placeholder="${biz?$t('e.g. Shopify'):$t('e.g. Rent')}" aria-label="${$t('Name')}"><input data-fa="${i}" inputmode="numeric" value="${f.a}" placeholder="${CS()}" aria-label="${$t('Amount')}"><input data-fd="${i}" inputmode="numeric" value="${f.d||''}" placeholder="${$t('Day')}" aria-label="${$t('Day of month')}"><button data-rm="${i}" aria-label="${$t('Remove row')}">${ico('x',18)}</button></div>`).join('')};
  sheet(`<h3>${$t(biz?'Fixed costs, business':'Fixed costs, private')}</h3><p>${$t('Name, amount and the day of the month it is paid. If a month is shorter, the last day counts.')}</p>
    <div id="fl" class="fld"></div>
    <div class="acts"><button class="btn" data-x="add">${$t('Add row')}</button></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:${color}">${$t('Save costs')}</button></div>`,
  o=>{
    draw(o);
    o.addEventListener('input',e=>{const el=e.target;if(el.dataset.fn!==undefined)rows[+el.dataset.fn].n=el.value;if(el.dataset.fa!==undefined)rows[+el.dataset.fa].a=el.value;if(el.dataset.fd!==undefined)rows[+el.dataset.fd].d=el.value});
    o.addEventListener('click',e=>{const r=e.target.closest('[data-rm]');if(r){rows.splice(+r.dataset.rm,1);draw(o)}});
    o.querySelector('[data-x=add]').onclick=()=>{rows.push({n:'',a:'',d:''});draw(o)};
    o.querySelector('[data-x=no]').onclick=()=>o.remove();
    o.querySelector('[data-x=ok]').onclick=()=>{S[key]=rows.filter(r=>String(r.n).trim()&&num(r.a)).map(r=>({n:String(r.n).trim(),a:num(r.a),d:Math.min(31,Math.max(1,Math.round(num(r.d))||1))}));save();o.remove();if(ui.cf)ui.cf.draw=true;render()};
  });
}
document.addEventListener('keydown',e=>{if((e.key==='Enter'||e.key===' ')&&e.target.matches&&e.target.matches('[data-act=cfopen]')){e.preventDefault();cfOpen();return}if(e.key==='Escape'&&!document.querySelector('.bso')&&document.getElementById('cfv'))cfClose()});

