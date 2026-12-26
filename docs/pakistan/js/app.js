const app=document.getElementById('app'), KEY='pk_ss_completed';
let done=[];
try {
  const state=JSON.parse(localStorage.getItem(KEY));
  done=Array.isArray(state)?state:(state?.completedChapters||[]);
} catch {}
function react(pose){document.dispatchEvent(new CustomEvent("mission:mascot",{detail:pose}));}
function recordQuiz(chapter,points,total){
  try {
    const now=new Date();
    const day=[now.getFullYear(),now.getMonth()+1,now.getDate()].map(n=>String(n).padStart(2,"0")).join("-");
    const key="mission-control.activity.pakistan."+day;
    const list=JSON.parse(localStorage.getItem(key)||"{}");
    list[String(now.getTime())]={topic:chapter?CHAPTERS[chapter-1][1]:"Super Quiz",result:points+" of "+total+" answered correctly",at:now.getTime()};
    localStorage.setItem(key,JSON.stringify(list));
    const state={completedChapters:done};
    window.missionSave?.(KEY,state);
    localStorage.setItem(KEY,JSON.stringify(state));
  } catch {}
}
const shuffle=a=>a.map(x=>[Math.random(),x]).sort((p,q)=>p[0]-q[0]).map(p=>p[1]);
const el=(tag,cls,text)=>{const e=document.createElement(tag);e.className=cls||'';e.textContent=text||'';return e;};
const btn=(text,fn,cls)=>{const b=el('button',cls,text);b.onclick=fn;return b;};
const score=()=>document.getElementById('score').textContent=`⭐ ${done.length} / ${CHAPTERS.length}`;
function party(){for(let i=0;i<30;i++){const p=el('span','party',['🎉','⭐','🎈','🌟'][i%4]);p.style.left=Math.random()*95+'vw';p.style.animationDelay=Math.random()+'s';document.body.append(p);setTimeout(()=>p.remove(),4000);}}
function home(){
  score();
  const grid=el('div','grid');
  CHAPTERS.forEach(([icon,title],i)=>{const b=btn('',()=>lesson(i),'tile');b.style.setProperty('--c',['#ffd6e7','#fff0a8','#c5f6d0','#cfe2ff','#e8d5ff'][i%5]);b.append(el('span','',icon),`${i+1}. ${title}${done.includes(i+1)?' ⭐':''}`);grid.append(b);});
  const top=el('div','card');top.append(el('h2','','Assalam-o-Alaikum, Explorer! 👋'),el('p','','Pick a place, learn 3 cool facts, then win its star.'),btn('🏆 Super Quiz',()=>quiz(shuffle(CHAPTERS.flatMap(c=>c[3])).slice(0,10))));
  app.replaceChildren(top,grid);scrollTo(0,0);
}
function lesson(i){
  const [icon,title,facts,qs]=CHAPTERS[i], card=el('div','card');
  card.append(el('div','big',icon),el('h2','',title));
  facts.split('|').forEach(f=>card.append(el('p','fact','💡 '+f)));
  const lab=LABS[i+1];
  if(lab){const out=el('h3','','👇 Tap to discover!'),row=el('div','row');for(const k in lab)row.append(btn(k,()=>out.textContent=`${k}: ${lab[k]}`));card.append(row,out);}
  card.append(btn('🎮 Play the quiz',()=>quiz(qs,i+1)));
  app.replaceChildren(card);scrollTo(0,0);
}
function quiz(list,chapter,n=0,points=0){
  const card=el('div','card');
  if(n===list.length){
    const won=chapter&&points===list.length;
    if(won&&!done.includes(chapter)){done.push(chapter);score();}
    recordQuiz(chapter,points,list.length);
    if(points===list.length)party();
    card.append(el('div','big',points===list.length?'🏆':'💪'),el('h2','',`You got ${points} out of ${list.length}!`),el('p','',won?'Shabash! You won a star!':points===list.length?'Shabash, champion!':'Good try! Have another go.'));
    const row=el('div','row');row.append(btn('🔁 Play again',()=>quiz(shuffle(list),chapter)),btn('🗺️ Back to map',home));card.append(row);
  }else{
    const [q,right,...wrong]=list[n].split('|'),row=el('div','row'),msg=el('h3');msg.setAttribute('role','status');
    card.append(el('p','',`Question ${n+1} of ${list.length}`),el('h2','',q),row,msg);
    shuffle([right,...wrong]).forEach(a=>row.append(btn(a,e=>{
      const ok=a===right;
      react(ok?'proud':'thinking');
      [...row.children].forEach(b=>{b.disabled=true;if(b.textContent===right)b.className='yes';});
      if(!ok)e.target.className='no';
      msg.textContent=ok?'Yay! Correct! 🎉':`Oops! It’s ${right}.`;
      card.append(btn('Next ➡️',()=>quiz(list,chapter,n+1,points+ok)));
    })));
  }
  app.replaceChildren(card);
}
document.getElementById('home').onclick=home;
home();
