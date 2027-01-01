import {readUrduHistory} from "./urdu-report.js?v=20270101-urdu-report2";
import {localDay,studyTime,timeLabel,readRecitation,recitationSeconds,RECITATION_SURAHS} from "./study-time.js?v=20261231-recitation-results1";
const progressKeys={islamic:"noorquest.v2",urdu:"wordgarden_urdu_v11",math:"g3_math_explorer_stats_v1",science:"wonderlab_g3_science_state_v1",pakistan:"pak-explorer.v2",english:"wordquest_english_state_v1"};
const n=x=>Math.max(0,Math.floor(Number(x)||0));
const values=x=>Object.values(x||{});
const count=(x,fn=Boolean)=>values(x).filter(fn).length;
const sum=(x,fn=n)=>values(x).reduce((a,b)=>a+fn(b),0);
function read(key,storage=localStorage){try{return JSON.parse(storage.getItem(key)||"{}")||{}}catch{return {}}}
const storedProgress=(id,storage=localStorage)=>read(progressKeys[id],storage);
const metric=(label,value,total)=>({label,value:n(value),total:total>0?total:undefined});
const SUBJECT={
 islamic:{icon:"📖",color:"#c7984d",wash:"#d9b77a",tag:"Islamic Studies"},
 urdu:{icon:"🌱",color:"#32a56d",wash:"#79d894",tag:"Urdu"},
 math:{icon:"✚",color:"#8a78e1",wash:"#b3a7f4",tag:"Math Explorer"},
 pakistan:{icon:"🇵🇰",color:"#47a7ba",wash:"#83cfda",tag:"Pakistan Adventure"},
 science:{icon:"🔬",color:"#e69b53",wash:"#fbc68d",tag:"Science"},
 english:{icon:"📚",color:"#2588a4",wash:"#8ed7e4",tag:"English"}
};
const stageKeys=["learn","poe","explore","sort","words","tasks","practice","quiz"];
export function subjectMetrics(id,state=storedProgress(id),storage=localStorage){
 if(id==="islamic"){
  const lessons=values(state.prog),steps=["learn","quiz","fill","recall","star"];
  const complete=lessons.filter(x=>steps.every(k=>x?.[k])).length,started=lessons.filter(x=>steps.some(k=>x?.[k])).length;
  return {primary:metric("Lessons completed",complete,23),details:[metric("Daily missions",count(state.dailyStudy?.days,d=>d?.finished)),metric("Chapter challenges passed",count(state.stars,x=>n(x)>=2),7),metric("XP",state.xp),metric("Stars",sum(state.stars))]};
 }
 if(id==="urdu"){
  const profile=state.profiles?.son||{},words=Array.isArray(profile.words)?profile.words:[];
  const recall=words.filter(w=>n(w.stage)>0||n(w.streak)>0).length,bloom=words.filter(w=>n(w.stage)>=3).length;
  return {primary:metric("Words recalled",recall,words.length),details:[metric("Full Bloom",bloom,words.length),metric("Points",profile.points),metric("Streak",profile.streak)]};
 }
 if(id==="math")return {primary:metric("Correct answers",state.solved),details:[metric("Stars earned",state.stars),metric("Skills mastered",count(state.topicResults,x=>x?.mastered),40),metric("Chapters completed",count(state.chapterResults,x=>x?.complete),13),metric("Best correct streak",Math.max(n(state.bestStreak),n(state.streak))),metric("Practice sessions",state.qualifiedSessions),metric("Answers tracked",state.trackedAttempts),metric("Tracked correct",state.trackedCorrect)]};
 if(id==="english"){
  const m=state.mastery||{}, ev=m.evidence||{};
  const sessions=sum(state.units,u=>count(u?.course,x=>x?.done))+count(m.phases,x=>x?.done)+count(m.checkpoints,x=>x?.done);
  return {primary:metric("Sessions completed",sessions,180),details:[metric("SLOs practised",count(ev,x=>x?.practised),167),metric("SLOs independent",count(ev,x=>x?.independentAt>0),167),metric("SLOs retained",count(ev,x=>x?.retainedAt>0),167),metric("XP",state.xp)]};
 }
 if(id==="pakistan"){
  const old=read("pk_ss_completed",storage),legacy=Array.isArray(old)?old:Array.isArray(old.completedChapters)?old.completedChapters:[];
  const chapters=new Set([...legacy.map(String),...Object.keys(state.stars||{}).filter(k=>n(state.stars[k])>0)]);
  const activities=sum(state.stages,st=>["learn","quiz","fill","recall","challenge"].filter(k=>st?.[k]).length);
  return {primary:metric("Chapters with stars",chapters.size,20),details:[metric("Activities completed",activities,100),metric("Stars",sum(state.stars)),metric("XP",state.xp),metric("Best answer streak",state.bestAnswerStreak)]};
 }
 const activities=sum(state.stageDone,st=>stageKeys.filter(k=>st?.[k]).length),allDone=count(state.stageDone,st=>stageKeys.every(k=>st?.[k]));
 const mastered=new Set([...(Array.isArray(state.completedChapters)?state.completedChapters:[]),...Object.keys(state.stars||{}).filter(k=>n(state.stars[k])>=2)]);
 return {primary:metric("Activities completed",activities,120),details:[metric("Full chapters finished",allDone,15),metric("Chapter challenges passed",mastered.size,15),metric("Stars",sum(state.stars),45),metric("Best answer streak",state.scienceBest),metric("XP",state.xp)]};
}

