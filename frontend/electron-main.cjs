const { app, BrowserWindow, dialog } = require('electron');
const http = require('http');
const fs = require('fs');
const path = require('path');
const { spawn } = require('child_process');

const APP_PORT = 4173;
const API_PORT = 5000;
let backendProcess;
let appServer;
let mainWindow;

function backendPath() {
  return app.isPackaged
    ? path.join(process.resourcesPath, 'backend')
    : path.join(__dirname, '..', 'backend');
}

function phpPath() {
  if (process.env.PHP_BINARY) return process.env.PHP_BINARY;
  const xamppPhp = 'C:\\xampp\\php\\php.exe';
  return fs.existsSync(xamppPhp) ? xamppPhp : 'php';
}

function waitFor(url, timeoutMs = 20000) {
  const started = Date.now();
  return new Promise((resolve, reject) => {
    const check = () => {
      http.get(url, (response) => {
        response.resume();
        resolve();
      }).on('error', () => {
        if (Date.now() - started >= timeoutMs) {
          reject(new Error('The Laravel API did not start within 20 seconds.'));
        } else {
          setTimeout(check, 300);
        }
      });
    };
    check();
  });
}

function proxyApi(request, response) {
  const options = {
    hostname: '127.0.0.1',
    port: API_PORT,
    path: request.url,
    method: request.method,
    headers: { ...request.headers, host: `127.0.0.1:${API_PORT}` }
  };

  const proxyRequest = http.request(options, (proxyResponse) => {
    response.writeHead(proxyResponse.statusCode || 502, proxyResponse.headers);
    proxyResponse.pipe(response);
  });
  proxyRequest.on('error', () => {
    response.writeHead(502, { 'Content-Type': 'application/json' });
    response.end(JSON.stringify({ message: 'Laravel API unavailable' }));
  });
  request.pipe(proxyRequest);
}

function createStaticServer() {
  const distPath = path.join(__dirname, 'dist');
  appServer = http.createServer((request, response) => {
    if (request.url === '/api' || request.url.startsWith('/api/')) {
      proxyApi(request, response);
      return;
    }

    const urlPath = decodeURIComponent((request.url || '/').split('?')[0]);
    let filePath = path.join(distPath, urlPath === '/' ? 'index.html' : urlPath.replace(/^\/+/, ''));
    if (!filePath.startsWith(distPath) || !fs.existsSync(filePath) || fs.statSync(filePath).isDirectory()) {
      filePath = path.join(distPath, 'index.html');
    }

    const contentTypes = {
      '.html': 'text/html',
      '.js': 'text/javascript',
      '.css': 'text/css',
      '.json': 'application/json',
      '.webmanifest': 'application/manifest+json',
      '.svg': 'image/svg+xml',
      '.png': 'image/png',
      '.jpg': 'image/jpeg',
      '.ico': 'image/x-icon'
    };
    response.writeHead(200, { 'Content-Type': contentTypes[path.extname(filePath)] || 'application/octet-stream' });
    fs.createReadStream(filePath).pipe(response);
  });

  return new Promise((resolve, reject) => {
    appServer.listen(APP_PORT, '127.0.0.1', resolve);
    appServer.on('error', reject);
  });
}

function startBackend() {
  backendProcess = spawn(
    phpPath(),
    ['artisan', 'serve', '--host=127.0.0.1', `--port=${API_PORT}`],
    { cwd: backendPath(), windowsHide: true, stdio: 'ignore' }
  );
  backendProcess.on('error', (error) => {
    dialog.showErrorBox('Local Skills - Backend Error', error.message);
  });
}

async function createWindow() {
  startBackend();
  await waitFor(`http://127.0.0.1:${API_PORT}/api/services`);
  await createStaticServer();

  mainWindow = new BrowserWindow({
    width: 1280,
    height: 800,
    minWidth: 900,
    minHeight: 650,
    title: 'Local Skills',
    webPreferences: {
      contextIsolation: true,
      nodeIntegration: false
    }
  });
  mainWindow.loadURL(`http://127.0.0.1:${APP_PORT}`);
}

app.whenReady().then(createWindow).catch((error) => {
  dialog.showErrorBox('Local Skills - Startup Error', error.message);
  app.quit();
});

app.on('window-all-closed', () => app.quit());

app.on('before-quit', () => {
  if (backendProcess) backendProcess.kill();
  if (appServer) appServer.close();
});
