import {createPace,DEFAULTS,SUBJECTS,fraction,formatTime} from "./pace-clock.js?v=20270101-science-time1";
const LABEL={islamic:"Islamic Studies",urdu:"Urdu",math:"Maths",pakistan:"Pakistan Studies",science:"Science",english:"English"};
const DAYS=["Monday","Tuesday","Wednesday","Thursday","Friday"];
const el=(tag,attrs={},text)=>{const n=document.createElement(tag);for(const [k,v] of Object.entries(attrs))k==="class"?n.className=v:n.setAttribute(k,v);if(text!==undefined)n.textContent=text;return n};
const button=(text,id,fn)=>{const b=el("button",{type:"button",id},text);b.onclick=fn;return b};
export function bindPace(subjects,frame,openSubject,goHome,{parentAllowed=false,onParentChange=()=>{},onPause=()=>{},getAccountToday=null}={}){
 const clock=createPace(localStorage),get=id=>document.getElementById(id),dashboard=get("dashboard"),bar=get("top-bar"),smap=new Map(subjects.map(s=>[s.id,s]));
 const dayIndex=()=>Math.min(4,Math.max(0,new Date().getDay()-1));
 const card=el("section",{id:"pace-today",class:"pace-grid","aria-label":"Your learning adventures"});
 const choices=el("article",{class:"pace-card pace-choices"}),journey=el("article",{class:"pace-card pace-journey"});card.append(choices,journey);
 choices.append(el("h2",{},"Today's picks"),el("p",{},"Choose either one to start."));
 const picks=el("div",{id:"pace-picks"}),swap=el("select",{id:"pace-swap","aria-label":"Swap the second subject"}),swapLabel=el("label",{class:"pace-swap-label"},"Swap second subject");
 swapLabel.append(swap);choices.append(picks);
 const parentButton=button("For parents","pace-parent-open",()=>showParent(true));if(parentAllowed){const parentEntry=el("div",{class:"pace-parent-entry"});parentEntry.append(parentButton);dashboard.append(parentEntry);}
 const journeyTitle=el("h2",{},"Your buddy's journey"),journeyStatus=el("p",{id:"pace-journey-status",role:"status"},"Every little bit of learning counts.");
 const track=el("div",{class:"pace-track",role:"img","aria-label":"Study time journey — not learning mastery"}),rail=el("div",{class:"pace-rail"}),fill=el("div",{class:"pace-fill"}),friend=el("img",{class:"pace-friend",alt:"",src:"urdu/img/happy.webp"}),star=el("span",{class:"pace-star","aria-hidden":"true"},"✦");
 rail.append(fill);track.append(rail,star,friend);
 journey.append(journeyTitle,journeyStatus,track);
 dashboard.querySelector(".dash-hero").after(card);
 const parent=el("section",{class:"pace-card",id:"pace-parent",hidden:"","aria-label":"Parent learning plan"});
 parent.append(el("div",{class:"pace-parent-heading"}),el("p",{class:"pace-small"},"Your study schedule is saved on this browser. Account learning results sync separately above."));
 const settingsRoot=el("div",{class:"pace-parent-grid"}),timings=el("article",{class:"pace-parent-panel"}),summary=el("article",{class:"pace-parent-panel"}),weekPanel=el("article",{class:"pace-parent-panel"});settingsRoot.append(timings,summary,weekPanel);parent.append(settingsRoot);if(parentAllowed)card.after(parent);
 const heading=parent.firstElementChild;heading.append(el("h2",{},"Parent learning plan"),button("Back to adventures","pace-parent-close",()=>showParent(false)));
 timings.append(el("h3",{},"Suggested durations"),el("p",{class:"pace-small"},"Use comfortable windows, not minimums. Increase only when ready."));
 const fields=el("div",{class:"pace-fields"});timings.append(fields);
 function field(label,id,min,max,read,change){const wrap=el("label",{class:"pace-field"},label),input=el("input",{id,type:"number",min,max,step:1,"aria-label":label+" in minutes"});input.value=read();input.onchange=()=>{if(!parentAllowed||parent.hidden)return;const n=Number(input.value);if(input.value!==""&&Number.isFinite(n)){const s=clock.settings();change(s,Math.min(max,Math.max(min,Math.round(n))));clock.configure(s)}updateParent();renderPicks();draw()};wrap.append(input);fields.append(wrap);return {input,read}}
 const fieldRefs=[
  field("Daily time goal","pace-goal",5,180,()=>clock.settings().goal,(s,n)=>s.goal=n),
  field("Movement break suggestion","pace-break-length",3,20,()=>clock.settings().breakMinutes,(s,n)=>s.breakMinutes=n),
  ...SUBJECTS.map(id=>field(LABEL[id],"pace-duration-"+id,5,60,()=>clock.settings().times[id],(s,n)=>s.times[id]=n))
 ];
 const gradual=el("div",{class:"pace-stages"});for(const [label,add] of [["Settle in",0],["Ready for more",5],["Longer sessions",10]])gradual.append(button(label,"pace-stage-"+add,()=>{if(!parentAllowed||parent.hidden)return;const s=clock.settings();s.times=Object.fromEntries(SUBJECTS.map(id=>[id,DEFAULTS[id]+add]));clock.configure(s);updateParent();draw()}));timings.append(gradual,el("p",{class:"pace-small"},"Choose a pace together; return to shorter sessions whenever needed. Breaking or stopping does not lose rewards."));
 summary.append(el("h3",{},"Today's active study time"));const parentTimes=el("div",{id:"pace-exact"}),scope=el("p",{class:"pace-small",id:"pace-time-scope"});summary.append(scope,parentTimes,el("p",{class:"pace-small"},getAccountToday?"Time is from the selected learner’s synced Results records. Study targets are saved on this browser; paused, hidden and idle time is excluded. Offline unrecorded study is not estimated.":"Only active time on this browser counts, excluding breaks, pauses, hidden tabs and extended inactivity. Offline learning is not inferred."));
 weekPanel.append(el("h3",{},"Flexible subject rotation"));const week=el("div",{id:"pace-week"});weekPanel.append(week,swapLabel,el("p",{class:"pace-small"},"All six subjects always remain open. Rotate the second choice; no make-up quota. Read and practise offline as useful."));
 const overview=dashboard.querySelector(".dash-overview"),results=dashboard.querySelector(".dash-results");
 function showParent(open){open=parentAllowed&&open;dashboard.classList.toggle("pace-parent-mode",open);parent.hidden=!open;overview.hidden=!open;results.hidden=!open;card.hidden=open;dashboard.querySelector(".dash-hero").hidden=open;parentButton.hidden=open;onParentChange(open);updateParent();if(open)parent.scrollIntoView({block:"start"});else window.scrollTo({top:0});}
 function renderPicks(){const d=dayIndex(),pair=clock.settings().week[d];picks.replaceChildren(...pair.map(id=>{const b=button(LABEL[id]+"  →","pace-pick-"+id,()=>openSubject(smap.get(id)));b.className="pace-subject";return b}));swap.replaceChildren(...SUBJECTS.filter(id=>id!==pair[0]).map(id=>el("option",{value:id},LABEL[id])));swap.value=pair[1];}
 swap.onchange=()=>{if(!parentAllowed||parent.hidden)return;const s=clock.settings();s.week[dayIndex()][1]=swap.value;clock.configure(s);renderPicks();updateParent()};
 function updateParent(){if(!parentAllowed||parent.hidden)return;const snap=clock.snapshot();for(const {input,read} of fieldRefs)if(input!==document.activeElement)input.value=read();const row=(label,value)=>{const div=el("div",{class:"pace-data-row"});div.append(el("span",{},label),el("strong",{},value));return div};const saved=getAccountToday?.();if(getAccountToday){
  scope.textContent=saved?.ready?saved.name+(saved.selectedBrowser?" · selected browser":" · all recorded browsers"):"Loading selected learner’s results…";
  if(saved?.ready&&saved.hasRecords){
    parentTimes.replaceChildren(row("Total active time",formatTime(saved.total)),row("Daily goal (this browser)",snap.settings.goal+" min"),...SUBJECTS.map(id=>row(LABEL[id],formatTime(saved.bySubject[id])+" · suggested "+snap.settings.times[id]+" min")));
  }else parentTimes.replaceChildren(el("p",{class:"pace-small"},saved?.ready?"No synced study records for this account yet. Select a learner in Parent progress.":"Waiting for synced learner results."));
 }else{
  scope.textContent="This browser only";
  parentTimes.replaceChildren(row("Total active time",formatTime(snap.total)),row("Daily goal",snap.settings.goal+" min"),...SUBJECTS.map(id=>row(LABEL[id],formatTime(snap.bySubject[id])+" · session "+formatTime(snap.sessions[id]?.seconds)+" / "+snap.settings.times[id]+" min")));
 }week.replaceChildren(...snap.settings.week.map((ids,i)=>row(DAYS[i],ids.map(id=>LABEL[id]).join(" + "))),el("p",{class:"pace-small"},"Subjects included: "+new Set(snap.settings.week.flat()).size+" of "+SUBJECTS.length));}
 const toolbar=el("div",{id:"pace-session",class:"pace-session",hidden:"",role:"group","aria-label":"Flexible study clock"});
 const ring=el("div",{class:"pace-ring",id:"pace-ring",role:"img","aria-label":"Time passing, not learning progress"});ring.append(el("span",{"aria-hidden":"true"},"◷"));
 const copy=el("div",{class:"pace-session-text"}),caption=el("strong",{id:"pace-session-caption"},"Time passing");copy.append(caption,el("small",{},"Time, not mastery"));
 let breakStarted=0;
 const setMode=mode=>{clock.setMode(mode);onPause(mode!=="running")};
 const pause=button("Pause","pace-pause",()=>{setMode(clock.snapshot().mode==="running"?"paused":"running");draw()}),breakBtn=button("Take a break","pace-break",()=>{const resting=clock.snapshot().mode==="break";setMode(resting?"running":"break");breakStarted=resting?0:Date.now();draw()}),done=button("Done for now","pace-done",()=>{try{frame.contentWindow?.missionFlushStudyTime?.()}catch{}clock.close(true);goHome()});
 const breakText=el("p",{id:"pace-break-copy",class:"pace-break-copy",hidden:"",role:"status"},"Stretch, drink water, play or rest. Return whenever ready.");
 toolbar.append(ring,copy,pause,breakBtn,done,breakText);bar.append(toolbar);
 function draw(){
  const snap=clock.snapshot(),f=fraction(snap.total,snap.goal),sf=fraction(snap.elapsed,snap.target);
  track.style.setProperty("--pace-fraction",f);ring.style.setProperty("--pace-angle",sf*360+"deg");
  const chosen=get("mission-mascot").value,src=chosen==="sunflower"?"sunflower/happy.webp":chosen==="red"?"islamic-studies/img/mascot/happy.webp":"urdu/img/happy.webp";if(friend.getAttribute("src")!==src)friend.src=src;
  const message=f>=1?"Look how far you've travelled! Keep exploring or rest.":f>=.75?"Your buddy is near the star. Every little step counts!":f>=.35?"Look at you moving along the trail!":f>0?"Your buddy is on the move. Nice effort!":"Ready for a little adventure?";
  if(journeyStatus.textContent!==message)journeyStatus.textContent=message;
  track.classList.toggle("pace-celebrate",f>=1);track.setAttribute("aria-label","Time journey, not mastery. "+message);
  if(snap.id){toolbar.dataset.mode=snap.mode;const label=snap.mode==="break"?"Break time":snap.mode==="paused"?"Paused":sf>=1?"Circle filled — your choice":snap.idle?"Ready when you are":"Time passing";if(caption.textContent!==label)caption.textContent=label;ring.setAttribute("aria-label",label+". Indicates time, not learning progress.");pause.textContent=snap.mode==="running"?"Pause":"Resume";pause.disabled=snap.mode==="break";breakBtn.textContent=snap.mode==="break"?"Ready to return":"Take a break";breakText.hidden=snap.mode!=="break";if(snap.mode==="break"){const rest=(Date.now()-breakStarted)/1000;breakText.textContent=rest>=snap.settings.breakMinutes*60?"Take more time if you like, or return whenever ready.":"Stretch, drink water, play or rest. Return whenever ready.";}}
  updateParent();
 }
 let frameDoc,frameWin,nativeObserver;
 const syncMediaRoute=()=>{try{clock.setMediaMode(clock.snapshot().id==="islamic"&&/^#\/surah\/\d+(?:\/|$)/.test(frameWin.location.hash)&&!!frameWin.missionRecitationClock)}catch{clock.setMediaMode(false)}};const activity=()=>{if(!frameDoc?.getElementById("wbBreak"))clock.interact()};const events=["pointerdown","keydown","touchstart","wheel","input","click"];
 frame.addEventListener("load",()=>{if(frameDoc)for(const e of events)frameDoc.removeEventListener(e,activity,true);frameDoc=null;try{frameWin?.removeEventListener("hashchange",syncMediaRoute)}catch{}frameWin=null;nativeObserver?.disconnect();if(!clock.snapshot().id)return;try{frameDoc=frame.contentDocument;if(!frameDoc?.body||frame.contentWindow.location.href==="about:blank")return;frameWin=frame.contentWindow;clock.loaded(frameWin.missionScienceNativeClock===true);syncMediaRoute();frameWin.addEventListener("hashchange",syncMediaRoute);nativeObserver=new MutationObserver(()=>{if(frameDoc?.getElementById("wbBreak")&&clock.snapshot().mode==="running"){setMode("paused");draw()}});nativeObserver.observe(frameDoc.body,{childList:true,subtree:true});for(const e of events)frameDoc.addEventListener(e,activity,{capture:true,passive:true})}catch{}draw()});
 document.addEventListener("visibilitychange",()=>{clock.setVisible(document.visibilityState==="visible");draw()});
 window.addEventListener("pagehide",()=>clock.setVisible(false));
 window.addEventListener("pageshow",()=>{clock.setVisible(document.visibilityState==="visible");draw()});
 window.addEventListener("storage",()=>{draw()});
 get("mission-mascot").addEventListener("change",draw);
 setInterval(()=>{clock.tick();draw()},1000);
 showParent(false);renderPicks();draw();
 return {open(id){clock.open(id);toolbar.hidden=false;draw()},home(){clock.close();toolbar.hidden=true;showParent(false);renderPicks();draw()},showParent(open=true){showParent(open)},snapshot:()=>clock.snapshot(),creditRecitation:slices=>clock.creditMedia(slices)};
}
