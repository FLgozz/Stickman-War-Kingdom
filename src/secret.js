
/* ---------- Secret mode: debug dan kode angka ---------- */
const CODES={
 '2009':'https://youtu.be/dQw4w9WgXcQ?is=eWaKMxPLBacwkXWG',
 '2931':'https://youtu.be/VpWO1TbrP20?is=R9tSoNyrLMvgwX8H',
 '6677':'https://youtu.be/sPAYl6Y2krc?is=z-yskyOVmMYNQTwA',
 '6666':'https://watchbutdonotlearn.github.io/',
 '1998':'https://youtu.be/Qgkq2iOzYzI?is=H9j75_ljvnPr3uxk',
 '1000':'https://youtu.be/i3EFT4SZPo0?is=UBLdKZWyJdMV7Oo0',
 '4545':'https://youtu.be/MDYplmzCs1w?is=U23CfuabHthcQOb5'};
let secretEl=null,wasPaused=false,taps=0,tapAt=0,holdTimer=0,held=false,linkTimer=0;
function toast(msg){const d=document.createElement('div');d.className='toast';d.textContent=msg;$('#app').appendChild(d);setTimeout(()=>d.remove(),2800)}
function overlay(html,cls){
 if(!secretEl){wasPaused=paused;secretEl=document.createElement('div');secretEl.id='secret';$('#app').appendChild(secretEl)}
 if(G)paused=true;
 secretEl.className=cls||'';secretEl.innerHTML=html;
}
function closeSecret(){clearTimeout(linkTimer);if(!secretEl)return;secretEl.remove();secretEl=null;paused=wasPaused}
const box=(title,body)=>overlay(`<div class="panel"><h2>${title}</h2>${body}<button data-x="close">Tutup</button></div>`);
const codeForm=()=>`<div class="row"><label for="code">Code</label><span style="display:flex;gap:6px;justify-content:flex-end"><input id="code" inputmode="numeric" maxlength="4" placeholder="0000" autocomplete="off"><button data-x="code">OK</button></span></div>`;
/* ---------- Kode Redeem: tiap kode sekali pakai per HP ---------- */
const REDEEM={
 updatecoming:()=>{S.book=true;save();show('title');bukuRahasia()},
 freegems:()=>{S.gems+=5000;save();show('title');hadiah('+5000 Gems masuk ke dompetmu. Pakai di Toko dan Kostum.')},
 angel:()=>{if(!S.end.angel){S.end.angel={t:0,mode:'campaign',lvl:0};save()}show('title');hadiah("Heaven's Angel Ending terbuka. Lihat di menu Ending.")}
};
const hadiah=teks=>box('Kode berhasil',`<p>${teks}</p>`);
function redeemPanel(){
 box('Kode Redeem','<small>Setiap kode hanya bisa dipakai 1 kali.</small><div class="row"><input id="redeem" maxlength="20" placeholder="Ketik kode" autocomplete="off" autocapitalize="off" spellcheck="false" aria-label="Kode redeem"><button data-x="pakai">Pakai</button></div>');
}
function redeem(teks){
 const k=teks.toLowerCase().replace(/\s+/g,''), dipakai=S.redeem||[];
 if(!Object.hasOwn(REDEEM,k))return toast('Kode salah');
 if(dipakai.includes(k))return toast('Kode sudah kadaluarsa');
 S.redeem=[...dipakai,k];save();sfx.coin();closeSecret();REDEEM[k]();
}
function bukuRahasia(){
 const isi=[
  ['Secret mode','Ketuk tulisan "Perang Patung" di menu utama 5 kali. Isinya Debug mode dan kotak Code.'],
  ['Menu debug','Aktifkan Debug mode, lalu saat bertarung ketuk patungmu.'],
  ['Play Old Games','Tahan tulisan "Perang Patung" selama 10 detik.'],
  ['Black Ninja','Ketuk keempat siluet stickman hitam di menu utama.'],
  ['Kekerasan di Malam Hari','Tombolnya ada di menu utama.'],
  ['XTREME','Masukkan 2019 di kotak Code.'],
  ['Malaikat &amp; Iblis','Saat bertarung melawan monster, masukkan 2416 di kotak Code.'],
  ['True Ending','Saat bertarung, ketuk bulan di langit.'],
  ['Heaven\'s Angel Ending','Kalahkan Malaikat dan Iblis.'],
  ['Normal / Happy / Bad Ending','Menang setelah kalah 1–7 kali / tanpa pernah kalah / setelah kalah 8 kali atau lebih.'],
  ['Kode angka lain','2009, 2931, 6677, 6666, 1998, 1000, 4545 membuka tautan. 2026 ucapan terima kasih.']];
 box('Buku Rahasia',`<div style="max-height:46vh;overflow:auto;text-align:left">${isi.map(([n,c])=>`<p><b>${n}</b><br>${c}</p>`).join('')}</div>`);
}
document.addEventListener('keydown',e=>{if(e.key==='Enter'&&e.target.id==='redeem')redeem(e.target.value)});
const toggle=(k,label,on)=>`<div class="row"><span><b>${label}</b></span><button data-x="${k}" class="${on?'on':''}">${on?'AKTIF':'MATI'}</button></div>`;
function secretPanel(){box('Secret mode',toggle('debug','Debug mode',S.debug)+'<small>Saat bermain, ketuk patungmu untuk membuka menu debug.</small>'+codeForm())}
function debugMenu(){
 const c=G.cheat;
 box('Debug mode',toggle('god','Darah tak terbatas',c.god)+toggle('rich','Gem ungu &amp; mana tak terbatas',c.rich)+toggle('nopop','Populasi tanpa batas',c.nopop)+toggle('freeze','Bekukan musuh',c.freeze)+
 `<div style="display:flex;flex-wrap:wrap;gap:6px"><button data-x="kill">Habisi musuh</button><button data-x="win">Menang sekarang</button><button data-x="gems">+1000 Gems</button><button data-x="all">Buka semua level</button></div>`+codeForm());
}
function cheats(){
 const c=G.cheat;
 if(c.rich){G.gold=99999;G.mana=99999}
 if(c.god){G.my.hp=G.my.max;for(const u of G.units)if(u.team>0)u.hp=u.max}
 if(c.freeze)for(const u of G.units)if(u.team<0)u.stun=.2;
}
function linkBox(url){box('Buka link',`<a href="${url}" target="_blank" rel="noopener">${url}</a><small>Tidak bisa terbuka otomatis di sini. Ketuk link di atas.</small>`)}
/* APK: langsung dibuka oleh Android. Browser: tab baru, atau tampilkan link kalau diblokir. */
function openLink(url){
 closeSecret();
 const lan=window.Capacitor?.Plugins?.Lan;
 if(lan?.open){lan.open({url}).catch(()=>linkBox(url));return}
 if(window.Capacitor?.isNativePlatform?.()){location.href=url;return}
 let w=null;try{w=window.open(url,'_blank')}catch(e){}
 if(w)w.opener=null;else linkBox(url);
}
function runCode(v){
 if(v==='2416'){
  if(!G||G.over||G.pvp||G.mode==='zombie')return toast('Kode ini dipakai saat bertarung melawan monster');
  closeSecret();paused=false;ui.innerHTML='';return startBoss();
 }
 if(v==='2026'){overlay('<div>Thanks for playing!</div>','black');const t=Date.now();secretEl.onclick=()=>{if(Date.now()-t>2500){closeSecret();show('title')}};return}
 if(v==='2019'){S.xtreme=true;save();closeSecret();toast('Mode XTREME muncul di menu utama!');if(!G)show('title');return}
 if(v==='4545'){overlay('<div>Ngapain cari ini? Cari yang lain!</div>','black');linkTimer=setTimeout(()=>openLink(CODES[v]),2500);return}
 if(CODES[v])return openLink(CODES[v]);
 toast('Kode salah');
}
function secretTap(){
 taps=0;if(G)return;audio();sfx.coin();toast('Anda sudah membuka Secret mode');
 if(!S.secret){S.secret=true;save();show('title')}else secretPanel();
}
document.addEventListener('click',e=>{
 if(e.target.closest('.logo')){
  if(held){held=false;return} /* lepas dari tahan lama bukan ketukan */
  const now=Date.now();taps=now-tapAt<1500?taps+1:1;tapAt=now;
  if(taps>=5)secretTap();
  return;
 }
 const b=e.target.closest('[data-x]');if(!b)return;
 const a=b.dataset.x;
 if(a==='panel')return secretPanel();
 if(a==='close')return closeSecret();
 if(a==='code')return runCode($('#code').value.trim());
 if(a==='redeem')return redeemPanel();
 if(a==='pakai')return redeem($('#redeem').value);
 if(a==='buku')return bukuRahasia();
 if(a==='debug'){S.debug=!S.debug;save();return secretPanel()}
 if(!G||G.pvp)return;
 if(['god','rich','nopop','freeze'].includes(a)){G.cheat[a]=!G.cheat[a];cheats();return debugMenu()}
 if(a==='gems'){S.gems+=1000;save();return toast('+1000 Gems')}
 if(a==='all'){S.camp=5;S.tour=2;save();return toast('Semua level terbuka')}
 if(a==='kill'){for(const u of G.units)if(u.team<0)u.hp=0;G.spawnQ=[];return closeSecret()}
 if(a==='win'){closeSecret();paused=false;end(true)}
});

/* tahan judul 10 detik untuk Play Old Games; hitung mundur muncul setelah 2 detik */
function lepasTahan(){clearInterval(holdTimer);holdTimer=0}
document.addEventListener('pointerdown',e=>{
 if(!e.target.closest('.logo')||G)return;
 lepasTahan();held=false;const mulai=Date.now();
 holdTimer=setInterval(()=>{
  const t=Date.now()-mulai;
  if(t>=10000){lepasTahan();held=true;taps=0;audio();sfx.coin();openOld()}
  else if(t>=2000)toast('Tahan terus... '+Math.ceil((10000-t)/1000));
 },250);
});
for(const n of ['pointerup','pointercancel'])document.addEventListener(n,lepasTahan);
document.addEventListener('contextmenu',e=>{if(e.target.closest('.logo'))e.preventDefault()});
