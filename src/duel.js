
/* ---------- Black Ninja: Duel Bayangan (game rahasia) ----------
   Semua karakter, gerakan, latar, dan tampilan digambar sendiri dengan kode. */
const Duel=(()=>{
const LAGU={title:'__DTITLE__',map:'__DMAP__',battle:'__DBATTLE__'};
const RAD=Math.PI/180, W=800, H=380, LANTAI=318;
const clampN=(v,a,b)=>v<a?a:v>b?b:v;
let el=null,cv=null,c=null,ui=null,lagu=null,laguNama='',layar='',raf=0,waktu=0,F=null,demo=null,save_=null,slot=0,jedaDuel=false;

/* ----- simpanan ----- */
const KUNCI='duel-save';
const bacaSimpan=()=>{try{const s=JSON.parse(localStorage.getItem(KUNCI));return Array.isArray(s)?s:[null,null,null]}catch(e){return [null,null,null]}};
const tulisSimpan=()=>{const s=bacaSimpan();save_.waktu=Date.now();s[slot]=save_;try{localStorage.setItem(KUNCI,JSON.stringify(s))}catch(e){}};

/* ----- musuh: nama, senjata, warna mata, hiasan kepala, kekuatan ----- */
const MUSUH=[
 ['Kuro Si Batu','tangan','#ffb04a','botak'],['Bima Tongkat','tongkat','#8be04a','ikat'],['Nara Angin','tangan','#4ad6ff','kuncir'],
 ['Gagak Merah','pedang','#ff5a5a','tudung'],['Sura Rantai','tongkat','#c58bff','topeng'],['Ratri','belati','#ff7ad1','kuncir'],
 ['Banteng Besi','tangan','#ff8a3d','tanduk'],['Wira Kabut','pedang','#9fe8ff','caping'],['Maya Bulan','belati','#fff07a','tudung'],
 ['Jagal Rawa','tongkat','#6bffb0','topeng'],['Si Taring','cakar','#ff5a5a','tanduk'],['Langit Hitam','pedang','#7a9cff','ikat'],
 ['Nyai Sembilu','belati','#ff4fa0','mahkota'],['Panglima Karang','tongkat','#4affd6','helm'],['Bayu Sang Guru','pedang','#ffd23d','caping'],
 ['Raja Gerhana','pedang','#ff2d55','mahkota']];
const BOSS=15;
const JANGKAU={tangan:0,belati:14,cakar:18,pedang:36,tongkat:46};

/* ----- pose: sudut dalam derajat. 0 = ke bawah, 90 = ke depan, 180 = ke atas.
   [badan, kepala, lenganDepan atas,bawah, lenganBelakang atas,bawah, kakiDepan paha,betis, kakiBelakang paha,betis] */
const P={
 siap:[9,0, 38,118, 14,128, 30,-6, -28,-14],
 blok:[-6,6, 62,168, 48,162, 24,-12, -30,-18],
 jongkok:[22,0, 46,122, 20,130, 82,-22, 12,-84],
 blokBawah:[14,4, 70,158, 56,150, 82,-22, 12,-84],
 lompat:[8,0, 62,128, 24,116, 74,-36, -6,-86],
 kena:[-24,-18, -18,34, -44,8, 24,-8, -34,-26],
 menang:[-4,-6, 156,172, 22,64, 16,0, -16,-4],
 angkat:[-6,0, -30,40, -55,10, 40,-10, -34,-22],
 tarik:[-8,0, -16,112, 30,132, 26,-10, -28,-16],
 pukul:[17,0, 93,92, 8,142, 38,-4, -34,-12],
 tarik2:[0,0, 46,122, -42,102, 28,-8, -28,-14],
 pukul2:[26,4, 22,140, 98,96, 44,0, -40,-18],
 tarik3:[30,8, 6,54, 18,130, 56,-18, -20,-52],
 pukul3:[-12,-6, 128,178, -20,110, 22,0, -24,-6],
 angkatKaki:[-6,0, 34,112, -12,120, 80,-30, -10,-6],
 tendang:[-20,0, 36,108, -48,30, 96,96, -8,-2],
 putar:[18,0, -30,60, 80,110, -20,-70, 22,-10],
 tendang2:[-38,-6, 20,100, -70,10, 134,138, -12,-4],
 sapu:[36,6, 74,60, -20,40, 86,86, 24,-92],
 udaraPukul:[20,0, 100,100, 10,130, 70,-40, -10,-80],
 udaraTendang:[-12,0, 40,120, -30,60, 88,90, 10,-92],
 lemparSiap:[-14,0, 60,130, -96,-30, 28,-8, -30,-16],
 lempar:[22,0, 20,120, 100,96, 42,-4, -36,-14],
 bangun:[46,10, 60,40, 30,20, 90,-40, 0,-96],
};
/* jurus: urutan [detik, pose], jendela kena [mulai,selesai], kerusakan, jangkauan, tinggi serangan */
const J={
 p1:{k:[[.07,'tarik'],[.07,'pukul'],[.09,'pukul'],[.12,'siap']],kena:[.11,.2],dmg:7,jarak:62,tinggi:'tengah',lanjut:'p2',senjata:1},
 p2:{k:[[.08,'tarik2'],[.08,'pukul2'],[.09,'pukul2'],[.13,'siap']],kena:[.13,.23],dmg:9,jarak:66,tinggi:'tengah',lanjut:'p3',senjata:1},
 p3:{k:[[.11,'tarik3'],[.09,'pukul3'],[.12,'pukul3'],[.18,'siap']],kena:[.16,.28],dmg:13,jarak:58,tinggi:'atas',jatuh:1,senjata:1,maju:26},
 k1:{k:[[.11,'angkatKaki'],[.09,'tendang'],[.11,'tendang'],[.17,'siap']],kena:[.17,.29],dmg:11,jarak:76,tinggi:'tengah',lanjut:'k2'},
 k2:{k:[[.12,'putar'],[.11,'tendang2'],[.13,'tendang2'],[.2,'siap']],kena:[.19,.33],dmg:16,jarak:80,tinggi:'atas',jatuh:1,maju:30},
 sapu:{k:[[.12,'jongkok'],[.11,'sapu'],[.13,'sapu'],[.2,'jongkok']],kena:[.19,.33],dmg:10,jarak:80,tinggi:'bawah',jatuh:1},
 udaraP:{k:[[.08,'lompat'],[.25,'udaraPukul']],kena:[.08,.3],dmg:10,jarak:60,tinggi:'tengah',senjata:1},
 udaraK:{k:[[.08,'lompat'],[.3,'udaraTendang']],kena:[.08,.36],dmg:13,jarak:74,tinggi:'tengah'},
 lempar:{k:[[.15,'lemparSiap'],[.08,'lempar'],[.2,'lempar'],[.1,'siap']],lempar:.2,dmg:8},
 amuk:{k:[[.14,'angkatKaki'],[.08,'tendang'],[.08,'putar'],[.08,'tendang2'],[.08,'putar'],[.09,'tendang'],[.1,'tarik3'],[.1,'pukul3'],[.25,'siap']],
  kena:[.2,.3],kena2:[.38,.48],kena3:[.7,.82],dmg:12,jarak:86,tinggi:'tengah',maju:110,jatuh:1},
};

/* ----- petarung ----- */
function petarung(x,arah,o={}){
 return {x,y:0,vy:0,vx:0,arah,pose:[...P.siap],nama:o.nama||'',senjata:o.senjata||'tangan',mata:o.mata||'#8fe8ff',hias:o.hias||'ikat',
  besar:o.besar||1,hp:o.hp||100,max:o.hp||100,kuat:o.kuat||1,energi:0,aksi:null,t:0,sudah:{},kena:0,jatuh:0,blok:false,jongkok:false,jalan:0,fase:0,jedaLempar:0,ai:o.ai||null,menang:0};
}
const udara=f=>f.y>0||f.vy>0;
const bisa=f=>!f.aksi&&f.kena<=0&&f.jatuh<=0&&f.hp>0;
function jurus(f,n){f.aksi=n;f.t=0;f.sudah={};f.blok=false;bunyiAyun(n)}
function serang(f,jenis,bawah){
 if(f.hp<=0||f.kena>0||f.jatuh>0)return;
 if(f.aksi){const a=J[f.aksi];/* sambungan kombo ditekan saat jurus sebelumnya hampir selesai */
  if(a.lanjut&&a.lanjut[0]===jenis&&f.t>a.kena[0]&&f.t<durasi(a))f.antre=a.lanjut;return}
 if(jenis==='p')jurus(f,udara(f)?'udaraP':'p1');
 else if(jenis==='k')jurus(f,udara(f)?'udaraK':bawah?'sapu':'k1');
 else if(jenis==='s'&&f.jedaLempar<=0&&!udara(f)){f.jedaLempar=4;jurus(f,'lempar')}
 else if(jenis==='x'&&f.energi>=100&&!udara(f)){f.energi=0;jurus(f,'amuk')}
}
const durasi=a=>a.k.reduce((s,k)=>s+k[0],0);
/* perintah: {x:-1..1 ke kanan layar, atas, bawah} */
function gerak(f,cmd,lawan,dt){
 f.jedaLempar=Math.max(0,f.jedaLempar-dt);
 if(f.kena>0)f.kena-=dt;
 if(f.jatuh>0){f.jatuh-=dt;if(f.jatuh<=0&&f.hp>0)f.kena=0}
 if(f.y>0||f.vy!==0){f.y+=f.vy*dt;f.vy-=1500*dt;f.x+=f.vx*dt;if(f.y<=0){f.y=0;f.vy=0;f.vx=0;if(f.aksi&&f.aksi.startsWith('udara'))f.aksi=null}}
 const bebas=bisa(f)&&!udara(f);
 if(bebas){
  f.arah=lawan.x>=f.x?1:-1;
  const maju=cmd.x*f.arah;
  f.jongkok=!!cmd.bawah;
  f.blok=maju<-.3;
  if(cmd.atas){f.vy=560;f.y=.1;f.vx=cmd.x*190;f.jongkok=false}
  else if(!f.jongkok&&Math.abs(cmd.x)>.3){const v=maju>0?170:118;f.x+=Math.sign(cmd.x)*v*dt;f.jalan+=dt*(maju>0?9:-8);f.fase=1}
  else f.fase=0;
 }else if(!udara(f))f.fase=0;
 if(f.aksi){
  const a=J[f.aksi];f.t+=dt;
  if(a.maju&&f.t<durasi(a)*.6&&Math.abs(lawan.x-f.x)>54*f.besar)f.x+=f.arah*a.maju/(durasi(a)*.6)*dt;
  if(a.lempar&&f.t>=a.lempar&&!f.sudah.l){f.sudah.l=1;F?.peluru.push({x:f.x+f.arah*40,y:104*f.besar,v:f.arah*520,dari:f,dmg:a.dmg*f.kuat,putar:0})}
  if(f.t>=durasi(a)){const n=f.antre;f.aksi=null;f.antre=null;if(n&&f.hp>0)jurus(f,n)}
 }
 f.x=clampN(f.x,46,W-46);
}
/* pose sasaran saat ini, lalu dikejar halus oleh pose yang digambar */
function sasaran(f){
 if(f.aksi){let t=f.t;const a=J[f.aksi];for(const [d,n] of a.k){if(t<=d)return {p:P[n],laju:34};t-=d}return {p:P.siap,laju:20}}
 if(f.hp<=0)return {p:P.kena,laju:12};
 if(f.jatuh>0)return {p:f.jatuh<.35?P.bangun:P.kena,laju:14};
 if(f.kena>0)return {p:P.kena,laju:28};
 if(f.menang)return {p:P.menang,laju:7};
 if(udara(f))return {p:P.lompat,laju:18};
 if(f.blok)return {p:f.jongkok?P.blokBawah:P.blok,laju:22};
 if(f.jongkok)return {p:P.jongkok,laju:20};
 const p=[...P.siap], n=Math.sin(waktu*3+(f.ai?2:0));
 if(f.fase){const s=Math.sin(f.jalan), k=Math.cos(f.jalan);
  p[6]=6+34*s;p[7]=p[6]-30-24*Math.max(0,k);p[8]=6-34*s;p[9]=p[8]-30-24*Math.max(0,-k);p[2]+=8*s;p[4]-=8*s;p[0]+=3}
 else{p[0]+=n*2.2;p[2]+=n*4;p[3]+=n*5;p[4]+=n*3;p[6]+=n*2;p[8]-=n*2}
 return {p,laju:16};
}
function haluskan(f,dt){const s=sasaran(f),k=1-Math.exp(-s.laju*dt);for(let i=0;i<10;i++)f.pose[i]+=(s.p[i]-f.pose[i])*k}

/* ----- gambar petarung siluet ----- */
function rangka(f){
 const p=f.pose, s=f.besar, A=f.arah;
 const ujung=(o,a,l)=>[o[0]+Math.sin(a*RAD)*l*s*A, o[1]+Math.cos(a*RAD)*l*s];
 const paha=36, betis=36;
 const rendah=Math.max(paha*Math.cos(p[6]*RAD)+betis*Math.cos(p[7]*RAD), paha*Math.cos(p[8]*RAD)+betis*Math.cos(p[9]*RAD), 14)*s;
 const h=[0,-rendah];
 const leher=[h[0]+Math.sin(p[0]*RAD)*48*s*A, h[1]-Math.cos(p[0]*RAD)*48*s];
 const bahu=[leher[0]-Math.sin(p[0]*RAD)*6*s*A, leher[1]+6*s];
 const kepala=[leher[0]+Math.sin((p[0]+p[1])*RAD)*15*s*A, leher[1]-Math.cos((p[0]+p[1])*RAD)*15*s];
 const l1=ujung(bahu,p[2],27), t1=ujung(l1,p[3],26), l2=ujung(bahu,p[4],27), t2=ujung(l2,p[5],26);
 const d1=ujung(h,p[6],paha), k1=ujung(d1,p[7],betis), d2=ujung(h,p[8],paha), k2=ujung(d2,p[9],betis);
 return {h,leher,bahu,kepala,l1,t1,l2,t2,d1,k1,d2,k2};
}
function tungkai(g,a,b,wa,wb){ /* kapsul meruncing dari a ke b */
 const an=Math.atan2(b[1]-a[1],b[0]-a[0]), n=Math.PI/2;
 g.beginPath();g.arc(a[0],a[1],wa,an+n,an-n);g.arc(b[0],b[1],wb,an-n,an+n);g.closePath();g.fill();
}
function badanSiluet(g,f,R,tebal){
 const s=f.besar, A=f.arah, t=tebal;
 const lengan=(l,u)=>{tungkai(g,R.bahu,l,6.4*s+t,4.6*s+t);tungkai(g,l,u,4.8*s+t,3.2*s+t);g.beginPath();g.arc(u[0],u[1],4.6*s+t,0,7);g.fill()};
 const kaki=(d,k)=>{tungkai(g,R.h,d,9*s+t,6*s+t);tungkai(g,d,k,6.4*s+t,3.6*s+t);tungkai(g,k,[k[0]+11*s*A,k[1]-1],3.8*s+t,2.6*s+t)};
 kaki(R.d2,R.k2);lengan(R.l2,R.t2);
 /* torso: dada lebar, pinggang ramping */
 tungkai(g,R.h,R.bahu,8.4*s+t,11.5*s+t);tungkai(g,R.bahu,R.leher,8*s+t,4.5*s+t);
 g.beginPath();g.arc(R.kepala[0],R.kepala[1],10.5*s+t,0,7);g.fill();
 kaki(R.d1,R.k1);lengan(R.l1,R.t1);
}
function hiasan(g,f,R){
 const s=f.besar, A=f.arah, [x,y]=R.kepala, P2=(a,b)=>[x+a*s*A,y+b*s], poli=pts=>{g.beginPath();pts.forEach((p,i)=>g[i?'lineTo':'moveTo'](...P2(...p)));g.closePath();g.fill()};
 const h=f.hias, goyang=Math.sin(waktu*7+f.x*.05)*4;
 if(h==='ikat'){poli([[-8,-6],[-36,-10+goyang],[-30,-2+goyang],[-9,-1]]);poli([[-9,-2],[-30,6-goyang],[-9,2]])}
 if(h==='kuncir')poli([[-4,-9],[-20,-16],[-30,2+goyang],[-20,-6],[-9,1]]);
 if(h==='caping')poli([[-25,-4],[0,-19],[25,-4]]);
 if(h==='tudung')poli([[9,-9],[0,-16],[-13,-7],[-15,14],[-5,9]]);
 if(h==='tanduk'){poli([[4,-9],[15,-22],[10,-6]]);poli([[-4,-9],[-15,-22],[-10,-6]])}
 if(h==='mahkota')poli([[-11,-7],[-13,-23],[-5,-13],[0,-27],[5,-13],[13,-23],[11,-7]]);
 if(h==='helm'){g.beginPath();g.arc(x,y-2*s,13*s,Math.PI,0);g.fill();poli([[-3,-13],[-22,-26],[4,-16]])}
 if(h==='topeng')poli([[-12,-4],[12,-4],[6,13],[-6,13]]);
}
function senjataGambar(g,f,R){
 const s=f.besar, pegang=(siku,tangan)=>{
  const an=Math.atan2(tangan[1]-siku[1],tangan[0]-siku[0]);g.save();g.translate(...tangan);g.rotate(an-(f.senjata==='cakar'?0:.5*f.arah));g.scale(s,s);
  g.beginPath();
  if(f.senjata==='pedang'){g.rect(-8,-2,12,4);g.rect(3,-6,3,12);g.moveTo(6,-2.6);g.lineTo(48,-1.6);g.lineTo(56,0);g.lineTo(48,2.6);g.lineTo(6,2.6)}
  if(f.senjata==='belati'){g.rect(-6,-2,9,4);g.moveTo(3,-3);g.lineTo(24,0);g.lineTo(3,3)}
  if(f.senjata==='tongkat'){g.rect(-30,-2.6,88,5.2);g.rect(52,-4.5,8,9);g.rect(-32,-4.5,8,9)}
  if(f.senjata==='cakar')for(const o of [-5,0,5]){g.moveTo(2,o-1.4);g.lineTo(27,o+2);g.lineTo(2,o+1.4)}
  g.fill();g.restore();
 };
 if(f.senjata==='tangan')return;
 if(f.senjata==='cakar'||f.senjata==='belati')pegang(R.l2,R.t2);
 pegang(R.l1,R.t1);
}
function gambar(g,f,opsi={}){
 const R=rangka(f);
 g.save();g.translate(f.x,(opsi.lantai??LANTAI)-f.y);
 /* roboh: seluruh badan berputar ke belakang */
 let rebah=0;
 if(f.hp<=0)rebah=clampN(f.roboh||0,0,1);else if(f.jatuh>0)rebah=clampN((f.jatuh-.3)*3.2,0,1)*clampN((1.05-f.jatuh)*6,0,1);
 if(rebah){g.translate(0,-10*rebah);g.rotate(-f.arah*rebah*1.45)}
 if(!opsi.tanpaRim){ /* tepi terang di sisi arah bulan */
  g.fillStyle=f.mata;g.globalAlpha=.55;g.save();g.translate(1.4*(f.x<W/2?1:-1),-1.6);badanSiluet(g,f,R,.2);hiasan(g,f,R);g.restore();g.globalAlpha=1}
 g.fillStyle='#07060b';badanSiluet(g,f,R,0);hiasan(g,f,R);
 g.fillStyle=f.senjata==='tangan'?'#07060b':'#15131d';senjataGambar(g,f,R);
 /* mata menyala */
 g.fillStyle=f.mata;g.beginPath();g.ellipse(R.kepala[0]+4.6*f.arah*f.besar,R.kepala[1]-1.5*f.besar,2.8*f.besar,1.3*f.besar,0,0,7);g.fill();
 if(f.energi>=100){g.globalAlpha=.4+.3*Math.sin(waktu*9);g.strokeStyle=f.mata;g.lineWidth=2;g.beginPath();g.ellipse(0,-70*f.besar,30*f.besar,76*f.besar,0,0,7);g.stroke();g.globalAlpha=1}
 g.restore();
 return R;
}

/* ----- latar (dilukis sekali ke kanvas terpisah) ----- */
const TEMA=[['#0b1030','#2a2f73','#8fa4ff'],['#04201f','#10584f','#8dffd9'],['#2a0b14','#8a2f2a','#ffc27a'],['#14061f','#4c1a6b','#e3a6ff'],['#180208','#6d0a1c','#ff8a9a']];
const latarCache={};
function latar(n){
 if(latarCache[n])return latarCache[n];
 const k=document.createElement('canvas');k.width=W;k.height=H;const g=k.getContext('2d'), [a,b,m]=TEMA[n];
 const gr=g.createLinearGradient(0,0,0,H);gr.addColorStop(0,a);gr.addColorStop(.75,b);gr.addColorStop(1,a);g.fillStyle=gr;g.fillRect(0,0,W,H);
 const bulan=g.createRadialGradient(400,150,20,400,150,230);bulan.addColorStop(0,m);bulan.addColorStop(.28,m+'99');bulan.addColorStop(1,m+'00');g.fillStyle=bulan;g.fillRect(0,0,W,H);
 g.fillStyle=m;g.beginPath();g.arc(400,150,62,0,7);g.fill();
 let r=n*97+13;const acak=()=>(r=(r*16807)%2147483647)/2147483647;
 for(let i=0;i<60;i++){g.globalAlpha=acak()*.7;g.fillStyle='#fff';g.fillRect(acak()*W,acak()*140,1.5,1.5)}
 g.globalAlpha=1;
 const bukit=(dasar,amp,warna)=>{g.fillStyle=warna;g.beginPath();g.moveTo(0,H);let y=dasar;for(let x=0;x<=W+40;x+=40){y=dasar-acak()*amp;g.lineTo(x,y)}g.lineTo(W,H);g.fill()};
 bukit(250,70,a+'a0');
 /* menara kristal Prismatia */
 g.fillStyle=a+'d8';
 for(let i=0;i<9;i++){const x=20+i*92+acak()*40, t=50+acak()*90, w=10+acak()*16;
  if(x>310&&x<490&&t>80)continue;g.beginPath();g.moveTo(x-w,290);g.lineTo(x-w*.55,290-t);g.lineTo(x,290-t-28);g.lineTo(x+w*.55,290-t);g.lineTo(x+w,290);g.fill()}
 bukit(296,30,'#0b0810');
 g.fillStyle='#07060b';g.fillRect(0,LANTAI+6,W,H-LANTAI);
 g.fillStyle=m+'30';g.fillRect(0,LANTAI+6,W,2);
 /* obor di kedua sisi */
 for(const x of [38,762]){g.fillStyle='#07060b';g.fillRect(x-4,226,8,100);g.fillRect(x-11,218,22,10);
  const o=g.createRadialGradient(x,208,2,x,208,42);o.addColorStop(0,'#ffd27a');o.addColorStop(1,'#ff7a2a00');g.fillStyle=o;g.fillRect(x-42,166,84,84)}
 return latarCache[n]=k;
}

/* ----- suara & lagu ----- */
function musik(n){
 if(laguNama!==n){lagu?.pause();lagu=LAGU[n]?new Audio(LAGU[n]):null;laguNama=n;if(lagu)lagu.loop=true}
 if(lagu){lagu.volume=S.bgm;if(!document.hidden)lagu.play().catch(()=>{})}
}
function desis(d,f,v){if(!AC)return;const n=AC.sampleRate*d|0,b=AC.createBuffer(1,n,AC.sampleRate),a=b.getChannelData(0);for(let i=0;i<n;i++)a[i]=(Math.random()*2-1)*Math.sin(Math.PI*i/n);
 const s=AC.createBufferSource(),fl=AC.createBiquadFilter(),g=AC.createGain();s.buffer=b;fl.type='bandpass';fl.frequency.value=f;g.gain.value=v*S.sfx;s.connect(fl);fl.connect(g);g.connect(AC.destination);s.start()}
const bunyiAyun=n=>desis(n==='amuk'?.5:.14,n[0]==='k'||n==='sapu'?600:1100,.35);
function bunyiKena(blok,tajam){if(blok){tone(320,.09,'square',.16*S.sfx,160);desis(.07,2600,.25);return}tone(130,.18,'sine',.6*S.sfx,45);desis(.11,tajam?3200:800,.6)}

/* ----- pertarungan ----- */
function statMusuh(i){
 const [nama,senjata,mata,hias]=MUSUH[i], t=i/BOSS;
 return {nama,senjata,mata,hias,besar:i===BOSS?1.22:i===6?1.1:1,hp:i===BOSS?230:80+i*7,kuat:i===BOSS?1.25:.55+t*.6,
  ai:{jeda:.55-t*.4,agresif:.35+t*.5,tahan:.08+t*.55,t:1,cmd:{x:0}}};
}
function otak(f,l,dt){
 const a=f.ai;a.t-=dt;
 const d=Math.abs(l.x-f.x), jarak=(J.k1.jarak+JANGKAU[f.senjata]*.6)*f.besar, ke=l.x>f.x?1:-1;
 if(l.aksi&&l.t<.08&&d<130&&Math.random()<a.tahan*dt*14){a.cmd={x:-ke,bawah:l.aksi==='sapu'};a.t=.35}
 if(a.t>0)return a.cmd;
 a.t=a.jeda*(.6+Math.random()*.8);a.cmd={x:0};
 const r=Math.random();
 if(f.energi>=100&&d<150)serang(f,'x');
 else if(d>jarak){if(d>260&&r<.25)serang(f,'s');else if(r<.08)a.cmd={x:ke,atas:true};else a.cmd={x:ke};a.t=Math.min(a.t,.35)}
 else if(r<a.agresif){serang(f,Math.random()<.55?'p':'k',Math.random()<.25);if(Math.random()<a.agresif)f.antre=J[f.aksi]?.lanjut}
 else if(r<a.agresif+.2)a.cmd={x:-ke};
 else if(r<a.agresif+.26)a.cmd={x:0,atas:true};
 return a.cmd;
}
function cekKena(f,l){
 if(!f.aksi||l.hp<=0||l.jatuh>0)return;
 const a=J[f.aksi];
 for(const n of ['kena','kena2','kena3']){
  const w=a[n];if(!w||f.sudah[n]||f.t<w[0]||f.t>w[1])continue;
  const d=(l.x-f.x)*f.arah, jarak=(a.jarak+(a.senjata?JANGKAU[f.senjata]:JANGKAU[f.senjata]*.25))*f.besar;
  if(d<-12||d>jarak+10*l.besar)continue;
  if(a.tinggi==='atas'&&l.jongkok&&!udara(l))continue;
  if(a.tinggi==='bawah'&&l.y>18)continue;
  if(!udara(f)&&l.y>92)continue;
  f.sudah[n]=1;
  pukul(l,a.dmg*f.kuat*(a.senjata&&f.senjata!=='tangan'?1.18:1),f,a.tinggi,a.jatuh&&(n==='kena3'||f.aksi!=='amuk'),(f.x+l.x)/2+f.arah*8,a.senjata&&f.senjata!=='tangan');
 }
}
function pukul(l,dmg,dari,tinggi,jatuh,x,tajam){
 const tahan=l.blok&&bisa(l)&&!udara(l)&&(tinggi!=='bawah'||l.jongkok);
 if(tahan)dmg*=.12;
 if(F.latihan)dmg=0;
 l.hp=Math.max(0,l.hp-dmg);
 dari.energi=Math.min(100,dari.energi+(tahan?5:13));l.energi=Math.min(100,l.energi+(tahan?4:8));
 l.x=clampN(l.x+dari.arah*(tahan?14:jatuh?44:22),46,W-46);
 F.efek.push({x,y:LANTAI-(tinggi==='bawah'?22:tinggi==='atas'?128:96),t:.28,blok:tahan});
 F.henti=tahan?.04:.075;F.getar=tahan?3:jatuh?10:6;bunyiKena(tahan,tajam);
 if(!tahan){l.aksi=null;l.antre=null;if(jatuh||udara(l)){l.jatuh=1.05;l.vy=Math.max(l.vy,230);l.y=Math.max(l.y,.1);l.vx=dari.arah*150}else l.kena=.3}
 if(l.hp<=0){l.aksi=null;l.roboh=0;l.vy=330;l.y=Math.max(l.y,.1);l.vx=dari.arah*190}
}
function ronde(){
 const a=F.a,b=F.b;
 for(const [f,x,ar] of [[a,250,1],[b,550,-1]])Object.assign(f,petarung(x,ar,{nama:f.nama,senjata:f.senjata,mata:f.mata,hias:f.hias,besar:f.besar,hp:f.max,kuat:f.kuat,ai:f.ai}),{energi:f.energi});
 F.ronde++;F.sisa=99;F.fase='intro';F.ft=0;F.peluru=[];F.efek=[];F.pesan='';F.bunyi={};
}
function mulaiTarung(i,latihan){
 const m=statMusuh(Math.max(0,i)), pedang=save_.senjata==='pedang';
 F={i,latihan,ronde:0,skor:[0,0],henti:0,getar:0,tema:latihan?0:i===BOSS?4:Math.floor(i/5)+(i>=10?1:0),
  a:petarung(250,1,{nama:'Black Ninja',senjata:latihan?'tangan':pedang?'pedang':'tangan',mata:'#8fe8ff',hp:100+i*4,kuat:1+Math.max(0,i)*.02}),
  b:latihan?petarung(560,-1,{nama:'Samsak',hp:999}):petarung(550,-1,m)};
 ronde();layarTarung(latihan);
}
const cmdPemain=()=>{const k=input;return {x:k.kiri||k.kanan?(k.kanan?1:0)-(k.kiri?1:0):0,atas:k.atas,bawah:k.bawah}};
function langkah(dt){
 const a=F.a,b=F.b;
 F.getar=Math.max(0,F.getar-dt*40);
 for(const e of F.efek)e.t-=dt;F.efek=F.efek.filter(e=>e.t>0);
 if(F.henti>0){F.henti-=dt;return}
 F.ft+=dt;
 if(F.fase==='intro'){
  const n=F.ronde>=3?'round3':'round'+F.ronde;
  if(!F.bunyi.r){F.bunyi.r=1;play(n)}
  if(F.ft>1.5&&!F.bunyi.f){F.bunyi.f=1;play('fight')}
  F.pesan=F.ft<1.5?(F.ronde>=3?'RONDE AKHIR':'ROUND '+F.ronde):'FIGHT!';
  if(F.ft>2.3){F.fase='main';F.pesan=''}
 }
 const main=F.fase==='main';
 let lambat=1;
 if(F.fase==='ko'){lambat=F.ft<1.3?.33:1;if(F.ft>1.9){a.menang=a.hp>0&&a.hp>=b.hp;b.menang=b.hp>0&&b.hp>a.hp}if(F.ft>3.4)return selesaiRonde()}
 const d=dt*lambat;
 gerak(a,main?cmdPemain():{x:0},b,d);
 if(!F.latihan)gerak(b,main?otak(b,a,d):{x:0},a,d);else gerak(b,{x:0},a,d);
 /* badan tidak saling menembus */
 const min=46*Math.max(a.besar,b.besar), s=b.x-a.x;
 if(Math.abs(s)<min&&Math.abs(a.y-b.y)<60&&a.hp>0&&b.hp>0){const dorong=(min-Math.abs(s))/2*(s>=0?1:-1);if(!F.latihan)b.x=clampN(b.x+dorong,46,W-46);a.x=clampN(a.x-dorong*(F.latihan?2:1),46,W-46)}
 if(main){cekKena(a,b);if(!F.latihan)cekKena(b,a)}
 for(const p of F.peluru){p.x+=p.v*d;p.putar+=d*22;const l=p.dari===a?b:a;
  if(main&&Math.abs(p.x-l.x)<20&&l.hp>0&&l.jatuh<=0&&p.y>l.y+(l.jongkok?0:12)&&p.y<l.y+(l.jongkok?86:138)*l.besar){pukul(l,p.dmg,p.dari,'tengah',false,p.x,true);p.habis=1}}
 F.peluru=F.peluru.filter(p=>!p.habis&&p.x>-20&&p.x<W+20);
 for(const f of [a,b]){haluskan(f,d);if(f.hp<=0)f.roboh=Math.min(1,(f.roboh||0)+d*2.4)}
 if(main&&!F.latihan){F.sisa-=dt;
  if(a.hp<=0||b.hp<=0||F.sisa<=0){F.fase='ko';F.ft=0;F.sisa=Math.max(0,F.sisa);F.pesan=a.hp<=0||b.hp<=0?'K.O.':'WAKTU HABIS';play('ko');F.skor[a.hp/a.max>=b.hp/b.max?0:1]++;lepasInput()}}
 if(F.latihan)latihanCek();
}
function selesaiRonde(){
 if(F.skor[0]<2&&F.skor[1]<2)return ronde();
 const menang=F.skor[0]===2, i=F.i;
 play(menang?'dwin':'dlose');F.fase='selesai';
 if(menang&&i===save_.kalah){save_.kalah++;tulisSimpan()}
 hasil(menang,i);
}
function lukisTarung(){
 const a=F.a,b=F.b;
 c.save();
 if(F.getar>0)c.translate((Math.random()-.5)*F.getar,(Math.random()-.5)*F.getar);
 c.drawImage(latar(F.tema),-6,-4,W+12,H+8);
 for(const f of [a,b]){c.fillStyle='#0008';c.beginPath();c.ellipse(f.x,LANTAI+4,34*f.besar*(1-Math.min(.5,f.y/260)),5,0,0,7);c.fill()}
 if(F.latihan){ /* samsak */
  const g=b.kena>0?Math.sin(waktu*34)*.12:Math.sin(waktu*1.5)*.02;c.save();c.translate(b.x,70);c.rotate(g);c.fillStyle='#07060b';c.fillRect(-2,0,4,100);
  c.beginPath();c.roundRect(-22,96,44,126,20);c.fill();c.restore();gambar(c,a)}
 else{const urut=a.aksi?[b,a]:[a,b];for(const f of urut){const R=gambar(c,f);
   if(f.aksi&&J[f.aksi].kena&&f.t>J[f.aksi].kena[0]-.03&&f.t<J[f.aksi].kena[1]){ /* jejak ayunan */
    const a2=J[f.aksi], kaki=!a2.senjata, u=kaki?R.k1:R.t1, o=kaki?R.h:R.bahu, r=Math.hypot(u[0]-o[0],u[1]-o[1])+(kaki?6:JANGKAU[f.senjata]+6), an=Math.atan2(u[1]-o[1],u[0]-o[0]);
    c.strokeStyle=f.mata;c.lineCap='round';for(let i=0;i<3;i++){c.globalAlpha=.4-i*.12;c.lineWidth=7-i*2;c.beginPath();c.arc(f.x+o[0],LANTAI-f.y+o[1],r-i*5,an-.9*f.arah,an,f.arah<0);c.stroke()}c.globalAlpha=1}
  }}
 for(const p of F.peluru){c.save();c.translate(p.x,LANTAI-p.y);c.rotate(p.putar);c.fillStyle='#e8ecff';c.beginPath();for(let i=0;i<8;i++){const r=i%2?3:11,an=i*Math.PI/4;c.lineTo(Math.cos(an)*r,Math.sin(an)*r)}c.fill();c.restore()}
 for(const e of F.efek){const k=1-e.t/.28;c.globalAlpha=1-k;c.strokeStyle=e.blok?'#9fd8ff':'#ffe27a';c.lineWidth=3;
  for(let i=0;i<8;i++){const an=i*Math.PI/4+e.x, r=6+k*34;c.beginPath();c.moveTo(e.x+Math.cos(an)*r*.4,e.y+Math.sin(an)*r*.4);c.lineTo(e.x+Math.cos(an)*r,e.y+Math.sin(an)*r);c.stroke()}
  c.fillStyle='#fff';c.beginPath();c.arc(e.x,e.y,9*(1-k),0,7);c.fill();c.globalAlpha=1}
 c.restore();
 if(!F.latihan)hud2();
 if(F.pesan)tulisBesar(F.pesan,F.ft<1.5&&F.fase==='intro'?F.ft:F.fase==='ko'?F.ft:F.ft-1.5);
}
function tulisBesar(t,umur){
 const s=1+Math.max(0,.18-umur)*4;c.save();c.translate(400,170);c.scale(s,s);c.font='900 64px Georgia, serif';c.textAlign='center';c.textBaseline='middle';
 c.lineWidth=8;c.strokeStyle='#14061f';c.strokeText(t,0,0);const g=c.createLinearGradient(0,-30,0,30);g.addColorStop(0,'#eaffff');g.addColorStop(1,'#57c8ff');c.fillStyle=g;c.fillText(t,0,0);c.restore();
}
function potret(g,f,x,y,r,latarW){
 g.save();g.beginPath();g.moveTo(x,y-r);g.lineTo(x+r,y);g.lineTo(x,y+r);g.lineTo(x-r,y);g.closePath();g.fillStyle=latarW;g.fill();g.save();g.clip();
 const p=petarung(0,f.arah,{senjata:'tangan',mata:f.mata,hias:f.hias,besar:r/34});gambar(g,Object.assign(p,{x}),{lantai:y+r*3.45,tanpaRim:true});g.restore();
 g.lineWidth=2.5;g.strokeStyle='#e8ecff';g.stroke();g.restore();
}
function hud2(){
 const {a,b}=F;
 const bar=(f,x,kanan,skor)=>{
  c.fillStyle='#000a';c.fillRect(x,22,278,14);const w=274*Math.max(0,f.hp/f.max);c.fillStyle=f.hp/f.max>.3?'#3fe0c5':'#ff4d5e';c.fillRect(kanan?x+2:x+276-w,24,w,10);
  c.fillStyle='#000a';c.fillRect(kanan?x:x+118,39,160,6);c.fillStyle=f.energi>=100?'#ffd23d':'#8a6bff';const e=156*f.energi/100;c.fillRect(kanan?x+2:x+276-e,40,e,4);
  c.fillStyle='#fff';c.font='700 15px Georgia, serif';c.textAlign=kanan?'left':'right';c.textBaseline='alphabetic';c.fillText(f.nama,kanan?x+2:x+276,16);
  for(let i=0;i<2;i++){c.fillStyle=i<skor?'#ffd23d':'#0009';const sx=kanan?x+8+i*16:x+270-i*16;c.beginPath();c.moveTo(sx,49);c.lineTo(sx+6,55);c.lineTo(sx,61);c.lineTo(sx-6,55);c.fill()}
 };
 bar(a,70,false,F.skor[0]);bar(b,452,true,F.skor[1]);
 potret(c,a,36,34,28,'#1c5f73');potret(c,b,764,34,28,'#5b2350');
 c.fillStyle='#fff';c.font='900 30px Georgia, serif';c.textAlign='center';c.textBaseline='middle';c.fillText(String(Math.ceil(F.sisa)).padStart(2,'0'),400,30);
}

/* ----- kontrol ----- */
const input={kiri:false,kanan:false,atas:false,bawah:false};
let dariStik={},dariKb={},dariPad={},padSebelum=[];
function gabung(){for(const k in input)input[k]=!!(dariStik[k]||dariKb[k]||dariPad[k])}
function lepasInput(){dariStik={};dariKb={};dariPad={};gabung();const k=el?.querySelector('.dk-stik i');if(k)k.style.transform=''}
const aksiPemain=n=>{if(F&&!jedaDuel&&F.fase==='main'){serang(F.a,n,input.bawah);if(F.latihan&&F.a.aksi)tugasAksi(n)}};
const bertarung=()=>layar==='tarung'&&!jedaDuel;
const KB={ArrowLeft:'kiri',KeyA:'kiri',ArrowRight:'kanan',KeyD:'kanan',ArrowUp:'atas',KeyW:'atas',Space:'atas',ArrowDown:'bawah',KeyS:'bawah'};
const KBA={KeyJ:'p',KeyK:'k',KeyL:'s',KeyI:'x'};
for(const jenis of ['keydown','keyup'])addEventListener(jenis,e=>{
 if(!el)return;
 const turun=jenis==='keydown';
 if(turun&&!e.repeat&&(e.code==='Escape'||e.code==='KeyP')&&layar==='tarung'){e.preventDefault();e.stopImmediatePropagation();return jeda_(!jedaDuel)}
 if(!bertarung())return;
 if(KB[e.code]){e.preventDefault();e.stopImmediatePropagation();dariKb[KB[e.code]]=turun;gabung()}
 else if(KBA[e.code]){e.preventDefault();e.stopImmediatePropagation();if(turun&&!e.repeat)aksiPemain(KBA[e.code])}
},true);
function bacaPad(){
 const gp=[...(navigator.getGamepads?.()||[])].find(p=>p);if(!gp){dariPad={};return}
 const t=i=>!!gp.buttons[i]?.pressed, baru=i=>t(i)&&!padSebelum[i];
 if(layar==='tarung'){
  if(baru(9))jeda_(!jedaDuel);
  if(!jedaDuel){const x=gp.axes[0]||0,y=gp.axes[1]||0;
   dariPad={kiri:x<-.4||t(14),kanan:x>.4||t(15),atas:y<-.55||t(12),bawah:y>.55||t(13)};gabung();
   if(baru(2))aksiPemain('p');if(baru(0))aksiPemain('k');if(baru(3))aksiPemain('s');if(baru(1))aksiPemain('x')}
 }
 gp.buttons.forEach((b,i)=>padSebelum[i]=b.pressed);
}
const IKON={
 p:'<path d="M5 9h3V6h3v3h1V6h3v3h1V7h3v7l-3 5H8l-4-4v-4h1z"/>',
 k:'<path d="M8 3h6l-1 9 6 4v4H8l-2-7z"/>',
 s:'<path d="M12 2l2.4 7.6L22 12l-7.6 2.4L12 22l-2.4-7.6L2 12l7.6-2.4z"/>',
 x:'<path d="M12 2c1 4 6 6 6 12a6 6 0 01-12 0c0-3 2-4 2-7 2 1 2 3 2 4 2-2 2-6 2-9z"/>'};
function tombolSentuh(){
 const kotak=document.createElement('div');kotak.className='dk-pad';
 kotak.innerHTML=`<div class="dk-stik"><i></i></div>${[['p','Pukul'],['k','Tendang'],['s','Lempar'],['x','Jurus']].map(([k,n])=>`<div class="dk-aksi dk-${k}" data-dk="${k}" aria-label="${n}"><svg viewBox="0 0 24 24">${IKON[k]}</svg></div>`).join('')}`;
 const stik=kotak.querySelector('.dk-stik'), knob=stik.firstChild;let id=null,r=null,pos='';
 const geser=e=>{const x=(e.clientX-r.left-r.width/2)/(r.width/2), y=(e.clientY-r.top-r.height/2)/(r.height/2), d=Math.hypot(x,y), s={};
  if(d>.3){const cx=x/d,cy=y/d;s.kiri=cx<-.38;s.kanan=cx>.38;s.atas=cy<-.55;s.bawah=cy>.45}
  dariStik=s;gabung();
  const hx=(s.kanan?1:0)-(s.kiri?1:0), hy=(s.bawah?1:0)-(s.atas?1:0), jauh=hx&&hy?28:40, v=hx||hy?`translate(${hx*jauh}px,${hy*jauh}px)`:'';
  if(v!==pos)knob.style.transform=pos=v};
 stik.onpointerdown=e=>{e.preventDefault();id=e.pointerId;r=stik.getBoundingClientRect();try{stik.setPointerCapture(id)}catch(_){}geser(e)};
 stik.onpointermove=e=>{if(e.pointerId===id)geser(e)};
 stik.onpointerup=stik.onpointercancel=e=>{if(e.pointerId===id){id=null;dariStik={};gabung();knob.style.transform=pos=''}};
 kotak.querySelectorAll('.dk-aksi').forEach(b=>b.onpointerdown=e=>{e.preventDefault();aksiPemain(b.dataset.dk)});
 return kotak;
}

/* ----- layar ----- */
const tombol=(teks,fn,kelas='')=>{const b=document.createElement('button');b.className=kelas;b.innerHTML=teks;b.onclick=()=>{audio();tone(520,.1,'triangle',.2*S.sfx,780);fn()};return b};
function panel(judul,isi,kelas=''){
 ui.innerHTML='';const p=document.createElement('div');p.className='dk-panel '+kelas;
 if(judul){const h=document.createElement('h2');h.textContent=judul;p.appendChild(h)}
 for(const x of isi)if(x){if(typeof x==='string'){const t=document.createElement('p');t.innerHTML=x;p.appendChild(t)}else p.appendChild(x)}
 ui.appendChild(p);return p;
}
const baris=(...anak)=>{const d=document.createElement('div');d.className='dk-baris';anak.forEach(a=>a&&d.appendChild(a));return d};
function latarDemo(){
 demo={a:petarung(150,1,{mata:'#8fe8ff',senjata:'pedang',ai:{jeda:.3,agresif:.7,tahan:.6,t:0,cmd:{x:0}}}),b:petarung(650,-1,{mata:'#ff5a7a',hias:'caping',senjata:'tongkat',ai:{jeda:.3,agresif:.7,tahan:.6,t:0,cmd:{x:0}}})};
}
function judul(){
 layar='judul';F=null;jedaDuel=false;lepasInput();latarDemo();musik('title');
 const p=panel('',[`<span class="dk-judul">BLACK NINJA</span><span class="dk-sub">DUEL BAYANGAN</span>`,
  tombol('Campaign',daftarSave,'dk-menu'),
  tombol('Multiplayer <small>segera hadir</small>',()=>toast('Multiplayer segera hadir'),'dk-menu dk-nanti'),
  tombol('Mods <small>segera hadir</small>',()=>toast('Mods segera hadir'),'dk-menu dk-nanti'),
  tombol('Options',opsi,'dk-menu')],'dk-utama');
 ui.appendChild(tombol('‹ Kembali ke Perang Patung',close,'dk-kembali'));
}
function opsi(){
 layar='opsi';
 const geser=(nama,k)=>{const l=document.createElement('label');l.textContent=nama+' ';const i=document.createElement('input');i.type='range';i.min=0;i.max=1;i.step=.05;i.value=S[k];i.oninput=()=>{S[k]=+i.value;save();if(lagu)lagu.volume=S.bgm};l.appendChild(i);return l};
 panel('Options',[geser('Musik','bgm'),geser('Efek suara','sfx'),
  '<b>Sentuh:</b> joystick gerak (atas lompat, bawah jongkok, mundur menangkis), tombol pukul, tendang, lempar, jurus.',
  '<b>Keyboard:</b> WASD atau panah, J pukul, K tendang, L lempar, I jurus, P jeda.',
  '<b>Gamepad:</b> stik gerak, X pukul, A tendang, Y lempar, B jurus, Start jeda.',
  tombol('‹ Kembali',judul)]);
}
function daftarSave(){
 layar='save';musik('title');
 const s=bacaSimpan();let yakin=-1;
 const isi=s.map((v,i)=>{
  const teks=v?`<b>Simpanan ${i+1}</b><small>${v.kalah>BOSS?'Tamat':v.kalah+' musuh dikalahkan'} · ${new Date(v.waktu).toLocaleDateString('id-ID')}</small>`:`<b>Slot ${i+1}</b><small>kosong</small>`;
  const utama=tombol(teks,()=>{slot=i;if(v){save_=v;memuat(peta)}else{save_={kalah:0,tutorial:false,senjata:'tangan'};tulisSimpan();memuat(tutorial)}},'dk-slot');
  const hapus=v&&tombol('Game baru',()=>{if(yakin!==i){yakin=i;hapus.textContent='Timpa? Ketuk lagi';return}slot=i;save_={kalah:0,tutorial:false,senjata:'tangan'};tulisSimpan();memuat(tutorial)},'dk-kecil');
  return baris(utama,hapus);
 });
 panel('Data permainan',['Ketuk slot kosong untuk <b>New Game</b>, atau slot berisi untuk <b>Load Game</b>.',...isi,tombol('‹ Kembali',judul)]);
}
function memuat(lalu){
 layar='muat';F=null;lepasInput();
 ui.innerHTML='<div class="dk-muat"><i></i><p>Memasuki bayangan...</p></div>';
 const tanda=ui.firstChild;setTimeout(()=>{if(el&&tanda.isConnected)lalu()},1900);
}
/* ----- tutorial ----- */
const TUGAS=[
 ['Gerakkan joystick ke kiri atau kanan.',f=>f.fase],
 ['Dorong joystick ke atas untuk melompat.',f=>f.y>30],
 ['Tahan joystick ke bawah untuk jongkok.',f=>f.jongkok],
 ['Tekan tombol PUKUL. Tekan beruntun untuk kombo.',null,'p'],
 ['Tekan tombol TENDANG. Bawah + tendang = sapuan.',null,'k'],
 ['Tekan tombol LEMPAR untuk melempar bintang.',null,'s']];
let tugas=0,tugasT=0;
function tutorial(){tugas=0;tugasT=0;musik('map');mulaiTarung(0,true);F.fase='main';F.pesan='';bicara()}
function bicara(){
 let k=el.querySelector('.dk-guru');if(!k){k=document.createElement('div');k.className='dk-guru';ui.appendChild(k)}
 k.innerHTML=`<b>Guru Sagara</b><p>${tugas<TUGAS.length?TUGAS[tugas][0]:'Bagus. Kamu siap. Kalahkan lima belas penjaga, lalu hadapi Raja Gerhana.'}</p><small>${Math.min(tugas+1,TUGAS.length)}/${TUGAS.length}</small>`;
}
function tugasAksi(n){if(TUGAS[tugas]?.[2]===n&&!tugasT)tugasT=.9}
function latihanCek(){
 F.a.energi=0;
 const t=TUGAS[tugas];
 if(t?.[1]&&!tugasT&&t[1](F.a))tugasT=.9;
 if(tugasT){tugasT=Math.max(.001,tugasT-1/60);if(tugasT<=.001){tugasT=0;tugas++;tone(880,.2,'triangle',.3*S.sfx,1320);bicara();
   if(tugas===TUGAS.length){layar='usai';lepasInput();el.querySelector('.dk-pad')?.remove();el.querySelector('.dk-guru').appendChild(tombol('Buka peta',akhirTutorial))}}}
}
function akhirTutorial(){save_.tutorial=true;tulisSimpan();memuat(peta)}
function layarTarung(latihan){
 layar='tarung';jedaDuel=false;ui.innerHTML='';ui.appendChild(tombolSentuh());
 ui.appendChild(latihan?tombol('Lewati ›',akhirTutorial,'dk-jeda'):tombol('II',()=>jeda_(true),'dk-jeda'));
}
function jeda_(ya){
 if(!F||F.fase==='selesai'||ya===jedaDuel)return;
 jedaDuel=ya;lepasInput();
 el.querySelector('.dk-jedapanel')?.remove();
 if(ya){const p=document.createElement('div');p.className='dk-panel dk-jedapanel';p.innerHTML='<h2>Jeda</h2>';
  p.append(tombol('Lanjut',()=>jeda_(false)),tombol('‹ Kembali ke peta',()=>{jedaDuel=false;memuat(peta)}));ui.appendChild(p);lagu?.pause()}
 else lagu?.play().catch(()=>{});
}
/* ----- peta ----- */
const TITIK=Array.from({length:16},(_,i)=>i===BOSS?[91,20]:[7+(i%5)*17.5+(Math.floor(i/5)===1?0:0),[76,52,28][Math.floor(i/5)]+(i%2?-7:5)]);
for(let i=5;i<10;i++)TITIK[i][0]=77-(i-5)*17.5; /* jalur berkelok */
function peta(){
 layar='peta';F=null;lepasInput();musik('map');
 ui.innerHTML='';const p=document.createElement('div');p.className='dk-peta';
 p.innerHTML=`<svg viewBox="0 0 100 100" preserveAspectRatio="none" aria-hidden="true"><polyline points="${TITIK.map(t=>t.join(',')).join(' ')}"/></svg>`;
 MUSUH.forEach(([nama],i)=>{
  const kunci=i>save_.kalah, b=tombol(`<i>${i===BOSS?'♛':i+1}</i>`,()=>pilih(i),'dk-titik'+(i<save_.kalah?' lulus':i===save_.kalah?' kini':'')+(i===BOSS?' boss':''));
  b.disabled=kunci;b.setAttribute('aria-label',kunci?'Terkunci':nama);b.style.left=TITIK[i][0]+'%';b.style.top=TITIK[i][1]+'%';p.appendChild(b);
 });
 ui.appendChild(p);
 const h=document.createElement('div');h.className='dk-atas';h.innerHTML=`<b>${save_.kalah>BOSS?'Peta selesai':save_.kalah>=BOSS?'Raja Gerhana menunggu':'Dikalahkan '+save_.kalah+'/15'}</b>`;
 const sj=tombol('',()=>{if(save_.kalah<3)return toast('Pedang terbuka setelah 3 kemenangan');save_.senjata=save_.senjata==='pedang'?'tangan':'pedang';tulisSimpan();tulisSj()},'dk-kecil');
 const tulisSj=()=>sj.textContent='Senjata: '+(save_.senjata==='pedang'?'Pedang':'Tangan kosong');tulisSj();
 h.append(sj,tombol('Latihan',()=>memuat(tutorial),'dk-kecil'));ui.appendChild(h);
 ui.appendChild(tombol('‹ Menu',judul,'dk-kembali'));
}
function pilih(i){
 el.querySelector('.dk-kartu')?.remove();
 const [nama,senjata]=MUSUH[i], k=document.createElement('div');k.className='dk-panel dk-kartu';
 k.innerHTML=`<h2>${nama}</h2><p>${i===BOSS?'Boss terakhir':'Musuh '+(i+1)} · Senjata: ${senjata}</p>`;
 k.append(tombol('Bertarung',()=>lawan(i)),tombol('‹ Tutup',()=>k.remove()));ui.appendChild(k);
}
function lawan(i){
 layar='vs';ui.innerHTML='';
 F=null;layar='vs';vs={i,t:0};tone(90,.7,'sawtooth',.5*S.sfx,40);musik('battle');
}
let vs=null;
function lukisVs(dt){
 vs.t+=dt;const k=clampN(vs.t/.45,0,1), e=1-(1-k)*(1-k)*(1-k), m=statMusuh(vs.i);
 c.fillStyle='#0d0a18';c.fillRect(0,0,W,H);
 c.fillStyle='#12495c';c.beginPath();c.moveTo(0,0);c.lineTo(470*e,0);c.lineTo(330*e,H);c.lineTo(0,H);c.fill();
 c.fillStyle='#4a1740';c.beginPath();c.moveTo(W,0);c.lineTo(W-330*e,0);c.lineTo(W-470*e,H);c.lineTo(W,H);c.fill();
 potret(c,{arah:1,mata:'#8fe8ff',hias:'ikat'},-120+300*e,165,100,'#2a8aa0');potret(c,{arah:-1,mata:m.mata,hias:m.hias},W+120-300*e,215,100,'#8a3a6a');
 c.fillStyle='#fff';c.textAlign='center';c.textBaseline='middle';c.font='900 30px Georgia, serif';c.fillText('BLACK NINJA',180,296);c.fillText(m.nama.toUpperCase(),620,84);
 if(vs.t>.45)tulisBesar('VS',vs.t-.45);
 if(vs.t>2.6){const i=vs.i;vs=null;mulaiTarung(i,false)}
}
function hasil(menang,i){
 layar='usai';lepasInput();el.querySelector('.dk-pad')?.remove();el.querySelector('.dk-jeda')?.remove();
 const tamat=menang&&i===BOSS;
 const p=document.createElement('div');p.className='dk-panel';
 p.innerHTML=`<h2>${tamat?'Gerhana berakhir':menang?'Kamu menang':'Kamu kalah'}</h2><p>${tamat?'Black Ninja mengalahkan Raja Gerhana. Cahaya bulan kembali ke Prismatia.':menang?(i===save_.kalah-1&&i<BOSS?MUSUH[i+1][0]+' sekarang bisa ditantang.':'Latihan yang bagus.'):'Coba tangkis dengan mundur, lalu balas saat musuh selesai menyerang.'}</p>`;
 p.append(tombol(menang?'Ke peta':'Coba lagi',()=>menang?memuat(peta):lawan(i)),menang?'':tombol('‹ Kembali ke peta',()=>memuat(peta)));ui.appendChild(p);
}

/* ----- putaran utama ----- */
let akhir=0;
function putar(t){
 if(!el)return;raf=requestAnimationFrame(putar);
 const dt=Math.min(.04,(t-akhir)/1000||0);akhir=t;waktu+=dt;bacaPad();
 if(lagu&&!jedaDuel)lagu.volume=S.bgm;
 /* sesuaikan ukuran kanvas: gambar 800x380 diletakkan di tengah */
 const cw=cv.clientWidth, ch=cv.clientHeight, dpr=Math.min(1.5,window.devicePixelRatio||1), lw=Math.round(cw*dpr), lh=Math.round(ch*dpr);
 if(cv.width!==lw||cv.height!==lh){cv.width=lw;cv.height=lh}
 const s=Math.min(lw/W,lh/H);c.setTransform(1,0,0,1,0,0);c.fillStyle='#05040a';c.fillRect(0,0,lw,lh);c.setTransform(s,0,0,s,(lw-W*s)/2,(lh-H*s)/2);
 c.save();c.beginPath();c.rect(0,0,W,H);c.clip();
 if(F){if(!jedaDuel&&F.fase!=='selesai')langkah(dt);if(F)lukisTarung()}
 else if(vs)lukisVs(dt);
 else if(layar==='muat'){c.fillStyle='#05040a';c.fillRect(0,0,W,H)}
 else{const {a,b}=demo;c.drawImage(latar(layar==='peta'?1:0),0,0);
  if(layar!=='peta'){for(const [f,l] of [[a,b],[b,a]]){gerak(f,otak(f,l,dt),l,dt);haluskan(f,dt);
     if(f.aksi&&J[f.aksi].kena&&f.t>J[f.aksi].kena[0]&&f.t<J[f.aksi].kena[0]+dt&&Math.abs(f.x-l.x)<120&&bisa(l))l.kena=.18;gambar(c,f)}
   if(Math.abs(a.x-b.x)<70){a.x-=30*dt;b.x+=30*dt}}
  c.fillStyle=layar==='judul'?'#05040a40':'#05040a99';c.fillRect(0,0,W,H)}
 c.restore();
}

const CSS=`#duel{position:absolute;inset:0;z-index:6;background:#05040a;color:#eef;overflow:hidden;user-select:none;-webkit-user-select:none;touch-action:none;animation:oldin .9s;font-family:var(--body,system-ui)}
#duel canvas{position:absolute;inset:0;width:100%;height:100%}
.dk-ui{position:absolute;inset:0;display:flex;align-items:center;justify-content:center}
#duel button{font:inherit;cursor:pointer;background:#120f24e8;color:#eef;border:1px solid #6fd8ff66;border-radius:4px;padding:9px 16px}
#duel button:disabled{opacity:.45}
.dk-panel{position:relative;z-index:3;display:flex;flex-direction:column;align-items:center;gap:8px;max-width:min(520px,92%);max-height:92%;overflow:auto;background:#0b0918ee;border:1px solid #6fd8ff55;border-radius:6px;padding:14px 18px;text-align:center;touch-action:pan-y}
.dk-panel h2{margin:0;font:900 24px Georgia,serif;color:#bff3ff}.dk-panel p{margin:0;font-size:13px}
.dk-utama{background:none;border:0}
.dk-judul{display:block;font:900 clamp(30px,11vmin,54px) Georgia,serif;letter-spacing:.12em;color:#eaffff;text-shadow:0 0 18px #3cc8ff}
.dk-sub{display:block;font:700 13px Georgia,serif;letter-spacing:.5em;color:#ff8ab0}
#duel .dk-menu{width:240px;font:700 16px Georgia,serif;letter-spacing:.06em;padding:8px}
.dk-menu small{font-size:10px;opacity:.7;margin-left:6px}.dk-nanti{opacity:.65}
#duel .dk-kembali{position:absolute;left:8px;top:8px;z-index:4;font-size:12px;padding:6px 10px}
.dk-baris{display:flex;gap:6px;align-items:stretch}#duel .dk-slot{width:250px;display:flex;flex-direction:column;align-items:flex-start;padding:6px 14px}
#duel .dk-kecil{font-size:12px;padding:6px 10px}
.dk-muat{display:flex;flex-direction:column;align-items:center;gap:12px;font-family:Georgia,serif}
.dk-muat i{width:46px;height:46px;border-radius:50%;border:4px solid #6fd8ff30;border-top-color:#6fd8ff;animation:dkputar .9s linear infinite}
@keyframes dkputar{to{transform:rotate(360deg)}}
.dk-peta{position:absolute;inset:44px 3% 8px}.dk-peta svg{position:absolute;inset:0;width:100%;height:100%}
.dk-peta polyline{fill:none;stroke:#6fd8ff88;stroke-width:2px;stroke-dasharray:6 6;vector-effect:non-scaling-stroke}
#duel .dk-titik{position:absolute;transform:translate(-50%,-50%) rotate(45deg);width:34px;height:34px;padding:0;font-weight:800;font-size:13px}
#duel .dk-titik i{display:block;font-style:normal;transform:rotate(-45deg)}
#duel .dk-titik.lulus{background:#155e58}#duel .dk-titik.kini{border:2px solid #ffd23d;box-shadow:0 0 12px #ffd23d}
#duel .dk-titik.boss{width:46px;height:46px;font-size:22px;background:#5a0a20e8}
.dk-atas{position:absolute;right:8px;top:8px;z-index:2;display:flex;gap:8px;align-items:center;font-size:13px}
.dk-kartu{min-width:220px}
.dk-pad{position:absolute;inset:0;z-index:1;pointer-events:none}.dk-pad>*{pointer-events:auto;touch-action:none;position:absolute}
.dk-stik{left:calc(26px + env(safe-area-inset-left,0px));bottom:18px;width:128px;height:128px;border-radius:50%;background:#0006;border:2px solid #cfeaff70}
.dk-stik i{position:absolute;left:39px;top:39px;width:50px;height:50px;border-radius:50%;background:#cfeaffb0;pointer-events:none}
.dk-aksi{width:58px;height:58px;border-radius:50%;background:#0007;border:2px solid #cfeaff90;display:flex;align-items:center;justify-content:center}
.dk-aksi svg{width:30px;height:30px;fill:#eef;pointer-events:none}.dk-aksi:active{background:#6fd8ffaa}
.dk-p{right:18px;bottom:58px}.dk-k{right:86px;bottom:14px}.dk-s{right:92px;bottom:88px}.dk-x{right:24px;bottom:128px;border-color:#ffd23daa!important}
#duel .dk-jeda{position:absolute;left:50%;top:14%;transform:translateX(-50%);z-index:2;font-size:12px;padding:4px 12px;opacity:.75}
.dk-jedapanel{position:absolute}
.dk-guru{position:absolute;right:10px;top:10px;z-index:2;width:min(290px,48%);background:#0b0918ee;border:1px solid #ffd23d88;border-radius:6px;padding:10px 14px;font-size:13px}
.dk-guru b{color:#ffd23d;font-family:Georgia,serif}.dk-guru p{margin:4px 0}`;

function open(){
 if(el)return;
 if(!document.getElementById('dk-css')){const s=document.createElement('style');s.id='dk-css';s.textContent=CSS;document.head.appendChild(s)}
 audio();closeSecret();show('title');screen='duel';ui_judulSembunyi(true);
 el=document.createElement('div');el.id='duel';el.innerHTML='<canvas></canvas><div class="dk-ui"></div>';$('#app').appendChild(el);
 cv=el.querySelector('canvas');c=cv.getContext('2d');ui=el.querySelector('.dk-ui');
 judul();akhir=performance.now();raf=requestAnimationFrame(putar);
}
/* menu Perang Patung disembunyikan selama duel, supaya tidak ikut terpilih keyboard/gamepad */
const ui_judulSembunyi=ya=>{const u=$('#ui');if(u)u.style.display=ya?'none':''};
function close(){
 cancelAnimationFrame(raf);lagu?.pause();lagu=null;laguNama='';lepasInput();el?.remove();el=null;F=null;vs=null;layar='';ui_judulSembunyi(false);show('title');
}
document.addEventListener('visibilitychange',()=>{if(!el)return;if(document.hidden){lagu?.pause();if(layar==='tarung'&&F&&!F.latihan)jeda_(true)}else if(!jedaDuel)lagu?.play().catch(()=>{})});

/* ----- pintu rahasia: ketuk semua siluet hitam di title screen ----- */
const SILUET=[['spear',.08],['archer',.19],['mage',.9],['sword',.79]];
let kena=new Set();
document.addEventListener('pointerup',e=>{
 if(el||oldEl||G||screen!=='title'||S.duel||secretEl||e.target.closest('button,a,input,.panel'))return;
 const r=$('#app>canvas').getBoundingClientRect(), x=e.clientX-r.left, y=e.clientY-r.top, s=Math.max(.8,Math.min(r.width/420,r.height/420));
 const i=SILUET.findIndex(([,fx],n)=>{const kaki=r.height-12-(n%2)*28;return Math.abs(x-r.width*fx)<34*s&&y<kaki+14&&y>kaki-112*s});
 if(i<0||kena.has(i))return;
 audio();kena.add(i);tone(300+kena.size*140,.25,'triangle',.3*S.sfx);
 if(kena.size<SILUET.length)return toast(`Bayangan ${kena.size}/${SILUET.length}...`);
 kena=new Set();S.duel=true;save();show('title');toast('Anda telah membuka sebuah Game rahasia');
});
document.addEventListener('click',e=>{if(!el&&e.target.closest('[data-dkbuka]')){audio();tone(70,1.2,'sawtooth',.5*S.sfx,35);open()}});
return {open,close,aktif:()=>!!el,bertarung:()=>!!el&&bertarung()};
})();
