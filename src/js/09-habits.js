/* ================= PRINCIPER ================= */
let PR=null,PRD={},prSaveT=null;const prDirty=new Set();
/* Tre förslag första gången: en per typ, så att man ser vad som går. Försvinner när man har fler än Gym eller har valt bort dem. */
const PR_SUG=[{t:$t('Read 10 pages'),freq:'d',per:4},{t:$t('Deep work'),freq:'w',per:10,u:'h'},{t:$t('Run'),freq:'w',per:3,u:'n'}];
function prSugHTML(){if(PR.sugOff||PR.list.filter(p=>!p.gym).length)return '';
  return `<div class="psug"><div class="psh"><b>${$t('Start with one')}</b><button class="psx" data-pa="sugoff" aria-label="${$t('Hide suggestions')}">${ico('x',16)}</button></div><div class="psl">${PR_SUG.map((x,i)=>`<button class="psc" data-pa="sug" data-i="${i}"><span>${x.t}</span><small>${x.freq==='d'?$t('Every day'):$t(x.u==='h'?'{0} h a week':'{0} times a week',x.per)}</small></button>`).join('')}</div></div>`}
/* v3.15.4: blocken på Habits-sidan glider till sina nya platser när något läggs till (i stället för att hoppa) */
function prFlip(fn){const key=()=>{const m=new Map(),n={};document.querySelectorAll('#pr .pwrap>*').forEach(el=>{const b=el.id||el.classList[0]||el.tagName;n[b]=(n[b]||0)+1;m.set(b+n[b],el)});return m};
  const a=new Map();if(!RM())key().forEach((el,k)=>a.set(k,el.getBoundingClientRect().top));fn();if(RM())return;
  key().forEach((el,k)=>{if(!a.has(k)||!el.animate)return;const dy=a.get(k)-el.getBoundingClientRect().top;if(Math.abs(dy)>.5)el.animate([{translate:`0 ${dy}px`},{translate:'0 0'}],{duration:glideMs(dy),easing:GLIDE})})}
/* v3.15.4: förslagen tonas bort där de står medan resten glider på plats (i stället för att försvinna på en bildruta) */
function prSugOut(then){const el=document.querySelector('#pr .psug');if(!el||RM()||!el.animate){then();return}
  let g=null;prFlip(()=>{g=ghost(el);then()});g.animate([{opacity:1,transform:'none'},{opacity:0,transform:'scale(.97)'}],{duration:240,easing:'cubic-bezier(.4,0,1,1)',fill:'forwards'}).onfinish=()=>g.remove()}
function prSugAdd(i){const x=PR_SUG[i];if(!x)return;const n={id:'p'+newId(),t:x.t,kind:'main',freq:x.freq,per:x.per,gym:false,c:prNextCol(null),start:today()};if(x.u)n.u=x.u;PR.list.push(n);PR.sugOff=true;prsave();ui.hbDirty=true;vib(8);prSugOut(()=>{renderPr();const r=document.querySelector(`#pgin .prr[data-pid="${n.id}"]`);if(r&&r.animate&&!RM())r.animate([{opacity:0,transform:'translateY(6px)'},{opacity:1,transform:'none'}],{duration:320,easing:GLIDE})});gToast($t('Habit added'))}
function prFresh(){return{v:1,list:[{id:'pgym',t:'Gym',kind:'main',freq:'w',per:4,gym:true,start:today()}],asked:{}}}
function loadPR(o){if(o&&o.PR)PR=Object.assign(prFresh(),o.PR);PRD=(o&&o.PRD)||{}}
async function flushPR(){
  if(!loaded||!PR||!storageOK)return;prDirty.clear();
  await store.set('pr',{PR,PRD});
}
function prsave(mk){if(mk)prDirty.add(mk);clearTimeout(prSaveT);prSaveT=setTimeout(()=>{prSaveT=null;saving=saving.then(flushPR)},500)}
onHide(()=>{if(prSaveT){clearTimeout(prSaveT);prSaveT=null;flushPR()}});

const prGym=p=>p.freq==='w'&&!!p.gym;
/* Habits: färg per habit. Paletten nedan (v3.10). */
/* 15 tydligt olika färger (v3.10), ordnade som ett färghjul: läses vänster→höger, uppifrån och ned.
   Edges fyra brandfärger ingår: grön (Din edge), blå (Gym), violett (Habits) och sand-guld (Playbook),
   plus brandgradienternas ändar cyan och fuchsia. Inga nära dubbletter. Kolumn 0 i PCOL = dagens kolumn (längst till höger). */
const PGRID=[['edgegreen','16,201,90'],['mint','0,199,170'],['cyan','34,211,238'],
  ['edgeblue','37,99,235'],['indigo','94,92,230'],['edgeviolet','124,58,237'],
  ['fuchsia','217,70,239'],['hotpink','255,45,149'],['red','255,59,48'],
  ['crimson','160,20,50'],['orange','255,122,0'],['sand','240,185,105'],
  ['yellow','255,214,10'],['brown','162,132,94'],['graphite','142,142,150']];
const PCOL=[0,1,2].flatMap(j=>[0,1,2,3,4].map(r=>PGRID[r*3+(2-j)]));
/* Färger som byttes ut (v1.10 och v3.10) med sina gamla värden. En habit med gammal färg får den närmaste nya färgen
   som ingen annan habit redan har, så att två habits inte plötsligt blir likadana. */
const PCOLOLD={blue2:'10,132,255',lilac:'139,92,246',rose:'255,45,149',peach:'255,149,0',ice:'0,199,190',pink:'255,45,149',
  green:'0,150,80',turquoise:'0,199,190',petrol:'0,120,150',sky:'44,196,245',electric:'10,132,255',navy:'47,91,255',deeppurple:'110,30,220',violet:'139,92,246',magenta:'214,58,249',plum:'150,0,130',coral:'255,128,72'};
/* Gradient per färg (v3.10): vänster → höger, som sidornas brandfärger. Huvudfärgen (PGRID) används för toner, ringar och diagram. */
const PGRAD={edgegreen:['10,158,66','16,217,91'],mint:['0,178,146','52,226,196'],cyan:['6,182,212','34,211,238'],
  edgeblue:['37,99,235','34,211,238'],indigo:['80,78,206','132,124,248'],edgeviolet:['124,58,237','217,70,239'],
  fuchsia:['190,40,214','242,112,252'],hotpink:['236,28,120','255,98,172'],red:['228,36,40','255,100,74'],
  crimson:['136,12,42','198,44,74'],orange:['244,98,0','255,162,44'],sand:['232,150,78','244,207,130'],
  yellow:['248,186,0','255,228,84'],brown:['138,108,74','188,158,118'],graphite:['108,108,116','174,174,182']};
const pgOf=p=>{const c=(p&&p.c)||'';return PGRAD[c]||PGRAD[(PCOL.find(x=>x[0]===c)||PCOL[1])[0]]};
const hgOf=p=>{const g=pgOf(p);return `linear-gradient(90deg,rgb(${g[0]}),rgb(${g[1]}))`};
/* Namnets gradient: mörka toner lyfts som förut (htOf) så att namnet går att läsa mot svart */
const hgtOf=p=>{const g=pgOf(p);return `linear-gradient(90deg,${htOf(g[0])},${htOf(g[1])})`};
const pcNear=(rgb,used)=>{const a=rgb.split(',').map(Number),d=c=>{const b=c[1].split(',').map(Number);return (a[0]-b[0])**2*.3+(a[1]-b[1])**2*.59+(a[2]-b[2])**2*.11};
  const byDist=[...PCOL].sort((x,y)=>d(x)-d(y));return (byDist.find(c=>!used.includes(c[0]))||byDist[0])[0]};
/* Gradienten med låg täckning, för tomma rutor (v3.10.1) */
const hgaOf=(p,a)=>{const g=pgOf(p);return `linear-gradient(90deg,rgba(${g[0]},${a}),rgba(${g[1]},${a}))`};
const hcOf=p=>(PCOL.find(c=>c[0]===(p&&p.c))||PCOL[1])[1];
/* Namnets färg: mörka färger (mörkröd, djuplila, plommon …) lyfts lite mot vitt så namnet går att läsa mot svart */
const htOf=rgb=>{const c=rgb.split(',').map(Number),l=(0.2126*c[0]+0.7152*c[1]+0.0722*c[2])/255;if(l>=.32)return `rgb(${rgb})`;const k=Math.min(.45,(.32-l)*2.2);return `rgb(${c.map(v=>Math.round(v+(255-v)*k)).join(',')})`};
/* Ljusa färger får mörk text/bock ovanpå sig */
const hfOf=rgb=>{const [r,g,b]=rgb.split(',').map(Number);return (0.2126*r+0.7152*g+0.0722*b)/255>.72?'#08080B':'#fff'};
const prCnt=p=>p.freq==='w';
const prUnit=(p,n)=>p.u==='h'?(n===1?$t('hour'):$t('hours')):(n===1?$t('time'):$t('times'));
function prNextCol(skip){const used=PR.list.filter(p=>p!==skip).map(p=>p.c);return (PCOL.find(c=>!used.includes(c[0]))||PCOL[PR.list.length%PCOL.length])[0]}
/* Antal per dag lagras som upprepat id i dagens lista (bakåtkompatibelt: finns id = klar) */
function cnt(p,k){if(prGym(p))return (((G&&G.sess)||{})[k])?1:0;const m=PRD[k.slice(0,7)],a=m&&m[k];if(!a)return 0;let n=0;for(const x of a)if(x===p.id)n++;return n}
function isChk(p,k){return cnt(p,k)>0}
function setChk(p,k,on){
  if(prGym(p)){G.sess=G.sess||{};if(on)G.sess[k]=1;else delete G.sess[k];gsave();updGymHead();hbTouch(k);return}
  const mk=k.slice(0,7);PRD[mk]=PRD[mk]||{};const a=(PRD[mk][k]||[]).filter(x=>x!==p.id);
  if(on)a.push(p.id);
  if(a.length)PRD[mk][k]=a;else delete PRD[mk][k];prsave(mk);hbTouch(k);
}
function addCnt(p,k,d){
  if(prGym(p)){setChk(p,k,d>0);return}
  const mk=k.slice(0,7);PRD[mk]=PRD[mk]||{};const a=PRD[mk][k]||[];
  if(d>0)a.push(p.id);else{const i=a.lastIndexOf(p.id);if(i>-1)a.splice(i,1)}
  if(a.length)PRD[mk][k]=a;else delete PRD[mk][k];prsave(mk);hbTouch(k);
}
const wkStart=k=>addDays(k,-((parseKey(k).getDay()+6)%7));
function weekNo(k){const t=parseKey(k);t.setDate(t.getDate()+3-((t.getDay()+6)%7));const w1=new Date(t.getFullYear(),0,4,12);return 1+Math.round(((t-w1)/864e5-3+((w1.getDay()+6)%7))/7)}
function wkCount(p,k){const s=wkStart(k),t=today();let n=0;for(let i=0;i<7;i++){const d=addDays(s,i);if(d>=p.start&&d<=t)n+=cnt(p,d)}return n}
const dayDone=(p,k)=>p.freq==='w'?(isChk(p,k)||wkCount(p,k)>=p.per):isChk(p,k);
/* ---------- Habits i ringen (v3.24) ----------
   Habits-delen blir hel när tre habits är klara (ägarens beslut 27 dec), hur många man än har. Alla räknas lika: dagliga, veckomål och gym.
   Ett gympass räknas även om Gym-habiten är borttagen. */
