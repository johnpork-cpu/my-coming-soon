const fs = require('fs');
const path = require('path');

// Script to copy only Fluxus files to a deployment folder
function deployFluxus() {
  const outDir = './out';
  const fluxusDir = './fluxus-deploy';
  
  // Create fluxus deployment directory
  if (!fs.existsSync(fluxusDir)) {
    fs.mkdirSync(fluxusDir, { recursive: true });
  }
  
  // Copy Fluxus HTML files (with proper structure)
  const fluxusFiles = [
    { src: 'fluxus/index.html', dest: 'index.html' }, // Main login page
    { src: 'fluxus/admin/index.html', dest: 'admin/index.html' },
    { src: 'fluxus/dashboard/index.html', dest: 'dashboard/index.html' }
  ];
  
  fluxusFiles.forEach(file => {
    const srcPath = path.join(outDir, file.src);
    const destPath = path.join(fluxusDir, file.dest);
    
    if (fs.existsSync(srcPath)) {
      // Create directory if it doesn't exist
      const destDir = path.dirname(destPath);
      if (!fs.existsSync(destDir)) {
        fs.mkdirSync(destDir, { recursive: true });
      }
      
      fs.copyFileSync(srcPath, destPath);
      console.log(`Copied: ${file.src} -> ${file.dest}`);
    } else {
      console.log(`❌ File not found: ${file.src}`);
    }
  });
  
  // Copy _next directory (contains CSS/JS)
  const nextDir = path.join(outDir, '_next');
  const destNextDir = path.join(fluxusDir, '_next');
  
  if (fs.existsSync(nextDir)) {
    copyDir(nextDir, destNextDir);
    console.log('Copied: _next directory');
  }
  
  // Copy files directory (contains logos)
  const filesDir = path.join(outDir, 'files');
  const destFilesDir = path.join(fluxusDir, 'files');
  
  if (fs.existsSync(filesDir)) {
    copyDir(filesDir, destFilesDir);
    console.log('Copied: files directory');
  }
  
  console.log('✅ Fluxus deployment files ready in ./fluxus-deploy/');
  console.log('📁 Upload the contents of fluxus-deploy/ to your subdomain root');
}

function copyDir(src, dest) {
  if (!fs.existsSync(dest)) {
    fs.mkdirSync(dest, { recursive: true });
  }
  
  const entries = fs.readdirSync(src, { withFileTypes: true });
  
  for (let entry of entries) {
    const srcPath = path.join(src, entry.name);
    const destPath = path.join(dest, entry.name);
    
    if (entry.isDirectory()) {
      copyDir(srcPath, destPath);
    } else {
      fs.copyFileSync(srcPath, destPath);
    }
  }
}

deployFluxus();
