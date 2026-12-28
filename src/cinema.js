
/* ---------- intro sinematik: awal mula peperangan (2 menit, tahan untuk skip) ---------- */
const INTRO_FILE='__INTRO__', CINE_LEN=120, HOLD=1.2;
let cine=null;
const SCENES=[[0,'Dahulu, Kerajaan Eclipeage hidup dalam damai.'],[9,'Rakyatnya bekerja di bawah langit senja yang hangat.'],
 [18,'Gem ungu mengalir dari tambang-tambang kerajaan,'],[27,'dan Patung Penjaga berdiri melindungi negeri.'],
 [36,'Sampai suatu malam, gerhana menelan matahari.'],[45,'Tanah bergetar. Sesuatu bangun dari kegelapan.'],
 [54,'Pasukan monster bangkit dari Hutan Kelam,'],[63,'dipimpin Golem Arang yang haus kehancuran.'],
 [72,'Namun kerajaan tidak tinggal diam.'],[81,'Pedang, pemanah, perisai, dan penyihir bersatu.'],
 [90,'"Demi kerajaan!"'],[98,'Dua pasukan berlari menuju satu sama lain...'],
 [106,'PERANG PUN DIMULAI!'],[116,'']];
function startCinema(){
 audio();ui.innerHTML='';screen='cinema';
 cine={t:0,hold:0,holding:false,music:null};
 if(INTRO_FILE){cine.music=new Audio(INTRO_FILE);cine.music.volume=S.bgm;cine.music.play().catch(()=>{})}
}
function endCinema(){if(!cine)return;cine.music?.pause();cine=null;show('title');showLoading(2.2,'Memuat kerajaan')}
const actor=(k,x,face,anim,mv,extra)=>({k,x,face,anim,mv:mv?1:0,swing:0,y:0,flash:0,skin:'none',lane:0,team:1,t:0,cd:1,...extra});
function place(a,fn,y,size=1){g.save();g.translate(a.x,y);g.scale(size,size);fn(a);g.restore()}
const ease=v=>{v=clamp(v,0,1);return v*v*(3-2*v)};
function drawCinema(dt){
 const c=cine;c.t+=dt;const t=c.t;
 if(c.holding){c.hold+=dt;if(c.hold>=HOLD)return endCinema()}else c.hold=Math.max(0,c.hold-dt*3);
 if(t>=CINE_LEN)return endCinema();
 if(c.music){c.music.volume=S.bgm;if(document.hidden)c.music.pause();else if(c.music.paused&&!c.music.ended)c.music.play().catch(()=>{})}
 const s=Math.max(.6,Math.min(H/440,W/640)), gy=H*(H>W?.66:.76), vw=W/s;
 const keepSc=sc,keepOy=oy;sc=s;oy=gy-GY*s;sky(t*14);sc=keepSc;oy=keepOy;
 /* gerhana dan langit gelap */
 const dark=ease((t-36)/12)*(1-ease((t-100)/10)*.5);
 if(dark>0){g.globalAlpha=dark*.55;B(0,0,W,H,'#0a0018');g.globalAlpha=1;const sx=W*.72,sy=gy-150*s;g.globalAlpha=dark*.5;C(sx,sy,62*s,'#ff5a3c');g.globalAlpha=1;C(sx+(1-ease((t-36)/8))*130*s,sy,46*s,'#0a0614')}
 B(0,gy-4,W,H-gy+4,'#1c1019');B(0,gy-4,W,6,'#5a3a2e');
 g.save();
 const shake=(t>45&&t<54)?3:(t>106&&t<116)?6:0;
 g.translate((R()-.5)*shake,(R()-.5)*shake);
 g.translate(0,gy);g.scale(s,s);
 const ph=t*9, stat=(x,mine,k)=>{g.save();g.translate(0,-GY);statue(x,mine,1,k);g.restore()};
 if(t<36){
  stat(vw*.16,true,1.15);
  if(t>=16)for(let i=0;i<3;i++){const x=vw*.62+i*46;P([[x-26,0],[x-14,-26],[x+4,-18],[x+16,-30],[x+28,0]],'#57495a');gem(x-9,-17,7);gem(x+12,-20,9)}
  for(let i=0;i<4;i++){const span=vw*.5,p=((t*38+i*span/2)%(span*2)),dir=p<span?1:-1,x=vw*.28+(p<span?p:span*2-p);
   place(actor('miner',x,dir,ph+i*2,true,{carry:dir<0&&t>16?30:0}),soldier,0)}
 }else if(t<54){
  stat(vw*.16,true,1.15);
  for(let i=0;i<4;i++)place(actor('miner',vw*.34+i*vw*.09,1,t*2+i,false),soldier,0);
  /* mata merah di kegelapan */
  const n=ease((t-45)/8);for(let i=0;i<9;i++){const x=vw*(.68+(i*37%30)/100),y=-20-(i*53%70);if(i/9<n&&Math.sin(t*2+i*4)>-.85){C(x,y,3,'#ff5a3c');C(x+11,y,3,'#ff5a3c')}}
 }else if(t<72){
  const adv=ease((t-54)/18);
  for(let i=13;i>=0;i--){const x=vw*1.05+i*42-adv*vw*.72;if(x<vw+80)place(actor(i%4===3?'toad':'shroom',x,-1,ph*.8+i,true),monster,(i%3)*7-7,1.1)}
  if(t>62)place(actor('brute',vw*1.15-ease((t-62)/10)*vw*.42,-1,t*4,true),monster,6,1.35);
 }else if(t<90){
  stat(vw*.1,true,1.15);
  const kinds=['giant','spear','sword','sword','archer','mage','spear','sword','archer'];
  kinds.forEach((k,i)=>{const goal=vw*.24+i*vw*.082,arrive=ease((t-72-i*.7)/6),x=-90+(goal+90)*arrive;
   const a=actor(k,x,1,ph+i,arrive<1);if(t>85&&Math.sin(t*5)>0&&k!=='archer')a.swing=.15;place(a,soldier,(i%2)*10-5)});
 }else if(t<106){
  const meet=ease((t-90)/16);
  ['sword','spear','sword','archer','giant','mage','sword'].forEach((k,i)=>{const x=-60-i*48+meet*(vw*.5+90);place(actor(k,x,1,ph*1.6+i,true),soldier,(i%3)*7-7)});
  ['shroom','toad','shroom','brute','shroom','toad','shroom'].forEach((k,i)=>{const x=vw+60+i*48-meet*(vw*.5+90);place(actor(k,x,-1,ph*1.4+i,true),monster,(i%3)*7-7)});
 }else if(t<116){
  const mid=vw*.5;
  ['sword','spear','sword','archer','giant','mage','sword'].forEach((k,i)=>{const a=actor(k,mid-25-i*40+Math.sin(t*6+i)*9,1,ph+i,true);const p=(t*2.2+i*.37)%1;if(p<.5)a.swing=.3*(1-p*2);place(a,soldier,(i%3)*7-7)});
  ['shroom','toad','shroom','brute','shroom','toad','shroom'].forEach((k,i)=>{place(actor(k,mid+30+i*40+Math.sin(t*5+i*2)*10,-1,ph+i,true,{swing:Math.sin(t*9+i)>.5?.2:0}),monster,(i%3)*7-7)});
  for(let i=0;i<7;i++){const p=(t*1.7+i*.31)%1,x=mid+Math.sin(i*91+Math.floor(t*1.7+i*.31)*13)*150;g.globalAlpha=1-p;C(x,-30-(i*29%60),6+p*26,i%3?'#ffd27a':'#66e0e8');g.globalAlpha=1}
  for(let i=0;i<6;i++){const p=(t*.9+i/6)%1;L(vw*.1+p*vw*.6,-70-Math.sin(p*Math.PI)*90,vw*.1+p*vw*.6+18,-70-Math.sin((p+.02)*Math.PI)*90,'#f6f1e2',2)}
 }
 g.restore();emberFx();
 /* bilah sinema, narasi, judul */
 const bar=H*.11;B(0,0,W,bar,'#000');B(0,H-bar,W,bar,'#000');
 const i=SCENES.reduce((a,x,n)=>t>=x[0]?n:a,0),[from,text]=SCENES[i],to=SCENES[i+1]?.[0]??CINE_LEN;
 g.textAlign='center';g.textBaseline='middle';
 if(t<116&&text){
  g.globalAlpha=Math.min(1,(t-from)/.8,(to-t)/.8);
  const big=t>=106;g.font=`700 ${big?Math.min(46,W/11):Math.min(20,W/24)}px ${big?'Grenze Gotisch, Georgia, serif':'Chakra Petch, sans-serif'}`;
  const lines=[''];for(const w of text.split(' ')){const n=(lines[lines.length-1]+' '+w).trim();if(g.measureText(n).width>W-40&&lines[lines.length-1])lines.push(w);else lines[lines.length-1]=n}
  const lh=big?48:26;lines.forEach((l,n)=>{const y=bar+30+n*lh;g.fillStyle='#000c';g.fillText(l,W/2+2,y+2);g.fillStyle=big?'#ffc43d':'#f6f1e2';g.fillText(l,W/2,y)});
  g.globalAlpha=1;
 }
 if(t>=116){g.globalAlpha=Math.min(1,(t-116)*1.5);B(0,0,W,H,'#000c');g.font=`900 ${Math.min(72,W/8)}px Grenze Gotisch, Georgia, serif`;g.fillStyle='#ffc43d';g.fillText('PERANG PATUNG',W/2,H*.46);g.font='700 14px Chakra Petch, sans-serif';g.fillStyle='#f6f1e2';g.fillText('ECLIPEAGE STUDIO',W/2,H*.46+Math.min(52,W/11));g.globalAlpha=1}
 /* petunjuk skip */
 const px=W-30,py=H-bar/2;
 g.textAlign='right';g.font='700 12px Chakra Petch, sans-serif';g.fillStyle='#f6f1e2';g.fillText('Ketuk & tahan untuk skip',px-22,py);
 g.lineWidth=4;g.strokeStyle='#ffffff40';g.beginPath();g.arc(px,py,11,0,7);g.stroke();
 g.strokeStyle='#ffc43d';g.beginPath();g.arc(px,py,11,-1.57,-1.57+6.283*Math.min(1,c.hold/HOLD));g.stroke();
 g.textBaseline='alphabetic';g.textAlign='left';
}
const holdSkip=v=>{if(cine)cine.holding=v};
addEventListener('pointerdown',()=>holdSkip(true));
for(const n of ['pointerup','pointercancel','blur'])addEventListener(n,()=>holdSkip(false));
addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'||e.key==='Escape')holdSkip(true)});
addEventListener('keyup',()=>holdSkip(false));
addEventListener('contextmenu',e=>{if(cine)e.preventDefault()});
