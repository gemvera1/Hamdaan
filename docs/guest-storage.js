/* Guest learning: run the public lessons without authentication.
   Keep guest progress and user-created media in an independent local namespace.
   This adapter must run before any subject accesses browser storage. */
(() => {
  let guest = new URLSearchParams(location.search).get("guest") === "1";
  try { if (window.parent !== window && window.parent.missionGuest === true) guest = true; } catch {}
  if (!guest) return;
  window.missionGuest = true;
  const prefix = "mission.guest.v1:";
  function isolate(name) {
    let native;
    try { native = window[name]; native.getItem(prefix+"__probe__"); } catch { native = null; }
    let memory = new Map();
    try {
      if (window.parent !== window && window.parent.missionGuest && window.parent.__guestMemory?.[name]) memory = window.parent.__guestMemory[name];
    } catch {}
    window.__guestMemory ||= {};
    window.__guestMemory[name] = memory;
    const full = key => prefix + String(key);
    const list = () => {
      if (!native) return Array.from(memory.keys());
      const keys = [];
      for (let i=0; i<native.length; i++) {
        const k = native.key(i);
        if (k?.startsWith(prefix)) keys.push(k.slice(prefix.length));
      }
      return keys;
    };
    const api = {
      getItem(key) { return native ? native.getItem(full(key)) : (memory.get(String(key)) ?? null); },
      setItem(key,value) { if(native) native.setItem(full(key),String(value)); else memory.set(String(key),String(value)); },
      removeItem(key) { if(native) native.removeItem(full(key)); else memory.delete(String(key)); },
      key(index) { return list()[Number(index)] ?? null; },
      clear() { for (const k of list()) api.removeItem(k); }
    };
    Object.defineProperty(api,"length",{get:()=>list().length});
    const proxy = new Proxy(api,{
      get(target,key) { if(typeof key!=="string"||key in target) return Reflect.get(target,key);return api.getItem(key)??undefined; },
      set(target,key,value) { if(typeof key!=="string"||key in target)return Reflect.set(target,key,value);api.setItem(key,value);return true; },
      deleteProperty(target,key) { if(typeof key!=="string"||key in target)return false;api.removeItem(key);return true; },
      ownKeys(target) { return [...new Set([...Reflect.ownKeys(target),...list()])]; },
      getOwnPropertyDescriptor(target,key) { return Reflect.getOwnPropertyDescriptor(target,key) ?? (typeof key==="string"&&list().includes(key)?{enumerable:true,configurable:true,writable:true,value:api.getItem(key)}:undefined); }
    });
    Object.defineProperty(window,name,{configurable:true,get:()=>proxy});
    if (window[name] !== proxy) throw Error("Guest storage isolation unavailable");
  }
  try {
    isolate("localStorage");
    isolate("sessionStorage");
    const nativeDB = window.indexedDB;
    if(nativeDB) {
      const isolated = {
        open(name,...args){return nativeDB.open(prefix+String(name),...args);},
        deleteDatabase(name){return nativeDB.deleteDatabase(prefix+String(name));},
        cmp: nativeDB.cmp.bind(nativeDB)
      };
      if(typeof nativeDB.databases==="function") isolated.databases=async()=> (await nativeDB.databases()).filter(d=>d.name?.startsWith(prefix)).map(d=>({...d,name:d.name.slice(prefix.length)}));
      Object.defineProperty(window,"indexedDB",{configurable:true,get:()=>isolated});
      if(window.indexedDB!==isolated)throw Error("Guest media isolation unavailable");
    }
    window.missionGuestReady = true;
  } catch {
    // Do not enter a learning session if storage separation cannot be established.
    window.missionGuestReady = false;
    window.stop();
    document.open();
    document.write('<!doctype html><meta name="viewport" content="width=device-width"><p>Guest mode could not start safely in this browser. Please open Mission Control in Safari or Chrome.</p><a href="./">Return to Mission Control</a>');
    document.close();
    return;
  }
  // Subject-level Mission Control links should return to the guest dashboard.
  document.addEventListener("click",event=>{
    const a=event.target.closest?.("a[href]");
    if(!a||window.parent===window)return;
    try{
      const target=new URL(a.href,location.href);
      if(target.origin===location.origin&&target.pathname===window.parent.location.pathname&&!target.hash){
        target.searchParams.set("guest","1");a.href=target.href;
      }
    }catch{}
  },true);
})();
