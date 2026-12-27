/* Språk (v3.17): varje text i koden ska finnas i den svenska ordlistan, med samma värden {0} {1}.
   Läser källkoden direkt, så att en ny text utan översättning märks innan den når appen. */
import {test} from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,readdirSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const dir=fileURLToPath(new URL('../../src/js/',import.meta.url));
const SV=new Function(readFileSync(dir+'00-lang-sv.js','utf8')+';return SV')();
const code=readdirSync(dir).filter(f=>!f.startsWith('00-lang')).map(f=>[f,readFileSync(dir+f,'utf8')]);
/* Citatens upphovsmän är namn och står likadant på alla språk */
const NAMES=/^(Jim Rohn|Carl Jung|Lao Tzu|Ovid|Marcus Aurelius|Seneca|Buddha|Vincent van Gogh|Robert Collier|Peter Marshall|John C\. Maxwell|Samuel Johnson|Warren Buffett|Theodore Roosevelt|Benjamin Franklin|Gretchen Rubin|James Clear|Helen Hayes|Jocko Willink|Stephen King|Leonardo da Vinci|Antoine de Saint-Exupéry|Ralph Waldo Emerson)$/;
/* Alla texter i $t(…): den första texten, och båda grenarna i $t(a?'x':'y') */
function keys(s){const out=[],re=/\$t\(/g;let m;
  while(m=re.exec(s)){let i=re.lastIndex,depth=0,last='';
    for(;i<s.length;i++){const c=s[i];
      if(c==="'"||c==='"'||c==='`'){let j=i+1;while(s[j]!==c){if(s[j]==='\\')j++;j++}
        const raw=s.slice(i,j+1);
        /* jämförelser som x==='h' är inga texter */
        if(!/([=!]==|\+)$/.test(last)&&!raw.includes('${')&&!/^\s*\+/.test(s.slice(j+1)))out.push(new Function('return '+raw)());
        i=j;last='';continue}
      if(c==='('||c==='[')depth++;else if(c===')'||c===']'){if(!depth)break;depth--}else if(c===','&&!depth)break;
      last=(last+c).slice(-3)}}
  return out}

test('språk: alla texter i $t() finns på svenska',()=>{
  let n=0;const miss=[];
  for(const [f,s] of code)for(const k of keys(s)){n++;if(!(k in SV)&&!NAMES.test(k))miss.push(f+': '+k)}
  assert.ok(n>700,'hittar texterna ('+n+')');assert.deepEqual(miss,[]);
});

test('språk: samma värden i båda språken, inga tomma översättningar och sidnamnen översätts aldrig',()=>{
  const v=s=>[...new Set(s.match(/\{\d\}/g)||[])].sort().join();
  for(const [k,t] of Object.entries(SV)){assert.ok(t.trim()||!k.trim(),k);
    if(k!=='last {0} day · {1} up')assert.equal(v(t),v(k),k)}
  for(const n of ['Playbook','Habits','Edge','My Edge','Gym'])assert.ok(!(n in SV),n);
  assert.ok(!Object.values(SV).some(t=>/spelbok/i.test(t)));
});

/* Playbooks färdiga regler ligger i en tabell (PB_DEF) och går genom $t först när de visas (v3.18) */
test('språk: Playbooks rutor, färdiga regler och deras habitnamn finns på svenska',()=>{
  const s=readFileSync(dir+'10-playbook.js','utf8'),a=s.indexOf('const PB_DEF='),D=new Function(s.slice(a,s.indexOf('}];',a)+3)+';return PB_DEF')();
  const miss=[],ids=[];
  for(const d of D){if(!(d.n in SV))miss.push(d.n);assert.equal(d.x.length,3,d.n);
    for(const [id,...t] of [d.r,...d.x]){ids.push(id);assert.equal(t.length,3,id);t.forEach(k=>k in SV||miss.push(k))}}
  assert.equal(new Set(ids).size,ids.length,'unika id');assert.deepEqual(miss,[]);
});
