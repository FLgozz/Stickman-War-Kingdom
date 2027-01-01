/* ---------- Kekerasan di Malam Hari: pertandingan ----------
   Satu perangkat (host) menjalankan seluruh aturan; pemain lain mengirim gerak dan tombol, lalu menerima keadaan. */
'use strict';
const Match=(()=>{
/* ----- perk. t = tingkat 0..2 (naik bersama level pemain) ----- */
const PERK={
 waktu:['Kecepatan','Waktunya Dewasa','Bonus lari setelah dipukul naik 1/2/5%. Kalau tidak ngos-ngosan, lebih lama 2/3/4 detik lalu ngos-ngosan 50 detik.'],
 runtuh:['Kecepatan','Runtuh Besar','Stun Killer dengan palet: lari +30/40/50% 3 detik. Lalu ngos-ngosan 30 detik.'],
 latihan:['Kecepatan','Latihan Keras','Lepas teman dari gantungan 40/45/50% lebih cepat, teman dapat lari +10% 8 detik.'],
 lepas:['Kecepatan','Lepas Jerat','Vault cepat saat terluka: jejak darah hilang 3/4/5 detik. Lolos kejaran: lihat semua aura dan lari +10% 6 detik.'],
 manuver:['Kecepatan','Manuver Licin','Setelah vault, vault berikutnya (15 detik) 5/10/15% lebih cepat dan lari +15% 4/5/6 detik.'],
 balik:['Kecepatan','Tak Ada Jalan Balik','Jendela terblokir di dekatmu: lari +7% 4 detik dan lihat aura Killer. Jeda 60 detik.'],
 tinggal:['Kecepatan','Yang Tertinggal','Saat gerbang berdaya, lari +5/6/7% sampai selesai.'],
 awas:['Kecepatan','Awas Belakang','Killer mendekat: bunyi tanda, lihat auranya, lari +10/15/20% 3 detik. Sekali per kejaran.'],
 mendarat:['Kecepatan','Mendarat Mulus','Jatuh dari tempat tinggi: pulih 75% lebih cepat dan lari +40% 3 detik.'],
 gesit:['Kecepatan','Kaki Gesit','Vault jendela cepat atau sedang: lari +30% 3 detik.'],
 kutuk:['Pemulihan','Terkutuk','Lihat tiang gantung. Dibebaskan: langsung sembuh 20/30/40%. Teman digantung: 10/20/30%.'],
 panggil:['Pemulihan','Panggil Aku','Lihat aura teman terluka. Sembuhkan lebih cepat teman yang kamu rawat lalu dipukul lagi.'],
 serigala:['Pemulihan','Serigala Sendiri','Terluka dan sendirian: kumpulkan tumpukan, tiap tumpukan memberi 5% sembuh langsung.'],
 hiasan:['Pemulihan','Hiasan Mahal','Disembuhkan 30/40/50% lebih cepat. Tiap dirantai, separuhnya jadi bonus sembuh 10%.'],
 benteng:['Pemulihan','Benteng Terakhir','Gerbang berdaya: pulih 1 tingkat dan lihat aura Killer 5/7/10 detik.'],
 bangkit:['Pemulihan','Lain dari yang Lain','Bangkit dari sekarat: kebal satu pukulan 6/7/8 detik. Sekali per ronde bisa bangkit sendiri.'],
 damai:['Pemulihan','Cinta Damai','Kecepatan menyembuhkan +20%, ditambah 5/7/10% tiap Survivor yang sudah hilang.'],
 mata:['Aura','Mata Langit','Lihat semua palet dan jendela di dekatmu.'],
 telinga:['Aura','Telinga Tajam','Killer memecah palet: lihat auranya 4/5/6 detik.'],
 sendiri:['Aura','Sendirian','Survivor terakhir: lihat aura Killer 10 detik dan lari +40/50/60%.'],
 batin:['Aura','Ikatan Batin','Lihat aura teman di dekatmu, mereka juga melihatmu.'],
 kerja:['Perbaikan','Kerja Kelompok','+3/5/7% kecepatan per Survivor di generator yang sama.'],
 rencana:['Perbaikan','Rencana Sempurna','Lihat 3 generator terdekat dan perbaiki 5% lebih cepat.'],
 cela:['Perbaikan','Tanpa Cela','Sendirian: skill check sempurna beruntun mempercepat perbaikan 3/4/5%.'],
 ular:['Utilitas','Langkah Ular','Saat jongkok Killer tidak bisa melihat auramu, dan jongkok 80/90/100% lebih cepat.'],
 tahan:['Utilitas','Tahan Sakit','Selalu terluka, tanpa jejak darah, dan bisa bangkit sendiri.'],
 kayu:['Utilitas','Tukang Kayu','Palet dijatuhkan: lihat aura Killer 2 detik. Jongkok di dekat palet jatuh untuk menegakkannya.']};

/* ----- 11 map. half = setengah lebar, jauh = posisi gerbang ----- */
const MAPS=[
 ['Klub Pisau Merah','#1a0d12','#3a2630','#7a2435','#200a10',24,26,'darah',true],
 ['Kuil Abu','#4a4a52','#6a645c','#8c8474','#6a6470',27,12,'pilar',false],
 ['Atap RS Kasih','#1c2430','#596068','#9aa3ad','#18222e',30,20,'atap',false],
 ['Asilum Gunung Hitam','#15181a','#3c403c','#77796c','#1a2022',22,24,'ranjang',false],
 ['Fasilitas 13','#101a1c','#4a5456','#7d8b8c','#0e1c20',22,34,'kotak',false],
 ['Teluk Sunyi','#14222e','#4a4438','#6b5a44','#1b3346',22,20,'peti',false],
 ['Desa Lembah Kelabu','#3a362a','#4c4430','#6e5c42','#56503c',29,20,'pohon',false],
 ['Pondok Hutan Kelam','#0e140f','#27301f','#5a3f28','#101a14',29,22,'pohon',false],
 ['Ladang Abu','#5a4a2a','#7a6434','#8a6a40','#8a7448',27,16,'jerami',false],
 ['Stasiun Hampa','#04040c','#2a2e44','#59628a','#05050f',25,22,'kotak',false],
 ['Jurang Purba','#1a1008','#4a2e1c','#7a4a28','#2a160c',27,24,'batu',false]];

/* ----- 3 killer. v = kecepatan dasar ----- */
const KILLER=[
 {n:'The Mask Cutter',v:4.9,s:[['Menghilang',30],['Mengamuk',80]],besar:1.25,i:'Skill 1: tak terlihat dan lebih cepat (tidak bisa memukul). Skill 2: mengamuk, lebih cepat dan menghancurkan palet.'},
 {n:'Runner',v:4.5,s:[['Frenzy',30]],besar:1.15,i:'Frenzy 13 detik: sangat cepat dan bisa melompati palet. Pukulan ke-4 beruntun langsung menjatuhkan.'},
 {n:'The Silent Death',v:4.7,s:[['Cengkeraman',20]],besar:1.32,i:'Datang tanpa detak jantung. Terjang untuk menangkap, lalu masuk mode berburu 70 detik.'}];
function lajuKiller(a){
 let v=KILLER[a.kj].v;
 if(a.frenzy>0)v*=a.token?Math.min(1.7,1.6+(a.token-1)*.034):1.5;
 else{if(a.buru>0)v=5.1;if(a.hilang>0)v*=1.25;if(a.rage>0)v*=1.3}
 if(a.lelah>0)v*=.35;
 return v*(a.bawa?.82:1)*(a.cd>1.2?.55:1);
}
function akhiriFrenzy(k){k.frenzy=0;k.token=0;k.korban=[];k.lelah=2.5;k.cd1=KILLER[1].s[0][1]}
function bisaSkill(a,no){
 if(!a.killer||a.stun>0||a.kerja||a.vault||a.bawa||a.lelah>0||a.terjang>0)return false;
 if(a.kj===0)return no===1?a.hilang>0||a.cd1<=0:a.cd2<=0;
 if(no!==1)return false;
 return a.kj===1?a.frenzy<=0&&a.cd1<=0:a.buru<=0&&a.cd1<=0;
}
function pakaiSkill(a,no){
 if(!bisaSkill(a,no))return;
 if(a.kj===0){
  if(no===1){if(a.hilang>0)a.hilang=0;else{a.hilang=8;a.cd1=KILLER[0].s[0][1];suara('hilang',a)}}
  else{a.rage=12;a.cd2=KILLER[0].s[1][1];a.hilang=0;suara('amuk',a)}
 }else if(a.kj===1){a.frenzy=13;a.token=0;a.korban=[];suara('amuk',a)}
 else{a.terjang=.55;a.cd1=KILLER[2].s[0][1];suara('terjang',a)}
}

/* ----- item Survivor: [nama, keterangan, jumlah awal, label tombol] ----- */
const ITEM={
 belati:['Parrying Dagger','Katana penangkis. Tekan tepat sebelum dipukul: Killer terhenti dan kamu lari lebih cepat. Jeda 30 detik. Tidak bisa menangkis cengkeraman.',1,'Tangkis'],
 radar:['Motion Tracker','Nyalakan untuk mendengar Killer. Makin cepat bipnya, makin dekat.',1,'Radar'],
 senter:['Flashlight','Sorot Killer sekitar 1 detik untuk membutakannya dan menjatuhkan Survivor yang digendong. Baterai 12 detik.',12,'Senter'],
 bayangan:['Shadow Clone','Segel tangan 1 detik, lalu bayanganmu berlari ke arah berlawanan. 2 kali.',2,'Bayangan'],
 adrenalin:['Adrenaline Shot','Saat sehat: lari cepat 10 detik lalu melambat 3 detik. Saat jatuh: bangkit 7 detik lalu jatuh lagi. 1 kali.',1,'Suntik'],
 pistol:['Twist of Fate','Pistol penahan Killer. Peluru didapat dari memperbaiki generator atau menyembuhkan teman (maksimal 3).',0,'Tembak'],
 portal:['Gate','Lubang teleportasi 3 detik. Semua yang ada di dalamnya pindah ke tempat acak, termasuk Killer. 1 kali.',1,'Lubang'],
 perban:['Bandage','Sembuhkan diri sendiri. Cukup untuk 1,5 kali.',1.5,'Perban'],
 monyet:['Monkey Paw','Saat sehat: lukai diri, lari +20%, tidak bisa disembuhkan 45 detik, lalu sembuh sendiri kalau tidak dipukul. Atau sembuhkan teman sebentar, lepas, lalu pakai: teman langsung pulih dan 1 tanda gantungnya pindah ke kamu. 1 kali.',1,'Monyet']};
function setrum(k,lama){
 if(k.stun>0)return false;
 if(k.frenzy>0)akhiriFrenzy(k);k.terjang=0;k.hilang=0;k.kerja=null;lepasBawaan(k);k.stun=lama;return true;
}
const diDepan=(a,k)=>{const fx=Math.sin(a.kam),fz=Math.cos(a.kam),dx=k.x-a.x,dz=k.z-a.z;return {maju:dx*fx+dz*fz,samping:Math.abs(dx*fz-dz*fx),cos:(dx*fx+dz*fz)/(Math.hypot(dx,dz)||1)}};
function monyetUntuk(a){const b=a.baru;if(!b||M.waktu-b.t>8)return null;const o=M.a.find(x=>x.id===b.id);return o&&hidup(o)&&(o.st==='sekarat'||o.st==='bebas'&&o.sehat<2)&&jarak(a,o)<3.2?o:null}
function bisaItem(a){
 if(a.killer||!a.item||!hidup(a)||a.stun>0||a.vault||a.segel>0||a.st==='dirantai'||a.st==='dibawa')return false;
 if(a.item==='adrenalin')return a.isi>0&&(a.st==='sekarat'||a.sehat===2);
 if(a.st!=='bebas')return false;
 if(a.item==='radar')return true;
 if(a.item==='belati')return a.icd<=0;
 if(a.item==='perban')return a.isi>.01&&a.sehat===1&&a.anti<=0;
 if(a.item==='monyet')return a.isi>0&&a.sehat===2;
 if(a.item==='pistol')return a.isi>=1&&a.icd<=0;
 return a.isi>0&&a.icd<=0;
}
function pakaiItem(a){
 if(a.item==='perban'&&a.kerja?.j==='perban'){a.kerja=null;return}
 if(!bisaItem(a))return;
 const it=a.item;
 if(it==='belati'){a.tangkis=.8;a.icd=30;a.kerja=null;suara('hunus',a)}
 else if(it==='radar'){a.on=a.on?0:1}
 else if(it==='senter'){a.on=a.on?0:1;suara('klik',a)}
 else if(it==='bayangan'){a.segel=1;a.kerja=null;a.skill=null;suara('segel',a)}
 else if(it==='adrenalin'){a.isi=0;a.kerja=null;suara('suntik',a);
  if(a.st==='sekarat'){a.st='bebas';a.sehat=1;a.sembuh=0;a.adrB=7}else{tambah(a,.4,10,'adr');a.adrC=10}}
 else if(it==='pistol'){a.isi--;a.icd=1.5;suara('tembak',a);const k=killer(),d=diDepan(a,k);
  if(k.hilang<=0&&d.maju>0&&d.maju<28&&d.samping<1.2&&lihatan(a,k)&&setrum(k,3))pesanUntuk(a,'Kena!')}
 else if(it==='portal'){a.isi--;a.icd=3;M.lubang.push({x:a.x,y:a.y,z:a.z,t:3});suara('portal',a)}
 else if(it==='perban'){a.kerja={j:'perban'};a.skill=null}
 else if(it==='monyet'){const o=monyetUntuk(a);a.isi=0;a.kerja=null;suara('monyet',a);
  if(o){o.st='bebas';o.sehat=2;o.sembuh=0;o.anti=0;a.baru=null;if(o.rantai>0&&a.rantai<2){o.rantai--;a.rantai++;pesanUntuk(a,'Satu tanda gantung temanmu pindah ke kamu.')}pesanUntuk(o,'Monkey Paw memulihkanmu!')}
  else{a.sehat=1;a.anti=45;a.mk=45;tambah(a,.2,45,'monyet');pesanUntuk(a,'Bertahan 45 detik tanpa dipukul, kamu akan pulih sendiri.')}}
}
/* dipanggil host tiap langkah untuk tiap Survivor */
function itemJalan(a,k,dt){
 a.icd=Math.max(0,a.icd-dt);a.tangkis=Math.max(0,a.tangkis-dt);a.lambat=Math.max(0,a.lambat-dt);a.kilat=Math.max(0,a.kilat-dt);
 if(a.adrC>0&&(a.adrC-=dt)<=0){a.adrC=0;a.lambat=3}
 if(a.adrB>0&&(a.adrB-=dt)<=0){a.adrB=0;if(a.st==='bebas'){a.st='sekarat';a.sehat=0;a.sembuh=0;a.kerja=null;a.vault=null}}
 if(a.mk>0&&(a.mk-=dt)<=0){a.mk=0;if(a.st==='bebas'){a.sehat=2;pesanUntuk(a,'Kamu pulih sendiri.')}}
 if(a.segel>0&&(a.segel-=dt)<=0){a.segel=0;if(a.st==='bebas'){a.isi--;a.icd=20;M.klon.push({x:a.x,y:a.y,z:a.z,yaw:a.kam+Math.PI,t:6,av:a.av,fase:0,cepat:4.3,lolos:false})}}
 if(a.item==='senter'&&a.on){
  if(a.st!=='bebas'||a.isi<=0)a.on=0;
  else{a.isi=Math.max(0,a.isi-dt);const d=diDepan(a,k);
   if(k.hilang<=0&&k.silau<=0&&d.maju<10&&d.cos>.93&&lihatan(a,k)){a.sorot+=dt;if(a.sorot>=1&&setrum(k,2)){a.sorot=0;k.silau=8;suara('silau',k)}}else a.sorot=Math.max(0,a.sorot-dt)}}
}
function duniaItem(dt){
 const W=M.W;
 for(const c of M.klon){c.t-=dt;c.fase+=dt*10;langkahkan(c,Math.sin(c.yaw)*4.3,Math.cos(c.yaw)*4.3,dt);c.cepat=4.3;c.y=tinggi(W,c.x,c.z)}
 M.klon=M.klon.filter(c=>c.t>0);
 for(const l of M.lubang)if((l.t-=dt)<=0){const t=W.spawn[Math.random()*W.spawn.length|0];
  for(const a of M.a)if((a.killer||hidup(a))&&a.st!=='dirantai'&&a.st!=='dibawa'&&Math.hypot(a.x-l.x,a.z-l.z)<1.6){a.x=t.x+Math.random()-.5;a.z=t.z+Math.random()-.5;a.y=tinggi(W,a.x,a.z);a.kerja=null;a.vault=null;a.terjang=0;padatkan(a)}
  suara('portal',t)}
 M.lubang=M.lubang.filter(l=>l.t>0);
}
function peluruDari(a,dt){if(a.item!=='pistol'||a.isi>=3)return;a.kerjaan+=dt;if(a.kerjaan>=8){a.kerjaan=0;a.isi++;pesanUntuk(a,'Dapat 1 peluru.')}}

let M=null; /* keadaan pertandingan */
const jarak=(a,b)=>Math.hypot(a.x-b.x,a.z-b.z);
const acakDari=n=>()=>(n=(n*16807)%2147483647)/2147483647;

/* ----- membangun map (sama persis di semua perangkat karena memakai angka benih) ----- */
const DALAM=4; /* Fasilitas 13: gedung putih berisi ruangan */
function bangunMap(no,benih){
 const [nama,tanah,batu,dinding,kabut,H0,jumlah,hiasan,rapat]=MAPS[no], r=acakDari(benih%2147483646+1);
 const gedung=no===DALAM, H=gedung?32:clamp(Math.round(H0*1.35),32,40);
 statis.length=0;DINDING.length=0;
 const W={nama,H,kabut:hex(gedung?'#8b949b':kabut),jendela:[],palet:[],gen:[],gerbang:[],rantai:[],panggung:[],spawn:[],lampu:[]};
 balok(0,-.5,0,H*2+40,1,H*2+40,gedung?'#b9c0c4':tanah);
 if(gedung)for(let v=-H;v<=H;v+=3.2){balok(v,.005,0,.05,.02,H*2,'#8d969c');balok(0,.006,v,H*2,.02,.05,'#8d969c')}
 else for(let i=0;i<520;i++)balok(r()*H*2-H,.02,r()*H*2-H,.3+r()*.5,.04,.3+r()*.5,batu);
 /* pagar tembok */
 const pagar=gedung?'#d5dade':batu;
 for(const s of [-1,1]){balok(0,1.6,s*(H+.5),H*2+2,3.2,1,pagar,true);balok(s*(H+.5),1.6,0,1,3.2,H*2+2,pagar,true)}
 const blok=(x,z,w,d)=>DINDING.push([x-w/2,z-d/2,x+w/2,z+d/2]);
 /* tembok dengan arah: x = sepanjang sumbu x */
 const tembok=(x,z,p,sumbuX,t=2.6,c=dinding,tb=.5)=>{sumbuX?balok(x,t/2,z,p,t,tb,c,true):balok(x,t/2,z,tb,t,p,c,true);
  sumbuX?balok(x,t+.05,z,p+.1,.14,tb+.14,gedung?'#8d969c':batu):balok(x,t+.05,z,tb+.14,.14,p+.1,gedung?'#8d969c':batu)};
 const jendela=(x,z,sumbuX,c=dinding)=>{const w=sumbuX?[1.5,.5]:[.5,1.5];balok(x,.42,z,w[0],.84,w[1],gedung?'#8d969c':batu);balok(x,2.35,z,w[0],.45,w[1],c);W.jendela.push({jenis:'jendela',x,z,sx:sumbuX,blok:0,kali:[]})};
 const palet=(x,z,sumbuX)=>W.palet.push({jenis:'palet',x,z,sx:sumbuX,st:0});
 const gen=(x,z)=>{W.gen.push({x,z,p:0,jadi:false});balok(x,.5,z,1.3,1,.9,'#3a3f2a',true);padat3('tabung',x-.35,1.2,z,.26,.45,.26,'#22261a');padat3('halus',x+.3,1.15,z,.42,.3,.42,'#8a6a30')};
 const gerbangX=s=>gedung||rapat||H>=24?s*(H-6):s*(H*.35);
 const jauhGerbang=(x,z,d)=>[-1,1].every(s=>Math.hypot(x-gerbangX(s),z-s*H)>d);

 /* benda alam */
 const pohon=(x,z)=>{const t=3.4+r()*2.4,daun=hiasan==='batu'?['#4a3018','#5a3a1c']:hiasan==='darah'?['#4a1620','#35101a']:hiasan==='jerami'?['#7a5a1c','#94701f']:['#26381d','#34471f','#2c3f24'];
  padat3('tabung',x,t/2,z,.6+r()*.2,t,.6+r()*.2,'#33241a');blok(x,z,.7,.7);
  for(let n=0;n<3;n++){const w=2.2-n*.45+r()*.6;padat3('bola',x+(r()-.5)*.7,t-.3+n*.75,z+(r()-.5)*.7,w,w*.62,w,daun[r()*daun.length|0],r()*3)}};
 const batuBesar=(x,z,w=1.3+r()*.9)=>{const h=.8+r()*.9,c=hiasan==='batu'?dinding:['#565a5c','#4a4f50','#63645e'][r()*3|0];
  padat3('halus',x,h*.42,z,w,h,w*(.75+r()*.3),c);padat3('bola',x+w*.22,h*.8,z-w*.1,w*.62,h*.6,w*.6,c,r()*3);padat3('bola',x-w*.4,.18,z+w*.3,.5,.4,.5,c);blok(x,z,w*.9,w*.75)};
 const semak=(x,z)=>{for(let n=0;n<3;n++)padat3('bola',x+(r()-.5)*.8,.18+r()*.14,z+(r()-.5)*.8,.6+r()*.3,.45,.6+r()*.3,hiasan==='batu'||hiasan==='jerami'?'#5a4a22':'#24361e')};
 const hias=(x,z)=>{
  if(hiasan==='pohon')pohon(x,z);
  else if(hiasan==='pilar'){const t=1+r()*2.8;padat3('tabung',x,t/2,z,.8,t,.8,dinding);padat3('halus',x,t+.1,z,1.15,.22,1.15,batu);blok(x,z,.8,.8)}
  else if(hiasan==='ranjang'){balok(x,.4,z,1,.35,2,'#8a8e88',true);padat3('halus',x,.66,z-.7,.85,.2,.45,'#c9c4b4')}
  else if(hiasan==='jerami'){padat3('tabung',x,.55,z,1.3,1.1,1.3,'#b08a32');blok(x,z,1.1,1.1)}
  else if(hiasan==='batu')batuBesar(x,z);
  else if(hiasan==='darah'){balok(x,.02,z,1.4,.05,1.4,'#5a0410');balok(x,2.9,z,.5,.15,.5,'#55606a');balok(x,2.3,z,.06,1,.06,nyala('#8a0a18'))}
  else if(hiasan==='atap'){balok(x,.5,z,1.6,1,1.2,'#7d858c',true);padat3('tabung',x,1.12,z,.7,.22,.7,'#39414a')}
  else{const c=hiasan==='peti'?['#7a3b2a','#2b5a6e','#6a6a3a'][r()*3|0]:batu;balok(x,.8,z,1.6,1.6,1.6,c,true);balok(x,1.65,z,1.7,.12,1.7,dinding)}
 };

 if(gedung){
  const R=H*2/5, putih='#e6e9ec', garis=[1,2,3,4].map(k=>-H+R*k), tengah=[0,1,2,3,4].map(k=>-H+R*(k+.5));
  /* tiap dinding antar ruangan punya pintu; sebagian berpalet atau berjendela */
  for(const g of garis)for(const m of tengah)for(const sumbuX of [true,false]){
   const u=r(), celah=u<.16?1.5:u<.34?2:3.2, p=(R-celah)/2, geserP=(celah+p)/2;
   for(const k of [-geserP,geserP])sumbuX?tembok(m+k,g,p,true,3,putih,.4):tembok(g,m+k,p,false,3,putih,.4);
   const x=sumbuX?m:g,z=sumbuX?g:m;
   if(celah===1.5)jendela(x,z,sumbuX,putih);else if(celah===2)palet(x,z,sumbuX);
   else{sumbuX?balok(x,2.8,z,celah,.4,.4,'#c3c9ce'):balok(x,2.8,z,.4,.4,celah,'#c3c9ce')}
  }
  const ruang=[];for(const x of tengah)for(const z of tengah)if(jauhGerbang(x,z,9))ruang.push([x,z]);
  for(let i=ruang.length-1;i>0;i--){const k=r()*(i+1)|0;[ruang[i],ruang[k]]=[ruang[k],ruang[i]]}
  ruang.slice(0,7).forEach(([x,z])=>gen(x+(r()<.5?-2:2),z+(r()<.5?-2:2)));
  for(const x of tengah)for(const z of tengah){
   for(const sx of [-1,1])for(const sz of [-1,1]){const u=r(),px=x+sx*4.3,pz=z+sz*4.3;if(!jauhGerbang(px,pz,4))continue;
    if(u<.16){balok(px,.55,pz,2,.12,1.1,'#f4f6f7',true);for(const a of [-.85,.85])balok(px+a,.25,pz,.1,.5,.9,'#8d969c');padat3('halus',px-.4,.78,pz,.5,.34,.4,'#2a3238');balok(px-.4,.8,pz+.21,.4,.24,.03,nyala('#2fbfa0'))}
    else if(u<.3){balok(px,1.05,pz,1.1,2.1,.8,'#dfe3e6',true);balok(px,1.05,pz+.42,.05,1.9,.03,'#6c757c')}
    else if(u<.38){padat3('tabung',px,.2,pz,1.3,.4,1.3,'#59636b');padat3('tabung',px,1.3,pz,1,1.8,1,nyala('#1f7f6a'));padat3('tabung',px,2.35,pz,1.3,.35,1.3,'#59636b');blok(px,pz,1.2,1.2)}
    else if(u<.44){padat3('tabung',px,.55,pz,.8,1.1,.8,'#c8a22a');balok(px,.7,pz,.84,.12,.84,'#20262a');blok(px,pz,.8,.8)}
   }
   balok(x,.012,z,2.4,.02,.18,'#c8a22a');
  }
 }else{
  /* generator disebar berjauhan */
  const bangunan=[];
  for(let pisah=rapat?10:17;W.gen.length<7&&pisah>3;pisah*=.93)for(let n=0;n<60&&W.gen.length<7;n++){
   const lebar=rapat?H*.62:H-6, x=(r()*2-1)*lebar,z=(r()*2-1)*lebar;
   if(!jauhGerbang(x,z,8)||W.gen.some(g=>jarak(g,{x,z})<pisah))continue;gen(x,z)}
  /* reruntuhan: tembok, jendela, batu, dan palet, dengan jarak lega di antaranya */
  const banyak=Math.round(H*H/95);
  for(let n=0;n<900&&bangunan.length<banyak;n++){
   const x=(r()*2-1)*(H-6),z=(r()*2-1)*(H-6);
   if(!jauhGerbang(x,z,9)||W.gen.some(g=>jarak(g,{x,z})<6)||bangunan.some(b=>jarak(b,{x,z})<11))continue;
   const sx=r()<.5, jenis=bangunan.length%4;bangunan.push({x,z});
   const T=(a,b,p,ax,t)=>sx?tembok(x+a,z+b,p,ax,t):tembok(x+b,z+a,p,!ax,t);
   const Q=(a,b,ax,f)=>sx?f(x+a,z+b,ax):f(x+b,z+a,!ax);
   const O=(a,b,f,v)=>sx?f(x+a,z+b,v):f(x+b,z+a,v);
   if(jenis===0){T(-2.35,0,3.2,true);T(2.35,0,3.2,true);Q(0,0,true,jendela);O(-4,1.6,batuBesar,1.1)}
   else if(jenis===1){O(-2,0,batuBesar,2);O(2,0,batuBesar,2);Q(0,0,true,palet)}
   else if(jenis===2){T(-2.5,0,3,true);T(2.25,0,2.5,true);Q(0,0,true,palet);T(-3.75,2.25,4,false)}
   else{T(-2.35,-2.5,3.2,true);T(2.35,-2.5,3.2,true);Q(0,-2.5,true,jendela);T(-3.7,.25,5,false);T(3.7,-1.25,2,false,1.5)}
  }
  const lega=(x,z,d)=>jauhGerbang(x,z,5)&&!W.gen.some(g=>jarak(g,{x,z})<d)&&!bangunan.some(b=>jarak(b,{x,z})<d+2.6);
  const taburan=[];
  const tabur=(banyakNya,d,f)=>{for(let n=0,ada=0;n<banyakNya*5&&ada<banyakNya;n++){const x=(r()*2-1)*(H-2),z=(r()*2-1)*(H-2);
   if(!lega(x,z,d)||taburan.some(t=>jarak(t,{x,z})<2.6))continue;taburan.push({x,z});f(x,z);ada++}};
  const alami=hiasan!=='atap'&&no!==9;
  if(alami){tabur(Math.round(H*H/(hiasan==='pohon'?30:55)),3,pohon);tabur(Math.round(H*H/90),3,batuBesar)}
  tabur(Math.round(jumlah*.8),3,hias);
  for(let i=0;i<(alami?110:0);i++){const x=(r()*2-1)*(H-1),z=(r()*2-1)*(H-1);if(W.gen.every(g=>jarak(g,{x,z})>2))semak(x,z)}
  /* hutan di luar pagar */
  if(alami)for(let i=0;i<70;i++){const t=(r()*2-1)*(H+6),u=H+3+r()*5,k=i%4,x=k<2?t:(k===2?u:-u),z=k<2?(k?u:-u):t;const h=5+r()*4;
   padat3('tabung',x,h/2,z,.7,h,.7,'#21180f');padat3('bola',x,h,z,3.2,2.6,3.2,'#1c2a18')}
 }
 /* gerbang di dua sisi */
 for(const s of [-1,1]){const x=gerbangX(s), z=s*(H-.3), c=gedung?'#59636b':'#6b5a2a';W.gerbang.push({x,z,p:0,buka:false,s});
  for(const k of [-1.8,1.8])balok(x+k,1.9,z-s*.1,.6,3.8,.8,c,true);balok(x,3.9,z-s*.1,4.2,.4,.8,c)}
 /* rantai kutukan dan titik muncul */
 const bebas=()=>{for(let k=0;k<200;k++){const x=r()*(H*2-8)-H+4,z=r()*(H*2-8)-H+4;if(!DINDING.some(([a,b,c,d])=>x>a-1.2&&x<c+1.2&&z>b-1.2&&z<d+1.2)&&!W.palet.concat(W.jendela).some(o=>jarak(o,{x,z})<2))return {x,z}}return {x:0,z:0}};
 for(let n=0;n<6;n++){let t=bebas();for(let k=0;k<30&&W.rantai.some(o=>jarak(o,t)<14);k++)t=bebas();W.rantai.push(t);balok(t.x,1.5,t.z-.55,.18,3,.18,'#20161a');balok(t.x,3,t.z-.25,.14,.14,.8,'#20161a');balok(t.x,2.6,t.z,.08,.7,.08,nyala('#8a0f22'))}
 for(let n=0;n<8;n++)W.spawn.push(bebas());
 /* lampu */
 for(let n=0;n<4;n++){const g=W.gen[n];W.lampu.push([g.x,3,g.z]);balok(g.x+1,1.5,g.z,.1,3,.1,'#1a1410');padat3('bola',g.x+1,3,g.z,.34,.34,.34,nyala(gedung?'#e8f4ff':'#ffb45a'))}
 if(gedung);
 else if(hiasan==='atap'||no===9)for(let i=0;i<60;i++)balok(r()*120-60,14+r()*16,r()<.5?-58:58,.18,.18,.18,nyala('#cfe0ff'));
 else padat3('bola',H*.5,19,-H-22,5,5,5,nyala(no===0?'#ff6a6a':'#ffd9a0'));
 return W;
}

/* ----- tinggi lantai dan tabrakan ----- */
function tinggi(W,x,z){let h=0;for(const p of W.panggung)if(x>=p.x1&&x<=p.x2&&z>=p.z1&&z<=p.z2&&p.h>h)h=p.h;return h}
const kotakPalet=p=>p.sx?[p.x-1,p.z-.25,p.x+1,p.z+.25]:[p.x-.25,p.z-1,p.x+.25,p.z+1];
const kotakJendela=j=>j.sx?[j.x-.75,j.z-.25,j.x+.75,j.z+.25]:[j.x-.25,j.z-.75,j.x+.25,j.z+.75];
function dorong(a,[x1,z1,x2,z2],R){const x=clamp(a.x,x1,x2),z=clamp(a.z,z1,z2),dx=a.x-x,dz=a.z-z,q=Math.hypot(dx,dz);if(q<R){if(q>1e-4){a.x=x+dx/q*R;a.z=z+dz/q*R}else a.z=z2+R}}
function padatkan(a){
 const W=M.W,R=a.killer?.45:.36;a.x=clamp(a.x,-W.H+R,W.H-R);if(!a.lolos)a.z=clamp(a.z,-W.H+R,W.H-R);
 for(const d of DINDING)if(!(a.lolos))dorong(a,d,R);
 for(const j of W.jendela)dorong(a,kotakJendela(j),R);
 for(const p of W.palet)if(p.st===1)dorong(a,kotakPalet(p),R);
}
function langkahkan(a,vx,vz,dt){
 const v=Math.hypot(vx,vz);a.cepat=v;if(v<.1)return;
 const ox=a.x,oz=a.z;
 a.x+=vx*dt;padatkan(a);if(tinggi(M.W,a.x,a.z)-a.y>.55)a.x=ox;
 a.z+=vz*dt;padatkan(a);if(tinggi(M.W,a.x,a.z)-a.y>.55)a.z=oz;
 const t=Math.atan2(vx,vz);a.yaw+=Math.atan2(Math.sin(t-a.yaw),Math.cos(t-a.yaw))*Math.min(1,dt*16);a.fase+=dt*(3+v*1.7);
}
function lihatan(a,b){ /* tidak terhalang tembok tinggi */
 const n=Math.ceil(jarak(a,b)/.5);
 for(let i=1;i<n;i++){const x=a.x+(b.x-a.x)*i/n,z=a.z+(b.z-a.z)*i/n;if(DINDING.some(([p,q,r,s])=>x>p&&x<r&&z>q&&z<s))return false}
 return true;
}

/* ----- aktor ----- */
function aktor(d,i){
 const k=d.killer;
 return {id:d.id,nama:d.nama,killer:k,bot:d.bot,av:d.av,perk:(d.perk||[]).filter(p=>PERK[p]).slice(0,3),tk:clamp(d.tk|0,0,2),
  x:0,z:0,y:0,vy:0,yaw:0,fase:0,cepat:0,sehat:2,st:'bebas',pose:'',vault:null,kerja:null,stun:0,buta:0,cd:0,winded:0,siap:0,tebas:0,kena:false,kaget:0,jp:0,vp:0,boost:[],pakai:{},rantai:0,rt:0,sembuh:0,prog:0,lolos:false,bawa:null,pegang:0,
  input:{mx:0,mz:0,lari:false,jongkok:false,th:false,n:0,n1:0,n2:0,n3:0,kam:Math.PI},tekan:0,tekan1:0,tekan2:0,tekan3:0,
  item:!d.killer&&ITEM[d.it]?d.it:'',isi:!d.killer&&ITEM[d.it]?ITEM[d.it][2]:0,icd:0,tangkis:0,on:0,sorot:0,segel:0,mk:0,adrC:0,adrB:0,lambat:0,kilat:0,kerjaan:0,baru:null,silau:0,kam:Math.PI,
  kj:clamp(d.kj|0,0,2),hilang:0,rage:0,frenzy:0,token:0,korban:[],buru:0,cd1:0,cd2:0,lelah:0,terjang:0,diskon:0,anti:0,coba:0,aura:{},skill:null,berun:0,cek:4,jejak:0,dikejar:0,kebal:0,bot_:{t:0,jalur:[],tuju:null}};
}
const hidup=a=>!a.killer&&a.st!=='mati'&&a.st!=='kabur';
const punyaP=(a,p)=>a.perk.includes(p);
const t3=(a,x,y,z)=>[x,y,z][a.tk];
const tambah=(a,v,d,id)=>{a.boost=a.boost.filter(b=>b[2]!==id||!id);a.boost.push([v,d,id])};
const lihatAura=(a,sasaran,d)=>{if(a)a.aura[sasaran]=Math.max(a.aura[sasaran]||0,d)};
const killer=()=>M.a.find(a=>a.killer);
const SUV=()=>M.a.filter(a=>!a.killer);

function mulaiBaru(data){
 const W=bangunMap(data.map,data.benih);
 M={W,no:data.map,a:data.d.map(aktor),waktu:0,jejak:[],klon:[],lubang:[],daya:false,selesai:false,host:data.host,peran:data.d.find(p=>p.id===ID),masuk:performance.now(),n:0,terakhir:Date.now(),acara:[],tampil:0};
 let s=0;
 const k=killer(),awal=M.a.find(a=>a.killer);awal.x=W.spawn[0].x;awal.z=W.spawn[0].z;
 const jauhDulu=W.spawn.slice(1).sort((p,q)=>jarak(q,awal)-jarak(p,awal));
 for(const a of M.a){const t=a.killer?W.spawn[0]:jauhDulu[0],n=a.killer?0:s++;a.x=t.x+(a.killer?0:n%2?.6:-.6);a.z=t.z+(a.killer?0:n<2?.6:-.6); /* survivor berkumpul di titik terjauh dari killer */
  if(punyaP(a,'tahan'))a.sehat=1;
  if(a.killer)a.av={...AV0,...[{kulit:4,atasan:4,warnaAtasan:0,warnaCelana:1,rambut:3,warnaRambut:0},{kulit:2,atasan:0,warnaAtasan:1,warnaBelang:7,warnaCelana:0,kepala:3},{kulit:4,atasan:4,warnaAtasan:0,warnaCelana:0,rambut:3,warnaRambut:0}][a.kj]}}
 W.ks=k.bot?[0,2,4]:[];
 terangNow=data.map===DALAM?[[.3,.34,.4],[.5,.53,.58]]:TERANG_MALAM;
 muatDunia(W.lampu,W.kabut);
 M.tahan=performance.now()+3000;muat(3000,`${W.nama} · Killer: ${KILLER[k.kj].n}`);
 tutup();document.body.classList.add('main');nonton=-1;$('#nonton').hidden=true;
 yaw=aku.yaw=0;masuk.lari=false;$('#lari').classList.remove('on');jongkok=false;tekanan=tekanan1=tekanan2=tekanan3=0;
 M.saya=M.a.find(a=>a.id===ID);yaw=M.saya.yaw+Math.PI;
 buatHud();pesan(M.saya.killer?`${W.nama} — kamu ${KILLER[M.saya.kj].n}. ${KILLER[M.saya.kj].i}`:`${W.nama} — Killer: ${KILLER[k.kj].n}`);
}

/* ----- apa yang bisa dilakukan tombol besar ----- */
function dekatVault(a,o){const n=o.sx?Math.abs(a.z-o.z):Math.abs(a.x-o.x), s=o.sx?Math.abs(a.x-o.x):Math.abs(a.z-o.z);return n<1.25&&s<(o.jenis==='palet'?1.1:.85)}
function cari(a){
 const W=M.W;
 if(a.st==='dibawa')return {j:'ronta',l:'Meronta'};
 if(a.st==='dirantai')return a.coba<3?{j:'bebaskan',l:`Bebaskan diri 4% (${3-a.coba}x)`}:null;
 if(a.st==='sekarat'){if((punyaP(a,'tahan')||punyaP(a,'bangkit')&&!a.pakai.bangkit))return {j:'bangkit',l:'Bangkit'};return null}
 if(a.st!=='bebas'||a.stun>0)return null;
 if(a.killer){
  if(a.bawa){const h=W.rantai.find(h=>jarak(a,h)<1.8&&!M.a.some(s=>s.st==='dirantai'&&jarak(s,h)<.6));if(h)return {j:'rantai',l:'Gantung',o:h};const q=W.palet.find(p=>p.st===1&&dekatVault(a,p));return q?{j:'pecah',l:'Pecahkan',o:q}:null}
  const d=M.a.find(s=>!s.killer&&s.st==='sekarat'&&jarak(a,s)<1.5&&Math.abs(a.y-s.y)<1);if(d)return {j:'angkat',l:'Angkat',o:d};
  const p=W.palet.find(p=>p.st===1&&dekatVault(a,p));if(p)return a.frenzy>0?{j:'vault',l:'Lompati palet',o:p}:{j:'pecah',l:'Pecahkan',o:p};
  const j=W.jendela.find(j=>dekatVault(a,j));if(j)return {j:'vault',l:'Lompat',o:j};
  return a.hilang>0||a.lelah>0||a.terjang>0?null:{j:'pukul',l:'Pukul'};
 }
 const g=M.a.find(s=>s.st==='dirantai'&&s!==a&&jarak(a,s)<1.6);if(g)return {j:'lepas',l:'Lepaskan',o:g};
 const s=M.a.find(s=>s!==a&&!s.killer&&(s.st==='sekarat'||s.st==='bebas'&&s.sehat===1&&s.cepat<.2&&!punyaP(s,'tahan'))&&jarak(a,s)<1.4);
 if(s)return {j:'sembuh',l:'Sembuhkan',o:s};
 for(const p of W.palet)if(p.st<2&&dekatVault(a,p))return p.st===0?{j:'jatuhkan',l:'Jatuhkan palet',o:p}:{j:'vault',l:'Lompati palet',o:p};
 const j=W.jendela.find(j=>!j.blok&&dekatVault(a,j));if(j)return {j:'vault',l:'Lompat jendela',o:j};
 const G=W.gen.find(x=>!x.jadi&&jarak(a,x)<1.7);if(G&&!M.daya)return {j:'gen',l:'Perbaiki',o:G};
 const t=W.gerbang.find(t=>M.daya&&!t.buka&&jarak(a,t)<2.8);if(t)return {j:'gerbang',l:'Buka gerbang',o:t};
 return {j:'loncat',l:'Lompat'};
}
function lakukan(a){
 if(a.st==='bebas'&&a.skill){const d=a.skill;a.skill=null;const x=d.t/d.lama;hasilSkill(a,x>=d.m&&x<=d.m+.05?2:x>=d.m&&x<=d.m+.18?1:0);return}
 if(a.kerja){a.kerja=null;return}
 const c=cari(a);if(!c)return;
 if(c.j==='ronta'){if(M.waktu-(a.wig||0)>=.3){a.wig=M.waktu;a.prog+=.018}return}
 if(c.j==='bebaskan'){a.coba++;if(Math.random()<.04){a.st='bebas';a.sehat=1;a.x+=.6;padatkan(a);tambah(a,.3,3,'hit');suara('kabur',a)}else{a.rt=Math.max(1,a.rt-5);suara('gagal',a)}return}
 if(c.j==='bangkit'){if(!punyaP(a,'tahan'))a.pakai.bangkit=1;a.kerja={j:'bangkit'};return}
 if(c.j==='pukul'){if(a.cd<=0&&!a.siap&&!a.tebas)a.siap=.01;return}
 if(c.j==='angkat'){const s=c.o;a.bawa=s.id;s.st='dibawa';s.prog=0;s.kerja=null;a.cd=1;return}
 if(c.j==='rantai'){const s=M.a.find(s=>s.id===a.bawa);a.bawa=null;dirantai(s,c.o);return}
 if(c.j==='pecah'){a.kerja={j:'pecah',o:c.o};return}
 if(c.j==='jatuhkan'){const p=c.o;p.st=1;a.jp=.45;suara('palet',p);
  const k=killer();if(k&&jarak(k,p)<1.7&&k.stun<=0&&k.rage<=0){if(k.frenzy>0)akhiriFrenzy(k);k.terjang=0;k.hilang=0;k.stun=2.5;k.kerja=null;lepasBawaan(k,p);if(punyaP(a,'runtuh')&&a.winded<=0){tambah(a,t3(a,.3,.4,.5),3);a.winded=30}}
  if(k)for(const s of SUV())if(hidup(s)&&punyaP(s,'kayu')&&!(s.pakai.kayu>M.waktu)){s.pakai.kayu=M.waktu+20;lihatAura(s,k.id,2)}
  for(const x of M.a)if(x!==a||true)padatkan(x);return}
 if(c.j==='vault')return mulaiVault(a,c.o);
 if(c.j==='loncat'){if(a.y<=tinggi(M.W,a.x,a.z)+.01)a.vy=4.6;return}
 a.kerja={j:c.j,o:c.o};a.cek=3+Math.random()*3;
}
function mulaiVault(a,o){
 let lama=a.killer?(a.frenzy>0?.6:a.buru>0||a.rage>0?1:1.5):a.input.lari&&a.cepat>3?.5:a.input.jongkok?1.4:.9;const cepat=lama<=.9;
 if(!a.killer&&punyaP(a,'manuver')){
  if(a.pakai.manuver>M.waktu&&a.winded<=0){lama*=1-t3(a,.05,.1,.15);tambah(a,.15,t3(a,4,5,6));a.winded=40;a.pakai.manuver=0}else if(a.winded<=0)a.pakai.manuver=M.waktu+15}
 const sisi=o.sx?Math.sign(a.z-o.z)||1:Math.sign(a.x-o.x)||1;
 a.vault={t:0,lama,x0:a.x,z0:a.z,x1:o.sx?o.x:o.x-sisi*1,z1:o.sx?o.z-sisi*1:o.z,o,cepat};a.kerja=null;a.yaw=Math.atan2(a.vault.x1-a.x,a.vault.z1-a.z);
}
function selesaiVault(a){
 const {o,cepat,lama}=a.vault;a.vault=null;
 if(a.killer){if(a.frenzy>0&&o.jenis==='palet'&&a.token>=3){o.st=2;a.token-=3;suara('pecah',o)}return}
 if(o.jenis==='jendela'){
  if(cepat&&punyaP(a,'gesit')&&a.winded<=0){tambah(a,.3,3);a.winded=t3(a,70,65,60)}
  o.kali=o.kali.filter(t=>M.waktu-t<30);o.kali.push(M.waktu);
  if(o.kali.length>=3){o.blok=20;o.kali=[];for(const s of SUV())if(hidup(s)&&punyaP(s,'balik')&&jarak(s,o)<t3(s,10,12.5,15)&&!(s.pakai.balik>M.waktu)){s.pakai.balik=M.waktu+60;tambah(s,.07,4);lihatAura(s,killer().id,4)}}
 }
 if(lama<=.55&&a.sehat<2&&punyaP(a,'lepas')&&!(a.pakai.lepasD>M.waktu)){a.pakai.lepasD=M.waktu+40;a.pakai.darah=M.waktu+t3(a,3,4,5)}
}
function hasilSkill(a,h){
 const g=a.kerja?.o;if(!g||a.kerja.j!=='gen')return;
 if(h===0){g.p=Math.max(0,g.p-.08);a.berun=0;suara('gagal',g);M.bising={x:g.x,z:g.z,t:M.waktu}}
 else if(h===2){a.berun++;g.p=Math.min(1,g.p+.02);suara('hebat',a)}else suara('pas',a);
}
function lepasBawaan(k){if(!k.bawa)return;const s=M.a.find(s=>s.id===k.bawa);k.bawa=null;if(!s)return;s.st='bebas';s.sehat=1;s.x=k.x;s.z=k.z;s.y=k.y;tambah(s,.5,2,'hit');padatkan(s)}
function dirantai(s,h){
 const k=killer();if(k&&k.buru>0){k.buru+=20;k.diskon=Math.min(.6,k.diskon+.2)}
 s.coba=0;s.rantai++;s.x=h.x;s.z=h.z;s.y=tinggi(M.W,h.x,h.z);s.kerja=null;s.prog=0;
 if(s.rantai>=3)return mati(s);
 s.st='dirantai';s.rt=s.rantai===1?60:30;suara('rantai',s);
 if(M.W.ks.includes(M.W.rantai.indexOf(h)))gantunganRaja(k);
 for(const o of SUV())if(o!==s&&hidup(o)){if(punyaP(o,'kutuk'))o.sembuh=Math.min(.99,o.sembuh+(o.sehat<2?t3(o,.1,.2,.3):0))}
 if(punyaP(s,'hiasan'))s.pakai.hias=(s.pakai.hias||0)+1;
}
/* King Scourge: gantung di tiang bertanda, generator paling maju mundur 25% dan yang memperbaikinya ketahuan */
function gantunganRaja(k){
 const g=M.W.gen.filter(g=>!g.jadi&&g.p>0).sort((a,b)=>b.p-a.p)[0];if(!g)return;
 g.p=Math.max(0,g.p-.25);suara('ledak',g);
 for(const s of SUV())if(s.kerja?.j==='gen'&&s.kerja.o===g){s.kerja=null;s.skill=null;s.kaget=.5;lihatAura(k,s.id,4);pesanUntuk(s,'King Scourge! Generatormu meledak.')}
}
function mati(s){s.st='mati';s.kerja=null;s.skill=null;suara('mati',s)}
function kenaPukul(k,s,cengkeram){
 if(s.tangkis>0&&!cengkeram){s.tangkis=0;s.kilat=.7;if(k.frenzy>0)akhiriFrenzy(k);k.stun=2.5;k.cd=2.5;tambah(s,.3,2,'hit');suara('tangkis',s);pesanUntuk(s,'Tangkisan sempurna!');return}
 s.mk=0;s.segel=0;
 if(s.kebal>0&&!cengkeram){s.kebal=0;k.cd=2.5;suara('pukul',s);return}
 if(k.frenzy>0){
  if(k.korban.includes(s.id)){akhiriFrenzy(k);return}
  s.kaget=.5;k.korban.push(s.id);k.token=Math.min(4,k.token+1);k.frenzy=13;k.cd=1.3;suara('pukul',s);s.kerja=null;s.skill=null;
  if(k.token>=4){s.sehat=0;s.st='sekarat';s.sembuh=0;s.vault=null;akhiriFrenzy(k)}
  else{if(s.sehat===2)s.sehat=1;tambah(s,.4,2,'hit')}
  return;
 }
 s.kebal=0;s.kerja=null;s.skill=null;s.berun=0;s.kaget=.5;k.cd=2.6;suara('pukul',s);
 if(s.sehat===2){
  s.sehat=1;let v=.5,d=2;
  if(punyaP(s,'waktu')){v+=t3(s,.01,.02,.05);if(s.winded<=0){d+=t3(s,2,3,4);s.winded=50}}
  tambah(s,v,d,'hit');
  if(s.pakai.perawat){const p=M.a.find(x=>x.id===s.pakai.perawat);if(p&&punyaP(p,'panggil')){const t=t3(p,40,50,60);lihatAura(p,s.id,t);lihatAura(s,p.id,t);p.pakai.panggil=M.waktu+t}}
 }else{s.sehat=0;s.st='sekarat';s.sembuh=0;s.vault=null}
}
function pulih(s,oleh){ /* satu tingkat */
 if(s.st==='sekarat'){s.st='bebas';s.sehat=1;if(punyaP(s,'bangkit'))s.kebal=t3(s,6,7,8)}
 else{s.sehat=2}
 s.sembuh=0;if(oleh)s.pakai.perawat=oleh.id;
}

/* serangan killer: angkat tangan selama tombol ditahan, lalu tebas ke bawah. Jangkauannya lebar supaya tidak meleset saat Survivor mengecoh */
function seranganJalan(a,dt){
 if(a.siap>0){a.siap+=dt;
  if(a.hilang>0||a.stun>0||a.bawa||a.st!=='bebas')a.siap=0;
  else if(a.siap>1.6||a.siap>.22&&!a.input.th){a.siap=0;a.tebas=.4;a.kena=false;a.cd=a.frenzy>0?1.3:2.1;suara('ayun',a)}}
 if(a.tebas>0){a.tebas-=dt;
  if(!a.kena&&a.tebas<.35&&a.tebas>.06){
   const s=M.a.find(s=>{if(s.killer||s.st!=='bebas'||Math.abs(s.y-a.y)>1.5)return false;const d=jarak(a,s);return d<2.6&&(d<1.35||Math.cos(Math.atan2(s.x-a.x,s.z-a.z)-a.yaw)>.05)&&lihatan(a,s)});
   if(s){a.kena=true;kenaPukul(a,s)}
   M.klon=M.klon.filter(c=>jarak(a,c)>=2.2)}
  if(a.tebas<=0){a.tebas=0;if(!a.kena&&a.frenzy>0)akhiriFrenzy(a)}}
}
/* ----- satu langkah aturan (hanya di host) ----- */
function langkah(dt){
 const W=M.W,k=killer();M.waktu+=dt;
 for(const j of W.jendela)if(j.blok)j.blok=Math.max(0,j.blok-dt);
 M.jejak=M.jejak.filter(j=>M.waktu-j.t<8);
 const sisa=SUV().filter(hidup);
 for(const a of M.a){
  for(const x in a.aura){a.aura[x]-=dt;if(a.aura[x]<=0)delete a.aura[x]}
  a.winded=Math.max(0,a.winded-dt);a.stun=Math.max(0,a.stun-dt);a.cd=Math.max(0,a.cd-dt);a.kebal=Math.max(0,a.kebal-dt);a.kaget=Math.max(0,a.kaget-dt);a.jp=Math.max(0,a.jp-dt);if(!a.vault)a.vp=0;
  a.boost=a.boost.filter(b=>(b[1]-=dt)>0);
  for(const x of ['hilang','rage','cd1','cd2','lelah','anti'])a[x]=Math.max(0,a[x]-dt);
  if(a.frenzy>0){a.frenzy-=dt;if(a.frenzy<=0)akhiriFrenzy(a)}
  if(a.buru>0){a.buru-=dt;if(a.buru<=0){a.buru=0;a.cd1=KILLER[2].s[0][1]*(1-a.diskon);a.diskon=0}}
  if(a.st==='mati'||a.st==='kabur')continue;
  if(a.killer)a.silau=Math.max(0,a.silau-dt);
  if(a.bot)otak(a,dt);
  if(!a.killer){a.kam=a.input.kam;itemJalan(a,k,dt)}
  const I=a.input;
  while(a.tekan<I.n){a.tekan++;lakukan(a)}
  while(a.tekan1<I.n1){a.tekan1++;pakaiSkill(a,1)}
  while(a.tekan2<I.n2){a.tekan2++;pakaiSkill(a,2)}
  while(a.tekan3<I.n3){a.tekan3++;pakaiItem(a)}
  if(a.killer)seranganJalan(a,dt);
  if(a.st==='dirantai'){a.rt-=dt;if(a.rt<=0){a.rantai++;if(a.rantai>=3)mati(a);else{a.rt=30}}a.cepat=0;continue}
  if(a.st==='dibawa'){a.x=k.x;a.z=k.z;a.y=k.y+1.2;a.yaw=k.yaw;a.prog+=dt*.012;a.cepat=0;if(a.prog>=1){k.bawa=null;k.stun=3;a.st='bebas';a.sehat=1;a.y=k.y;a.x+=.8;padatkan(a)}continue}
  if(a.vault){const v=a.vault;v.t+=dt;const u=Math.min(1,v.t/v.lama);a.vp=u;a.x=v.x0+(v.x1-v.x0)*u;a.z=v.z0+(v.z1-v.z0)*u;a.y=tinggi(W,a.x,a.z)+Math.sin(u*Math.PI)*.8;a.cepat=2;if(u>=1){a.y=tinggi(W,a.x,a.z);selesaiVault(a)}continue}
  /* gravitasi dan jatuh */
  const lantai=tinggi(W,a.x,a.z);
  if(a.y>lantai+.001||a.vy>0){a.vy-=16*dt;a.y+=a.vy*dt;a.jatuhDari=Math.max(a.jatuhDari||0,a.y);
   if(a.y<=lantai){const t=(a.jatuhDari||0)-lantai;a.y=lantai;a.vy=0;a.jatuhDari=0;
    if(t>1.4){let lama=1.2;if(!a.killer&&punyaP(a,'mendarat')&&a.winded<=0){lama*=.25;tambah(a,.4,3);a.winded=t3(a,60,55,50)}a.stun=Math.max(a.stun,lama)}}}
  else a.y=lantai;
  if(a.terjang>0){ /* cengkeraman: maju lurus */
   a.terjang-=dt;langkahkan(a,Math.sin(a.yaw)*10,Math.cos(a.yaw)*10,dt);
   const s=M.a.find(s=>!s.killer&&s.st==='bebas'&&jarak(a,s)<1.35&&Math.abs(s.y-a.y)<1.2&&lihatan(a,s));
   if(s){a.terjang=0;kenaPukul(a,s,true);s.anti=40;a.buru=70;a.diskon=0;pesanUntuk(s,'Tertangkap! Tidak bisa disembuhkan 40 detik.')}else if(a.terjang<=0){a.terjang=0;a.cd=1.4}
   continue}
  if(a.killer&&a.rage>0)for(const p of W.palet)if(p.st<2&&jarak(a,p)<1.25){p.st=2;suara('pecah',p)}
  /* gerak */
  let v=0;const m=Math.min(1,Math.hypot(I.mx,I.mz));
  if(a.stun<=0){
   if(a.killer){v=lajuKiller(a);if(a.tebas>.14)v=Math.max(v,KILLER[a.kj].v*1.2);else if(a.siap>0)v*=.92}
   else if(a.st==='sekarat')v=.7;
   else{v=I.jongkok?1.4*(punyaP(a,'ular')?1+t3(a,.8,.9,1):1):I.lari?4.3:2.5;for(const b of a.boost)v*=1+b[0];if(punyaP(a,'tinggal')&&M.daya)v*=1+t3(a,.05,.06,.07);if(a.lambat>0)v*=.55;if(a.segel>0)v=0}
  }
  if(a.kerja&&m>.25)a.kerja=null,a.skill=null;
  const hadap=a.killer&&!a.bot; /* killer pemain: badan mengikuti arah pandang (first person) */
  if(m>.15&&v&&!a.kerja){if(!a.remote)langkahkan(a,I.mx/Math.max(m,1e-3)*m*v,I.mz/Math.max(m,1e-3)*m*v,dt)}else if(!a.remote)a.cepat=0;
  if(hadap&&a.stun<=0)a.yaw=I.kam;
  if(!a.killer){
   a.pose=a.st==='sekarat'?'sekarat':a.kerja?'kerja':I.jongkok?'jongkok':'';
   /* jejak darah */
   if(a.sehat===1&&a.cepat>2&&!punyaP(a,'tahan')&&!(a.pakai.darah>M.waktu)&&(a.jejak-=dt)<0){a.jejak=.4;M.jejak.push({x:a.x,z:a.z,y:a.y,t:M.waktu})}
   if(a.lolos===false&&M.daya){const g=W.gerbang.find(g=>g.buka&&Math.abs(a.x-g.x)<1.3&&Math.abs(a.z-g.z)<1.6);if(g){a.st='kabur';a.lolos=true;suara('kabur',a)}}
   /* tukang kayu: tegakkan palet */
   if(punyaP(a,'kayu')&&I.jongkok&&a.st==='bebas'){const p=W.palet.find(p=>p.st===1&&jarak(a,p)<1.8);if(p){a.pakai.tegak=(a.pakai.tegak||0)+dt;if(a.pakai.tegak>t3(a,5,4,3)){p.st=0;a.pakai.tegak=0}}else a.pakai.tegak=0}
   perkPasif(a,k,sisa,dt);
  }else a.pose=a.bawa?'bawa':'';
  if(a.kerja)kerjakan(a,dt);
  if(a.skill){a.skill.t+=dt;if(a.skill.t>a.skill.lama){a.skill=null;hasilSkill(a,0)}}
 }
 duniaItem(dt);
 const jadi=W.gen.filter(g=>g.jadi).length;
 if(!M.daya&&jadi>=5){M.daya=true;suara('daya');
  for(const a of SUV())if(hidup(a)&&punyaP(a,'benteng')&&a.winded<=0){if(a.st==='sekarat'||a.sehat===1&&a.st==='bebas')pulih(a);lihatAura(a,k.id,t3(a,5,7,10));a.winded=999}}
 if(k&&k.bawa&&!M.a.some(s=>s.id===k.bawa&&s.st==='dibawa'))k.bawa=null;
 /* selesai kalau tidak ada Survivor yang masih bisa bergerak atau ditolong */
 const masih=SUV().filter(hidup);
 if(!masih.length||masih.every(s=>s.st==='sekarat'&&!punyaP(s,'tahan')&&!punyaP(s,'bangkit')||s.st==='dirantai'&&s.coba>=3||s.st==='dibawa')){for(const s of masih)mati(s);M.selesai=true}
 if(M.waktu>900)M.selesai=true;
}
function perkPasif(a,k,sisa,dt){
 if(!k||a.st==='mati')return;
 const d=jarak(a,k), kejar=d<9&&lihatan(a,k);
 if(kejar){if(!a.dikejar){if(punyaP(a,'awas')&&a.winded<=0){tambah(a,t3(a,.1,.15,.2),3);lihatAura(a,k.id,3);a.winded=50;suara('awas',a)}}a.dikejar=4}
 else if(a.dikejar){a.dikejar=Math.max(0,a.dikejar-dt);if(!a.dikejar&&punyaP(a,'lepas')&&a.winded<=0){for(const o of M.a)if(o!==a)lihatAura(a,o.id,6);tambah(a,.1,6);a.winded=30}}
 if(punyaP(a,'batin'))for(const o of SUV())if(o!==a&&hidup(o)&&jarak(a,o)<t3(a,20,25,30)){lihatAura(a,o.id,.3);lihatAura(o,a.id,.3)}
 if(punyaP(a,'panggil'))for(const o of SUV())if(o!==a&&o.sehat<2&&hidup(o))lihatAura(a,o.id,.3);
 if(punyaP(a,'sendiri')&&sisa.length===1&&!a.pakai.sendiri){a.pakai.sendiri=1;lihatAura(a,k.id,10);tambah(a,t3(a,.4,.5,.6),10)}
 if(punyaP(a,'serigala')&&a.sehat===1&&a.st==='bebas'&&!SUV().some(o=>o!==a&&hidup(o)&&jarak(a,o)<t3(a,25,22,20))){a.pakai.st=(a.pakai.st||0)+dt;a.pakai.tumpuk=Math.min(15,Math.floor(a.pakai.st/3))}
}
function kerjakan(a,dt){
 const c=a.kerja,o=c.o;
 if(a.st!=='bebas'&&c.j!=='bangkit'){a.kerja=null;return}
 if(c.j==='pecah'){c.t=(c.t||0)+dt;if(c.t>2){o.st=2;a.kerja=null;suara('pecah',o);for(const s of SUV())if(hidup(s)&&punyaP(s,'telinga')&&jarak(s,o)<60)lihatAura(s,a.id,t3(s,4,5,6))}return}
 if(c.j==='bangkit'){a.sembuh+=dt/18*(1+(punyaP(a,'tahan')?t3(a,.2,.25,.3):0));if(a.sembuh>=1){a.kerja=null;pulih(a)}return}
 if(c.j==='gen'){
  if(o.jadi||jarak(a,o)>2){a.kerja=null;a.skill=null;return}
  const rekan=M.a.filter(s=>s.kerja?.j==='gen'&&s.kerja.o===o);let v=1;
  const kel=rekan.find(s=>punyaP(s,'kerja'));if(kel)v+=t3(kel,.03,.05,.07)*rekan.length;
  if(punyaP(a,'rencana'))v+=.05;
  if(punyaP(a,'cela')&&rekan.length===1&&a.berun>0)v+=t3(a,.03,.04,.05)+(a.berun>=3?t3(a,.01,.02,.03):0);
  o.p=Math.min(1,o.p+dt/34*v/(1+(rekan.length-1)*.15));peluruDari(a,dt);
  if(o.p>=1){o.jadi=true;suara('gen',o);for(const s of rekan){s.kerja=null;s.skill=null}return}
  if(!a.skill&&(a.cek-=dt)<0){a.cek=3.5+Math.random()*4;a.skill={t:0,lama:Math.max(.8,1.5-(punyaP(a,'cela')?t3(a,.05,.075,.1)*a.berun:0)),m:.45+Math.random()*.3};suara('cek',a)}
  return;
 }
 if(c.j==='gerbang'){if(jarak(a,o)>3.2){a.kerja=null;return}o.p=Math.min(1,o.p+dt/10);if(o.p>=1){o.buka=true;a.kerja=null;suara('gerbang',o);bukaGerbang(o)}return}
 if(c.j==='lepas'){if(o.st!=='dirantai'){a.kerja=null;return}
  c.t=(c.t||0)+dt*(punyaP(a,'latihan')?1+t3(a,.4,.45,.5):1);
  if(c.t>=2){a.kerja=null;o.st='bebas';o.sehat=1;o.x+=.6;padatkan(o);tambah(o,.3,2,'hit');if(punyaP(a,'latihan'))tambah(o,.1,8);if(punyaP(o,'kutuk'))o.sembuh=t3(o,.2,.3,.4)}return}
 if(c.j==='perban'){
  if(a.sehat!==1||a.anti>0||a.isi<=.01){a.kerja=null;return}
  const maju=Math.min(dt/8,a.isi,1-a.sembuh);a.sembuh+=maju;a.isi-=maju;
  if(a.sembuh>=1-1e-6){a.kerja=null;pulih(a)}else if(a.isi<=.01){a.isi=0;a.kerja=null}
  return}
 if(c.j==='sembuh'){
  if(o.anti>0){a.kerja=null;return}
  a.baru={id:o.id,t:M.waktu};peluruDari(a,dt);
  if(!hidup(o)||jarak(a,o)>1.8||o.st==='bebas'&&o.sehat===2){a.kerja=null;return}
  if(o.pakai.tumpuk&&punyaP(o,'serigala')){o.sembuh+=o.pakai.tumpuk*.05;o.pakai.tumpuk=0;o.pakai.st=0}
  let v=1;if(punyaP(a,'damai'))v+=.2+t3(a,.05,.07,.1)*(4-SUV().filter(hidup).length+1);
  if(punyaP(o,'hiasan')){const penuh=t3(o,.3,.4,.5), n=o.pakai.hias||0;v+=n?penuh/2+.1*n:penuh}
  if(a.pakai.panggil>M.waktu)v+=t3(a,.3,.4,.5);
  o.sembuh+=dt/11*v;o.kerja=null;
  if(o.sembuh>=1){a.kerja=null;pulih(o,a)}
 }
}
function bukaGerbang(g){ /* tembok di belakang gerbang dibuka */
 for(let i=DINDING.length-1;i>=0;i--){const [x1,z1,x2,z2]=DINDING[i];if(x2-x1>10&&Math.sign((z1+z2)/2)===g.s){DINDING.splice(i,1,[x1,z1,g.x-1.5,z2],[g.x+1.5,z1,x2,z2])}}
 g.terbuka=true;if(M)M.peta=null;
}

/* ----- bot ----- */
const SEL=.5;
function petaJalan(){
 const W=M.W,n=Math.ceil(W.H*2/SEL),h=new Float32Array(n*n),tutupS=new Uint8Array(n*n);
 const ke=v=>Math.floor((v+W.H)/SEL), pusat=i=>(i+.5)*SEL-W.H;
 for(let z=0;z<n;z++)for(let x=0;x<n;x++)h[z*n+x]=tinggi(W,pusat(x),pusat(z));
 const isi=(x1,z1,x2,z2,v)=>{for(let z=Math.max(0,ke(z1));z<=Math.min(n-1,ke(z2));z++)for(let x=Math.max(0,ke(x1));x<=Math.min(n-1,ke(x2));x++){const px=pusat(x),pz=pusat(z);if(px>x1&&px<x2&&pz>z1&&pz<z2)tutupS[z*n+x]=v}};
 for(const [a,b,c,d] of DINDING)isi(a-.46,b-.46,c+.46,d+.46,1);
 /* jendela dan palet bisa dilewati dengan vault */
 for(const o of W.jendela.concat(W.palet))o.sx?isi(o.x-.45,o.z-1,o.x+.45,o.z+1,0):isi(o.x-1,o.z-.45,o.x+1,o.z+.45,0);
 /* sel yang menempel tembok dibuat lebih "mahal" supaya bot tidak menggesek dinding */
 const tepi=new Uint8Array(n*n);
 for(let z=0;z<n;z++)for(let x=0;x<n;x++){const i=z*n+x;if(tutupS[i])continue;for(let dz=-1;dz<2;dz++)for(let dx=-1;dx<2;dx++){const u=x+dx,v=z+dz;if(u>=0&&v>=0&&u<n&&v<n&&tutupS[v*n+u])tepi[i]=1}}
 M.peta={n,h,tutup:tutupS,tepi};
}
/* bisa jalan lurus dari p ke q tanpa menyentuh tembok, jendela, atau palet */
function lurus(p,q){
 const {n,h,tutup,tepi}=M.peta,W=M.W,d=jarak(p,q),m=Math.ceil(d/.25);let t0=null;
 const halang=W.jendela.concat(W.palet.filter(o=>o.st===1)).map(o=>o.jenis==='palet'?kotakPalet(o):kotakJendela(o));
 for(let i=1;i<=m;i++){const x=p.x+(q.x-p.x)*i/m,z=p.z+(q.z-p.z)*i/m,c=clamp(Math.floor((z+W.H)/SEL),0,n-1)*n+clamp(Math.floor((x+W.H)/SEL),0,n-1);
  if((tutup[c]||tepi[c])&&i<m)return false;if(t0!==null&&Math.abs(h[c]-t0)>.55)return false;t0=h[c];
  if(halang.some(([a,b,e,f])=>x>a-.45&&x<e+.45&&z>b-.45&&z<f+.45))return false}
 return true;
}
function rute(a,b){
 if(!M.peta)petaJalan();
 const {n,h,tutup:t,tepi}=M.peta,H=M.W.H, sel=p=>clamp(Math.floor((p.z+H)/SEL),0,n-1)*n+clamp(Math.floor((p.x+H)/SEL),0,n-1);
 const s=sel(a),g=sel(b),dari=new Int32Array(n*n).fill(-1),biaya=new Float32Array(n*n).fill(1e9),Q=[[0,s]];biaya[s]=0;dari[s]=s;let dekat=s,dekatN=1e9,hitungN=0;
 const taksir=i=>Math.hypot(i%n-g%n,(i/n|0)-(g/n|0));
 const masuk=v=>{Q.push(v);let i=Q.length-1;while(i){const p=(i-1)>>1;if(Q[p][0]<=v[0])break;Q[i]=Q[p];i=p}Q[i]=v};
 const ambil=()=>{const atas=Q[0],v=Q.pop();if(Q.length){let i=0;for(;;){let c=i*2+1;if(c>=Q.length)break;if(c+1<Q.length&&Q[c+1][0]<Q[c][0])c++;if(Q[c][0]>=v[0])break;Q[i]=Q[c];i=c}Q[i]=v}return atas};
 while(Q.length&&hitungN++<30000){
  const i=ambil()[1];if(i===g){dekat=g;break}
  const sisaN=taksir(i);if(sisaN<dekatN){dekatN=sisaN;dekat=i}
  const x=i%n,z=i/n|0;
  for(const [dx,dz] of [[1,0],[-1,0],[0,1],[0,-1],[1,1],[1,-1],[-1,1],[-1,-1]]){
   const u=x+dx,v=z+dz;if(u<0||v<0||u>=n||v>=n)continue;const j=v*n+u;
   if(t[j]&&j!==g||h[j]-h[i]>.55||dx&&dz&&(t[z*n+u]||t[v*n+x]))continue;
   const c=biaya[i]+(dx&&dz?1.41:1)+(tepi[j]?1.2:0);if(c<biaya[j]){biaya[j]=c;dari[j]=i;masuk([c+taksir(j),j])}
  }
 }
 const p=[];for(let i=dekat;i!==s&&p.length<600;i=dari[i])p.push({x:(i%n+.5)*SEL-H,z:((i/n|0)+.5)*SEL-H});
 p.reverse();if(dekat===g)p.push(b);return p.length?p:[b];
}
/* apakah ruas p→q benar-benar menembus jendela/palet itu */
function tembus(p,q,o){
 const u=o.sx?p.z-o.z:p.x-o.x, v=o.sx?q.z-o.z:q.x-o.x;if(u*v>=0)return false;
 const f=u/(u-v), s=o.sx?p.x+(q.x-p.x)*f-o.x:p.z+(q.z-p.z)*f-o.z;return Math.abs(s)<(o.jenis==='palet'?1.15:.9);
}
function ke(a,t,dt,lari){
 const B=a.bot_,I=a.input;
 if((B.ulang=(B.ulang||0)-dt)<0||!B.tuju||jarak(B.tuju,t)>2){B.ulang=.8+Math.random()*.4;B.tuju={x:t.x,z:t.z};B.jalur=rute(a,t)}
 while(B.jalur.length>1&&(jarak(a,B.jalur[0])<.45||lurus(a,B.jalur[1])))B.jalur.shift();
 const p=B.jalur[0]||t,dx=p.x-a.x,dz=p.z-a.z,d=Math.hypot(dx,dz)||1;
 I.mx=dx/d;I.mz=dz/d;I.lari=lari;
 /* macet: geser menyamping sebentar lalu cari jalan lagi */
 if(!B.cek||M.waktu-B.cek.t>.8){if(B.cek&&M.waktu-B.cek.t<1.2&&Math.hypot(a.x-B.cek.x,a.z-B.cek.z)<.35&&d>.6){B.sisi=-(B.sisi||1);B.geser={x:-I.mz*B.sisi-I.mx*.35,z:I.mx*B.sisi-I.mz*.35,sampai:M.waktu+.45};B.ulang=0}B.cek={x:a.x,z:a.z,t:M.waktu}}
 if(B.geser&&M.waktu<B.geser.sampai){I.mx=B.geser.x;I.mz=B.geser.z}
 /* vault hanya kalau jalurnya memang menembus, dan tidak bolak-balik di tempat yang sama */
 if(!a.vault){const titik=[a,...B.jalur.slice(0,5)];B.habis=B.habis||new Map();
  const o=M.W.jendela.concat(M.W.palet.filter(p=>p.st===1)).find(o=>!(B.habis.get(o)>M.waktu)&&dekatVault(a,o)&&titik.some((q,i)=>i&&tembus(titik[i-1],q,o)));
  if(o){if(a.killer&&o.jenis==='palet'&&a.frenzy<=0){I.mx=I.mz=0;if(!a.kerja&&a.cd<=0){a.cd=.5;I.n++}}else if(!o.blok){mulaiVault(a,o);B.habis.set(o,M.waktu+3.5);B.ulang=0}}}
}
const diam=a=>{a.input.mx=a.input.mz=0;a.input.lari=false};
function otak(a,dt){
 if(!M.peta)petaJalan();
 const B=a.bot_,I=a.input,W=M.W,k=killer();
 if(a.st==='dirantai'){diam(a);if(a.coba<1&&a.rt<20&&!SUV().some(s=>s.st==='bebas'&&jarak(s,a)<12))I.n++;return}
 if(a.vault){diam(a);return}
 if(a.st==='dibawa'){if((B.t-=dt)<0){B.t=.5;I.n++}return}
 if(a.killer)return otakKiller(a,dt);
 I.jongkok=false;
 if(a.st==='sekarat'){diam(a);if((punyaP(a,'tahan')||punyaP(a,'bangkit')&&!a.pakai.bangkit)&&jarak(a,k)>7&&!a.kerja)I.n++;return}
 if(a.skill&&a.skill.t/a.skill.lama>=a.skill.m+.03){if(Math.random()<.85)I.n++;else{a.skill=null}return}
 const d=jarak(a,k);
 if(d<8&&(lihatan(a,k)||d<4)){ /* kabur, jatuhkan palet */
  a.kerja=null;a.skill=null;
  const p=W.palet.find(p=>p.st===0&&dekatVault(a,p));if(p&&d<3.2){I.n++;return}
  if(!B.lari||jarak(a,B.lari)<1.6||jarak(k,B.lari)<6&&M.waktu-B.lariAt>1.2){
   /* tujuan kabur selalu titik kosong, termasuk seberang jendela/palet yang menjauhi Killer */
   const lewat=W.palet.concat(W.jendela).map(o=>o.sx?{x:o.x,z:o.z+(k.z<o.z?1.8:-1.8)}:{x:o.x+(k.x<o.x?1.8:-1.8),z:o.z});
   const arah=x=>{const u=x.x-a.x,v=x.z-a.z,p=k.x-a.x,q=k.z-a.z;return (u*p+v*q)/((Math.hypot(u,v)||1)*(Math.hypot(p,q)||1))};
   const nilai=x=>jarak(a,x)*.7-jarak(k,x)*.5+Math.max(0,arah(x))*14;
   const kandidat=lewat.concat(W.spawn,W.rantai).filter(x=>jarak(k,x)>8&&jarak(a,x)>4&&Math.abs(x.x)<W.H-1&&Math.abs(x.z)<W.H-1).sort((x,y)=>nilai(x)-nilai(y));
   B.lari=kandidat[0]||W.spawn[0];B.lariAt=M.waktu}
  return ke(a,B.lari,dt,true)}
 B.lari=null;
 if(a.kerja){diam(a);if(a.kerja.j!=='gen'||!a.kerja.o.jadi)return}
 const coba=(t,j,batas)=>{if(jarak(a,t)>batas)return ke(a,t,dt,jarak(a,t)>8),true;diam(a);const c=cari(a);if(c&&c.j===j){if(!a.kerja&&(B.t-=dt)<0){B.t=.6;I.n++}}else ke(a,t,dt,false);return true};
 const r=SUV().find(s=>s.st==='dirantai');if(r&&jarak(k,r)>6&&SUV().filter(s=>s!==r&&s.st==='bebas').sort((x,y)=>jarak(x,r)-jarak(y,r))[0]===a)return coba(r,'lepas',1.3);
 const s=SUV().find(s=>s!==a&&s.st==='sekarat'&&!s.anti);if(s&&jarak(k,s)>8&&jarak(a,s)<25)return coba(s,'sembuh',1.1);
 if(M.daya){const g=W.gerbang.find(g=>g.buka)||W.gerbang.slice().sort((x,y)=>jarak(a,x)-jarak(a,y))[0];
  if(g.buka)return ke(a,{x:g.x,z:g.z+g.s*.2},dt,true);return coba({x:g.x,z:g.z-g.s*1.4},'gerbang',1)}
 if(a.sehat===1&&!punyaP(a,'tahan')){const t=SUV().find(s=>s!==a&&s.st==='bebas'&&jarak(a,s)<9&&!s.kerja);if(t){if(jarak(a,t)>1.1)return ke(a,t,dt,false);diam(a);return}}
 const t=SUV().find(s=>s!==a&&s.st==='bebas'&&s.sehat===1&&!s.anti&&s.cepat<.2&&jarak(a,s)<3&&!punyaP(s,'tahan'));if(t)return coba(t,'sembuh',1.1);
 const gen=W.gen.filter(g=>!g.jadi).sort((x,y)=>(jarak(a,x)-x.p*12+(jarak(k,x)<10?25:0))-(jarak(a,y)-y.p*12+(jarak(k,y)<10?25:0)))[0];
 if(gen){if(jarak(a,gen)>1.6)ke(a,gen,dt,jarak(a,gen)>10);else{diam(a);if(!a.kerja&&(B.t-=dt)<0){const c=cari(a);if(c&&c.j==='gen'){B.t=.6;I.n++}}}}
}
function otakKiller(a,dt){
 const B=a.bot_,I=a.input,W=M.W;
 if(a.stun>0||a.kerja){diam(a);return}
 const c=cari(a);
 if(a.bawa){const nilai=h=>jarak(a,h)*(W.ks.includes(W.rantai.indexOf(h))?.55:1);
  const h=W.rantai.filter(h=>!M.a.some(s=>s.st==='dirantai'&&jarak(s,h)<.6)).sort((x,y)=>nilai(x)-nilai(y))[0]||W.rantai[0];if(c&&c.j==='rantai'){I.n++;return}return ke(a,h,dt,true)}
 if(c&&c.j==='angkat'){I.n++;return}
 const tipu=M.klon.find(k=>jarak(a,k)<16&&lihatan(a,k));
 if(tipu){if(jarak(a,tipu)<1.6){M.klon.splice(M.klon.indexOf(tipu),1);a.cd=1.6}else ke(a,tipu,dt,true);return}
 const sasaran=SUV().filter(s=>s.st==='bebas'&&jarak(a,s)<(s.input.jongkok&&!(s.cepat>2)?7:20)&&(jarak(a,s)<5||lihatan(a,s)&&Math.cos(Math.atan2(s.x-a.x,s.z-a.z)-a.yaw)>.1||s===B.incar&&jarak(a,s)<12)).sort((x,y)=>jarak(a,x)-jarak(a,y))[0];
 if(sasaran){B.incar=sasaran;B.ingat={x:sasaran.x,z:sasaran.z,t:M.waktu};
  const d=jarak(a,sasaran);
  if(a.kj===0){if(a.hilang>0){if(d<2.2)I.n1++}else if(a.cd2<=0&&d<8)I.n2++;else if(a.cd1<=0&&d>6&&d<18)I.n1++}
  else if(a.kj===1){if(a.cd1<=0&&a.frenzy<=0&&d<14&&bisaSkill(a,1))I.n1++}
  else if(d>1.8&&d<4.5&&bisaSkill(a,1)&&lihatan(a,sasaran)){a.yaw=Math.atan2(sasaran.x-a.x,sasaran.z-a.z);I.n1++;diam(a);return}
  if(jarak(a,sasaran)<1.7&&a.cd<=0&&lihatan(a,sasaran)){a.yaw=Math.atan2(sasaran.x-a.x,sasaran.z-a.z);if(c&&c.j==='pukul')I.n++}
  return ke(a,sasaran,dt,true)}
 const jatuh=SUV().find(s=>s.st==='sekarat'&&jarak(a,s)<14);if(jatuh)return ke(a,jatuh,dt,true);
 if(B.ingat&&M.waktu-B.ingat.t<6&&jarak(a,B.ingat)>1.5)return ke(a,B.ingat,dt,true);
 const darah=M.jejak.filter(j=>jarak(a,j)<10&&M.waktu-j.t<5).pop();if(darah&&jarak(a,darah)>1)return ke(a,darah,dt,true);
 if(M.bising&&M.waktu-M.bising.t<8&&jarak(a,M.bising)>2)return ke(a,M.bising,dt,true);
 /* patroli generator */
 if(!B.ronda||jarak(a,B.ronda)<2.5||M.waktu-B.sejak>18){const l=M.daya?W.gerbang.map(g=>({x:g.x,z:g.z-g.s*2})):W.gen.filter(g=>!g.jadi);l.sort((x,y)=>y.p-x.p||Math.random()-.5);B.ronda=l[Math.random()*Math.min(3,l.length)|0]||W.spawn[0];B.sejak=M.waktu}
 ke(a,B.ronda,dt,true);
}

/* ----- suara ----- */
/* suara buatan: desir tebasan, dan dentang pedang katana */
function desis(lama,f0,f1,keras,mulai=0){
 if(!S.suara)return;try{AC=AC||new AudioContext();AC.resume();const t=AC.currentTime+mulai,n=Math.ceil(AC.sampleRate*lama),b=AC.createBuffer(1,n,AC.sampleRate),d=b.getChannelData(0);
  for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);
  const s=AC.createBufferSource(),f=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;f.type='bandpass';f.Q.value=1.6;f.frequency.setValueAtTime(f0,t);f.frequency.exponentialRampToValueAtTime(f1,t+lama);g.gain.value=keras;
  s.connect(f).connect(g).connect(AC.destination);s.start(t)}catch(e){}
}
function katana(){
 desis(.16,1800,7000,.7); /* sabetan */
 if(!S.suara)return;try{const t=AC.currentTime+.09;
  for(const [f,k,l] of [[2093,.16,1.1],[3136,.11,.8],[4698,.08,.6],[5274,.05,.4],[1244,.07,.5]]){const o=AC.createOscillator(),g=AC.createGain();o.frequency.value=f*(1+Math.random()*.006);g.gain.setValueAtTime(k,t);g.gain.exponentialRampToValueAtTime(.0005,t+l);o.connect(g).connect(AC.destination);o.start(t);o.stop(t+l)}
  desis(.06,6000,3000,.6,.09)}catch(e){}
}
const BUNYI={ayun:[1,1],ledak:[1,1],palet:[90,.3],pecah:[70,.35],pukul:[130,.25],rantai:[60,.6],mati:[55,1.2],kabur:[700,.5],gen:[520,.7],daya:[300,1],gerbang:[220,.8],cek:[1200,.12],pas:[800,.08],hebat:[1400,.15],gagal:[80,.5],awas:[950,.3],hilang:[420,.4],amuk:[75,.9],terjang:[180,.35],hunus:[1500,.12],tangkis:[2100,.35],klik:[700,.05],segel:[330,.5],suntik:[1100,.15],tembak:[120,.2],portal:[260,.6],monyet:[140,.7],silau:[1800,.4]};
function pesanUntuk(s,t){if(s.id===ID)pesan(t)}
const HANYA_SAYA=['cek','pas','hebat','awas'];
function suara(n,di){M.acara.push({n,id:di?.id,x:di?.x,z:di?.z,i:++M.n});if(M.acara.length>8)M.acara.shift();bunyikan(M.acara.at(-1))}
let sudah=0;
function bunyikan(e){
 if(!M||e.i<=sudah)return;sudah=e.i;
 const s=M.saya;if(HANYA_SAYA.includes(e.n)&&e.id!==ID)return;
 const d=e.x===undefined?0:Math.hypot(e.x-s.x,e.z-s.z);if(d>35&&!['daya','mati','gen'].includes(e.n))return;
 if(e.n==='tangkis'){katana();return}
 if(e.n==='ayun'){desis(.22,500,2600,.3);return}
 if(e.n==='ledak'){desis(.7,900,80,.5);return}
 const [f,l]=BUNYI[e.n];bip(f,l);
 if(e.n==='daya')pesan('Gerbang berdaya! Buka gerbang dan kabur.');
}
let detakAt=0;
const tersembunyi=k=>k.hilang>0||k.kj===2&&k.buru<=0;
let radarAt=0;
function detak(dt){
 const s=M.saya,k=killer();if(!k)return;
 if(s.item==='radar'&&s.on&&hidup(s)){const r=jarak(s,k);if(r<45&&(radarAt-=dt)<0){radarAt=.1+r/45*1.4;bip(1500,.05)}}
 const terang=$('#silau');if(terang)terang.style.opacity=s.killer&&s.silau>6.2?.92:M.a.some(a=>a.kilat>.55&&(a===s||s.killer&&jarak(a,s)<4))?.6:0;
 let d=1e9;
 if(s.killer){for(const a of SUV())if(hidup(a))d=Math.min(d,jarak(s,a))}else if(hidup(s)&&!tersembunyi(k))d=jarak(s,k)/(k.frenzy>0?1.5:1);
 const sunyi=s.killer?false:tersembunyi(k);
 Lagu.setel(sunyi?'diam':d<9?'dekat':d<18?'sedang':'jauh',k.kj);
 if(s.killer||d>18){$('#merah').style.opacity=0;return}
 const dekat=1-d/18;$('#merah').style.opacity=dekat*.8;
 if((detakAt-=dt)<0){detakAt=1.15-dekat*.75;bip(62,.13);setTimeout(()=>bip(50,.12),140)}
}

/* ----- tombol dan HUD ----- */
let jongkok=false,tahan=false,tekanan=0,tekanan1=0,tekanan2=0,tekanan3=0;
const CAKAR='<svg class="cakar" viewBox="0 0 20 20"><path d="M4 2q4 8 3 16M10 1q4 9 3 17M16 3q2 7 1 14"/></svg>',GANTUNG='<svg class="kait" viewBox="0 0 20 20"><path d="M10 1v9a4 4 0 11-4 4M7 1h6"/></svg>';
function wajah(a){
 const k=KULIT[a.av.kulit],r=CAT[a.av.warnaRambut];
 return `<svg viewBox="0 0 10 10"><rect x="2" y="2" width="6" height="6.4" rx="1" fill="${k}"/><path d="M1.6 4.4V1.4h6.8v3H7V3H3v1.4z" fill="${r}"/><path d="M3.3 5h1.2M5.5 5h1.2" stroke="#111" stroke-width=".8"/><rect x="1.5" y="8.4" width="7" height="1.6" fill="${BAJU_W[a.av.warnaAtasan]}"/></svg>`;
}
function kartu(a){
 const st=a.st, kelas=st==='mati'?'mati':st==='kabur'?'kabur':st==='sekarat'||st==='dibawa'?'jatuh':st==='dirantai'?'digantung':a.sehat<2?'luka':'';
 const cakar=st!=='mati'&&st!=='kabur'&&st!=='dirantai'&&a.sehat<2;
 return `<div class="${kelas}${a.id===ID?' saya':''}"><i>${wajah(a)}${cakar?CAKAR:''}${st==='dirantai'?GANTUNG:''}${st==='mati'?'<b>✝</b>':st==='kabur'?'<b>✓</b>':''}</i><span><small>${a.nama.replace(/[&<>"']/g,'')}</small><em>${[0,1,2].map(n=>`<u class="${n<a.rantai?'on':''}"></u>`).join('')}</em></span></div>`;
}
const IKONS={Menghilang:'<path d="M3 12c4-7 14-7 18 0-4 7-14 7-18 0zM4 20L20 4"/>',Mengamuk:'<path d="M12 3c1 5 6 6 6 11a6 6 0 01-12 0c0-3 2-4 2-6 2 1 2 3 2 3 2-2 1-5 2-8z"/>',Frenzy:'<path d="M13 2L5 14h6l-1 8 9-13h-6z"/>',Cengkeraman:'<path d="M5 20l3-8V5M10 11V3M14 11V4M18 13l1-6M8 12c0 6 9 7 10 1"/>'};
const IKONA={Perbaiki:'<path d="M14 6a4 4 0 00-5 5l-5 5 2 2 5-5a4 4 0 005-5l-2 2-2-2z"/>',Lompat:'<path d="M5 15l7-8 7 8M5 20h14"/>',Pukul:'<path d="M4 20L18 6M14 4h6v6"/>',Lepaskan:'<path d="M8 12h8M9 8H7a4 4 0 000 8h2M15 8h2a4 4 0 010 8h-2"/>',Sembuhkan:'<path d="M12 5v14M5 12h14"/>','Buka gerbang':'<path d="M5 21V5h14v16M12 5v16"/>','Jatuhkan palet':'<path d="M4 9h16v6H4zM8 9v6M16 9v6M12 18v3"/>'};
const ikonAksi=l=>`<svg viewBox="0 0 24 24">${IKONA[l]||(l.startsWith('Lompat')?IKONA.Lompat:l==='Gantung'?GANTUNG.slice(GANTUNG.indexOf('<path'),-6):l.startsWith('Bebaskan')?IKONA.Lepaskan:l==='Pecahkan'?IKONA.Pukul:'<circle cx="12" cy="12" r="6"/>')}</svg>`;
function buatHud(){aksiL='';
 const s=M.saya;
 $('#hudm').innerHTML=`<div id="tim"></div><div id="gen"><b></b> generator</div><div id="jam"></div>
 <div id="perk">${s.perk.map(p=>`<span title="${PERK[p][1]}">${PERK[p][1].split(' ').map(w=>w[0]).join('').slice(0,3)}</span>`).join('')}</div>
 <div id="hidup"></div><div id="progres" hidden><i></i><span></span></div><div id="skill" hidden><i></i></div>
 <button id="aksi" aria-label="Aksi"></button><button id="item" aria-label="Item" ${s.item?'':'hidden'}></button><div id="silang" hidden></div><div id="silau"></div>
 <button id="jongkok" aria-label="Jongkok"><svg viewBox="0 0 24 24"><circle cx="14" cy="8" r="2"/><path d="M12 11l-5 3 5 2v4h3M13 12l3 2 3-1M5 20h5"/></svg></button>
 <button id="keluarM">Keluar</button>${s.killer?KILLER[s.kj].s.map((x,i)=>`<button class="skl" id="s${i+1}"><svg viewBox="0 0 24 24">${IKONS[x[0]]}</svg><small></small></button>`).join(''):''}`;
 document.body.classList.toggle('kl',!!s.killer);
 for(const no of [1,2]){const b=$('#s'+no);if(b)b.onpointerdown=e=>{e.preventDefault();no===1?tekanan1++:tekanan2++}}
 $('#aksi').onpointerdown=e=>{e.preventDefault();tekanan++;tahan=true;try{e.target.setPointerCapture(e.pointerId)}catch(_){}};
 $('#aksi').onpointerup=$('#aksi').onpointercancel=$('#aksi').onlostpointercapture=()=>tahan=false;
 $('#skill').onpointerdown=e=>{e.preventDefault();tekanan++};
 $('#jongkok').onpointerdown=e=>{e.preventDefault();jongkok=!jongkok;$('#jongkok').classList.toggle('on',jongkok)};
 $('#item').onpointerdown=e=>{e.preventDefault();tekanan3++};
 $('#keluarM').onclick=()=>{if($('#keluarM').textContent==='Yakin?'){akhiri();keluarRuang()}else $('#keluarM').textContent='Yakin?'};
}
addEventListener('keydown',e=>{if(!M||e.repeat)return;if(e.code==='KeyQ')tekanan1++;if(e.code==='KeyE')tekanan2++;if(e.code==='KeyF')tekanan3++;if(e.code==='Space'){e.preventDefault();tekanan++;tahan=true}if(e.code==='KeyC'){jongkok=!jongkok;$('#jongkok')?.classList.toggle('on',jongkok)}});
addEventListener('keyup',e=>{if(e.code==='Space')tahan=false});
const teks=(s,t)=>{const e=$(s);if(e&&e.textContent!==t)e.textContent=t};
let aksiL='';
function hud(){
 const s=M.saya,W=M.W;
 const tim=SUV().map(kartu).join('');
 if(tim!==M.timLama)$('#tim').innerHTML=M.timLama=tim;
 if(s.killer)KILLER[s.kj].s.forEach(([n],i)=>{const b=$('#s'+(i+1));if(!b)return;const cd=i?s.cd2:s.cd1,aktif=i?s.rage:s.kj===0?s.hilang:s.kj===1?s.frenzy:s.buru;
  b.classList.toggle('on',aktif>0);b.classList.toggle('mati',!bisaSkill(s,i+1)&&!(aktif>0));
  b.lastChild.textContent=aktif>0?(s.kj===1?`${Math.ceil(aktif)}s ×${s.token}`:s.kj===2?`Berburu ${Math.ceil(aktif)}s`:`${Math.ceil(aktif)}s`):cd>0?Math.ceil(cd)+'s':n});
 teks('#gen b',String(Math.max(0,5-W.gen.filter(g=>g.jadi).length)));
 teks('#jam',`${M.waktu/60|0}:${String(M.waktu%60|0).padStart(2,'0')}`);
 teks('#hidup',s.killer?(s.lelah>0?'Kelelahan...':KILLER[s.kj].n):s.st==='dirantai'?`Digantung (${s.rantai}/3). Tunggu teman atau coba lepas. ${Math.ceil(s.rt)} dtk`:s.st==='sekarat'?'Sekarat. Merangkak ke teman.':s.st==='dibawa'?'Digendong! Goyangkan joystick kiri-kanan!':[s.sehat===1?'Terluka':'',s.winded>0&&s.winded<900?`Ngos-ngosan ${Math.ceil(s.winded)}`:'',s.kebal>0?'Kebal':'',s.anti>0?`Tidak bisa disembuhkan ${Math.ceil(s.anti)}`:''].filter(Boolean).join(' · '));
 const c=hidup(s)||s.killer?(s.kerja?{l:'Berhenti'}:cari(s)):null, l=s.skill?'Tekan!':c?c.l:'—';
 if(l!==aksiL){aksiL=l;$('#aksi').innerHTML=ikonAksi(l)+`<small>${l}</small>`}
 $('#aksi').hidden=(!c||c.j==='ronta')&&!s.skill;
 if(s.item){const b=$('#item'),it=s.item,n=it==='pistol'?`${s.isi|0}`:it==='senter'?`${Math.ceil(s.isi)}s`:it==='perban'?`${(Math.round(s.isi*10)/10).toString().replace('.',',')}x`:it==='bayangan'||it==='portal'||it==='adrenalin'||it==='monyet'?`${s.isi}x`:'';
  const isi=`<b>${it==='monyet'&&monyetUntuk(s)?'Bantu':ITEM[it][3]}</b><small>${s.icd>1.6?Math.ceil(s.icd)+'s':n}</small>`;if(b.dataset.isi!==isi)b.innerHTML=b.dataset.isi=isi;
  b.classList.toggle('on',s.on>0||s.tangkis>0||s.segel>0);b.classList.toggle('mati',!bisaItem(s)&&!(s.on>0)&&s.kerja?.j!=='perban');
  $('#silang').hidden=!(hidup(s)&&(it==='pistol'||it==='senter'&&s.on))}
 /* bar proses */
 let p=null,n='';const k=s.kerja;
 if(k){if(k.j==='gen')p=k.o.p,n='Generator';if(k.j==='gerbang')p=k.o.p,n='Gerbang';if(k.j==='sembuh')p=k.o.sembuh,n='Menyembuhkan';if(k.j==='perban')p=s.sembuh,n='Membalut';if(k.j==='lepas')p=(k.t||0)/2,n='Menurunkan teman';if(k.j==='pecah')p=(k.t||0)/2,n='Memecah';if(k.j==='bangkit')p=s.sembuh,n='Bangkit'}
 else if(s.st==='dibawa')p=s.prog,n='◀ Wiggle ▶';else if(s.st!=='bebas'&&s.st!=='sekarat'){}else{const o=M.a.find(a=>a.kerja?.j==='sembuh'&&a.kerja.o===s);if(o)p=s.sembuh,n='Disembuhkan'}
 const P=$('#progres');P.hidden=p===null;if(p!==null){P.firstChild.style.width=clamp(p,0,1)*100+'%';P.lastChild.textContent=n}
 const sk=$('#skill');sk.hidden=!s.skill;
 if(s.skill){const m=s.skill.m*360;sk.style.background=`conic-gradient(#0000 ${m}deg,#fff ${m}deg ${m+18}deg,#c9a227 ${m+18}deg ${m+65}deg,#0000 0)`;sk.firstChild.style.transform=`rotate(${s.skill.t/s.skill.lama*360}deg)`}
 /* penonton setelah mati atau kabur */
 if(!s.killer&&!hidup(s)&&!M.tonton){M.tonton=true;
  const tonton=()=>{clearInterval(M?.hitungKeluar);tutup();nonton=0;$('#nonton').hidden=false};
  if(s.st==='kabur'){ /* adegan kabur dulu, baru menonton atau melihat hasil */
   const lain=SUV().filter(a=>a!==s).sort((x,y)=>(y.st==='kabur')-(x.st==='kabur')),k=killer(),m=M;tutup();
   Sinema.mulai(M.no===DALAM?'gedung':'hutan',{aku:s.av,teman:lain[0]?.av||acakAv(1),supir:lain[1]?.av||acakAv(2),killer:k.av,kj:k.kj},()=>{if(M===m&&!M.selesai){tonton();pesan('Kamu berhasil kabur! Sekarang menonton.')}});
  }else if(s.st==='mati'&&!M.selesai&&!(M.host===ID&&M.a.some(a=>a.remote))){ /* gugur: lihat Killer menang, lalu kembali ke lobby */
   adeganKiller(()=>{if(M.selesai)return;
   let sisa=8;const info=el('p','');const [coin,scrup,xp]=beriHadiah(false);
   const tulis=()=>info.textContent=`Kamu digantung 3 kali. Dapat ${coin} Coin, ${scrup} Scrup, ${xp} XP. Kembali ke lobby dalam ${sisa} detik.`;tulis();
   buka('peran','Kamu gugur',[info,tombol('Kembali ke lobby',()=>{akhiri();tutup()}),tombol('Tonton dulu',tonton)]);
   const m=M;M.hitungKeluar=setInterval(()=>{if(M!==m)return clearInterval(m.hitungKeluar);if(--sisa<=0){clearInterval(m.hitungKeluar);akhiri();tutup()}else tulis()},1000);
   });
  }else{tonton();pesan(s.st==='kabur'?'Kamu berhasil kabur! Sekarang menonton.':'Kamu gugur. Sekarang menonton.')}}
}
function beriHadiah(menang){
 if(M.hadiah)return M.hadiah;
 const jadi=M.W.gen.filter(g=>g.jadi).length;
 const coin=60+(menang?140:0)+jadi*15, scrup=10+jadi*4, emblem=menang?1:0, xp=40+(menang?40:0)+jadi*5;
 S.coin+=coin;S.scrup+=scrup;S.emblem+=emblem;S.xp+=xp;while(S.xp>=100){S.xp-=100;S.level++}simpan();
 return M.hadiah=[coin,scrup,xp,emblem];
}
function adeganKiller(selesai){
 const k=killer(),m=M,korban=M.saya.killer?SUV().find(a=>a.st!=='kabur'):M.saya;M.adeganK=true;tutup();
 Sinema.mulai(['cutter','runner','silent'][k.kj],{killer:k.av,kj:k.kj,korban:(korban||SUV()[0])?.av||acakAv(1)},()=>{if(M===m)selesai()});
}
function selesaiLayar(){
 if(M.tampil)return;
 if(!M.adeganK&&SUV().filter(a=>a.st==='kabur').length<2&&(M.saya.killer||M.saya.st!=='kabur')){clearInterval(M.hitungKeluar);adeganKiller(selesaiLayar);return}
 M.tampil=1;clearInterval(M.hitungKeluar);
 const s=M.saya,lolos=SUV().filter(a=>a.st==='kabur').length,jadi=M.W.gen.filter(g=>g.jadi).length;
 const menang=s.killer?lolos<2:s.st==='kabur';
 const [coin,scrup,xp,emblem]=beriHadiah(menang);
 nonton=-1;$('#nonton').hidden=true;
 buka('peran',menang?'Kamu menang':'Kamu kalah',[el('p',`${lolos} Survivor kabur, ${4-lolos} tertangkap. Generator selesai: ${jadi}/5.`),
  el('p',`Dapat ${coin} Coin, ${scrup} Scrup${emblem?', 1 Emblem':''}, dan ${xp} XP. Level kamu ${S.level}.`),tombol('Kembali ke lobby',()=>{akhiri();tutup()})]);
}
function akhiri(){
 if(!M)return;Sinema.batal();clearInterval(M.hitungKeluar);M=null;Lagu.setel('lobby');document.body.classList.remove('kl');sudah=0;document.body.classList.remove('main');$('#hudm').innerHTML='';$('#merah').style.opacity=0;nonton=-1;$('#nonton').hidden=true;
 statis.length=0;DINDING.length=0;terangNow=TERANG_MALAM;bangunLobby();muatDunia(LAMPU_LOBBY,KABUT_LOBBY);aku.x=0;aku.z=9;yaw=0;pitch=.22;
}

/* ----- jaringan ----- */
const RINGKAS=['x','z','y','yaw','cepat','sehat','st','pose','rantai','rt','sembuh','prog','winded','stun','kebal','bawa','cd','siap','tebas','kaget','jp','vp','berun','lolos','hilang','rage','frenzy','token','buru','cd1','cd2','lelah','terjang','anti','coba','item','isi','icd','tangkis','on','segel','mk','lambat','kilat','silau','kam'];
let kirimAt=0;
function siarkan(dt){
 if((kirimAt-=dt)>0||!R?.siap||!M.a.some(a=>a.remote))return;kirimAt=.1;
 R.mq.pub(topik(),{t:'s',id:ID,w:+M.waktu.toFixed(1),dy:M.daya,se:M.selesai,
  a:M.a.map(a=>[...RINGKAS.map(k=>typeof a[k]==='number'?+a[k].toFixed(2):a[k]),Object.keys(a.aura),a.skill,a.vault?1:0,a.kerja?[a.kerja.j,M.W[a.kerja.j==='gen'?'gen':a.kerja.j==='gerbang'?'gerbang':'palet'].indexOf(a.kerja.o),a.kerja.o?.id||'',a.kerja.t||0]:0,a.tekan]),
  g:M.W.gen.map(g=>[+g.p.toFixed(3),g.jadi]),p:M.W.palet.map(p=>p.st),j:M.W.jendela.map(j=>j.blok>0?1:0),gt:M.W.gerbang.map(g=>[+g.p.toFixed(2),g.buka]),ev:M.acara,
  kl:M.klon.map(c=>[+c.x.toFixed(2),+c.y.toFixed(2),+c.z.toFixed(2),+c.yaw.toFixed(2),+c.fase.toFixed(1),c.av]),lb:M.lubang.map(l=>[l.x,l.y,l.z])});
}
function terima(m){
 if(!M)return;
 if(M.host===ID){ /* masukan dari pemain lain */
  if(m.t!=='in')return;const a=M.a.find(a=>a.id===m.id&&a.remote);if(!a||![m.x,m.z,m.mx,m.mz,m.n,m.yaw].every(Number.isFinite))return;
  const I=a.input;I.mx=clamp(m.mx,-1,1);I.mz=clamp(m.mz,-1,1);I.lari=!!m.l;I.jongkok=!!m.j;I.th=!!m.h;I.n=clamp(m.n,I.n,I.n+3);I.n1=clamp(m.a|0,I.n1,I.n1+3);I.n2=clamp(m.b|0,I.n2,I.n2+3);I.n3=clamp(m.c|0,I.n3,I.n3+3);if(Number.isFinite(m.k))I.kam=m.k;a.terakhir=Date.now();
  if((a.st==='bebas'||a.st==='sekarat')&&!a.vault&&!a.kerja&&a.stun<=0&&a.terjang<=0&&Math.hypot(m.x-a.x,m.z-a.z)<4){a.x=m.x;a.z=m.z;a.yaw=m.yaw;a.cepat=clamp(+m.v||0,0,9);a.fase+=.1*(3+a.cepat*1.7);padatkan(a)}
  return;
 }
 if(m.t!=='s'||m.id!==M.host||!Array.isArray(m.a)||m.a.length!==M.a.length)return;
 M.terakhir=Date.now();M.waktu=m.w;M.daya=!!m.dy;M.selesai=!!m.se;
 M.a.forEach((a,i)=>{const d=m.a[i],o={};RINGKAS.forEach((k,n)=>o[k]=d[n]);const n=RINGKAS.length;
  const sendiri=a.id===ID&&(o.st==='bebas'||o.st==='sekarat')&&!d[n+2]&&!d[n+3]&&o.stun<=0&&!(o.terjang>0)&&Math.hypot(o.x-a.x,o.z-a.z)<3;
  if(sendiri){delete o.x;delete o.z;delete o.yaw;delete o.cepat}
  if(a.id!==ID){a.tx=o.x;a.tz=o.z;delete o.x;delete o.z}
  if(a.id===ID&&o.kam!==undefined)delete o.kam;
  Object.assign(a,o);a.aura=Object.fromEntries(d[n].map(k=>[k,1]));a.skill=d[n+1];a.vault=d[n+2]?{}:null;
  const k=d[n+3];a.kerja=k?{j:k[0],o:k[0]==='sembuh'||k[0]==='lepas'?M.a.find(x=>x.id===k[2]):M.W[k[0]==='gen'?'gen':k[0]==='gerbang'?'gerbang':'palet'][k[1]],t:k[3]}:null;
  if(a.kerja&&!a.kerja.o&&a.kerja.j!=='bangkit')a.kerja=null});
 m.g.forEach(([p,j],i)=>Object.assign(M.W.gen[i]||{},{p,jadi:j}));m.p.forEach((s,i)=>M.W.palet[i]&&(M.W.palet[i].st=s));m.j.forEach((b,i)=>M.W.jendela[i]&&(M.W.jendela[i].blok=b?1:0));
 m.gt.forEach(([p,b],i)=>{const g=M.W.gerbang[i];if(!g)return;g.p=p;g.buka=b;if(b&&!g.terbuka)bukaGerbang(g)});
 if(Array.isArray(m.kl))M.klon=m.kl.map(([x,y,z,yaw,fase,av])=>({x,y,z,yaw,fase,av:bersihAv(av),cepat:4.3}));
 if(Array.isArray(m.lb))M.lubang=m.lb.map(([x,y,z])=>({x,y,z}));
 for(const e of m.ev||[])if(BUNYI[e.n])bunyikan(e);
}

/* ----- tiap bingkai ----- */
function putar(dt,mx,mz){
 if(M.saya.st==='dibawa'){const gx=mx*Math.cos(yaw)-mz*Math.sin(yaw), arah=gx>.45?1:gx<-.45?-1:0;if(arah&&arah!==M.goyang){M.goyang=arah;tekanan++}}
 const s=M.saya, I=s.input, lari=masuk.lari||!!KB.ShiftLeft;
 const host=M.host===ID;
 I.mx=mx;I.mz=mz;I.lari=lari;I.jongkok=jongkok||!!KB.ControlLeft;I.n=tekanan;I.n1=tekanan1;I.n2=tekanan2;I.n3=tekanan3;I.kam=yaw+Math.PI;I.th=tahan;
 if(s.killer&&!host&&s.stun<=0&&!s.vault)s.yaw=I.kam;
 if(host){
  for(const a of M.a)if(a.remote&&Date.now()-a.terakhir>6000){a.remote=false;a.bot=true;a.nama+=' (bot)'}
  if(!M.selesai&&performance.now()>M.tahan){const n=Math.ceil(dt/.034);for(let i=0;i<n;i++)if(!M.selesai)langkah(dt/n)}
  siarkan(dt);
 }else{
  /* pemain tamu: gerakkan diri sendiri dulu supaya terasa cepat */
  const m=Math.min(1,Math.hypot(mx,mz));
  if((s.st==='bebas'||s.st==='sekarat')&&!s.vault&&!s.kerja&&s.stun<=0&&!(s.terjang>0)){const v=s.killer?lajuKiller(s):s.st==='sekarat'?.7:I.jongkok?1.4:lari?4.3:2.5;if(m>.15){langkahkan(s,mx*v,mz*v,dt)}else s.cepat=0;s.y=tinggi(M.W,s.x,s.z)}
  for(const a of M.a)if(a!==s&&a.tx!==undefined){const f=Math.min(1,dt*10);a.x+=(a.tx-a.x)*f;a.z+=(a.tz-a.z)*f;a.fase+=dt*(3+a.cepat*1.7)}
  if((kirimAt-=dt)<0&&R?.siap){kirimAt=.08;R.mq.pub(topik(),{t:'in',id:ID,x:+s.x.toFixed(2),z:+s.z.toFixed(2),yaw:+s.yaw.toFixed(2),v:+s.cepat.toFixed(1),mx:+mx.toFixed(2),mz:+mz.toFixed(2),l:lari,j:I.jongkok,n:tekanan,a:tekanan1,b:tekanan2,c:tekanan3,h:tahan,k:+I.kam.toFixed(2)})}
  if(Date.now()-M.terakhir>7000&&!M.selesai){akhiri();pesan('Host keluar. Pertandingan dibatalkan.');return}
 }
 detak(dt);hud();if(M.selesai&&!Sinema.aktif())selesaiLayar();
}

/* Survivor yang digendong digambar di bahu kanan; kalau kamu Killer-nya, digeser lebih jauh supaya pandangan lega */
function tampak(a){
 if(a.st!=='dibawa')return a;const k=killer();if(!k)return a;
 const aku=POV&&k===M.saya, kanan=aku?1:.45, maju=aku?1.25:0, fx=Math.sin(k.yaw), fz=Math.cos(k.yaw);
 return {...a,x:k.x-fz*kanan+fx*maju,z:k.z+fx*kanan+fz*maju,y:k.y+(aku?.9:1.2),yaw:k.yaw};
}
/* ----- yang digambar selain dunia ----- */
function dinamis(t){
 const W=M.W,I=IDENT;
 for(const p of W.palet){if(p.st===2)continue;const c=hex('#8a5a22'),x=p.x,z=p.z;
  if(p.st===0){const o=p.sx?[x-1.05,z]:[x,z-1.05];kotak(I,o[0],1,o[1],p.sx?.22:.8,2,p.sx?.8:.22,c)}
  else{kotak(I,x,.45,z,p.sx?2:.3,.2,p.sx?.3:2,c);kotak(I,x,.8,z,p.sx?2:.2,.18,p.sx?.2:2,c)}}
 for(const j of W.jendela)if(j.blok)kotak(I,j.x,1.4,j.z,j.sx?1.4:.3,1.1,j.sx?.3:1.4,nyala('#7a0a18'));
 for(const g of W.gen){const c=g.jadi?nyala('#ffe27a'):g.p>0?hex('#c9a227'):hex('#5a4a22');
  kotak(I,g.x,1.45,g.z,.14,.9,.14,hex('#22261a'));kotak(I,g.x,2,g.z,.34,.3,.34,c);
  if(g.p>0&&!g.jadi)kotak(I,g.x,1.02+Math.sin(t*30)*.02,g.z+.46,.5*g.p+.05,.08,.02,nyala('#8ee58a'))}
 for(const i of W.ks){const h=W.rantai[i];bentuk('bola',I,h.x,3.35+Math.sin(t*3+i)*.06,h.z-.25,.3,.3,.3,nyala('#ffb020'))}
 for(const g of W.gerbang){if(!g.buka)for(let i=-2;i<=2;i++)kotak(I,g.x+i*.6,1.7-g.p*.2,g.z-g.s*.15,.14,3.4,.14,hex('#2a2620'));
  kotak(I,g.x+2.3,1.3,g.z-g.s*.3,.3,.4,.3,M.daya?nyala(g.buka?'#8ee58a':'#ff5a3a'):hex('#3a2a22'))}
 for(const c of M.klon)orang({x:c.x,y:c.y,z:c.z,yaw:c.yaw,fase:c.fase,cepat:c.cepat,av:c.av,pose:'',killer:false},t);
 for(const l of M.lubang)for(let i=0;i<10;i++){const r=i/10*6.283+t*4;kotak(I,l.x+Math.sin(r)*1.1,l.y+.08,l.z+Math.cos(r)*1.1,.45,.08,.45,nyala('#b04dff'));kotak(I,l.x+Math.sin(-r)*.55,l.y+.05,l.z+Math.cos(-r)*.55,.35,.05,.35,nyala('#5a1a9a'))}
 for(const a of M.a){if(a.killer||!hidup(a))continue;const fx=Math.sin(a.kam),fz=Math.cos(a.kam),y=a.y||0;
  if(a.tangkis>0){kotak(I,a.x+fx*.6,y+1.25,a.z+fz*.6,.07,1.1,.07,nyala('#dfe8ff'));kotak(I,a.x+fx*.6,y+.7,a.z+fz*.6,.22,.09,.22,hex('#3a2416'))}
  if(a.item==='senter'&&a.on)for(let i=1;i<=9;i++)kotak(I,a.x+fx*i,tinggi(M.W,a.x+fx*i,a.z+fz*i)+.04,a.z+fz*i,.2+i*.09,.02,.2+i*.09,nyala('#fff2a8'));
  if(a.kilat>0){const u=1-a.kilat/.7,cx=a.x+fx*.7,cz=a.z+fz*.7;
   for(let i=0;i<18;i++){const r=i*2.4,d=u*(1.1+(i%4)*.35),s=.09*(1-u)+.02;bentuk('bola',I,cx+Math.sin(r)*d,y+1.35+Math.sin(i*1.7)*d*.8-u*u*.6,cz+Math.cos(r)*d,s,s,s,nyala(i%3?'#ffe27a':'#ffffff'))}
   const G=mul(geser(cx,y+1.35,cz),putarY(a.kam));
   for(let i=0;i<14;i++){const r=-1.3+i*.2+u*1.6,s=Math.sin(Math.PI*i/13)*.11*(1-u);bentuk('bola',G,Math.sin(r)*1.1,Math.cos(r)*.75,.1,s,s,s,nyala(i%2?'#cfe0ff':'#ffffff'))}
   if(u<.3)bentuk('bola',I,cx,y+1.35,cz,.7-u,.7-u,.7-u,nyala('#ffffff'))}
  if(a.segel>0)for(let i=0;i<6;i++){const r=i/6*6.283+t*7;kotak(I,a.x+Math.sin(r)*.7,y+.2+(1-a.segel)*1.4,a.z+Math.cos(r)*.7,.14,.14,.14,nyala('#8ad8ff'))}}
 if(M.saya.killer)for(const j of M.jejak)kotak(I,j.x,j.y+.03,j.z,.3,.02,.3,nyala('#8a0a18'));
 for(const a of M.a)if(a.st!=='kabur'&&a.st!=='mati'&&!(a.killer&&a.hilang>0&&!M.saya.killer)&&!(POV&&a===M.saya)){
  a.senter=a.item==='senter'&&a.on>0;a.pecah=a.killer&&a.kerja?.j==='pecah';
  orang(tampak(a),t)}
}
function aura(t){
 const s=M.tonton?null:M.saya;if(!s)return;
 const warna={k:nyala('#ff2d3d'),s:nyala('#f3f7ff'),g:nyala('#ffd23d'),o:nyala('#ffd23d')};
 for(const a of M.a){if(a===s||a.st==='mati'||a.st==='kabur'||a.killer&&a.hilang>0)continue;
  let lihat=!!s.aura[a.id]||s.killer&&s.frenzy>0&&jarak(a,s)<30;
  if(!s.killer&&(a.st==='dirantai'||a.st==='sekarat'))lihat=true;
  if(s.killer&&a.st==='dirantai')lihat=true;
  if(lihat)orang(tampak(a),t,a.killer?warna.k:warna.s)}
 if(!s.killer){
  if(punyaP(s,'mata'))for(const o of M.W.palet.filter(p=>p.st<2).concat(M.W.jendela))if(jarak(s,o)<t3(s,25,29,33))kotak(IDENT,o.x,1,o.z,o.sx?1.5:.12,.12,o.sx?.12:1.5,warna.o);
  if(punyaP(s,'rencana'))for(const g of M.W.gen.filter(g=>!g.jadi).sort((x,y)=>jarak(s,x)-jarak(s,y)).slice(0,3))kotak(IDENT,g.x,2.6,g.z,.3,.3,.3,warna.g);
  if(punyaP(s,'kutuk'))for(const h of M.W.rantai)kotak(IDENT,h.x,3.4,h.z,.25,.25,.25,warna.s);
 }else for(const g of M.W.gen.filter(g=>!g.jadi))kotak(IDENT,g.x,2.6,g.z,.25,.25,.25,warna.g);
}
return {PERK,MAPS,KILLER,ITEM,desis,mulai(d){mulaiBaru(d);for(const p of M.a){const x=d.d.find(q=>q.id===p.id);p.remote=d.host===ID&&!p.bot&&p.id!==ID;p.terakhir=Date.now()}},
 terima,putar,dinamis,aura,akhiri,aktif:()=>!!M,get m(){return M},daftar:()=>M.a.filter(a=>a.st!=='mati'&&a.st!=='kabur'&&!a.killer&&a!==M.saya),saya:()=>M.saya};
})();
