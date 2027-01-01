/* ---------- bentuk mulus, karakter bergaya balok bulat dengan siku dan lutut, dan animasinya ---------- */
'use strict';

/* kubus bersudut bulat: tiap sisi dipotong lalu sudutnya dibulatkan, normalnya halus */
function jaringBulat(r,potong){
 const v=[], t=[-.5];
 for(let i=1;i<=potong;i++)t.push(-.5+r*i/potong);
 for(let i=0;i<=potong;i++)t.push(.5-r+r*i/potong);
 const sisi=[[[1,0,0],[0,0,-1],[0,1,0]],[[-1,0,0],[0,0,1],[0,1,0]],[[0,1,0],[1,0,0],[0,0,-1]],[[0,-1,0],[1,0,0],[0,0,1]],[[0,0,1],[1,0,0],[0,1,0]],[[0,0,-1],[-1,0,0],[0,1,0]]];
 const titik=(n,a,b,i,j)=>{const p=[0,1,2].map(k=>n[k]*.5+a[k]*i+b[k]*j), d=p.map(x=>clamp(x,r-.5,.5-r));let q=p.map((x,k)=>x-d[k]);const L=Math.hypot(...q)||1;q=q.map(x=>x/L);return [d.map((x,k)=>x+q[k]*r),q]};
 for(const [n,a,b] of sisi)for(let i=0;i<t.length-1;i++)for(let j=0;j<t.length-1;j++){
  if(t[i+1]-t[i]<1e-6||t[j+1]-t[j]<1e-6)continue;
  for(const [x,y] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])v.push(...titik(n,a,b,t[x],t[y]))}
 return v;
}
/* bola (jari-jari .5) dan tabung (tinggi 1) untuk pohon, batu, lampu */
function jaringBola(u,w){const v=[],P=(i,j)=>{const a=i/u*Math.PI*2,b=j/w*Math.PI-Math.PI/2,n=[Math.cos(b)*Math.sin(a),Math.sin(b),Math.cos(b)*Math.cos(a)];return [n.map(x=>x/2),n]};
 for(let i=0;i<u;i++)for(let j=0;j<w;j++)for(const [x,y] of [[i,j],[i+1,j],[i+1,j+1],[i,j],[i+1,j+1],[i,j+1]])v.push(...P(x,y));return v}
function jaringTabung(u){const v=[],P=(i,y,r)=>{const a=i/u*Math.PI*2;return [[Math.sin(a)*.5*r,y,Math.cos(a)*.5*r],[Math.sin(a),0,Math.cos(a)]]};
 for(let i=0;i<u;i++){for(const [x,y] of [[i,-.5],[i+1,-.5],[i+1,.5],[i,-.5],[i+1,.5],[i,.5]])v.push(...P(x,y,1));
  for(const s of [-.5,.5]){const n=[0,s*2,0],a=P(i,s,1)[0],b=P(i+1,s,1)[0],c=[0,s,0];for(const q of s>0?[c,a,b]:[c,b,a])v.push(q,n)}}
 return v}

const BENTUK={};
{const buat=(nama,v)=>{const b=gl.createBuffer(),f=new Float32Array(v.length*3);v.forEach((p,i)=>f.set(p,i*3));gl.bindBuffer(gl.ARRAY_BUFFER,b);gl.bufferData(gl.ARRAY_BUFFER,f,gl.STATIC_DRAW);BENTUK[nama]={b,n:v.length/2,v}};
 const kubus=[];for(let i=0;i<KUBUS.length;i+=2)kubus.push(KUBUS[i],KUBUS[i+1]);
 buat('kubus',kubus);buat('halus',jaringBulat(.18,1));buat('kepala',jaringBulat(.3,2));buat('bola',jaringBola(12,8));buat('tabung',jaringTabung(12));}
