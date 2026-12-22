import { createElement as h, useState } from 'react';
import { playSfx } from './sfx.js';

const ROWS = [
  { id: 'guide', label: 'Kullan\u0131m K\u0131lavuzu', icon: 'M12 6.253v13m0-13C10.832 5.477 9.246 5 7.5 5S4.168 5.477 3 6.253v13C4.168 18.477 5.754 18 7.5 18s3.332.477 4.5 1.253m0-13C13.168 5.477 14.754 5 16.5 5c1.747 0 3.332.477 4.5 1.253v13C19.832 18.477 18.247 18 16.5 18c-1.746 0-3.332.477-4.5 1.253' },
  { id: 'users', label: 'Kullan\u0131c\u0131lar ve Hesaplar', icon: 'M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0z' },
  { id: 'system', label: 'Sistem', icon: 'M9 3v2m6-2v2M9 19v2m6-2v2M5 9H3m2 6H3m18-6h-2m2 6h-2M7 19h10a2 2 0 002-2V7a2 2 0 00-2-2H7a2 2 0 00-2 2v10a2 2 0 002 2zM9 9h6v6H9V9z' },
  { id: 'storage', label: 'Depolama Alan\u0131', icon: 'M4 7v10c0 2.21 3.582 4 8 4s8-1.79 8-4V7M4 7c0 2.21 3.582 4 8 4s8-1.79 8-4M4 7c0-2.21 3.582-4 8-4s8 1.79 8 4m0 5c0 2.21-3.582 4-8 4s-8-1.79-8-4' },
  { id: 'sound', label: 'Ses', icon: 'M15.536 8.464a5 5 0 010 7.072m2.828-9.9a9 9 0 010 12.728M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z' },
  { id: 'display', label: 'Ekran ve Video', icon: 'M9.75 17L9 20l-1 1h8l-1-1-.75-3M3 13h18M5 17h14a2 2 0 002-2V5a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z' },
  { id: 'accessories', label: 'Aksesuarlar', icon: 'M15 5v2m0 4v2m0 4v2M5 5a2 2 0 00-2 2v3a2 2 0 110 4v3a2 2 0 002 2h14a2 2 0 002-2v-3a2 2 0 110-4V7a2 2 0 00-2-2H5z' },
  { id: 'bluetooth', label: 'Bluetooth', icon: 'M7 7l10 10-5 5V2l5 5L7 17' },
  { id: 'library', label: 'K\u00fct\u00fcphane', icon: 'M19 11H5m14 0a2 2 0 012 2v6a2 2 0 01-2 2H5a2 2 0 01-2-2v-6a2 2 0 012-2m14 0V9a2 2 0 00-2-2M5 11V9a2 2 0 012-2m0 0V5a2 2 0 012-2h6a2 2 0 012 2v2M7 7h10' },
  { id: 'homescreen', label: 'Ana Ekran', icon: 'M3 12l2-2m0 0l7-7 7 7M5 10v10a1 1 0 001 1h3m10-11l2 2m-2-2v10a1 1 0 01-1 1h-3m-6 0a1 1 0 001-1v-4a1 1 0 011-1h2a1 1 0 011 1v4a1 1 0 001 1m-6 0h6' },
  { id: 'notifications', label: 'Bildirimler', icon: 'M15 17h5l-1.405-1.405A2.032 2.032 0 0118 14.158V11a6.002 6.002 0 00-4-5.659V5a2 2 0 10-4 0v.341C7.67 6.165 6 8.388 6 11v3.159c0 .538-.214 1.055-.595 1.436L4 17h5m6 0v1a3 3 0 11-6 0v-1m6 0H9' },
  { id: 'captures', label: 'Yakalamalar', icon: 'M3 9a2 2 0 012-2h.93a2 2 0 001.664-.89l.812-1.22A2 2 0 0110.07 4h3.86a2 2 0 011.664.89l.812 1.22A2 2 0 0018.07 7H19a2 2 0 012 2v9a2 2 0 01-2 2H5a2 2 0 01-2-2V9z' },
  { id: 'about', label: 'Hakk\u0131nda', icon: 'M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z' }
];
export default function SettingsModal({ tab, setTab, onClose, sysInfo, onRescan, bgmVol, setBgmVol, padName, curUser, onSwitchUser, items = [], onLaunch }) {
  const [curTab, setCurTab] = useState(tab || 'system'); const [hoverIdx, setHoverIdx] = useState(Math.max(0, ROWS.findIndex((r) => r.id === curTab)));
  const [scanning, setScanning] = useState(false);
  const [delTarget, setDelTarget] = useState(null);
  const [deleting, setDeleting] = useState(false); const [prefs, setPrefs] = useState(() => { try { return JSON.parse(localStorage.getItem('ps5_prefs') || '{}'); } catch { return {}; } }); const updPref = (k, v) => { playSfx('ok'); const next = { ...prefs, [k]: v }; setPrefs(next); localStorage.setItem('ps5_prefs', JSON.stringify(next)); window.dispatchEvent(new CustomEvent('ps5-prefs', { detail: next })); };
  const gb = (b) => ((b || 0) / (1024 ** 3)).toFixed(1) + ' GB';
  const rescan = async () => { setScanning(true); await onRescan?.(); setScanning(false); };
  const doDelete = async () => { if (!delTarget) return; setDeleting(true); await window.tv?.uninstallApp?.(delTarget); await onRescan?.(); setDeleting(false); setDelTarget(null); };

  const detail = () => {
    if (curTab === 'storage') {
      const disks = sysInfo?.disks || [], apps = sysInfo?.apps || [];
      return h('div', { className: 'space-y-4' },
        h('div', { className: 'flex items-center justify-between' }, h('div', { className: 'text-sm font-medium text-white' }, 'Konsol Depolama Alan\u0131'), h('button', { onClick: () => { playSfx('ok'); rescan(); }, className: 'rounded-full border border-white/20 bg-white/10 px-4 py-1 text-xs hover:bg-white/20' }, scanning ? 'Taran\u0131yor...' : 'Yenile')),
        disks.map((dk, i) => {
          const used = Math.max(0, (dk.Size || 0) - (dk.FreeSpace || 0));
          const pct = dk.Size ? Math.min(100, Math.round((used / dk.Size) * 100)) : 0;
          return h('div', { key: i, className: 'rounded-2xl border border-white/15 bg-white/5 p-4' }, h('div', { className: 'flex justify-between text-xs' }, h('span', { className: 'font-medium' }, dk.DeviceID + ' Yerel Disk'), h('span', { className: 'text-amber-200/80' }, gb(dk.FreeSpace) + ' bo\u015f / ' + gb(dk.Size))), h('div', { className: 'mt-2.5 h-2 w-full overflow-hidden rounded-full bg-white/10' }, h('div', { style: { width: pct + '%' }, className: 'h-full rounded-full bg-gradient-to-r from-amber-300 via-sky-300 to-indigo-400' })));
        }),
        h('div', { className: 'text-xs text-white/50' }, 'PC\u2019den kal\u0131c\u0131 kald\u0131rmak istedi\u011fin oyuna t\u0131kla:'),
        h('div', { className: 'max-h-72 space-y-2 overflow-y-auto pr-1' }, apps.map((ap, i) => h('div', { key: i, onClick: () => { playSfx('ok'); setDelTarget(ap); }, className: 'cursor-pointer flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 transition hover:border-rose-400/60 hover:bg-rose-500/10' }, h('span', { className: 'truncate pr-3 text-xs text-white/90' }, ap.name), h('span', { className: 'shrink-0 font-mono text-xs text-amber-200/80' }, (ap.sizeKB / (1024 * 1024)).toFixed(2) + ' GB \u2022 Sil'))))
      );
    }
    if (curTab === 'system') {
      const s = sysInfo || {};
      const rows = [['Bilgisayar Ad\u0131', s.hostname || 'PS5-PC'], ['\u0130\u015fletim Sistemi', s.platform || 'Windows'], ['\u0130\u015flemci (CPU)', s.cpu?.model || '-'], ['Ekran Kart\u0131 (GPU)', s.gpu || '-'], ['Bellek (RAM)', s.ram ? gb(s.ram.used) + ' / ' + gb(s.ram.total) : '-']];
      return h('div', { className: 'space-y-3' }, h('div', { className: 'text-sm font-medium text-white' }, 'Konsol & PC Sistem Bilgileri'), rows.map(([k, v], i) => h('div', { key: i, className: 'flex items-center justify-between border-b border-white/10 py-3 text-xs' }, h('span', { className: 'text-white/55' }, k), h('span', { className: 'font-medium text-white/90' }, v))));
    }
    if (curTab === 'sound') return h('div', { className: 'space-y-5' }, h('div', { className: 'text-sm font-medium text-white' }, 'Ses ve M\u00fczik Ayarlar\u0131'), h('div', { className: 'rounded-2xl border border-white/15 bg-white/5 p-5' }, h('div', { className: 'mb-2 flex justify-between text-xs' }, h('span', null, 'Ana Men\u00fc M\u00fczik Seviyesi'), h('span', { className: 'text-amber-200' }, Math.round(bgmVol * 100) + '%')), h('input', { type: 'range', min: 0, max: 1, step: 0.05, value: bgmVol, onChange: (e) => { const v = Number(e.target.value); if (window.__ps5Bgm) { window.__ps5Bgm.volume = v; window.__ps5Bgm.play().catch(() => {}); } setBgmVol?.(v); }, className: 'w-full accent-amber-300' }), h('div', { className: 'mt-4 flex gap-2.5' }, h('button', { onClick: () => playSfx('nav'), className: 'rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs hover:bg-white/20' }, 'Gezinme Sesi'), h('button', { onClick: () => playSfx('ok'), className: 'rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs hover:bg-white/20' }, 'Onay Sesi'), h('button', { onClick: () => playSfx('back'), className: 'rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs hover:bg-white/20' }, 'Geri Sesi'))));
    if (curTab === 'accessories' || curTab === 'bluetooth') return h('div', { className: 'space-y-4' }, h('div', { className: 'text-sm font-medium text-white' }, curTab === 'bluetooth' ? 'Bluetooth Aksesuarlar' : 'Kontrolc\u00fc & Aksesuarlar'), h('div', { className: 'rounded-2xl border border-white/15 bg-white/5 p-5 text-xs' }, h('div', { className: 'flex items-center gap-3' }, h('span', { className: 'h-3 w-3 rounded-full ' + (padName ? 'bg-emerald-400 shadow-[0_0_12px_#34d399]' : 'bg-amber-300') }), h('span', { className: 'text-sm font-medium' }, padName || 'DualSense Kablosuz Kontrol Cihaz\u0131 Bekleniyor')), h('p', { className: 'mt-2 text-white/60' }, 'DualSense kolunu USB-C veya Bluetooth ile ba\u011flad\u0131ktan sonra bir tu\u015fa basarak kullanabilirsin.')));
    if (curTab === 'users') return h('div', { className: 'space-y-4' }, h('div', { className: 'text-sm font-medium text-white' }, 'Kullan\u0131c\u0131lar ve Hesaplar'), h('div', { className: 'flex items-center justify-between rounded-2xl border border-white/15 bg-white/5 p-4 text-xs' }, h('div', null, h('div', { className: 'text-sm font-medium' }, curUser?.name || 'Oyuncu 1'), h('div', { className: 'text-white/50' }, '\u00c7evrimi\u00e7i \u2022 PS5 Yerel Oturum')), h('button', { onClick: () => { playSfx('ok'); onClose(); onSwitchUser?.(); }, className: 'rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs hover:bg-white/20' }, 'Kullan\u0131c\u0131 De\u011fi\u015ftir')));
    if (curTab === 'library') return h('div', { className: 'space-y-3' }, h('div', { className: 'text-sm font-medium text-white' }, 'K\u00fct\u00fcphane (' + items.length + ' \u00d6\u011fe)'), h('div', { className: 'max-h-80 space-y-2 overflow-y-auto pr-1' }, items.map((it) => h('div', { key: it.id, onClick: () => { onClose(); onLaunch?.(it); }, className: 'cursor-pointer flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs hover:border-white/40 hover:bg-white/10' }, h('span', null, it.title), h('span', { className: 'text-amber-200/80' }, 'Oyna')))));
        if (curTab === 'guide') {
      const keys = [
        ['Sol Analog / D-Pad', 'Oyun kartlar\u0131 ve Welcome Hub kutucuklar\u0131nda gezin'],
        ['R1 / R2', 'T\u00fcm\u00fc, Oyunlar ve Medya sekmeleri aras\u0131nda ge\u00e7i\u015f yap'],
        ['\u00c7arp\u0131 (X) / Enter', 'Se\u00e7ili oyunu veya kutucuk penceresini a\u00e7'],
        ['Yuvarlak (O) / ESC', 'A\u00e7\u0131k men\u00fcy\u00fc kapat veya \u00fcst sat\u0131ra d\u00f6n'],
        ['\u00dc\u00e7gen (\u25b3)', 'H\u0131zl\u0131 oyun ve uygulama aramas\u0131n\u0131 a\u00e7'],
        ['Options (\u2261)', 'PS5 Ayarlar men\u00fcs\u00fcn\u00fc a\u00e7 / kapat']
      ];
      return h('div', { className: 'space-y-3' },
        h('div', { className: 'text-sm font-medium text-white' }, 'PS5 Kullan\u0131m K\u0131lavuzu & Kontroller'),
        keys.map(([k, v], i) => h('div', { key: i, className: 'flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-2.5 text-xs' },
          h('span', { className: 'font-medium text-amber-200' }, k),
          h('span', { className: 'text-white/75' }, v)
        ))
      );
    }
    if (curTab === 'display') {
      const rgbOn = prefs.rgb !== false;
      const themes = ['Alt\u0131n & Gece Mavisi', 'Klasik PS5 Mavi', 'Saf Beyaz'];
      const curTheme = prefs.theme || themes[0];
      const sw = (on) => h('span', { className: 'inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ' + (on ? 'bg-amber-300' : 'bg-white/15') }, h('span', { className: 'h-5 w-5 rounded-full bg-[#0d1220] shadow transition-transform ' + (on ? 'translate-x-5' : 'translate-x-0') }));
      return h('div', { className: 'space-y-3' },
        h('div', { className: 'text-sm font-medium text-white' }, 'Ekran ve Video \u00c7\u0131k\u0131\u015f\u0131'),
        h('div', { className: 'flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs opacity-70' },
          h('span', { className: 'text-white/60' }, '\u00c7\u00f6z\u00fcn\u00fcrl\u00fck (Sabit)'),
          h('span', { className: 'font-medium text-white/90' }, (window.screen?.width || 1920) + ' x ' + (window.screen?.height || 1080) + ' • 60 Hz')
        ),
        h('button', { onClick: () => updPref('rgb', !rgbOn), className: 'flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs hover:border-white/35 hover:bg-white/10' },
          h('span', { className: 'text-white/90' }, 'Kart RGB I\u015f\u0131k Efekti'),
          sw(rgbOn)
        ),
        h('button', { onClick: () => updPref('theme', themes[(themes.indexOf(curTheme) + 1) % themes.length]), className: 'flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs hover:border-white/35 hover:bg-white/10' },
          h('span', { className: 'text-white/90' }, 'Tema Renk Paleti (De\u011fi\u015ftirmek i\u00e7in t\u0131kla)'),
          h('span', { className: 'rounded-full bg-amber-300/20 px-3 py-1 text-amber-200' }, curTheme)
        )
      );
    }
    if (curTab === 'homescreen' || curTab === 'notifications' || curTab === 'captures') {
      const sw = (on) => h('span', { className: 'inline-flex h-6 w-11 items-center rounded-full p-0.5 transition ' + (on ? 'bg-amber-300' : 'bg-white/15') }, h('span', { className: 'h-5 w-5 rounded-full bg-[#0d1220] shadow transition-transform ' + (on ? 'translate-x-5' : 'translate-x-0') }));
      if (curTab === 'captures') {
        const fmts = ['PNG (Y\u00fcksek Kalite)', 'JPG (Standart)', 'WEBP (Hafif)'];
        const curFmt = prefs.capFmt || fmts[0];
        const capNotif = prefs.capNotif !== false;
        return h('div', { className: 'space-y-3' },
          h('div', { className: 'text-sm font-medium text-white' }, 'Yakalamalar ve Medya'),
          h('button', { onClick: () => updPref('capFmt', fmts[(fmts.indexOf(curFmt) + 1) % fmts.length]), className: 'flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs hover:border-white/35 hover:bg-white/10' },
            h('span', { className: 'text-white/90' }, 'Ekran G\u00f6r\u00fcnt\u00fcs\u00fc Format\u0131'),
            h('span', { className: 'rounded-full bg-amber-300/20 px-3 py-1 text-amber-200' }, curFmt)
          ),
          h('button', { onClick: () => updPref('capNotif', !capNotif), className: 'flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs hover:border-white/35 hover:bg-white/10' },
            h('span', { className: 'text-white/90' }, 'Ekran G\u00f6r\u00fcnt\u00fcs\u00fc Bildirimi'),
            sw(capNotif)
          ),
          h('div', { className: 'flex items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs text-white/60' },
            h('span', null, 'K\u0131sayol Tu\u015fu'), h('span', null, 'Create / Win + Shift + S')
          )
        );
      }
      const list = curTab === 'homescreen'
        ? [['particles', 'Dinamik PS5 Arka Plan Par\u00e7ac\u0131klar\u0131'], ['hub', 'Welcome Hub Alt Kutucuklar\u0131'], ['anim', 'Sinematik Pencere Animasyonlar\u0131']]
        : [['nTrophy', 'Kupa ve \u0130statistik Uyar\u0131lar\u0131'], ['nPad', 'DualSense Ba\u011flant\u0131 Bildirimi'], ['nLaunch', 'Oyun Ba\u015flatma Durumu']];
      return h('div', { className: 'space-y-3' },
        h('div', { className: 'text-sm font-medium text-white' }, curTab === 'homescreen' ? 'Ana Ekran ve Welcome Hub' : 'Bildirim Tercihleri'),
        list.map(([k, lbl]) => {
          const on = prefs[k] !== false;
          return h('button', { key: k, onClick: () => updPref(k, !on), className: 'flex w-full items-center justify-between rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-xs hover:border-white/35 hover:bg-white/10' },
            h('span', { className: 'text-white/90' }, lbl),
            sw(on)
          );
        })
      );
    }
    const curRow = ROWS.find((r) => r.id === curTab);
    return h('div', { className: 'space-y-3 text-xs text-white/75' }, h('div', { className: 'text-sm font-medium text-white' }, curRow?.label || 'Ayarlar'), h('p', null, 'PS5 PC Launcher dinamik temas\u0131, tam ekran 60 FPS aray\u00fcz ve DualSense entegrasyonu aktif olarak \u00e7al\u0131\u015f\u0131yor.'), h('div', { className: 'rounded-2xl border border-white/10 bg-white/5 p-4 text-white/60' }, 'S\u00fcr\u00fcm: PS5 PC Edition 2.0 \u2022 Tema: Alt\u0131n & Gece Mavisi'));
  };

  return h('div', { onClick: () => { playSfx('back'); onClose(); }, style: { animation: 'ps5ModalBg 0.35s ease-out both' }, className: 'fixed inset-0 z-50 flex flex-col bg-[radial-gradient(circle_at_25%_20%,rgba(68,58,42,0.45),rgba(10,14,24,0.96)_65%)] text-white backdrop-blur-2xl' },
    h('div', { onClick: (e) => e.stopPropagation(), style: { animation: 'ps5ModalPop 0.45s cubic-bezier(0.16,1,0.3,1) both' }, className: 'mx-auto flex h-full w-full max-w-6xl flex-col px-12 py-10' },
      h('div', { className: 'mb-6 flex items-center justify-between' }, h('h1', { className: 'text-3xl font-light tracking-wide text-white/95' }, 'Ayarlar'), h('button', { onClick: () => { playSfx('back'); onClose(); }, className: 'rounded-full border border-white/20 bg-white/10 px-4 py-1.5 text-xs text-white/80 hover:bg-white/20' }, 'Geri (ESC / O)')),
      h('div', { className: 'grid min-h-0 flex-1 grid-cols-12 gap-8' },
        h('div', { className: 'col-span-6 overflow-y-auto border-r border-white/15 pr-4' }, ROWS.map((r, i) => {
          const active = curTab === r.id || hoverIdx === i;
          return h('button', { key: r.id, onMouseEnter: () => { if (hoverIdx !== i) { setHoverIdx(i); setCurTab(r.id); setTab?.(r.id); playSfx('nav'); } }, onClick: () => { setHoverIdx(i); setCurTab(r.id); setTab?.(r.id); playSfx('ok'); }, className: 'group relative flex w-full items-center gap-4 border-b border-white/10 px-4 py-3.5 text-left transition-all ' + (active ? 'border-transparent bg-gradient-to-r from-white/15 via-amber-100/10 to-white/5 ring-[1.5px] ring-white/85 shadow-[0_0_24px_rgba(255,245,220,0.16)]' : 'hover:bg-white/5') }, h('svg', { className: 'h-5 w-5 shrink-0 ' + (active ? 'text-white' : 'text-white/60'), fill: 'none', viewBox: '0 0 24 24', stroke: 'currentColor', strokeWidth: 1.6 }, h('path', { strokeLinecap: 'round', strokeLinejoin: 'round', d: r.icon })), h('span', { className: 'text-[15px] font-normal tracking-wide ' + (active ? 'text-white' : 'text-white/80') }, r.label));
        })),
        h('div', { className: 'col-span-6 overflow-y-auto rounded-3xl border border-white/15 bg-white/5 p-7' }, detail())
      )
    ),
    delTarget && h('div', { onClick: () => !deleting && setDelTarget(null), className: 'fixed inset-0 z-50 grid place-items-center bg-black/80 backdrop-blur-md' },
      h('div', { onClick: (e) => e.stopPropagation(), className: 'w-full max-w-md rounded-3xl border border-white/20 bg-[#141824] p-6 text-white shadow-2xl' }, h('h3', { className: 'text-lg font-medium text-white' }, 'Bilgisayardan Kal\u0131c\u0131 Olarak Sil'), h('p', { className: 'mt-2 text-xs leading-relaxed text-white/70' }, delTarget.name + ' uygulamas\u0131n\u0131 bilgisayardan kald\u0131rmak istedi\u011fine emin misin?'), h('div', { className: 'mt-5 flex justify-end gap-2.5' }, h('button', { disabled: deleting, onClick: () => setDelTarget(null), className: 'rounded-full border border-white/20 px-4 py-2 text-xs hover:bg-white/10' }, '\u0130ptal'), h('button', { disabled: deleting, onClick: doDelete, className: 'rounded-full bg-rose-500 px-5 py-2 text-xs font-bold text-white hover:bg-rose-600' }, deleting ? 'Kald\u0131r\u0131l\u0131yor...' : 'Evet, PC\u2019den Sil')))
    )
  );
}