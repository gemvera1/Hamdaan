const fs=require('fs'),vm=require('vm'),assert=require('assert'),path=require('path');
const dir=process.argv[2]||__dirname,ctx=vm.createContext({});
for(const name of ['questions','questions-more','grade3','model'])vm.runInContext(fs.readFileSync(path.join(dir,'js',name+'.js'),'utf8'),ctx);
const ids=vm.runInContext('CHAPTERS.flatMap(c=>Object.keys(c[2]))',ctx);
assert.equal(ids.length,40);assert.equal(vm.runInContext('Object.keys(G3).length',ctx),40);
function solve(id,l,q){
 const s=q.text.replace(/(\d),(?=\d{3}\b)/g,'$1'),n=(s.match(/\d+/g)||[]).map(Number),[a,b,c,d]=n;
 switch(id){
 case 'place': return [l===0?Math.floor(a/100)%10*100:l===1?a*1000+b*10+c:Math.floor(a/100)%10*1000+Math.floor(a/1000)*100+a%100];
 case 'compare':return [l===0?(a>b?'>':a<b?'<':'='):String(l===1?Math.max(...n):Math.min(...n))];
 case 'pattern':return [l===0?c+(b-a):l===1?(a+b)/2:a+5*(b-a)];
 case 'counting':return [a+(s.includes('backward')?-1:1)*b*c];
 case 'add':return [a+b+(l===2?c:0)];
 case 'sub':return [a-b-(l===2?c:0)];
 case 'wpAddSub':return [l===0?a+b:l===1?a+b-c:a-b-c];
 case 'tables':return [l===0?a*b:l===1?b/a:(a-c)*b];
 case 'divide':return [l===2?(a-b)/c:a/b];
 case 'remainder':return l===2?[Math.ceil(b/a)]:[Math.floor(a/b),a%b];
 case 'mult3':return [l===2?a*b-c:a*b];
 case 'three':return [a*b*c];
 case 'divBig':return [a/b];
 case 'halves':return [l===0?a*2:l===1?a/2:a];
 case 'wpMultDiv':return [l===0?a*b:l===1?a/b:(a-c)*b];
 case 'length':case 'km':case 'mass':case 'volume':{let base=id==='length'?100:1000;return l===0?[a*base+b]:l===1?[Math.floor(a/base),a%base]:[(a+c)*base+b];}
 case 'wpLength':case 'wpMass':case 'wpVolume':{let base=id==='wpLength'?100:1000;return [l===0?a+b:l===1?a*base+b-c:a*base+b+c-d];}
 case 'moneyAdd':return [a+b+(l===2?c:0)];
 case 'moneySub':return [l===2?a-b-c-d:a-b];
 case 'wpMoney':return [l===0?a+b:l===1?a*b+c:a-b*c-d];
 case 'graph':{const numbers=[...q.html.matchAll(/<b>(\d+)<\/b>/g)].map(x=>+x[1]);return [l===0?numbers[1]:l===1?Math.abs(numbers[0]-numbers[2]):numbers.reduce((x,y)=>x+y,0)];}
 case 'equivalent':{if(l===0)return [a*c/b];if(l===1)return [b*c/a];return [q.options.find(x=>{let [e,f]=x.split('/').map(Number);return e*b===f*a})];}
 case 'compareFrac':return [a*d>b*c?'>':a*d<b*c?'<':'='];
 case 'addFrac':return [a+c];
 case 'subFrac':return [a-c];
 case 'clock':return [l===0?a*5:l===1?a+':'+c*5:60-b];
 case 'duration':{const x=a*60+b+(s.includes('am')?0:720),y=c*60+d;return [y-x];}
 case 'toMinutes':return l===1?[Math.floor(a/60),a%60]:[a*60+b+(l===2?c:0)];
 case 'wpTime':return [l===0?a+b:l===1?a+b+c:a+c];
 case 'angle':return [a===90?'Right':a<90?'Acute':'Obtuse'];
 case 'lines':return [l===2?(s.includes('cross')?'Perpendicular':'Parallel'):(q.html.includes('crossing line')&&!q.html.includes('noncrossing')?'Perpendicular':'Parallel')];
 case 'direction':{if(l===0)return [s.includes('ceiling')?'Vertical':'Horizontal'];const dirs=['North','East','South','West'];let start=dirs.findIndex(x=>s.includes('Face '+x));return [dirs[(start+(s.includes('anticlockwise')?-1:1)*a+4)%4]];}
 case 'grid':{const m=s.match(/Start at ([A-E])(\d)/),x=m[1].charCodeAt(0),y=+m[2];return [String.fromCharCode(x+(s.includes('right')?1:-1))+(y+(s.includes('up')?1:s.includes('down')?-1:0))];}
 case 'perimeter':return [l===2?a/2-b:2*(a+b)];
 case 'area':return [l===2?a/b:a*b];
 default:throw Error(id);
 }
}
let count=0;for(const id of ids){for(let level=0;level<3;level++){const seen=new Set();for(let i=0;i<150;i++){const q=vm.runInContext('mathGradeQuestion('+JSON.stringify(id)+','+level+')',ctx);assert(q.text&&q.hint&&q.why);assert(q.answers.length>0);if(q.options){assert.equal(q.options.filter(x=>x===q.answers[0]).length,1,id);assert.equal(new Set(q.options).size,q.options.length,id);}else assert(q.answers.every(Number.isFinite),id);assert(!q.labels||q.answers.length===q.labels.length,id);assert(!q.text.includes('NaN'),id);seen.add(q.text+(q.html||''));let answer=solve(id,level,q);assert.equal(JSON.stringify(answer),JSON.stringify(q.answers),id+' '+level+' '+q.text+' '+JSON.stringify(q.options));count++;}assert(seen.size>=2,id+' '+level);}}
console.log(count+' independent answer checks across 40 original skills and 3 tiers.');
const result=vm.runInContext("(()=>{const s=mathLoad({stars:123,solved:9,topicResults:{place:{attempts:9,mastered:true}},privateLegacy:'keep'}),x=mathNewSession(0,'guided');mathTime(s,x,1199);const before=x.qualified;mathTime(s,x,1);mathTime(s,x,60);return {before,after:x.qualified,seconds:x.activeSeconds,stars:s.stars,mastered:s.topicResults.place.mastered,legacy:s.privateLegacy}})()",ctx);
assert.equal(JSON.stringify(result),JSON.stringify({before:false,after:true,seconds:1260,stars:123,mastered:true,legacy:'keep'}));
console.log('Legacy fields and mastered IDs preserved; session qualifies at 20 minutes and continues past 20 minutes.');