const HBGOAL=3;
function hbCount(k){if(!PR)return 0;let n=0,gym=false;
  for(const p of PR.list){if(p.start>k)continue;if(prGym(p))gym=true;if(isChk(p,k))n++}
  return n+(!gym&&((G&&G.sess)||{})[k]?1:0)}
const hbLive=k=>Math.min(1,hbCount(k)/HBGOAL);
/* Passerade dagar låses (S.hp), så att kurvan inte ändras när man tar bort en habit */
function hbPart(k){const v=S.hp&&S.hp[k];return v==null?hbLive(k):Math.max(0,v)}
function hbSet(k){S.hp[k]=Math.round(hbLive(k)*1000)/1000}
function hbFreeze(all){if(!S.hp||!S.r3)return;const e=addDays(today(),all?-1:-2);let k=S.r3,c=0;for(;k<=e;k=addDays(k,1))if(S.hp[k]==null){hbSet(k);c++}if(c)save()}
/* Efter varje avbockning: låsta dagar räknas om, och ringen ritas om nästa gång Edge visas */
function hbTouch(k){if(S.hp&&S.hp[k]!=null)hbSet(k);ui.hbDirty=true;bumpBest();save()}
/* Idag och igår går alltid att bocka av – ingen fråga om igår, ingen låsning */
const canEditDay=k=>k===today()||k===addDays(today(),-1);
const prMin=()=>PR.list.reduce((m,p)=>p.start<m?p.start:m,today());
function prRate(p,from,to){
  const t=today(),s=from>p.start?from:p.start;if(s>to)return null;
  if(p.freq!=='w'){let n=0,d=0;for(let k=s;k<=to;k=addDays(k,1)){const c=isChk(p,k);if(k===t&&!c)continue;n++;if(c)d++}return n?d/n:null}
  let num=0,den=0;
  for(let w=wkStart(s);w<=to;w=addDays(w,7)){const we=addDays(w,6),a=w>s?w:s,b=we<to?we:to;let c=0;
    for(let k=a;k<=b;k=addDays(k,1))c+=cnt(p,k);
    const nd=diffDays(a,we)+1,tg=p.u==='h'?p.per*nd/7:Math.min(p.per,nd);if(we>=t&&c<tg)continue;num+=Math.min(c,tg);den+=tg}
  return den?num/den:null;
}

const DL=[1,2,3,4,5,6,0].map(i=>DOW[i][0]);
function prRow(p,k){
  const on=isChk(p,k),w=p.freq==='w',lock=!canEditDay(k),wc=w?wkCount(p,k):0,meta=[];
  if(w)meta.push($t(p.gym?'{0}× a week, counts workouts':'{0}× a week',p.per));else if(p.kind==='main')meta.push($t('Every day'));
  if(p.kind==='exp'){const dn=diffDays(p.start,today())+1;meta.push(dn>14?$t('Experiment finished'):$t('Experiment, day {0} of 14',dn))}
  return `<button class="prow${on?' on':''}${w&&wc>=p.per?' wkdone':''}${lock?' lock':''}${ui.ppop===p.id?' pop':''}" data-pid="${p.id}" data-press="1" aria-pressed="${on}">
    <span class="pck">${CHECK}</span><span class="ptx">${esc(p.t)}<small>${meta.join(' · ')}</small></span>${w?`<span class="pwk">${wc}<small>/${p.per}</small></span>`:''}</button>`;
}
function expRes(p){
  const dn=diffDays(p.start,today())+1;if(dn<=14)return '';
  const e=addDays(p.start,13);let held=0;for(let k=p.start;k<=e;k=addDays(k,1))held+=p.freq==='w'?cnt(p,k):isChk(p,k)?1:0;
  const mains=PR.list.filter(q=>q.kind==='main');
  const avg=(a,b)=>{const r=mains.map(q=>prRate(q,a,b)).filter(v=>v!==null);return r.length?Math.round(r.reduce((s,v)=>s+v,0)/r.length*100):null};
  const before=avg(addDays(p.start,-14),addDays(p.start,-1)),during=avg(p.start,e);
  let s=p.freq==='w'?`<b>${$t('{0} {1} in 14 days.',held,prUnit(p,held))}</b>`:`<b>${$t('You kept it {0} of 14 days.',held)}</b>`;
  if(during!==null&&before!==null)s+=` ${$t(during>before?'Your habits went better during the experiment:':during<before?'Your habits went worse during the experiment:':'Your habits went the same during the experiment:')} <b>${before}% → ${during}%</b>.`;
  else if(during!==null)s+=` ${$t('Your habits during the experiment:')} <b>${during}%</b>.`;
  return `<div class="pres">${s}<br><button class="pmove" data-pa="move" data-pid="${p.id}">${ARROW}${$t('Move to habits')}</button></div>`;
}
/* Rutorna tonas successivt ju längre bak i tiden (v3.15), svagast längst bak där namnet ligger, så att texten inte störs */
const PFO=[.2,.3,.42,.56,.72,.88];
const prSeen={done:new Set(),init:false,ring:{}};
function prRing(p,wc){
  const C=2*Math.PI*18,f=Math.min(1,wc/p.per),off=(C*(1-f)).toFixed(2),prev=prSeen.ring[p.id],an=prev!==undefined&&prev!==off&&!ui.pdry;
  if(!ui.pdry)prSeen.ring[p.id]=off;
  const mid=wc>=p.per?`<svg class="ck" viewBox="0 0 24 24" fill="none" aria-hidden="true" style="position:relative;transform:none"><path d="M5 12.5l4.2 4.2L19 7" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>`:`<b>${wc}</b>`;
  return `<i class="pc pwr${an?' anim':''}"${an?` style="--o0:${prev}"`:''} aria-hidden="true"><svg viewBox="0 0 40 40"><defs><linearGradient id="prg-${p.id}" gradientUnits="userSpaceOnUse" x1="0" y1="0" x2="0" y2="40"><stop offset="0" stop-color="rgb(${pgOf(p)[0]})"/><stop offset="1" stop-color="rgb(${pgOf(p)[1]})"/></linearGradient></defs><circle class="tk" cx="20" cy="20" r="18" fill="none" stroke-width="4"/><circle class="pg" cx="20" cy="20" r="18" fill="none" stroke="url(#prg-${p.id})" stroke-width="4" stroke-linecap="round" stroke-dasharray="${C.toFixed(2)}" stroke-dashoffset="${off}"${f?'':' opacity="0"'}/></svg>${mid}</i>`;
}
/* Hur många missade dagar i rad som slutar på dagen k (dagliga habits). base: dagen k själv räknas som missad (1) eller inte (0).
   Används för "Never miss twice": dagen efter en miss är en comeback och dagens ruta andas. */
function missRun(p,k,base){let m=base,d=base?addDays(k,-1):k;
  for(let i=0;i<3&&d>=p.start&&d<today();i++,d=addDays(d,-1)){if(isChk(p,d))break;m++}return m}
