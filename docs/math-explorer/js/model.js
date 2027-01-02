/* Persistent progression model. Existing stars/solved/streak are preserved. */
const MATH_KEY='g3_math_explorer_stats_v1';
const MATH_RANKS=[{n:10,name:'PRO 1',pose:'pro',accuracy:80,minAnswers:10},{n:20,name:'PRO 2',pose:'pro2',accuracy:85,minAnswers:20},{n:30,name:'MASTER',pose:'master',accuracy:90,minAnswers:20},{n:50,name:'LEGEND',pose:'legend',accuracy:95,minAnswers:20}];
const MATH_RANK_WINDOW=20,MATH_RANK_RULES=2,MATH_RANK_IDLE=30*60*1000;
const MATH_MIN_ACTIVE=20*60; // guided sessions qualify using active practice, not idle time.
const MATH_DAILY={warmup:5,practice:10,review:5};
function mathDay(now=new Date()){return [now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,'0')).join('-')}
function mathNum(n){return Math.max(0,Math.floor(Number(n)||0))}
function mathObj(v){return v&&typeof v==='object'&&!Array.isArray(v)?v:{}}
// A round is separate from lifetime badges and lesson progress. Keep the whole
// round in one state object, and reset it after 30 minutes without activity.
function mathRank(s){return MATH_RANKS.filter(r=>s.rankSession?.earned?.[r.n]).at(-1)}
function mathRankAccuracy(s){const a=s.rankSession?.recent??s.rankRecent??[];return {count:a.length,correct:a.filter(Boolean).length,percent:a.length?Math.floor(a.filter(Boolean).length*100/a.length):0}}
function mathRankReady(s,r){const a=mathRankAccuracy(s);return (s.rankSession?.points??s.rankProgress)>=r.n&&a.count>=r.minAnswers&&a.correct*100>=r.accuracy*a.count}
function mathRankMirror(s){s.rankProgress=s.rankSession.points;s.rankRecent=s.rankSession.recent;s.streak=s.rankSession.streak}
function mathResetRankSession(s,now=Date.now()){
 s.rankSession={v:1,startedAt:now,lastActivity:0,points:0,streak:0,recent:[],earned:{}};
 mathRankMirror(s);
}
function mathExpireRankSession(s,now=Date.now()){
 const r=s.rankSession;
 if(!r||r.v!==1||!Number.isFinite(r.lastActivity)||r.lastActivity<0||(r.lastActivity>0&&(now-r.lastActivity>=MATH_RANK_IDLE||now<r.lastActivity))){
  mathResetRankSession(s,now);return true;
 }
 return false;
}
function mathTouchRankSession(s,now=Date.now()){
 const expired=mathExpireRankSession(s,now);
 if(!s.rankSession.lastActivity)s.rankSession.startedAt=now;
 s.rankSession.lastActivity=now;return expired;
}
function mathLoad(raw,now=Date.now()){
  const s={...mathObj(raw)};
  for(const k of ['stars','streak','solved','trackedAttempts','trackedCorrect','checkpoints','qualifiedSessions'])s[k]=mathNum(s[k]);
  s.bestStreak=Math.max(s.streak,mathNum(s.bestStreak));
  // Keep actual streak statistics, but the mascot rank is a forgiving points trail.
  s.rankProgress=mathNum(s.rankProgress??Math.max(s.streak,s.bestStreak-2));
  s.bestRankProgress=Math.max(s.rankProgress,mathNum(s.bestRankProgress??s.bestStreak));
  s.topicResults=mathObj(s.topicResults);s.chapterResults=mathObj(s.chapterResults);
  s.daily=mathObj(s.daily);s.sessions=mathObj(s.sessions);s.unlocked=mathObj(s.unlocked);
  // Legacy point-only ranks are grandfathered once. Future high points alone must not unlock a rank on reload.
  if(s.rankRulesVersion!==MATH_RANK_RULES){for(const r of MATH_RANKS)if(s.bestRankProgress>=r.n)s.unlocked[r.n]=true;s.rankRulesVersion=MATH_RANK_RULES;}
  // A legacy lifetime rank has no activity timestamp. Preserve its badges,
  // but never carry its points or streak into a fresh round.
  if(!mathExpireRankSession(s,now)){
   const r=s.rankSession;r.points=mathNum(r.points);r.streak=mathNum(r.streak);
   r.recent=Array.isArray(r.recent)?r.recent.filter(x=>typeof x==='boolean').slice(-MATH_RANK_WINDOW):[];
   r.earned=mathObj(r.earned);
   if(!r.lastActivity&&(r.points||r.streak||r.recent.length||Object.keys(r.earned).length))mathResetRankSession(s,now);
   else mathRankMirror(s);
  }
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
 if(session.mode==='rank'){
  // Challenge familiar skills, not random advanced chapters the child has never learned.
  const known=CHAPTERS.flatMap((_,c)=>mathTopicIds(c).filter(id=>s.topicResults[id]?.attempts||s.topicResults[id]?.mastered).map(id=>[c,id]));
  return known.length?pick(known):[session.chapter,pick(ids.slice(0,Math.min(2,ids.length)))];
 }
 if(session.topic&&ids.includes(session.topic))return [session.chapter,session.topic];
 if(session.mode==='review'){const sorted=ids.slice().sort((a,b)=>mathWeakness(s,a)-mathWeakness(s,b));return [session.chapter,pick(sorted.slice(0,Math.min(3,ids.length)))]}
 if(session.mode==='warmup'){const known=ids.filter(id=>s.topicResults[id]?.mastered);return [session.chapter,pick(known.length?known:ids.slice(0,Math.min(2,ids.length)))]}
 if(session.mode==='mixed')return [session.chapter,pick(ids)];
 const next=ids.find(id=>!s.topicResults[id]?.mastered);
 return [session.chapter,next||pick(ids)];
}
function mathRecord(s,session,chapter,id,ok,day=mathDay(),now=Date.now()){
 mathTouchRankSession(s,now);const round=s.rankSession;
 const t=mathTopic(s,id);t.attempts=mathNum(t.attempts)+1;t.correct=mathNum(t.correct)+Number(ok);
 t.batchAttempts=mathNum(t.batchAttempts)+1;t.batchCorrect=mathNum(t.batchCorrect)+Number(ok);
 s.trackedAttempts++;s.trackedCorrect+=Number(ok);
 session.questions++;session.correct+=Number(ok);
 const d=mathDaily(s,day),k=session.mode==='warmup'?'warmup':session.mode==='review'||session.mode==='rank'?'review':'practice';
 const wasDaily=d[k]>=MATH_DAILY[k];d[k]++;
 const adapt=mathAdaptiveRecord(s,session,id,ok,day);let reward=0,rank=null,mastered=!!adapt.mastered,checkpoint=false;
 if(ok){s.solved++;round.streak++;reward=round.streak>=3?2:1;s.stars+=reward;s.bestStreak=Math.max(round.streak,s.bestStreak);
 round.points++;s.bestRankProgress=Math.max(round.points,mathNum(s.bestRankProgress));}
 else {round.streak=0;round.points=Math.max(0,round.points-2);}
 round.recent.push(!!ok);round.recent=round.recent.slice(-MATH_RANK_WINDOW);
 const nextRank=MATH_RANKS.find(x=>!round.earned[x.n]);
 if(ok&&nextRank&&mathRankReady(s,nextRank)){round.earned[nextRank.n]=true;s.unlocked[nextRank.n]=true;rank=nextRank;}
 mathRankMirror(s);
 if(t.batchAttempts>=10){
  const score=Math.round(t.batchCorrect/t.batchAttempts*100);t.best=Math.max(mathNum(t.best),score);
  t.batchAttempts=0;t.batchCorrect=0;s.checkpoints++;s.stars+=5;checkpoint=true;
 }
 return {reward,rank,mastered,checkpoint,progressed:!!adapt.progressed,easier:!!adapt.easier,dailyDone:!wasDaily&&d[k]>=MATH_DAILY[k],dailyKey:k};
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
 mathAdaptiveCredit(s,session,seconds);
 session.activeSeconds=(Number(session.activeSeconds)||0)+seconds;
 if(session.mode!=='rank'){const c=mathChapter(s,session.chapter);c.activeSeconds=(Number(c.activeSeconds)||0)+seconds;}
 return mathQualify(s,session);
}

