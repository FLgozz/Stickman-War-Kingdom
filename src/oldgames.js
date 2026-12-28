
/* ---------- Play Old Games: rak emulator ---------- */
const OLD_FILE='__OLD__', OLD_ENGINE=__ENGINE__;
const oldPad=(x,y,w,h,c,d='')=>`<svg viewBox="0 0 160 100" aria-hidden="true"><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="26" fill="${c}" stroke="#0008" stroke-width="3"/>${d}</svg>`;
const cross=(x,y)=>`<path d="M${x-5} ${y-15}h10v10h10v10h-10v10h-10v-10h-10v-10h10z" fill="#15151c"/>`;
const dot=(x,y,c,r=7)=>`<circle cx="${x}" cy="${y}" r="${r}" fill="${c}" stroke="#0008" stroke-width="2"/>`;
const OLD_SYS={
 genesis:{name:'Sega Mega Drive / Genesis',core:'segaMD',ext:['md','gen','smd','bin','zip'],get:'https://itch.io/games/tag-homebrew/tag-mega-drive',
  art:oldPad(12,22,136,58,'#23232c',cross(44,50)+dot(98,60,'#c8323c')+dot(115,51,'#c8323c')+dot(132,43,'#c8323c')+'<rect x="66" y="44" width="18" height="6" rx="3" fill="#888"/>')},
 nes:{name:'Nintendo (NES)',core:'nes',ext:['nes','zip'],get:'https://itch.io/games/tag-homebrew/tag-nes',
  art:oldPad(10,24,140,54,'#c9c6be',cross(42,51)+dot(108,56,'#b3202c',9)+dot(132,56,'#b3202c',9)+'<rect x="62" y="56" width="15" height="6" rx="3" fill="#333"/><rect x="81" y="56" width="15" height="6" rx="3" fill="#333"/>')},
 neogeo:{name:'Neo Geo (dingdong)',core:'arcade',ext:['zip'],get:'https://itch.io/games/tag-neogeo',
  art:'<svg viewBox="0 0 160 100" aria-hidden="true"><path d="M48 98V30l10-24h44l10 24v68z" fill="#7a1420" stroke="#0008" stroke-width="3"/><rect x="58" y="12" width="44" height="10" fill="#ffc43d"/><rect x="58" y="28" width="44" height="30" fill="#0b1830" stroke="#000" stroke-width="3"/><path d="M50 66h60l6 12H44z" fill="#222"/><path d="M64 72v-9" stroke="#ccc" stroke-width="3"/>'+dot(64,61,'#e33',5)+dot(84,72,'#ffc43d',3)+dot(93,72,'#3ad',3)+dot(102,72,'#5c5',3)+'</svg>'}};
let oldEl=null,oldSong=null,oldSys='genesis',oldPlaying=false;

/* file game disimpan di perangkat (IndexedDB) */
const oldDB=()=>new Promise((ok,no)=>{const r=indexedDB.open('oldgames',1);r.onupgradeneeded=()=>r.result.createObjectStore('g',{keyPath:'id'});r.onsuccess=()=>ok(r.result);r.onerror=()=>no(r.error)});
async function oldTx(mode,fn){const db=await oldDB();return new Promise((ok,no)=>{const t=db.transaction('g',mode),r=fn(t.objectStore('g'));t.oncomplete=()=>ok(r&&r.result);t.onerror=t.onabort=()=>no(t.error)})}

