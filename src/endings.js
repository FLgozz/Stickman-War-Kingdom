
/* ---------- runtuhnya patung, Malaikat & Iblis, lima ending, dan galeri ---------- */
const BOSS_FILE='__BOSS__', SAD_FILE='__SAD__', HAPPY_FILE=MENU_FILE;
const ENDINGS={
 normal:{name:'Normal Ending',hint:'Menangkan Campaign atau Tournament setelah kalah 1 sampai 7 kali.'},
 happy:{name:'Happy Ending',hint:'Menangkan tanpa pernah kalah.'},
 bad:{name:'Bad Ending',hint:'Menangkan setelah kalah 8 kali atau lebih.'},
 true:{name:'True Ending',hint:'Ada sesuatu di langit...'},
 angel:{name:"Heaven's Angel Ending",hint:'Sebuah angka rahasia memanggil dua penguasa.'}};
S.end=S.end||{};
const fmt=s=>`${s/60|0}:${String(s%60|0).padStart(2,'0')}`;
function unlock(id){
 const old=S.end[id], t=G?Math.round(G.time):0;
 S.end[id]={t:old?Math.min(old.t,t):t,mode:G?G.mode:'campaign',lvl:G?G.lvl:0};save();
 return !old;
}

/* patung runtuh */
function statueFall(x,mine,ratio,p){
 const c=mine?'#8d93a8':'#6a5266',e=Math.min(1,p*p);
 g.save();g.beginPath();g.rect(x-200,GY-400,400,400);g.clip();
 g.translate(x+(p<.9?(R()-.5)*9:0),GY+e*130);g.rotate((mine?-1:1)*e*.7);g.translate(-x,-GY);
 if(p<1)statue(x,mine,ratio*(1-p));
 g.restore();
 for(let i=0;i<26;i++){const q=clamp(p*1.5-(i%7)*.05,0,1),dx=(i*37%100-50)*2.2*q,sy=GY-40-(i*53%130),y=Math.min(GY-5,sy+q*q*(GY-sy+40));
  g.save();g.translate(x+dx,y);g.rotate(q*(i%5-2)*2);if(q>.02)B(-7,-6,9+i%8,8+i%6,i%3?c:'#4a4e66');g.restore()}
 for(let i=0;i<9;i++){const q=clamp(p*1.4-.2,0,1);g.globalAlpha=(1-q*.7)*Math.min(1,p*4)*.55;C(x+(i-4)*24*(.5+q),GY-10-(i%3)*14*q,12+q*30,'#b9a99a')}
 g.globalAlpha=1;
}
let trumpet=null;
function fanfare(win){
 stopFanfare();const k=win?'win':'lose';
 if(!AC||!BUF[k])return;
 const s=AC.createBufferSource(),v=AC.createGain();s.buffer=BUF[k];v.gain.value=Math.min(1,S.sfx*1.2);s.connect(v);v.connect(AC.destination);s.start();trumpet=s;
}
function stopFanfare(){try{trumpet?.stop()}catch(e){}trumpet=null}
function collapse(win,then){
 fanfare(win);
 const g_=G;G.collapse={mine:!win,t:0,then:()=>{if(G===g_)then()}};
 sfx.boom();
}
function collapseTick(dt){
 const c=G&&G.collapse;if(!c)return;
 const before=c.t;c.t+=dt;
 if((before/.45|0)!==(c.t/.45|0)&&c.t<2.2)sfx.boom();
 if(c.t>=3&&c.then){const f=c.then;c.then=null;f()}
}

