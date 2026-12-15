/* Offlinestart: service workern sparar appen i telefonen så att den startar utan nät (sw.js) */
if('serviceWorker' in navigator&&(location.protocol==='https:'||location.hostname==='localhost')){addEventListener('load',function(){navigator.serviceWorker.register('sw.js').catch(function(){})});
  /* En ny version har hämtats i bakgrunden: erbjud omstart */
  navigator.serviceWorker.addEventListener('message',function(e){if(e.data==='edge-updated'&&typeof bubble==='function')bubble('New version ready',{action:function(){location.reload()},label:'Restart',key:'upd'})})}