let terikat=null; /* bentuk yang sedang terpasang; dikosongkan setiap kali penyangga lain dipakai */
function bentuk(nama,M,x,y,z,w,h,d,warna){
 const B=BENTUK[nama];
 if(terikat!==B){terikat=B;gl.bindBuffer(gl.ARRAY_BUFFER,B.b);gl.vertexAttribPointer(0,3,gl.FLOAT,false,24,0);gl.vertexAttribPointer(1,3,gl.FLOAT,false,24,12)}
 gl.uniformMatrix4fv(prog.u.uM,false,mul(M,mul(geser(x,y,z),skala(w,h,d))));
 gl.vertexAttrib3fv(2,warnaPaksa||warna);gl.drawArrays(gl.TRIANGLES,0,B.n);
}
/* potongan tipis (wajah, hiasan) tetap kubus; potongan tebal dibulatkan. Mode potato: semua kubus */
function kotak(M,x,y,z,w,h,d,warna){bentuk(S.hd&&Math.min(w,h,d)>.09?'halus':'kubus',M,x,y,z,w,h,d,warna)}
/* menempelkan bentuk ke dunia yang diam (pohon, batu) */
function padat3(nama,x,y,z,w,h,d,warna,putar=0){
 const c=typeof warna==='string'?hex(warna):warna,v=BENTUK[nama].v,cs=Math.cos(putar),sn=Math.sin(putar);
 for(let i=0;i<v.length;i+=2){const p=v[i],n=v[i+1],px=p[0]*w,pz=p[2]*d;let nx=n[0]/w,ny=n[1]/h,nz=n[2]/d;const L=Math.hypot(nx,ny,nz)||1;nx/=L;ny/=L;nz/=L;
  statis.push(x+px*cs+pz*sn,y+p[1]*h,z-px*sn+pz*cs, nx*cs+nz*sn,ny,-nx*sn+nz*cs, ...c)}
}

