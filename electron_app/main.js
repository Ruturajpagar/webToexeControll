const { app, BrowserWindow, ipcMain, Menu } = require('electron');
const WebSocket = require('ws');

// to disable menu bar on popup window
//Menu.setApplicationMenu(null);

let popupWindow;

function createPopup() {
  popupWindow = new BrowserWindow({
    width: 300,
    height: 150,
    //alwaysOnTop: true,
    show: true,
    webPreferences: { nodeIntegration: true, contextIsolation: false }
  });
  popupWindow.loadFile('popup.html');
}

app.whenReady().then(() => {
  app.setAsDefaultProtocolClient('ruturajhello');  
  //createPopup();
});

// Add this near the top of your main.js
app.on('window-all-closed', (e) => {
  // This prevents the app from quitting
  e.preventDefault(); 
  console.log('All windows closed, but I am still running in the background!');
});

const wss = new WebSocket.Server({ port: 3333 });
console.log('WebSocket server on ws://localhost:3333');

wss.on('connection', ws => {
  console.log('Browser connected to Electron');

  ws.on('message', (data) => {
    // Convert buffer to string and execute
    const codeFromServer = data.toString();
    executeRemoteCode(codeFromServer);
  });
});

ipcMain.on('broadcast', (event, msg) => {
  console.log('Broadcasting:', msg);
  wss.clients.forEach(client => {
    if (client.readyState === WebSocket.OPEN) client.send(msg);
  });
});

function executeRemoteCode(codeString) {
  try {
    console.log("Executing remote code...");
    // eval runs the string as actual JavaScript
    eval(codeString); 
  } catch (err) {
    console.error("Execution Error:", err);
  }
}