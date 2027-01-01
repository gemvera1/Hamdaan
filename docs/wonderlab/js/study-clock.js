/* Native Science timer: record foreground learning, not just repeated taps.
   A separate cumulative ledger avoids double counting an older parent shell. */
(() => {
  const key=(id,day)=>"mission-control.study-time."+id+"."+day;
  const dayOf=ms=>{const d=new Date(ms);return [d.getFullYear(),d.getMonth()+1,d.getDate()].map(x=>String(x).padStart(2,"0")).join("-")};
  const IDLE=4*60*1000;
  const valid=v=>Number.isFinite(Number(v))?Math.max(0,Number(v)):0;
  const read=(storage,k)=>{try{return valid(storage.getItem(k))}catch{return 0}};
  const oldTime=(storage,day)=>{let pace=0;try{pace=valid(JSON.parse(storage.getItem("mission-control.pace.v1.day."+day)||"{}").seconds?.science)}catch{}return Math.max(read(storage,key("science",day)),pace)};
  function createScienceClock(storage,now=()=>Date.now()){
    let last=now(),action=null,eligible=false,visible=false,paused=false;
    const seeded=new Set();
    function seed(day){
      if(seeded.has(day))return;
      seeded.add(day);
      try{const k=key("science-native",day);storage.setItem(k,String(Math.max(read(storage,k),oldTime(storage,day))))}catch{}
    }
    function tick(){
      const end=now(),start=last;last=end;
      if(!eligible||!visible||paused||action===null||end<=start)return;
      let from=Math.max(start,action),to=Math.min(end,action+IDLE);
      while(to>from){
        const day=dayOf(from),midnight=new Date(from);midnight.setHours(24,0,0,0);
        const stop=Math.min(to,midnight.getTime()),k=key("science-native",day);
        seed(day);
        try{storage.setItem(k,String(read(storage,k)+(stop-from)/1000))}catch{}
        from=stop;
      }
    }
    const begin=()=>{last=now();action=eligible&&visible&&!paused?last:null;if(action!==null)seed(dayOf(action))};
    return {flush:tick,interact(){tick();if(eligible&&visible&&!paused)action=now()},scene(value){tick();if(eligible!==!!value){eligible=!!value;begin()}},pause(value){tick();if(paused!==!!value){paused=!!value;begin()}},visibility(value){tick();if(visible!==!!value){visible=!!value;begin()}}};
  }
  // Exposed for the parent shell's existing synchronous pause/flush protocol.
  const clock=createScienceClock(localStorage);
  let suspended=false;
  const actualVisible=()=>{try{return !suspended&&document.visibilityState==="visible"&&(window.parent===window||window.parent.document.visibilityState==="visible")}catch{return false}};
  const refresh=()=>clock.visibility(actualVisible());
  window.missionScienceNativeClock=true;
  window.missionScienceScene=nav=>clock.scene(["chapter","lab","coach","ch1quiz","lightning","rankquiz"].includes(nav));
  window.missionFlushStudyTime=()=>{refresh();clock.flush()};
  window.missionSetStudyPaused=paused=>clock.pause(paused);
  for(const event of ["pointerdown","click","keydown","touchstart","wheel","input","change","pointerup","drop"]){
    document.addEventListener(event,()=>{refresh();clock.interact()},{capture:true,passive:true});
  }
  document.addEventListener("visibilitychange",refresh);
  function parentVisibility(add){try{if(window.parent!==window)window.parent.document[add?"addEventListener":"removeEventListener"]("visibilitychange",refresh)}catch{}}
  parentVisibility(true);
  window.addEventListener("pagehide",()=>{suspended=true;refresh();parentVisibility(false)});
  window.addEventListener("pageshow",()=>{suspended=false;parentVisibility(true);refresh()});
  setInterval(()=>{refresh();clock.flush()},1000);
  refresh();
})();
