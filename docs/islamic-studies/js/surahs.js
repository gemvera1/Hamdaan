/* Actual audible study time: count advancing media, not button presses or
   loading/paused time. Embedded lessons use the dashboard's account scope. */
window.missionRecitationClock = true;
function recitationSlices(from,to,seconds){
  const out=[];if(!(to>from&&seconds>0))return out;
  let t=from;while(t<to){
    const d=new Date(t),day=[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,'0')).join('-');
    const midnight=new Date(t);midnight.setHours(24,0,0,0);const end=Math.min(to,midnight.getTime());
    out.push({day,seconds:seconds*(end-t)/(to-from)});t=end;
  }return out;
}
function createRecitationClock(audio,surah){
  let running=false,visible=!document.hidden,last=Date.now(),position=0,rate=1,closed=false;
  function credit(slices){
    try{
      if(window.parent!==window){window.parent.missionShell?.recordRecitation?.(slices,surah);return;}
      for(const {day,seconds} of slices){
        const key='mission-control.study-time.islamic.'+day;
        const pace=JSON.parse(localStorage.getItem('mission-control.pace.v1.day.'+day)||'{}');
        const study=JSON.parse(localStorage.getItem('noorquest.v2')||'{}');
        const previous=Math.max(0,Number(localStorage.getItem(key))||0,Number(pace.seconds?.islamic)||0,Number(study.dailyStudy?.days?.[day]?.seconds)||0,Number(study.time?.[day])||0);
        localStorage.setItem(key,String(previous+seconds));
        const recKey='mission-control.study-time.recitation.'+day,rec=JSON.parse(localStorage.getItem(recKey)||'{}');
        if(SURAH_LIST.some(s=>s[0]===surah)){rec[surah]=(Number(rec[surah])||0)+seconds;localStorage.setItem(recKey,JSON.stringify(rec));}
      }
    }catch{}
  }
  function sample(){
    if(closed)return;const now=Date.now(),pos=Number(audio.currentTime)||0,wall=Math.max(0,(now-last)/1000),advance=(pos-position)/Math.max(.1,rate);
    // A seek or clip replacement is not listening; clamp using elapsed wall time.
    if(running&&visible&&!window.missionStudyPaused&&advance>0&&advance<=wall+0.75){const sec=Math.min(wall,advance);if(sec>0)credit(recitationSlices(last,now,sec));}
    last=now;position=pos;rate=Number(audio.playbackRate)||1;
  }
  function start(){sample();running=true;}
  function stop(){sample();running=false;}
  function visibility(){sample();visible=!document.hidden;}
  const events={playing:start,pause:stop,waiting:stop,ended:stop,seeking:stop,seeked:()=>{sample();if(!audio.paused&&!audio.seeking&&audio.readyState>=3)start()},ratechange:sample,timeupdate:sample,error:stop,emptied:stop};
  for(const [name,fn] of Object.entries(events))audio.addEventListener(name,fn);
  document.addEventListener('visibilitychange',visibility);
  const timer=setInterval(sample,1000);
  return {sample,stop,dispose(){stop();closed=true;clearInterval(timer);document.removeEventListener('visibilitychange',visibility);for(const [name,fn] of Object.entries(events))audio.removeEventListener(name,fn);}};
}
/* Surah recitation: verse-by-verse audio from EveryAyah.com (needs internet). Arabic text comes from the lessons. */
const RECITERS = [['Alafasy_128kbps', 'Mishary Alafasy'], ['Husary_128kbps', 'Mahmoud Khalil Al-Husary (slow, clear)'], ['Abdul_Basit_Murattal_192kbps', 'Abdul Basit (Murattal)'], ['Minshawy_Murattal_128kbps', 'Al-Minshawi (Murattal)']];
const ayahUrl = (rec, s, a) => `https://everyayah.com/data/${rec}/${String(s).padStart(3, '0')}${String(a).padStart(3, '0')}.mp3`;
// [surah no., English name, Arabic name, verses, heading pattern in the lessons (null = audio only), note]
const SURAH_LIST = [
  [1, 'Al-Fatihah', 'الفاتحة', 7, /Surah Al-Fatihah/, 'Lesson 1(c)'], [108, 'Al-Kawthar', 'الكوثر', 3, /Al-Kawthar/, 'Makki · lesson 1(b)'],
  [110, 'An-Nasr', 'النصر', 3, /An-Nasr/, 'Madani · lesson 1(b)'], [111, 'Al-Masad (Al-Lahab)', 'المسد', 5, /Al-Masad/, 'Makki · lesson 1(b)'],
  [109, 'Al-Kafirun', 'الكافرون', 6, /Al-Kafirun/, 'Makki · lesson 2(a)(1)'], [112, 'Al-Ikhlas', 'الإخلاص', 4, null, 'Makki · listen & repeat'],
  [113, 'Al-Falaq', 'الفلق', 5, null, 'Makki · listen & repeat'], [114, 'An-Nas', 'الناس', 6, null, 'Makki · listen & repeat'],
];
function surahData(n) {
  const e = SURAH_LIST.find(x => x[0] === n); if (!e) return null;
  const d = { n, name: e[1], ar: e[2], count: e[3], note: e[5], segs: null, tr: '' };
  if (e[4]) for (const code in NQ.LC) for (const [h, lines] of NQ.LC[code]) if (e[4].test(h) && lines[0] && lines[0].startsWith('AR:')) {
    const segs = lines[0].slice(3).split('۝').map(x => x.trim()).filter(Boolean);
    const includedBism = n !== 1 && /^بِسْمِ/.test(segs[0]); d.bism = n !== 1; d.segs = includedBism ? segs.slice(1) : segs; d.tr = (lines[1] || '').replace(/^TR:/, '');
    return d;
  }
  // These short Surahs have no corresponding lesson text in the curriculum.
  const short = {
    112: ['قُلْ هُوَ اللَّهُ أَحَدٌ','اللَّهُ الصَّمَدُ','لَمْ يَلِدْ وَلَمْ يُولَدْ','وَلَمْ يَكُنْ لَهُ كُفُوًا أَحَدٌ'],
    113: ['قُلْ أَعُوذُ بِرَبِّ الْفَلَقِ','مِنْ شَرِّ مَا خَلَقَ','وَمِنْ شَرِّ غَاسِقٍ إِذَا وَقَبَ','وَمِنْ شَرِّ النَّفَّاثَاتِ فِي الْعُقَدِ','وَمِنْ شَرِّ حَاسِدٍ إِذَا حَسَدَ'],
    114: ['قُلْ أَعُوذُ بِرَبِّ النَّاسِ','مَلِكِ النَّاسِ','إِلَٰهِ النَّاسِ','مِنْ شَرِّ الْوَسْوَاسِ الْخَنَّاسِ','الَّذِي يُوَسْوِسُ فِي صُدُورِ النَّاسِ','مِنَ الْجِنَّةِ وَالنَّاسِ']
  };
  if (short[n]) { d.segs = short[n]; d.bism = true; }
  return d;
}
const surahFor = head => { const e = SURAH_LIST.find(x => x[4] && x[4].test(head)); return e ? e[0] : null; };

