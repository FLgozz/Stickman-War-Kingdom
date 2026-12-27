// Menggabungkan src/game.html + logo menjadi dist/index.html
const fs = require('fs');
const logo = 'data:image/jpeg;base64,' + fs.readFileSync('assets/logo.jpg').toString('base64');
const sounds = {};
for (const f of fs.readdirSync('assets/sounds'))
  if (f.endsWith('.mp3')) sounds[f.slice(0, -4)] = fs.readFileSync('assets/sounds/' + f).toString('base64');
const page = fs.readFileSync('src/game.html', 'utf8')
  .replace('__LOGO__', logo)
  .replace('__VER__', require('../package.json').version)
  .replace('/*SND*/{}', JSON.stringify(sounds))
  .replace('/*MP*/', () => fs.readFileSync('src/multiplayer.js', 'utf8') + fs.readFileSync('src/secret.js', 'utf8'));
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html',
  '<!doctype html>\n<html>\n<head>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">\n</head>\n<body>\n' + page + '</body>\n</html>\n');
console.log('dist/index.html dibuat');
