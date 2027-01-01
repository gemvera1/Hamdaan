const appContainer = document.getElementById('appContainer');

function renderApp() {
  renderHeader();
  const nav = state.activeNav;
  window.missionScienceScene?.(nav);
  if (nav === 'units') renderUnitsOverview(appContainer);
  else if (nav === 'worlds') renderScienceWorlds(appContainer);
  else if (nav === 'play') renderSciencePlay(appContainer);
  else if (nav === 'progress') renderScienceProgress(appContainer);
  else if (nav === 'rankquiz') renderScienceRankQuiz(appContainer);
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


