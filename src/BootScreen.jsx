import { playBootSfx, playSfx } from './sfx.js';
import { useRef } from 'react';
import Ps5Keyboard from './Ps5Keyboard.jsx';
import { Ps5Particles } from './ps5particles.js';
import React, { useEffect, useState } from 'react';
import { motion } from 'framer-motion';
import bm from './assets/boot.mp3';
const h = React.createElement;
const GRADS = ['from-sky-400 via-indigo-500 to-purple-500','from-amber-400 via-orange-500 to-rose-500','from-emerald-400 via-teal-500 to-cyan-600','from-fuchsia-500 via-purple-600 to-indigo-600'];
const PsSvg = (c) => h('svg', { xmlns: 'http://w3.org', viewBox: '0 0 512 512', className: c }, h('path', { fill: 'currentColor', d: 'M210 108v288l44 14V168c0-11 5-19 14-16 11 3 13 13 13 24v96c32 16 57 0 57-43 0-44-16-64-59-79-17-6-47-16-69-22zm-12 252l-94 33c-25 9-29 24-8 31 20 7 53 7 79-2l23-8v-28l-15 5c-15 5-29 5-36 2-7-3-3-9 12-14l39-14v-25zm202-11c-22-7-53-7-79 2l-43 15v29l60-21c15-5 29-5 36-2 7 3 3 9-12 14l-84 30v28l119-43c25-9 29-24 8-31-2-1-3-1-5-1z' }));
const PadSvg = (c) => h('svg', { viewBox: '0 0 24 24', fill: 'currentColor', className: c }, h('path', { d: 'M17.5 7H6.5C4.01 7 2 9.01 2 11.5v4.2c0 1.49 1.21 2.7 2.7 2.7.92 0 1.77-.47 2.26-1.25L8.4 15h7.2l1.44 2.15c.49.78 1.34 1.25 2.26 1.25 1.49 0 2.7-1.21 2.7-2.7v-4.2C22 9.01 19.99 7 17.5 7zM8 12.5H6.5V14h-1v-1.5H4v-1h1.5V10h1v1.5H8v1zm7.5.5c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1zm2-2c-.55 0-1-.45-1-1s.45-1 1-1 1 .45 1 1-.45 1-1 1z' }));
const PowerSvg = (c) => h('svg', { viewBox: '0 0 24 24', fill: 'none', stroke: 'currentColor', strokeWidth: '1.8', strokeLinecap: 'round', strokeLinejoin: 'round', className: c }, h('path', { d: 'M12 3v9' }), h('path', { d: 'M18.36 6.64a9 9 0 1 1-12.73 0' }));
export default function BootScreen({ users, onPick, onAdd, onEdit, onDelete }) {
    const [s, setS] = useState('users'); const [p, setP] = useState(null); const [uIdx, setUIdx] = useState(0); const uCool = useRef(0); useEffect(() => { if (s !== 'users' || p) return; let raf; const poll = () => { const gs = navigator.getGamepads ? Array.from(navigator.getGamepads()).filter(Boolean) : []; const gp = gs[0]; if (gp) { const now = Date.now(); if (now - uCool.current > 220) { const ax = gp.axes?.[0] || 0; const r = gp.buttons?.[15]?.pressed || ax > 0.55; const l = gp.buttons?.[14]?.pressed || ax < -0.55; const x = gp.buttons?.[0]?.pressed; const cnt = (users?.length || 1); if (r) { uCool.current = now; playSfx('nav'); setUIdx((i) => (i + 1) % cnt); } else if (l) { uCool.current = now; playSfx('nav'); setUIdx((i) => (i - 1 + cnt) % cnt); } else if (x && users?.[uIdx]) { uCool.current = now; playSfx('ok'); setP(users[uIdx]); } } } raf = requestAnimationFrame(poll); }; raf = requestAnimationFrame(poll); return () => cancelAnimationFrame(raf); }, [s, p, users, uIdx]); const bmAudioRef = useRef(null); useEffect(() => { playBootSfx(); const au = new Audio(bm); au.preload = 'auto'; au.volume = 0.85; au.load(); bmAudioRef.current = au; }, []);
  useEffect(() => {
    if (!p) return;
    setS('warn');
    const tWarn = setTimeout(() => setS('logo'), 4200);
    return () => clearTimeout(tWarn);
  }, [p]);

  useEffect(() => {
    if (s !== 'logo' || !p) return;
    let done = false;
    const go = () => { if (!done) { done = true; onPick(p); } };
    const a = bmAudioRef.current || new Audio(bm); a.currentTime = 0;
    a.volume = 0.85;
    const tSnd = setTimeout(() => a.play().catch(() => {}), 260);
    const tLogo = setTimeout(go, 3100);
    return () => { done = true; clearTimeout(tLogo);  };
  }, [s, p]); const [sel, setSel] = useState(0); const [add, setAdd] = useState(false); const [nm, setNm] = useState(''); const [av] = useState('\ud83c\udfae'); const [menu, setMenu] = useState(null); const [ren, setRen] = useState(null); const [renVal, setRenVal] = useState(''); const [mIdx, setMIdx] = useState(0); const fileRef = useRef(null); const [now, setNow] = useState(() => new Date()); const bgRef = useRef(null);
  useEffect(() => { const cv = bgRef.current; if (!cv) return; const ps = new Ps5Particles(cv, 'bottom', { light: true }); ps.start(); return () => { ps.stop(); }; }, []);
  useEffect(() => { const iv = setInterval(() => setNow(new Date()), 1000); return () => clearInterval(iv); }, []);
  useEffect(() => { if (s !== 'users' || add || ren) return; const k = (e) => { if (e.key === 'ArrowRight') setSel((i) => (i + 1) % users.length); else if (e.key === 'ArrowLeft') setSel((i) => (i - 1 + users.length) % users.length); else if (e.key === 'Enter' && users[sel]) setP(users[sel]); else if (e.key === 'Escape') setMenu(null); }; window.addEventListener('keydown', k); return () => window.removeEventListener('keydown', k); }, [s, add, ren, sel, users]);
  
  
  const timeStr = now.toLocaleTimeString('tr-TR', { hour: '2-digit', minute: '2-digit' });  return h('div', { className: 'fixed inset-0 z-50 flex flex-col items-center justify-between overflow-hidden select-none text-white bg-[#0b0d13]' },
    h('canvas', { ref: bgRef, className: 'pointer-events-none absolute inset-0 h-full w-full block' }),
    s === 'logo' && h('div', { className: 'fixed inset-0 z-20 flex flex-col items-center justify-center overflow-hidden' },
      h('style', null, '@keyframes ps5Ripple{0%{transform:scale(.55);opacity:0}20%{opacity:.65}100%{transform:scale(2.6);opacity:0}}@keyframes ps5LogoIn{0%{opacity:0;transform:scale(.88)}22%{opacity:1;transform:scale(1)}85%{opacity:1;transform:scale(1.03)}100%{opacity:0;transform:scale(1.05)}}@keyframes ps5Track{0%{opacity:0;letter-spacing:.22em;transform:translateY(6px)}25%{opacity:1;letter-spacing:.55em;transform:translateY(0)}85%{opacity:1}100%{opacity:0}}@keyframes ps5Flare{0%{opacity:0;transform:scaleX(.2)}30%{opacity:.75;transform:scaleX(1)}85%{opacity:.5}100%{opacity:0;transform:scaleX(1.2)}}'),
      h('div', { className: 'pointer-events-none absolute h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(255,240,215,0.2)_0%,rgba(96,165,250,0.08)_45%,transparent_72%)]' }),
      h('div', { style: { animation: 'ps5Flare 3.7s cubic-bezier(.16,1,.3,1) forwards' }, className: 'pointer-events-none absolute h-[1px] w-[620px] bg-gradient-to-r from-transparent via-white/70 to-transparent' }),
      h('div', { style: { animation: 'ps5Ripple 3.5s cubic-bezier(.16,1,.3,1) infinite' }, className: 'pointer-events-none absolute h-52 w-52 rounded-full border border-white/40 shadow-[0_0_28px_rgba(255,255,255,0.22)]' }),
      h('div', { style: { animation: 'ps5Ripple 3.5s cubic-bezier(.16,1,.3,1) 0.85s infinite' }, className: 'pointer-events-none absolute h-52 w-52 rounded-full border border-amber-100/30' }),
      h('div', { style: { animation: 'ps5Ripple 3.5s cubic-bezier(.16,1,.3,1) 1.7s infinite' }, className: 'pointer-events-none absolute h-52 w-52 rounded-full border border-sky-200/25' }),
      h('div', { style: { animation: 'ps5LogoIn 3.7s cubic-bezier(.22,1,.36,1) forwards' }, className: 'relative z-10 flex flex-col items-center' },
        PsSvg('h-32 w-32 text-white drop-shadow-[0_0_35px_rgba(255,255,255,0.55)]'),
        h('div', { style: { animation: 'ps5Track 3.7s cubic-bezier(.22,1,.36,1) forwards' }, className: 'mt-6 text-xl font-extralight text-white uppercase drop-shadow-[0_2px_14px_rgba(255,255,255,0.3)]' }, 'PlayStation 5'),
        p && h('div', { className: 'mt-4 text-xs font-light tracking-[0.28em] text-white/60 uppercase' }, p.name)
      )
    ),
        s === 'warn' && p && h('div', {
      style: { animation: 'ps5MenuEnter 0.7s cubic-bezier(0.16,1,0.3,1) both' },
      className: 'fixed inset-0 z-30 flex flex-col items-center justify-center bg-black/75 px-8 text-center backdrop-blur-md select-none'
    },
      h('div', { className: 'max-w-2xl space-y-5' },
        h('div', { className: 'mx-auto flex h-12 w-12 items-center justify-center rounded-full border border-white/30 bg-white/10 text-xl font-light text-white' }, '!'),
        h('h2', { className: 'text-2xl font-light tracking-[0.18em] text-white uppercase' }, 'Sa\u011fl\u0131k ve G\u00fcvenlik Uyar\u0131s\u0131'),
        h('p', { className: 'text-sm font-extralight leading-relaxed tracking-wide text-white/80' }, 'I\u015f\u0131\u011fa Duyarl\u0131 N\u00f6betler: \u00c7ok az say\u0131da ki\u015fi, video oyunlar\u0131nda yer alabilecek yan\u0131p s\u00f6nen \u0131\u015f\u0131klara veya geometrik desenlere maruz kald\u0131\u011f\u0131nda n\u00f6bet ge\u00e7irebilir. Herhangi bir rahats\u0131zl\u0131k hissederseniz oynamay\u0131 derhal b\u0131rak\u0131n ve bir doktora dan\u0131\u015f\u0131n.')
      )
    ),
    s === 'logo' && h('div', { className: 'fixed inset-0 z-20 flex flex-col items-center justify-center overflow-hidden' },
      h('style', null, '@keyframes ps5Ripple{0%{transform:scale(.55);opacity:0}20%{opacity:.65}100%{transform:scale(2.6);opacity:0}}@keyframes ps5LogoIn{0%{opacity:0;transform:scale(.88)}22%{opacity:1;transform:scale(1)}85%{opacity:1;transform:scale(1.03)}100%{opacity:0;transform:scale(1.05)}}@keyframes ps5Track{0%{opacity:0;letter-spacing:.22em;transform:translateY(6px)}25%{opacity:1;letter-spacing:.55em;transform:translateY(0)}85%{opacity:1}100%{opacity:0}}@keyframes ps5Flare{0%{opacity:0;transform:scaleX(.2)}30%{opacity:.75;transform:scaleX(1)}85%{opacity:.5}100%{opacity:0;transform:scaleX(1.2)}}'),
      h('div', { className: 'pointer-events-none absolute h-[480px] w-[480px] rounded-full bg-[radial-gradient(circle,rgba(255,240,215,0.2)_0%,rgba(96,165,250,0.08)_45%,transparent_72%)]' }),
      h('div', { style: { animation: 'ps5Flare 3.7s cubic-bezier(.16,1,.3,1) forwards' }, className: 'pointer-events-none absolute h-[1px] w-[620px] bg-gradient-to-r from-transparent via-white/70 to-transparent' }),
      h('div', { style: { animation: 'ps5Ripple 3.5s cubic-bezier(.16,1,.3,1) infinite' }, className: 'pointer-events-none absolute h-52 w-52 rounded-full border border-white/40 shadow-[0_0_28px_rgba(255,255,255,0.22)]' }),
      h('div', { style: { animation: 'ps5Ripple 3.5s cubic-bezier(.16,1,.3,1) 0.85s infinite' }, className: 'pointer-events-none absolute h-52 w-52 rounded-full border border-amber-100/30' }),
      h('div', { style: { animation: 'ps5Ripple 3.5s cubic-bezier(.16,1,.3,1) 1.7s infinite' }, className: 'pointer-events-none absolute h-52 w-52 rounded-full border border-sky-200/25' }),
      h('div', { style: { animation: 'ps5LogoIn 3.7s cubic-bezier(.22,1,.36,1) forwards' }, className: 'relative z-10 flex flex-col items-center' },
        PsSvg('h-32 w-32 text-white drop-shadow-[0_0_35px_rgba(255,255,255,0.55)]'),
        h('div', { style: { animation: 'ps5Track 3.7s cubic-bezier(.22,1,.36,1) forwards' }, className: 'mt-6 text-xl font-extralight text-white uppercase drop-shadow-[0_2px_14px_rgba(255,255,255,0.3)]' }, 'PlayStation 5'),
        p && h('div', { className: 'mt-4 text-xs font-light tracking-[0.28em] text-white/60 uppercase' }, p.name)
      )
    ),
    s === 'users' && h(React.Fragment, null,
      h('div', { className: 'relative z-10 flex w-full justify-end px-12 pt-8' }, h('span', { className: 'text-xl font-light tracking-wider text-white/95' }, timeStr)),
      h('div', { className: 'relative z-10 flex w-full max-w-4xl flex-col items-center px-6 -mt-8' },
        h('h1', { className: 'text-3xl md:text-[40px] font-extralight tracking-wide text-white drop-shadow-[0_2px_18px_rgba(0,0,0,0.65)]' }, 'PlayStation 5\u2019e Tekrar Ho\u015f Geldiniz'),
        h('p', { className: 'mt-3 text-sm font-light tracking-wider text-white/65' }, 'Bu kontrol cihaz\u0131n\u0131 kim kullan\u0131yor?'),
        h('div', { className: 'mt-12 flex flex-wrap items-start justify-center gap-14' },
          h('button', { onClick: () => setAdd(true), className: 'group flex flex-col items-center pt-8 focus:outline-none' },
            h('div', { className: 'grid h-28 w-28 place-items-center rounded-full border border-white/15 bg-white/[0.08] text-4xl font-extralight text-white/90 backdrop-blur-md transition-all duration-300 group-hover:scale-105 group-hover:border-white/50 group-hover:bg-white/15' }, '+'),
            h('span', { className: 'mt-4 text-sm font-light tracking-wide text-white/75 group-hover:text-white' }, 'Kullan\u0131c\u0131 Ekle')
          ),
          users.map((u, i) => {
            const active = i === sel, grad = u.grad || GRADS[0];
            return h('button', { key: u.id, onMouseEnter: () => setSel(i), onClick: () => { if (!menu) setP(u); }, onContextMenu: (e) => { e.preventDefault(); setSel(i); setMIdx(0); setMenu({ u, x: e.clientX, y: e.clientY }); }, className: 'group flex flex-col items-center focus:outline-none' },
              h('div', { className: 'mb-2 flex h-7 flex-col items-center justify-center transition-opacity duration-200 ' + (active ? 'opacity-100' : 'opacity-0') },
                h('span', { className: 'text-[10px] font-bold leading-none text-white' }, '1'),
                PadSvg('h-4 w-4 text-white')
              ),
              h('div', { className: 'relative grid h-40 w-40 place-items-center rounded-full p-1.5 transition-all duration-300 ' + (active ? 'scale-105 ring-2 ring-white shadow-[0_0_40px_rgba(255,255,255,0.3)]' : 'opacity-75 hover:opacity-100') },
                u.pic
                  ? h('img', { src: u.pic, className: 'h-full w-full rounded-full object-cover' })
                  : h('div', { className: 'grid h-full w-full place-items-center rounded-full bg-gradient-to-br ' + grad + ' text-6xl font-light text-white shadow-inner' }, (u.name?.[0] || 'U').toUpperCase())
              ),
              h('span', { className: 'mt-4 text-base font-normal tracking-wide text-white' }, u.name),
              active && h('div', { className: 'mt-1.5 flex items-center gap-1.5 text-[11px] text-white/65' },
                h('span', { className: 'inline-grid h-4 w-4 place-items-center rounded border border-white/35 text-[9px]' }, '\u2261'),
                h('span', null, 'Se\u00e7enekler')
              )
            );
          })
        )
      ),
      h('input', { ref: fileRef, type: 'file', accept: 'image/*', className: 'hidden', onChange: (e) => { const f = e.target.files?.[0]; if (!f || !menu) return; const r = new FileReader(); r.onload = () => { onEdit?.(menu.u.id, { pic: r.result }); setMenu(null); }; r.readAsDataURL(f); e.target.value = ''; } }),
      menu && h('div', { onClick: () => setMenu(null), className: 'fixed inset-0 z-50' },
        h('div', { onClick: (e) => e.stopPropagation(), style: { left: Math.min(window.innerWidth - 260, menu.x) + 'px', top: Math.min(window.innerHeight - 210, menu.y) + 'px' }, className: 'fixed w-60 border border-white/15 bg-[#161920]/90 text-[15px] font-light tracking-wide text-white/90 shadow-[0_12px_40px_rgba(0,0,0,0.75)] backdrop-blur-2xl' },
          [
            { l: 'Ad\u0131 De\u011fi\u015ftir...', fn: () => { setRen(menu.u); setRenVal(menu.u.name); setMenu(null); } },
            { l: 'Resim Se\u00e7...', fn: () => fileRef.current?.click() },
            { l: 'Rengi De\u011fi\u015ftir', fn: () => { const cur = GRADS.indexOf(menu.u.grad || GRADS[0]); onEdit?.(menu.u.id, { pic: null, grad: GRADS[(cur + 1) % GRADS.length] }); setMenu(null); } },
            ...(users.length > 1 ? [{ l: 'Kullan\u0131c\u0131y\u0131 Sil', fn: () => { onDelete?.(menu.u.id); setSel(0); setMenu(null); } }] : [])
          ].map((it, idx) => h('button', { key: idx, onMouseEnter: () => setMIdx(idx), onClick: it.fn, className: 'block w-full px-5 py-3.5 text-left transition-all ' + (mIdx === idx ? 'border border-white/80 bg-gradient-to-r from-white/20 via-white/10 to-transparent text-white shadow-[inset_0_0_12px_rgba(255,255,255,0.18)]' : 'border border-transparent text-white/80 hover:text-white') }, it.l))
        )
      ),
      add && h(Ps5Keyboard, { title: 'Kullan\u0131c\u0131 Ekle', submitLabel: 'Ekle', onCancel: () => setAdd(false), onSubmit: (name) => { const nu = onAdd?.(name, av); setAdd(false); if (nu) setP(nu); } }),
      ren && h(Ps5Keyboard, { title: 'Ad\u0131 De\u011fi\u015ftir', initial: ren.name, submitLabel: 'Kaydet', onCancel: () => setRen(null), onSubmit: (name) => { onEdit?.(ren.id, { name }); setRen(null); } }),
      h('div', { className: 'relative z-10 flex w-full items-center justify-between px-12 pb-8' },
        h('div', { className: 'w-28' }),
        h('button', { onClick: () => window.close(), title: 'Kapat', className: 'grid h-11 w-11 place-items-center rounded-full border border-white/20 bg-white/10 text-white/85 backdrop-blur-md transition hover:scale-105 hover:border-white/50 hover:text-white' }, PowerSvg('h-5 w-5')),
        h('div', { className: 'flex w-28 items-center justify-end gap-2 text-xs text-white/85' },
          h('span', { className: 'rounded border border-white/35 bg-white/10 px-2 py-0.5 text-[10px] font-semibold tracking-wider' }, 'Enter'),
          h('span', { className: 'font-light tracking-wide' }, 'Se\u00e7')
        )
      )
    )
  );
}