const { app, BrowserWindow, ipcMain, shell, Menu } = require('electron');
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

app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');

app.whenReady().then(() => {
  Menu.setApplicationMenu(null);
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
    setTimeout(() => app.exit(2), 40000);
    win.webContents.once('did-finish-load', async () => {
      try {
        const ok = await win.webContents.executeJavaScript(`(async () => {
          const r = await window.Capacitor.Plugins.Lan.start();
          await new Promise((res, rej) => { const w = new WebSocket('ws://127.0.0.1:' + r.port); w.onopen = () => { w.close(); res(); }; w.onerror = rej; });
          await window.Capacitor.Plugins.Lan.stop();
          return typeof newGame === 'function';
        })()`);
        app.exit(ok ? 0 : 1);
      } catch (e) {
        console.error(e);
        app.exit(1);
      }
    });
  }
});

app.on('window-all-closed', () => { stopLan(); app.quit(); });
