/* Separate every signed-in learner and guest on a shared device. This is local
   isolation; Firebase security rules separately enforce remote ownership. */
(() => {
  const native = {};
  for (const name of ["localStorage","sessionStorage","indexedDB"]) {
    try { native[name] = window[name]; } catch {}
  }
  const subjects = new Set(["noorquest.v2","wordgarden_urdu_v11","g3_math_explorer_stats_v1","wonderlab_g3_science_state_v1","pak-explorer.v2","pk_ss_completed","wordquest_english_state_v1"]);
  function learningKey(k) {return subjects.has(k)||/^mission-control\.(activity|study-time|pace\.v1\.day)\./.test(k)}
  let guest = new URLSearchParams(location.search).get("guest")==="1";
  let inherited;
  try {
    if(window.parent!==window){
      guest ||= window.parent.missionGuest===true;
      inherited=window.parent.missionAccountUid;
    }
  } catch {}
  // Direct, unauthenticated subject pages are public guest lessons, never a
  // back door into the old unscoped learning data.
  const isSubject=(document.currentScript?.getAttribute("src")||"").startsWith("../");
  if(isSubject&&!inherited)guest=true;
  let activated=false;
  function activate(prefix,isGuest,uid) {
    if(activated)return;
    const memory = {};
    for(const name of ["localStorage","sessionStorage"]){
      const store=native[name];
      const authKey=k=>!isGuest&&/^firebase:(authUser|redirectUser|pendingRedirect|persistence):/.test(String(k));
      let map=new Map();
      try{if(window.parent!==window&&window.parent.__missionMemory?.[name])map=window.parent.__missionMemory[name]}catch{}
      memory[name]=map;
      const full=k=>authKey(k)?String(k):prefix+String(k);
      const list=()=>store?Array.from({length:store.length},(_,i)=>store.key(i)).filter(k=>k?.startsWith(prefix)).map(k=>k.slice(prefix.length)):Array.from(map.keys());
      const api={
        getItem(k){return store?store.getItem(full(k)):(map.get(String(k))??null)},
        setItem(k,v){if(store)store.setItem(full(k),String(v));else map.set(String(k),String(v))},
        removeItem(k){if(store)store.removeItem(full(k));else map.delete(String(k))},
        key(i){return list()[Number(i)]??null},
        clear(){for(const k of list())api.removeItem(k)}
      };
      Object.defineProperty(api,"length",{get:()=>list().length});
      const proxy=new Proxy(api,{
        get(t,k){return typeof k!=="string"||k in t?Reflect.get(t,k):api.getItem(k)??undefined},
        set(t,k,v){if(typeof k!=="string"||k in t)return Reflect.set(t,k,v);api.setItem(k,v);return true},
        deleteProperty(t,k){if(typeof k!=="string"||k in t)return false;api.removeItem(k);return true},
        ownKeys(t){return [...new Set([...Reflect.ownKeys(t),...list()])]},
        getOwnPropertyDescriptor(t,k){return Reflect.getOwnPropertyDescriptor(t,k)??(typeof k==="string"&&list().includes(k)?{enumerable:true,configurable:true,writable:true,value:api.getItem(k)}:undefined)}
      });
      Object.defineProperty(window,name,{configurable:true,get:()=>proxy});
      if(window[name]!==proxy)throw Error("Learning storage unavailable");
    }
    // Firebase Authentication in the top frame retains its own persistence.
    // Embedded apps/guest media are separately scoped.
    if(native.indexedDB&&(isGuest||window.parent!==window)){
      const db=native.indexedDB,isolated={open:(k,...a)=>db.open(prefix+String(k),...a),deleteDatabase:k=>db.deleteDatabase(prefix+String(k)),cmp:db.cmp.bind(db)};
      if(typeof db.databases==="function")isolated.databases=async()=> (await db.databases()).filter(d=>d.name?.startsWith(prefix)).map(d=>({...d,name:d.name.slice(prefix.length)}));
      Object.defineProperty(window,"indexedDB",{configurable:true,get:()=>isolated});
    }
    window.__missionMemory=memory;
    if(isGuest){window.missionGuest=true;window.missionGuestReady=true;document.documentElement.dataset.missionGuest="true"}
    else window.missionAccountUid=uid;
    activated=true;
  }
  // Old, unlabelled local records are never automatically assigned to a new
  // account. A learner can explicitly import their own previous browser work.
  function legacyKeys(){const s=native.localStorage;return s?Array.from({length:s.length},(_,i)=>s.key(i)).filter(k=>k&&learningKey(k)):[]}
  const claimKey="mission.legacy.claim.v1",summaryKey="mission-report-legacy-summary-v1";
  const canRecover=()=>{try{const uid=window.missionAccountUid;const claimed=native.localStorage?.getItem(claimKey);return !!uid&&!guest&&(!claimed||claimed===uid)}catch{return false}};
  // The unassigned records are not automatically read or sent by a signed-in account.
  // Expose a narrow read-only adapter only to the explicit browser-recovery action.
  window.missionLegacyAvailable=()=>canRecover()&&legacyKeys().length>0&&!localStorage.getItem(summaryKey);
  window.missionLegacyReportStorage=()=>{
    if(!canRecover())return null;const keys=legacyKeys();return {get length(){return keys.length},key:i=>keys[i]??null,getItem:k=>keys.includes(k)?native.localStorage.getItem(k):null};
  };
  window.missionClaimLegacy=()=>{if(!canRecover())return false;try{native.localStorage.setItem(claimKey,window.missionAccountUid);return true}catch{return false}};
  window.missionImportLegacy=()=>{
    if(!canRecover())return 0;
    let count=0;
    for(const k of legacyKeys()){
      if(localStorage.getItem(k)!=null)continue;
      localStorage.setItem(k,native.localStorage.getItem(k));count++;
    }
    return count;
  };
  window.missionActivateAccount=uid=>{
    if(guest||!uid||activated)throw Error("Cannot activate learning account");
    activate("mission.account.v1:"+encodeURIComponent(uid)+":",false,uid);
  };
  try{
    if(guest)activate("mission.guest.v1:",true);
    else if(inherited)window.missionActivateAccount(inherited);
  }catch{
    window.missionGuestReady=false;
    window.stop();document.open();
    document.write('<!doctype html><meta name="viewport" content="width=device-width"><p>Learning storage could not be opened safely. Return to Mission Control and sign in again.</p><a href="../">Mission Control</a>');
    document.close();return;
  }
  window.missionConfirmExternalMedia=(provider="an outside website")=>window.confirm("Ask a grown-up to help first. Opening "+provider+" can share network information and may show content or ads that Mission Control does not control. Continue with your grown-up?");
  function guardExternal(event){
    const link=event.target.closest?.("a[href]");if(!link)return;
    try{const url=new URL(link.href,location.href);if(!["http:","https:"].includes(url.protocol)||url.origin===location.origin)return;
      if(!window.missionConfirmExternalMedia(url.hostname)){event.preventDefault();event.stopImmediatePropagation();return;}
      link.rel="noopener noreferrer";link.referrerPolicy="no-referrer";
    }catch{}
  }
  document.addEventListener("click",guardExternal,true);
  document.addEventListener("auxclick",guardExternal,true);
  if(isSubject&&window.parent===window){document.addEventListener("DOMContentLoaded",()=>{
    const a=document.createElement("a");a.href="../privacy.html";a.target="_blank";a.rel="noopener noreferrer";a.textContent="Privacy and grown-up information";
    a.style.cssText="display:inline-flex;min-height:44px;align-items:center;margin:8px 16px;color:inherit;text-decoration:underline;font:inherit;font-size:14px";
    let footer=document.querySelector("body > footer");if(!footer){footer=document.createElement("footer");footer.style.textAlign="center";document.body.appendChild(footer)}footer.appendChild(a);
  },{once:true})}
  if(guest)document.addEventListener("click",event=>{
    const a=event.target.closest?.("a[href]");if(!a||window.parent===window)return;
    try{
      const target=new URL(a.href,location.href);
      if(target.origin===location.origin&&target.pathname===window.parent.location.pathname&&!target.hash){target.searchParams.set("guest","1");a.href=target.href}
    }catch{}
  },true);
})();
