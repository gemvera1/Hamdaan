// The Robux agreement is separate from curriculum progress. All study minutes
// come from the existing account report, not another timer or manual input.
export const FIRST_DAY = "2027-01-01";
export const ROUTES = Object.freeze([
  Object.freeze({id:"one", name:"1 hour", minutes:60, days:85}),
  Object.freeze({id:"two", name:"2 hours", minutes:120, days:60}),
  Object.freeze({id:"three", name:"3 hours", minutes:180, days:40}),
  Object.freeze({id:"four", name:"4 hours", minutes:240, days:30})
]);
const UNITS = 2040; // exact common denominator for 85, 60, 40 and 30 days
const route = id => ROUTES.find(r=>r.id===id);
const SUBJECTS = ["islamic","urdu","math","pakistan","science","english"];
const validDay = day => {
  if(typeof day!=="string"||!/^\d{4}-\d{2}-\d{2}$/.test(day))return false;
  const d=new Date(day+"T12:00:00Z");
  return !Number.isNaN(d.getTime())&&d.toISOString().slice(0,10)===day;
};
export function dayKey(now=new Date()){
  return [now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,"0")).join("-");
}
export function shiftDay(day,amount){
  const d=new Date(day+"T12:00:00Z");d.setUTCDate(d.getUTCDate()+amount);
  return d.toISOString().slice(0,10);
}
export const initialChallenge = () => ({
  version:1,start:FIRST_DAY,priorCredit:15,schedule:[{day:FIRST_DAY,route:"one"}]
});
export function readChallenge(account){
  const raw=account?.robuxChallenge;
  // The parent previously enabled session reporting for Hamdaan's verified
  // learner account. Only that opt-in receives the initial agreement;
  // other learner records must be explicitly enabled by the administrator.
  if(raw==null)return account?.parentSessionEmailEnabled===true?initialChallenge():null;
  if(raw.version!==1||raw.start!==FIRST_DAY||raw.priorCredit!==15||!Array.isArray(raw.schedule)||!raw.schedule.length||raw.schedule.length>1000)return null;
  let last="";
  const schedule=[];
  for(const s of raw.schedule){
    if(!validDay(s?.day)||s.day<FIRST_DAY||s.day<=last||!route(s.route))return null;
    last=s.day;schedule.push({day:s.day,route:s.route});
  }
  if(schedule[0].day!==FIRST_DAY)return null;
  return {version:1,start:FIRST_DAY,priorCredit:15,schedule};
}
export function activeRoute(challenge,day){
  return route([...challenge.schedule].reverse().find(s=>s.day<=day)?.route)||ROUTES[0];
}
export function readRequest(account){
  const raw=account?.robuxChallengeRequest;
  return route(raw?.route)&&Number.isFinite(raw?.requestedAt)?{route:raw.route,requestedAt:raw.requestedAt}:null;
}
export function scheduleRoute(challenge,routeId,today){
  if(!route(routeId)||!validDay(today)||today<FIRST_DAY)throw Error("Invalid challenge change");
  const effective=shiftDay(today,1);
  const schedule=challenge.schedule.filter(s=>s.day<effective);
  if(activeRoute({...challenge,schedule},today).id!==routeId)schedule.push({day:effective,route:routeId});
  return {...challenge,schedule};
}
export function secondsFor(report,day){
  return SUBJECTS.reduce((sum,id)=>{
    const value=Number(report?.history?.[day]?.[id]?.seconds);
    return sum+(Number.isFinite(value)?Math.max(0,Math.floor(value)):0);
  },0);
}
export function daysRemaining(units,plan){
  return Math.max(0,Math.ceil((UNITS-Math.min(UNITS,Math.max(0,units)))/(UNITS/plan.days)));
}
export function summarize(challenge,report,today){
  const plan=activeRoute(challenge,today), tomorrow=activeRoute(challenge,shiftDay(today,1));
  let units=0,completed=0;
  const dates=Object.keys(report?.history||{}).filter(d=>validDay(d)&&d>=challenge.start&&d<=today).sort();
  for(const day of dates){
    const target=activeRoute(challenge,day);
    if(secondsFor(report,day)>=target.minutes*60){units+=UNITS/target.days;completed++}
  }
  const seconds=today>=challenge.start?secondsFor(report,today):0, target=plan.minutes*60;
  const remaining=daysRemaining(units,plan);
  const todayComplete=today>=challenge.start&&seconds>=target;
  // If today's qualifying day has already been credited, the next possible
  // qualifying day is tomorrow. Dates are estimates, never promises.
  const effectivePlan=tomorrow.id!==plan.id?tomorrow:plan;
  const upcoming=daysRemaining(units,effectivePlan);
  const possibleUnits=units+(todayComplete||today<challenge.start?0:UNITS/plan.days);
  const afterToday=daysRemaining(possibleUnits,effectivePlan);
  const earliest=today<challenge.start?shiftDay(challenge.start,remaining-1):remaining===0||afterToday===0?today:shiftDay(today,afterToday);
  return {plan,tomorrow,units,completed,seconds,target,todayComplete,remaining,upcoming,earliest,percent:Math.min(100,100*units/UNITS),ready:units>=UNITS};
}
export function calendarStatus(challenge,report,day,today){
  if(day<challenge.start)return "before";
  if(day>today)return "future";
  const seconds=secondsFor(report,day), target=activeRoute(challenge,day).minutes*60;
  return seconds>=target?"complete":seconds>0?"partial":"empty";
}
const el=(tag,cls,text)=>{
  const n=document.createElement(tag);if(cls)n.className=cls;if(text!==undefined)n.textContent=text;return n;
};
const button=(label,fn)=>{
  const b=el("button","rc-button",label);b.type="button";b.onclick=fn;return b;
};
const dateLabel=(day,opts={day:"numeric",month:"short"})=>new Date(day+"T12:00:00Z").toLocaleDateString("en-GB",{...opts,timeZone:"UTC"});
const duration=seconds=>{
  const m=Math.floor(Math.max(0,seconds)/60),h=Math.floor(m/60);
  return h?h+"h"+(m%60?" "+m%60+"m":""):m+"m";
};
const remainingMinutes=seconds=>duration(Math.ceil(Math.max(0,seconds)/60)*60);
const routeLabel=r=>r.name+" / day";
const unitText=s=>s===1?"1 study day":s+" study days";
function makeCalendar(challenge,report,today){
  const wrap=el("div","rc-calendar-wrap"),label=el("h3","rc-subheading","Your study days"),grid=el("div","rc-calendar");
  const first=shiftDay(today,-Math.min(13,Math.max(0,Math.round((Date.parse(today)-Date.parse(challenge.start))/86400000))));
  // Two weeks including upcoming dates; every cell is a real date.
  for(let i=0;i<14;i++){
    const day=shiftDay(first,i),state=calendarStatus(challenge,report,day,today);
    const cell=el("div","rc-day rc-"+state);if(day===today)cell.classList.add("rc-today");
    const labelText={complete:"Goal reached",partial:"Partly complete",empty:"No recorded study",future:"Upcoming",before:"Before challenge"}[state];
    cell.setAttribute("aria-label",dateLabel(day)+": "+labelText);
    cell.title=dateLabel(day)+": "+labelText+(day<=today&&day>=challenge.start?" · "+duration(secondsFor(report,day))+" / "+routeLabel(activeRoute(challenge,day)):"");
    cell.append(el("span","",dateLabel(day,{weekday:"short"})),el("strong","",String(Number(day.slice(-2)))),el("span","rc-day-mark",{complete:"✓",partial:"◐",empty:"·",future:"○",before:"—"}[state]));
    grid.append(cell);
  }
  const legend=el("div","rc-legend","✓ Goal reached     ◐ Partly complete     · No study     ○ Upcoming");
  wrap.append(label,grid,legend);return wrap;
}
function makeOptions(summary,chosen,disabled,onChoose){
  const group=el("div","rc-options");group.setAttribute("role","group");group.setAttribute("aria-label","Choose a daily study plan");
  for(const r of ROUTES){
    const b=button("",()=>onChoose(r.id));b.className="rc-option";b.disabled=disabled;
    b.dataset.route=r.id;b.setAttribute("aria-pressed",String(chosen===r.id));
    b.append(el("strong","",r.name),el("small","","per day"),el("span","rc-option-count",unitText(daysRemaining(summary.units,r))+" left"));
    group.append(b);
  }
  return group;
}
function timeline(challenge,report,today){
  const details=el("details","rc-history"),head=el("summary","","View recorded challenge days");details.append(head);
  const rows=el("div","rc-history-rows");
  const dates=Object.keys(report?.history||{}).filter(d=>validDay(d)&&d>=challenge.start&&d<=today&&secondsFor(report,d)>0).sort().reverse();
  for(const day of dates){
    const target=activeRoute(challenge,day),secs=secondsFor(report,day),complete=secs>=target.minutes*60;
    const row=el("div","rc-history-row");
    row.append(el("span","",dateLabel(day,{day:"numeric",month:"short",year:"numeric"})),el("strong","",duration(secs)+" / "+target.name),el("span",complete?"rc-good":"rc-partial-text",complete?"✓ Complete":"Partial"));
    rows.append(row);
  }
  if(!dates.length)rows.append(el("p","rc-muted","No new study dates recorded yet."));
  details.append(rows);return details;
}
function progressBar(summary){
  const track=el("div","rc-track");track.setAttribute("role","progressbar");track.setAttribute("aria-label","Reward progress since the 15 credited days");track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax","100");track.setAttribute("aria-valuenow",String(Math.floor(summary.percent)));
  const fill=el("span");fill.style.width=summary.percent+"%";track.append(fill);return track;
}
export function mountLearnerChallenge({dashboard,sync,user,api,db,admin,readReport}){
  const card=el("section","rc-learner");card.id="robux-challenge";card.hidden=true;
  card.setAttribute("aria-labelledby","rc-title");
  const heading=el("div","rc-heading"),copy=el("div"),title=el("h2","","Robux Challenge");title.id="rc-title";
  copy.append(title,el("p","rc-muted","Your study time adds up throughout the day."));heading.append(copy,el("span","rc-reward","◆ ROBUX"));
  const overview=el("div","rc-overview"),activity=el("div","rc-activity"),ring=el("div","rc-ring"),center=el("div","rc-ring-center"),time=el("strong"),target=el("small");
  center.append(time,target);ring.append(center);ring.setAttribute("role","progressbar");ring.setAttribute("aria-label","Today's recorded study time");ring.setAttribute("aria-valuemin","0");
  const todayText=el("div","rc-today-copy"),todayHeading=el("strong","","Today’s study"),todayNote=el("p","");todayText.append(todayHeading,todayNote);activity.append(ring,todayText);
  const reward=el("div","rc-milestone"),lock=el("span","rc-lock"),count=el("strong","rc-count"),countNote=el("p","rc-muted"),progress=el("div","rc-progress-holder");
  reward.append(lock,count,countNote,progress);overview.append(activity,reward);
  const details=el("details","rc-expand"),detailsLabel=el("summary","rc-compact"),body=el("div","rc-details");
  const compactCopy=el("div","rc-compact-copy"),compactTitle=el("strong","","Robux challenge"),compactTime=el("span","rc-compact-time"),compactDays=el("strong","rc-compact-days"),compactTrack=el("div","rc-track rc-compact-track"),compactFill=el("span");
  compactTitle.id="rc-title";title.id="rc-expanded-title";compactCopy.append(compactTitle,compactTime);compactTrack.append(compactFill);detailsLabel.append(compactCopy,compactDays,compactTrack);details.append(detailsLabel,heading,overview,body);
  const status=el("p","rc-sync");status.setAttribute("role","status");
  details.append(status);card.append(details);dashboard.prepend(card);
  let view="learn",chosen=null,requesting=false,feedback="",lastDetail="",lastConfig="",lastRequest="";
  function setView(next){view=next;render()}
  function render(){
    if(view!=="learn"||dashboard.hidden){card.hidden=true;return}
    const data=sync?.challengeAccount?.(), challenge=readChallenge(data);
    // Never create or show a challenge to an unrelated account or guest.
    if(!challenge||admin){card.hidden=true;return}
    const today=dayKey(),report=readReport(),summary=summarize(challenge,report,today),request=readRequest(data);
    card.hidden=false;
    compactTime.textContent=summary.todayComplete?"Today's goal reached":duration(summary.seconds)+" / "+summary.plan.name+" today";
    compactDays.textContent=summary.ready?"Ready!":summary.remaining+" days left";
    compactFill.style.width=Math.min(100,summary.seconds/summary.target*100)+"%";
    compactTrack.setAttribute("role","progressbar");compactTrack.setAttribute("aria-label","Today's study target");compactTrack.setAttribute("aria-valuemin","0");compactTrack.setAttribute("aria-valuemax",String(summary.target));compactTrack.setAttribute("aria-valuenow",String(Math.min(summary.seconds,summary.target)));
    const configSig=JSON.stringify(challenge),requestSig=JSON.stringify(request);
    if(configSig!==lastConfig||requestSig!==lastRequest){
      if(!requesting){chosen=request?.route||summary.tomorrow.id;feedback=""}
      lastConfig=configSig;lastRequest=requestSig;
    }
    if(!chosen)chosen=summary.tomorrow.id;
    ring.style.setProperty("--rc-angle",Math.min(1,summary.seconds/summary.target)*360+"deg");
    ring.setAttribute("aria-valuemax",String(summary.target));ring.setAttribute("aria-valuenow",String(Math.min(summary.target,summary.seconds)));
    time.textContent=duration(summary.seconds);target.textContent="of "+summary.plan.name;
    todayNote.textContent=summary.todayComplete?"✓ Today's goal reached! You can take a break.":remainingMinutes(summary.target-summary.seconds)+" more today, in any number of sessions.";
    lock.textContent=summary.ready?"🔓 Ready for Dad to check":"🔒 Reward locked";
    count.textContent=summary.ready?"Challenge complete!":String(summary.remaining);
    countNote.textContent=summary.ready?"Dad can verify your study days and give the reward.":"study "+(summary.remaining===1?"day":"days")+" left · "+routeLabel(summary.plan);
    progress.replaceChildren(progressBar(summary));
    status.textContent=feedback||(request?"Your "+routeLabel(route(request.route))+" request is waiting for Dad.":summary.tomorrow.id!==summary.plan.id?"New plan starts tomorrow: "+routeLabel(summary.tomorrow)+". "+unitText(summary.upcoming)+" left.":"15 earlier days credited · "+summary.completed+" new goal "+(summary.completed===1?"day":"days")+" reached.");
    const detailSig=[today,configSig,requestSig,chosen,requesting,Math.floor(summary.seconds/60),summary.units,JSON.stringify(Object.entries(report.history||{}).map(([d,items])=>[d,secondsFor({history:{[d]:items}},d)]))].join("|");
    if(detailSig===lastDetail)return;lastDetail=detailSig;
    const focusRoute=body.contains(document.activeElement)?document.activeElement.dataset.route:null,focusSend=body.contains(document.activeElement)&&document.activeElement.dataset.action==="send";
    const wasHistory=body.querySelector(".rc-history")?.open;
    const planSection=el("div","rc-plan"),planTitle=el("h3","rc-subheading","Choose a study plan");
    planSection.append(planTitle,el("p","rc-muted","Pick one with Dad. A longer daily goal means fewer qualifying days, not one long sitting."));
    planSection.append(makeOptions(summary,chosen,requesting||summary.ready,id=>{chosen=id;feedback="";lastDetail="";render()}));
    if(!summary.ready&&chosen!==summary.tomorrow.id){
      const preview=summarize(scheduleRoute(challenge,chosen,today),report,today);
      planSection.append(el("p","rc-eta","If Dad approves: "+unitText(daysRemaining(summary.units,route(chosen)))+" left on this route, beginning tomorrow. Earliest finish: "+dateLabel(preview.earliest,{day:"numeric",month:"long",year:"numeric"})+". This is an estimate if every goal is met."));
    }
    const send=button(request?.route===chosen?"Request sent":"Ask Dad to approve",async()=>{
      if(!route(chosen)||chosen===summary.tomorrow.id||request?.route===chosen||requesting||summary.ready)return;
      const plan=chosen;
      if(!api||!db){feedback="Cannot send the request while disconnected. Your current plan is unchanged.";render();return}
      requesting=true;feedback="Sending your request…";lastDetail="";render();
      try{
        await api.updateDoc(api.doc(db,"progress",user.uid),{robuxChallengeRequest:{route:plan,requestedAt:Date.now()}});
        feedback="Request sent. Your current agreement stays the same until Dad approves.";
      }catch{feedback="Could not send your request. No changes were made. Ask Dad to try again."}
      finally{requesting=false;lastDetail="";render()}
    });
    send.dataset.action="send";send.disabled=requesting||summary.ready||chosen===summary.tomorrow.id||request?.route===chosen;
    if(chosen===summary.tomorrow.id)send.textContent="Current plan";
    planSection.append(send,el("p","rc-muted","Only Dad can approve a change. Your earlier progress is kept. One qualifying day per date; missed days don't erase progress."));
    const eta=el("p","rc-eta",summary.ready?"All required progress earned.": "Earliest finish: "+dateLabel(summary.earliest,{day:"numeric",month:"long",year:"numeric"})+" if every remaining day reaches its goal.");
    const hist=timeline(challenge,report,today);hist.open=!!wasHistory;
    body.replaceChildren(makeCalendar(challenge,report,today),eta,planSection,hist);
    if(focusRoute)body.querySelector('[data-route="'+focusRoute+'"]')?.focus({preventScroll:true});
    else if(focusSend&&!send.disabled)send.focus({preventScroll:true});
  }
  sync?.subscribe(render);
  const timer=setInterval(()=>{if(!document.hidden&&!dashboard.hidden&&view==="learn")render()},15000);
  window.addEventListener("pagehide",e=>{if(!e.persisted)clearInterval(timer)});
  return {setView,render,card};
}
export function mountParentChallenge({api,db}){
  const card=el("section","rc-parent");card.hidden=true;card.setAttribute("aria-label","Robux challenge parent controls");
  let selected=null,selection="",chosen=null,busy=false,feedback="",last="",generation=0;
  const heading=el("h2","","Robux Challenge"),sub=el("p","rc-muted"),content=el("div","rc-parent-content"),status=el("p","rc-sync");status.setAttribute("role","status");
  card.append(heading,sub,content,status);
  function update(state){
    selected=state;
    const key=state?.id||"";
    if(key!==selection){selection=key;chosen=null;feedback="";last="";generation++}
    render();
  }
  async function save(action){
    if(!selected?.ready||!api||!db||busy)return;
    const context=selected,id=context.id,attempt=generation,wanted=chosen;
    const expectedChallenge=JSON.stringify(readChallenge(context.account)),expectedRequest=JSON.stringify(readRequest(context.account));
    const message=action==="start"?"Start the Robux Challenge for "+context.name+" with 15 earlier days credited and 85 one-hour days left?":action==="reject"?"Dismiss the outstanding request?":"Approve "+routeLabel(route(wanted))+" starting tomorrow for "+context.name+"? Previously earned progress will be preserved.";
    if(!window.confirm(message))return;
    busy=true;feedback="Saving the agreement…";last="";render();
    try{
      const ref=api.doc(db,"progress",id);
      await api.runTransaction(db,async tx=>{
        const snapshot=await tx.get(ref);if(!snapshot.exists())throw Error("Learner record not found");
        const data=snapshot.data(),current=readChallenge(data),request=readRequest(data);
        if(JSON.stringify(current)!==expectedChallenge||JSON.stringify(request)!==expectedRequest)throw Error("The agreement or request changed. Refresh and try again.");
        if(action==="reject"){if(!request)throw Error("No request");tx.update(ref,{robuxChallengeRequest:null});return}
        if(action==="start"){if(current)throw Error("Already enabled");tx.update(ref,{robuxChallenge:initialChallenge(),robuxChallengeRequest:null});return}
        if(!current||!route(wanted))throw Error("Invalid change");
        tx.update(ref,{robuxChallenge:scheduleRoute(current,wanted,dayKey()),robuxChallengeRequest:null});
      });
      if(attempt===generation)feedback=action==="reject"?"Request dismissed. The existing plan remains.":action==="start"?"Challenge saved for this learner.":"Approved. The new plan begins tomorrow; earned progress is preserved.";
    }catch(e){if(attempt===generation)feedback=e?.code==="permission-denied"?"Firebase denied the parent write. No plan change was made.":"Could not save this change. Refresh and try again; the existing agreement remains."}
    finally{busy=false;last="";render()}
  }
  function render(){
    card.hidden=!selected?.ready||!selected.id;
    if(card.hidden)return;
    const {account,report,name}=selected,challenge=readChallenge(account),request=readRequest(account),today=dayKey();
    status.textContent=feedback;sub.textContent="Agreement for "+name+" · all recorded devices";
    if(!challenge){
      if(last==="off:"+busy)return;last="off:"+busy;
      const btn=button("Start 85-day challenge",()=>save("start"));btn.disabled=busy||!api||!db;
      content.replaceChildren(el("p","rc-muted","Not enabled for this learner. Only start this if you have agreed to the Robux reward and the 15-day credit."),btn);return;
    }
    const summary=summarize(challenge,report,today);
    const reqSig=JSON.stringify(request),cfgSig=JSON.stringify(challenge),stateKey=cfgSig+"|"+reqSig;
    if(!chosen||!last.startsWith(stateKey+"|")){if(!last||!last.startsWith(stateKey+"|")){if(!busy)chosen=request?.route||summary.tomorrow.id}}
    if(!chosen)chosen=summary.tomorrow.id;
    const signature=[stateKey,today,chosen,busy,summary.units,Math.floor(summary.seconds/60)].join("|");
    if(signature===last)return;
    last=signature;
    const focusRoute=content.contains(document.activeElement)?document.activeElement.dataset.route:null,wasHistory=content.querySelector(".rc-history")?.open;
    const stats=el("div","rc-parent-stats");
    for(const [value,label] of [[summary.remaining,"Study days remaining"],[duration(summary.seconds)+" / "+summary.plan.name,"Today's recorded time"],[summary.completed,"New qualifying dates"],[Math.floor(summary.percent)+"%","Remaining challenge earned"]]){
      const item=el("div","rc-parent-stat");item.append(el("strong","",String(value)),el("small","",label));stats.append(item);
    }
    const current=el("p","rc-muted","Original deal: 100 one-hour days; 15 credited. Current daily goal: "+routeLabel(summary.plan)+". "+(summary.tomorrow.id!==summary.plan.id?"Approved for tomorrow: "+routeLabel(summary.tomorrow)+".":""));
    const requestText=el("p","rc-request",request?"Learner requests "+routeLabel(route(request.route))+".":"No outstanding learner request.");
    const planLabel=el("h3","rc-subheading","Approve a daily goal");
    const actions=el("div","rc-actions");
    const approve=button("Approve selected plan",()=>save("approve"));approve.disabled=busy||!api||!db||summary.ready||chosen===summary.tomorrow.id;
    const reject=button("Keep current plan",()=>save("reject"));reject.disabled=busy||!api||!db||!request;actions.append(approve,reject);
    const options=makeOptions(summary,chosen,busy||summary.ready,id=>{chosen=id;feedback="";last=stateKey+"|changed";render()});
    const hist=timeline(challenge,report,today);hist.open=!!wasHistory;
    content.replaceChildren(stats,current,progressBar(summary),requestText,planLabel,options,actions,el("p","rc-muted","Changes take effect tomorrow and preserve the fraction already earned. One qualifying date counts once. Short study blocks can be spread through the day. Study time comes from the existing Results records; overlapping simultaneous device sessions may be counted twice. Verify the record before awarding Robux."),makeCalendar(challenge,report,today),hist);
    if(focusRoute)content.querySelector('[data-route="'+focusRoute+'"]')?.focus({preventScroll:true});
  }
  return {card,update};
}
