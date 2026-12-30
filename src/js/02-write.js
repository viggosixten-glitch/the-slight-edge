/* ---------- Skriv direkt (v3.29) ----------
   Regel (ägaren 29 dec): ingen ruta när man skriver eller ändrar text. Raden växer fram där den ska ligga, och man skriver i den.
   Klart på tangentbordet eller ett tryck utanför sparar. Tömmer man något som fanns kommer det gamla tillbaka.
   wrOpen({row,fields:[{el,v,num,dec,max,ph,lbl,on}],save(v),done(saved),k}) gör texten i raden skrivbar där den står.
   Bara en sak i taget är öppen (WR). render(), cfRender() och gvRender() sparar det som är öppet innan de ritar om. */
let WR=null,wrP=null;
const WR_E='cubic-bezier(.32,.72,0,1)',WR_MS=460;
const wrHtml=h=>{const t=document.createElement('div');t.innerHTML=h;return t.firstElementChild};
/* En knapp går inte att skriva i. Den byts mot en likadan div, och tillbaka när man är klar */
function wrDiv(b){if(b.tagName!=='BUTTON')return{el:b,back(){}};
  const d=document.createElement('div');for(const a of b.attributes)if(!/^(data-(act|c|g|sm)|type|aria-label|aria-pressed|aria-expanded)$/.test(a.name))d.setAttribute(a.name,a.value);
  d.style.animation=b.style.animation='none';/* intoningen ska inte köras en gång till */while(b.firstChild)d.append(b.firstChild);b.replaceWith(d);
  return{el:d,back(){if(!d.isConnected)return;b.className=d.className;while(d.firstChild)b.append(d.firstChild);d.replaceWith(b)}}}
/* Belopp: siffrorna grupperas medan man skriver, som i resten av appen */
const wrDig=s=>String(s).replace(/\D/g,''),wrGrp=s=>{s=wrDig(s).slice(0,9);return s?Number(s).toLocaleString(curOf()[2]).replace(/\s/g,'\u00a0'):''};
const wrVal=f=>f.num?(f.dec?num(f.i.value):Number(wrDig(f.i.value))||0):f.i.value.replace(/\s+/g,' ').trim();
function wrSize(f){const i=f.i;if(f.m){f.m.textContent=i.value||i.placeholder||'0';return}
  if(i.tagName!=='TEXTAREA')return;const h0=i.offsetHeight;i.style.transition='none';i.style.height='0';let h=i.scrollHeight;const lh=parseFloat(getComputedStyle(i).lineHeight);if(lh)h=Math.max(1,Math.round((h-lh*.2)/lh))*lh;/* hela rader, exakt som texten */i.style.height=h+'px';
  if(f.sz&&Math.abs(h-h0)>1&&!RM()){i.style.height=h0+'px';i.offsetHeight;i.style.transition='';i.style.height=h+'px'}f.sz=1}
function wrField(f){const i=document.createElement(f.num||f.one?'input':'textarea');f.i=i;f.old=f.el.innerHTML;
  i.className='wri';if(i.tagName==='TEXTAREA')i.rows=1;i.maxLength=f.max||160;i.autocomplete='off';i.placeholder=f.ph||'';i.setAttribute('aria-label',f.lbl||f.ph||'');
  if(f.num)i.inputMode=f.dec?'decimal':'numeric';
  i.value=f.num&&!f.dec?wrGrp(f.v||''):f.v==null?'':f.v;f.el.textContent='';
  /* Siffror är precis så breda som det man skrivit */
  if(f.num||f.fit){const s=document.createElement('span');s.className='wrm';f.m=document.createElement('i');f.m.setAttribute('aria-hidden','true');s.append(f.m,i);f.el.append(s)}else f.el.append(i);
  i.addEventListener('input',()=>{
    if(i.tagName==='TEXTAREA'&&/\n/.test(i.value))i.value=i.value.replace(/\n+/g,' ');
    if(f.num&&!f.dec){const n=wrDig(i.value.slice(0,i.selectionStart)).length;i.value=wrGrp(i.value);let p=0,k=n;while(k&&p<i.value.length)if(/\d/.test(i.value[p++]))k--;try{i.setSelectionRange(p,p)}catch(e){}}
    wrSize(f);if(f.on)f.on(i.value)});
  i.wrz=()=>wrSize(f);wrSize(f)}
