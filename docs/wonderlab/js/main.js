const appContainer = document.getElementById('appContainer');

function renderApp() {
  renderHeader();
  const nav = state.activeNav;
  if (nav === 'units') renderUnitsOverview(appContainer);
  else if (nav === 'chapter' || nav === 'lab') renderChapterView(appContainer);
  else if (nav === 'coach') renderCoachView(appContainer);
  else if (nav === 'ch1quiz') renderQuizView(appContainer);
  else if (nav === 'lightning') renderLightningView(appContainer);
  else renderUnitsOverview(appContainer);
  window.scrollTo({ top: 0 });
}

document.addEventListener('DOMContentLoaded', () => {
  state.activeNav = 'units';
  updateStreak();
  Juice.mountSparky();
  initNav();
  initResetProgress();
  renderApp();
});

