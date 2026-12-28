
/* ---------- Lagu pertandingan ----------
   Kalau ada assets/music/battle.mp3, file itu yang diputar (bisa offline).
   Kalau tidak, dipakai pemutar YouTube resmi yang tetap terlihat (perlu internet). */
const SONG_ID='rVTzv9qLyko', SONG_FILE='__SONG__';
let songEl=null, songOn=false, songClosed=false;
function syncSong(){
 const playing=!!G&&!G.over&&!movie;
 const file=G&&G.boss&&BOSS_FILE?BOSS_FILE:SONG_FILE;
 if(songOn&&SONG_FILE&&songEl&&songEl.dataset.f!==file){songEl.pause();songEl=null;songOn=false}
 if(!playing)songClosed=false;
 const online=navigator.onLine!==false&&/^(localhost|.*\.github\.io)$/.test(location.hostname);
 const want=playing&&S.song!==false&&!songClosed&&(!!SONG_FILE||online);
 if(songEl&&SONG_FILE){songEl.volume=S.bgm;if(document.hidden)songEl.pause();else if(songEl.paused)songEl.play().catch(()=>{})}
 if(songEl&&!SONG_FILE)songEl.classList.toggle('mid',!!(G&&G.hero)); /* mode hero: tombol aksi ada di kanan */
 if(want===songOn)return;
 songOn=want;
 if(!want){songEl.pause?.();songEl.remove?.();songEl=null;return}
 if(SONG_FILE){songEl=new Audio(file);songEl.dataset.f=file;songEl.loop=true;songEl.volume=S.bgm;songEl.play().catch(()=>{});return}
 songEl=document.createElement('div');songEl.id='song';
 songEl.innerHTML=`<button aria-label="Matikan lagu">✕ Lagu</button><iframe title="Lagu pertandingan" width="200" height="200" allow="autoplay; encrypted-media" referrerpolicy="strict-origin-when-cross-origin" src="https://www.youtube.com/embed/${SONG_ID}?autoplay=1&loop=1&playlist=${SONG_ID}&playsinline=1"></iframe>`;
 songEl.querySelector('button').onclick=()=>{songClosed=true};
 $('#app').appendChild(songEl);
}

/* lagu menu: toko, gudang senjata, kostum, multiplayer, dan Secret mode */
const MENU_FILE='__MENU__';
let menuEl=null, menuOn=false;
function syncMenu(){
 const want=!G&&!movie&&!!MENU_FILE&&(['shop','armory','skins','mp','ending'].includes(screen)||!!secretEl);
 if(want&&!menuEl){menuEl=new Audio(MENU_FILE);menuEl.loop=true}
 menuOn=want;
 if(!menuEl)return;
 menuEl.volume=S.bgm;
 if(want&&!document.hidden){if(menuEl.paused)menuEl.play().catch(()=>{})}
 else if(!menuEl.paused){menuEl.pause();if(!want)menuEl.currentTime=0}
}

/* ---------- celoteh pasukan ---------- */
const LINES={miner:['Gems!','Kerja lagi.','Batu berkilau!'],sword:['Serbu!','Demi kerajaan!','Ayo tarung!'],archer:['Panah siap.','Aku melihat mereka.','Tembakan bagus!'],
 spear:['Tahan garis!','Tak ada yang lewat.','Perisai naik!'],mage:['Rasakan sihirku!','Demi bintang-bintang.','Mundur semua.'],giant:['HANCURKAN!','Waktunya palu!','RAAAH!']};
let chatT=3;
function chatter(dt){
 if(!G)return;
 for(const u of G.units)if(u.sayT>0)u.sayT-=dt;
 if(paused||G.over||(chatT-=dt)>0)return;
 chatT=3.5+R()*4;
 const vw=W/sc, all=G.units.filter(u=>u.team>0&&!u.hidden&&LINES[u.k]);
 const near=all.filter(u=>u.x>cam&&u.x<cam+vw), list=near.length?near:all;
 if(!list.length)return;
 /* pilih jenis unit dulu, supaya penambang yang banyak tidak mendominasi */
 const kinds=[...new Set(list.map(u=>u.k))], k=kinds[R()*kinds.length|0], same=list.filter(u=>u.k===k), u=same[R()*same.length|0], i=R()*3|0;
 u.say=LINES[k][i];u.sayT=1.8;play('v_'+k+(i+1));
}
