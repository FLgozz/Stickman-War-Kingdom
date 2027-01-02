
/* ---------- gem, tower tengah, peta tiap level, dan loading ---------- */
const TOWER=WORLD/2;
function gem(x,y,r){
 const a=g.globalAlpha, pulse=.85+Math.sin(clock*4+x)*.15, gr=g.createRadialGradient(x,y,0,x,y,r*3*pulse);
 gr.addColorStop(0,'rgba(205,130,255,.75)');gr.addColorStop(.45,'rgba(160,70,240,.3)');gr.addColorStop(1,'rgba(150,60,230,0)');
 g.fillStyle=gr;g.fillRect(x-r*3,y-r*3,r*6,r*6);g.globalAlpha=a;
 P([[x-r,y-r*.25],[x-r*.5,y-r],[x+r*.5,y-r],[x+r,y-r*.25],[x,y+r]],'#a94bf0');
 P([[x-r*.5,y-r],[x+r*.5,y-r],[x,y-r*.25]],'#e4bcff');
 P([[x-r,y-r*.25],[x,y-r*.25],[x,y+r]],'#c57bff');
}

/* tower: hanya satu tim yang ada di dekatnya yang bisa merebut */
function towerTick(dt){
 const tw=G.tower; let a=0,b=0;
 for(const u of G.units)if(!u.hidden&&u.hp>0&&Math.abs(u.x-TOWER)<140)u.team>0?a++:b++;
 if(a&&!b)tw.p=Math.min(1,tw.p+dt*.3); else if(b&&!a)tw.p=Math.max(-1,tw.p-dt*.3);
 const was=tw.owner;
 if(tw.p>=1)tw.owner=1; else if(tw.p<=-1)tw.owner=-1; else if(tw.owner*tw.p<=0)tw.owner=0;
 if(tw.owner!==was){
  if(tw.owner>0){say('Tower tengah milikmu! +7 gem ungu per detik');sfx.coin()}
  else if(tw.owner<0){say('Musuh merebut tower tengah!');sfx.boom()}
 }
 if(tw.owner>0)G.gold+=dt*7;
 else if(tw.owner<0){
  if(G.pvp)G.e.gold+=dt*7;
  else if(G.mode!=='zombie'&&(tw.spawn=(tw.spawn||0)+dt)>=8){tw.spawn=0;G.spawnQ.push('shroom')}
 }
}
function drawTower(){
 const tw=G.tower, c=tw.owner>0?'#1590ff':tw.owner<0?'#e8372f':'#c9c3d6', x=TOWER;
 g.globalAlpha=.16;g.fillStyle=c;g.beginPath();g.ellipse(x,GY+2,140,11,0,0,7);g.fill();g.globalAlpha=1;
 P([[x-38,GY],[x-28,GY-150],[x+28,GY-150],[x+38,GY]],'#565a74');
 B(x-38,GY-164,76,16,'#6d7190');for(let i=0;i<4;i++)B(x-38+i*21,GY-178,13,16,'#6d7190');
 for(let y=GY-130;y<GY-20;y+=26)L(x-24,y,x+24,y,'#474a62',2);
 B(x-11,GY-42,22,42,'#14111c');B(x-6,GY-104,12,20,'#14111c');
 L(x,GY-178,x,GY-228,'#8a5a30',4);const w=Math.sin(clock*5)*3;P([[x+2,GY-228],[x+40,GY-219+w],[x+2,GY-208]],c);
 gem(x,GY-118,8);
 B(x-45,GY-244,90,8,'#000b');B(x-45,GY-244,90*Math.abs(tw.p),8,tw.p>=0?'#1590ff':'#e8372f');
}

