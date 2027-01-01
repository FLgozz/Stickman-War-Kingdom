/* ---------- Multiplayer: Online (MQTT publik), LAN (server di HP host), dan bot ---------- */
const BROKERS=['wss://broker.emqx.io:8084/mqtt','wss://broker.hivemq.com:8884/mqtt'];
const ROOT='eclipeage/perangpatung/v1/', KINDS=['miner','sword','archer','spear','mage','giant','minion','rock'];
let MP=null, net=null;
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const safeName=s=>String(s||'Tanpa Nama').slice(0,16);
const safeAv=a=>typeof a==='string'&&a.length<12000&&/^data:image\/jpeg;base64,[A-Za-z0-9+\/=]+$/.test(a)?a:'';
const me=()=>({name:S.fort,av:S.avatar||''});

/* klien MQTT 3.1.1 minimal (QoS 0) */
function mqtt(onMsg,onUp,onFail,i=0){
 let ws,ping,up=false,closed=false,buf=new Uint8Array(0);
 const enc=new TextEncoder(),dec=new TextDecoder();
 const str=s=>{const b=enc.encode(s);return [b.length>>8,b.length&255,...b]};
 const pkt=(head,body)=>{const len=[];let n=body.length;do{let d=n%128;n=n/128|0;if(n)d|=128;len.push(d)}while(n);if(ws.readyState===1)ws.send(new Uint8Array([head,...len,...body]))};
 const api={sub:t=>pkt(0x82,[0,1,...str(t),0]),unsub:t=>pkt(0xa2,[0,2,...str(t)]),pub:(t,o)=>pkt(0x30,[...str(t),...enc.encode(JSON.stringify(o))]),
  close(){closed=true;clearInterval(ping);clearTimeout(timer);try{pkt(0xe0,[]);ws.close()}catch(e){}}};
 const fail=()=>{if(closed)return;api.close();if(!up&&i+1<BROKERS.length){const n=mqtt(onMsg,onUp,onFail,i+1);Object.assign(api,n)}else onFail()};
 const timer=setTimeout(()=>{if(!up)fail()},7000);
 try{ws=new WebSocket(BROKERS[i],'mqtt')}catch(e){setTimeout(fail);return api}
 ws.binaryType='arraybuffer';
 ws.onopen=()=>pkt(0x10,[...str('MQTT'),4,2,0,30,...str('pp'+Math.random().toString(36).slice(2,12))]);
 ws.onerror=ws.onclose=fail;
 ws.onmessage=e=>{
  const n=new Uint8Array(e.data),j=new Uint8Array(buf.length+n.length);j.set(buf);j.set(n,buf.length);buf=j;
  for(;;){
   let len=0,m=1,p=1,d;do{if(p>=buf.length)return;d=buf[p++];len+=(d&127)*m;m*=128}while(d&128);
   if(buf.length<p+len)return;
   const type=buf[0]>>4,body=buf.slice(p,p+len);buf=buf.slice(p+len);
   if(type===2){up=true;clearTimeout(timer);ping=setInterval(()=>pkt(0xc0,[]),20000);onUp()}
   if(type===3){const tl=body[0]<<8|body[1];try{onMsg(dec.decode(body.slice(2,2+tl)),JSON.parse(dec.decode(body.slice(2+tl))))}catch(err){console.warn(err)}}
  }
 };
 return api;
}