function histSpan(){
  const t=today(),y=addDays(t,-1),c=addDays(t,7*ui.pwk),days=[...Array(9)].map((_,i)=>addDays(c,i-7)),k=ui.pday==='y'?y:t;
  const act=PR.list.filter(p=>p.start<=days[8]),main=act.filter(p=>p.kind==='main'),exp=act.filter(p=>p.kind==='exp');
  const fo=i=>i<6?` style="opacity:${PFO[i]}"`:'';
  const head=`<div class="prh" aria-hidden="true">${days.map((d,i)=>{const wd=parseKey(d).getDay();return `<span class="wkd${wd===0?' sun':''}${d>t?' fu':''}${d===t?' td':''}">${DL[(wd+6)%7]}<em>${+d.slice(8)}</em></span>`}).join('')}</div>`;
  const fk=days[7],row=p=>{
    const w=prCnt(p),wc=w?wkCount(p,fk):0,done=w?wc>=p.per:isChk(p,fk);
    const fresh=done&&!prSeen.done.has(p.id)&&prSeen.init,undone=!done&&prSeen.done.has(p.id)&&prSeen.init,cells=days.map((d,i)=>{
      if(i===8&&w)return prRing(p,wc);
      if(d<p.start)return '<i class="pc pre"></i>';if(d>t)return `<i class="pc fut"${fo(i)}></i>`;
      const n=cnt(p,d),pop=ui.ppop===p.id+d?' pop':'';let st=n?'on':d===k?'pend':'miss';
      if(!w&&!n&&d===k&&missRun(p,addDays(d,-1),0))st+=' cb';
      return `<i class="pc ${st}${pop}" data-k="${d}"${fo(i)}>${w&&(n>1||(n===1&&p.u==='h'))?`<b>${n}</b>`:''}</i>`}).join('');
    prNext.done[done?'add':'delete'](p.id);
    const lab=w?$t('{0} of {1} {2} this week',wc,p.per,prUnit(p,p.per)):$t(isChk(p,k)?(k===t?'done today':'done yesterday'):k===t?'not done today':'not done yesterday');
    return `<div class="prr${w?' rg':''}${done?' done':''}${fresh?' fresh':''}${undone?' undone':''}" style="--hc:${hcOf(p)};--hg:${hgOf(p)};--hgs:${hgaOf(p,.16)};--hgo:${hgaOf(p,.55)};--hgf:${hgaOf(p,.2)};--hgt:${hgtOf(p)};--hf:${hfOf(hcOf(p))};--ht:${htOf(hcOf(p))}" data-press="1" data-pid="${p.id}" tabindex="0" role="button" aria-label="${esc(p.t)}, ${lab}"><span class="prn">${esc(p.t)}</span>${cells}</div>`};
  const prNext={done:new Set()};
  const html=head+main.map(row).join('')+(exp.length?'<div class="prx">'+$t('Experiment')+'</div>'+exp.map(row).join(''):'');
  if(!ui.pdry){prSeen.done=prNext.done;prSeen.init=true}
  return {label:`${dlabel(days[0])} – ${dlabel(days[8])}`,prev:days[0]>prMin(),next:ui.pwk<0,html};
}
function histMonth(){
  const b=parseKey(today()),d=new Date(b.getFullYear(),b.getMonth()+ui.pmo,1,12),mk=keyOf(d).slice(0,7),t=today();
  const n=new Date(d.getFullYear(),d.getMonth()+1,0).getDate(),days=[...Array(n)].map((_,i)=>mk+'-'+pad(i+1));
  const list=PR.list.filter(p=>p.start<=days[n-1]);
  const rows=list.map(p=>{let c=0;const cells=days.map(k=>{if(k<p.start)return '<i class="pre"></i>';if(k>t)return '<i class="fut"></i>';const on=isChk(p,k);if(on)c++;return `<i class="${on?'on':''}"></i>`}).join('');
    return `<div class="pgn"><span>${esc(p.t)}</span><b>${c}</b></div><div class="pmon" style="grid-template-columns:repeat(${n},1fr)">${cells}</div>`}).join('');
  const nm=MON[d.getMonth()];
  return {label:nm[0].toUpperCase()+nm.slice(1)+' '+d.getFullYear(),prev:mk>prMin().slice(0,7),next:ui.pmo<0,html:rows||'<p class="note">'+$t('No habits this month.')+'</p>'};
}
function prLine(from){
  const t=today(),daily=PR.list.filter(p=>p.freq!=='w');if(!daily.length)return '';
  const s0=daily.reduce((m,p)=>p.start<m?p.start:m,t),s=from>s0?from:s0,pts=[];
  for(let k=s;k<=t;k=addDays(k,1)){const act=daily.filter(p=>p.start<=k);if(!act.length)continue;if(k===t&&!act.some(p=>isChk(p,k)))continue;pts.push([k,act.filter(p=>isChk(p,k)).length/act.length])}
  if(!pts.length)return '';
  const W=320,H=150,L=42,R=10,T=10,B=22,n=pts.length;
  const X=i=>L+(n>1?i/(n-1):.5)*(W-L-R),Y=v=>T+(1-v)*(H-T-B);
  const d=pts.map((p,i)=>(i?'L':'M')+X(i).toFixed(1)+' '+Y(p[1]).toFixed(1)).join('');
  const area=n>1?`<path d="${d}L${X(n-1).toFixed(1)} ${H-B}L${X(0).toFixed(1)} ${H-B}Z" fill="url(#pla)"/>`:'';
  const grid=[0,.5,1].map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#2A2A32" stroke-width="1"/><text x="${L-6}" y="${Y(v)+3.5}" fill="#A2A1AB" font-size="11" font-weight="700" font-family="inherit" text-anchor="end">${v*100} %</text>`).join('');
  return `<svg viewBox="0 0 ${W} ${H}" role="img" aria-label="${$t('Share of daily habits done per day')}">
    <defs><linearGradient id="pla" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#8B5CF6" stop-opacity=".45"/><stop offset="1" stop-color="#8B5CF6" stop-opacity="0"/></linearGradient></defs>
    ${grid}${area}${n>1?`<path d="${d}" fill="none" stroke="#B794FF" stroke-width="2.6" stroke-linejoin="round" stroke-linecap="round" pathLength="1" class="draw"/>`:''}
    <circle cx="${X(n-1)}" cy="${Y(pts[n-1][1])}" r="5" fill="#F5F4F7" class="popin" style="animation-delay:.8s"/>
    <text x="${L}" y="${H-5}" fill="#A2A1AB" font-size="11" font-weight="700" font-family="inherit">${dlabel(pts[0][0])}</text>
    <text x="${W-R}" y="${H-5}" fill="#F5F4F7" font-size="11" font-weight="700" font-family="inherit" text-anchor="end">${$t('Today')}</text></svg>`;
}
function prAnalysis(){
  const t=today(),r=ui.prr,from=r==='all'?prMin():addDays(t,-(+r-1));
  const bars=PR.list.map(p=>({p,v:prRate(p,from,t)})).filter(x=>x.v!==null);
  const avg=bars.length?Math.round(bars.reduce((s,x)=>s+x.v,0)/bars.length*100):null;
  const best=bars.length?bars.reduce((a,b)=>b.v>a.v?b:a):null;
  const col=v=>'#8B5CF6';
  return `<section class="pcard"><div class="row"><div class="h2">${$t('Analysis')}</div><div class="seg">${[['7','7 d'],['30','30 d'],['all',$t('All')]].map(([k,l])=>`<button data-pa="rr" data-r="${k}" class="${r===k?'on':''}">${l}</button>`).join('')}</div></div>
    ${bars.length?`<div class="psum"><div><b>${avg} %</b><span>${$t('Average')}</span></div><div><b>${Math.round(best.v*100)} %</b><span>${$t('Strongest')}: ${esc(best.p.t.length>22?best.p.t.slice(0,21)+'…':best.p.t)}</span></div></div>
    <div class="pbars">${bars.map(x=>`<div><div class="pbl"><span>${esc(x.p.t)}</span><b>${Math.round(x.v*100)} %</b></div><div class="pbt"><i style="width:${Math.max(2,x.v*100)}%;background:${col(x.v)}"></i></div></div>`).join('')}</div>
    <div class="plc">${prLine(from)}</div>${PR.list.some(p=>p.freq!=='w')?'<p class="note">'+$t('The line shows the share of your daily habits you completed each day.')+'</p>':''}`
    :'<p class="note" style="margin-top:12px">'+$t('The analysis fills in once you have checked off a few days.')+'</p>'}</section>`;
}
function renderPr(){
  const el=document.getElementById('pr');if(!el||!PR)return;
  const t=today(),dt=parseKey(t),hv=histSpan(),fin=PR.list.filter(p=>p.kind==='exp'&&diffDays(p.start,t)>=14);
  let h=`<div class="pwrap"><div class="phd"><button class="padd" data-pa="add" aria-label="${$t('New habit')}">${ico('plus')}</button></div>`;
  if(!PR.list.length)h+=`<div class="pempty"><b>${$t('Add your first habit')}</b></div>`;
  else h+=`<div class="pgrid" id="pgrid"><div class="pgin ppat" id="pgin">${hv.html}</div></div>${ui.pwk?`<button class="pback" data-pa="now">${hv.label} · ${$t('Back to today')}</button>`:''}`;
  if(PR.list.length&&!Object.keys(PRD).length&&!Object.keys((G&&G.sess)||{}).length)h+=`<p class="ehint">${$t('Tap today’s box when it’s done. The ring counts the week. Hold a row to edit it.')}</p>`;
  h+=prSugHTML();
  h+=fin.map(expRes).join('')+prChart()+'</div>';
  el.innerHTML=h;ui.pchAnim=false;
  if(prEd){el.appendChild(prEd.ov);prFade(false)}
}
/* ---------- Mönster: linjediagram, en mjuk linje per habit (% av mål, rullande 7 dagar) ---------- */
let PCH=null;
function prSeries(p,days){
  const t=today();
  return days.map(k=>{if(k<p.start||k>t)return null;
    const a=addDays(k,-6),s=a>p.start?a:p.start,n=diffDays(s,k)+1;
    if(p.freq==='w'){let c=0;for(let d=s;d<=k;d=addDays(d,1))c+=cnt(p,d);return Math.min(1,c/Math.max(1e-9,p.per*n/7))}
    let c=0,m=0;for(let d=s;d<=k;d=addDays(d,1)){const on=isChk(p,d);if(d===t&&!on)continue;m++;if(on)c++}
    return m?c/m:null});
}
/* Kubisk B-spline: kurvan går nära punkterna men har aldrig några hörn (C2-kontinuerlig),
   och håller sig alltid inom punkternas spann – alltså aldrig under 0 % eller över 100 %. */
const bPad=a=>[a[0],a[0],...a,a[a.length-1],a[a.length-1]];
function bsplinePath(pts){
  if(!pts.length)return '';if(pts.length===1)return `M${pts[0][0]} ${pts[0][1]}`;
  const q=bPad(pts),f=v=>v.toFixed(1),S=i=>[(q[i-1][0]+4*q[i][0]+q[i+1][0])/6,(q[i-1][1]+4*q[i][1]+q[i+1][1])/6];
  let st=S(1),d=`M${f(st[0])} ${f(st[1])}`;
  for(let i=1;i<q.length-2;i++){const c1=[(2*q[i][0]+q[i+1][0])/3,(2*q[i][1]+q[i+1][1])/3],c2=[(q[i][0]+2*q[i+1][0])/3,(q[i][1]+2*q[i+1][1])/3],e=S(i+1);
    d+=`C${f(c1[0])} ${f(c1[1])} ${f(c2[0])} ${f(c2[1])} ${f(e[0])} ${f(e[1])}`}
  return d;
}
/* Kurvans värde vid dag i (för punkterna när man drar fingret) */
function bsplineAt(v,i){if(v[i]==null)return null;let a=i,b=i;while(a>0&&v[a-1]!=null)a--;while(b<v.length-1&&v[b+1]!=null)b++;
  const seg=v.slice(a,b+1),q=bPad(seg),k=i-a+2;return (q[k-1]+4*q[k]+q[k+1])/6}
