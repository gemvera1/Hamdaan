/* Store only learning outcomes in this browser. Site saves continue independently. */
window.recordMissionProgress = function (subject, key, current) {
  try {
    const previous = JSON.parse(localStorage.getItem(key) || '{}');
    const now = new Date();
    const day = [now.getFullYear(), now.getMonth() + 1, now.getDate()]
      .map(part => String(part).padStart(2, '0')).join('-');
    const logKey = 'mission-control.activity.' + subject + '.' + day;
    const events = JSON.parse(localStorage.getItem(logKey) || '{}');
    let changed = false;
    function record(id, topic, result) {
      events[id] = { topic, result, at: now.getTime() };
      changed = true;
    }
    function completions(group, labels, title) {
      for (const [id, steps] of Object.entries(current[group] || {})) {
        const before = previous[group]?.[id] || {};
        for (const [step, label] of Object.entries(labels)) {
          if (steps[step] && !before[step]) record(group + '/' + id + '/' + step, title(id), label);
        }
      }
    }
    function stars(title) {
      for (const [id, count] of Object.entries(current.stars || {})) {
        if (count > (previous.stars?.[id] || 0)) {
          record('stars/' + id, title(id), 'Chapter challenge · ' + count + ' of 3 stars');
        }
      }
    }
    if (subject === 'islamic') {
      completions('prog', {
        learn:'Lesson studied', quiz:'Quiz completed', fill:'Fill-in practice completed',
        recall:'Recall practice completed', star:'Lesson star challenge passed'
      }, id => (typeof LESSONS !== 'undefined' && LESSONS.find(lesson => lesson.code === id)?.title) || 'Lesson ' + id);
      const study = current.dailyStudy?.days?.[day], beforeStudy=previous.dailyStudy?.days?.[day]||{};
      if(study){
        const title=id=>(typeof LESSONS!=='undefined'&&LESSONS.find(l=>l.code===id)?.title)||'Islamic Studies';
        const code=current.dailyStudy?.cursor?.code;
        // Only newly explored pages/attempted questions are logged, not opening the lesson or revisiting results.
        const oldPages=new Set(beforeStudy.pages||[]);
        for(const page of (study.pages||[]))if(!oldPages.has(page)){
          record('daily-page/'+page,title(String(page).split(':')[0]),'Reading page explored');
        }
        for(let i=Number(beforeStudy.attempted)||0;i<(Number(study.attempted)||0);i++)record('daily-attempt/'+i,title(code),'Guided question attempted');
        for(let i=Number(beforeStudy.recallTotal)||0;i<(Number(study.recallTotal)||0);i++)record('daily-recall/'+i,title(code),'Recall practised');
        for(const id of (study.reflected||[]))if(!(beforeStudy.reflected||[]).includes(id))record('daily-reflect/'+id,title(id),'Reflection compared');
        if(study.finished&&!beforeStudy.finished){
          const seconds=Math.floor(Number(study.seconds)||0),time=Math.floor(seconds/60)+'m '+seconds%60+'s';
          record('daily-study/'+day,'Daily Islamic Studies lesson completed ('+time+' active today): '+title(code),time+' · '+study.firstCorrect+'/'+study.attempted+' first-attempt correct · '+study.activities+' activities');
        }
      }
      stars(id => (typeof NQ !== 'undefined' && NQ.CH[id]?.[1]) || 'Chapter ' + id);
    }
    if (subject === 'science') {
      const title = id => (typeof SYLLABUS !== 'undefined' &&
        SYLLABUS.flatMap(unit => unit.chapters).find(chapter => chapter.id === id)?.title) || id;
      completions('stageDone', {
        poe:'Prediction and experiment completed', learn:'Lesson studied', explore:'Exploration completed',
        sort:'Sorting practice completed', words:'Vocabulary practice completed',
        practice:'Book practice completed'
      }, title);
      for (const [id, tasks] of Object.entries(current.tasksDone || {})) {
        for (const [task, done] of Object.entries(tasks)) {
          if (done && !previous.tasksDone?.[id]?.[task]) {
            record('task/' + id + '/' + task, title(id),
              task === 'r' ? 'Recall activity completed' : 'Activity ' + (Number(task) + 1) + ' completed');
          }
        }
      }
      stars(title);
    }
    if (subject === 'urdu') {
      const before = new Map((previous.profiles?.son?.words || []).map(word => [word.target, word]));
      for (const word of current.profiles?.son?.words || []) {
        const old = before.get(word.target);
        const lastMiss = word.wrongHistory?.at(-1)?.at || 0;
        const previousMiss = old?.wrongHistory?.at(-1)?.at || 0;
        if (lastMiss > previousMiss && now.getTime() - lastMiss < 30000) {
          record('word/' + word.target, word.target, 'Practised · could use another look');
        } else if ((word.streak || 0) > (old?.streak || 0)) {
          record('word/' + word.target, word.target,
            word.stage >= 3 ? 'Recalled correctly · Full Bloom in Word Garden' : 'Recalled correctly');
        }
      }
    }
    if (subject === 'english') {
      const title = id => (typeof units !== 'undefined' && units.find(u=>String(u.id)===String(id))?.title) || 'Unit '+id;
      for(const [id,u] of Object.entries(current.units||{})){
        for(const [i,s] of Object.entries(u.course||{})){
          if(s.done&&!previous.units?.[id]?.course?.[i]?.done) record('course/'+id+'/'+i,title(id),'Teaching session '+(Number(i)+1)+' completed');
        }
      }
      for(const [id,s] of Object.entries(current.mastery?.phases||{})){
        if(s.done&&!previous.mastery?.phases?.[id]?.done) record('phase/'+id,title(id.split(':')[0]),'Practice session completed');
      }
      for(const [id,s] of Object.entries(current.mastery?.evidence||{})){
        const old=previous.mastery?.evidence?.[id]||{}, [u,n]=id.split(':');
        for(const [field,label] of [['practised','Guided practice'],['independentAt','Independent demonstration'],['retainedAt','Delayed recall retained']]){
          if(s[field]&&!old[field])record('slo/'+id+'/'+field,title(u)+' · SLO '+n,label);
        }
      }
      const game=current.arcade?.days?.[day]||{}, oldGame=previous.arcade?.days?.[day]||{};
      if((game.correct||0)>(oldGame.correct||0)||(game.rounds||0)>(oldGame.rounds||0))record('english-arcade-daily','English Game Lab',(game.correct||0)+' challenges solved · '+(game.rounds||0)+' rounds completed');
      if((game.read||0)>(oldGame.read||0))record('english-storybook-daily','Picture storybook',(game.read||0)+' illustrated pages explored');
      for(const [id,s] of Object.entries(current.mastery?.checkpoints||{})){
        if(s.done&&!previous.mastery?.checkpoints?.[id]?.done)record('checkpoint/'+id,'Cumulative review','Checkpoint completed');
      }
    }
    if (changed) localStorage.setItem(logKey, JSON.stringify(events));
  } catch {
    // A blocked or full browser store must never interrupt a lesson.
  }
};
