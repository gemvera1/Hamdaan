/* Child-first presentation; assessment and progress logic remain in index.html. */
const WQ_COVERS = {
 '1-0':'1-0-0','1-1':'1-1-0','3-0':'3-0-0','3-1':'3-1-0',
 '4-0':'4-0-1','4-1':'4-1-3','5-0':'5-0-0','5-1':'5-1-0','5-2':'5-2-0',
 '6-0':'6-0-1','6-1':'6-1-2','7-0':'7-0-3','7-1':'7-1-3',
 '8-0':'8-0-0','9-0':'9-0-0','9-1':'9-1-1','10-0':'10-0-1','10-1':'10-1-0','11-0':'11-0-1'
};
const WQ_EXTRA_COVERS = {
 '2-0':['art/seed-packet.webp','A finished folded paper seed packet with dry seeds and paper'],
 '2-1':['art/corner-bookmark.webp','A paper corner bookmark fitted over a book page'],
 '8-1':['art/fennec-fox.webp','A sandy coloured fennec fox with large ears near its burrow']
};
const wqCover=(id,k)=>WQ_EXTRA_COVERS[id+'-'+k]||WORDQUEST_VISUALS.assets[WQ_COVERS[id+'-'+k]];
const wqImage=(a,cls='')=>a?'<img class="'+cls+'" src="'+E(a[0])+'" alt="'+E(a[1])+'" decoding="async">':'';
const wqBookButton=(id,k,label='Read')=>btn(label,'data-simplebook="'+id+','+k+'"',true);
const wqStoryCard=(id,k,r)=>'<button class="wq-book-card" data-simplebook="'+id+','+k+'">'+wqImage(wqCover(id,k),'wq-cover')+'<strong>'+E(r[0])+'</strong><span>Read & listen →</span></button>';
masteryHome=function(){
 let m=nextMission(),id=m.id||1,teach=m.type==='teach',title=['teach','practice','transfer'].includes(m.type)?COURSE[id-1][m.i][0]:m.type==='retention'?'Remember and practise':m.type==='checkpoint'?'Review your adventures':'Keep learning';
 let attr=teach?'data-openlesson="'+id+','+m.i+'"':['practice','transfer'].includes(m.type)?'data-mphase="'+id+','+m.i+','+m.type+'"':m.type==='retention'?'data-retain="'+id+','+m.n+'"':m.type==='checkpoint'?'data-mcheckpoint="'+id+'"':'data-mdashboard';
 return '<section class="wq-welcome"><div><span class="wq-kicker">YOUR ENGLISH ADVENTURE</span><h1>Ready to learn?</h1><p>Today’s mission: '+E(title)+'</p>'+btn('Start learning →',attr,true)+'</div><button class="mascot wq-hero-buddy" data-coach="tap" aria-label="Talk to your buddy">'+poseImage(chooseBuddyPose('happy').id,'hero-pose')+'</button></section><div class="wq-hub"><button data-view="reading" class="wq-hub-card">'+wqImage(wqCover(id,0),'wq-hub-art')+'<strong>Read & listen</strong></button><button data-view="explore" class="wq-hub-card">'+wqImage(wqCover(6,0),'wq-hub-art')+'<strong>All lessons</strong></button><button data-view="play" class="wq-hub-card"><span class="wq-hub-emoji">🎮</span><strong>Play games</strong></button></div><details class="wq-grownup"><summary>Progress & grown-up tools</summary><div class="row">'+btn('My progress','data-view="progress"')+btn('Mastery map','data-mdashboard')+btn('Curriculum','data-view="syllabus"')+btn('Resources','data-view="resources"')+'</div><p>'+phaseTotal()+'/'+(totalLessons*3+3)+' sessions · '+retainedCount()+'/'+GOALS+' outcomes retained</p></details>';
};
masterCard=function(u){let n=unitPhaseCount(u.id),t=COURSE[u.id-1].length*3;return '<button class="wq-book-card" data-munit="'+u.id+'">'+wqImage(wqCover(u.id,0),'wq-cover')+'<strong>'+E(u.title)+'</strong><span>'+n+' of '+t+' sessions</span>'+bar(n,t)+'</button>'};
explore=function(){return '<div class="wq-page-heading"><h1>Choose a lesson</h1>'+btn('Home','data-view="today"')+'</div><div class="wq-books">'+units.map(masterCard).join('')+'</div><details class="wq-grownup"><summary>Revision and additional resources</summary><div class="row">'+[1,4,7].map(n=>btn('Review units '+n+'–'+(n+2),'data-review="'+n+'"')).join('')+btn('Syllabus','data-view="syllabus"')+'</div></details>'};
readingLibrary=function(){return '<div class="wq-page-heading"><h1>Choose a story</h1>'+btn('Home','data-view="today"')+'</div>'+units.map(u=>'<section class="wq-reading-group"><h2>'+E(u.title)+'</h2><div class="wq-books">'+allTexts(u.id).map((r,k)=>wqStoryCard(u.id,k,r)).join('')+'</div></section>').join('')+'<section class="wq-reading-group"><h2>Bonus story</h2><div class="wq-books">'+wqStoryCard(11,0,allTexts(11)[0])+'</div></section><details class="wq-grownup"><summary>Word dictionary</summary>'+dictionaryPanel(true)+'</details>'};
storybookView=function(){return '<div class="wq-reader-top">'+btn('← Stories','data-view="reading"')+'<details class="wq-story-switch"><summary>Choose story</summary><div class="wq-switch-list">'+Array.from({length:11},(_,i)=>i+1).map(id=>allTexts(id).map((r,k)=>'<button data-simplebook="'+id+','+k+'">'+E(r[0])+'</button>').join('')).join('')+'</div></details></div>'+chapterBook(bookUnit)};
document.addEventListener('click',e=>{const b=e.target.closest('[data-simplebook]');if(!b)return;const [id,k]=b.dataset.simplebook.split(',').map(Number);state.g3Bookmarks??={};const old=state.g3Bookmarks[id];state.g3Bookmarks[id]=old?.story===k?old:{story:k,page:0,seen:{},challenge:false};bookUnit=id;save();go('storybook')});
const originalVisual=storyPrimary;
storyPrimary=function(id,k,p,txt){
 const exact=WORDQUEST_VISUALS.assets[id+'-'+k+'-'+p],cover=wqCover(id,k),a=exact||cover,row=WORDQUEST_VISUALS.readings[id-1]?.[k]?.[p];
 if(!a)return originalVisual(id,k,p,txt);
 const diagram=id===2?foldGuide(id,k,p):'';
 return '<figure class="wq-reading-visual wq-story-art" data-visual-page="'+id+'-'+k+'-'+p+'">'+wqImage(a,'wq-reference')+(diagram?'<div class="wq-fold-inline">'+diagram+'</div>':'')+'<figcaption class="wq-reference-label">'+(exact?'Illustration':'Story illustration')+'</figcaption>'+(row?'<details class="wq-extra-clues"><summary>Picture clues</summary><div class="wq-visual-tiles">'+visualParts(row).slice(1).map(sceneTile).join('')+'</div></details>':'')+'</figure>';
};
const wqOriginalBook=chapterBook;
chapterBook=function(id){
 const panel=wqOriginalBook(id);
 return panel.replace(/<details class="book-picker">[\s\S]*?<\/details>/,'').replace('🔊 Listen to this page','🔊 Read to me').replace('Previous page','Back').replace('Next page →','Next →');
};
const wqOriginalDeckTabs=deckTabs;
deckTabs=function(key,tabs,idx=0){
 wqOriginalDeckTabs(key,tabs,idx);
 return '<div class="wq-stepbar"><div><strong>'+E(tabs[deckStep][1])+'</strong><span>Step '+(deckStep+1)+' / '+tabs.length+'</span></div>'+bar(deckStep+1,tabs.length)+'<details class="wq-step-menu"><summary>Steps</summary><div class="wq-switch-list">'+tabs.map(([ico,t],i)=>'<button data-deck="'+i+'" aria-current="'+(i===deckStep)+'">'+(i+1)+'. '+E(t)+'</button>').join('')+'</div></details></div>';
};
deckNav=function(total){return '<div class="deck-navigation wq-next"><button data-deck="'+Math.max(0,deckStep-1)+'" '+(deckStep===0?'disabled':'')+'>← Back</button><span>'+ (deckStep+1)+' / '+total+'</span>'+(deckStep<total-1?'<button class="primary" data-deck="'+(deckStep+1)+'">Continue →</button>':'')+'</div>'};
const wqOldMasterUnit=masteryUnit;
masteryUnit=function(){
 let u=units[mid-1],ls=COURSE[mid-1];
 return '<div class="wq-page-heading"><h1>'+E(u.title)+'</h1>'+btn('← All lessons','data-view="explore"')+'</div><div class="wq-unit-intro">'+wqImage(wqCover(mid,0),'wq-cover')+'<div><h2>Read the stories</h2><p>Picture pages and read-aloud.</p>'+wqBookButton(mid,0,'Open storybook →')+'</div></div><div class="wq-lesson-list">'+ls.map((l,i)=>{let learned=lessonDone(mid,i),practice=phaseDone(mid,i,'practice'),transfer=phaseDone(mid,i,'transfer'),locked=i>nextLesson(mid)&&!learned,attr=!learned?'data-openlesson="'+mid+','+i+'"':!practice?'data-mphase="'+mid+','+i+',practice"':!transfer?'data-mphase="'+mid+','+i+',transfer"':'data-openlesson="'+mid+','+i+'"';return '<article class="panel wq-lesson-row"><div><small>Lesson '+(i+1)+(transfer?' · ✓ Done':'')+'</small><h3>'+E(l[0])+'</h3></div>'+btn(locked?'Later':transfer?'Replay':learned?'Practise →':'Learn →',attr+(locked?' disabled':''),!locked&&!transfer)+'<details><summary>All steps</summary><div class="row">'+btn('Learn','data-openlesson="'+mid+','+i+'" '+(locked?'disabled':''))+btn('Guided practice','data-mphase="'+mid+','+i+',practice" '+(!learned?'disabled':''))+btn('Independent check','data-mphase="'+mid+','+i+',transfer" '+(!practice?'disabled':''))+'</div></details></article>'}).join('')+'</div><details class="wq-grownup"><summary>Grown-up: curriculum evidence</summary>'+EVIDENCE[mid-1].map((e,n)=>'<details><summary>'+E(u.slos[n])+' · '+E(stageBadge(mid,n+1))+'</summary><p>'+E(e[0])+'</p><p>'+E(e[1])+'</p><p>'+E(e[2])+'</p>'+(evState(mid,n+1).independentAt?btn('Recall check','data-retain="'+mid+','+(n+1)+'"'):'')+'</details>').join('')+'</details>';
};
const wqLegacyRender=render;
render=function(){
 wqLegacyRender();
 const main=document.querySelector('#main');main.dataset.childView=view;main.dataset.childStep=String(deckStep);
 const focused=(view==='course'&&courseMode==='lesson')||(view==='mastery'&&masteryView==='phase');
 main.toggleAttribute('data-child-session',focused);main.toggleAttribute('data-child-reading',!!main.querySelector('.storybook'));
 // Keep optional learning references available without filling the screen.
 if(focused){
  const ref=[...main.children].filter(x=>x.matches('.reading-pack,.dictionary,.wq-lesson-visual'));
  for(const el of ref){
   if(el.matches('.wq-lesson-visual')&&deckStep===0){const card=main.querySelector('.skill-card');if(card){card.append(el);el.classList.remove('panel');continue}}
   const d=document.createElement('details');d.className='wq-optional';d.innerHTML='<summary>'+ (el.matches('.reading-pack')?'Extra reading':el.matches('.dictionary')?'Word help':'More examples')+'</summary>';el.before(d);d.append(el)
  }
  const banner=main.querySelector('.game-banner'),skill=main.querySelector('.skill-card');if(banner){banner.querySelector('p')?.remove();if(skill)skill.querySelector('h2')?.remove();}
  if(skill&&view==='course'){const read=document.createElement('div');read.className='wq-lesson-reading';read.innerHTML='<button data-deck="1">'+wqImage(wqCover(uid,0),'wq-mini-cover')+'<span>Read the story →</span></button>';skill.prepend(read)}
  const nav=main.querySelector('.wq-next');if(nav&&main.querySelector('.guided-challenge'))nav.classList.add('wq-secondary-nav');
 }
 if(main.hasAttribute('data-child-reading')){
  const title=main.querySelector('.book-reader-title');const picker=main.querySelector('.wq-story-switch');if(title&&picker){picker.querySelector('summary').textContent='Stories';picker.querySelector('.wq-switch-list').insertAdjacentHTML('afterbegin',btn('← All stories','data-view="reading"'));title.append(picker);const hear=main.querySelector('.book-paper [data-hear]');if(hear){hear.textContent='🔊';hear.setAttribute('aria-label','Read this page aloud');hear.classList.add('wq-reader-hear');title.append(hear)}}
  const readerTop=main.querySelector('.wq-reader-top');if(readerTop&&picker)readerTop.remove();
  if(focused){const old=main.querySelector('.wq-stepbar');if(old)old.classList.add('wq-reader-steps')}
 }
 // One companion, not a repeated hero / coach / floating mascot.
 const coach=main.querySelector('.wordquest-coach');if(coach&&(view==='today'||view==='explore'||view==='reading'||main.hasAttribute('data-child-reading')))coach.remove();
 else if(coach){coach.querySelector('.coach-controls')?.querySelector('[data-view="studio"]')?.remove();coach.querySelector('#wq-pose-label')?.remove();if(main.querySelector('.guided-challenge')){const controls=coach.querySelector('.coach-controls');if(controls){const help=document.createElement('details');help.className='wq-coach-help';help.innerHTML='<summary>Need help?</summary>';controls.before(help);help.append(controls)}}const footer=[...main.children].find(x=>x.matches('p.muted'));if(footer)footer.before(coach);else main.append(coach)}
 if(view==='today'||main.hasAttribute('data-child-reading'))main.querySelector('.wordquest-buddy-dock')?.remove();
};


