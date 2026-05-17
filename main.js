import { app, BrowserWindow } from 'electron';
import path from 'path';
import { fileURLToPath } from 'url';
// Bizim arka plandaki Ollama bağlantı sunucusunu otomatik tetikliyoruz ve masaüstü uygulamasını başlatıyoruz
import './server.js'; 

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

function createWindow() {
  const mainWindow = new BrowserWindow({
    width: 900,
    height: 750,
    title: "Şirket Özel AI Ajanı",
    autoHideMenuBar: true, // Yukarıdaki gereksiz tarayıcı menülerini gizliyoruz
    webPreferences: {
      nodeIntegration: true,
    }
  });

  // Tarayıcı yerine direkt uygulamanın kendi penceresine bağlıyoruz
  mainWindow.loadURL('http://localhost:3000');
}

app.whenReady().then(() => {
  createWindow();

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow();
  });
});

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit();
});