/* ---------- layar ---------- */
const page=(h,body,back='menu')=>{ui.innerHTML=`<div class="scr"><div class="panel"><h2>${h}</h2>${body}<button data-m="${back}">Kembali</button></div></div>`};
function mpStop(){
 if(!MP)return;clearInterval(MP.timer);clearInterval(MP.count);
 if(net){try{net.send({t:'bye'})}catch(e){}}
 const m=MP.mq,w=MP.ws,h=MP.hosting;net=null;MP=null;
 if(m)m.close();if(w){w.onclose=null;setTimeout(()=>w.close(),100)}
 if(h)setTimeout(()=>window.Capacitor?.Plugins?.Lan?.stop(),200);
}
function mpLeave(){mpStop()}
function mpMenu(){
 mpStop();screen='mp';G=null;$('#hud').hidden=true;
 page('Multiplayer',`<button data-m="online">Online</button><button data-m="lanwarn">LAN</button>`,'title');
}
function profile(next){
 page('Benteng Kamu',`<label for="fort">Nama Benteng</label><input id="fort" maxlength="16" value="${esc(S.fort||'')}" style="font:700 16px var(--ui);padding:8px;background:#222842;color:var(--fg);border:2px solid var(--line);border-radius:6px">
  <label for="ava">Gambar benteng (dari galeri)</label><input id="ava" type="file" accept="image/*">
  <img id="avp" alt="Pratinjau" src="${S.avatar||''}" ${S.avatar?'':'hidden'} style="width:72px;height:72px;border-radius:8px">
  <small>Di mode Online, nama dan gambar ini bisa dilihat pemain lain.</small><button data-m="saveprof" data-v="${next}">Simpan &amp; Lanjut</button>`);
}
document.addEventListener('change',e=>{
 if(e.target.id!=='ava'||!e.target.files[0])return;
 const url=URL.createObjectURL(e.target.files[0]),im=new Image();
 im.onload=()=>{const c=document.createElement('canvas');c.width=c.height=72;const s=Math.min(im.width,im.height);c.getContext('2d').drawImage(im,(im.width-s)/2,(im.height-s)/2,s,s,0,0,72,72);S.avatar=c.toDataURL('image/jpeg',.75);save();const p=$('#avp');if(p){p.src=S.avatar;p.hidden=false}URL.revokeObjectURL(url)};
 im.src=url;
});

/* ruang tunggu: penyihir kita di kiri, lawan di kanan */
function wizard(p,flip,ready){
 return `<div style="flex:1;min-width:0;text-align:center">${p?`<canvas data-wiz="${flip}" width="120" height="120" style="position:static;width:88px;height:88px"></canvas>
  <div style="display:flex;gap:6px;justify-content:center;align-items:center">${p.av?`<img alt="" src="${p.av}" style="width:28px;height:28px;border-radius:5px">`:''}<b style="overflow:hidden;text-overflow:ellipsis">${esc(p.name)}</b></div>
  <small style="color:${ready?'#5fe06a':'var(--dim)'}">${ready?'SIAP':'Belum siap'}</small>`:`<div style="height:110px;display:grid;place-items:center;border:2px dashed var(--line);border-radius:8px;color:var(--dim)">No Player</div>`}</div>`;
}
function paintWizards(){
 const real=g;
 ui.querySelectorAll('[data-wiz]').forEach(c=>{g=c.getContext('2d');g.clearRect(0,0,120,120);g.save();g.translate(c.dataset.wiz==='1'?64:56,112);g.scale(1.25,1.25);soldier({k:'mage',team:c.dataset.wiz==='1'?-1:1,face:c.dataset.wiz==='1'?-1:1,anim:0,swing:0,mv:0,y:0,flash:0,skin:'none'});g.restore()});
 g=real;
}
function lobby(){
 if(!MP||G)return;screen='mp';
 const f=MP.foe,online=MP.kind!=='lan';
 let ctl='';
 if(MP.count)ctl=`<div style="font:900 56px var(--disp);text-align:center;color:var(--gold)">${MP.left}</div>`;
 else if(f){const canReady=MP.kind==='lan'?MP.hosting:true;ctl=canReady?`<button data-m="ready" ${MP.ready?'disabled':''}>${MP.ready?'Menunggu lawan...':'Ready'}</button>`:`<div style="text-align:center">Kamu sudah siap. Menunggu host menekan Ready.</div>`}
 else if(online)ctl=`<div style="display:flex;flex-wrap:wrap;gap:6px;justify-content:center"><button data-m="search" class="${MP.mode==='search'?'on':''}">Search Enemy</button><button data-m="quick" class="${MP.mode==='quick'?'on':''}">Quick Search</button><button data-m="bot">Play with Bot</button></div>`;
 else if(!MP.hosting&&!MP.ws)ctl=`<label for="ip">Alamat IP teman (host)</label><input id="ip" inputmode="decimal" placeholder="contoh: 192.168.43.1" value="${esc(S.lastIp||'')}" style="font:700 16px var(--ui);padding:8px;background:#222842;color:var(--fg);border:2px solid var(--line);border-radius:6px"><div style="display:flex;gap:6px;justify-content:center"><button data-m="join">Join Player</button><button data-m="host">Host Player</button></div>`;
 const list=!f&&online&&MP.mode==='search'?(Object.entries(MP.seen).map(([id,p])=>`<div class="row"><span><b>${esc(p.name)}</b></span><button data-m="pick" data-v="${esc(id)}">Lawan</button></div>`).join('')||'<small>Belum ada pemain lain yang menunggu.</small>'):'';
 const html=`<div style="display:flex;gap:10px;align-items:center">${wizard(me(),'0',MP.ready)}<b style="font:900 26px var(--disp)">VS</b>${wizard(f,'1',MP.foeReady)}</div><div>${esc(MP.note||'')}</div>${ctl}${list}`;
 if(html===MP.html&&$('#lob'))return;
 if($('#ip'))S.lastIp=$('#ip').value;
 MP.html=html;
 page(online?'Online':'LAN',`<div id="lob" style="display:grid;gap:9px">${html}</div>${online?'<button data-m="editprof">Ubah Benteng</button>':''}`);
 paintWizards();
}
function openLobby(kind){
 mpStop();if(!S.fort)return profile(kind);
 MP={kind,id:Math.random().toString(36).slice(2,10),seen:{},foe:null,ready:false,foeReady:false,mode:'',note:''};
 lobby();
}