/* Focus path: keep the existing teaching and assessment state, but give the
   learner one visible forward action and a calm, consistent step heading. */
if(window.top!==window)document.documentElement.dataset.wqEmbedded="true";
const wqFocusedRender=render;
const wqNextLabels={course:['Read the story','Try the questions','Create an answer','Reflect and finish'],mastery:['Try the question','Apply the skill','Check the skill','Reflect and finish']};
const wqNextMissionAttr=()=>{const m=nextMission();return m.type==='teach'?'data-openlesson="'+m.id+','+m.i+'"':['practice','transfer'].includes(m.type)?'data-mphase="'+m.id+','+m.i+','+m.type+'"':m.type==='retention'?'data-retain="'+m.id+','+m.n+'"':m.type==='checkpoint'?'data-mcheckpoint="'+m.id+'"':'data-view="today"'};
const wqFocusTabs=deckTabs;
deckTabs=function(key,tabs,idx=0){
 const remembered=state.wqFocusStages?.[key];
 const safe=Number.isInteger(remembered)&&remembered>=0&&remembered<tabs.length?remembered:idx;
 return wqFocusTabs(key,tabs,safe);
};
document.addEventListener('click',e=>{
 const b=e.target.closest('button[data-deck]');
 if(!b || !deckKey || !['course','mastery'].includes(view))return;
 const n=Number(b.dataset.deck);
 if(!Number.isInteger(n)||n<0||n>4)return;
 if(!state.wqFocusStages||typeof state.wqFocusStages!=='object'||Array.isArray(state.wqFocusStages))state.wqFocusStages={};
 state.wqFocusStages[deckKey]=n;save();
},true);
function wqMoveToStep(n){if(!state.wqFocusStages||typeof state.wqFocusStages!=='object'||Array.isArray(state.wqFocusStages))state.wqFocusStages={};state.wqFocusStages[deckKey]=n;deckStep=n;save();render();scrollTo(0,0)}
guidedChallenge=function(q,s){
 if(challengePosition===null||challengePosition>=q.length)challengePosition=Math.max(0,q.findIndex((x,i)=>s.g3Answers[i]!==x.split('|')[1]));
 const i=challengePosition,done=q.every((x,j)=>s.g3Answers[j]===x.split('|')[1]),right=s.g3Answers[i]===q[i].split('|')[1];
 let next=i<q.length-1?btn('Next question →','data-cnav="1" '+(!right?'disabled':''),true):done?btn('Create an answer →','data-deck="3"',true):btn('Review unanswered questions →','data-cnav="1" '+(!right?'disabled':''),true);
 // The original number-trainer remains available on its required special lesson.
 return '<section class="guided-challenge"><div class="wq-question-count">Question '+(i+1)+' of '+q.length+'</div>'+questionHTML(q[i],i,s)+'<div class="row guided-actions">'+btn('← Back','data-cnav="-1" '+(i===0?'disabled':''))+next+'</div></section>';
};
render=function(){
 wqFocusedRender();
 const main=document.querySelector('#main');const focus=main.hasAttribute('data-child-session');
 if(view==='today'){
  const hub=main.querySelector('.wq-hub'),tools=main.querySelector('.wq-grownup');
  if(hub){const d=document.createElement('details');d.className='wq-more-learning';d.innerHTML='<summary>Other English activities</summary>';hub.before(d);d.append(hub);if(tools)d.append(tools)}
  const welcome=main.querySelector('.wq-welcome');if(welcome){welcome.querySelector('.wq-kicker').textContent="TODAY’S LESSON";welcome.querySelector('h1').textContent="Let’s learn English";const p=welcome.querySelector('p');p.textContent=p.textContent.replace("Today's mission: ","");welcome.querySelector('.primary').textContent='Start / continue learning →';}
  return;
 }
 if(!focus){
  if(view==='mastery'&&masteryView==='retention'){for(const x of main.querySelectorAll(':scope > .reading-pack,:scope > .dictionary')){const d=document.createElement('details');d.className='wq-optional';d.innerHTML='<summary>Lesson references</summary>';x.before(d);d.append(x)}}
  return;
 }
 const isCourse=view==='course',lessonTitle=isCourse?COURSE[uid-1][li][0]:COURSE[mid-1][mi][0];
 const stepbar=main.querySelector('.wq-stepbar'),nav=main.querySelector('.wq-next');
 main.querySelector(':scope > .row:first-child')?.remove();
 main.querySelector(':scope > .game-banner')?.remove();
 main.querySelector(':scope > .bar')?.remove();
 if(stepbar){
  const stage=stepbar.querySelector('strong')?.textContent||'Learn';const menu=stepbar.querySelector('details');
  stepbar.classList.add('wq-focus-heading');
  stepbar.querySelector('.bar')?.remove();
  stepbar.querySelector('div:first-child').innerHTML='<strong>'+E(lessonTitle)+'</strong><span>'+E(stage)+' · Step '+(deckStep+1)+' of 5</span>';
  if(menu){menu.querySelector('summary').textContent='⋯';menu.querySelector('summary').setAttribute('aria-label','Lesson options');const list=menu.querySelector('.wq-switch-list');list.insertAdjacentHTML('afterbegin',btn('English home','data-view="today"')+btn('All lessons','data-view="explore"'));}
 }
 main.querySelector('.wq-lesson-reading')?.remove();
 main.querySelector('.wordquest-buddy-dock')?.remove();
 // Extra examples are still readable on demand; the core lesson and worked example stay visible.
 const skill=main.querySelector('.skill-card'),visual=skill?.querySelector('.wq-lesson-visual');
 if(visual){const d=document.createElement('details');d.className='wq-optional wq-visual-help';d.innerHTML='<summary>Picture examples</summary>';visual.before(d);d.append(visual)}
 if(nav){
  nav.querySelector('span')?.remove();const next=nav.querySelector('.primary');
  if(next)next.textContent=(wqNextLabels[isCourse?'course':'mastery'][deckStep]||'Continue')+' →';
  if(deckStep===0)nav.querySelector('button[disabled]')?.remove();
 }
 if(isCourse&&deckStep===1){
  // Story page controls are the only forward controls while reading.
  if(main.querySelector('.storybook')){nav?.remove();const book=main.querySelector('.book-controls');book?.querySelector('span')?.remove();const hear=main.querySelector('.book-paper [data-hear]');if(hear){const title=main.querySelector('.book-reader-title');hear.textContent='🔊';hear.setAttribute('aria-label','Read this page aloud');hear.classList.add('wq-reader-hear');title?.append(hear)}
   const menu=stepbar?.querySelector('.wq-switch-list');if(menu)menu.insertAdjacentHTML('beforeend',btn('Go to practice','data-deck="2"'));
  }
  const check=main.querySelector('.g3-reading-check');
  if(check){nav?.remove();check.querySelector('.g3-understanding>.bar')?.remove();
   const g=check.querySelector('.g3-understanding'),status=g?.querySelector('.g3-read-status'),forward=g?.querySelector('[data-g3-readnav="1"]'),[id,k]=(g?.dataset.g3Reading||'').split('-').map(Number),r=allTexts(id)[k],qs=r.slice(2),pos=g3ReadingPosition[id+'-'+k]||0,done=qs.every((q,i)=>state.g3ReadAnswers?.[id+'-'+k+'-'+i]===q.split('|')[1]);

  }
 }
 if(isCourse&&deckStep===2){nav?.remove()}
 if(!isCourse&&deckStep===1){const intro=main.querySelector(':scope > .panel:not(.skill-card)');if(intro&&!intro.querySelector('[data-masteranswer]'))intro.remove();const next=nav?.querySelector('.primary');if(next)next.disabled=phaseState(mid,mi,mp).g3Answer!==questionCorrect();}
 if(!isCourse&&deckStep===3){
  const skillNav=main.querySelector('.deck-navigation:not(.wq-next)');
  if(skillNav){nav?.remove();skillNav.querySelector('span')?.remove();const next=skillNav.querySelector('button:last-child');if(next?.disabled){next.disabled=false;delete next.dataset.eidx;next.dataset.deck='4';next.classList.add('primary');next.textContent='Reflect and finish →'}}
 }
 if(deckStep===4){
  nav?.remove();
  const done=isCourse?lessonState(uid,li).done:phaseState(mid,mi,mp).done;
  if(done){const result=main.querySelector('.game-result');if(result){for(const b of result.querySelectorAll('button'))b.remove();result.insertAdjacentHTML('beforeend',btn('Continue learning →',wqNextMissionAttr(),true)+btn('English home','data-view="today"'));}}
 }
};
document.addEventListener('click',e=>{const b=e.target.closest('[data-wq-review-reading]');if(!b)return;const [id,k]=b.dataset.wqReviewReading.split('-').map(Number),qs=allTexts(id)[k].slice(2);g3ReadingPosition[id+'-'+k]=Math.max(0,qs.findIndex((q,i)=>state.g3ReadAnswers?.[id+'-'+k+'-'+i]!==q.split('|')[1]));render();scrollTo(0,0)});


