/* Kopierar den byggda appen till www/, som Capacitor packar in i iOS-appen (npm run ios).
   Bara det appen behöver: index.html (allt i en fil), manifest och ikon.
   sw.js tas inte med: i iOS-skalet ligger appen redan i telefonen, och 13-sw.js registrerar bara på https/localhost. */
import {mkdirSync,rmSync,copyFileSync} from 'node:fs';
import {fileURLToPath} from 'node:url';
const root=fileURLToPath(new URL('..',import.meta.url));
const out=root+'www/';
rmSync(out,{recursive:true,force:true});
mkdirSync(out);
for(const f of ['index.html','manifest.webmanifest','icon-180.png'])copyFileSync(root+f,out+f);
console.log('www/ klar för Capacitor');
