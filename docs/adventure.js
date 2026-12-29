import {activityEvents} from './progress-view.js?v=20261229-recovery1';
const paths={
 math:['Maths','Number patterns, puzzles and problem solving','wonderlab/img/measure.webp','All chapters','[data-nav="chapters"]','Play games','[data-nav="play"]','#b18fff'],
 science:['Science','Investigate, experiment and predict','wonderlab/img/discovery.webp','Science worlds','[data-nav="worlds"]','Play games','[data-nav="play"]','#50d4ed'],
 english:['English','Read stories and discover new words','islamic-studies/img/menu/glossary.webp','Storybook','storybook','Word games','[data-view="play"]','#ff9084'],
 urdu:['Urdu','Read poems and practise tricky words','urdu/img/ch1.webp','Poems','#nav-poem','Learn words','#nav-learn','#8be294'],
 islamic:['Islamic Studies','Study, listen and explore','islamic-studies/img/menu/surahs.webp','Daily mission','#/mission','Surahs','#/surahs','#ffd268'],
 pakistan:['Pakistan Studies','Explore places, people and history','islamic-studies/img/menu/city.webp','Chapters','#/chapters','Picture quiz','#/picturequiz','#67c7aa']
};
const get=id=>document.getElementById(id);
export function adventures(frame,pace,theme,launch){
 let mode='classic',pending,selected,route,subject,prev,filter='all';
 const dash=get('dashboard'),root=document.documentElement;
 const hub=document.createElement('div');hub.id='experience';dash.prepend(hub);hub.hidden=true;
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
 if(!dash.hidden&&mode===next&&!hub.hidden){render();return}
 if(dash.hidden){pending=next;return}
 mode=next;pending=null;root.dataset.adventure=mode;hub.hidden=mode==='classic';dash.classList.toggle('alt',!hub.hidden);
 theme.experience(mode);tool.hidden=hub.hidden;tool.textContent=mode==='star'?'Logbook':'Sketch';
 if(!hub.hidden)render()
 }
 function render(){
 if(mode==='classic')return;
 const snap=pace.snapshot(),star=mode==='star',picks=Array.from(get('pace-picks').children,b=>b.id.slice(10)),last=localStorage.getItem('mission.preview.last');
 if(!Object.hasOwn(paths,selected))selected=Object.hasOwn(paths,last)?last:picks[0]||'math';
 const ids=Object.keys(paths),s=paths[selected],art=get('dashboard-mascot').getAttribute('src');
 const pct=Math.min(100,100*snap.total/snap.goal);
 hub.innerHTML=`<section class="scene"><div class="brief"><small>${star?'STAR EXPLORER':'GROW CLUB'}</small><h1>${s[0]}</h1><p>${s[1]}</p><div class="actions"><button class="start">${last===selected?'Continue':'Open subject'} →</button><button>${s[3]}</button><button>${s[5]}</button></div></div><button class="guide" aria-label="Talk to your mascot"><img alt="" style="animation-iteration-count:1" src="${art}"></button><div class="trail" role="progressbar" aria-label="Today's study time journey" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${Math.round(pct)}"><div style="width:${pct}%"></div><b style="left:${Math.min(97,Math.max(3,pct))}%">${star?'🚀':'🐝'}</b></div></section>
 <div class="pickline"><h2>${star?'Pick a planet':'Choose a garden'}</h2><button id="filter">${filter==='all'?'Today’s picks':'All subjects'}</button></div>
 <div class="places"></div>`;
 const actions=hub.querySelectorAll('.actions button');[undefined,s[4],s[6]].forEach((r,i)=>actions[i].onclick=()=>launch(selected,r));
 hub.querySelector('.guide').onclick=()=>{get('mascot-tap').click();if(!matchMedia('(prefers-reduced-motion: reduce)').matches)hub.querySelector('.guide img').animate([{transform:'rotate(-10deg)'},{transform:'translateY(-12px) rotate(8deg)'},{transform:'none'}],{duration:440})};
 get('filter').onclick=()=>{filter=filter==='all'?'today':'all';if(filter==='today'&&!picks.includes(selected))selected=picks[0];render()};
 for(const id of filter==='all'?ids:picks){
 const item=paths[id],b=document.createElement('button'),ratio=Math.min(1,snap.bySubject[id]/(snap.settings.times[id]*60));
 b.setAttribute('aria-pressed',selected===id);b.setAttribute('aria-label',item[0]+', '+Math.round(ratio*100)+' percent of today’s goal');b.dataset.world=id;b.style.setProperty('--tone',item[7]);
 b.innerHTML=`<span class="land"><img alt="" src="${item[2]}"><i>${star?['✧','✦','⭐','🌟'][Math.floor(ratio*3)]:['🌱','🌿','🌷','🌻'][Math.floor(ratio*3)]}</i></span><strong>${item[0]}</strong><span class="growth"><span style="width:${ratio*100}%"></span></span>`;
 const outcomes=activityEvents(id,snap.date);if(outcomes.length){const mark=document.createElement('span');mark.className='earned';mark.textContent=star?'★':'🌼';mark.title='Learning activity recorded today';mark.setAttribute('aria-label',mark.title);b.append(mark)}
 b.onclick=()=>{if(selected===id)return launch(id);selected=id;render();hub.querySelector('.start').focus({preventScroll:true});hub.scrollIntoView({block:'start'})};
 hub.querySelector('.places').append(b)
 }
 }
 frame.addEventListener('load',()=>{
 const doc=frame.contentDocument;if(!doc?.body||!subject||frame.contentWindow.location.href==='about:blank')return;
 if(mode==='classic')return;
 doc.documentElement.dataset.adventure=mode;
 const css=doc.createElement('link');css.rel='stylesheet';css.href=new URL('adventure.css?v=1',location.href).href;doc.head.append(css);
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
 badge.textContent=(mode==='star'?['🚀','🌙','⭐','🌟']:['🌱','🌿','🌷','🌻'])[level];
 if(level&&!matchMedia('(prefers-reduced-motion: reduce)').matches)badge.animate([{transform:'scale(.7)'},{transform:'scale(1.2)'},{transform:'none'}],{duration:600})
 }
 setInterval(progress,1500);
 return {set,prepare(id,target){subject=selected=id;route=target;prev=null;if(mode==='classic')badge.textContent='✦';else badge.textContent=mode==='star'?'🚀':'🌱'},home(){subject=null;filter='all';if(pending)set(pending);else render()}}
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