function viewSurahs() {
  pageShell(`${crumbs([['Home', '#/'], ['Surahs']])}<h1>🎧 Surahs with recitation</h1><p class="muted">Listen to a Qari verse by verse, repeat after them, then hide the text to test your memory. Needs an internet connection for the audio.</p>
  <section class="quick big">${SURAH_LIST.map(s => `<a class="tile" href="#/surah/${s[0]}"><span class="arname" lang="ar">${s[2]}</span><b>${s[1]}</b><small>${s[3]} verses · ${s[5]}</small></a>`).join('')}</section>`);
}

function viewSurah(n) {
  n = +n; const d = surahData(n); if (!d) return go('#/surahs');
  if (window.__surahDispose) window.__surahDispose();
  const index = SURAH_LIST.findIndex(s => s[0] === n), total = d.count;
  const prev = SURAH_LIST[index - 1], next = SURAH_LIST[index + 1];
  const rec0 = RECITERS.some(r => r[0] === S.qari) ? S.qari : RECITERS[0][0];
  const all = [...(d.bism ? [-1] : []), ...Array.from({length:total}, (_, i) => i)];
  const audio = new Audio(); audio.preload = 'auto'; const studyClock=createRecitationClock(audio,n);
  let seq = [], seqI = 0, cur = -99, mode = 'all', state = 'idle', rep = 1, repLeft = 1, completed = 0, request = 0, disposed = false, earned = false, hide = false, retryLoad = false;
  const link = (s, dir) => s ? '<a class="btn alt" href="#/surah/'+s[0]+'" aria-label="'+(dir === 'prev' ? 'Previous' : 'Next')+' Surah: '+esc(s[1])+'">'+(dir === 'prev' ? '← Previous' : 'Next →')+'</a>' : '<a class="btn alt" href="#/surahs">'+(dir === 'prev' ? '← All Surahs' : 'All Surahs →')+'</a>';
  pageShell(`${crumbs([['Home', '#/'], ['Surahs', '#/surahs'], [esc(d.name)]])}
  <div class="surah-reader" id="surah-reader">
    <section class="card sr-title"><div class="arname big" lang="ar" dir="rtl">${d.ar}</div><div><h1>Surah ${esc(d.name)}</h1><p class="muted">${total} verses · Surah ${index+1} of ${SURAH_LIST.length}</p></div></section>
    <section class="card sr-dock" aria-label="Recitation controls">
      <div class="sr-nav">${link(prev,'prev')}<select id="sr-choose" aria-label="Choose a Surah">${SURAH_LIST.map(s=>'<option value="'+s[0]+'" '+(s[0]===n?'selected':'')+'>'+esc(s[1])+'</option>').join('')}</select>${link(next,'next')}</div>
      <div class="sr-status"><span id="st" role="status" aria-live="polite">Ready to listen</span><span id="sr-count">0 / ${total}</span></div>
      <progress id="sr-progress" value="0" max="${total}" aria-label="Verses completed"></progress>
      <div class="sr-transport">
        <button class="btn alt" id="sr-back" aria-label="Previous verse" disabled>⏮</button>
        <button class="btn sr-play" id="pa">▶ Play Surah</button>
        <button class="btn alt" id="sr-forward" aria-label="Next verse">⏭</button>
        <button class="btn alt" id="ps" aria-label="Stop and reset" disabled>⏹</button>
      </div>
    </section>
    <section class="card sr-finish" id="sr-finish" hidden tabindex="-1">
      <h2 id="sr-finish-title">MashaAllah! Surah complete</h2><p id="sr-finish-note">You listened to all ${total} verses.</p>
      <div class="sr-finish-actions"><button class="btn alt" id="sr-replay">↻ Listen again</button><a class="btn" href="${next?'#/surah/'+next[0]:'#/surahs'}">${next?'Next: '+esc(next[1])+' →':'Choose another Surah →'}</a></div>
    </section>
    <details class="card sr-settings"><summary>Learning tools &amp; reciter</summary>
      <div class="sr-options">
        <label>Qari<select id="rec">${RECITERS.map(r=>'<option value="'+r[0]+'" '+(r[0]===rec0?'selected':'')+'>'+esc(r[1])+'</option>').join('')}</select></label>
        <label>Repeat each verse<select id="rep"><option value="1">1×</option><option value="3">3×</option><option value="5">5×</option></select></label>
        <label>Speed<select id="spd"><option value="1">Normal</option><option value=".8">Slow</option><option value=".65">Slower</option></select></label>
      </div>
      <div class="sr-tools">${d.segs?'<button class="btn alt" id="hd" aria-pressed="false">Hide text</button>':''}${d.tr?'<button class="btn alt" id="tr" aria-expanded="false">Show translation</button>':''}<label class="sr-follow"><input type="checkbox" id="sr-follow" checked> Follow the verse</label></div>
      <p class="muted">Tap any verse to listen and repeat. Recitation needs internet.</p>
    </details>
    ${d.tr?'<div class="card hidden" id="trbox" dir="auto"><b>Translation</b><p>'+esc(d.tr)+'</p></div>':''}
    <section class="card ayahs sr-ayahs" id="ay" aria-label="Surah verses">${d.bism?'<button class="ayah bism" data-i="-1" aria-label="Listen to Bismillah"><span class="ar" lang="ar" dir="rtl">بِسْمِ اللّٰهِ الرَّحْمٰنِ الرَّحِيمِ</span><span aria-hidden="true" class="sr-verse-play">▶</span></button>':''}
    ${Array.from({length:total},(_,i)=>'<button class="ayah" data-i="'+i+'" aria-label="Listen to verse '+(i+1)+'"><span class="vn">'+(i+1)+'</span>'+(d.segs?'<span class="ar" lang="ar" dir="rtl">'+esc(d.segs[i]||'')+'</span>':'<span class="muted">Verse '+(i+1)+'</span>')+'<span aria-hidden="true" class="sr-verse-play">▶</span></button>').join('')}</section>
    <div class="sr-bottom"><a class="btn alt" href="#/surahs">All Surahs</a><button class="btn alt" id="sr-top">↑ Back to player</button>${link(next,'next')}</div>
  </div>`);
  const root = $('#surah-reader'), el = id => root.querySelector('#'+id), verses = [...root.querySelectorAll('.ayah')];
  const pa=el('pa'), ps=el('ps'), finish=el('sr-finish'), rec=el('rec'), spd=el('spd'), repeat=el('rep'), follow=el('sr-follow');
  const st = t => { el('st').textContent = t; };
  const scrollPlayer = () => window.scrollTo({top:0,behavior:'auto'});
  const setOffset = () => { const header=document.querySelector('.top'); const offset=header?header.getBoundingClientRect().height+(parseFloat(getComputedStyle(header).top)||0):0;root.style.setProperty('--sr-top',offset+'px'); };
  setOffset(); const observer = typeof ResizeObserver==='function' ? new ResizeObserver(setOffset) : null;
  if (observer && document.querySelector('.top')) observer.observe(document.querySelector('.top'));
  window.addEventListener('resize',setOffset);
  const label = () => cur===-1?'Bismillah':'Verse '+(cur+1)+' of '+total;
  const update = () => {
    const active = state==='playing'||state==='loading';
    pa.textContent = active?'⏸ Pause':state==='paused'?'▶ Resume':state==='error'?'↻ Retry':state==='finished'?'↻ Play again':'▶ Play Surah';
    ps.disabled=state==='idle'||state==='finished';
    el('sr-back').disabled=cur<=0 && !(cur===0&&d.bism);
    el('sr-forward').disabled=cur>=total-1;
    el('sr-count').textContent=completed+' / '+total; el('sr-progress').value=completed;
    verses.forEach(b=>{const on=+b.dataset.i===cur && state!=='idle' && state!=='finished' && state!=='verse-done';b.classList.toggle('now',on);if(on){b.setAttribute('aria-current','true');b.classList.add('revealed')}else b.removeAttribute('aria-current');b.querySelector('.sr-verse-play').textContent=on&&active?'⏸':'▶';});
  };
  const scrollVerse=()=>{
    if(!follow.checked) return;
    const b=verses.find(v=>+v.dataset.i===cur);if(!b)return;
    const r=b.getBoundingClientRect(), dock=root.querySelector('.sr-dock').getBoundingClientRect(), nav=document.querySelector('.tabs');
    const bottom=nav&&getComputedStyle(nav).position==='fixed'?nav.getBoundingClientRect().top:window.innerHeight;
    if(r.top<dock.bottom+12 || r.bottom>bottom-12) window.scrollBy({top:r.top-Math.max(dock.bottom+12, (dock.bottom+bottom-r.height)/2),behavior:'smooth'});
  };
  const urlFor=i=>i===-1?ayahUrl(rec.value,1,1):ayahUrl(rec.value,n,i+1);
  const fail=(msg, reload=true)=>{ if(disposed||!['loading','playing'].includes(state)) return; studyClock.stop();request++;audio.pause();state='error';retryLoad=reload;st(msg);update(); };
  const attempt=()=>{
    const token=++request;state='loading';st('Loading '+label()+'…');update();
    audio.playbackRate=+spd.value;
    try { Promise.resolve(audio.play()).then(()=>{if(!disposed&&token===request&&state==='loading'){state='playing';st(label()+(rep>1?' · Repeat '+(rep-repLeft+1)+'/'+rep:''));update();}}).catch(()=>{if(!disposed&&token===request)fail('Audio could not play. Tap Retry.',!!audio.error);}); }
    catch(e){if(token===request)fail('Audio could not play. Tap Retry.',true);}
  };
  const complete=()=>{
    const full=mode==='all'&&completed===total, reachedEnd=cur===total-1;
    studyClock.stop();request++;audio.pause();state=full?'finished':'verse-done';if(full)cur=-99;update();
    if(full){el('sr-finish-title').textContent='MashaAllah! Surah complete';el('sr-finish-note').textContent='You listened to all '+total+' verses.';finish.hidden=false;st('Surah complete');if(!earned){earned=true;try{addXp(8,'Listened to Surah '+d.name,'listen:'+n);cheer('MashaAllah!');}catch(e){console.warn(e);}}scrollPlayer();try{finish.focus({preventScroll:true})}catch(e){}}
    else if(reachedEnd){el('sr-finish-title').textContent='Last verse complete';el('sr-finish-note').textContent='Listen to the whole Surah or choose the next one.';finish.hidden=false;st('Last verse complete');scrollPlayer();}else st('Verse practice complete. Choose another verse or Play Surah.');
  };
  const playSeq=()=>{
    if(disposed)return;
    if(seqI>=seq.length){complete();return;}
    studyClock.stop();cur=seq[seqI];retryLoad=false;audio.src=urlFor(cur);attempt();scrollVerse();
  };
  audio.onended=()=>{
    if(disposed||!['playing','loading'].includes(state))return;
    if(repLeft>1){repLeft--;try{audio.currentTime=0}catch(e){}attempt();return;}
    if(cur>=0) completed++;
    repLeft=rep;seqI++;playSeq();
  };
  audio.onerror=()=>fail('Could not load recitation. Check internet and tap Retry.');
  audio.onwaiting=()=>{if(state==='playing')st('Buffering '+label()+'…')};
  audio.onplaying=()=>{if(state==='playing'||state==='loading'){state='playing';st(label()+(rep>1?' · Repeat '+(rep-repLeft+1)+'/'+rep:''));update();}};
  const saveRec=()=>{S.qari=rec.value;save();};
  const start=(list,m)=>{
    studyClock.stop();request++;audio.pause();finish.hidden=true;mode=m;seq=list;seqI=0;rep=+repeat.value;repLeft=rep;completed=0;saveRec();playSeq();
  };
  const pause=()=>{studyClock.stop();request++;audio.pause();state='paused';st('Paused · '+label());update();};
  const reset=()=>{studyClock.stop();request++;audio.pause();audio.removeAttribute('src');audio.load();state='idle';cur=-99;completed=0;finish.hidden=true;st('Ready to listen');update();};
  pa.onclick=()=>{if(state==='playing'||state==='loading')pause();else if(state==='paused')attempt();else if(state==='error'){if(retryLoad)playSeq();else attempt();}else start(all,'all');};
  ps.onclick=reset;el('sr-replay').onclick=()=>start(all,'all');
  el('sr-choose').onchange=e=>go('#/surah/'+e.target.value);
  el('sr-top').onclick=scrollPlayer;
  const skipTo = i => { if(i<0||i>=all.length)return;const continuous=mode==='all'||mode==='partial';start(continuous?all.slice(i):[all[i]],continuous?'partial':'one'); };
  el('sr-back').onclick=()=>skipTo(all.indexOf(cur)-1);
  el('sr-forward').onclick=()=>skipTo(all.indexOf(cur)+1);
  verses.forEach(b=>b.onclick=()=>{const i=+b.dataset.i;if(cur===i&&(state==='playing'||state==='loading'))pause();else if(cur===i&&state==='paused')attempt();else start([i],'one');});
  rec.onchange=()=>{saveRec();if(cur!==-99 && ['playing','loading','paused','error'].includes(state)){studyClock.stop();request++;audio.pause();retryLoad=true;state='error';st('Reciter changed. Tap Retry to continue.');update();}};
  repeat.onchange=()=>{rep=+repeat.value;repLeft=rep;if(['playing','loading','paused','error'].includes(state))st('Repeat '+rep+'× from this verse');};
  spd.onchange=()=>{studyClock.sample();audio.playbackRate=+spd.value;};
  if(el('hd'))el('hd').onclick=()=>{hide=!hide;el('ay').classList.toggle('hide-text',hide);verses.forEach(b=>b.classList.remove('revealed'));el('hd').textContent=hide?'Show text':'Hide text';el('hd').setAttribute('aria-pressed',String(hide));};
  if(el('tr'))el('tr').onclick=()=>{const closed=el('trbox').classList.toggle('hidden');el('tr').textContent=closed?'Show translation':'Hide translation';el('tr').setAttribute('aria-expanded',String(!closed));};
  if(typeof SURAH_VID!=='undefined'&&SURAH_VID[n]){const w=document.createElement('section');w.innerHTML='<h2 class="sec">🎬 Watch &amp; learn this Surah</h2><div class="vids">'+SURAH_VID[n].map((id,k)=>vidCard(id,'Surah '+d.name+' video '+(k+1))).join('')+'</div>';app().appendChild(w);bindVids(w);w.addEventListener('click',e=>{if(e.target.closest('.vthumb')&&(state==='playing'||state==='loading'))pause();},true);}
  const dispose=()=>{if(disposed)return;studyClock.dispose();notifyStopped();disposed=true;request++;audio.onended=audio.onerror=audio.onwaiting=audio.onplaying=null;audio.pause();audio.removeAttribute('src');audio.load();observer?.disconnect();window.removeEventListener('resize',setOffset);window.removeEventListener('hashchange',dispose);window.removeEventListener('pagehide',dispose);if(window.__surahDispose===dispose){window.__surahDispose=null;window.missionFlushRecitation=null;window.missionPauseRecitation=null;}};
  const notifyStopped=()=>{try{if(window.parent!==window)window.parent.missionShell?.recitationStopped?.()}catch{}};
  window.missionFlushRecitation=()=>studyClock.sample();
  window.missionPauseRecitation=()=>{if(state==='playing'||state==='loading')pause();};
  audio.addEventListener('pause',notifyStopped);audio.addEventListener('ended',notifyStopped);
  window.__surahAudio=audio;window.__surahDispose=dispose;window.addEventListener('hashchange',dispose);window.addEventListener('pagehide',dispose);
  update();
}
