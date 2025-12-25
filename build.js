const { build } = require('electron-builder');
const fs = require('fs-extra');
const path = require('path');

async function main() {
  console.log('Cleaning dist folder...');
  await fs.remove('dist');
  
  console.log('Building React app...');
  // Vite build command would be executed here
  
  console.log('Building Electron app...');
  await build({
    config: {
      directories: {
        output: "release",
        buildResources: "build"
      },
      files: [
        "dist/**/*",
        "src/main/**/*",
        "package.json",
        "node_modules/**/*"
      ],
      extraResources: [
        {
          from: "public/sounds",
          to: "sounds",
          filter: ["**/*"]
        }
      ],
      win: {
        target: "nsis",
        icon: "build/icon.ico"
      },
      nsis: {
        oneClick: false,
        allowToChangeInstallationDirectory: true,
        createDesktopShortcut: true,
        createStartMenuShortcut: true,
        shortcutName: "SmartBell",
        installerIcon: "build/icon.ico",
        uninstallerIcon: "build/icon.ico"
      }
    }
  });
  
  console.log('Build completed!');
}

main().catch(console.error);