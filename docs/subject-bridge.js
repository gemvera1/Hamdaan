(() => {
  const subject = document.currentScript.dataset.subject;
  let shell;
  try {
    const parent = window.parent !== window && window.parent.missionShell;
    if (parent?.canOpen(subject)) shell = parent;
  } catch {
    // Subject pages can still run on their own.
  }
  // A subject restored by browser history may load before its parent adopts it.
  function currentShell(){try{const parent=window.parent!==window&&window.parent.missionShell;if(parent?.canOpen(subject))return parent}catch{}return null}
  window.missionSubject = subject;
  window.missionSave = (key, state) => {
    window.recordMissionProgress?.(subject, key, state);
    (currentShell()||shell)?.save(subject, state, location.hash);
  };
  window.missionBeginLearning=()=>currentShell()?.beginLearning?.(subject);
  window.missionCompleteDailyLesson=()=>currentShell()?.completeDailyLesson?.(subject);
  window.addEventListener("hashchange", () => (currentShell()||shell)?.route(subject, location.hash));
})();
