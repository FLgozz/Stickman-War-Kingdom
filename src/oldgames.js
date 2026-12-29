
/* ---------- Play Old Games: rak emulator ---------- */
const OLD_FILE='__OLD__', OLD_ENGINE=__ENGINE__, OLD_CORES=__CORES__;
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
const oldSms=dot(112,52,'#c8323c',9)+dot(132,52,'#c8323c',9)+cross(42,49)+'<rect x="66" y="34" width="30" height="7" fill="#c8323c"/>';
const oldHand=(c,lcd,btn)=>`<svg viewBox="0 0 160 100" aria-hidden="true"><rect x="46" y="4" width="68" height="92" rx="10" fill="${c}" stroke="#0008" stroke-width="3"/><rect x="56" y="13" width="48" height="36" rx="3" fill="#222"/><rect x="62" y="19" width="36" height="24" fill="${lcd}"/><path d="M62 61h7v7h7v7h-7v7h-7v-7h-7v-7h7z" fill="#15151c"/>${dot(100,68,btn,6)+dot(88,75,btn,6)}</svg>`;
Object.assign(OLD_SYS,{
 sms:{name:'Sega Master System',core:'genesis_plus_gx',ext:['sms','zip'],get:'https://itch.io/games/tag-homebrew/tag-sega-master-system',art:oldPad(12,22,136,56,'#2b2b33',oldSms)},
 gg:{name:'Sega Game Gear',core:'genesis_plus_gx',ext:['gg','zip'],get:'https://itch.io/games/tag-homebrew/tag-sega',
  art:oldPad(6,18,148,66,'#33363f','<rect x="54" y="27" width="52" height="44" rx="4" fill="#111"/><rect x="60" y="33" width="40" height="32" fill="#5ab0e8"/>'+cross(32,50)+dot(124,56,'#777')+dot(139,44,'#777'))},
 gbc:{name:'Game Boy / Color',core:'mgba',ext:['gb','gbc','zip'],get:'https://itch.io/games/tag-gameboy/tag-homebrew',art:oldHand('#2f9e8f','#c6e56b','#2a2140')},
 gba:{name:'Game Boy Advance',core:'mgba',ext:['gba','zip'],get:'https://itch.io/games/tag-gameboy-advance/tag-homebrew',
  art:oldPad(6,22,148,58,'#5b4fa8','<rect x="50" y="30" width="60" height="40" rx="4" fill="#111"/><rect x="56" y="35" width="48" height="30" fill="#8fd0f0"/>'+cross(28,48)+dot(126,56,'#2a2140')+dot(140,45,'#2a2140'))}});
/* nama sistem EmulatorJS ke nama file mesinnya */
const CORE_FILE={segaMD:'genesis_plus_gx',nes:'fceumm',arcade:'fbneo'};
/* Sega CD memakai mesin Genesis. BIOS tidak disertakan: pemain menambahkan miliknya sendiri. */
OLD_SYS.segacd={name:'Sega CD / Mega CD',core:'genesis_plus_gx',ext:['chd','iso','cue','zip','bin'],get:'https://itch.io/games/tag-homebrew/tag-sega',
 art:'<svg viewBox="0 0 160 100" aria-hidden="true"><circle cx="80" cy="50" r="44" fill="#cfd8e6" stroke="#0008" stroke-width="3"/><path d="M80 50L42 28A44 44 0 0 1 72 7z" fill="#7fd0ff"/><path d="M80 50l38 22a44 44 0 0 1-30 21z" fill="#c9a6ff"/><circle cx="80" cy="50" r="12" fill="#10203c" stroke="#8894a8" stroke-width="5"/></svg>'};
