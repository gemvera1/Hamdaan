import {bindPace} from "./pace.js?v=1";
import {bindNavigation} from "./navigation.js?v=5";
import {bindTheme} from "./theme.js?v=2";
import {progressSection,subjectProgressText,renderMissionDashboard,recordMathLearning} from "./progress-view.js?v=7";
import {bindStudyTime,localDay} from "./study-time.js?v=5";

export function startPreview(subjects,{guest=false}={}) {
  const get = id => document.getElementById(id);
  const frame = get("subject-frame");
  const theme = bindTheme(frame);
  const clock = bindStudyTime(frame);
  const title = get("launchTitle");
  const status = get("status");
  const report = get("parent-report");
  let active;
  const pace = bindPace(subjects,frame,open,home);
  const navigation = bindNavigation(subjects,open,home);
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
  function open(subject) {
    if (active?.id === subject.id) return;
    active = subject;
    save(subject.id);
    const route = localStorage.getItem("mission.preview.route." + subject.id) || "";
    frame.title = subject.name;
    theme.show(subject.id);
    clock.show(subject.id);pace.open(subject.id);
    frame.src = "./" + subject.folder + "/" + "?v=nav8"+(guest?"&guest=1":"") + (route.startsWith("#") ? route : "");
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
    report.hidden=false;title.textContent=guest?"Welcome, learner!":"Welcome, Hamdaan!";
    get("learner-prompt").textContent=guest?"Guest mode · your learning progress is separate and saved on this browser.":`Your learning journey across all ${subjects.length} subjects.`;
    get("learner-prompt").hidden=false;get("worlds").hidden=false;
    const last=subjects.find(subject=>subject.id===localStorage.getItem("mission.preview.last"));
    get("continue").hidden=!last;
    if(last){get("continue").textContent="Continue "+last.name+" →";get("continue").onclick=()=>open(last);}
    status.textContent="";
    renderReport();navigation.show();
    window.scrollTo({top:0,behavior:"instant"});
  }
  function showReport() {
    pace.showParent();report.hidden=false;renderReport();get("reportDay").scrollIntoView({block:"start",behavior:"smooth"});
  }
  function renderReport() {
    const day=get("reportDay").value||localDay();
    renderMissionDashboard(subjects,day);
  }
  for (const [index,subject] of subjects.entries()) {
    const link = get("setup").querySelectorAll("a.world")[index].cloneNode(true);
    link.href = "./" + subject.folder + "/";
    const heading = link.querySelector(".world-heading");
    link.dataset.subject=subject.id;
    const label = document.createElement("span");
    label.className = "world-label";
    const detail = document.createElement("small");
    detail.id = "progress-"+subject.id;
    detail.className = "world-progress";
    label.append(heading.querySelector("strong"),detail);
    heading.append(label);
    link.onclick = event => {event.preventDefault();open(subject);};
    get("worlds").append(link);
  }
  const toggle = document.createElement("button");
  toggle.type = "button";toggle.textContent="Results";
  toggle.onclick = showReport;
  get("top-bar").querySelector(".header-inner").append(toggle);
  const observer = new MutationObserver(() => {toggle.hidden = !get("lesson").hidden;});
  observer.observe(get("lesson"),{attributes:true,attributeFilter:["hidden"]});
  get("reportDay").onchange = renderReport;
  get("mission-mascot").addEventListener("change",()=>{if(!get("dashboard").hidden)renderReport()});
  get("setup").hidden = true;
  home();
}

