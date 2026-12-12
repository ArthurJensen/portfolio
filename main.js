const projects=[
['bus','Victoria Bus Tracker',1,'JavaScript · Python · Leaflet · GTFS Realtime',1206309780,'Web developer','Where’s my bus?','A timetable tells you when a bus should arrive. I wanted Victoria riders to be able to see where it actually is.','I built a Flask server to fetch BC Transit’s vehicle positions, trip updates and alerts. Every ten seconds, the JavaScript client requests new data and redraws the markers on a Leaflet map. Choosing a route filters both the map and the stop list.','I match each update to a trip and stop, remove cancelled trips and skipped stops, then sort by adjusted departure time. The rider sees up to five upcoming departures. If a stop has no update, I label its time as scheduled.','bus-app'],
['phone','iPhone 17 Pro',2,'Blender · Cycles · After Effects',1158676697,'3D artist & motion designer','A 33-second product film','For the last film in my smartphone series, I wanted to make the lighting and motion feel like parts of the same commercial.','I used Blender and Cycles to explore studio lighting on the phone, then brought the shots into After Effects. That gave me control over how the individual renders came together on screen.','This unofficial fan concept closes a three-film study that began with my first animated Blender model.'],
['calc','Inflation Calculator',1,'JavaScript · Data visualization',0,'Designer & developer','What does inflation look like?','A percentage can feel abstract. I wanted to show how much cash someone might need in 2026 to match the purchasing power of a historical amount.','I paired a year slider with an amount field and four country options. JavaScript estimates values between stored price-index points, then breaks the result into illustrated bills and coins.','Try the same amount in Canada, the US, the UK and Australia. The figures are illustrative estimates based on a simplified dataset.'],
['brand','JensenTech',3,'Illustrator · Visual identity',1151430647,'Brand designer','Designing for trust','I invented a cybersecurity company to explore how a logo could communicate protection at a glance.','I developed the mark from paper sketches in Illustrator, pairing a padlock silhouette with a restrained colour palette and supporting typography.','The five-second logo animation shows how the identity comes together in motion.'],
['block','Custom Ad Blocker',1,'JavaScript · Chrome extension',1206309788,'Extension developer','Inside a browser extension','I wanted to understand how a browser extension connects a small popup to the rules behind it.','I wrote URL patterns for advertising and analytics domains. A background script checks the global switch before cancelling matching requests. I used Chrome’s local storage to keep that setting between sessions.','This is a Manifest V2 prototype. The recording preserves the demo, and the repository shows the original implementation.','Adblocking-Extension'],
['logo','Logo Recreation Reel',2,'After Effects · Motion study',1151433311,'Motion designer','Timing a reveal','I rebuilt at least six existing company marks by hand to understand how small changes in timing affect a logo reveal.','I broke each logo down into vector shapes and animated the pieces in After Effects. Comparing the motion with the reference helped me adjust the speed and easing of each move.','This ongoing personal study uses existing brand marks. My contribution is the reconstruction and animation.'],
['a2','Aphone 02',2,'Blender · Cycles',1151429726,'3D artist & editor','A second pass at realism','For my second phone commercial, I studied how existing ads present the same device from different angles.','I used an iPhone model to experiment with warmer lighting and more varied compositions. I rendered the animation in Cycles at 4,096 samples per pixel.','The 25-second concept explores how lighting changes the way a viewer reads the surface of the phone.'],
['a1','Aphone 01',2,'Blender · Cycles · Premiere Pro',1151428557,'3D artist & editor','From stills to motion','Until this project I had only made still renders. I set myself the goal of producing a complete smartphone commercial.','Following animation tutorials, I learned to move a 3D phone through a studio setup. I rendered each scene separately in Cycles and edited the clips together in Premiere Pro.','The result was a 34-second commercial for a fictional phone and the starting point for two further films.']
];
const $=q=>document.querySelector(q);
const icon=(name,cls='')=>'<svg class="'+cls+'" aria-hidden="true"><use href="#'+name+'"/></svg>';
const paths=['busapp','iphone17','currencycalculator','jensentech','adblocker','logos','aphone2','aphone1'];
const lengths=[25,33,0,5,26,30,25,34];
const role=['Transit web app','3D product film','Interactive data tool','Brand identity','Browser extension','Motion reel','3D product film','3D product film'];
const filters=[...document.querySelectorAll('#filters button')];
const features=['<div class="demo"><div class="mapbar"><select aria-label="Filter the map by route" id="route"></select><span id="buses" aria-live="polite"></span></div><div id="map" aria-label="Explore recorded Victoria bus locations"></div><div class="date">BC Transit snapshot · May 31, 2025 · 9:04 PM PDT</div></div>','<img src="phone.svg" alt="Illustrated detail of an orange smartphone camera">','<div class="notes" aria-hidden="true"><span>$100</span><span>$100</span><span>$100</span></div>'];
const params=new URLSearchParams(location.search);
const focusMode=['motion','development'].includes(params.get('focus'))?params.get('focus'):'';
const suffix=focusMode?'?focus='+focusMode:'';
const motion=focusMode==='motion';
const order=motion?[1,5,3,7,6,0,2,4]:focusMode?[0,2,4,1,5,3,6,7]:[0,1,2,5,3,4,6,7];
const nextOf=i=>order[(order.indexOf(i)+1)%order.length];
const dest=i=>(suffix?suffix+'&':'?')+'work='+paths[i];
if(focusMode){
 const title=motion?'Motion designer & 3D artist':'Front-end developer';
 document.title='Arthur Jensen — '+title+' · Summer 2027';
 $('.intro p').textContent=title;
 $('.logo').href='index.html'+suffix;
 $('.invite').textContent='I’m looking for a Summer 2027 internship in '+(motion?'motion design and 3D animation.':'front-end development.');
 $('#about h3').textContent=motion?'I turn still renders into short product films.':'I build web tools that make data easier to use.';
 $('#about h3+p+p').textContent=motion?'I started with a single phone model in Blender. Across three ads, I experimented with studio lighting, learned to edit individual renders in Premiere Pro and added motion graphics in After Effects.':'I built a transit map for Victoria riders with JavaScript, Leaflet and a Flask server. My inflation calculator explores a different question. How can a slider and a stack of banknotes make changes in purchasing power easier to understand?';
 document.querySelectorAll('a[href="Arthur-Jensen.pdf"]').forEach(a=>a.href='Arthur-Jensen-'+(motion?'Motion':'Development')+'.pdf');
}
const watch=i=>'<button class="pill light" data-watch="'+i+'">'+icon('play')+(i===0||i===4?'Watch demo':'Watch film')+'</button>';
let current=0,map;const sequence=motion?[1,0,2]:focusMode?[0,2,1]:[0,1,2];let page=0;
function transit(){
 const select=$('#route');
 select.add(new Option('All routes',''));
 for(const num of [...new Set(vehicles.map(v=>v[0]))].sort((a,b)=>a.localeCompare(b,'en',{numeric:true})))
  select.add(new Option(num+' · '+(routes[num]||'Victoria'),num));
 select.value='14';
 map=L.map('map',{zoomSnap:0.25,zoomControl:false,scrollWheelZoom:false,attributionControl:false,minZoom:8,maxZoom:18});
 L.control.zoom({position:'bottomright'}).addTo(map);
 L.control.attribution({prefix:false,position:'bottomleft'}).addTo(map);
 const base=L.tileLayer('https://tile.openstreetmap.org/{z}/{x}/{y}.png',{attribution:'<a href="https://www.openstreetmap.org/copyright">© OpenStreetMap</a>'}).addTo(map);
 const markers=L.layerGroup().addTo(map);
 function draw(){
  markers.clearLayers();
  const data=vehicles.filter(v=>!select.value||v[0]===select.value);
  const bounds=L.latLngBounds(data.map(v=>[v[2],v[3]]));
  if(select.value)for(const shape of new Set(data.map(v=>v[5]))){
   if(!lines[shape]?.length)continue;
   bounds.extend(L.latLngBounds(lines[shape]));
   L.polyline(lines[shape],{color:document.documentElement.dataset.theme==='dark'?'#6b9cff':'#244bfa',weight:4,interactive:false}).addTo(markers);
  }
  map.fitBounds(bounds,{padding:[26,28],maxZoom:14,animate:false});
  $('#buses').textContent=data.length+(data.length===1?' bus':' buses');
  for(const [r,id,x,y,head] of data){
   const title='Route '+r+' · '+(head||routes[r]||'Victoria');
   const marker=L.marker([x,y],{title,alt:title,icon:L.divIcon({className:'buspin',html:'<svg viewBox="0 0 24 24"><rect x="5" y="3" width="14" height="16" rx="3"/><path d="M5 12H19M8 16h1m6 0h1M8 19v2m8-2v2M6 6h12"/></svg>',iconSize:[29,29]})});
   const label=document.createElement('strong');label.textContent=title+' · Bus '+id.slice(-4);marker.bindPopup(label).addTo(markers)
  }
 }
 select.onchange=draw;draw();
 const observer=new MutationObserver(()=>markers.eachLayer(layer=>{if(layer instanceof L.Polyline)layer.setStyle({color:document.documentElement.dataset.theme==='dark'?'#6b9cff':'#244bfa'})}));
 observer.observe(document.documentElement,{attributes:true,attributeFilter:['data-theme']});
 map.once('unload',()=>observer.disconnect())
}