/* ----- pose ----- */
/* sudut: x negatif = anggota badan ayun ke depan; z positif = menjauhi badan */
function pose(p,t){
 const jalan=p.cepat>.15, lari=p.cepat>3.6, ph=p.fase*.95, P={naik:0,badan:.02,putar:0,miring:0,kepala:0,
  lengan:[{x:0,y:0,z:.07,s:-.12},{x:0,y:0,z:.07,s:-.12}],kaki:[{x:0,l:.02,z:0},{x:0,l:.02,z:0}]};
 const [Lk,Lr]=P.lengan,[Kk,Kr]=P.kaki, sisi=[[Lk,Kk,Math.PI],[Lr,Kr,0]];
 if(jalan){const a=lari?1.05:.6;
  for(const [L,K,d] of sisi){const f=ph+d;K.x=-Math.sin(f)*a;K.l=Math.max(0,Math.cos(f))*a*1.35+.08;L.x=Math.sin(f)*a*(lari?.95:.75);L.s=lari?-1.45:-.3-Math.max(0,-Math.sin(f))*.3}
  P.naik=Math.abs(Math.cos(ph))*(lari?.09:.045);P.badan=lari?.24:.06;P.putar=Math.sin(ph)*(lari?.13:.07);P.miring=Math.sin(ph)*.03;P.kepala=-P.badan*.6}
 else{const n=Math.sin(t*2.1);P.naik=n*.012;P.badan=.02+n*.012;Lk.z=Lr.z=.08+n*.02}
 const k=p.killer, kj=p.kj||0;
 if(k){
  if(!jalan){P.badan=.1+Math.sin(t*1.6)*.02;Lk.z=Lr.z=.16;Lr.s=-.35;Kk.z=Kr.z=.08}
  else if(!lari||kj!==1){P.badan+=.08}
  if(kj===1&&jalan&&(p.cepat>3.2||p.frenzy>0)){ /* Runner: lari dengan kedua tangan ke atas */
   for(const [L,,d] of sisi){L.x=-2.85+Math.sin(ph+d)*.28;L.z=.3+Math.cos(ph+d)*.12;L.s=-.2}P.badan=.34;P.kepala=-.25}
  if(p.bawa){Lk.x=-2.7;Lk.z=.15;Lk.s=-.5;P.miring=.06}
  if(p.siap>0){const u=Math.min(1,p.siap/.2),g=Math.sin(t*26)*.03*u;Lr.x=Lr.x*(1-u)+(-2.95+g)*u;Lr.z=.28*u;Lr.s=-.55*u;P.putar=-.4*u;P.badan=P.badan*(1-u)-.14*u;Lk.x=Lk.x*(1-u)-.5*u;Lk.z=.35*u}
  if(p.tebas>0){const u=clamp(1-p.tebas/.4,0,1),e=Math.min(1,u*2.4),lepas=u>.7?(u-.7)/.3:0;
   Lr.x=(-2.95+2.7*e)*(1-lepas);Lr.z=.28-.5*e*(1-lepas);Lr.s=-.55+.45*e;P.putar=(-.4+.95*e)*(1-lepas);P.badan=-.14+.66*e*(1-lepas);Lk.x=.5*e;Kk.x=-.45*e;Kk.l=.5*e}
  if(p.pecah){const u=(t*1.7)%1,e=u<.6?u/.6:1-(u-.6)/.4;Kr.x=-1.5*e;Kr.l=u<.45?1.4*e:.1;P.badan=-.18*e;Lk.z=Lr.z=.5}
 }else{
  if(p.pose==='jongkok'){P.naik-=.34;P.badan=.5;P.kepala=-.4;for(const [L,K,d] of sisi){const f=jalan?Math.sin(ph+d)*.35:0;K.x=-1.15-f;K.l=1.75;L.x=-.35+f;L.s=-.7}}
  if(p.sehat===1&&p.st==='bebas'&&p.pose!=='kerja'){ /* terluka: membungkuk, memegang lengan sendiri, pincang */
   P.badan+=.24;P.kepala+=.05;P.miring+=jalan?Math.sin(ph)*.09-.05:-.05;
   Lr.x=-.62;Lr.z=-.3;Lr.y=-1.05;Lr.s=-1.55; /* tangan kanan menyilang ke lengan kiri */
   Lk.x=-.12+(jalan?Math.sin(ph+Math.PI)*.12:0);Lk.z=.02;Lk.s=-.45;
   if(jalan){Kk.x*=.55;Kk.l*=.45;P.naik-=Math.max(0,Math.sin(ph))*.06}}
  if(p.pose==='kerja'){P.naik-=.3;P.badan=.34;Kk.x=-1.35;Kk.l=1.55;Kr.x=.15;Kr.l=1.6;
   for(const [L,,d] of sisi){L.x=-1.05+Math.sin(t*11+d)*.28;L.s=-.65+Math.cos(t*9+d)*.3;L.z=.04}P.kepala=.12}
  if(p.pose==='sekarat'){for(const [L,K,d] of sisi){const f=jalan?Math.sin(p.fase*.8+d):Math.sin(t*1.4+d)*.15;L.x=-2.5+f*.55;L.s=-.55-f*.4;L.z=.25;K.x=-.1+f*.2;K.l=.3+Math.max(0,-f)*.6}P.kepala=-.55}
  if(p.st==='dibawa'){for(const [L,K,d] of sisi){const f=Math.sin(t*9+d);L.x=-.5+f*.5;L.z=.35;K.x=f*.45;K.l=.5-f*.4}}
  if(p.st==='dirantai'){const g=Math.sin(t*2.6);for(const [L,K,d] of sisi){L.x=-3.0+Math.sin(t*5+d)*.08;L.z=.12;L.s=-.1;K.x=g*.12*(d?1:-1);K.l=.25}P.kepala=.35;P.badan=g*.05}
  if(p.jp>0){const u=clamp(1-p.jp/.45,0,1),d=Math.min(1,u*2);for(const L of P.lengan){L.x=-2.1+1.4*d;L.s=-.35;L.z=.18}P.badan=.45*d;P.putar=0}
  if(p.senter||p.bidik){Lr.x=-1.55;Lr.z=0;Lr.y=0;Lr.s=-.03}
  if(p.tangkis>0){Lr.x=-1.5;Lr.z=-.25;Lr.s=-1.1;P.badan=-.05}
  if(p.segel>0){for(const L of P.lengan){L.x=-.9;L.z=-.28;L.s=-1.5}}
  if(p.kaget>0){const u=Math.min(1,p.kaget/.5);P.badan=P.badan*(1-u)-.55*u;P.kepala=-.5*u;Lk.z=1.15*u;Lr.z=1.15*u;Lk.x=Lr.x=-.7*u;Lk.s=Lr.s=-.5;P.putar=.3*u;Kr.x=-.5*u;Kr.l=.7*u}
 }
 if(p.vp>0){ /* melompati jendela atau palet: satu tangan bertumpu, kaki diangkat ke samping */
  const u=Math.sin(Math.PI*clamp(p.vp,0,1)),c=(a,b)=>a*(1-u)+b*u;
  P.badan=c(P.badan,.75);P.miring=-.35*u;P.kepala=c(P.kepala,-.5);Lr.x=c(Lr.x,-1.15);Lr.s=c(Lr.s,-.1);Lr.z=c(Lr.z,.25);Lr.y*=1-u;Lk.x=c(Lk.x,.7);Lk.z=c(Lk.z,.6);
  Kk.x=c(Kk.x,-1.5);Kk.l=c(Kk.l,1.7);Kr.x=c(Kr.x,-1.05);Kr.l=c(Kr.l,1.25);Kk.z=Kr.z=.35*u
 }
  /* adegan: melambai, menunjuk ke atas, memanjat tangga */
 if(p.tunjuk){Lr.x=p.tunjuk==='atas'?-2.75:-2.6;Lr.s=-.1;Lr.z=p.tunjuk==='lambai'?.35+Math.sin(t*11)*.3:.15;P.kepala=p.tunjuk==='atas'?-.45:0}
 if(p.panjat!==undefined){const s=Math.sin(p.panjat);Lk.x=-2.55+s*.4;Lr.x=-2.55-s*.4;Lk.s=Lr.s=-.5;Lk.z=Lr.z=.1;Kk.x=-.55-s*.5;Kk.l=1+s*.6;Kr.x=-.55+s*.5;Kr.l=1-s*.6;P.badan=.05;P.kepala=-.25;P.naik=0}
 if(p.raba){Lk.x=-.12;Lk.y=0;Lk.z=1.35+Math.sin(t*5)*.03;Lk.s=-.06;P.kepala=.08} /* menyusuri tembok */
 if(p.cekik){Lk.x=-1.92;Lk.y=0;Lk.z=-.34;Lk.s=-.06;P.badan=0;P.putar=0;P.kepala=-.06}
 if(p.dicekik!==undefined){const w=p.dicekik;for(const [L,K,d] of sisi){const f=Math.sin(t*11+d)*w;L.x=-1.9+f*.2;L.z=-.4;L.s=-1.5;K.x=f*.55;K.l=.15+Math.max(0,-f)*.9;if(w<.05){L.x=0;L.z=.08;L.s=0;K.x=0;K.l=.12}}P.kepala=w<.05?.5:-.35+Math.sin(t*13)*.07}
 return P;
}

