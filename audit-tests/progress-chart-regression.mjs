import assert from 'node:assert/strict';import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {progressRows} from '../docs/progress-charts.js';
const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const m=(label,value,total)=>({label,value,total});
const example={metrics:{
 math:{primary:{label:'Correct answers',value:800},details:[m('Skills mastered',26,40)]},
 science:{primary:m('Activities completed',62,120),details:[]},
 english:{primary:m('Sessions completed',55,180),details:[m('SLOs practised',123,167)]},
 urdu:{primary:m('Words recalled',232,579),details:[]},
 islamic:{primary:m('Lessons completed',18,23),details:[]},
 pakistan:{primary:m('Chapters with stars',10,20),details:[m('Activities completed',48,100)]}
 },history:{'2026-12-25':{math:{seconds:600,count:10,recent:[]}},'2026-12-29':{science:{seconds:200,count:3,recent:[]}}}};
const alt=JSON.parse(JSON.stringify(example));alt.metrics.math.details[0].value=12;alt.metrics.urdu.primary.value=100;
assert.equal(progressRows(example)[0].pct,65);assert.equal(progressRows(example)[0].metric,'Skills mastered');assert.equal(progressRows({metrics:{math:{primary:{label:'Correct answers',value:800}}}})[0].known,false);
assert.equal(progressRows({metrics:{math:{primary:{label:'Other',value:1},details:[m('Skills mastered',0,40)]}}})[0].pct,0);
assert.equal(progressRows({metrics:{math:{primary:{label:'Other',value:1},details:[m('Skills mastered','Infinity',40)]}}})[0].known,false);
console.log('Pure chart data checks passed');
const root=path.resolve('docs'),types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{let f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)&&f!==root)return r.writeHead(403).end();if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f))return r.writeHead(404).end();r.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});await new Promise(r=>server.listen(8931,'127.0.0.1',r));const base='http://127.0.0.1:8931/',db={};let writes=0;
const app='export const initializeApp=()=>({});export const getApps=()=>[{}];export const getApp=()=>({});';
const auth='let cb;export const getAuth=()=>({});export const setPersistence=async()=>{};export const browserLocalPersistence={};const user=email=>({uid:email.startsWith("admin")?"admin":email.startsWith("other")?"other":"learner",email,displayName:email.split("@")[0],getIdTokenResult:async()=>({signInProvider:"password",claims:{email,email_verified:email.startsWith("admin")}})});export const onAuthStateChanged=(a,f)=>{cb=f;const e=sessionStorage.getItem("firebase:authUser:test-devices");queueMicrotask(()=>cb(e?user(e):null));return()=>{}};export const signInWithEmailAndPassword=async(a,e)=>{sessionStorage.setItem("firebase:authUser:test-devices",e);await cb(user(e));return{user:user(e)}};export const signOut=async()=>{sessionStorage.removeItem("firebase:authUser:test-devices");await cb(null)};';
const firestore='export const getFirestore=()=>({});export const doc=(d,...p)=>p.join("/");export const collection=doc;export const serverTimestamp=()=>Date.now();const req=async(ref,data)=>{const r=await fetch("/__qa-db",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ref,data})});if(!r.ok)throw Error("offline");return r.json()};export const setDoc=async(ref,data)=>{await req(ref,data)};export const getDocs=async(ref)=>({docs:Object.entries(await req(ref)).map(([id,v])=>({id,data:()=>v}))});export const onSnapshot=(ref,...args)=>{let active=true,last=null;const cb=args.find(f=>typeof f==="function");const run=async()=>{try{const data=await req(ref),finger=JSON.stringify(data);if(finger===last)return;last=finger;if(active)cb(ref==="progress"?{docs:Object.entries(data).map(([id,v])=>({id,data:()=>v}))}:{metadata:{fromCache:false,hasPendingWrites:false},data:()=>data})}catch{}};void run();const t=setInterval(run,250);return()=>{active=false;clearInterval(t)}};';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});let attempt=0;
async function device(email,w,h){const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<1000,isMobile:w<1000});const connection={online:true};if(email.startsWith('admin'))await ctx.addInitScript(()=>{const digest=crypto.subtle.digest.bind(crypto.subtle);crypto.subtle.digest=(alg,data)=>new TextDecoder().decode(data)==='admin@example.invalid'?Promise.resolve(Uint8Array.from('0d2feea74ec19a0ad8f04b0179ba82fcff7e442dc90ae6e4dab25ae7d981db09'.match(/../g).map(s=>parseInt(s,16))).buffer):digest(alg,data)});
 await ctx.route('**/*',async r=>{const u=new URL(r.request().url());if(u.pathname==='/__qa-db'){if(!connection.online)return r.fulfill({status:503,body:'offline'});const {ref,data}=JSON.parse(r.request().postData());if(data){const old=db[ref]||{};db[ref]={...old,...data,missionReports:{...(old.missionReports||{}),...(data.missionReports||{})}};writes++}const value=ref==='progress'?Object.fromEntries(Object.entries(db).filter(([k])=>k.startsWith('progress/')).map(([k,v])=>[k.split('/')[1],v])):ref==='dashboardSettings/experience'?{mode:'classic'}:db[ref]||{};return r.fulfill({contentType:'application/json',body:JSON.stringify(value)})}if(u.origin===new URL(base).origin)return r.continue();const body=u.pathname.endsWith('firebase-app.js')?app:u.pathname.endsWith('firebase-auth.js')?auth:u.pathname.endsWith('firebase-firestore.js')?firestore:null;return body?r.fulfill({contentType:'text/javascript',body}):r.abort()});
 const p=await ctx.newPage();p.setDefaultTimeout(15000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base,{waitUntil:'domcontentloaded'});await p.locator('#login input[name=email]').fill(email);await p.locator('#login input[name=password]').fill('dummy-password');await p.locator('#adult-account').check();await p.locator('#login button[type=submit]').click();await p.locator('#dashboard').waitFor();return {ctx,p,connection,errors};
}

