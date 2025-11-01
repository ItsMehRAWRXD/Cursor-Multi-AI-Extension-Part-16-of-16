/*
  autostart-wiring.js
  Registers core runtime modules with AutostartManager as eager (non-lazy).
  Each registration uses a small factory that waits for the requested global to appear
  (useful when modules are loaded in separate scripts). If the global doesn't appear
  within `timeoutMs`, the factory resolves to null and the manager logs a warning.

  Drop this script into pages that should boot the full swarm runtime automatically.
*/
(function(){
  if(typeof window === 'undefined' || !window.AutostartManager) return;

  function resolveGlobal(name, timeoutMs = 20000, interval = 200){
    return new Promise((resolve)=>{
      const g = globalThis || window;
      if(g && g[name]) return resolve(g[name]);
      const start = Date.now();
      const iv = setInterval(()=>{
        if(g && g[name]){ clearInterval(iv); return resolve(g[name]); }
        if(Date.now() - start >= timeoutMs){ clearInterval(iv); console.warn(`[autostart-wiring] timed out waiting for global ${name}`); return resolve(null); }
      }, interval);
    });
  }

  const eagerModules = [
    'VERIFICATION_DAEMON',
    'CONSOLE_BUS',
    'SwarmBank',
    'DAEMON_HUD',
    'COLLAB_BUS'
  ];

  for(const name of eagerModules){
    // register a factory that waits for the global and returns it
    AutostartManager.register(name, ()=>resolveGlobal(name, 20000), { eager: true });
  }

  // restore persisted walker results early (eager)
  AutostartManager.register('walker-persist', async ()=>{
    try{
      // try loader then cache fallback
      const pers = (window.walkerPersist && await window.walkerPersist.loadWalker()) || (window.walkerCache && await window.walkerCache.loadCache());
      if(pers){
        window.__PRELOAD__ = window.__PRELOAD__ || {};
        window.__PRELOAD__.files = pers.files || [];
        window.__PRELOAD__.walkerStats = pers.meta || {};
        window.walkerHUD?.setQueue((pers.files || []).length);
        console.log(`[autostart-wiring] Restored ${ (pers.files||[]).length } walker files`);
      }
    }catch(e){ /* ignore */ }
    return null;
  }, { eager: true });

  // Optionally expose a convenience startNow call to force-start any remaining modules
  window.autostartStartNow = async function(timeoutMs = 20000){
    for(const name of AutostartManager.list()){
      try{ await AutostartManager.startModule(name); }catch(e){ console.error('[autostartStartNow] failed', name, e); }
    }
  };

})();


