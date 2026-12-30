/* ---------- Skriv direkt i ekonomin (v3.29) ----------
   Raderna i Cash flow ändras där de står: dagen i rutan till vänster, namnet och beloppet. En ny rad växer ur sin knapp.
   Intäkter och målsteg är listor som fälls ut i sitt kort, med en tom rad sist. */
const wrAmt=()=>{const c=curOf();return c[1]?c[0]+'<span class="wra"></span>':'<span class="wra"></span>\u00a0'+c[0]};
/* Ritar om och låter raderna glida till sina nya platser */
function cfFlip(fn){const map=()=>{const m=new Map(),n={};document.querySelectorAll('#cfv .cfin>*').forEach(e=>{let k=e.dataset.k;if(!k){const b='.'+e.classList[0];n[b]=(n[b]||0)+1;k=b+n[b]}m.set(k,e)});return m};
  const a=new Map();if(!RM())map().forEach((e,k)=>a.set(k,e.getBoundingClientRect().top));fn();if(RM())return;
  let j=0;map().forEach((e,k)=>{const y=a.get(k),t=e.getBoundingClientRect().top;if(y==null){if(e.classList.contains('cfr'))e.animate([{opacity:0},{opacity:1}],{duration:260});return}
    if(Math.abs(y-t)>.5)e.animate([{translate:`0 ${y-t}px`},{translate:'0 0'}],{duration:glideMs(y-t),delay:Math.min(j++,6)*30,easing:GLIDE,fill:'backwards'})})}
const cfSaved=()=>{if(ui.cf)ui.cf.draw=true;cfFlip(render)};
/* o: {row,btn,name,amt,day,date,ph,save(v),del,isNew,at} */
function cfWrite(b,o){const d=wrDiv(b),el=d.el,F=[],nm=el.querySelector('.cfm b'),am=el.querySelector('.cfa'),dy=el.querySelector('.cfd b'),sub=el.querySelector('.cfm small'),mo=el.querySelector('.cfd small'),o0=el.innerHTML;
  el.classList.remove('past');const sg=am.textContent.trim()[0];am.innerHTML=(sg==='+'?'+':'−')+wrAmt();
  let dt=o.date;const S1={};
  if(o.name!=null){S1.n=F.length;F.push({el:nm,v:o.name,ph:o.ph,one:1,max:60,lbl:$t('Name')})}
  S1.a=F.length;F.push({el:am.querySelector('.wra'),v:o.amt,num:1,ph:'0',lbl:$t('Amount')});
  if(o.day!=null){S1.d=F.length;F.push({el:dy,v:o.day,num:1,max:2,ph:'1',lbl:$t('Day of month'),on:v=>{const n=Math.min(o.dmax||31,Math.max(1,+v||1));if(sub&&o.sub)sub.textContent=o.sub(n)}})}
  if(o.del)el.insertAdjacentHTML('beforeend',`<button class="cfx" data-wr data-keep aria-label="${$t('Delete')}">${ico('x',18)}</button>`);
  if(dt){const i=document.createElement('input');i.type='date';i.className='wrd';i.value=dt;i.setAttribute('aria-label',$t('Date'));el.querySelector('.cfd').append(i);
    i.addEventListener('click',()=>{try{i.showPicker()}catch(e){}});i.addEventListener('input',()=>{if(!/^\d{4}-\d\d-\d\d$/.test(i.value))return;dt=i.value;const q=parseKey(dt);dy.textContent=q.getDate();mo.textContent=MON[q.getMonth()].slice(0,3)})}
  const w=wrOpen({row:el,k:o.k,at:o.at?S1[o.at]||0:0,keep:1,fields:F,save:v=>o.save({n:S1.n==null?null:v[S1.n],a:v[S1.a],d:S1.d==null?null:v[S1.d]?Math.min(o.dmax||31,Math.max(1,v[S1.d])):null,date:dt}),
    done:ok=>{if(!el.isConnected||w.gone)return;if(!ok&&o.isNew){o.shut();return}
      const fin=()=>{if(!el.isConnected)return;if(ok)cfSaved();else{el.classList.remove('wron');cfRender()}};if(!x||RM()||!ui.cf){fin();return}
      x.animate([{width:'34px',opacity:1},{width:0,opacity:0}],{duration:170,easing:'ease-out',fill:'forwards'}).onfinish=fin}});
  const x=el.querySelector('.cfx');if(x&&!RM())x.animate([{width:0,opacity:0},{width:'34px',opacity:1}],{duration:260,easing:WR_E});if(x)x.addEventListener('click',e=>{e.stopPropagation();w.gone=1;wrEnd(w,true);vib(8);
    if(RM()){el.remove();o.del();return}wrGrow(el,null,true,()=>{el.remove();o.del()})});
  return w}