// Identifiers for built-in curriculum achievements only. Never include Urdu
// word text, custom words or any free-text learner input in cloud coverage.
const coverageId=id=>typeof id==="string"&&/^[A-Za-z0-9_.:/-]{1,96}$/.test(id)&&!["__proto__","prototype","constructor"].includes(id);
function subjectCoverage(id,state,storage){
 const out={},done=(obj,pred)=>Object.keys(obj||{}).filter(k=>pred(obj[k])),join=(a,b)=>a+"/"+b;
 const put=(label,keys)=>{out[label]=[...new Set(keys.map(String).filter(coverageId))].slice(0,800)};
 const steps=(group,allowed)=>Object.entries(group||{}).flatMap(([k,v])=>allowed.filter(x=>v?.[x]).map(x=>join(k,x)));
 if(id==="islamic"){
  put("Lessons completed",done(state.prog,v=>["learn","quiz","fill","recall","star"].every(k=>v?.[k])));
  put("Daily missions",done(state.dailyStudy?.days,v=>v?.finished));
  put("Chapter challenges passed",done(state.stars,v=>n(v)>=2));
 }else if(id==="urdu"){
  const words=(Array.isArray(state.profiles?.son?.words)?state.profiles.son.words:[]).filter(w=>/^l\d+-w\d+$/.test(String(w.id)));
  put("Words recalled",words.filter(w=>n(w.stage)>0||n(w.streak)>0).map(w=>w.id));
  put("Full Bloom",words.filter(w=>n(w.stage)>=3).map(w=>w.id));
 }else if(id==="math"){
  put("Skills mastered",done(state.topicResults,v=>v?.mastered));
  put("Chapters completed",done(state.chapterResults,v=>v?.complete));
 }else if(id==="english"){
  const m=state.mastery||{},ev=m.evidence||{};
  put("Sessions completed",[...Object.entries(state.units||{}).flatMap(([k,v])=>done(v?.course,s=>s?.done).map(x=>"course/"+join(k,x))),...done(m.phases,v=>v?.done).map(x=>"phase/"+x),...done(m.checkpoints,v=>v?.done).map(x=>"checkpoint/"+x)]);
  put("SLOs practised",done(ev,v=>v?.practised));put("SLOs independent",done(ev,v=>n(v?.independentAt)>0));put("SLOs retained",done(ev,v=>n(v?.retainedAt)>0));
 }else if(id==="pakistan"){
  const old=read("pk_ss_completed",storage),legacy=Array.isArray(old)?old:Array.isArray(old.completedChapters)?old.completedChapters:[];
  put("Chapters with stars",[...legacy.map(String),...done(state.stars,v=>n(v)>0)]);
  put("Activities completed",steps(state.stages,["learn","quiz","fill","recall","challenge"]));
 }else if(id==="science"){
  put("Activities completed",steps(state.stageDone,stageKeys));
  put("Full chapters finished",done(state.stageDone,v=>stageKeys.every(k=>v?.[k])));
  put("Chapter challenges passed",[...(Array.isArray(state.completedChapters)?state.completedChapters.map(String):[]),...done(state.stars,v=>n(v)>=2)]);
 }
 return out;
}

