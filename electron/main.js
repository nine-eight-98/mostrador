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

  



app.whenReady().then(crearVentana);

app.on("window-all-closed", () => {
    app.quit();
});

