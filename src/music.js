
/* ---------- Lagu pertandingan ----------
   Kalau ada assets/music/battle.mp3, file itu yang diputar (bisa offline).
   Kalau tidak, dipakai pemutar YouTube resmi yang tetap terlihat (perlu internet). */
const SONG_ID='rVTzv9qLyko', SONG_FILE='__SONG__';
let songEl=null, songOn=false, songClosed=false;
function syncSong(){
 const playing=!!G&&!G.over;
 if(!playing)songClosed=false;
 const online=navigator.onLine!==false&&/^(localhost|.*\.github\.io)$/.test(location.hostname);
 const want=playing&&S.song!==false&&!songClosed&&(!!SONG_FILE||online);
 if(songEl&&SONG_FILE){songEl.volume=S.bgm;if(document.hidden)songEl.pause();else if(songEl.paused)songEl.play().catch(()=>{})}
 if(songEl&&!SONG_FILE)songEl.classList.toggle('mid',!!(G&&G.hero)); /* mode hero: tombol aksi ada di kanan */
 if(want===songOn)return;
 songOn=want;
 if(!want){songEl.pause?.();songEl.remove?.();songEl=null;return}
 if(SONG_FILE){songEl=new Audio(SONG_FILE);songEl.loop=true;songEl.volume=S.bgm;songEl.play().catch(()=>{});return}
 songEl=document.createElement('div');songEl.id='song';
 songEl.innerHTML=`<button aria-label="Matikan lagu">✕ Lagu</button><iframe title="Lagu pertandingan" width="200" height="200" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube.com/embed/${SONG_ID}?autoplay=1&loop=1&playlist=${SONG_ID}&playsinline=1"></iframe>`;
 songEl.querySelector('button').onclick=()=>{songClosed=true};
 $('#app').appendChild(songEl);
}