/* ---------- pertarungan Malaikat & Iblis ---------- */
E.angel={hp:9000,dmg:45,rg:250,sp:22,cd:1.8,gold:200};
E.devil={hp:9500,dmg:60,rg:90,sp:26,cd:2,gold:200};
function startBoss(){
 if(!G||G.over||G.pvp||G.boss||G.mode==='zombie')return;
 G.boss=true;G.spawnQ=[];G.next=Infinity;G.order='attack';G.my.hp=G.my.max;G.gold+=2000;G.mana+=500;G.allyT=4;
 for(const u of G.units)if(u.team<0){u.team=1;u.mon=true;u.face=1;u.stun=0}
 G.tower={p:0,owner:0};
 for(const [k,x] of [['angel',1750],['devil',1950]]){const u=spawn(k,-1,x);u.max=u.hp=E[k].hp;u.dmg=E[k].dmg;u.sp=E[k].sp;u.lane=k==='angel'?-6:6}
 say('Malaikat dan Iblis turun! Monster kini sekutumu!');sfx.boom();buildHud();
}
function bossTick(dt){
 if(!G.boss)return;
 if((G.allyT-=dt)<=0){G.allyT=7;for(let i=0;i<3;i++){const u=spawn(i===2?'toad':'shroom',-1,MYBASE+40+i*25);u.team=1;u.mon=true;u.face=1}}
 if(!G.units.some(u=>(u.k==='angel'||u.k==='devil')&&u.hp>0)){
  G.over=true;release();const first=unlock('angel');S.gems+=300;S.pts+=3;save();
  playEnding('angel',()=>resultScreen(true,'Malaikat dan Iblis telah dikalahkan.',300,3,first?'angel':'angel'));
 }
}
function bossArt(u){
 const t=clock*3, sw=u.swing>0?1:0;
 g.save();g.scale(-u.face,1); /* menghadap kiri saat face=-1 */
 g.translate(0,Math.sin(t)*6-18);
 if(u.k==='angel'){
  for(const d of [-1,1])for(let i=0;i<4;i++)P([[d*14,-120],[d*(92-i*12),-170+i*30+Math.sin(t)*10],[d*(46-i*6),-92+i*18]],i%2?'#e6ecff':'#fff');
  P([[-34,0],[-17,-112],[17,-112],[34,0]],'#f4ecd2');L(0,-108,0,-4,'#e8c25a',5);C(0,-134,21,'#ffe3c4');
  g.strokeStyle='#ffd84a';g.lineWidth=5;g.beginPath();g.ellipse(0,-165,25,7,0,0,7);g.stroke();
  C(-9,-134,3,'#3a6cff');C(5,-134,3,'#3a6cff');L(-22,-95,-52-sw*8,-72,'#f4ecd2',9);L(-52-sw*8,-20,-52-sw*8,-150,'#ffd84a',5);C(-52-sw*8,-155,11+sw*5,'#fff6b0');
 }else{
  for(const d of [-1,1])P([[d*14,-115],[d*96,-175+Math.sin(t)*10],[d*80,-118],[d*92,-90],[d*60,-96],[d*56,-62],[d*26,-88]],'#3a0b16');
  L(-14,-40,-24,0,'#5b0f14',15);L(14,-40,24,0,'#5b0f14',15);P([[-32,-34],[-42,-112],[42,-112],[32,-34]],'#8a1822');C(0,-132,23,'#a81f2a');
  P([[-20,-146],[-40,-184],[-4,-156]],'#1a0a10');P([[20,-146],[40,-184],[4,-156]],'#1a0a10');C(-10,-134,4,'#ffd23a');C(6,-134,4,'#ffd23a');P([[-13,-119],[-5,-111],[2,-119],[9,-111],[14,-119]],'#1a0a10');
  g.save();g.translate(-40,-90);g.rotate(sw?-1.7:-.4);L(0,30,0,-80,'#2a1a1f',6);L(-18,-72,18,-72,'#ff6a1a',6);for(const d of [-18,0,18])L(d,-72,d,-98,'#ff6a1a',5);g.restore();
 }
 g.restore();
}

