// [emoji, title, facts split by |, quiz: question|RIGHT|wrong|wrong]
const CHAPTERS=[
['🪐','Solar System','8 planets travel around the Sun.|Earth spins once in about 24 hours, giving us day and night.|SUPARCO is Pakistan’s space agency.',['What gives us day and night?|Earth spinning|The Moon hiding|Ocean waves','Pakistan’s space agency is…|SUPARCO|NASA|WAPDA']],
['🌍','The World','There are 7 continents and 5 oceans.|Pakistan is in Asia, the biggest continent.|Our neighbours are China, India, Afghanistan and Iran.',['Pakistan is in…|Asia|Africa|Europe','Which sea touches Pakistan?|Arabian Sea|Red Sea|Dead Sea']],
['🏔️','Landforms','K2 is the second highest mountain on Earth!|The flat Indus Plain is great for farming.|Thar and Cholistan are sandy deserts.',['Pakistan’s highest peak is…|K2|Everest|Rakaposhi','Where do farmers grow lots of wheat?|Indus Plain|Thar Desert|K2']],
['🌧️','Clouds and Rain','The Sun turns water into vapour: evaporation.|Cooling vapour makes clouds.|Monsoon rain comes from July to September.',['Water turning into vapour is…|Evaporation|Freezing|Erosion','Heavy summer rain is called…|Monsoon|Loo|Snow']],
['💨','Air and Wind','Air is mostly nitrogen.|Moving air is called wind.|Loo is a hot, dry summer wind.',['Air is mostly…|Nitrogen|Oxygen|Helium','The hot summer wind is…|Loo|Monsoon|Blizzard']],
['🌳','Environment','Remember the 3 Rs: Reduce, Reuse, Recycle.|The Markhor is our national animal.|The Indus River Dolphin needs our help.',['Which is one of the 3 Rs?|Recycle|Rush|Remove','Which dolphin lives in our river?|Indus River Dolphin|Arctic Dolphin|Blue Whale']],
['⏰','Time','A day has 24 hours.|AM is before noon and PM is after noon.|Pakistan time is 5 hours ahead of UTC.',['Days in a leap year?|366|365|360','Pakistan time is…|UTC+5|UTC+2|UTC+8']],
['🧭','Directions','The four main directions are N, E, S and W.|The Sun rises in the East.|A compass needle points North.',['Where does the Sun rise?|East|West|North','Between North and East is…|North-East|South-West|North-West']],
['🗺️','Maps','A key explains the symbols.|Blue means water.|A star often marks a capital city.',['What explains map symbols?|Key|Title|Border','Blue on a map means…|Water|Desert|Forest']],
['🚦','Road Safety','Red means stop, green means go.|Cross at the zebra crossing.|Wear a seatbelt or helmet.',['Where should you cross?|Zebra crossing|Between parked trucks|On a roundabout','Yellow light means…|Slow down, get ready|Go faster|Park']],
['👩‍🚒','People and Jobs','Farmers grow our food.|Doctors and nurses keep us healthy.|Sialkot is famous for footballs.',['Who grows wheat and rice?|Farmers|Pilots|Dentists','Which city makes footballs?|Sialkot|Quetta|Murree']],
['🤝','Good Manners','Say please, thank you and sorry.|Always tell the truth.|Mehman Nawazi means being kind to guests.',['Mehman Nawazi means…|Welcoming guests|Driving fast|Drawing maps','A good habit is…|Saying thank you|Littering|Interrupting']],
['🏘️','Communities','Your family is your first community.|Villages have farms and open fields.|Cities have busy roads and tall buildings.',['Villages usually have…|Farms|Skyscrapers|Metro trains','Your first community is your…|Family|Airport|Stadium']],
['🏙️','Cities','Islamabad is our capital.|Karachi is our biggest city.|Lahore has the Badshahi Mosque.',['Our capital city is…|Islamabad|Karachi|Lahore','Our biggest city is…|Karachi|Multan|Quetta']],
['📍','Provinces','We have 4 provinces.|Balochistan is the biggest by land.|Punjab has the most people.',['Biggest province by land?|Balochistan|Punjab|Sindh','Capital of Khyber Pakhtunkhwa?|Peshawar|Quetta|Lahore']],
['💚','Our Country','Pakistan became free on 14 August 1947.|Quaid-e-Azam led the way.|The Indus is our longest river.',['Independence Day is…|14 August|23 March|25 December','Our longest river is the…|Indus|Ravi|Chenab']],
['⭐','National Symbols','Our flag is green and white.|Jasmine is the national flower.|Hafeez Jalandhari wrote our anthem.',['National flower?|Jasmine|Rose|Tulip','Who wrote the anthem?|Hafeez Jalandhari|Allama Iqbal|Faiz Ahmed Faiz']],
['🎉','Festivals','Eid-ul-Fitr comes after Ramadan.|Eid-ul-Adha is on 10 Zilhajj.|Shandur has a famous polo festival.',['Which Eid follows Ramadan?|Eid-ul-Fitr|Eid-ul-Adha|Eid Milad-un-Nabi','Pakistan Day is on…|23 March|14 August|1 May']],
['🕌','Religion','Most Pakistanis are Muslims.|The white part of our flag stands for minorities.|Everyone deserves respect.',['The white stripe stands for…|Minorities|Snow|Cotton','Taxila is famous for…|Buddhist stupas|A seaport|Sand dunes']],
['🦸','Great People','Allama Iqbal is our national poet.|Abdul Sattar Edhi helped people in need.|Arfa Karim was a computer whiz at 9!',['Our national poet is…|Allama Iqbal|Edhi|Arfa Karim','Who started the Edhi Foundation?|Abdul Sattar Edhi|Sir Syed|Dr. Abdus Salam']]
];
// tap-to-discover games, by chapter number
const LABS={
1:{Mercury:'Smallest planet',Venus:'Hottest planet',Earth:'Our home!',Mars:'The red planet',Jupiter:'Biggest planet',Saturn:'Has bright rings',Uranus:'Spins on its side',Neptune:'Farthest away'},
8:{North:'China is this way',East:'India is this way',South:'The Arabian Sea',West:'Where the Sun sets'},
14:{Islamabad:'Faisal Mosque',Karachi:'City of Lights',Lahore:'Lahore Fort',Peshawar:'Qissa Khwani Bazaar',Quetta:'Fruit garden of Pakistan',Multan:'Blue pottery',Faisalabad:'Clock Tower'}
};