/* Finish the calm visual hierarchy: a single optional help drawer and the
   actual selected mascot, instead of another stack of reference cards. */
const wqCalmRender=render;
render=function(){
 wqCalmRender();
 const main=document.querySelector('#main');
 if(view==='today'){
  const hero=main.querySelector('.wq-welcome'),p=hero?.querySelector('p');
  if(p)p.textContent=p.textContent.replace(/^Today.s mission:\s*/,'');
  const start=hero?.querySelector('.primary'),m=nextMission();
  if(start){const key=m.type==='teach'?'teach-'+m.id+'-'+m.i:['practice','transfer'].includes(m.type)?'phase-'+m.id+'-'+m.i+'-'+m.type:'';start.textContent=key&&Number(state.wqFocusStages?.[key])>0?'Continue lesson →':'Start lesson →'}
  const buddy=hero?.querySelector('.wq-hero-buddy');
  if(buddy){let selected;try{selected=window.parent.document.querySelector('#mission-mascot')?.value}catch{}selected=selected||(buddyPack()==='lantern'?'red':'green');const src=({green:'../urdu/img/happy.webp',red:'../islamic-studies/img/mascot/happy.webp',sunflower:'../sunflower/happy.webp'})[selected]||'../urdu/img/happy.webp';buddy.innerHTML='<img src="'+src+'" class="hero-pose" alt="Learning buddy">';}
 }
 if(main.hasAttribute('data-child-session')){
  let refs=[...main.querySelectorAll(':scope > .wq-optional,:scope > details.panel.section')];const skill=main.querySelector('.skill-card');
  if(skill)refs.push(...skill.querySelectorAll(':scope > details'));
  refs=refs.filter(x=>!x.matches('.wq-focus-help')&&!x.querySelector('[data-number]'));
  if(refs.length){
   const d=document.createElement('details');d.className='wq-focus-help';d.innerHTML='<summary>Help & examples</summary>';
   const nav=main.querySelector('.wq-next,.guided-actions,.book-controls,.g3-read-nav');
   // Keep the next action directly below the lesson. Optional help follows it.
   const focusNext=main.querySelector(':scope > .wq-next');
   if(focusNext)focusNext.before(d);else main.append(d);
   refs.forEach(x=>d.append(x));
  }
 }
};


