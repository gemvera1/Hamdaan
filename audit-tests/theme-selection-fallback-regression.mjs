import assert from 'node:assert/strict';import {createRequire} from 'node:module';import http from 'node:http';import fs from 'node:fs';import path from 'node:path';import {adventureLabels} from '../docs/adventure-modes.js';const require=createRequire(import.meta.url),{chromium}=require(process.env.PLAYWRIGHT_PATH||'playwright');
const root=path.resolve('docs'),types={'.js':'text/javascript','.html':'text/html','.css':'text/css','.webp':'image/webp','.svg':'image/svg+xml'};
const server=http.createServer((q,r)=>{let f=path.resolve(root,'.'+decodeURIComponent(new URL(q.url,'http://localhost').pathname));if(!f.startsWith(root+path.sep)&&f!==root)return r.writeHead(403).end();if(fs.existsSync(f)&&fs.statSync(f).isDirectory())f=path.join(f,'index.html');if(!fs.existsSync(f))return r.writeHead(404).end();r.setHeader('Content-Type',types[path.extname(f)]||'application/octet-stream');fs.createReadStream(f).pipe(r)});await new Promise(r=>server.listen(8950,'127.0.0.1',r));const base='http://127.0.0.1:8950/',db={};let writes=0,denials=0;
const app='export const initializeApp=()=>({});export const getApps=()=>[{}];export const getApp=()=>({});';
const auth='let cb;export const getAuth=()=>({});export const setPersistence=async()=>{};export const browserLocalPersistence={};const user=email=>({uid:email.startsWith("admin")?"admin":email.startsWith("other")?"other":"learner",email,displayName:email.split("@")[0],getIdTokenResult:async()=>({signInProvider:"password",claims:{email,email_verified:email.startsWith("admin")}})});export const onAuthStateChanged=(a,f)=>{cb=f;const e=sessionStorage.getItem("firebase:authUser:test-devices");queueMicrotask(()=>cb(e?user(e):null));return()=>{}};export const signInWithEmailAndPassword=async(a,e)=>{sessionStorage.setItem("firebase:authUser:test-devices",e);await cb(user(e));return{user:user(e)}};export const signOut=async()=>{sessionStorage.removeItem("firebase:authUser:test-devices");await cb(null)};';
const firestore='export const getFirestore=()=>({});export const doc=(d,...p)=>p.join("/");export const collection=doc;export const serverTimestamp=()=>Date.now();const req=async(ref,data)=>{const r=await fetch("/__qa-db",{method:"POST",headers:{"Content-Type":"application/json"},body:JSON.stringify({ref,data})});if(!r.ok){const e=Error(r.status===403?"denied":"offline");e.code=r.status===403?"permission-denied":"unavailable";throw e;}return r.json()};export const setDoc=async(ref,data)=>{await req(ref,data)};export const getDocs=async(ref)=>({docs:Object.entries(await req(ref)).map(([id,v])=>({id,data:()=>v}))});export const onSnapshot=(ref,...args)=>{let active=true,last=null;const cb=args.find(f=>typeof f==="function");const run=async()=>{try{const data=await req(ref),finger=JSON.stringify(data);if(finger===last)return;last=finger;if(active)cb(ref==="progress"?{docs:Object.entries(data).map(([id,v])=>({id,data:()=>v}))}:{metadata:{fromCache:false,hasPendingWrites:false},data:()=>data})}catch{}};void run();const t=setInterval(run,250);return()=>{active=false;clearInterval(t)}};';
const browser=await chromium.launch({executablePath:process.env.CHROME_PATH});let attempt=0;
async function device(email,w,h){const ctx=await browser.newContext({viewport:{width:w,height:h},hasTouch:w<1000,isMobile:w<1000});const connection={online:true};if(email.startsWith('admin'))await ctx.addInitScript(()=>{const digest=crypto.subtle.digest.bind(crypto.subtle);crypto.subtle.digest=(alg,data)=>new TextDecoder().decode(data)==='admin@example.invalid'?Promise.resolve(Uint8Array.from('0d2feea74ec19a0ad8f04b0179ba82fcff7e442dc90ae6e4dab25ae7d981db09'.match(/../g).map(s=>parseInt(s,16))).buffer):digest(alg,data)});
 await ctx.route('**/*',async r=>{const u=new URL(r.request().url());if(u.pathname==='/__qa-db'){if(!connection.online)return r.fulfill({status:503,body:'offline'});const {ref,data}=JSON.parse(r.request().postData());if(ref==='dashboardSettings/experience'&&data&&!['classic','star','grow'].includes(data.mode)){denials++;return r.fulfill({status:403,body:'denied'})}if(data){const old=db[ref]||{};db[ref]={...old,...data,missionReports:{...(old.missionReports||{}),...(data.missionReports||{})}};writes++}const value=ref==='progress'?Object.fromEntries(Object.entries(db).filter(([k])=>k.startsWith('progress/')).map(([k,v])=>[k.split('/')[1],v])):ref==='dashboardSettings/experience'?(db[ref]||{mode:'classic'}):db[ref]||{};return r.fulfill({contentType:'application/json',body:JSON.stringify(value)})}if(u.origin===new URL(base).origin)return r.continue();const body=u.pathname.endsWith('firebase-app.js')?app:u.pathname.endsWith('firebase-auth.js')?auth:u.pathname.endsWith('firebase-firestore.js')?firestore:null;return body?r.fulfill({contentType:'text/javascript',body}):r.abort()});
 const p=await ctx.newPage();p.setDefaultTimeout(15000);const errors=[];p.on('pageerror',e=>errors.push(e.message));await p.goto(base,{waitUntil:'domcontentloaded'});await p.locator('#login input[name=email]').fill(email);await p.locator('#login input[name=password]').fill('dummy-password');await p.locator('#adult-account').check();await p.locator('#login button[type=submit]').click();await p.locator('#dashboard').waitFor();return {ctx,p,connection,errors};
}



