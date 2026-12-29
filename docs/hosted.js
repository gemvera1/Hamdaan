import {adventureLabels} from "./adventure-modes.js?v=20261229-voyages1";
import {bindMascot} from "./mascot.js?v=20261229-audit4";
import {connectAccount} from "./account-login.js?v=20261229-audit4";
import {startPreview} from "./preview.js?v=20261229-voyages1";
import {createProgressSync} from "./account-progress.js?v=20261229-charts1";
import {localDay} from "./study-time.js?v=20261229-audit4";

const subjects = [
  {id:"islamic",name:"Islamic Studies",folder:"islamic-studies"},
  {id:"urdu",name:"Urdu",folder:"urdu"},
  {id:"math",name:"Math Explorer",folder:"math-explorer"},
  {id:"pakistan",name:"Pakistan Studies",folder:"pakistan"},
  {id:"science",name:"Science",folder:"wonderlab"},
  {id:"english",name:"English · WordQuest",folder:"english"}
];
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
 const dash=document.getElementById('dashboard');
 const modes=adventureLabels;
 let current=Object.hasOwn(modes,localStorage.getItem('hamdaan.homeStyle'))?localStorage.getItem('hamdaan.homeStyle'):'classic';
 function apply(mode){current=mode;change(mode)}
 apply(current);

 const menu=document.createElement('select'),note=document.createElement('small');
 if(admin){
   const label=document.createElement('label');label.id='experience-control';label.textContent='Dashboard experience';
   for(const [k,v] of Object.entries(modes))menu.add(new Option(v,k));
   menu.value=current;menu.disabled=true;note.setAttribute('role','status');note.textContent='Connecting to shared settings…';
   label.append(menu,note);document.querySelector('#pace-parent .pace-parent-heading').after(label);
 }
 const failed=()=>{menu.disabled=true;note.textContent='Cannot sync right now. Reconnect and reload to try again.'};
 try{
   const [appApi,dbApi]=await Promise.all([import(cdn+'firebase-app.js'),import(cdn+'firebase-firestore.js')]);
   const app=appApi.getApps().length?appApi.getApp():appApi.initializeApp(window.WG.FIREBASE);
   const ref=dbApi.doc(dbApi.getFirestore(app),'dashboardSettings','experience');
   let saving=false;
   function receive(mode){
     if(!Object.hasOwn(modes,mode))return;
     try{localStorage.setItem('hamdaan.homeStyle',mode)}catch{}
     if(current!==mode)apply(mode);
     menu.value=mode;
   }
   dbApi.onSnapshot(ref,{includeMetadataChanges:true},snap=>{
     if(snap.metadata.hasPendingWrites||saving)return;
     if(snap.metadata.fromCache){failed();return}
     receive(snap.data()?.mode??'classic');menu.disabled=false;
     note.textContent='Shared across all devices, including guest dashboards.';
   },failed);
   if(admin)menu.onchange=async()=>{
     const mode=menu.value;if(saving||menu.disabled||!Object.hasOwn(modes,mode))return;
     saving=true;menu.disabled=true;note.textContent='Saving for all devices…';
     try{
       await dbApi.setDoc(ref,{mode});receive(mode);
       note.textContent='Saved for all devices. Return to adventures to play.';
     }catch{menu.value=current;note.textContent='Change failed. Check your connection and admin sign-in.'}
     finally{saving=false;menu.disabled=false}
   };
 }catch{failed()}
}

async function matchesAdmin(email){
 if(!email||!crypto.subtle)return false;
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email.toLowerCase()));
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')==='0d2feea74ec19a0ad8f04b0179ba82fcff7e442dc90ae6e4dab25ae7d981db09';
}