const sample={missionIdentity:{name:'Sample learner (demo)',email:'learner@example.invalid'},missionReports:{phone:{payload:JSON.stringify(example),updatedAt:1767000000000},tablet:{payload:JSON.stringify(alt),updatedAt:1767000000000}}};
db['progress/learner']=sample;db['progress/blank']={missionIdentity:{name:'No recorded curriculum (demo)',email:'blank@example.invalid'},missionReports:{}};
const evidence=process.env.CHART_EVIDENCE;let checked=0;
const variants=[[390,844],[768,1024],[1366,768],[1920,1080]];
try{
 for(const [w,h] of variants){
  const d=await device('admin@example.invalid',w,h),p=d.p;
  await p.getByRole('button',{name:/Parent.*all learners/}).click();await p.locator('.apr-learner').filter({hasText:'learner@example.invalid'}).click();
  const charts=p.locator('.apr-visuals');await charts.waitFor();
  const maths=charts.locator('.apr-percentage-row[data-subject="math"]');
  await maths.getByText('65%',{exact:true}).waitFor();
  const allBars=await charts.locator('.apr-percentage-track[role=progressbar]').count();assert.equal(allBars,6);assert.equal(await charts.locator('svg .apr-radar-dot').count(),6);assert.equal(await charts.locator('.apr-radar-shape').count(),1);
  for(const theme of ['light','cream','mint','dusk','forest','midnight']){
   await p.evaluate(t=>{const s=document.getElementById('mission-theme');s.value=t;s.dispatchEvent(new Event('change',{bubbles:true}));},theme);
   const metric=await charts.evaluate(e=>{const s=e.querySelector('svg'),r=s.getBoundingClientRect(),b=e.getBoundingClientRect();const parse=x=>{const a=x.match(/[\d.]+/g);return a?.slice(0,3).map(Number)||[0,0,0]},l=x=>parse(x).map(n=>{let c=n/255;return c<=.04045?c/12.92:((c+.055)/1.055)**2.4}).reduce((a,b,i)=>a+b*[.2126,.7152,.0722][i],0),ratio=(a,b)=>{const vals=[l(a),l(b)].sort((a,b)=>a-b);return(vals[1]+.05)/(vals[0]+.05)};const c=e.querySelector('.apr-radar-card'),bar=e.querySelector('.apr-percentage-card'),label=e.querySelector('.apr-radar-label'),pct=e.querySelector('.apr-percentage-value');return{overflow:document.documentElement.scrollWidth-innerWidth,chartOverflow:e.scrollWidth-e.clientWidth,labels:[...s.querySelectorAll('text')].every(x=>{const a=x.getBoundingClientRect();return a.left>=b.left-1&&a.right<=b.right+1&&a.top>=r.top-1&&a.bottom<=r.bottom+1}),radarContrast:ratio(getComputedStyle(label).fill,getComputedStyle(c).backgroundColor),barContrast:ratio(getComputedStyle(pct).color,getComputedStyle(bar).backgroundColor),columns:getComputedStyle(e.querySelector('.apr-visual-panels')).gridTemplateColumns}});
   assert.ok(metric.overflow<=1&&metric.chartOverflow<=1&&metric.labels,JSON.stringify({w,h,theme,metric}));assert.ok(metric.radarContrast>=4.5&&metric.barContrast>=4.5,JSON.stringify({theme,metric}));checked++;
   if(evidence&&((w===1366&&theme==='forest')||(w===390&&theme==='light'))){await charts.locator('h2').evaluate(e=>e.textContent='Curriculum progress · DEMO');await charts.screenshot({path:path.join(evidence,w===1366?'Hamdaan-progress-charts-desktop.png':'Hamdaan-progress-charts-phone.png')});await charts.locator('h2').evaluate(e=>e.textContent='Curriculum progress');}
  }
  const devices=p.locator('.apr-filters select');await devices.selectOption('tablet');await maths.getByText('30%',{exact:true}).waitFor();assert.equal(await charts.locator('.apr-percentage-row[data-subject="urdu"] .apr-percentage-value').innerText(),'17%');
  await p.locator('.apr-filters input[type=date]').fill('2026-12-25');await p.locator('.apr-filters input[type=date]').dispatchEvent('change');await maths.getByText('30%',{exact:true}).waitFor();
  await p.locator('.apr-learner').filter({hasText:'blank@example.invalid'}).click();assert.equal(await charts.locator('.apr-radar-shape').count(),0);assert.equal(await charts.locator('.apr-percentage-value').filter({hasText:'Not recorded'}).count(),6);
  assert.deepEqual(d.errors,[]);console.log(w+'x'+h+' passed six themes, device switching, date filter, and missing-data state');await d.ctx.close();
 }
 console.log('PASS '+checked+' responsive/theme chart checks');
}finally{await browser.close();server.close()}
