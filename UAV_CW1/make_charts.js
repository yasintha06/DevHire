// ────────────────────────────────────────────────────────────
//  make_charts.js  —  Generates PNG charts for UAV CW1 deck
//  Light academic palette: ivory bg / ink text / rust accents
// ────────────────────────────────────────────────────────────
const { createCanvas } = require('canvas');
const fs = require('fs');
const path = require('path');

const OUT = path.join(__dirname, 'charts');

// ── Palette ──────────────────────────────────────────────────
const C = {
  bg:     '#FAF7F0',
  panel:  '#F1EBDF',
  ink:    '#1F2A38',
  rust:   '#B4552D',
  sage:   '#6B7F59',
  gray:   '#8A94A0',
  line:   '#D8D2C4',
  white:  '#FFFFFF',
};

// ── Helpers ──────────────────────────────────────────────────
function save(canvas, name) {
  const buf = canvas.toBuffer('image/png');
  fs.writeFileSync(path.join(OUT, name), buf);
  console.log('  saved:', name);
}

function axes(ctx, W, H, ml, mr, mt, mb, C) {
  ctx.fillStyle = C.bg;
  ctx.fillRect(0, 0, W, H);
  // plot area border
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 1;
  ctx.strokeRect(ml, mt, W - ml - mr, H - mt - mb);
}

function gridH(ctx, W, H, ml, mr, mt, mb, n, C) {
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 0.5;
  for (let i = 0; i <= n; i++) {
    const y = mt + (H - mt - mb) * (i / n);
    ctx.beginPath(); ctx.moveTo(ml, y); ctx.lineTo(W - mr, y); ctx.stroke();
  }
}

// ── CHART 1 — Time-domain vibration ─────────────────────────
(function timeDomain() {
  const W = 850, H = 380;
  const ml = 62, mr = 24, mt = 48, mb = 52;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  axes(ctx, W, H, ml, mr, mt, mb, C);
  gridH(ctx, W, H, ml, mr, mt, mb, 4, C);

  const pw = W - ml - mr;
  const ph = H - mt - mb;
  const cx = ml, cy = mt + ph / 2;
  const N = 500;

  // ── Healthy (sage) — low-amplitude periodic
  const drawSignal = (ampFn, color, dash = []) => {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    ctx.setLineDash(dash);
    ctx.beginPath();
    for (let i = 0; i < N; i++) {
      const t = i / N;
      const x = cx + t * pw;
      const y = cy - ampFn(t) * (ph * 0.42);
      i === 0 ? ctx.moveTo(x, y) : ctx.lineTo(x, y);
    }
    ctx.stroke();
    ctx.setLineDash([]);
  };

  // Healthy: clean periodic
  drawSignal(t => 0.22 * Math.sin(2 * Math.PI * 8 * t) + 0.05 * Math.sin(2 * Math.PI * 16 * t), C.sage);

  // Imbalanced: amplified fundamental + noise
  drawSignal(t => {
    const base = 0.65 * Math.sin(2 * Math.PI * 8 * t + 0.3);
    const noise = 0.12 * Math.sin(2 * Math.PI * 3.7 * t) + 0.08 * Math.sin(2 * Math.PI * 21 * t);
    return base + noise;
  }, C.rust, []);

  // Centre baseline
  ctx.strokeStyle = C.line;
  ctx.lineWidth = 0.8;
  ctx.beginPath(); ctx.moveTo(ml, cy); ctx.lineTo(W - mr, cy); ctx.stroke();

  // X-axis label
  ctx.fillStyle = C.ink;
  ctx.font = '13px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Time (s)', ml + pw / 2, H - 8);

  // Y-axis label
  ctx.save();
  ctx.translate(14, mt + ph / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('Acceleration (g)', 0, 0);
  ctx.restore();

  // X-axis ticks
  ctx.font = '11px Arial';
  for (let i = 0; i <= 4; i++) {
    const x = ml + (i / 4) * pw;
    ctx.fillText((i * 0.5).toFixed(1) + 's', x, H - mb + 14);
  }

  // Y-axis ticks
  const yVals = ['-1.0', '-0.5', '0.0', '+0.5', '+1.0'];
  ctx.textAlign = 'right';
  for (let i = 0; i <= 4; i++) {
    const y = mt + (i / 4) * ph;
    ctx.fillText(yVals[4 - i], ml - 6, y + 4);
  }

  // Title
  ctx.fillStyle = C.ink;
  ctx.font = 'bold 14px Georgia';
  ctx.textAlign = 'left';
  ctx.fillText('Time-Domain Vibration: Healthy vs. Imbalanced', ml, mt - 16);

  // Legend
  const lx = W - mr - 195;
  [[C.sage, 'Healthy (low amplitude)'], [C.rust, 'Imbalanced (amplified)']].forEach(([col, lbl], i) => {
    ctx.strokeStyle = col; ctx.lineWidth = 2.5;
    ctx.beginPath(); ctx.moveTo(lx, mt + 14 + i * 20); ctx.lineTo(lx + 22, mt + 14 + i * 20); ctx.stroke();
    ctx.fillStyle = C.ink; ctx.font = '11px Arial'; ctx.textAlign = 'left';
    ctx.fillText(lbl, lx + 28, mt + 18 + i * 20);
  });

  save(canvas, 'timedomain.png');
})();

