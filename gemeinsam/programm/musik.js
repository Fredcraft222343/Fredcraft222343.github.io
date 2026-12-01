/* Musik startet nur unmittelbar auf Benutzeraktion; keine Dienste, kein Upload. */
const musicEl=$("skyMusic"),musicToggle=$("skyMusicToggle"),musicVolume=$("skyMusicVolume"),musicNumber=$("skyMusicNumber"),musicStatus=$("skyMusicStatus");
let musicRequested=false,musicToken=0;
try{const saved=localStorage.getItem("sky-music-volume");if(saved!==null&&Number.isFinite(+saved))musicVolume.value=String(Math.max(0,Math.min(100,+saved)))}catch(e){}
function setMusicVolume(save=false){
 const v=Number(musicVolume.value);musicEl.volume=v/100;musicNumber.textContent=v+" %";
 if(save)try{localStorage.setItem("sky-music-volume",String(v))}catch(e){}
}
function updateMusic(text){
 const on=musicRequested&&!musicEl.paused;
 musicToggle.classList.toggle("on",on);musicToggle.setAttribute("aria-pressed",String(on));
 musicStatus.textContent=text||(on?"An · Sternenruhe":"Aus · Sternenruhe");
}
setMusicVolume();
musicVolume.addEventListener("input",()=>setMusicVolume(true));
musicToggle.addEventListener("click",async()=>{
 const token=++musicToken;
 if(musicRequested){musicRequested=false;musicEl.pause();updateMusic();return}
 musicRequested=true;updateMusic("Wird gestartet …");
 try{await musicEl.play();if(musicToken===token)updateMusic()}
 catch(e){if(musicToken===token){musicRequested=false;updateMusic("Musik konnte hier nicht starten.")}}
});
musicEl.addEventListener("play",()=>updateMusic());
musicEl.addEventListener("pause",()=>updateMusic());
musicEl.addEventListener("error",()=>{musicRequested=false;++musicToken;updateMusic("Audiodatei nicht erreichbar.")});
