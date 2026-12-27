/* WonderLab Science-only artwork. Each entry is an educational scene selected for
   the concept, not an isolated vocabulary picture. Mascot art is separate. */
const SC_CONCEPT_ART={
 'ch-1':[[24],[25],[26],[27],[28],[29,12],[0],[30],[31,32],[13,1],[33]],
 'ch-2':[[35],[34],[36],[37,38],[35,37],[39,2],[2]],
 'ch-3':[[40],[41],[42],[43,44],[45,94]],
 'ch-4':[[3],[46],[47,93],[92],[3,95],[4]],
 'ch-5':[[48],[49],[50],[51,24],[52,53],[54]],
 'ch-6':[[5,14],[55],[56,22],[57,51]],
 'ch-7':[[58],[59],[65]],
 'ch-8':[[64],[7],[8],[9,16],[15]],
 'ch-9':[[60],[61],[62],[63,17]],
 'ch-10':[[71],[10],[10]],
 'ch-11':[[66,68],[67],[69,70]],
 'ch-12':[[72],[73,74],[75],[76]],
 'ch-13':[[77],[18],[19],[20],[21],[78],[79]],
 'ch-14':[[80],[84],[82],[81],[83,85],[86],[87]],
 'ch-15':[[88],[89],[90],[91]]
};
const SC_ART_LABELS=[
 'Frog using its sticky tongue to catch an insect','Butterfly drinking nectar','Healthy teeth and toothbrushing','Ice, liquid water and steam','Dissolving and settling in water','Plant roots, stem, leaves and flowers','Bird beaks and feet','Skeleton and muscles','Digestive system','Heart and lungs','Measuring instruments','Astronaut and spacecraft','Snake swallowing its food whole','Rabbit nibbling and cat lapping water','Taproot and fibrous roots','Kidneys, ureters and bladder','Brain, spinal cord and nerves','First-aid kit','Air pollution from traffic and factories','Water pollution from rubbish and oil','Soil pollution','Noise pollution from traffic and construction','Plants use sunlight, water and air','Pushing and pulling a toy cart',
 'Animals eating food for energy','Plants and animals connected through a food chain','Plant-eating animals feeding in nature','Meat-eating animals hunting for food','Omnivores eat plant and animal food','A bird using its beak to feed','Teeth adapted for tearing food','A cow grazing and chewing cud','How an elephant uses its trunk to feed','Domestic animals receiving food and clean water','Different food groups','A varied, balanced meal',
 'Foods that provide energy','Protein-rich foods','Fruit and vegetables rich in protective nutrients','Milk and permanent teeth','House building materials and structures','Features of a comfortable, ventilated home','A clean home without stagnant water','From plant fibres to woven fabric','Natural fibres and fabric','Washing and drying clothing','Solid objects keep their shapes','Liquids take the shape of containers',
 'Living and non-living things','Natural and man-made non-living things','Different ways animals move','Plant growth from seed to adult','Breathing in land animals and fish','New life from eggs and seeds','Exploring the senses','Trees, shrubs, herbs, climbers and creepers','Leaf veins and stomata','Flowers, fruits and seeds','Bird beaks adapted to different foods','Bird feet and claws adapted to different needs',
 'Safety at home','Safety in class and during play','Crossing the road safely','An adult providing minor first aid','External and internal organs','Different birds’ nests and eggs','Light travels in a straight line and casts shadows','Sound made through vibrations','Sources of light and objects that reflect light','Push and pull forces','Wind and water generate movement','Using standard units to measure length',
 'Weather changes over the day','Evaporation, clouds and rain','Wind and stormy weather','Summer, monsoon and winter','Clothing suitable for different seasons','Clean and polluted surroundings','City and village environments','Protecting the environment','Earth is spherical','Earth’s orbit around the Sun (not to scale)','Sunlight creates day and night as Earth rotates','The Sun and Moon (not to scale)',
 'Eight planets orbit the Sun (not to scale)','Phases of the Moon','Stars and constellations','Observing the sky through a telescope','Earth’s atmosphere and outer space','Objects experience weightlessness in orbit','Astronaut’s protective spacesuit','Human space exploration milestones','Air takes up space inside containers','Heating metal and pouring it into a mould','Personal hygiene and clean surroundings','Evaporation and condensation experiment'
];
/* Select a specific teaching image when one concept spans multiple pages. */
const SC_EXACT_VISUALS=[
 ['ch-1',5,/snake|lizard/ ,12],['ch-1',5,/bird|grain/ ,29],['ch-1',8,/elephant|trunk/ ,32],['ch-1',8,/cud|cow|buffalo/ ,31],['ch-1',9,/proboscis|butterfl|nectar|mosquito/ ,1],['ch-1',9,/nibbl|lap|cat|dog/ ,13],
 ['ch-2',3,/vitamin|protective|vegetab|roughage/ ,38],['ch-2',3,/protein|body.building/ ,37],['ch-2',5,/decay|caries|brush/ ,2],
 ['ch-3',3,/spinning|weaving|spindle|loom/ ,43],['ch-3',3,/cotton|jute|wool|silk|fibres/ ,44],['ch-3',4,/personal|clean clothes/ ,94],
 ['ch-4',2,/metal|furnace|mould/ ,93],['ch-4',4,/evapora|condens/ ,95],
 ['ch-5',3,/animals eat|food for energy/ ,24],['ch-5',4,/reproduce|eggs|hatch|seeds/ ,53],
 ['ch-6',0,/tap root|fibrous/ ,14],['ch-6',2,/photosynth|sunlight|chlorophyll/ ,22],['ch-6',3,/germinat|seeds need|new plant/ ,51],
 ['ch-8',3,/brain|nervous|spinal|nerves/ ,16],['ch-8',3,/lungs|heart|oxygen|blood/ ,9],
 ['ch-9',3,/first.aid box|gauze|bandage|thermometer|scissors/ ,17],
 ['ch-11',0,/shadow|straight line/ ,66],['ch-11',0,/luminous|lamp|bulb|candle/ ,68],['ch-11',2,/wind|water|machine/ ,70],['ch-11',2,/push|pull/ ,69],
 ['ch-12',1,/wind|storm/ ,74],['ch-12',1,/vapour|humidity|cloud|rain/ ,73],['ch-14',4,/phase|waxing|waning|crescent/ ,85]
];
const SC_COVERS=[24,35,40,3,48,5,58,64,62,10,66,75,77,84,90];
function scVisualKey(ch,s){
 const i=ch.concepts.findIndex(c=>c.heading===s.heading);
 const keys=SC_CONCEPT_ART[ch.id]?.[i];
 if(!keys?.length)throw Error('Missing Science illustration: '+ch.id+' / '+s.heading);
 const exact=SC_EXACT_VISUALS.find(([id,n,re])=>id===ch.id&&n===i&&re.test(s.text));
 if(exact)return exact[3];
 const part=Number((s.part||'').match(/\d+/)?.[0]||'1')-1;
 return keys[Math.min(part,keys.length-1)];
}
function scScienceSheet(n){
 if(n<24)return 'img/science-gap-'+(1+Math.floor(n/12))+'.webp';
 return 'img/science-topic-'+(1+Math.floor((n-24)/12))+'.webp';
}
// The generated contact sheets have slightly different divider positions.
const SC_BOUNDS=[
 [[0,362,724,1086,1448],[0,360,722,1086]],
 [[0,362,724,1086,1448],[0,360,722,1086]],
 [[0,360,722,1084,1448],[0,360,721,1086]],
 [[0,361,723,1086,1448],[0,335,710,1086]],
 [[0,360,722,1084,1448],[0,359,720,1086]],
 [[0,360,722,1084,1448],[0,360,722,1086]],
 [[0,361,723,1085,1448],[0,361,723,1086]],
 [[0,361,723,1085,1448],[0,342,700,1086]]
];
function scScienceTile(n,cls,decorative=false){
 const label=SC_ART_LABELS[n],col=n%4,row=Math.floor((n%12)/4);
 const [xs,ys]=SC_BOUNDS[Math.floor(n/12)];
 const x=xs[col]+3,y=ys[row]+3,w=xs[col+1]-xs[col]-6,h=ys[row+1]-ys[row]-6;
 const style='background-image:url('+scScienceSheet(n)+');background-size:'+(144800/w)+'% '+(108600/h)+'%;background-position:'+(100*x/(1448-w))+'% '+(100*y/(1086-h))+'%;aspect-ratio:'+w+'/'+h+';';
 return '<div class="'+cls+'" '+(decorative?'aria-hidden="true"':'role="img" aria-label="'+esc(label)+'"')+' style="'+style+'"></div>';
}
function scCoverTile(ch,cls='sc-cover'){
 const id=typeof ch==='string'?ch:ch.id,num=Number(id.split('-')[1]),n=SC_COVERS[num-1]??10;
 return '<div class="'+cls+'" aria-hidden="true">'+scScienceTile(n,'sc-cover-square',true)+'</div>';
}
function scReadingVisual(ch,s){
 const n=scVisualKey(ch,s),label=SC_ART_LABELS[n];
 return '<figure class="sc-topic-visual">'+scScienceTile(n,'sc-gap-picture')+'<figcaption>'+esc(label)+'</figcaption></figure>';
}
