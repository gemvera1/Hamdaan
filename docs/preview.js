import {adventures} from './adventure.js?v=1';
import {bindPace} from "./pace.js?v=2";
import {bindNavigation} from "./navigation.js?v=5";
import {bindTheme} from "./theme.js?v=24";
import {progressSection,subjectProgressText,renderMissionDashboard,recordMathLearning} from "./progress-view.js?v=7";
import {bindStudyTime,localDay} from "./study-time.js?v=5";

export function startPreview(subjects,{guest=false,parentAllowed=false}={}) {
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
  let active;
  const pace = bindPace(subjects,frame,open,home,{parentAllowed:allowParent,onParentChange:setParentView});
  const navigation = bindNavigation(subjects,open,home);
  if(guest)get("brand").href="?guest=1";
  const save = id => localStorage.setItem("mission.preview.last",id);
  window.missionShell = {
    canOpen: id => active?.id === id,
    save(id, nextState, route) {
      if (id === active?.id) {
        if(id==="math")recordMathLearning(nextState);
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
    active = subject;world.prepare(subject.id,target);
    save(subject.id);
    const route = localStorage.getItem("mission.preview.route." + subject.id) || "";
    frame.title = subject.name;
    theme.show(subject.id);
    clock.show(subject.id);pace.open(subject.id);
    frame.src = "./" + subject.folder + "/" + "?v=nav8"+(guest?"&guest=1":"") + (target ? (target.startsWith("#/")?target:"") : (route.startsWith("#") ? route : ""));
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
    title.textContent=guest?"Ready to learn?":"Hi, Hamdaan!";
    get("learner-prompt").textContent="Pick a subject and let's go!";
    get("learner-prompt").hidden=false;get("worlds").hidden=false;
    const last=subjects.find(subject=>subject.id===localStorage.getItem("mission.preview.last"));
    get("continue").hidden=!last;
    if(last){get("continue").textContent="Continue "+last.name+" →";get("continue").onclick=()=>open(last);}
    status.textContent="";
    renderChild();navigation.show();world.home();
    window.scrollTo({top:0,behavior:"instant"});
  }
  function setParentView(open) {
    parentOpen=allowParent && open;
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
    if(!allowParent||!parentOpen)return;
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
  get("setup").hidden = true;
  home();
  return world.set;
}

