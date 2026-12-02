const earthHistoryStages=[
  ["Vor etwa 4,54 Mrd. Jahren","Die Erde wächst","Staub und Gesteinsbrocken stießen zusammen. Über viele Millionen Jahre wuchs daraus die junge Erde. Altersschätzungen beruhen unter anderem auf der radiometrischen Datierung von Meteoriten.","USGS: Das Alter der Erde","https://pubs.usgs.gov/gip/geotime/age.html",["#fff3b1","#ee8937","#6c252d","#ffad62"],54,"dust"],
  ["Vor etwa 4,5 Mrd. Jahren","Die Entstehung des Mondes","Nach der führenden Hypothese schleuderte ein gewaltiger Einschlag Material der jungen Erde und des auftreffenden Körpers ins All. Aus Trümmern bildete sich der Mond. Die Einzelheiten werden noch erforscht.","NASA: Entstehung des Mondes","https://science.nasa.gov/moon/formation/",["#fff2a1","#ff641f","#801d23","#ff805b"],64,"collision"],
  ["Vor etwa 4,4 Mrd. Jahren","Frühe Kruste und Wasser","Die Oberfläche kühlte ab und feste Kruste entstand. Sehr alte Zirkonkristalle liefern indirekte Hinweise darauf, dass es damals bereits flüssiges Wasser gegeben haben könnte. Wie ausgedehnt die ersten Ozeane waren, ist offen.","NASA: Uralte Kristalle","https://science.nasa.gov/earth/earth-observatory/ancient-crystals-suggest-earlier-ocean/",["#c0d0aa","#52777d","#233859","#8ab1bd"],65,"crust"],
  ["Vor etwa 3,5 Mrd. Jahren","Spuren frühen Lebens","Aus dieser Zeit stammen sehr alte Spuren mikrobiellen Lebens. Fossilien zeigen, dass Leben schon existierte, aber nicht genau, wann es erstmals entstand.","USGS: Fossilien und Erdzeitalter","https://pubs.usgs.gov/gip/fossils/numeric.html",["#bfe1a2","#397b6c","#193c51","#83d8a6"],65,"life"],
  ["Vor etwa 2,4 bis 2,1 Mrd. Jahren","Sauerstoff nimmt zu","Mikroorganismen setzten bei der Photosynthese Sauerstoff frei. Während des Großen Sauerstoffereignisses reicherte er sich dauerhaft in der Atmosphäre an. Der Gehalt blieb zunächst weit unter dem heutigen.","NASA: Der Anstieg des Sauerstoffs","https://astrobiology.nasa.gov/news/whiffs-and-the-rise-of-oxygen/",["#8bdecc","#3d819a","#203454","#84bce8"],65,"oxygen"],
  ["Vor etwa 720 bis 635 Mio. Jahren","Schneeball Erde","In dieser Zeit gab es zwei extreme Vereisungen. Eis reichte bis in tiefe Breiten. Ob und wo die Meere in diesen Phasen offen blieben, ist noch Gegenstand der Forschung.","PNAS: Lebensräume unter dem Eis","https://doi.org/10.1073/pnas.1909165116",["#f2fbff","#8bbdce","#446e93","#a9dbfa"],65,"ice"],
  ["Ab etwa 540 Mio. Jahren vor heute","Vielfalt in den Meeren","Im frühen Kambrium treten viele Tiergruppen deutlich im Fossilbericht hervor. Auch vor dem Kambrium gab es schon Tiere. Die sogenannte kambrische Explosion verlief über viele Millionen Jahre.","Smithsonian: Die Geschichte der Ozeane","https://ocean.si.edu/through-time/ocean-through-time",["#7bdef1","#277b9e","#19284f","#64c6ec"],65,"cambrian"],
  ["Vor etwa 250 Mio. Jahren","Der Superkontinent Pangäa","Plattentektonik hatte große Landmassen zu Pangäa vereint. Im Erdmittelalter begann der Superkontinent wieder auseinanderzubrechen. Diese Bewegung prägt die Erde bis heute.","USGS: Das Erdmittelalter","https://www.usgs.gov/youth-and-education-in-science/mesozoic",["#79d9ee","#3585a1","#173360","#82c9fa"],65,"pangaea"],
  ["Vor etwa 66 Mio. Jahren","Ein Einschlag verändert die Erde","Ein Asteroid schlug nahe der heutigen Halbinsel Yucatán ein. Die Folgen trugen zum Massenaussterben bei. Alle Dinosaurier außer der Linie der heutigen Vögel starben aus.","USGS: Ende des Erdmittelalters","https://www.usgs.gov/youth-and-education-in-science/mesozoic",["#e2b984","#77767d","#222e45","#ed8862"],65,"impact"],
  ["Heute","Unser blauer Planet","Ozeane bedecken gut 70 Prozent der Erde. Plattentektonik, Atmosphäre und Leben verändern den Planeten weiter. Die Erde ist der einzige bisher bekannte Ort mit Leben.","NASA: Die Erde","https://science.nasa.gov/earth/facts/",["#84ddff","#266fb0","#15356a","#81c7ff"],65,"modern"]
];
let earthHistoryUI,earthHistoryOpener,earthHistoryTimer;

