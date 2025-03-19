const { execSync } = require('child_process');
const path = require('path');
const fs = require('fs');

const userProfile = process.env.USERPROFILE;
const n8nPath = path.join(userProfile, '.n8n', 'custom');
const nodeName = 'n8n-nodes-seats-aero';
const nodeDir = path.join(n8nPath, nodeName);

try {
    // Build the project
    console.log('Building project...');
    execSync('npm run build', { stdio: 'inherit' });

    // Create destination directory if it doesn't exist
    if (!fs.existsSync(n8nPath)) {
        console.log('Creating custom nodes directory...');
        fs.mkdirSync(n8nPath, { recursive: true });
    }

    // Create or clean the node directory
    if (fs.existsSync(nodeDir)) {
        console.log('Cleaning existing node directory...');
        fs.rmSync(nodeDir, { recursive: true, force: true });
    }

    console.log('Creating node directory...');
    fs.mkdirSync(nodeDir, { recursive: true });

    // Define files and directories to copy
    const filesToCopy = [
        'dist',
        'package.json',
        'README.md',
        'LICENSE.md',
        'nodes',
        // Adicione outros arquivos/pastas necessários para seu node
    ];

    // Copy files directly to n8n custom nodes directory
    console.log('Copying files to n8n custom nodes directory...');
    filesToCopy.forEach(file => {
        const src = path.join(process.cwd(), file);
        const dest = path.join(nodeDir, file);

        if (fs.existsSync(src)) {
            if (fs.lstatSync(src).isDirectory()) {
                // Copy directory recursively
                fs.cpSync(src, dest, { recursive: true });
            } else {
                // Copy file
                fs.copyFileSync(src, dest);
            }
        }
    });

    // Install dependencies in the node directory
    console.log('Installing dependencies...');
    execSync(`cd "${nodeDir}" && npm install --production`, { stdio: 'inherit' });

    console.log('Deployment successful!');
} catch (error) {
    console.error('Deployment failed:', error);
    process.exit(1);
}
