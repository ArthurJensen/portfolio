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
const order=motion?[1,5,3,7,6,0,2,4]:[0,2,4,1,5,3,6,7];
const nextOf=i=>order[(order.indexOf(i)+1)%order.length];
const dest=i=>(suffix?suffix+'&':'?')+'work='+paths[i];
$('.logo').href='index.html'+suffix;
const watch=i=>'<button class="pill light" data-watch="'+i+'">'+icon('play')+(i===0||i===4?'Watch demo':'Watch film')+'</button>';
let current=0,map;const sequence=motion?[1,0,2,4]:[0,2,4,1];let page=0;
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

const $$=q=>Array.from(document.querySelectorAll(q));
const labels=['Transit map','3D film','Inflation','','Ad blocker'];
$('.switcher').innerHTML=sequence.map((id,n)=>'<button data-page="'+n+'">'+labels[id]+'</button>').join('');
$$('.switcher button').forEach((b,n)=>b.onclick=()=>{if(n!==page)feature(n)});
$('.switcher').onkeydown=e=>{
 if(!['ArrowLeft','ArrowRight'].includes(e.key))return;
 e.preventDefault();feature(page+(e.key==='ArrowRight'?1:-1));$$('.switcher button')[page].focus()
};
features[2]=`<div class="demo widget cash"><div class="widgetTitle"><span>Purchasing power</span><b>CAD</b></div><div class="numbers"><div>$100 in <span id="past"></span></div><strong id="worth"></strong><small>Estimated value in 2026</small></div><svg class="chart" viewBox="0 0 500 80" preserveAspectRatio="none" aria-hidden="true"><defs><linearGradient id="shade" x2="0" y2="1"><stop stop-color="#42ce97" stop-opacity=".44"/><stop offset="1" stop-color="#42ce97" stop-opacity="0"/></linearGradient></defs><path id="area" fill="url(#shade)" stroke="none"/><path id="curve" stroke="#42ce97" stroke-width="3"/><circle id="point" r="6" fill="#42ce97" stroke="white" stroke-width="2"/></svg><input id="year" type="range" min="1970" max="2026" value="1990" aria-label="Starting year"><div class="ends"><span>1970</span><span>Drag to change year</span><span>2026</span></div></div>`;
function inflation(){
 const years=[1970,1980,1990,2000,2010,2020,2026],prices=[37.4,82.3,144.1,184.2,231.2,284.5,345.8];
 const data=Array.from({length:57},(_,k)=>{
  const y=k+1970,j=Math.max(1,years.findIndex(n=>n>=y)),t=(y-years[j-1])/(years[j]-years[j-1]);
  const value=34580/(prices[j-1]+t*(prices[j]-prices[j-1]));
  return {value,x:8+k*484/56,y:72-(value-100)*.077}
 });
 const d='M'+data.map(a=>a.x+','+a.y).join(' L');
 $('#curve').setAttribute('d',d);$('#area').setAttribute('d',d+' V80 H8Z');
 const slider=$('#year');
 slider.oninput=()=>{
  const item=data[slider.value-1970];
  $('#past').textContent=slider.value;
  $('#worth').textContent='$'+item.value.toFixed(2);
  $('#point').setAttribute('cx',item.x);$('#point').setAttribute('cy',item.y);
  slider.setAttribute('aria-valuetext',slider.value+', estimated value '+$('#worth').textContent);
 };slider.oninput()
}
features[4]=`<div class="demo widget extension"><div class="widgetTitle"><span>Request filter</span><button id="power" role="switch" aria-label="Ad blocking" aria-checked="true"><i></i></button></div><div id="requests"></div><div class="ends"><span>Simulated traffic</span><strong role="status" id="total"></strong></div></div>`;
function extension(){
 let on=true;
 function paint(){
  $('#power').setAttribute('aria-checked',on);
  $('#requests').innerHTML=['example.org/index.html','ads.doubleclick.net','example.org/style.css','www.google-analytics.com'].map((url,n)=>{
   const blocked=on&&n%2;
   return '<div><span>'+url+'</span><b class="'+(blocked?'denied':'passed')+'">'+(blocked?'Blocked':'Allowed')+'</b></div>'
  }).join('');
  $('#total').textContent=(on?2:0)+' of 4 blocked'
 }
 $('#power').onclick=()=>{on=!on;paint()};paint()
}

