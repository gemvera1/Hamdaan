import {bindMascot} from "./mascot.js?v=4";
import {connectAccount} from "./account-login.js";
import {startPreview} from "./preview.js?v=21";
import {localDay} from "./study-time.js?v=5";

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
bindMascot(frame,{red:"islamic-studies/img/mascot/happy.webp",green:"urdu/img/happy.webp",sunflower:"sunflower/happy.webp"});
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
  const token=await user.getIdTokenResult();
  const admin=token.claims?.email_verified===true && await matchesAdmin(token.claims.email);
  startPreview(subjects,{parentAllowed:admin});
  experience(admin);
  window.missionShell.googleSession = () => sessionUid;
}
const cdn = "https://www.gstatic.com/firebasejs/10.12.2/";
if(window.missionGuest===true&&window.missionGuestReady===true){
  document.getElementById("login").hidden=true;
  const loginButton=document.getElementById("logout");
  loginButton.hidden=false;loginButton.textContent="Sign in";
  loginButton.onclick=()=>location.assign(location.pathname);
  startPreview(subjects,{guest:true});
  experience(false);
  window.missionShell.googleSession=()=>null;
} else try {
  if (!window.WG?.FIREBASE?.apiKey) throw Error("Firebase web configuration unavailable");
  const [appApi,authApi] = await Promise.all([
    import(cdn+"firebase-app.js"),import(cdn+"firebase-auth.js")
  ]);
  const auth = authApi.getAuth(appApi.initializeApp(window.WG.FIREBASE));
  await authApi.setPersistence(auth,authApi.browserLocalPersistence);
  connectAccount(auth,authApi,showSession);
} catch {
  document.getElementById("login-status").textContent = "Sign-in couldn’t load. Check your connection and reload.";
}


function experience(admin){
 const dash=document.getElementById('dashboard');
 const modes={classic:'Classic',star:'Star Explorer',grow:'Grow Club'};
 let current=Object.hasOwn(modes,window.homeStyle)?window.homeStyle:'classic';
 const panel=document.createElement('iframe');
 panel.id='experience';panel.hidden=true;dash.prepend(panel);
 function apply(mode){
   current=mode;panel.title=modes[mode];panel.hidden=mode==='classic';
   dash.classList.toggle('alt',!panel.hidden);
   if(panel.hidden)panel.removeAttribute('src');else panel.src=mode+'.html?v=1';
 }
 window.addEventListener('message',e=>{
   if(e.origin!==location.origin||e.source!==panel.contentWindow||panel.hidden)return;
   if(Number.isFinite(e.data?.height))panel.style.height=Math.max(250,Math.min(3000,e.data.height+2))+'px';
   if(!dash.hidden&&!dash.classList.contains('pace-parent-mode')&&subjects.some(s=>s.id===e.data?.lesson)){
     document.querySelector('#worlds [data-subject="'+e.data.lesson+'"]').click();
     window.scrollTo(0,0);
   }
 });
 apply(current);
 if(!admin)return;
 const label=document.createElement('label');label.id='experience-control';label.textContent='Dashboard experience';
 const menu=document.createElement('select');for(const [k,v] of Object.entries(modes))menu.add(new Option(v,k));
 menu.value=current;const note=document.createElement('small');note.textContent='Applies to everyone using this browser, including guests.';
 menu.onchange=()=>{
   if(!Object.hasOwn(modes,menu.value))return;
   try{localStorage.setItem('hamdaan.homeStyle',menu.value)}catch{menu.value=current;note.textContent='Could not save. Check browser storage.';return}
   apply(menu.value);note.textContent='Saved on this browser. Return to adventures to play.';
 };
 label.append(menu,note);document.querySelector('#pace-parent .pace-parent-heading').after(label);
}

async function matchesAdmin(email){
 if(!email||!crypto.subtle)return false;
 const digest=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(email.toLowerCase()));
 return Array.from(new Uint8Array(digest),b=>b.toString(16).padStart(2,'0')).join('')==='0d2feea74ec19a0ad8f04b0179ba82fcff7e442dc90ae6e4dab25ae7d981db09';
}
