const { app, BrowserWindow, ipcMain, Notification, Tray, Menu } = require('electron')
const path = require('path')

let mainWindow
let tray

function createWindow() {
  mainWindow = new BrowserWindow({
    width: 400,
    height: 520,
    resizable: false,
    frame: true,
    webPreferences: {
      preload: path.join(__dirname, 'preload.js'),
      contextIsolation: true,
      nodeIntegration: false
    }
  })

  mainWindow.loadFile('index.html')

  mainWindow.on('close', (event) => {
    if (!app.isQuitting) {
      event.preventDefault()
      mainWindow.hide()
    }
  })
}

function createTray() {
  const iconPath = path.join(__dirname, 'icon.png')
  const fs = require('fs')

  if (fs.existsSync(iconPath)) {
    tray = new Tray(iconPath)
    const contextMenu = Menu.buildFromTemplate([
      { label: '显示', click: () => mainWindow.show() },
      { label: '退出', click: () => {
        app.isQuitting = true
        app.quit()
      }}
    ])
    tray.setToolTip('番茄钟')
    tray.setContextMenu(contextMenu)
    tray.on('double-click', () => mainWindow.show())
  }
}

function setupIpc() {
  ipcMain.handle('show-notification', (event, { title, body }) => {
    new Notification({ title, body }).show()
  })

  ipcMain.handle('get-store', () => {
    return mainWindow.webContents.executeJavaScript('localStorage.getItem("pomodoroData")')
  })

  ipcMain.handle('set-store', (event, data) => {
    return mainWindow.webContents.executeJavaScript(`localStorage.setItem("pomodoroData", '${JSON.stringify(data)}')`)
  })
}

app.whenReady().then(() => {
  createWindow()
  createTray()
  setupIpc()

  app.on('activate', () => {
    if (BrowserWindow.getAllWindows().length === 0) createWindow()
  })
})

app.on('window-all-closed', () => {
  if (process.platform !== 'darwin') app.quit()
})
