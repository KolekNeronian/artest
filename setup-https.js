// Simple HTTPS server setup script
// This will create a self-signed certificate and serve over HTTPS

const https = require('https');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { execSync } = require('child_process');

const PORT = 8443;

// Check if certificate exists, if not, create one using openssl or mkcert
function setupCertificate() {
    const certPath = path.join(__dirname, 'server.crt');
    const keyPath = path.join(__dirname, 'server.key');
    
    if (fs.existsSync(certPath) && fs.existsSync(keyPath)) {
        return { cert: fs.readFileSync(certPath), key: fs.readFileSync(keyPath) };
    }
    
    console.log('Certificate not found. Please install mkcert and run:');
    console.log('  mkcert -install');
    console.log('  mkcert localhost 192.168.0.164');
    console.log('  Then rename the files to server.crt and server.key');
    console.log('\nOr use ngrok for a simpler solution:');
    console.log('  npx @ngrok/ngrok http 8000');
    
    return null;
}

// Serve static files
function serveFile(filePath, res) {
    const fullPath = path.join(__dirname, filePath === '/' ? 'index.html' : filePath);
    
    if (!fs.existsSync(fullPath)) {
        res.writeHead(404);
        res.end('File not found');
        return;
    }
    
    const ext = path.extname(fullPath);
    const contentTypes = {
        '.html': 'text/html',
        '.js': 'application/javascript',
        '.css': 'text/css',
        '.json': 'application/json',
        '.png': 'image/png',
        '.jpg': 'image/jpeg',
        '.gif': 'image/gif',
        '.svg': 'image/svg+xml'
    };
    
    const contentType = contentTypes[ext] || 'application/octet-stream';
    const content = fs.readFileSync(fullPath);
    
    res.writeHead(200, { 'Content-Type': contentType });
    res.end(content);
}

const credentials = setupCertificate();

if (credentials) {
    const server = https.createServer(credentials, (req, res) => {
        serveFile(req.url, res);
    });
    
    server.listen(PORT, () => {
        console.log(`\n✅ HTTPS Server running on https://localhost:${PORT}`);
        console.log(`📱 Access from phone: https://192.168.0.164:${PORT}`);
        console.log(`⚠️  You may need to accept the self-signed certificate warning\n`);
    });
} else {
    console.log('\n❌ Could not set up HTTPS server.');
    console.log('Please use ngrok instead:\n');
    console.log('  npx @ngrok/ngrok http 8000\n');
}

