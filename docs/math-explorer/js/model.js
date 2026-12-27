/* Persistent progression model. Existing stars/solved/streak are preserved. */
const MATH_KEY='g3_math_explorer_stats_v1';
const MATH_RANKS=[{n:10,name:'PRO 1',pose:'pro'},{n:20,name:'PRO 2',pose:'pro2'},{n:30,name:'MASTER',pose:'master'},{n:50,name:'LEGEND',pose:'legend'}];
const MATH_MIN_ACTIVE=20*60; // guided sessions qualify using active practice, not idle time.
const MATH_DAILY={warmup:5,practice:10,review:5};
function mathDay(now=new Date()){return [now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('-')}
function mathNum(n){return Math.max(0,Math.floor(Number(n)||0))}
function mathObj(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}
function mathRank(n){return MATH_RANKS.filter(r=>n>=r.n).at(-1)}
function mathLoad(raw){
  const s={...mathObj(raw)};
  for(const k of ['stars','streak','solved','trackedAttempts','trackedCorrect','checkpoints','qualifiedSessions'])s[k]=mathNum(s[k]);
  s.bestStreak=Math.max(s.streak,mathNum(s.bestStreak));
  s.topicResults=mathObj(s.topicResults);s.chapterResults=mathObj(s.chapterResults);
  s.daily=mathObj(s.daily);s.sessions=mathObj(s.sessions);s.unlocked=mathObj(s.unlocked);
  for(const r of MATH_RANKS)if(s.bestStreak>=r.n)s.unlocked[r.n]=true;
  return s;
}
function mathTopic(s,id){return s.topicResults[id]??={attempts:0,correct:0,batchAttempts:0,batchCorrect:0,best:0,mastered:false}}
function mathChapter(s,i){return s.chapterResults[i]??={activeSeconds:0,qualifiedSessions:0,complete:false}}
function mathTopicIds(i){return Object.keys(CHAPTERS[i][2])}
function mathMastered(s,i){return mathTopicIds(i).filter(id=>s.topicResults[id]?.mastered).length}
function mathAllMastered(s,i){return mathMastered(s,i)===mathTopicIds(i).length}
function mathNextChapter(s){const i=CHAPTERS.findIndex((_,i)=>!s.chapterResults[i]?.complete);return i<0?0:i}
function mathDaily(s,day=mathDay()){
 const d=s.daily[day]??={warmup:0,practice:0,review:0,chapter:mathNextChapter(s)};
 for(const k of Object.keys(MATH_DAILY))d[k]=mathNum(d[k]);
 if(!Number.isInteger(d.chapter)||!CHAPTERS[d.chapter])d.chapter=mathNextChapter(s);
 return d;
}
function mathSessionKey(chapter,mode,topic=''){return [chapter,mode,topic].join(':')}
function mathNewSession(chapter,mode,topic=''){
 return {key:mathSessionKey(chapter,mode,topic),id:globalThis.crypto?.randomUUID?.()||String(Date.now())+'-'+Math.random().toString(36).slice(2),chapter,mode,topic,activeSeconds:0,qualified:false,questions:0,correct:0,current:null,checked:false};
}
function mathWeakness(s,id){const t=s.topicResults[id];return !t?.attempts?-.1:t.correct/t.attempts}
function mathQuestionTopic(s,session){
 const ids=mathTopicIds(session.chapter);
 if(session.mode==='rank'){const c=rand(0,CHAPTERS.length-1);return [c,pick(mathTopicIds(c))]}
 if(session.topic&&ids.includes(session.topic))return [session.chapter,session.topic];
 if(session.mode==='review'){const sorted=ids.slice().sort((a,b)=>mathWeakness(s,a)-mathWeakness(s,b));return [session.chapter,pick(sorted.slice(0,Math.min(3,ids.length)))]}
 if(session.mode==='warmup'){const known=ids.filter(id=>s.topicResults[id]?.mastered);return [session.chapter,pick(known.length?known:ids.slice(0,Math.min(2,ids.length)))]}
 if(session.mode==='mixed')return [session.chapter,pick(ids)];
 const next=ids.find(id=>!s.topicResults[id]?.mastered);
 return [session.chapter,next||pick(ids)];
}
function mathRecord(s,session,chapter,id,ok,day=mathDay()){
 const t=mathTopic(s,id);t.attempts=mathNum(t.attempts)+1;t.correct=mathNum(t.correct)+Number(ok);
 t.batchAttempts=mathNum(t.batchAttempts)+1;t.batchCorrect=mathNum(t.batchCorrect)+Number(ok);
 s.trackedAttempts++;s.trackedCorrect+=Number(ok);
 session.questions++;session.correct+=Number(ok);
 const d=mathDaily(s,day),k=session.mode==='warmup'?'warmup':session.mode==='review'||session.mode==='rank'?'review':'practice';
 const wasDaily=d[k]>=MATH_DAILY[k];d[k]++;
 let reward=0,rank=null,mastered=false,checkpoint=false;
 if(ok){s.solved++;s.streak++;reward=s.streak>=3?2:1;s.stars+=reward;s.bestStreak=Math.max(s.streak,s.bestStreak);
 const r=MATH_RANKS.find(x=>s.streak===x.n);if(r&&!s.unlocked[r.n]){s.unlocked[r.n]=true;rank=r}}
 else s.streak=0;
 if(t.batchAttempts>=10){
  const score=Math.round(t.batchCorrect/t.batchAttempts*100);t.best=Math.max(mathNum(t.best),score);
  if(score>=80&&!t.mastered){t.mastered=true;mastered=true}
  t.batchAttempts=0;t.batchCorrect=0;s.checkpoints++;s.stars+=5;checkpoint=true;
 }
 return {reward,rank,mastered,checkpoint,dailyDone:!wasDaily&&d[k]>=MATH_DAILY[k],dailyKey:k};
}
function mathQualify(s,session){
 if(session.mode==='rank')return false;
 if(session.activeSeconds<MATH_MIN_ACTIVE)return false;
 const c=mathChapter(s,session.chapter);
 if(!session.qualified){session.qualified=true;c.qualifiedSessions=mathNum(c.qualifiedSessions)+1;s.qualifiedSessions++;}
 if(mathAllMastered(s,session.chapter)&&!c.complete){c.complete=true;return true}return false;
}
function mathTime(s,session,seconds){
 if(!session||seconds<=0)return false;
 session.activeSeconds=(Number(session.activeSeconds)||0)+seconds;
 if(session.mode!=='rank'){const c=mathChapter(s,session.chapter);c.activeSeconds=(Number(c.activeSeconds)||0)+seconds;}
 return mathQualify(s,session);
}
