// A simulated DOM and private account service exercise the application wiring
// without connecting to real learner data or granting Firebase permissions.
import assert from "node:assert/strict";
import {mountLearnerChallenge,mountParentChallenge,dayKey} from "../docs/robux-challenge.js";
class Node{
 constructor(tag){this.tag=tag;this.children=[];this.dataset={};this.attrs={};this.style={setProperty(){}};this.classList={add(){}};this.hidden=false;this.disabled=false;this.textContent="";this.open=false;this.className=""}
 append(...nodes){this.children.push(...nodes)}
 prepend(...nodes){this.children.unshift(...nodes)}
 replaceChildren(...nodes){this.children=nodes}
 setAttribute(k,v){this.attrs[k]=v}
 contains(n){return !!n&&(n===this||this.children.some(c=>c.contains?.(n)))}
 findAll(fn){return [...(fn(this)?[this]:[]),...this.children.flatMap(c=>c.findAll?.(fn)||[])]}
 querySelector(selector){
  if(selector.startsWith("."))return this.findAll(n=>n.className?.split(" ").includes(selector.slice(1)))[0]||null;
  const route=selector.match(/\[data-route="([^"]+)"\]/)?.[1];return route?this.findAll(n=>n.dataset.route===route)[0]||null:null
 }
 focus(){document.activeElement=this}
}
globalThis.document={createElement:tag=>new Node(tag),activeElement:null,hidden:false};
globalThis.window={confirm:()=>true,addEventListener(){}};
globalThis.setInterval=()=>0;
const today=dayKey(),dashboard=new Node("section");let data={parentSessionEmailEnabled:true},report={history:{}},subscribers=[];
const sync={challengeAccount:()=>data,subscribe:fn=>subscribers.push(fn)};
const notify=()=>subscribers.forEach(fn=>fn());
let writes=0,deny=false;
const api={doc:(_,c,id)=>({c,id}),updateDoc:async(ref,change)=>{assert.equal(ref.id,"learner");writes++;Object.assign(data,change);notify()},runTransaction:async(_,fn)=>{
 if(deny)throw Object.assign(Error("denied"),{code:"permission-denied"});
 await fn({get:async ref=>{assert.equal(ref.id,"learner");return {exists:()=>true,data:()=>data}},update:(_,change)=>{writes++;Object.assign(data,change)}});notify();
}};
const learner=mountLearnerChallenge({dashboard,sync,user:{uid:"learner"},api,db:{},admin:false,readReport:()=>report});
const parent=mountParentChallenge({api,db:{}});
const updateParent=()=>parent.update({id:"learner",name:"Learner",account:data,report,ready:true});
learner.setView("learn");assert.equal(learner.card.hidden,false);assert.equal(learner.card.querySelector(".rc-count").textContent,"85");
report.history[today]={urdu:{seconds:1200},science:{seconds:1200},islamic:{seconds:1200}};notify();
assert.equal(learner.card.querySelector(".rc-count").textContent,"84");
learner.card.querySelector('[data-route="four"]').onclick();
const send=learner.card.findAll(n=>n.dataset.action==="send")[0];await send.onclick();
assert.equal(data.robuxChallengeRequest.route,"four");assert.equal(data.robuxChallenge,undefined);
assert.equal(learner.card.querySelector(".rc-count").textContent,"84");
learner.setView("parent");assert.equal(learner.card.hidden,true);updateParent();
let approve=parent.card.findAll(n=>n.textContent==="Approve selected plan")[0];
deny=true;await approve.onclick();assert.equal(data.robuxChallenge,undefined);assert.match(parent.card.querySelector(".rc-sync").textContent,/denied/);
deny=false;approve=parent.card.findAll(n=>n.textContent==="Approve selected plan")[0];await approve.onclick();
assert.equal(data.robuxChallenge.schedule[1].route,"four");assert.equal(data.robuxChallengeRequest,null);
assert.equal(writes,2);
learner.setView("learn");assert.match(learner.card.querySelector(".rc-sync").textContent,/starts tomorrow/);
data={};notify();assert.equal(learner.card.hidden,true);
parent.update(null);assert.equal(parent.card.hidden,true);
console.log("Robux approval regression passed: request, denied write, approval, preserved goal, other account hidden.");
