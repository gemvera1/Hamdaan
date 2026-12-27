/* Juice: confetti + Sparky the lab buddy. Everything here is "feedback that feels good". */
const Juice = (() => {
  const reduce = window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const PRAISE = ['Brilliant!', 'You got it!', 'Super scientist!', 'Wonderful!', 'Yes! Keep going!'];
  const OOPS = ['Not quite. Try again!', 'Almost! Think about it.', 'Hmm, have another go!'];
  let canvas, ctx, parts = [], raf = 0, taps=0,lastTap=0,rapid=0,idle;
  const poses=['happy','thinking','reading','jump','dance','proud','strong','wow','calm','forgive','party','shades','sleepy','pro','pro2','master','legend'];
  function mountSparky() {}
  function say(msg, mood='happy', ms=3500) {
    const pose=poses.includes(mood)?mood:({sad:'thinking',think:'thinking'})[mood]||'happy';
    document.querySelectorAll('[data-science-buddy]').forEach(el=>{const im=el.querySelector('img');if(im)im.src='../urdu/img/'+pose+'.webp';const line=el.querySelector('.sc-buddy-line');if(line)line.textContent=msg});
    try{document.dispatchEvent(new CustomEvent('mission:mascot',{detail:pose}));}catch{}
  }
  function tap(){let now=Date.now();rapid=now-lastTap<1200?rapid+1:1;lastTap=now;taps++;say(rapid>=6?'Hehe! That tickles!':taps%5===0?'You found my silly side!':'Shabash! Let’s explore!',rapid>=6?'calm':['dance','jump','shades','wow','party'][taps%5]);nap()}
  function nap(){clearTimeout(idle);if(!['chapter','lab','ch1quiz','lightning','rankquiz'].includes(state.activeNav))return;idle=setTimeout(()=>{if(document.querySelector('.sc-celebration'))return;say('Hmm… take your time.','thinking');idle=setTimeout(()=>{if(!document.querySelector('.sc-celebration'))say('Zzz… tap me to wake me up!','sleepy')},25000)},20000)}
  document.addEventListener('pointerdown',nap);
  function frame() {
    ctx.clearRect(0, 0, canvas.width, canvas.height);
    parts.forEach(p => {
      p.vy += 0.18; p.x += p.vx; p.y += p.vy; p.r += p.vr;
      ctx.save(); ctx.translate(p.x, p.y); ctx.rotate(p.r);
      ctx.fillStyle = p.c; ctx.fillRect(-p.s / 2, -p.s / 2, p.s, p.s * 0.6); ctx.restore();
    });
    parts = parts.filter(p => p.y < canvas.height + 20);
    if (parts.length) raf = requestAnimationFrame(frame);
    else { ctx.clearRect(0, 0, canvas.width, canvas.height); raf = 0; }
  }
  function confetti(n = 90) {
    if (reduce) return;
    if (!canvas) {
      canvas = document.createElement('canvas'); canvas.id = 'confettiCanvas';
      document.body.appendChild(canvas); ctx = canvas.getContext('2d');
    }
    canvas.width = innerWidth; canvas.height = innerHeight;
    const colors = ['#4361ee', '#f59e0b', '#10b981', '#ec4899', '#7c3aed', '#06b6d4'];
    for (let i = 0; i < n; i++) {
      parts.push({
        x: n>=300?Math.random()*innerWidth:innerWidth / 2 + (Math.random() - .5) * 200, y: n>=300?innerHeight*(.1+Math.random()*.8):innerHeight * .6,
        vx: (Math.random() - .5) * 14, vy: -Math.random() * 14 - 4,
        s: 6 + Math.random() * 8, r: Math.random() * 6, vr: (Math.random() - .5) * .4,
        c: colors[i % colors.length]
      });
    }
    if (!raf) raf = requestAnimationFrame(frame);
  }
  const pick = a => a[Math.floor(Math.random() * a.length)];
  return {
    say, confetti, mountSparky, tap, nap,
    cheer(msg) { playTone(740, 90); say(msg || pick(PRAISE), 'happy', 2200); },
    oops(msg) { playTone(220, 180); say(msg || pick(OOPS), 'sad', 2800); },
    win(msg) { Juice.confetti(140); playWin(); say(msg, 'wow', 4500); }
  };
})();

