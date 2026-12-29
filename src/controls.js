
/* ---------- Keyboard & gamepad untuk Perang Patung ---------- */
const PAD_ORDER=['garrison','hold','tower','attack'], PAD_SPELL=['meteor','heal','freeze'];
const KONTROL=`<div class="kontrol"><h3>Keyboard</h3><p>1–6 rekrut pasukan · Q Bertahan · W Tahan · E Tower · R Serang · Z X C mantra · ← → geser layar · F kendalikan pasukan · P jeda</p>
<p>Saat mengendalikan pasukan: A D gerak · Spasi lompat · J pukul · K skill · Esc lepas</p>
<h3>Gamepad</h3><p>LB/RB pilih pasukan · A rekrut · atas/bawah ganti perintah · LT, RT, X mantra · Y kendalikan pasukan · stik geser layar · Start jeda</p>
<p>Saat mengendalikan pasukan: stik gerak · A lompat · X pukul · Y skill · B lepas</p></div>`;
let padUnit=0;
const inBattle=()=>G&&!oldEl&&!paused&&!G.over&&!loading&&!movie&&!cine&&!ui.children.length;
const tekan=(sel)=>document.querySelector(sel)?.click();
function takeHero(){
 const mid=cam+W/sc/2;let best=null;
 for(const u of G.units)if(u.team>0&&!u.hidden&&u.k!=='minion'&&u.k!=='miner'&&(!best||Math.abs(u.x-mid)<Math.abs(best.x-mid)))best=u;
 if(best)possess(best);else toast('Belum ada pasukan untuk dikendalikan');
}
/* gamepad di Android juga mengirim tombol panah/Enter: diabaikan supaya tidak dobel */
const padDitekan=()=>[...(navigator.getGamepads?.()||[])].some(p=>p&&p.buttons.some(b=>b.pressed));
addEventListener('keydown',e=>{
 if(e.isTrusted&&(e.key==='Enter'||e.key.startsWith('Arrow'))&&padDitekan()){e.preventDefault();e.stopImmediatePropagation()}
},true);
addEventListener('keydown',e=>{
 if(e.repeat||e.ctrlKey||e.metaKey||e.altKey||/INPUT|SELECT|TEXTAREA/.test(e.target.tagName))return;
 const k=e.key.toLowerCase();
 if(k==='p'&&G&&!oldEl){if(paused&&document.querySelector('[data-a="resume"]'))tekan('[data-a="resume"]');else if(inBattle())tekan('[data-p]');return}
 if(!inBattle())return;
 const unit=Object.keys(U)[+k-1];
 if(unit)buy(unit);
 else if('qwer'.includes(k)&&k.length===1)tekan(`[data-o="${PAD_ORDER['qwer'.indexOf(k)]}"]`);
 else if('zxc'.includes(k)&&k.length===1)cast(PAD_SPELL['zxc'.indexOf(k)]);
 else if(k==='f'&&!G.hero)takeHero();
});