/* ---------- online ---------- */
function goOnline(mode){
 MP.mode=mode;MP.since=Date.now();MP.note='Menghubungkan ke server...';lobby();
 if(MP.mq){MP.note=mode==='quick'?'Mencari lawan...':'Pilih lawan dari daftar.';return lobby()}
 const mine=MP;
 MP.mq=mqtt((topic,m)=>{
  if(MP!==mine||!m||m.from===MP.id)return;
  if(topic===ROOT+'lobby'){if(/^[a-z0-9]+$/.test(m.from))MP.seen[m.from]={name:safeName(m.name),mode:m.mode,at:Date.now()};return}
  onNet(m);
 },()=>{
  if(MP!==mine)return;
  MP.mq.sub(ROOT+'lobby');MP.mq.sub(ROOT+'u/'+MP.id);MP.note=MP.mode==='quick'?'Mencari lawan...':'Pilih lawan dari daftar.';
  MP.since=Date.now();MP.timer=setInterval(onlineTick,1000);onlineTick();lobby();
 },()=>{if(MP!==mine)return;MP.mq=null;if(G){if(!G.over)lost()}else{MP.note='Tidak bisa terhubung. Cek internet, atau pakai Play with Bot.';MP.mode='';lobby()}});
}
function onlineTick(){
 if(!MP||!MP.mq)return;
 if(MP.foe){if(!G){net.send({t:'ping'});if(Date.now()-MP.heard>9000)lost()}return}
 const now=Date.now();
 for(const k in MP.seen)if(now-MP.seen[k].at>4000)delete MP.seen[k];
 MP.mq.pub(ROOT+'lobby',{from:MP.id,name:S.fort,mode:MP.mode});
 if(MP.asking&&now-MP.asked>5000){delete MP.seen[MP.asking];MP.asking=null}
 if(MP.mode==='quick'&&!MP.asking&&now-MP.since>2500){
  const id=Object.keys(MP.seen).find(k=>MP.seen[k].mode!=='quick'||k<MP.id);
  if(id)ask(id);
 }
 lobby();
}
function ask(id){MP.asking=id;MP.asked=Date.now();MP.mq.pub(ROOT+'u/'+id,{t:'join',from:MP.id,...me()});MP.note='Meminta bertanding...';lobby()}
function pairOnline(id){const mq=MP.mq,mid=MP.id;MP.peer=id;net={send:o=>mq.pub(ROOT+'u/'+id,{...o,from:mid})}}