/* Reading questions refresh their own panel without calling render(). Keep the
   sequential action in that renderer and update it after each real answer. */
const wqReadingPanel=g3Comprehension;
g3Comprehension=function(id,k,r,context='library'){
 const html=wqReadingPanel(id,k,r,context);
 if(!(view==='course'&&courseMode==='lesson'&&deckStep===1&&context==='book'))return html;
 const t=document.createElement('template');t.innerHTML=html;const n=g3ReadingPosition[id+'-'+k]||0,qs=r.slice(2),done=qs.every((q,i)=>state.g3ReadAnswers?.[id+'-'+k+'-'+i]===q.split('|')[1]);
 const forward=t.content.querySelector('[data-g3-readnav="1"]');
 if(forward&&n>=qs.length-1){forward.removeAttribute('data-g3-readnav');forward.disabled=false;forward.dataset.wqContinueReading=id+'-'+k;forward.textContent=done?'Try the lesson questions →':'Review unanswered questions →';}
 return t.innerHTML;
};
document.addEventListener('click',e=>{
 const chosen=e.target.closest('.g3-reading-check [data-rq]');
 if(chosen&&view==='course'&&courseMode==='lesson'&&deckStep===1){
  const [id,k]=chosen.dataset.rq.split('-').map(Number),qs=allTexts(id)[k].slice(2),done=qs.every((q,i)=>state.g3ReadAnswers?.[id+'-'+k+'-'+i]===q.split('|')[1]);
  const forward=document.querySelector('.g3-reading-check [data-wq-continue-reading]');
  if(forward)forward.textContent=done?'Try the lesson questions →':'Review unanswered questions →';
 }
 const next=e.target.closest('[data-wq-continue-reading]');if(!next)return;
 const [id,k]=next.dataset.wqContinueReading.split('-').map(Number),qs=allTexts(id)[k].slice(2);
 const missing=qs.findIndex((q,i)=>state.g3ReadAnswers?.[id+'-'+k+'-'+i]!==q.split('|')[1]);
 if(missing<0)wqMoveToStep(2);else{g3ReadingPosition[id+'-'+k]=missing;render();scrollTo(0,0)}
});

document.addEventListener('click',e=>{if(e.target.closest('button[data-deck]')&&document.querySelector('#main[data-child-session]'))scrollTo({top:0,behavior:'instant'})});
