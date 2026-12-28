import { app, BrowserWindow, shell, ipcMain } from "electron";
ipcMain.on("guardar-copia", (evento, texto) => {
    guardarCopia(texto)
});

import fs from "node:fs";
import path from "node:path";

function guardarCopia(texto) {
    const carpeta = path.join(app.getPath("documents"), "Mostrador");
    fs.mkdirSync(carpeta, { recursive: true });

    const hoy = new Date().toLocaleDateString("es-AR").replace(/\//g, "-");
    const archivo = path.join(carpeta, `copia-${hoy}.json`);
    fs.writeFileSync(archivo, texto);
}

function crearVentana() {
    const ventana = new BrowserWindow({
        width: 1280,
        height: 720,
        webPreferences: {
            preload: path.join(import.meta.dirname, "preload.cjs"),
        },
    });
    ventana.removeMenu();
    ventana.loadFile("dist/index.html");
    ventana.webContents.setWindowOpenHandler(({ url }) => {
        if (url.startsWith("https://wa.me/")) {
            shell.openExternal(url);
        }
        return { action: "deny" };
    });
}





const esLaUnica = app.requestSingleInstanceLock();

if (esLaUnica) {
    app.whenReady().then(crearVentana);
} else {
    app.quit();
}
app.on("window-all-closed", () => {
    app.quit();
});

app.on("second-instance", () => {
    const ventana = BrowserWindow.getAllWindows()[0];

    if (ventana) {
        if (ventana.isMinimized()) {
            ventana.restore();
        }
        ventana.focus();
    }
});
