import { NeonDriftGame, CyberSniperGame } from './BuiltInGames';
import { playSfx, playBootSfx } from './sfx.js';
import SettingsModal from './SettingsModal.jsx';
import React, { useEffect, useState, useRef } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import BootScreen from './BootScreen.jsx';
import { Ps5Particles } from './ps5particles.js';
import bgmSrc from '../music/bgm.mp3';
const h = React.createElement;
const DEF_ITEMS = [
  { id: 'val', title: 'VALORANT', cat: 'games', path: '', url: '', cover: '', hours: '142s', tr: '18 / 30', desc: 'Taktiksel 5v5 karakter tabanlı nişancı oyunu.' },
  { id: 'gta4', title: 'GTA IV', cat: 'games', path: '', url: '', cover: '', hours: '86s', tr: '34 / 55', desc: 'Liberty City sokaklarında Niko Bellic hikayesi.' },
  { id: 'rbx', title: 'ROBLOX', cat: 'games', path: '', url: '', cover: '', hours: '64s', tr: '12 / 20', desc: 'Milyonlarca topluluk deneyimi ve oyun dünyası.' },
  { id: 'yt', title: 'YouTube', cat: 'media', path: '', url: 'https://youtube.com', cover: '', hours: '210s', tr: 'Medya', desc: 'Videolar, canlı yayınlar ve abonelikler.' },
  { id: 'sp', title: 'Spotify', cat: 'media', path: '', url: 'https://spotify.com', cover: '', hours: '95s', tr: 'Medya', desc: 'Müzikler ve çalma listeleri.' }
];export default function App() {
  const [users, setUsers] = useState(() => { try { return JSON.parse(localStorage.getItem('ps5_users')) || [{ id: 'u1', name: 'Utku' }]; } catch { return [{ id: 'u1', name: 'Utku' }]; } });
  const [curUser, setCurUser] = useState(null);
  const [items, setItems] = useState(() => { try { return JSON.parse(localStorage.getItem('ps5_items')) || DEF_ITEMS; } catch { return DEF_ITEMS; } });
  const [cat, setCat] = useState('all');
  const [idx, setIdx] = useState(0);
  const [clock, setClock] = useState('');
  const [sysMenu, setSysMenu] = useState(false); const [launchingItem, setLaunchingItem] = useState(null); const [sysTab, setSysTab] = useState('system'); const [statModal, setStatModal] = useState(false); const [cardMenu, setCardMenu] = useState(null); const [cmIdx, setCmIdx] = useState(0); const [sysInfo, setSysInfo] = useState(null); const [bgmVol, setBgmVol] = useState(0.25); const [btOn, setBtOn] = useState(false); const [padBat, setPadBat] = useState(null); useEffect(() => { const updBat = () => window.tv?.getPadBat?.().then((v) => setPadBat(typeof v === 'number' ? v : null)).catch(() => {}); updBat(); const iv = setInterval(updBat, 15000); return () => clearInterval(iv); }, []); const [devModal, setDevModal] = useState(false); const [btDevs, setBtDevs] = useState([]); const [devScan, setDevScan] = useState(false); const [connId, setConnId] = useState(null); const connectDev = async (dv) => { if (!dv?.id || connId) return; playSfx('ok'); setConnId(dv.id); try { await window.tv?.connectBt?.(dv.id); await scanDevs(); } catch {} setConnId(null); }; const scanDevs = async () => { setDevScan(true); try { const r = await window.tv?.getBtDevices?.(); setBtDevs(Array.isArray(r) ? r : []); } catch {} setDevScan(false); }; const [btBusy, setBtBusy] = useState(false); useEffect(() => { window.tv?.getBt?.().then((v) => setBtOn(!!v)).catch(() => {}); }, []); const toggleBt = async (e) => { e?.stopPropagation?.(); if (btBusy) return; playSfx('ok'); const next = !btOn; setBtOn(next); setBtBusy(true); try { const res = await window.tv?.toggleBt?.(next); if (typeof res === 'boolean') setBtOn(res); } catch {} setBtBusy(false); }; const [prefs, setPrefs] = useState(() => { try { return JSON.parse(localStorage.getItem('ps5_prefs') || '{}'); } catch { return {}; } }); useEffect(() => { const fn = (e) => setPrefs(e.detail || {}); window.addEventListener('ps5-prefs', fn); return () => window.removeEventListener('ps5-prefs', fn); }, []); const loadSys = async () => { const info = await window.tv?.getSysInfo?.(); if (info) setSysInfo(info); }; useEffect(() => { if (!curUser) return; if (window.__ps5Bgm) { window.__ps5Bgm.volume = bgmVol; window.__ps5Bgm.play().catch(() => {}); } if (window.__ps5Bgm) { window.__ps5Bgm.volume = bgmVol; window.__ps5Bgm.play().catch(() => {}); } loadSys(); const iv = setInterval(() => { if (!playingIdRef.current && bgmRef.current) { bgmRef.current.volume = bgmVol; if (bgmRef.current.paused) bgmRef.current.play().catch(() => {}); } }, 350); return () => clearInterval(iv); }, [curUser, bgmVol]);
  const [qOpen, setQOpen] = useState(false);
  const [qText, setQText] = useState('');
   const [modal, setModal] = useState(null);
  const [miniGame, setMiniGame] = useState(null);
  const [fTitle, setFTitle] = useState('');
  const [fPath, setFPath] = useState('');
  const [fUrl, setFUrl] = useState('');
  const [fCover, setFCover] = useState('');
  const playingIdRef = useRef(null); const menuBgRef = useRef(null); const gameStartRef = useRef(0); const bgmRef = useRef(window.__ps5Bgm || null); useEffect(() => { if (!window.__ps5Bgm) { const a = new Audio(bgmSrc); a.loop = true; a.volume = bgmVol; window.__ps5Bgm = a; } }, []);

  useEffect(() => { localStorage.setItem('ps5_users', JSON.stringify(users)); }, [users]);
  useEffect(() => { localStorage.setItem('ps5_items', JSON.stringify(items)); }, [items]);
  useEffect(() => { const t = () => setClock(new Date().toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' })); t(); const iv = setInterval(t, 1000); return () => clearInterval(iv); }, []);

  useEffect(() => {
    const resume = () => {
      if (!playingIdRef.current) return;
      const mins = Math.max(0, Math.round((Date.now() - (gameStartRef.current || Date.now())) / 60000));
      const pid = playingIdRef.current;
      playingIdRef.current = null; window.__ps5Playing = false;
      gameStartRef.current = null;
      if (mins > 0) {
        setItems((p) => p.map((x) => {
          if (x.id !== pid) return x;
          const prevH = parseFloat(String(x.hours || '0').replace(/[^\d.]/g, '')) || 0;
          const nextH = (prevH + mins / 60).toFixed(1).replace(/\.0$/, '') + 's';
          return { ...x, hours: nextH };
        }));
      }
      if (bgmRef.current) bgmRef.current.play().catch(() => {});
    };
    window.tv?.onGameClosed?.(resume);
    const onVis = () => { if (!document.hidden && playingIdRef.current) setTimeout(resume, 1200); };
    window.addEventListener('focus', onVis);
    return () => window.removeEventListener('focus', onVis);
  }, []);
  const startBgm = () => { if (bgmRef.current) { bgmRef.current.volume = bgmVol; bgmRef.current.play().catch(() => {}); } };

  const baseList = cat === 'all' ? items : items.filter((x) => x.cat === cat);
  const list = qText.trim() ? baseList.filter((x) => x.title.toLowerCase().includes(qText.trim().toLowerCase())) : baseList;
  const cur = list[idx] || list[0] || items[0];
  const [padName, setPadName] = useState(null); const [hubIdx, setHubIdx] = useState(-1); const [padMsg, setPadMsg] = useState('DualSense bağlayıp bir tuşa basın'); const padCool = useRef(0); useEffect(() => { const pName = (r) => !r ? null : (r.toLowerCase().includes('dualsense') || r.toLowerCase().includes('054c')) ? 'DualSense (PS5)' : (r.split('(')[0].trim() || 'Oyun Kolu'); const chk = () => { const gs = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : []; if (gs[0]) { setPadName(pName(gs[0].id)); setPadMsg('Kablosuz / USB Bağlı'); } else { setPadName(null); setPadMsg('DualSense bağlayıp bir tuşa basın'); } }; chk(); window.addEventListener('gamepadconnected', () => { chk(); setTimeout(() => { if (window.__ps5Bgm && !window.__ps5Playing) window.__ps5Bgm.play().catch(() => {}); }, 250); }); window.addEventListener('gamepaddisconnected', chk); let raf; const poll = () => { const gs = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : []; const gp = gs[0]; if (gp) { if (!padName) { setPadName(pName(gp.id)); setPadMsg('Kablosuz / USB Bağlı'); } const now = Date.now(); if (now - padCool.current > 210 && curUser) { const ax = gp.axes?.[0] || 0;
          const ay = gp.axes?.[1] || 0;
          const r = gp.buttons?.[15]?.pressed || ax > 0.55;
          const l = gp.buttons?.[14]?.pressed || ax < -0.55;
          const up = gp.buttons?.[12]?.pressed || ay < -0.6;
          const dn = gp.buttons?.[13]?.pressed || ay > 0.6;
          const r1 = gp.buttons?.[5]?.pressed; const r2 = gp.buttons?.[7]?.pressed || (gp.buttons?.[7]?.value || 0) > 0.5;
          const x = gp.buttons?.[0]?.pressed;
          const o = gp.buttons?.[1]?.pressed;
          const t = gp.buttons?.[3]?.pressed;
          const op = gp.buttons?.[9]?.pressed;
          const cats = ['all', 'games', 'media'];
          const openHub = (hi) => {
            playSfx('ok');
            if (hi === 0) setStatModal(true);
            else if (hi === 1) { const g = navigator.getGamepads?.()?.[0]; if (g) { setPadName(pName(g.id)); setPadMsg('Kablosuz / USB Ba\u011fl\u0131'); } else { setPadName(null); setPadMsg('Kol bulunamad\u0131 (Klavye Aktif)'); } }
            else if (hi === 2) { setSysTab('storage'); setSysMenu(true); }
            else if (hi === 3 && cur) launch(cur);
            else if (hi === 4) setCurUser(null);
            else if (hi === 5 && items[0]) launch(items[0]);
            else if (hi === 6) { setModal('new'); setFTitle(''); setFPath(''); setFUrl(''); setFCover(''); }
            else if (hi === 7) { setSysTab('system'); setSysMenu(true); }
          };
          if (r1 && !modal && !sysMenu) { padCool.current = now; playSfx('nav'); setHubIdx(-1); setIdx(0); setCat((c) => cats[(cats.indexOf(c) + 1) % 3]); }
          else if (r2 && !modal && !sysMenu) { padCool.current = now; playSfx('nav'); setHubIdx(-1); setIdx(0); setCat((c) => cats[(cats.indexOf(c) + 2) % 3]); }
          else if (dn && hubIdx === -1 && !modal && !sysMenu && !statModal) { padCool.current = now; playSfx('nav'); setHubIdx(0); }
          else if (up && hubIdx >= 0 && !modal && !sysMenu && !statModal) { padCool.current = now; playSfx('nav'); setHubIdx(-1); }
          else if (r && !modal && !sysMenu && !statModal) {
            padCool.current = now; playSfx('nav');
            if (hubIdx >= 0) setHubIdx((h) => (h + 1) % 8);
            else setIdx((i) => (i + 1) % Math.max(1, list.length));
          }
          else if (l && !modal && !sysMenu && !statModal) {
            padCool.current = now; playSfx('nav');
            if (hubIdx >= 0) setHubIdx((h) => (h + 7) % 8);
            else setIdx((i) => (i - 1 + Math.max(1, list.length)) % Math.max(1, list.length));
          }
          else if (x && !modal && !sysMenu && !statModal) {
            padCool.current = now;
            if (hubIdx >= 0) openHub(hubIdx);
            else if (cur) launch(cur);
          }
          else if (o) { padCool.current = now; playSfx('back'); if (modal || sysMenu || statModal || cardMenu) { setModal(null); setSysMenu(false); setStatModal(false); setCardMenu(null); } else if (hubIdx >= 0) setHubIdx(-1); }
          else if (t && !modal && !sysMenu) { padCool.current = now; playSfx('nav'); setQOpen((v) => !v); }
          else if (op && !modal) { padCool.current = now; playSfx('ok'); setSysTab('system'); setSysMenu((v) => !v); } } } raf = requestAnimationFrame(poll); }; raf = requestAnimationFrame(poll); return () => { cancelAnimationFrame(raf); window.removeEventListener('gamepadconnected', chk); window.removeEventListener('gamepaddisconnected', chk); }; }, [curUser, modal, sysMenu, statModal, list.length, cur, padName]);
  

  useEffect(() => {
    if (!curUser || modal) return;
    const k = (e) => {
      if (e.key === 'ArrowRight') setIdx((i) => (i + 1) % Math.max(1, list.length));
      else if (e.key === 'ArrowLeft') setIdx((i) => (i - 1 + Math.max(1, list.length)) % Math.max(1, list.length));
      else if (e.key === 'Enter' && cur) launch(cur);
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [curUser, modal, list.length, cur]);

  const launch = async (it) => { try { console.log('LAUNCH:', it);
    if (!it) return;
    if (it.kind !== 'sys') {
      playBootSfx();
      setLaunchingItem(it);
      if (window.__ps5Bgm) window.__ps5Bgm.volume = 0.05;
      await new Promise((r) => setTimeout(r, 2600));
      setLaunchingItem(null);
    }
    playingIdRef.current = it.id;
    window.__ps5Playing = true;
    if (window.__ps5Bgm) window.__ps5Bgm.pause(); if (bgmRef.current) bgmRef.current.pause();
    gameStartRef.current = Date.now();
    if (it.id === 'neondrift' || it.id === 'cybersniper') { window.__ps5Playing = false; setMiniGame(it.id); return; }
      if (it.id === 'rbx' && !it.path) await window.tv?.launchRoblox?.();
    else if ((it.id === 'sp' || it.title?.toLowerCase() === 'spotify') && !it.path) await window.tv?.launchSpotify?.();
    else if (it.path) {
      const ok = await window.tv?.launch?.(it.path);
      if (!ok) { window.__ps5Playing = false; openEdit(it); }
    } else if (it.url) await window.tv?.openUrl?.(it.url);
    else {
      window.__ps5Playing = false;
      const picked = await window.tv?.pickFile?.('exe');
      if (picked) {
        const upd = items.map((x) => (x.id === it.id ? { ...x, path: picked } : x));
        setItems(upd);
        window.tv?.saveItems?.(upd);
        await window.tv?.launch?.(picked);
      }
    }
  } catch (err) { alert('HATA: ' + err.message); } };

  const openEdit = (it) => { setModal(it); setFTitle(it.title); setFPath(it.path || ''); setFUrl(it.url || ''); setFCover(it.cover || ''); };
  const save = (e) => {
    e?.preventDefault?.();
    const autoName = fTitle.trim() || (fPath ? fPath.split(/[\\/]/).pop().replace(/\.(exe|lnk|url)$/i, '') : '') || 'Yeni Uygulama';
    let next;
    if (modal === 'new') next = [...items, { id: 'c-' + Date.now(), title: autoName, cat: fPath ? 'games' : 'media', path: fPath, url: fUrl, cover: fCover, img: fCover, hours: '0s', tr: 'Yeni', desc: fPath || fUrl || '\u00d6zel uygulama' }];
    else next = items.map((x) => x.id === modal.id ? { ...x, title: autoName, path: fPath, url: fUrl, cover: fCover, img: fCover || x.img } : x);
    setItems(next);
    window.tv?.saveItems?.(next);
    setModal(null);
  };
  const del = (id) => { setItems((p) => p.filter((x) => x.id !== id)); setIdx(0); setModal(null); };

  if (!curUser) return h(BootScreen, {
    users,
    onPick: (u) => { startBgm(); setCurUser(u); },
    onAdd: (name, av) => { const nu = { id: 'u-' + Date.now(), name, av }; setUsers((p) => [...p, nu]); return nu; },
    onEdit: (id, patch) => setUsers((p) => p.map((x) => x.id === id ? { ...x, ...patch } : x)),
    onDelete: (id) => setUsers((p) => p.length > 1 ? p.filter((x) => x.id !== id) : p)
  });  return h('div', {  style: { animation: 'ps5MenuEnter 1.2s cubic-bezier(0.16,1,0.3,1) both' }, className: 'relative flex h-screen w-screen flex-col justify-between overflow-hidden bg-[#0c0e14] text-white select-none' },
    
    h('style', null, '@keyframes ps5RgbSpin{0%{transform:rotate(0deg);filter:hue-rotate(0deg)}100%{transform:rotate(360deg);filter:hue-rotate(360deg)}}@keyframes ps5RgbGlow{0%{filter:drop-shadow(0 0 18px #ff0055)}33%{filter:drop-shadow(0 0 22px #00ff88)}66%{filter:drop-shadow(0 0 22px #00ccff)}100%{filter:drop-shadow(0 0 18px #ff0055)}}'),
    h('div', { style: { animation: 'ps5FadeVeil 0.95s ease-out forwards' }, className: 'pointer-events-none fixed inset-0 z-50 bg-black' }),
    prefs.particles !== false && h('canvas', { ref: menuBgRef, className: 'pointer-events-none absolute inset-0 h-full w-full block opacity-100' }),
    cur?.cover && h('img', { src: cur.cover, className: 'pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35 transition-all duration-700' }),
    h('div', { className: 'pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_85%_60%_at_18%_15%,rgba(168,122,68,0.38),rgba(10,12,18,0.82)_65%,rgba(7,9,14,0.96)_100%)]' }),
    
      h('div', { className: 'flex items-center gap-8' },
        ['all', 'games', 'media'].map((c) => h('button', { key: c, onClick: () => { setCat(c); setIdx(0); }, className: 'relative pb-1.5 text-[22px] tracking-wide transition-all ' + (cat === c ? 'font-normal text-white drop-shadow-[0_0_14px_rgba(255,255,255,0.45)]' : 'font-extralight text-white/45 hover:text-white/85') },
          c === 'all' ? 'T\u00fcm\u00fc' : c === 'games' ? 'Oyunlar' : 'Medya',
          cat === c && h('span', { className: 'absolute right-0 bottom-0 left-0 h-[2px] rounded-full bg-white shadow-[0_0_10px_#fff]' })
        ))
      ,
        qOpen && h('input', { autoFocus: true, value: qText, onChange: (e) => { setQText(e.target.value); setIdx(0); }, placeholder: 'Oyun veya uygulama ara...', className: 'w-52 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs text-white outline-none backdrop-blur-xl' }),
        h('button', { onClick: () => window.tv?.openVpn?.(), title: 'VPN Ba\u011flant\u0131s\u0131', className: 'flex items-center gap-2 rounded-full border border-white/15 bg-white/[0.07] px-3.5 py-1.5 text-xs font-light tracking-wide text-white/90 backdrop-blur-md transition hover:border-white/45 hover:bg-white/15' }, h('span', { className: 'h-2 w-2 rounded-full bg-emerald-400 shadow-[0_0_8px_#34d399]' }), 'VPN'),
        h('button', { onClick: () => { setModal('new'); setFTitle(''); setFPath(''); setFUrl(''); setFCover(''); }, className: 'rounded-full border border-white/15 bg-white/[0.07] px-4 py-1.5 text-xs font-light tracking-wide text-white/90 backdrop-blur-md transition hover:border-white/45 hover:bg-white/15' }, '+ Oyun / EXE Ekle'),
        h('button', { onClick: () => { setQOpen((v) => !v); setQText(''); }, title: 'Ara', className: 'ml-auto grid h-9 w-9 place-items-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white' }, h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '2', className: 'h-5 w-5' }, h('circle', { cx: '11', cy: '11', r: '7' }), h('path', { d: 'm20 20-3.5-3.5' }))),
      padName && padBat !== null && h('div', { title: padName + ' Pil Seviyesi: %' + padBat, className: 'flex items-center gap-1.5 rounded-full border border-white/15 bg-white/[0.07] px-3 py-1.5 text-xs font-medium tracking-wide backdrop-blur-md ' + (padBat <= 20 ? 'text-rose-300 border-rose-400/40' : 'text-white/90') }, h('svg', { className: 'h-3.5 w-3.5 ' + (padBat <= 20 ? 'text-rose-400' : 'text-emerald-300'), fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', strokeWidth: 2 }, h('rect', { x: 2, y: 7, width: 18, height: 10, rx: 2 }), h('path', { d: 'M22 11v2' })), h('span', null, '%' + padBat)),
      h('button', { onClick: toggleBt, title: btOn ? 'Bluetooth A\u00e7\u0131k (Kapatmak i\u00e7in t\u0131kla)' : 'Bluetooth Kapal\u0131 (A\u00e7mak i\u00e7in t\u0131kla)', className: 'flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-light tracking-wide backdrop-blur-md transition ' + (btOn ? 'border-sky-300/60 bg-sky-400/20 text-sky-100 shadow-[0_0_16px_rgba(56,189,248,0.4)]' : 'border-white/15 bg-white/[0.07] text-white/70 hover:border-white/45 hover:bg-white/15 hover:text-white') }, h('svg', { className: 'h-3.5 w-3.5 ' + (btOn ? 'text-sky-300' : 'text-white/60'), fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', strokeWidth: 2 }, h('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: 'M7 7l10 10-5 5V2L17 7l-10 10' })),
      h('button', { onClick: (e) => { e.stopPropagation(); setSysTab('system'); setSysMenu(true); }, title: 'Ayarlar', className: 'ml-auto grid h-9 w-9 place-items-center rounded-full text-white/85 transition hover:bg-white/10 hover:text-white' }, h('svg', { viewBox: '0 0 24 24', fill: 'currentColor', className: 'h-5 w-5' }, h('path', { d: 'M19.14 12.94c.04-.3.06-.61.06-.94 0-.32-.02-.64-.07-.94l2.03-1.58a.49.49 0 0 0 .12-.61l-1.92-3.32a.49.49 0 0 0-.59-.22l-2.39.96c-.5-.38-1.03-.7-1.62-.94l-.36-2.54a.484.484 0 0 0-.48-.41h-3.84c-.24 0-.43.17-.47.41l-.36 2.54c-.59.24-1.13.57-1.62.94l-2.39-.96c-.22-.08-.47 0-.59.22L2.74 8.87c-.12.21-.08.47.12.61l2.03 1.58c-.05.3-.09.63-.09.94s.02.64.07.94l-2.03 1.58a.49.49 0 0 0-.12.61l1.92 3.32c.12.22.37.29.59.22l2.39-.96c.5.38 1.03.7 1.62.94l.36 2.54c.05.24.24.41.48.41h3.84c.24 0 .44-.17.47-.41l.36-2.54c.59-.24 1.13-.56 1.62-.94l2.39.96c.22.08.47 0 .59-.22l1.92-3.32c.12-.22.07-.47-.12-.61l-2.01-1.58zM12 15.6A3.6 3.6 0 1 1 12 8.4a3.6 3.6 0 0 1 0 7.2z' }))),
        h('button', { onClick: () => setCurUser(null), title: curUser.name, className: 'relative grid h-9 w-9 place-items-center overflow-hidden rounded-full ring-1 ring-white/50 transition hover:scale-105' },
          curUser.pic ? h('img', { src: curUser.pic, className: 'h-full w-full object-cover' }) : h('div', { className: 'grid h-full w-full place-items-center bg-gradient-to-br ' + (curUser.grad || 'from-sky-400 to-indigo-600') + ' text-sm font-medium' }, (curUser.name?.[0] || 'U').toUpperCase()),
          h('span', { className: 'absolute bottom-0 right-0 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#0c0e14]' })
        ),
        h('span', { className: 'pl-1 text-xl font-light tracking-wider text-white/95' }, clock),
        )
    ),
    h('section', { style: { animation: 'ps5TopIn 1.05s cubic-bezier(0.16,1,0.3,1) 0.18s both' }, className: 'relative z-10 flex items-start gap-3 px-12 pt-3' },
      h('div', { className: 'flex flex-col items-center' },
        h('div', { className: 'grid h-[94px] w-[94px] place-items-center rounded-[20px] border border-white/15 bg-white/[0.06] text-white/90 backdrop-blur-xl' },
          h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.6', className: 'h-10 w-10' }, h('circle', { cx: '12', cy: '12', r: '9' }), h('polygon', { points: '16.24 7.76 14.12 14.12 7.76 16.24 9.88 9.88 16.24 7.76', fill: 'currentColor', stroke: 'none' }))
        ),
        h('span', { className: 'mt-2 text-xs font-light tracking-wide text-white/65' }, 'Ke\u015ffet')
      ),
      list.map((it, i) => {
        const active = i === idx;
        const art = it.id === 'val' ? 'from-[#ff4655] via-[#881337] to-[#0f1923]' : it.id === 'gta4' ? 'from-[#f59e0b] via-[#78350f] to-[#18181b]' : it.id === 'rbx' ? 'from-[#0ea5e9] via-[#1e3a8a] to-[#090d16]' : it.id === 'yt' ? 'from-[#ff0000] via-[#7f1d1d] to-[#09090b]' : it.id === 'sp' ? 'from-[#1db954] via-[#064e3b] to-[#09090b]' : 'from-indigo-500 via-slate-900 to-black';
        const badge = it.id === 'val' ? 'V' : it.id === 'gta4' ? 'IV' : it.id === 'rbx' ? '\u25a3' : it.id === 'yt' ? '\u25b6' : it.id === 'sp' ? '\u266b' : '\u2605';
        return h('div', { key: it.id, style: { animation: 'ps5CardSlide 0.85s cubic-bezier(0.16,1,0.3,1) ' + (0.2 + i * 0.08) + 's both' }, className: 'flex flex-col items-start' },
          h('button', {
            onClick: () => { if (active) launch(it); else setIdx(i); }, onMouseEnter: () => setIdx(i), style: active ? { animation: 'ps5RgbGlow 3s linear infinite' } : undefined,
            onContextMenu: (e) => { e.preventDefault(); setIdx(i); setCmIdx(0); setCardMenu({ it, x: e.clientX, y: e.clientY }); },
            className: 'group relative overflow-hidden transition-all duration-300 ' + (active ? 'h-[128px] w-[128px] rounded-[24px] p-[3px] ' : 'h-[94px] w-[94px] rounded-[20px] opacity-85 hover:opacity-100 ring-1 ring-white/15')
          },
            h('div', { className: 'relative z-10 h-full w-full overflow-hidden ' + (active ? 'rounded-[21px]' : 'rounded-[20px]') }, it.cover ? h('img', { src: it.cover, className: 'h-full w-full object-cover' }) : h('div', { className: 'relative flex h-full w-full flex-col justify-between bg-gradient-to-br ' + art + ' p-3 text-left' },
              h('span', { className: 'pointer-events-none absolute -right-2 -bottom-3 text-6xl font-black text-white/15 select-none' }, badge),
              h('span', { className: 'inline-block w-fit rounded bg-black/35 px-1.5 py-0.5 text-[8px] font-bold tracking-widest text-white/80 uppercase' }, it.cat === 'games' ? 'PS5' : 'APP'),
              h('span', { className: 'relative z-10 font-extrabold tracking-tight text-white drop-shadow ' + (active ? 'text-base leading-tight' : 'text-xs leading-tight') }, it.title)
            ))
          ),
          active && h('span', { className: 'mt-2 text-sm font-normal tracking-wide text-white' }, it.title)
        );
      })
    ),    h('main', { style: { animation: 'ps5HubIn 1.15s cubic-bezier(0.16,1,0.3,1) 0.32s both' }, className: 'relative z-20 flex flex-1 flex-col justify-end px-12 pb-8 pt-2' },
      h('div', { className: 'mb-3 flex items-center justify-between' },
        h('span', { className: 'text-[22px] font-extralight tracking-wide text-white/95' }, 'Tekrar ho\u015f geldin, ' + curUser.name),
        h('span', { className: 'text-xs font-light tracking-wider text-white/45' }, 'Sa\u011f T\u0131k: Se\u00e7enekler  \u2022  Enter: Oyna')
      ),
      h('div', { className: 'grid h-[410px] grid-cols-4 grid-rows-3 gap-4' },
        h('div', { onClick: () => setStatModal(true), style: { gridColumn: '1 / span 1', gridRow: '1 / span 1' }, className: (hubIdx === 0 ? 'ring-[2.5px] ring-white scale-[1.02] ' : '') + 'flex flex-col justify-between p-4 rounded-2xl border border-white/10 bg-gradient-to-b from-[#1b1f2b]/85 to-[#12151e]/90 shadow-[0_10px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/35 cursor-pointer' },
          h('div', { className: 'flex items-center justify-between text-xs font-medium text-white/90' },
            h('span', { className: 'flex items-center gap-1.5' }, h('span', { className: 'text-amber-400' }, '\ud83c\udfae'), items.length + ' Oyun'),
            h('span', { className: 'flex items-center gap-1.5' }, h('span', { className: 'text-sky-400' }, '\u23f1'), cur?.hours || '0s'),
            h('span', { className: 'flex items-center gap-1.5' }, h('span', { className: 'text-emerald-400' }, '\ud83c\udfc6'), cur?.tr || '26')
          ),
          h('div', { className: 'space-y-1.5' },
            h('div', { className: 'flex justify-between text-[11px] text-white/65' }, h('span', null, 'En \u00e7ok oynanan: ' + (items[0]?.title || 'VALORANT')), h('span', { className: 'text-sky-400' }, '72%')),
            h('div', { className: 'h-1.5 w-full overflow-hidden rounded-full bg-white/10' }, h('div', { className: 'h-full w-[72%] rounded-full bg-gradient-to-r from-sky-400 to-indigo-400' }))
          )
        ),
        h('div', { onClick: () => { const gp = navigator.getGamepads?.()?.[0]; if (gp) { setPadName(gp.id.split('(')[0].trim() || 'DualSense'); setPadMsg('Oyun Kolu Ba\u011fl\u0131'); } else { setPadName(null); setPadMsg('Kol bulunamad\u0131 (Klavye Aktif)'); } }, style: { gridColumn: '1 / span 1', gridRow: '2 / span 1' }, className: (hubIdx === 1 ? 'ring-[2.5px] ring-white scale-[1.02] ' : '') + 'flex items-center gap-4 px-5 py-3 rounded-2xl border border-white/10 bg-gradient-to-b from-[#1b1f2b]/85 to-[#12151e]/90 shadow-[0_10px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/35 cursor-pointer' },
          h('div', { className: 'relative grid h-16 w-16 shrink-0 place-items-center' },
            h('svg', { viewBox: '0 0 100 100', className: 'h-16 w-16 -rotate-90' },
              h('circle', { cx: '50', cy: '50', r: '44', fill: 'none', stroke: 'rgba(255,255,255,0.12)', strokeWidth: '5' }),
              h('circle', { cx: '50', cy: '50', r: '44', fill: 'none', stroke: padName ? '#34d399' : '#38bdf8', strokeWidth: '5', strokeDasharray: '230 276', strokeLinecap: 'round' })
            ),
            h('div', { className: 'absolute flex flex-col items-center text-white/90' },
              h('span', { className: 'text-[10px] font-bold leading-none' }, '1'),
              h('svg', { viewBox: '0 0 24 24', fill: 'currentColor', className: 'mt-0.5 h-5 w-5' }, h('path', { d: 'M17.5 7H6.5C4.01 7 2 9.01 2 11.5v4.2c0 1.49 1.21 2.7 2.7 2.7.92 0 1.77-.47 2.26-1.25L8.4 15h7.2l1.44 2.15c.49.78 1.34 1.25 2.26 1.25 1.49 0 2.7-1.21 2.7-2.7v-4.2C22 9.01 19.99 7 17.5 7z' }))
            )
          ),
          h('div', null,
            h('div', { className: 'text-sm font-normal text-white' }, padName || 'DualSense / Klavye'),
            h('div', { className: 'mt-0.5 text-[11px] ' + (padName ? 'text-emerald-400' : 'text-sky-400/80') }, padMsg)
          )
        ),
        h('div', { onClick: (e) => { e.stopPropagation(); setSysTab('storage'); setSysMenu(true); }, style: { gridColumn: '1 / span 1', gridRow: '3 / span 1' }, className: (hubIdx === 2 ? 'ring-[2.5px] ring-white scale-[1.02] ' : '') + 'flex items-center justify-between px-5 py-3 rounded-2xl border border-white/10 bg-gradient-to-b from-[#1b1f2b]/85 to-[#12151e]/90 shadow-[0_10px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/35 cursor-pointer' },
          h('div', null,
            h('div', { className: 'flex items-center gap-2 text-xs font-medium text-white' }, h('span', { className: 'inline-block h-2.5 w-3.5 rounded-sm bg-sky-400' }), h('span', null, sysInfo?.disks?.[0] ? (sysInfo.disks[0].DeviceID + ' Yerel Disk') : 'Depolama Alan\u0131')),
            h('div', { className: 'mt-1.5 space-y-0.5 text-[11px] text-white/55' },
              h('div', { className: 'flex items-center gap-2' }, h('span', { className: 'h-1.5 w-1.5 rounded-full bg-sky-400' }), h('span', null, 'Oyunlar ve Uygulamalar')),
              h('div', { className: 'flex items-center gap-2' }, h('span', { className: 'h-1.5 w-1.5 rounded-full bg-amber-400' }), h('span', null, 'Medya Galerisi'))
            )
          ),
          h('div', { className: 'grid h-14 w-14 shrink-0 place-items-center rounded-full border-[3px] border-sky-400/70 text-center text-[10px] leading-tight text-white/95' }, (sysInfo?.disks?.[0]?.FreeSpace ? Math.round(sysInfo.disks[0].FreeSpace / (1024**3)) + ' GB' : '0 GB'), h('br'), 'Bo\u015f')
        ),
        cur && h('div', { style: { gridColumn: '2 / span 1', gridRow: '1 / span 3' }, className: (hubIdx === 3 ? 'ring-[2.5px] ring-white scale-[1.02] ' : '') + 'relative flex flex-col justify-between overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-b from-[#212634]/90 to-[#12151e]/95 p-6 shadow-[0_16px_45px_rgba(0,0,0,0.5)] backdrop-blur-2xl transition-all duration-300 hover:border-white/35' },
          cur.cover && h('img', { src: cur.cover, className: 'pointer-events-none absolute inset-0 h-full w-full object-cover opacity-35' }),
          h('div', { className: 'relative z-10' },
            h('div', { className: 'flex items-center justify-between' }, h('span', { className: 'rounded-full bg-white/15 px-3 py-0.5 text-[10px] font-semibold tracking-widest text-white/90 uppercase' }, cur.path ? 'EXE HAZIR' : 'PS5 | PC'), h('span', { className: 'text-[11px] text-white/60' }, cur.hours || '0s')),
            h('h2', { className: 'mt-4 text-3xl font-light tracking-tight text-white' }, cur.title),
            h('p', { className: 'mt-2 text-xs leading-relaxed text-white/70' }, cur.desc || cur.path || cur.url)
          ),
          h('div', { className: 'relative z-10 space-y-3' },
            h('div', { className: 'relative z-40 flex items-center gap-3' },
              h('button', { onClick: () => launch(cur), className: 'flex-1 rounded-full bg-white py-3 text-sm font-bold tracking-wide text-slate-950 shadow-[0_0_25px_rgba(255,255,255,0.28)] transition hover:scale-[1.03]' }, 'Oyna'),
              h('button', { onClick: () => openEdit(cur), title: 'EXE ve Kapak Se\u00e7', className: 'grid h-11 w-11 place-items-center rounded-full border border-white/25 bg-white/10 text-base transition hover:scale-105 hover:bg-white/20' }, '\u2026')
            ),
            h('button', { onClick: () => openEdit(cur), className: 'flex w-full items-center justify-between text-[11px] text-white/60 transition hover:text-white' }, h('span', null, '\ud83d\udcf7 Kapak & EXE Ayarla'), h('span', null, cur.path ? 'Yerel Uygulama >' : 'H\u0131zl\u0131 Ba\u015flatma >'))
          )
        ),        h('div', { onClick: () => setCurUser(null), style: { gridColumn: '3 / span 1', gridRow: '1 / span 2' }, className: (hubIdx === 4 ? 'ring-[2.5px] ring-white scale-[1.02] ' : '') + 'flex flex-col justify-between p-5 rounded-2xl border border-white/10 bg-gradient-to-b from-[#1b1f2b]/85 to-[#12151e]/90 shadow-[0_10px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/35 cursor-pointer' },
          h('div', null,
            h('div', { className: 'flex items-center justify-between' }, h('span', { className: 'text-sm font-medium text-white' }, '\ud83d\udc65 Arkada\u015flar ve Profil'), h('span', { className: 'rounded-full bg-emerald-500/20 px-2.5 py-0.5 text-[10px] text-emerald-300' }, '\u00c7evrimi\u00e7i')),
            h('p', { className: 'mt-2.5 text-xs leading-relaxed text-white/55' }, 'Aktif oyuncu: ' + curUser.name + '. Yeni profil eklemek, isim de\u011fi\u015ftirmek veya avatar se\u00e7mek i\u00e7in t\u0131kla.')
          ),
          h('span', { className: 'self-start text-xs font-medium text-sky-400' }, 'Profilleri Y\u00f6net >')
        ),
        h('div', { style: { gridColumn: '3 / span 1', gridRow: '3 / span 1' }, className: (hubIdx === 5 ? 'ring-[2.5px] ring-white scale-[1.02] ' : '') + 'flex flex-col justify-center px-5 py-3 rounded-2xl border border-white/10 bg-gradient-to-b from-[#1b1f2b]/85 to-[#12151e]/90 shadow-[0_10px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-all duration-300 hover:border-white/35' },
          h('div', { className: 'text-xs font-medium text-white' }, '\u25d4 Son Oynananlar'),
          h('div', { className: 'mt-1.5 flex items-center gap-2 overflow-hidden' },
            items.slice(0, 3).map((x, xi) => h('button', { key: x.id, onClick: () => { setIdx(xi); launch(x); }, className: 'rounded-full border border-white/15 bg-white/[0.06] px-2.5 py-0.5 text-[11px] text-white/80 transition hover:border-white/50 hover:bg-white/15 hover:text-white' }, x.title))
          )
        ),
        h('div', { onClick: () => { setModal('new'); setFTitle(''); setFPath(''); setFUrl(''); setFCover(''); }, style: { gridColumn: '4 / span 1', gridRow: '1 / span 2' }, className: (hubIdx === 6 ? 'ring-[2.5px] ring-white scale-[1.02] ' : '') + 'relative flex flex-col justify-between overflow-hidden rounded-2xl border border-sky-300/35 bg-gradient-to-br from-[#166be8] via-[#0c4eb8] to-[#072b6e] p-5 shadow-[0_14px_38px_rgba(14,88,204,0.45)] transition-all duration-300 hover:-translate-y-0.5 hover:border-white/60 cursor-pointer' },
          h('div', { className: 'inline-block w-fit rounded-full bg-white/15 px-2.5 py-0.5 text-[10px] font-semibold tracking-wider text-white uppercase' }, 'PS5 S\u0130STEM'),
          h('div', null,
            h('div', { className: 'text-lg font-medium text-white' }, 'Yenilikler'),
            h('div', { className: 'mt-1 text-xs text-sky-100/90' }, 'PS5 Game Launcher 2.0.0 — EXE & Donan\u0131m Taray\u0131c\u0131 Aktif'),
            h('span', { className: 'mt-3 block text-xs font-semibold text-white' }, '+ Yeni Oyun / EXE Ekle >')
          )
        ),
        h('div', { onClick: (e) => { e.stopPropagation(); setSysTab('system'); setSysMenu(true); }, style: { gridColumn: '4 / span 1', gridRow: '3 / span 1' }, className: (hubIdx === 7 ? 'ring-[2.5px] ring-white scale-[1.02] ' : '') + 'flex flex-col justify-center px-5 py-3 rounded-2xl border border-white/10 bg-gradient-to-b from-[#1b1f2b]/85 to-[#12151e]/90 shadow-[0_10px_32px_rgba(0,0,0,0.4)] backdrop-blur-2xl transition-all duration-300 hover:-translate-y-0.5 hover:border-white/35 cursor-pointer' },
          h('div', { className: 'flex items-center justify-between text-xs font-medium text-white' }, h('span', null, '\u2699\ufe0f Sistem Durumu'), h('span', { className: 'text-[10px] text-sky-400' }, 'Detay >')),
          h('div', { className: 'mt-1 truncate text-xs text-white/60' }, sysInfo?.gpu || 'Donan\u0131m bilgilerini g\u00f6r\u00fcnt\u00fcle')
        )
      )
    ),    sysMenu && h(SettingsModal, { initialTab: sysTab, onClose: () => setSysMenu(false), sysInfo, onRescan: loadSys, bgmVol, setBgmVol, padName, curUser, onSwitchUser: () => setCurUser(null), items, onLaunch: launch, bgmVol, onVolChange: (v) => { setBgmVol(v); if (bgmRef.current) bgmRef.current.volume = v; }, curUser, onSwitchUser: () => setCurUser(null) }),
        launchingItem && h('div', { style: { animation: 'ps5ModalBg 0.5s ease-out both' }, className: 'fixed inset-0 z-[999] flex flex-col items-center justify-center overflow-hidden bg-[#03050a] text-white' },
      (launchingItem.bg || launchingItem.img) && h('img', { src: launchingItem.bg || launchingItem.img, style: { animation: 'ps5ModalPop 2.2s cubic-bezier(0.16,1,0.3,1) both' }, className: 'pointer-events-none absolute inset-0 h-full w-full scale-105 object-cover opacity-45' }),
      h('div', { className: 'pointer-events-none absolute inset-0 bg-gradient-to-t from-[#03050a] via-[#03050a]/55 to-[#03050a]/80' }),
      h('div', { className: 'pointer-events-none absolute inset-0 bg-[radial-gradient(circle_at_center,rgba(56,189,248,0.18),transparent_65%)]' }),
      h('div', { style: { animation: 'ps5ModalPop 1s cubic-bezier(0.16,1,0.3,1) both' }, className: 'relative z-10 flex flex-col items-center px-6 text-center' },
        (launchingItem.img || launchingItem.bg) && h('div', { className: 'relative mb-7 h-52 w-52 overflow-hidden rounded-[32px] border border-white/25 shadow-[0_25px_80px_rgba(0,0,0,0.85),0_0_50px_rgba(56,189,248,0.28)]' },
          h('img', { src: launchingItem.img || launchingItem.bg, className: 'h-full w-full object-cover' }),
          h('div', { className: 'pointer-events-none absolute inset-0 bg-gradient-to-tr from-transparent via-white/10 to-white/25' })
        ),
        h('div', { className: 'mb-3 flex items-center gap-4 text-xs tracking-[0.5em] text-white/45' },
          h('span', { className: 'animate-pulse text-emerald-300/80' }, '\u25b3'),
          h('span', { className: 'animate-pulse text-rose-300/80' }, '\u25cb'),
          h('span', { className: 'animate-pulse text-sky-300/80' }, '\u2715'),
          h('span', { className: 'animate-pulse text-fuchsia-300/80' }, '\u25a1')
        ),
        h('div', { className: 'text-4xl font-extralight tracking-[0.22em] text-white drop-shadow-[0_4px_30px_rgba(0,0,0,0.9)] uppercase' }, launchingItem.title),
        h('div', { className: 'mt-2.5 text-[10px] font-medium tracking-[0.45em] text-sky-200/75 uppercase' }, 'OYUN BA\u015eLATILIYOR'),
        h('div', { className: 'mt-6 h-[2px] w-64 overflow-hidden rounded-full bg-white/15' },
          h('div', { className: 'h-full w-full animate-pulse bg-gradient-to-r from-transparent via-white to-transparent' })
        )
      )
    ),
    statModal && h('div', { onClick: () => setStatModal(false), style: { animation: 'ps5ModalBg 0.35s ease-out both' }, className: 'fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-xl' },
      h('div', { onClick: (e) => e.stopPropagation(), style: { animation: 'ps5ModalPop 0.45s cubic-bezier(0.16,1,0.3,1) both' }, className: 'w-full max-w-xl rounded-3xl border border-white/20 bg-[#141824] p-7 text-white shadow-2xl' },
        h('div', { className: 'flex items-center justify-between border-b border-white/10 pb-4' },
          h('h2', { className: 'text-2xl font-extralight tracking-wide' }, '\ud83c\udfc6 Oyun \u0130statistikleri ve Kupalar'),
          h('button', { onClick: () => setStatModal(false), className: 'rounded-full bg-white px-4 py-1 text-xs font-bold text-slate-950' }, 'Kapat')
        ),
        h('div', { className: 'mt-4 max-h-80 space-y-2.5 overflow-y-auto pr-1' },
          items.map((x) => h('div', { key: x.id, onClick: () => { setStatModal(false); launch(x); }, className: 'flex cursor-pointer items-center justify-between rounded-2xl border border-white/10 bg-white/[0.05] px-4 py-3 transition hover:border-white/35 hover:bg-white/10' },
            h('div', null, h('div', { className: 'text-sm font-medium' }, x.title), h('div', { className: 'text-[11px] text-white/50' }, 'Kupa: ' + (x.tr || 'Aktif')), h('span', { className: 'text-xs text-sky-400' }, x.hours || '0s'), h('span', { className: 'rounded-full bg-white/15 px-3 py-1 text-[11px]' }, 'Oyna >'))
          ))
        )
      )
    ),    cardMenu && h('div', { onClick: () => setCardMenu(null), className: 'fixed inset-0 z-50' },
      h('div', {
        onClick: (e) => e.stopPropagation(),
        style: { left: Math.min(window.innerWidth - 250, cardMenu.x) + 'px', top: Math.min(window.innerHeight - 210, cardMenu.y) + 'px' },
        className: 'fixed w-56 border border-white/15 bg-[#161920]/95 text-[14px] font-light tracking-wide text-white/90 shadow-[0_12px_40px_rgba(0,0,0,0.8)] backdrop-blur-2xl'
      },
        [
          { l: 'Oyna', fn: () => { const t = cardMenu.it; setCardMenu(null); launch(t); } },
          { l: 'EXE / Kapak D\u00fczenle...', fn: () => { const t = cardMenu.it; setCardMenu(null); openEdit(t); } },
          { l: 'En Ba\u015fa Sabitle', fn: () => { const id = cardMenu.it.id; setItems((p) => { const found = p.find((x) => x.id === id); return found ? [found, ...p.filter((x) => x.id !== id)] : p; }); setIdx(0); setCardMenu(null); } },
          { l: 'Kald\u0131r', fn: () => { const id = cardMenu.it.id; setCardMenu(null); del(id); } }
        ].map((opt, oi) => h('button', {
          key: oi,
          onMouseEnter: () => setCmIdx(oi),
          onClick: opt.fn,
          className: 'block w-full px-5 py-3 text-left transition-all ' + (cmIdx === oi ? 'border border-white/80 bg-gradient-to-r from-white/20 via-white/10 to-transparent text-white shadow-[inset_0_0_12px_rgba(255,255,255,0.18)]' : 'border border-transparent text-white/80 hover:text-white')
        }, opt.l))
      )
    ),    modal && h('div', { onClick: () => setModal(null), style: { animation: 'ps5ModalBg 0.35s ease-out both' }, className: 'fixed inset-0 z-50 grid place-items-center bg-black/75 backdrop-blur-md' },
      h('form', { onClick: (e) => e.stopPropagation(), onSubmit: save, className: 'w-full max-w-md space-y-3 rounded-3xl border border-white/20 bg-slate-900 p-6' },
        h('h2', { className: 'text-base font-semibold' }, modal === 'new' ? 'Yeni Oyun / Uygulama Ekle' : 'Düzenle'),
        h('input', { value: fTitle, onChange: (e) => setFTitle(e.target.value), placeholder: 'Oyun veya Uygulama Adı', className: 'w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white outline-none' }),
        h('div', { className: 'flex gap-2' },
          h('input', { value: fPath, onChange: (e) => setFPath(e.target.value), placeholder: '.exe dosya yolu', className: 'flex-1 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white outline-none' }),
          h('button', { type: 'button', onClick: async () => { const p = await window.tv?.pickFile?.('exe'); if (p) setFPath(p); }, className: 'rounded-xl bg-white px-4 text-xs font-bold text-slate-950' }, 'EXE Seç')
        ),
        h('input', { value: fUrl, onChange: (e) => setFUrl(e.target.value), placeholder: 'Web URL (isteğe bağlı)', className: 'w-full rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white outline-none' }),
        h('div', { className: 'flex gap-2' },
          h('input', { value: fCover, onChange: (e) => setFCover(e.target.value), placeholder: 'Kapak görseli yolu', className: 'flex-1 rounded-xl border border-white/15 bg-white/10 px-3.5 py-2.5 text-xs text-white outline-none' }),
          h('button', { type: 'button', onClick: async () => { const p = await window.tv?.pickFile?.('img'); if (p) setFCover(p); }, className: 'rounded-xl bg-white px-4 text-xs font-bold text-slate-950' }, 'Resim Seç')
        ),
        h('div', { className: 'flex justify-between pt-2' },
          modal !== 'new' ? h('button', { type: 'button', onClick: () => del(modal.id), className: 'rounded-xl bg-rose-500/20 px-4 py-2 text-xs text-rose-300' }, 'Sil') : h('span'),
          h('div', { className: 'flex gap-2' },
            h('button', { type: 'button', onClick: () => setModal(null), className: 'rounded-xl border border-white/15 px-4 py-2 text-xs' }, 'İptal'),
            h('button', { type: 'submit', className: 'rounded-xl bg-sky-400 px-5 py-2 text-xs font-bold text-slate-950' }, 'Kaydet')
          )
        )
      )
    )
                  );
}