function openOld(){
 if(oldEl||G)return;
 closeSecret();show('title');screen='old';
 oldEl=document.createElement('div');oldEl.id='old';$('#app').appendChild(oldEl);
 if(OLD_FILE){oldSong=new Audio(OLD_FILE);oldSong.loop=true;oldSong.volume=S.bgm;oldSong.play().catch(()=>{})}
 oldHome();
}
function closeOld(){
 oldSong?.pause();oldSong=null;oldEl?.remove();oldEl=null;oldPlaying=false;show('title');
}
function oldHome(){
 oldPlaying=false;if(oldSong&&oldSong.paused)oldSong.play().catch(()=>{});
 oldEl.innerHTML=`<div class="old-scr"><button class="old-back" data-og="exit">‹ Kembali</button><h2>Play Old Games</h2>
 <div class="old-row"><button data-og="scroll" data-v="-1" aria-label="Geser kiri">‹</button><div class="old-list">${Object.entries(OLD_SYS).map(([k,s])=>`<button class="old-card" data-og="sys" data-v="${k}">${s.art}<b>${s.name}</b></button>`).join('')}</div><button data-og="scroll" data-v="1" aria-label="Geser kanan">›</button></div>
 <button data-og="get">Want to download game? Click me!</button></div>`;
}
function oldGet(){
 oldEl.innerHTML=`<div class="old-scr"><button class="old-back" data-og="home">‹ Kembali</button><h2>Download game</h2>
 ${Object.entries(OLD_SYS).map(([k,s])=>`<div class="old-item"><b>${s.name}</b><button data-og="dl" data-v="${k}">Download</button></div>`).join('')}
 <p>Game homebrew buatan penggemar. Cek harga dan izinnya di halaman tiap game, lalu pakai "Add file game".</p></div>`;
}
async function oldShelf(k){
 oldSys=k;oldPlaying=false;if(oldSong&&oldSong.paused)oldSong.play().catch(()=>{});
 let all=[];try{all=(await oldTx('readonly',o=>o.getAll())).filter(x=>x.sys===k)}catch(e){}
 if(!oldEl||oldSys!==k)return;
 const games=all.filter(x=>x.name.toLowerCase()!=='neogeo.zip'), bios=all.length>games.length;
 oldEl.innerHTML=`<div class="old-scr"><button class="old-back" data-og="home">‹ Kembali</button><h2>${OLD_SYS[k].name}</h2>
 <label class="old-add">+ Add file game<input type="file" id="oldfile" multiple hidden></label>
 ${k==='neogeo'?`<p>${bios?'BIOS neogeo.zip sudah ada.':'Neo Geo butuh BIOS. Tambahkan juga file neogeo.zip milikmu lewat tombol di atas.'}</p>`:''}
 ${games.length?games.map(x=>`<div class="old-item"><button class="old-name" data-og="play" data-v="${esc(x.id)}">▶ ${esc(x.name)}</button><button data-og="del" data-v="${esc(x.id)}" aria-label="Hapus">✕</button></div>`).join(''):'<p class="old-none">No game</p>'}</div>`;
}
async function oldAdd(files){
 const s=OLD_SYS[oldSys];let bad=0;
 for(const f of files){
  if(!s.ext.includes(f.name.split('.').pop().toLowerCase())){bad++;continue}
  try{await oldTx('readwrite',o=>o.put({id:oldSys+'/'+f.name,sys:oldSys,name:f.name,blob:f}))}catch(e){toast('Gagal menyimpan: penyimpanan penuh?')}
 }
 if(bad)toast('File harus berformat .'+s.ext.join(', .'));
 oldShelf(oldSys);
}
async function oldPlay(id){
 if(!OLD_ENGINE)return toast('Mesin emulator belum terpasang di versi ini');
 const x=await oldTx('readonly',o=>o.get(id));
 const b=oldSys==='neogeo'?await oldTx('readonly',o=>o.get('neogeo/neogeo.zip')):null;
 if(!x||!oldEl)return;
 oldPlaying=true;oldSong?.pause();
 oldEl.innerHTML='<iframe title="Emulator" allow="autoplay; gamepad; fullscreen" src="emu/index.html"></iframe><button class="old-back old-quit" data-og="quit">✕</button>';
 const fr=oldEl.querySelector('iframe'), file=r=>r&&new File([r.blob],r.name);
 fr.onload=()=>{fr.contentWindow.postMessage({sys:oldSys,core:OLD_SYS[oldSys].core,rom:file(x),bios:file(b),volume:S.sfx??1},'*');fr.focus()};
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-og]');if(!b||!oldEl)return;
 const a=b.dataset.og,v=b.dataset.v;sfx.coin?.();
 if(a==='exit')return closeOld();
 if(a==='home')return oldHome();
 if(a==='quit')return oldShelf(oldSys); /* iframe dibuang, memori emulator bebas */
 if(a==='sys')return oldShelf(v);
 if(a==='get')return oldGet();
 if(a==='dl')return openLink(OLD_SYS[v].get);
 if(a==='play')return oldPlay(v);
 if(a==='del'){await oldTx('readwrite',o=>o.delete(v));return oldShelf(oldSys)}
 if(a==='scroll'){const l=oldEl.querySelector('.old-list');l.scrollBy({left:v*l.clientWidth*.7,behavior:'smooth'})}
});
document.addEventListener('change',e=>{if(e.target.id==='oldfile')oldAdd([...e.target.files])});
document.addEventListener('visibilitychange',()=>{if(!oldSong)return;if(document.hidden)oldSong.pause();else if(!oldPlaying)oldSong.play().catch(()=>{})});
