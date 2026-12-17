/* Bygger index.html av delarna i src/ (ordningen i src/order.json).
   Delarna klistras ihop exakt som de är, så appen blir en fil som förut (GitHub Pages, offline, inga externa filer).
   esbuild kontrollerar att varje <script> går att tolka innan något skrivs.
   node tools/build.mjs          bygger index.html och sätter versionen i sw.js
   node tools/build.mjs --check  bygger i minnet och felar om index.html eller sw.js inte stämmer med src/ */
import {readFileSync,writeFileSync} from 'node:fs';
import {transformSync} from 'esbuild';
import {fileURLToPath} from 'node:url';
/* fileURLToPath: sökvägar med mellanslag ("Mina appar") blir rätt på Macen */
const root=fileURLToPath(new URL('..',import.meta.url));
const rd=f=>readFileSync(root+f,'utf8');
const order=JSON.parse(rd('src/order.json'));
const html=order.map(rd).join('');

/* Syntaxkontroll av varje skriptblock */
const blocks=[...html.matchAll(/<script>([\s\S]*?)<\/script>/g)].map(m=>m[1]);
blocks.forEach((js,i)=>{
  try{transformSync(js,{loader:'js',target:'es2020'})}
  catch(e){console.error('Syntaxfel i skript '+(i+1)+':\n'+e.message);process.exit(1)}
});

/* Versionen: APP_V i appen styr cachens namn i sw.js */
const v=(html.match(/APP_V='([\d.]+)'/)||[])[1];
if(!v){console.error('Hittar inte APP_V');process.exit(1)}
const sw=rd('sw.js').replace(/const V='[\d.]+'/,"const V='"+v+"'");

if(process.argv.includes('--check')){
  const bad=[];
  if(rd('index.html')!==html)bad.push('index.html är inte byggd från src/ (kör npm run build, ändra aldrig index.html direkt)');
  if(rd('sw.js')!==sw)bad.push('sw.js har inte samma version som APP_V '+v);
  if(bad.length){console.error(bad.join('\n'));process.exit(1)}
  console.log('OK: index.html och sw.js stämmer med src/, version '+v);
}else{
  writeFileSync(root+'index.html',html);
  writeFileSync(root+'sw.js',sw);
  console.log('Byggt index.html ('+Math.round(html.length/1024)+' kB, '+blocks.length+' skript), version '+v);
}
