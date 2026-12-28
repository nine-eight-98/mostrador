const { contextBridge, ipcRenderer } = require("electron");

contextBridge.exposeInMainWorld("mostrador", {
    guardarCopia: (texto) => ipcRenderer.send("guardar-copia", texto),
});