/* En rad i listan. at = det man tryckte på */
function cfEdit(b,e){const c=b.dataset.c,at=e&&e.target.closest?(e.target.closest('.cfd')?'d':e.target.closest('.cfa')?'a':'n'):'n';
  if(c==='inv'){const v=(S.invoices||[]).find(x=>x.id===b.dataset.id);if(!v)return;
    cfWrite(b,{at,name:v.n,amt:v.a,date:v.d,ph:$t('e.g. Acme Inc'),save:r=>{Object.assign(v,{n:r.n||v.n,a:r.a||v.a,d:r.date});save()},
      del:()=>{const i=S.invoices.indexOf(v);S.invoices.splice(i,1);save();cfSaved();showUndo($t('Invoice deleted'),()=>{S.invoices.splice(Math.min(i,S.invoices.length),0,v);save();cfSaved()})}});return}
  if(c==='sal'){const mk=b.dataset.m;cfWrite(b,{at:at==='d'?'d':'a',amt:salOf(mk)||'',day:PD(),dmax:28,sub:n=>$t('Payday is the {0}',ordn(n)),save:r=>{if(!r.a)return false;salSave(mk,r.a,r.d)}});return}
  const biz=ui.cf.side==='biz',l=S[biz?'bizFixed':'fixed'],f=l[+b.dataset.i];if(!f)return;
  cfWrite(b,{at,name:f.n,amt:f.a,day:f.d||1,ph:biz?$t('e.g. Shopify'):$t('e.g. Rent'),sub:n=>$t('Fixed · the {0} every month',ordn(n)),save:r=>{Object.assign(f,{n:r.n||f.n,a:r.a||f.a,d:r.d||f.d||1});save()},
    del:()=>{const i=l.indexOf(f);l.splice(i,1);save();cfSaved();showUndo($t('Cost deleted'),()=>{l.splice(Math.min(i,l.length),0,f);save();cfSaved()})}})}
/* Ny faktura eller fast kostnad: raden växer ur knappen den kom från */
function cfNew(k){if(WR&&WR.k===k&&!WR.fields.some(f=>f.i.value.trim()&&f.i.maxLength!==2)){wrFoc(WR.fields[0].i);return}wrFlush();
  const act=document.querySelector('#cfv .cfact'),bt=act&&act.querySelector(`[data-c=add${k}]`);if(!bt)return;const inv=k==='inv',biz=ui.cf.side==='biz',t=today(),day=+t.slice(8),key=biz?'bizFixed':'fixed',from=bt.getBoundingClientRect(),a0=act.getBoundingClientRect();
  const row=wrHtml(cfRow(inv?{k:'inv',d:t,n:'',a:1,id:''}:{k:'fix',d:t,n:'',a:-1,dd:day,i:-1},t));row.classList.add('cfnew');act.before(row);vib(6);
  let el=row;cfWrite(row,{k,isNew:1,name:'',amt:'',day:inv?null:day,date:inv?t:null,ph:inv?$t('e.g. Acme Inc'):biz?$t('e.g. Shopify'):$t('e.g. Rent'),sub:n=>$t('Fixed · the {0} every month',ordn(n)),
    save:r=>{if(!r.n&&!r.a)return false;if(inv)(S.invoices=S.invoices||[]).push({id:newId(),n:r.n||$t('Invoice'),a:r.a,d:r.date});else S[key].push({n:r.n||$t('Fixed cost'),a:r.a,d:r.d||day});save()},
    shut:()=>{const p=bt.getBoundingClientRect(),q=act.getBoundingClientRect(),r=el.getBoundingClientRect();wrGrow(el,{left:p.left,top:r.top+p.top-q.top,width:p.width,height:p.height},true,()=>el.remove())}});
  el=document.querySelector('#cfv .cfnew');wrGrow(el,from)}
/* Lönen: beloppet och lönedagen */
function salSave(mk,a,pd){if(pd&&pd!==PD())S.payDay=pd;
  const prev=Object.keys(S.salaryHist||{}).sort().filter(k=>k<mk).pop();if(!S.salary||mk>=S.salary.month)S.salary={amount:a,month:mk};S.salaryHist=S.salaryHist||{};S.salaryHist[mk]=a;S.salarySnooze=null;save();vib(8);
  if(prev&&a>S.salaryHist[prev])setTimeout(()=>receipt($t('Highest salary yet'),$t('{0} more than last time.',kr(a-S.salaryHist[prev]))),500)}