function feature(idx){
 page=(idx+sequence.length)%sequence.length;current=sequence[page];
 const [key,name,,stack]=projects[current];
 $('#featured').className=key;
 if(map){map.remove();map=null}$('.art').innerHTML=features[current];if(current===0)transit();
 if(current===2)inflation();
 if(current===4)extension();
 $('.flag').lastChild.textContent=current===1?'Product film':current===4?'Interactive example':'Interactive project';
 $$('.switcher button').forEach((el,n)=>el.setAttribute('aria-pressed',n===page));
 $('#slide').innerHTML='<h2>'+name+'</h2><div class="pitch">'+['Explore 87 recorded bus positions across 34 routes.','A 33-second study in lighting and motion.','See how purchasing power changes over time.', '', 'Try the filtering logic with sample requests.'][current]+'</div><p>'+stack.split(' · ').slice(0,3).join(' <span>/</span> ')+'</p><div class="buttons">'+(current===2?'<a class="pill light" href="calculator.html">Try calculator '+icon('out')+'</a>':watch(current))+'<a class="read" href="'+dest(current)+'">Case study '+icon('arrow')+'</a></div>';
 if(current===2)$('#slide a').href='calculator.html'+suffix;
 $('#count').innerHTML='0'+(page+1)+' <span>/</span> 04';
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
const query=$('#query');
let category=0;
const tags=['Python Flask Leaflet JSON maps data API GTFS Realtime transit','3D rendering animation','data visualization HTML CSS','logo typography branding','browser networking APIs privacy Chrome','After Effects animation','3D motion animation','3D motion animation'];
function index(filter){
 category=filter;
 const term=query.value.trim().toLowerCase();
 $('#reset').hidden=!term&&!category;
 $('#keywords').hidden=!!term;

 filters.forEach((b,i)=>b.setAttribute('aria-pressed',i===category));
 let count=0;
 $('#list').innerHTML=order.map(i=>{const [key,name,cat,stack]=projects[i];
 if(category&&category!==cat)return '';
 const haystack=[name,stack,role[i],tags[i],projects[i][5]].join(' ').toLowerCase();
 if(!term.split(/\s+/).every(word=>haystack.includes(word)))return '';
 count++;
 return '<a class="row" href="'+dest(i)+'"><div class="thumb '+key+'">'+(thumbs[i]?'<img alt="" src="'+thumbs[i]+'">':({calc:'$100',block:'×',logo:'Aa'})[key])+'</div><strong>'+name+'</strong><small>'+role[i]+'</small><small>'+stack.split(' · ').slice(0,2).join(', ')+'</small>'+icon('out')+'</a>'
 }).join('');
 $('sup').textContent='0'+count;
 if(!count)$('#list').innerHTML='<p class="empty">No matches. Clear the filters or try a different skill.</p>';

}
filters.forEach((b,i)=>b.onclick=()=>index(i));
 query.oninput=()=>index(category);
 $$('#keywords button').forEach(b=>b.onclick=()=>{query.value=b.textContent;index(0);query.focus()});
 $('#reset').onclick=()=>{query.value='';index(0);query.focus()};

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
if(i>=0)detail(i);else{
 feature(0);index(0);
 const hero=$('#featured');
 hero.onpointermove=e=>{if(e.pointerType!=='mouse')return;const rect=hero.getBoundingClientRect();hero.style.setProperty('--mx',(e.clientX-rect.left)+'px');hero.style.setProperty('--my',(e.clientY-rect.top)+'px')};
 hero.onpointerleave=()=>hero.style.removeProperty('--mx');
}
if(focusMode)document.querySelectorAll('a[href="calculator.html"]').forEach(a=>a.href='calculator.html'+suffix);
$('#copy').onclick=async()=>{try{await navigator.clipboard.writeText($('.email a').textContent);$('#message').textContent='Email address copied'}catch{const r=document.createRange();r.selectNodeContents($('.email a'));getSelection().removeAllRanges();getSelection().addRange(r);$('#message').textContent='Address selected. Use Copy to save it.'}};
