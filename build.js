const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const DIST_DIR = path.join(__dirname, 'dist');
const JS_FILE = 'js/main.js';
const OBFUSCATED_FILE = 'dist/js/main.js';

console.log('🚀 Starting ChronoMark Build Process...');

// 1. Clean dist directory
if (fs.existsSync(DIST_DIR)) {
    console.log('🚮 Cleaning old dist folder...');
    fs.rmSync(DIST_DIR, { recursive: true, force: true });
}

// 2. Create directory structure
console.log('📁 Creating dist folders...');
fs.mkdirSync(DIST_DIR);
fs.mkdirSync(path.join(DIST_DIR, 'js'));
fs.mkdirSync(path.join(DIST_DIR, 'css'));
fs.mkdirSync(path.join(DIST_DIR, 'icons'));

// 3. Copy static files
console.log('📄 Copying static assets...');
const filesToCopy = [
    { src: 'manifest.json', dest: 'dist/manifest.json' },
    { src: 'index.html', dest: 'dist/index.html' },
    { src: 'css/style.css', dest: 'dist/css/style.css' }
];

filesToCopy.forEach(file => {
    fs.copyFileSync(path.join(__dirname, file.src), path.join(__dirname, file.dest));
});

// Copy icons
const icons = fs.readdirSync(path.join(__dirname, 'icons'));
icons.forEach(icon => {
    if (icon.endsWith('.png')) {
        fs.copyFileSync(path.join(__dirname, 'icons', icon), path.join(__dirname, 'dist/icons', icon));
    }
});

// 4. Obfuscate JavaScript
console.log('🔒 Obfuscating JavaScript for protection...');
try {
    // We use the local installed javascript-obfuscator
    execSync(`npx javascript-obfuscator ${JS_FILE} --output ${OBFUSCATED_FILE} --compact true --self-defending true --string-array true --string-array-encoding 'base64' --string-array-threshold 0.75`, { stdio: 'inherit' });
    console.log('✅ JavaScript protected successfully!');
} catch (error) {
    console.error('❌ Error during obfuscation:', error.message);
    process.exit(1);
}

// 5. Create Zip File
console.log('📦 Creating production-ready zip file...');
try {
    const zipName = 'chronomark_v1.0.0.zip';
    // Run zip command from inside dist folder to avoid including 'dist' folder itself
    execSync(`cd dist && zip -r ../${zipName} .`, { stdio: 'inherit' });
    console.log(`✅ Created ${zipName} in the root folder!`);
} catch (error) {
    console.error('⚠️ Could not create zip automatically. You can still zip the dist folder manually.');
}

console.log('\n✨ Build Complete!');
console.log('📂 Your protected files are in the "dist" folder.');
console.log('📦 Final zip file is ready in your project root.');
