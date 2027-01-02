import {mountLearnerChallenge,mountParentChallenge} from "./robux-challenge.js?v=20270102-focus4";
import {mergeUrduRows} from "./urdu-report.js?v=20270101-urdu-report2";
import {readCompletedSessions,saveCompletedSession} from "./session-report.js?v=20270102-session-report3";
import {makeProgressCharts} from "./progress-charts.js?v=20261229-charts1";
import {captureProgress} from "./progress-view.js?v=20270101-science-time1";
import {localDay,timeLabel,recitationBreakdown,recitationSeconds,RECITATION_SURAHS} from "./study-time.js?v=20270102-session-report3";
const el=(tag,cls,text)=>{const x=document.createElement(tag);if(cls)x.className=cls;if(text!==undefined)x.textContent=text;return x};
const num=v=>Number.isFinite(Number(v))?Math.max(0,Math.floor(Number(v))):0;
const format=v=>timeLabel(num(v))||"0 min";
const validDay=d=>typeof d==="string"&&/^\d{4}-\d{2}-\d{2}$/.test(d)&&!Number.isNaN(Date.parse(d+"T12:00:00"));

const COUNTER_LABELS=["Correct answers","Stars earned","Practice sessions","Answers tracked","Tracked correct"];
const COUNTER_KEY="mission-report-math-counters-v2";
function trackCounters(native,previous,storage,rebase=false){
 const m=native.metrics?.math;if(!m)return {};
 let saved={};try{saved=JSON.parse(storage.getItem(COUNTER_KEY)||"{}")||{}}catch{}
 const output={},oldMath=previous?.metrics?.math;
 for(const item of [m.primary,...m.details]){
  if(!COUNTER_LABELS.includes(item.label))continue;
  const now=num(item.value),old=[oldMath?.primary,...(oldMath?.details||[])].find(x=>x?.label===item.label),c=saved[item.label];
  let earned=c?num(c.earned):0;
  if(c&&!rebase)earned+=Math.max(0,now-num(c.last));
  const baseline=Math.max(c?num(c.baseline):now,num(old?.value),rebase?Math.max(0,now-earned):0);
  output[item.label]={baseline,earned,last:now};
 }
 try{storage.setItem(COUNTER_KEY,JSON.stringify(output))}catch{return {}}
 return Object.fromEntries(Object.entries(output).map(([k,v])=>[k,{baseline:v.baseline,earned:v.earned}]));
}

