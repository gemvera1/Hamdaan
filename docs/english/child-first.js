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

