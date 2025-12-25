// build-win.js
const { exec } = require('child_process');
const fs = require('fs');
const path = require('path');

console.log('🔨 Building SmartBell for Windows...');

// Dist papkasini tozalash
if (fs.existsSync('dist')) {
  console.log('🗑️  Cleaning dist folder...');
  fs.rmSync('dist', { recursive: true });
}

if (fs.existsSync('release')) {
  console.log('🗑️  Cleaning release folder...');
  fs.rmSync('release', { recursive: true });
}

// 1. React build
console.log('⚛️  Building React app...');
exec('vite build', (error, stdout, stderr) => {
  if (error) {
    console.error('❌ React build failed:', error);
    return;
  }
  
  console.log('✅ React build completed');
  
  // 2. Electron build
  console.log('🔌 Building Electron app...');
  
  // Electron builder flags
  const electronBuilderArgs = [
    '--win',
    '--x64',
    '--config',
    'electron-builder.json'
  ].join(' ');
  
  exec(`electron-builder ${electronBuilderArgs}`, (error, stdout, stderr) => {
    if (error) {
      console.error('❌ Electron build failed:', error);
      console.log('Trying alternative build method...');
      alternativeBuild();
      return;
    }
    
    console.log('✅ Electron build completed');
    console.log('📦 Build files are in the "release" folder');
    
    // Build muvaffaqiyatli bo'lsa, fayllarni tekshirish
    checkBuildFiles();
  });
});

function alternativeBuild() {
  console.log('🔄 Trying alternative build method...');
  
  // Electron-packager yordamida build
  exec('npx electron-packager . SmartBell --platform=win32 --arch=x64 --out=release --overwrite --icon=build/icon.ico', (error, stdout, stderr) => {
    if (error) {
      console.error('❌ Alternative build failed:', error);
      return;
    }
    
    console.log('✅ Alternative build completed');
    console.log('📦 App packaged in release/SmartBell-win32-x64/');
  });
}

function checkBuildFiles() {
  const releaseDir = 'release';
  
  if (fs.existsSync(releaseDir)) {
    console.log('\n📁 Release folder contents:');
    const files = fs.readdirSync(releaseDir, { withFileTypes: true });
    
    files.forEach(file => {
      if (file.isDirectory()) {
        console.log(`📂 ${file.name}/`);
        const subFiles = fs.readdirSync(path.join(releaseDir, file.name));
        subFiles.forEach(subFile => {
          console.log(`   📄 ${subFile}`);
        });
      } else {
        console.log(`📄 ${file.name}`);
      }
    });
    
    // Installer mavjudligini tekshirish
    const installerFiles = files.filter(f => 
      f.name.includes('.exe') && !f.name.includes('unpacked')
    );
    
    if (installerFiles.length > 0) {
      console.log('\n🎉 Build successful! Installer files:');
      installerFiles.forEach(file => {
        console.log(`   ✅ ${file.name}`);
      });
    }
  }
}