/* Skill difficulty is independent of mascot streaks and old answer batches.
   One tier requires sustained independent success across at least two days. */
const MATH_ADAPTIVE_MIN_SECONDS=8*60,MATH_ADAPTIVE_WINDOW=12,MATH_ADAPTIVE_CORRECT=10;
function mathAdaptiveState(s,id){
 const t=mathTopic(s,id),old=t.adaptive;
 if(!old||old.v!==MATH_ADAPTIVE_VERSION||!Number.isInteger(old.tier)||old.tier<0||old.tier>mathTierMax(id)||!Array.isArray(old.recent)){
  t.adaptive={v:MATH_ADAPTIVE_VERSION,tier:0,seconds:0,recent:[],lastChange:'',introducedTier:-1};
 }
 return t.adaptive;
}
function mathAdaptiveCredit(s,session,seconds){
 const c=session?.current;if(!c||session.checked||c.q?.adaptiveVersion!==MATH_ADAPTIVE_VERSION)return;
 const a=mathAdaptiveState(s,c.topic);
 if(c.q.adaptiveTier===a.tier&&Number.isFinite(seconds)&&seconds>0)a.seconds=Math.min(86400,(Number(a.seconds)||0)+seconds);
}
function mathAdaptiveRecord(s,session,id,ok,day){
 const c=session.current,a=mathAdaptiveState(s,id),q=c?.q;
 if(q?.adaptiveVersion!==MATH_ADAPTIVE_VERSION||q.adaptiveTier!==a.tier)return {};
 const independent=!!ok&&!session.hinted;
 a.recent.push({day,ok:independent});a.recent=a.recent.slice(-MATH_ADAPTIVE_WINDOW);
 const last=a.recent.slice(-2);
 // Two consecutive misses or supported attempts: simplify immediately, no loss of earned stars or mastery.
 if(a.tier>0&&last.length===2&&last.every(x=>!x.ok)){
  a.tier--;a.recent=[];a.seconds=0;a.lastChange=day;a.introducedTier=-1;return {easier:true};
 }
 const days={};for(const x of a.recent)if(x.ok)days[x.day]=(days[x.day]||0)+1;
 const mature=Object.values(days).filter(n=>n>=3).length>=2;
 if(a.recent.length<MATH_ADAPTIVE_WINDOW||a.recent.filter(x=>x.ok).length<MATH_ADAPTIVE_CORRECT||!mature||a.seconds<MATH_ADAPTIVE_MIN_SECONDS||a.lastChange===day)return {};
 if(a.tier<mathTierMax(id)){a.tier++;a.recent=[];a.seconds=0;a.lastChange=day;a.introducedTier=-1;return {progressed:true};}
 const t=mathTopic(s,id);if(!t.mastered){t.mastered=true;return {mastered:true}}
 return {};
}
function mathSkillProgress(s,id){
 const t=s.topicResults[id];if(!t)return 0;if(t.mastered)return 100;
 const a=mathAdaptiveState(s,id),days=new Set(a.recent.filter(x=>x.ok).map(x=>x.day));
 const fraction=Math.min(1,a.recent.filter(x=>x.ok).length/MATH_ADAPTIVE_CORRECT,(a.seconds||0)/MATH_ADAPTIVE_MIN_SECONDS,days.size/2);
 return Math.min(99,Math.round((a.tier+fraction)/(mathTierMax(id)+1)*100));
}
