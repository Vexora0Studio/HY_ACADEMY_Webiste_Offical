const { contextBridge } = require("electron");

contextBridge.exposeInMainWorld("hyDesktop", {
  platform: process.platform,
  isDesktopApp: true,
});
