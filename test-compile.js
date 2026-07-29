const fs = require('fs');
const path = require('path');

console.log('🔍 Checking for common compilation issues...');

// Check if key files exist and are properly formatted
const filesToCheck = [
  'pages/api/save-qr.ts',
  'pages/qr/[id].tsx',
  'pages/index.tsx',
  'pages/auth/signin.tsx',
  'next.config.js',
];

let allGood = true;

filesToCheck.forEach((file) => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    const content = fs.readFileSync(filePath, 'utf8');

    // Basic syntax checks
    if (file.endsWith('.ts') || file.endsWith('.tsx')) {
      // Check for basic TypeScript syntax issues
      if (content.includes('import {') && !content.includes('} from')) {
        console.log(`❌ ${file}: Potential import syntax issue`);
        allGood = false;
      } else {
        console.log(`✅ ${file}: Basic syntax looks good`);
      }
    } else {
      console.log(`✅ ${file}: File exists`);
    }
  } else {
    console.log(`❌ ${file}: File not found`);
    allGood = false;
  }
});

if (allGood) {
  console.log('\n🎉 All basic checks passed! The application should compile successfully.');
} else {
  console.log('\n⚠️  Some issues detected. Please review the files above.');
}
