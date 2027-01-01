window.WG = window.WG || {};

WG.getFilteredWords = function () {
    const prof = WG.getActiveProfile();
    const list = Array.isArray(prof.words) && prof.words.length > 0
        ? prof.words : WG.INITIAL_URDU_CURRICULUM;
    return list.filter(w => {
        const lessonMatch = prof.selectedLesson === 'all' || String(w.lessonId) === String(prof.selectedLesson);
        const freqMatch = !prof.freqMin2Only || Number(w.freq || 2) >= 2;
        return lessonMatch && freqMatch;
    }).sort((a, b) => (b.freq || 0) - (a.freq || 0));
};

WG.getActiveLessonObj = function () {
    const prof = WG.getActiveProfile();
    return WG.LESSONS.find(l => l.id === prof.selectedLesson) || WG.LESSONS[0];
};

// A word grows at most once a day: the next review always falls on a later day
WG.nextDue = function (stage) {
    const d = new Date();
    d.setHours(0, 0, 0, 0);
    d.setDate(d.getDate() + (stage >= 3 ? 3 : 1));
    return d.getTime();
};

WG.isDue = function (word) {
    return word.stage > 0 && Date.now() >= (word.nextReview || 0);
};

WG.formatNextReview = function (word) {
    if (word.stage === 0) return 'Ready to plant';
    if ((word.nextReview || 0) <= Date.now()) return 'Thirsty now! 💧';
    const day = t => new Date(t).setHours(0, 0, 0, 0);
    const days = Math.round((day(word.nextReview) - day(Date.now())) / 864e5);
    if (days <= 0) return 'Water later today';
    return days === 1 ? 'Water tomorrow' : `Water in ${days} days`;
};

WG.showToast = function (msg, type = 'info') {
    const container = document.getElementById('toast-container');
    if (!container) return;
    const toast = document.createElement('div');
    const colors = {
        info: 'bg-slate-800 text-white',
        success: 'bg-garden-600 text-white',
        warn: 'bg-amber-600 text-white'
    };
    toast.className = `${colors[type] || colors.info} px-4 py-2.5 rounded-2xl shadow-lg font-display font-bold text-sm animate-pop`;
    toast.textContent = msg;
    container.appendChild(toast);
    setTimeout(() => {
        toast.style.opacity = '0';
        toast.style.transition = 'opacity 0.25s ease';
        setTimeout(() => toast.remove(), 260);
    }, 2400);
};

WG.playTone = function (kind) {
    if (WG.appState.muted) return;
    try {
        const AudioCtx = window.AudioContext || window.webkitAudioContext;
        if (!AudioCtx) return;
        const ctx = new AudioCtx();
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.connect(gain); gain.connect(ctx.destination);
        if (kind === 'good') {
            osc.frequency.setValueAtTime(523.25, ctx.currentTime);
            osc.frequency.setValueAtTime(659.25, ctx.currentTime + 0.09);
        } else {
            osc.frequency.setValueAtTime(240, ctx.currentTime);
            osc.frequency.setValueAtTime(190, ctx.currentTime + 0.12);
        }
        gain.gain.setValueAtTime(0.08, ctx.currentTime);
        gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.24);
        osc.start();
        osc.stop(ctx.currentTime + 0.25);
    } catch (e) {}
};
/* Do not offer another valid translation as a distractor. Retain all written meanings. */
WG.assessmentTargetKey = value => String(value || '').normalize('NFKC').replace(/[\u064B-\u065F\u0670\u0640]/g,'').replace(/ي/g,'ی').replace(/ك/g,'ک').trim().replace(/\s+/g,' ');
WG.assessmentMeaningKeys = value => {
    const aliases = [['help','assistance','assist'],['kindness','compassion'],['home','house'],['reply','answer'],['bravery','courage'],['happiness','joy'],['sadness','sorrow'],['begin','start'],['finish','end'],['large','big'],['small','little'],['quick','fast'],['beautiful','pretty']];
    const keys = String(value || '').normalize('NFKC').toLowerCase().split(/\s*[/;]\s*/).map(v => v.trim().replace(/^(a|an|the) /,'').replace(/[.!]$/,'').replace(/\s+/g,' ')).filter(Boolean);
    return new Set(keys.flatMap(v => aliases.find(group => group.includes(v)) || [v]));
};
WG.assessmentConflicts = function (words) {
    const targetMeanings = new Map();
    for (const w of words) {
        const key = WG.assessmentTargetKey(w.target);
        if (!targetMeanings.has(key)) targetMeanings.set(key,new Set());
        for (const m of WG.assessmentMeaningKeys(w.meaning)) targetMeanings.get(key).add(m);
    }
    return (a,b) => {
        const x=WG.assessmentTargetKey(a.target),y=WG.assessmentTargetKey(b.target);
        if(x && x===y)return true;
        const am=targetMeanings.get(x)||WG.assessmentMeaningKeys(a.meaning),bm=targetMeanings.get(y)||WG.assessmentMeaningKeys(b.meaning);
        return [...am].some(m=>bm.has(m));
    };
};
