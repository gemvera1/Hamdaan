import {activeSlices,localDay,studyTime} from "./study-time.js?v=20270101-science-time1";
const KEY="mission-control.pace.v1.";
export const DEFAULTS={islamic:15,urdu:20,math:20,pakistan:15,science:15,english:20};
export const SUBJECTS=Object.keys(DEFAULTS);
export const WEEK=[["urdu","math"],["english","science"],["math","pakistan"],["urdu","islamic"],["english","science"]];
const cap=(v,lo,hi,fallback)=>Number.isFinite(Number(v))&&String(v).trim()!==""?Math.max(lo,Math.min(hi,Math.round(Number(v)))):fallback;
export const fraction=(n,target)=>Math.max(0,Math.min(1,(Number(n)||0)/Math.max(1,target)));
export const formatTime=n=>{const s=Math.floor(Math.max(0,n||0));return [Math.floor(s/60),s%60].map(x=>String(x).padStart(2,"0")).join(":")};
export function createPace(storage,now=()=>Date.now()){
 const fallback=new Map(), failed=new Set();
 function read(key,def){if(failed.has(key))return fallback.get(key)??def;try{const raw=storage.getItem(KEY+key);if(raw!=null)return JSON.parse(raw)}catch{}return fallback.get(key)??def}
 function write(key,value){fallback.set(key,value);try{storage.setItem(KEY+key,JSON.stringify(value));failed.delete(key)}catch{failed.add(key)}}
 function settings(){const s=read("settings",{});return {goal:cap(s.goal,5,180,40),breakMinutes:cap(s.breakMinutes,3,20,7),times:Object.fromEntries(SUBJECTS.map(id=>[id,cap(s.times?.[id],5,60,DEFAULTS[id])])),week:WEEK.map((pair,i)=>{const p=s.week?.[i];return Array.isArray(p)&&p.length===2&&SUBJECTS.includes(p[0])&&SUBJECTS.includes(p[1])&&p[0]!==p[1]?p:pair.slice()})}}
 function configure(next){write("settings",next)}
 function day(date=localDay(new Date(now()))){const d=read("day."+date,{});return {seconds:Object.fromEntries(SUBJECTS.map(id=>[id,Math.max(0,Number(d.seconds?.[id])||0)])),sessions:d.sessions&&typeof d.sessions==="object"?d.sessions:{}}}
 function reportedDay(date){const d=day(date);d.seconds.science=Math.max(d.seconds.science,studyTime("science",date,storage));return d}
 function total(date){return Object.values(reportedDay(date).seconds).reduce((a,b)=>a+b,0)}
 let id=null,started=false,mode="paused",last=now(),lastAction=0,visible=true,ready=false,mediaMode=false,nativeScience=false,nativeBase=null;
 function credit(slices){for(const slice of slices){if(!Number.isFinite(slice.seconds)||slice.seconds<=0)continue;const d=day(slice.day),session=d.sessions[id]||{seconds:0,finished:false};session.seconds=(Number(session.seconds)||0)+slice.seconds;d.sessions[id]=session;d.seconds[id]+=slice.seconds;write("day."+slice.day,d)}}
 function tick(){const t=now();if(id&&started&&ready&&mode==="running"&&!mediaMode&&!nativeScience)credit(activeSlices(last,t,lastAction,visible,id==="science"?240000:90000));last=t}
 function setMediaMode(value){tick();mediaMode=!!value;last=now();lastAction=last}
 function creditMedia(slices){if(id==="islamic"&&started&&ready&&mode==="running"&&mediaMode&&visible){credit(slices);lastAction=now();}}

 function open(subject){tick();nativeScience=false;nativeBase=null;id=subject;started=true;mode="running";ready=false;mediaMode=false;last=now();lastAction=0;const date=localDay(new Date(last)),d=day(date);if(!d.sessions[id]||d.sessions[id].finished){d.sessions[id]={seconds:0,finished:false};write("day."+date,d)}}
 function loaded(native=false){tick();ready=true;last=now();if(mode==="running")lastAction=last;
  nativeScience=id==="science"&&native;
  if(nativeScience){const date=localDay(new Date(last)),d=day(date);nativeBase={date,total:Math.max(d.seconds.science,studyTime("science",date,storage)),session:Number(d.sessions.science?.seconds)||0};}
 }
 function nativeSession(date){if(!nativeScience||!nativeBase)return null;const d=reportedDay(date);return date===nativeBase.date?nativeBase.session+Math.max(0,d.seconds.science-nativeBase.total):studyTime("science",date,storage)}

 function interact(){tick();if(id&&ready&&mode==="running"&&visible)lastAction=now()}
 function setMode(m){tick();mode=m;last=now();lastAction=mode==="running"&&ready&&visible?last:0}
 function setVisible(v){tick();visible=v;last=now();lastAction=id==="science"&&visible&&ready&&mode==="running"?last:0}
 function close(finished=false){tick();if(id&&(finished||nativeScience)){const date=localDay(new Date(now())),d=day(date);if(nativeScience){d.sessions.science??={seconds:0,finished:false};d.sessions.science.seconds=nativeSession(date);d.seconds.science=Math.max(d.seconds.science,studyTime("science",date,storage));}if(finished&&d.sessions[id])d.sessions[id].finished=true;write("day."+date,d)}id=null;started=false;ready=false;mediaMode=false;nativeScience=false;nativeBase=null;mode="paused";lastAction=0}
 function snapshot(){const date=localDay(new Date(now())),d=reportedDay(date),s=settings();return {date,id,mode,ready,idle:mode==="running"&&(!lastAction||now()-lastAction>=(id==="science"?240000:90000)),elapsed:nativeScience?nativeSession(date):id?Number(d.sessions[id]?.seconds)||0:0,total:total(date),goal:s.goal*60,target:id?s.times[id]*60:0,bySubject:d.seconds,sessions:d.sessions,settings:s}}
 return {settings,configure,day,total,open,loaded,interact,setMode,setVisible,close,tick,snapshot,setMediaMode,creditMedia}
}