/* ---------- LAN ---------- */
function lanConnect(ip){
 const mine=MP;let ws;
 try{ws=new WebSocket('ws://'+ip+':8765')}catch(e){MP.note='Alamat tidak valid.';return lobby()}
 MP.ws=ws;net={send:o=>{if(ws.readyState===1)ws.send(JSON.stringify(o))}};
 const t=setTimeout(()=>{if(ws.readyState!==1)ws.close()},6000);
 ws.onopen=()=>{clearTimeout(t);if(MP!==mine)return;if(!MP.hosting){net.send({t:'join',...me()});MP.note='Tersambung. Menunggu host...';lobby()}
  MP.timer=setInterval(()=>{if(MP&&MP.foe&&!G)net.send({t:'ping'})},1000)};
 ws.onmessage=e=>{if(MP!==mine)return;try{onNet(JSON.parse(e.data))}catch(err){console.warn(err)}};
 ws.onclose=()=>{clearTimeout(t);if(MP!==mine)return;MP.ws=null;clearInterval(MP.timer);if(G){if(!G.over)lost()}else{MP.foe=null;MP.ready=MP.foeReady=false;MP.note='Gagal tersambung. Pastikan satu hotspot, IP benar, dan host sudah membuat room.';lobby()}};
 MP.note='Menghubungkan...';lobby();
}
async function lanHost(){
 const lan=window.Capacitor?.Plugins?.Lan;
 if(!lan){MP.note='Host Player hanya bisa dipakai di aplikasi APK.';return lobby()}
 const mine=MP;MP.hosting=true;MP.note='Membuat room...';lobby();
 try{const r=await lan.start();if(MP!==mine)return;lanConnect('127.0.0.1');MP.note='Room siap. IP kamu: '+(r.ip||'tidak terdeteksi (nyalakan hotspot)')+'. Berikan ke temanmu.';lobby()}
 catch(e){MP.hosting=false;MP.note=e.message||'Gagal membuat room.';lobby()}
}

/* ---------- pesan ---------- */
function onNet(m){
 if(!MP||!m)return;
 const lan=MP.kind==='lan';
 if(m.t==='join'){
  if(MP.foe){if(!lan)MP.mq.pub(ROOT+'u/'+m.from,{t:'busy',from:MP.id});return}
  if(!lan)pairOnline(m.from);
  MP.hosting=true;MP.foe={name:safeName(m.name),av:safeAv(m.av)};MP.heard=Date.now();MP.foeReady=lan;MP.ready=false;MP.note='Lawan ditemukan!';
  net.send({t:'accept',...me()});return lobby();
 }
 if(m.t==='accept'&&!MP.foe&&(lan||m.from===MP.asking)){
  if(!lan){pairOnline(m.from);MP.hosting=false}
  MP.foe={name:safeName(m.name),av:safeAv(m.av)};MP.heard=Date.now();MP.ready=lan;MP.note=lan?'Kamu otomatis siap.':'Lawan ditemukan!';return lobby();
 }
 if(m.t==='busy'){delete MP.seen[m.from];MP.asking=null;return}
 if(!MP.foe||(!lan&&m.from!==MP.peer))return;
 MP.heard=Date.now();
 if(m.t==='bye')return lost();
 if(m.t==='ready'){MP.foeReady=true;lobby();maybeStart()}
 else if(m.t==='start'&&!MP.hosting&&!MP.count)countdown();
 else if(m.t==='c'&&G&&G.pvp&&!G.guest)command(m);
 else if(m.t==='s'&&G&&G.guest)apply(m);
 else if(m.t==='end'&&G&&G.guest&&!G.over){G.over=true;release();mpEnd(!!m.win)}
}
function lost(){
 if(!MP)return;
 if(G&&G.pvp){if(!G.over){G.over=true;release();mpEnd(true,'Lawan terputus.')}return}
 const k=MP.kind;openLobby(k);if(MP){MP.note='Lawan keluar.';lobby()}
}
function maybeStart(){if(MP.hosting&&MP.ready&&MP.foeReady&&!MP.count){if(!MP.bot)net.send({t:'start'});countdown()}}
function countdown(){
 MP.left=3;tone(440,.2,'square',.2*S.sfx);
 MP.count=setInterval(()=>{if(--MP.left<=0){clearInterval(MP.count);MP.count=null;tone(880,.4,'square',.2*S.sfx);return startPvp()}tone(440,.2,'square',.2*S.sfx);lobby()},1000);
 lobby();
}

