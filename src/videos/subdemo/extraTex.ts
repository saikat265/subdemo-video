import * as THREE from 'three';
import { mulberry32 } from './textures';

function canvas(w: number, h: number) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function finish(c: HTMLCanvasElement) {
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 8;
  t.needsUpdate = true;
  return t;
}

function roundRect(g: CanvasRenderingContext2D, x: number, y: number, w: number, h: number, r: number) {
  g.beginPath();
  g.moveTo(x + r, y);
  g.arcTo(x + w, y, x + w, y + h, r);
  g.arcTo(x + w, y + h, x, y + h, r);
  g.arcTo(x, y + h, x, y, r);
  g.arcTo(x, y, x + w, y, r);
  g.closePath();
}

function bolt(g: CanvasRenderingContext2D, x: number, y: number, r: number) {
  // baked soft drop shadow
  g.fillStyle = 'rgba(70,48,20,0.45)';
  g.beginPath();
  g.arc(x + r * 0.25, y + r * 0.32, r * 1.08, 0, Math.PI * 2);
  g.fill();
  // hex nut
  g.beginPath();
  for (let i = 0; i < 6; i++) {
    const a = (Math.PI / 3) * i + Math.PI / 6;
    const px = x + Math.cos(a) * r;
    const py = y + Math.sin(a) * r;
    if (i === 0) g.moveTo(px, py);
    else g.lineTo(px, py);
  }
  g.closePath();
  const gr = g.createLinearGradient(x - r, y - r, x + r, y + r);
  gr.addColorStop(0, '#f4f2ea');
  gr.addColorStop(0.5, '#b9b7ae');
  gr.addColorStop(1, '#7f7d76');
  g.fillStyle = gr;
  g.fill();
  g.strokeStyle = '#4a463f';
  g.lineWidth = Math.max(1.5, r * 0.16);
  g.stroke();
  // stud dome
  const rg = g.createRadialGradient(x - r * 0.25, y - r * 0.3, r * 0.05, x, y, r * 0.55);
  rg.addColorStop(0, '#ffffff');
  rg.addColorStop(0.6, '#c9c8c0');
  rg.addColorStop(1, '#8b8982');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(x, y, r * 0.52, 0, Math.PI * 2);
  g.fill();
}

