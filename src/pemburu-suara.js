/* ---------- Kekerasan di Malam Hari: lagu dan suara kertas (semuanya dibuat lewat WebAudio, tanpa file) ---------- */
'use strict';
const Lagu=(()=>{
let keluar=null,derau=null,level='lobby',ketuk=0,berikut=0;
const hz=n=>55*Math.pow(2,n/12);
function siap(){
 if(!S.suara)return false;
 try{AC=AC||new AudioContext();AC.resume();
  if(!keluar){keluar=AC.createGain();keluar.connect(AC.destination);
   derau=AC.createBuffer(1,AC.sampleRate,AC.sampleRate);const d=derau.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}
  keluar.gain.value=S.suara*.55;return true}catch(e){return false}
}
function nada(f,t,lama,keras,bentuk='sine',naik=.02,ke){
 const o=AC.createOscillator(),g=AC.createGain();o.type=bentuk;o.frequency.setValueAtTime(f,t);if(ke)o.frequency.exponentialRampToValueAtTime(ke,t+lama);
 g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(keras,t+naik);g.gain.exponentialRampToValueAtTime(.0001,t+lama);
 o.connect(g);g.connect(keluar);o.start(t);o.stop(t+lama+.05);
}
function desis(t,lama,keras,f,q=1){
 const s=AC.createBufferSource(),b=AC.createBiquadFilter(),g=AC.createGain();s.buffer=derau;b.type='bandpass';b.frequency.value=f;b.Q.value=q;
 g.gain.setValueAtTime(keras,t);g.gain.exponentialRampToValueAtTime(.0001,t+lama);s.connect(b);b.connect(g);g.connect(keluar);s.start(t,Math.random()*.5,lama+.02);
}
/* suara membuka kertas: banyak gesekan pendek yang acak */
function kertas(){
 if(!siap())return;const t=AC.currentTime;
 desis(t,.22,.35,2600,.6);
 for(let i=0;i<14;i++)desis(t+i*.022+Math.random()*.02,.02+Math.random()*.03,.25+Math.random()*.45,3000+Math.random()*4500,1.2);
 desis(t+.3,.12,.3,1800,.8);
}
/* tiap ketukan: lobby, jauh, sedang, dekat */
const POLA={
 lobby:[.42,(i,t)=>{const akor=[[12,19,24,27],[8,15,20,24],[5,12,17,20],[7,14,19,23]][(i>>3)%4];
  if(i%8===0){nada(hz(akor[0]),t,3.4,.16,'triangle',.6);nada(hz(akor[1]),t,3.4,.09,'sine',.8)}
  nada(hz(akor[[0,1,2,3,2,1,2,1][i%8]]+24),t,1.1,.07,'sine',.01)}],
 jauh:[.9,(i,t)=>{if(i%4===0){nada(hz(3),t,3.8,.2,'sawtooth',1.4);nada(hz(4),t,3.8,.08,'sine',1.6)}
  if(i%4===2)nada(70,t,.5,.25,'sine',.01,38);if(i%8===5)nada(hz(39),t,1.6,.03,'sine',.7)}],
 sedang:[.3,(i,t)=>{if(i%2===0)nada(hz([3,3,4,3,3,6,4,3][(i>>1)%8]),t,.45,.28,'sawtooth');
  if(i%8===0){nada(80,t,.4,.45,'sine',.005,40);nada(hz(27),t,2.3,.05,'sawtooth',.5);nada(hz(28),t,2.3,.05,'sawtooth',.5)}
  if(i%4===2)desis(t,.06,.14,6000,2)}],
 dekat:[.14,(i,t)=>{if(i%4===0)nada(110,t,.22,.6,'sine',.004,42);
  if(i%8===4)desis(t,.14,.4,1700,.8);if(i%2===0)desis(t,.03,.14,8000,3);
  nada(hz([15,16,15,19,15,16,21,16][i%8]+(i%32<16?0:1)),t,.13,.13,'sawtooth',.005);
  if(i%32===0){nada(hz(39),t,1.4,.09,'square',.05,hz(33));nada(hz(40),t,1.4,.07,'square',.05,hz(34))}}]};
/* lagu dari file; kalau filenya tidak ada, pakai lagu buatan di atas */
const BERKAS={lobby:'km_lobby.mp3',0:'km_cutter.mp3',1:'km_runner.mp3',2:'km_silent.mp3'}, PUTAR={}, KERAS={lobby:.7,jauh:.16,sedang:.45,dekat:1,diam:0};
let trek='lobby',sentuh=false;
addEventListener('pointerdown',()=>sentuh=true,{capture:true});
function putarFile(){
 if(!sentuh)return;
 if(!PUTAR[trek]){const a=new Audio(BERKAS[trek]);a.loop=true;a.volume=0;a.onerror=()=>a.gagal=true;PUTAR[trek]=a}
 for(const k in PUTAR){const a=PUTAR[k];if(a.gagal)continue;
  const mau=k===String(trek)&&!document.hidden?KERAS[level]*Math.min(1,S.suara):0;
  a.volume=Math.max(0,Math.min(1,a.volume+(mau-a.volume)*.15));
  if(mau>0){if(a.paused)a.play().catch(()=>{})}else if(a.volume<.02&&!a.paused)a.pause()}
}
setInterval(()=>{
 putarFile();
 if(!PUTAR[trek]?.gagal||level==='diam'||!AC||!siap()||document.hidden)return;
 const [jeda,main]=POLA[level];
 if(berikut<AC.currentTime)berikut=AC.currentTime+.05;
 while(berikut<AC.currentTime+.25){main(ketuk++,berikut);berikut+=jeda}
},60);
addEventListener('pointerdown',siap,{capture:true});
return {kertas,setel(l,kj){const t=l==='lobby'?'lobby':kj;if(t!==trek){trek=t;if(PUTAR[t]?.paused)PUTAR[t].currentTime=0}if(l!==level){level=l;ketuk=0}},get level(){return level},get trek(){return trek},get putar(){return PUTAR}};
})();