function salCard(b){const mk=S.salary?S.salary.month:today().slice(0,7),d=wrDiv(b),el=d.el;el.querySelector('b').innerHTML=wrAmt();el.querySelector('small').innerHTML=$t('Payday is the {0}','<span class="wrdy"></span>');
  wrOpen({row:el,keep:1,fields:[{el:el.querySelector('.wra'),v:S.salary?S.salary.amount:'',num:1,ph:'0',lbl:$t('Latest salary')},{el:el.querySelector('.wrdy'),v:PD(),num:1,max:2,ph:'25',lbl:$t('Payday')}],
    save:([a,p])=>{if(!a)return false;salSave(mk,a,p?Math.min(28,Math.max(1,p)):null)},done:ok=>{if(el.isConnected)ok?cfSaved():cfRender()}})}
/* Lönedagen: frågan är en rad i kortet Finances i stället för en ruta */
function salAsk(due){const d=parseKey(due+'-'+pad(PD()));
  return `<div class="salq"><button class="cfr" data-act="salask" data-m="${due}"><span class="cfd"><b>${PD()}</b><small>${MON[d.getMonth()].slice(0,3)}</small></span><span class="cfm"><b>${$t('Salary {0}',monthName(due))}</b><small>${$t('What landed in your account?')}</small></span><span class="cfa mu">+${curOf()[1]?CS()+'0':'0\u00a0'+CS()}</span></button><button class="salx" data-act="salskip" data-m="${due}" aria-label="${$t('Not this month')}">${ico('x',16)}</button></div>`}
function salAskGo(b){const mk=b.dataset.m,d=wrDiv(b),el=d.el;el.querySelector('.cfa').classList.remove('mu');el.querySelector('.cfa').innerHTML='+'+wrAmt();
  wrOpen({row:el,keep:1,fields:[{el:el.querySelector('.wra'),v:'',num:1,ph:'0',lbl:$t('Salary {0}',monthName(mk))}],save:([a])=>{if(!a)return false;salSave(mk,a)},done:ok=>{if(!el.isConnected)return;if(ok)salShut();else{el.classList.remove('wron');const n=wrHtml(salAsk(mk));el.closest('.salq').replaceWith(n)}}})}
/* Raden fälls ihop och kortet ritas om. Beloppet i kortet rullar till sitt nya värde */
function salShut(){const q=document.querySelector('#cost .salq');if(!q||RM()){render();return}
  q.style.overflow='hidden';const h=q.offsetHeight+'px',cs=getComputedStyle(q);q.animate([{height:h,opacity:1,marginBottom:cs.marginBottom},{opacity:0,offset:.5},{height:0,opacity:0,marginBottom:0}],{duration:420,easing:WR_E,fill:'forwards'}).onfinish=()=>render()}

/* ---- Listor som fälls ut i ett kort ----
   o: {rows:[{n,a}],name:platshållare eller null,lbl,save(rows),extra} */
