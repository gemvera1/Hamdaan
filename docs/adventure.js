import {adventureThemes,adventureLabels} from './adventure-modes.js?v=20261229-voyages1';
import {progressRows} from './progress-charts.js?v=20261229-charts1';
import {activityEvents} from './progress-view.js?v=20261229-devices1';
const paths={
 math:['Maths','Number patterns, puzzles and problem solving','wonderlab/img/measure.webp','All chapters','[data-nav="chapters"]','Play games','[data-nav="play"]','#b18fff'],
 science:['Science','Investigate, experiment and predict','wonderlab/img/discovery.webp','Science worlds','[data-nav="worlds"]','Play games','[data-nav="play"]','#50d4ed'],
 english:['English','Read stories and discover new words','islamic-studies/img/menu/glossary.webp','Storybook','storybook','Word games','[data-view="play"]','#ff9084'],
 urdu:['Urdu','Read poems and practise tricky words','urdu/img/ch1.webp','Poems','#nav-poem','Learn words','#nav-learn','#8be294'],
 islamic:['Islamic Studies','Study, listen and explore','islamic-studies/img/menu/surahs.webp','Daily mission','#/mission','Surahs','#/surahs','#ffd268'],
 pakistan:['Pakistan Studies','Explore places, people and history','islamic-studies/img/menu/city.webp','Chapters','#/chapters','Picture quiz','#/picturequiz','#67c7aa']
};
const blockBiomes={
 math:{name:'Crystal Cavern',icon:'◆',art:'math'},science:{name:'Discovery Lab',icon:'⚗',art:'science'},
 english:{name:'Storywood Village',icon:'📕',art:'english'},urdu:{name:'Word Garden',icon:'✿',art:'urdu'},
 islamic:{name:'House of Knowledge',icon:'📖',art:'islamic'},pakistan:{name:'Mountain Quest',icon:'▲',art:'pakistan'}
};
const get=id=>document.getElementById(id);
export function adventures(frame,pace,theme,launch,readReport){
 let mode='classic',pending,selected,route,subject,prev,filter='all';
 const dash=get('dashboard'),root=document.documentElement;
 const hub=document.createElement('div');hub.id='experience';dash.prepend(hub);hub.hidden=true;
 const decoration=document.createElement('link');decoration.rel='stylesheet';decoration.id='adventure-theme-decoration';decoration.disabled=true;document.head.append(decoration);
 const brand=get('brand'),originalBrand=brand.textContent;
 const tool=document.createElement('button');tool.id='fieldbook';tool.hidden=true;
 get('pace-session').insertBefore(tool,get('pace-pause'));
 const book=document.createElement('dialog');book.id='journal';book.setAttribute('aria-labelledby','journal-title');
 book.innerHTML='<div><strong id="journal-title"></strong><button aria-label="Close notebook">Close</button></div><p id="journal-instructions">Draw with a pointer or touch, or use the text note below.</p><canvas width="900" height="450" role="img" aria-label="Your freehand sketch" aria-describedby="journal-instructions"></canvas><div><button>Pen</button><button>Erase</button><button>Undo</button><button>Clear sketch</button></div><label for="journal-text">Text note (optional)</label><textarea id="journal-text" maxlength="800" rows="3" style="width:100%;font:inherit;color:var(--ink);background:var(--card);border:1px solid currentColor;border-radius:8px;padding:8px;box-sizing:border-box" aria-describedby="journal-note-help"></textarea><p id="journal-note-help">Use this for words or calculations instead of drawing. Saved only on this device for this subject. Do not enter personal details.</p><small role="status">Saved on this device for this subject.</small>';
 document.body.append(book);
 const canvas=book.querySelector('canvas'),ctx=canvas.getContext('2d'),[close,pen,erase,undo,clear]=book.querySelectorAll('button');
 let drawing=false,history=[],rub=false,key,noteKey;
 const note=book.querySelector("#journal-text");
 note.addEventListener("input",()=>{if(!noteKey)return;try{localStorage.setItem(noteKey,note.value.slice(0,800));book.querySelector("small").textContent="Text note saved on this device."}catch{book.querySelector("small").textContent="Storage full. Text note could not be saved."}});
 const save=()=>{try{localStorage.setItem(key,canvas.toDataURL());book.querySelector('small').textContent='Saved on this device for this subject.'}catch{book.querySelector('small').textContent='Storage full. This drawing could not be saved.'}};
 function remember(){if(history.length>=8)history.shift();history.push(ctx.getImageData(0,0,900,450))}
 function ink(v){rub=v;pen.setAttribute('aria-pressed',!v);erase.setAttribute('aria-pressed',v)}
 pen.onclick=()=>ink(false);erase.onclick=()=>ink(true);
 undo.onclick=()=>{if(history.length){ctx.putImageData(history.pop(),0,0);save()}};
 clear.onclick=()=>{remember();ctx.clearRect(0,0,900,450);save()};
 close.onclick=()=>book.close();
 function point(e){const r=canvas.getBoundingClientRect();return [(e.clientX-r.left)*900/r.width,(e.clientY-r.top)*450/r.height]}
 canvas.onpointerdown=e=>{remember();drawing=true;canvas.setPointerCapture(e.pointerId);ctx.lineCap=ctx.lineJoin='round';ctx.strokeStyle='#25396e';ctx.globalCompositeOperation=rub?'destination-out':'source-over';ctx.lineWidth=rub?38:5;ctx.beginPath();let [x,y]=point(e);ctx.moveTo(x,y);ctx.lineTo(x+.1,y);ctx.stroke()};
 canvas.onpointermove=e=>{if(drawing){ctx.lineTo(...point(e));ctx.stroke()}};
 canvas.onlostpointercapture=()=>{if(drawing){drawing=false;save()}};
 tool.onclick=()=>{if(!subject)return;book.querySelector('strong').textContent=paths[subject][0]+' · '+tool.textContent;
 const k='adventure.notes.'+subject;if(k!==key){key=k;history=[];ctx.clearRect(0,0,900,450);const img=new Image();img.onload=()=>{if(key===k&&!history.length){ctx.globalCompositeOperation='source-over';ctx.drawImage(img,0,0)}};img.src=localStorage.getItem(k)||''}
 noteKey='adventure.notes.text.'+subject;try{note.value=(localStorage.getItem(noteKey)||'').slice(0,800)}catch{note.value=''};
 ink(false);book.showModal()};
 function set(next){
 if(!Object.hasOwn(adventureLabels,next))next='classic';
 if(!dash.hidden&&mode===next&&!hub.hidden){render();return}
 if(dash.hidden){pending=next;return}
 mode=next;pending=null;root.dataset.adventure=mode;hub.hidden=mode==='classic';dash.classList.toggle('alt',!hub.hidden);
 const design=adventureThemes[mode];decoration.disabled=!design;if(design)decoration.href=new URL('themes/'+mode+'/theme.css?v='+(mode==='block'?'20261231-blockworld1':'20261229-voyages1'),location.href).href;
 brand.textContent=design?"Hamdaan's Mission Control":originalBrand;
 if(design)brand.dataset.adventureSubtitle=design.subtitle;else delete brand.dataset.adventureSubtitle;
 theme.experience(mode);tool.hidden=hub.hidden;tool.textContent=design?.journal||(mode==='star'?'Logbook':'Sketch');
 if(!hub.hidden)render()
 }
 const percent=r=>r?.known?(r.pct>0&&r.pct<1?"<1%":Math.round(r.pct)+"%"):"—";
 function reportRows(){try{return Object.fromEntries(progressRows(readReport?.()).map(r=>[r.id,r]))}catch{return {}}}
 function updateBuild(strip,snap){
  if(!strip)return;
  const ratio=Math.max(0,Math.min(1,Number(snap.total)/(Number(snap.goal)||1))),label=ratio>=1?'Daily goal complete!':ratio>0?'Your world is growing!':'Start a quest to build today.';
  strip.querySelector('.block-build-message').textContent=label;
  const meter=strip.querySelector('.block-build-meter');
  meter.setAttribute('aria-valuenow',String(Math.round(ratio*100)));
  for(const [i,part] of [...meter.children].entries())part.style.setProperty('--built',Math.max(0,Math.min(1,ratio*8-i))*100+'%');
 }
 function buildStrip(snap){
  const strip=document.createElement('section');strip.className='block-build';
  const copy=document.createElement('div');copy.className='block-build-copy';
  const title=document.createElement('strong');title.textContent="Today's build";
  const message=document.createElement('span');message.className='block-build-message';copy.append(title,message);
  const meter=document.createElement('div');meter.className='block-build-meter';meter.setAttribute('role','progressbar');meter.setAttribute('aria-label','Daily active learning time goal');meter.setAttribute('aria-valuemin','0');meter.setAttribute('aria-valuemax','100');
  for(let i=0;i<8;i++){const part=document.createElement('span');part.setAttribute('aria-hidden','true');meter.append(part)}
  const switcher=document.createElement('button');switcher.type='button';switcher.className='block-switch';switcher.textContent='Change world';switcher.onclick=()=>{const control=get('experience-device-control');if(control){control.open=true;control.scrollIntoView({block:'center',behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'instant':'smooth'});get('experience-local-choice')?.focus({preventScroll:true})}};
  strip.append(copy,meter,switcher);updateBuild(strip,snap);return strip
 }
 function refresh(){
  if(dash.hidden||hub.hidden||!adventureThemes[mode]||!hub.querySelector('.scene'))return;
  const rows=reportRows(),r=rows[selected],value=percent(r),trail=hub.querySelector('.trail');
  if(mode==='block')updateBuild(hub.querySelector('.block-build'),pace.snapshot());
  if(trail){trail.querySelector('div').style.width=(r?.pct??0)+'%';trail.querySelector('b').style.left=Math.min(97,Math.max(3,r?.pct??0))+'%';trail.setAttribute('aria-valuenow',String(Math.round(r?.pct??0)));trail.setAttribute('aria-valuetext',r?.known?value+' curriculum progress':'No comparable curriculum total recorded');hub.querySelector('.hero-progress-value').textContent=value}
  for(const b of hub.querySelectorAll('.places [data-world]')){
   const row=rows[b.dataset.world],v=percent(row);b.querySelector('.growth span').style.width=(row?.pct??0)+'%';b.querySelector('.progress-value').textContent=v;b.setAttribute('aria-label',paths[b.dataset.world][0]+', '+(row?.known?v+' curriculum progress':'no comparable curriculum total recorded'));
  }
 }
 function render(){
 if(mode==='classic')return;
 const snap=pace.snapshot(),star=mode==='star',block=mode==='block',design=adventureThemes[mode],picks=Array.from(get('pace-picks').children,b=>b.id.slice(10)).filter(id=>Object.hasOwn(paths,id)),last=localStorage.getItem('mission.preview.last');
 if(!Object.hasOwn(paths,selected))selected=Object.hasOwn(paths,last)?last:picks[0]||'math';
 const ids=Object.keys(paths),s=paths[selected],art=get('dashboard-mascot').getAttribute('src'),rows=design?reportRows():{};
 hub.dataset.buddy=get('mission-mascot').value;
 const pct=design?(rows[selected]?.pct??0):Math.min(100,100*snap.total/snap.goal),caption=design?design.mission+' // '+design.sector+' '+String(ids.indexOf(selected)+1).padStart(2,'0'):(star?'STAR EXPLORER':'GROW CLUB');
 hub.innerHTML='';const scene=document.createElement('section');scene.className='scene';
 const brief=document.createElement('div');brief.className='brief';
 const small=document.createElement('small');small.textContent=block?'HAMDAAN’S BLOCKCRAFT WORLD':caption;
 const heading=document.createElement('h1');heading.textContent=block?'Build your world':s[0];
 const lead=document.createElement('p');lead.textContent=block?'Your next quest: '+s[0]+' · '+s[1]:s[1];
 const actions=document.createElement('div');actions.className='actions';
 [block?(last===selected?'Continue '+s[0]+' →':'Start '+s[0]+' →'):(last===selected?'Continue →':'Open subject →'),s[3],s[5]].forEach((label,i)=>{const b=document.createElement('button');b.type='button';b.textContent=label;if(i===0)b.className='start';b.onclick=()=>launch(selected,[undefined,s[4],s[6]][i]);actions.append(b)});
 brief.append(small,heading,lead,actions);scene.append(brief);
 const guide=document.createElement('button');guide.className='guide';guide.type='button';guide.setAttribute('aria-label','Talk to your mascot');const img=document.createElement('img');img.alt='';img.src=art;img.style.animationIterationCount='1';guide.append(img);
 guide.onclick=()=>{get('mascot-tap').click();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)img.animate([{transform:'rotate(-10deg)'},{transform:'translateY(-12px) rotate(8deg)'},{transform:'none'}],{duration:440})};scene.append(guide);
 if(design){const caption=document.createElement('div');caption.className='journey-caption';const label=document.createElement('span');label.textContent=block?s[0]+' progress':'Curriculum progress';const v=document.createElement('strong');v.className='hero-progress-value';v.textContent=percent(rows[selected]);caption.append(label,v);scene.append(caption)}
 const trail=document.createElement('div');trail.className='trail';trail.setAttribute('role','progressbar');trail.setAttribute('aria-label',design?s[0]+' curriculum progress':"Today's study time journey");trail.setAttribute('aria-valuemin','0');trail.setAttribute('aria-valuemax','100');trail.setAttribute('aria-valuenow',String(Math.round(pct)));trail.setAttribute('aria-valuetext',design?(rows[selected]?.known?percent(rows[selected]):'No comparable curriculum total recorded'):Math.round(pct)+'%');const fill=document.createElement('div');fill.style.width=pct+'%';const token=document.createElement('b');token.style.left=Math.min(97,Math.max(3,pct))+'%';token.textContent=design?.token||(star?'🚀':'🌱');trail.append(fill,token);scene.append(trail);hub.append(scene);if(block)hub.append(buildStrip(snap));
 const pickline=document.createElement('div');pickline.className='pickline';const intro=document.createElement('div'),h=document.createElement('h2');h.textContent=block?'Choose your world':design?.choose||(star?'Pick a planet':'Choose a garden');intro.append(h);if(design){const sub=document.createElement('p');sub.className='pick-subtitle';sub.textContent=block?(filter==='all'?'Tap a subject to start your quest':picks.length+' quests suggested for today'):(filter==='all'?design.all:picks.length+' suggested subjects today');intro.append(sub)}const f=document.createElement('button');f.id='filter';f.type='button';f.textContent=filter==='all'?(block?"Today's quests":"Today's picks"):"All subjects";f.setAttribute('aria-pressed',String(filter==='today'));f.onclick=()=>{filter=filter==='all'&&picks.length?'today':'all';if(filter==='today'&&!picks.includes(selected))selected=picks[0];render()};pickline.append(intro,f);hub.append(pickline);
 const places=document.createElement('div');places.className='places';hub.append(places);
 for(const id of filter==='all'?ids:picks){
 const item=paths[id],b=document.createElement('button'),ratio=design?(rows[id]?.pct??0)/100:Math.min(1,snap.bySubject[id]/(snap.settings.times[id]*60));
 b.type='button';b.setAttribute('aria-pressed',selected===id);b.setAttribute('aria-label',item[0]+', '+(design?(rows[id]?.known?percent(rows[id])+' curriculum progress':'no comparable curriculum total recorded'):Math.round(ratio*100)+" percent of today's goal"));b.dataset.world=id;b.style.setProperty('--tone',item[7]);
 const land=document.createElement('span');land.className='land';const pic=document.createElement('img');pic.alt='';pic.src=block?'themes/block/world-'+blockBiomes[id].art+'.webp':item[2];pic.loading='lazy';pic.decoding='async';const emblem=document.createElement('i');emblem.textContent=(block?blockBiomes[id].icon:design?.token)||(star?['✦','🪐','🌟','🚀'][Math.floor(ratio*3)]:['🌱','🌿','🌼','🌻'][Math.floor(ratio*3)]);land.append(pic,emblem);const title=document.createElement('strong');title.textContent=item[0];const growth=document.createElement('span');growth.className='growth';const progress=document.createElement('span');progress.style.width=ratio*100+'%';growth.append(progress);b.append(land,title);if(block){const biome=document.createElement('small');biome.className='block-biome-name';biome.textContent=blockBiomes[id].name;b.append(biome)}
 if(design){const row=document.createElement('span');row.className='place-progress';const v=document.createElement('span');v.className='progress-value';v.textContent=percent(rows[id]);row.append(growth,v);b.append(row)}else b.append(growth);
 const outcomes=activityEvents(id,snap.date);if(outcomes.length){const mark=document.createElement('span');mark.className='earned';mark.textContent=design?'✓':star?'★':'🌟';mark.title='Learning activity recorded today';mark.setAttribute('aria-label',mark.title);b.append(mark)}
 b.onclick=()=>{if(block||selected===id)return launch(id);selected=id;render();hub.querySelector('.start').focus({preventScroll:true});hub.scrollIntoView({block:'start'})};places.append(b)
 }
 }
 frame.addEventListener('load',()=>{
 const doc=frame.contentDocument;if(!doc?.body||!subject||frame.contentWindow.location.href==='about:blank')return;
 if(mode==='classic')return;
 doc.documentElement.dataset.adventure=mode;
 const css=doc.createElement('link');css.rel='stylesheet';css.href=new URL('adventure.css?v=20261229-voyages1',location.href).href;doc.head.append(css);
 if(adventureThemes[mode]){const themed=doc.createElement('link');themed.rel='stylesheet';themed.href=new URL('themes/'+mode+'/theme.css?v='+(mode==='block'?'20261231-blockworld1':'20261229-voyages1'),location.href).href;doc.head.append(themed)}
 if(subject==='math')numberTray(doc);
 const action=route;route=null;
 if(action==='storybook')frame.contentWindow.go?.('storybook');
 else if(action&&!action.startsWith('#/'))doc.querySelector(action)?.click();
 });
 get('mission-mascot').addEventListener('change',()=>{if(!dash.hidden)render()});
 const badge=get('pace-ring').firstElementChild;
 function progress(){
 if(!subject||mode==='classic'||dash.hidden===false)return;
 const snap=pace.snapshot(),level=Math.min(3,Math.floor(3*snap.elapsed/snap.target));
 if(prev===level)return;prev=level;
 if(adventureThemes[mode]){badge.textContent=adventureThemes[mode].token;return}
 badge.textContent=(mode==='star'?['🚀','🌙','⭐','🌟']:['🌱','🌿','🌷','🌻'])[level];
 if(level&&!matchMedia('(prefers-reduced-motion: reduce)').matches)badge.animate([{transform:'scale(.7)'},{transform:'scale(1.2)'},{transform:'none'}],{duration:600})
 }
 setInterval(progress,1500);
 return {set,refresh,prepare(id,target){subject=selected=id;route=target;prev=null;if(mode==='classic')badge.textContent='✦';else if(adventureThemes[mode])badge.textContent=adventureThemes[mode].token;else badge.textContent=mode==='star'?'🚀':'🌱'},home(){subject=null;filter='all';if(pending)set(pending);else render()}}
}
function numberTray(doc){
 let current,expanded=false;
 const inputs=()=>Array.from(doc.querySelectorAll('.mx-input-label input:not(:disabled)'));
 function choose(i){if(current)current.removeAttribute('data-target');current=i;if(i&&expanded)i.setAttribute('data-target','')}
 doc.addEventListener('focusin',e=>{if(inputs().includes(e.target))choose(e.target)});
 function mount(){
 const all=inputs(),old=doc.getElementById('number-tray');
 if(!all.length){old?.remove();return}
 if(!all.includes(current))choose(all[0]);
 if(old)return;
 const tray=doc.createElement('details');tray.id='number-tray';tray.open=expanded;
 tray.innerHTML='<summary>Tap or drag numbers</summary><div></div>';
 tray.ontoggle=()=>{expanded=tray.open;choose(current)};
 for(const char of '1234567890⌫C'){
 const b=doc.createElement('button');b.type='button';b.textContent=char;
 function enter(target){if(!inputs().includes(target))return;choose(target);target.value=char==='C'?'':char==='⌫'?target.value.slice(0,-1):target.value+char;target.dispatchEvent(new doc.defaultView.Event('input',{bubbles:true}))}
 let ghost;
 b.onpointerdown=e=>{b.setPointerCapture(e.pointerId);ghost=doc.createElement('span');ghost.textContent=char;ghost.style.cssText='position:fixed;pointer-events:none;z-index:99999;border-radius:12px;background:#ffdf81;color:#172444;padding:9px 16px;font:bold 21px sans-serif;transform:translate(-50%,-90%)';doc.body.append(ghost);b.onpointermove(e)};
 b.onpointermove=e=>{if(ghost){ghost.style.left=e.clientX+'px';ghost.style.top=e.clientY+'px'}};
 b.onpointerup=e=>{const hit=doc.elementFromPoint(e.clientX,e.clientY);if(hit===b)enter(current);else if(inputs().includes(hit))enter(hit);ghost?.remove()};
 b.onlostpointercapture=()=>ghost?.remove();b.onclick=e=>{if(e.detail===0)enter(current)};
 tray.lastChild.append(b)
 }
 all[all.length-1].closest('label').parentElement.after(tray)
 }
 new doc.defaultView.MutationObserver(mount).observe(doc.body,{childList:true,subtree:true});mount()
}