/* ---------- cutscene ---------- */
let movie=null;
function playMovie(scenes,done,music){
 movie?.audio?.pause();paused=!!G;$('#hud').hidden=true;ui.innerHTML='';loading=0;loadEl?.remove();loadEl=null;
 movie={scenes,done,i:0,t:0,hold:0,holding:false,audio:null,file:''};
 movieMusic(scenes[0].music??music??'');movie.base=music??'';
}
function movieMusic(f){
 if(!movie||movie.file===f)return;movie.audio?.pause();movie.file=f;movie.audio=null;
 if(f){movie.audio=new Audio(f);movie.audio.loop=true;movie.audio.volume=S.bgm;movie.audio.play().catch(()=>{})}
}
function endMovie(){if(!movie)return;const m=movie;m.audio?.pause();movie=null;m.done()}
function caption(text,y,a,size){
 if(!text)return;g.globalAlpha=a;g.textAlign='center';g.textBaseline='middle';g.font=`700 ${size||Math.min(20,W/24)}px Chakra Petch, sans-serif`;
 const lines=[''];for(const w of text.split(' ')){const n=(lines[lines.length-1]+' '+w).trim();if(g.measureText(n).width>W-40&&lines[lines.length-1])lines.push(w);else lines[lines.length-1]=n}
 lines.forEach((l,i)=>{g.fillStyle='#000d';g.fillText(l,W/2+2,y+i*27+2);g.fillStyle='#fff3da';g.fillText(l,W/2,y+i*27)});
 g.globalAlpha=1;g.textAlign='left';g.textBaseline='alphabetic';
}
function drawMovie(dt){
 const m=movie,sc_=m.scenes[m.i];m.t+=dt;
 if(m.holding){m.hold+=dt;if(m.hold>=HOLD)return endMovie()}else m.hold=Math.max(0,m.hold-dt*3);
 if(m.audio)m.audio.volume=S.bgm;
 const bar=H*.1,a=clamp(Math.min(m.t/.7,(sc_.dur-m.t)/.7),0,1);
 B(0,0,W,H,'#000');
 if(sc_.art){
  drawScene(sc_.art,m.t,clamp(m.t/sc_.dur,0,1),W,H);
  g.globalAlpha=1-a;B(0,0,W,H,'#000');g.globalAlpha=1;
  B(0,0,W,bar,'#000');B(0,H-bar,W,bar,'#000');caption(sc_.text,bar+26,a);
 }else caption(sc_.text,H*.46,a,Math.min(30,W/16));
 const px=W-30,py=H-bar/2;g.textAlign='right';g.textBaseline='middle';g.font='700 12px Chakra Petch, sans-serif';g.fillStyle='#f6f1e2';g.fillText('Tahan untuk skip',px-22,py);
 g.lineWidth=4;g.strokeStyle='#ffffff40';g.beginPath();g.arc(px,py,11,0,7);g.stroke();g.strokeStyle='#ffc43d';g.beginPath();g.arc(px,py,11,-1.57,-1.57+6.283*Math.min(1,m.hold/HOLD));g.stroke();
 g.textAlign='left';g.textBaseline='alphabetic';
 if(m.t>=sc_.dur){m.i++;m.t=0;if(m.i>=m.scenes.length){m.i--;return endMovie()}const n=m.scenes[m.i];movieMusic(n.music??m.base)}
}
const movieHold=v=>{if(movie)movie.holding=v};
addEventListener('pointerdown',()=>movieHold(true));
for(const n of ['pointerup','pointercancel','blur'])addEventListener(n,()=>movieHold(false));
addEventListener('keydown',e=>{if(e.key===' '||e.key==='Enter'||e.key==='Escape')movieHold(true)});
addEventListener('keyup',()=>movieHold(false));

