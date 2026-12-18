const musicEl=$("skyMusic"),musicToggle=$("skyMusicToggle"),musicVolume=$("skyMusicVolume"),musicNumber=$("skyMusicNumber"),musicStatus=$("skyMusicStatus"),musicChoice=$("skyMusicChoice");
const tracks={
 original:{title:"Sternenruhe",file:"sternenruhe.mp3"},
 floating:{title:"Floating Cities",file:"floating-cities.mp3"},
 clair:{title:"Clair de lune",file:"clair-de-lune.mp3"}
};
let musicRequested=false,musicToken=0,musicTrack=null;
const backgroundPositions=new Map();
try{const saved=localStorage.getItem("sky-music-volume");if(saved!==null&&Number.isFinite(+saved))musicVolume.value=String(Math.max(0,Math.min(100,+saved)))}catch(e){}
try{const saved=localStorage.getItem("sky-music-choice");if(saved&&Object.hasOwn(tracks,saved))musicChoice.value=saved}catch(e){}
function setMusicVolume(save=false){
 const v=Number(musicVolume.value);musicEl.volume=v/100;musicNumber.textContent=v+" %";
 if(save)try{localStorage.setItem("sky-music-volume",String(v))}catch(e){}
}
function updateMusic(text){
 const on=musicRequested&&!musicEl.paused;
 musicToggle.classList.toggle("on",on);musicToggle.setAttribute("aria-pressed",String(on));
 musicStatus.textContent=text||(on?"An · "+tracks[musicTrack].title:musicRequested?"Wird gestartet …":"Aus");
}
function selectTrack(key){
 if(musicTrack===key&&!musicEl.error)return;
 if(musicTrack&&Number.isFinite(musicEl.currentTime))backgroundPositions.set(musicTrack,musicEl.currentTime);
 musicTrack=key;
 musicEl.loop=true;
 const src="./gemeinsam/design/audio/"+tracks[key].file;
 musicEl.src=src;
 const resume=backgroundPositions.get(key);
 if(resume>0){
  musicEl.addEventListener("loadedmetadata",()=>{
   if(musicTrack===key&&musicEl.getAttribute("src")===src&&musicEl.currentTime<.5&&resume<musicEl.duration-1)musicEl.currentTime=resume;
  },{once:true});
 }
}
async function playMusic(key){
 key=Object.hasOwn(tracks,key)?key:"original";
 const token=++musicToken;
 musicRequested=true;
 selectTrack(key);
 updateMusic("Wird gestartet …");
 try{await musicEl.play();if(musicToken===token)updateMusic()}
 catch(e){
  if(musicToken!==token)return;
  musicRequested=false;updateMusic("Musik konnte nicht starten. Erneut tippen.");
 }
}
setMusicVolume();
musicVolume.addEventListener("input",()=>setMusicVolume(true));
musicToggle.addEventListener("click",()=>{
 if(musicRequested){++musicToken;musicRequested=false;musicEl.pause();updateMusic();return}
 void playMusic(musicChoice.value);
});
musicChoice.addEventListener("change",()=>{
 try{localStorage.setItem("sky-music-choice",musicChoice.value)}catch(e){}
 if(musicRequested)void playMusic(musicChoice.value);
});
musicEl.addEventListener("playing",()=>updateMusic());
musicEl.addEventListener("error",()=>{
 if(!musicRequested||!musicEl.error)return;
 ++musicToken;musicRequested=false;updateMusic("Audiodatei nicht erreichbar. Erneut tippen.");
});
