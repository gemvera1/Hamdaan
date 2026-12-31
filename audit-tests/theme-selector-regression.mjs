import assert from 'node:assert/strict';import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {adventureLabels} from '../docs/adventure-modes.js';const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const root=path.resolve('docs'),types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{let f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)&&f!==root)return r.writeHead(403).end();if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f))return r.writeHead(404).end();r.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});await new Promise(r=>server.listen(8943,'127.0.0.1',r));const base='http://127.0.0.1:8943/',db={};let writes=0;
const app='export const initializeApp=()=>({});export const getApps=()=>[{}];export const getApp=()=>({});';
const auth='let cb;export const getAuth=()=>({});export const setPersistence=async()=>{};export const browserLocalPersistence={};const user=email=>({uid:email.startsWith("admin")?"admin":email.startsWith("other")?"other":"learner",email,displayName:email.split("@")[0],getIdTokenResult:async()=>({signInProvider:"password",claims:{email,email_verified:email.startsWith("admin")}})});export const onAuthStateChanged=(a,f)=>{cb=f;const e=sessionStorage.getItem("firebase:authUser:test-devices");queueMicrotask(()=>cb(e?user(e):null));return()=>{}};export const signInWithEmailAndPassword=async(a,e)=>{sessionStorage.setItem("firebase:authUser:test-devices",e);await cb(user(e));return{user:user(e)}};export const signOut=async()=>{sessionStorage.removeItem("firebase:authUser:test-devices");await cb(null)};';
const firestore='export const getFirestore=()=>({});export const doc=(d,...p)=>p.join("/");export const collection=doc;export const serverTimestamp=()=>Date.now();const req=async(ref,data)=>{const r=await fetch("/__qa-db",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ref,data})});if(!r.ok)throw Error("offline");return r.json()};export const setDoc=async(ref,data)=>{await req(ref,data)};export const getDocs=async(ref)=>({docs:Object.entries(await req(ref)).map(([id,v])=>({id,data:()=>v}))});export const onSnapshot=(ref,...args)=>{let active=true,last=null;const cb=args.find(f=>typeof f==="function");const run=async()=>{try{const data=await req(ref),finger=JSON.stringify(data);if(finger===last)return;last=finger;if(active)cb(ref==="progress"?{docs:Object.entries(data).map(([id,v])=>({id,data:()=>v}))}:{metadata:{fromCache:false,hasPendingWrites:false},data:()=>data})}catch{}};void run();const t=setInterval(run,250);return()=>{active=false;clearInterval(t)}};';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});let attempt=0;
async function device(email,w,h){const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<1000,isMobile:w<1000});const connection={online:true};if(email.startsWith('admin'))await ctx.addInitScript(()=>{const digest=crypto.subtle.digest.bind(crypto.subtle);crypto.subtle.digest=(alg,data)=>new TextDecoder().decode(data)==='admin@example.invalid'?Promise.resolve(Uint8Array.from('0d2feea74ec19a0ad8f04b0179ba82fcff7e442dc90ae6e4dab25ae7d981db09'.match(/../g).map(s=>parseInt(s,16))).buffer):digest(alg,data)});
 await ctx.route('**/*',async r=>{const u=new URL(r.request().url());if(u.pathname==='/__qa-db'){if(!connection.online)return r.fulfill({status:503,body:'offline'});const {ref,data}=JSON.parse(r.request().postData());if(data){const old=db[ref]||{};db[ref]={...old,...data,missionReports:{...(old.missionReports||{}),...(data.missionReports||{})}};writes++}const value=ref==='progress'?Object.fromEntries(Object.entries(db).filter(([k])=>k.startsWith('progress/')).map(([k,v])=>[k.split('/')[1],v])):ref==='dashboardSettings/experience'?(db[ref]||{mode:'classic'}):db[ref]||{};return r.fulfill({contentType:'application/json',body:JSON.stringify(value)})}if(u.origin===new URL(base).origin)return r.continue();const body=u.pathname.endsWith('firebase-app.js')?app:u.pathname.endsWith('firebase-auth.js')?auth:u.pathname.endsWith('firebase-firestore.js')?firestore:null;return body?r.fulfill({contentType:'text/javascript',body}):r.abort()});
 const p=await ctx.newPage();p.setDefaultTimeout(15000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base,{waitUntil:'domcontentloaded'});await p.locator('#login input[name=email]').fill(email);await p.locator('#login input[name=password]').fill('dummy-password');await p.locator('#adult-account').check();await p.locator('#login button[type=submit]').click();await p.locator('#dashboard').waitFor();return {ctx,p,connection,errors};
}


