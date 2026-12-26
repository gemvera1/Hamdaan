(() => {
  const subject = document.currentScript.dataset.subject;
  let shell;
  try {
    const parent = window.parent !== window && window.parent.missionShell;
    if (parent?.canOpen(subject)) shell = parent;
  } catch {
    // Subject pages can still run on their own.
  }
  window.missionSubject = subject;
  window.missionSave = (key, state) => {
    window.recordMissionProgress?.(subject, key, state);
    shell?.save(subject, state, location.hash);
  };
  window.addEventListener("hashchange", () => shell?.route(subject, location.hash));
})();