function prChart(){
  const list=PR.list.filter(p=>p.kind==='main');if(!list.length)return '';
  const t=today(),r=ui.pcr||'30',s0=list.reduce((m,p)=>p.start<m?p.start:m,t);
  /* Diagrammet syns först när det finns en vecka att visa */
  if(diffDays(s0,t)<6)return '';
  let from=r==='all'?s0:addDays(t,-(+r-1));if(r!=='all'&&from<s0&&diffDays(s0,t)>=1)from=s0;if(diffDays(from,t)<1)from=addDays(t,-1);
  const days=[];for(let k=from;k<=t;k=addDays(k,1))days.push(k);
  const el=document.getElementById('pr'),W=Math.round(Math.min(520,(el&&el.getBoundingClientRect().width)||360))-36,H=Math.max(100,Math.round(innerHeight/6)); /* 1/6 av skärmens höjd */
  const L=34,R=10,T=12,B=24,X=i=>L+(days.length>1?i/(days.length-1):.5)*(W-L-R),Y=v=>T+(1-v)*(H-T-B);
  /* Linjerna jämnas ut (gaussisk utjämning) innan kurvan ritas, så de blir runda i stället för sicksack. Avläsningen visar de riktiga värdena. */
  const sig=r==='7'?1.1:Math.max(1.8,days.length/18),rad=Math.ceil(sig*2.5);
  const soft=v=>v.map((x,i)=>{if(x==null)return null;let a=0,w=0;for(let j=-rad;j<=rad;j++){const y=v[i+j];if(y==null)continue;const k=Math.exp(-(j*j)/(2*sig*sig));a+=y*k;w+=k}return a/w});
  const series=list.map(p=>{const v=prSeries(p,days),sv=soft(v),ok=v.filter(y=>y!=null);
    return {id:p.id,t:p.t,c:hcOf(p),g:pgOf(p),gt:hgtOf(p),v,sv,cv:sv.map((_,i)=>bsplineAt(sv,i)),avg:ok.length?ok.reduce((a,b)=>a+b,0)/ok.length:null}});
  /* Fokus: den habit man tryckt på, annars den starkaste under perioden */
  const ranked=series.filter(x=>x.avg!=null).sort((a,b)=>b.avg-a.avg);
  const fo=(ui.phl&&series.find(x=>x.id===ui.phl))||ranked[0]||series[0];
  PCH={days,series,X,Y,W,H,L,R,T,B,ranked,fo,r};
  const hl=fo.id,an=ui.pchAnim&&!RM();
  const grid=[0,.5,1].map(v=>`<line x1="${L}" x2="${W-R}" y1="${Y(v)}" y2="${Y(v)}" stroke="#24242B" stroke-width="1"/><text x="${L-7}" y="${Y(v)+3.5}" fill="#8E8D98" font-size="11" font-weight="700" font-family="inherit" text-anchor="end">${v*100} %</text>`).join('');
  series.forEach(x=>{const segs=[];let cur=[];x.sv.forEach((v,i)=>{if(v==null){if(cur.length)segs.push(cur);cur=[]}else cur.push([X(i),Y(v)])});if(cur.length)segs.push(cur);x.segs=segs;x.d=segs.map(bsplinePath).join('')});
  /* Linjen i fokus ritas sist, så att den ligger överst */
  const paths=[...series.filter(x=>x.id!==hl),...series.filter(x=>x.id===hl)].map(x=>{const si=series.indexOf(x);if(!x.d)return '';const on=x.id===hl;
    return `<path class="pchl${an?' anim':''}" data-sid="${x.id}" d="${x.d}" fill="none" stroke="url(#pcg${si})" stroke-width="${on?3.4:2}" stroke-linecap="round" stroke-linejoin="round" pathLength="1" style="opacity:${on?1:.22};${an?`animation-delay:${si*70}ms`:''}"/>`}).join('');
  /* Linjerna har habitens gradient (v3.10.1): vänster → höger över hela diagrammet, samma riktning som färgrutorna */
  const defs=`<defs>${series.map((x,si)=>`<linearGradient id="pcg${si}" gradientUnits="userSpaceOnUse" x1="${L}" y1="0" x2="${W-R}" y2="0"><stop offset="0" stop-color="rgb(${x.g[0]})"/><stop offset="1" stop-color="rgb(${x.g[1]})"/></linearGradient>`).join('')}</defs>`;
  const RS=['7','30','all'],seg=[['7',$t('7 days')],['30',$t('30 days')],['all',$t('All')]].map(([k,l])=>`<button data-pa="pcr" data-r="${k}" class="${r===k?'on':''}" role="tab" aria-selected="${r===k}">${l}</button>`).join('');
  const gl=prGlow(fo,series.indexOf(fo),an?' style="animation:fade .5s ease .85s both"':'');
  return `<section class="pch" id="pch">${prHead(fo)}
    <div class="pchw" id="pchw" style="height:${H}px"><svg viewBox="0 0 ${W} ${H}" width="100%" height="${H}" preserveAspectRatio="none" role="img" aria-label="${esc(prAria(series))}">${defs}${grid}${gl}${paths}
      <text x="${L}" y="${H-6}" fill="#8E8D98" font-size="11" font-weight="700" font-family="inherit">${dlabel(days[0])}</text><text x="${W-R}" y="${H-6}" fill="#F5F4F7" font-size="11" font-weight="700" font-family="inherit" text-anchor="end">${$t('Today')}</text>
      <g id="pchx"></g></svg><div class="pcht" id="pcht" hidden></div></div><div class="jseg" role="tablist" id="pseg" style="--ji:${RS.indexOf(r)};${prTint(fo)}">${seg}<i class="jind" aria-hidden="true"></i></div></section>`;
}
function prPick(id){if(!PCH||!id)return;const cur=PCH.fo&&PCH.fo.id;if(id===cur)return;ui.phl=id;prFocus();vib(6)}
/* Rubriken: "Strongest · Read 10 pages · 86 %". Platsen bland habits, namnet i habitens gradient, snittet för perioden. */
function prHead(fo){const P=PCH,n=P.ranked.length,i=P.ranked.indexOf(fo);
  const k=n<2||i<0?'':i===0?$t('Strongest')+' · ':i===n-1?$t('Weakest')+' · ':$t('#{0} of {1}',i+1,n)+' · ';
  return `<div class="jlab pchh" id="pchh" aria-live="polite">${k}<b class="pchn" style="--hgt:${fo.gt}">${esc(fo.t)}</b>${fo.avg!=null?` · <b>${Math.round(fo.avg*100)} %</b>`:''}</div>`}
/* Flikens linje och ljus i habitens färger (mitten av gradienten till ljuset) */
function prTint(fo){const a=fo.g[0].split(',').map(Number),b=fo.g[1].split(',').map(Number),m=a.map((v,j)=>Math.round((v+b[j])/2)).join(',');
  return `--jc:${m};--jg:linear-gradient(90deg,rgb(${fo.g[0]}),rgb(${fo.g[1]}))`}
/* Ljuset under linjen i fokus: samma teknik som Your journey (ytan ovanför linjen suddas på höjden och alfa mappas om),
   klippt till ytan under linjen och med habitens gradient. */
function prGlow(x,si,st){const P=PCH;if(!x||!x.segs||!x.segs.length)return '<g class="pchg"></g>';
  const f=z=>z.toFixed(1),yb=P.Y(0),id='pgl'+(++cfUid);
  const area=x.segs.map(sg=>bsplinePath(sg)+`L${f(sg[sg.length-1][0])} ${f(yb)}L${f(sg[0][0])} ${f(yb)}Z`).join('');
  const up=x.segs.map(sg=>bsplinePath(sg)+`L${f(sg[sg.length-1][0])} -80L${f(sg[0][0])} -80Z`).join('');
  return `<g class="pchg"${st||''}><defs><clipPath id="${id}c"><path d="${area}"/></clipPath>
    <filter id="${id}b" filterUnits="userSpaceOnUse" x="0" y="-80" width="${P.W}" height="${P.H+80}" color-interpolation-filters="sRGB"><feGaussianBlur stdDeviation="0 ${jGlowSig}"/><feComponentTransfer><feFuncA type="table" tableValues="${jGlowTab()}"/></feComponentTransfer></filter></defs>
    <g clip-path="url(#${id}c)"><path d="${up}" fill="url(#pcg${si})" filter="url(#${id}b)"/></g></g>`}
