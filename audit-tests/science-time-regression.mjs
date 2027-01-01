import {createRequire} from 'node:module';
import assert from 'node:assert/strict';
import http from 'node:http';
import fs from 'node:fs';
import path from 'node:path';
const require=createRequire(import.meta.url);
const {chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const root=path.resolve('docs');
const server=http.createServer((q,r)=>{
 let p=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));
 if(!p.startsWith(root+path.sep)&&p!==root)return r.writeHead(403).end();
 if(fs.existsSync(p)&&fs.statSync(p).isDirectory())p=path.join(p,'index.html');
 if(!fs.existsSync(p))return r.writeHead(404).end();
 r.setHeader('Content-Type',({'.js':'text/javascript','.mjs':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'})[path.extname(p)]||'application/octet-stream');
 fs.createReadStream(p).pipe(r);
});
await new Promise(r=>server.listen(8780,'127.0.0.1',r));
const packedModule=process.env.CHROME_PATH?null:require(process.env.PACKED_CHROME_PATH||"@sparticuz/chromium");
const packed=packedModule?.default||packedModule;
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH||await packed.executablePath(),args:packed?.args||[]});
try{
 for(const [name,viewport,hasTouch] of [['phone',{width:390,height:844},true],['iPad',{width:820,height:1180},true],['desktop',{width:1440,height:900},false]]){
  const ctx=await browser.newContext({viewport,hasTouch});
  try{
   await ctx.route('**/*',r=>new URL(r.request().url()).hostname==='127.0.0.1'?r.continue():r.abort());
   const page=await ctx.newPage(),errors=[];
   page.on('pageerror',e=>errors.push(e.message));
   const base='http://127.0.0.1:8780/';
   // Install fake wall-clock before loading application code.
   await page.clock.install({time:new Date('2027-01-01T12:00:00Z')});
   await page.goto(base+'?guest=1',{waitUntil:'domcontentloaded'});
   await page.waitForFunction(()=>document.documentElement.dataset.missionReady==='true');
   const read=()=>page.evaluate(async()=>{
    const p=await import('./progress-view.js?v=20270101-science-time1');
    const s=await import('./study-time.js?v=20270101-science-time1');
    const day=s.localDay();
    return {time:p.captureProgress([{id:'science'}]).history[day]?.science?.seconds||0,canonical:s.studyTime('science',day),native:+localStorage.getItem('mission-control.study-time.science-native.'+day)||0};
   });
   // Preserve the user's existing 3:09 instead of overwriting it.
   await page.evaluate(async()=>{const s=await import('./study-time.js?v=20270101-science-time1');localStorage.setItem('mission-control.study-time.science.'+s.localDay(),'189')});
   await page.locator('#worlds [data-subject="science"]').click();
   const f=await (await page.locator('#subject-frame').elementHandle()).contentFrame();
   await f.waitForFunction(()=>window.missionScienceNativeClock===true&&typeof scOpen==='function');
   await page.clock.fastForward(60_000);
   const menu=await read();
   assert.equal(menu.time,189,'Subject menu must not inflate old recorded time');
   const before=await page.evaluate(async()=>{const p=await import('./progress-view.js?v=20270101-science-time1');const r=await import('./session-report.js?v=20270101-urdu-report2');return r.createSession({id:'science'},p.captureProgress([{id:'science'}]))});
   await f.evaluate(()=>scOpen('ch-1','learn'));
   await f.locator('.sc-reading-text').waitFor();
   // Six genuine page-reading periods, each three minutes without a tap.
   for(let i=0;i<6;i++){
    await page.clock.fastForward(180_000);
    await f.evaluate(()=>window.missionFlushStudyTime());
    if(i<5)await f.locator('#nextBtn').click();
   }
   const after=await read();
   assert.ok(after.time>=1269&&after.time<1275,JSON.stringify({name,after}));
   const report=await page.evaluate(async session=>{const p=await import('./progress-view.js?v=20270101-science-time1');const r=await import('./session-report.js?v=20270101-urdu-report2');return r.completeSession(session,p.captureProgress([{id:'science'}]),d=>p.activityEvents('science',d),{})},before);
   assert.ok(report.seconds>=1080&&report.seconds<1086,JSON.stringify(report));
   await page.locator('#pace-pause').click();const paused=await read();
   await page.clock.fastForward(10*60_000);await f.evaluate(()=>window.missionFlushStudyTime());
   assert.equal((await read()).time,paused.time,'Pause must not accrue time');
   await page.locator('#pace-pause').click();await f.evaluate(()=>scOpen('ch-1','quiz'));
   await f.locator('.qopt').first().waitFor();
   await f.locator('.qopt').first().click();
   await page.clock.fastForward(120_000);await f.evaluate(()=>window.missionFlushStudyTime());
   const quiz=await read();assert.ok(quiz.time-paused.time>=120&&quiz.time-paused.time<125);
   // Idle beyond the four-minute ceiling must stop, not count hours.
   await page.clock.fastForward(30*60_000);await f.evaluate(()=>window.missionFlushStudyTime());
   const idle=await read();assert.ok(idle.time-quiz.time<=121&&idle.time-quiz.time>=118);
   // Simulate the same visibility events used by an iPad home-screen switch.
   await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,value:'hidden'});document.dispatchEvent(new Event('visibilitychange'))});
   const hidden0=await read();
   await page.clock.fastForward(10*60_000);await f.evaluate(()=>window.missionFlushStudyTime());
   assert.equal((await read()).time,hidden0.time,'Hidden parent must not accrue time');
   await page.evaluate(()=>{Object.defineProperty(document,'visibilityState',{configurable:true,value:'visible'});document.dispatchEvent(new Event('visibilitychange'))});
   await page.clock.fastForward(60_000);await f.evaluate(()=>window.missionFlushStudyTime());
   assert.ok((await read()).time-hidden0.time>=60,'Resuming foreground reading/exercise must restart timing');
   await page.locator('#pace-done').click();
   const done=await read();
   await page.clock.fastForward(10*60_000);assert.equal((await read()).time,done.time);
   assert.deepEqual(errors,[]);
   console.log(name,JSON.stringify({before:menu.time,dayAfter:after.time,session:report.seconds,quizAdded:quiz.time-paused.time,idleExtra:idle.time-quiz.time,done:done.time}));
  }finally{await ctx.close()}
 }
}finally{await browser.close();server.close()}
