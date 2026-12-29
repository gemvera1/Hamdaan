import assert from 'node:assert/strict';
import fs from 'node:fs';
import vm from 'node:vm';
const read=p=>fs.readFileSync('docs/'+p,'utf8');
const manifest=JSON.parse(read('manifest.webmanifest'));
assert.equal(manifest.scope,'./');
assert.equal(manifest.start_url,'./');
assert.equal(manifest.display,'standalone');
for(const icon of manifest.icons){
  const data=fs.readFileSync('docs/'+icon.src);
  const [w,h]=icon.sizes.split('x').map(Number);
  assert.equal(data.readUInt32BE(16),w);
  assert.equal(data.readUInt32BE(20),h);
}
assert.match(read('index.html'),/rel="manifest" href="manifest\.webmanifest(?:\?[^"]*)?"/);
assert.match(read('index.html'),/src="hosted.js\?v=20261229-theme-fix1"/);
for(const subject of ['islamic-studies','urdu','math-explorer','pakistan','wonderlab','english']){
  assert.ok(fs.existsSync('docs/'+subject+'/index.html'));
  assert.match(read('index.html'),new RegExp('href="'+subject+'/'));
}
async function checkInstall(userAgent,platform,maxTouchPoints,expected){
  const handlers=new Map(),els=new Map();
  const mk=()=>({hidden:true,open:false,textContent:'',events:{},addEventListener(k,v){this.events[k]=v},replaceChildren(...v){this.children=v},showModal(){this.open=true},close(){this.open=false}});
  for(const id of ['app-install-button','app-install-dialog','app-install-instructions','app-install-platform','app-copy-link','app-copy-status','app-install-close'])els.set(id,mk());
  let registration;
  const dialog=els.get('app-install-dialog');
  const navigator={userAgent,platform,maxTouchPoints,serviceWorker:{register:async(...args)=>{registration=args}},clipboard:{writeText:async()=>{}}};
  const window={isSecureContext:true,matchMedia:()=>({matches:false,addEventListener(){}}),addEventListener:(k,v)=>handlers.set(k,v)};
  vm.runInNewContext(read('app-install.js'),{document:{currentScript:{src:'https://example.test/Hamdaan/app-install.js?v=1'},getElementById:id=>els.get(id),createElement:mk},window,navigator,location:{href:'https://example.test/Hamdaan/?guest=1'},URL});
  assert.equal(els.get('app-install-button').hidden,false);
  assert.equal(registration[0],'https://example.test/Hamdaan/app-worker.js');
  assert.equal(registration[1].scope,'./');
  await els.get('app-install-button').events.click();
  assert.equal(dialog.open,true);
  assert.ok(els.get('app-install-platform').textContent.includes(expected));
  assert.equal(els.get('app-install-instructions').children.length,3);
  els.get('app-install-close').events.click();assert.equal(dialog.open,false);
  let called=false;handlers.get('beforeinstallprompt')({preventDefault(){},async prompt(){called=true},userChoice:Promise.resolve({outcome:'accepted'})});
  await els.get('app-install-button').events.click();assert.equal(called,true);assert.equal(dialog.open,false);
  handlers.get('appinstalled')();assert.equal(els.get('app-install-button').hidden,true);
}
await checkInstall('Android','Linux',3,'Android');
await checkInstall('iPad','iPad',5,'iPhone or iPad');
await checkInstall('Mozilla','MacIntel',5,'iPhone or iPad');
await checkInstall('Chrome','Win32',0,'computer');
const events={},cached=[],deleted=[];let online=true;
const self={registration:{scope:'https://example.test/Hamdaan/'},clients:{claim:async()=>{}},addEventListener:(k,f)=>events[k]=f};
const caches={open:async()=>({add:async request=>cached.push(request.url)}),keys:async()=>['unrelated-cache','hamdaan-install-offline-v0','hamdaan-install-offline-v1'],delete:async k=>deleted.push(k),match:async u=>new Response('OFFLINE:'+u)};
vm.runInNewContext(read('app-worker.js'),{self,caches,URL,Request,Response,fetch:async()=>{if(!online)throw Error('offline');return new Response('LIVE')}});
async function waits(name){let work;events[name]({waitUntil(p){work=p}});await work}
await waits('install');assert.deepEqual(cached,['https://example.test/Hamdaan/app-offline.html']);
await waits('activate');assert.deepEqual(deleted,['hamdaan-install-offline-v0']);
async function request(url,method='GET',mode='navigate'){let result;events.fetch({request:{url,method,mode},respondWith(p){result=p}});return result?await(await result).text():undefined}
assert.equal(await request('https://example.test/Hamdaan/?guest=1'),'LIVE');
assert.equal(await request('https://example.test/Mahbir/'),undefined);
assert.equal(await request('https://firebase.test/token'),undefined);
assert.equal(await request('https://example.test/Hamdaan/','POST'),undefined);
assert.equal(await request('https://example.test/Hamdaan/hosted.js','GET','cors'),undefined);
online=false;assert.equal(await request('https://example.test/Hamdaan/'),'OFFLINE:https://example.test/Hamdaan/app-offline.html');
console.log('PASS: manifest and icon sizes, six original subject routes, install prompt and instructions on Android/iOS/desktop, service worker scope, non-cache policy and offline fallback.');