function prAria(series){return $t('Pattern per habit.')+' '+series.map(x=>`${x.t} ${x.avg!=null?Math.round(x.avg*100)+' %':$t('no data')}`).join(', ')}
/* Byt fokus utan att rita om allt: linjerna tonas, ljuset och rubriken byts, flikens färg följer med */
function prFocus(){
  const old=document.getElementById('pch');if(!old)return;const tmp=document.createElement('div');tmp.innerHTML=prChart();const nw=tmp.firstElementChild;if(!nw)return;
  const fo=PCH.fo.id,svg=old.querySelector('svg'),gx=old.querySelector('#pchx');
  old.querySelectorAll('.pchl').forEach(pa=>{const on=pa.dataset.sid===fo;pa.style.opacity=on?'1':'.22';pa.setAttribute('stroke-width',on?3.4:2)});
  const fp=old.querySelector(`.pchl[data-sid="${fo}"]`);if(fp&&gx)svg.insertBefore(fp,gx);
  const og=old.querySelector('.pchg'),ng=nw.querySelector('.pchg');if(og&&ng){ng.classList.add('sw');og.replaceWith(ng)}
  const oh=old.querySelector('#pchh'),nh=nw.querySelector('#pchh');if(oh&&nh){nh.classList.add('sw');oh.replaceWith(nh)}
  const os=old.querySelector('#pseg'),ns=nw.querySelector('#pseg');if(os&&ns)os.setAttribute('style',ns.getAttribute('style'));
  const sv=nw.querySelector('svg');if(sv&&svg)svg.setAttribute('aria-label',sv.getAttribute('aria-label'));
}
/* Byt period: fliken glider, rubriken och diagrammet ritas om (linjerna ritas fram) */
function prRange(r){
  ui.pcr=r;const old=document.getElementById('pch');if(!old){renderPr();return}vib(6);
  const os=old.querySelector('#pseg');ui.pchAnim=true;const tmp=document.createElement('div');tmp.innerHTML=prChart();ui.pchAnim=false;const nw=tmp.firstElementChild;if(!nw)return;
  if(os){os.querySelectorAll('[data-pa=pcr]').forEach(b=>{const on=b.dataset.r===r;b.classList.toggle('on',on);b.setAttribute('aria-selected',on)});os.setAttribute('style',nw.querySelector('#pseg').getAttribute('style'))}
  old.querySelector('#pchh').replaceWith(nw.querySelector('#pchh'));old.querySelector('#pchw').replaceWith(nw.querySelector('#pchw'));
}
/* Dra fingret längs diagrammet: linje + datum + varje habits värde. Tryck på en linje: lyft fram den. */
function prChartAt(clientX,show){
  const w=document.getElementById('pchw'),gx=document.getElementById('pchx'),tip=document.getElementById('pcht');if(!w||!PCH||!gx)return null;
  const b=w.getBoundingClientRect(),sx=PCH.W/b.width,x=(clientX-b.left)*sx,n=PCH.days.length;
  const i=Math.max(0,Math.min(n-1,Math.round((x-PCH.L)/((PCH.W-PCH.L-PCH.R)/Math.max(1,n-1)))));
  if(!show){gx.innerHTML='';tip.hidden=true;return i}
  const X=PCH.X(i),hl=PCH.fo&&PCH.fo.id,f=(X-PCH.L)/Math.max(1,PCH.W-PCH.L-PCH.R),mix=g=>{const a=g[0].split(',').map(Number),c=g[1].split(',').map(Number);return a.map((v,j)=>Math.round(v+(c[j]-v)*f)).join(',')};
  gx.innerHTML=`<line x1="${X}" x2="${X}" y1="${PCH.T}" y2="${PCH.H-PCH.B}" stroke="rgba(255,255,255,.35)" stroke-width="1"/>`+
    PCH.series.map(sr=>sr.v[i]==null?'':`<circle cx="${X}" cy="${PCH.Y(sr.cv[i])}" r="4" fill="rgb(${mix(sr.g)})" stroke="#08080B" stroke-width="2" opacity="${hl&&hl!==sr.id?.2:1}"/>`).join('');
  const rows=PCH.series.filter(sr=>sr.v[i]!=null).sort((a,c)=>c.v[i]-a.v[i]);
  tip.innerHTML=`<span class="pchd">${i===n-1?$t('Today'):dlabel(PCH.days[i])}</span>`+rows.map(sr=>`<span style="opacity:${hl&&hl!==sr.id?.35:1}"><i style="background:linear-gradient(135deg,rgb(${sr.g[0]}),rgb(${sr.g[1]}))"></i>${esc(sr.t)}<b>${Math.round(sr.v[i]*100)} %</b></span>`).join('');
  tip.hidden=false;const left=X/sx>b.width/2;tip.style.left=left?'8px':'';tip.style.right=left?'':'8px';
  return i;
}
/* Närmaste linje vid en punkt i diagrammet (within = max avstånd i px, annars vilken som helst) */
function prNearest(cx,cy,within){const w=document.getElementById('pchw');if(!w||!PCH)return null;const b=w.getBoundingClientRect(),i=prChartAt(cx,false),y=(cy-b.top)*(PCH.H/b.height);
  let best=null,bd=within?within*(PCH.H/b.height):1e9;PCH.series.forEach(sr=>{const v=sr.cv[i];if(v==null)return;const d=Math.abs(PCH.Y(v)-y);if(d<bd){bd=d;best=sr.id}});return best}
/* Förhandsvisa vilken linje som får fokus när man släpper (bara opacity och tjocklek, ingen omritning) */
function prPreview(id){document.querySelectorAll('#pchw .pchl').forEach(pa=>{const on=pa.dataset.sid===id;pa.style.opacity=on?'1':'.22';pa.setAttribute('stroke-width',on?3.4:2)})}
function prChartInit(el){
  let cs=null;
  /* Håll i diagrammet och dra till linjen du vill ha, släpp där: den får fokus */
  el.addEventListener('touchmove',e=>{if(cs&&cs.pick)e.preventDefault()},{passive:false});
  el.addEventListener('pointerdown',e=>{const w=e.target.closest('#pchw');if(!w||e.button>0)return;cs={x:e.clientX,y:e.clientY,id:e.pointerId,scrub:false,t:Date.now()};
    const c0=cs;cs.hold=setTimeout(()=>{if(cs!==c0||c0.scrub)return;c0.pick=true;vib(10);try{w.setPointerCapture(c0.id)}catch(_){}c0.sel=prNearest(c0.x,c0.y,0);if(c0.sel)prPreview(c0.sel)},420)});
  el.addEventListener('pointermove',e=>{if(!cs||e.pointerId!==cs.id)return;
    if(cs.pick){const id=prNearest(e.clientX,e.clientY,0);if(id&&id!==cs.sel){cs.sel=id;prPreview(id);vib(4)}return}
    const dx=e.clientX-cs.x,dy=e.clientY-cs.y;
    if(!cs.scrub){if(Math.abs(dx)>6&&Math.abs(dx)>Math.abs(dy)){clearTimeout(cs.hold);cs.scrub=true;try{document.getElementById('pchw').setPointerCapture(e.pointerId)}catch(_){}}else if(Math.abs(dy)>8){clearTimeout(cs.hold);cs=null;return}else return}
    const i=prChartAt(e.clientX,true);if(i!==cs.i){if(cs.i!=null)vib(3);cs.i=i}});
  const end=e=>{if(!cs||e.pointerId!==cs.id)return;const c=cs;cs=null;clearTimeout(c.hold);
    if(c.scrub){prChartAt(0,false);return}
    if(c.pick){const cur=PCH&&PCH.fo&&PCH.fo.id;if(c.sel&&c.sel!==cur&&e.type==='pointerup')prPick(c.sel);else prPreview(cur);return}
    if(e.type!=='pointerup')return;
    /* Tryck: närmaste linje inom 18 px lyfts fram, tryck igen eller på tom yta = alla */
    const w=document.getElementById('pchw');if(!w||!PCH)return;const b=w.getBoundingClientRect(),i=prChartAt(c.x,false),y=(c.y-b.top)*(PCH.H/b.height);
    let best=null,bd=18*(PCH.H/b.height);PCH.series.forEach(sr=>{const v=sr.cv[i];if(v==null)return;const d=Math.abs(PCH.Y(v)-y);if(d<bd){bd=d;best=sr.id}});
    const cur=PCH.fo&&PCH.fo.id;ui.phl=best&&best!==cur?best:null;
    if((ui.phl||PCH.ranked[0]&&PCH.ranked[0].id)!==cur){prFocus();vib(6)}};
  el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);
}
/* Ta bort en avbockning = håll in rutan, på alla habits (ägarens beslut 27 dec, v3.26). Ett tryck på en klar ruta säger bara hur man gör.
   key = tangentbord eller VoiceOver, där det inte går att hålla in: då räcker ett tryck. */
function prToggle(id,day,key){
  const p=PR.list.find(x=>x.id===id);if(!p)return;
  const t=today(),k=day||(ui.pday==='y'?addDays(t,-1):t);
  if(!canEditDay(k)){gToast($t('Yesterday is locked'));return}
  const w=prCnt(p),before=w?wkCount(p,k)>=p.per:false;
  let on;
  if(w){if(prGym(p)&&isChk(p,k)){if(key)prMinus(id,k);else{vib(6);gToast($t('Hold the box to undo'))}return}addCnt(p,k,1);on=true}
  else{on=!isChk(p,k);if(!on&&!key){vib(6);gToast($t('Hold the box to undo'));return}setChk(p,k,on)}
  const cb=on&&!w&&k>p.start&&!isChk(p,addDays(k,-1))&&addDays(k,-1)>=p.start;
  if(on)vib(10); /* rutans pop sköts av habitBurst (en animation på transform, inte två) */
  renderPr();ui.ppop=null;
  if(on)prWave(p.id,k); /* vågen bara när man checkar av, inte när man tar bort */
  if(!on)return;
  const row=document.querySelector(`#pr .prr[data-pid="${p.id}"]`);
  habitBurst(row&&row.querySelector(`.pc[data-k="${k}"]`),pgOf(p),!w,cb);
  if(cb){sparks(row&&row.querySelector(`.pc[data-k="${k}"]`),['rgb('+pgOf(p)[0]+')','rgb('+pgOf(p)[1]+')','#F5F4F7'],16);gToast($t('Back on track'))}
  if(w&&!before&&wkCount(p,k)>=p.per)sparks(row&&row.querySelector('.pwr'),['#10D95B','#F5F4F7','rgb('+hcOf(p)+')'],18);
  const act=PR.list.filter(q=>q.start<=k);
  if(act.length>1&&act.every(q=>dayDone(q,k))){sparks(row,['#10D95B','#F5F4F7','#8B5CF6'],20);gToast(k===t?$t('All habits done today'):$t('All habits done yesterday'))}
}
/* Tryck på en ruta: rutorna i samma kolumn, i de andra raderna, svarar som en våg uppåt och nedåt. Bara transform (ingen färg, ingen opacity). */
function prWave(pid,k){if(RM())return;const rows=[...document.querySelectorAll('#pr .prr')],r0=rows.findIndex(r=>r.dataset.pid===pid);if(r0<0)return;
  rows.forEach((row,i)=>{const d=Math.abs(i-r0);if(!d)return;const c=row.querySelector(`:scope>i.pc[data-k="${k}"]`);if(!c)return;
    const a=Math.max(.08,.3-d*.035);
    c.animate([{transform:'none'},{transform:`scale(${1+a})`,offset:.3},{transform:'none'}],{duration:680,delay:(d-1)*70,easing:'cubic-bezier(.23,1,.32,1)'})})}
