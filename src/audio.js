import bgmUrl from './assets/bgm.mp3';

let ctx = null;
let bgmAudio = null;

function getCtx() {
  if (!ctx) {
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    ctx = new AudioCtx();
  }
  if (ctx.state === 'suspended') {
    ctx.resume();
  }
  return ctx;
}

export function startBgm() {
  try {
    document.querySelectorAll('audio').forEach((a) => {
      if (a !== bgmAudio) {
        a.pause();
        a.currentTime = 0;
      }
    });
    if (!bgmAudio) {
      bgmAudio = new Audio(bgmUrl);
      bgmAudio.loop = true;
    }
    bgmAudio.volume = 0.45;
    if (bgmAudio.paused) {
      bgmAudio.play().catch(() => {});
    }
  } catch (e) {}
}

export function tvSfx(type = 'move') {
  try {
    const c = getCtx();
    const now = c.currentTime;
    const osc = c.createOscillator();
    const gain = c.createGain();

    if (type === 'ok' || type === 'select') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(520, now);
      osc.frequency.exponentialRampToValueAtTime(880, now + 0.09);
      gain.gain.setValueAtTime(0.12, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else if (type === 'back') {
      osc.type = 'sine';
      osc.frequency.setValueAtTime(440, now);
      osc.frequency.exponentialRampToValueAtTime(260, now + 0.1);
      gain.gain.setValueAtTime(0.1, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.14);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.15);
    } else {
      osc.type = 'triangle';
      osc.frequency.setValueAtTime(340, now);
      osc.frequency.exponentialRampToValueAtTime(580, now + 0.035);
      gain.gain.setValueAtTime(0.07, now);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.055);
      osc.connect(gain);
      gain.connect(c.destination);
      osc.start(now);
      osc.stop(now + 0.06);
    }
  } catch (e) {}
}

export function tvLaunchSfx() {}

export function tvCascadeSfx() { startBgm(); }