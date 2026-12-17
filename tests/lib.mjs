/* Gemensamt för testerna: en liten statisk server för repot och en Chromium-sida med appen.
   Testerna kör den byggda index.html, så de testar exakt det som publiceras. */
import {createServer} from 'node:http';
import {readFile} from 'node:fs/promises';
import {createRequire} from 'node:module';
import {extname} from 'node:path';
import {fileURLToPath} from 'node:url';
const require=createRequire(import.meta.url);
const {chromium}=require('playwright');
const root=fileURLToPath(new URL('..',import.meta.url));
const TYPES={'.html':'text/html; charset=utf-8','.js':'text/javascript','.json':'application/json','.webmanifest':'application/manifest+json','.png':'image/png'};

export async function serve(){
  const srv=createServer(async(q,r)=>{
    const p=decodeURIComponent(q.url.split('?')[0]).replace(/\/$/,'/index.html');
    if(p.includes('..')){r.writeHead(400);return r.end()}
    try{const b=await readFile(root+p.slice(1));r.writeHead(200,{'content-type':TYPES[extname(p)]||'application/octet-stream'});r.end(b)}
    catch{r.writeHead(404);r.end()}
  });
  await new Promise(ok=>srv.listen(0,'127.0.0.1',ok));
  return {url:'http://localhost:'+srv.address().port+'/',close:()=>new Promise(ok=>srv.close(ok))};
}

export async function browser(){
  const exe=process.env.CHROME_PATH;
  return chromium.launch(exe?{executablePath:exe}:{});
}

/* Datum i appens format, n dagar före dagens appdatum (ny dag 04:00) räknat från now */
export const appDay=(now,n=0)=>{const d=new Date(now.getTime()-4*3600e3);d.setDate(d.getDate()-n);
  return d.getFullYear()+'-'+String(d.getMonth()+1).padStart(2,'0')+'-'+String(d.getDate()).padStart(2,'0')};

/* Öppnar appen med given data (gammal localStorage-nyckel, som en uppgradering) och valfri fast tid.
   Returnerar {page,errors,requests}. requests = alla anrop som lämnar sidans egen adress. */
export async function openApp(b,url,{data,now,tz='Europe/Stockholm',offline=false}={}){
  const ctx=await b.newContext({viewport:{width:390,height:844},timezoneId:tz,locale:'en-US',serviceWorkers:'block'});
  const page=await ctx.newPage();
  const errors=[],requests=[];
  page.on('pageerror',e=>errors.push(String(e.stack||e).slice(0,500)));
  page.on('request',r=>{if(!r.url().startsWith(url)&&!r.url().startsWith('data:')&&!r.url().startsWith('blob:'))requests.push(r.url())});
  if(now)await page.clock.setFixedTime(now);
  await page.addInitScript(d=>{
    if(sessionStorage.getItem('seeded'))return;sessionStorage.setItem('seeded','1');
    localStorage.clear();indexedDB.deleteDatabase('edge');
    if(d)localStorage.setItem('lifedesigner:v1',d);
  },data?JSON.stringify(data):null);
  await page.goto(url);
  await page.waitForFunction(()=>typeof loaded!=='undefined'&&loaded===true,null,{timeout:15000});
  if(offline)await ctx.setOffline(true);
  return {page,ctx,errors,requests};
}

/* Minsta giltiga data: förbi introt, start n dagar bakåt */
export function base(now,days=10){
  return {start:appDay(now,days),goal:3,days:{},doneLog:{},rem:[],ob:1,cur:'SEK',plDay:appDay(now)};
}
