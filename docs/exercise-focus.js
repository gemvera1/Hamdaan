/* Shared, reversible exercise chrome. Never removes subject navigation or settings. */
(() => {
  const root = document.documentElement, subject = document.currentScript.dataset.subject;
  root.dataset.exerciseSubject = subject;
  root.toggleAttribute("data-mission-embedded",window.top!==window);
  const selectors = {
    islamic:'#app #mount .quiz,#app #mount .opts,#app #mount .qtext,#app .dm-session',
    urdu:'#view-learn:not(.hidden) #session-arena:not(.hidden)',
    math:'#practice:not([hidden])',
    pakistan:'#app .quiz,#app .match-grid,#app .memory-grid,#app .flipbook',
    science:'.sc-quiz .sc-quiz-opts,#stageMount .sc-inquiry,#stageMount .sc-buddy',
    english:'#main .game-board,#main [data-canswer],#main [data-pquiz],#main [data-emotion]'
  };
  function init() {
    const header = document.querySelector('body > header');
    if (!header) return;
    const button = document.createElement('button');
    button.type = 'button'; button.className = 'exercise-menu-toggle';
    button.textContent = 'Subject menu ☰'; button.setAttribute('aria-expanded','false');
    button.onclick = () => {
      const open = header.toggleAttribute('data-exercise-menu-open');
      button.setAttribute('aria-expanded',String(open));
    };
    header.prepend(button);
    function close(){header.removeAttribute("data-exercise-menu-open");button.setAttribute("aria-expanded","false");}
    // Use the existing subject navigation handlers so active lessons save/leave normally.
    function subjectHome(){
      close();
      if(subject==="islamic"||subject==="pakistan"){location.hash="#/";window.scrollTo(0,0);return;}
      const selectors={urdu:"#nav-garden",math:".mx-brand[data-nav=today]",science:"#brandHomeBtn",english:"header .brand[data-view=today]"};
      const control=document.querySelector(selectors[subject]);
      if(control){control.click();window.scrollTo(0,0);return;}
      location.hash="";location.reload();
    }
    window.missionSubjectHome=subjectHome;
    if(window.top===window){
      const labels={islamic:"Islamic Studies",urdu:"Urdu",math:"Math Explorer",pakistan:"Pakistan Studies",science:"Science",english:"English"};
      const bar=document.createElement("nav");bar.className="mission-direct-nav";bar.setAttribute("aria-label","Subject and dashboard navigation");
      const dash=document.createElement("a");dash.textContent="← Dashboard";dash.href=window.missionGuest?"../?guest=1":"../";
      const home=document.createElement("button");home.type="button";home.textContent=(labels[subject]||"Subject")+" home";home.onclick=subjectHome;
      const menu=document.createElement("button");menu.type="button";menu.textContent="Menu ☰";menu.onclick=event=>{event.stopPropagation();button.click();};
      bar.append(dash,home,menu);header.before(bar);root.setAttribute("data-mission-direct-nav","");root.removeAttribute("data-urdu-header-pending");
    }
    document.addEventListener("keydown",e=>{if(e.key==="Escape"&&header.hasAttribute("data-exercise-menu-open")){close();button.focus();}});
    document.addEventListener("click",e=>{if(header.hasAttribute("data-exercise-menu-open")&&!header.contains(e.target))close();});
    header.addEventListener("click",e=>{const target=e.target.closest("nav button,nav a,[data-nav],.nav-pill,#sheet a");if(target&&target!==button&&target.getAttribute("aria-haspopup")!=="true")close();});
    function update() {
      const candidates = [...document.querySelectorAll(selectors[subject])];
      const active = candidates.some(el => el.getClientRects().length && !el.closest('[hidden],.hidden'));
      const reading = !!document.querySelector(".flipbook,.sc-reading:has(.sc-spread),.storybook .book-spread,.dm-reading,#view-poem:not(.hidden) .urdu-reader");
      root.toggleAttribute("data-book-reading",reading);
      const compact = active || reading || matchMedia('(max-width: 1100px)').matches;
      root.toggleAttribute('data-subject-compact',compact);
      if (root.hasAttribute('data-exercise-focus') !== active) {
        root.toggleAttribute('data-exercise-focus',active);
        header.removeAttribute('data-exercise-menu-open');
        button.setAttribute('aria-expanded','false');
      }
    }
    let queued = false;
    const observer = new MutationObserver(() => {
      if (queued) return;
      queued = true; requestAnimationFrame(() => {queued = false;update()});
    });
    observer.observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:['class','hidden']});
    addEventListener('resize',update);
    addEventListener('hashchange',()=>{header.removeAttribute('data-exercise-menu-open');button.setAttribute('aria-expanded','false');update()});
    header.addEventListener('click', e=>{if(e.target.closest('a[href],nav button[data-view],.mx-nav button')){header.removeAttribute('data-exercise-menu-open');button.setAttribute('aria-expanded','false')}});
    update();
  }
  if (document.readyState === 'loading') document.addEventListener('DOMContentLoaded',init,{once:true});
  else init();
})();
