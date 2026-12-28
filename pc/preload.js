// Meniru jembatan Capacitor di APK, supaya kode game yang sama jalan di PC.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('Capacitor', {
  isNativePlatform: () => true,
  Plugins: {
    Lan: {
      start: () => ipcRenderer.invoke('lan-start'),
      stop: () => ipcRenderer.invoke('lan-stop'),
      open: (o) => ipcRenderer.invoke('open-link', String(o.url))
    }
  }
});
