const { contextBridge, ipcRenderer } = require('electron');

contextBridge.exposeInMainWorld('electronAPI', {
  // Sozlamalar uchun
  getSettings: () => ipcRenderer.invoke('get-settings'),
  saveSettings: (settings) => ipcRenderer.invoke('save-settings', settings),
  
  // Jadval uchun
  saveSchedule: (schedule) => ipcRenderer.invoke('save-schedule', schedule),
  getSchedule: () => ipcRenderer.invoke('get-schedule'),
  
  // Auto-start uchun
  setAutoStart: (enabled) => ipcRenderer.invoke('set-auto-start', enabled),
  getAutoStart: () => ipcRenderer.invoke('get-auto-start'),
  
  // Ovozlar uchun
  saveSoundPreference: (soundFile) => ipcRenderer.invoke('save-sound-preference', soundFile),
  getSoundPreference: () => ipcRenderer.invoke('get-sound-preference'),
  getSoundsList: () => ipcRenderer.invoke('get-sounds-list'),
  uploadSound: (fileData) => ipcRenderer.invoke('upload-sound', fileData),
  playSoundNotification: (soundFile) => ipcRenderer.invoke('play-sound-notification', soundFile),
  
  // Bildirishnomalar uchun
  showNotification: (title, body) => ipcRenderer.invoke('show-notification', title, body),
  
  // App events
  onUpdateAvailable: (callback) => ipcRenderer.on('update_available', callback),
  onUpdateDownloaded: (callback) => ipcRenderer.on('update_downloaded', callback),
  restartApp: () => ipcRenderer.send('restart_app'),
  
  // Window control
  minimizeWindow: () => ipcRenderer.send('minimize-window'),
  maximizeWindow: () => ipcRenderer.send('maximize-window'),
  closeWindow: () => ipcRenderer.send('close-window'),
  
  // Save before unload
  saveBeforeUnload: () => ipcRenderer.send('save-before-unload')
});