/* peta campaign: warna langit, bukit, tanah, dan hiasan sesuai nama wilayah */
const MAPS=[
 {name:'Lembah Jamur',sky:['#141a4a','#4b2a7a','#c0609a','#241238'],hill:['#3d2462','#281646'],ground:'#1d1430',edge:'#5a7a4a',sun:'#ffd9f0',deco:'jamur'},
 {name:'Rawa Racun',sky:['#06201f','#14483a','#7d9a3a','#0a1a14'],hill:['#173c2e','#0d261d'],ground:'#14241a',edge:'#4d6b24',sun:'#d8ff7a',deco:'rawa'},
 {name:'Hutan Bara',sky:['#1c0606','#6e1408','#ff7a18','#210803'],hill:['#3a0f0a','#220806'],ground:'#1c0b07',edge:'#a8401a',sun:'#ffb84a',deco:'bara'},
 {name:'Tebing Kelam',sky:['#05070f','#1b2440','#55678c','#0a0d16'],hill:['#222b42','#141a2a'],ground:'#12151f',edge:'#4a536c',sun:'#cfd8ee',deco:'tebing'},
 {name:'Takhta Gerhana',sky:['#04000a','#1c0432','#7a1038','#0a0210'],hill:['#240a34','#14041f'],ground:'#100716',edge:'#8a1f4a',sun:'#ff3b5c',deco:'gerhana'}];
const mapNow=()=>!G?null:G.mode==='zombie'?ZMAP[+G.night]:G.mode==='campaign'?MAPS[G.lvl]:null;
function drawDeco(m){
 if(m.deco==='makam')return zombieDeco();
 const vw=W/sc;
 for(let i=0,x=230;x<WORLD-200;i++,x+=145){
  const s=.7+(i*37%10)/14, px=x+(i*53%60);
  if(px<cam-150||px>cam+vw+150)continue;
  g.save();g.translate(px,GY-4);
  if(m.deco==='jamur'){
   const h=90*s;B(-8*s,-h,16*s,h,'#8d7ca6');g.fillStyle=i%2?'#7b2f92':'#a8437a';g.beginPath();g.ellipse(0,-h,48*s,34*s,0,Math.PI,0);g.fill();
   C(-20*s,-h-16*s,6*s,'#f0c6ff');C(12*s,-h-22*s,5*s,'#f0c6ff');C(28*s,-h-8*s,4*s,'#f0c6ff');
  }else if(m.deco==='rawa'){
   g.fillStyle='#2f6b34';g.beginPath();g.ellipse(40,6,46,7,0,0,7);g.fill();
   const p=(clock*.6+i*.37)%1;g.globalAlpha=1-p;C(24+(i*17%30),4-p*44,3+p*4,'#c8ff4a');g.globalAlpha=1;
   L(0,0,-3,-95*s,'#1a2a1e',9*s);L(-2,-58*s,-30*s,-84*s,'#1a2a1e',5*s);L(-3,-78*s,24*s,-104*s,'#1a2a1e',4*s);L(24*s,-104*s,26*s,-82*s,'#4d6b24',2);
  }else if(m.deco==='bara'){
   L(0,0,0,-100*s,'#14080a',11*s);L(0,-60*s,-28*s,-90*s,'#14080a',5*s);L(0,-75*s,26*s,-108*s,'#14080a',5*s);
   for(let k=0;k<3;k++){const fx=[0,-28,26][k]*s,fy=[-100,-90,-108][k]*s,f=Math.sin(clock*9+i+k*2)*4;P([[fx-9,fy],[fx,fy-24-f],[fx+9,fy]],'#ff6a18');P([[fx-4,fy],[fx,fy-12-f],[fx+4,fy]],'#ffd24a')}
  }else if(m.deco==='tebing'){
   P([[-52*s,0],[-30*s,-110*s],[-12*s,-78*s],[8*s,-150*s],[30*s,-64*s],[55*s,0]],i%2?'#2b3247':'#1f2536');P([[8*s,-150*s],[-2*s,-113*s],[12*s,-120*s],[18*s,-106*s]],'#8d99b8');
  }else{
   const h=110*s;B(-12,-h,24,h,'#2a1238');B(-18,-h-10,36,10,'#43204f');B(-18,-8,36,8,'#43204f');if(i%3===0)P([[-12,-h*.7],[0,-h*.55],[12,-h*.7],[0,-h*.25]],'#8a1f4a');
   const y=-h-34+Math.sin(clock*2+i)*6;gem(0,y,6);
  }
  g.restore();
 }
}
function mapWeather(m){
 if(m.deco==='tebing'&&(clock%6)<.14){g.globalAlpha=.25;B(0,0,W,H,'#dfe8ff');g.globalAlpha=1;L(W*.6,0,W*.55,H*.18,'#fff',3);L(W*.55,H*.18,W*.63,H*.3,'#fff',2)}
}

