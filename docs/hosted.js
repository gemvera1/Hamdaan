import {adventureLabels} from "./adventure-modes.js?v=20261229-voyages1";
import {bindMascot} from "./mascot.js?v=20261229-audit4";
import {connectAccount} from "./account-login.js?v=20261229-audit4";
import {startPreview} from "./preview.js?v=20270102-session-report3";
import {createProgressSync} from "./account-progress.js?v=20270102-session-report3";
import {localDay} from "./study-time.js?v=20270102-session-report3";

const subjects = [
  {id:"islamic",name:"Islamic Studies",folder:"islamic-studies"},
  {id:"urdu",name:"Urdu",folder:"urdu"},
  {id:"math",name:"Math Explorer",folder:"math-explorer"},
  {id:"pakistan",name:"Pakistan Studies",folder:"pakistan"},
  {id:"science",name:"Science",folder:"wonderlab"},
  {id:"english",name:"English · WordQuest",folder:"english"}
];
const requestedTheme=new URLSearchParams(location.search).get('theme');
if(requestedTheme&&Object.hasOwn(adventureLabels,requestedTheme)){
 const guestLink=document.querySelector('.login-guest');
 if(guestLink)guestLink.href='?guest=1&theme='+encodeURIComponent(requestedTheme);
}
const frame = document.getElementById("subject-frame");
const date = document.getElementById("reportDay");
date.value = date.max = localDay();
function initialiseMascot(){bindMascot(frame,{red:"islamic-studies/img/mascot/happy.webp",green:"urdu/img/happy.webp",sunflower:"sunflower/happy.webp"});}
let started = false;
let sessionUid;
async function showSession(user) {
  if (started && user?.uid !== sessionUid) {
    frame.removeAttribute("src");
    location.reload();
    return;
  }
  if (!user || started) return;
  sessionUid = user.uid;
  started = true;
  let token,admin=false;
  try{token=await user.getIdTokenResult();admin=token.claims?.email_verified===true && await matchesAdmin(token.claims.email)}catch{
    document.getElementById("status").textContent="Could not verify your sign-in. Sign out or reload to try again.";return;
  }
    // Authenticate first, then activate the account's private learning storage.
  try{window.missionActivateAccount(user.uid)}catch{
    document.getElementById("status").textContent="Could not safely open this account's learning storage. Sign out and try again.";return
  }
  initialiseMascot();
  let api,db,sync;
  try{
    api=await import(cdn+"firebase-firestore.js");
    const appApi=await import(cdn+"firebase-app.js");
    db=api.getFirestore(appApi.getApp());
    sync=createProgressSync(user,subjects,api,db);
  }catch{}
  experience(admin,startPreview(subjects,{parentAllowed:admin,account:{user,admin,api,db,sync}}));
  window.missionShell.googleSession = () => sessionUid;
}
const cdn = "https://www.gstatic.com/firebasejs/10.12.2/";
if(window.missionGuest===true&&window.missionGuestReady===true){
  initialiseMascot();
  document.getElementById("login").hidden=true;
  const loginButton=document.getElementById("logout");
  loginButton.hidden=false;loginButton.disabled=false;loginButton.textContent="Sign in";
  loginButton.onclick=()=>location.assign(location.pathname);
  experience(false,startPreview(subjects,{guest:true}));
  window.missionShell.googleSession=()=>null;
} else try {
  if (!window.WG?.FIREBASE?.apiKey) throw Error("Firebase web configuration unavailable");
  const [appApi,authApi] = await Promise.all([
    import(cdn+"firebase-app.js"),import(cdn+"firebase-auth.js")
  ]);
  const auth = authApi.getAuth(appApi.initializeApp(window.WG.FIREBASE));
  await authApi.setPersistence(auth,authApi.browserLocalPersistence);
  connectAccount(auth,authApi,showSession,async()=>{await Promise.race([Promise.resolve(window.missionShell?.beforeSignOut?.()),new Promise(resolve=>setTimeout(resolve,2200))])});
} catch {
  document.getElementById("login-status").textContent = "Sign-in couldn’t load. Check your connection and reload.";
}