function displayMetric(m){return m.total?m.value+" / "+m.total:String(m.value)}
function dateLabel(day,opts={weekday:"long",day:"numeric",month:"long"}){return new Date(day+"T12:00:00").toLocaleDateString("en-GB",opts)}
function elapsed(id,day,storage=localStorage){
 const stored=studyTime(id,day,storage);
 const state=storedProgress(id,storage);
 const other=id==="islamic"?Math.max(n(state.time?.[day]),n(state.dailyStudy?.days?.[day]?.seconds)):id==="pakistan"?n(state.days?.[day]?.minutes)*60:0;
 const pace=n(read("mission-control.pace.v1.day."+day,storage).seconds?.[id]);
 return Math.max(stored,other,pace);
}
const time=seconds=>timeLabel(seconds)||"0 min";
export function activityEvents(id,day,storage=localStorage){return values(read("mission-control.activity."+id+"."+day,storage)).filter(e=>e&&typeof e==="object"&&typeof e.result==="string").sort((a,b)=>(Number(b.at)||0)-(Number(a.at)||0))}
export function subjectProgressText(subject){const m=subjectMetrics(subject.id).primary;return displayMetric(m)+" "+m.label.toLowerCase()+" · "+time(elapsed(subject.id,localDay()))+" today";}
export function recordMathLearning(next){
 try{
  const before=storedProgress("math"),correct=Math.max(0,n(next?.solved)-n(before.solved)),stars=Math.max(0,n(next?.stars)-n(before.stars));
  if(!correct&&!stars)return;
  const key="mission-control.activity.math."+localDay(),events=read(key),old=events["math-daily-total"]||{};
  const c=n(old.correct)+correct,s=n(old.stars)+stars;
  events["math-daily-total"]={topic:"Math practice",result:c+" correct answers · "+s+" stars earned",correct:c,stars:s,at:Date.now()};
  localStorage.setItem(key,JSON.stringify(events));
 }catch{}
}
const element=(tag,cls,txt)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(txt!==undefined)e.textContent=txt;return e};
const pct=m=>m.total?Math.max(0,Math.min(100,m.value/m.total*100)):0;
function progressBar(m,color){
 const div=element("div","dash-progress");div.setAttribute("role","progressbar");div.setAttribute("aria-label",m.label);div.setAttribute("aria-valuemin","0");div.setAttribute("aria-valuemax",String(m.total));div.setAttribute("aria-valuenow",String(Math.min(m.value,m.total)));
 const i=element("i");i.style.width=pct(m)+"%";i.style.background=color;div.append(i);return div;
}
function renderCard(subject,day){
 const link=document.querySelector('.dash-worlds [data-subject="'+subject.id+'"]');if(!link)return;
 const data=subjectMetrics(subject.id),theme=SUBJECT[subject.id];
 link.style.setProperty("--subject-color",theme.color);link.style.setProperty("--subject-wash",theme.wash);
 const heading=element("div","dash-card-heading"),icon=element("span","dash-subject-icon",theme.icon),name=element("strong",null,subject.name),arr=element("span","dash-card-arrow","↗");
 heading.append(icon,name,arr);
 const primary=element("div","dash-primary-result");primary.append(element("strong",null,displayMetric(data.primary)),element("span",null,data.primary.label));
 if(data.primary.total)primary.append(progressBar(data.primary,theme.color));
 const details=element("div","dash-card-details");
 for(const m of data.details){const x=element("div","dash-small-metric");x.append(element("b",null,displayMetric(m)),element("span",null,m.label));details.append(x)}
 if(subject.id==="islamic"){const rec=readRecitation(day);const x=element("div","dash-small-metric");x.append(element("b",null,time(recitationSeconds(rec))),element("span",null,"Qur’an recitation"));details.append(x);}
 const footer=element("div","dash-card-foot");footer.append(element("span",null,"◷ "+time(elapsed(subject.id,day))+" on "+dateLabel(day,{day:"numeric",month:"short"})),element("span","dash-open","Open subject →"));
 link.replaceChildren(heading,primary,details,footer);
}
function overviewMetric(icon,value,label,sub){const card=element("div","dash-stat");card.append(element("span","dash-stat-icon",icon),element("strong",null,value),element("span","dash-stat-label",label),element("small",null,sub));return card}
function daySequence(day){const base=new Date(day+"T12:00:00");return Array.from({length:7},(_,i)=>{let d=new Date(base);d.setDate(d.getDate()-6+i);return localDay(d)})}
export function progressSection(subject,day){
 const theme=SUBJECT[subject.id],model=subjectMetrics(subject.id),events=activityEvents(subject.id,day);
 const row=element("details","dash-activity-group");row.style.setProperty("--subject-color",theme.color);
 const summary=element("summary","dash-activity-heading");
 summary.append(element("span","dash-activity-name",theme.icon+" "+subject.name),element("span","dash-activity-summary",displayMetric(model.primary)+" "+model.primary.label.toLowerCase()),element("span","dash-activity-time",time(elapsed(subject.id,day))),element("span","dash-event-count",events.length+" records"));
 row.append(summary);
 const content=element("div","dash-event-list");
 if(subject.id==="islamic"){
  const rec=readRecitation(day),seconds=recitationSeconds(rec);
  const section=element("details","dash-activity-group"),head=element("summary","dash-activity-heading");
  head.append(element("strong",null,"Qur’an recitation"),element("span",null,seconds?time(seconds):"No separate time recorded"));section.append(head);
  const list=element("div","dash-event-list");
  for(const [id,s] of Object.entries(rec)){const item=element("div","dash-event");item.append(element("strong",null,RECITATION_SURAHS[id]),element("span",null,time(s)));list.append(item)}
  list.append(element("p","muted","Listening time is included in Islamic Studies total. Earlier listening without a separate record is not estimated."));
  section.append(list);content.append(section);
 }
 if(!events.length)content.append(element("p","muted","No other dated results recorded for this subject on this day."));
 for(const event of events){const item=element("div","dash-event");const col=element("div");col.append(element("strong",null,String(event.topic||"Learning activity")),element("span",null,event.result));const when=Number(event.at)>0?new Date(event.at).toLocaleTimeString("en-GB",{hour:"2-digit",minute:"2-digit"}):"";item.append(col,element("time",null,when));content.append(item)}
 row.append(content);if(events.length)row.open=true;return row;
}
export function renderMissionDashboard(subjects,day){
 const get=id=>document.getElementById(id);const total=subjects.reduce((a,s)=>a+elapsed(s.id,day),0);
 const events=subjects.reduce((a,s)=>a+activityEvents(s.id,day).length,0);
 const active=subjects.filter(s=>elapsed(s.id,day)>0||activityEvents(s.id,day).length>0).length;
 const ds=daySequence(day),history=ds.map(d=>subjects.reduce((a,s)=>a+elapsed(s.id,d),0)),weekly=history.reduce((a,b)=>a+b,0);
 get("dashboard-date").textContent=dateLabel(localDay());
 get("dashboard-mascot").src=({red:"islamic-studies/img/mascot/happy.webp",green:"urdu/img/happy.webp",sunflower:"sunflower/happy.webp"})[get("mission-mascot").value]||"urdu/img/happy.webp";
 const dateName=dateLabel(day,{day:"numeric",month:"short"});
 get("overview-metrics").replaceChildren(
  overviewMetric("◷",time(total),"Study time",dateName),
  overviewMetric("✦",active+"/"+subjects.length,"Subjects active",dateName),
  overviewMetric("✓",String(events),"Recorded outcomes",dateName),
  overviewMetric("▥",time(weekly),"7-day study time","Ending "+dateName)
 );
 subjects.forEach(s=>renderCard(s,day));
 const chart=element("div","dash-week-chart"),max=Math.max(60,...history);
 ds.forEach((d,i)=>{const col=element("div","dash-chart-col"+(d===day?" selected":"")),track=element("div","dash-chart-track"),fill=element("div","dash-chart-fill");fill.style.height=(history[i]?Math.max(3,history[i]/max*100):0)+"%";track.append(fill);col.title=dateLabel(d)+": "+time(history[i]);col.setAttribute("aria-label",col.title);col.append(element("span","dash-chart-value",time(history[i])),track,element("span","dash-chart-day",dateLabel(d,{weekday:"short"})),element("small",null,dateLabel(d,{day:"numeric",month:"short"})));chart.append(col)});
 get("weekly-chart").replaceChildren(chart);
 const breakdown=element("div","dash-breakdown");
 for(const s of subjects){const t=elapsed(s.id,day),theme=SUBJECT[s.id],row=element("div","dash-breakdown-row"),heading=element("div","dash-breakdown-heading");heading.append(element("span",null,theme.icon+" "+s.name),element("strong",null,time(t)));row.append(heading,progressBar({label:s.name+" share of study time",value:t,total:total||1},theme.color));breakdown.append(row)}
 get("day-breakdown").replaceChildren(breakdown);
 get("report-date-label").textContent=dateLabel(day);
 get("report").replaceChildren(...subjects.map(s=>progressSection(s,day)));
}