function feature(idx){
 page=(idx+3)%3;current=sequence[page];
 const [key,name,,stack]=projects[current];
 $('#featured').className=key;
 if(map){map.remove();map=null}$('.art').innerHTML=features[current];if(current===0)transit();
 $('#slide').innerHTML='<h2>'+name+'</h2><div class="pitch">'+['Route filters and departures for Victoria riders.','A 33-second 3D product film.','Explore purchasing power in four currencies.'][current]+'</div><p>'+stack.split(' · ').slice(0,3).join(' <span>/</span> ')+'</p><div class="buttons">'+(current===2?'<a class="pill light" href="calculator.html">Try calculator '+icon('out')+'</a>':watch(current))+'<a class="read" href="'+dest(current)+'">Case study '+icon('arrow')+'</a></div>';
 if(current===2)$('#slide a').href='calculator.html'+suffix;
 $('#count').innerHTML='0'+(page+1)+' <span>/</span> 03';
}
$('.arrows button').onclick=()=>feature(page-1);
$('.arrows button:last-child').onclick=()=>feature(page+1);
let start;
$('#featured').addEventListener('touchstart',e=>start=e.target.closest('.demo')?null:e.touches[0],{passive:true});
$('#featured').addEventListener('touchend',e=>{if(!start)return;const t=e.changedTouches[0],d=t.clientX-start.clientX;if(Math.abs(d)>65&&Math.abs(d)>Math.abs(t.clientY-start.clientY))feature(page-Math.sign(d))});
const dialog=$('dialog');
function movie(i){
 const [key,name,,,id]=projects[i];
 $('dialog strong').textContent=name;
 $('#player').innerHTML='<iframe title="'+name+'" src="https://player.vimeo.com/video/'+id+'?autoplay=1&dnt=1" allow="autoplay; fullscreen; picture-in-picture" allowfullscreen></iframe><a href="https://vimeo.com/'+id+'">Watch on Vimeo '+icon('out')+'</a>';
 dialog.showModal()
}
document.addEventListener('click',e=>{const b=e.target.closest('[data-watch]');if(b)movie(+b.dataset.watch)});
$('dialog button').onclick=()=>dialog.close();
dialog.onclick=e=>{if(e.target===dialog)dialog.close()};
dialog.onclose=()=>$('#player').replaceChildren();
const thumbs=['bus.webp','phone.svg','','brand.webp','','','a2.jpg','a1.jpg'];
function index(category){
 filters.forEach((b,i)=>b.setAttribute('aria-pressed',i===category));
 let count=0;
 $('#list').innerHTML=order.map(i=>{const [key,name,cat,stack]=projects[i];
 if(category&&category!==cat)return '';
 count++;
 return '<a class="row" href="'+dest(i)+'"><div class="thumb '+key+'">'+(thumbs[i]?'<img alt="" src="'+thumbs[i]+'">':({calc:'$100',block:'×',logo:'Aa'})[key])+'</div><strong>'+name+'</strong><small>'+role[i]+'</small><small>'+stack.split(' · ').slice(0,2).join(', ')+'</small>'+icon('out')+'</a>'
 }).join('');
 $('sup').textContent='0'+count;
}
filters.forEach((b,i)=>b.onclick=()=>index(i));
function detail(i){
 const [key,name,cat,stack,id,job,goal,brief,method,result,repo]=projects[i];
 document.title=name+' — Arthur Jensen';
 $('#home').hidden=true;$('#detail').hidden=false;
 document.querySelectorAll('header a[href="#work"], header a[href="#about"]').forEach(a=>a.href='index.html'+suffix+a.hash);
 const summary=[
 "I combined BC Transit schedules with vehicle positions and service alerts so Victoria riders can check their route and next departure.",
 "I lit and animated a phone in Blender, then composited the shots in After Effects for a 33-second unofficial product film.",
 "I built an interactive comparison of purchasing power across four currencies using a year slider and a stack of illustrated banknotes.",
 "I sketched and refined a padlock mark, typography and colour palette for a fictional cybersecurity company.",
 "I built a Chrome extension prototype that connects a popup switch to a set of advertising and analytics filters.",
 "I reconstructed six or more existing logos and timed their reveals in After Effects as a personal motion study.",
 "I tested warmer lighting and several camera angles in my second 3D phone ad.",
 "I turned my first animated Blender scenes into a 34-second ad using Premiere Pro."
 ];
 const code=repo?'<a class="pill outline" href="https://github.com/ArthurJensen/'+repo+'">View code '+icon('out')+'</a>':'';
 const media=id?'<iframe title="'+name+'" src="https://player.vimeo.com/video/'+id+'?dnt=1" allow="fullscreen; picture-in-picture" allowfullscreen></iframe>':'<a href="calculator.html" class="try">Try the calculator '+icon('out')+'</a>';
 $('#detail').innerHTML='<a class="return" href="index.html'+suffix+'#work">'+icon('arrow','back')+' Project index</a><h1>'+name+'</h1><div class="byline">'+job+' <span>/</span> '+stack+'</div><p class="abstract">'+summary[i]+'</p><div class="buttons">'+(id?'<a class="pill dark" href="https://vimeo.com/'+id+'">Vimeo · '+lengths[i]+'s '+icon('out')+'</a>':'')+code+(i===0?'<a class="pill outline" href="index.html'+suffix+'#featured">Explore map '+icon('arrow')+'</a>':'')+'</div>'+media+'<section class="story"><h2>'+goal+'</h2><div><p>'+brief+'</p><h3>How I built it</h3><p>'+method+'</p><p>'+result+'</p></div></section><div id="sample"></div><a class="next" href="'+dest(nextOf(i))+'">Next project <strong>'+projects[nextOf(i)][1]+'</strong>'+icon('arrow')+'</a>';
 if(i===0)sample();
}
function sample(){
 $('#sample').innerHTML='<h3>When the bus is late</h3><p>Try a sample update for a 9:00 AM departure. This example illustrates the tracker’s logic using simulated data.</p><div class="options">'+['No update','On time','4 min late','Skipped'].map(t=>'<button>'+t+'</button>').join('')+'</div><output aria-live="polite"></output><a href="https://github.com/ArthurJensen/bus-app/blob/main/app.js#L164-L260">See the departure logic on GitHub '+icon('out')+'</a>';
 const opts=[...document.querySelectorAll('.options button')];
 opts.forEach((b,i)=>b.onclick=()=>{opts.forEach(o=>o.setAttribute('aria-pressed',o===b));$('output').textContent=['9:00 AM · Scheduled','9:00 AM · On time','9:04 AM · Delayed 4 min','Removed from upcoming departures'][i]});opts[2].click()
}
const i=paths.indexOf(new URLSearchParams(location.search).get('work'));
if(i>=0)detail(i);else{feature(0);index(0)}
if(focusMode)document.querySelectorAll('a[href="calculator.html"]').forEach(a=>a.href='calculator.html'+suffix);
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('.email a').textContent);$('#message').textContent='Email address copied'}catch{const r=document.createRange();r.selectNodeContents($('.email a'));getSelection().removeAllRanges();getSelection().addRange(r);$('#message').textContent='Address selected. Use Copy to save it.'}};