const wrFoc=i=>{try{i.focus({preventScroll:true});if(i.type!=='date')i.setSelectionRange(i.value.length,i.value.length)}catch(e){}};
function wrOpen(o){wrFlush();const w=WR={...o,live:true};
  w.fields.forEach(f=>{f.w=w;wrField(f)});w.row.classList.add('wron');
  w.last=e=>{if(e.key==='Escape'){e.stopPropagation();wrEnd(w,true);return}
    if(e.key!=='Enter'||e.isComposing)return;e.preventDefault();const l=w.fields.map(f=>f.i),k=l.indexOf(e.target);
    if(k>-1&&k<l.length-1)wrFoc(l[k+1]);else if(!(w.enter&&w.enter()))wrEnd(w)};
  w.out=()=>setTimeout(()=>{if(w.live&&!w.row.contains(document.activeElement))wrEnd(w)},0);
  w.row.addEventListener('keydown',w.last);w.row.addEventListener('focusout',w.out);
  const f=w.fields[w.at||0];w.fields.forEach((x,k)=>x.i.enterKeyHint=k<w.fields.length-1?'next':'done');if(f)wrFoc(f.i);
  return w}
function wrEnd(w,cancel){if(!w||!w.live)return;w.live=false;if(WR===w)WR=null;obTypeStop();
  const v=w.fields.map(wrVal),ok=!cancel&&w.save(v)!==false;
  w.row.removeEventListener('keydown',w.last);w.row.removeEventListener('focusout',w.out);
  const a=document.activeElement;if(a&&w.row.contains(a))a.blur();
  if(!w.keep){w.row.classList.remove('wron');w.fields.forEach((f,k)=>{f.el.innerHTML=ok?(f.show?f.show(v[k]):esc(v[k])):f.old})}
  if(w.done)w.done(ok,v)}
function wrFlush(){if(WR)wrEnd(WR)}
/* Ett tryck utanför sparar och gör inget annat, utom på plus- och tillbakaknappar */
const WR_OK='[data-act=addrem],[data-act=addtom],[data-page],.gback,[data-c=close],[data-c=addinv],[data-c=addfix]';
document.addEventListener('pointerdown',e=>{wrP=WR&&!WR.row.contains(e.target)?WR:null},true);
document.addEventListener('mousedown',e=>{if(WR&&e.target.closest&&(e.target.closest('[data-keep]')||e.target.closest(WR_OK)))e.preventDefault()},true);
document.addEventListener('click',e=>{const w=WR&&!WR.row.contains(e.target)?WR:null;if(!w&&!wrP)return;wrP=null;
  if(e.target.closest&&e.target.closest(WR_OK))return;if(w)wrEnd(w);noClick=Date.now();e.stopPropagation();e.preventDefault()},true);
/* Raden växer ur knappen den kom från, och allt under glider undan. from = knappens ruta innan raden sattes in. Baklänges när en tom rad försvinner */
function wrGrow(row,from,back,cb){
  const nx=[];for(let n=row.nextElementSibling;n;n=n.nextElementSibling)nx.push(n);
  const p=nx.find(n=>n.offsetHeight),t1=p&&p.getBoundingClientRect().top;let D=row.offsetHeight;
  if(p){row.style.display='none';D=t1-p.getBoundingClientRect().top;row.style.display=''}
  if(RM()){cb&&cb();return}
  const r=row.getBoundingClientRect();if(!from){const s=Math.min(44,r.height);from={left:r.left+r.width/2-s/2,top:r.top+(r.height-s)/2,width:s,height:s}}
  const ins=(t,x,b,l,q)=>`inset(${[t,x,b,l].map(v=>tkN(v)+'px').join(' ')} round ${q}px)`;
  const a=ins(from.top-r.top,r.right-from.left-from.width,r.bottom-from.top-from.height,from.left-r.left,Math.min(28,from.height/2)),b=ins(0,0,0,0,28);
  const o={duration:back?380:WR_MS,easing:WR_E,fill:'both'},dir=k=>back?k.reverse():k;
  const an=[row.animate(dir([{clipPath:a},{clipPath:b}]),o),/* tonas in de första bildrutorna, så att cirkeln inte syns dubbelt över pluset */row.animate(dir([{opacity:0},{opacity:1,offset:.14},{opacity:1}]),o),...nx.filter(n=>n.offsetHeight).map(n=>n.animate(dir([{translate:`0 ${-D}px`},{translate:'0 0'}]),o))];
  row.querySelectorAll('.dot,.mid,.cfd,.cfm,.cfa,.cfx,.exn,.qsets').forEach(n=>an.push(n.animate(dir([{opacity:0},{opacity:0,offset:.25},{opacity:1}]),o)));
  an[0].onfinish=()=>{cb&&cb();an.forEach(x=>x.cancel())}}