// Account reports contain only measurements and short recorded outcomes, not
// user-created pictures, notebook contents, full learning state or passwords.
export function captureProgress(subjects,storage=localStorage){
 const day=localDay(),days=new Set([day]);
 for(let i=0;i<storage.length;i++){
  const key=storage.key(i)||"",m=key.match(/^mission-control\.(?:(?:activity|study-time)\.[^.]+|pace\.v1\.day)\.(\d{4}-\d{2}-\d{2})$/);
  if(m)days.add(m[1]);
 }
 for(const s of subjects){
  const st=storedProgress(s.id,storage);
  for(const source of [st.days,st.studyDays,st.time,st.dailyStudy?.days])for(const d of Object.keys(source||{}))if(/^\d{4}-\d{2}-\d{2}$/.test(d))days.add(d);
 }
 const urduHistory=subjects.some(s=>s.id==="urdu")?readUrduHistory(storedProgress("urdu",storage).profiles?.son):{};
 for(const d of Object.keys(urduHistory))days.add(d);
 const ordered=[...days].filter(d=>d<=day).sort().slice(-365);
 const metrics=Object.fromEntries(subjects.map(s=>[s.id,subjectMetrics(s.id,storedProgress(s.id,storage),storage)]));
 const history={};
 for(const d of ordered){
  const row={};
  for(const s of subjects){
   const recitation=s.id==="islamic"?readRecitation(d,storage):{};
   const seconds=Math.max(n(elapsed(s.id,d,storage)),n(recitationSeconds(recitation))),events=activityEvents(s.id,d,storage);
   const urdu=s.id==="urdu"?urduHistory[d]:undefined;
   const count=Math.max(events.length,urdu?.actions||0);
   if(!seconds&&!count&&!urdu?.done)continue;
   // Urdu's native daily record includes the repeated responses that are not
   // represented by Word Garden's older word-streak event log.
   const recent=ordered.indexOf(d)>=ordered.length-21?events.slice(0,6).map(e=>({topic:s.id==="urdu"?"Urdu vocabulary practice":String(e.topic||"Learning activity").slice(0,100),result:s.id==="urdu"?(/^Recalled correctly/.test(e.result)?"Recalled correctly":"Practised"):String(e.result).slice(0,160),at:n(e.at)})):[];
   row[s.id]={seconds,count,recent,...(urdu?{urdu}:{}),...(Object.keys(recitation).length?{recitation}:{})};
  }
  if(Object.keys(row).length)history[d]=row;
 }
 const coverage=Object.fromEntries(subjects.map(s=>[s.id,subjectCoverage(s.id,storedProgress(s.id,storage),storage)]));
 const report={metrics,history,coverage};
 // Bound document growth without dropping any recorded time or outcome counts.
 // Details beyond this bounded sample are still available on the original device.
 while(new TextEncoder().encode(JSON.stringify(report)).length>85000){
  let found=false;
  outer:for(const d of Object.keys(history))for(const row of Object.values(history[d]))if(row.recent.length){row.recent.pop();found=true;break outer}
  if(!found)break;
 }
 return report;
}
