export function bindNavigation(subjects, onOpen, onHome) {
  const nav = document.getElementById("subject-nav");
  const bar = document.getElementById("top-bar");
  const home = document.getElementById("home");
  const brand = document.getElementById("brand");
  const frame = document.getElementById("subject-frame");
  const focusHome = document.getElementById("focus-home"), focusSubject = document.getElementById("focus-subject"), focusMenu = document.getElementById("focus-menu");
  function setMenu(open) { bar.toggleAttribute("data-focus-menu-open",open); focusMenu?.setAttribute("aria-expanded",String(open)); fitLesson(); }
  if (focusHome) focusHome.onclick = onHome;
  if (focusMenu) focusMenu.onclick = () => setMenu(!bar.hasAttribute("data-focus-menu-open"));
  const status = document.getElementById("status");
  const links = subjects.map(subject => {
    const button = document.createElement("button");
    button.type = "button";
    button.textContent = subject.name;
    button.onclick = () => onOpen(subject);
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
      nav.hidden = !active;
      bar.toggleAttribute("data-lesson-focus",!!active);
      for (const el of [focusHome,focusSubject,focusMenu]) if (el) el.hidden = !active;
      if (focusSubject) focusSubject.textContent = subjects.find(s=>s.id===active)?.name || "";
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
