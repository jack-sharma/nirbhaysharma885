const { app, BrowserWindow, shell, ipcMain } = require('electron');
const path = require('path');

let mainWindow = null;

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 1080,
    height: 860,
    minWidth: 420,
    minHeight: 600,
    title: 'Sara — Your Caring Friend & Smart Teacher',
    icon: path.join(__dirname, '../public/favicon.ico'),
    webPreferences: {
      preload: path.join(__dirname, 'preload.cjs'),
      nodeIntegration: false,
      contextIsolation: true,
      webSecurity: true,
      spellcheck: true
    },
    autoHideMenuBar: true,
    show: false
  });

  // Load from local dist or dev server
  const isDev = process.env.NODE_ENV === 'development' || !app.isPackaged;
  if (isDev && process.env.VITE_DEV_SERVER_URL) {
    mainWindow.loadURL(process.env.VITE_DEV_SERVER_URL);
  } else {
    mainWindow.loadFile(path.join(__dirname, '../dist/index.html'));
  }

  mainWindow.once('ready-to-show', () => {
    mainWindow.show();
  });

  // Allowlisted safe external URL handler
  mainWindow.webContents.setWindowOpenHandler(({ url }) => {
    const safeAllowlist = [
      'https://www.youtube.com',
      'https://www.google.com',
      'https://open.spotify.com',
      'https://web.whatsapp.com',
      'https://web.telegram.org',
      'https://mail.google.com',
      'https://github.com',
      'https://www.wikipedia.org',
      'https://maps.google.com'
    ];

    const isAllowed = safeAllowlist.some(domain => url.startsWith(domain));
    if (isAllowed || url.startsWith('https://')) {
      shell.openExternal(url);
    }
    return { action: 'deny' };
  });

  mainWindow.on('closed', () => {
    mainWindow = null;
  });
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) {
      createWindow();
    }
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') {
    app.quit();
  }
});