/* Avbockningens känsla (v3.10.1, utan vibration): rutan växer fram, en ljusring i habitens gradient växer ut och tonas,
   strålar skjuts ut från mitten och en vit bock ritas och tonas bort. Bara transform och opacity, ett lager ovanpå. */
function habitBurst(cell,g,check,big){
  if(!cell||RM()||!cell.animate)return;
  const r=cell.getBoundingClientRect(),cx=r.left+r.width/2,cy=r.top+r.height/2,s=r.width,grad=`linear-gradient(135deg,rgb(${g[0]}),rgb(${g[1]}))`;
  cell.animate([{transform:'scale(.5)'},{transform:'scale(1.12)',offset:.55},{transform:'scale(1)'}],{duration:420,easing:'cubic-bezier(.23,1,.32,1)'});
  const L=document.createElement('div');L.className='hbur';L.style.cssText=`left:${cx}px;top:${cy}px`;
  const ring=document.createElement('i');ring.className='hbr';ring.style.cssText=`width:${s}px;height:${s}px;margin:${-s/2}px 0 0 ${-s/2}px;background:${grad}`;L.appendChild(ring);
  const n=big?12:8,col=i=>{const a=g[0].split(',').map(Number),b=g[1].split(',').map(Number),t=i/(n-1);return `rgb(${a.map((v,j)=>Math.round(v+(b[j]-v)*t)).join(',')})`};
  const rays=[];for(let i=0;i<n;i++){const ry=document.createElement('i');ry.className='hbs';ry.style.background=col(i);L.appendChild(ry);rays.push(ry)}
  let ck=null;if(check){ck=document.createElementNS('http://www.w3.org/2000/svg','svg');ck.setAttribute('viewBox','0 0 24 24');ck.setAttribute('class','hbc');
    ck.style.cssText=`width:${s*.62}px;height:${s*.62}px;margin:${-s*.31}px 0 0 ${-s*.31}px`;
    ck.innerHTML='<path d="M5 12.5l4.2 4.2L19 7" fill="none" stroke="#fff" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" pathLength="1" stroke-dasharray="1" stroke-dashoffset="1"/>';L.appendChild(ck)}
  document.body.appendChild(L);
  const E='cubic-bezier(.23,1,.32,1)',sc=big?2.4:1.9;
  ring.animate([{transform:'scale(1)',opacity:.55},{transform:`scale(${sc})`,opacity:0}],{duration:big?700:560,easing:E,fill:'forwards'});
  const r0=s*.62,r1=s*(big?1.45:1.15);
  rays.forEach((ry,i)=>{const a=i*360/n+(big?0:22.5);ry.animate([{transform:`rotate(${a}deg) translateY(${-r0}px) scaleY(1)`,opacity:1},{transform:`rotate(${a}deg) translateY(${-r1}px) scaleY(.25)`,opacity:0}],{duration:big?620:480,delay:40,easing:E,fill:'both'})});
  if(ck){const pa=ck.firstChild;pa.animate([{strokeDashoffset:1},{strokeDashoffset:0}],{duration:260,delay:90,easing:'cubic-bezier(.65,0,.35,1)',fill:'forwards'});
    ck.animate([{opacity:1},{opacity:1,offset:.6},{opacity:0}],{duration:900,easing:'ease',fill:'forwards'})}
  setTimeout(()=>L.remove(),big?1000:920);
}
function prMinus(id,k){
  const p=PR.list.find(x=>x.id===id);if(!p||!canEditDay(k)||!cnt(p,k))return;
  addCnt(p,k,-1);vib(8);renderPr();
}
/* Redigera/skapa: dagens rutor byter färg till de fem färgvalen på sina platser (rad 1 marinblå, rad 2 lila …).
   Saknas rader poppar nya rutor fram under. Resten av sidan tonas bort och inställningarna tar dess plats. */