/** Exterior deck: straight warm-orange boards running along canvas Y (world Z), tileable. 1024x1024. */
export function makeDeckTexture() {
  const S = 1024;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const rnd = mulberry32(11);
  const n = 8;
  const pw = S / n;
  const tones = ['#e89a54', '#e5954e', '#e99d58', '#e3934d', '#e79852', '#e5954f', '#e89b55', '#e4964f'];
  for (let i = 0; i < n; i++) {
    const x0 = i * pw;
    const base = tones[i];
    const gr = g.createLinearGradient(x0, 0, x0 + pw, 0);
    gr.addColorStop(0, base);
    gr.addColorStop(0.5, tones[(i + 1) % n]);
    gr.addColorStop(1, base);
    g.fillStyle = gr;
    g.fillRect(x0, 0, pw + 1, S);
    // straight-ish vertical grain
    for (let k = 0; k < 16; k++) {
      const gx = x0 + 10 + rnd() * (pw - 20);
      const dark = rnd() > 0.42;
      g.strokeStyle = dark ? `rgba(120,62,24,${0.035 + rnd() * 0.07})` : `rgba(255,222,176,${0.04 + rnd() * 0.07})`;
      g.lineWidth = 0.8 + rnd() * 2.0;
      const amp = 1.2 + rnd() * 2.2;
      const ph = rnd() * 6.28;
      g.beginPath();
      for (let y = 0; y <= S; y += 32) {
        const px = gx + Math.sin((y / S) * Math.PI * 2 * 2 + ph) * amp;
        if (y === 0) g.moveTo(px, y);
        else g.lineTo(px, y);
      }
      g.stroke();
    }
    // seam
    g.fillStyle = '#4f2610';
    g.fillRect(x0 - 3.5, 0, 7, S);
    g.fillStyle = 'rgba(255,215,160,0.32)';
    g.fillRect(x0 + 3.5, 0, 2.2, S);
    g.fillStyle = 'rgba(90,44,16,0.22)';
    g.fillRect(x0 - 12, 0, 8, S);
    // butt joint + nails
    const jy = (i * 397 + 130) % S;
    g.fillStyle = '#552a12';
    g.fillRect(x0, jy, pw, 5);
    g.fillStyle = 'rgba(255,220,170,0.25)';
    g.fillRect(x0, jy + 5, pw, 1.6);
    for (const dx of [13, pw - 13]) {
      for (const dy of [-11, 11]) {
        g.fillStyle = 'rgba(56,28,10,0.8)';
        g.beginPath();
        g.arc(x0 + dx, jy + dy, 2.8, 0, Math.PI * 2);
        g.fill();
        g.fillStyle = 'rgba(255,214,160,0.5)';
        g.beginPath();
        g.arc(x0 + dx - 0.8, jy + dy - 0.8, 1.0, 0, Math.PI * 2);
        g.fill();
      }
    }
  }
  const t = finish(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Interior floor: pale honey boards, tileable. 1024x1024. */
export function makeFloorTexture() {
  const S = 1024;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const rnd = mulberry32(19);
  const n = 6;
  const pw = S / n;
  const tones = ['#e9c98e', '#e4c085', '#eed29c', '#dfba7d', '#e8c68b', '#e2bd80'];
  for (let i = 0; i < n; i++) {
    const x0 = i * pw;
    g.fillStyle = tones[i];
    g.fillRect(x0, 0, pw + 1, S);
    for (let k = 0; k < 16; k++) {
      const gx = x0 + 10 + rnd() * (pw - 20);
      g.strokeStyle = rnd() > 0.5 ? `rgba(140,90,40,${0.05 + rnd() * 0.08})` : `rgba(255,244,214,${0.06 + rnd() * 0.1})`;
      g.lineWidth = 0.8 + rnd() * 1.8;
      const ph = rnd() * 6.28;
      g.beginPath();
      for (let y = 0; y <= S; y += 32) {
        const px = gx + Math.sin((y / S) * Math.PI * 4 + ph) * 1.6;
        if (y === 0) g.moveTo(px, y);
        else g.lineTo(px, y);
      }
      g.stroke();
    }
    g.fillStyle = '#9a6c3a';
    g.fillRect(x0 - 3, 0, 6, S);
    g.fillStyle = 'rgba(255,244,214,0.35)';
    g.fillRect(x0 + 3, 0, 2, S);
    const jy = (i * 331 + 77) % S;
    g.fillStyle = '#9a6c3a';
    g.fillRect(x0, jy, pw, 4);
  }
  const t = finish(c);
  t.wrapS = THREE.RepeatWrapping;
  t.wrapT = THREE.RepeatWrapping;
  return t;
}

/** Warm cabin interior seen through the exterior porthole. 256x256. */
export function makeCabinViewTexture() {
  const S = 256;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const rg = g.createRadialGradient(118, 96, 8, 128, 128, 132);
  rg.addColorStop(0, '#ffe7a6');
  rg.addColorStop(0.35, '#f6b859');
  rg.addColorStop(0.7, '#d68534');
  rg.addColorStop(0.92, '#9a5524');
  rg.addColorStop(1, '#5a3218');
  g.fillStyle = rg;
  g.fillRect(0, 0, S, S);
  // curved rib
  g.strokeStyle = 'rgba(120,62,22,0.75)';
  g.lineWidth = 12;
  g.beginPath();
  g.arc(128, 250, 150, Math.PI * 1.08, Math.PI * 1.92);
  g.stroke();
  g.strokeStyle = 'rgba(255,226,170,0.4)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(128, 250, 140, Math.PI * 1.12, Math.PI * 1.88);
  g.stroke();
  // shelf with jars
  g.fillStyle = '#8a4a20';
  g.fillRect(38, 156, 180, 9);
  g.fillStyle = '#3f7f86';
  g.fillRect(62, 124, 22, 32);
  g.fillRect(96, 132, 18, 24);
  g.fillStyle = '#c9493b';
  g.fillRect(130, 120, 20, 36);
  g.fillStyle = '#e8b23c';
  g.fillRect(166, 130, 24, 26);
  // lamp
  g.fillStyle = '#fff6d8';
  g.beginPath();
  g.arc(184, 74, 16, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = 'rgba(255,240,200,0.5)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(184, 74, 24, 0, Math.PI * 2);
  g.stroke();
  // little round window showing sea
  g.fillStyle = '#6fc3e8';
  g.beginPath();
  g.arc(78, 78, 20, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#3c5b9e';
  g.lineWidth = 7;
  g.beginPath();
  g.arc(78, 78, 20, 0, Math.PI * 2);
  g.stroke();
  // glass reflection
  g.strokeStyle = 'rgba(255,255,255,0.55)';
  g.lineWidth = 12;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(128, 128, 92, Math.PI * 1.06, Math.PI * 1.34);
  g.stroke();
  return finish(c);
}

/** Exterior front face of the round habitat: fully baked paint, bolts, labels, sign. 1024x1024 = disc radius 2.2 units. */
export function makeHatchFaceTexture() {
  const S = 1024;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const C = 512;
  const P = 512 / 2.2; // px per world unit

  // ---- outer cream rim ----
  g.fillStyle = '#efdfb4';
  g.fillRect(0, 0, S, S);
  let rg = g.createRadialGradient(430, 390, 60, C, C, 520);
  rg.addColorStop(0, '#fff6d8');
  rg.addColorStop(0.45, '#f4e5bd');
  rg.addColorStop(0.8, '#e7d2a1');
  rg.addColorStop(1, '#c6ab78');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(C, C, 512, 0, Math.PI * 2);
  g.fill();

  // outer rim paint chips / shading blobs
  const rnd = mulberry32(91);
  for (let i = 0; i < 90; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 392 + rnd() * 104;
    const x = C + Math.cos(a) * r;
    const y = C + Math.sin(a) * r;
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,248,224,0.22)' : 'rgba(150,116,58,0.10)';
    g.beginPath();
    g.ellipse(x, y, 4 + rnd() * 16, 2 + rnd() * 5, rnd() * 3, 0, Math.PI * 2);
    g.fill();
  }

  // groove between rim and blue ring
  g.strokeStyle = '#7b6136';
  g.lineWidth = 7;
  g.beginPath();
  g.arc(C, C, 378, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(255,246,215,0.55)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(C, C, 370, Math.PI * 1.05, Math.PI * 1.85);
  g.stroke();

  // rim bolts (30) : baked shadow + nut, 3D bolts sit on the exact same spots
  for (let i = 0; i < 30; i++) {
    const a = (i / 30) * Math.PI * 2 + 0.05;
    bolt(g, C + Math.cos(a) * 446, C + Math.sin(a) * 446, 17);
  }

  // ---- blue steel ring ----
  rg = g.createRadialGradient(420, 380, 80, C, C, 378);
  rg.addColorStop(0, '#6b93e0');
  rg.addColorStop(0.5, '#4a72c4');
  rg.addColorStop(1, '#2f4f95');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(C, C, 376, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#1d2e58';
  g.lineWidth = 8;
  g.beginPath();
  g.arc(C, C, 374, 0, Math.PI * 2);
  g.stroke();
  // small ring bolts (16)
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.2;
    const x = C + Math.cos(a) * 348;
    const y = C + Math.sin(a) * 348;
    bolt(g, x, y, 9);
  }
  // ring highlight arc
  g.strokeStyle = 'rgba(190,214,255,0.5)';
  g.lineWidth = 6;
  g.beginPath();
  g.arc(C, C, 364, Math.PI * 1.08, Math.PI * 1.62);
  g.stroke();

  // ---- door panel ----
  rg = g.createRadialGradient(450, 420, 30, C, C, 330);
  rg.addColorStop(0, '#fff7dd');
  rg.addColorStop(0.6, '#f5e8c4');
  rg.addColorStop(1, '#e2cd9e');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(C, C, 326, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#1f2f57';
  g.lineWidth = 9;
  g.beginPath();
  g.arc(C, C, 327, 0, Math.PI * 2);
  g.stroke();
  // inner bevel ring
  g.strokeStyle = 'rgba(160,124,66,0.55)';
  g.lineWidth = 4;
  g.beginPath();
  g.arc(C, C, 310, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(255,252,238,0.7)';
  g.lineWidth = 3;
  g.beginPath();
  g.arc(C, C, 303, Math.PI * 0.05, Math.PI * 0.95);
  g.stroke();

  // door panel soft lower-right shade
  const sh = g.createLinearGradient(300, 300, 820, 840);
  sh.addColorStop(0, 'rgba(120,86,36,0)');
  sh.addColorStop(1, 'rgba(120,86,36,0.22)');
  g.fillStyle = sh;
  g.beginPath();
  g.arc(C, C, 324, 0, Math.PI * 2);
  g.fill();

  // door edge rivets
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2 + 0.26;
    bolt(g, C + Math.cos(a) * 288, C + Math.sin(a) * 288, 6.5);
  }

  // ---- porthole backing (the real glass + ring is 3D at (-0.18, 0.78)) ----
  const px = C - 0.18 * P;
  const py = C - 0.78 * P;
  g.fillStyle = '#2a211c';
  g.beginPath();
  g.arc(px, py, 0.36 * P + 10, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#2c3f72';
  g.lineWidth = 12;
  g.beginPath();
  g.arc(px, py, 0.36 * P + 8, 0, Math.PI * 2);
  g.stroke();

  // ---- green label 2/1 ----
  g.save();
  g.translate(C - 1.02 * P + 52, C - 0.52 * P);
  roundRect(g, 0, 0, 76, 54, 7);
  g.fillStyle = '#8dbb69';
  g.fill();
  g.strokeStyle = '#33502e';
  g.lineWidth = 6;
  g.stroke();
  g.fillStyle = '#f8f6ea';
  g.font = '900 34px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('2/1', 38, 29);
  g.restore();

  // ---- stencil text DDC 1 ----
  g.save();
  g.translate(C + 0.78 * P, C + 0.10 * P);
  g.rotate(-0.02);
  g.fillStyle = 'rgba(92,74,46,0.82)';
  g.font = '800 44px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('DDC 1', 0, 0);
  g.font = '700 17px Arial';
  g.fillText('HABITAT', 0, 34);
  g.restore();

  // small painted arrow + stencil marks left bottom
  g.strokeStyle = 'rgba(92,74,46,0.55)';
  g.lineWidth = 5;
  g.beginPath();
  g.moveTo(C - 0.95 * P, C + 0.42 * P);
  g.lineTo(C - 0.66 * P, C + 0.42 * P);
  g.lineTo(C - 0.72 * P, C + 0.37 * P);
  g.moveTo(C - 0.66 * P, C + 0.42 * P);
  g.lineTo(C - 0.72 * P, C + 0.47 * P);
  g.stroke();

  // ---- DANGER plate under the wheel ----
  g.save();
  g.translate(C - 0.3 * P, C + 0.95 * P);
  roundRect(g, -108, -66, 216, 132, 8);
  const pg = g.createLinearGradient(0, -66, 0, 66);
  pg.addColorStop(0, '#fbf7ea');
  pg.addColorStop(1, '#e4dcc6');
  g.fillStyle = pg;
  g.fill();
  g.strokeStyle = '#2b2622';
  g.lineWidth = 9;
  g.stroke();
  // red oval
  g.fillStyle = '#c8241e';
  g.beginPath();
  g.ellipse(0, -27, 86, 27, 0, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#2b2622';
  g.lineWidth = 5;
  g.stroke();
  g.fillStyle = '#ffffff';
  g.font = '900 36px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('DANGER', 0, -25);
  g.fillStyle = '#252120';
  g.font = '900 22px Arial';
  g.fillText('UNDER PRESSURE', 0, 21);
  g.font = '700 16px Arial';
  g.fillText('VENT BEFORE OPENING', 0, 46);
  g.restore();

  // tiny stencils on rim
  g.fillStyle = 'rgba(96,76,44,0.55)';
  g.font = '700 18px Arial';
  g.textAlign = 'center';
  g.save();
  g.translate(C + 0.15 * P, C - 1.86 * P);
  g.rotate(0.08);
  g.fillText('H-07', 0, 0);
  g.restore();

  return finish(c);
}

/** Pressure-gauge dial WITHOUT a baked needle (the needle is a real 3D mesh that swings). 512x512. */
export function makeGaugeDialTexture() {
  const S = 512;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const cx = S / 2;
  const cy = S / 2;
  const r = S * 0.48;
  const rg = g.createRadialGradient(cx - 46, cy - 62, 20, cx, cy, r);
  rg.addColorStop(0, '#fffdf4');
  rg.addColorStop(0.72, '#f3eddc');
  rg.addColorStop(1, '#d2c9b2');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(cx, cy, r, 0, Math.PI * 2);
  g.fill();
  const start = Math.PI * 0.75;
  const sweep = Math.PI * 1.5;
  // coloured danger arc at the high end
  g.strokeStyle = '#c8241e';
  g.lineWidth = 16;
  g.beginPath();
  g.arc(cx, cy, r * 0.86, start + sweep * 0.72, start + sweep);
  g.stroke();
  g.strokeStyle = '#2a2520';
  g.fillStyle = '#2a2520';
  for (let i = 0; i <= 40; i++) {
    const a = start + (sweep * i) / 40;
    const major = i % 5 === 0;
    const r0 = r * (major ? 0.72 : 0.82);
    const r1 = r * 0.93;
    g.lineWidth = major ? 9 : 4;
    g.beginPath();
    g.moveTo(cx + Math.cos(a) * r0, cy + Math.sin(a) * r0);
    g.lineTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1);
    g.stroke();
  }
  g.font = '700 30px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('PSI', cx, cy + r * 0.36);
  g.font = '700 38px Arial';
  g.fillText('0', cx - r * 0.62, cy + r * 0.46);
  g.fillText('5', cx + r * 0.62, cy + r * 0.46);
  g.fillStyle = '#1d1a17';
  g.beginPath();
  g.arc(cx, cy, r * 0.09, 0, Math.PI * 2);
  g.fill();
  // glass shine arc
  g.strokeStyle = 'rgba(255,255,255,0.8)';
  g.lineWidth = 16;
  g.lineCap = 'round';
  g.beginPath();
  g.arc(cx, cy, r * 0.84, Math.PI * 1.06, Math.PI * 1.36);
  g.stroke();
  return finish(c);
}

/** Interior face of the hatch door (what the crew sees from inside). 1024x1024 = disc radius 1.02 units. */
export function makeInsideDoorTexture() {
  const S = 1024;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const C = 512;
  const P = 502; // px per unit (door radius 1.02)
  g.fillStyle = '#e9d6ab';
  g.fillRect(0, 0, S, S);

  // blue ring
  let rg = g.createRadialGradient(400, 370, 100, C, C, 512);
  rg.addColorStop(0, '#7098e4');
  rg.addColorStop(0.5, '#4a73c6');
  rg.addColorStop(1, '#2e4e96');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(C, C, 512, 0, Math.PI * 2);
  g.fill();
  // bolts on the blue ring (20)
  for (let i = 0; i < 20; i++) {
    const a = (i / 20) * Math.PI * 2 + 0.1;
    bolt(g, C + Math.cos(a) * 470, C + Math.sin(a) * 470, 17);
  }
  g.strokeStyle = '#1c2c55';
  g.lineWidth = 9;
  g.beginPath();
  g.arc(C, C, 438, 0, Math.PI * 2);
  g.stroke();

  // cream door panel
  rg = g.createRadialGradient(430, 400, 40, C, C, 438);
  rg.addColorStop(0, '#fff8e2');
  rg.addColorStop(0.62, '#f4e7c5');
  rg.addColorStop(1, '#dfc99b');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(C, C, 434, 0, Math.PI * 2);
  g.fill();
  // hazard chevrons along the bottom arc
  g.save();
  g.beginPath();
  g.arc(C, C, 432, 0, Math.PI * 2);
  g.arc(C, C, 404, 0, Math.PI * 2, true);
  g.clip();
  g.fillStyle = '#e7b23a';
  g.fillRect(0, 0, S, S);
  g.fillStyle = '#2c2723';
  for (let k = -14; k < 14; k++) {
    g.save();
    g.translate(C, C);
    g.rotate((k * Math.PI) / 18);
    g.fillRect(-14, 400, 15, 40);
    g.restore();
  }
  g.restore();
  g.strokeStyle = 'rgba(150,116,62,0.6)';
  g.lineWidth = 5;
  g.beginPath();
  g.arc(C, C, 402, 0, Math.PI * 2);
  g.stroke();

  // rivets
  for (let i = 0; i < 14; i++) {
    const a = (i / 14) * Math.PI * 2 + 0.2;
    bolt(g, C + Math.cos(a) * 372, C + Math.sin(a) * 372, 8);
  }

  // porthole backing: window is at door-local (0, +0.2) radius 0.25
  const wy = C - 0.2 * P;
  g.fillStyle = '#2c241d';
  g.beginPath();
  g.arc(C, wy, 0.25 * P + 16, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#2c3f72';
  g.lineWidth = 9;
  g.beginPath();
  g.arc(C, wy, 0.25 * P + 14, 0, Math.PI * 2);
  g.stroke();

  // label plate, upper-left (clear of the wheel)
  g.save();
  g.translate(C - 0.6 * P, C + 0.33 * P);
  g.rotate(-0.22);
  roundRect(g, -76, -31, 152, 62, 8);
  g.fillStyle = '#314f92';
  g.fill();
  g.strokeStyle = '#1b2b52';
  g.lineWidth = 6;
  g.stroke();
  g.fillStyle = '#f6f2e4';
  g.font = '900 24px Arial';
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText('KEEP CLOSED', 0, -9);
  g.fillStyle = '#ffd35a';
  g.font = '800 14px Arial';
  g.fillText('30 DAY LOCKDOWN', 0, 15);
  g.restore();

  // small text upper-right
  g.save();
  g.translate(C + 0.6 * P, C + 0.33 * P);
  g.rotate(0.22);
  g.fillStyle = 'rgba(92,74,46,0.8)';
  g.font = '800 30px Arial';
  g.textAlign = 'center';
  g.fillText('DDC 1', 0, 0);
  g.font = '700 14px Arial';
  g.fillText('INSIDE LATCH', 0, 24);
  g.restore();

  // lower-right shade
  const sh = g.createLinearGradient(280, 280, 860, 860);
  sh.addColorStop(0, 'rgba(100,70,26,0)');
  sh.addColorStop(1, 'rgba(100,70,26,0.25)');
  g.fillStyle = sh;
  g.beginPath();
  g.arc(C, C, 434, 0, Math.PI * 2);
  g.fill();

  return finish(c);
}

/** Blue steel ring around the hatch opening in the interior far wall. 512x512. */
export function makeHoleRingTexture() {
  const S = 512;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const C = 256;
  g.clearRect(0, 0, S, S);
  const rg = g.createRadialGradient(190, 180, 60, C, C, 256);
  rg.addColorStop(0, '#7a9fe6');
  rg.addColorStop(0.5, '#4d75c6');
  rg.addColorStop(1, '#2c4b92');
  g.fillStyle = rg;
  g.beginPath();
  g.arc(C, C, 256, 0, Math.PI * 2);
  g.arc(C, C, 192, 0, Math.PI * 2, true);
  g.fill();
  g.strokeStyle = '#1b2b53';
  g.lineWidth = 7;
  g.beginPath();
  g.arc(C, C, 253, 0, Math.PI * 2);
  g.stroke();
  g.beginPath();
  g.arc(C, C, 196, 0, Math.PI * 2);
  g.stroke();
  for (let i = 0; i < 16; i++) {
    const a = (i / 16) * Math.PI * 2 + 0.1;
    bolt(g, C + Math.cos(a) * 225, C + Math.sin(a) * 225, 11);
  }
  return finish(c);
}

/** Bright ocean + sky view used by portholes and the open hatch. 512x512. */
export function makeOceanViewTexture() {
  const S = 512;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const grad = g.createLinearGradient(0, 0, 0, S);
  grad.addColorStop(0, '#1c6fd4');
  grad.addColorStop(0.28, '#3f93e8');
  grad.addColorStop(0.46, '#9fd3f6');
  grad.addColorStop(0.52, '#e6f5fd');
  grad.addColorStop(0.525, '#65c4e6');
  grad.addColorStop(0.7, '#2a9dd2');
  grad.addColorStop(1, '#0f6fa4');
  g.fillStyle = grad;
  g.fillRect(0, 0, S, S);
  // clouds
  const rnd = mulberry32(55);
  for (let k = 0; k < 4; k++) {
    const cx = 70 + rnd() * 380;
    const cy = 150 + rnd() * 80;
    for (let i = 0; i < 8; i++) {
      const x = cx + (rnd() - 0.5) * 130;
      const y = cy + (rnd() - 0.5) * 22;
      const r = 18 + rnd() * 24;
      const rg = g.createRadialGradient(x, y, 2, x, y, r);
      rg.addColorStop(0, 'rgba(255,255,255,0.95)');
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(x, y, r, 0, Math.PI * 2);
      g.fill();
    }
  }
  // wave streaks
  for (let i = 0; i < 60; i++) {
    const y = 272 + Math.pow(rnd(), 1.5) * 230;
    const x = rnd() * S;
    const w = 14 + rnd() * 60;
    g.strokeStyle = `rgba(255,255,255,${0.2 + rnd() * 0.45})`;
    g.lineWidth = 1.5 + rnd() * 2.5;
    g.beginPath();
    g.moveTo(x - w / 2, y);
    g.lineTo(x + w / 2, y);
    g.stroke();
  }
  return finish(c);
}

/** Big backdrop behind the exterior set: deep blue sky, horizon clouds, turquoise sea. Horizon at v = 0.70 from top. */
export function makeBackdropTexture() {
  const W = 1024;
  const H = 1024;
  const c = canvas(W, H);
  const g = c.getContext('2d')!;
  const hor = H * 0.7;
  const grad = g.createLinearGradient(0, 0, 0, H);
  grad.addColorStop(0.0, '#0d4cb4');
  grad.addColorStop(0.24, '#1561cc');
  grad.addColorStop(0.44, '#2f84e2');
  grad.addColorStop(0.58, '#66acee');
  grad.addColorStop(0.665, '#b5ddf8');
  grad.addColorStop(0.698, '#e3f4fd');
  grad.addColorStop(0.7, '#eef8fd');
  grad.addColorStop(0.706, '#3aa5d8');
  grad.addColorStop(0.8, '#1c86bf');
  grad.addColorStop(1.0, '#0c5f95');
  g.fillStyle = grad;
  g.fillRect(0, 0, W, H);

  const rnd = mulberry32(77);
  const cloud = (cx: number, cy: number, s: number, alpha: number) => {
    for (let i = 0; i < 16; i++) {
      const px = cx + (rnd() - 0.5) * 190 * s;
      const py = cy + (rnd() - 0.5) * 36 * s;
      const r = (22 + rnd() * 36) * s;
      const rg = g.createRadialGradient(px, py - r * 0.25, 2, px, py, r);
      rg.addColorStop(0, `rgba(255,255,255,${alpha})`);
      rg.addColorStop(0.55, `rgba(246,251,255,${alpha * 0.72})`);
      rg.addColorStop(1, 'rgba(255,255,255,0)');
      g.fillStyle = rg;
      g.beginPath();
      g.arc(px, py, r, 0, Math.PI * 2);
      g.fill();
    }
  };
  // horizon cloud bank right + low left, like the reference opening frame
  cloud(870, hor - 30, 2.1, 1.0);
  cloud(650, hor - 12, 1.2, 0.7);
  cloud(1000, hor - 58, 1.6, 0.95);
  cloud(95, hor - 40, 1.5, 0.85);
  cloud(20, hor - 14, 1.0, 0.7);
  cloud(470, hor - 110, 1.0, 0.22);
  cloud(250, hor - 200, 0.9, 0.14);

  // high wispy streaks
  g.lineCap = 'round';
  for (let i = 0; i < 7; i++) {
    const y = 120 + i * 52;
    g.strokeStyle = `rgba(255,255,255,${0.05 + rnd() * 0.09})`;
    g.lineWidth = 8 + rnd() * 12;
    g.beginPath();
    g.moveTo(40 + i * 50, y);
    g.quadraticCurveTo(460, y - 34, 980 - i * 70, y + 8);
    g.stroke();
  }

  // sea sparkle near horizon
  for (let i = 0; i < 130; i++) {
    const y = hor + 6 + Math.pow(rnd(), 1.8) * (H - hor - 10);
    const x = rnd() * W;
    const w = 16 + rnd() * 120;
    g.strokeStyle = rnd() > 0.3 ? `rgba(255,255,255,${0.12 + rnd() * 0.34})` : `rgba(8,70,110,${0.1 + rnd() * 0.2})`;
    g.lineWidth = 1 + rnd() * 2.2;
    g.beginPath();
    g.moveTo(x - w / 2, y);
    g.lineTo(x + w / 2, y);
    g.stroke();
  }
  // thin white foam line at the horizon
  g.strokeStyle = 'rgba(255,255,255,0.6)';
  g.lineWidth = 2.5;
  g.beginPath();
  g.moveTo(0, hor + 3);
  g.lineTo(W, hor + 3);
  g.stroke();
  return finish(c);
}

/** Impact ring / dust burst for the hatch slam. 512x512, transparent background. */
export function makeImpactTexture() {
  const S = 512;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const C = 256;
  // bright ring
  g.strokeStyle = 'rgba(255,246,220,0.95)';
  g.lineWidth = 26;
  g.beginPath();
  g.arc(C, C, 190, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = 'rgba(255,214,150,0.6)';
  g.lineWidth = 46;
  g.beginPath();
  g.arc(C, C, 176, 0, Math.PI * 2);
  g.stroke();
  // radial dust puffs
  const rnd = mulberry32(13);
  for (let i = 0; i < 46; i++) {
    const a = rnd() * Math.PI * 2;
    const r = 200 + rnd() * 44;
    const x = C + Math.cos(a) * r;
    const y = C + Math.sin(a) * r;
    const rr = 8 + rnd() * 22;
    const rg = g.createRadialGradient(x, y, 1, x, y, rr);
    rg.addColorStop(0, `rgba(255,236,200,${0.5 + rnd() * 0.4})`);
    rg.addColorStop(1, 'rgba(255,220,170,0)');
    g.fillStyle = rg;
    g.beginPath();
    g.arc(x, y, rr, 0, Math.PI * 2);
    g.fill();
  }
  return finish(c);
}

/** Interior curved wall: warm gold painted panels with ribs and rivets. u around the tube, v along it. 2048x1024. */
export function makeTubeWallTexture() {
  const W = 2048;
  const H = 1024;
  const c = canvas(W, H);
  const g = c.getContext('2d')!;
  const base = g.createLinearGradient(0, 0, W, 0);
  base.addColorStop(0, '#d99a45');
  base.addColorStop(0.25, '#efbf6c');
  base.addColorStop(0.5, '#f6d18a');
  base.addColorStop(0.75, '#efbf6c');
  base.addColorStop(1, '#d99a45');
  g.fillStyle = base;
  g.fillRect(0, 0, W, H);

  const rnd = mulberry32(101);
  // long horizontal panel variation
  for (let i = 0; i < 60; i++) {
    const y = rnd() * H;
    const h = 30 + rnd() * 70;
    const x = rnd() * W;
    const w = 200 + rnd() * 500;
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,236,190,0.10)' : 'rgba(150,90,26,0.08)';
    g.fillRect(x, y, w, h);
    g.fillRect(x - W, y, w, h);
  }
  // ribs (rings around the tube = horizontal lines across the canvas)
  for (let i = 0; i <= 8; i++) {
    const y = (i / 8) * H;
    g.fillStyle = 'rgba(110,64,20,0.55)';
    g.fillRect(0, y - 16, W, 32);
    g.fillStyle = '#c1853a';
    g.fillRect(0, y - 12, W, 24);
    g.fillStyle = 'rgba(255,222,160,0.65)';
    g.fillRect(0, y - 10, W, 5);
    g.fillStyle = 'rgba(84,48,14,0.55)';
    g.fillRect(0, y + 10, W, 4);
  }
  // rivets along each rib
  for (let i = 0; i <= 8; i++) {
    const y = (i / 8) * H;
    for (let x = 24; x < W; x += 48) {
      g.fillStyle = 'rgba(92,56,18,0.55)';
      g.beginPath();
      g.arc(x + 2, y + 2, 5, 0, Math.PI * 2);
      g.fill();
      g.fillStyle = 'rgba(255,230,180,0.85)';
      g.beginPath();
      g.arc(x, y, 4, 0, Math.PI * 2);
      g.fill();
    }
  }
  // lengthwise seams + rivet rows
  for (let x = 0; x < W; x += 256) {
    g.fillStyle = 'rgba(120,72,24,0.3)';
    g.fillRect(x - 2, 0, 4, H);
  }
  // paint chips
  for (let i = 0; i < 420; i++) {
    const x = rnd() * W;
    const y = rnd() * H;
    g.fillStyle = rnd() > 0.45 ? 'rgba(255,238,196,0.07)' : 'rgba(110,62,18,0.07)';
    g.fillRect(x, y, 20 + rnd() * 60, 2 + rnd() * 4);
  }
  // oval vents / wall decals
  for (let k = 0; k < 4; k++) {
    const x = 256 + k * 512 + 120;
    const y = 512;
    g.save();
    g.translate(x, y);
    g.fillStyle = 'rgba(84,50,16,0.5)';
    roundRect(g, -62, -34, 124, 68, 30);
    g.fill();
    g.fillStyle = '#d9a04c';
    roundRect(g, -56, -28, 112, 56, 25);
    g.fill();
    g.fillStyle = 'rgba(70,40,12,0.75)';
    for (let j = 0; j < 5; j++) g.fillRect(-42, -18 + j * 9, 84, 4);
    g.restore();
  }
  return finish(c);
}

/** Floor rug for the interior. 512x512. */
export function makeRugTexture() {
  const S = 512;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  const C = 256;
  g.fillStyle = '#2f8f95';
  g.beginPath();
  g.arc(C, C, 250, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#f3d9a2';
  g.lineWidth = 14;
  g.beginPath();
  g.arc(C, C, 226, 0, Math.PI * 2);
  g.stroke();
  g.strokeStyle = '#d8573f';
  g.lineWidth = 26;
  g.beginPath();
  g.arc(C, C, 180, 0, Math.PI * 2);
  g.stroke();
  g.fillStyle = '#f3d9a2';
  for (let i = 0; i < 12; i++) {
    const a = (i / 12) * Math.PI * 2;
    g.beginPath();
    g.arc(C + Math.cos(a) * 108, C + Math.sin(a) * 108, 16, 0, Math.PI * 2);
    g.fill();
  }
  g.fillStyle = '#d8573f';
  g.beginPath();
  g.arc(C, C, 56, 0, Math.PI * 2);
  g.fill();
  g.strokeStyle = '#f3d9a2';
  g.lineWidth = 8;
  g.beginPath();
  g.arc(C, C, 38, 0, Math.PI * 2);
  g.stroke();
  return finish(c);
}

/** small single-colour noise/grain card for textured props (kept tiny). */
export function makeMetalTexture() {
  const S = 256;
  const c = canvas(S, S);
  const g = c.getContext('2d')!;
  g.fillStyle = '#9aa1a9';
  g.fillRect(0, 0, S, S);
  const rnd = mulberry32(31);
  for (let i = 0; i < 900; i++) {
    g.fillStyle = rnd() > 0.5 ? 'rgba(255,255,255,0.05)' : 'rgba(30,35,45,0.06)';
    g.fillRect(rnd() * S, rnd() * S, 8 + rnd() * 40, 1.5);
  }
  return finish(c);
}
