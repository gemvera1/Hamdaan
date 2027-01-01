// Numeric-only reporting from Word Garden's saved learner history.
// No Urdu text, custom words, or private readings leave the browser.
const num=v=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):0;
export function urduDateKey(value){
 if(typeof value!=="string")return null;
 if(/^\d{4}-\d{2}-\d{2}$/.test(value))return Number.isNaN(Date.parse(value+"T12:00:00"))?null:value;
 if(!/^(Sun|Mon|Tue|Wed|Thu|Fri|Sat) [A-Za-z]{3} \d{1,2} \d{4}$/.test(value))return null;
 const d=new Date(value);return Number.isNaN(d.getTime())?null:[d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,"0")).join("-");
}
export function mergeUrduRows(a={},b={},sameBrowser=false){
 a=a||{};b=b||{};const out={};
 for(const field of ["actions","words","right","wrong","reading","steps"])out[field]=sameBrowser?Math.max(num(a[field]),num(b[field])):num(a[field])+num(b[field]);
 out.done=!!(a.done||b.done);return out;
}
export function readUrduHistory(profile={}){
 profile=profile||{};const dates={};
 for(const [key,h] of Object.entries(profile.history||{})){
  const day=urduDateKey(key);if(!day||!h||typeof h!=="object")continue;
  const words=Array.isArray(h.seen)?h.seen.length:num(h.words),right=num(h.right),wrong=num(h.wrong),done=h.done===true||urduDateKey(profile.lessonDone)===day;
  // A legacy day provides a conservative count, never its weighted story steps.
  const row={words,right,wrong,actions:Math.max(num(h.recordedActions),words,right+wrong,done||num(h.steps)>0?1:0),reading:num(h.readingCompleted),steps:num(h.steps),done};
  dates[day]=mergeUrduRows(dates[day],row,true);
 }
 const d=profile.daily,day=urduDateKey(d?.date);
 if(day){
  const done=urduDateKey(profile.lessonDone)===day;
  const row={steps:num(d.steps),reading:d.story?1:0,done,actions:done||num(d.steps)>0?1:0};
  dates[day]=mergeUrduRows(dates[day],row,true);
 }
 const completed=urduDateKey(profile.lessonDone);
 if(completed)dates[completed]=mergeUrduRows(dates[completed],{done:true,actions:1},true);
 return dates;
}
export function urduSessionDelta(before={},after={}){
 const data={};for(const key of ["actions","words","right","wrong","reading","steps"])data[key]=Math.max(0,num(after[key])-num(before[key]));
 data.done=after.done===true&&before.done!==true;return data;
}
export function urduSessionTopics(d){
 const parts=[];
 if(d.done)parts.push("Daily Urdu lesson completed");
 if(d.words)parts.push(d.words+" additional distinct words practised today");
 if(d.right||d.wrong)parts.push(d.right+" correct and "+d.wrong+" incorrect recorded answers");
 if(d.reading)parts.push("Urdu reading completed ("+d.reading+")");
 if(d.steps)parts.push(d.steps+" daily lesson progress steps");
 if(d.actions&&!parts.length)parts.push("Urdu vocabulary and word practice");
 return parts;
}