/* BIOS dikenali dari nama file, lalu diberi nama baku yang dicari mesinnya */
const isBios=(k,name)=>k==='neogeo'?name.toLowerCase()==='neogeo.zip':k==='segacd'&&/\.bin$/i.test(name);
const cdBiosName=n=>/bios_cd_e|europe|[ _(]eu/i.test(n)?'bios_CD_E.bin':/bios_cd_j|japan|[ _(]jp/i.test(n)?'bios_CD_J.bin':'bios_CD_U.bin';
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
const OLD_MENU=[
 ['genesis','GENESIS'],['segacd','SEGA CD'],['nes','NINTENDO'],['neogeo','DINGDONG'],['sms','MASTER SYSTEM'],['gg','GAME GEAR'],['gbc','GB COLOR'],['gba','GB ADVANCE']]
 .map(([k,label])=>[k,label,OLD_SYS[k].name+'. Ketuk untuk melihat game milikmu.']).concat([['get','DOWNLOAD','Want to download game? Click me!']]);
let oldSel=0;
const oldArrow='<svg viewBox="0 0 160 100" aria-hidden="true"><path d="M64 10h32v38h22L80 82 42 48h22z" fill="#ffd23d" stroke="#000" stroke-width="4"/><path d="M36 90h88" stroke="#fff" stroke-width="9" stroke-linecap="round"/></svg>';
function oldHome(){
 oldPlaying=false;if(oldSong&&oldSong.paused)oldSong.play().catch(()=>{});
 oldEl.innerHTML=`<div class="old-home"><div class="old-deco" aria-hidden="true">${OLD_SYS.genesis.art}${OLD_SYS.nes.art}</div>
 <button class="old-back" data-og="exit">‹ Kembali</button><h2>Play Old Games</h2>
 ${OLD_MENU.map(([k,label],n)=>`<button class="old-orb" data-og="pick" data-v="${n}" aria-label="${label}"><span>${k==='get'?oldArrow:OLD_SYS[k].art}</span><b>${label}</b></button>`).join('')}
 <div class="old-bar"><button data-og="turn" data-v="-1" aria-label="Sebelumnya">‹</button><p aria-live="polite"></p><button data-og="turn" data-v="1" aria-label="Berikutnya">›</button></div></div>`;
 oldTurn(0);
}
/* posisi lingkaran menurut urutan dari yang terpilih: [kiri %, atas %, ukuran vmin, gelap] */
const OLD_SPOT=[[76,46,54,1],[52,65,37,.8],[33,70,27,.62],[55,24,32,.7]];
function oldTurn(d){
 const n=OLD_MENU.length;oldSel=(oldSel+d+n)%n;
 oldEl.querySelectorAll('.old-orb').forEach((b,i)=>{
  const r=(i-oldSel+n)%n, spot=r<3?r:r===n-1?3:-1, [x,y,size,light]=spot<0?[10,70,14,0]:OLD_SPOT[spot];
  b.disabled=spot<0;
  b.style.cssText=`left:${x}%;top:${y}%;--d:${size}vmin;filter:brightness(${light});z-index:${size};opacity:${spot<0?0:1};pointer-events:${spot<0?'none':'auto'}`;
  b.classList.toggle('sel',i===oldSel);
 });
 oldEl.querySelector('.old-bar p').textContent=OLD_MENU[oldSel][2];
}
function oldPick(i){
 if(i!==oldSel)return oldTurn(i-oldSel);
 const k=OLD_MENU[i][0];return k==='get'?oldGet():oldShelf(k);
}
/* geser jari ke kiri atau kanan */
let oldX=null;
document.addEventListener('touchstart',e=>{oldX=oldEl&&e.target.closest('.old-home')?e.touches[0].clientX:null},{passive:true});
document.addEventListener('touchend',e=>{if(oldX===null||!oldEl?.querySelector('.old-home'))return;const dx=e.changedTouches[0].clientX-oldX;oldX=null;if(Math.abs(dx)>45)oldTurn(dx<0?1:-1)},{passive:true});
document.addEventListener('keydown',e=>{if(!oldEl?.querySelector('.old-home'))return;if(e.key==='ArrowRight')oldTurn(1);if(e.key==='ArrowLeft')oldTurn(-1)});
function oldGet(){
 oldEl.innerHTML=`<div class="old-scr"><button class="old-back" data-og="home">‹ Kembali</button><h2>Download game</h2>
 ${Object.entries(OLD_SYS).map(([k,s])=>`<div class="old-item"><b>${s.name}</b><button data-og="dl" data-v="${k}">Download</button></div>`).join('')}
 <p>Game homebrew buatan penggemar. Cek harga dan izinnya di halaman tiap game, lalu pakai "Add file game".</p></div>`;
}
async function oldShelf(k){
 oldIdle();oldSys=k;oldPlaying=false;if(oldSong&&oldSong.paused)oldSong.play().catch(()=>{});
 let all=[];try{all=(await oldTx('readonly',o=>o.getAll())).filter(x=>x.sys===k)}catch(e){}
 if(!oldEl||oldSys!==k)return;
 const games=all.filter(x=>!isBios(k,x.name)), bios=all.length>games.length;
 oldEl.innerHTML=`<div class="old-scr"><button class="old-back" data-og="home">‹ Kembali</button><h2>${OLD_SYS[k].name}</h2>
 <label class="old-add" tabindex="0">+ Add file game<input type="file" id="oldfile" multiple hidden></label>
 <div class="old-opsi"><button data-og="map">🎮 Mapping tombol</button><button data-og="stick">${labelStik()}</button></div>
 ${k==='neogeo'?`<p>${bios?'BIOS neogeo.zip sudah ada.':'Neo Geo butuh BIOS. Tambahkan juga file neogeo.zip milikmu lewat tombol di atas.'}</p>`:''}
 ${k==='segacd'?`<p>${bios?'BIOS sudah ada: '+esc(all.filter(x=>isBios(k,x.name)).map(x=>x.name).join(', ')):'Sega CD butuh BIOS. Tambahkan file BIOS .bin milikmu lewat tombol di atas.'} Game: .chd, .iso, atau .cue + .bin dalam satu .zip.</p>`:''}
 ${games.length?games.map(x=>`<div class="old-item"><button class="old-name" data-og="play" data-v="${esc(x.id)}">▶ ${esc(x.name)}</button><button data-og="del" data-v="${esc(x.id)}" aria-label="Hapus">✕</button></div>`).join(''):'<p class="old-none">No game</p>'}</div>`;
}
async function oldAdd(files){
 const s=OLD_SYS[oldSys];let bad=0;
 for(const f of files){
  if(!s.ext.includes(f.name.split('.').pop().toLowerCase())){bad++;continue}
  if(oldSys==='segacd'&&isBios(oldSys,f.name)&&f.size>1048576){toast('File .bin sebesar itu bukan BIOS. Masukkan .cue + .bin game dalam satu .zip');continue}
  if(f.size>5e7)toast('Menyimpan game besar, tunggu sebentar...');
  try{await oldTx('readwrite',o=>o.put({id:oldSys+'/'+f.name,sys:oldSys,name:f.name,blob:f}))}catch(e){toast('Gagal menyimpan: penyimpanan penuh?')}
 }
 if(bad)toast('File harus berformat .'+s.ext.join(', .'));
 oldShelf(oldSys);
}
/* File game disiapkan sendiri sebelum diberikan ke mesin, supaya pemain tidak terlempar ke menu RetroArch */
const ROM_EXT={genesis:['md','gen','smd','bin'],nes:['nes'],sms:['sms','bin'],gg:['gg','bin','sms'],gbc:['gbc','gb'],gba:['gba']};
const extOf=n=>n.split('.').pop().toLowerCase();
async function zipList(blob){
 const tail=new Uint8Array(await blob.slice(-66000).arrayBuffer()), t=new DataView(tail.buffer);
 let e=tail.length-22;while(e>=0&&t.getUint32(e,true)!==0x06054b50)e--;
 if(e<0)throw new Error('zip rusak');
 const n=t.getUint16(e+10,true), size=t.getUint32(e+12,true), at=t.getUint32(e+16,true);
 const dir=new DataView(await blob.slice(at,at+size).arrayBuffer()), out=[];
 for(let i=0,o=0;i<n;i++){
  const len=dir.getUint16(o+28,true);
  out.push({method:dir.getUint16(o+10,true),packed:dir.getUint32(o+20,true),at:dir.getUint32(o+42,true),name:new TextDecoder().decode(new Uint8Array(dir.buffer,o+46,len))});
  o+=46+len+dir.getUint16(o+30,true)+dir.getUint16(o+32,true);
 }
 return out.filter(x=>!x.name.endsWith('/')&&!x.name.startsWith('__MACOSX'));
}
async function zipRead(blob,x){
 const h=new DataView(await blob.slice(x.at,x.at+30).arrayBuffer());
 const start=x.at+30+h.getUint16(26,true)+h.getUint16(28,true), data=blob.slice(start,start+x.packed);
 if(x.method===0)return data;
 if(x.method!==8)throw new Error('jenis kompresi ZIP tidak didukung');
 return new Response(data.stream().pipeThrough(new DecompressionStream('deflate-raw'))).blob();
}
/* hasil: {file} siap dimainkan, atau {why} alasan tidak bisa */
async function prepareRom(k,name,blob){
 const head=new Uint8Array(await blob.slice(0,4).arrayBuffer()), sig=String.fromCharCode(...head);
 if(sig.startsWith('7z')||sig.startsWith('Rar'))return {why:'File ini sebenarnya arsip 7z atau RAR. Ekstrak dulu di ZArchiver, lalu tambahkan file gamenya.'};
 if(sig.startsWith('<'))return {why:'File ini halaman web, bukan game. Unduhannya gagal, coba unduh ulang.'};
 if(!sig.startsWith('PK'))return {file:new File([blob],name)};
 const list=await zipList(blob), want=ROM_EXT[k];
 const x=want.map(e=>list.find(f=>extOf(f.name)===e)).find(Boolean);
 if(!x)return {why:`ZIP ini tidak berisi file .${want.join(' / .')}. Isinya: ${list.slice(0,6).map(f=>f.name).join(', ')||'kosong'}`};
 let out=x.name.split('/').pop();
 /* beberapa file berakhiran .bin: mesin Sega menentukan konsol dari akhiran nama */
 if((k==='sms'||k==='gg')&&extOf(out)==='bin')out=out.replace(/bin$/i,k);
 return {file:new File([await zipRead(blob,x)],out)};
}
/* ---------- mapping tombol keyboard & gamepad, dan pilihan D-pad atau joystick ---------- */
/* [indeks RetroPad, nama, tombol keyboard, tombol gamepad] */
const ARAH=[[4,'Atas','ArrowUp','b12 a1-'],[5,'Bawah','ArrowDown','b13 a1+'],[6,'Kiri','ArrowLeft','b14 a0-'],[7,'Kanan','ArrowRight','b15 a0+']];
const DUA=(a,b,tengah)=>[[0,a,'KeyZ','b0'],[8,b,'KeyX','b1'],...tengah];
const SELSTA=[[2,'Select','ShiftRight','b8'],[3,'Start','Enter','b9']];
const GEN=[[1,'A','KeyZ','b2'],[0,'B','KeyX','b0'],[8,'C','KeyC','b1'],[10,'X','KeyA','b4'],[9,'Y','KeyS','b3'],[11,'Z','KeyD','b5'],[2,'Mode','ShiftRight','b8'],[3,'Start','Enter','b9']];
const OLD_KEYS={genesis:GEN,segacd:GEN,nes:DUA('B','A',SELSTA),gbc:DUA('B','A',SELSTA),
 gba:DUA('B','A',[[10,'L','KeyA','b4'],[11,'R','KeyS','b5'],...SELSTA]),
 sms:DUA('1','2',[[3,'Pause','Enter','b9']]),gg:DUA('1','2',[[3,'Start','Enter','b9']]),
 neogeo:[[0,'A','KeyZ','b0'],[8,'B','KeyX','b1'],[1,'C','KeyC','b2'],[9,'D','KeyV','b3'],[2,'Coin','ShiftRight','b8'],[3,'Start','Enter','b9']]};
const simpanan=(k,d)=>{try{return JSON.parse(localStorage.getItem(k))??d}catch(e){return d}};
const tulis=(k,v)=>{try{localStorage.setItem(k,JSON.stringify(v))}catch(e){}};
function oldMap(k){
 const m={kb:{},gp:{}};
 for(const [i,,kb,gp] of [...ARAH,...OLD_KEYS[k]]){m.kb[i]=[kb];m.gp[i]=gp.split(' ')}
 const s=simpanan('oldmap-'+k,null);
 if(s){Object.assign(m.kb,s.kb);Object.assign(m.gp,s.gp)}
 return m;
}
const PADNAMA=['A','B','X','Y','LB','RB','LT','RT','Select','Start','L3','R3','D-pad atas','D-pad bawah','D-pad kiri','D-pad kanan','Home'];
const namaPad=v=>v[0]==='b'?PADNAMA[+v.slice(1)]||'Tombol '+v.slice(1):(v==='a0-'?'Stik kiri ◀':v==='a0+'?'Stik kiri ▶':v==='a1-'?'Stik kiri ▲':v==='a1+'?'Stik kiri ▼':'Sumbu '+v.slice(1));
const namaKb=c=>c.replace(/(Shift|Control|Alt)(Left|Right)/,(_,n,s)=>n+(s==='Left'?' kiri':' kanan')).replace(/^Key|^Digit/,'').replace(/^Arrow(.*)/,(_,a)=>({Up:'▲',Down:'▼',Left:'◀',Right:'▶'})[a]);
function padAktif(){
 const s=new Set();
 for(const g of navigator.getGamepads?.()||[]){if(!g)continue;
  g.buttons.forEach((b,i)=>{if(b.pressed)s.add('b'+i)});
  g.axes.forEach((v,i)=>{if(i<4&&Math.abs(v)>.55)s.add('a'+i+(v<0?'-':'+'))});
 }
 return s;
}
let mapWait=null;
const kirim=(d)=>oldEl?.querySelector('iframe')?.contentWindow.postMessage({set:d},'*');
const labelStik=()=>simpanan('oldstick',false)?'🕹 Joystick':'✚ D-pad';
function ubahStik(){
 tulis('oldstick',!simpanan('oldstick',false));
 oldEl.querySelectorAll('[data-og="stick"]').forEach(b=>b.textContent=labelStik());
 kirim({stick:simpanan('oldstick',false)});oldEl.querySelector('iframe')?.focus();
}
function mapDraw(focus){
 let el=oldEl.querySelector('.old-map');
 if(!el){el=document.createElement('div');el.className='old-scr old-map';oldEl.appendChild(el);kirim({pause:true})}
 const m=oldMap(oldSys), atas=el.scrollTop;
 const sel=(t,i)=>{const w=mapWait&&mapWait.t===t&&mapWait.i===i;return `<button data-og="bind" data-v="${t}:${i}" class="${w?'on':''}">${w?'Tekan…':esc((m[t][i]||[]).map(t==='kb'?namaKb:namaPad).join(' / ')||'—')}</button>`};
 el.innerHTML=`<button class="old-back" data-og="mapclose">‹ Selesai</button><h2>Mapping tombol</h2>
 <p>${esc(OLD_SYS[oldSys].name)}. Ketuk kotak, lalu tekan tombol di keyboard atau gamepad. Esc untuk batal.</p>
 <div class="map-row map-head"><b>Tombol game</b><span>Keyboard</span><span>Gamepad</span></div>
 ${[...ARAH,...OLD_KEYS[oldSys]].map(([i,n])=>`<div class="map-row"><b>${n}</b>${sel('kb',i)}${sel('gp',i)}</div>`).join('')}
 <button data-og="mapreset">Kembalikan ke awal</button>`;
 el.scrollTop=atas;
 if(focus)el.querySelector(`[data-v="${focus}"]`)?.focus({preventScroll:true});
}
function mapSet(nilai){
 const {t,i}=mapWait, m=oldMap(oldSys);mapWait=null;
 if(nilai){
  /* satu tombol fisik hanya untuk satu tombol game */
  for(const k in m[t])m[t][k]=m[t][k].filter(v=>v!==nilai);
  m[t][i]=[nilai];tulis('oldmap-'+oldSys,m);
 }
 mapDraw(t+':'+i);
}
function mapTunggu(v){
 const [t,i]=v.split(':'), w=mapWait={t,i:+i};mapDraw(v);
 let lama=padAktif();
 const cek=()=>{
  if(mapWait!==w||!oldEl)return;
  const now=padAktif(), baru=[...now].find(x=>!lama.has(x));lama=now;
  if(t==='gp'&&baru)return mapSet(baru);
  requestAnimationFrame(cek);
 };
 requestAnimationFrame(cek);
}
function mapClose(){
 mapWait=null;oldEl.querySelector('.old-map')?.remove();
 kirim({pause:false,map:oldMap(oldSys)});oldEl.querySelector('iframe')?.focus();
}
addEventListener('keydown',e=>{
 if(!mapWait||!oldEl)return;
 e.preventDefault();e.stopImmediatePropagation();
 if(e.repeat)return;
 if(e.code==='Escape')mapSet(null);else if(mapWait.t==='kb'&&e.code)mapSet(e.code);
},true);

/* kembali dari emulator: tampilkan lagi halaman game */
function oldIdle(){mapWait=null;$('#app').classList.remove('emu-main');try{AC?.resume()}catch(e){}}
function oldWhy(text){
 oldPlaying=false;
 oldEl.innerHTML=`<div class="old-scr"><h2>Game belum bisa dimuat</h2><p>${esc(text)}</p><button data-og="quit">‹ Kembali ke daftar</button></div>`;
}
async function oldPlay(id){
 if(!OLD_ENGINE||!OLD_CORES.includes(CORE_FILE[OLD_SYS[oldSys].core]||OLD_SYS[oldSys].core))return toast('Mesin untuk konsol ini belum terpasang di versi ini');
 const x=await oldTx('readonly',o=>o.get(id));
 let b=null;
 if(oldSys==='neogeo')b=await oldTx('readonly',o=>o.get('neogeo/neogeo.zip'));
 if(oldSys==='segacd'){
  const r=(await oldTx('readonly',o=>o.getAll())).find(v=>v.sys===oldSys&&isBios(oldSys,v.name));
  if(!r)return toast('Tambahkan file BIOS Sega CD dulu');
  b={blob:r.blob,name:cdBiosName(r.name)};
 }
 if(!x||!oldEl)return;
 let rom;
 if(oldSys==='neogeo'){
  /* mesin arcade mengenali game dari nama ZIP; tambahan seperti " (1)" dibuang */
  const name=x.name.toLowerCase().replace(/\s*\(\d+\)(?=\.zip$)/,'');
  if(!b)return oldWhy('Neo Geo butuh BIOS. Tambahkan file neogeo.zip milikmu lewat "Add file game", lalu coba lagi.');
  if(!/^[a-z0-9_]{2,16}\.zip$/.test(name))return oldWhy(`Nama "${x.name}" tidak dikenali mesin arcade. Pakai nama set aslinya, contohnya kof98.zip atau mslug.zip, lalu tambahkan lagi.`);
  rom=new File([x.blob],name);
 }else if(oldSys==='segacd')rom=new File([x.blob],x.name);
 else{
  try{const r=await prepareRom(oldSys,x.name,x.blob);if(!oldEl)return;if(r.why)return oldWhy(r.why);rom=r.file}
  catch(e){return oldWhy('File tidak bisa dibuka: '+e.message)}
 }
 oldPlaying=true;oldSong?.pause();$('#app').classList.add('emu-main');try{AC?.suspend()}catch(e){}
 oldEl.innerHTML=`<iframe title="Emulator" allow="autoplay; gamepad; fullscreen" src="${location.protocol==='file:'?'http://127.0.0.1:8766/index.html':'emu/index.html'}"></iframe><button class="old-back old-quit" data-og="quit">✕</button><div class="old-tools"><button data-og="map">🎮 Mapping</button><button data-og="stick">${labelStik()}</button></div>`;
 const fr=oldEl.querySelector('iframe'), file=r=>r&&new File([r.blob],r.name);
 fr.onload=()=>{fr.contentWindow.postMessage({sys:oldSys,core:OLD_SYS[oldSys].core,rom,bios:file(b),volume:S.sfx??1,map:oldMap(oldSys),stick:simpanan('oldstick',false)},'*');fr.focus()};
}
document.addEventListener('click',async e=>{
 const b=e.target.closest('[data-og]');if(!b||!oldEl)return;
 const a=b.dataset.og,v=b.dataset.v;sfx.coin?.();
 if(a==='exit')return closeOld();
 if(a==='home')return oldHome();
 if(a==='quit')return oldShelf(oldSys); /* iframe dibuang, memori emulator bebas */
 if(a==='stick')return ubahStik();
 if(a==='map')return mapDraw();
 if(a==='bind')return mapTunggu(v);
 if(a==='mapclose')return mapClose();
 if(a==='mapreset'){mapWait=null;try{localStorage.removeItem('oldmap-'+oldSys)}catch(e){}return mapDraw()}
 if(a==='pick')return oldPick(+v);
 if(a==='turn')return oldTurn(+v);
 if(a==='dl')return openLink(OLD_SYS[v].get);
 if(a==='play')return oldPlay(v);
 if(a==='del'){await oldTx('readwrite',o=>o.delete(v));return oldShelf(oldSys)}
});
document.addEventListener('change',e=>{if(e.target.id==='oldfile')oldAdd([...e.target.files])});
document.addEventListener('visibilitychange',()=>{if(!oldSong)return;if(document.hidden)oldSong.pause();else if(!oldPlaying)oldSong.play().catch(()=>{})});