/* layar loading */
let loading=0,loadEl=null;
const TIPS=['Rebut tower tengah untuk tambahan gem ungu.','Setiap gelombang genap memberi bonus.','Ketuk prajurit untuk mengendalikannya langsung.','Perisai menahan, pemanah menembak dari belakang.'];
function showLoading(sec,title){
 loadEl?.remove();loading=sec;
 loadEl=document.createElement('div');loadEl.id='loading';
 loadEl.innerHTML=`<div class="gemspin"></div><h2>${title}</h2><div class="bar"><i></i></div><p id="pct">0%</p><small>${TIPS[Math.random()*TIPS.length|0]}</small>`;
 loadEl.dataset.total=sec;$('#app').appendChild(loadEl);
}
function loadTick(dt){
 if(!loadEl)return;
 loading-=dt;const p=Math.min(100,Math.round((1-loading/loadEl.dataset.total)*100));
 loadEl.querySelector('i').style.width=p+'%';loadEl.querySelector('#pct').textContent=p+'%';
 if(loading<=0){loading=0;loadEl.remove();loadEl=null}
}

/* ---------- Zombie Day: stage tanpa tamat, siang menyusun pasukan, malam diserbu ---------- */
const ZMAP=[
 {name:'Zombie Day',sky:['#4a6a9a','#8aa6bc','#d9bd86','#2a2418'],hill:['#4c5540','#353c2c'],ground:'#2a2418',edge:'#6b6a3a',sun:'#fff0b0',deco:'makam'},
 {name:'Zombie Day',sky:['#020409','#0a1620','#1c3a2c','#050806'],hill:['#0f2018','#08130e'],ground:'#0b110c',edge:'#2f4a2a',sun:'#d6ffc0',deco:'makam'}];