function drawEarthHistory(ui,stage){
  const [,title,,,,colors,r,kind]=stage;
  ui.ehPictureTitle.textContent="Schematische Illustration: "+title;
  for(const [i,key] of ["ehLight","ehMid","ehDark","ehHaloColor"].entries())ui[key].setAttribute("stop-color",colors[i]);
  ui.ehHaloFade.setAttribute("stop-color",colors[3]);
  ui.ehRim.setAttribute("stroke",colors[3]);
  for(const key of ["ehClipCirc","ehRim","ehBodyDisc","ehShadow"])ui[key].setAttribute("r",r);
  const circle=(x,y,radius,fill,opacity=1)=>'<circle cx="'+x+'" cy="'+y+'" r="'+radius+'" fill="'+fill+'" opacity="'+opacity+'"/>';
  const line=(d,stroke,w=1,o=1)=>'<path d="'+d+'" fill="none" stroke="'+stroke+'" stroke-width="'+w+'" opacity="'+o+'" stroke-linecap="round"/>';
  const land=(d,fill,o=1)=>'<path d="'+d+'" fill="'+fill+'" opacity="'+o+'"/>';
  const particles=(n,key,color,fn)=>Array.from({length:n},(_,i)=>{
    const a=2.399963*i+key,b=(((i+1)*79)%127)/127;
    return fn(a,b,(i%5)/5,color);
  }).join("");
  const scars=()=>{
    const paths=["M77 98Q119 93 118 130t31 42","M108 45q-9 24 11 34t34 11l16 21 29 4","M201 50l-15 33 11 13-21 25 6 25 34 8","M99 130l37-14 8 9 10 5 5 24","M105 75l-18 17","M156 33l-9 18 13 24","M173 113l-10 14"];
    return paths.map(d=>line(d,"#79312c",5,.83)+line(d,"#ffbe61",1.3,.77)).join("");
  };
  const ripples=()=>["M88 96Q130 84 164 93t52 3","M87 116Q120 97 169 111t49 4","M99 133q39-15 89 0","M106 149q31-12 64-2","M101 78q34-9 75 1"].map(d=>line(d,"#c1f8fb",1,.36)).join("");
  const ancient=(color)=>land("M84 61C112 82 110 58 135 54Q165 47 165 61L151 73 153 85 138 97 134 114 114 128 104 117 86 117ZM160 121Q171 103 181 100L188 91 204 91 215 109 211 137 192 147 187 154 169 147Z",color,.86);
  const moon=(x,y,rr)=>circle(x,y,rr,"#aebed0")+circle(x+rr*.21,y+rr*.12,rr*.83,"#6b7b92",.53)+circle(x-rr*.28,y-rr*.28,rr*.20,"#66798c",.62);
  let surface="",outside="";
  switch(kind){
    case "dust":
      outside='<ellipse cx="151" cy="106" rx="119" ry="36" transform="rotate(-16 151 106)" fill="none" stroke="#f3a965" stroke-opacity=".22"/>'+particles(54,0,"#ffc074",(a,b,q,c)=>{
        const distance=67+55*b;return circle(151+Math.cos(a)*distance,106+Math.sin(a)*distance*.59,1.1+q*2.7,c,.28+q*.58);
      });
      surface=scars();break;
    case "collision":
      outside=land("M190 82Q219 18 279 39Q233 45 227 97Z","#ed6f42",.32)+line("M191 82Q235 20 279 39","#ffb65c",3,.81)+particles(24,2.4,"#ffc878",(a,b,q,c)=>circle(218+Math.cos(a)*46*b,61+Math.sin(a)*28*b,1+2*q,c,.44+q*.5));
      surface=scars()+circle(196,72,17,"#ffbd77",.8)+circle(195,72,9,"#fff3ba");break;
    case "crust":
      outside=moon(250,61,17);
      surface=ancient("#947564")+ripples()+line("M104 116q16-11 38-17m20-29 17-11","#ffc37a",2,.60);break;
    case "life":
      outside=moon(251,58,14);
      surface=ripples()+particles(33,1,"#e1dd92",(a,b,q,c)=>circle(149+Math.cos(a)*60*b,106+Math.sin(a)*44*b,1.7+q*2.5,c,.28+q*.49))+land("M82 130q40-13 68 20t81 1l14 35H70Z","#69a97a",.78);break;
    case "oxygen":
      outside='<circle cx="151" cy="106" r="73" fill="none" stroke="#8ac4fa" stroke-width="2" opacity=".34"/>'+moon(254,60,13);
      surface=ancient("#a0a271")+ripples()+particles(24,.5,"#dcffe9",(a,b,q,c)=>circle(156+Math.cos(a)*58*b,105+Math.sin(a)*53*b,1.8+q*2,c,.31+q*.41));break;
    case "ice":
      outside=moon(254,60,13);
      surface=land("M70 46q48 23 71 13t80-3v40q-24-9-62 7t-88 8Zm0 87q36-29 60-7t48-6 55 6v69H69Z","#e0f6ff",.85)+line("M124 66l8 24-11 13 11 16-8 22 17 9m36-90-12 16 13 25-16 20 13 16-11 28","#417ba7",2,.59)+ripples();break;
    case "cambrian":
      outside=moon(255,60,12);
      surface=ripples()+ancient("#89775b")+land("M91 141q39-8 71 13t62 5l2 19H80Z","#47a5a4",.45)+line("M122 143q8-10 17 1-9 8-17-1m40-11q5-10 12 0-5 10-12 0m-52-43q-1-8 8-5 6 8-8 5","#d8ecb9",1.8,.9);break;
    case "pangaea":
      outside=moon(255,60,12);
      surface=land("M120 43l25 6 10 16 29-8 22 13-12 16-14 5-12 11 9 12-11 14-1 16-22 26-21-9-18-22 6-14-12-19 9-16-1-19Z","#a7ad68",.93)+land("M122 55l20 8 12 16-6 9-20 1-13-10m4 43 23-5 21 11-7 11-15 5Z","#e3c180",.60)+ripples();break;
    case "impact":
      outside=moon(255,60,12)+line("M251 84q-29 3-74 31","#ffad61",4,.82)+line("M270 89q-37 5-83 25","#f17b58",1.2,.83);
      surface=ancient("#a69d79")+circle(178,113,16,"#fd8753",.64)+circle(178,113,7,"#ffdfa4",.94)+line("M78 77q55 6 107-9t52 15M64 116q68-7 89-2t71 26","#ccb0a1",8,.37);break;
    case "modern":
      outside=moon(256,61,12);
      surface=land("M87 54Q107 44 117 56l10-3 15 9-8 10-17 1-8 14 2 14 12 10 11 2 10 11-4 18-12 17-3-18-8-7-7-16-11-8-7-14-8-20Z M155 50l21-4 25 4 22 13 6 16-12 5-12-6-12 11-14-2-2 17 10 5-4 17-13 13-11-15-6-18-14-4 4-16 16-14-8-8Z M189 136l16-9 15 5 1 11-12 8-14-4Z","#8fc988",.96)+line("M91 71q25-9 55-4m17 18q22 7 52-5m-119 53q8 11 31 16t40 1m11-28q23-7 39-2","#e9fcff",3.9,.68)+line("M107 163q32 16 79 1","#e4faff",5,.78);break;
  }
  ui.ehOutside.innerHTML=outside;
  ui.ehMarks.innerHTML=surface;
}

