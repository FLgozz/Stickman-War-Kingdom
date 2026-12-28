const { app, BrowserWindow, ipcMain, shell, Menu } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');
const os = require('os');
const { WebSocketServer } = require('ws');

const PORT = 8765;
const SMOKE = !!process.env.SMOKE; // dipakai GitHub Actions untuk memastikan aplikasinya jalan
let server = null;

function stopLan() {
  if (!server) return;
  for (const c of server.clients) c.terminate();
  server.close();
  server = null;
}

function addresses() {
  const all = [];
  for (const [name, list] of Object.entries(os.networkInterfaces()))
    for (const a of list || [])
      if (a.family === 'IPv4' && !a.internal) all.push({ name, ip: a.address });
  // adaptor virtual (VirtualBox, WSL, VPN) disisihkan kalau ada pilihan lain
  const real = all.filter((a) => !/virtual|vethernet|vmware|wsl|vpn|tailscale/i.test(a.name));
  return (real.length ? real : all).map((a) => a.ip).join(' ');
}

// Sama dengan server di APK: meneruskan pesan di antara dua pemain.
ipcMain.handle('lan-start', () => new Promise((resolve, reject) => {
  stopLan();
  const s = new WebSocketServer({ port: PORT, maxPayload: 1 << 20 });
  server = s;
  const others = (c) => [...s.clients].filter((x) => x !== c && x.readyState === 1);
  s.on('listening', () => resolve({ ip: addresses(), port: PORT }));
  s.on('error', (e) => reject(new Error('Server gagal dibuka: ' + e.message)));
  s.on('connection', (c) => {
    if (s.clients.size > 2) return c.close();
    c.on('message', (m) => others(c).forEach((x) => x.send(m.toString())));
    c.on('close', () => others(c).forEach((x) => x.send('{"t":"bye"}')));
    c.on('error', () => {});
  });
}));
ipcMain.handle('lan-stop', () => stopLan());
ipcMain.handle('open-link', (_e, url) => {
  if (!url.startsWith('https://')) throw new Error('Link tidak valid');
  return shell.openExternal(url);
});

// Emulator tidak bisa jalan dari file://, jadi folder emulator disajikan lewat server kecil yang hanya
// bisa diakses dari komputer ini. Game utamanya tetap file://, supaya progres pemain tidak hilang.
const EMU_DIR = path.join(__dirname, 'app', 'emu'), EMU_PORT = 8766;
const TYPES = { '.html': 'text/html; charset=utf-8', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json' };
function startEmuServer() {
  const s = http.createServer((req, res) => {
    let file = '';
    try { file = path.join(EMU_DIR, decodeURIComponent(new URL(req.url, 'http://x').pathname)); } catch (e) {}
    if (!file.startsWith(EMU_DIR + path.sep)) { res.writeHead(404); return res.end(); }
    fs.readFile(file, (err, data) => {
      if (err) { res.writeHead(404); return res.end(); }
      res.writeHead(200, { 'Content-Type': TYPES[path.extname(file)] || 'application/octet-stream', 'Content-Length': data.length });
      res.end(req.method === 'HEAD' ? undefined : data);
    });
  });
  s.on('error', (e) => console.error('Server emulator gagal:', e.message));
  s.listen(EMU_PORT, '127.0.0.1');
}

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
  startEmuServer();
  const win = new BrowserWindow({
    width: 1280, height: 720, minWidth: 640, minHeight: 420,
    fullscreen: !SMOKE, show: !SMOKE, backgroundColor: '#0b0d16', title: 'Perang Patung',
    webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true, sandbox: true, backgroundThrottling: false }
  });
  // F11: ganti layar penuh / jendela
  win.webContents.on('before-input-event', (_e, input) => {
    if (input.type === 'keyDown' && input.key === 'F11') win.setFullScreen(!win.isFullScreen());
  });
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) shell.openExternal(url);
    return { action: 'deny' };
  });
  win.webContents.on('will-navigate', (e) => e.preventDefault());
  win.loadFile(path.join(__dirname, 'app', 'index.html'));

  if (SMOKE) {
    win.webContents.on('console-message', (e, _l, msg) => console.log('[halaman]', String(e.message || msg).slice(0, 300)));
    setTimeout(() => app.exit(2), 120000);
    win.webContents.once('did-finish-load', async () => {
      try {
        const ok = await win.webContents.executeJavaScript(`(async () => {
          const r = await window.Capacitor.Plugins.Lan.start();
          await new Promise((res, rej) => { const w = new WebSocket('ws://127.0.0.1:' + r.port); w.onopen = () => { w.close(); res(); }; w.onerror = rej; });
          await window.Capacitor.Plugins.Lan.stop();
          return typeof newGame === 'function';
        })()`);
        // uji emulator dari file://: ROM NES kosong buatan sendiri harus bisa dijalankan
        await win.webContents.executeJavaScript(`(async () => {
          const prg = new Uint8Array(16 + 16384 + 8192);
          prg.set([78, 69, 83, 26, 1, 1]); prg.set([0x4C, 0x00, 0x80], 16);
          for (const o of [0x3FFA, 0x3FFC, 0x3FFE]) prg.set([0x00, 0x80], 16 + o);
          endCinema(); loading = 0.01; openOld(); oldSys = 'nes';
          await oldTx('readwrite', (t) => t.put({ id: 'nes/uji.nes', sys: 'nes', name: 'uji.nes', blob: new Blob([prg]) }));
          await oldPlay('nes/uji.nes');
        })()`, true);
        let jalan = false;
        for (let i = 0; i < 60 && !jalan; i++) {
          await new Promise((r) => setTimeout(r, 1000));
          const fr = win.webContents.mainFrame.framesInSubtree.find((f) => f.url.startsWith('http://127.0.0.1:' + EMU_PORT));
          if (fr) jalan = await fr.executeJavaScript('!!(window.EJS_emulator && window.EJS_emulator.started)');
        }
        console.log('emulator jalan:', jalan);
        app.exit(ok && jalan ? 0 : 1);
      } catch (e) {
        console.error(e);
        app.exit(1);
      }
    });
  }
});

app.on('window-all-closed', () => { stopLan(); app.quit(); });