const PCHK='<svg width="18" height="18" viewBox="0 0 24 24" fill="none" aria-hidden="true"><path d="M5 12.5l4.2 4.2L19 7" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round"/></svg>';
const PCN=$l({edgegreen:'Edge green',mint:'mint',cyan:'cyan',edgeblue:'Edge blue',indigo:'indigo',edgeviolet:'Edge violet',fuchsia:'fuchsia',hotpink:'pink',red:'red',crimson:'crimson',orange:'orange',sand:'Edge sand',yellow:'yellow',brown:'brown',graphite:'graphite'});
/* Allt på sidan utom redigeringen tonas bort (.pwrap), även exempel och hjälptext. Lägg aldrig till en lista här: då glöms något (v3.26) */
function prFade(on){const el=document.getElementById('pr');if(el)el.classList.toggle('pediting',!on)}
let prEd=null;
function prEdit(id){
  if(prEd)return;
  const pr=document.getElementById('pr');if(!pr)return;
  const ex=id?PR.list.find(p=>p.id===id):null;
  const f={kind:ex?ex.kind:'main',m:ex?(ex.freq==='w'?(ex.u==='h'?'h':'n'):'d'):'d',per:ex&&ex.freq==='w'?ex.per||4:3,gym:ex?!!ex.gym:false,c:ex&&ex.c?ex.c:prNextCol(ex)};
  const anim=(el,kf,o)=>RM()||!el.animate?null:el.animate(kf,Object.assign({duration:380,easing:'cubic-bezier(.32,.72,0,1)',fill:'backwards'},o));
  const rel=r=>{const b=pr.getBoundingClientRect();return {x:r.left-b.left,y:r.top-b.top,w:r.width,h:r.height}};
  const cells=(j=0)=>[...pr.querySelectorAll('#pgin .prr')].map(r=>({id:r.dataset.pid,el:r.children[8-j]})).filter(c=>c.el);
  /* Kolumnens geometri: dagens rutor, eller en tänkt kolumn om sidan är tom */
  const cs0=cells(),pb=pr.getBoundingClientRect();
  let col;
  if(cs0.length){const r0=rel(cs0[0].el.getBoundingClientRect()),r1=cs0[1]?rel(cs0[1].el.getBoundingClientRect()):null;
    col={x:r0.x,y:r0.y,s:r0.w,pitch:r1&&r1.y-r0.y<r0.h*2.2?r1.y-r0.y:r0.h+13}}
  else{const w=Math.min(pb.width,520),s=(w-48)/9,left=(pb.width-w)/2,e=pr.querySelector('.pempty,.phd');const ey=e?rel(e.getBoundingClientRect()).y+e.offsetHeight+16:80;
    col={x:left+8+7*(s+5),y:ey,s,pitch:s+13}}
  /* Öppna (ca 1,8 s): habitens namn glider från sin rad och blir textfältet, dagsrutorna byter färg på sina platser, rutor utan rad viks ut ur den sista raden
     och resten av fälten viks ut under namnet, ett i taget. Stäng: exakt samma väg tillbaka, så att man ser vad som hör till vad (ägarens önskan, v3.26). */
  const Z=1.4,slow=(el,kf,o)=>anim(el,kf,{...o,duration:o.duration*Z,delay:(o.delay||0)*Z}); /* Z = tempo: högre är långsammare */
  const EZ='cubic-bezier(.32,.72,0,1)',EI='cubic-bezier(.5,0,.75,0)',STG=110,OUT=65;
  const items=()=>[...ped.querySelectorAll('.seg2,#prw,#prex,.acts,.pdel')].filter(c=>!c.hidden&&c.offsetParent!==null);
  /* Läget där textfältets text ligger exakt ovanpå namnet i raden */
  const nameAt=id=>{const n=id&&pr.querySelector(`#pgin .prr[data-pid="${id}"] .prn`);if(!n)return null;
    const a=n.getBoundingClientRect(),b0=ped.getBoundingClientRect(),cs=getComputedStyle(n),ci=getComputedStyle(inp),k=parseFloat(cs.fontSize)/parseFloat(ci.fontSize),h=inp.offsetHeight;
    return `translate3d(${(a.left+parseFloat(cs.paddingLeft)-b0.left-parseFloat(ci.paddingLeft)*k).toFixed(1)}px,${(a.top+a.height/2-b0.top-h/2).toFixed(1)}px,0) scale(${k.toFixed(3)})`};
  const morphIn=()=>{inp.style.transformOrigin='0 50%';const n=nameAt(ex&&ex.id);
    if(n)slow(inp,[{transform:n,opacity:0},{transform:n,opacity:1,offset:.16},{transform:'none',opacity:1}],{duration:760,easing:EZ});
    else slow(inp,[{opacity:0,transform:'translate3d(0,-22px,0)'},{opacity:1,transform:'none'}],{duration:560,delay:120,easing:EZ});
    items().forEach((c,k)=>slow(c,[{opacity:0,transform:'translate3d(0,-30px,0)'},{opacity:1,transform:'none'}],{duration:560,delay:300+k*STG,easing:EZ}))};
  const morphOut=()=>{const it=items().reverse();
    it.forEach((c,k)=>slow(c,[{opacity:1,transform:'none'},{opacity:0,transform:'translate3d(0,-30px,0)'}],{duration:340,delay:k*OUT,easing:EI,fill:'forwards'}));
    return ((it.length-1)*OUT+300)*Z};
  /* Rutor utan egen rad viks ut ur (och tillbaka in i) den sista raden */
  const fold=i=>{const n=Math.min(5,cs0.length);if(rowOf(i)<n)return null;return `translate3d(0,${-(slot(i).y-slot(colOf(i)*5+Math.max(0,n-1)).y).toFixed(1)}px,0)`};
  /* Färg i (0–14): rad i%5, kolumn i/5 (0 = dagens kolumn, 1 = igår, 2 = i förrgår) */
  const rowOf=i=>i%5,colOf=i=>Math.floor(i/5),cx=j=>col.x-j*(col.s+5);
  const slot=i=>{const k=rowOf(i),j=colOf(i),row=pr.querySelectorAll('#pgin .prr')[k],c=row&&row.children[8-j];
    if(c&&cs0[k]){const r=rel(c.getBoundingClientRect());return {x:r.x,y:r.y}}return {x:cx(j),y:col.y+k*col.pitch}};
  const ov=document.createElement('div');ov.className='pov';
  ov.innerHTML=PCOL.map(([n,rgb],i)=>{const q=slot(i);return `<button class="pcs${f.c===n?' on':''}" data-c="${n}" style="--hc:${rgb};--hg:${hgOf({c:n})};color:${hfOf(rgb)};left:${q.x}px;top:${q.y}px;width:${col.s}px;height:${col.s}px" aria-label="${$t('Colour')} ${PCN[n]}" aria-pressed="${f.c===n}">${PCHK}</button>`}).join('')+
    `<div class="prform" style="left:${Math.max(12,(pb.width-Math.min(pb.width,520))/2+4)}px;top:${col.y}px;width:${Math.max(170,cx(2)-12-Math.max(12,(pb.width-Math.min(pb.width,520))/2+4))}px">
      <input id="prt" maxlength="60" autocomplete="off" enterkeyhint="done" placeholder="${ex?'':$t('New habit')}" value="${ex?esc(ex.t):''}">
      <div class="seg2" data-g="m">${[['d',$t('Every day|tab')],['h',$t('Hours')],['n',$t('Times')]].map(([v,l])=>`<button data-v="${v}">${l}</button>`).join('')}</div>
      <div class="pgo" id="prw"><span>${$t('Goal per week')}</span><div class="stepper"><button data-st="-1" aria-label="${$t('Fewer')}">${ico('minus')}</button><b id="prper">${f.per}</b><button data-st="1" aria-label="${$t('More')}">${ico('plus')}</button></div></div>
      <button class="tgl" role="switch" aria-checked="${f.kind==='exp'}" id="prex"><span>${$t('Experiment')}<small>${$t('14 days')}</small></span><span class="sw"></span></button>
      <div class="acts"><button class="btn" data-x="no">${$t('Cancel')}</button><button class="btn fill" data-x="ok" style="background:linear-gradient(120deg,#6D3AF0,#B436D6);color:#fff">${ex?$t('Save'):$t('Add|habit')}</button></div>
      ${ex?'<button class="pdel" data-x="del">'+$t('Delete habit')+'</button>':''}</div>`;
  const sq=[...ov.querySelectorAll('.pcs')],ped=ov.querySelector('.prform'),inp=ov.querySelector('#prt');
  pr.appendChild(ov);
  const fit=()=>{pr.style.minHeight=Math.max(col.y+5*col.pitch,ped.offsetTop+ped.offsetHeight)+24+'px'};
  sq.forEach((b,i)=>{const t=fold(i);
    if(t)slow(b,[{transform:t,opacity:0},{opacity:1,offset:.45},{transform:'none',opacity:1}],{duration:680,delay:220+(rowOf(i)-Math.min(5,cs0.length))*80+colOf(i)*35,easing:EZ});
    else slow(b,[{opacity:0},{opacity:1}],{duration:460,delay:60+rowOf(i)*70+colOf(i)*45,easing:'ease'})});
  const mx=()=>f.m==='h'?80:f.m==='n'?(f.gym?7:30):1;
  const sync=()=>{ped.querySelectorAll('.seg2 button').forEach(b=>b.classList.toggle('on',f.m===b.dataset.v));
    if(f.m!=='d')f.per=clampV(f.per,1,mx());
    ped.querySelector('#prw').hidden=f.m==='d';ped.querySelector('#prper').textContent=f.per;
    ped.querySelector('#prex').setAttribute('aria-checked',f.kind==='exp');fit()};
  sync();
  morphIn();prFade(false);
  const pick=b=>{f.c=b.dataset.c;sq.forEach(x=>{x.classList.toggle('on',x===b);x.setAttribute('aria-pressed',x===b)});vib(6);
    anim(b,[{transform:'scale(.86)'},{transform:'scale(1.08)'},{transform:'none'}],{duration:320,easing:'cubic-bezier(.23,1,.32,1)'})};
  /* Ut: fälten viks ihop under namnet. Sedan glider namnet tillbaka till sin rad, vald färg landar i habitens egen ruta för idag och övriga rutor byter tillbaka på plats. */
  const close=(toId,cb)=>{
    if(!prEd)return;prEd=null;document.removeEventListener('keydown',esck);ov.style.pointerEvents='none';
    const tOut=RM()?0:morphOut(),on=sq.find(b=>b.classList.contains('on'));
    sq.forEach((b,i)=>{const t=fold(i);if(t&&b!==on)slow(b,[{transform:'none',opacity:1},{opacity:1,offset:.5},{transform:t,opacity:0}],{duration:460,delay:60+(4-rowOf(i))*55+colOf(i)*25,easing:EI,fill:'forwards'})});
    setTimeout(()=>{
      renderPr();pr.appendChild(ov);prFade(false);
      const fin=()=>{ov.remove();pr.style.minHeight='';cb&&cb()};
      if(RM()){prFade(true);fin();return}
      const row=toId&&pr.querySelector(`#pgin .prr[data-pid="${toId}"]`),cell=row&&row.children[8],n=nameAt(toId);
      /* Tvinga fram den osynliga sidan först, så att den tonas in i stället för att bara finnas där */
      pr.offsetHeight;prFade(true);
      if(n)slow(inp,[{transform:'none',opacity:1},{transform:n,opacity:1,offset:.8},{transform:n,opacity:0}],{duration:760,easing:EZ,fill:'forwards'});
      else slow(inp,[{transform:'none',opacity:1},{transform:'scale(.92)',opacity:0}],{duration:360,easing:EI,fill:'forwards'});
      sq.forEach((b,i)=>{
        if(b===on){const ck=b.querySelector('svg');if(ck)ck.style.opacity='0';b.style.zIndex='2';
          if(cell){const q=rel(cell.getBoundingClientRect()),d=`translate3d(${(q.x-b.offsetLeft).toFixed(1)}px,${(q.y-b.offsetTop).toFixed(1)}px,0)`;
            slow(b,[{transform:'none',opacity:1},{transform:d,opacity:1,offset:.75},{transform:d,opacity:0}],{duration:820,easing:EZ,fill:'forwards'})}
          else slow(b,[{transform:'none',opacity:1},{transform:'scale(.4)',opacity:0}],{duration:360,easing:EI,fill:'forwards'})}
        else if(!fold(i))slow(b,[{opacity:1},{opacity:0}],{duration:460,delay:rowOf(i)*60+colOf(i)*35,easing:'ease',fill:'forwards'})});
      setTimeout(fin,840*Z);
    },tOut);
  };
  const esck=e=>{if(e.key==='Escape')close(ex?ex.id:null)};
  document.addEventListener('keydown',esck);
  prEd={close,ov,id:ex?ex.id:null};
  ov.addEventListener('click',e=>{
    const b=e.target.closest('.pcs');if(b){pick(b);return}
    const sb=e.target.closest('.seg2 button');if(sb){f.m=sb.dataset.v;if(f.m==='h'&&f.per<5&&!ex)f.per=10;sync();return}
    const st=e.target.closest('[data-st]');if(st){f.per=clampV(f.per+(+st.dataset.st),1,mx());sync();return}
    if(e.target.closest('#prex')){f.kind=f.kind==='exp'?'main':'exp';sync();return}
    const x=e.target.closest('[data-x]');if(!x)return;
    if(x.dataset.x==='no'){inp.blur();close(ex?ex.id:null)}
    else if(x.dataset.x==='ok'){const t=inp.value.trim();if(!t){inp.focus();anim(inp,[{transform:'translateX(0)'},{transform:'translateX(-6px)'},{transform:'translateX(6px)'},{transform:'translateX(0)'}],{duration:260});return}
      inp.blur();
      const v={t,kind:f.kind,freq:f.m==='d'?'d':'w',per:f.m==='d'?(ex&&ex.per||4):f.per,gym:f.m==='n'&&f.gym,c:f.c};
      let tid;
      if(ex){if(ex.kind==='main'&&v.kind==='exp')v.start=today();Object.assign(ex,v);if(f.m==='d')delete ex.u;else ex.u=f.m;tid=ex.id}
      else{tid='p'+newId();const n={id:tid,...v,start:today()};if(f.m!=='d')n.u=f.m;PR.list.push(n)}
      prsave();ui.hbDirty=true;close(tid,()=>gToast(ex?$t('Changes saved'):$t('Habit added')))}
    else if(x.dataset.x==='del'){inp.blur();const i=PR.list.indexOf(ex);hbFreeze(true);PR.list.splice(i,1);prsave();ui.hbDirty=true;
      close(null,()=>showUndo($t('Habit deleted'),()=>{PR.list.splice(Math.min(i,PR.list.length),0,ex);prsave();ui.hbDirty=true;renderPr()}))}
  });
  inp.addEventListener('keydown',e=>{if(e.key==='Enter'){e.preventDefault();inp.blur()}});
  if(!ex&&!OB)setTimeout(()=>{try{inp.focus({preventScroll:true})}catch(e){}},300);
}
const prSheet=prEdit;
let prPress=null,gridDrag=0,prSw=null;
function prInit(){
  const el=document.getElementById('pr');prChartInit(el);
  el.addEventListener('pointerdown',e=>{
    const r=e.target.closest('[data-press]');
    if(r&&e.button===0){const pc=e.target.closest('.pc'),k=pc?pc.dataset.k:null,q=PR.list.find(x=>x.id===r.dataset.pid);
      prPress={r,x:e.clientX,y:e.clientY,fired:false,k,id:e.pointerId};
      if(q&&k&&canEditDay(k)&&cnt(q,k)){
        /* Håll in en ifylld ruta: antal −1, eller avbockningen bort */
        prPress.cell=pc;prPress.ring=holdRing(pc,350,3);
        prPress.t=setTimeout(()=>{if(!prPress||prPress.r!==r)return;prPress.fired=true;prPress.ring.done();prMinus(q.id,k)},350)}
      else{prPress.ring=holdRing(r,700);prPress.id=e.pointerId;
        /* Hel linje = raden lyfts. Dra = flytta. Släpp utan att dra = redigera. */
        prPress.t=setTimeout(()=>{if(!prPress||prPress.r!==r)return;prPress.fired=true;prPress.lifted=true;prPress.ring.done();vib(12);r.classList.add('plift');
          try{r.setPointerCapture(prPress.id)}catch(_){}},700)}}

  });
  el.addEventListener('pointermove',e=>{
    if(prPress&&prPress.lifted){prDragMove(prPress,e.clientY);return}
    if(prPress&&Math.hypot(e.clientX-prPress.x,e.clientY-prPress.y)>10){clearTimeout(prPress.t);if(prPress.ring)prPress.ring.cancel();prPress=null}
    if(!prSw||e.pointerId!==prSw.id)return;pushS(prSw.s,e);
    const dx=e.clientX-prSw.x0,dy=e.clientY-prSw.y0;
    if(!prSw.drag){if(Math.abs(dx)>10&&Math.abs(dx)>Math.abs(dy)*1.3){prSw.drag=true;prSw.x0=e.clientX;try{prSw.g.setPointerCapture(e.pointerId)}catch(_){}}else if(Math.abs(dy)>10){prSw=null}return}
    const hv=histSpan();let x=e.clientX-prSw.x0;
    if((x<0&&!hv.next)||(x>0&&!hv.prev))x=Math.sign(x)*rubber(Math.abs(x),260);
    prSw.x=x;document.getElementById('pgin').style.transform=`translate3d(${x}px,0,0)`;
  });
  const up=e=>{
    if(prPress&&prPress.lifted){if(e.type==='pointercancel'&&!prPress.drag)return;const p=prPress;prPress=null;prDragEnd(p);return}
    if(prPress){const p=prPress;prPress=null;clearTimeout(p.t);if(p.ring&&!p.fired)p.ring.cancel();if(!p.fired&&e.type==='pointerup'){const y=addDays(today(),-1);prToggle(p.r.dataset.pid,p.k===y&&ui.pday!=='y'?y:null)}}
    if(prSw&&e.pointerId===prSw.id){const s=prSw;prSw=null;if(!s.drag)return;gridDrag=Date.now();
      const hv=histSpan(),v=velOf(s.s).x,proj=(s.x||0)+project(v,.99);
      const dir=proj<-70&&hv.next?1:proj>70&&hv.prev?-1:0,gin=document.getElementById('pgin');
      if(!dir){const st={x:s.x||0,v};springTo(st,0,{damping:1,response:.35},x=>gin.style.transform=`translate3d(${x}px,0,0)`);return}
      prShift(dir,s.x||0)}
  };
  el.addEventListener('pointerup',up);el.addEventListener('pointercancel',up);
  el.addEventListener('touchmove',e=>{if(prPress&&prPress.lifted)e.preventDefault()},{passive:false});
  el.addEventListener('keydown',e=>{const r=e.target.closest&&e.target.closest('[data-press]');if(r&&(e.key==='Enter'||e.key===' ')){e.preventDefault();prToggle(r.dataset.pid,null,true)}else if(r&&e.key==='e')prSheet(r.dataset.pid)});
  el.addEventListener('click',e=>{
    const r=e.target.closest('[data-press]');if(r&&e.detail===0){prToggle(r.dataset.pid,null,true);return}
    const b=e.target.closest('[data-pa]');if(!b)return;const a=b.dataset.pa,t=today(),y=addDays(t,-1);
    if(a==='day'){ui.pday=b.dataset.d;renderPr()}
    else if(a==='now'){ui.pwk=0;renderPr()}
    else if(a==='add')prSheet();
    else if(a==='sug')prSugAdd(+b.dataset.i);
    else if(a==='sugoff'){PR.sugOff=true;prsave();prSugOut(renderPr)}
    else if(a==='cell'){if(Date.now()-gridDrag<350)return;const p=PR.list.find(x=>x.id===b.dataset.pid),k=b.dataset.k;if(!p||!canEditDay(k))return;const on=!isChk(p,k);setChk(p,k,on);if(on)vib(8);renderPr()}
    else if(a==='hv'){ui.phv=b.dataset.v;renderPr()}
    else if(a==='hprev')prShift(-1,0);
    else if(a==='hnext')prShift(1,0);
    else if(a==='rr'){ui.prr=b.dataset.r;renderPr()}
    else if(a==='pcr'){if((ui.pcr||'30')===b.dataset.r)return;prRange(b.dataset.r)}
    else if(a==='move'){const p=PR.list.find(x=>x.id===b.dataset.pid);if(p){p.kind='main';prsave();renderPr();gToast($t('Moved to habits'))}}
  });
}
/* Sortera habits genom att dra. Släpps en habit under "Experiment" blir den ett experiment (14 dagar från idag),
   och dras ett experiment upp bland habits blir det en riktig habit. Finns inga experiment visas rubriken under draget. */
