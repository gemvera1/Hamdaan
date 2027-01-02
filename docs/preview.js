import {combined} from "./account-progress.js?v=20270102-session-report3";
import {captureProgress} from "./progress-view.js?v=20270101-science-time1";
import {mountAccountProgress} from "./account-progress.js?v=20270102-session-report3";
import {adventures} from './adventure.js?v=20261231-blockworld1';
import {bindPace} from "./pace.js?v=20270101-science-time1";
import {bindNavigation} from "./navigation.js?v=20261229-audit4";
import {bindTheme} from "./theme.js?v=20261229-voyages1";
import {progressSection,subjectProgressText,renderMissionDashboard,recordMathLearning} from "./progress-view.js?v=20270101-science-time1";
import {createSession,completeSession} from "./session-report.js?v=20270102-session-report3";
import {activityEvents} from "./progress-view.js?v=20270101-science-time1";
import {RECITATION_SURAHS} from "./study-time.js?v=20270102-session-report3";
import {bindStudyTime,localDay} from "./study-time.js?v=20270102-session-report3";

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
  let active,progressHub,reportTimer,session;
  // A baseline is ephemeral, and only the parent-enabled signed-in account
  // writes completed sessions. No guest/other learner session queue.
  function beginSession(subject){if(!account?.sync)return;try{session=createSession(subject,captureProgress([subject]),undefined,undefined,day=>activityEvents(subject.id,day))}catch{session=null}}
  function finishSession(){
    if(!session)return;
    const previous=session;session=null;
    if(!account?.sync?.sessionReportingEnabled())return;
    try{const report=captureProgress([{id:previous.subject}]);account.sync.recordCompletedSession(completeSession(previous,report,day=>activityEvents(previous.subject,day),RECITATION_SURAHS))}catch{}
  }
  function flushRecitation(){try{if(active?.id==="islamic")frame.contentWindow?.missionFlushRecitation?.()}catch{}}
  const pace = bindPace(subjects,frame,open,home,{parentAllowed:allowParent,onParentChange:setParentView,onPause:value=>clock.pause(value),getAccountToday:account?()=>progressHub?.todayReport():null});
  const navigation = bindNavigation(subjects,open,home,{onProgress:account?()=>setView("mine"):undefined});
  if(guest)get("brand").href="?guest=1";
  const save = id => localStorage.setItem("mission.preview.last",id);
  window.missionShell = {
    canOpen: id => active?.id === id,
    beginLearning(id){if(active?.id===id&&!session)beginSession(active)},
    completeDailyLesson(id){
      if(!["urdu","islamic"].includes(id)||active?.id!==id)return;
      // Both guided lessons call this only after the completion marker is saved.
      // Flush the active clock and do not start a second session on results.
      clock.flush();finishSession();void account?.sync?.flush();
    },
    recordRecitation(slices,surah){
      if(active?.id==="islamic"&&clock.creditRecitation(slices,surah)){pace.creditRecitation(slices);return true;}return false;
    },
    recitationStopped(){if(active?.id==="islamic")void account?.sync?.flush();},
    beforeSignOut(){home();return account?.sync?.flush(true)},
    save(id, nextState, route) {
      if (id === active?.id) {
        if(id==="math")recordMathLearning(nextState);
        if(account?.sync&&!reportTimer){reportTimer=setTimeout(()=>{reportTimer=null;void account.sync.flush()},2000);}
        localStorage.setItem("mission.preview.route." + id,route);
      }
    },
    route(id, route) {
      if (id === active?.id) localStorage.setItem("mission.preview.route." + id,route);
    }
  };
  const world=adventures(frame,pace,theme,(id,target)=>open(subjects.find(s=>s.id===id),target),()=>account?.sync?combined(account.sync.devices()):captureProgress(subjects));
 account?.sync?.subscribe(()=>world.refresh());
  // Top-level entries make Back usable even on browsers that replace the
  // initial about:blank iframe entry instead of creating nested history.
  const historySubject=id=>{try{history.pushState({...history.state,missionSubject:id},"",location.href)}catch{}};
  try{history.replaceState({...history.state,missionSubject:null},"",location.href)}catch{}
  function open(subject,target,{adopt=false,historyEntry=true}={}) {
    if (active?.id === subject.id) return;
    progressHub?.set("learn");get("dashboard").dataset.progressView="learn";
    if(historyEntry&&!adopt)historySubject(subject.id);
    if(active){flushRecitation();clock.show();pace.home();finishSession()}
    active = subject;beginSession(subject);world.prepare(subject.id,target);
    save(subject.id);
    const route = localStorage.getItem("mission.preview.route." + subject.id) || "";
    frame.title = subject.name;
    theme.show(subject.id);
    clock.show(subject.id);pace.open(subject.id);
    if(!adopt){const dest="./" + subject.folder + "/" + "?v="+(subject.id==="urdu"?"20270101-urdu-report2":subject.id==="science"?"20270101-science-time1":"20261231-recitation-time1")+(guest?"&guest=1":"") + (target ? (target.startsWith("#/")?target:"") : (route.startsWith("#") ? route : ""));
      if(historyEntry)frame.src=dest;else frame.contentWindow.location.replace(new URL(dest,location.href).href);
    }
    get("dashboard").hidden = true;
    get("lesson").hidden = false;
    report.hidden = true;
    status.textContent = "";
    navigation.show(subject.id);
  }
  function home({preserveFrame=false,historyEntry=true}={}) {
    const previous=active?.id;
    flushRecitation();
    if(previous&&historyEntry)historySubject(null);
    active=undefined;
    if(preserveFrame){clock.pause(true);try{frame.contentWindow.speechSynthesis?.cancel();for(const media of frame.contentDocument.querySelectorAll("audio,video"))media.pause()}catch{}}
    theme.show();clock.show();pace.home();finishSession();if(!preserveFrame)frame.removeAttribute("src");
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
    if(previous){
      const controls=[...document.querySelectorAll(`#worlds [data-subject="${previous}"],#experience [data-world="${previous}"]`)];
      const target=controls.find(el=>el.getClientRects().length&&!el.closest("[hidden]"));
      (target||get("continue"))?.focus({preventScroll:true});
    }
  }
  // A regular page exit finalizes the session; backgrounding and BFCache
  // leave the active session paused. If offline, the next sync retries it.
  window.addEventListener("pagehide",event=>{
    if(event.persisted)return;
    flushRecitation();finishSession();void account?.sync?.flush();
  });
  window.addEventListener("pageshow",()=>{if(active&&!session)beginSession(active)});
  // Browser Back/Forward may navigate the embedded history without clicking
  // a dashboard control. Keep the surrounding shell and the loaded subject aligned.
  frame.addEventListener("load",()=>{
    try{
      const href=frame.contentWindow?.location.href;
      if(href==="about:blank"){
        if(active&&!get("lesson").hidden)home({preserveFrame:true,historyEntry:false});
        return;
      }
      const url=new URL(href);if(url.origin!==location.origin)return;
      const restored=subjects.find(s=>{const path=new URL("./"+s.folder+"/",location.href).pathname;return url.pathname===path||url.pathname===path+"index.html"});
      if(restored&&restored.id!==active?.id&&(active||history.state?.missionSubject===restored.id)){open(restored,undefined,{adopt:true,historyEntry:false});frame.dispatchEvent(new Event("load"))}
    }catch{}
  });
  window.addEventListener("popstate",event=>{
    const restored=subjects.find(s=>s.id===event.state?.missionSubject);
    if(!restored){if(active)home({preserveFrame:true,historyEntry:false});return;}
    if(restored.id===active?.id)return;
    let current=false;try{const u=new URL(frame.contentWindow.location.href);const path=new URL("./"+restored.folder+"/",location.href).pathname;current=u.origin===location.origin&&(u.pathname===path||u.pathname===path+"index.html")}catch{}
    open(restored,undefined,{adopt:current,historyEntry:false});if(current)frame.dispatchEvent(new Event("load"));
  });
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
  home();document.documentElement.dataset.missionReady="true";
  return world.set;
}


