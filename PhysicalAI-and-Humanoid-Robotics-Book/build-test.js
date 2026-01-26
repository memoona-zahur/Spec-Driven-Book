// Simple test script to verify the Docusaurus project structure
const fs = require('fs');
const path = require('path');

// Check if required files exist
const requiredFiles = [
  'docusaurus.config.js',
  'sidebars.js',
  'package.json',
  'src/css/custom.css',
  'docs/module1/index.md',
  'docs/module1/Chapter-1-Introduction-to-ROS-2-Architecture/intro-ros2-architecture.md',
  'docs/module1/Chapter-2-Bridging-AI-Agents-to-Robots/ai-agent-integration.md',
  'docs/module1/Chapter-3-Modeling-the-Humanoid-Body-with-URDF/humanoid-urdf-modeling.md'
];

let allFilesExist = true;
console.log('Checking required files...\n');

for (const file of requiredFiles) {
  const exists = fs.existsSync(file);
  console.log(`${exists ? '✓' : '✗'} ${file}`);
  if (!exists) allFilesExist = false;
}

console.log('\n' + '='.repeat(50));

if (allFilesExist) {
  console.log('✓ All required files exist!');
  console.log('\nProject structure is ready for Docusaurus.');
  console.log('To start the development server, run:');
  console.log('  cd PhysicalAI-and-Humanoid-Robotics-Book');
  console.log('  npm install');
  console.log('  npm start');
} else {
  console.log('✗ Some required files are missing!');
  console.log('Please ensure all files exist before proceeding.');
}