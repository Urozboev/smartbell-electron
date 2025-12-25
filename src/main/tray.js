const { Tray, Menu, nativeImage } = require('electron');
const path = require('path');

function setupTray(mainWindow, app) {
  let tray = null;
  
  try {
    // Tray uchun icon yaratish
    let iconPath;
    
    if (process.platform === 'win32') {
      iconPath = path.join(__dirname, '../../build/icon.ico');
    } else if (process.platform === 'darwin') {
      iconPath = path.join(__dirname, '../../build/icon.icns');
    } else {
      iconPath = path.join(__dirname, '../../build/icon.png');
    }
    
    const icon = nativeImage.createFromPath(iconPath);
    
    // Agar icon kichik bo'lsa, resize qilish
    const resizedIcon = icon.resize({ width: 16, height: 16 });
    
    tray = new Tray(resizedIcon);
    
    const contextMenu = Menu.buildFromTemplate([
      {
        label: 'Show SmartBell',
        click: () => {
          mainWindow.show();
          mainWindow.focus();
        }
      },
      {
        label: 'Auto-start with Windows',
        type: 'checkbox',
        checked: false,
        click: (menuItem) => {
          mainWindow.webContents.send('toggle-auto-start', menuItem.checked);
        }
      },
      { type: 'separator' },
      {
        label: 'Quit',
        click: () => {
          app.isQuitting = true;
          app.quit();
        }
      }
    ]);
    
    tray.setToolTip('SmartBell - School Bell Scheduler');
    tray.setContextMenu(contextMenu);
    
    // Tray-ga bosilganda oynani ko'rsatish/yashirish
    tray.on('click', () => {
      if (mainWindow.isVisible()) {
        mainWindow.hide();
      } else {
        mainWindow.show();
        mainWindow.focus();
      }
    });
    
  } catch (error) {
    console.error('Error setting up tray:', error);
  }
  
  return tray;
}

module.exports = { setupTray };