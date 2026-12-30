'use strict';
// What the Forge page may ask of the desktop shell. Nothing else of Node or Electron reaches the page.
const { contextBridge, ipcRenderer } = require('electron');
contextBridge.exposeInMainWorld('jdkDesktop', {
  getState: () => ipcRenderer.invoke('desk:state'),
  checkNow: () => ipcRenderer.invoke('desk:check'),
  restartNow: () => ipcRenderer.invoke('desk:restart'),
  useBuiltIn: () => ipcRenderer.invoke('desk:builtin'),
  openReleases: () => ipcRenderer.invoke('desk:releases'),
  onState: fn => { const h = (e, st) => { try { fn(st); } catch (x) { void x; } }; ipcRenderer.on('desk:state', h); return () => ipcRenderer.removeListener('desk:state', h); }
});