const m=(label,value,total)=>({label,value,total});
const example={metrics:{
 math:{primary:{label:'Correct answers',value:800},details:[m('Skills mastered',26,40)]},
 science:{primary:m('Activities completed',62,120),details:[]},
 english:{primary:m('Sessions completed',55,180),details:[m('SLOs practised',123,167)]},
 urdu:{primary:m('Words recalled',232,579),details:[]},
 islamic:{primary:m('Lessons completed',18,23),details:[]},
 pakistan:{primary:m('Chapters with stars',10,20),details:[m('Activities completed',48,100)]}
 },history:{'2026-12-25':{math:{seconds:600,count:10,recent:[]}},'2026-12-29':{science:{seconds:200,count:3,recent:[]}}}};

db['progress/admin']={missionIdentity:{name:'Demo parent',email:'admin@example.invalid'},missionReports:{sample:{payload:JSON.stringify(example),updatedAt:1767000000000}}};
try{
 const parent=await device('admin@example.invalid',1366,768),learner=await device('learner@example.invalid',390,844);
 await parent.p.evaluate(()=>{localStorage.setItem('mission.preview.last','math');const s=document.getElementById('mission-mascot');s.value='green';s.dispatchEvent(new Event('change',{bubbles:true}));});
 await parent.p.getByRole('button',{name:/Parent.*all learners/}).click();
 const menu=parent.p.locator('#experience-control select');await menu.waitFor();
 assert.equal(await menu.locator('option').count(),11);
 const modes=Object.keys(adventureLabels);
 for(const mode of modes){
  await menu.selectOption(mode);
  await parent.p.waitForFunction(m=>document.documentElement.dataset.adventure===m,mode);
  await learner.p.waitForFunction(m=>document.documentElement.dataset.adventure===m,mode);
  assert.equal(db['dashboardSettings/experience']?.mode,mode);
  const chart=parent.p.locator('.apr-visuals');await chart.waitFor();assert.equal(await chart.locator('.apr-percentage-row').count(),6);
  const contrast=await chart.evaluate(e=>{const lum=s=>{const c=s.match(/[\d.]+/g).slice(0,3).map(n=>+n/255).map(n=>n<=.04045?n/12.92:((n+.055)/1.055)**2.4);return .2126*c[0]+.7152*c[1]+.0722*c[2]},ratio=(a,b)=>{const z=[lum(a),lum(b)].sort((x,y)=>x-y);return(z[1]+.05)/(z[0]+.05)};return {radar:ratio(getComputedStyle(e.querySelector('.apr-radar-label')).fill,getComputedStyle(e.querySelector('.apr-radar-card')).backgroundColor),bar:ratio(getComputedStyle(e.querySelector('.apr-percentage-value')).color,getComputedStyle(e.querySelector('.apr-percentage-card')).backgroundColor)}});assert.ok(contrast.radar>=4.5&&contrast.bar>=4.5,mode+' '+JSON.stringify(contrast));

  if(mode!=='classic'){await learner.p.locator('#experience .scene').waitFor();assert.equal(await learner.p.locator('#experience .places button').count(),6)}

  if(process.env.THEME_EVIDENCE&&['voyage','race','block','space','cyber','library','time','agent'].includes(mode)){
   await parent.p.getByRole('button',{name:'Learn',exact:true}).click();await parent.p.locator('#experience .scene').waitFor();
   const math=parent.p.locator('#experience .places [data-world="math"]');if(await math.getAttribute('aria-pressed')!=='true'){await math.click();if(mode==='block'){await parent.p.locator('#focus-home').click();await parent.p.locator('#dashboard').waitFor()}}await parent.p.locator('.hero-progress-value').getByText('65%',{exact:true}).waitFor();
   await parent.p.locator('#brand').evaluate(e=>e.dataset.adventureSubtitle='DEMO – SAMPLE CURRICULUM PROGRESS');await parent.p.evaluate(()=>window.scrollTo(0,0));await parent.p.screenshot({fullPage:true,path:path.join(process.env.THEME_EVIDENCE,'Hamdaan-'+mode+'-parent-demo.png'),animations:'disabled'});
   await parent.p.getByRole('button',{name:/Parent.*all learners/}).click();
  }
  console.log(mode+' parent choice propagated to another signed-in browser');
 }
 await learner.p.getByRole('button',{name:'My progress',exact:true}).click();await learner.p.locator('.apr-visuals').waitFor();assert.equal(await learner.p.locator('.apr-percentage-row').count(),6);
 assert.deepEqual(parent.errors,[]);assert.deepEqual(learner.errors,[]);
 console.log('PASS: shared parent setting propagated, personal progress remained available (mock backend)');
}finally{await browser.close();server.close()}
