import {mountAccountProgress} from "./account-progress.js?v=1";
import {adventures} from './adventure.js?v=1';
import {bindPace} from "./pace.js?v=3";
import {bindNavigation} from "./navigation.js?v=6";
import {bindTheme} from "./theme.js?v=24";
import {progressSection,subjectProgressText,renderMissionDashboard,recordMathLearning} from "./progress-view.js?v=8";
import {bindStudyTime,localDay} from "./study-time.js?v=5";

export function startPreview(subjects,{guest=false,parentAllowed=false,account=null}={}) {
  const get = id => document.getElementById(id);
  const frame = get("subject-frame");
  const theme = bindTheme(frame);
  const clock = bindStudyTime(frame);
  const title = get("launchTitle");
  const status = get("status");
  const report = get("parent-report");
  const allowParent = !guest && parentAllowed === true;
  const subjectHeading = get("dash-subject-heading");
  let parentOpen = false;
  const cards = new Map();
  let active,progressHub,reportTimer;
  const pace = bindPace(subjects,frame,open,home,{parentAllowed:allowParent,onParentChange:setParentView});
  const navigation = bindNavigation(subjects,open,home,{onProgress:account?()=>setView("mine"):undefined});
  if(guest)get("brand").href="?guest=1";
  const save = id => localStorage.setItem("mission.preview.last",id);
  window.missionShell = {
    canOpen: id => active?.id === id,
    beforeSignOut(){home();return account?.sync?.flush(true)},
    save(id, nextState, route) {
      if (id === active?.id) {
        if(id==="math")recordMathLearning(nextState);
        if(account?.sync){clearTimeout(reportTimer);reportTimer=setTimeout(()=>account.sync.flush(),12000);}
        localStorage.setItem("mission.preview.route." + id,route);
      }
    },
    route(id, route) {
      if (id === active?.id) localStorage.setItem("mission.preview.route." + id,route);
    }
  };
  const world=adventures(frame,pace,theme,(id,target)=>open(subjects.find(s=>s.id===id),target));
  function open(subject,target) {
    if (active?.id === subject.id) return;
    progressHub?.set("learn");get("dashboard").dataset.progressView="learn";
    active = subject;world.prepare(subject.id,target);
    save(subject.id);
    const route = localStorage.getItem("mission.preview.route." + subject.id) || "";
    frame.title = subject.name;
    theme.show(subject.id);
    clock.show(subject.id);pace.open(subject.id);
    frame.src = "./" + subject.folder + "/" + "?v=nav9"+(guest?"&guest=1":"") + (target ? (target.startsWith("#/")?target:"") : (route.startsWith("#") ? route : ""));
    get("dashboard").hidden = true;
    get("lesson").hidden = false;
    report.hidden = true;
    status.textContent = "";
    navigation.show(subject.id);
  }
  function home() {
    active=undefined;
    theme.show();clock.show();pace.home();frame.removeAttribute("src");
    get("lesson").hidden=true;get("dashboard").hidden=false;
    title.textContent=guest?"Ready to learn?":account?.user?.displayName?"Hi, "+account.user.displayName.split(" ")[0]+"!":"Ready to learn?";
    get("learner-prompt").textContent="Pick a subject and let's go!";
    get("learner-prompt").hidden=false;get("worlds").hidden=false;
    const last=subjects.find(subject=>subject.id===localStorage.getItem("mission.preview.last"));
    get("continue").hidden=!last;
    if(last){get("continue").textContent="Continue "+last.name+" →";get("continue").onclick=()=>open(last);}
    status.textContent="";
    renderChild();navigation.show();world.home();
    get("dashboard").dataset.progressView="learn";progressHub?.set("learn");void account?.sync?.flush();
    window.scrollTo({top:0,behavior:"instant"});
  }
  function setParentView(open) {
    parentOpen=allowParent && open;
    if(account){report.hidden=true;return;}
    subjectHeading.textContent=parentOpen?"Subject results":"All subjects";
    if(parentOpen){report.hidden=false;renderReport();}
    else {report.hidden=true;restoreCards();renderChild(); for(const id of ["report","overview-metrics","weekly-chart","day-breakdown"])get(id)?.replaceChildren();}
  }
  function renderChild() {
    const chosen=get("mission-mascot").value;
    get("dashboard-mascot").src=({red:"islamic-studies/img/mascot/happy.webp",green:"urdu/img/happy.webp",sunflower:"sunflower/happy.webp"})[chosen]||"urdu/img/happy.webp";
  }
  function restoreCards() {
    for(const [link,template] of cards){link.replaceChildren(...Array.from(template.childNodes,n=>n.cloneNode(true)));link.style.removeProperty("--subject-color");link.style.removeProperty("--subject-wash");}
  }
  function renderReport() {
    if(account||!allowParent||!parentOpen)return;
    const day=get("reportDay").value||localDay();
    renderMissionDashboard(subjects,day);
  }
  for (const [index,subject] of subjects.entries()) {
    const link = get("setup").querySelectorAll("a.world")[index].cloneNode(true);
    link.href = "./" + subject.folder + "/" + (guest?"?guest=1":"");
    link.dataset.subject=subject.id;
    cards.set(link,link.cloneNode(true));
    link.onclick = event => {event.preventDefault();open(subject);};
    get("worlds").append(link);
  }
  if(allowParent){
    get("reportDay").onchange=renderReport;
  }else{
    document.querySelector(".dash-overview").remove();
    document.querySelector(".dash-results").remove();
  }
  get("mission-mascot").addEventListener("change",()=>{if(!get("dashboard").hidden){renderChild();renderReport();}});
  function setView(view){
    if(active)home();
    pace.showParent(view==="parent");
    get("dashboard").dataset.progressView=view;
    progressHub.set(view);
    window.scrollTo({top:0,behavior:"instant"});
  }
  if(account){
    progressHub=mountAccountProgress({subjects,...account,onLearn:s=>{if(s&&s.id){home();open(s)}else home()},onMyProgress:()=>setView("mine"),onParent:()=>setView("parent")});
    if(allowParent){
      get("pace-parent-close").onclick=home;
      get("pace-parent-open").onclick=()=>setView("parent");
    }
  }
  get("setup").hidden = true;
  home();
  return world.set;
}

