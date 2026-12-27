// Menggabungkan src/game.html + logo menjadi dist/index.html
const fs = require('fs');
const logo = 'data:image/jpeg;base64,' + fs.readFileSync('assets/logo.jpg').toString('base64');
const page = fs.readFileSync('src/game.html', 'utf8').replace('__LOGO__', logo);
fs.mkdirSync('dist', { recursive: true });
fs.writeFileSync('dist/index.html',
  '<!doctype html>\n<meta charset="utf-8">\n<meta name="viewport" content="width=device-width,initial-scale=1,maximum-scale=1,viewport-fit=cover">\n' + page);
console.log('dist/index.html dibuat');
