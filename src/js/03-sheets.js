/* ---------- sheets ---------- */
let anchorEl=null;
const anchor=()=>(anchorEl&&anchorEl.isConnected)?anchorEl:document.querySelector('.hero');
function sheet(html,onMount){let r=null;bsheet(html.replace('<p>','<p class="lead">'),(bs,o)=>{bs.classList.add('dk');bs.remove=()=>o.close();r=bs;onMount&&onMount(bs)});return r}
function topBlock(a){while(a&&a.parentElement&&a.parentElement.id!=='app')a=a.parentElement;return a}
function receipt(title,sub){
  document.querySelectorAll('.rcpt').forEach(x=>x.remove());
  const d=document.createElement('div');d.className='card rcpt rfloat';
  d.innerHTML=`<div class="rh">${title}</div>${sub?`<p>${sub}</p>`:''}`;
  document.body.appendChild(d);
  const out=()=>{if(!d.isConnected||d.dataset.out)return;d.dataset.out='1';d.style.pointerEvents='none';d.style.transition='opacity .3s var(--ease-out),transform .3s var(--ease-out)';d.style.opacity='0';d.style.transform='translateY(-10px)';setTimeout(()=>d.remove(),320)};
  d.onclick=out;
  setTimeout(out,6000);
}
function sparks(el,colors,n=16){
  if(RM()||!el||!el.animate)return;
  const r=el.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,R=Math.random;
  for(let i=0;i<n;i++){
    const s=document.createElement('div');const sz=5+R()*8;
    s.className='spark';s.style.width=s.style.height=sz+'px';s.style.background=colors[i%colors.length];
    s.style.left=(cx-sz/2)+'px';s.style.top=(cy-sz/2)+'px';document.body.appendChild(s);
    const a=R()*Math.PI*2,d=60+R()*150;
    s.animate([{transform:'translate(0,0) scale(1)',opacity:1},
      {transform:`translate(${Math.cos(a)*d}px,${Math.sin(a)*d-40}px) scale(${.3+R()*.5})`,opacity:0}],
      {duration:600+R()*500,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'}).onfinish=()=>s.remove();
  }
}
function countTo(el,from,to,fmt){
  if(!el)return;if(RM()){el.textContent=fmt(to);return}
  const t0=performance.now(),dur=750;
  const f=now=>{const p=Math.min(1,(now-t0)/dur),e=1-Math.pow(1-p,3);el.textContent=fmt(from+(to-from)*e);if(p<1)requestAnimationFrame(f)};
  requestAnimationFrame(f);
}
function pulse(sel){const el=typeof sel==='string'?document.querySelector(sel):sel;
  if(!el||RM())return;el.classList.remove('pulse');void el.offsetWidth;el.classList.add('pulse');
  setTimeout(()=>el.classList.remove('pulse'),1200)}
function bubble(msg,o={}){
  let w=document.getElementById('bubw');if(!w){w=document.createElement('div');w.id='bubw';w.className='bubw';document.body.appendChild(w)}
  if(o.key)w.querySelectorAll(`[data-key="${o.key}"]`).forEach(x=>x.remove());
  const b=document.createElement('div');b.className='bub'+(o.dot?' dot-'+o.dot:'');b.setAttribute('role','status');if(o.key)b.dataset.key=o.key;
  b.innerHTML=`${o.dot?'<i></i>':''}<span>${esc(msg)}</span>${o.action?`<button>${esc(o.label||$t('Undo'))}</button>`:''}`;
  w.appendChild(b);while(w.children.length>3)w.firstElementChild.remove();
  const close=()=>{if(!b.isConnected||b.classList.contains('out'))return;b.classList.add('out');setTimeout(()=>b.remove(),240)};
  if(o.action){let used=false;b.querySelector('button').onclick=()=>{if(!used){used=true;o.action()}close()}}
  if(!o.persist)setTimeout(close,o.ms||(o.action?5000:2200));
  return {close};
}
function toast(msg){bubble(msg)}
const num=s=>Number(String(s).replace(/\s/g,'').replace(',','.'))||0;

function psheet(html,onMount){bsheet(html.replace('<p>','<p class="lead">'),(bs,o)=>{bs.classList.add('dk');onMount({querySelector:q=>bs.querySelector(q),remove:()=>o.close()})})}
const PD=()=>Math.min(28,Math.max(1,Math.round(+S.payDay||25)));
/* Första trycket på Företag för en ny användare: har du företag? Nej = frågan kommer igen nästa gång */
function bizAsk(then){
  sheet(`<h3>${$t('Do you run a business?')}</h3><p>${$t('Then you can follow revenue, invoices and your business goals here.')}</p>
    <div class="acts"><button class="btn" data-x="no">${$t('No')}</button><button class="btn fill" data-x="ok" style="background:var(--biz);color:#fff">${$t('Yes')}</button></div>`,
  o=>{o.querySelector('[data-x=no]').onclick=()=>o.remove();
    o.querySelector('[data-x=ok]').onclick=()=>{S.biz=true;save();o.remove();
      setTimeout(()=>goalsSheet({rows:[10000,50000,100000],title:$t('Your revenue goals'),lead:$t('Revenue per month. Adjust the steps to fit you. Each step fills when a month reaches it.'),done:()=>{render();then&&then()}}),320)}});
}
function salarySheet(month,prompted){
  const mk=month||(S.salary?S.salary.month:today().slice(0,7));
  (prompted?psheet:sheet)(`<h3>${prompted?$t('Payday'):month?$t('Salary {0}',monthName(mk)):$t('Latest salary')}</h3>
    <p>${prompted?$t('What did you take home for {0}?',monthName(mk)):$t('Take-home pay, what landed in your account.')}</p>
    <div class="fld"><span>${$t('Amount in {0}',CS())}</span><input id="sal" inputmode="numeric" value="${prompted?'':(S.salary?S.salary.amount:'')}" placeholder="${$t('e.g.')} 18500"></div>
    ${prompted?'':`<div class="fld pdf"><span>${$t('Payday is the {0}',`<b id="pdv">${ordn(PD())}</b>`)}</span><div class="rul" data-rul="pd" aria-label="${$t('Payday')}"></div></div>`}
    <div class="acts"><button class="btn" data-x="later">${prompted?$t('Later'):$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--priv)">${$t('Save salary')}</button></div>`,
  o=>{
    let pd=PD();{const r=o.querySelector('[data-rul=pd]'),v=o.querySelector('#pdv');if(r)mkRuler(r,{value:pd,step:1,min:1,max:28,major:5,acc:'#10D95B',onChange:x=>{pd=x;v.textContent=ordn(x)}})}
    o.querySelector('[data-x=later]').onclick=()=>{if(prompted){S.salarySnooze=today();save()}o.remove()};
    o.querySelector('[data-x=ok]').onclick=()=>{const a=num(o.querySelector('#sal').value);if(!a)return;if(!prompted&&pd!==PD()){if(pd===25&&S.payDay==null){}else S.payDay=pd}const prev=Object.keys(S.salaryHist||{}).sort().filter(k=>k<mk).pop();if(!S.salary||mk>=S.salary.month)S.salary={amount:a,month:mk};S.salaryHist=S.salaryHist||{};S.salaryHist[mk]=a;S.salarySnooze=null;save();o.remove();render();if(ui.cf)cfRender();
      if(prev&&a>S.salaryHist[prev])receipt($t('Highest salary yet'),$t('{0} more than last time.',kr(a-S.salaryHist[prev])));else toast($t('Salary saved'))};
  });
}
function rowSheet(title,desc,init,ph,color,saveLbl,onSave){
  let rows=init.length?init.map(f=>({...f})):[{n:'',a:''}];
  const draw=o=>{o.querySelector('#fl').innerHTML=rows.map((f,i)=>`<div class="fx"><input data-fn="${i}" value="${esc(f.n)}" placeholder="${ph}"><input data-fa="${i}" inputmode="numeric" value="${f.a}" placeholder="${CS()}"><button data-rm="${i}" aria-label="${$t('Remove row')}">${ico('x',18)}</button></div>`).join('')};
  sheet(`<h3>${title}</h3><p>${desc}</p>
    <div id="fl" class="fld"></div>
    <div class="acts"><button class="btn" data-x="add">${$t('Add row')}</button></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:${color}">${saveLbl}</button></div>`,
  o=>{
    draw(o);
    o.addEventListener('input',e=>{const el=e.target;if(el.dataset.fn!==undefined)rows[+el.dataset.fn].n=el.value;if(el.dataset.fa!==undefined)rows[+el.dataset.fa].a=el.value});
    o.addEventListener('click',e=>{const r=e.target.closest('[data-rm]');if(r){rows.splice(+r.dataset.rm,1);draw(o)}});
    o.querySelector('[data-x=add]').onclick=()=>{rows.push({n:'',a:''});draw(o)};
    o.querySelector('[data-x=no]').onclick=()=>o.remove();
    o.querySelector('[data-x=ok]').onclick=()=>{onSave(rows.filter(r=>r.n.trim()&&num(r.a)).map(r=>({n:r.n.trim(),a:num(r.a)})));save();o.remove();render()};
  });
}
function revenueSheet(){
  const mk=today().slice(0,7),prev=addDays(mk+'-01',-1).slice(0,7);
  rowSheet($t('Revenue {0}',monthName(mk)),$t('Income this month.')+(revOf(prev)?' '+$t('Last month: {0}.',kr(revOf(prev))):''),
    revRows(mk),$t('e.g. Shopify payout'),'var(--biz)',$t('Save revenue'),r=>{
      const best=Object.keys(S.revenue).filter(k=>k!==mk).reduce((m,k)=>Math.max(m,revOf(k)),0);
      S.revenue[mk]=r;const now=revOf(mk);
      setTimeout(()=>{
        pulse('[data-act=revenue]');
        if(now>best&&best>0)receipt($t('Best month yet'),$t('{0} more than your previous record.',kr(now-best)));
        else{const next=GOALS.find(x=>x>now);if(next)receipt($t('{0} this month',kr(now)),$t('{0} to go to the {1} goal.',kr(next-now),krK(next)))}
      },60);
    });
}
const newId=()=>'r'+Date.now().toString(36)+Math.random().toString(36).slice(2,6);
function addRemSheet(){
  anchorEl=document.getElementById('remh').closest('.today-h');
  sheet(`<h3>${$t('New to-do')}</h3>
    <div class="fld"><input id="nr" placeholder="${$t('What needs doing?')}" autocomplete="off" enterkeyhint="done"></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--green)">${$t('Add')}</button></div>`,
  o=>{
    const ok=()=>{const v=o.querySelector('#nr').value.trim();if(!v)return;const nid=newId();S.rem.unshift({id:nid,t:v});ui.fresh=[nid];save();o.remove();flipRender()};
    o.querySelector('[data-x=no]').onclick=()=>o.remove();o.querySelector('[data-x=ok]').onclick=ok;
    o.querySelector('#nr').addEventListener('keydown',e=>{if(e.key==='Enter')ok()});
    o.querySelector('#nr').focus();
  });
}
/* ---- Imorgon: saker man lägger till i förväg. Flyttas in i Att göra vid 04:00 ---- */
function addTomSheet(){
  anchorEl=document.querySelector('.tomh');
  sheet(`<h3>${$t('Tomorrow')}</h3>
    <div class="fld"><input id="nt" placeholder="${$t('What needs doing tomorrow?')}" autocomplete="off" enterkeyhint="done"></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--green)">${$t('Add')}</button></div>`,
  o=>{const inp=o.querySelector('#nt');
    const ok=()=>{const v=inp.value.trim();if(!v)return;const nid=newId(),was=!!(ui.tomOpen&&(S.tom||[]).length);
      S.tom=[...(S.tom||[]),{id:nid,t:v,d:addDays(today(),1)}];ui.tomOpen=true;if(was)ui.fresh=[nid];else ui.tomAnim=true;save();o.remove();flipRender()};
    o.querySelector('[data-x=no]').onclick=()=>o.remove();o.querySelector('[data-x=ok]').onclick=ok;
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')ok()});inp.focus();
  });
}
function tomEditSheet(id){const x=(S.tom||[]).find(r=>r.id===id);if(!x)return;anchorEl=document.querySelector(`.swipe[data-id="${id}"]`);
  sheet(`<h3>${$t('Tomorrow')}</h3><div class="fld"><input id="et" value="${esc(x.t)}" autocomplete="off" enterkeyhint="done"></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--green)">${$t('Save')}</button></div>`,
  o=>{const inp=o.querySelector('#et');const ok=()=>{const v=inp.value.trim();if(!v)return;x.t=v;save();o.remove();render()};
    o.querySelector('[data-x=no]').onclick=()=>o.remove();o.querySelector('[data-x=ok]').onclick=ok;
    inp.addEventListener('keydown',e=>{if(e.key==='Enter')ok()});inp.focus()});
}
function deleteTom(id,pre){const a=S.tom||[],i=a.findIndex(x=>x.id===id);if(i<0)return;const it=a.splice(i,1)[0];save();flipRender(pre);
  showUndo($t('Removed from tomorrow'),()=>{S.tom=S.tom||[];S.tom.splice(Math.min(i,S.tom.length),0,it);ui.tomOpen=true;ui.fresh=[it.id];save();flipRender()})}
/* Fäll ihop: raderna tonar uppåt, pilen vänder, sedan ritas sidan om */
function tomToggle(){const n=(S.tom||[]).length;if(!n){addTomSheet();return}
  if(!ui.tomOpen){ui.tomOpen=true;ui.tomAnim=true;flipRender();return}
  const rows=[...document.querySelectorAll('.swipe.tom')],hd=document.querySelector('.tomh');
  if(RM()||!rows.length){ui.tomOpen=false;render();return}
  if(hd)hd.classList.remove('open','anim');
  ui.tomOpen=false;flipRender(()=>{const rs=rows.map(el=>el.getBoundingClientRect());rows.forEach((el,i)=>{const g=ghost(el,rs[i]);g.animate([{opacity:1,transform:'none'},{opacity:0,transform:'translateY(-8px) scale(.98)'}],{duration:200,delay:(rows.length-1-i)*25,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=()=>g.remove()})})}
/* Vid ny dag: morgondagens saker hamnar överst i Att göra, och därmed överst bland raderna i morgonfrågan */
function promoteTom(){const t=today(),a=S.tom||[],due=a.filter(x=>x.d<=t);if(!due.length)return false;
  S.tom=a.filter(x=>x.d>t);S.rem=[...due.map(x=>({id:x.id,t:x.t,day:t})),...S.rem];return true}
function editRemSheet(){
  anchorEl=document.getElementById('remh').closest('.today-h');
  let rows=S.rem.map(x=>({...x}));
  const draw=o=>{o.querySelector('#rl').innerHTML=rows.map((r,i)=>`<div class="fx"><input data-rt="${i}" value="${esc(r.t)}" placeholder="${$t('To-do')}"><button data-rm="${i}" aria-label="${$t('Remove')}">${ico('x',18)}</button></div>`).join('')};
  sheet(`<h3>${$t('Edit to-dos')}</h3><p>${$t('Change, remove or add.')}</p>
    <div id="rl" class="fld"></div>
    <div class="acts"><button class="btn" data-x="add">${$t('Add row')}</button></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--green)">${$t('Save')}</button></div>`,
  o=>{
    draw(o);
    o.addEventListener('input',e=>{const el=e.target;if(el.dataset.rt!==undefined)rows[+el.dataset.rt].t=el.value});
    o.addEventListener('click',e=>{const r=e.target.closest('[data-rm]');if(r){rows.splice(+r.dataset.rm,1);draw(o)}});
    o.querySelector('[data-x=add]').onclick=()=>{rows.push({id:newId(),t:''});draw(o)};
    o.querySelector('[data-x=no]').onclick=()=>o.remove();
    o.querySelector('[data-x=ok]').onclick=()=>{const keep=rows.filter(r=>r.t.trim()),ids=new Set(keep.map(r=>r.id));
      S.rem.forEach(r=>{if(!ids.has(r.id)){delete S.doneLog[r.id];if(S.doneAt)delete S.doneAt[r.id]}});
      S.rem=keep.map(r=>({...r,t:r.t.trim()}));save();o.remove();render()};
  });
}
let clearing=false;
/* Färdiga påminnelser från tidigare dagar arkiveras tyst när dagen byts (04:00) */
function autoClear(){const t=today(),ids=S.rem.filter(x=>S.doneLog[x.id]&&S.doneLog[x.id]<t).map(x=>x.id);if(!ids.length)return false;
  S.archive=[...S.rem.filter(x=>ids.includes(x.id)).map(x=>({id:x.id,t:x.t,done:S.doneLog[x.id],at:(S.doneAt||{})[x.id]})),...(S.archive||[])];
  S.rem=S.rem.filter(x=>!ids.includes(x.id));return true}
/* v3.15.4: lugn rensning. Raderna bockas en i taget. Sen lyfts de ut och glider iväg åt höger, samtidigt som allt under
   glider upp på deras plats (ingen tom lucka, inget hopp). Clear-knappen tonas bort där den stod. Efteråt bara Ångra-bubblan. */
function clearDone(){
  if(clearing)return;
  const items=[...document.querySelectorAll('.swipe[data-id]')].filter(sw=>S.doneLog[sw.dataset.id]);
  if(!items.length)return;
  const ids=items.map(sw=>sw.dataset.id);
  const fin=pre=>{
    const before=S.rem.map(x=>({...x})),archBefore=[...(S.archive||[])];
    S.archive=[...S.rem.filter(x=>ids.includes(x.id)).map(x=>({id:x.id,t:x.t,done:S.doneLog[x.id],at:(S.doneAt||{})[x.id]})),...(S.archive||[])];
    S.rem=S.rem.filter(x=>!ids.includes(x.id));clearing=false;save();flipRender(pre);
    showUndo($t(ids.length===1?'{0} to-do cleared':'{0} to-dos cleared',ids.length),()=>{ui.fresh=ids;S.rem=before;S.archive=archBefore;save();flipRender()});
  };
  if(RM()){fin();return}
  clearing=true;vib(10);
  const ST=110,CK=420,n=items.length;
  items.forEach((sw,i)=>setTimeout(()=>{
    const card=sw.querySelector('.habit');card.classList.add('clearing');card.style.background='var(--green)';
    const ck=document.createElement('span');ck.className='ck';
    ck.innerHTML='<svg viewBox="0 0 24 24" fill="none"><path d="M5 12.5l4.2 4.2L19 7" pathLength="1" stroke="#DDFBE8" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    card.appendChild(ck);
  },i*ST));
  setTimeout(()=>{
    let gs=[];fin(()=>{const rs=items.map(sw=>sw.getBoundingClientRect());gs=items.map((sw,i)=>ghost(sw,rs[i]))});
    gs.forEach((g,i)=>{g.animate([{transform:'none',opacity:1},{transform:'translateX(112%)',opacity:0}],{duration:460,delay:i*60,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'}).onfinish=()=>g.remove()});
  },(n-1)*ST+CK);
}
function deleteRem(id,pre){
  const i=S.rem.findIndex(x=>x.id===id);if(i<0)return;
  /* En borttagen påminnelse räknas inte längre som klar – Ångra lägger tillbaka även bocken */
  const item=S.rem[i],dl=S.doneLog[id],da=(S.doneAt||{})[id];S.rem.splice(i,1);delete S.doneLog[id];if(S.doneAt)delete S.doneAt[id];save();flipRender(pre);
  showUndo($t('To-do deleted'),()=>{ui.fresh=[item.id];S.rem.splice(Math.min(i,S.rem.length),0,item);if(dl)S.doneLog[id]=dl;if(da){S.doneAt=S.doneAt||{};S.doneAt[id]=da}save();flipRender()});
}
function hideUndo(w){w.classList.add('out');setTimeout(()=>w.remove(),230)}
function showUndo(msg,undo){bubble(msg,{action:undo,label:$t('Undo'),key:'undo'})}
function archHTML(){const t=today();{const ar=S.archive||[],wk=addDays(t,-6),lw=addDays(t,-13),dk=x=>x.done||t;
    const DW=DOW.map(x=>x.slice(0,3)),dl=k=>{const d=parseKey(k);return `${DW[d.getDay()]} ${d.getDate()} ${MON[d.getMonth()].slice(0,3)}`};
    const item=(x,showDate)=>`<div class="ai">${CHECK}<span>${esc(x.t)}</span>${showDate?`<small>${dl(dk(x))}</small>`:''}</div>`;
    const groups=[],byD={};ar.filter(x=>dk(x)>=wk).forEach(x=>{(byD[dk(x)]=byD[dk(x)]||[]).push(x)});
    Object.keys(byD).sort().reverse().forEach(k=>groups.push(['d'+k,dl(k),byD[k],false]));
    const prev=ar.filter(x=>dk(x)<wk&&dk(x)>=lw).sort((a,b)=>dk(b)<dk(a)?-1:1);if(prev.length)groups.push(['pw',$t('Last week'),prev,true]);
    const byM={};ar.filter(x=>dk(x)<lw).forEach(x=>{const m=dk(x).slice(0,7);(byM[m]=byM[m]||[]).push(x)});
    Object.keys(byM).sort().reverse().forEach(m=>{const nm=MON[+m.slice(5)-1];groups.push([m,nm[0].toUpperCase()+nm.slice(1)+(m.slice(0,4)!==t.slice(0,4)?' '+m.slice(0,4):''),byM[m].sort((a,b)=>dk(b)<dk(a)?-1:1),true])});
    return `<div class="arch">${groups.length?'':`<div class="ai"><span>${$t('No finished to-dos yet.')}</span></div>`}${groups.map(([k,nm,list,sd])=>{const op=!!(ui.archOpen||{})[k];
      return `<button class="afold" data-ar="1" data-k="${k}" aria-expanded="${op}">${ico('folder',19)}<span>${nm}</span><small>${list.length}</small><i class="achev">${CHEV}</i></button>${op?`<div class="afl">${list.map(x=>item(x,sd)).join('')}</div>`:''}`}).join('')}</div>`}}
function archSheet(){
  sheet(`<h3>${$t('Finished to-dos')}</h3><div id="archc"></div><div class="acts"><button class="btn" data-x="no">${$t('Close')}</button></div>`,
  o=>{const c=o.querySelector('#archc'),draw=()=>{c.innerHTML=archHTML()};draw();
    o.querySelector('[data-x=no]').onclick=()=>o.remove();
    c.addEventListener('click',e=>{const b=e.target.closest('[data-ar]');if(!b)return;ui.archOpen=ui.archOpen||{};ui.archOpen[b.dataset.k]=!ui.archOpen[b.dataset.k];draw()})});
}
/* Inställningar: rullgardin från knappen (som iOS pull-down-meny), ikon till vänster på varje rad */
function settingsSheet(){
  const btn=document.querySelector('#app [data-act="settings"]');
  document.querySelectorAll('.cm.smenu').forEach(x=>x.remove());
  const it=(k,ic,lbl,sub)=>`<button role="menuitem" data-sm="${k}">${ico(ic,20)}<span>${lbl}</span>${sub?`<small>${sub}</small>`:''}</button>`;
  const o=document.createElement('div');o.className='cm smenu';
  o.innerHTML=`<div class="cm-bg"></div><div class="cm-menu" role="menu" aria-label="${$t('Settings')}">
    <div class="smg">${it('goal','target',$t('Daily goal'),$t('{0} to-dos',S.goal))}${it('cur','coin',$t('Currency'),S.cur||'SEK')}${it('lang','globe',$t('Language'),flag(LANG)+LANGS[LANG])}${it('arch','checkc',$t('Finished to-dos'))}${it('photos','image',$t('Photos'),imgList().length?$t('{0} of {1}',imgList().length,12):$t('None'))}</div>
    <div class="smg">${it('exp','up',$t('Export backup'),S.lastExport?dlabel(S.lastExport):$t('Never'))}${it('imp','down',$t('Import backup'))}${it('rest','undo',$t('Restore'))}</div>
    <div class="smg">${it('walk','help',$t('Walkthrough'))}</div><div class="sver">Edge ${APP_V}</div></div>`;
  document.body.appendChild(o);
  const m=o.querySelector('.cm-menu'),W=Math.min(272,innerWidth-24),r=btn?btn.getBoundingClientRect():{left:innerWidth/2,width:0,top:innerHeight/2,bottom:innerHeight/2};
  m.style.width=W+'px';const mh=m.offsetHeight,cx=r.left+r.width/2,left=Math.min(Math.max(12,cx-W/2),innerWidth-12-W);
  const below=r.bottom+10+mh<innerHeight-16,top=Math.min(innerHeight-16-mh,below?r.bottom+10:Math.max(16,r.top-10-mh));
  Object.assign(m.style,{left:left+'px',top:top+'px',transformOrigin:`${cx-left}px ${below?'0':'100%'}`});
  const cl=document.createElement('div');cl.className='smbtn';if(btn){cl.innerHTML=`<button tabindex="-1" class="${btn.className}">${btn.innerHTML}</button>`;Object.assign(cl.style,{left:r.left+'px',top:r.top+'px'});o.appendChild(cl);btn.style.visibility='hidden'}
  vib(6);
  const close=cb=>{if(o.classList.contains('out'))return;o.classList.add('out');setTimeout(()=>{if(btn)btn.style.visibility='';o.remove();cb&&cb()},200)};
  o.addEventListener('click',e=>{const b=e.target.closest('[data-sm]');if(!b){close();return}const k=b.dataset.sm;
    close(()=>{
      if(k==='goal')goalCountSheet();
      else if(k==='cur')curSheet();
      else if(k==='lang')langSheet();
      else if(k==='arch')archSheet();
      else if(k==='photos')imgSheet();
      else if(k==='exp')exportBackup();
      else if(k==='imp')importSheet();
      else if(k==='rest')restoreSheet();
      else if(k==='walk')obStart(true);
    })});
  o.addEventListener('keydown',e=>{if(e.key==='Escape')close()});
  const f=m.querySelector('button');if(f)f.focus({preventScroll:true});
}
function curSheet(){
  sheet(`<h3>${$t('Currency')}</h3><p>${$t('Used for salary, costs and revenue. Amounts are not converted.')}</p><div class="curl">${Object.entries(CUR).map(([k,c])=>`<button class="curb${(S.cur||'SEK')===k?' on':''}" data-cur="${k}"><b>${c[0]}</b><span>${c[3]}</span><small>${k}</small></button>`).join('')}</div><div class="acts"><button class="btn" data-x="no">${$t('Close')}</button></div>`,
  o=>{o.querySelector('[data-x=no]').onclick=()=>o.remove();o.querySelectorAll('[data-cur]').forEach(b=>b.onclick=()=>{S.cur=b.dataset.cur;save();vib(6);o.remove();render();if(ui.cf)cfRender();toast($t('Currency: {0}',S.cur))})})}
function langSheet(){
  sheet(`<h3>${$t('Language')}</h3><p>${$t('Edge restarts to change the language. What you have written yourself stays as it is.')}</p><div class="curl">${Object.entries(LANGS).map(([k,n])=>`<button class="curb${k===LANG?' on':''}" data-lang="${k}" lang="${k}" aria-pressed="${k===LANG}">${flag(k)}<span>${n}</span></button>`).join('')}</div><div class="acts"><button class="btn" data-x="no">${$t('Close')}</button></div>`,
  o=>{o.querySelector('[data-x=no]').onclick=()=>o.remove();o.querySelectorAll('[data-lang]').forEach(b=>b.onclick=()=>{vib(6);o.remove();langSet(b.dataset.lang)})})}
function goalCountSheet(){
  sheet(`<h3>${$t('Daily goal')}</h3><p>${$t('To-dos to finish per day. The to-do part of the ring is full when you reach it.')}</p>
    <div class="fld"><span>${$t('To-dos per day')}</span><input id="goal" inputmode="numeric" value="${S.goal}"></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--tx)">${$t('Save')}</button></div>`,
  o=>{
    o.querySelector('[data-x=no]').onclick=()=>o.remove();
    o.querySelector('[data-x=ok]').onclick=()=>{
      const g=Math.round(num(o.querySelector('#goal').value));if(g>0&&g<=20&&g!==S.goal){const t=today();S.goalHist=[...(S.goalHist&&S.goalHist.length?S.goalHist:[{from:S.start,g:S.goal}]).filter(x=>x.from<t),{from:t,g}];S.goal=g}
      save();o.remove();render();toast($t('Daily goal saved'));
    };
  });
}
function importSheet(){
  sheet(`<h3>${$t('Import backup')}</h3><p>${$t('Choose the backup file, or paste the text you exported. Your current data will be replaced, and you can undo it under Restore in Settings.')}</p>
    <div class="fld"><textarea id="imp" rows="6"></textarea></div>
    <div class="acts"><button class="btn" data-x="file">${$t('Choose file')}</button></div>
    <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--tx)">${$t('Import')}</button></div>`,
  o=>{
    o.querySelector('[data-x=no]').onclick=()=>o.remove();
    o.querySelector('[data-x=file]').onclick=()=>{const i=document.createElement('input');i.type='file';i.accept='.json,application/json,text/plain';i.style.display='none';document.body.appendChild(i);
      i.onchange=async()=>{const f=i.files&&i.files[0];i.remove();if(f)try{o.querySelector('#imp').value=await f.text()}catch(e){toast($t('Could not read the file'))}};i.click()};
    o.querySelector('[data-x=ok]').onclick=()=>{let d;try{d=JSON.parse(o.querySelector('#imp').value)}catch(e){toast($t('That text is not a valid backup'));return}
      const c=backupCheck(d);if(!c.ok){toast(c.why);return}
      o.remove();
      /* Visa vad som importeras innan något ersätts */
      sheet(`<h3>${$t('Replace your data?')}</h3><p>${$t('The backup from {0} has {1}. Your current data is saved first, so you can undo this under Restore in Settings.',c.from,c.summary)}</p>
        <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--tx)">${$t('Import')}</button></div>`,
      o2=>{o2.querySelector('[data-x=no]').onclick=()=>o2.remove();
        o2.querySelector('[data-x=ok]').onclick=async()=>{o2.remove();await snapTake('x-import');await applyBackup(d);toast($t('Backup imported'))}});
    };
  });
}
/* Säker import (sedan v3.12): kontrollerar hela strukturen och räknar innehållet */
function backupCheck(d){
  const bad=why=>({ok:false,why});
  if(!d||typeof d!=='object'||Array.isArray(d))return bad($t('That text is not a valid backup'));
  if(!isKey(d.start))return bad($t('The backup has no valid start date'));
  if(!d.days||typeof d.days!=='object'||Array.isArray(d.days))return bad($t('The backup has no days'));
  if(d.doneLog!=null&&(typeof d.doneLog!=='object'||Array.isArray(d.doneLog)))return bad($t('The backup has broken to-dos'));
  if(d.gym!=null&&(typeof d.gym!=='object'||(d.gym.G!=null&&typeof d.gym.G!=='object')))return bad($t('The backup has broken gym data'));
  if(d.pr!=null&&(typeof d.pr!=='object'||(d.pr.P&&d.pr.P.list!=null&&!Array.isArray(d.pr.P.list))))return bad($t('The backup has broken habits'));
  if(d.pb!=null&&typeof d.pb!=='object')return bad($t('The backup has broken Playbook data'));
  if(d.img!=null&&!Array.isArray(d.img))return bad($t('The backup has broken photos'));
  if(+d.v>DATA_V)return bad($t('The backup is from a newer version of Edge. Update the app first'));
  const n=(x,w)=>$t(x===1?'{0} '+w:'{0} '+w+'s',x),days=Object.keys(d.days).filter(isKey).length,
    hab=d.pr&&d.pr.P&&Array.isArray(d.pr.P.list)?d.pr.P.list.length:0,
    wo=d.gym&&d.gym.G&&d.gym.G.sess?Object.keys(d.gym.G.sess).length:0,
    ph=Array.isArray(d.img)?d.img.length:0;
  const last=Object.keys(d.days).filter(isKey).sort().pop()||d.start;
  return {ok:true,from:dlabel(d.lastExport||last),summary:[n(days,'day'),n(hab,'habit'),n(wo,'workout'),n(ph,'photo')].join(', ')}}
const backupOf=()=>({...S,gym:{G,L},pr:{P:PR,D:PRD},pb:PB});
/* Ersätter all data med en backup eller ögonblicksbild, kör migreringar och kontroll, sparar och ritar om */
async function applyBackup(src){const d=clone(src);
  G=Object.assign(gFresh(),(d.gym&&d.gym.G)||{});L=(d.gym&&d.gym.L)||{};
  PR=Object.assign(prFresh(),(d.pr&&d.pr.P)||{});PRD=(d.pr&&d.pr.D)||{};
  PB=d.pb?Object.assign(pbFresh(),d.pb):pbFresh();pbLang();pbOpen=null;pbEd=null;delete PB.run;pbRun=null;
  if(Array.isArray(d.img)){try{await imgSave(d.img);HIDX=null}catch(e){saveFail()}}
  ['img','pr','tree','pb','gym','log'].forEach(k=>delete d[k]);
  S=Object.assign(fresh(),d);S.v=+d.v||1;S.lang=LANG;runMigrations();checkData();
  save();gsave();prsave();pbsave();render();renderGym();renderPr();renderPb()}
/* Ögonblicksbilder (sedan v3.12): en per dag i telefonen, de 7 senaste sparas, plus en före import och återställning */
async function kvKeys(){const db=await idbOpen();return new Promise((res,rej)=>{const q=db.transaction('kv').objectStore('kv').getAllKeys();q.onsuccess=()=>res(q.result.map(String));q.onerror=()=>rej(q.error)})}
const kvDel=k=>idbTry(db=>new Promise((res,rej)=>{const tx=db.transaction('kv','readwrite');tx.objectStore('kv').delete(k);tx.oncomplete=()=>res();tx.onerror=tx.onabort=()=>rej(tx.error)}));
async function snapTake(name){try{await kvSet('snap:'+name,{t:Date.now(),d:clone(backupOf())});return true}catch(e){logErr('snap '+name,e);return false}}
async function snapDaily(){try{const t=today(),ks=await kvKeys(),dates=ks.filter(k=>/^snap:\d{4}-/.test(k)).sort();
  if(!dates.includes('snap:'+t)&&(Object.keys(S.days).length||S.rem.length)){await snapTake(t);dates.push('snap:'+t);dates.sort()}
  for(const k of dates.slice(0,-7))await kvDel(k)}catch(e){logErr('snapDaily',e)}}
async function restoreSheet(){let ks=[];try{ks=(await kvKeys()).filter(k=>k.startsWith('snap:'))}catch(e){logErr('restore',e)}
  const items=[];for(const k of ks){try{const v=await kvGet(k);if(v&&v.d)items.push({k,t:v.t})}catch(e){}}
  items.sort((a,b)=>b.t-a.t);
  const lbl=x=>{const d=new Date(x.t),k=keyOf(d),tm=d.toTimeString().slice(0,5);return x.k==='snap:x-import'?$t('Before last import · {0}',dlabel(k)+' '+tm):x.k==='snap:x-restore'?$t('Before last restore · {0}',dlabel(k)+' '+tm):x.k==='snap:x-migrate'?$t('Before update · {0}',dlabel(k)+' '+tm):$t('Start of {0}',dlabel(x.k.slice(5)))};
  sheet(`<h3>${$t('Restore')}</h3><p>${$t('Edge saves a copy of your data every day and before each import. Photos are not included.')}</p>
    <div class="rsl">${items.length?items.map(x=>`<button class="btn" data-k="${esc(x.k)}">${esc(lbl(x))}</button>`).join(''):'<p class="mu">'+$t('No saved copies yet.')+'</p>'}</div>
    <div class="acts"><button class="btn" data-x="no">${$t('Close')}</button></div>`,
  o=>{o.querySelector('[data-x=no]').onclick=()=>o.remove();
    o.querySelectorAll('[data-k]').forEach(b=>b.onclick=async()=>{const v=await kvGet(b.dataset.k).catch(()=>null);if(!v||!v.d){toast($t('That copy could not be read'));return}
      o.remove();
      sheet(`<h3>${$t('Restore this copy?')}</h3><p>${esc(b.textContent)}. ${$t('Your current data is saved first, so you can come back to it.')}</p>
        <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:var(--tx)">${$t('Restore')}</button></div>`,
      o2=>{o2.querySelector('[data-x=no]').onclick=()=>o2.remove();
        o2.querySelector('[data-x=ok]').onclick=async()=>{o2.remove();await snapTake('x-restore');await applyBackup(v.d);toast($t('Data restored'))}})})});
}
/* Backup som fil (.json med datum) via dela-arket, annars nedladdning, sist urklipp. Bilderna ingår.
   lastExport sätts bara när backupen faktiskt gick iväg */
async function exportBackup(){
  const t=today(),name=`edge-backup-${t}.json`,txt=JSON.stringify({...backupOf(),img:imgList(),log:errLog()}),ok=()=>{S.lastExport=t;save()};
  try{const f=new File([txt],name,{type:'application/json'});
    if(navigator.canShare&&navigator.canShare({files:[f]})){await navigator.share({files:[f]});ok();toast($t('Backup saved'));return}}
  catch(e){if(e&&e.name==='AbortError')return}
  if(!/iPhone|iPad|iPod/.test(navigator.userAgent))try{const u=URL.createObjectURL(new Blob([txt],{type:'application/json'})),a=document.createElement('a');a.href=u;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(u),5000);ok();toast($t('Backup downloaded'));return}catch(e){}
  if(await copyText(txt,$t('Backup')))ok();
}
async function copyText(txt,what){
  try{await navigator.clipboard.writeText(txt);toast($t('{0} copied',what));return true}
  catch(e){
    sheet(`<h3>${$t('Copy')}</h3><p>${$t('Select the text and copy it.')}</p><div class="fld"><textarea id="cp" rows="8" readonly>${esc(txt)}</textarea></div><div class="acts"><button class="btn" data-x="no">${$t('Close')}</button></div>`,
    o=>{o.querySelector('[data-x=no]').onclick=()=>o.remove();const ta=o.querySelector('#cp');ta.focus();ta.select()});
  }
}

