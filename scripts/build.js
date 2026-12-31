// Menggabungkan src/game.html + logo menjadi dist/index.html
const fs = require('fs');
const logo = 'data:image/jpeg;base64,' + fs.readFileSync('assets/logo.jpg').toString('base64');
const sounds = {};
for (const f of fs.readdirSync('assets/sounds'))
  if (f.endsWith('.mp3')) sounds[f.slice(0, -4)] = fs.readFileSync('assets/sounds/' + f).toString('base64');
const hasSong = fs.existsSync('assets/music/battle.mp3');
const music = fs.readFileSync('src/music.js', 'utf8').replace('__SONG__', hasSong ? 'battle.mp3' : '')
  .replace('__MENU__', fs.existsSync('assets/music/menu.mp3') ? 'menu.mp3' : '');
fs.mkdirSync('dist', { recursive: true });
for (const f of ['battle.mp3', 'menu.mp3', 'intro.mp3', 'boss.mp3', 'sad.mp3'])
  if (fs.existsSync('assets/music/' + f)) fs.copyFileSync('assets/music/' + f, 'dist/' + f);
const cinema = fs.readFileSync('src/cinema.js', 'utf8')
  .replace('__INTRO__', fs.existsSync('assets/music/intro.mp3') ? 'intro.mp3' : '');
const has = (f) => (fs.existsSync('assets/music/' + f) ? f : '');
const endings = fs.readFileSync('src/endings.js', 'utf8')
  .replace('__BOSS__', has('boss.mp3')).replace('__SAD__', has('sad.mp3'));
// mesin EmulatorJS opsional: kalau foldernya ada di vendor/emulatorjs, ikut dibungkus
const ENGINE = fs.existsSync('vendor/emulatorjs/loader.js');
fs.mkdirSync('dist/emu', { recursive: true });
fs.copyFileSync('src/emu.html', 'dist/emu/index.html');
if (ENGINE) {
  fs.cpSync('vendor/emulatorjs', 'dist/emu/data', { recursive: true });
  // penyangga suara mesin dinaikkan dari 64 ke 128 ms agar tidak putus-putus di HP kelas bawah
  const js = 'dist/emu/data/emulator.min.js', src = fs.readFileSync(js, 'utf8');
  if (!src.includes('audio_latency = 64')) throw new Error('setelan audio_latency tidak ditemukan di mesin emulator');
  fs.writeFileSync(js, src.replace('audio_latency = 64', 'audio_latency = 128'));
}
for (const f of ['duel_title.mp3', 'duel_map.mp3', 'duel_battle.mp3'])
  if (has(f)) fs.copyFileSync('assets/music/' + f, 'dist/' + f);
const duel = fs.readFileSync('src/duel.js', 'utf8').replace('__DTITLE__', has('duel_title.mp3'))
  .replace('__DMAP__', has('duel_map.mp3')).replace('__DBATTLE__', has('duel_battle.mp3'));
fs.copyFileSync('src/pemburu.html', 'dist/pemburu.html'); // lobby Kekerasan di Malam Hari (uji)
fs.copyFileSync('src/pemburu-match.js', 'dist/pemburu-match.js');
fs.copyFileSync('src/pemburu-suara.js', 'dist/pemburu-suara.js');
for (const f of ['pemburu-model.js', 'pemburu-sinema.js']) fs.copyFileSync('src/' + f, 'dist/' + f);
for (const f of ['lobby','cutter','runner','silent']) fs.copyFileSync(`assets/music/km_${f}.mp3`, `dist/km_${f}.mp3`);
if (has('old.mp3')) fs.copyFileSync('assets/music/old.mp3', 'dist/old.mp3');
const old = fs.readFileSync('src/oldgames.js', 'utf8').replace('__OLD__', has('old.mp3')).replace('__ENGINE__', ENGINE)
  .replace('__CORES__', JSON.stringify(ENGINE ? fs.readdirSync('vendor/emulatorjs/cores').filter((f) => f.endsWith('-wasm.data')).map((f) => f.replace('-wasm.data', '')) : []));
const page = fs.readFileSync('src/game.html', 'utf8')
  .replace('__LOGO__', logo)
  .replace('__VER__', require('../package.json').version)
  .replace('/*SND*/{}', JSON.stringify(sounds))
  .replace('/*MP*/', () => fs.readFileSync('src/multiplayer.js', 'utf8') + fs.readFileSync('src/secret.js', 'utf8') + music + cinema + fs.readFileSync('src/world.js', 'utf8') + endings + old + duel + fs.readFileSync('src/controls.js', 'utf8'));
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html',
  '<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">\n</head>\n<body>\n' + page + '</body>\n</html>\n');
console.log('dist/index.html dibuat');