/* gambar adegan: dipakai cutscene dan galeri */
function drawScene(id,t,p,w,h){
 const s=Math.min(h/330,w/520), vw=w/s, gy=h*.78;
 const sky2=(a,b,c)=>{const gr=g.createLinearGradient(0,0,0,h);gr.addColorStop(0,a);gr.addColorStop(.6,b);gr.addColorStop(1,c);B(0,0,w,h,gr)};
 const land=c=>{B(0,gy-3,w,h-gy+3,c);g.save();g.translate(0,gy);g.scale(s,s)};
 const man=(k,x,face,o={})=>place(actor(k,x,face,o.anim??t*7,!!o.mv,o),soldier,o.y||0,o.size||1);
 const mon=(k,x,face,o={})=>place(actor(k,x,face,t*6,!!o.mv,o),monster,o.y||0,o.size||1);
 const stat=(x,mine,fall)=>{g.save();g.translate(0,-GY);fall===undefined?statue(x,mine,1):statueFall(x,mine,1,fall);g.restore()};
 const boss=(k,x,face,y=0,size=1)=>{g.save();g.translate(x,y);g.scale(size,size);bossArt({k,face,swing:0});g.restore()};
 g.save();
 if(id==='normal'){
  sky2('#2a2a66','#d9764a','#f3b469');C(w*.75,h*.34,34*s,'#ffe29a');land('#2a1a20');
  stat(vw*.14,true);stat(vw*.86,false,.95);
  ['sword','spear','archer','mage','sword'].forEach((k,i)=>man(k,vw*.3+i*vw*.09,1,{swing:Math.sin(t*4+i)>.6?.15:0}));
 }else if(id==='happy'){
  sky2('#3a8ee0','#a8dcff','#ffe9b8');C(w*.8,h*.2,34*s,'#fff2a8');land('#4f8f3a');
  stat(vw*.14,true);
  ['giant','spear','sword','archer','mage','miner','sword'].forEach((k,i)=>man(k,vw*.28+i*vw*.095,i%2?-1:1,{y:-Math.abs(Math.sin(t*5+i))*18}));
  for(let i=0;i<60;i++){const q=(t*.18+i*.137)%1;B((i*97)%vw,-h/s*.8+q*h/s*.8,5,8,['#ff5a5a','#ffd23a','#5ad1ff','#c07bff'][i%4])}
 }else if(id==='bad'){
  sky2('#1a1a22','#3a3440','#55484a');land('#1c1718');
  stat(vw*.2,true);stat(vw*.84,false,.95);
  for(let i=0;i<9;i++){const x=vw*.3+i*vw*.06;L(x,0,x,-30,'#6b6058',5);L(x-10,-20,x+10,-20,'#6b6058',5);if(i%3===0){g.save();g.translate(x+14,-4);g.rotate(-.9);L(0,0,0,-34,'#c9ccd8',3);g.restore()}}
  man('sword',vw*.52,1,{mv:false});
  for(let i=0;i<90;i++){const q=(t*.9+i*.071)%1,x=(i*131)%vw,y=-h/s*.8+q*h/s*.8;L(x,y,x-3,y+13,'#aab4d055',1.5)}
 }else if(id==='angel'){
  sky2('#f7d98a','#ffc7d9','#bfe6ff');for(let i=0;i<7;i++){g.save();g.globalAlpha=.16;g.translate(w*.5,0);g.rotate((i-3)*.22+Math.sin(t*.4)*.03);B(-18*s,0,36*s,h,'#fff');g.restore()}
  land('#5c9a45');
  ['sword','spear','mage','archer'].forEach((k,i)=>man(k,vw*.12+i*vw*.09,1,{y:-Math.max(0,Math.sin(t*4+i))*10}));
  mon('shroom',vw*.6,-1);mon('toad',vw*.71,-1);mon('brute',vw*.85,-1,{size:.9});
  C(vw*.49,-34,14+Math.sin(t*3)*2,'#ffd23a');g.fillStyle='#e8472f';g.font='700 34px sans-serif';g.textAlign='center';g.fillText('♥',vw*.49,-92+Math.sin(t*2)*5);
 }else if(id==='bossdie'){
  sky2('#12001c','#5a1230','#c8502a');land('#1c0e16');
  const fade=clamp((p-.25)/.6,0,1);g.globalAlpha=1-fade;boss('angel',vw*.34+(R()-.5)*9,1,fade*20);boss('devil',vw*.66+(R()-.5)*9,-1,fade*20);g.globalAlpha=1;
  for(let i=0;i<80;i++){const q=(t*.35+i*.0611)%1;g.globalAlpha=(1-q)*Math.min(1,p*3);C(vw*(i%2?.66:.34)+Math.sin(i*7+t)*70,-20-q*230,2+i%4,i%2?'#ff6a3a':'#fff6c0')}g.globalAlpha=1;
  if(p>.7){g.globalAlpha=(p-.7)/.3;B(-10,-h/s,vw+20,h/s+80,'#fff');g.globalAlpha=1}
 }else if(id==='history'){
  sky2('#3a5a9a','#c9a06a','#e8c88a');land('#4a3a26');
  for(let i=0;i<3;i++){const x=vw*.4+i*vw*.1;B(x,-44,46,44,'#8a6a48');P([[x-6,-44],[x+23,-70],[x+52,-44]],'#8a3a2a')}
  man('miner',vw*.18,1);man('miner',vw*.25,1);mon('shroom',vw*.76,-1);mon('toad',vw*.86,-1);
  C(vw*.5,-112-Math.sin(t*2)*6,30,'rgba(205,130,255,.3)');gem(vw*.5,-112-Math.sin(t*2)*6,20);
 }else if(id==='war'){
  sky2('#1a0a20','#7a1a2a','#e8692f');land('#1c0e12');
  ['sword','spear','archer','sword','giant'].forEach((k,i)=>man(k,vw*.08+i*vw*.085,1,{mv:true,swing:Math.sin(t*8+i)>.6?.2:0}));
  ['shroom','toad','shroom','brute','shroom'].forEach((k,i)=>mon(k,vw*.56+i*vw*.095,-1,{mv:true}));
  for(let i=0;i<6;i++){const q=(t*1.6+i*.31)%1;g.globalAlpha=1-q;C(vw*.5+Math.sin(i*31)*40,-30-i*9,5+q*22,'#ffd27a');g.globalAlpha=1}
 }else if(id==='surrender'){
  sky2('#2a2a55','#9a6a70','#d9a070');C(w*.5,h*.42,30*s,'#ffe0a0');land('#2c2024');
  const walk=clamp((p-.45)*1.8,0,1);
  ['sword','spear','archer','mage','miner'].forEach((k,i)=>man(k,vw*.34-i*vw*.06-walk*vw*.3,walk?-1:1,{mv:walk>0&&walk<1,k}));
  for(let i=0;i<4;i++){const x=vw*.4+i*26;L(x,-3,x+22,-6,'#e6ebf5',3)}
  const fx=vw*.45;L(fx,0,fx,-72,'#8a5a30',3);P([[fx,-72],[fx+34,-64+Math.sin(t*4)*3],[fx,-54]],'#fff');
  mon('shroom',vw*.68,-1);mon('toad',vw*.78,-1);
 }else if(id==='city'){
  sky2('#2d4a86','#e89a6a','#ffd29a');land('#3a3a42');
  for(let i=0;i<14;i++){const x=i*vw/13-20,bh=80+(i*53%110);B(x,-bh,vw/15,bh,i%2?'#46506e':'#59607e');for(let y=-bh+10;y<-12;y+=18)for(let k=8;k<vw/15-8;k+=14)B(x+k,y,6,8,(i+y+k|0)%3?'#ffe08a':'#2c3350')}
  B(0,10,vw,34,'#24242c');for(let x=0;x<vw;x+=60)B(x+((t*0)%60),26,30,3,'#e8e2c0');
  [['#e8473a',140,0,18],['#1590ff',-110,200,38],['#ffc43d',95,420,18]].forEach(([c,v,o,y])=>{const x=((o+t*v)%(vw+160)+vw+160)%(vw+160)-80;B(x,y-20,70,16,c);B(x+14,y-32,38,14,c);B(x+20,y-29,11,9,'#cfeaff');B(x+35,y-29,11,9,'#cfeaff');C(x+14,y-3,7,'#111');C(x+56,y-3,7,'#111')});
 }else if(id==='zoom'){
  const z=1+p*p*3.2;sky2('#2d4a86','#e89a6a','#ffd29a');
  g.translate(w*.5,h*.6);g.scale(z*s,z*s);B(-300,30,600,200,'#4a7a3a');
  B(-70,-50,140,80,'#d9b98a');P([[-85,-50],[0,-105],[85,-50]],'#9a3a2e');B(-48,-30,34,30,'#ffe9a8');L(-31,-30,-31,0,'#8a6a48',2);L(-48,-15,-14,-15,'#8a6a48',2);B(16,-22,26,52,'#6a4228');C(37,4,2,'#ffc43d');
  for(const x of [-150,140]){B(x-6,-20,12,50,'#6a4a30');C(x,-40,28,'#3f6f34')}
  g.restore();g.save();
 }else{ /* ruangan: anak dan kakek */
  B(0,0,w,h,'#5a3f34');B(w*.62,h*.2,w*.24,h*.3,'#f2b978');B(w*.735,h*.2,4,h*.3,'#3a2620');B(w*.62,h*.34,w*.24,4,'#3a2620');
  land('#3a2620');B(vw*.06,-6,vw*.9,6,'#8a4a3a');
  const kx=vw*.68,cx=vw*.3+(id==='photo'?vw*.2:0);
  /* kursi dan kakek */
  L(kx+30,0,kx+30,-90,'#7a5030',8);L(kx-22,-32,kx+30,-32,'#7a5030',8);L(kx-22,-32,kx-22,0,'#7a5030',8);
  L(kx+12,-38,kx+16,-82,'#141018',6);C(kx+14,-98,15,'#141018');for(let i=0;i<5;i++)C(kx+4+i*5,-111,6,'#e8e6e0');g.strokeStyle='#ffd27a';g.lineWidth=2;for(const d of [3,15]){g.beginPath();g.arc(kx+d,-98,5,0,7);g.stroke()}
  L(kx+13,-42,kx-20,-38,'#141018',6);L(kx-20,-38,kx-26,-2,'#141018',6);L(kx+14,-70,kx-12,-52,'#141018',5);
  /* anak */
  const bob=id==='play'?Math.abs(Math.sin(t*3))*3:0;
  C(cx,-56-bob,13,'#141018');L(cx,-43-bob,cx,-20,'#141018',5);L(cx,-20,cx-12,0,'#141018',5);L(cx,-20,cx+12,0,'#141018',5);
  L(cx,-38-bob,cx+18,-34-(id==='photo'?14:0),'#141018',4);L(cx,-38-bob,cx-14,-24,'#141018',4);B(cx-9,-66-bob,18,5,'#1590ff');
  if(id==='play'){const x=cx+40;B(x-12,-14,24,14,'#e8473a');B(x+16,-24,18,24,'#1590ff');C(x+56+Math.sin(t*2)*12,-7,7,'#ffc43d')}
  else{const x=cx+34,y=-74;B(x-26,y-19,52,38,'#efe2c4');B(x-22,y-15,44,30,'#a98a68');
   C(x-9,y-3,5,'#141018');L(x-9,y+2,x-9,y+11,'#141018',2);B(x-15,y-6,12,2,'#1590ff');g.fillStyle='#4f9e62';g.beginPath();g.arc(x+10,y+4,8,0,7);g.fill();C(x+7,y-4,3,'#ffc43d');C(x+14,y-4,3,'#ffc43d')}
 }
 g.restore();g.restore();
}
const scene=(art,dur,text,music)=>({art,dur,text,music});
function scenesFor(id){
 if(id==='normal')return [scene('normal',9,'Patung musuh runtuh. Prismatia Kingdom kembali aman, untuk saat ini.'),scene('normal',9,'Namun di kejauhan, sisa pasukan kegelapan masih mengintai...')];
 if(id==='happy')return [scene('happy',9,'Patung Prismatia tidak pernah runtuh. Kemenangan yang sempurna.'),scene('happy',9,'Prismatia Kingdom berpesta sampai pagi!')];
 if(id==='bad')return [scene('bad',10,'Setelah patungnya runtuh berkali-kali, Prismatia akhirnya menang. Hampir tak ada yang tersisa untuk merayakannya.'),scene('bad',10,'Di antara nisan, sang prajurit bertanya: "Untuk apa semua ini?"')];
 if(id==='angel')return [scene('bossdie',9,'Malaikat dan Iblis akhirnya tumbang. Merekalah yang selama ini mengadu domba kita.'),
  scene('angel',9,'Manusia dan monster saling menatap, lalu menurunkan senjata.'),scene('angel',9,'Sejak hari itu, tidak ada lagi perang di antara kita.')];
 return [scene('history',9,'Dahulu, Prismatia Kingdom dan para monster hidup berdampingan.'),scene('history',9,'Sampai sebuah Gem Ungu raksasa ditemukan. Keduanya ingin memilikinya.'),
  scene('war',9,'Sejak itu perang tak pernah berhenti. Kita lupa siapa yang memulainya.'),scene('surrender',11,'Cukup. Kami meletakkan senjata, dan pulang ke desa.'),
  scene(null,6,'(20 years later)',SAD_FILE),scene('city',8,'',SAD_FILE),scene('zoom',6,'',SAD_FILE),scene('play',7,'',SAD_FILE),
  scene('photo',7,'"Kakek, ini foto apa ya?"',SAD_FILE),scene('photo',5,'"Ini..."',SAD_FILE),scene('photo',8,'"...adalah foto kakek bersama teman kakek..."',SAD_FILE),scene(null,3,'',SAD_FILE)];
}
function playEnding(id,done){
 const music={normal:HAPPY_FILE,happy:HAPPY_FILE,bad:SAD_FILE,true:'',angel:HAPPY_FILE}[id];
 stopFanfare();playMovie(scenesFor(id),()=>{done()},music);
}
function trueEnding(){
 if(!G||G.over||G.pvp)return;
 G.over=true;release();unlock('true');
 playEnding('true',()=>{show('ending');endingDetail('true')});
}

