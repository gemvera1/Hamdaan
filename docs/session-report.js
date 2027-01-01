import {mergeUrduRows,urduSessionDelta,urduSessionTopics} from "./urdu-report.js?v=20270101-urdu-report2";
// Completed-session reporting uses the existing active-time and activity ledgers.
// This module has no recipient, account identifier, or external endpoint.
const number=v=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):0;
export const SESSION_KEY="mission-report-completed-sessions-v1";
const allowed=new Set(["islamic","urdu","math","pakistan","science","english"]);
export function createSession(subject,report,now=Date.now(),id=crypto.randomUUID()){
 return {id,subject:subject.id,startedAt:now,baseline:report};
}
export function completeSession(session,report,eventsForDay,surahNames,now=Date.now()){
 if(!session||!allowed.has(session.subject)||now<session.startedAt)return null;
 const id=session.subject,days=report.history||{},before=session.baseline.history||{};
 let seconds=0,count=0,urduTotal={};const topics=new Set();
 for(const [day,subjects] of Object.entries(days)){
  const row=subjects[id];if(!row)continue;const old=before[day]?.[id]||{};
  seconds+=Math.max(0,number(row.seconds)-number(old.seconds));
  const events=(eventsForDay(day)||[]).filter(e=>Number(e.at)>=session.startedAt&&Number(e.at)<=now);
  const delta=id==="urdu"?urduSessionDelta(old.urdu,row.urdu):{};
  if(id==="urdu")urduTotal=mergeUrduRows(urduTotal,delta);
  count+=Math.max(Math.max(0,number(row.count)-number(old.count)),events.length,number(delta.actions),number(delta.right)+number(delta.wrong),delta.done?1:0);
  for(const e of events)if(e.topic)topics.add(id==="urdu"?"Urdu vocabulary practice":String(e.topic).replace(/[\r\n\t]/g," ").slice(0,100));
  if(id==="islamic")for(const [surah,duration] of Object.entries(row.recitation||{})){
   if(number(duration)>number(old.recitation?.[surah])&&surahNames[surah])topics.add("Qur’an recitation: "+surahNames[surah]);
  }
 }
 if(id==="urdu"){
  for(const topic of urduSessionTopics(urduTotal))topics.add(topic);
 }
 if(id==="math"){
  const metrics=r=>[r.metrics?.math?.primary,...(r.metrics?.math?.details||[])];
  const delta=label=>Math.max(0,number(metrics(report).find(m=>m?.label===label)?.value)-number(metrics(session.baseline).find(m=>m?.label===label)?.value));
  count=Math.max(count,delta("Answers tracked"),delta("Correct answers"));
  if(count&&!topics.size)topics.add("Mathematics practice");
 }
 // Don't email for accidental brief visits without a recorded activity.
 if(seconds<15&&!count)return null;
 return {id:session.id,subject:id,startedAt:session.startedAt,endedAt:now,seconds:Math.min(86400,seconds),count:Math.min(10000,count),topics:[...topics].filter(Boolean).slice(0,12)};
}
export function readCompletedSessions(storage,now=Date.now()){
 try{
  const rows=JSON.parse(storage.getItem(SESSION_KEY)||"[]");
  return Array.isArray(rows)?rows.filter(s=>s&&allowed.has(s.subject)&&typeof s.id==="string"&&Number.isFinite(s.endedAt)&&s.endedAt>=now-30*86400000).slice(-25):[];
 }catch{return []}
}
export function saveCompletedSession(storage,session){
 if(!session)return;
 const rows=readCompletedSessions(storage);if(rows.some(s=>s.id===session.id))return;
 storage.setItem(SESSION_KEY,JSON.stringify([...rows,session].slice(-25)));
}
