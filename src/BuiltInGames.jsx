import React, { useEffect, useRef, useState } from 'react';

export function NeonDriftGame({ onExit }) {
  const cvRef = useRef(null);
  const [score, setScore] = useState(0);
  const [over, setOver] = useState(false);
  const laneRef = useRef(1);

  useEffect(() => {
    const cv = cvRef.current; if (!cv) return;
    const cx = cv.getContext('2d');
    let W = cv.width = window.innerWidth, H = cv.height = window.innerHeight;
    let obs = [], coins = [], spd = 7, sc = 0, frame = 0, dead = false, raf;
    const onResize = () => { W = cv.width = window.innerWidth; H = cv.height = window.innerHeight; };
    window.addEventListener('resize', onResize);
    const onKey = (e) => {
      if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') laneRef.current = Math.max(0, laneRef.current - 1);
      if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') laneRef.current = Math.min(2, laneRef.current + 1);
      if (e.key === 'Escape') onExit();
    };
    window.addEventListener('keydown', onKey);

    const loop = () => {
      if (dead) return;
      frame++; sc += 1; spd = 7 + Math.min(11, sc / 450);
      if (frame % 45 === 0) setScore(sc);
      cx.fillStyle = '#050814'; cx.fillRect(0, 0, W, H);
      const rw = Math.min(480, W * 0.72), rx = (W - rw) / 2, lw = rw / 3;
      cx.fillStyle = '#0b1229'; cx.fillRect(rx, 0, rw, H);
      cx.strokeStyle = '#38bdf8'; cx.lineWidth = 4; cx.strokeRect(rx, -10, rw, H + 20);
      cx.strokeStyle = 'rgba(255,255,255,0.22)'; cx.setLineDash([28, 24]); cx.lineDashOffset = -(frame * spd) % 52;
      for (let i = 1; i < 3; i++) { cx.beginPath(); cx.moveTo(rx + lw * i, 0); cx.lineTo(rx + lw * i, H); cx.stroke(); }
      cx.setLineDash([]);

      if (frame % Math.max(24, Math.floor(55 - spd * 2)) === 0) {
        const l1 = Math.floor(Math.random() * 3);
        obs.push({ lane: l1, y: -90, col: Math.random() > 0.5 ? '#f43f5e' : '#fb923c' });
        if (Math.random() > 0.45) coins.push({ lane: (l1 + 1) % 3, y: -90 });
      }

      const px = rx + laneRef.current * lw + lw / 2, py = H - 135;
      cx.fillStyle = '#38bdf8'; cx.shadowColor = '#38bdf8'; cx.shadowBlur = 18;
      cx.beginPath(); cx.roundRect(px - 24, py - 42, 48, 84, 12); cx.fill(); cx.shadowBlur = 0;
      cx.fillStyle = '#0f172a'; cx.fillRect(px - 17, py - 20, 34, 22);

      coins = coins.filter(c => {
        c.y += spd;
        const cxp = rx + c.lane * lw + lw / 2;
        cx.fillStyle = '#fde047'; cx.beginPath(); cx.arc(cxp, c.y, 14, 0, 6.28); cx.fill();
        if (c.lane === laneRef.current && Math.abs(c.y - py) < 52) { sc += 150; setScore(sc); return false; }
        return c.y < H + 60;
      });

      obs = obs.filter(o => {
        o.y += spd * 0.92;
        const oxp = rx + o.lane * lw + lw / 2;
        cx.fillStyle = o.col; cx.beginPath(); cx.roundRect(oxp - 24, o.y - 40, 48, 80, 10); cx.fill();
        if (o.lane === laneRef.current && Math.abs(o.y - py) < 72) { dead = true; setOver(true); }
        return o.y < H + 100;
      });

      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);
    return () => { cancelAnimationFrame(raf); window.removeEventListener('resize', onResize); window.removeEventListener('keydown', onKey); };
  }, [over]);

  return (
    <div style={{ position: 'fixed', inset: 0, zIndex: 9999, background: '#050814', userSelect: 'none' }}
      onPointerDown={(e) => { if (e.clientX < window.innerWidth / 2) laneRef.current = Math.max(0, laneRef.current - 1); else laneRef.current = Math.min(2, laneRef.current + 1); }}>
      <canvas ref={cvRef} style={{ display: 'block', width: '100%', height: '100%' }} />
      <div style={{ position: 'absolute', top: 20, left: 28, color: '#fff', fontSize: 22, fontWeight: 800, letterSpacing: 2 }}>NEON DRIFT • SKOR: {score}</div>
      <div style={{ position: 'absolute', bottom: 22, left: '50%', transform: 'translateX(-50%)', color: 'rgba(255,255,255,0.6)', fontSize: 13 }}>SOLA / SAĞA DOKUN VEYA OK TUŞLARINI KULLAN</div>
      <button onClick={(e) => { e.stopPropagation(); onExit(); }} style={{ position: 'absolute', top: 18, right: 24, padding: '10px 22px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(15,23,42,0.85)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>✕ MENÜYE DÖN</button>
      {over && (
        <div onPointerDown={(e) => e.stopPropagation()} style={{ position: 'absolute', inset: 0, background: 'rgba(2,6,23,0.86)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, color: '#fff' }}>
          <div style={{ fontSize: 42, fontWeight: 800, color: '#f43f5e' }}>KAZA YAPTIN!</div>
          <div style={{ fontSize: 24 }}>TOPLAM SKOR: <span style={{ color: '#38bdf8' }}>{score}</span></div>
          <div style={{ display: 'flex', gap: 14 }}>
            <button onClick={() => { laneRef.current = 1; setScore(0); setOver(false); }} style={{ padding: '14px 32px', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#030712', fontWeight: 800, fontSize: 16, cursor: 'pointer' }}>↻ TEKRAR OYNA</button>
            <button onClick={onExit} style={{ padding: '14px 32px', borderRadius: 999, border: '1px solid #fff', background: 'transparent', color: '#fff', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}>ÇIKIŞ</button>
          </div>
        </div>
      )}
    </div>
  );
}

export function CyberSniperGame({ onExit }) {
  const [score, setScore] = useState(0);
  const [ammo, setAmmo] = useState(8);
  const [combo, setCombo] = useState(1);
  const [timeLeft, setTimeLeft] = useState(45);
  const [targets, setTargets] = useState([]);

  useEffect(() => {
    const spawn = () => {
      setTargets(prev => prev.length >= 5 ? prev : [...prev, {
        id: Math.random(),
        x: 10 + Math.random() * 78,
        y: 18 + Math.random() * 62,
        size: 58 + Math.random() * 26,
        gold: Math.random() > 0.72
      }]);
    };
    spawn(); spawn();
    const sp = setInterval(spawn, 750);
    const tm = setInterval(() => setTimeLeft(t => t > 0 ? t - 1 : 0), 1000);
    const onKey = (e) => { if (e.key === 'r' || e.key === 'R') setAmmo(8); if (e.key === 'Escape') onExit(); };
    window.addEventListener('keydown', onKey);
    return () => { clearInterval(sp); clearInterval(tm); window.removeEventListener('keydown', onKey); };
  }, []);

  const hit = (e, t) => {
    e.stopPropagation();
    if (timeLeft <= 0 || ammo <= 0) return;
    setAmmo(a => a - 1);
    setScore(s => s + (t.gold ? 250 : 100) * combo);
    setCombo(c => Math.min(5, c + 1));
    setTargets(prev => prev.filter(x => x.id !== t.id));
  };

  const miss = () => {
    if (timeLeft <= 0 || ammo <= 0) return;
    setAmmo(a => a - 1);
    setCombo(1);
  };

  return (
    <div onPointerDown={miss} style={{ position: 'fixed', inset: 0, zIndex: 9999, background: 'radial-gradient(circle at 50% 30%, #172554, #030712 80%)', cursor: 'crosshair', userSelect: 'none', overflow: 'hidden' }}>
      <div style={{ position: 'absolute', top: 20, left: 28, display: 'flex', gap: 24, color: '#fff', fontSize: 20, fontWeight: 800 }}>
        <span>CYBER SNIPER</span>
        <span style={{ color: '#38bdf8' }}>SKOR: {score}</span>
        <span style={{ color: '#fde047' }}>COMBO: x{combo}</span>
        <span style={{ color: timeLeft <= 10 ? '#f43f5e' : '#a7f3d0' }}>SÜRE: {timeLeft}s</span>
      </div>
      <button onPointerDown={(e) => { e.stopPropagation(); onExit(); }} style={{ position: 'absolute', top: 18, right: 24, padding: '10px 22px', borderRadius: 999, border: '1px solid rgba(255,255,255,0.3)', background: 'rgba(15,23,42,0.85)', color: '#fff', fontWeight: 700, cursor: 'pointer' }}>✕ MENÜYE DÖN</button>

      {timeLeft > 0 && targets.map(t => (
        <div key={t.id} onPointerDown={(e) => hit(e, t)} style={{
          position: 'absolute', left: `${t.x}%`, top: `${t.y}%`, width: t.size, height: t.size,
          borderRadius: '50%', transform: 'translate(-50%, -50%)',
          background: t.gold ? 'radial-gradient(circle, #fef08a, #eab308)' : 'radial-gradient(circle, #fda4af, #e11d48)',
          border: '4px solid #fff', boxShadow: t.gold ? '0 0 30px #eab308' : '0 0 28px #f43f5e',
          display: 'grid', placeItems: 'center', fontWeight: 900, color: '#090d16', fontSize: 16
        }}>⊕</div>
      ))}

      <div onPointerDown={(e) => { e.stopPropagation(); setAmmo(8); }} style={{
        position: 'absolute', bottom: 24, right: 28, padding: '14px 28px', borderRadius: 18,
        background: ammo === 0 ? '#ef4444' : 'rgba(56,189,248,0.2)', border: '2px solid #38bdf8',
        color: '#fff', fontWeight: 800, fontSize: 18, cursor: 'pointer'
      }}>
        🔫 MERMİ: {ammo}/8 {ammo === 0 ? '(DOLDURMAK İÇİN DOKUN!)' : '[ŞARJÖR]'}
      </div>

      {timeLeft === 0 && (
        <div onPointerDown={(e) => e.stopPropagation()} style={{ position: 'absolute', inset: 0, background: 'rgba(2,6,23,0.88)', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 18, color: '#fff' }}>
          <div style={{ fontSize: 42, fontWeight: 800, color: '#38bdf8' }}>SÜRE DOLDU!</div>
          <div style={{ fontSize: 26 }}>FİNAL SKORU: <span style={{ color: '#fde047' }}>{score}</span></div>
          <div style={{ display: 'flex', gap: 14 }}>
            <button onClick={() => { setScore(0); setAmmo(8); setCombo(1); setTimeLeft(45); }} style={{ padding: '14px 32px', borderRadius: 999, border: 'none', background: '#38bdf8', color: '#030712', fontWeight: 800, fontSize: 16, cursor: 'pointer' }}>↻ TEKRAR OYNA</button>
            <button onClick={onExit} style={{ padding: '14px 32px', borderRadius: 999, border: '1px solid #fff', background: 'transparent', color: '#fff', fontWeight: 700, fontSize: 16, cursor: 'pointer' }}>ÇIKIŞ</button>
          </div>
        </div>
      )}
    </div>
  );
}