/* worker-wrapper.js  (spawn your Web-Workers here) */
(function () {
  const workers = [];

  function spawn(name, url) {
    try{
      const w = new Worker(url);
      workers.push({ name, worker: w });
      console.log(`[worker] ${name} spawned`);
    }catch(e){ console.error('[worker] spawn failed', e); }
  }

  async function terminateAll() {
    await Promise.all(workers.map(({ name, worker }) => {
      return new Promise(res => {
        const onMsg = (e) => {
          if (e.data === 'ack-shutdown') { worker.removeEventListener('message', onMsg); return res(); }
        };
        worker.addEventListener('message', onMsg);
        try{ worker.postMessage({ cmd: 'shutdown' }); }catch(e){ /* ignore */ }
        setTimeout(res, 2000); // fallback kill
      });
    }));
    workers.length = 0;
    console.log('[worker] all terminated');
  }

  /* expose spawn helper and register shutdown */
  window.spawnWorker = spawn;
  if (window.registerShutdown) {
    window.registerShutdown('workers', terminateAll);
  }

  // auto-register with autostart manager as non-eager; user may spawn workers later
  if(window.AutostartManager){
    AutostartManager.register('workers', ()=>({ start(){ console.log('[workers] ready'); }, stop: terminateAll }), { eager: false });
  }
})();


