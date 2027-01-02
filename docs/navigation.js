export function bindNavigation(subjects, onOpen, onHome, {onProgress}={}) {
  const nav = document.getElementById("subject-nav");
  const bar = document.getElementById("top-bar");
  const home = document.getElementById("home");
  const brand = document.getElementById("brand");
  const frame = document.getElementById("subject-frame");
  const focusHome = document.getElementById("focus-home"), focusSubject = document.getElementById("focus-subject"), focusMenu = document.getElementById("focus-menu");
  const panel=document.createElement("div");
  panel.id="focus-panel"; panel.hidden=true;
  const section=(title,...items)=>{
    const group=document.createElement("section");
    const label=document.createElement("h2");label.textContent=title;
    group.append(label,...items.filter(Boolean));panel.append(group);
  };
  const currentHome=document.createElement("button");currentHome.type="button";currentHome.textContent="Subject home";
  function goSubjectHome(){
    setMenu(false);
    try{const action=frame.contentWindow?.missionSubjectHome;if(typeof action==="function"){action();return;}}catch{}
    const dest=new URL(frame.src,location.href);dest.hash="";frame.src=dest.href;
  }
  currentHome.onclick=goSubjectHome;
  const current=document.createElement("button");current.type="button";current.textContent="Subject controls";
  current.onclick=()=>{setMenu(false);const toggle=frame.contentDocument?.querySelector(".exercise-menu-toggle");if(toggle){toggle.click();toggle.focus();}};
  function structure(){
    section("Current subject",currentHome,current);
    if(onProgress){const b=document.createElement("button");b.type="button";b.textContent="My progress";b.onclick=()=>{setMenu(false);onProgress()};section("Learning progress",b)}
    section("Learning areas",nav);
    section("Settings",...bar.querySelectorAll(".theme-control"),document.getElementById("logout"));
    bar.querySelector(".header-inner").append(panel);
    focusMenu?.setAttribute("aria-controls",panel.id);
  }
  document.addEventListener("keydown",e=>{if(e.key==="Escape"&&!panel.hidden){setMenu(false);focusMenu.focus();}});
  document.addEventListener("pointerdown",e=>{if(!panel.hidden&&!panel.contains(e.target)&&!focusMenu.contains(e.target))setMenu(false);});
  frame.addEventListener("load",()=>frame.contentDocument?.addEventListener("pointerdown",()=>{if(!panel.hidden)setMenu(false);}));
  function setMenu(open) { panel.hidden=!open; bar.toggleAttribute("data-focus-menu-open",open); focusMenu?.setAttribute("aria-expanded",String(open)); fitLesson(); }
  if (focusHome) focusHome.onclick = onHome;
  if(focusSubject)focusSubject.onclick=goSubjectHome;
  if (focusMenu) focusMenu.onclick = () => setMenu(!bar.hasAttribute("data-focus-menu-open"));
  const status = document.getElementById("status");
  let studySection=null;
  function placeStudyControls(active){
    const toolbar=document.getElementById("pace-session");
    if(!toolbar)return;
    if(active==="english"){
      if(!studySection||!studySection.isConnected){studySection=document.createElement("section");studySection.className="english-study-controls";const label=document.createElement("h2");label.textContent="Study controls";studySection.append(label);panel.prepend(studySection);}
      studySection.append(toolbar);
    }else if(toolbar.parentNode!==bar){bar.append(toolbar);studySection?.remove();studySection=null;}
  }
  const links = subjects.map(subject => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = subject.name;
    button.onclick = () => {setMenu(false);onOpen(subject);};
    nav.append(button);
    return [subject.id,button];
  });
  home.onclick = onHome;
  brand.onclick = event => {
    if (nav.hidden) return;
    event.preventDefault();
    onHome();
  };
  function fitLesson() {
    document.documentElement.style.setProperty("--lesson-offset",
      Math.ceil(bar.getBoundingClientRect().height + status.getBoundingClientRect().height) + "px");
  }
  if(typeof ResizeObserver==="function"){
    const observer=new ResizeObserver(fitLesson);observer.observe(bar);observer.observe(status);
  }
  window.addEventListener("resize",fitLesson);
  return {
    show(active) {
      if(active&&!panel.isConnected)structure();
      placeStudyControls(active);
      bar.dataset.activeSubject=active||"";
      if(!active&&panel.isConnected){const inner=bar.querySelector(".header-inner");inner.append(nav,...panel.querySelectorAll(".theme-control,#logout"));panel.remove();panel.replaceChildren();}
      nav.hidden = !active;
      bar.toggleAttribute("data-lesson-focus",!!active);
      for (const el of [focusHome,focusSubject,focusMenu]) if (el) el.hidden = !active;
      if(focusSubject){const name=subjects.find(s=>s.id===active)?.name||"";document.getElementById("focus-subject-name").textContent=active==="english"?"English":name;focusSubject.setAttribute("aria-label",name?name+" home":"Subject home");currentHome.textContent=name?name+" home":"Subject home";}
      setMenu(false);
      for (const [id,button] of links) {
        if (id === active) button.setAttribute("aria-current","page");
        else button.removeAttribute("aria-current");
      }
      fitLesson();
      if (active) frame.focus();
    }
  };
}
