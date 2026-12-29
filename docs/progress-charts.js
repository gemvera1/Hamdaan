// Lifetime curriculum progress. Each axis uses a recorded, bounded metric,
// not a demo percentage, study-time share, or an unbounded XP/answer count.
const spec=[
 {id:"math",name:"Maths",short:"Maths",metric:"Skills mastered"},
 {id:"science",name:"Science",short:"Science",metric:"Activities completed"},
 {id:"english",name:"English",short:"English",metric:"SLOs practised"},
 {id:"urdu",name:"Urdu",short:"Urdu",metric:"Words recalled"},
 {id:"islamic",name:"Islamic Studies",short:"Islamic",metric:"Lessons completed"},
 {id:"pakistan",name:"Pakistan Studies",short:"Pakistan",metric:"Activities completed"}
];
export function progressRows(report){
 return spec.map(s=>{
  const m=report?.metrics?.[s.id],actual=[m?.primary,...(Array.isArray(m?.details)?m.details:[])].find(x=>x?.label===s.metric);
  const total=Number(actual?.total),value=Number(actual?.value);
  const known=Number.isFinite(total)&&total>0&&Number.isFinite(value)&&value>=0;
  return {...s,known,value:known?Math.floor(value):null,total:known?Math.floor(total):null,pct:known?Math.min(100,Math.max(0,100*value/total)):null};
 });
}
const h=(tag,cls,text)=>{const node=document.createElement(tag);if(cls)node.className=cls;if(text!==undefined)node.textContent=text;return node};
const svgNS="http://www.w3.org/2000/svg";
const svg=(tag,attrs={},text)=>{const node=document.createElementNS(svgNS,tag);for(const [k,v] of Object.entries(attrs))node.setAttribute(k,String(v));if(text!==undefined)node.textContent=text;return node};
const rounded=p=>p>0&&p<1?"<1%":Math.round(p)+"%";
const amount=(r)=>r.known?rounded(r.pct):"Not recorded";
function radar(rows){
 const card=h("section","apr-radar-card");card.append(h("h3","","Progress web"),h("p","apr-visual-kicker","Six subjects on the same 0–100% scale"));
 const chart=svg("svg",{viewBox:"0 0 400 314",role:"img","aria-label":rows.map(r=>r.name+": "+amount(r)).join("; ")});
 const cx=200,cy=152,radius=102;
 const point=(i,p,rad=radius)=>[cx+Math.sin(i*Math.PI/3)*rad*p,cy-Math.cos(i*Math.PI/3)*rad*p];
 const list=points=>points.map(p=>p.map(x=>x.toFixed(2)).join(",")).join(" ");
 for(const level of [.25,.5,.75,1])chart.append(svg("polygon",{points:list(rows.map((_,i)=>point(i,level))),class:"apr-radar-ring"}));
 rows.forEach((_,i)=>{const [x,y]=point(i,1);chart.append(svg("line",{x1:cx,y1:cy,x2:x,y2:y,class:"apr-radar-axis"}))});
 const known=rows.every(r=>r.known);
 if(known)chart.append(svg("polygon",{points:list(rows.map((r,i)=>point(i,r.pct/100))),class:"apr-radar-shape"}));
 else rows.forEach((r,i)=>{const j=(i+1)%rows.length;if(!r.known||!rows[j].known)return;const [x1,y1]=point(i,r.pct/100),[x2,y2]=point(j,rows[j].pct/100);chart.append(svg("line",{x1,y1,x2,y2,class:"apr-radar-segment"}))});
 rows.forEach((r,i)=>{
  if(r.known){const [x,y]=point(i,r.pct/100),dot=svg("circle",{cx:x,cy:y,r:4.5,class:"apr-radar-dot","data-subject":r.id});dot.append(svg("title",{},r.name+" — "+amount(r)));chart.append(dot)}
  const [x,y]=point(i,1,124),anchor=i===0||i===3?"middle":i<3?"start":"end";
  const label=svg("text",{x,y:y-3,"text-anchor":anchor,class:"apr-radar-label"});label.append(svg("tspan",{x,dy:0},r.short),svg("tspan",{x,dy:15,class:"apr-radar-pct"},r.known?amount(r):"—"));chart.append(label);
 });
 card.append(chart,h("p","apr-visual-kicker","The web expands as recorded curriculum milestones are completed."));
 return card;
}
function bars(rows){
 const card=h("section","apr-percentage-card");card.append(h("h3","","Subject percentages"),h("p","apr-visual-kicker","Actual completed milestones for each subject"));
 const list=h("div","apr-percentage-list");
 for(const r of rows){
  const row=h("div","apr-percentage-row");row.dataset.subject=r.id;
  const title=h("div","apr-percentage-title"),name=h("strong","",r.name),value=h("strong","apr-percentage-value",amount(r));title.append(name,value);
  const track=h("div","apr-percentage-track"),fill=h("i","apr-percentage-fill");fill.style.width=(r.pct??0)+"%";track.append(fill);
  if(r.known){track.setAttribute("role","progressbar");track.setAttribute("aria-label",r.name+" — "+r.metric);track.setAttribute("aria-valuemin","0");track.setAttribute("aria-valuemax","100");track.setAttribute("aria-valuenow",String(Number(r.pct.toFixed(2))));track.setAttribute("aria-valuetext",r.value+" of "+r.total+" "+r.metric.toLowerCase());}
  else track.setAttribute("aria-hidden","true");
  row.append(title,h("small","apr-percentage-detail",r.known?r.value+" / "+r.total+" · "+r.metric:r.metric+" · no comparable total recorded yet"),track);list.append(row);
 }
 card.append(list);return card;
}
export function makeProgressCharts(report){
 const rows=progressRows(report),section=h("section","apr-visuals");section.setAttribute("aria-label","Curriculum progress charts");
 const head=h("div","apr-visual-heading");head.append(h("h2","","Curriculum progress"),h("p","apr-visual-kicker","Lifetime progress for the selected learner and device selection. The day filter changes the time and activity reports below, not these percentages."));
 const panels=h("div","apr-visual-panels");panels.append(radar(rows),bars(rows));section.append(head,panels);
 if(rows.some(r=>!r.known))section.append(h("p","apr-visual-kicker","A blank axis means a usable curriculum total has not been recorded. It is not treated as zero."));
 return section;
}
