if (process.platform === 'linux') { app.commandLine.appendSwitch('no-sandbox'); app.commandLine.appendSwitch('disable-gpu-sandbox'); }
const { globalShortcut } = require('electron'); let activeGameExe = null;
const { app, BrowserWindow, ipcMain, dialog, shell } = require('electron');
const path = require('path');
const fs = require('fs');
const os = require('os');
const { spawn, execSync, exec } = require('child_process'); const runPs = (c, ms) => new Promise((r) => exec(c, { timeout: ms }, (_e, o) => r((o || '').trim())));
const storeFile = path.join(app.getPath('userData'), 'items.json');
function createWindow() { const win = new BrowserWindow({ width: 1280, height: 720, fullscreen: true, show: true, backgroundColor: '#070a12', webPreferences: { preload: path.join(__dirname, 'preload.js'), contextIsolation: true } }); win.loadFile(path.join(__dirname, 'dist', 'index.html')); win.once('ready-to-show', () => { win.setOpacity(0); win.show(); let op = 0; const iv = setInterval(() => { op = Math.min(1, op + 0.042); win.setOpacity(op); if (op >= 1) clearInterval(iv); }, 16); }); }
ipcMain.handle('get-bt', async () => (await runPs('powershell -NoProfile -ExecutionPolicy Bypass -File "' + path.join(__dirname, 'bt.ps1') + '" Get', 5000)) === 'On');
ipcMain.handle('toggle-bt', async (_e, on) => (await runPs('powershell -NoProfile -ExecutionPolicy Bypass -File "' + path.join(__dirname, 'bt.ps1') + '" ' + (on ? 'On' : 'Off'), 5000)) === 'On');
ipcMain.handle('get-bt-devices', async () => { try { const r = await runPs('powershell -NoProfile -ExecutionPolicy Bypass -File "' + path.join(__dirname, 'bt_devices.ps1') + '"', 5000); const p = JSON.parse(r || '[]'); return Array.isArray(p) ? p : [p]; } catch { return []; } });
ipcMain.handle('open-bt-pair', () => shell.openExternal('ms-settings:bluetooth'));
ipcMain.handle('connect-bt', async (_e, id) => await runPs('powershell -NoProfile -ExecutionPolicy Bypass -File "' + path.join(__dirname, 'bt_connect.ps1') + '" "' + id + '"', 10000));
ipcMain.handle('get-sys-info', async () => { const cpus = os.cpus() || []; let gpu = 'Standart Grafik Birimi', disks = [], apps = []; try { const g = await runPs('powershell -NoProfile -EncodedCommand KABHAGUAdAAtAEMAaQBtAEkAbgBzAHQAYQBuAGMAZQAgAFcAaQBuADMAMgBfAFYAaQBkAGUAbwBDAG8AbgB0AHIAbwBsAGwAZQByACAAfAAgAFMAZQBsAGUAYwB0ACAALQBFAHgAcABhAG4AZAAgAE4AYQBtAGUAKQAgAC0AagBvAGkAbgAgACIAIAAvACAAIgA=', 3000); if (g) gpu = g; } catch {} try { const dk = await runPs('powershell -NoProfile -EncodedCommand RwBlAHQALQBDAGkAbQBJAG4AcwB0AGEAbgBjAGUAIABXAGkAbgAzADIAXwBMAG8AZwBpAGMAYQBsAEQAaQBzAGsAIAAtAEYAaQBsAHQAZQByACAAIgBEAHIAaQB2AGUAVAB5AHAAZQA9ADMAIgAgAHwAIABTAGUAbABlAGMAdAAgAEQAZQB2AGkAYwBlAEkARAAsAFYAbwBsAHUAbQBlAE4AYQBtAGUALABTAGkAegBlACwARgByAGUAZQBTAHAAYQBjAGUAIAB8ACAAQwBvAG4AdgBlAHIAdABUAG8ALQBKAHMAbwBuACAALQBDAG8AbQBwAHIAZQBzAHMA', 3000); if (dk) { const p = JSON.parse(dk); disks = Array.isArray(p) ? p : [p]; } } catch {} try { const ap = await runPs('powershell -NoProfile -EncodedCommand WwBDAG8AbgBzAG8AbABlAF0AOgA6AE8AdQB0AHAAdQB0AEUAbgBjAG8AZABpAG4AZwA9AFsAVABlAHgAdAAuAEUAbgBjAG8AZABpAG4AZwBdADoAOgBVAFQARgA4ADsAJABsAD0AQAAoACkAOwAkAHMAPQBAAHsAfQA7ACQAcgA9AEAAKAAiAEMAOgBcAFIAaQBvAHQAIABHAGEAbQBlAHMAIgAsACIAQwA6AFwAUAByAG8AZwByAGEAbQAgAEYAaQBsAGUAcwAgACgAeAA4ADYAKQBcAFMAdABlAGEAbQBcAHMAdABlAGEAbQBhAHAAcABzAFwAYwBvAG0AbQBvAG4AIgAsACIAQwA6AFwAUAByAG8AZwByAGEAbQAgAEYAaQBsAGUAcwBcAEUAcABpAGMAIABHAGEAbQBlAHMAIgAsACIAQwA6AFwARwBhAG0AZQBzACIALAAiAEQAOgBcAEcAYQBtAGUAcwAiACwAIgBEADoAXABTAHQAZQBhAG0ATABpAGIAcgBhAHIAeQBcAHMAdABlAGEAbQBhAHAAcABzAFwAYwBvAG0AbQBvAG4AIgAsACIAJABlAG4AdgA6AEwATwBDAEEATABBAFAAUABEAEEAVABBAFwAUgBvAGIAbABvAHgAXABWAGUAcgBzAGkAbwBuAHMAIgApADsAZgBvAHIAZQBhAGMAaAAoACQAcAAgAGkAbgAgACQAcgApAHsAaQBmACgAVABlAHMAdAAtAFAAYQB0AGgAIAAkAHAAKQB7AEcAZQB0AC0AQwBoAGkAbABkAEkAdABlAG0AIAAkAHAAIAAtAEQAaQByAGUAYwB0AG8AcgB5ACAALQBFAEEAIAAwAHwAJQB7ACAAJABuAD0AJABfAC4ATgBhAG0AZQA7ACQAegA9ACgARwBlAHQALQBDAGgAaQBsAGQASQB0AGUAbQAgACQAXwAuAEYAdQBsAGwATgBhAG0AZQAgAC0AUgBlAGMAdQByAHMAZQAgAC0ARgBpAGwAZQAgAC0ARQBBACAAMAB8AE0AZQBhAHMAdQByAGUAIABMAGUAbgBnAHQAaAAgAC0AUwB1AG0AKQAuAFMAdQBtADsAaQBmACgAJAB6ACAALQBnAHQAIAA1ADAATQBCACAALQBhAG4AZAAgAC0AbgBvAHQAIAAkAHMAWwAkAG4AXQApAHsAJABzAFsAJABuAF0APQAkAHQAcgB1AGUAOwAkAGwAKwA9AFsAUABTAEMAdQBzAHQAbwBtAE8AYgBqAGUAYwB0AF0AQAB7AG4APQAkAG4AOwBrAD0AWwBtAGEAdABoAF0AOgA6AFIAbwB1AG4AZAAoACQAegAvADEASwBCACkAOwBsAG8AYwA9ACQAXwAuAEYAdQBsAGwATgBhAG0AZQA7AHUAbgA9ACIAIgA7AHIAZQBnAD0AIgAiAH0AfQB9AH0AfQA7AEcAZQB0AC0ASQB0AGUAbQBQAHIAbwBwAGUAcgB0AHkAIABAACgAIgBIAEsATABNADoAXABTAE8ARgBUAFcAQQBSAEUAXABNAGkAYwByAG8AcwBvAGYAdABcAFcAaQBuAGQAbwB3AHMAXABDAHUAcgByAGUAbgB0AFYAZQByAHMAaQBvAG4AXABVAG4AaQBuAHMAdABhAGwAbABcACoAIgAsACIASABLAEwATQA6AFwAUwBPAEYAVABXAEEAUgBFAFwAVwBPAFcANgA0ADMAMgBOAG8AZABlAFwATQBpAGMAcgBvAHMAbwBmAHQAXABXAGkAbgBkAG8AdwBzAFwAQwB1AHIAcgBlAG4AdABWAGUAcgBzAGkAbwBuAFwAVQBuAGkAbgBzAHQAYQBsAGwAXAAqACIALAAiAEgASwBDAFUAOgBcAFMATwBGAFQAVwBBAFIARQBcAE0AaQBjAHIAbwBzAG8AZgB0AFwAVwBpAG4AZABvAHcAcwBcAEMAdQByAHIAZQBuAHQAVgBlAHIAcwBpAG8AbgBcAFUAbgBpAG4AcwB0AGEAbABsAFwAKgAiACkAIAAtAEUAQQAgADAAfAA/AHsAJABfAC4ARABpAHMAcABsAGEAeQBOAGEAbQBlACAALQBhAG4AZAAgACQAXwAuAEUAcwB0AGkAbQBhAHQAZQBkAFMAaQB6AGUAIAAtAGcAdAAgADUAMAAwADAAMAAgAC0AYQBuAGQAIAAoAC0AbgBvAHQAIAAkAF8ALgBJAG4AcwB0AGEAbABsAEwAbwBjAGEAdABpAG8AbgAgAC0AbwByACAAKABUAGUAcwB0AC0AUABhAHQAaAAgACQAXwAuAEkAbgBzAHQAYQBsAGwATABvAGMAYQB0AGkAbwBuACkAKQB9AHwAJQB7ACAAJABuAD0AJABfAC4ARABpAHMAcABsAGEAeQBOAGEAbQBlADsAaQBmACgALQBuAG8AdAAgACQAcwBbACQAbgBdACkAewAkAHMAWwAkAG4AXQA9ACQAdAByAHUAZQA7ACQAbAArAD0AWwBQAFMAQwB1AHMAdABvAG0ATwBiAGoAZQBjAHQAXQBAAHsAbgA9ACQAbgA7AGsAPQBbAGkAbgB0ADYANABdACQAXwAuAEUAcwB0AGkAbQBhAHQAZQBkAFMAaQB6AGUAOwBsAG8AYwA9ACgAJABfAC4ASQBuAHMAdABhAGwAbABMAG8AYwBhAHQAaQBvAG4AIAAtAGEAcwAgAFsAcwB0AHIAaQBuAGcAXQApADsAdQBuAD0AKAAkAF8ALgBVAG4AaQBuAHMAdABhAGwAbABTAHQAcgBpAG4AZwAgAC0AYQBzACAAWwBzAHQAcgBpAG4AZwBdACkAOwByAGUAZwA9ACgAJABfAC4AUABTAFAAYQB0AGgAIAAtAGEAcwAgAFsAcwB0AHIAaQBuAGcAXQApAH0AfQB9ADsAJABsAHwAUwBvAHIAdAAgAGsAIAAtAEQAZQBzAGMAfABTAGUAbABlAGMAdAAgAC0ARgBpAHIAcwB0ACAAMgA1AHwAQwBvAG4AdgBlAHIAdABUAG8ALQBKAHMAbwBuACAALQBDAG8AbQBwAHIAZQBzAHMA', 8000); if (ap) { const p = JSON.parse(ap); apps = (Array.isArray(p) ? p : [p]).map((x) => ({ name: x.n, sizeKB: x.k, loc: x.loc || '', un: x.un || '', reg: x.reg || '' })); } } catch {} return { apps, hostname: os.hostname(), platform: os.type() + ' ' + os.release(), cpu: { model: (cpus[0]?.model || '').trim(), cores: cpus.length }, gpu, ram: { total: os.totalmem(), free: os.freemem(), used: os.totalmem() - os.freemem() }, disks }; });
ipcMain.handle('get-items', () => { try { return JSON.parse(fs.readFileSync(storeFile, 'utf8')); } catch { return null; } });
ipcMain.handle('save-items', (_e, l) => { fs.writeFileSync(storeFile, JSON.stringify(l)); return true; });
ipcMain.handle('pick-file', async (_e, t) => { const f = t === 'img' ? [{ name: 'Images', extensions: ['png', 'jpg', 'jpeg', 'webp'] }] : [{ name: 'Programs', extensions: process.platform === 'win32' ? ['exe', 'lnk', 'bat'] : ['*'] }]; const r = await dialog.showOpenDialog({ properties: ['openFile'], filters: f }); if (r.canceled || !r.filePaths[0]) return null; const fp = r.filePaths[0]; if (t === 'img') { const ext = path.extname(fp).slice(1).toLowerCase() || 'png'; return 'data:image/' + (ext === 'jpg' ? 'jpeg' : ext) + ';base64,' + fs.readFileSync(fp).toString('base64'); } return fp; });
ipcMain.handle('launch', async (_e, p) => {
  try {
    if (!p || !fs.existsSync(p)) return false;
    const win = BrowserWindow.getAllWindows()[0];
    if (win && !win.isDestroyed()) { win.setAlwaysOnTop(false); win.blur(); }
    if (p.toLowerCase().endsWith('.exe')) { activeGameExe = path.basename(p);
      const ch = spawn(p, [], { detached: true, cwd: path.dirname(p), stdio: 'ignore' });
      ch.on('exit', () => {
        if (win && !win.isDestroyed()) { win.setFullScreen(true); win.show(); win.focus(); win.webContents.send('game-closed', p); }
      });
      ch.unref();
      return true;
    }
    const err = await shell.openPath(p);
    return !err;
  } catch { return false; }
});
ipcMain.handle('launch-roblox', () => { shell.openExternal('roblox-player:'); return true; });
ipcMain.handle('launch-spotify', () => { const c = [path.join(process.env.APPDATA || '', 'Spotify', 'Spotify.exe'), path.join(process.env.LOCALAPPDATA || '', 'Microsoft', 'WindowsApps', 'Spotify.exe')].find((f) => f && fs.existsSync(f)); if (c) { const ch = spawn(c, [], { detached: true, stdio: 'ignore' }); ch.on('exit', () => { BrowserWindow.getAllWindows().forEach((w) => w.webContents.send('game-closed', c)); }); ch.unref(); } else shell.openExternal('spotify:'); return true; });
ipcMain.handle('open-url', (_e, u) => { if (u) shell.openExternal(u); return true; });
ipcMain.handle('open-vpn', () => { shell.openExternal('ms-settings:network-vpn'); return true; });
ipcMain.handle('minimize', () => { BrowserWindow.getFocusedWindow()?.minimize(); });
ipcMain.handle('quit', () => { app.quit(); });
ipcMain.handle('uninstall-app', async (_e, appObj) => { try { if (appObj?.un) { const m = appObj.un.match(/^"([^"]+)"\s*(.*)$/) || appObj.un.match(/^(\S+)\s*(.*)$/); if (m && fs.existsSync(m[1])) { const args = m[2] ? m[2].match(/(?:[^\s"]+|"[^"]*")+/g).map((s) => s.replace(/^"|"$/g, '')) : []; await new Promise((res) => { const c = spawn(m[1], args, { stdio: 'ignore' }); c.on('exit', res); c.on('error', res); setTimeout(res, 15000); }); } } if (appObj?.loc && appObj.loc.length > 6 && fs.existsSync(appObj.loc)) { fs.rmSync(appObj.loc, { recursive: true, force: true }); } if (appObj?.reg) { const psDel = 'Remove-Item -LiteralPath "' + appObj.reg.replace(/"/g, '') + '" -Force -EA 0'; execSync('powershell -NoProfile -EncodedCommand ' + Buffer.from(psDel, 'utf16le').toString('base64'), { timeout: 4000 }); } return { ok: true }; } catch (err) { return { ok: false, err: String(err) }; } });
app.commandLine.appendSwitch('autoplay-policy', 'no-user-gesture-required');
app.whenReady().then(createWindow);
app.on('window-all-closed', () => { if (process.platform !== 'darwin') app.quit(); });

app.whenReady().then(() => {
  const closeActiveGame = () => {
    if (!activeGameExe) return;
    const exe = activeGameExe;
    activeGameExe = null;
    if (process.platform === 'win32') exec('taskkill /F /T /IM "' + exe + '"'); else exec('pkill -f "' + exe + '"');
    const win = BrowserWindow.getAllWindows()[0];
    if (win && !win.isDestroyed()) { win.setFullScreen(true); win.show(); win.focus(); win.webContents.send('game-closed'); }
  };
  globalShortcut.register('End', closeActiveGame);
  globalShortcut.register('F12', closeActiveGame);
});