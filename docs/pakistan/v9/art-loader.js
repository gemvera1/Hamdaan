/* Artwork is loaded in small original chunks. Current reading pictures never depend on viewport observers. */
(function(){
 "use strict";
 var index={"buddy":[10,20545],"proud":[20556,44907],"gem":[44916,78975],"gift":[78985,112840],"giftOpen":[112854,146729],"bronze-first-step":[146752,190375],"bronze-bookworm":[190396,237263],"bronze-listener":[237284,283971],"bronze-picture-explorer":[284000,330899],"bronze-kind-heart":[330922,377789],"bronze-trait-seed":[377812,422803],"bronze-role-model":[422826,477117],"bronze-streak3":[477137,511380],"silver-500xp":[511398,552945],"silver-lesson-collector":[552974,598501],"silver-lightning-mind":[598528,632763],"silver-week-of-noor":[632788,694483],"silver-triple-star":[694507,733602],"gold-ch4":[733616,787035],"gold-noor-master":[787057,819828],"green-01":[819842,864537],"green-02":[864551,908414],"green-03":[908428,968379],"green-04":[968393,997436],"green-05":[997450,1038845],"green-06":[1038859,1084186],"green-07":[1084200,1117395],"green-08":[1117409,1168112],"green-09":[1168126,1238541],"green-10":[1238555,1290898],"green-11":[1290912,1333283],"green-12":[1333297,1384280],"green-13":[1384294,1465277],"green-14":[1465291,1514674],"green-15":[1514688,1570935],"green-16":[1570949,1604476],"green-17":[1604490,1691853],"green-18":[1691867,1719226],"green-19":[1719240,1786723],"green-20":[1786737,1818624],"green-21":[1818638,1860209],"green-22":[1860223,1926482],"green-23":[1926496,1981331],"green-24":[1981345,2040296],"green-25":[2040310,2072597],"green-26":[2072611,2114818],"green-27":[2114832,2145135],"green-28":[2145149,2222436],"green-29":[2222450,2275589],"green-30":[2275603,2319094],"green-31":[2319108,2376835],"green-32":[2376849,2400808],"green-33":[2400822,2470721],"green-34":[2470735,2513718],"green-35":[2513732,2545843],"green-36":[2545857,2594400],"green-37":[2594414,2623149],"green-38":[2623163,2676458],"green-39":[2676472,2718327],"green-40":[2718341,2755968],"green-41":[2755982,2784465],"green-42":[2784479,2809590],"green-43":[2809604,2856751],"green-44":[2856765,2946992],"lantern-happy":[2947011,2967546],"lantern-calm":[2967564,2987651],"lantern-curious":[2987672,3001967],"lantern-party":[3001986,3017717],"lantern-proud":[3017736,3042087],"lantern-reading":[3042108,3052011],"lantern-sleepy":[3052031,3066778],"lantern-thinking":[3066800,3078767],"lantern-wow":[3078784,3102043],"np001":[3102054,3272293],"np002":[3272304,3375323],"np003":[3375334,3518157],"np004":[3518168,3629211],"np005":[3629222,3808641],"np006":[3808652,3931187],"np007":[3931198,4055233],"np008":[4055244,4217939],"np009":[4217950,4387849],"np010":[4387860,4509687],"np011":[4509698,4689697],"np012":[4689708,4792443],"np013":[4792454,4905473],"np014":[4905484,5071119],"np015":[5071130,5243089],"np016":[5243100,5432279],"np017":[5432290,5613521],"np018":[5613532,5763655],"np019":[5763666,5916017],"np020":[5916028,6051203],"np021":[6051214,6239957],"np022":[6239968,6380595],"np023":[6380606,6517933],"np024":[6517944,6669255],"np025":[6669266,6830033],"np026":[6830044,7005111],"np027":[7005122,7151697],"np028":[7151708,7312555],"np029":[7312566,7448881],"np030":[7448892,7613707],"np031":[7613718,7712365],"np032":[7712376,7873103],"np033":[7873114,7974657],"np034":[7974668,8111179],"np035":[8111190,8225477],"np036":[8225488,8399739],"np037":[8399750,8584229],"np038":[8584240,8746323],"np039":[8746334,8892725],"np040":[8892736,9075723],"np041":[9075734,9225317],"np042":[9225328,9386447],"np043":[9386458,9491833],"np044":[9491844,9576227],"np045":[9576238,9669313],"np046":[9669324,9782171],"np047":[9782182,9900613],"np048":[9900624,9989723],"np049":[9989734,10088745],"np050":[10088756,10204159],"np051":[10204170,10319681],"np052":[10319692,10438139],"np053":[10438150,10612749],"np054":[10612760,10771871],"np055":[10771882,10922437],"np056":[10922448,11073191],"np057":[11073202,11232289],"np058":[11232300,11384147],"np059":[11384158,11547053],"np060":[11547064,11696687],"np061":[11696698,11851445],"np062":[11851456,12004671],"np063":[12004682,12033249],"np064":[12033260,12053763],"np065":[12053774,12086701],"np066":[12086712,12203007],"np067":[12203018,12227873],"np068":[12227884,12333123],"np069":[12333134,12349557],"np070":[12349568,12370271],"np071":[12370282,12392653],"np072":[12392664,12420547],"np073":[12420558,12442685],"np074":[12442696,12466483],"np075":[12466494,12500025],"np076":[12500036,12521963],"np077":[12521974,12543033],"np078":[12543044,12569171],"np079":[12569182,12642297],"np080":[12642308,12721735],"np081":[12721746,12802321],"np082":[12802332,12874283],"np083":[12874294,12964781],"np084":[12964792,13193359],"np085":[13193370,13344337],"np086":[13344348,13405619],"np087":[13405630,13574069],"np088":[13574080,13669679],"np089":[13669690,13787001],"np090":[13787012,13887495],"np091":[13887506,13995685],"np092":[13995696,14200611],"np093":[14200622,14349269],"np094":[14349280,14485711],"np095":[14485722,14629453],"np096":[14629464,14720319],"np097":[14720330,14833153],"np098":[14833164,14977411],"np099":[14977422,15063337],"np100":[15063348,15176899],"np101":[15176910,15272173],"np102":[15272184,15387639],"np103":[15387650,15539353],"np104":[15539364,15610579],"np105":[15610590,15722381],"np106":[15722392,15822007],"np107":[15822018,15892617],"np108":[15892628,15982339],"np109":[15982350,16068085],"np110":[16068096,16147843],"np111":[16147854,16227825],"np112":[16227836,16359759],"np113":[16359770,16495913],"np114":[16495924,16602595],"np115":[16602606,16689013],"np116":[16689024,16842775],"np117":[16842786,17008029],"np118":[17008040,17152199],"np119":[17152210,17309521],"np120":[17309532,17446979],"np121":[17446990,17593525],"np122":[17593536,17668811],"np123":[17668822,17753489],"np124":[17753500,17891015],"np125":[17891026,18041273],"np126":[18041284,18168467],"np127":[18168478,18290349],"np128":[18290360,18399287],"np129":[18399298,18496361],"np130":[18496372,18564211],"np131":[18564222,18771277],"np132":[18771288,18834835],"np133":[18834846,18968745],"np134":[18968756,19078515],"np135":[19078526,19167249],"np136":[19167260,19244547],"np137":[19244558,19273761],"np138":[19273772,19401319],"np139":[19401330,19529409],"np140":[19529420,19672335],"np141":[19672346,19805621],"np142":[19805632,19954335],"np143":[19954346,20071473],"np144":[20071484,20182403],"np145":[20182414,20274005],"np146":[20274016,20344919],"np147":[20344930,20526025],"np148":[20526036,20660403],"np149":[20660414,20845269],"np150":[20845280,21001895],"np151":[21001906,21117877],"np152":[21117888,21304527],"np153":[21304538,21448229],"np154":[21448240,21654815],"np155":[21654826,21822025],"np156":[21822036,21971275],"np157":[21971286,22134377],"np158":[22134388,22305359],"np159":[22305370,22455385],"np160":[22455396,22606147],"np161":[22606158,22773653],"np162":[22773664,22806435],"np163":[22806446,22859865],"np164":[22859876,22898971],"np165":[22898982,22960677],"np166":[22960688,22994923],"np167":[22994934,23040461],"np168":[23040472,23074715],"np169":[23074726,23116273],"np170":[23116284,23170575],"nq020":[23170586,23337881],"nq022":[23337892,23440827],"nq026":[23440838,23535429],"nq028":[23535440,23652967],"nq035":[23652978,23753889],"nq037":[23753900,23822267],"nq039":[23822278,23924061],"nq041":[23924072,24027287],"nq043":[24027298,24155833],"nq045":[24155844,24288379],"nq047":[24288390,24417517],"nq011":[24417528,24521279],"nq013":[24521290,24630397],"nq053":[24630408,24656015],"nq067":[24656026,24669761],"nq071":[24669772,24679915],"nq065":[24679926,24770157],"nq093":[24770168,24860175],"nq121":[24860186,24940305],"nq075":[24940316,25042483],"nq139":[25042494,25207637],"nq105":[25207648,25303143],"nq074":[25303154,25403021],"nq070":[25403032,25490931],"nq307":[25490942,25641193],"nq191":[25641204,25733355],"nq092":[25733366,25861481],"legacy-gold-noor-master":[25861510,25911741],"legacy-gold-ch4":[25911762,25956521],"legacy-silver-triple-star":[25956552,25999147],"legacy-silver-week-of-noor":[25999179,26041618],"legacy-silver-lightning-mind":[26041652,26083427],"legacy-silver-lesson-collector":[26083463,26126990],"legacy-bronze-streak3":[26127017,26172032],"legacy-silver-500xp":[26172057,26215256],"legacy-bronze-role-model":[26215286,26261369]};

 var chunkSize=700000,parts=new Map(),images=new Map(),inflight=new Map(),waiting=new WeakSet();
 var empty="data:image/gif;base64,R0lGODlhAQABAAD/ACwAAAAAAQABAAACADs=";
 var prefix="window.PK_ART_PARTS.push(";
 window.PK_ART=index;
 function cached(map,key){if(!map.has(key))return null;var v=map.get(key);map.delete(key);map.set(key,v);return v;}
 function trim(map,max){while(map.size>max)map.delete(map.keys().next().value);}
 function parse(t){t=t.trim();if(t.indexOf(prefix)!==0||t.slice(-2)!==");")throw Error("Artwork format");return JSON.parse(t.slice(prefix.length,-2));}
 function fetchPart(i,retry){
   var url="v9/art-v9-"+String(i).padStart(2,"0")+".js";
   return fetch(url,{cache:retry?"reload":"default"}).then(function(r){if(!r.ok)throw Error("Artwork HTTP "+r.status);return r.text();}).then(parse);
 }
 // A plain script fallback also works when Safari's fetch request fails.
 var scriptWait={};
 window.PK_ART_PARTS={push:function(value){var script=document.currentScript,i=script&&script.getAttribute("data-pk-chunk");if(i!==null&&scriptWait[i])scriptWait[i](value);}};
 function scriptPart(i){return new Promise(function(resolve,reject){
   var script=document.createElement("script"),done=false,timer;
   function finish(value,error){if(done)return;done=true;clearTimeout(timer);delete scriptWait[i];script.remove();error?reject(error):resolve(value);}
   scriptWait[i]=function(value){finish(value);};
   script.setAttribute("data-pk-chunk",String(i));script.src="v9/art-v9-"+String(i).padStart(2,"0")+".js";script.async=true;
   script.onerror=function(){finish(null,Error("Artwork unavailable"));};
   timer=setTimeout(function(){finish(null,Error("Artwork timeout"));},12000);
   document.head.appendChild(script);
 });}
 function part(i){
   var existing=cached(parts,i);if(existing)return existing;
   var promise=fetchPart(i,false).catch(function(){return fetchPart(i,true);}).catch(function(){return scriptPart(i);});
   parts.set(i,promise);trim(parts,10);
   promise.catch(function(){if(parts.get(i)===promise)parts.delete(i);});
   return promise;
 }
 function get(key){
   var ready=cached(images,key);if(ready)return Promise.resolve(ready);
   if(inflight.has(key))return inflight.get(key);
   var bounds=index[key];if(!bounds)return Promise.reject(Error("Missing artwork "+key));
   var start=bounds[0],end=bounds[1],first=Math.floor(start/chunkSize),last=Math.floor((end-1)/chunkSize),tasks=[];
   for(var i=first;i<=last;i++)tasks.push(part(i));
   var p=Promise.all(tasks).then(function(pieces){
     var data=pieces.join("").slice(start-first*chunkSize,end-first*chunkSize);
     if(data.indexOf("data:image/")!==0)throw Error("Invalid artwork "+key);
     images.set(key,data);trim(images,28);inflight.delete(key);return data;
   }).catch(function(e){inflight.delete(key);throw e;});
   inflight.set(key,p);return p;
 }
 window.PK_ART_ATTR=function(key){
   var ready=cached(images,key);
   return 'src="'+(ready||empty)+'"'+(ready?'':' data-pk-art="'+String(key).replace(/[^a-zA-Z0-9_-]/g,"")+'"');
 };
 window.PK_ART_PREFETCH=function(key){if(index[key])get(key).catch(function(){});};
 function mark(img,phase){
   var box=img.closest&&img.closest(".book-picture");
   if(box){box.classList.toggle("pk-art-loading",phase==="loading");box.classList.toggle("pk-art-error",phase==="error");box.setAttribute("aria-busy",phase==="loading"?"true":"false");}
 }
 function load(img){
   if(waiting.has(img))return;
   var key=img.getAttribute("data-pk-art");if(!key)return;
   waiting.add(img);mark(img,"loading");
   // Safari can defer a lazily loaded image even after its src changes inside an iframe.
   img.setAttribute("loading","eager");
   get(key).then(function(src){
     if(!img.isConnected||img.getAttribute("data-pk-art")!==key){waiting.delete(img);return;}
     var finish=function(){img.removeEventListener("load",finish);img.removeEventListener("error",failed);img.removeAttribute("data-pk-art");waiting.delete(img);mark(img,"ready");};
     var failed=function(){img.removeEventListener("load",finish);img.removeEventListener("error",failed);waiting.delete(img);mark(img,"error");};
     img.addEventListener("load",finish);img.addEventListener("error",failed);
     img.src=src;
     if(img.complete&&img.naturalWidth>1)finish();
   }).catch(function(){waiting.delete(img);if(img.isConnected)mark(img,"error");});
 }
 window.PK_ART_RETRY=function(img){if(!img)return false;if(img.hasAttribute("data-pk-art")){load(img);return true;}return false;};
 window.PK_ART_MOUNT=function(root){if(root)root.querySelectorAll("img[data-pk-art]").forEach(load);};
 var io=typeof IntersectionObserver==="function"?new IntersectionObserver(function(entries){entries.forEach(function(e){if(e.isIntersecting){io.unobserve(e.target);load(e.target);}});},{rootMargin:"320px"}):null;
 function observe(img){
   if(!img.hasAttribute("data-pk-art")||waiting.has(img))return;
   // Reading, quiz artwork and the active mascot are essential, not decorative.
   var essential=img.closest&&img.closest(".book-spread,.quiz,.dialog,.rank-content,.mascot-coach,.book-buddy");
   if(io&&img.getAttribute("loading")==="lazy"&&!essential)io.observe(img);else load(img);
 }
 function scan(node){if(node.nodeType!==1)return;if(node.matches("img[data-pk-art]"))observe(node);node.querySelectorAll("img[data-pk-art]").forEach(observe);}
 var mo=new MutationObserver(function(records){records.forEach(function(record){record.addedNodes.forEach(scan);record.removedNodes.forEach(function(el){if(!io||el.nodeType!==1)return;if(el.matches("img[data-pk-art]"))io.unobserve(el);el.querySelectorAll("img[data-pk-art]").forEach(function(img){io.unobserve(img);});});});});
 mo.observe(document.documentElement,{childList:true,subtree:true});
 document.querySelectorAll("img[data-pk-art]").forEach(observe);
 window.addEventListener("error",function(e){var loading=document.getElementById("pk-loading");if(loading&&e.error){loading.innerHTML='<h2>Pakistan Studies couldn’t start</h2><p>Reload this page to try again.</p><button type="button" class="btn primary" onclick="location.reload()">Reload</button>';}});
})();
