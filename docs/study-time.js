export function localDay(now = new Date()) {
  return [now.getFullYear(),now.getMonth()+1,now.getDate()]
    .map(part => String(part).padStart(2,"0")).join("-");
}
const timeKey = (id,day) => "mission-control.study-time." + id + "." + day;
export function studyTime(id,day) {
  try { return Math.max(0,Number(localStorage.getItem(timeKey(id,day))) || 0); }
  catch { return 0; }
}
export function timeLabel(seconds) {
  if (!seconds) return "";
  return seconds < 60 ? "<1 min" : Math.floor(seconds/60) + " min";
}
export function bindStudyTime(frame) {
  let subject;
  let ready = false;
  let lastTick = Date.now();
  let lastAction = 0;
  let liveDay = localDay();
  function tick() {
    const now = Date.now();
    const day = localDay();
    if (subject && ready && document.visibilityState === "visible" && now-lastAction < 90000) {
      const seconds = Math.min(5,Math.max(0,(now-lastTick)/1000));
      if (day === liveDay && seconds >= 0.2) {
        try { localStorage.setItem(timeKey(subject,day),String(studyTime(subject,day)+seconds)); } catch {}
      }
    }
    lastTick = now;
    liveDay = day;
  }
  function interacted() {
    if (Date.now()-lastAction >= 90000) lastTick = Date.now();
    lastAction = Date.now();
  }
  frame.addEventListener("load",() => {
    if (!subject) return;
    try {
      const doc = frame.contentDocument;
      if (!doc?.querySelector("header")) return;
      ready = true;
      lastTick = Date.now();
      lastAction = lastTick;
      for (const event of ["pointerdown","keydown","wheel","touchstart"]) {
        doc.addEventListener(event,interacted,{passive:true,capture:true});
      }
    } catch {}
  });
  window.addEventListener("pagehide",tick);
  document.addEventListener("visibilitychange",() => {lastTick = Date.now();});
  setInterval(tick,5000);
  return {
    show(id) {
      tick();
      subject = id;
      ready = false;
      lastAction = 0;
    }
  };
}