const colors={math:"#8468dd",science:"#ed9654",english:"#3792b9",urdu:"#40b979",islamic:"#c99b43",pakistan:"#33a6a8"};
const icons={math:"➗",science:"🔬",english:"📚",urdu:"🌱",islamic:"🌙",pakistan:"🗺️"};
function safeReport(raw){try{const r=typeof raw==="string"?JSON.parse(raw):raw;return r&&typeof r.metrics==="object"&&typeof r.history==="object"?r:null}catch{return null}}
function legacyReport(data){
 // The original Word Garden document is a packed JSON string. Preserve and
 // display its known measurements without guessing results for other subjects.
 try{
  const s=JSON.parse(data?.data||"{}").son;if(!s||!Array.isArray(s.words))return null;
  const words=s.words.map(w=>w.full||w);
  return {metrics:{urdu:{primary:{label:"Words recalled",value:words.filter(w=>num(w.stage)>0||num(w.streak)>0).length},details:[{label:"Full Bloom",value:words.filter(w=>num(w.stage)>=3).length},{label:"Points",value:num(s.points)},{label:"Streak",value:num(s.streak)}]}},history:{}};
 }catch{return null}
}
export function decodeDevices(data){
 const devices=Object.create(null);
 for(const [id,d] of Object.entries(data?.missionReports||{})){
  if(!/^[a-zA-Z0-9_-]{1,128}$/.test(id)||["__proto__","constructor","prototype","earlier"].includes(id))continue;
  const report=safeReport(d?.payload);if(report)devices[id]={report,updatedAt:num(d.updatedAt)};
 }
 // Older cloud data remains visible; it isn't treated as a separate device's
 // newly earned work, and has no invented dated records.
 const legacy=legacyReport(data);if(legacy)devices.earlier={report:legacy,updatedAt:num(data.at),legacy:true};
 return devices;
}
export function combined(devices,choice="all"){
 const entries=choice==="all"?Object.values(devices):devices[choice]?[devices[choice]]:[];
 const metrics=Object.create(null),history=Object.create(null);
 for(const {report} of entries){
  for(const [id,model] of Object.entries(report.metrics||{})){
   if(!Object.hasOwn(colors,id)||!model?.primary||typeof model.primary.label!=="string")continue;
   const m=metrics[id]||={primary:{label:model.primary.label,value:0},details:[]};
   for(const [i,metric] of [model.primary,...(Array.isArray(model.details)?model.details:[])].entries()){
    if(!metric||typeof metric.label!=="string")continue;
    let target=i===0?m.primary:m.details.find(d=>d.label===metric.label);
    if(!target){target={label:metric.label,value:0};m.details.push(target)}
    target.value=Math.max(target.value,num(metric.value));
    if(num(metric.total)>0)target.total=Math.max(target.total||0,num(metric.total));
   }
  }
  for(const [day,items] of Object.entries(report.history||{})){
   if(!validDay(day)||!items||typeof items!=="object")continue;
   const row=history[day]||=Object.create(null);
   for(const [id,item] of Object.entries(items)){
    if(!item||!Object.hasOwn(colors,id))continue;
    const out=row[id]||={seconds:0,count:0,recent:[]};
    out.seconds+=num(item.seconds);out.count+=num(item.count);
    if(id==="urdu"&&item.urdu&&typeof item.urdu==="object")out.urdu=mergeUrduRows(out.urdu,item.urdu);
    if(id==="islamic"){
      const rec=recitationBreakdown(item.recitation);
      if(Object.keys(rec).length){out.recitation??={};for(const [surah,seconds] of Object.entries(rec))out.recitation[surah]=(out.recitation[surah]||0)+seconds;}
    }
    out.recent.push(...(Array.isArray(item.recent)?item.recent:[]).filter(e=>e&&typeof e.result==="string").map(e=>({topic:id==="urdu"?"Urdu vocabulary practice":String(e.topic||"Learning activity"),result:id==="urdu"?(/^Recalled correctly/.test(e.result)?"Recalled correctly":"Practised"):e.result,at:num(e.at)})));
    out.recent.sort((a,b)=>b.at-a.at);out.recent=out.recent.slice(0,18);
   }
  }
 }

 // Curriculum completion is a union of stable built-in item identifiers, not
 // the maximum or sum of unrelated device totals. Old reports without item
 // IDs remain as a conservative lower bound until their device updates.
 const coverage=Object.create(null);
 for(const {report} of entries)for(const [id,labels] of Object.entries(report.coverage||{})){
  if(!Object.hasOwn(colors,id)||!metrics[id]||!labels||typeof labels!=="object")continue;
  const known=[metrics[id].primary,...metrics[id].details].map(m=>m.label);
  for(const [label,ids] of Object.entries(labels)){
   if(!known.includes(label)||!Array.isArray(ids))continue;
   const bySubject=coverage[id]||=Object.create(null),set=new Set(bySubject[label]||[]);
   for(const key of ids.slice(0,800))if(typeof key==="string"&&/^[A-Za-z0-9_.:/-]{1,96}$/.test(key)&&!["__proto__","prototype","constructor"].includes(key)&&(id!=="urdu"||/^l\d+-w\d+$/.test(key)))set.add(key);
   bySubject[label]=[...set].slice(0,800);
  }
 }
 for(const [id,labels] of Object.entries(coverage)){
  for(const m of [metrics[id].primary,...metrics[id].details])if(labels[m.label]){
   m.value=Math.max(m.value,labels[m.label].length);
   if(m.total&&m.value>m.total)m.total=m.value;
  }
 }
 // Each device contributes only its post-upgrade increments. A historical
 // baseline without attempt IDs is a lower bound, not counted once per device.
 const math=metrics.math;
 if(math){
  for(const m of [math.primary,...math.details]){
   if(!COUNTER_LABELS.includes(m.label))continue;
   let baseline=0,earned=0,updated=0;
   for(const {report} of entries){
    const model=report.metrics?.math,old=[model?.primary,...(Array.isArray(model?.details)?model.details:[])].find(x=>x?.label===m.label);
    const c=report.counterV2?.[m.label];
    if(c&&Number.isFinite(c.baseline)&&Number.isFinite(c.earned)){
     updated++;baseline=Math.max(baseline,num(c.baseline));earned+=num(c.earned);
    }else baseline=Math.max(baseline,num(old?.value));
   }
   if(updated&&choice==="all"&&entries.length>1)m.value=Math.max(m.value,baseline+earned);
  }
 }
 return {metrics,history,coverage};
}
// Keep explicitly recovered history separate from the active lesson state.
const RECOVERED_KEY="mission-report-legacy-summary-v1";
export function mergeBrowserReports(current,previous){
 if(!previous)return current;
 const merged=combined({current:{report:current},previous:{report:previous}});
 // Both reports are from the same browser. An earlier partial import may have
 // copied the same date, so overlapping totals use the larger known value.
 for(const [day,items] of Object.entries(merged.history))for(const [id,item] of Object.entries(items)){
  const now=current.history?.[day]?.[id],old=previous.history?.[day]?.[id];
  if(now&&old){
   item.seconds=Math.max(num(now.seconds),num(old.seconds));item.count=Math.max(num(now.count),num(old.count));
   if(id==="urdu"&&(now.urdu||old.urdu))item.urdu=mergeUrduRows(now.urdu,old.urdu,true);
   if(id==="islamic"){
    const first=recitationBreakdown(now.recitation),second=recitationBreakdown(old.recitation),both={};
    for(const surah of new Set([...Object.keys(first),...Object.keys(second)]))both[surah]=Math.max(first[surah]||0,second[surah]||0);
    if(Object.keys(both).length){item.recitation=both;item.seconds=Math.max(item.seconds,num(recitationSeconds(both)));}
   }
  }
  const seen=new Set();item.recent=item.recent.filter(e=>{const key=JSON.stringify([e.at,e.topic,e.result]);if(seen.has(key))return false;seen.add(key);return true}).slice(0,6);
 }
 for(const day of Object.keys(merged.history).sort().slice(0,-365))delete merged.history[day];
 while(new TextEncoder().encode(JSON.stringify(merged)).length>85000){let found=false;outer:for(const d of Object.keys(merged.history).sort())for(const row of Object.values(merged.history[d]))if(row.recent.length){row.recent.pop();found=true;break outer}if(!found)break}
 return merged;
}
export function captureAccountProgress(subjects,storage=localStorage){
 const current=captureProgress(subjects,storage);let recovered=null;
 try{recovered=safeReport(storage.getItem(RECOVERED_KEY))}catch{}
 const merged=mergeBrowserReports(current,recovered);merged.counterV2=trackCounters(current,recovered,storage);return merged;
}
export function recoverPreviousBrowserReport(subjects){
 const archived=window.missionLegacyReportStorage?.();if(!archived)return {ok:false,reason:"Earlier records are not available for this account on this browser."};
 let report;try{report=captureProgress(subjects,archived)}catch{return {ok:false,reason:"Earlier browser records could not be read safely. Existing work is unchanged."}}
 if(!Object.keys(report.history).length&&!Object.values(report.metrics).some(m=>num(m.primary?.value)||m.details?.some(d=>num(d.value))))return {ok:false,reason:"No recorded learning outcomes or time were found in the earlier browser records."};
 let before;try{before=localStorage.getItem(RECOVERED_KEY);localStorage.setItem(RECOVERED_KEY,JSON.stringify(report));if(!window.missionClaimLegacy?.()){if(before==null)localStorage.removeItem(RECOVERED_KEY);else localStorage.setItem(RECOVERED_KEY,before);return {ok:false,reason:"Could not safely associate the records with this account."}}}catch{return {ok:false,reason:"Browser storage is unavailable; existing work has not been reset."}}
 let copied=0;try{copied=window.missionImportLegacy?.()||0}catch{}
 // A recovered historical state is not newly earned work.
 try{trackCounters(captureProgress(subjects),report,localStorage,true)}catch{}
 return {ok:true,copied,days:Object.keys(report.history).length};
}
export function createProgressSync(user,subjects,api,db){
 const key="mission-report-device";
 let deviceId=localStorage.getItem(key);
 if(!deviceId){deviceId=crypto.randomUUID().replaceAll("-","");localStorage.setItem(key,deviceId)}
 let remote={},status="Connecting to your account…",sent="",inFlight=null,closed=false;
 // The opt-in is set in the private progress record by the parent. This is
 // account-scoped storage; it also allows offline recording after opt-in.
 const optInKey="mission-parent-session-email-opt-in-v1";
 function sessionReportingEnabled(){try{return localStorage.getItem(optInKey)==="true"}catch{return false}}
 function recordCompletedSession(session){
  if(closed||!sessionReportingEnabled()||!session)return;
  try{saveCompletedSession(localStorage,session);void flush()}catch{}
 }
 const listeners=new Set();
 const notify=()=>listeners.forEach(f=>f());
 const ref=api.doc(db,"progress",user.uid);
 function devices(){
  return {...decodeDevices(remote),[deviceId]:{report:captureAccountProgress(subjects),updatedAt:Date.now(),local:true}};
 }
 async function flush(force=false){
  if(closed)return;
  if(inFlight){await inFlight;return flush(force)}
  let payload;
  try{const report=captureAccountProgress(subjects);if(sessionReportingEnabled())report.completedSessions=readCompletedSessions(localStorage);payload=JSON.stringify(report)}catch{status="Browser storage could not be read.";notify();return}
  if(!force&&payload===sent)return;
  status="Saving progress…";notify();
  inFlight=Promise.resolve().then(async()=>{
  try{
   await api.setDoc(ref,{missionIdentity:{email:user.email||"",name:user.displayName||"",updatedAt:api.serverTimestamp()},missionReports:{[deviceId]:{payload,updatedAt:Date.now()}}},{merge:true});
   sent=payload;status="Progress synced to your account.";
  }catch{status="Not synced yet. Your work is saved on this browser; retry when connected."}
  finally{inFlight=null;notify()}
  });
  return inFlight;
 }
 const unsub=api.onSnapshot(ref,{includeMetadataChanges:true},snap=>{
  if(!snap.metadata?.fromCache){
   remote=snap.data()||{};
   const enabled=remote.parentSessionEmailEnabled===true,wasEnabled=sessionReportingEnabled();
   try{if(enabled)localStorage.setItem(optInKey,"true");else localStorage.removeItem(optInKey)}catch{}
   if(enabled!==wasEnabled)void flush();
  }
  notify();
 },()=>{status="Account connection unavailable. Showing saved browser progress.";notify()});
 const timer=setInterval(()=>{if(!document.hidden)void flush()},30000);
 const visibility=()=>{if(document.hidden)void flush();else if(!inFlight)void flush()};
 document.addEventListener("visibilitychange",visibility);
 const reconnect=()=>void flush(true);window.addEventListener("online",reconnect);
 const pagehide=()=>void flush();window.addEventListener("pagehide",pagehide);
 void flush(true); // A sign-in creates a record even before the first answer.
 return {deviceId,devices,challengeAccount:()=>remote,sessionReportingEnabled,recordCompletedSession,get status(){return status},flush,subscribe(f){listeners.add(f);return()=>listeners.delete(f)},close(){closed=true;clearInterval(timer);unsub();document.removeEventListener("visibilitychange",visibility);window.removeEventListener?.("online",reconnect);window.removeEventListener?.("pagehide",pagehide)}};
}

