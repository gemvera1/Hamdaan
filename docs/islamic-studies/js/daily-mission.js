/* Guided daily study, using the existing Islamiyat curriculum and saved progress. */
(() => {
  'use strict';
  const GOAL=1200, IDLE=90000;
  const embedded=window.top!==window; // Mission Control provides the flexible session clock.
  const STEPS=[['learn','Read',5],['quiz','Understand',4],['fill','Practise',3],['recall','Remember',3],['reflect','Apply',2],['star','Check',3]];
  const state=()=>S.dailyStudy||(S.dailyStudy={days:{},cursor:null});
  const todayKey=()=>{const d=new Date();return [d.getFullYear(),String(d.getMonth()+1).padStart(2,'0'),String(d.getDate()).padStart(2,'0')].join('-')};
  const day=()=>{const s=state();s.days??={};const d=s.days[todayKey()]??={seconds:0,attempted:0,firstCorrect:0,recalled:0,recallTotal:0,activities:0,lessons:[],review:[],finished:false};d.pages??=[];d.reflected??=[];d.scenarios??=[];return d};
  const guide=()=>DAILY_GUIDE[current()?.code];
  const fmt=s=>Math.floor(s/60)+'m '+String(Math.floor(s%60)).padStart(2,'0')+'s';
  const lesson=()=>lessonOf(state().cursor?.code);
  const current=()=>state().cursor;
  let active=false,lastAction=0,lastTick=Date.now(),persistAt=0;
  const onMission=()=>location.hash==='#/mission';
  function tick(leaving=false){
    const now=Date.now(), d=day();
    if(active&&(onMission()||leaving)&&(!document.hidden||leaving)&&!window.missionStudyPaused&&!d.finished&&!$('#wbBreak')&&lastAction){
      const start=Math.max(lastTick,lastAction),stop=Math.min(now,lastAction+IDLE);
      if(stop>start)d.seconds+=Math.min(stop-start,90000)/1000;
      if(now-persistAt>10000){save();persistAt=now}
    }
    lastTick=now;
    const clock=$('#dm-time'); if(clock){clock.textContent=embedded?'Time recorded':fmt(d.seconds)+' / 20m';const p=$('#dm-time-progress');if(p)p.value=Math.min(GOAL,d.seconds)}
    const finish=$('#dm-finish');if(finish)finish.hidden=!ready();
  }
  window.missionSetStudyPaused=value=>{tick();window.missionStudyPaused=!!value;lastTick=Date.now();lastAction=value?0:lastTick;save()};
  function touch(){tick();if(!window.missionStudyPaused)lastAction=Date.now()}
  ['pointerdown','keydown','input','touchstart','wheel'].forEach(e=>addEventListener(e,touch,{capture:true,passive:true}));
  addEventListener('pagehide',()=>{tick(true);active=false;save()});
  document.addEventListener('visibilitychange',()=>{tick(document.hidden);save();lastTick=Date.now();lastAction=document.hidden?0:Date.now()});
  addEventListener('hashchange',()=>{tick(!onMission());if(!onMission()){active=false;lastAction=0;save()}});
  setInterval(tick,1000);
  function ready(){const d=day();return !d.finished&&d.seconds>=GOAL&&d.attempted>=3&&(d.pages.length>=2||d.activities>=1)&&(d.scenarios.length>0||d.recallTotal>0||d.reflected.length>0||d.activities>=2)}
  function nextLesson(){
    const nt=nextTarget();
    if(nt)return {code:nt.l.code,phase:nt.st==='learn'?'learn':nt.st,position:0,bank:[],first:0,wrong:[],answered:false,phaseDone:false,missed:[],round:0};
    const prev=state().cursor?.code;
    let i=LESSONS.findIndex(l=>l.code===prev);const l=LESSONS[(i+1)%LESSONS.length];
    return {code:l.code,phase:'learn',position:0,bank:[],first:0,wrong:[],answered:false,phaseDone:false,missed:[],round:0,revision:true};
  }
  function ensure(){const s=state();if(!s.cursor||!lessonOf(s.cursor.code))s.cursor=nextLesson();const c=s.cursor;c.missed??=[];c.wrong??=[];c.bank??=[];if(c.phase==='learn'&&!c.guideVersion){if(c.position>0)c.position++;c.guideVersion=1;save()}return c}
  function recordMiss(q){
    const d=day(),c=current();const entry={question:q.q,answer:q.a,lesson:c.code};
    if(!d.review.some(x=>x.question===q.q&&x.lesson===c.code))d.review.push(entry);
    if(!c.missed.some(x=>x.q===q.q))c.missed.push({q:q.q,a:q.a,o:q.o,kind:q.kind,why:q.why});
  }
  function homeCard(){
    const d=day(), nt=nextTarget(), c=current(),l=lessonOf(c?.code)||nt?.l||LESSONS[0];
    const button=d.finished?'View today’s result':c?'Continue learning':'Start today’s lesson';
    const node=document.createElement('section');node.className='card dm-home';node.id='daily-learning-mission';
    node.innerHTML='<div class="dm-home-head"><div><span class="dm-kicker">ISLAMIC STUDIES · DAILY MISSION</span><h1>Today’s 20-minute lesson</h1><p>Chapter '+esc(l.ch)+' · '+esc(l.title)+'</p></div><img src="img/mascot/reading.webp" alt="Your learning buddy"></div>'+
      '<div class="dm-home-progress"><strong>'+ (d.finished?'Daily session complete':embedded?'Your learning progress':fmt(d.seconds)+' / 20 min')+'</strong><progress aria-label="Daily active learning progress" value="'+Math.min(GOAL,d.seconds)+'" max="'+GOAL+'"></progress></div>'+
      '<div class="dm-path">'+STEPS.map((x,i)=>'<div><span>'+String(i+1)+'</span><b>'+x[1]+'</b><small>~'+x[2]+' min</small></div>').join('')+'</div>'+
      '<p class="dm-help">Read a short picture page, listen, answer real-life questions, recall and reflect. These are approximate times; take breaks and continue where you stopped.</p>'+
      '<div class="dm-home-actions"><a class="btn" id="dm-start" href="'+(d.finished?'#/mission/results':'#/mission')+'">'+button+' →</a><a class="btn alt" href="#/mission/results">My results</a><a class="btn alt" href="#/journey">All chapters</a></div>';
    return node;
  }
  function decorateHome(){
    if(!['','#','#/'].includes(location.hash))return;
    const el=$('#app');if(!el)return;
    const old=$('#daily-learning-mission');if(old){old.replaceWith(homeCard());return}
    el.prepend(homeCard());
  }
  const oldHome=viewHome;viewHome=function(){oldHome();decorateHome()};
  function recitationResult(){
    let rec={};try{rec=JSON.parse(localStorage.getItem('mission-control.study-time.recitation.'+todayKey())||'{}')||{}}catch{}
    const rows=SURAH_LIST.map(s=>[s[1],Math.max(0,Number(rec[s[0]])||0)]).filter(a=>Number.isFinite(a[1])&&a[1]>0);
    const total=rows.reduce((a,r)=>a+r[1],0);
    return '<details class="card" style="margin-top:12px"><summary style="cursor:pointer;min-height:44px;font-weight:600">🎧 Qur’an recitation · '+(total?fmt(total):'No separate time recorded')+'</summary>'+
      (rows.length?'<div class="dm-results-grid">'+rows.map(([name,seconds])=>'<div><strong>'+fmt(seconds)+'</strong><span>'+esc(name)+'</span></div>').join('')+'</div>':'')+
      '<p class="muted">'+(total?'Listening time is included in Islamic Studies study time.':'Earlier listening without a separate record cannot be estimated.')+'</p><a class="btn alt" href="#/surahs">Listen to Surahs</a></details>';
  }
  function routeSummary(){
    tick(true);active=false;save();
    const d=day(),c=current(),l=lesson();
    const accuracy=d.attempted?Math.round(100*d.firstCorrect/d.attempted):0;
    const review=d.review.slice(-12).reverse();
    pageShell('<section class="card dm-results"><span class="dm-kicker">TODAY’S ISLAMIC STUDIES</span><h1>'+(d.finished?'Mission completed!':'Learning results')+'</h1>'+
      '<div class="dm-results-grid"><div><strong>'+fmt(d.seconds)+'</strong><span>Active learning</span></div><div><strong>'+d.firstCorrect+'/'+d.attempted+'</strong><span>First-attempt correct</span></div><div><strong>'+(d.attempted?accuracy+'%':'—')+'</strong><span>Accuracy</span></div><div><strong>'+d.recalled+'/'+d.recallTotal+'</strong><span>Self-reported recall</span></div></div>'+
      recitationResult()+'<p>'+d.pages.length+' reading pages explored · '+d.activities+' guided activities completed · '+d.reflected.length+' reflections compared · '+d.lessons.length+' lessons finished today.</p>'+(d.badges?.length?'<p><b>Badges earned:</b> '+d.badges.map(esc).join(' · ')+'</p>':'')+
      '<h2>What to review</h2>'+(review.length?'<ul>'+review.map(q=>'<li><b>'+esc(q.question)+'</b><br><span>'+esc(q.answer)+'</span></li>').join('')+'</ul>':'<p class="muted">No missed answers recorded today.</p>')+
      '<h2>Next step</h2><p>'+(d.finished?'Well done. Come back tomorrow to continue '+(l?esc(l.title):'your chapter')+'.':'Continue the guided mission. You can take a break without losing your saved progress.')+'</p>'+
      '<div class="row">'+(!d.finished?'<a class="btn" href="#/mission">Continue mission</a>':'')+'<a class="btn alt" href="#/">Home</a><a class="btn alt" href="#/lab">Free practice</a></div></section>');
  }
  function frame(content,footer,phaseLabel){
    const c=current(), d=day(),l=lesson();
    const index=c.phase==='review'?STEPS.length-1:STEPS.findIndex(s=>s[0]===c.phase);
    pageShell('<section class="dm-session" aria-label="Guided Islamic Studies lesson"><header class="dm-session-head"><div class="dm-top"><a class="btn alt sm" href="#/mission/results">Results</a><div><span class="dm-kicker">'+esc(l.code)+' · '+esc(phaseLabel||STEPS[Math.max(index,0)][1])+'</span><strong>'+esc(l.title)+'</strong></div><span id="dm-time" '+(embedded?'hidden':'')+'>'+(embedded?'Time recorded':fmt(d.seconds)+' / 20m')+'</span></div><progress aria-label="Daily active learning progress" id="dm-time-progress" max="'+GOAL+'" value="'+Math.min(GOAL,d.seconds)+'"></progress><div class="dm-steps" aria-label="Lesson stages">'+STEPS.map((s,i)=>'<span class="'+(i===index?'current':i<index?'done':'')+'">'+s[1]+'</span>').join('')+'</div></header><div class="dm-content" id="dm-content">'+content+'</div><footer class="dm-actions">'+footer+'<button class="btn alt sm" id="dm-finish" '+(ready()?'':'hidden')+'>Finish today</button></footer></section>');
    const f=$('#dm-finish');if(f)f.onclick=()=>{tick();if(!ready())return;d.finished=true;d.finishedAt=Date.now();active=false;save();if(typeof lqDay==='function'){lqDay().learn=1;save()}window.missionCompleteDailyLesson?.();go('#/mission/results')};
  }
  function resetPhase(phase){
    const c=current();Object.assign(c,{phase,position:0,bank:[],first:0,wrong:[],answered:false,phaseDone:false,missed:[]});save();
  }
  function advancePhase(){
    const c=current(), idx=STEPS.findIndex(s=>s[0]===c.phase),d=day();
    if(c.phase==='review'){resetPhase('star');draw();return}
    if(c.phase==='star'){
      const passed=c.first>=Math.ceil(c.bank.length*0.6);
      if(!passed){
        const missed=c.missed.length?c.missed:c.bank;
        resetPhase('review');current().bank=missed.map(q=>({...q,o:shuf(q.o)}));save();draw();return;
      }
      state().cursor=nextLesson();save();draw();return;
    }
    resetPhase(STEPS[idx+1][0]);draw();
  }
  function finishPhase(){
    const c=current(),d=day();if(c.phaseDone)return;
    c.phaseDone=true;d.activities++;
    if(c.phase!=='review'){
      if(c.phase==='star'){
        const score=stars3(c.first,c.bank.length);
        if(score>=1){S.prog[c.code]??={};S.prog[c.code].starN=Math.max(S.prog[c.code].starN||0,score);completeStage(c.code,'star',10+score*5,'Mastery check done');if(lessonDone(c.code)&&!d.lessons.includes(c.code))d.lessons.push(c.code)}
      }else if(c.phase!=='reflect')completeStage(c.code,c.phase,10,'Lesson activity done');
    }
    save();phaseResult();
  }
  function phaseResult(){
    const c=current(),passed=c.phase!=='star'||c.first>=Math.ceil(c.bank.length*.6),d=day();
    const assessed=['quiz','fill','star','review'].includes(c.phase)?'<p><b>'+c.first+' / '+c.bank.length+'</b> correct on your first attempt.</p>':'';
    const title=passed?'Activity complete!':'Let’s review what was difficult';
    const misses=c.missed.length?'<p>We’ll practise the ideas you missed again.</p>':'';
    frame('<div class="dm-win"><img src="img/mascot/'+(passed?'proud':'thinking')+'.webp" alt=""><h2>'+title+'</h2>'+assessed+misses+'<p class="muted">'+(embedded?'Keep learning at your pace.':fmt(d.seconds)+' of active learning today. '+(ready()?'Your daily target is reached.':'Keep learning at your pace.'))+'</p></div>','<button class="btn" id="dm-next">'+(c.phase==='star'?(passed?'Next lesson':'Review missed questions'):'Next activity')+' →</button>','Activity result');
    $('#dm-next').onclick=advancePhase;
  }
  function readingPages(code){
    const g=DAILY_GUIDE[code],pages=g?[{title:'Before we begin',blocks:[{k:'p',t:g[1]}],guide:true}]:[];
    for(const [title,lines] of NQ.LC[code]||[]){
      const list=blocks(lines);
      if(!list.length){pages.push({title,blocks:[]});continue}
      let chunk=[],length=0;
      for(const b of list){
        const size=(b.t||'').length+(b.m||'').length;
        if(chunk.length&&(chunk.length>=2||length+size>380)){pages.push({title,blocks:chunk});chunk=[];length=0}
        chunk.push(b);length+=size;
      }
      if(chunk.length)pages.push({title,blocks:chunk});
    }
    return pages;
  }
  function drawLearn(){
    const c=current(),l=lesson(),pages=readingPages(c.code);
    if(c.position>=pages.length){finishPhase();return}
    const p=pages[c.position],g=guide(),audio=p.blocks.filter(x=>x.k!=='ar'&&x.k!=='track').map(x=>x.t).join('. ');
    const title=p.guide?'Before we begin':(/^Goals/.test(p.title)?'Our learning goals':/^Teacher/.test(p.title)?'Practise with a grown-up':p.title);
    frame('<div class="dm-reading"><p class="dm-kicker">Read & listen · '+(c.position+1)+' / '+pages.length+'</p><h2 dir="auto">'+esc(title)+'</h2>'+
      '<div class="dm-reading-spread"><img class="dm-lesson-art reader-illustration" src="img/'+esc(g?.[0]||'banners/ch'+l.ch+'.webp')+'" alt=""><div class="dm-reading-copy">'+
      p.blocks.map(blockHtml).join('')+(audio?'<button class="btn alt sm" id="dm-listen">Listen to this page</button>':'')+
      (typeof surahFor==='function'&&surahFor(p.title)?'<a class="btn alt sm" href="#/surah/'+esc(surahFor(p.title))+'">Recite with a Qari</a>':'')+'</div></div></div>',
      '<button class="btn alt sm" id="dm-back" '+(!c.position?'disabled':'')+'>← Back</button><button class="btn" id="dm-next">'+(c.position+1===pages.length?'Finish reading':'Next page')+' →</button>','Learn');
    $$('.hear',$('#dm-content')).forEach(b=>b.onclick=()=>speak(b.dataset.t,'ar-SA'));
    $$('.reveal',$('#dm-content')).forEach(b=>b.onclick=()=>b.closest('.arbox').querySelector('.mean')?.classList.toggle('hidden'));
    bindPrayer($('#dm-content'));
    const listen=$('#dm-listen');if(listen)listen.onclick=()=>speak(audio);
    $('#dm-back').onclick=()=>{if(c.position){c.position--;save();draw()}};
    $('#dm-next').onclick=()=>{const d=day(),key=c.code+':'+c.position;if(!d.pages.includes(key))d.pages.push(key);c.position++;save();draw()};
  }
  function bank(c){
    if(c.bank.length)return c.bank;
    const g=guide(),scenario=g?{q:g[2],o:shuf(g[3]),a:g[3][0],kind:'scenario',why:g[4]}:null;
    const qs=c.phase==='quiz'?[...(scenario?[scenario]:[]),...lessonMcq(c.code)]:c.phase==='fill'?lessonFill(c.code):[...lessonStarSet(c.code),...(scenario?[scenario]:[])];
    c.bank=qs.map(q=>({q:q.q,o:q.o,a:q.a,kind:q.kind,...(q.why?{why:q.why}:{})}));save();return c.bank;
  }
  function drawQuiz(){
    const c=current(),d=day(),qs=bank(c);
    if(c.position>=qs.length){finishPhase();return}
    const q=qs[c.position],feedback=c.answered?'<span class="dm-correct">'+(c.wrong.length?'Review: ':'Correct: ')+'<b>'+esc(q.a)+'</b></span>':c.wrong.length?'<span>Take another look. You can try again.</span>':'<span>Choose your answer.</span>';
    const evidence=q.why|| (NQ.LC[c.code]||[]).flatMap(([,ls])=>blocks(ls)).map(b=>b.k==='ar'?b.m:b.t).find(t=>t&&t.toLowerCase().includes(String(q.a).toLowerCase())&&String(q.a).length>=3&&t.length<300);
    frame('<div class="dm-question"><div class="dm-qtop"><span>Question '+(c.position+1)+' / '+qs.length+'</span><span>'+c.first+' first-try correct</span></div><h2 class="qtext" dir="auto">'+esc(q.q)+'</h2><div class="dm-choices">'+q.o.map((o,i)=>'<button type="button" data-dm-answer="'+i+'" class="opt '+(c.answered&&o===q.a?'yes':c.wrong.includes(i)?'no':'')+'" '+(c.answered||c.wrong.includes(i)?'disabled':'')+' dir="auto">'+esc(o)+'</button>').join('')+'</div>'+(c.answered&&evidence?'<div class="dm-model dm-explanation" role="status"><b>'+(q.why?'Why?':'From the lesson')+'</b><p dir="auto">'+esc(evidence)+'</p></div>':'')+'</div>',
      '<div class="dm-feedback" aria-live="polite">'+feedback+'</div><button class="btn" id="dm-next" '+(!c.answered?'disabled':'')+'>'+(c.position+1===qs.length?'See result':'Next question')+' →</button>',c.phase==='review'?'Review':undefined);
    $$('[data-dm-answer]').forEach(b=>b.onclick=()=>{
      const i=Number(b.dataset.dmAnswer),good=q.o[i]===q.a;if(c.answered||c.wrong.includes(i))return;
      if(!c.wrong.length){d.attempted++;if(q.kind==="scenario"&&!d.scenarios.includes(c.code))d.scenarios.push(c.code);if(good){d.firstCorrect++;c.first++}else recordMiss(q)}
      if(good){c.answered=true;cheer()}else{c.wrong.push(i);if(c.phase==='star'||c.wrong.length>=Math.min(2,q.o.length-1))c.answered=true}
      save();draw();if(c.answered)$('#dm-next')?.focus({preventScroll:true})
    });
    $('#dm-next').onclick=()=>{if(!c.answered)return;c.position++;c.wrong=[];c.answered=false;save();draw()};
  }
  function drawRecall(){
    const c=current(),d=day(), list=lesson().short||[];
    if(c.position>=list.length){finishPhase();return}
    const q=list[c.position];
    frame('<div class="dm-question"><span class="dm-kicker">Recall '+(c.position+1)+' / '+list.length+'</span><h2 class="qtext" dir="auto">'+esc(q[0])+'</h2><p>Say the answer aloud from memory, then compare it.</p>'+(c.answered?'<div class="dm-model"><b>Model answer</b><p dir="auto">'+esc(q[1])+'</p></div>':'' )+'</div>',
      c.answered?'<button class="btn alt" id="dm-retry">Need practice</button><button class="btn" id="dm-next">I remembered →</button>':'<button class="btn" id="dm-reveal">Reveal answer</button>','Recall');
    if(c.answered){
      const rate=ok=>{d.recallTotal++;if(ok)d.recalled++;else if(!d.review.some(x=>x.question===q[0]&&x.lesson===c.code))d.review.push({question:q[0],answer:q[1],lesson:c.code});c.position++;c.answered=false;save();draw()};
      $('#dm-next').onclick=()=>rate(true);$('#dm-retry').onclick=()=>rate(false);
    }else $('#dm-reveal').onclick=()=>{c.answered=true;save();draw()};
  }
  function drawReflect(){
    const c=current(),d=day(),g=guide();if(!g){finishPhase();return}
    if(c.position>=1){finishPhase();return}
    frame('<div class="dm-reading dm-reflect"><span class="dm-kicker">Apply what you learned</span><h2>Think and explain</h2><div class="dm-reading-spread"><img class="dm-lesson-art reader-illustration" src="img/'+esc(g[0])+'" alt=""><div class="dm-reading-copy"><p>'+esc(g[5])+'</p><p class="muted">Say your answer aloud, draw it on paper, or discuss it with a grown-up. This is practice, not a scored test.</p>'+(c.answered?'<div class="dm-model"><b>One possible answer</b><p>'+esc(g[6])+'</p></div>':'')+'</div></div></div>',c.answered?'<button class="btn alt" id="dm-rethink">Think again</button><button class="btn" id="dm-next">Continue to mastery check →</button>':'<button class="btn" id="dm-reveal">Compare an example →</button>','Apply');
    if(c.answered){$('#dm-rethink').onclick=()=>{c.answered=false;save();draw()};$('#dm-next').onclick=()=>{if(!d.reflected.includes(c.code))d.reflected.push(c.code);c.position=1;c.answered=false;save();draw()}}else $('#dm-reveal').onclick=()=>{c.answered=true;save();draw()};
  }
  function draw(){
    ensure();
    if(day().finished){routeSummary();return}
    const c=current();
    if(c.phaseDone){phaseResult();return}
    if(c.phase==='learn')drawLearn();else if(c.phase==='recall')drawRecall();else if(c.phase==='reflect')drawReflect();else drawQuiz();
  }
  window.viewDailyMission=function(sub){
    if(sub==='results'||day().finished){routeSummary();return}
    ensure();active=true;lastTick=lastAction=Date.now();draw();
  };
  const oldBadgeAward=badgeAward;badgeAward=function(b){if(!onMission())return oldBadgeAward(b);const d=day();d.badges??=[];if(!d.badges.includes(b[2]))d.badges.push(b[2]);save();confetti(45)};
  const oldParent=pOver;pOver=function(m){oldParent(m);const d=day();m.insertAdjacentHTML('afterbegin','<section class="card"><h2>Daily learning mission</h2><p>'+fmt(d.seconds)+' / 20 min • '+d.firstCorrect+'/'+d.attempted+' first-attempt correct • '+d.activities+' activities • '+(d.finished?'Complete':'In progress')+'</p><p>Topics to revisit: '+(d.review.length?d.review.slice(-4).map(q=>esc(q.question)).join(' · '):'None recorded')+'</p></section>')};
  document.addEventListener('DOMContentLoaded',decorateHome);
})();
