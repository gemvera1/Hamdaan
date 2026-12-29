/* Picture scenes: tap the picture, hear and read. */
(() => {
const SITE=[["أَسْتَغْفِرُ اللّٰهَ", "TR:Allah is the Greatest."], ["جَزَاكَ اللّٰهُ خَيْرًا", "TR:I seek forgiveness from Allah."], ["كُلُّ مَعْرُوفٍ صَدَقَةٌ", "TR:“A good word is charity.” (Sahih al-Bukhari, Hadith 3371)"], ["اللَّهُمَّ بَارِكْ لَنَا فِيهِ وَأَطْعِمْنَا خَيْرًا مِنْهُ", "Before/For food:"], ["اللَّهُمَّ بَارِكْ لَنَا فِيهِ وَزِدْنَا مِنْهُ", "For milk:"], ["بِسْمِ اللّٰهِ وَعَلٰى بَرَكَةِ اللّٰهِ", "Before eating (alternative):"], ["الْحَمْدُ لِلّٰهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ", "After eating:"], ["الْعَزِيزُ", "Al-Muhaymin: Guardian and Protector (نگہبانی اور حفاظت فرمانے والا)"], ["الْخَبِيرُ", "Al-Aziz: Honorable, Exalted, and Dominant (عزت، بزرگی اور غلبہ والا)"], ["الْبَارِئُ", "Al-Khaliq: Creator (پیدا کرنے والا)"], ["وَاعْتَصِمُوا بِاللّٰهِ هُوَ مَوْلَاكُمْ فَنِعْمَ الْمَوْلَىٰ وَنِعْمَ النَّصِيرُ", "TR:Surah Luqman 13: Indeed, Shirk is a tremendous injustice."], ["أَنْفِقُوا مِنْ طَيِّبَاتِ مَا كَسَبْتُمْ", "Quranic verse (Page 13): AR below."], ["وَإِذَا نَادَيْتُمْ إِلَى الصَّلَاةِ اتَّخَذُوهَا هُزُوًا وَلَعِبًا", "Satan flees when he hears the Adhan."], ["وَعَاشِرُوهُنَّ بِالْمَعْرُوفِ", "Domestic life: mutual love, trust, and mercy between husband and wife."], ["قُلْنَا يَا نَارُ كُونِي بَرْدًا وَسَلَامًا عَلَىٰ إِبْرَاهِيمَ", "The people threw him into the fire; Allah commanded:"], ["ثَانِيَ اثْنَيْنِ إِذْ هُمَا فِي الْغَارِ", "Sole companion in the Cave of Thawr (Surah At-Tawbah 40):"], ["هَٰذَا يَوْمُ يَنْفَعُ الصَّادِقِينَ صِدْقُهُمْ", "Surah Al-Ahzab 70."], ["يَا أَيُّهَا الَّذِينَ آمَنُوا اتَّقُوا اللّٰهَ وَكُونُوا مَعَ الصَّادِقِينَ", "Surah Al-Ma’idah 119."], ["وَلَا تَلْبِسُوا الْحَقَّ بِالْبَاطِلِ وَتَكْتُمُوا الْحَقَّ وَأَنْتُمْ تَعْلَمُونَ", "Surah At-Tawbah 119."], ["إِنَّمَا يَفْتَرِي الْكَذِبَ الَّذِينَ لَا يُؤْمِنُونَ بِآيَاتِ اللَّهِ", "Surah Al-Baqarah 42."], ["إِنَّ اللّٰهَ يُحِبُّ التَّوَّابِينَ وَيُحِبُّ الْمُتَطَهِّرِينَ", "Surah An-Nahl 105."]];
let au=new Audio(),run=0,prayerObjectUrl,prayerTimer,activeRecording;
function finishRecording(save=false){
 const entry=activeRecording;if(!entry)return;
 activeRecording=null;entry.save=save;clearTimeout(entry.timer);entry.observer?.disconnect();
 try{if(entry.recorder.state!=="inactive")entry.recorder.stop()}catch{entry.save=false}
 entry.stream.getTracks().forEach(track=>track.stop());
}
const stop=()=>{
  run++;finishRecording(false);
  clearTimeout(prayerTimer);
  au.onended=au.onerror=au.onplaying=null;
  au.pause();
  if(prayerObjectUrl){URL.revokeObjectURL(prayerObjectUrl);prayerObjectUrl=null;}
  window.speechSynthesis&&speechSynthesis.cancel();
};
const say=(t,done)=>{stop();if(!window.speechSynthesis||typeof window.SpeechSynthesisUtterance!=='function'){done&&done();return;}const u=new SpeechSynthesisUtterance(t);u.lang='ar-SA';u.rate=.75;u.onend=done||null;speechSynthesis.speak(u);};
const quran=(s,n,f=1,done)=>{stop();const me=run;let a=f;const next=()=>{if(me!==run)return;if(a>n){done&&done();return;}au.src=`https://everyayah.com/data/Alafasy_128kbps/${String(s).padStart(3,'0')}${String(a++).padStart(3,'0')}.mp3`;au.onended=next;au.play().catch(()=>{});};next();};
const HELP={Takbir:['takbir','Allahu Akbar','Allah is the Greatest.'],Sana:['sana','Subhanaka Allahumma wa bihamdika, wa tabarakasmuka, wa ta‘ala jadduka, wa la ilaha ghairuk','Glory and praise be to You, O Allah. Blessed is Your name and high is Your majesty; there is no god but You.'],'Ta‘awwuz':['taawwuz','A‘udhu billahi minash-shaitanir-rajim','I seek Allah’s protection from Satan.'],'Three times':['','',''],Rising:['qawmah','Sami‘allahu liman hamidah. Rabbana lakal hamd.',''],'Between sajdahs':['rabbighfir','Rabbighfir li','My Lord, forgive me.'],Tashahhud:['tashahhud','','Greetings and prayers are for Allah, peace on the Prophet and on us, and we bear witness to Allah and His Messenger.'],Durood:['durood','','We ask Allah to bless Muhammad ﷺ and his family, as He blessed Ibrahim and his family.'],Salam:['salam','Assalamu alaikum wa rahmatullah','Peace and Allah’s mercy be upon you.']};
/* Salah clips are bundled locally except the teaching clip between sajdahs. */
const localPrayerKeys=[
  "takbir","sana","taawwuz","bismillah","ruku","qawmah","sujud","tashahhud","durood","salam","rabbana-atina"
];
const NAMAZ_AUDIO={
  ...Object.fromEntries(localPrayerKeys.map(key=>[key,"audio/salah/"+key+".mp3"])),
  rabbighfir:"https://static.lifewithallah.com/file/LifeWithAllah/main/10-Salah/100.mp3"
};
const NO_PRAYER_AUDIO="Recording unavailable. Try again or play a family recording.";
const familyClips=new Map();
function familyClip(key) {
  if(!familyClips.has(key)){
    familyClips.set(key,store('readonly',o=>o.get(key)).then(value=>{familyClips.set(key,value||null);return value;},()=>{familyClips.set(key,null);return null;}));
  }
  return familyClips.get(key);
}
const store=(mode,fn)=>new Promise((res,rej)=>{
 try{const o=indexedDB.open('noor-rec',1);o.onupgradeneeded=()=>o.result.createObjectStore('r');o.onerror=()=>rej(o.error||Error('Storage unavailable'));o.onsuccess=()=>{
  const db=o.result;let tx,req;try{tx=db.transaction('r',mode);req=fn(tx.objectStore('r'))}catch(e){db.close();rej(e);return}
  tx.oncomplete=()=>{const result=req.result;db.close();res(result)};
  tx.onabort=tx.onerror=()=>{const e=tx.error||Error('Storage unavailable');db.close();rej(e)};
 };}catch(e){rej(e)}
});
HELP.Tasmiyah=['bismillah','Bismillahi r-Rahmani r-Rahim','In the name of Allah, the Most Compassionate, the Most Merciful.'];
HELP['Rabbana atina']=['rabbana-atina','Rabbana atina fid-dunya hasanatan wa fil-akhirati hasanatan wa qina ‘adhaban-nar',''];
const keyOf=(label,t)=>t.includes('الْعَظِيمِ')?'ruku':t.includes('الْأَعْلٰى')?'sujud':(HELP[label]||[])[0];
const recite=(key,done,failed)=>{
  stop();
  const me=run;
  function play(blob) {
    if(me!==run)return;
    const original=NAMAZ_AUDIO[key];
    if(!blob&&!original){failed?.();return;}
    if(blob)prayerObjectUrl=URL.createObjectURL(blob);
    let reported=false;
    const fail=()=>{
      if(me!==run||reported)return;
      reported=true;
      stop();
      failed?.();
    };
    let remaining=!blob&&(key==='ruku'||key==='sujud')?3:1;
    au.onended=()=>{
      if(me!==run)return;
      clearTimeout(prayerTimer);
      if(--remaining>0){au.currentTime=0;au.play().catch(fail);}
      else done?.();
    };
    au.onerror=fail;
    au.onplaying=()=>clearTimeout(prayerTimer);
    au.src=prayerObjectUrl||original;
    prayerTimer=setTimeout(fail,12000);
    au.play().catch(fail);
  }
  const clip=familyClip(key);
  if(clip instanceof Promise)clip.then(play);
  else play(clip);
};
function recorder(out,k){
 const pop=document.querySelector('.pop');if(!pop||!navigator.mediaDevices||!window.MediaRecorder||!k)return;
 const b=document.createElement('button'),remove=document.createElement('button'),status=document.createElement('p');
 b.type=remove.type='button';b.className=remove.className='btn alt sm';b.dataset.familyRecord=k;remove.dataset.familyDelete=k;
 b.textContent='Record a family voice';remove.textContent='Remove saved recording';remove.hidden=true;remove.style.display="none";status.setAttribute('role','status');
 status.textContent='Optional: ask a grown-up first. A recording stays in this browser.';pop.append(b,remove,status);
 Promise.resolve(familyClip(k)).then(clip=>{if(b.isConnected){remove.hidden=!clip;remove.style.display=clip?"":"none"}});
 remove.onclick=async()=>{if(activeRecording)return;if(!confirm('Remove this saved voice recording from this browser?'))return;
  try{await store('readwrite',o=>o.delete(k));familyClips.set(k,null);remove.hidden=true;remove.style.display="none";status.textContent='Recording removed.'}catch{status.textContent='Could not remove the recording. Try again.'}
 };
 b.onclick=async()=>{
  if(activeRecording?.button===b){finishRecording(true);return;}
  if(!confirm('Ask a grown-up and every person being recorded for permission. Your recording will stay in this browser, is optional, and you can remove it later. Start recording?'))return;
  stop();let request=run,stream; b.disabled=true;status.textContent='Waiting for microphone permission.';
  try{
   stream=await navigator.mediaDevices.getUserMedia({audio:true});
   if(request!==run||!b.isConnected||document.hidden){stream.getTracks().forEach(track=>track.stop());return;}
   const m=new MediaRecorder(stream),bits=[],entry={recorder:m,stream,button:b,save:false,timer:null,observer:null};activeRecording=entry;
   m.ondataavailable=e=>{if(e.data?.size)bits.push(e.data)};
   m.onerror=()=>{if(activeRecording===entry)finishRecording(false);status.textContent='Microphone recording could not finish.'};
   m.onstop=async()=>{
    stream.getTracks().forEach(track=>track.stop());clearTimeout(entry.timer);entry.observer?.disconnect();if(activeRecording===entry)activeRecording=null;
    b.textContent='Record a family voice';b.disabled=false;remove.disabled=false;
    if(!entry.save){status.textContent='Recording cancelled. Nothing new was saved.';return;}
    const clip=new Blob(bits,{type:m.mimeType});if(!clip.size){status.textContent='No recording was captured. Try again.';return;}
    try{await store('readwrite',o=>o.put(clip,k));familyClips.set(k,clip);remove.hidden=false;remove.style.display="";status.textContent='Recording saved in this browser.'}
    catch{status.textContent='Recording could not be saved. Try again.'}
   };
   entry.observer=new MutationObserver(()=>{if(!b.isConnected&&activeRecording===entry)finishRecording(false)});entry.observer.observe(document.body,{childList:true,subtree:true});
   m.start();b.disabled=false;remove.disabled=true;b.textContent='Stop and save recording';status.textContent='Recording now. Tap Stop and save within 60 seconds, or leave to cancel.';
   entry.timer=setTimeout(()=>{if(activeRecording===entry)finishRecording(false)},60000);
  }catch{stream?.getTracks().forEach(track=>track.stop());if(activeRecording?.button===b)finishRecording(false);status.textContent='Microphone not available. You can still listen and learn.'}
  finally{b.disabled=false;}
 };
}
const R={quran:['📖','Quran recitation','extra/49.webp'],salat:['🕌','Pray with me','scenes/pray-qiyam.webp'],duas:['🤲','Duas at the table','scenes/eating.webp'],pillars:['🏛️','Pillars of Islam','scenes/pillars.webp'],namaz:['🚶','My namaz journey','story2/adhan-4.webp'],rights:['🤝','Hamdaan and people','scenes/hamdaan.webp']};
const link=(h,t)=>`<a class="btn" href="#/${h}">${t}</a>`;
let at=null;
const info=(out,html)=>{out.hidden=true;document.querySelectorAll('.pop').forEach(p=>p.remove());if(!at)return;const d=document.createElement('div');d.className='pop';d.setAttribute('role','status');d.innerHTML=`<button type="button" class="x" aria-label="Close">✕</button>${html}`;const c=v=>Math.min(72,Math.max(28,parseFloat(v)))+'%';d.style.left=c(at.style.left||'50');d.style.top=c(at.style.top||'55');at.after?.(d);if(!at.classList.contains('node'))at.closest('.house').append(d);d.querySelector('.x').onclick=()=>{stop();d.remove();};d.scrollIntoView({block:'nearest'});};
/* one big picture, labelled dots around it; items: [label, small text, action or route] */
function map(el,img,items,tone){
 const n=items.length,left=Math.ceil(n/2);
 const pts=items.map((_,i)=>{const L=i<left,c=L?left:n-left,k=L?i:i-left,y=c>1?12+k*76/(c-1):50;return{L,x:L?13:87,y,ax:L?35:65,ay:22+y*.56};});
 el.insertAdjacentHTML('beforeend',`<div class="mind ${tone}"><img class="core" src="img/${img}" alt=""><svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true">${pts.map(p=>`<path d="M${p.x} ${p.y}C50 ${p.y} ${p.L?22:78} ${p.ay} ${p.ax} ${p.ay}"/>`).join('')}</svg>${pts.map(p=>`<i style="left:${p.ax}%;top:${p.ay}%"></i>`).join('')}${items.map((t,i)=>`<button type="button" class="node" style="left:${pts[i].x}%;top:${pts[i].y}%"><b>${t[0]}</b>${t[1]?`<small>${t[1]}</small>`:''}</button>`).join('')}</div>`);
 const box=el.lastElementChild;box.querySelectorAll('.node').forEach((b,i)=>b.onclick=()=>{const a=items[i][2];if(typeof a==='string'){location.hash='#/'+a;return;}box.querySelectorAll('.node').forEach(x=>x.classList.toggle('on',x===b));at=b;a();});
}
const V={
quran(el,out){
 const tell=(t,x)=>()=>info(out,`<h3>${t}</h3><p>${x}</p>`);
 map(el,'extra/49.webp',[['Surahs to memorise','Open the Rehl of surahs','hifz'],['First surah','Al-Fatihah','surah/1'],['Ayahs','The verses',tell('Ayahs','Each surah is made of verses called ayahs.')],['114 surahs','See and listen','surahs'],['7 manzils','A week’s reading',tell('7 manzils','The Quran is divided into seven portions so it can be finished in a week.')],['30 paras','Equal parts',tell('30 paras','The Quran is divided into 30 parts, called paras, for daily reading.')],['Last surah','An-Nas','surah/114']],'night');
},
hifz(el){map(el,'extra/49.webp',[[1,'Al-Fatihah'],[108,'Al-Kawthar'],[109,'Al-Kafirun'],[110,'An-Nasr'],[111,'Al-Masad (Lahab)'],[112,'Al-Ikhlas'],[113,'Al-Falaq'],[114,'An-Nas']].map(([n,t])=>[t,'Surah '+n,'surah/'+n]),'night');},
salat(el,out){
 const P=[['Takbir','takbir',[['Takbir','اَللّٰهُ أَكْبَرُ']]],['Standing','qiyam',[['Sana','سُبْحَانَكَ اللّٰهُمَّ وَبِحَمْدِكَ وَتَبَارَكَ اسْمُكَ وَتَعَالٰى جَدُّكَ وَلَا إِلٰهَ غَيْرُكَ'],['Ta‘awwuz','أَعُوذُ بِاللّٰهِ مِنَ الشَّيْطَانِ الرَّجِيمِ'],['Tasmiyah','بِسْمِ اللّٰهِ الرَّحْمَٰنِ الرَّحِيمِ'],['Al-Fatihah',1,7,2],['A short surah: Al-Ikhlas',112,4]]],
 ['Ruku','ruku',[['Three times','سُبْحَانَ رَبِّيَ الْعَظِيمِ']]],['Qawmah','qawmah',[['Rising','سَمِعَ اللّٰهُ لِمَنْ حَمِدَهُ، رَبَّنَا لَكَ الْحَمْدُ']]],
 ['Sajdah','sujud',[['Three times','سُبْحَانَ رَبِّيَ الْأَعْلٰى']]],['Jalsa','jalsa',[['Between sajdahs','رَبِّ اغْفِرْ لِي، رَبِّ اغْفِرْ لِي']]],['Sajdah again','sujud',[['Three times','سُبْحَانَ رَبِّيَ الْأَعْلٰى']]],
 ['Last sitting','sitting',[['Tashahhud','التَّحِيَّاتُ لِلّٰهِ وَالصَّلَوَاتُ وَالطَّيِّبَاتُ، السَّلَامُ عَلَيْكَ أَيُّهَا النَّبِيُّ وَرَحْمَةُ اللّٰهِ وَبَرَكَاتُهُ، السَّلَامُ عَلَيْنَا وَعَلٰى عِبَادِ اللّٰهِ الصَّالِحِينَ، أَشْهَدُ أَنْ لَا إِلٰهَ إِلَّا اللّٰهُ وَأَشْهَدُ أَنَّ مُحَمَّدًا عَبْدُهُ وَرَسُولُهُ'],['Durood','اللّٰهُمَّ صَلِّ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ كَمَا صَلَّيْتَ عَلٰى إِبْرَاهِيمَ وَعَلٰى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ، اللّٰهُمَّ بَارِكْ عَلٰى مُحَمَّدٍ وَعَلٰى آلِ مُحَمَّدٍ كَمَا بَارَكْتَ عَلٰى إِبْرَاهِيمَ وَعَلٰى آلِ إِبْرَاهِيمَ إِنَّكَ حَمِيدٌ مَجِيدٌ'],['Rabbana atina','رَبَّنَا آتِنَا فِي الدُّنْيَا حَسَنَةً وَفِي الْآخِرَةِ حَسَنَةً وَقِنَا عَذَابَ النَّارِ']]],['Salam right','right',[['Salam','السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ']]],['Salam left','left',[['Salam','السَّلَامُ عَلَيْكُمْ وَرَحْمَةُ اللّٰهِ']]]];
 const show=p=>{el.innerHTML='';map(el,'scenes/pray-'+p[1]+'.webp',p[2].map((r,j)=>[`${P.slice(0,P.indexOf(p)).reduce((t,q)=>t+q[2].length,0)+j+1}. ${r[0]}`,'Tap to hear',()=>{if(p[1]==='sitting')el.querySelector('.core').src=`img/scenes/pray-sitting.webp`;const h=HELP[r[0]]||[];info(out,`<h3>${r[0]}</h3>${r[2]?'<p>Qari recitation playing.</p>':`<p class="arb" dir="rtl">${r[1]}</p>`}${h[1]?`<p><b>${h[1]}</b></p>`:''}${h[2]?`<p>${h[2]}</p>`:''}`);if(r[2])quran(r[1],r[2],r[3]||1);
 else{
   const phrase=keyOf(r[0],r[1]);
   const panel=document.querySelector('.pop');
   const status=document.createElement('p');
   status.setAttribute('aria-live','polite');
   if(phrase==='salam')status.textContent='The recording demonstrates both directions.';
   panel?.append(status);
   recorder(out,phrase);
   recite(phrase,null,()=>{status.textContent=NO_PRAYER_AUDIO;});
 }}]),'day');
  el.insertAdjacentHTML('beforeend',`<div class="steps">${P.map((q,i)=>`<button type="button" class="${q===p?'on':''}" data-i="${i}"><img src="img/scenes/pray-${q[1]}.webp" alt=""><b><em>${i+1}</em> ${q[0]}</b></button>`).join('')}</div>`);
  el.insertAdjacentHTML('beforeend','<p class="hint">Follow the numbers. Sana is said in the first rak‘ah only; the last sitting and salam come at the end of the prayer.</p><button type="button" class="btn big next">Next ➜</button>');
  let n=-1;el.querySelector('.next').onclick=()=>{const nodes=el.querySelectorAll('.node');if(++n<nodes.length)nodes[n].click();else{stop();show(P[(P.indexOf(p)+1)%P.length]);}};
  el.querySelectorAll('.steps button').forEach(b=>b.onclick=()=>{stop();out.hidden=true;show(P[b.dataset.i]);});};
 for(const key of Object.keys(NAMAZ_AUDIO))familyClip(key);
 show(P[0]);
 const all=document.createElement('div');all.className='whole';all.innerHTML='<button type="button" class="btn big">▶ Hear the whole prayer</button><p aria-live="polite"></p>';el.before(all);
 const credits=document.createElement('p');
 credits.className='hint';
 credits.innerHTML='Recordings supplied for this lesson. Additional sources: <a href="https://lifewithallah.com/dhikr-dua/main-adhkar/salah/" target="_blank" rel="noopener">Life With Allah</a>.';
 el.after(credits);
 const line=all.querySelector('p'),btn=all.querySelector('button');let on=false;
 btn.onclick=()=>{if(on){on=false;stop();btn.textContent='▶ Hear the whole prayer';return;}on=true;btn.textContent='⏹ Stop';const q=P.filter(p=>p[1]!=='left').flatMap(p=>p[2].map(r=>[p,r]));let i=0;const step=()=>{if(!on)return;if(i>=q.length){btn.onclick();return;}const[p,r]=q[i++];show(p);line.textContent=`${i} of ${q.length}: ${p[0]}, ${r[0]}`;r[2]?quran(r[1],r[2],r[3]||1,step):recite(keyOf(r[0],r[1]),step,()=>{on=false;btn.textContent='▶ Hear the whole prayer';line.textContent=NO_PRAYER_AUDIO;});};step();};
},
duas(el,out){
 const L=[['Before eating','بِسْمِ اللّٰهِ'],['Forgot Bismillah','بِسْمِ اللّٰهِ أَوَّلَهُ وَآخِرَهُ'],['After eating','الْحَمْدُ لِلّٰهِ الَّذِي أَطْعَمَنَا وَسَقَانَا وَجَعَلَنَا مُسْلِمِينَ'],...SITE.filter(([a,t])=>/food|milk|eating|Greatest|forgiveness/.test(t)).map(([a,t])=>[t.replace(/^TR:|[:.]$/g,''),a])];
 map(el,'scenes/eating.webp',L.filter(d=>!/Greatest|forgiveness/.test(d[0])).map(d=>[d[0].replace('Before/For food','For food'),d[1]]).map(d=>[d[0],'Tap to hear',()=>{say(d[1]);info(out,`<h3>${d[0]}</h3><p class="arb" dir="rtl">${d[1]}</p>`);}]),'day');
},
rights(el,out){
 map(el,'scenes/hamdaan.webp',[['Parents','Speak softly, help without being asked, and make dua for them.','walidayn'],['Siblings','Share, forgive quickly and never mock.','silah'],['Neighbours','Greet them, share food and do not disturb them.','brotherhood'],['Women and girls','Show respect, use kind words and give them their rights.','ibad'],['All people','Say salam, tell the truth and be fair to everyone.','salam']].map(r=>[r[0],'',()=>info(out,`<h3>${r[0]}</h3><p>${r[1]}</p>${link('idea/'+r[2],'Read more')}`)]),'day');
},
pillars(el,out){
 const L=[['Shahadah','Believing and saying that there is no god but Allah and Muhammad ﷺ is His Messenger.','idea/shahadah'],['Salah','Praying five times a day.','salat'],['Zakat','Giving a share of savings to people in need.','visuals'],['Sawm','Fasting in Ramadan.','visuals'],['Hajj','Pilgrimage to Makkah for those who are able.','visuals']];
 el.innerHTML=`<div class="house"><img src="img/scenes/pillars.webp" alt="Pillars of Islam: a roof on five pillars">${L.map((p,i)=>`<button type="button" class="col" style="left:${[19.5,34.6,50.2,65.3,80][i]}%" aria-label="${p[0]}"></button>`).join('')}</div><p class="hint">Tap a pillar.</p>`;
 el.querySelectorAll('.col').forEach((g,i)=>g.onclick=()=>{el.querySelectorAll('.col').forEach(x=>x.classList.toggle('on',x===g));at=g;info(out,`<h3>${L[i][0]}</h3><p>${L[i][1]}</p>${link(L[i][2],'Learn more')}`);});
},
namaz(el){
 const L=[['The adhan','story2/adhan-2.webp','The muadhin calls everyone to prayer.','idea/adhan'],['I hear it','story2/adhan-4.webp','I stop, listen and repeat the words.','idea/adhan'],['Wudu','wudu/05.webp','I wash and get clean.','idea/taharah'],['Qiblah','story2/qiblah-2.webp','I face the Kaaba.','idea/qiblah'],['Salah','scenes/pray-qiyam.webp','I pray.','salat']];
 const show=i=>{const s=L[i];el.innerHTML=`<figure class="film"><img src="img/${s[1]}" alt=""><figcaption><div><h3>${s[0]}</h3><p>${s[2]}</p></div>${link(s[3],'Open this step')}</figcaption></figure><div class="steps">${L.map((q,k)=>`<button type="button" class="${k===i?'on':''}"><img src="img/${q[1]}" alt=""><b>${k+1}. ${q[0]}</b></button>`).join('')}</div>`;el.querySelectorAll('.steps button').forEach((b,k)=>b.onclick=()=>show(k));};
 show(0);
}};
R.hifz=['📿','Surahs to memorise','extra/49.webp'];
function draw(){
 stop();document.body.classList.remove('in-scene');const app=document.getElementById('app'),k=(location.hash||'#/').slice(2);
 if(V[k]){document.body.classList.add('in-scene');app.innerHTML=`<header class="shead2"><h1>${R[k][1]}</h1>${k==='quran'||k==='hifz'?'<p class="arb" dir="rtl">حفظ قرآن مجید</p>':''}</header><div class="scene2"></div><section class="card out" aria-live="polite" hidden></section>`;V[k](app.querySelector('.scene2'),app.querySelector('.out'));}
 else if(!k&&!app.querySelector('.doors2'))(app.querySelector('.hero')||app.firstElementChild)?.insertAdjacentHTML('afterend',`<nav class="doors2" aria-label="Picture pages">${Object.entries(R).map(([h,r])=>`<a href="#/${h}" class="d-${h}">${r[2]?`<img loading="lazy" decoding="async" src="img/${["quran","salat","duas"].includes(h)?"menu/"+h+".webp":r[2]}" alt="">`:''}<b>${r[1]}</b></a>`).join('')}</nav>`);
}
NAVG[1][4].unshift(...Object.entries(R).map(([h,r])=>[r[0],r[1],'#/'+h]));Object.keys(R).forEach(h=>NAV_OF[h]='learn');navMark();
addEventListener('hashchange',draw);document.addEventListener('DOMContentLoaded',draw);
addEventListener('pagehide',stop);document.addEventListener('visibilitychange',()=>{if(document.hidden)stop()});
})();