function dateName(day,opts={weekday:"short",day:"numeric",month:"short"}){return new Date(day+"T12:00:00").toLocaleDateString("en-GB",opts)}
function sevenDays(day){const d=new Date(day+"T12:00:00");return Array.from({length:7},(_,i)=>{let x=new Date(d);x.setDate(d.getDate()-6+i);return localDay(x)})}
const figure=(label,value,sub)=>{const x=el("div","apr-figure");x.append(el("small","",label),el("strong","",value));if(sub)x.append(el("span","",sub));return x};
const statText=m=>m?m.value+(m.total?" / "+m.total:""):"—";
const sumDay=(report,d,field)=>Object.values(report.history[d]||{}).reduce((a,b)=>a+num(b[field]),0);
const makeButton=(label,handler,cls)=>{const b=el("button",cls,label);b.type="button";b.onclick=handler;return b};
export function mountAccountProgress({subjects,user,admin,sync,api,db,onLearn,onParent,onMyProgress}){
 const dash=document.getElementById("dashboard"),tabs=el("nav","apr-tabs");tabs.setAttribute("aria-label","Dashboard views");
 const panel=el("section","apr-panel");panel.id="account-progress";panel.hidden=true;
 const buttons={learn:makeButton("← Back to learning",onLearn),mine:makeButton("My progress",onMyProgress)};buttons.learn.hidden=true;
 if(admin)buttons.parent=makeButton("Parent · all learners",onParent);
 tabs.append(...Object.values(buttons));dash.prepend(tabs);tabs.after(panel);
 const learnerChallenge=mountLearnerChallenge({dashboard:dash,user,admin,sync,api,db,readReport:()=>combined(ownDevices())});
 const parentChallenge=admin?mountParentChallenge({api,db}):null;
 let view="learn",day=localDay(),choice="all",selected=user.uid,records={},unsub,loaded=false,query="";
 let adminError="",rendering=false,currentToday=null,selectionMade=false;
 // Prefer the unique learner explicitly enabled for parent session reports.
 // The parent can select any account, and the choice is never overridden.
 function selectReportingLearner(){if(selectionMade)return;const enabled=Object.entries(records).filter(([id,d])=>id!==user.uid&&d?.parentSessionEmailEnabled===true);if(enabled.length===1){selected=enabled[0][0];choice="all";selectionMade=true;}}
 const header=el("div","apr-heading"),content=el("div","apr-content"),list=el("div","apr-learners"),search=el("input","apr-search"),listStatus=el("p","apr-muted");
 search.placeholder="Find a learner by email or name";search.type="search";search.setAttribute("aria-label","Search learners");
 search.oninput=()=>{query=search.value.toLowerCase();renderList()};
 const identity=el("span","apr-identity"),note=el("p","apr-note"),syncNote=el("span","apr-sync");syncNote.setAttribute("role","status");
 const title=el("h1","","My progress"),titleWrap=el("div");titleWrap.append(title,identity);
 const refresh=makeButton("Refresh",async()=>{void sync?.flush(true);if(view==="parent"&&admin&&typeof api?.getDocs==="function"){try{const snap=await api.getDocs(api.collection(db,"progress"));records=Object.fromEntries(snap.docs.map(d=>[d.id,d.data()]));loaded=true;adminError="";selectReportingLearner()}catch{adminError="Could not refresh other accounts; showing the last saved results."}}render()});
 const tools=el("div","apr-tools");const plan=makeButton("Study plan & theme",()=>document.getElementById("pace-parent")?.scrollIntoView({block:"start",behavior:"smooth"}));plan.hidden=true;tools.append(syncNote,refresh,plan);header.append(titleWrap,tools);
 const adminBlock=el("section","apr-admin"),searchLabel=el("label","","Search learners");searchLabel.append(search);adminBlock.append(el("h2","","Learner accounts"),searchLabel,listStatus,list);adminBlock.hidden=true;
 const filter=el("div","apr-filters"),dateWrap=el("label","","View day"),date=el("input");date.type="date";date.max=day;date.value=day;date.onchange=()=>{if(validDay(date.value)){day=date.value;render()}};dateWrap.append(date);
 const deviceWrap=el("label","","Devices"),device=el("select");device.onchange=()=>{choice=device.value;render()};deviceWrap.append(device);filter.append(dateWrap,deviceWrap);
 const migrate=el("div","apr-import");migrate.hidden=true;let canImport=window.missionLegacyAvailable?.()===true;
 if(canImport){
  const feedback=el("p","apr-muted");feedback.setAttribute("role","status");
  migrate.hidden=false;migrate.append(el("p","","Previous unassigned learning records from this browser are available. Recover their progress only if they belong to this account. Current lesson records will not be overwritten, and guest records are not included."),makeButton("Recover my previous browser progress",async()=>{
   if(!window.confirm("Recover the previous unassigned learning records on this browser into "+(user.email||"this account")+"? Only continue if these are your records, not another learner's or shared guest records."))return;
   const result=recoverPreviousBrowserReport(subjects);
   if(!result.ok){feedback.textContent=result.reason;return}
   canImport=false;migrate.hidden=true;void sync?.flush(true);render();
  }),feedback);
 }
 panel.append(header,adminBlock,...(parentChallenge?[parentChallenge.card]:[]),migrate,filter,note,content);
 function ownerName(id,data){if(id===user.uid)return user.displayName||user.email||"My account";return data?.missionIdentity?.name||data?.missionIdentity?.email||data?.email||"Earlier account "+id.slice(0,8)}
 function ownDevices(){return sync?sync.devices():{local:{report:captureAccountProgress(subjects),updatedAt:Date.now(),local:true}}}
 function renderList(){
  if(view!=="parent")return;
  const focused=list.contains(document.activeElement)?document.activeElement?.dataset.aprFocus:null;
  const all={...records,[user.uid]:records[user.uid]||{}};
  const rows=Object.entries(all).sort((a,b)=>a[0]===user.uid?-1:b[0]===user.uid?1:ownerName(a[0],a[1]).localeCompare(ownerName(b[0],b[1])));
  listStatus.textContent=adminError||(!loaded?"Loading registered learner records…":rows.length+" account"+(rows.length===1?"":"s")+" with saved records or current sign-in");
  const shown=rows.filter(([id,d])=>(ownerName(id,d)+" "+(d?.missionIdentity?.email||d?.email||"")+" "+id).toLowerCase().includes(query));
  list.replaceChildren(...shown.map(([id,data])=>{
   const ds=id===user.uid?ownDevices():decodeDevices(data),report=combined(ds),total=sumDay(report,localDay(),"seconds");
   const b=makeButton("",()=>{selected=id;choice="all";selectionMade=true;render()},"apr-learner");
   b.setAttribute("aria-pressed",String(selected===id));b.dataset.aprFocus="learner:"+id;
   const left=el("div");left.append(el("strong","",ownerName(id,data)),el("small","",id===user.uid?(user.email||"Your account"):(data?.missionIdentity?.email||data?.email||"Older saved account")));
   const last=Math.max(0,...Object.values(ds).map(d=>d.updatedAt||0));if(last)left.append(el("small","","Last record: "+new Date(last).toLocaleDateString("en-GB")));b.append(left,el("span","",Object.keys(ds).length?format(total)+" today":"Awaiting updated sign-in"));
   return b;
  }));
  if(!shown.length)list.append(el("p","apr-muted","No matching learner accounts."));
  if(focused){const item=[...list.querySelectorAll("[data-apr-focus]")].find(b=>b.dataset.aprFocus===focused);(item||search).focus({preventScroll:true})}
 }
 function chart(report){
  const days=sevenDays(day),values=days.map(d=>sumDay(report,d,"seconds")),max=Math.max(60,...values);
  const wrap=el("div","apr-week"),heading=el("h2","","Study in the last 7 days"),bars=el("div","apr-bars");
  days.forEach((d,i)=>{const b=makeButton("",()=>{day=d;date.value=d;render()},"apr-day");b.dataset.aprFocus="day:"+d;b.setAttribute("aria-pressed",String(day===d));b.setAttribute("aria-label",dateName(d)+": "+format(values[i]));const track=el("span","apr-track"),fill=el("i");fill.style.height=(values[i]?Math.max(4,100*values[i]/max):0)+"%";track.append(fill);b.append(el("strong","",format(values[i])),track,el("small","",dateName(d,{weekday:"short"})),el("small","",dateName(d,{day:"numeric",month:"short"})));bars.append(b)});
  wrap.append(heading,bars);return wrap;
 }
 function reportCard(s,report,canLearn){
  const item=report.metrics[s.id],daily=report.history[day]?.[s.id]||{},c=el("article","apr-subject");c.style.setProperty("--subject-tone",colors[s.id]);
  const name=el("div","apr-subject-head");name.append(el("span","apr-icon",icons[s.id]),el("h3","",s.name));
  const headline=el("div","apr-primary");headline.append(el("strong","",statText(item?.primary)),el("span","",item?.primary?.label||"No results recorded"));
  c.append(name,headline);
  if(item?.primary?.total){const bar=el("div","apr-progress"),fill=el("i");bar.setAttribute("role","progressbar");bar.setAttribute("aria-label",s.name+" "+item.primary.label);bar.setAttribute("aria-valuemin","0");bar.setAttribute("aria-valuemax",String(item.primary.total));bar.setAttribute("aria-valuenow",String(Math.min(item.primary.value,item.primary.total)));fill.style.width=Math.min(100,100*item.primary.value/item.primary.total)+"%";bar.append(fill);c.append(bar)}
  const details=el("div","apr-subject-metrics");for(const m of item?.details||[])details.append(figure(String(m.label),statText(m)));
  c.append(details);
  const foot=el("div","apr-subject-foot");foot.append(el("span","",format(daily.seconds)+" · "+num(daily.count)+" outcomes on "+dateName(day,{day:"numeric",month:"short"})));
  if(canLearn){const practise=makeButton("Practise",()=>onLearn(s),"apr-practise");practise.dataset.aprFocus="practice:"+s.id;foot.append(practise)}
  c.append(foot);
  if(s.id==="islamic"){
   const rec=recitationBreakdown(daily.recitation),seconds=recitationSeconds(rec);
   const d=el("details","apr-outcomes apr-recitation"),summary=el("summary","","🎧 Qur’an recitation · "+(seconds?format(seconds):"No separate time recorded"));
   d.dataset.aprSubject=s.id+":recitation";summary.dataset.aprFocus="recitation:"+s.id;d.append(summary);
   for(const [surah,seconds] of Object.entries(rec)){const row=el("div","apr-outcome");row.append(el("strong","",RECITATION_SURAHS[surah]),el("span","",format(seconds)));d.append(row);}
   d.append(el("p","apr-muted",seconds?"Included in Islamic Studies study time, not counted twice.":"Earlier listening without a separate record cannot be estimated."));
   c.append(d);
  }
  if(s.id==="urdu"&&daily.urdu){
   const u=daily.urdu,box=el("div","apr-subject-metrics");
   box.append(figure("Daily lesson",u.done?"Completed":"Not yet completed"),figure("Words practised",String(num(u.words))),figure("Correct answers",String(num(u.right))),figure("Incorrect answers",String(num(u.wrong))));
   if(num(u.reading))box.append(figure("Reading completed",String(num(u.reading))));
   c.append(box);
  }
  if(daily.count){
   const d=el("details","apr-outcomes"),summary=el("summary","","Recorded activity ("+num(daily.count)+")");d.dataset.aprSubject=s.id;summary.dataset.aprFocus="outcomes:"+s.id;d.append(summary);
   for(const e of daily.recent||[]){const row=el("div","apr-outcome");row.append(el("strong","",e.topic),el("span","",e.result));d.append(row)}
   if(num(daily.count)>(daily.recent||[]).length)d.append(el("p","apr-muted",s.id==="urdu"?"Totals include Urdu’s saved daily lesson and practice responses, even if individual entries were not logged.":"Recent outcome details shown; total includes all recorded outcomes."));
   c.append(d);
  }
  return c;
 }
 function render(){
  if(view==="learn"||rendering)return;rendering=true;
  const focused=content.contains(document.activeElement)?document.activeElement?.dataset.aprFocus:null;
  const expanded=new Set([...content.querySelectorAll("details[open][data-apr-subject]")].map(d=>d.dataset.aprSubject));
  try{
   const id=view==="mine"?user.uid:selected,account=records[id]||{},isOwn=id===user.uid,devices=isOwn?ownDevices():decodeDevices(account);
   migrate.hidden=!isOwn||!canImport;title.textContent=view==="parent"?"Parent progress":"My progress";
   identity.textContent=view==="parent"?ownerName(id,account):user.email||"Your learning account";
   syncNote.textContent=isOwn?(sync?.status||"Showing this browser; cloud connection unavailable."):"Saved account records · read only";
   const keys=Object.keys(devices);if(choice!=="all"&&!keys.includes(choice))choice="all";
   device.replaceChildren(new Option("All recorded devices", "all"),...keys.map((k,i)=>new Option(devices[k].legacy?"Earlier Urdu cloud record":devices[k].local?"This browser":"Browser "+(i+1)+" · "+(devices[k].updatedAt?new Date(devices[k].updatedAt).toLocaleDateString("en-GB"):"Earlier record"),k)));device.value=choice;deviceWrap.hidden=keys.length<=1;
   date.value=day;
   if(parentChallenge)parentChallenge.update(view==="parent"&&!isOwn?{id,name:ownerName(id,account),account,report:combined(devices),ready:loaded&&Object.hasOwn(records,id)}:null);
   const report=combined(devices,choice),total=sumDay(report,day,"seconds"),events=sumDay(report,day,"count"),week=sevenDays(day).reduce((n,d)=>n+sumDay(report,d,"seconds"),0),active=subjects.filter(s=>num(report.history[day]?.[s.id]?.seconds)||num(report.history[day]?.[s.id]?.count)).length;
   const today=localDay(),todayHistory=report.history[today]||{};
   currentToday={name:view==="parent"?ownerName(id,account):user.displayName||"My account",day:today,ready:isOwn||loaded,hasRecords:keys.length>0,isOwn,selectedBrowser:choice!=="all",total:sumDay(report,today,"seconds"),bySubject:Object.fromEntries(subjects.map(s=>[s.id,num(todayHistory[s.id]?.seconds)]))};
   note.textContent=!keys.length?"This earlier account has no report from the updated website yet. Progress will appear after its next sign-in.":choice==="all"&&keys.length>1?"All recorded browsers on this account are included. Study time and outcomes combine devices; completed curriculum items are counted once using their IDs. Older totals without item IDs are conservative; new maths answers are added across devices. Simultaneous sessions may overlap. Select a browser for its own record.":"Study time and learning outcomes from recorded activity. Older unrecorded activity is not estimated.";
   const recordedDates=Object.keys(report.history).sort();note.textContent+=" "+keys.filter(k=>!devices[k].legacy).length+" recorded browser(s). Sign into the same learner account on each device; guest work is browser-only.";if(recordedDates.length)note.textContent+=" Recorded on "+recordedDates.length+" date"+(recordedDates.length===1?"":"s")+" ("+dateName(recordedDates[0],{day:"numeric",month:"short",year:"numeric"})+" to "+dateName(recordedDates.at(-1),{day:"numeric",month:"short",year:"numeric"})+").";
   if(isOwn&&localStorage.getItem(RECOVERED_KEY))note.textContent+=" Earlier browser progress is included. Overlapping records use the best recorded totals, rather than counting the same work twice.";
   const figures=el("div","apr-figures");figures.append(figure("Study time",format(total),dateName(day)),figure("Subjects active",active+" / 6",dateName(day)),figure("Recorded outcomes",String(events),dateName(day)),figure("7-day study",format(week),"Ending "+dateName(day)));
   const grid=el("div","apr-subjects");grid.append(...subjects.map(s=>reportCard(s,report,view==="mine")));
   content.replaceChildren(figures,makeProgressCharts(report),chart(report),el("h2","","All six subjects"),grid);
   for(const details of content.querySelectorAll("details[data-apr-subject]"))details.open=expanded.has(details.dataset.aprSubject);
   if(focused){const target=[...content.querySelectorAll("[data-apr-focus]")].find(b=>b.dataset.aprFocus===focused);(target||date).focus({preventScroll:true})}
   renderList();
  }finally{rendering=false}
 }
 function set(next){
  view=next;learnerChallenge.setView(next);if(next!=="parent")parentChallenge?.update(null);if(next==="learn")currentToday=null;panel.hidden=next==="learn";adminBlock.hidden=next!=="parent";plan.hidden=next!=="parent";
  const focusedTab=Object.values(buttons).includes(document.activeElement);
  // Destination buttons only: the current view is identified by its heading,
  // not by an inactive or misleading button that cannot navigate anywhere.
  for(const [v,b] of Object.entries(buttons)){b.hidden=v===next;if(v===next)b.setAttribute("aria-current","page");else b.removeAttribute("aria-current")}
  tabs.dataset.view=next;
  if(focusedTab){const focus=next==="learn"?buttons.mine:title;focus.tabIndex=next==="learn"?0:-1;focus.focus({preventScroll:true})}
  if(next!=="parent"&&unsub){unsub();unsub=null}
  if(next==="parent"&&admin&&api&&db&&!unsub){
   loaded=false;adminError="";
   unsub=api.onSnapshot(api.collection(db,"progress"),snap=>{
    records=Object.fromEntries(snap.docs.map(d=>[d.id,d.data()]));loaded=true;adminError="";selectReportingLearner();render()
   },()=>{adminError="Could not load other accounts. Check your admin connection and reload.";render()});
  }else if(next==="parent"&&(!api||!db))adminError="Account directory unavailable offline.";
  if(next!=="learn"){void sync?.flush();render()}
 }
 sync?.subscribe(()=>{if(!panel.hidden)render()});
 return {set,render,flush:()=>sync?.flush(),todayReport:()=>currentToday,panel};
}

