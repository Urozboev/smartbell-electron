const { app, BrowserWindow, ipcMain, Tray, Menu, shell, Notification, nativeImage, dialog } = require('electron');
const path = require('path');
const Store = require('electron-store');
const { autoUpdater } = require('electron-updater');
const { setupTray } = require('./tray');

// Konfiguratsiyani saqlash uchun store
const store = new Store({
  name: 'smartbell-config',
  defaults: {
    settings: {
      morningStart: '08:00',
      afternoonStart: '13:00',
      lessonsPerShift: 6,
      lessonDuration: 45,
      shortBreak: 5,
      longBreak: 10,
      longBreakAfter: [2, 4]
    },
    autoStart: false,
    autoMode: true,
    soundFile: 'bell_start.mp3',
    lastSchedule: [],
    windowBounds: { width: 1200, height: 800 }
  }
});

let mainWindow;
let tray = null;
let isQuitting = false;

// Auto-start sozlamalari
function setupAutoStart() {
  app.setLoginItemSettings({
    openAtLogin: store.get('autoStart', false),
    openAsHidden: false,
    path: app.getPath('exe')
  });
}

function createWindow() {
  const { width, height } = store.get('windowBounds', { width: 1200, height: 800 });

  mainWindow = new BrowserWindow({
    width,
    height,
    minWidth: 800,
    minHeight: 600,
    icon: path.join(__dirname, '../../build/icon.ico'),
    webPreferences: {
      nodeIntegration: false,
      contextIsolation: true,
      preload: path.join(__dirname, 'preload.js')
    },
    show: false,
    frame: true,
    titleBarStyle: 'default',
    backgroundColor: '#f8fafc'
  });

  // Development yoki production mode
  if (process.env.NODE_ENV === 'development') {
    mainWindow.loadURL('http://localhost:5173');
    mainWindow.webContents.openDevTools();
  } else {
    mainWindow.loadFile(path.join(__dirname, '../../dist/index.html'));
  }

  // Oynani yopishdan oldin o'lchamini saqlash
  mainWindow.on('close', (e) => {
    if (!isQuitting) {
      e.preventDefault();
      mainWindow.hide();
      return false;
    }

    const bounds = mainWindow.getBounds();
    store.set('windowBounds', bounds);
    return true;
  });

  // Oyna tayyor bo'lganda ko'rsatish
  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Tray-ni sozlash
  tray = setupTray(mainWindow, app);

  // Auto-start sozlamalari
  setupAutoStart();
}

// IPChandlers
ipcMain.handle('get-settings', () => {
  return store.get('settings');
});

ipcMain.handle('save-settings', (event, settings) => {
  store.set('settings', settings);
  return true;
});

ipcMain.handle('save-schedule', (event, schedule) => {
  store.set('lastSchedule', schedule);
  return true;
});

ipcMain.handle('get-schedule', () => {
  return store.get('lastSchedule', []);
});

ipcMain.handle('set-auto-start', (event, enabled) => {
  store.set('autoStart', enabled);
  app.setLoginItemSettings({
    openAtLogin: enabled,
    openAsHidden: false,
    path: app.getPath('exe')
  });
  return enabled;
});

ipcMain.handle('get-auto-start', () => {
  return store.get('autoStart', false);
});

ipcMain.handle('save-sound-preference', (event, soundFile) => {
  store.set('soundFile', soundFile);
  return true;
});

ipcMain.handle('get-sound-preference', () => {
  return store.get('soundFile', 'bell_start.mp3');
});

ipcMain.handle('get-sounds-list', () => {
  const fs = require('fs');
  const soundsDir = path.join(app.getPath('userData'), 'sounds');

  // Agar papka mavjud bo'lmasa, yaratish
  if (!fs.existsSync(soundsDir)) {
    fs.mkdirSync(soundsDir, { recursive: true });
  }

  const files = fs.readdirSync(soundsDir).filter(file =>
    file.endsWith('.mp3') || file.endsWith('.wav') || file.endsWith('.ogg')
  );

  // Agar fayllar bo'lmasa, default fayllarni nusxalash
  if (files.length === 0) {
    const defaultSounds = ['bell_start.mp3'];
    const sourceDir = path.join(__dirname, '../../public/sounds');

    if (fs.existsSync(sourceDir)) {
      defaultSounds.forEach(sound => {
        const source = path.join(sourceDir, sound);
        const dest = path.join(soundsDir, sound);
        if (fs.existsSync(source)) {
          fs.copyFileSync(source, dest);
        }
      });
    }

    return defaultSounds;
  }

  return files;
});

ipcMain.handle('upload-sound', async (event, fileData) => {
  const fs = require('fs');
  const soundsDir = path.join(app.getPath('userData'), 'sounds');

  if (!fs.existsSync(soundsDir)) {
    fs.mkdirSync(soundsDir, { recursive: true });
  }

  const fileName = `custom_${Date.now()}_${fileData.name}`;
  const filePath = path.join(soundsDir, fileName);

  try {
    // Base64 ma'lumotni faylga yozish
    const base64Data = fileData.data.replace(/^data:audio\/\w+;base64,/, '');
    const buffer = Buffer.from(base64Data, 'base64');

    fs.writeFileSync(filePath, buffer);

    return fileName;
  } catch (error) {
    console.error('Error uploading sound:', error);
    throw error;
  }
});

ipcMain.handle('play-sound-notification', (event, soundFile) => {
  const fs = require('fs');
  const soundsDir = path.join(app.getPath('userData'), 'sounds');
  const filePath = path.join(soundsDir, soundFile);

  if (fs.existsSync(filePath)) {
    return { success: true, path: filePath };
  } else {
    // Agar fayl topilmasa, default faylni tekshirish
    const defaultPath = path.join(__dirname, '../../public/sounds', soundFile);
    if (fs.existsSync(defaultPath)) {
      return { success: true, path: defaultPath };
    }
    return { success: false, error: 'File not found' };
  }
});

ipcMain.handle('show-notification', (event, title, body) => {
  if (Notification.isSupported()) {
    const notification = new Notification({
      title: title || 'SmartBell',
      body: body || 'Bell ringing!',
      icon: path.join(__dirname, '../../build/icon.png')
    });

    notification.show();
    return true;
  }
  return false;
});

// Window control handlers
ipcMain.on('minimize-window', () => {
  if (mainWindow) mainWindow.minimize();
});

ipcMain.on('maximize-window', () => {
  if (mainWindow) {
    if (mainWindow.isMaximized()) {
      mainWindow.unmaximize();
    } else {
      mainWindow.maximize();
    }
  }
});

ipcMain.on('close-window', () => {
  if (mainWindow) mainWindow.close();
});

// Electron app event handlers
app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});

app.on('before-quit', () => {
  isQuitting = true;
});

// Auto-updater (faqat production uchun)
if (process.env.NODE_ENV === 'production') {
  autoUpdater.checkForUpdatesAndNotify();
}

autoUpdater.on('update-available', () => {
  if (mainWindow) {
    mainWindow.webContents.send('update_available');
  }
});

autoUpdater.on('update-downloaded', () => {
  if (mainWindow) {
    mainWindow.webContents.send('update_downloaded');
  }
});

ipcMain.on('restart_app', () => {
  autoUpdater.quitAndInstall();
});