// ── CHART 2 — FFT Spectrum ───────────────────────────────────
(function fftSpectrum() {
  const W = 850, H = 320;
  const ml = 62, mr = 24, mt = 44, mb = 50;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  axes(ctx, W, H, ml, mr, mt, mb, C);
  gridH(ctx, W, H, ml, mr, mt, mb, 4, C);

  const pw = W - ml - mr;
  const ph = H - mt - mb;
  const maxF = 50; // Hz

  const drawSpectrum = (peaks, color, alpha = 1) => {
    ctx.globalAlpha = alpha;
    peaks.forEach(([freq, amp, width]) => {
      const bx = ml + (freq / maxF) * pw;
      const bh = amp * ph * 0.88;
      const bw = (width / maxF) * pw;
      ctx.fillStyle = color;
      ctx.fillRect(bx - bw / 2, mt + ph - bh, bw, bh);
    });
    ctx.globalAlpha = 1;
  };

  // Healthy spectrum — small harmonics
  drawSpectrum([
    [8,  0.18, 2.5], [16, 0.07, 2.2], [24, 0.03, 2.0], [32, 0.015, 2.0]
  ], C.sage);

  // Imbalanced — amplified fundamental, sub & interharmonics
  drawSpectrum([
    [8,  0.92, 2.8], [4,  0.25, 2.2], [12, 0.31, 2.3],
    [16, 0.18, 2.2], [20, 0.12, 2.0], [24, 0.07, 1.9]
  ], C.rust, 0.82);

  // Annotation arrow at 8 Hz
  const ax = ml + (8 / maxF) * pw;
  ctx.strokeStyle = C.rust; ctx.lineWidth = 1.5;
  ctx.beginPath(); ctx.moveTo(ax + 12, mt + ph * 0.06); ctx.lineTo(ax + 40, mt + ph * 0.06); ctx.stroke();
  ctx.fillStyle = C.rust; ctx.font = '10px Arial'; ctx.textAlign = 'left';
  ctx.fillText('Fault energy at rotation freq.', ax + 43, mt + ph * 0.06 + 4);

  // Axes labels
  ctx.fillStyle = C.ink;
  ctx.font = '13px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Frequency (Hz)', ml + pw / 2, H - 8);
  ctx.save();
  ctx.translate(14, mt + ph / 2);
  ctx.rotate(-Math.PI / 2);
  ctx.fillText('Magnitude (normalised)', 0, 0);
  ctx.restore();

  // X-ticks
  ctx.font = '11px Arial';
  for (let i = 0; i <= 5; i++) {
    const x = ml + (i / 5) * pw;
    ctx.fillText(`${i * 10}`, x, H - mb + 14);
  }

  // Y-ticks
  ctx.textAlign = 'right';
  ['0.0', '0.25', '0.50', '0.75', '1.0'].forEach((v, i) => {
    const y = mt + ((4 - i) / 4) * ph;
    ctx.fillText(v, ml - 6, y + 4);
  });

  // Title
  ctx.fillStyle = C.ink;
  ctx.font = 'bold 14px Georgia';
  ctx.textAlign = 'left';
  ctx.fillText('FFT Spectrum: Fault Energy Concentrated at Rotational Harmonics', ml, mt - 16);

  // Legend
  const lx = ml + 10;
  [[C.sage, 'Healthy'], [C.rust, 'Imbalanced']].forEach(([col, lbl], i) => {
    ctx.fillStyle = col;
    ctx.fillRect(lx, mt + 10 + i * 18, 14, 10);
    ctx.fillStyle = C.ink; ctx.font = '11px Arial'; ctx.textAlign = 'left';
    ctx.fillText(lbl, lx + 20, mt + 19 + i * 18);
  });

  save(canvas, 'fft.png');
})();