/* ---- To-do ---- */
const remPlus=()=>`<button class="rbtn" data-act="addrem" aria-label="${$t('New to-do')}">${ico('plus')}</button>`;
function wrRemNew(){
  if(WR&&WR.k==='rem+'&&!WR.fields[0].i.value.trim()){wrFoc(WR.fields[0].i);return}
  wrFlush();closeSw(openSw);
  const nil=document.querySelector('#app .tdnil'),ph=document.getElementById('remh'),b=ph&&ph.querySelector('.rbtn'),from=nil?null:b&&b.getBoundingClientRect(),id=newId();
  const row=wrHtml(remRow({id,t:''},0));if(!ph)return;
  let g=null,h0=0;if(nil){h0=nil.offsetHeight;const np=getComputedStyle(nil).padding;g=nil.getBoundingClientRect();nil.replaceWith(row);if(RM())nil.remove();else (nil.style.padding=np,ghost(nil,g)).animate([{opacity:1},{opacity:0}],{duration:130,fill:'forwards'}).onfinish=()=>nil.remove()}else ph.before(row);
  const d=wrDiv(row.querySelector('.habit'));vib(6);
  wrOpen({k:'rem+',row:d.el,fields:[{el:d.el.querySelector('.txt'),v:'',ph:$t('What needs doing?')}],
    save:([v])=>{if(!v)return false;S.rem.push({id,t:v});save()},
    done:ok=>{if(!row.isConnected)return;
      if(ok){d.back();row.replaceWith(wrHtml(remRow(tkX(id),0)));if(!ph.firstChild){flipRender()}return}
      if(nil){flipRender(()=>{ghost(row).animate([{opacity:1},{opacity:0}],{duration:180,fill:'forwards'}).onfinish=()=>row.remove()});return}
      const pr=ph.querySelector('.rbtn').getBoundingClientRect(),rr=row.getBoundingClientRect(),q=ph.getBoundingClientRect();
      wrGrow(row,{left:pr.left,top:rr.top+pr.top-q.top,width:pr.width,height:pr.height},true,()=>row.remove())}});
  if(nil){const D=row.offsetHeight-h0;for(let n=row.nextElementSibling;n;n=n.nextElementSibling)if(n.offsetHeight&&D)n.animate([{translate:`0 ${-D}px`},{translate:'0 0'}],{duration:WR_MS,easing:WR_E});row.animate([{opacity:0},{opacity:1}],{duration:260,delay:90,fill:'backwards'})}
  else wrGrow(row,from)}
/* Texten i en rad blir skrivbar där den står. b = knappen, el = texten */
function wrText(b,el,o){const d=wrDiv(b);return wrOpen({row:d.el,fields:[{el,v:o.v,max:o.max,ph:o.ph,on:o.on}],save:([v])=>v?o.save(v):false,done:ok=>{d.back();o.done&&o.done(ok)}})}
function wrRemEdit(id){const x=tkX(id),sw=tkSw(id),b=sw&&(sw.querySelector('.tkh')||sw.querySelector('button.habit'));if(!x||!b)return;wrFlush();
  const fit=()=>{if(TK[id]){tkFit(id);tkDraw(!!tkRaf)}},ro=TK[id]&&window.ResizeObserver?new ResizeObserver(fit):null;
  const w=wrText(b,b.querySelector('.txt'),{v:x.t,ph:$t('To-do'),save:v=>{x.t=v;save()},done:()=>{if(ro)ro.disconnect();fit()}});if(ro)ro.observe(w.row);fit()}