/* ---------- pertandingan PvP ---------- */
function startPvp(){
 newGame('tour',0);
 const side2=()=>({gold:250,mana:0,order:'hold',mines:[{x:310,w:[]},{x:400,w:[]}],hero:null,joy:0});
 Object.assign(G,{mode:'pvp',pvp:true,guest:!MP.hosting,e:side2(),units:[],dead:[],mines:[{x:310,w:[]},{x:400,w:[]}],gold:250,mana:0,my:{hp:4500,max:4500},foe:{hp:4500,max:4500},cheat:{},foeName:MP.foe.name,av:safeAv(MP.foe.av),sync:0,botT:3,heard:Date.now()});
 MP.heard=Date.now();clearInterval(MP.timer);
 if(G.guest){MP.timer=setInterval(()=>{if(net)net.send({t:'c',a:'joy',v:joy});if(Date.now()-MP.heard>10000)lost()},150)}
 else for(const t of [1,-1]){spawn('miner',t);spawn('miner',t);spawn('sword',t)}
 say('Hancurkan benteng '+MP.foe.name+'!');buildHud();
}
function command(m){
 if(G.over)return;const w=G.e;
 if(m.a==='buy'&&KINDS.indexOf(m.k)>=0&&U[m.k])buy(m.k,-1);
 else if(m.a==='order'&&['garrison','hold','tower','attack'].includes(m.o))w.order=m.o;
 else if(m.a==='joy')w.joy=clamp(+m.v||0,-1,1);
 else if(m.a==='hero')w.hero=G.units.find(u=>u.team<0&&u.id===m.id&&u.k!=='minion')||null;
 else if(m.a==='act')heroAct(String(m.x),-1);
 else if(m.a==='surrender')end(true);
}
/* dipanggil tiap frame; false berarti simulasi dijalankan oleh host */
function mpTick(dt){
 if(G.guest){
  for(const u of G.units){u.swing-=dt;u.flash-=dt;u.mv-=dt;const d=u.tx-u.x;u.x+=d*Math.min(1,dt*14);if(u.mv>0)u.anim+=dt*u.sp/9;u.t-=dt}
  G.dead=G.dead.filter(c=>(c.t-=dt)>0);
  if(G.hero)cam=G.hero.x-W/sc*.4;
  return false;
 }
 if(MP&&MP.bot){
  const w=G.e;
  if((G.botT-=dt)<=0){G.botT=2.5;const n=G.units.filter(u=>u.team<0&&u.k!=='miner').length,miners=w.mines.reduce((a,m)=>a+m.w.length,0);
   buy(miners<4&&n>1?'miner':['sword','archer','rock','sword','spear','archer','mage','giant'][R()*(w.mana>=150?8:w.mana>=75?7:4)|0],-1);
   w.order=n>=8?'attack':n<4?'hold':G.tower.owner>=0?'tower':w.order}
 }else if(MP){
  if(Date.now()-MP.heard>10000){lost();return false}
  if((G.sync-=dt)<=0){G.sync=.1;snapshot()}
 }
 return true;
}
const r1=v=>Math.round(v*10)/10;
function snapshot(){
 const w=G.e;
 net.send({t:'s',tw:[r1(G.tower.p),G.tower.owner],g:w.gold|0,m:w.mana|0,h:[r1(G.my.hp),r1(G.foe.hp)],
  u:G.units.map(u=>[u.id,KINDS.indexOf(u.k),u.team,r1(u.x),r1(u.y),r1(u.lane),Math.round(u.hp),Math.round(u.max),r1(u.swing>0?u.swing:0),u.face,u.mv>0?1:0,u.hidden?1:0,u.tower?1:0,u.carry?1:0]),
  s:G.shots.map(s=>[Math.round(s.x),Math.round(s.y),s.type,Math.sign(s.tx-s.sx)])});
}
/* tamu melihat dunia tercermin: bentengnya selalu di kiri */
function apply(m){
 if(Array.isArray(m.tw))G.tower={p:-m.tw[0],owner:-m.tw[1]};
 G.gold=+m.g;G.mana=+m.m;G.my.hp=+m.h[1];G.foe.hp=+m.h[0];
 const old=new Map(G.units.map(u=>[u.id,u]));
 G.units=m.u.map(a=>{
  const [id,ki,team,x,y,lane,hp,max,swing,face,mv,hidden,tower,carry]=a,k=KINDS[ki];
  const u=old.get(id)||{id,k,x:WORLD-x,anim:0,swing:0,flash:0,t:0,sp:(U[k]||E[k]).sp,skin:'none',burn:0,slow:0,stun:0,skill:0};
  old.delete(id);if(hp<u.hp){u.flash=.1;sfx.hit()}
  Object.assign(u,{team:-team,tx:WORLD-x,y,lane,hp,max,face:-face,hidden:!!hidden,tower:!!tower,carry});
  if(swing>u.swing||swing===0)u.swing=swing;if(mv)u.mv=.2;
  return u;
 });
 for(const u of old.values()){G.dead.push({u,t:1.4});if(u===G.hero)release()}
 G.shots=m.s.map(([x,y,type,d])=>{const px=WORLD-x;return {x:px,y,type,sx:px,tx:px-d}});
}
function mpEnd(win,note){
 if(!G.guest&&MP&&!MP.bot&&net){snapshot();net.send({t:'end',win:!win})}
 const gems=win?(MP&&MP.bot?10:30):5;S.gems+=gems;save();
 const kind=MP?MP.kind:'online';mpStop();
 const html=`<div class="scr"><div class="panel"><h2>${win?'Menang!':'Kalah'}</h2><div>${esc(note||(win?'Benteng lawan hancur.':'Bentengmu jatuh.'))}</div><div>+${gems} Gems</div><button data-m="${kind}">Main lagi</button><button data-a="title">Menu</button></div></div>`;
 collapse(win,()=>{ui.innerHTML=html});
}
let flag=null;
function drawFlags(){
 for(const [src,x,mine] of [[S.avatar,62,1],[G.av,FOEBASE+53,0]]){
  if(!src)continue;flag=flag||{};const im=flag[src]||(flag[src]=Object.assign(new Image(),{src}));
  if(im.complete&&im.width){const y=mine?GY-122:GY-108;B(x-2,y-2,48,48,mine?'#1590ff':'#e8372f');g.drawImage(im,x,y,44,44)}
 }
}

