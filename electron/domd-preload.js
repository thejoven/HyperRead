const { contextBridge, ipcRenderer } = require('electron')

let language = 'en'
ipcRenderer.on('domd:language', (_event, next) => {
  language = next
  if (document.documentElement) document.documentElement.lang = next
})

contextBridge.exposeInMainWorld('domdElectron', {
  getLanguage: () => language,
  onLanguageChange: (callback) => {
    const notify = () => callback()
    ipcRenderer.on('domd:language', notify)
    return () => ipcRenderer.removeListener('domd:language', notify)
  },
  getInitialDocument: () => ipcRenderer.invoke('domd:get-initial-document'),
  getDocumentBaseDir: () => ipcRenderer.invoke('domd:get-document-base-dir'),
  readImage: (imagePath) => ipcRenderer.invoke('domd:read-image', imagePath),
  saveDocument: (content) => ipcRenderer.invoke('domd:save-document', content),
  setDirty: (dirty) => ipcRenderer.send('domd:set-dirty', Boolean(dirty))
})
