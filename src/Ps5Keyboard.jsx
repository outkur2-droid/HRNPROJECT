import React, { useState, useEffect } from 'react';
const h = React.createElement;
const R_NUM = ['1','2','3','4','5','6','7','8','9','0','@'];
const R_QWE = ['Q','W','E','R','T','Y','U','I','O','P','#'];
const R_ASD = ['A','S','D','F','G','H','J','K','L','"','/'];
const R_ZXC = ['Z','X','C','V','B','N','M','-','_','?','!'];
const S_1 = ['!','@','#','$','%','^','&','*','(',')','~'];
const S_2 = ['+','=','/','\\','|','<','>','[',']','{','}'];
const S_3 = [':',';','"',"'",',','.','?','!','-','_','`'];
export default function Ps5Keyboard({ title, initial = '', submitLabel = 'Ekle', onSubmit, onCancel }) {
  const [val, setVal] = useState(initial);
  const [shift, setShift] = useState(true);
  const [sym, setSym] = useState(false);
  const [hov, setHov] = useState('G');
  useEffect(() => {
    const k = (e) => {
      if (e.key === 'Escape') { e.preventDefault(); onCancel?.(); }
      else if (e.key === 'Enter') { e.preventDefault(); if (val.trim()) onSubmit?.(val.trim()); }
    };
    window.addEventListener('keydown', k);
    return () => window.removeEventListener('keydown', k);
  }, [val, onSubmit, onCancel]);
  const tap = (ch) => {
    const c = sym ? ch : (shift ? ch.toUpperCase() : ch.toLowerCase());
    setVal((v) => v + c);
    if (!sym && shift && val.length === 0) setShift(false);
  };
  const rows = sym ? [R_NUM, S_1, S_2, S_3] : [R_NUM, R_QWE, R_ASD, R_ZXC];
  return h('div', { onClick: onCancel, className: 'fixed inset-0 z-50 flex items-center bg-black/25 px-14 backdrop-blur-[1px]' },
    h('div', { onClick: (e) => e.stopPropagation(), className: 'w-[540px] border border-white/15 bg-[#151820]/95 shadow-[0_24px_70px_rgba(0,0,0,0.85)] backdrop-blur-2xl' },
      h('div', { className: 'border-b border-white/10 px-6 pt-4 pb-3' },
        h('div', { className: 'text-[11px] font-light tracking-wider text-white/45' }, title),
        h('input', {
          autoFocus: true,
          value: val,
          onChange: (e) => setVal(e.target.value),
          placeholder: '\u0130sim',
          className: 'mt-1.5 w-full bg-transparent text-xl font-light tracking-wide text-white outline-none placeholder:text-white/35'
        })
      ),
      h('div', { className: 'bg-[#1a1d26]/90 px-4 pt-5 pb-3 select-none' },
        rows.map((r, ri) => h('div', { key: ri, className: 'mb-1.5 grid grid-cols-11 gap-1' },
          r.map((ch) => {
            const disp = sym ? ch : (shift ? ch.toUpperCase() : ch.toLowerCase());
            const active = hov === ch;
            return h('button', {
              key: ch,
              type: 'button',
              onMouseEnter: () => setHov(ch),
              onClick: () => tap(ch),
              className: 'grid h-10 place-items-center text-base font-light transition-all ' + (active ? 'border-2 border-white bg-white/15 text-white shadow-[0_0_12px_rgba(255,255,255,0.3)]' : 'border border-transparent text-white/85 hover:text-white')
            }, disp);
          })
        )),
        h('div', { className: 'mt-2.5 grid grid-cols-11 items-center gap-1 border-t border-white/10 pt-2.5' },
          h('button', { type: 'button', onClick: () => setShift((s) => !s), className: 'col-span-2 grid h-10 place-items-center text-sm ' + (shift && !sym ? 'text-white font-semibold' : 'text-white/60 hover:text-white') }, '\u2b06'),
          h('button', { type: 'button', onClick: () => setSym(false), className: 'col-span-1 grid h-10 place-items-center text-xs ' + (!sym ? 'border-b-2 border-white text-white font-medium' : 'text-white/55') }, 'ABC'),
          h('button', { type: 'button', onClick: () => setSym(true), className: 'col-span-1 grid h-10 place-items-center text-xs ' + (sym ? 'border-b-2 border-white text-white font-medium' : 'text-white/55') }, '@#'),
          h('button', { type: 'button', onClick: () => setVal((v) => v + ' '), className: 'col-span-4 grid h-10 place-items-center text-xs text-white/70 hover:bg-white/10' }, '\u2423'),
          h('button', { type: 'button', onClick: () => setVal((v) => v.slice(0, -1)), className: 'col-span-1 grid h-10 place-items-center text-sm text-white/80 hover:bg-white/10' }, '\u232b'),
          h('button', { type: 'button', onClick: () => { if (val.trim()) onSubmit?.(val.trim()); }, className: 'col-span-2 grid h-10 place-items-center text-base font-normal text-white hover:bg-white/15' }, submitLabel)
        )
      ),
      h('div', { className: 'flex items-center justify-between border-t border-white/10 bg-[#12151c] px-5 py-2 text-[11px] text-white/60' },
        h('button', { type: 'button', onClick: onCancel, className: 'hover:text-white' }, 'Esc \u0130ptal'),
        h('span', null, 'Enter ' + submitLabel)
      )
    )
  );
}