try{
 const parent=await device('admin@example.invalid',390,844),learner=await device('learner@example.invalid',768,1024);
 await parent.p.getByRole('button',{name:/Parent.*all learners/}).click();
 const menu=parent.p.locator('#experience-shared-choice');await menu.waitFor();
 // Backend mimics a legacy settings allow-list. Every new selection is rejected
 // as a shared setting; it must nevertheless persist as a local appearance.
 for(const mode of Object.keys(adventureLabels).filter(x=>!['classic','star','grow'].includes(x))){
  await menu.selectOption(mode);
  await parent.p.waitForFunction(m=>document.documentElement.dataset.adventure===m,mode);
  await parent.p.locator('#experience-control small').getByText(/Firebase rejected the shared setting/).waitFor().catch(()=>parent.p.waitForFunction(()=>document.querySelector('#experience-control small').textContent.includes('Firebase rejected the shared setting')));
  assert.equal(await menu.inputValue(),mode);assert.equal(await parent.p.evaluate(()=>localStorage.getItem('hamdaan.homeStyle.local')),mode);
  assert.equal(await learner.p.evaluate(()=>document.documentElement.dataset.adventure),'classic');
  await parent.p.getByRole('button',{name:'Open selected theme'}).click();
  await parent.p.locator('#experience .scene').waitFor();assert.equal(await parent.p.locator('#experience .places button').count(),6);
  await parent.p.getByRole('button',{name:/Parent.*all learners/}).click();
  console.log(mode+' applied immediately, shared write denied safely');
 }
 assert.equal(denials,8);
 // A fresh load on the same phone must retain the explicitly local choice.
 await parent.p.reload({waitUntil:'domcontentloaded'});await parent.p.locator('#experience .scene').waitFor();assert.equal(await parent.p.evaluate(()=>document.documentElement.dataset.adventure),'agent');
 // A separate signed-in learner can select a local theme without any cloud
 // write, and can return to following the parent’s synchronized choice.
 const controls=learner.p.locator('#experience-device-control');await controls.locator('summary').click();
 const before=writes;await controls.locator('select').selectOption('space');await learner.p.waitForFunction(()=>document.documentElement.dataset.adventure==='space');
 assert.equal(await learner.p.evaluate(()=>localStorage.getItem('hamdaan.homeStyle.local')),'space');assert.equal(denials,8);
 await learner.p.reload({waitUntil:'domcontentloaded'});await learner.p.locator('#experience .scene').waitFor();assert.equal(await learner.p.evaluate(()=>document.documentElement.dataset.adventure),'space');
 await controls.locator('summary').click();await controls.locator('select').selectOption('follow');await learner.p.waitForFunction(()=>document.documentElement.dataset.adventure==='classic');
 // The legacy-compatible shared save still works, and clears local override.
 await parent.p.getByRole('button',{name:/Parent.*all learners/}).click();await menu.selectOption('grow');await parent.p.waitForFunction(()=>document.querySelector('#experience-control small').textContent.includes('Saved for all devices'));
 await learner.p.waitForFunction(()=>document.documentElement.dataset.adventure==='grow');
 assert.equal(db['dashboardSettings/experience'].mode,'grow');assert.equal(await parent.p.evaluate(()=>localStorage.getItem('hamdaan.homeStyle.local')),null);
 assert.deepEqual(parent.errors,[]);assert.deepEqual(learner.errors,[]);
 console.log('PASS: all 8 denied cloud themes display locally and persist after reload, local learner choice is isolated, Follow shared theme and valid shared writes work.');
}finally{await browser.close();server.close()}