/* ---------- layar hasil ---------- */
function resultScreen(win,text,gems,pts,ending){
 paused=false;$('#hud').hidden=true;screen='result';
 ui.innerHTML=`<div class="scr"><div class="panel"><h2>${T(win?'Menang!':'Kalah')}</h2><div>${text}</div><div>+${gems} Gems, +${pts} poin upgrade</div>
 ${ending?`<button data-e="watch" data-v="${ending}" class="on">▶ Lihat ${ENDINGS[ending].name}</button>`:''}
 <button data-a="again">${T('Ulangi')}</button><button data-a="title">${T('Menu')}</button></div></div>`;
}

/* ---------- galeri ending ---------- */
const PIC={normal:'normal',happy:'happy',bad:'bad',true:'photo',angel:'angel'};
function paintPics(){
 const real=g;
 ui.querySelectorAll('canvas[data-pic]').forEach(c=>{const id=c.dataset.pic;g=c.getContext('2d');g.save();drawScene(PIC[id],1.3,.5,c.width,c.height);g.restore()});
 g=real;
}
function endingList(){
 const n=Object.keys(S.end).filter(k=>ENDINGS[k]).length;
 ui.innerHTML=`<div class="scr"><div class="panel" style="width:min(660px,100%)"><h2>Ending ${n}/5</h2><div class="cards">${Object.entries(ENDINGS).map(([id,e])=>S.end[id]
  ?`<button class="card" data-e="open" data-v="${id}"><canvas data-pic="${id}" width="200" height="120"></canvas><b>${e.name}</b></button>`
  :`<div class="card locked"><div>?</div><b>Terkunci</b><small>${e.hint}</small></div>`).join('')}</div><button data-a="title">${T('Kembali')}</button></div></div>`;
 paintPics();
}
function endingDetail(id){
 const e=ENDINGS[id],r=S.end[id];
 ui.innerHTML=`<div class="scr"><div class="panel"><h2>${e.name}</h2><canvas data-pic="${id}" width="400" height="220" style="position:static;width:100%;height:auto;border-radius:8px"></canvas>
 <div>Rekor waktu: <b>${fmt(r.t)}</b></div><button data-e="play" data-v="${id}">▶ Play</button><button data-e="watch" data-v="${id}">Look cutscene ending</button><button data-e="list">${T('Kembali')}</button></div></div>`;
 paintPics();
}
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-e]');if(!b)return;
 const a=b.dataset.e,v=b.dataset.v;
 if(a==='menu'){show('ending');return}
 if(a==='list')return endingList();
 if(a==='open')return endingDetail(v);
 if(a==='play'){const r=S.end[v];return newGame(r.mode==='tour'||r.mode==='campaign'?r.mode:'campaign',r.lvl||0)}
 if(a==='watch'){
  const fromResult=screen==='result', keep=ui.innerHTML;
  playEnding(v,()=>{if(fromResult){ui.innerHTML=keep;screen='result';paused=false}else{show('ending');endingDetail(v)}});
  screen='movie';
 }
});
