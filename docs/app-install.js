/* Progressive enhancement only: no changes to learner or account storage. */
(() => {
  const button = document.getElementById('app-install-button');
  const dialog = document.getElementById('app-install-dialog');
  if (!button || !dialog) return;
  const instructions = document.getElementById('app-install-instructions');
  const heading = document.getElementById('app-install-platform');
  const copy = document.getElementById('app-copy-link');
  const copyStatus = document.getElementById('app-copy-status');
  const standalone = window.matchMedia('(display-mode: standalone)');
  let promptEvent = null;
  const installed = () => standalone.matches || navigator.standalone === true;
  function refresh() { button.hidden = installed(); }
  refresh();
  standalone.addEventListener?.('change',refresh);
  window.addEventListener('beforeinstallprompt', event => {
    event.preventDefault();
    promptEvent = event;
    refresh();
  });
  window.addEventListener('appinstalled', () => {
    promptEvent = null;
    button.hidden = true;
    if (dialog.open) dialog.close();
  });
  function showHelp() {
    const apple = /iPhone|iPad|iPod/i.test(navigator.userAgent) ||
      (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);
    const android = /Android/i.test(navigator.userAgent);
    heading.textContent = apple ? 'On iPhone or iPad' : android ? 'On Android' : 'On your computer';
    const steps = apple
      ? ['Open Mission Control in Safari.', 'Tap Share, then Add to Home Screen (you may need to scroll down).', 'If offered, leave Open as Web App enabled, then choose Add.']
      : android
      ? ['Open Mission Control in Chrome.', 'Open the three-dot menu and choose Install app or Add to Home screen.', 'Confirm, then open Hamdaan from your home screen.']
      : ['Open Mission Control in Chrome or Edge.', 'Look for the install icon in the address bar or the browser menu.', 'Confirm installation to open Hamdaan in its own window.'];
    instructions.replaceChildren(...steps.map(step => {
      const li = document.createElement('li'); li.textContent = step; return li;
    }));
    copyStatus.textContent = '';
    dialog.showModal();
  }
  button.addEventListener('click', async () => {
    if (installed()) return refresh();
    if (promptEvent) {
      const event = promptEvent; promptEvent = null;
      try {
        await event.prompt();
        const choice = await event.userChoice;
        if (choice?.outcome === 'accepted') return;
      } catch {}
    }
    showHelp();
  });
  document.getElementById('app-install-close').addEventListener('click', () => dialog.close());
  copy.addEventListener('click', async () => {
    const url = new URL('./', location.href).href;
    try { await navigator.clipboard.writeText(url); copyStatus.textContent = 'Link copied. Open it in your regular browser.'; }
    catch { copyStatus.textContent = url; }
  });
  if ('serviceWorker' in navigator && window.isSecureContext) {
    // Relative to the script, preserving the GitHub Pages /Hamdaan/ scope.
    const source = document.currentScript?.src || new URL('app-install.js', location.href).href;
    const worker = new URL('app-worker.js', source);
    navigator.serviceWorker.register(worker.href, {scope: './', updateViaCache: 'none'}).catch(() => {});
  }
})();
