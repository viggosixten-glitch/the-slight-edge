/* ---------- Skriv direkt i gymmet (v3.29) ----------
   Ny övning: kortet växer ur Add exercise och man skriver namnet i det. Prickarna gör namnet skrivbart och fäller ut set och Ta bort.
   Personbästa: vikten och lyftet skrivs ovanför pelaren. Ett nytt PR är en ny pelare som reser sig. */
function exNew(){const o=document.getElementById('gv'),cat=ui.gv&&ui.gv.cat;if(!o||!cat)return;
  if(WR&&WR.k==='ex+'&&!WR.fields[0].i.value.trim()){wrFoc(WR.fields[0].i);return}wrFlush();
  const ph=cat==='marklyft'?$t('e.g. Deadlift'):$t('e.g. Bench press'),push=v=>{const id=newId();G.ex.push({id,cat,name:v,w:0,sets:3,thr:8,step:2.5});gsave();vib(8);return id};
  if(cat==='marklyft'){const box=o.querySelector('.mlname'),pl=box&&box.querySelector('.mlplus');if(!pl)return;
    /* Pluset blir namnet */
    box.innerHTML='<b><span class="exnm"></span></b>';if(!RM())box.animate([{opacity:0,transform:'scale(.92)'},{opacity:1,transform:'none'}],{duration:280,easing:WR_E});
    wrOpen({k:'ex+',row:box,keep:1,fields:[{el:box.querySelector('.exnm'),v:'',ph,one:1,fit:1,max:40,lbl:$t('Name')}],save:([v])=>{if(!v)return false;push(v);ui.mlIdx=mlList().length-1},done:()=>{if(box.isConnected)gvRender()}});return}
  const b=o.querySelector('.gaddx');if(!b)return;const from=b.getBoundingClientRect();let nid=null;
  const card=wrHtml(`<div class="ex exnew"><div class="exh exc"><span class="exn"><b></b></span></div><div class="qsets" style="grid-template-columns:repeat(3,1fr)">${'<span class="qset"></span>'.repeat(3)}</div></div>`);b.before(card);exLight(o);vib(6);
  wrOpen({k:'ex+',row:card,keep:1,fields:[{el:card.querySelector('b'),v:'',ph,one:1,max:40,lbl:$t('Name')}],save:([v])=>{if(!v)return false;nid=push(v)},
    done:ok=>{if(!card.isConnected)return;if(ok){gvRender();exRoll(nid);return}
      const p=b.getBoundingClientRect(),r=card.getBoundingClientRect(),d=p.top-r.bottom;wrGrow(card,{left:p.left+p.width/2-60,top:r.top,width:120,height:p.height},true,()=>card.remove())}});
  wrGrow(card,{left:from.left+from.width/2-60,top:from.top,width:120,height:from.height})}
/* Prickarna: namnet blir skrivbart, set och Ta bort fälls ut under */
function exEdit(e){const o=document.getElementById('gv'),big=o.classList.contains('mlv');wrFlush();
  const w0=document.createElement('div');w0.className='exedw';let head,nm;
  if(big){const pg=o.querySelector('.mlswipe');head=pg.querySelector('.mlname');if(head){const b=head.querySelector('b');b.innerHTML='<span class="exnm"></span>';nm=b.firstChild;head.before(w0);w0.append(head)}else pg.prepend(w0)}
  else{const c=o.querySelector(`.ex.open[data-id="${e.id}"]`);if(!c)return;head=wrDiv(c.querySelector('.exh')).el;nm=head.querySelector('.exnm');head.before(w0);w0.append(head)}
  let sets=e.sets,gone=0;
  const st=wrHtml(`<div class="exed" tabindex="-1"><div class="exset"><span>${$t('Sets')}</span><button data-wr data-keep data-d="-1" aria-label="${$t('Fewer sets')}">${ico('minus',18)}</button><b>${sets}</b><button data-wr data-keep data-d="1" aria-label="${$t('More sets')}">${ico('plus',18)}</button></div><button class="exdel" data-wr data-keep>${$t('Delete exercise')}</button></div>`);w0.append(st);
  const w=wrOpen({k:'ex',row:w0,keep:1,fields:nm?[{el:nm,v:e.name,one:1,fit:1,max:40,lbl:$t('Name')}]:[],save:([v])=>{if(gone)return false;if(v)e.name=v;e.sets=sets;gsave()},
    done:()=>{if(!w0.isConnected)return;if(RM()){gvRender();return}st.animate([{height:st.offsetHeight+'px',opacity:1},{height:0,opacity:0}],{duration:260,easing:WR_E,fill:'forwards'}).onfinish=()=>{if(w0.isConnected)gvRender()}}});
  if(!nm)st.focus({preventScroll:true});
  st.addEventListener('click',ev=>{const b=ev.target.closest('button');if(!b)return;ev.stopPropagation();
    if(b.dataset.d){const n=clampV(sets+ +b.dataset.d,1,10);if(n===sets)return;sets=n;vib(5);st.querySelector('.exset b').textContent=n;return}
    gone=1;const i=G.ex.indexOf(e);if(i<0)return;w.done=null;wrEnd(w,true);G.ex.splice(i,1);gsave();vib(8);
    const c=big?null:w0.closest('.ex'),fin=()=>{gvRender();showUndo($t('Exercise deleted'),()=>{G.ex.splice(Math.min(i,G.ex.length),0,e);gsave();gvRender()})};if(!c||RM())fin();else wrGrow(c,null,true,fin)});
  if(!RM())st.animate([{height:0,opacity:0},{height:st.offsetHeight+'px',opacity:1}],{duration:380,easing:WR_E})}

