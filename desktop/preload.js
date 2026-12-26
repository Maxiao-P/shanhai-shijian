const { contextBridge, ipcRenderer } = require('electron');

if (process.isMainFrame) {
  const keys = /^(?:sj-[\w-]+|wy-(?:large|step-[\w-]+)|shanhai_(?:needed_staples_v1|theme_v3))$/;
  const cacheKey = 'shanhai_family_state_v3';
  const generationKey = 'desktop-storage-generation';
  let generation = '';
  let restoring = false;
  const prefs = () => Object.fromEntries(Object.keys(localStorage).sort()
    .filter(key => keys.test(key)).map(key => [key, localStorage.getItem(key)]));
  function cache() {
    try { return JSON.parse(localStorage.getItem(cacheKey) || 'null'); }
    catch { return null; }
  }
  function capture() { return {generation, prefs:prefs(), state:cache()}; }
  // Set values before any scripts can read app preferences. Do not let a
  // different origin (fallback port) reintroduce data from before a restore.
  const seed = ipcRenderer.sendSync('desktop:load');
  if (seed) {
    generation = seed.generation;
    const reset = generation && localStorage.getItem(generationKey) !== generation;
    if (reset) {
      for (const key of [cacheKey, 'shanhai_saved_recipes_v2', 'shanhai_shopping_list_v2']) localStorage.removeItem(key);
    }
    if (seed.prefs) {
      for (const key of Object.keys(prefs())) if (!(key in seed.prefs)) localStorage.removeItem(key);
      for (const [key, value] of Object.entries(seed.prefs)) localStorage.setItem(key, value);
    }
    if (seed.state && (reset || !cache() || cache().updatedAt < seed.state.updatedAt)) {
      try { localStorage.setItem(cacheKey, JSON.stringify(seed.state)); }
      catch { localStorage.removeItem(cacheKey); } // Main application will load V3 via its local API.
    }
    localStorage.setItem(generationKey, generation);
    let last = JSON.stringify(seed.prefs || {});
    function persist() {
      if (restoring) return;
      const values = prefs();
      const current = JSON.stringify(values);
      if (last !== current) {
        ipcRenderer.send('desktop:prefs', {generation, prefs:values});
        last = current;
      }
    }
    // Changes in the same document do not produce a storage event.
    setInterval(persist, 800);
    window.addEventListener('pagehide', () => {
      if (!restoring) ipcRenderer.sendSync('desktop:close', capture());
    });
  }
  contextBridge.exposeInMainWorld('shanhaiDesktop', {
    update: action => ipcRenderer.invoke('desktop:update',action),
    progress: callback => {
      const listener=(_,n)=>callback(n);
      ipcRenderer.on('desktop:progress',listener);
      return ()=>ipcRenderer.removeListener('desktop:progress',listener);
    },
    ready: () => ipcRenderer.invoke('desktop:ready'),
    backup: () => ipcRenderer.invoke('desktop:backup', capture()),
    restore: async () => {
      const result = await ipcRenderer.invoke('desktop:restore', capture());
      if (result.ok) {
        restoring = true;
        setTimeout(() => location.reload(), 32);
      }
      return result;
    },
  });
}