/* tombol yang benar-benar terlihat di lapisan paling atas */
const terlihat=()=>[...document.querySelectorAll('#app button,#duel button,#app label.old-add,#app select,#app input[type=range]')].filter(b=>{
 if(b.disabled)return false;
 const r=b.getBoundingClientRect();if(!r.width||!r.height)return false;
 const t=document.elementFromPoint(r.left+r.width/2,r.top+r.height/2);
 return !!t&&(t===b||b.contains(t));
});
function pindahFokus(dx,dy){
 const list=terlihat();if(!list.length)return;
 const now=document.activeElement;
 if(!list.includes(now))return list[0].focus({focusVisible:true});
 if(now.type==='range'&&dx){now.stepUp(dx*2);now.dispatchEvent(new Event('input',{bubbles:true}));return}
 if(now.tagName==='SELECT'&&dx){now.selectedIndex=(now.selectedIndex+dx+now.length)%now.length;now.dispatchEvent(new Event('input',{bubbles:true}));return}
 const a=now.getBoundingClientRect();let best=null,nilai=1e9;
 for(const b of list){if(b===now)continue;
  const r=b.getBoundingClientRect(), x=r.left+r.width/2-a.left-a.width/2, y=r.top+r.height/2-a.top-a.height/2;
  const maju=x*dx+y*dy, samping=Math.abs(x*dy)+Math.abs(y*dx);
  if(maju>4&&maju+samping*2<nilai){best=b;nilai=maju+samping*2}
 }
 best?.focus({focusVisible:true});best?.scrollIntoView({block:'nearest'});
}
const padLama=[], padArah={ArrowLeft:false,ArrowRight:false};
let padUlang=0;
function padMenu(tombol,x,y,t){
 const arah=tombol(14)||x<-.5?[-1,0]:tombol(15)||x>.5?[1,0]:tombol(12)||y<-.5?[0,-1]:tombol(13)||y>.5?[0,1]:null;
 if(!arah)padUlang=0;else if(t>padUlang){padUlang=t+(padUlang?170:350);pindahFokus(...arah)}
}
function padLoop(t){
 requestAnimationFrame(padLoop);
 const gp=[...(navigator.getGamepads?.()||[])].find(p=>p);
 if(!gp)return;
 if(Duel.bertarung()){gp.buttons.forEach((b,i)=>padLama[i]=b.pressed);return}
 /* saat emulator main atau menunggu tombol mapping, gamepad bukan untuk menu */
 if(mapWait||(oldPlaying&&!oldEl?.querySelector('.old-map'))){gp.buttons.forEach((b,i)=>padLama[i]=b.pressed);return}
 const tombol=i=>!!gp.buttons[i]?.pressed, baru=i=>tombol(i)&&!padLama[i], lepas=i=>!tombol(i)&&padLama[i];
 const x=Math.abs(gp.axes[0]||0)>.35?gp.axes[0]:0, y=Math.abs(gp.axes[1]||0)>.35?gp.axes[1]:0;
 const main=inBattle();
 /* gerak kiri/kanan di pertandingan memakai jalur yang sama dengan tombol panah */
 for(const [k,v] of [['ArrowLeft',main&&(x<0||tombol(14))],['ArrowRight',main&&(x>0||tombol(15))]])
  if(!!v!==padArah[k]){padArah[k]=!!v;keys[k]=!!v}
 if(main){
  if(baru(9))tekan('[data-p]');
  else if(G.hero){
   if(baru(0))heroAct('jump');if(baru(2))heroAct('hit');if(baru(3))heroAct('skill');if(baru(1))heroAct('out');
  }else{
   const n=Object.keys(U).length;
   if(baru(4))padUnit=(padUnit+n-1)%n;
   if(baru(5))padUnit=(padUnit+1)%n;
   if(baru(0))buy(Object.keys(U)[padUnit]);
   const naik=baru(12)?1:baru(13)?-1:0;
   if(naik)tekan(`[data-o="${PAD_ORDER[Math.max(0,Math.min(3,PAD_ORDER.indexOf(G.order)+naik))]}"]`);
   [6,7,2].forEach((i,s)=>{if(baru(i))cast(PAD_SPELL[s])});
   if(baru(3))takeHero();
  }
  document.querySelectorAll('[data-u]').forEach((b,i)=>b.classList.toggle('gp-sel',!G.hero&&i===padUnit));
 }else{
  padMenu(tombol,x,y,t);
  const intro=$('#intro');
  if(baru(9)&&paused)tekan('[data-a="resume"]');
  if(baru(0)){
   if(intro&&intro.getClientRects().length&&!intro.hidden)closeIntro();
   else if(movie||cine)dispatchEvent(new KeyboardEvent('keydown',{key:' '}));
   else{const f=document.activeElement;if(terlihat().includes(f))f.click();else pindahFokus(0,1)}
  }
  if(lepas(0))dispatchEvent(new KeyboardEvent('keyup',{key:' '}));
  if(baru(1))terlihat().find(b=>b.matches('.old-back,[data-a="resume"],[data-a="title"],[data-og="quit"],[data-m="back"]')||/Kembali|‹/.test(b.textContent))?.click();
 }
 gp.buttons.forEach((b,i)=>padLama[i]=b.pressed);
}
requestAnimationFrame(padLoop);
