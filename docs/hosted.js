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
function showSession(user) {
  if (started && user?.uid !== sessionUid) {
    frame.removeAttribute("src");
    location.reload();
    return;
  }
  if (!user || started) return;
  sessionUid = user.uid;
  started = true;
  startPreview(subjects,{parentAllowed:true});
  window.missionShell.googleSession = () => sessionUid;
}
const cdn = "https://www.gstatic.com/firebasejs/10.12.2/";
if(window.missionGuest===true&&window.missionGuestReady===true){
  document.getElementById("login").hidden=true;
  const loginButton=document.getElementById("logout");
  loginButton.hidden=false;loginButton.textContent="Sign in";
  loginButton.onclick=()=>location.assign(location.pathname);
  startPreview(subjects,{guest:true});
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