/* ---- Imorgon ---- */
function wrTomNew(){
  if(WR&&WR.k==='tom+'&&!WR.fields[0].i.value.trim()){wrFoc(WR.fields[0].i);return}
  wrFlush();closeSw(openSw);const had=(S.tom||[]).length;if(had&&!ui.tomOpen){ui.tomOpen=true;ui.tomAnim=true;flipRender()}
  const l=[...document.querySelectorAll('#app .swipe.tom')],hd=document.querySelector('#app .tomh'),id=newId();if(!hd)return;
  const row=wrHtml(tomRow({id,t:''}));(l[l.length-1]||hd).after(row);const d=wrDiv(row.querySelector('.habit'));vib(6);
  wrOpen({k:'tom+',row:d.el,fields:[{el:d.el.querySelector('.txt'),v:'',ph:$t('What needs doing tomorrow?')}],
    save:([v])=>{if(!v)return false;S.tom=[...(S.tom||[]),{id,t:v,d:addDays(today(),1)}];ui.tomOpen=true;save()},
    done:ok=>{if(!row.isConnected)return;if(ok){d.back();flipRender();return}wrGrow(row,null,true,()=>row.remove())}});
  wrGrow(row,null)}
function wrTomEdit(id){const x=(S.tom||[]).find(r=>r.id===id),b=document.querySelector(`#app .swipe.tom[data-id="${id}"]>button.habit`);if(!x||!b)return;
  wrText(b,b.querySelector('.txt'),{v:x.t,ph:$t('To-do'),save:v=>{x.t=v;save()}})}
/* ---- Checkar ---- */
function wrStep(id,k){const x=tkX(id),s=x&&x.st&&x.st[k],r=TK[id],b=r&&r.els[k];if(!s||!b)return;wrFlush();
  const fit=()=>{if(TK[id]){tkFit(id);tkGo()}},ro=window.ResizeObserver?new ResizeObserver(fit):null;
  const w=wrText(b,b.querySelector('span'),{v:s.t,ph:$t('Step'),save:v=>{s.t=v;save()},done:()=>{if(ro)ro.disconnect();fit()}});if(ro)ro.observe(w.row)}
/* ---- Ditt why, i bilden ---- */
const whyCls=t=>t.length>90?'l3':t.length>50?'l2':t.length<25?'l0':'';
function wrWhy(){const b=document.querySelector('#app .hwhy');if(!b||b.tagName!=='BUTTON')return;wrFlush();const add=b.classList.contains('add'),d=wrDiv(b),el=d.el;
  if(add){el.innerHTML=`<span></span><small>${$t('Why are you doing this?')}</small>`;el.classList.remove('add')}
  const cl=t=>{el.classList.remove('l0','l2','l3');const c=whyCls(t);if(c)el.classList.add(c)};cl(S.why||'');
  const w=wrOpen({row:el,fields:[{el:el.querySelector('span'),v:S.why||'',max:120,ph:$t('I do this because…'),on:t=>{cl(t);wrSize(w.fields[0])}}],
    save:([v])=>{if(!v)return false;S.why=v;const y=S.days[today()];if(y&&y.q&&y.a)y.a.why=v;save();vib(8)},
    done:ok=>{if(add&&!ok&&el.isConnected){el.innerHTML=`${ico('plus',16)}<span>${$t('Add your why')}</span>`;el.className='hwhy add'}d.back();if(add&&!RM()&&b.isConnected&&!ok)b.animate([{opacity:0},{opacity:1}],{duration:260})}});
  if(add&&!RM())el.animate([{opacity:0},{opacity:1}],{duration:320,easing:'ease-out'})}
