/* ---------- Kekerasan di Malam Hari: adegan kabur ----------
   'hutan'  : lari ke jalan raya, dijemput mobil.
   'gedung' : pintu Fasilitas 13 terbuka, makhluk meleleh, naik tangga helikopter.
   Dunia adegan punya buffer sendiri, jadi map pertandingan tidak tersentuh. */
'use strict';
const Sinema=(()=>{
let A=null;
const desis=Match.desis;
const bSin=gl.createBuffer();
const halusT=u=>{u=clamp(u,0,1);return u*u*(3-2*u)};
const antara=(a,b,u)=>a.map((v,i)=>v+(b[i]-v)*u);
const di=(t,a,b)=>clamp((t-a)/(b-a),0,1);
/* kamera: daftar [waktu, mata, sasaran] */
function kameraDi(k,t){
 let i=0;while(i<k.length-1&&t>k[i+1][0])i++;
 const p=k[i],q=k[Math.min(i+1,k.length-1)],u=q===p?0:halusT(di(t,p[0],q[0]));return [antara(p[1],q[1],u),antara(p[2],q[2],u)];
}

/* ----- dunia tetap ----- */
function bangun(jenis){
 statis.length=0;const r=acakDariSinema(7);
 if(jenis==='cutter'){ /* ruang tamu rumah angker */
  balok(0,-.5,0,30,1,34,'#1c130e');for(let x=-7;x<=7;x+=.9)balok(x,.01,-2,.04,.02,22,'#0d0906');
  balok(0,6.2,-2,13,.4,22,'#140e0d');
  for(const s of [-1,1]){balok(s*6,3,-2,.4,6,22,'#2a211f');balok(s*5.75,.5,-2,.1,1,22,'#1a120e')}
  /* dinding belakang dengan pintu dan dua jendela pecah */
  for(const [x,w] of [[-5.3,1.8],[-1.75,1.9],[1.75,1.9],[5.3,1.8]])balok(x,3,-10,w,6,.4,'#251d1c');
  balok(0,4.9,-10,1.7,2.2,.4,'#251d1c');for(const x of [-3.55,3.55]){balok(x,.7,-10,1.7,1.4,.4,'#251d1c');balok(x,4.9,-10,1.7,2.2,.4,'#251d1c');balok(x,2.6,-10,.08,2.4,.14,'#0c0808');balok(x,2.8,-10,1.7,.08,.14,'#0c0808',false,.12);balok(x,2.6,-11,2.2,3,.1,nyala('#141c34'))}
  balok(0,1.9,-11,2,3.8,.1,nyala('#0c1224'));for(const s of [-1,1])balok(s*.95,1.9,-9.75,.2,3.8,.2,'#3a2416');balok(0,3.85,-9.75,2.1,.2,.2,'#3a2416');
  for(const [x,z,rz] of [[-5.75,-5,.08],[-5.75,0,-.1],[5.75,-4,-.07],[5.75,1,.12]]){balok(x,2.7,z,.06,1.3,1,'#5a4220',false,0);balok(x+(x<0?.04:-.04),2.7,z,.04,1.05,.78,'#17100e');padat3('bola',x+(x<0?.08:-.08),2.8,z,.06,.5,.38,'#7a6a5a')}
  balok(-4,1.1,-6,1.4,2.2,.8,'#2e1c10');balok(-4,2.3,-6,1.6,.15,1,'#3a2416');balok(4.2,.5,-3,1.6,1,.9,'#3a1a1e');balok(4.2,1.2,-3.4,1.6,.8,.2,'#3a1a1e');
  balok(3.6,.7,-7,2,.12,1.1,'#2e1c10');for(const a of [-.85,.85])balok(3.6+a,.33,-7,.12,.66,.9,'#21140c');
  for(const [x,y,z] of [[-4,2.55,-6],[3.1,.95,-7],[4,.95,-6.8],[-5.5,1.9,-2]]){padat3('tabung',x,y,z,.11,.36,.11,'#d9cfb4');padat3('bola',x,y+.27,z,.08,.16,.08,nyala('#ffb445'))}
  padat3('tabung',0,5.5,-4,.06,1.2,.06,'#1a1410');for(let i=0;i<8;i++){const a=i/8*6.283;padat3('bola',Math.sin(a)*.9,4.8,-4+Math.cos(a)*.9,.12,.24,.12,'#6a5a40')}
  for(let i=0;i<70;i++)balok((r()*2-1)*5.4,.04,-9+r()*13,.1+r()*.4,.04,.04+r()*.1,'#3a2a1c',false,0);
 }else if(jenis==='runner'){ /* gang di luar: tembok panjang di sisi kiri layar */
  balok(0,-.5,0,80,1,90,'#15171a');balok(.6,.01,0,3.4,.02,60,'#24272b');
  balok(-1.43,1.7,0,.4,3.4,44,'#6a625c');balok(-1.43,3.46,0,.55,.14,44,'#3a3634');
  for(let i=0;i<260;i++){const z=(r()*2-1)*21,y=.2+r()*3;balok(-1.225,y,z,.012,.03+r()*.1,.2+r()*.6,['#665e59','#6f6660','#615955'][i%3])}
  for(let z=-18;z<=20;z+=7){balok(3.6,2.2,z,.14,4.4,.14,'#1a1a1c');padat3('bola',3.35,4.4,z,.45,.3,.45,nyala('#d8e4ff'))}
  for(let i=0;i<60;i++){const x=5+r()*16,z=(r()*2-1)*30,t=3+r()*4;padat3('tabung',x,t/2,z,.4,t,.4,'#15100c');for(let n=0;n<3;n++)balok(x+(r()-.5)*1.6,t-n*.6,z,1+r(),.09,.09,'#15100c',false,(r()-.5)*1.6)}
  padat3('bola',14,17,34,5,5,5,nyala('#e8e4d0'));
 }else if(jenis==='silent'){ /* pekuburan berkabut dengan altar gantung */
  balok(0,-.5,0,80,1,80,'#17161c');balok(0,.01,-3,2.6,.02,22,'#221d24');
  for(let i=0;i<70;i++){const x=(r()<.5?-1:1)*(2.4+r()*11),z=8-r()*30;balok(x,.5,z,.65,1+r()*.4,.18,'#4a4850',false,(r()-.5)*.3);padat3('tabung',x,1.05,z,.62,.24,.18,'#4a4850')}
  for(let i=0;i<40;i++){const x=(r()<.5?-1:1)*(5+r()*14),z=10-r()*36,t=3+r()*4;padat3('tabung',x,t/2,z,.45,t,.45,'#100c10');balok(x,t*.8,z,1.8,.1,.1,'#100c10',false,.6)}
  balok(0,.15,-13,6,.3,4,'#2c2830');balok(0,.4,-13,4.4,.22,3,'#38323c');
  for(const s of [-1,1]){padat3('tabung',s*1.5,2.4,-13,.34,4.4,.34,'#241a1e');padat3('bola',s*2.4,.9,-11.4,.3,.4,.3,nyala('#ff2d3d'))}
  balok(0,4.6,-13,3.6,.3,.34,'#241a1e');balok(0,3.9,-13,.07,1.2,.07,'#8a8e96');padat3('bola',0,3.3,-13,.28,.28,.14,nyala('#b01830'));
 }else if(jenis==='hutan'){
  balok(0,-.5,0,160,1,160,'#141c12');
  balok(0,.02,0,160,.04,7.4,'#23262a');for(const s of [-1,1])balok(0,.05,s*3.5,160,.02,.18,'#b9b9a8');
  for(let x=-78;x<80;x+=4.5)balok(x,.055,0,2.2,.02,.18,'#c8a22a');
  for(let i=0;i<190;i++){const x=(r()*2-1)*52,z=r()<.62?6+r()*40:-6-r()*34;if(Math.abs(x)<4.2&&z>0)continue;const t=4+r()*4;
   padat3('tabung',x,t/2,z,.6,t,.6,'#2a1d12');for(let n=0;n<3;n++){const w=2.8-n*.6+r()*.7;padat3('bola',x+(r()-.5),t-.4+n*.9,z+(r()-.5),w,w*.62,w,['#1d2e18','#263a1e','#1a2a1a'][n])}}
  for(let i=0;i<260;i++){const x=(r()*2-1)*40,z=(r()<.6?1:-1)*(4+r()*26);padat3('bola',x,.1,z,.5+r()*.6,.3+r()*.3,.5+r()*.6,'#22361c')}
  for(let x=-30;x<=30;x+=15){balok(x,2,-4.6,.14,4,.14,'#1a1a1c');padat3('bola',x,4.1,-4.4,.4,.3,.4,nyala('#ffcf7a'))}
  padat3('bola',-20,24,-60,6,6,6,nyala('#ffe9c0'));
 }else{
  balok(0,-.5,0,160,1,160,'#3a4044');
  /* lorong dalam: z > 6 */
  balok(0,.02,15,8,.04,18,'#cfd5d9');for(let z=7;z<24;z+=2)balok(0,.05,z,8,.01,.04,'#8d969c');
  for(const s of [-1,1]){balok(s*4.2,2,15,.4,4,18,'#e6e9ec');balok(s*3.95,1.1,15,.1,.18,18,'#c8a22a');
   for(let z=9;z<24;z+=4)balok(s*3.96,2.4,z,.06,1.5,1.9,'#59636b')}
  balok(0,2,24.2,8.8,4,.4,'#e6e9ec');
  /* dinding pintu */
  for(const s of [-1,1])balok(s*10.2,3,6,16,6,.8,'#aab1b6');balok(0,5,6,4.6,2,.8,'#aab1b6');
  for(const s of [-1,1])balok(s*2.3,2,6,.3,4,1,'#59636b');
  /* halaman luar */
  for(let x=-24;x<=24;x+=3){balok(x,1.4,-22,.16,2.8,.16,'#20262a')}for(const h of [1,2,2.7])balok(0,h,-22,48,.06,.06,'#20262a');
  for(let i=0;i<40;i++){const x=(r()*2-1)*24,z=4-r()*26;if(Math.abs(x)<6)continue;padat3('halus',x,.4,z,.8+r(),.8,.8+r(),['#59636b','#6a5a2a','#4a5054'][i%3],r()*3)}
  for(const [x,z] of [[-11,-6],[11,-6],[-11,3],[11,3]]){balok(x,2.5,z,.2,5,.2,'#20262a');padat3('bola',x,5.1,z,.5,.35,.5,nyala('#dfefff'))}
  for(let i=0;i<120;i++){const x=(r()*2-1)*80,z=-30-r()*40;balok(x,14+r()*26,z-20,.14,.14,.14,nyala('#cfe0ff'))}
 }
 gl.bindBuffer(gl.ARRAY_BUFFER,bSin);gl.bufferData(gl.ARRAY_BUFFER,new Float32Array(statis),gl.STATIC_DRAW);
 A.n=statis.length/9;statis.length=0;
}
const acakDariSinema=n=>()=>(n=(n*16807)%2147483647)/2147483647;

/* ----- benda bergerak ----- */
function mobil(x,z,t,jalan){
 const G=geser(x,0,z),c=hex('#8f1d24'),ban=hex('#0e0e10'),y=jalan?Math.sin(t*28)*.012:0;
 bentuk('halus',G,0,.85+y,0,4.4,.82,2.1,c);bentuk('halus',G,-.45,1.9+y,0,2.5,.14,1.96,c);
 for(const s of [-.93,.93])for(const px of [-1.64,-.45,.76])bentuk('kubus',G,px,1.55+y,s,.13,.62,.1,c);
 /* supir di balik kemudi */
 bentuk('halus',G,.25,1.38+y,.3,.42,.5,.66,hex('#2b3a55'));bentuk('kepala',G,.28,1.66+y,.3,.4,.38,.4,hex('#d8a27a'));bentuk('halus',G,.25,1.83+y,.3,.45,.14,.45,hex('#20140c'));
 bentuk('halus',G,2.18,.6+y,0,.16,.3,2.1,ban);bentuk('halus',G,-2.18,.6+y,0,.16,.3,2.1,ban);
 for(const wx of [-1.45,1.45])for(const s of [-1,1]){const W=mul(mul(G,geser(wx,.45,s*1.02)),mul(putarX(Math.PI/2),putarY(jalan?t*14:0)));
  bentuk('tabung',W,0,0,0,.9,.34,.9,ban);bentuk('tabung',W,0,s*.02,0,.42,.36,.42,hex('#9aa0a6'));bentuk('kubus',W,0,s*.02,0,.1,.38,.7,hex('#9aa0a6'))}
 for(const s of [-.68,.68]){bentuk('bola',G,2.22,.92+y,s,.18,.26,.38,nyala('#fff4c8'));bentuk('bola',G,-2.22,.92+y,s,.16,.22,.34,nyala('#ff2a2a'));
  for(let i=1;i<=8;i++)bentuk('bola',G,2.3+i*.75,.07,s*(1+i*.14),.55+i*.14,.02,.4+i*.1,nyala(i<4?'#8a7a48':'#5a5034'))}
}
function helikopter(x,y,z,t,tangga){
 const G=mul(geser(x,y+Math.sin(t*2.1)*.12,z),putarY(.35)),c=hex('#6f8a6c'),g=hex('#3a4448');
 bentuk('bola',G,0,0,0,4.6,2.3,2.4,c);bentuk('bola',G,1.5,.15,0,1.9,1.4,2,hex('#24445a'));
 bentuk('halus',G,-3.4,.3,0,3.8,.45,.45,c);bentuk('halus',G,-5.3,.8,0,.6,1.5,.16,c);
 for(let i=0;i<2;i++)bentuk('kubus',mul(mul(G,geser(-5.3,.8,.22)),putarZ(t*31+i*1.57)),0,0,0,1.8,.14,.05,g);
 bentuk('tabung',G,0,1.3,0,.34,.5,.34,g);
 for(let i=0;i<2;i++)bentuk('kubus',mul(mul(G,geser(0,1.58,0)),putarY(t*23+i*1.57)),0,0,0,8.6,.05,.3,g);
 for(const s of [-1,1]){bentuk('halus',G,0,-1.45,s*.95,3.4,.14,.14,g);for(const a of [-1,1])bentuk('kubus',G,a,-1.15,s*.85,.1,.7,.1,g)}
 bentuk('bola',G,-5.4,1.6,0,.22,.22,.22,nyala((t*2|0)%2?'#ff2a2a':'#40080a'));bentuk('bola',G,2.2,-.8,0,.5,.34,.5,nyala('#f4f8ff'));
 if(tangga>0){const p=tangga*(y-.5),kayu=hex('#b08a52');
  for(const s of [-.36,.36])bentuk('kubus',G,.2+s,-1.2-p/2,1.25,.06,p,.06,kayu);
  for(let h=.25;h<p;h+=.34)bentuk('kubus',G,.2,-1.2-h,1.25,.78,.07,.09,kayu)}
}
function makhluk(x,z,t,leleh,maju){
 const d=1-leleh, goyah=leleh>0&&leleh<1?Math.sin(t*34)*.06*d:0;
 const G=mul(geser(x+goyah,0,z),skala(1+leleh*1.1,Math.max(.04,d),1+leleh*1.1)),daging=hex('#5a1620'),urat=hex('#2c0a10'),napas=Math.sin(t*4)*.06;
 for(const s of [-1,1]){bentuk('bola',G,s*.5,.7,0,.62,1.5,.66,urat);
  const L=mul(mul(G,geser(s*1.15,3.1,0)),mul(putarZ(s*(.35+maju*.2)),putarX(-maju*1.25+Math.sin(t*3+s)*.12)));
  bentuk('bola',L,0,-.8,0,.5,1.8,.5,daging);bentuk('bola',L,0,-2,0,.36,1.3,.36,urat);
  for(let i=-1;i<2;i++)bentuk('bola',L,i*.18,-2.75,.1,.09,.55,.09,hex('#d9cbb0'))}
 bentuk('bola',G,0,2.3+napas,0,1.9,2.4,1.3,daging);bentuk('bola',G,.35,2.8,.45,.8,.7,.6,urat);bentuk('bola',G,-.4,1.8,.45,.7,.9,.55,urat);
 bentuk('bola',G,0,3.85+napas,.35,1,1.05,.95,daging);
 for(const s of [-1,1])bentuk('bola',G,s*.24,4+napas,.78,.2,.13,.12,nyala('#ffd23a'));
 bentuk('bola',G,0,3.58+napas,.74,.55,.14+maju*.34,.2,hex('#120306'));
 for(let i=-2;i<=2;i++)bentuk('kubus',G,i*.1,3.66+napas+maju*.1,.85,.05,.13,.04,hex('#e8dcc0'));
 if(leleh>0){const u=halusT(leleh);bentuk('bola',IDENT,x,.04,z,1+u*6,.06,1+u*5,hex('#4a0e18'));
  for(let i=0;i<26;i++){const r=i*2.39,f=(t*.9+i*.173)%1,j=.4+(i%5)*.22;
   if(leleh<.97)bentuk('bola',IDENT,x+Math.sin(r)*j*(1+u),Math.max(.06,(1-f)*3.6*d),z+Math.cos(r)*j*(1+u),.14,.34,.14,daging);
   bentuk('bola',IDENT,x+Math.sin(r)*j*2.2*u,.08+Math.abs(Math.sin(t*3+i))*.07*(1-leleh*.6),z+Math.cos(r)*j*1.8*u,.34,.14,.34,i%3?daging:urat)}}
}

/* ----- suara ----- */
function sekali(id,f){if(!A.sudah[id]){A.sudah[id]=1;f()}}
function deru(f0,f1,lama,keras){if(!S.suara)return;try{AC=AC||new AudioContext();AC.resume();const t=AC.currentTime,o=AC.createOscillator(),g=AC.createGain(),l=AC.createBiquadFilter();o.type='sawtooth';l.type='lowpass';l.frequency.value=520;
 o.frequency.setValueAtTime(f0,t);o.frequency.exponentialRampToValueAtTime(f1,t+lama);g.gain.setValueAtTime(.001,t);g.gain.linearRampToValueAtTime(keras,t+.2);g.gain.linearRampToValueAtTime(.001,t+lama);o.connect(l).connect(g).connect(AC.destination);o.start(t);o.stop(t+lama)}catch(e){}}
function ulang(id,jeda,f){if(!(A.sudah[id]>A.t-jeda)){A.sudah[id]=A.t;f()}}

/* ----- dua adegan ----- */
const orangan=(o,extra)=>Object.assign({x:o.x,y:0,z:o.z,yaw:0,fase:0,cepat:0,pose:'',killer:false,av:o.av},extra);
function lari(p,dari,ke,u,v){ /* posisi p di antara dua titik; u 0..1 */
 p.x=dari[0]+(ke[0]-dari[0])*u;p.z=dari[1]+(ke[1]-dari[1])*u;
 if(u>0&&u<1){p.cepat=v;p.yaw=Math.atan2(ke[0]-dari[0],ke[1]-dari[1]);p.fase=A.t*(3+v*1.7)}
}
const ADEGAN={
 hutan:{lama:13,
  kamera:[[0,[3,2.3,31],[0,1.4,22]],[3,[2.4,2.1,20.5],[0,1.3,12]],[3.01,[-9,3.2,8],[-3,1,0]],[5.4,[-5,2.2,7.5],[0,1.1,0]],[7.6,[3.4,2.1,6],[0,1.2,0]],[9,[-4,2.8,6.5],[2,1,0]],[10.6,[-7,3.6,4],[14,1,0]],[13,[-9,4.6,9],[20,1,-1]]],
  teks:[[.3,3,'Gerbang sudah jauh di belakang. Jangan menoleh.'],[3.3,6,'Ada lampu di jalan raya…'],[6,8.4,'"Cepat naik!"'],[10.8,13,'Kamu berhasil keluar dari malam itu.']],
  latar:[.05,.07,.12],cahaya:[[.62,.68,.9],[.26,.28,.38]],lampu:[[0,3,2],[-15,4,-4],[15,4,-4],[0,4,14]],
  gambar(t){
   const mx=t<6.2?-34+34*halusT(di(t,2.6,6.2)):t<9.2?0:Math.pow(di(t,9.2,13),2)*46, mz=-.6, jalanMobil=t>2.6&&t<6.2||t>9.2;
   mobil(mx,mz,t,jalanMobil);
   const aku=orangan({x:0,z:24,av:A.aku});
   if(t<5.6)lari(aku,[0,24],[.2,4.6],di(t,0,5.6),5.2);
   else if(t<7.2){aku.x=.2;aku.z=4.6;aku.yaw=Math.PI;aku.kaget=0}
   else lari(aku,[.2,4.6],[-.4,.9],di(t,7.2,8.4),2.6);
   if(t<8.5)orang(aku,t);
   /* teman membuka pintu dan melambai, lalu ikut naik */
   if(t>6.3&&t<9){const tm=orangan({x:-1.7,z:1.6,av:A.teman},{yaw:.15,tunjuk:t<7.6?'lambai':''});if(t>8)lari(tm,[-1.7,1.6],[-1.3,.6],di(t,8,8.9),2.4);orang(tm,t)}
   /* Killer hanya bisa menatap dari tepi hutan */
   if(t>9.3)orang(orangan({x:.6,z:7.4,av:A.killer},{killer:true,kj:A.kj,yaw:Math.PI*.6}),t);
   if(jalanMobil)ulang('mesin',.45,()=>deru(t>9?70:95,t>9?150:60,.55,.12));
   sekali('rem',()=>0);if(t>5.6)sekali('decit',()=>desis(.6,3200,900,.18));if(t>6.4)sekali('klakson',()=>{bip(415,.25);bip(330,.25)});
   if(t>8.9)sekali('pintu',()=>desis(.14,400,90,.7));if(t>9.3)sekali('gas',()=>deru(60,210,2.6,.22));
  }},
 gedung:{lama:19,
  kamera:[[0,[1.8,2.4,27],[0,1.4,16]],[2.6,[1.4,2.2,13],[0,1.8,6]],[4.4,[-1.2,2,9],[0,1.6,0]],[5.6,[3.6,1.7,5],[-1,2,-3]],[7.2,[2.6,1.4,3.4],[-2.4,3,-4.5]],[10.2,[4.2,3,4.4],[-2.4,1,-4.5]],[11.4,[2.8,1.3,3.6],[1,2.2,0]],[12.6,[-3,1.2,3],[2,9,-8]],[14,[-7,3,2.5],[2,6,-6]],[16.6,[-9,5,3],[2,8,-7]],[19,[-10,3,4],[10,12,-18]]],
  teks:[[.3,3,'Pintu darurat Fasilitas 13.'],[5.2,8,'Sesuatu sudah menunggu di luar.'],[8.4,10.8,'Ia tidak tahan udara malam…'],[11.6,13.4,'"Lihat! Di atas!"'],[14,16.4,'"Pegang tangganya!"'],[16.8,19,'Fasilitas 13 tertinggal di bawah. Kamu selamat.']],
  latar:[.06,.08,.13],cahaya:[[.66,.72,.86],[.36,.38,.46]],lampu:[[0,3.5,8],[0,3.5,18],[-6,5,-4],[6,5,-4]],
  gambar(t){
   const buka=halusT(di(t,2.6,4.2));
   for(const s of [-1,1]){const x=s*(1.08+buka*2.3);bentuk('halus',IDENT,x,2,5.85,2.16,4,.3,hex('#6c757c'));bentuk('kubus',IDENT,x,2,6.02,1.8,.18,.04,hex('#c8a22a'))}
   bentuk('bola',IDENT,0,4.35,6.5,.4,.4,.4,nyala(t<2.6?'#ff3a3a':'#5aff8a'));
   if(t>2.6&&t<6)for(let i=0;i<14;i++){const f=(t*.8+i*.19)%1;bentuk('bola',IDENT,Math.sin(i*2.1)*2*(1+f),.2+f*1.6,5.4-f*2.6,.3+f,.3+f*.6,.3+f,hex('#8a9298'))}
   const heliY=t<12?26:t<14?26-18*halusT(di(t,11,12.7)):8+Math.pow(di(t,16.6,19),2)*9, heliX=1.4+Math.pow(di(t,16.6,19),2)*18, heliZ=-5-Math.pow(di(t,16.6,19),2)*18;
   const tangga=halusT(di(t,13.4,14.4)), naik=di(t,14.8,16.8);
   if(t>10.9)helikopter(heliX,heliY,heliZ,t,tangga);
   if(t>4.6)makhluk(-2.4,t<7.4?-7+2.4*halusT(di(t,5,7.4)):-4.6,t,di(t,8,10.8),Math.sin(Math.PI*di(t,6.4,8.6)));
   /* posisi tangga di dunia */
   const q=.35,lx=heliX+Math.cos(q)*.2+Math.sin(q)*1.25,lz=heliZ-Math.sin(q)*.2+Math.cos(q)*1.25;
   const aku=orangan({x:0,z:22,av:A.aku}), tm=orangan({x:1.6,z:22,av:A.teman});
   if(t<4)lari(aku,[0,20],[0,8],di(t,0,2.4),5);else if(t<11)lari(aku,[0,8],[.4,.6],di(t,4,5.6),3.4);else lari(aku,[.4,.6],[lx,lz],di(t,13.6,14.8),4);
   if(t>=5.6&&t<13.6){aku.yaw=t<11?Math.atan2(-2.8,-5):Math.PI*.9;aku.kaget=t>6.6&&t<6.9?.3:0}
   if(t>6.4&&t<7.4)aku.z+=halusT(di(t,6.4,7.4))*.9;else if(t>=7.4&&t<13.6)aku.z+=.9;
   if(t<4)lari(tm,[1.6,23],[1.6,9],di(t,0,2.8),5);else if(t<12)lari(tm,[1.6,9],[1.9,1.4],di(t,4,6),3.2);else lari(tm,[1.9,1.4],[lx+.5,lz+.4],di(t,13.8,15.4),4);
   if(t>=6&&t<13.8){tm.yaw=t<11?Math.atan2(-4.3,-6):Math.PI-.1;if(t>11.2&&t<13.6)tm.tunjuk='atas'}
   if(naik>0){const tinggiTangga=Math.max(0,heliY-2.6);aku.x=lx;aku.z=lz;aku.y=naik*tinggiTangga;aku.yaw=q+Math.PI;aku.panjat=A.t*7;aku.cepat=0}
   if(t>15.4){const u=di(t,15.4,17.2);tm.x=lx;tm.z=lz;tm.y=u*Math.max(0,heliY-3.8);tm.yaw=q+Math.PI;tm.panjat=A.t*7+1.6;tm.cepat=0}
   if(t<17.4){orang(aku,t);orang(tm,t)}
   if(t>2.6)sekali('pintu',()=>{desis(1.5,300,90,.6);bip(880,.12)});
   if(t>5.6)sekali('raung',()=>{deru(95,44,2,.3);desis(1.6,700,120,.5)});
   if(t>8)sekali('leleh',()=>{desis(2.6,1400,100,.45);deru(70,28,2.6,.22)});
   if(t>11)ulang('rotor',.13,()=>desis(.11,260,80,t<17?.55:.3));
  }}
};

/* ----- adegan Killer menang ----- */
const bunuh=(o,extra)=>orangan({x:0,z:0,av:o},Object.assign({killer:true,kj:A.kj},extra));
const kedip=(t,a)=>{const u=t-a;return u<0||u>.55?0:u<.08?1:u<.16?.15:u<.26?.85:Math.max(0,.6-(u-.26)*2.1)};
const guntur=()=>{desis(.14,6000,1200,.7);deru(110,26,1.8,.3);desis(1.4,500,60,.6)};
Object.assign(ADEGAN,{
 cutter:{lama:11,
  kamera:[[0,[3.2,2.6,4],[-2,1.8,-6]],[2.4,[.4,1.9,4.2],[0,2,-8]],[5.4,[0,1.85,4],[0,2,-6]],[8,[0,2.05,3.4],[0,2.15,-1]],[9.4,[0,2.15,2.9],[0,2.22,0]],[11,[0,2.18,2.75],[0,2.24,0]]],
  teks:[[.4,2.4,'Rumah itu sudah lama kosong…'],[6,8.4,'…atau setidaknya, begitu kata orang.'],[9.6,11,'The Mask Cutter menang.']],
  latar:[.015,.012,.02],cahaya:[[.34,.24,.2],[.13,.11,.15]],lampu:[[-4,2.6,-6],[3.5,1.4,-7],[1.4,2.8,3.4],[0,4.6,-4]],
  petir:t=>Math.max(kedip(t,2.6),kedip(t,4.3),kedip(t,9.25)),
  gambar(t){
   const z=t<4.2?-9.3:t<5.6?-6:-6+7.3*halusT(di(t,5.6,8.8));
   /* sosoknya hanya terlihat saat petir, lalu mulai berjalan ke arah kamera */
   if(kedip(t,2.6)>.05||kedip(t,4.3)>.05||t>5.3){const k=bunuh(A.killer,{z,yaw:0});if(t>5.6&&t<8.8){k.cepat=1.3;k.fase=t*5}if(t>8.6)k.siap=di(t,8.6,9.2)*.22+.001;orang(k,t)}
   sekali('derit',()=>deru(210,120,1.4,.1));if(t>2.6)sekali('p1',guntur);if(t>4.3)sekali('p2',guntur);if(t>9.25)sekali('p3',()=>{guntur();desis(.3,900,4000,.5)});
   if(t>5.6&&t<8.8)ulang('langkah',.6,()=>bip(70,.12));
  }},
 runner:{lama:11,
  kamera:t=>{const z=-7+1.25*Math.min(t,8.6),u=halusT(di(t,7.6,9.6));return [[3.1-2.4*u,1.9+.15*u,z+3.3-1.2*u],[-1+u,1.4+.6*u,z-.9+.9*u]]},
  teks:[[.5,3,'Dia tidak perlu berlari lagi.'],[4,7,'Setiap tembok yang disentuhnya mengingat malam ini.'],[9,11,'Runner menang.']],
  latar:[.05,.06,.1],cahaya:[[.55,.62,.82],[.2,.2,.28]],lampu:[[3.35,4,-4],[3.35,4,3],[3.35,4,10],[3.35,4,-11]],
  petir:t=>kedip(t,8.9),
  gambar(t){
   const z=-7+1.25*Math.min(t,8.6),jalan=t<8.6;
   /* bekas darah tertinggal di tembok sepanjang jalur tangannya */
   for(let s=-7,i=0;s<z;s+=.16,i++){const y=1.48+Math.sin(s*3.1)*.06+Math.sin(s*7.7)*.03;
    bentuk('bola',IDENT,-1.215,y,s,.03,.15+(i%3)*.04,.3,hex(i%4?'#8a0a14':'#5e060e'));
    if(i%5===2){const p=clamp((z-s)*.5,0,1)*(.3+(i%7)*.09);bentuk('kubus',IDENT,-1.214,y-.06-p/2,s,.02,p,.035,hex('#7a0812'));bentuk('bola',IDENT,-1.212,y-.06-p,s,.03,.08,.06,hex('#8a0a14'))}}
   const k=bunuh(A.killer,{z,yaw:0,raba:jalan});if(jalan){k.cepat=1.25;k.fase=t*5.2}
   orang(k,t);
   if(jalan){ulang('langkah',.62,()=>bip(80,.09));ulang('gesek',.5,()=>desis(.4,700,1600,.1))}
   if(t>8.9)sekali('p',guntur);
  }},
 silent:{lama:13,
  kamera:[[0,[4.8,2.1,1.4],[0,1.7,.4]],[3.4,[3.9,2,2.4],[0,1.8,.4]],[5,[3.6,2.5,3.6],[0,1.8,0]],[6.6,[2.6,2.6,5],[0,1.7,-3]],[10,[1.6,2.4,1.5],[0,1.8,-11]],[13,[.6,2.2,-1],[0,2,-13]]],
  teks:[[.5,3,'Tidak ada detak jantung. Tidak ada peringatan.'],[5.4,8,'Ia membawamu ke tempat itu.'],[10.6,13,'The Silent Death menang.']],
  latar:[.07,.05,.08],cahaya:[[.5,.4,.55],[.2,.16,.25]],lampu:[[2.4,1.6,-9],[-2.4,2.2,-6],[0,3.4,-13],[2,3,2]],
  petir:t=>kedip(t,4.6),
  gambar(t){
   const putar=halusT(di(t,5,6.2))*Math.PI, z=t<6.2?0:-10.4*di(t,6.2,11.6), yaw=putar;
   const k=bunuh(A.killer,{z,yaw,cekik:true});if(t>6.2&&t<11.6){k.cepat=1.3;k.fase=t*4.6}
   const lemas=di(t,3.6,4.8), naik=.25+.4*halusT(di(t,0,1.6));
   const v=orangan({x:Math.sin(yaw)*.86+Math.cos(yaw)*.1,z:z+Math.cos(yaw)*.86-Math.sin(yaw)*.1,av:A.korban},{y:naik,yaw:yaw+Math.PI,dicekik:1-lemas});
   orang(k,t);orang(v,t);
   for(let i=0;i<22;i++){const f=(t*.05+i*.137)%1;bentuk('bola',IDENT,(i%2?1:-1)*(1.6+(i%5)),.12,8-f*26,2.2,.22,1.4,hex('#2a2430'))}
   if(t<4.6)ulang('cekik',.55,()=>{bip(62,.14);desis(.18,900,500,.14)});
   if(t>4.6)sekali('sunyi',guntur);if(t>6.2&&t<11.6)ulang('seret',.8,()=>{bip(55,.16);desis(.5,300,140,.25)});
  }}
});

/* ----- tampilan ----- */
const lapis=document.createElement('div');lapis.id='sinema';lapis.hidden=true;lapis.innerHTML='<i></i><i></i><b></b><p></p><button type="button">Lewati ▸▸</button>';
document.head.insertAdjacentHTML('beforeend',`<style>
#sinema{position:fixed;inset:0;z-index:60;font-family:serif;color:#f1ead8}
#sinema i{position:absolute;left:0;right:0;height:11%;background:#000}#sinema i:first-child{top:0}#sinema i:nth-child(2){bottom:0}
#sinema b{position:absolute;inset:0;background:#000;pointer-events:none}
#sinema p{position:absolute;left:8%;right:8%;bottom:13%;margin:0;text-align:center;font-size:clamp(15px,4.6vh,24px);text-shadow:0 2px 8px #000,0 0 3px #000}
#sinema button{position:absolute;right:max(16px,env(safe-area-inset-right,0px));top:2%;border:1px solid #fff5;background:#0008;color:#fff;border-radius:99px;padding:6px 14px;font-size:13px}
body.sinema>*:not(canvas):not(#sinema){visibility:hidden!important}</style>`);
document.body.append(lapis);
lapis.querySelector('button').onclick=()=>akhiri(true);

function akhiri(panggil){
 if(!A)return;const s=A.selesai;A=null;lapis.hidden=true;document.body.classList.remove('sinema');if(panggil)s?.();
}
function mulai(jenis,siapa,selesai){
 A={jenis,D:ADEGAN[jenis],t:0,awal:null,sudah:{},selesai,n:0,...siapa};
 bangun(jenis);lapis.hidden=false;document.body.classList.add('sinema');
 if(A.D.petir)Lagu.setel('dekat',siapa.kj);else Lagu.setel('lobby');
}
function gambar(ms,w,h){
 if(A.awal===null)A.awal=ms;const D=A.D,t=A.t=ms-A.awal;
 const [mata,fokus]=typeof D.kamera==='function'?D.kamera(t):kameraDi(D.kamera,t), vp=mul(lensa(52*Math.PI/180,w/h),lihat(mata,fokus));
 gl.bindFramebuffer(gl.FRAMEBUFFER,null);gl.viewport(0,0,w,h);gl.enable(gl.DEPTH_TEST);gl.enable(gl.CULL_FACE);const petir=D.petir?D.petir(t):0, latar=antara(D.latar,[.55,.62,.85],petir*.85), terang=antara(D.cahaya[0],[1.5,1.65,2.1],petir), redup=antara(D.cahaya[1],[.55,.62,.9],petir);
 gl.clearColor(...latar,1);gl.clear(gl.COLOR_BUFFER_BIT|gl.DEPTH_BUFFER_BIT);
 prog=S.hd?HD:POTATO;gl.useProgram(prog.p);
 gl.uniformMatrix4fv(prog.u.uVP,false,vp);gl.uniform3fv(prog.u.uMata,mata);if(prog.u.uL)gl.uniform3fv(prog.u.uL,D.lampu.flat());gl.uniform3fv(prog.u.uK,latar);gl.uniform3fv(prog.u.uS,terang);gl.uniform3fv(prog.u.uG,redup);
 gl.uniformMatrix4fv(prog.u.uM,false,IDENT);atrib(bSin,36);gl.enableVertexAttribArray(2);gl.vertexAttribPointer(2,3,gl.FLOAT,false,36,24);gl.drawArrays(gl.TRIANGLES,0,A.n);
 atrib(bKubus,24);gl.disableVertexAttribArray(2);terikat=null;
 D.gambar(t);terikat=null;
 const teks=D.teks.find(([a,b])=>t>=a&&t<b);lapis.querySelector('p').textContent=teks?teks[2]:'';
 const potong=A.jenis==='hutan'?1-clamp(Math.abs(t-3)/.25,0,1):0;
 lapis.querySelector('b').style.opacity=Math.max(1-di(t,0,.8),di(t,D.lama-.9,D.lama-.1),potong);
 if(t>=D.lama)akhiri(true);
}
return {mulai,gambar,batal:()=>akhiri(false),aktif:()=>!!A,get t(){return A?.t},maju(d){if(A)A.awal-=d}};
})();
