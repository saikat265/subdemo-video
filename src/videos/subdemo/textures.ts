import * as THREE from 'three';

export function mulberry32(seed: number) {
  let a = seed;
  return () => {
    a |= 0;
    a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finish(c: HTMLCanvasElement, repeat?: [number, number]) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  if (repeat) {
    t.wrapS = THREE.RepeatWrapping;
    t.wrapT = THREE.RepeatWrapping;
    t.repeat.set(repeat[0], repeat[1]);
  }
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

// ---------------- warm wooden deck ----------------
export function makeWoodTexture(repeat: [number, number] = [3.2, 7]) {
  const c = canvas(1024, 1024);
  const g = c.getContext('2d')!;
  const rnd = mulberry32(11);
  const plankW = 1024 / 9;
  const tones = ['#cf8040', '#d68a48', '#c8783a', '#d98f4d', '#c47438', '#d28744', '#cd7d3e', '#d78c4a', '#c97a3c'];
  const seam = '#4a2410';
  g.fillStyle = '#c97a3c';
  g.fillRect(0, 0, 1024, 1024);
  for (let i = 0; i < 9; i++) {
    const x0 = i * plankW;
    g.fillStyle = tones[i];
    g.fillRect(x0, 0, plankW + 1, 1024);
    // long wavy grain lines
    for (let k = 0; k < 46; k++) {
      const gx = x0 + 8 + rnd() * (plankW - 16);
      const dark = rnd() > 0.38;
      g.strokeStyle = dark
        ? `rgba(92,46,16,${0.05 + rnd() * 0.12})`
        : `rgba(255,214,160,${0.04 + rnd() * 0.10})`;
      g.lineWidth = 0.8 + rnd() * 2.2;
      g.beginPath();
      g.moveTo(gx, 0);
      for (let y = 0; y <= 1024; y += 64) {
        g.lineTo(gx + Math.sin(y * 0.012 + k * 1.7) * (4 + rnd() * 5), y);
      }
      g.stroke();
    }
    // a couple of knots
    for (let k = 0; k < 2; k++) {
      const kx = x0 + 18 + rnd() * (plankW - 36);
      const ky = rnd() * 1024;
      g.strokeStyle = 'rgba(80,38,12,0.25)';
      g.lineWidth = 2;
      g.beginPath();
      g.ellipse(kx, ky, 5 + rnd() * 4, 15 + rnd() * 12, 0.2, 0, Math.PI * 2);
      g.stroke();
    }
    // dark seam between planks
    g.fillStyle = seam;
    g.fillRect(x0 - 3, 0, 6, 1024);
    g.fillStyle = 'rgba(255,205,150,0.20)';
    g.fillRect(x0 + 3, 0, 2, 1024);
    // butt joint with nails
    const jy = ((i * 389 + 140) % 1024 + 1024) % 1024;
    g.fillStyle = seam;
    g.fillRect(x0, jy, plankW, 5);
    for (const dx of [14, plankW - 14]) {
      for (const dy of [-12, 12]) {
        g.fillStyle = 'rgba(50,28,14,0.75)';
        g.beginPath();
        g.arc(x0 + dx, jy + dy, 2.6, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  return finish(c, repeat);
}

// ---------------- sky with soft clouds ----------------
export function makeSkyTexture() {
  const W = 1024;
  const H = 1024;
  const c = canvas(W, H);
  const g = c.getContext('2d')!;
  // world y top = 23.75, bottom = -16.25; horizon y=1.75 -> 55% from top
  const hor = H * 0.55;
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#1f6fd0');
  grad.addColorStop(0.2, '#2f86de');
  grad.addColorStop(0.4, '#62abea');
  grad.addColorStop(0.52, '#a9d6f2');
  grad.addColorStop(0.55, '#d8eef9');
  grad.addColorStop(0.57, '#8fc7e6');
  grad.addColorStop(1.0, '#1d78a8');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  const cloud = (cx: number, cy: number, s: number, alpha: number) => {
    const puffs = 10;
    for (let i = 0; i < puffs; i++) {
      const px = cx + (rnd() - 0.5) * 160 * s;
      const py = cy + (rnd() - 0.5) * 34 * s;
      const r = (26 + rnd() * 34) * s;
      const rg = g.createRadialGradient(px, py, 2, px, py, r);
      rg.addColorStop(0, `rgba(255,255,255,${alpha})`);
      rg.addColorStop(0.55, `rgba(250,252,255,${alpha * 0.72})`);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }
  };
  const rnd = mulberry32(21);
  // horizon cloud bank on the right + light wisps left, like the reference frame
  cloud(820, hor - 26, 2.1, 0.92);
  cloud(700, hor - 10, 1.5, 0.6);
  cloud(960, hor - 40, 1.6, 0.75);
  cloud(140, hor - 44, 1.25, 0.45);
  cloud(60, hor - 16, 1.1, 0.4);
  cloud(420, hor - 120, 0.9, 0.18);
  // thin high streaks
  g.strokeStyle = 'rgba(255,255,255,0.22)';
  g.lineWidth = 12;
  g.lineCap = 'round';
  for (let i = 0; i < 5; i++) {
    const y = 120 + i * 46;
    g.beginPath();
    g.moveTo(80 + i * 40, y);
    g.quadraticCurveTo(420, y - 28, 900 - i * 60, y + 6);
    g.stroke();
  }
  return finish(c);
}

// ---------------- turquoise ocean ----------------
export function makeOceanTexture() {
  const W = 512;
  const H = 1024;
  const c = canvas(W, H);
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#d6f1f8');
  grad.addColorStop(0.08, '#9ad8ec');
  grad.addColorStop(0.22, '#48aed8');
  grad.addColorStop(0.55, '#1f88b8');
  grad.addColorStop(1.0, '#0c6592');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  const rnd = mulberry32(33);
  // horizontal glitter streaks, denser near the horizon
  for (let i = 0; i < 190; i++) {
    const y = Math.pow(rnd(), 2.1) * H * 0.55;
    const x = rnd() * W;
    const w = 20 + rnd() * 150;
    const a = 0.10 + rnd() * 0.30;
    g.strokeStyle = rnd() > 0.25 ? `rgba(255,255,255,${a})` : `rgba(8,78,120,${a * 0.8})`;
    g.lineWidth = 1 + rnd() * 2.2;
    g.beginPath();
    g.moveTo(x - w / 2, y);
    g.lineTo(x + w / 2, y);
    g.stroke();
  }
  return finish(c);
}

// ---------------- pressure gauge face ----------------
export function makeGaugeTexture() {
  const S = 512;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const cx = S / 2;
  const cy = S / 2;
  const r = S * 0.47;
  // dial face
  const rg = g.createRadialGradient(cx - 40, cy - 60, 20, cx, cy, r);
  rg.addColorStop(0, '#fffdf4');
  rg.addColorStop(0.75, '#f1ebdb');
  rg.addColorStop(1, '#cfc7b4');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  // tick marks over a 270 degree sweep
  g.strokeStyle = '#2a2520';
  g.fillStyle = '#2a2520';
  const start = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  for (let i = 0; i <= 40; i++) {
    const a = start + (sweep * i) / 40;
    const major = i % 5 === 0;
    const r0 = r * (major ? 0.76 : 0.84);
    const r1 = r * 0.94;
    g.lineWidth = major ? 7 : 3;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    g.stroke();
  }
  g.font = '700 34px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('PSI', cx, cy + r * 0.38);
  g.font = '700 22px Arial';
  g.fillStyle = '#7a2a22';
  g.beginPath();
  g.arc(cx, cy, r * 0.1, 0, Math.PI * 2);
  g.fill();
  // needle
  const na = start + sweep * 0.62;
  g.strokeStyle = '#a51f17';
  g.lineWidth = 10;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(cx - Math.cos(na) * 46, cy - Math.sin(na) * 46);
  g.lineTo(cx + Math.cos(na) * r * 0.72, cy + Math.sin(na) * r * 0.72);
  g.stroke();
  g.fillStyle = '#1e1a17';
  g.beginPath();
  g.arc(cx, cy, 18, 0, Math.PI * 2);
  g.fill();
  // glass shine
  g.strokeStyle = 'rgba(255,255,255,0.75)';
  g.lineWidth = 14;
  g.beginPath();
  g.arc(cx, cy, r * 0.86, Math.PI * 1.05, Math.PI * 1.38);
  g.stroke();
  return finish(c);
}

// ---------------- DANGER sign ----------------
export function makeSignTexture() {
  const W = 512;
  const H = 320;
  const c = canvas(W, H);
  const g = c.getContext('2d')!;
  g.fillStyle = '#f6f2e6';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#2b2622';
  g.lineWidth = 16;
  g.strokeRect(8, 8, W - 16, H - 16);
  // red oval DANGER
  g.fillStyle = '#c8231e';
  g.beginPath();
  g.ellipse(W / 2, 92, 196, 58, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#2b2622';
  g.lineWidth = 10;
  g.stroke();
  g.fillStyle = '#ffffff';
  g.font = '900 74px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('DANGER', W / 2, 96);
  g.fillStyle = '#262220';
  g.font = '900 44px Arial';
  g.fillText('UNDER PRESSURE', W / 2, 198);
  g.font = '700 31px Arial';
  g.fillText('VENT BEFORE OPENING', W / 2, 256);
  return finish(c);
}

// ---------------- chamber porthole glass ----------------
export function makePortTexture() {
  const S = 256;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const rg = g.createRadialGradient(S * 0.46, S * 0.44, 10, S / 2, S / 2, S * 0.52);
  rg.addColorStop(0, '#ffe9a8');
  rg.addColorStop(0.3, '#f1bb58');
  rg.addColorStop(0.62, '#b97632');
  rg.addColorStop(0.86, '#5a3a22');
  rg.addColorStop(1, '#2d211b');
  g.fillStyle = rg;
  g.fillRect(0, 0, S, S);
  // warm interior bars silhouette
  g.strokeStyle = 'rgba(70,40,20,0.55)';
  g.lineWidth = 10;
  g.beginPath();
  g.moveTo(70, 190);
  g.lineTo(190, 190);
  g.moveTo(110, 190);
  g.lineTo(110, 110);
  g.stroke();
  // glass reflections
  g.strokeStyle = 'rgba(255,255,255,0.5)';
  g.lineWidth = 18;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(S / 2, S / 2, S * 0.34, Math.PI * 1.08, Math.PI * 1.34);
  g.stroke();
  return finish(c);
}

// ---------------- soft blob shadow ----------------
export function makeBlobTexture() {
  const S = 128;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const rg = g.createRadialGradient(S / 2, S / 2, 4, S / 2, S / 2, S / 2);
  rg.addColorStop(0, 'rgba(0,0,0,0.62)');
  rg.addColorStop(0.55, 'rgba(0,0,0,0.36)');
  rg.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = rg;
  g.fillRect(0, 0, S, S);
  return finish(c);
}

// ---------------- tiny seagull ----------------
export function makeGullTexture() {
  const W = 128;
  const H = 64;
  const c = canvas(W, H);
  const g = c.getContext('2d')!;
  g.strokeStyle = '#f4f7fb';
  g.lineWidth = 7;
  g.lineCap = 'round';
  g.beginPath();
  g.moveTo(12, 40);
  g.quadraticCurveTo(38, 14, 64, 34);
  g.quadraticCurveTo(90, 14, 116, 40);
  g.stroke();
  g.strokeStyle = 'rgba(40,50,70,0.6)';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(26, 27);
  g.quadraticCurveTo(42, 20, 58, 33);
  g.stroke();
  return finish(c);
}

// ---------------- small green label 2/1 ----------------
export function makeLabelTexture() {
  const W = 128;
  const H = 96;
  const c = canvas(W, H);
  const g = c.getContext('2d')!;
  g.fillStyle = '#8fbf6a';
  g.fillRect(0, 0, W, H);
  g.strokeStyle = '#2c4a2c';
  g.lineWidth = 8;
  g.strokeRect(4, 4, W - 8, H - 8);
  g.fillStyle = '#f7f6ec';
  g.font = '900 62px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('2/1', W / 2, H / 2 + 4);
  return finish(c);
}

// ---------------- interior wall panel texture ----------------
export function makeInteriorWallTexture() {
  const W = 1024;
  const H = 512;
  const c = canvas(W, H);
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0, '#e8bb63');
  grad.addColorStop(0.5, '#dfae55');
  grad.addColorStop(1, '#c9923e');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);
  const rnd = mulberry32(41);
  // rivet rows + panel seams
  for (let y = 40; y < H; y += 120) {
    g.fillStyle = 'rgba(110,70,22,0.35)';
    g.fillRect(0, y, W, 3);
    for (let x = 24; x < W; x += 64) {
      g.fillStyle = 'rgba(120,78,28,0.45)';
      g.beginPath();
      g.arc(x, y + 22, 4, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,236,190,0.5)';
      g.beginPath();
      g.arc(x - 1, y + 21, 1.6, 0, Math.PI * 2);
      g.fill();
    }
  }
  for (let i = 0; i < 500; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,230,170,0.05)' : 'rgba(100,60,15,0.05)';
    const x = rnd() * W;
    const y = rnd() * H;
    g.fillRect(x, y, 40 + rnd() * 80, 1 + rnd() * 3);
  }
  return finish(c, [2, 1]);
}
