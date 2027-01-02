import {initialiseMathStudy,activeSlices} from "../../study-time.js?v=20261229-audit4";
const $=id=>document.getElementById(id);
const mxEsc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
let stats;try{stats=mathLoad(JSON.parse(localStorage.getItem(MATH_KEY)||'{}'))}catch{stats=mathLoad({})}
initialiseMathStudy(stats,localStorage);
let studyVisible=document.visibilityState==='visible';
let view='today',active=null,op=null,stopDock=()=>{},mood='happy',mascotTurn=0,lastAction=0,lastTick=Date.now(),pendingSave=0;
let modal=null,closeCelebration=()=>{},confettiBits=[],confettiRunning=false;
const MX_ICONS=['🔢','➕','✖️','📏','⚖️','💧','🪙','📊','🍕','🕒','📐','🧭','▦'];
const MX_POSES=['happy','thinking','proud','dance','jump','shades','strong','wow','reading','calm'];
const MX_RED={strong:'proud',dance:'party',jump:'party',shades:'proud',forgive:'calm',puzzled:'thinking',write:'reading',pro:'proud',pro2:'proud',master:'party',legend:'party'};
function shell(){try{return window.parent!==window?window.parent.missionShell:null}catch{return null}}
function selectedMascot(){try{return document.documentElement.dataset.missionMascot||localStorage.getItem('mission-control.mascot')||'green'}catch{return 'green'}}
const MX_SUNFLOWER={"thinking":"puzzled","dance":"party","jump":"party","calm":"shades","forgive":"happy","write":"reading","curious":"puzzled","confused":"puzzled","nervous":"puzzled","zombie":"sleepy"};
const MX_SUNFLOWER_POSES=["happy","sad","proud","wow","party","noob","pro","pro2","master","legend","crying","sleepy","villain","strong","smirk","tease","pakistan","puzzled","shades","reading","angry","rage"];
// Keep all 22 assets available for appropriate reactions and explicitly labelled rank previews.
const MX_SUNFLOWER_CASUAL=["happy","proud","wow","party","sleepy","strong","smirk","tease","pakistan","puzzled","shades","reading"];
function mascotSrc(pose){if(selectedMascot()==='sunflower')return '../sunflower/'+(MX_SUNFLOWER[pose]||(MX_SUNFLOWER_POSES.includes(pose)?pose:'happy'))+'.webp';return selectedMascot()==='red'?'../islamic-studies/img/mascot/'+(MX_RED[pose]||pose)+'.webp':'../urdu/img/'+pose+'.webp'}
function imgMarkup(pose,cls='mx-buddy-img'){return '<img class="'+cls+'" src="'+mascotSrc(pose)+'" alt="Your learning companion" data-pose="'+pose+'">'}
function imageFallback(img){if(img.dataset.fallback)return;img.dataset.fallback='1';img.src=mascotSrc('happy')}
document.addEventListener('error',e=>{if(e.target?.matches?.('img[data-pose],#math-mascot,#rank-art'))imageFallback(e.target)},true);
function mascot(pose,line){
 mood=pose;const img=$('math-mascot');delete img.dataset.fallback;img.src=mascotSrc(pose);img.dataset.pose=pose;
 if(line)$('mascot-line').textContent=line;
 img.classList.remove('mx-pop');void img.offsetWidth;img.classList.add('mx-pop');
 document.dispatchEvent(new CustomEvent('mission:mascot',{detail:pose}));
}
function refreshMascots(){
 document.querySelectorAll('img[data-pose]').forEach(img=>{delete img.dataset.fallback;img.src=mascotSrc(img.dataset.pose)});
}
new MutationObserver(refreshMascots).observe(document.documentElement,{attributes:true,attributeFilter:['data-mission-mascot']});
function save(){
 $('stars').textContent=stats.stars.toLocaleString();$('streak').textContent=stats.rankProgress;$('solved').textContent=stats.solved.toLocaleString();
 try{shell()?.save?.('math',stats,location.hash)}catch{}
 try{localStorage.setItem(MATH_KEY,JSON.stringify(stats))}catch{}
}
const mxTrack=(v,label)=>'<div class="mx-track" role="progressbar" aria-label="'+mxEsc(label)+'" aria-valuemin="0" aria-valuemax="100" aria-valuenow="'+Math.round(Math.min(100,Math.max(0,v)))+'"><i style="width:'+Math.min(100,Math.max(0,v))+'%"></i></div>';
function cover(i,cls='mx-cover'){
 const col=i%4,row=Math.floor(i/4);
 return '<span class="'+cls+'" aria-hidden="true" style="--cover-x:'+col*100/3+'%;--cover-y:'+row*100/3+'%;--chapter-color:'+CHAPTERS[i][1]+'"><span class="mx-cover-art"></span><span class="mx-cover-fallback">'+MX_ICONS[i]+'</span></span>';
}
function metrics(){
 const topics=CHAPTERS.reduce((n,_,i)=>n+mathTopicIds(i).length,0),mastered=CHAPTERS.reduce((n,_,i)=>n+mathMastered(stats,i),0),chapters=CHAPTERS.filter((_,i)=>stats.chapterResults[i]?.complete).length;
 return {topics,mastered,chapters};
}
function metricCard(icon,value,label,pct){return '<div class="mx-metric"><span class="mx-metric-icon">'+icon+'</span><div><strong>'+value+'</strong><span>'+label+'</span>'+(pct==null?'':mxTrack(pct,label))+'</div></div>'}
function metricGrid(){const m=metrics();return '<div class="mx-metrics">'+metricCard('🧭',m.chapters+'<small>/'+CHAPTERS.length+'</small>','Chapters complete',m.chapters/CHAPTERS.length*100)+metricCard('✓',m.mastered+'<small>/'+m.topics+'</small>','Skills mastered',m.mastered/m.topics*100)+metricCard('⭐',stats.stars.toLocaleString(),'Stars earned')+metricCard('🔥',stats.bestStreak,'Best correct streak')+'</div>'}
function chapterCard(ch,i){const m=mathMastered(stats,i),total=mathTopicIds(i).length,done=stats.chapterResults[i]?.complete;return '<button type="button" class="mx-chapter-card" data-chapter="'+i+'">'+cover(i)+'<div class="mx-chapter-card-body"><span class="mx-chapter-no">Chapter '+(i+1)+'</span><strong>'+mxEsc(ch[0])+'</strong>'+mxTrack(m/total*100,ch[0]+' skills')+'<span class="mx-card-meta"><span>'+m+'/'+total+' skills</span><span>'+(done?'✓ Complete':'Open →')+'</span></span></div></button>'}
function rankGallery(){return '<div class="mx-ranks">'+MATH_RANKS.map(r=>'<button type="button" class="mx-rank-card '+(stats.unlocked[r.n]?'earned':'')+'" data-rank="'+r.n+'">'+imgMarkup(r.pose)+'<strong>'+r.name+'</strong><span>'+r.n+' points · '+r.accuracy+'% accuracy'+(stats.unlocked[r.n]?' · ✓ Earned before':'')+'</span></button>').join('')+'</div>'}
function recommend(){const daily=mathDaily(stats);const ch=daily.chapter;if(!stats.chapterResults[ch]?.complete)return ch;return mathNextChapter(stats)}
function lastSession(){return stats.lastSession&&stats.sessions[stats.lastSession]||null}
function home(){
 const d=mathDaily(stats),i=recommend(),ch=CHAPTERS[i],m=mathRank(stats),done=Object.keys(MATH_DAILY).filter(k=>d[k]>=MATH_DAILY[k]).length;
 const names=[['warmup','⚡','Warm up','Quick number practice'],['practice','🧠','Learn a skill','Work on your next maths skill'],['review','🎯','Review','Build confidence in tricky skills']];
 const cards=names.map(([k,ico,title,desc])=>{const n=Math.min(MATH_DAILY[k],d[k]);return '<button type="button" class="mx-daily '+(n===MATH_DAILY[k]?'done':'')+'" data-start="'+d.chapter+':'+(k==='practice'?'guided':k)+'"><span class="mx-daily-icon">'+(n===MATH_DAILY[k]?'✓':ico)+'</span><div><strong>'+title+'</strong><small>'+desc+'</small>'+mxTrack(n/MATH_DAILY[k]*100,title)+'<span class="mx-daily-count">'+n+'/'+MATH_DAILY[k]+' answers</span></div></button>'}).join('');
 const recent=[i,...CHAPTERS.map((_,j)=>j).filter(j=>j!==i&&mathMastered(stats,j)>0&&!stats.chapterResults[j]?.complete),...CHAPTERS.map((_,j)=>j).filter(j=>j!==i)].filter((j,k,a)=>a.indexOf(j)===k).slice(0,4);
 $('menu').innerHTML='<div class="mx-dashboard"><section class="mx-hero">'+cover(i,'mx-hero-cover')+'<div class="mx-hero-copy"><span class="mx-kicker">TODAY’S MATH ADVENTURE</span><h1>Let’s explore,<br>Hamdaan!</h1><p>'+mxEsc(ch[0])+'</p><button class="primary mx-hero-action" type="button" data-act="continue">'+(lastSession()?'Continue your adventure':done===3?'Keep exploring':'Start your adventure')+' →</button><small>'+done+'/3 daily missions completed</small></div><button type="button" class="mx-hero-mascot" data-act="home-mascot" aria-label="Tap your maths buddy">'+imgMarkup(m?.pose||'happy')+'<span id="home-mascot-line">Ready for maths? Let’s go!</span></button></section><div class="mx-section-head"><h2>Today’s missions</h2></div><div class="mx-daily-grid">'+cards+'</div><div class="mx-section-head"><h2>My progress</h2><button type="button" class="mx-text-action" data-nav="progress">All results →</button></div>'+metricGrid()+'<div class="mx-section-head"><h2>Your next chapters</h2><button type="button" class="mx-text-action" data-nav="chapters">All 13 chapters →</button></div><div class="mx-chapter-grid">'+recent.map(j=>chapterCard(CHAPTERS[j],j)).join('')+'</div><div class="mx-section-head"><h2>Play & challenge</h2><button type="button" class="mx-text-action" data-nav="play">See games →</button></div><div class="mx-play-grid">'+playCard('🏆','Rank adventure','Build points and accuracy at your own pace',i,'rank','legend')+playCard('🎯','Review tricky skills','Practise skills that need a little more time',i,'review','thinking')+'</div></div>';
}
function chapters(){ $('menu').innerHTML='<div class="mx-section-head"><div><h1>Explore maths</h1><p>Every chapter from the existing curriculum.</p></div></div><div class="mx-chapter-grid">'+CHAPTERS.map(chapterCard).join('')+'</div>';}
function showChapter(i){
 view='chapter';const ch=CHAPTERS[i],m=mathMastered(stats,i);
 $('menu').innerHTML='<button class="mx-back" data-nav="chapters">← All chapters</button><section class="mx-chapter-banner">'+cover(i)+'<div><span class="mx-chapter-no">Chapter '+(i+1)+'</span><h1>'+mxEsc(ch[0])+'</h1><p>'+m+'/'+mathTopicIds(i).length+' skills mastered</p>'+mxTrack(m/mathTopicIds(i).length*100,ch[0])+'<div class="mx-banner-actions"><button class="primary" data-start="'+i+':guided">Learn / practise chapter →</button><button data-start="'+i+':mixed">Mixed problem-solving</button></div></div></section><div class="mx-section-head"><h2>Chapter skills</h2></div><div class="mx-skill-grid">'+Object.entries(ch[2]).map(([id,title],index)=>{const t=stats.topicResults[id],p=mathSkillProgress(stats,id);return '<button class="mx-skill-card" data-start="'+i+':topic:'+id+'"><span class="mx-skill-number">'+(t?.mastered?'✓':index+1)+'</span><div><strong>'+mxEsc(title)+'</strong><small>'+(t?.mastered?'Mastered':t?.attempts?t.correct+' correct of '+t.attempts+' tried':'Ready to learn')+'</small>'+mxTrack(p,title)+'</div><span>→</span></button>'}).join('')+'</div>';
 highlightNav('chapters');
}
function playCard(icon,title,desc,i,mode,pose){return '<button type="button" class="mx-play-card" data-start="'+i+':'+mode+'"><div><span class="mx-play-icon">'+icon+'</span><strong>'+title+'</strong><small>'+desc+'</small></div>'+imgMarkup(pose)+'</button>'}
function play(){const i=recommend();$('menu').innerHTML='<div class="mx-section-head"><div><h1>Game lab</h1><p>Choose an adventure.</p></div></div><div class="mx-play-grid">'+playCard('🏆','Rank adventure','Earn ranks with points and accurate answers',i,'rank','legend')+playCard('⚡','Warm-up','Build confidence with number practice',i,'warmup','strong')+playCard('🎯','Review tricky skills','Work on questions you find difficult',i,'review','thinking')+playCard('🎲','Mixed problem-solving','Explore different skills in your chapter',i,'mixed','dance')+'</div><div class="mx-section-head"><h2>Mascot ranks</h2></div>'+rankGallery();}
function progressView(){const acc=stats.trackedAttempts?Math.round(stats.trackedCorrect/stats.trackedAttempts*100)+'%':'—';$('menu').innerHTML='<div class="mx-section-head"><div><h1>My maths journey</h1><p>Every discovery counts.</p></div></div>'+metricGrid()+'<div class="mx-metrics mx-metrics-secondary">'+metricCard('✓',stats.solved.toLocaleString(),'Correct answers · all time')+metricCard('🎯',acc,'Accuracy on recorded answers')+metricCard('✦',stats.trackedAttempts,'Answers tracked')+metricCard('⚡',stats.qualifiedSessions,'Practice sessions completed')+'</div><div class="mx-section-head"><h2>Mascot ranks</h2></div>'+rankGallery()+'<div class="mx-section-head"><h2>All chapter results</h2></div><div class="mx-progress-list">'+CHAPTERS.map((ch,i)=>{const m=mathMastered(stats,i),n=mathTopicIds(i).length;return '<button class="mx-progress-row" data-chapter="'+i+'">'+cover(i)+'<div><strong>'+mxEsc(ch[0])+'</strong><span>'+m+'/'+n+' mastered skills'+(stats.chapterResults[i]?.complete?' · Chapter complete ✓':'')+'</span>'+mxTrack(m/n*100,ch[0])+'</div><span>→</span></button>'}).join('')+'</div>';}
function highlightNav(nav){document.querySelectorAll('.mx-nav button').forEach(b=>{if(b.dataset.nav===nav)b.setAttribute('aria-current','page');else b.removeAttribute('aria-current')})}
function leave(){
 if(!active)return;tick();if(active.qualified){delete stats.sessions[active.key];if(stats.lastSession===active.key)delete stats.lastSession;}
 active=null;stopDock();$('practice').hidden=true;document.body.classList.remove('mx-session');save();
}
function navigate(nav){leave();view=nav;$('menu').hidden=false;highlightNav(nav);if(nav==='chapters')chapters();else if(nav==='play')play();else if(nav==='progress')progressView();else home();window.scrollTo({top:0,behavior:'instant'})}
function resumeOrStart(){
 const s=lastSession();if(s){startSession(s.chapter,s.mode,s.topic,s.key);return}
 const d=mathDaily(stats),key=Object.keys(MATH_DAILY).find(k=>d[k]<MATH_DAILY[k]),i=key?d.chapter:recommend();startSession(i,key==='warmup'?'warmup':key==='review'?'review':'guided');
}
function startSession(chapter,mode='guided',topic='',resumeKey=''){
 if(!CHAPTERS[chapter])return;
 if(active)leave();
 const key=resumeKey||mathSessionKey(chapter,mode,topic);
 let s=stats.sessions[key];if(!s||s.chapter!==chapter||!s.id)s=mathNewSession(chapter,mode,topic);
 active=s;stats.sessions[key]=s;stats.lastSession=key;active.key=key;
 mathTouchRankSession(stats);
 $('menu').hidden=true;$('practice').hidden=false;document.body.classList.add('mx-session');highlightNav('chapters');
 $('pad-panel').open=innerWidth>=980;studyVisible=document.visibilityState==='visible';lastAction=lastTick=Date.now();
 if(!active.current)newQuestion();else if(!active.checked&&active.current.q?.adaptiveVersion!==MATH_ADAPTIVE_VERSION)newQuestion([active.current.chapter,active.current.topic]);else drawQuestion();
 requestAnimationFrame(Pad.fit);save();window.scrollTo({top:0,behavior:'instant'});
}
function updateRank(){
 const r=mathRank(stats),next=MATH_RANKS.find(x=>!stats.rankSession.earned[x.n]);
 $('session-rank').textContent=r?r.name:'Explorer';$('session-streak').textContent='🔥 '+stats.rankProgress+' rank points';
 $('mascot-rank').textContent=r?'🏆 '+r.name:'🌱 Explorer';
 const a=mathRankAccuracy(stats);
 $('rank-distance').textContent=next?next.name+' · '+Math.min(stats.rankProgress,next.n)+'/'+next.n+' pts · '+(a.count?a.percent+'%':'–')+'/'+next.accuracy+'%':'You’re a Legend!';
 $('rank-distance').title=next?'Last '+a.count+' answers: '+a.correct+' correct. Need at least '+next.minAnswers+' answers and '+next.accuracy+'% accuracy.':'All ranks earned this round';
 $('rank-track').firstElementChild.style.width=(next?Math.min(100,stats.rankProgress/next.n*100,a.count/next.minAnswers*100,a.percent/next.accuracy*100):100)+'%';
}
function skillRail(){
 if(!active)return;const rail=$('session-tabs'),i=active.chapter;
 if(active.mode==='rank'){rail.innerHTML='<span class="mx-rank-mode">Rank adventure · Points + accuracy; mistakes cost two</span>';return}
 rail.innerHTML='<button type="button" data-skill="" class="'+(!active.topic?'active':'')+'">🧭 Guided</button>'+Object.entries(CHAPTERS[i][2]).map(([id,name])=>'<button type="button" data-skill="'+id+'" class="'+(active.current?.topic===id?'active ':'')+(stats.topicResults[id]?.mastered?'complete':'')+'">'+(stats.topicResults[id]?.mastered?'✓ ':'')+mxEsc(name)+'</button>').join('');
}
function current(){return active?.current}
function newQuestion(retainTopic){
 if(!active)return;const [chapter,topic]=retainTopic||mathQuestionTopic(stats,active),tier=mathGradeLevel(stats,active,topic),question=mathAdaptiveQuestion(topic,tier);
 active.current={chapter,topic,q:question};active.checked=false;active.hinted=false;active.response=null;op=null;drawQuestion();Pad.clear();save();
 const adaptive=mathAdaptiveState(stats,topic);
 if((active.mode==="guided"||active.mode==="topic")&&adaptive.introducedTier!==tier){
  adaptive.introducedTier=tier;save();showSkillLesson(topic);
 }
}
function updateSkill(){
 const cur=current();if(!cur)return;const p=mathSkillProgress(stats,cur.topic);$('skill-progress').firstElementChild.style.width=p+'%';$('skill-progress').setAttribute('aria-valuenow',Math.round(p));skillRail();updateRank();
}
function renderChapterNext(){
 $('chapter-next').hidden=!(active&&active.mode!=='rank'&&active.qualified&&stats.chapterResults[active.chapter]?.complete&&active.chapter<CHAPTERS.length-1);
}
function drawQuestion(){
 const c=current();if(!c)return;const q=c.q;stopDock();
 $('practice-chapter').textContent=active.mode==='rank'?'Rank adventure · '+CHAPTERS[c.chapter][0]:'Chapter '+(c.chapter+1)+' · '+CHAPTERS[c.chapter][0];
 $('badge').textContent=CHAPTERS[c.chapter][2][c.topic];
 $('question').textContent=q.text;if(q.html)$('question').insertAdjacentHTML('beforeend','<div class="mx-question-art">'+q.html+'</div>');
 const r=active.response,inputs=q.answers.map((_,i)=>'<label class="mx-input-label">'+(q.labels?mxEsc(q.labels[i]):'<span class="sr-only">Answer</span>')+'<input type="number" inputmode="decimal" aria-label="'+mxEsc(q.labels?.[i]||'Answer')+'" '+(active.checked?'disabled':'')+' value="'+mxEsc(r?.values?.[i]||'')+'"></label>').join('');
 $('controls').innerHTML=q.options?q.options.map(o=>'<button type="button" class="mx-option" data-op="'+mxEsc(o)+'">'+mxEsc(o)+'</button>').join(''):(q.chooseOp?'<div class="mx-op-group"><span>Choose the operation</span><button type="button" class="mx-option" data-op="+">+</button><button type="button" class="mx-option" data-op="−">−</button></div>':'')+inputs+(q.unit?'<span class="mx-unit">'+mxEsc(q.unit)+'</span>':'');
 op=r?.op??null;$('count').textContent='Question '+(active.questions+(active.checked?0:1))+(q.adaptiveTier!==undefined?' · '+mathTierLabel(q.adaptiveTier):q.level===undefined?'':' · '+levels[q.level]);
 $('feedback').textContent='';$('feedback').className='';$('g3-explanation').hidden=true;$('g3-explanation').textContent='';
 $('check').hidden=active.checked||!!q.options;$('hint').hidden=active.checked;$('next-wrap').hidden=!active.checked;
 if(active.checked){paintResponse();dockNext();mascot(r.ok?'proud':'thinking',r.ok?'You worked it out!':'Let’s keep practising.')}
 else mascot('thinking','Take your time. You can do this!');
 updateSkill();renderChapterNext();requestAnimationFrame(Pad.fit);
}
function say(t,kind=''){const f=$('feedback');f.textContent=t;f.className=kind}
function recordAnswer(ok){
 try{const day=mathDay(),key='mission-control.activity.math.'+day,log=JSON.parse(localStorage.getItem(key)||'{}'),cur=current(),id=active.id+'/'+day+'/'+cur.chapter+'/'+cur.topic,old=log[id]||{};
 const attempts=mathNum(old.attempts)+1,solved=mathNum(old.solved)+Number(ok);
 log[id]={topic:CHAPTERS[cur.chapter][0]+' · '+CHAPTERS[cur.chapter][2][cur.topic],result:solved+' of '+attempts+' answered correctly',attempts,solved,at:Date.now()};localStorage.setItem(key,JSON.stringify(log));}catch{}
}
function paintResponse(){
 const c=current(),q=c.q,r=active.response;if(!r)return;
 document.querySelectorAll('#controls input,#controls button').forEach(el=>el.disabled=true);
 document.querySelectorAll('#controls [data-op]').forEach(b=>{const right=q.options?q.answers[0]:q.chooseOp;if(b.dataset.op===String(right))b.classList.add('mx-correct-option');else if(b.dataset.op===String(r.op))b.classList.add('mx-wrong-option')});
 if(r.ok){const extra=r.mastered?' New skill mastered!':r.checkpoint?' Practice checkpoint reached!':r.dailyDone?' Daily mission complete!':'';say('✓ Correct! +'+r.reward+' ⭐'+extra,'good')}
 else {const answer=(q.chooseOp?q.chooseOp+' → ':'')+q.answers.map((v,i)=>q.labels?q.labels[i]+': '+v:v).join(', ')+(q.unit?' '+q.unit:'');say('Good try! Answer: '+answer+'. '+q.hint,'bad')}
 if(q.why){$('g3-explanation').textContent=q.why;$('g3-explanation').hidden=false;}$('check').hidden=true;$('hint').hidden=true;$('next-wrap').hidden=false;
}
function dockNext(){
 stopDock();const anchor=document.querySelector('.mx-question-head'),wrap=$('next-wrap');
 if(!window.IntersectionObserver)return;
 const update=()=>{if(!active||wrap.hidden)return;const r=anchor.getBoundingClientRect(),hr=document.querySelector('.mx-header').getBoundingClientRect();wrap.classList.toggle('mx-docked',r.top<Math.max(0,hr.bottom)||r.bottom>innerHeight-6)};
 const ob=new IntersectionObserver(update,{threshold:[0,.5,1],rootMargin:'-45px 0px -6px 0px'});ob.observe(anchor);update();stopDock=()=>{ob.disconnect();wrap.classList.remove('mx-docked')};
}
function check(){
 if(!active||active.checked)return;tick();const c=current(),q=c.q,vals=[...document.querySelectorAll('#controls input')].map(x=>x.value.trim());
 if(q.options?op===null:vals.length!==q.answers.length||vals.some(v=>v===''||!Number.isFinite(Number(v)))){say('Enter your answer first.','hint');return}
 if(q.chooseOp&&!op){say('Choose + or − first.','hint');return}
 const ok=q.options?String(op)===String(q.answers[0]):vals.every((v,i)=>Number(v)===q.answers[i])&&(!q.chooseOp||op===q.chooseOp);
 active.checked=true;const result=mathRecord(stats,active,c.chapter,c.topic,ok);active.response={ok,values:vals,op,...result};
 const newChapter=mathQualify(stats,active)||active.chapterCelebrate;if(newChapter)active.chapterCelebrate=false;
 recordAnswer(ok);save();paintResponse();updateSkill();renderChapterNext();dockNext();
 if(ok){const pose=result.mastered?'proud':stats.streak%5===0?'strong':stats.streak%3===0?'proud':pick(['jump','dance','happy','shades']);
 mascot(result.rank?.pose||pose,result.rank?'You unlocked '+result.rank.name+'!':result.mastered?'A new skill mastered! Shabash!':result.progressed?'You are ready for the next small step!':stats.streak>1?stats.streak+' in a row! Keep it going!':'Shabash! You got it!');
 confetti(45);
 }else mascot('puzzled',result.easier?'Let’s practise a gentler question next.':'Good try! You only lose two rank points. Keep going.');
 if(result.mastered&&active.topic&&['guided','topic'].includes(active.mode))active.topic='';
 save();
 if(result.rank)celebrate(result.rank.name+' UNLOCKED',result.rank.pose,result.rank.n+' points and '+result.rank.accuracy+'% accuracy achieved!','rank');
 else if(newChapter)celebrate('Chapter complete!','party','You mastered all the skills in '+CHAPTERS[active.chapter][0]+'.','chapter');
 else if(result.mastered)confetti(110);
 if(!modal)$('next').focus({preventScroll:true});
}
function advance(){if(!active?.checked)return;const docked=$('next-wrap').classList.contains('mx-docked');newQuestion();if(docked)document.querySelector('.mx-question-head').scrollIntoView({block:'start',behavior:'instant'});}
let missionStudyPaused=false;
function tick(force=false){
 const now=Date.now(),slices=activeSlices(lastTick,now,lastAction,studyVisible&&!!active&&!missionStudyPaused);lastTick=now;
 const rankExpired=mathExpireRankSession(stats,now);
 if(rankExpired){
  if(modal?.dataset.kind==='rank')closeCelebration();
  if(active){updateRank();mascot('thinking','New round! Let’s earn your ranks again.')}
  else if(view==='today'&&!$('menu').hidden)home();
  save();
 }
 if(!active)return;
 let complete=false;
 for(const {day,seconds} of slices){
   stats.studyDays[day]=(Number(stats.studyDays[day])||0)+seconds;
   complete=mathTime(stats,active,seconds)||complete;
   pendingSave+=seconds;
 }
 if(complete){active.chapterCelebrate=true;renderChapterNext()}
 if(force||pendingSave>=4){pendingSave=0;save()}
}
window.missionFlushStudyTime=()=>tick(true);
window.missionSetStudyPaused=value=>{tick(true);missionStudyPaused=!!value;lastTick=Date.now();lastAction=missionStudyPaused?0:lastTick;if(active&&!missionStudyPaused&&studyVisible){mathTouchRankSession(stats,lastTick);save()}};
setInterval(()=>tick(),1000);
document.addEventListener('visibilitychange',()=>{tick(true);studyVisible=document.visibilityState==='visible';lastTick=Date.now();if(studyVisible&&active&&!missionStudyPaused){lastAction=lastTick;mathTouchRankSession(stats,lastTick);save()}});
window.addEventListener('pagehide',()=>{tick(true);save()});
for(const type of ['pointerdown','keydown','input','touchstart','click','wheel'])document.addEventListener(type,()=>{tick();lastAction=Date.now();if(active&&studyVisible&&!missionStudyPaused)mathTouchRankSession(stats,lastAction)},{capture:true,passive:true});
/* Own confetti layer, offline and immune to parent theme. */
function confetti(count=60,huge=false){
 if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;
 let canvas=$('mx-confetti');if(!canvas){canvas=document.createElement('canvas');canvas.id='mx-confetti';canvas.setAttribute('aria-hidden','true');document.body.append(canvas)}
 if(!confettiRunning){canvas.width=innerWidth;canvas.height=innerHeight;}
 const ctx=canvas.getContext('2d'),colors=['#f8cf51','#49cd77','#62cced','#b48cf9','#f96b8d','#ffffff'];
 for(let i=0;i<count;i++){let from=huge?i%2:2;confettiBits.push({x:from===2?canvas.width*.5:from?canvas.width:0,y:huge?canvas.height*.7:canvas.height*.4,vx:from===2?(Math.random()-.5)*22:from?-Math.random()*17-4:Math.random()*17+4,vy:-Math.random()*20-5,r:Math.random()*Math.PI,s:4+Math.random()*8,color:colors[i%colors.length],life:100+Math.random()*80})}
 if(confettiBits.length>1000)confettiBits=confettiBits.slice(-1000);if(confettiRunning)return;confettiRunning=true;
 function frame(){ctx.clearRect(0,0,canvas.width,canvas.height);confettiBits=confettiBits.filter(p=>--p.life>0&&p.y<canvas.height+35);for(const p of confettiBits){p.vy+=.23;p.vx*=.99;p.x+=p.vx;p.y+=p.vy;p.r+=.1;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.r);ctx.fillStyle=p.color;ctx.globalAlpha=Math.min(1,p.life/20);ctx.fillRect(-p.s/2,-p.s/2,p.s,p.s*.6);ctx.restore()}if(confettiBits.length)requestAnimationFrame(frame);else{confettiRunning=false;ctx.clearRect(0,0,canvas.width,canvas.height)}}requestAnimationFrame(frame);
}
function celebrate(title,pose,message,kind='rank'){
 if(modal)return;const previous=document.activeElement;modal=document.createElement('div');modal.className='mx-celebration';modal.dataset.kind=kind;modal.setAttribute('role','dialog');modal.setAttribute('aria-modal','true');modal.setAttribute('aria-label',title);
 modal.innerHTML='<div class="mx-celebration-inner"><span class="mx-celebration-kicker">'+(kind==='preview'?'RANK PREVIEW':kind==='chapter'?'CHAPTER COMPLETE':'RANK UNLOCKED')+'</span><h2>'+mxEsc(title)+'</h2><img src="'+mascotSrc(pose)+'" data-pose="'+pose+'" id="rank-art" alt="Mascot celebration"><p>'+mxEsc(message)+'</p><button type="button" class="primary" data-close>Awesome! Continue →</button></div>';
 document.body.append(modal);document.body.classList.add('mx-modal-open');const close=(updateTime=true)=>{modal?.remove();modal=null;closeCelebration=()=>{};document.body.classList.remove('mx-modal-open');if(active?.checked)$('next').focus({preventScroll:true});else if(previous?.isConnected)previous.focus({preventScroll:true});if(updateTime)lastAction=lastTick=Date.now()};closeCelebration=()=>close(false);
 modal.querySelector('[data-close]').addEventListener('click',close);modal.addEventListener('keydown',e=>{if(e.key==='Escape')close();if(e.key==='Tab'){e.preventDefault();modal.querySelector('[data-close]').focus()}});modal.querySelector('[data-close]').focus();
 if(kind!=='preview'){confetti(260,true);[350,750,1350].forEach(ms=>setTimeout(()=>confetti(180,true),ms))}
}
function showSkillLesson(topic){
 const lesson=G3[topic];if(!lesson)return;
 const dialog=document.createElement('dialog');dialog.className='mx-reading-hint g3-lesson';dialog.setAttribute('aria-label','Math skill lesson');
 dialog.innerHTML='<h2></h2><div class="g3-lesson-step"></div><p></p><nav class="reader-turns"><button type="button" data-prev>Previous</button><output aria-live="polite"></output><button type="button" data-next>Next example</button></nav><form method="dialog"><button class="primary">Practise now</button></form>';
 dialog.querySelector('h2').textContent=CHAPTERS[current().chapter][2][topic];
 const tier=current()?.q?.adaptiveTier;
 const examples=tier===undefined?[lesson.example,lesson.another]:Array.from({length:2},()=>{const q=mathAdaptiveQuestion(topic,tier);return q.text+'\n\n'+q.why;});
 const pages=[lesson.concept,...examples],titles=['Understand the idea','Worked example 1','Worked example 2'];let index=0;
 const render=()=>{dialog.querySelector('.g3-lesson-step').textContent=titles[index];dialog.querySelector('p').textContent=pages[index];dialog.querySelector('output').textContent=(index+1)+' / 3';dialog.querySelector('[data-prev]').disabled=index===0;dialog.querySelector('[data-next]').disabled=index===2;};
 dialog.querySelector('[data-prev]').onclick=()=>{if(index>0)index--;render()};dialog.querySelector('[data-next]').onclick=()=>{if(index<2)index++;render()};
 dialog.addEventListener('close',()=>dialog.remove(),{once:true});document.body.append(dialog);render();dialog.showModal();mascot('reading','Learn the idea, then try it yourself.');
}
function showWorkedHint(question){
  const dialog=document.createElement('dialog');
  dialog.className='mx-reading-hint';
  dialog.setAttribute('aria-label','Worked hint');
  dialog.innerHTML='<h2>Work it out</h2><div class="mx-reading-art"></div><p></p><nav class="reader-turns" aria-label="Worked hint pages"><button type="button" data-hint-prev>‹ Previous</button><output aria-live="polite"></output><button type="button" data-hint-next>Next ›</button></nav><form method="dialog"><button>Back to practice</button></form>';
  const art=dialog.querySelector('.mx-reading-art');
  if(question.html) art.innerHTML=question.html;
  else art.innerHTML=cover(current().chapter);
  const previous=dialog.querySelector('[data-hint-prev]'),next=dialog.querySelector('[data-hint-next]');
  const pages=[question.text,question.hint];
  function show(page){
    dialog.querySelector('p').textContent=pages[page];
    dialog.querySelector('output').textContent=(page+1)+' / '+pages.length;
    previous.disabled=page===0;
    next.disabled=page===pages.length-1;
  }
  previous.onclick=()=>show(0);
  next.onclick=()=>show(1);
  show(0);
  dialog.addEventListener('close',()=>dialog.remove(),{once:true});
  document.body.append(dialog);
  dialog.showModal();
}
let lastMascotPoke=0,quickMascotPokes=0,totalMascotPokes=0;
function pokedMascot(){const isSun=selectedMascot()==='sunflower';if(!isSun)return MX_POSES[mascotTurn++%MX_POSES.length];const now=Date.now();quickMascotPokes=now-lastMascotPoke<1500?quickMascotPokes+1:1;lastMascotPoke=now;totalMascotPokes++;if(quickMascotPokes>=6)return quickMascotPokes>=10?'rage':'angry';if(quickMascotPokes===5||totalMascotPokes%5===0)return 'noob';return MX_SUNFLOWER_CASUAL[mascotTurn++%MX_SUNFLOWER_CASUAL.length];}
function pokeLine(p,fallback){return p==='noob'?'Silly Noob pose! Everyone starts somewhere.':p==='angry'||p==='rage'?'A big pretend expression! Take a break whenever you need.':fallback;}
const actions={learn:()=>{if(active&&current())showSkillLesson(current().topic)},home:()=>navigate('chapters'),continue:resumeOrStart,check,next:advance,hint:()=>{if(active&&!active.checked){active.hinted=true;save();showWorkedHint(current().q);mascot('reading','Here’s a clue. Try it step by step.')}},mascot:()=>{const p=pokedMascot();mascot(p,pokeLine(p,p==='strong'?'You are getting stronger!':'Try one step at a time.'))},'home-mascot':()=>{const img=document.querySelector('.mx-hero-mascot img'),p=pokedMascot();if(img){img.dataset.pose=p;img.src=mascotSrc(p);$('home-mascot-line').textContent=pokeLine(p,pick(['Let’s solve a puzzle!','You can do it!','Ready for a discovery?','Shabash, Hamdaan!']));document.dispatchEvent(new CustomEvent('mission:mascot',{detail:p}))}},nextchapter:()=>{if(active&&active.qualified&&stats.chapterResults[active.chapter]?.complete&&active.chapter+1<CHAPTERS.length){const next=active.chapter+1;leave();startSession(next,'guided')}}};
document.addEventListener('click',e=>{
 const b=e.target.closest('button');if(!b||b.disabled)return;const d=b.dataset;
 if(d.nav){navigate(d.nav);return}
 if(d.chapter!==undefined){leave();$('menu').hidden=false;showChapter(Number(d.chapter));window.scrollTo({top:0});return}
 if(d.start){const [c,m,t]=d.start.split(':');startSession(Number(c),m,t||'');return}
 if(d.rank){const r=MATH_RANKS.find(x=>x.n===Number(d.rank));if(r)celebrate(r.name,r.pose,stats.unlocked[r.n]?'You earned this badge before. Earn it again in a new round!':'Earn '+r.n+' points and '+r.accuracy+'% accuracy in the latest 20 answers (minimum '+r.minAnswers+'). Correct answers add one point; a mistake costs two.','preview');return}
 if(d.act){actions[d.act]?.();return}
 if(d.pad){if(d.pad==='clear')Pad.clear();else{Pad.use(d.pad);document.querySelectorAll('[data-pad]:not([data-pad="clear"])').forEach(x=>x.setAttribute('aria-pressed',String(x===b)))}return}
 if(d.skill!==undefined&&active){active.topic=d.skill;active.mode=active.mode==='rank'?'rank':'guided';newQuestion();return}
 if(d.op!==undefined&&active&&!active.checked){op=d.op;document.querySelectorAll('#controls [data-op]').forEach(x=>x.classList.toggle('on',x===b));if(current().q.options)check();}
});
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&active&&e.target.matches('#controls input')){e.preventDefault();check()}});
save();navigate('today');
