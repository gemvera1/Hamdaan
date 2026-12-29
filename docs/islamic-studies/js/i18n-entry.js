/* English only needs the language switch. Urdu uses its existing complete dictionary
   before DOMContentLoaded so every translation and lesson hint stays unchanged. */
(function(){
  if (S.lang === 'ur') {
    // Parser-inserted, fixed same-origin script: its DOM-ready listeners must be
    // installed before the page's normal startup. Never interpolates user input.
    document.write('<script src="js/i18n.js?v=20261229-audit4"><\/script>');
    return;
  }
  const btn = document.createElement('button'); btn.id = 'langBtn'; btn.type = 'button'; btn.className = 'iconbtn langbtn'; btn.setAttribute('aria-label', 'Language'); btn.title = 'Language'; btn.textContent = 'اردو';
  btn.onclick = () => { S.lang = 'ur'; save(); location.reload(); };
  const theme = $('#themeBtn'), anchor = (theme && theme.closest('.menuwrap')) || theme || document.querySelector('header .iconbtn');
  if (anchor && anchor.parentElement) anchor.parentElement.insertBefore(btn, anchor); else document.querySelector('header')?.appendChild(btn);
})();
