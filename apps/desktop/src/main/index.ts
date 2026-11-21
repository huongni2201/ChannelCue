import { join } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';
import { app, BrowserWindow, ipcMain, shell } from 'electron';
import { IPC } from '../shared/ipc.js';
import { fetchHealth } from './backend.js';

const here = fileURLToPath(new URL('.', import.meta.url));
const BACKEND_URL = process.env.CHANNELCUE_BACKEND_URL ?? 'http://127.0.0.1:3000';

function createWindow(): void {
  const win = new BrowserWindow({
    width: 1360,
    height: 860,
    minWidth: 960,
    minHeight: 640,
    show: false,
    autoHideMenuBar: true,
    backgroundColor: '#f6f6f0',
    title: 'channelCue',
    webPreferences: {
      preload: join(here, '../preload/index.cjs'),
      contextIsolation: true,
      sandbox: true,
      nodeIntegration: false,
    },
  });
  win.once('ready-to-show', () => win.show());
  // Links open in the system browser; the app window never leaves its own page.
  win.webContents.setWindowOpenHandler(({ url }) => {
    if (url.startsWith('https://')) void shell.openExternal(url);
    return { action: 'deny' };
  });
  const appUrl =
    process.env.ELECTRON_RENDERER_URL ?? pathToFileURL(join(here, '../renderer/index.html')).href;
  const samePage = (url: string) => url.split('#')[0] === appUrl.split('#')[0];
  // Reloads (Vite HMR, Ctrl+R) stay allowed; leaving the app page is not.
  win.webContents.on('will-navigate', (event, url) => {
    if (!samePage(url)) event.preventDefault();
  });

  void win.loadURL(appUrl);
}

ipcMain.handle(IPC.backendHealth, () => fetchHealth(BACKEND_URL));

void app.whenReady().then(() => {
  createWindow();
  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});