function updateEarthHistory(value){
  const ui=earthHistoryUI;
  const last=earthHistoryStages.length-1;
  const index=Math.max(0,Math.min(last,Math.round(Number(value)||0)));
  const stage=earthHistoryStages[index];
  const [when,title,description,source,href]=stage;
  ui.ehSlider.value=index;
  ui.ehSlider.setAttribute("aria-valuetext",(index+1)+" von "+(last+1)+": "+when+", "+title);
  ui.ehWhen.textContent=when;
  ui.ehStageTitle.textContent=title;
  ui.ehText.textContent=description;
  ui.ehSource.textContent=source;
  ui.ehSource.href=href;
  ui.ehPrev.disabled=index===0;
  ui.ehNext.disabled=index===last;
  drawEarthHistory(ui,stage);
}

function stopEarthHistoryPlayback(){
  if(earthHistoryTimer){clearInterval(earthHistoryTimer);earthHistoryTimer=undefined;}
  if(earthHistoryUI)earthHistoryUI.ehPlay.textContent="Abspielen";
}

function initEarthHistory(){
  if(earthHistoryUI)return true;
  const dialog=document.getElementById("earthHistory");
  if(!dialog)return false;
  const keys=["ehClose","ehStars","ehOutside","ehRim","ehBodyDisc","ehMarks","ehShadow","ehWhen","ehStageTitle","ehText","ehSource","ehSlider","ehPrev","ehPlay","ehNext","ehPictureTitle","ehLight","ehMid","ehDark","ehHaloColor","ehHaloFade","ehClipCirc"];
  const ui=Object.fromEntries(keys.map(key=>[key,dialog.querySelector("#"+key)]));
  ui.dialog=dialog;
  earthHistoryUI=ui;
  ui.ehStars.innerHTML=Array.from({length:57},(_,i)=>'<circle cx="'+((i*73+17)%317)+'" cy="'+((i*41+6)%210)+'" r="'+(i%8===0?1.05:.56)+'" opacity="'+(.25+(i%6)*.1)+'"/>').join("");
  ui.ehSlider.max=earthHistoryStages.length-1;
  ui.ehClose.addEventListener("click",closeEarthHistory);
  ui.ehSlider.addEventListener("input",()=>{stopEarthHistoryPlayback();updateEarthHistory(ui.ehSlider.value);});
  ui.ehPrev.addEventListener("click",()=>{stopEarthHistoryPlayback();updateEarthHistory(Number(ui.ehSlider.value)-1);});
  ui.ehNext.addEventListener("click",()=>{stopEarthHistoryPlayback();updateEarthHistory(Number(ui.ehSlider.value)+1);});
  ui.ehPlay.addEventListener("click",()=>{
    if(earthHistoryTimer){stopEarthHistoryPlayback();return;}
    const last=earthHistoryStages.length-1;
    if(Number(ui.ehSlider.value)>=last)updateEarthHistory(0);
    ui.ehPlay.textContent="Pause";
    earthHistoryTimer=setInterval(()=>{
      const index=Number(ui.ehSlider.value)+1;
      updateEarthHistory(index);
      if(index>=last)stopEarthHistoryPlayback();
    },2400);
  });
  dialog.addEventListener("cancel",e=>{e.preventDefault();closeEarthHistory();});
  dialog.addEventListener("close",()=>{if(!isEarthHistoryOpen())stopEarthHistoryPlayback();});
  updateEarthHistory(0);
  return true;
}

function isEarthHistoryOpen(){
  return Boolean(earthHistoryUI?.dialog.open);
}

function openEarthHistory(invoker){
  if(!initEarthHistory())return false;
  const {dialog,ehSlider}=earthHistoryUI;
  if(dialog.open)return true;
  earthHistoryOpener=invoker instanceof HTMLElement?invoker:document.activeElement;
  dialog.showModal();
  ehSlider.focus({preventScroll:true});
  return true;
}

function closeEarthHistory(){
  if(!isEarthHistoryOpen())return false;
  stopEarthHistoryPlayback();
  earthHistoryUI.dialog.close();
  if(earthHistoryOpener instanceof HTMLElement&&earthHistoryOpener.isConnected&&earthHistoryOpener.getClientRects().length){
    earthHistoryOpener.focus({preventScroll:true});
  }
  earthHistoryOpener=undefined;
  return true;
}