const prKind=r=>{const o=PR.list.find(x=>x.id===r.dataset.pid);return o?o.kind:'main'};
function prDragMove(p,y){
  if(!p.drag){if(Math.abs(y-p.y)<6)return;
    const gin=document.getElementById('pgin');if(!gin)return;
    const rows=[...gin.querySelectorAll('.prr')];let div=gin.querySelector('.prx'),tmp=false;
    if(!div){div=document.createElement('div');div.className='prx';div.textContent=$t('Experiment');rows[rows.length-1].after(div);tmp=true;
      if(div.animate&&!RM())div.animate([{opacity:0,transform:'translate3d(0,-6px,0)'},{opacity:1,transform:'none'}],{duration:220,easing:'cubic-bezier(.23,1,.32,1)'})}
    const top=el=>el.getBoundingClientRect().top,tops=new Map();rows.forEach(r=>tops.set(r,top(r)));tops.set(div,top(div));
    const mainR=rows.filter(r=>r!==p.r&&prKind(r)==='main'),expR=rows.filter(r=>r!==p.r&&prKind(r)==='exp');
    const gap=parseFloat(getComputedStyle(gin).rowGap)||5;
    p.drag={rows,div,tmp,tops,gap,h:p.r.offsetHeight,hd:div.offsetHeight,mainR,expR,top0:Math.min(...rows.map(r=>tops.get(r))),start:tops.get(p.r),slot:-1,kind:prKind(p.r)};
    rows.concat(div).forEach(el=>{if(el!==p.r)el.style.transition='transform .26s cubic-bezier(.23,1,.32,1)'});p.r.classList.add('pdrag')}
  const d=p.drag,seq=i=>{const q=[...d.mainR,d.div,...d.expR];q.splice(i,0,p.r);return q};
  const lay=q=>{const m=new Map();let t=d.top0;q.forEach(el=>{m.set(el,t);t+=(el===d.div?d.hd:d.h)+d.gap});return m};
  const n=d.mainR.length+1+d.expR.length,lo=d.top0-d.start,hi=lay(seq(n)).get(p.r)-d.start,dy=y-p.y;
  const cy=dy<lo?lo-rubber(lo-dy,6):dy>hi?hi+rubber(dy-hi,6):dy,cur=d.start+cy; /* stannar inom listan, bara ett litet gummiband */
  let best=0,bd=1e9,bl=null;for(let i=0;i<=n;i++){const l=lay(seq(i)),dd=Math.abs(l.get(p.r)-cur);if(dd<bd){bd=dd;best=i;bl=l}}
  p.r.style.transform=`translate3d(0,${cy.toFixed(1)}px,0) scale(1.03)`;
  if(best!==d.slot){const k=best<=d.mainR.length?'main':'exp';if(d.slot>=0)vib(k!==d.kind?10:4);d.slot=best;d.kind=k;
    bl.forEach((t,el)=>{if(el===p.r)return;const o=d.tops.get(el),sh=t-o;el.style.transform=Math.abs(sh)>.5?`translate3d(0,${sh.toFixed(1)}px,0)`:''})}
}
function prDragEnd(p){
  const r=p.r;r.classList.remove('plift');
  if(!p.drag){r.style.transform='';prSheet(r.dataset.pid);return}
  const d=p.drag,before=r.getBoundingClientRect().top,id=r.dataset.pid,q=PR.list.find(x=>x.id===id);
  if(q&&d.slot>=0){
    const order=[...d.mainR,d.div,...d.expR];order.splice(d.slot,0,r);const di=order.indexOf(d.div);
    const mains=order.slice(0,di).map(x=>x.dataset.pid),exps=order.slice(di+1).map(x=>x.dataset.pid),by={};PR.list.forEach(x=>by[x.id]=x);
    const was=q.kind;q.kind=d.kind;if(was==='main'&&d.kind==='exp')q.start=today();
    const seen=new Set([...mains,...exps]);PR.list=[...mains.map(i=>by[i]),...exps.map(i=>by[i]),...PR.list.filter(x=>!seen.has(x.id))].filter(Boolean);
    prsave();if(was!==d.kind)gToast(d.kind==='exp'?$t('Experiment for 14 days'):$t('Now a real habit'))}
  renderPr();
  const nr=document.querySelector(`#pgin .prr[data-pid="${id}"]`);
  if(nr&&nr.animate&&!RM()){const dy=before-nr.getBoundingClientRect().top;nr.animate([{transform:`translate3d(0,${dy}px,0) scale(1.03)`},{transform:'none'}],{duration:320,easing:'cubic-bezier(.32,.72,0,1)'})}
}
function prShift(dir,from){
  const gin=document.getElementById('pgin'),w=gin?gin.offsetWidth:320;
  const apply=()=>{if(ui.phv==='m')ui.pmo=Math.min(0,ui.pmo+dir);else ui.pwk=Math.min(0,ui.pwk+dir);renderPr()};
  if(RM()||!gin||!gin.animate){apply();return}
  gin.animate([{transform:`translate3d(${from}px,0,0)`,opacity:1},{transform:`translate3d(${-dir*w*.6}px,0,0)`,opacity:0}],{duration:170,easing:'cubic-bezier(.23,1,.32,1)',fill:'forwards'}).onfinish=()=>{
    apply();const g2=document.getElementById('pgin');if(g2)g2.animate([{transform:`translate3d(${dir*w*.4}px,0,0)`,opacity:0},{transform:'translate3d(0,0,0)',opacity:1}],{duration:280,easing:'cubic-bezier(.23,1,.32,1)'})};
}