async function experience(admin,change){
 const dash=document.getElementById('dashboard'),modes=adventureLabels;
 const sharedKey='hamdaan.homeStyle',localKey='hamdaan.homeStyle.local';
 const valid=mode=>typeof mode==='string'&&Object.hasOwn(modes,mode);
 const getSaved=key=>{try{return localStorage.getItem(key)}catch{return null}};
 const put=(key,value)=>{try{if(value===null)localStorage.removeItem(key);else localStorage.setItem(key,value)}catch{}};
 let shared=valid(getSaved(sharedKey))?getSaved(sharedKey):'classic';
 let override=valid(getSaved(localKey))?getSaved(localKey):null;
 // An explicit preview URL chooses a theme on this device only.
 if(valid(requestedTheme)){override=requestedTheme;put(localKey,override);try{const url=new URL(location.href);url.searchParams.delete('theme');history.replaceState(history.state,'',url.href)}catch{}}
 let current=null,api,ref,request=0,connected=false,pending=false;
 function apply(mode){if(!valid(mode)||mode===current)return;current=mode;change(mode)}
 apply(override||shared);

 // The appearance is deliberately independent of the cloud write. A local
 // override is explicit, survives reload, and never claims to be shared.
 const device=document.createElement('details');device.id='experience-device-control';
 const summary=document.createElement('summary');summary.textContent='Dashboard appearance on this device';
 const deviceLabel=document.createElement('label');deviceLabel.htmlFor='experience-local-choice';deviceLabel.textContent='Theme on this browser';
 const localMenu=document.createElement('select');localMenu.id='experience-local-choice';
 localMenu.add(new Option('Follow parent’s shared theme','follow'));
 for(const [k,v] of Object.entries(modes))localMenu.add(new Option(v,k));
 const deviceNote=document.createElement('small');deviceNote.setAttribute('role','status');
 device.append(summary,deviceLabel,localMenu,deviceNote);dash.append(device);

 const menu=document.createElement('select');menu.id='experience-shared-choice';
 const note=document.createElement('small');note.setAttribute('role','status');
 const retry=document.createElement('button');retry.type='button';retry.textContent='Retry sharing this theme';retry.hidden=true;
 const follow=document.createElement('button');follow.type='button';follow.textContent='Use shared theme on this device';follow.hidden=true;
 const preview=document.createElement('button');preview.type='button';preview.textContent='Open selected theme';preview.onclick=()=>document.querySelector('.apr-tabs button:first-child')?.click();
 if(admin){
  const panel=document.createElement('div');panel.id='experience-control';
  const label=document.createElement('label');label.htmlFor=menu.id;label.textContent='Dashboard experience';
  for(const [k,v] of Object.entries(modes))menu.add(new Option(v,k));
  panel.append(label,menu,note,preview,retry,follow);document.querySelector('#pace-parent .pace-parent-heading').after(panel);
 }
 function render(message){
  localMenu.value=override||'follow';menu.value=current||shared;
  deviceNote.textContent=override?'Local choice: '+modes[override]+'. Other devices can follow the parent’s shared theme ('+modes[shared]+').':'Following the shared theme: '+modes[shared]+'. You can choose a local appearance here without changing anyone else’s device.';
  retry.hidden=!override||pending;follow.hidden=!override;
  if(admin)note.textContent=message||(override?'Applied on this browser: '+modes[override]+'. Shared theme remains '+modes[shared]+'.':connected?'Shared theme: '+modes[shared]+' across devices.':'Using last saved theme. Shared settings are not connected.');
 }
 render();
 function localChoice(mode){
  ++request;pending=false;override=valid(mode)?mode:null;put(localKey,override);apply(override||shared);render();
 }
 localMenu.onchange=()=>localChoice(localMenu.value);
 follow.onclick=()=>localChoice(null);
 function receive(mode){
  if(!valid(mode))return;shared=mode;put(sharedKey,mode);if(!override)apply(shared);render(pending?'Applied on this browser. Waiting for the shared save.':undefined);
 }
 function failed(){connected=false;render(override?'Theme is applied here. Shared settings are unavailable; other devices have not been changed.':'Shared settings are unavailable. You can still choose a theme on this device.')}
 async function tryShare(mode){
  if(!admin||!valid(mode))return;
  const attempt=++request;override=mode;put(localKey,mode);apply(mode);pending=!!(api&&ref&&connected);
  render(pending?'Applied here. Saving this theme for all devices…':'Applied here. Shared settings are unavailable, so this choice is local.');
  if(!pending)return;
  try{
   // The server retains its existing authorization and validation. Do not
   // bypass a denied write by using another record or changing permissions.
   await api.setDoc(ref,{mode});
   if(attempt!==request)return;
   pending=false;shared=mode;put(sharedKey,mode);override=null;put(localKey,null);apply(mode);
   render('Saved for all devices: '+modes[mode]+'. Return to Learn to see the new theme.');
  }catch(error){
   if(attempt!==request)return;
   pending=false;const denied=error?.code==='permission-denied'||error?.code==='firestore/permission-denied';
   render(denied?'Theme applied on this browser. Firebase rejected the shared setting; other devices are unchanged.':'Theme applied on this browser. The shared save failed; other devices are unchanged.');
  }
 }
 menu.onchange=()=>void tryShare(menu.value);retry.onclick=()=>{if(override)void tryShare(override)};
 try{
  const [appApi,dbApi]=await Promise.all([import(cdn+'firebase-app.js'),import(cdn+'firebase-firestore.js')]);
  const app=appApi.getApps().length?appApi.getApp():appApi.initializeApp(window.WG.FIREBASE);
  api=dbApi;ref=dbApi.doc(dbApi.getFirestore(app),'dashboardSettings','experience');
  dbApi.onSnapshot(ref,{includeMetadataChanges:true},snap=>{
   if(snap.metadata?.hasPendingWrites)return;
   if(snap.metadata?.fromCache){failed();return}
   connected=true;receive(snap.data()?.mode??'classic');
  },failed);
 }catch{failed()}
}

async function matchesAdmin(email){
 if(!email||!crypto.subtle)return false;
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email.toLowerCase()));
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')==='0d2feea74ec19a0ad8f04b0179ba82fcff7e442dc90ae6e4dab25ae7d981db09';
}