// ── CHART 3 — Cost Context (log scale bar chart) ─────────────
(function costContext() {
  const W = 1000, H = 380;
  const ml = 90, mr = 30, mt = 52, mb = 90;
  const canvas = createCanvas(W, H);
  const ctx = canvas.getContext('2d');
  axes(ctx, W, H, ml, mr, mt, mb, C);

  const pw = W - ml - mr;
  const ph = H - mt - mb;

  const data = [
    { label: 'This project\n(Arduino Nano)', cost: 13,    color: C.rust },
    { label: 'ESP32\nmodule',               cost: 35,    color: C.sage },
    { label: 'FPGA dev\nboard',             cost: 250,   color: C.gray },
    { label: 'Commercial\nvibe monitor',    cost: 1800,  color: C.ink  },
    { label: 'Industrial\nsystem',          cost: 12000, color: '#4A3728' },
  ];

  const logMin = Math.log10(10);
  const logMax = Math.log10(20000);

  // Grid lines
  [10, 100, 1000, 10000].forEach(v => {
    const lv = (Math.log10(v) - logMin) / (logMax - logMin);
    const x = ml + lv * pw;
    ctx.strokeStyle = C.line; ctx.lineWidth = 0.7;
    ctx.beginPath(); ctx.moveTo(x, mt); ctx.lineTo(x, mt + ph); ctx.stroke();
    ctx.fillStyle = C.gray; ctx.font = '10px Arial'; ctx.textAlign = 'center';
    ctx.fillText(`£${v >= 1000 ? (v/1000)+'k' : v}`, x, mt + ph + 16);
  });

  const barH = 38, barGap = 12;
  data.forEach((d, i) => {
    const lv = (Math.log10(d.cost) - logMin) / (logMax - logMin);
    const barW = Math.max(lv * pw, 4);
    const y = mt + i * (barH + barGap);

    // bar
    ctx.fillStyle = d.color;
    ctx.globalAlpha = 0.88;
    ctx.fillRect(ml, y, barW, barH);
    ctx.globalAlpha = 1;

    // value label inside/outside bar
    ctx.fillStyle = barW > 70 ? C.white : C.ink;
    ctx.font = 'bold 12px Arial';
    ctx.textAlign = barW > 70 ? 'right' : 'left';
    ctx.fillText(`£${d.cost >= 1000 ? (d.cost/1000).toFixed(0)+'k' : d.cost}`,
      barW > 70 ? ml + barW - 8 : ml + barW + 8, y + barH / 2 + 5);

    // row label on left
    ctx.fillStyle = C.ink;
    ctx.font = '11px Arial';
    ctx.textAlign = 'right';
    const lines = d.label.split('\n');
    lines.forEach((ln, li) => {
      ctx.fillText(ln, ml - 8, y + (barH / 2) - (lines.length - 1) * 7 + li * 14);
    });
  });

  // X-axis title
  ctx.fillStyle = C.ink;
  ctx.font = '13px Arial';
  ctx.textAlign = 'center';
  ctx.fillText('Unit Cost (GBP, log scale)', ml + pw / 2, H - 12);

  // Chart title
  ctx.fillStyle = C.ink;
  ctx.font = 'bold 14px Georgia';
  ctx.textAlign = 'left';
  ctx.fillText('Deployment Cost Context (logarithmic scale)', ml, mt - 18);

  save(canvas, 'cost.png');
})();

console.log('All charts generated.');