function wrList(host,after,o){wrFlush();
  const box=wrHtml(`<div class="wrl"><div class="wrli"></div></div>`),li=box.firstElementChild;after.after(box);let w=null;const rows=[];
  const add=(r,foc)=>{const e=wrHtml(`<div class="wrlr">${o.name?'<span class="wn"></span>':`<span class="wn ro"></span>`}<span class="wv2">${wrAmt()}</span><button class="wrx" data-wr data-keep aria-label="${$t('Remove row')}">${ico('x',16)}</button></div>`);
    li.append(e);const q={e,f:[]};if(o.name)q.f.push({el:e.querySelector('.wn'),v:r.n,ph:o.name,one:1,max:60,lbl:$t('Name')});q.f.push({el:e.querySelector('.wra'),v:r.a,num:1,ph:'0',lbl:o.lbl||$t('Amount')});
    q.f.forEach(f=>{f.w=w;f.on=()=>upd();if(w){wrField(f)}});rows.push(q);
    e.querySelector('.wrx').onclick=ev=>{ev.stopPropagation();const k=rows.indexOf(q);if(k<0||k===rows.length-1&&!q.f.some(f=>f.i.value))return;rows.splice(k,1);vib(6);const had=e.contains(document.activeElement);
      if(had)wrFoc(rows[Math.min(k,rows.length-1)].f[0].i);const h=e.offsetHeight;e.style.overflow='hidden';if(RM())e.remove();else e.animate([{height:h+'px',opacity:1},{height:0,opacity:0}],{duration:280,easing:WR_E,fill:'forwards'}).onfinish=()=>e.remove();upd()};
    if(w&&!RM()){const h=e.offsetHeight;e.animate([{height:0,opacity:0},{height:h+'px',opacity:1}],{duration:320,easing:WR_E})}
    if(foc)wrFoc(q.f[0].i);return q};
  /* Det finns alltid en tom rad sist */
  const full=q=>q.f.some(f=>f.i&&f.i.value.trim());
  const upd=()=>{if(!w||!w.live)return;const l=rows[rows.length-1];if(!l||full(l))add({n:'',a:''});rows.forEach((q,k)=>{q.f.forEach(f=>f.i.enterKeyHint='next');const r=q.e.querySelector('.ro');if(r)r.textContent=$t('Step {0}',k+1);q.e.classList.toggle('emp',!full(q))})};
  const vals=()=>rows.map(q=>{const v=q.f.map(wrVal);return o.name?{n:v[0],a:v[1]}:{a:v[0]}});
  o.rows.forEach(r=>add(r));add({n:'',a:''});if(o.extra){box.append(o.extra(l=>{rows.splice(0).forEach(q=>q.e.remove());l.forEach(r=>add(r));add({a:''});upd()}))}
  w=wrOpen({k:'list',row:box,keep:1,fields:rows.flatMap(q=>q.f),at:rows.slice(0,-1).reduce((s,q)=>s+q.f.length,0),
    enter:()=>{const l=rows.flatMap(q=>q.f.map(f=>f.i)),k=l.indexOf(document.activeElement);if(k<0||k>=l.length-1)return false;const last=rows[rows.length-1];if(last.f[0].i===document.activeElement&&!full(last))return false;wrFoc(l[k+1]);return true},
    save:()=>o.save(vals()),
    done:ok=>{const fin=()=>{if(box.isConnected)box.remove();o.done&&o.done(ok)};if(RM()||!box.isConnected){fin();return}
      box.animate([{height:box.offsetHeight+'px',opacity:1},{height:0,opacity:0}],{duration:360,easing:WR_E,fill:'forwards'}).onfinish=fin}});
  rows.forEach(q=>q.f.forEach(f=>f.w=w));upd();
  if(!RM())box.animate([{height:0,opacity:0},{height:box.offsetHeight+'px',opacity:1}],{duration:WR_MS,easing:WR_E});
  return w}
function revWrite(){const mk=today().slice(0,7),c=document.querySelector('#cfv [data-c=rev]');if(!c)return;const d=wrDiv(c),el=d.el,hint=el.querySelector('small');if(hint)hint.textContent=$t('Income this month.');
  wrList(el,hint||el.lastElementChild,{rows:revRows(mk),name:$t('e.g. Shopify payout'),save:r=>{r=r.filter(x=>x.n||x.a).map(x=>({n:x.n||$t('Revenue'),a:x.a}));
      const best=Object.keys(S.revenue).filter(k=>k!==mk).reduce((m,k)=>Math.max(m,revOf(k)),0),was=revOf(mk);S.revenue[mk]=r;save();const now=revOf(mk);
      if(now>was)setTimeout(()=>{if(now>best&&best>0&&was<=best)receipt($t('Best month yet'),$t('{0} more than your previous record.',kr(now-best)));
        else{const next=GOALS.find(x=>x>now);if(next)receipt($t('{0} this month',kr(now)),$t('{0} to go to the {1} goal.',kr(next-now),krK(next)))}},700)},
    done:()=>cfSaved()});
  const bx=el.closest('.cfv'),r=el.getBoundingClientRect();if(bx&&(r.top<80||r.bottom>innerHeight*.6))bx.scrollBy({top:r.top-110,behavior:RM()?'auto':'smooth'})}
function goalsWrite(){const c=document.getElementById('stcard');if(!c)return;
  wrList(c,c.querySelector('.row'),{rows:GOALS.map(a=>({a})),lbl:$t('Revenue per month.'),
    extra:VIG()?set=>{const b=wrHtml(`<button class="wrreset" data-wr data-keep>${$t('Reset')}</button>`);b.onclick=e=>{e.stopPropagation();set(DEF_GOALS.map(a=>({a})))};return b}:null,
    save:r=>{const g=[...new Set(r.map(x=>x.a).filter(x=>x>0))].sort((a,b)=>a-b);if(!g.length)return false;S.goals=VIG()&&g.join()===DEF_GOALS.join()?null:g;goalsApply();save()},done:()=>cfSaved()})}
