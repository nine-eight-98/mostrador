import { app, BrowserWindow, shell } from "electron";

function crearVentana() {
    const ventana = new BrowserWindow({
        width: 1280,
        height: 720,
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