/* menghadap +z */
function orang(p,t,cahaya){
 if(cahaya){const asli=warnaPaksa;warnaPaksa=cahaya;orang(p,t);warnaPaksa=asli;return}
 const a=p.av, P=pose(p,t);
 const rebah=p.pose==='sekarat';
 let B=mul(geser(p.x,P.naik+(p.y||0),p.z),putarY(p.yaw));
 if(p.killer){const k=Match.KILLER[p.kj||0].besar;B=mul(B,skala(k,k,k))}
 if(rebah)B=mul(B,mul(geser(0,.26,0),mul(putarX(1.45),geser(0,-.8,0))));
 else if(p.st==='dibawa')B=mul(B,mul(geser(0,.5,0),mul(putarX(1.6),geser(0,-.8,0))));
 else if(p.st==='dirantai')B=mul(B,geser(0,.7,0));
 const kulit=hex(KULIT[a.kulit]), ram=hex(CAT[a.warnaRambut]), baju=hex(BAJU_W[a.warnaAtasan]), aks=hex(CAT[a.warnaBelang]), cel=hex(BAJU_W[a.warnaCelana]), htm=hex('#0e0b10');
 if(!rebah&&!p.st?.startsWith('di')&&!warnaPaksa)bentuk('tabung',geser(p.x,(p.y||0)+.02,p.z),0,0,0,p.killer?.95:.72,.012,p.killer?.95:.72,hex('#14100a'));
 /* kaki: paha, betis, sepatu */
 for(const i of [0,1]){const s=i?1:-1,q=P.kaki[i];
  const K=mul(B,mul(geser(s*.17,.8,0),mul(putarZ(s*q.z),putarX(q.x))));
  kotak(K,0,-.2,0,.29,.46,.3,cel);
  const L=mul(K,mul(geser(0,-.4,0),putarX(q.l)));
  kotak(L,0,-.17,0,.265,.42,.28,cel);kotak(L,0,-.34,.05,.3,.15,.4,htm);
  if(a.atasan===5)kotak(L,0,-.04,.145,.18,.07,.01,kulit)}
 const T=mul(B,mul(geser(0,.8,0),mul(putarY(P.putar),mul(putarZ(P.miring),putarX(P.badan)))));
 kotak(T,0,.06,0,.58,.2,.33,cel);
 kotak(T,0,.38,0,.68,.62,.37,baju);
 if(a.atasan===0){kotak(T,0,.19,.19,.4,.18,.02,aks);for(const s of [-1,1])kotak(T,s*.07,.5,.19,.025,.2,.012,hex('#e8e2ee'));kotak(T,0,.66,-.2,.5,.18,.16,baju)}
 if(a.atasan===1)for(const y of [.18,.36,.54])kotak(T,0,y,0,.69,.085,.38,aks);
 if(a.atasan===3){kotak(T,0,.38,.19,.22,.6,.012,aks);kotak(T,0,.38,.196,.03,.6,.012,htm)}
 if(a.atasan===4){kotak(T,0,-.18,-.15,.7,.54,.11,baju);for(const s of [-1,1])kotak(T,s*.27,-.18,.13,.17,.54,.11,baju);kotak(T,0,.38,.19,.04,.6,.012,aks)}
 if(a.atasan===5){kotak(T,.12,.3,.19,.14,.07,.012,kulit);kotak(T,-.15,.48,.19,.1,.1,.012,kulit);kotak(T,0,.1,0,.69,.05,.38,aks)}
 if(p.killer){const kj=p.kj||0;
  if(kj===0){kotak(T,0,.26,.205,.46,.62,.03,hex('#5a3a26'));kotak(T,0,-.14,.2,.56,.24,.04,hex('#4a2e1e'));kotak(T,.1,.24,.225,.14,.1,.012,hex('#5a0a14'))}
  else if(kj===1){for(const y of [.14,.34])kotak(T,0,y,0,.69,.07,.38,hex('#d97a1e'));for(const s of [-1,1])kotak(T,s*.14,.44,.195,.07,.56,.02,htm)}
  else{kotak(T,0,-.34,-.1,.74,.72,.2,hex('#141218'));for(const s of [-1,1]){kotak(T,s*.3,-.3,.11,.15,.66,.17,hex('#141218'));kotak(T,s*.47,.68,0,.36,.15,.42,hex('#201c26'))}}}
 /* lengan: atas, bawah, tangan; benda dipegang di tangan kanan (indeks 1) */
 for(const i of [0,1]){const s=i?1:-1,q=P.lengan[i];
  const A=mul(T,mul(geser(s*.47,.6,0),mul(putarZ(s*q.z),mul(putarY(q.y*s),putarX(q.x)))));
  kotak(A,0,-.12,0,.24,.36,.27,baju);
  const E=mul(A,mul(geser(0,-.28,0),putarX(q.s)));
  kotak(E,0,-.11,0,.225,.3,.255,baju);kotak(E,0,-.31,0,.2,.15,.23,kulit);
  if(a.atasan===1)kotak(E,0,-.18,0,.24,.09,.27,aks);
  if(i&&p.killer)senjata(p,E);
  else if(i&&p.item)benda(p.item,E,t,p)}
 if(a.leher===1)kotak(T,0,.7,0,.34,.06,.34,htm);
 if(a.leher===2){kotak(T,0,.64,.19,.3,.035,.02,hex('#c9ccd6'));kotak(T,0,.55,.195,.035,.16,.02,hex('#c9ccd6'))}
 if(a.leher===3){kotak(T,0,.7,0,.52,.14,.46,aks);kotak(T,.14,.47,.21,.15,.4,.06,aks)}
 if(p.item==='belati'&&!(p.tangkis>0)&&!p.killer){ /* katana disarungkan di punggung */
  const K=mul(T,mul(geser(0,.34,-.24),putarZ(.7)));kotak(K,0,-.1,0,.1,.86,.07,hex('#1a1418'));kotak(K,0,.36,0,.2,.04,.12,hex('#c9a227'));kotak(K,0,.5,0,.07,.24,.07,hex('#3a1014'))}
 const H=mul(T,mul(geser(0,.72,0),mul(putarX(P.kepala),geser(0,.27,0))));
 if(S.hd)bentuk('kepala',H,0,0,0,.56,.54,.52,kulit);else kotak(H,0,0,0,.56,.54,.52,kulit);
 const mata=a.wajah===4?nyala('#ff4a5e'):htm;
 for(const s of [-1,1]){kotak(H,s*.11,0,.262,.08,a.wajah===1?.045:.09,.012,mata);if(a.wajah===0){kotak(H,s*.11,.055,.263,.12,.025,.012,htm);kotak(H,s*.165,.035,.263,.03,.05,.012,htm)}if(a.wajah===1)kotak(H,s*.11,.035,.263,.12,.02,.012,htm)}
 if(a.wajah===2)kotak(H,0,-.15,.02,.58,.24,.53,htm);else kotak(H,0,-.15,.262,.12,.025,.012,hex('#8d4a44'));
 if(a.wajah===3)kotak(H,-.13,-.1,.264,.12,.06,.012,hex('#e8d2a6'));
 if(p.killer){const kj=p.kj||0;
  if(kj===0){const goni=hex('#9a7a4a');bentuk('kepala',H,0,.02,0,.63,.63,.59,goni);bentuk('tabung',H,0,-.3,0,.46,.08,.44,hex('#3a2a18'));
   for(const s of [-1,1])for(const m of [-.75,.75])kotak(mul(H,mul(geser(s*.13,.06,.298),putarZ(m))),0,0,0,.17,.035,.012,htm);
   kotak(H,0,-.14,.298,.3,.025,.012,htm);for(const x of [-.12,-.04,.04,.12])kotak(H,x,-.14,.3,.02,.09,.012,htm);bentuk('bola',H,.04,.34,0,.3,.16,.3,goni);return}
  if(kj===1){bentuk('kepala',H,0,-.02,.2,.52,.48,.2,hex('#23262c'));for(const s of [-1,1]){bentuk('bola',H,s*.13,.06,.3,.18,.16,.08,hex('#55606a'));bentuk('bola',H,s*.13,.06,.33,.1,.09,.05,nyala('#ff9a2a'))}
   bentuk('tabung',mul(H,mul(geser(0,-.16,.33),putarX(1.57))),0,0,0,.18,.14,.18,hex('#3a3f46'))}
  else{bentuk('kepala',H,0,0,.2,.56,.58,.17,hex('#cfcbd4'));kotak(H,0,0,.29,.035,.42,.012,nyala('#ff2d3d'));
   for(const s of [-1,1]){kotak(H,s*.12,.02,.288,.13,.05,.012,htm);kotak(H,s*.2,.33,0,.08,.2,.1,hex('#2c2a32'))}return}}
 /* rambut */
 const r=a.rambut, kp=a.kepala;
 if(kp!==3){
  if(r!==5){kotak(H,0,.28,-.01,.62,.15,.58,ram);kotak(H,0,.08,-.27,.6,.44,.12,ram);for(const s of [-1,1])kotak(H,s*.285,.12,-.05,.09,.34,.44,ram)}
  if(r===0){kotak(H,.07,.21,.25,.48,.15,.11,ram);kotak(H,.17,.08,.27,.24,.16,.07,ram);kotak(H,.23,-.04,.27,.11,.11,.07,ram)}
  if(r===1)for(const [x,y,z,s] of [[-.22,.39,.1,-.5],[0,.43,0,0],[.22,.39,.05,.5],[-.12,.39,-.2,-.3],[.15,.38,-.2,.3]])kotak(mul(H,mul(geser(x,y,z),putarZ(-s))),0,0,0,.14,.23,.14,ram);
  if(r===2){kotak(H,0,-.3,-.26,.6,.52,.13,ram);for(const s of [-1,1])kotak(H,s*.3,-.2,.08,.1,.5,.16,ram);kotak(H,0,.22,.25,.5,.11,.1,ram)}
  if(r===3)kotak(H,0,.24,.24,.54,.1,.1,ram);
  if(r===4){kotak(H,0,.22,.25,.52,.11,.1,ram);for(const s of [-1,1]){bentuk('bola',H,s*.4,.05,-.08,.22,.24,.22,ram);kotak(H,s*.44,-.24,-.08,.14,.4,.14,ram);kotak(H,s*.33,.16,-.08,.08,.08,.2,aks)}}
  if(r===5){kotak(H,0,.36,-.02,.13,.22,.52,ram);kotak(H,0,.27,-.02,.56,.06,.5,hex('#4a3a3a'))}
  if(r===6){kotak(H,-.15,.19,.25,.3,.19,.1,ram);kotak(H,.15,.19,.251,.3,.19,.1,aks);kotak(H,.21,.04,.27,.16,.14,.07,aks)}
 }
 if(kp===1){bentuk('kepala',H,0,.34,-.02,.64,.24,.6,aks);kotak(H,0,.26,-.02,.66,.08,.62,htm)}
 if(kp===2){kotak(H,0,.38,-.04,.7,.07,.12,htm);for(const s of [-1,1]){bentuk('bola',H,s*.33,.02,-.04,.17,.27,.25,htm);kotak(H,s*.41,.02,-.04,.012,.14,.12,aks)}}
 if(kp===3){kotak(H,0,.31,-.02,.69,.14,.64,baju);kotak(H,0,0,-.3,.69,.66,.14,baju);for(const s of [-1,1])kotak(H,s*.32,0,-.02,.11,.66,.62,baju);kotak(H,.1,.2,.26,.34,.1,.06,ram)}
 if(kp===4)for(const s of [-1,1]){kotak(H,s*.2,.42,.05,.1,.16,.1,hex('#8a1020'));kotak(H,s*.24,.53,.05,.07,.1,.07,hex('#c41b30'))}
 if(kp===5){const em=hex('#e0b53a');kotak(H,0,.38,0,.54,.08,.5,em);for(const [x,h] of [[-.22,.16],[-.07,.1],[.08,.19],[.22,.07]])kotak(H,x,.42+h/2,.22,.08,h,.05,em)}
}
/* senjata killer di tangan; E = sendi siku, tangan di y -.31, bilah mengarah +z */
function senjata(p,E){
 const kj=p.kj||0, besi=hex('#aab0bc'), gagang=hex('#2a2016'), merah=p.rage>0||p.frenzy>0||p.buru>0?nyala('#ff2d3d'):hex('#7a0a14');
 if(kj===0){kotak(E,0,-.33,.14,.085,.085,.36,gagang);kotak(E,0,-.27,.52,.06,.36,.46,besi);kotak(E,0,-.45,.52,.065,.05,.46,merah)}
 else if(kj===1){kotak(E,0,-.33,.12,.075,.075,.26,gagang);kotak(E,0,-.33,.46,.05,.12,.44,besi);kotak(E,0,-.385,.46,.055,.025,.44,merah)}
 else{kotak(E,0,-.33,.34,.07,.07,.82,gagang);kotak(E,0,-.17,.76,.06,.4,.1,besi);kotak(E,0,.02,.6,.055,.09,.38,besi);kotak(E,0,.02,.41,.05,.06,.1,merah)}
}
/* model item di tangan Survivor */
function benda(it,E,t,p){
 const htm=hex('#17141b'),besi=hex('#aab0bc');
 if(it==='belati'){if(!(p.tangkis>0))return;const K=mul(E,geser(0,-.32,.02));kotak(K,0,0,-.02,.07,.07,.26,hex('#3a1014'));bentuk('tabung',mul(K,mul(geser(0,0,.13),putarX(1.57))),0,0,0,.18,.035,.18,hex('#c9a227'));
  kotak(K,0,.01,.62,.035,.085,.96,nyala('#dfe8ff'));kotak(K,0,.05,1.12,.03,.05,.1,nyala('#ffffff'))}
 else if(it==='radar'){kotak(E,0,-.36,.14,.22,.14,.3,hex('#2f4a2a'));kotak(E,0,-.285,.16,.16,.012,.16,Math.sin(t*8)>0?nyala('#8ee58a'):hex('#1a5a2a'));bentuk('tabung',E,.07,-.22,.04,.03,.2,.03,besi);bentuk('bola',E,.07,-.11,.04,.06,.06,.06,nyala('#ff3344'))}
 else if(it==='senter'){const K=mul(E,mul(geser(0,-.32,.12),putarX(1.57)));bentuk('tabung',K,0,0,0,.11,.34,.11,htm);bentuk('tabung',K,0,.2,0,.19,.1,.19,besi);bentuk('tabung',K,0,.256,0,.15,.015,.15,p.senter?nyala('#fff6c0'):hex('#8a8a6a'))}
 else if(it==='pistol'){kotak(E,0,-.3,.2,.09,.11,.38,hex('#3a3f46'));kotak(E,0,-.4,.06,.08,.18,.1,hex('#5a3a26'));bentuk('tabung',mul(E,mul(geser(0,-.3,.44),putarX(1.57))),0,0,0,.06,.12,.06,htm);bentuk('bola',E,0,-.3,.18,.13,.13,.13,besi)}
 else if(it==='adrenalin'){const K=mul(E,mul(geser(0,-.34,.14),putarX(1.57)));bentuk('tabung',K,0,0,0,.08,.26,.08,hex('#d9e4ea'));bentuk('tabung',K,0,0,0,.084,.14,.084,nyala('#7dffb0'));bentuk('tabung',K,0,.19,0,.018,.14,.018,besi);bentuk('tabung',K,0,-.16,0,.11,.03,.11,htm)}
 else if(it==='perban'){const K=mul(E,mul(geser(0,-.34,.1),putarZ(1.57)));bentuk('tabung',K,0,0,0,.18,.16,.18,hex('#e8e2d4'));bentuk('tabung',K,0,0,0,.07,.17,.07,hex('#8a1a20'))}
 else if(it==='portal'){bentuk('bola',E,0,-.38,.1,.2,.2,.2,nyala('#b04dff'));for(let i=0;i<4;i++){const r=t*5+i*1.57;bentuk('bola',E,Math.sin(r)*.16,-.38+Math.cos(r)*.16,.1,.05,.05,.05,nyala('#e2b8ff'))}}
 else if(it==='monyet'){const c=hex('#5a3a22');kotak(E,0,-.42,.08,.14,.14,.14,c);for(let i=-1;i<=1;i++)kotak(E,i*.055,-.53,.09,.04,.12,.05,c)}
 else if(it==='bayangan'){const K=mul(E,mul(geser(0,-.34,.08),putarZ(1.57)));bentuk('tabung',K,0,0,0,.11,.3,.11,hex('#2a2440'));for(const y of [-.16,.16])bentuk('tabung',K,0,y,0,.14,.04,.14,hex('#c9a227'))}
}
/* tangan dan senjata Killer dilihat dari mata sendiri */
function tanganPertama(p,mata,arah,pi,t){
 const B=mul(geser(mata[0],mata[1],mata[2]),mul(putarY(arah),putarX(pi)));
 const a=p.av, baju=hex(BAJU_W[a.warnaAtasan]), kulit=hex(KULIT[a.kulit]), jalan=p.cepat>.15, ph=p.fase*.95, runner=p.kj===1&&jalan&&(p.cepat>3.2||p.frenzy>0);
 for(const s of [-1,1]){ /* s=-1 = kanan layar */
  const kanan=s<0;if(kanan&&p.bawa)continue; /* sisi kanan dikosongkan supaya Survivor yang digendong terlihat */
  let x=s*.42,y=-.46+(jalan?Math.sin(ph*2+s)*.025:Math.sin(t*2)*.008),z=.5,rx=-.12,rz=0;
  if(jalan){z+=Math.sin(ph+(kanan?0:Math.PI))*.09}
  if(runner){y=-.02+Math.sin(ph+(kanan?0:Math.PI))*.12;x=s*.5;rx=-1.15}
  if(kanan&&p.siap>0){const u=Math.min(1,p.siap/.2);x=x*(1-u)-.4*u;y=y*(1-u)+.02*u+Math.sin(t*26)*.006;z=z*(1-u)+.42*u;rx=rx*(1-u)-1.25*u}
  if(kanan&&p.tebas>0){const u=clamp(1-p.tebas/.4,0,1),e=Math.min(1,u*2.4),lepas=u>.7?(u-.7)/.3:0,k=e*(1-lepas);
   x=-.4+.55*k;y=(.02-.66*e)*(1-lepas)-.46*lepas;z=.42+.3*k;rx=(-1.25+2.0*e)*(1-lepas)-.12*lepas;rz=-.6*k}
  const A=mul(B,mul(geser(x,y,z),mul(putarZ(rz),putarX(rx))));
  kotak(A,0,0,-.22,.17,.18,.5,baju);kotak(A,0,0,.1,.15,.16,.18,kulit);
  if(kanan){ /* gagang tegak condong ke depan supaya bilah terlihat */
   const E=mul(A,mul(geser(0,.02,.12),mul(putarX(-.85),geser(0,.31,0))));senjata(p,E)}
 }
}