/* ---------- tombol ---------- */
document.addEventListener('click',e=>{
 const b=e.target.closest('[data-m]');if(!b)return;
 const a=b.dataset.m,v=b.dataset.v;
 if(a==='menu')mpMenu();
 else if(a==='title')show('title');
 else if(a==='online')openLobby('online');
 else if(a==='lanwarn')page('LAN','<div>Mode ini memakai hotspot untuk bisa mabar LAN, mau lanjut?</div><small>Satu HP menyalakan hotspot, teman menyambung ke hotspot itu.</small><button data-m="lan">Lanjut</button>');
 else if(a==='lan')openLobby('lan');
 else if(a==='editprof'){mpStop();profile('online')}
 else if(a==='saveprof'){const n=$('#fort').value.trim();if(!n){$('#fort').placeholder='Isi nama dulu';return}S.fort=safeName(n);save();openLobby(v)}
 else if(!MP)return;
 else if(a==='search'||a==='quick')goOnline(a);
 else if(a==='pick')ask(v);
 else if(a==='bot'){if(MP.mq){clearInterval(MP.timer);MP.mq.close();MP.mq=null}MP.kind='online';MP.bot=true;MP.hosting=true;MP.foe={name:'Bot Gerhana',av:''};MP.foeReady=true;MP.mode='';MP.note='Bot sudah siap.';net=null;lobby()}
 else if(a==='host')lanHost();
 else if(a==='join'){const ip=$('#ip').value.trim();if(!/^\d{1,3}(\.\d{1,3}){3}$/.test(ip)){MP.note='Isi alamat IP yang benar, contoh 192.168.43.1';return lobby()}S.lastIp=ip;save();lanConnect(ip)}
 else if(a==='ready'&&MP.foe&&!MP.ready){MP.ready=true;if(!MP.bot&&!MP.hosting)net.send({t:'ready'});lobby();maybeStart()}
});
