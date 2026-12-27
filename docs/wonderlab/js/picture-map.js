/* Science illustration catalogue: each concept is matched to the actual subject.
   u: user's Urdu word art; n: original Noor Quest pictures; p: Pakistan Studies pack;
   s: existing WonderLab art; g: purpose-made gap illustrations. */
const SC_CONCEPT_ART={
 'ch-1':[
 ['n166','u227'],['u227','u205'],['u227','u340'],['u205','u107'],['u213','n187'],['u214','g12'],['g0'],['u205'],['u227','u340'],['g13','g13','g1'],['n166','u235','u227']
 ],
 'ch-2':[
 ['sfood','n187'],['p057','p059','u210','u327','u217','u331'],['p057','p059'],['u217','u331','u210','u328'],['u217','scleanwater','sfood'],['g2'],['g2','u210']
 ],
 'ch-3':[
 ['shome','p142','p144'],['shome','p145','splant'],['u225','spollution'],['scotton','u425','u235'],['u425','u225']
 ],
 'ch-4':[
 ['g3'],['p142','u334'],['swater','u217','uflow'],['uballoons','sbreeze'],['g3','scycle','p110'],['g4']
 ],
 'ch-5':[
 ['u206','u334'],['u202','u223','u79'],['sbird','u331','u400','sgarden'],['n41','n45','n47','u227'],['u331','g9','unest','n41'],['u402','u216','n265']
 ],
 'ch-6':[
 ['g5','g14','n265'],['n43','n45','n47'],['g22','g5'],['n45','n47','n39','n41']
 ],
 'ch-7':[
 ['g6','u214','u213'],['g6','sbird'],['unest','n260']
 ],
 'ch-8':[
 ['g8','g9','g7'],['g7'],['g8'],['g9','g9','g16'],['g15']
 ],
 'ch-9':[
 ['shome','u71','u431'],['n164','n191','u101'],['sroad','ssafety'],['n164','g17']
 ],
 'ch-10':[
 ['g10','u216'],['g10'],['smeasure','g10']
 ],
 'ch-11':[
 ['u105','slight','ssun'],['u333','p011','u422'],['g23','n191','sbreeze']
 ],
 'ch-12':[
 ['p122','p124','p127'],['ssun','p110','sweather','sbreeze'],['ssummer','srain','swinter'],['u210','u425','swinter','shome']
 ],
 'ch-13':[
 ['n113','spollution'],['g18'],['g19'],['g20'],['g21'],['p053','u419'],['spollution','n307','splant']
 ],
 'ch-14':[
 ['p091','p087'],['searth','searth'],['sday','slight'],['p079'],['ssun','smoon','u200'],['n118','u201'],['n274','n75']
 ],
 'ch-15':[
 ['p087','g11'],['g11'],['g11'],['sspace','sspace']
 ]
};
const SC_ART_LABELS={
 n166:'Caring for a domestic goat',n54:'Cat',n187:'Family meal',n41:'A seed sprouts',n43:'Growing tree',n45:'Flowers on the tree',n47:'Fruit on the tree',n39:'Seed underground',n265:'Roots in the soil',n260:'Nest in a tree',n164:'Helping an injured classmate',n191:'A cricket bat applies a force',n113:'Living things in nature',n107:'A neighbourhood',n307:'Caring for the environment',n118:'Stars in the night sky',n274:'Looking at the sky through a telescope',n75:'Learning about astronomy',
 p057:'Wheat',p059:'Rice',p142:'Building a brick wall',p144:'Woodworking',p145:'Electrical work',p110:'Condensation and cloud droplets',p011:'Musical instruments',p139:'Building work',p122:'Dawn',p124:'Midday',p127:'Night',p053:'A city',p091:'Globe of Earth',p087:'Land and water on Earth',p079:'Earth travels around the Sun',
 g12:'Snake swallowing its food whole',g13:'Rabbit nibbling and cat lapping water',g14:'Taproot and fibrous roots',g15:'Kidneys, ureters and bladder',g16:'Brain, spinal cord and nerves',g17:'First-aid kit',g18:'Air pollution from traffic and factories',g19:'Water pollution from rubbish and oil',g20:'Soil pollution',g21:'Noise pollution from traffic and construction',g22:'Sunlight, leaves and roots',g23:'Pushing and pulling a toy cart',g0:'Frog catching an insect with its tongue',g1:'Butterfly drinking nectar',g2:'Teeth and a toothbrush',g3:'Ice, liquid water and steam',g4:'Dissolving and settling in water',g5:'Plant roots, stem, leaves and flowers',g6:'Bird beaks and feet',g7:'Skeleton and muscles',g8:'Digestive system',g9:'Heart and lungs',g10:'Measuring instruments',g11:'Astronaut and spacecraft',
 u419:'Neighbourhood',u227:'Cow and calf',u340:'Elephant',u205:'Lion',u107:'Cat',u213:'Crow',u214:'Sparrow',u235:'Goat',u210:'Vegetables',u327:'Banana',u217:'Milk',u331:'Fish',u328:'Orange',u225:'Cleaning',u425:'Clothes',u334:'Table',u206:'Animals in nature',u202:'Sun',u223:'Car',u79:'Mountains',u400:'Running',u402:'Sight',u216:'Hand',u71:'Fire',u431:'Safety',u101:'Classroom',u105:'Lamp',u333:'Bell',u422:'Sound',u228:'Soil',u200:'Moon',u201:'Stars',uballoons:'Balloons',unest:'Bird’s nest',uflow:'Flowing water',
 sfood:'Shared meal',shome:'House and family',scleanwater:'Clean drinking water',scotton:'Cotton plant',swater:'Water warming in sunlight',sbreeze:'Flag in the wind',scycle:'Water cycle',sbird:'Bird in flight',sgarden:'Garden in spring',splant:'Caring for plants',spollution:'Using a rubbish bin',sroad:'Traffic signals',ssafety:'Safe walk with an adult',sbody:'Healthcare visit',smeasure:'Clock',slight:'Globe and torch',ssun:'Sun and Earth',ssummer:'Summer garden',srain:'Monsoon rain',swinter:'Winter mountains',sweather:'Rain clouds',searth:'Solar system',sday:'Earth in sunlight and darkness',smoon:'Moon orbit',sspace:'Lunar landing'
};
const SC_EXACT_VISUALS=[
 ['ch-1',9,/proboscis|butterfl|nectar|mosquito/,'g1'],['ch-1',5,/snake|lizard/,'g12'],['ch-1',9,/nibbl|lap|cats|dogs/,'g13'],['ch-1',8,/elephant|trunk/,'u340'],['ch-1',8,/cud|cows|buffalo/,'u227'],
 ['ch-2',1,/cereal|wheat|maize|rice/,'p057'],['ch-2',1,/fruits|mango|banana/,'u327'],['ch-2',1,/milk|egg|fish/,'u217'],['ch-2',3,/protective|vitamin|vegetab/,'u210'],['ch-2',4,/water|digestion/,'scleanwater'],
 ['ch-3',0,/brick|cement|foundation/,'p142'],['ch-3',0,/wood|door|window/,'p144'],['ch-3',1,/electric/,'p145'],['ch-3',1,/plant|air/,'splant'],['ch-3',3,/cotton|fibres/,'scotton'],['ch-3',3,/wool|sheep|hair/,'u235'],['ch-3',3,/synthetic|clothes/,'u425'],
 ['ch-4',2,/milk/,'u217'],['ch-4',3,/balloon|tyre/,'uballoons'],['ch-4',4,/condens|droplets/,'p110'],
 ['ch-5',2,/fins|swim|fish/,'u331'],['ch-5',2,/wing|fly|birds/,'sbird'],['ch-5',2,/plant|flower/,'sgarden'],['ch-5',3,/sapling|bud|grow/,'n41'],['ch-5',3,/animals eat/,'u227'],['ch-5',4,/eggs|hatch/,'unest'],['ch-5',4,/fish|gills/,'u331'],['ch-5',4,/seed/,'n41'],
 ['ch-6',0,/tap roots|fibrous|wheat|rice/,'g14'],['ch-6',0,/absorb|soil|water/,'n265'],['ch-6',3,/seeds need|grow into/,'n41'],
 ['ch-7',2,/woodpecker|tree hole/,'n260'],['ch-7',2,/eggs|chicks/,'unest'],
 ['ch-8',3,/brain|nervous|spinal|nerves/,'g16'],['ch-8',3,/lungs|heart|oxygen|blood/,'g9'],['ch-9',3,/first-aid box|band-aid|gauze|bandage|thermometer/,'g17'],['ch-9',0,/switch|electri|plug|match|hot/,'u71'],['ch-9',2,/signal|crossing/,'sroad'],
 ['ch-11',0,/shadow/,'slight'],['ch-11',0,/lamp|bulb|candle/,'u105'],['ch-11',1,/music/,'p011'],['ch-11',2,/wind|water/,'sbreeze'],['ch-11',2,/push|pull/,'g23'],
 ['ch-12',0,/afternoon|overhead/,'p124'],['ch-12',0,/night/,'p127'],['ch-12',1,/vapour|humidity|cloud/,'p110'],['ch-12',1,/wind|storm/,'sbreeze'],['ch-12',2,/monsoon|flood/,'srain'],['ch-12',2,/winter|snow/,'swinter'],['ch-12',3,/fruit|vegetab|produce/,'u210'],['ch-12',3,/wool|clothing|raincoat/,'u425'],
 ['ch-14',4,/crater|moon|phases/,'smoon'],['ch-14',4,/sun.*nearest star/,'ssun']
];
function scPictureURL(key){
 if(key[0]==='u')return '../urdu/img/'+({uballoons:'v203',unest:'p-nest',uflow:'p-flow'}[key]||'v'+key.slice(1))+'.webp';
 if(key[0]==='s')return 'img/'+key.slice(1)+'.webp';
 if(key[0]==='n'){
 const paths={n39:'extra/26',n41:'extra/27',n43:'extra/28',n45:'extra/29',n47:'extra/30',n54:'extra/35',n75:'story2/ilm-1',n113:'extra/60',n118:'extra/61',n164:'story2/success-2',n166:'story2/qurbani-0',n187:'story2/dua-0',n191:'story2/shirk-1',n260:'extra/102',n265:'extra/103',n274:'story2/ilm-0',n307:'story2/ibad-5'};
 return paths[key]?'../islamic-studies/img/'+paths[key]+'.webp':'';
 }
 if(key[0]==='p')return 'img/reused/'+key+'.webp';
 return '';
}
function scVisualKey(ch,s){
 let i=ch.concepts.findIndex(c=>c.heading===s.heading), keys=SC_CONCEPT_ART[ch.id]?.[i]||[];
 const found=SC_EXACT_VISUALS.find(([id,n,re])=>id===ch.id&&n===i&&re.test(s.text));
 if(found)return found[3];
 let part=Number((s.part||'').match(/\d+/)?.[0]||'1')-1;return keys[Math.min(part,keys.length-1)]||'';
}
function scReadingVisual(ch,s){
 let key=scVisualKey(ch,s),label=SC_ART_LABELS[key]||s.heading;
 if(key.startsWith('g')){
  let n=Number(key.slice(1)),x=n%4,y=Math.floor((n%12)/4);
  return '<figure class="sc-topic-visual"><div class="sc-gap-picture" role="img" aria-label="'+esc(label)+'" style="background-image:url(\''+('img/science-gap-'+(n>=12?2:1)+'.webp')+'\');background-position:'+(x*100/3)+'% '+(y*50)+'%"></div><figcaption>'+esc(label)+'</figcaption></figure>';
 }
 const url=scPictureURL(key);
 if(url)return '<figure class="sc-topic-visual"><img class="sc-read-picture" src="'+url+'" alt="'+esc(label)+'"><figcaption>'+esc(label)+'</figcaption></figure>';
 // A clearly labelled, accurate visual prompt for uncovered topics, not an unrelated photograph.
 return '<figure class="sc-topic-visual sc-concept-symbol"><div aria-hidden="true">'+s.icon+'</div><figcaption>'+esc(s.heading)+'</figcaption></figure>';
}