const ZSIANG=20;
function zombieStart(){
 G.day=1;G.wave=1;G.night=false;G.next=ZSIANG;
 say('Day 1: siapkan pasukan sebelum malam!');
}
function zombieTick(dt){
 const d=G.day;
 if(!G.night){
  if((G.next-=dt)>0)return;
  G.night=true;G.wave=d;G.hard=1+.08*(d-1);
  const q=[],add=(k,c)=>{for(let i=0;i<c;i++)q.push(k)};
  add('zombie',Math.min(40,4+d*3));add('zrun',Math.min(14,d-1));
  if(d>=3)add('zbom',Math.min(8,d/2|0));
  if(d>=4)add('zfat',Math.min(6,(d-2)/2|0));
  for(let i=q.length-1;i>0;i--){const j=R()*(i+1)|0;[q[i],q[j]]=[q[j],q[i]]}
  if(d%10===0){q.splice(q.length/2|0,0,...Array(d/10|0).fill('zking'));say('BOS ZOMBIE DATANG!')}else say('Malam ke-'+d+'! Zombie datang!');
  G.spawnQ.push(...q);sfx.boom();return;
 }
 if(G.spawnQ.length||G.units.some(u=>u.team<0))return;
 /* fajar: hadiah lalu naik hari */
 const gems=Math.min(20,3+d)+(d%10===0?50:0);S.gems+=gems;save();G.gold+=100+d*20;G.mana+=30;
 G.day++;G.night=false;G.next=ZSIANG;sfx.coin();
 say(`Pagi! Day ${G.day}. Bonus +${gems} Gems Toko, +${100+d*20} gem ungu`);
}
const zombieChip=()=>'Day '+G.day+(G.night?' · Malam · zombie '+(G.spawnQ.length+G.units.filter(u=>u.team<0).length):' · Siang '+Math.ceil(G.next)+'s');
function zombieBoom(u){
 const d=45*(1+.05*G.wave);
 for(const t of G.units)if(t.team!==u.team&&Math.abs(t.x-u.x)<85)hurt(t,d,u);
 if(Math.abs(u.x-MYBASE)<100)hurt({statue:G.my},d*2,u);
 G.fx.push({x:u.x,r:85,t:.4});sfx.boom();
}
/* digambar menghadap ke kiri (-x = depan) */
function zombieArt(u,walk,sw){
 const k=u.k, fat=k==='zfat', boss=k==='zking', run=k==='zrun', bom=k==='zbom';
 g.save();const s=boss?2.1:fat?1.35:1;g.scale(s,s);
 if(run)g.rotate(-.28);
 const skin=boss?'#5f7d4a':run?'#a9c97a':'#86ad63', baju=boss?'#3b2340':fat?'#5a4a6a':run?'#7a3030':bom?'#6a5520':'#455a6a';
 const t=fat||boss?7:5;
 L(-3,-20,-8+walk,0,'#2e3040',t);L(3,-20,8-walk,0,'#2e3040',t);
 L(0,-20,-3,-42,baju,fat?22:boss?16:11);
 if(bom){const p=.5+.5*Math.sin(clock*12);C(-2,-30,11+p*3,'#ff8a2a');C(-2,-30,6,'#ffe066')}
 if(fat)C(-4,-26,13,'#8fae6c');
 L(-3,-39,-21-sw,-34+walk*.3,skin,t-1);L(1,-37,-17-sw,-27-walk*.3,skin,t-1);
 C(-6,-52,10,skin);C(-10,-54,2.4,boss?'#ff3b2a':'#ffe95a');C(-3,-53,1.8,boss?'#ff3b2a':'#ffe95a');L(-12,-47,-4,-46,'#241418',2);
 L(-1,-63,3,-58,'#3a2a22',2);L(-7,-62,-8,-56,'#3a2a22',2);
 if(boss)P([[-16,-59],[-14,-73],[-9,-64],[-6,-75],[-2,-64],[3,-72],[4,-59]],'#ffc43d');
 g.restore();
}
function zombieDeco(){
 for(let i=0,x=250;x<WORLD-150;i++,x+=118){
  const px=x+(i*47%50),h=26+(i*29%22);
  if(i%3===2){L(px,GY,px,GY-h*2.4,'#221a16',6);L(px,GY-h*1.6,px+18,GY-h*2.2,'#221a16',3);L(px,GY-h*1.2,px-16,GY-h*1.8,'#221a16',3)}
  else{B(px-11,GY-h,22,h,'#4a4e52');C(px,GY-h,11,'#4a4e52');L(px,GY-h-4,px,GY-h+12,'#25282c',3);L(px-6,GY-h+2,px+6,GY-h+2,'#25282c',3)}
 }
}
/* sarang zombie di ujung kanan, pengganti patung musuh (tidak bisa dihancurkan) */
function zombieGrave(x){
 P([[x-40,GY],[x-26,GY-92],[x+18,GY-132],[x+70,GY-96],[x+96,GY]],'#1a2018');
 g.fillStyle='#04070a';g.beginPath();g.ellipse(x+24,GY-2,30,58,0,Math.PI,0);g.fill();
 const a=G.night?.55+.25*Math.sin(clock*3):.2;g.globalAlpha=a;C(x+15,GY-34,4,'#b8ff5a');C(x+35,GY-34,4,'#b8ff5a');g.globalAlpha=1;
}
