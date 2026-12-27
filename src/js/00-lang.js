/* ---------- Språk (sedan v3.17) ----------
   Engelska är standard och ligger som nycklar direkt i koden: $t('Save'). Svenskan ligger i SV (00-lang-sv.js).
   Nytt språk: gör en ordlista till, lägg in den i LANGS och DICT, och en flagga i FLAG.
   Namnen Playbook, Habits, My Edge och Gym översätts aldrig, inte heller det man själv skrivit.
   Valet sparas i S.lang och speglas i localStorage (edge:lang), som går att läsa innan datan är laddad.
   Byte av språk startar om appen, så att även tabellerna som byggs vid start blir rätt. */
const LANGS={en:'English',sv:'Svenska'},DICT={sv:SV},LANGK='edge:lang';
const LANG=(()=>{try{const l=localStorage.getItem(LANGK);return LANGS[l]?l:'en'}catch(e){return 'en'}})();
/* Flaggan för landet språket hör till */
const FLAG={en:'<svg viewBox="0 0 60 30" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><clipPath id="fluk"><path d="M30 15h30v15zv15H30zH0V15zV0h30z"/></clipPath><path d="M0 0h60v30H0z" fill="#012169"/><path d="M0 0l60 30M60 0L0 30" stroke="#fff" stroke-width="6"/><path d="M0 0l60 30M60 0L0 30" clip-path="url(#fluk)" stroke="#C8102E" stroke-width="4"/><path d="M30 0v30M0 15h60" stroke="#fff" stroke-width="10"/><path d="M30 0v30M0 15h60" stroke="#C8102E" stroke-width="6"/></svg>',
  sv:'<svg viewBox="0 0 16 10" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><path d="M0 0h16v10H0z" fill="#006AA7"/><path d="M5 0h2v10H5zM0 4h16v2H0z" fill="#FECC02"/></svg>'};
const flag=l=>FLAG[l]?`<i class="flag">${FLAG[l]}</i>`:'';
/* $t('{0} of {1}',a,b) fyller i värden. 'Back|muscle': det efter | skiljer på ord som stavas lika på engelska och visas aldrig */
function $t(s,...a){let r=(DICT[LANG]||{})[s];if(r==null){const i=s.indexOf('|');r=i<0?s:s.slice(0,i)}
  return a.length?r.replace(/\{(\d)\}/g,(m,i)=>a[i]==null?m:a[i]):r}
/* Hela listor och tabeller */
const $l=x=>typeof x==='string'?$t(x):Array.isArray(x)?x.map($l):Object.fromEntries(Object.entries(x).map(([k,v])=>[k,$l(v)]));
/* Det som står fast i HTML och CSS */
(()=>{const h=document.documentElement;h.lang=LANG;if(LANG==='en')return;
  document.querySelectorAll('#pl[aria-label],#hset,.pager[aria-label]').forEach(e=>e.setAttribute('aria-label',$t(e.getAttribute('aria-label'))));
  h.style.setProperty('--t-why',JSON.stringify($t('Tap to read why')))})();
const langStore=l=>{try{localStorage.setItem(LANGK,l);return localStorage.getItem(LANGK)===l}catch(e){return false}};
/* Vid start: har telefonen rensat localStorage gäller valet som sparats med datan. Startar om högst en gång. */
function langSync(){if(!S.lang||!LANGS[S.lang]){S.lang=LANG;return false}
  if(S.lang===LANG)return false;
  let once=true;try{once=!sessionStorage.getItem('edge:langsync');sessionStorage.setItem('edge:langsync','1')}catch(e){once=false}
  if(once&&langStore(S.lang)){location.reload();return true}
  return false}
async function langSet(l){if(!LANGS[l]||l===LANG)return;
  if(!langStore(l)){toast($t('Couldn\u2019t change the language'));return}
  S.lang=l;clearTimeout(saveT);saveT=null;
  try{gsave();prsave();pbsave();await saving;await flush()}catch(e){logErr('lang',e)}
  location.reload()}
