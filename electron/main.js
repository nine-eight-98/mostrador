import { app, BrowserWindow } from "electron";

function crearVentana() {
  const ventana = new BrowserWindow({
    width: 1280,     
    height: 720,     
  });
  ventana.removeMenu();
  ventana.loadFile("dist/index.html");  
}

app.whenReady().then(crearVentana);

app.on("window-all-closed", () => {
  app.quit();
});