/* ---- Personbästa ---- */
/* Ritar om pelarna och låter dem glida till sina nya platser */
function pbFlip(fn){const map=()=>new Map([...document.querySelectorAll('#gv .ped:not(.ghost)')].map(x=>[x.dataset.id,x.getBoundingClientRect()])),a=map();fn();if(RM())return;
  document.querySelectorAll('#gv .ped:not(.ghost)').forEach(x=>{const r=a.get(x.dataset.id),q=x.getBoundingClientRect();if(!r)return;if(Math.abs(r.left-q.left)+Math.abs(r.top-q.top)<1)return;
    x.animate([{transformOrigin:'50% 0',transform:`translate(${r.left+r.width/2-q.left-q.width/2}px,${r.top-q.top}px) scale(${r.width/q.width})`},{transformOrigin:'50% 0',transform:'none'}],{duration:480,easing:WR_E})})}
function pbNew(){if(WR&&WR.k==='pb+'){wrFoc(WR.fields[0].i);return}wrFlush();if(pbLifts().length>=PB_MAX){gToast($t('Max 7 records. Tap one to change it.'));return}
  ui.pbD=true;pbFlip(gvRender);const el=document.querySelector('#gv .ped[data-id=new]');if(!el){ui.pbD=false;return}vib(6);pbWrite(el,null);
  if(!RM())el.querySelector('.pedb').animate([{transform:'translateY(110%)'},{transform:'none'}],{duration:640,easing:'cubic-bezier(.22,1,.36,1)'}),el.querySelector('.pedl').animate([{opacity:0},{opacity:0,offset:.35},{opacity:1}],{duration:560})}
function pbWrite(el,p){wrFlush();const l=el.querySelector('.pedl'),b=l.querySelector('b'),sm=l.querySelector('small'),pod=el.closest('.podium');b.innerHTML='<span class="exnm"></span><em>kg</em>';
  const free=['Deadlift','Squat','Bench press','Overhead press','Pull-up'].find(n=>!G.pb.some(x=>x.n.toLowerCase()===n.toLowerCase()))||'Deadlift';let gone=0;
  const y0=el.querySelector('.pedb').getBoundingClientRect().top;el.classList.add('edit');pod.classList.add('editing');
  const w=wrOpen({k:p?'pb':'pb+',row:el,keep:1,fields:[{el:b.firstChild,v:p?fmtKg(p.kg):'',num:1,dec:1,max:6,ph:'0',lbl:$t('Kg, 1 rep')},{el:sm,v:p?p.n:'',one:1,fit:1,max:24,ph:p?p.n:free,lbl:$t('Lift'),on:()=>fit()}],
    save:([kg,n])=>{if(gone||!(kg>0))return false;n=n||(p?p.n:free);const prev=G.pb.filter(x=>x!==p&&x.n.toLowerCase()===n.toLowerCase()).reduce((m,x)=>Math.max(m,x.kg),0);
      if(p)Object.assign(p,{n,kg});else G.pb.push({id:newId(),n,kg,d:today()});gsave();vib(8);if(!p&&kg>prev)setTimeout(()=>{const o=document.getElementById('gv');if(!o)return;if(prev)gToast($t('New record, +{0} kg',fmtKg(kg-prev)));sparks(o.querySelector(`.ped[data-n="${CSS.escape(n.toLowerCase())}"] .pedl`)||o.querySelector('.podium'),['#FFFFFF','#FFE7A3','#FFD15C'],20)},60)},
    done:ok=>{ui.pbD=false;if(!el.isConnected||gone)return;if(p||ok||RM()){pbFlip(gvRender);return}
      el.querySelector('.pedl').animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'});el.querySelector('.pedb').animate([{transform:'none'},{transform:'translateY(110%)'}],{duration:360,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=()=>{if(el.isConnected)pbFlip(gvRender)}}});
  /* Texten får ta mer plats än pelaren men aldrig gå utanför skärmen */
  if(p){const d=y0-el.querySelector('.pedb').getBoundingClientRect().top;if(d)l.style.marginBottom=(parseFloat(getComputedStyle(l).marginBottom)||0)+d+'px'}
  const fit=()=>{l.style.transform='';const r=l.getBoundingClientRect(),d=r.left<10?10-r.left:r.right>innerWidth-10?innerWidth-10-r.right:0;l.style.transform=d?`translateX(${d}px)`:''};fit();
  if(p){const x=wrHtml(`<button class="pedx" data-wr data-keep aria-label="${$t('Delete PB')}">${ico('trash',20)}</button>`);el.querySelector('.colsh').append(x);
    x.addEventListener('click',ev=>{ev.stopPropagation();const i=G.pb.indexOf(p);if(i<0)return;gone=1;wrEnd(w,true);G.pb.splice(i,1);gsave();vib(8);const fin=()=>{pbFlip(gvRender);showUndo($t('PB deleted'),()=>{G.pb.splice(Math.min(i,G.pb.length),0,p);gsave();pbFlip(gvRender)})};
      if(RM()){fin();return}el.querySelector('.pedl').animate([{opacity:1},{opacity:0}],{duration:160,fill:'forwards'});el.querySelector('.pedb').animate([{transform:'none'},{transform:'translateY(110%)'}],{duration:360,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=fin})}}
