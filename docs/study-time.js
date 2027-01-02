export function localDay(now = new Date()) {
  return [now.getFullYear(),now.getMonth()+1,now.getDate()].map(p=>String(p).padStart(2,"0")).join("-");
}
const timeKey=(id,day)=>"mission-control.study-time."+id+"."+day;
const MATH_KEY="g3_math_explorer_stats_v1";
const EVENT_PREFIX="mission-control.activity.math.";
const nonnegative=v=>Number.isFinite(Number(v))?Math.max(0,Number(v)):0;
function readJSON(storage,key){try{return JSON.parse(storage.getItem(key)||"{}")||{}}catch{return {}}}
function readClock(storage,id,day){try{return nonnegative(storage.getItem(timeKey(id,day)))}catch{return 0}}

// Recover recorded, not guessed, seconds. An old session can be assigned to a
// date only if its saved answer records identify exactly one day.
export function recoverMathDays(state,storage){
  const days=new Set(Object.keys(state.daily||{}));
  const datesBySession=new Map();
  try{
    for(let i=0;i<storage.length;i++){
      const key=storage.key(i);
      if(key?.startsWith(EVENT_PREFIX))days.add(key.slice(EVENT_PREFIX.length));
      if(key?.startsWith("mission-control.study-time.math."))days.add(key.slice("mission-control.study-time.math.".length));
    }
  }catch{}
  const sessions=Object.values(state.sessions||{}).filter(s=>s?.id);
  for(const day of days){
    const log=readJSON(storage,EVENT_PREFIX+day);
    for(const s of sessions){
      if(Object.keys(log).some(k=>k.startsWith(s.id+"/"+day+"/"))){
        if(!datesBySession.has(s.id))datesBySession.set(s.id,new Set());
        datesBySession.get(s.id).add(day);
      }
    }
  }
  const recovered={};
  for(const s of sessions){
    const dates=datesBySession.get(s.id);
    if(dates?.size===1){
      const day=[...dates][0];
      recovered[day]=(recovered[day]||0)+nonnegative(s.activeSeconds);
    }
  }
  // The old parent timer and chapter timer measured overlapping intervals.
  // Take their maximum, never add them, so migration cannot double count.
  for(const day of days)recovered[day]=Math.max(nonnegative(recovered[day]),readClock(storage,"math",day));
  return recovered;
}
export function initialiseMathStudy(state,storage){
  if(state.studyTimeVersion!==1){
    const recovered=recoverMathDays(state,storage);
    const days={...recovered};
    for(const [day,seconds] of Object.entries(state.studyDays||{}))days[day]=Math.max(nonnegative(days[day]),nonnegative(seconds));
    state.studyDays=days;state.studyTimeVersion=1;
  }
  state.studyDays??={};
  return state.studyDays;
}
export function studyTime(id,day,storage=localStorage){
  const parent=readClock(storage,id,day);
  if(id==="science")return Math.max(parent,readClock(storage,"science-native",day));
  if(id==="english")return Math.max(parent,nonnegative(readJSON(storage,"wordquest_english_state_v1").days?.[day]?.seconds));
  if(id!=="math")return parent;
  const state=readJSON(storage,MATH_KEY);
  const days=state.studyTimeVersion===1?state.studyDays||{}:recoverMathDays(state,storage);
  return Math.max(parent,nonnegative(days[day]));
}
export function timeLabel(seconds){
  const s=Math.floor(nonnegative(seconds));
  if(!s)return "";
  const m=Math.floor(s/60),r=s%60;
  return m?m+" min"+(r?" "+r+" sec":""):s+" sec";
}
// Split active intervals at midnight and at the inactivity limit. No arbitrary
// five-second cap: delayed callbacks still credit the actual active interval.
export function activeSlices(start,end,lastAction,visible,idle=90000){
  if(!visible||!lastAction||end<=start)return [];
  let from=Math.max(start,lastAction),to=Math.min(end,lastAction+idle);
  const out=[];
  while(to>from){
    const day=localDay(new Date(from));
    const midnight=new Date(from);midnight.setHours(24,0,0,0);
    const stop=Math.min(to,midnight.getTime());
    out.push({day,seconds:(stop-from)/1000});from=stop;
  }
  return out;
}
// Only built-in Surah identifiers are stored/synced, never audio or personal text.
export const RECITATION_SURAHS=Object.freeze({1:"Al-Fatihah",108:"Al-Kawthar",109:"Al-Kafirun",110:"An-Nasr",111:"Al-Masad (Al-Lahab)",112:"Al-Ikhlas",113:"Al-Falaq",114:"An-Nas"});
export function recitationBreakdown(value){
  const result={};
  for(const id of Object.keys(RECITATION_SURAHS)){
    const seconds=nonnegative(value?.[id]);
    if(seconds>0)result[id]=Math.round(seconds*1000)/1000;
  }
  return result;
}
export function recitationSeconds(value){return Object.values(recitationBreakdown(value)).reduce((a,b)=>a+b,0);}
export function readRecitation(day,storage=localStorage){return recitationBreakdown(readJSON(storage,timeKey("recitation",day)));}
// Recitation intervals are measured by the media player, not by screen taps.
export function creditRecitationSlices(storage,slices,surah){
  for(const {day,seconds} of slices){
    if(!/^\d{4}-\d{2}-\d{2}$/.test(day)||!Number.isFinite(seconds)||seconds<=0)continue;
    const base=Math.max(readClock(storage,"islamic",day),nonnegative(readJSON(storage,"mission-control.pace.v1.day."+day).seconds?.islamic),nonnegative(readJSON(storage,"noorquest.v2").dailyStudy?.days?.[day]?.seconds),nonnegative(readJSON(storage,"noorquest.v2").time?.[day]));
    try{
      storage.setItem(timeKey("islamic",day),String(base+seconds));
      if(Object.hasOwn(RECITATION_SURAHS,String(surah))){
        const key=timeKey("recitation",day),logged=readJSON(storage,key);
        logged[surah]=nonnegative(logged[surah])+seconds;
        storage.setItem(key,JSON.stringify(recitationBreakdown(logged)));
      }
    }catch{}
  }
}
export function bindStudyTime(frame){
  let subject,ready=false,paused=false,lastTick=Date.now(),lastAction=0,visible=document.visibilityState==="visible",recitation=false,nativeScience=false,docRef=null,winRef=null;
  function tick(){
    const now=Date.now(),slices=activeSlices(lastTick,now,lastAction,visible&&!paused&&ready&&!!subject&&subject!=="math"&&subject!=="english"&&!recitation&&!nativeScience,subject==="science"?240000:90000);
    lastTick=now;
    for(const {day,seconds} of slices){
      try{localStorage.setItem(timeKey(subject,day),String(readClock(localStorage,subject,day)+seconds))}catch{}
    }
  }
  function interacted(){tick();if(!paused)lastAction=Date.now();}
  const onRoute=()=>{tick();try{recitation=subject==="islamic"&&/^#\/surah\/\d+(?:\/|$)/.test(winRef.location.hash)&&!!winRef.missionRecitationClock;}catch{recitation=false}lastAction=Date.now();};
  const events=["pointerdown","keydown","wheel","touchstart","input","click"];
  function detach(){if(docRef)for(const e of events)docRef.removeEventListener(e,interacted,true);try{winRef?.removeEventListener("hashchange",onRoute)}catch{}docRef=null;winRef=null;recitation=false;nativeScience=false;}
  frame.addEventListener("load",()=>{
    tick();detach();if(!subject)return;
    try{
      const w=frame.contentWindow,doc=frame.contentDocument;if(!doc?.body||w.location.href==='about:blank')return;
      w.missionSetStudyPaused?.(paused);w.missionStudyPaused=paused;
      if(subject==="math"||subject==="english")return;
      nativeScience=subject==="science"&&w.missionScienceNativeClock===true;
      ready=true;lastTick=lastAction=Date.now();
      docRef=doc;winRef=w;onRoute();w.addEventListener("hashchange",onRoute);
      for(const event of events)doc.addEventListener(event,interacted,{passive:true,capture:true});
    }catch{}
  });
  function flushMath(){if(subject==="math"||subject==="english"||subject==="science"){try{frame.contentWindow?.missionFlushStudyTime?.()}catch{}}}
  window.addEventListener("pagehide",()=>{tick();flushMath()});
  document.addEventListener("visibilitychange",()=>{tick();visible=document.visibilityState==="visible";lastTick=Date.now();if(visible&&ready&&!paused)lastAction=lastTick});
  setInterval(tick,1000);
  return {flush(){tick();flushMath();},creditRecitation(slices,surah){if(subject!=="islamic"||!ready||!recitation||paused||!visible)return false;creditRecitationSlices(localStorage,slices,surah);return true;},show(id){tick();flushMath();detach();subject=id;ready=false;paused=false;lastAction=0;lastTick=Date.now()},pause(value){tick();const next=!!value;try{const w=frame.contentWindow;if(next)w.missionPauseRecitation?.();w.missionSetStudyPaused?.(next);w.missionStudyPaused=next}catch{}paused=next;lastTick=Date.now();lastAction=!paused&&ready&&visible?lastTick:0}};
}
