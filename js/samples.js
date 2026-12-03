// Procedural Photographic Sample Canvases (Landscape, Neon Street, Golden Window, Shadow Geometry)
// Zero external image assets needed; works completely offline for immediate testing.

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawLandscapeSunset() {
  const w = 1200;
  const h = 900;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Soft slightly cool hazy sky (so auto-color & Kodak Gold / Fuji Chrome both show clear difference)
  const sky = ctx.createLinearGradient(0, 0, 0, h * 0.62);
  sky.addColorStop(0, '#5a7899');
  sky.addColorStop(0.55, '#a8b7c4');
  sky.addColorStop(0.88, '#e3c09d');
  sky.addColorStop(1, '#efb17c');
  ctx.fillStyle = sky;
  ctx.fillRect(0, 0, w, h * 0.62);

  // Glowing low sun
  const sun = ctx.createRadialGradient(w * 0.68, h * 0.48, 12, w * 0.68, h * 0.48, 220);
  sun.addColorStop(0, 'rgba(255, 248, 226, 0.98)');
  sun.addColorStop(0.28, 'rgba(255, 212, 148, 0.72)');
  sun.addColorStop(1, 'rgba(255, 190, 120, 0)');
  ctx.fillStyle = sun;
  ctx.fillRect(0, 0, w, h * 0.7);

  // Distant mountain ridges
  ctx.fillStyle = '#536475';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.56);
  ctx.quadraticCurveTo(w * 0.22, h * 0.40, w * 0.45, h * 0.52);
  ctx.quadraticCurveTo(w * 0.72, h * 0.60, w, h * 0.48);
  ctx.lineTo(w, h * 0.66);
  ctx.lineTo(0, h * 0.66);
  ctx.closePath();
  ctx.fill();

  ctx.fillStyle = '#33404c';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.62);
  ctx.quadraticCurveTo(w * 0.18, h * 0.50, w * 0.36, h * 0.60);
  ctx.quadraticCurveTo(w * 0.54, h * 0.65, w * 0.74, h * 0.56);
  ctx.lineTo(w, h * 0.62);
  ctx.lineTo(w, h * 0.66);
  ctx.lineTo(0, h * 0.66);
  ctx.closePath();
  ctx.fill();

  // Ocean reflection
  const sea = ctx.createLinearGradient(0, h * 0.60, 0, h);
  sea.addColorStop(0, '#72808e');
  sea.addColorStop(0.45, '#3b4f61');
  sea.addColorStop(1, '#1d2b36');
  ctx.fillStyle = sea;
  ctx.fillRect(0, h * 0.60, w, h * 0.40);

  // Sun shimmer on water
  for (let i = 0; i < 42; i++) {
    const y = h * 0.61 + i * 8.5;
    const spread = 16 + i * 3.8;
    ctx.fillStyle = `rgba(255, 224, 175, ${Math.max(0.05, 0.52 - i * 0.011)})`;
    ctx.fillRect(w * 0.68 - spread / 2 + Math.sin(i * 2.1) * 14, y, spread, 3.5);
  }

  // Dark silhouette headland + pine trees on left
  ctx.fillStyle = '#182026';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.68);
  ctx.quadraticCurveTo(w * 0.24, h * 0.72, w * 0.35, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  return {
    canvas: c,
    exif: {
      hasExif: true,
      camera: 'FUJIFILM X100VI',
      focalLength: '35mm',
      fNumber: 'f/4.0',
      exposureTime: '1/1000s',
      iso: 'ISO 160',
      displayDate: '2026.11.24',
      stampDate: "'26 11 24",
      summaryLine: '35mm  f/4.0  1/1000s  ISO 160',
    },
  };
}

function drawNeonStreetNight() {
  const w = 960;
  const h = 1200;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Deep twilight street sky
  const bg = ctx.createLinearGradient(0, 0, 0, h);
  bg.addColorStop(0, '#0d1522');
  bg.addColorStop(0.55, '#172330');
  bg.addColorStop(1, '#0b1017');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Alley buildings
  ctx.fillStyle = '#111822';
  ctx.fillRect(0, 0, w * 0.30, h * 0.72);
  ctx.fillRect(w * 0.70, 0, w * 0.30, h * 0.72);

  // Bright warm & cyan neon signs (high luminance to showcase CineStill 800T halation!)
  const signs = [
    { x: w * 0.08, y: h * 0.16, sw: w * 0.17, sh: h * 0.22, col: '#ff4f3a', glow: 'rgba(255,79,58,0.45)' },
    { x: w * 0.74, y: h * 0.12, sw: w * 0.18, sh: h * 0.28, col: '#3df0e2', glow: 'rgba(61,240,226,0.38)' },
    { x: w * 0.12, y: h * 0.44, sw: w * 0.14, sh: h * 0.12, col: '#ffcf66', glow: 'rgba(255,207,102,0.42)' },
    { x: w * 0.73, y: h * 0.46, sw: w * 0.16, sh: h * 0.14, col: '#ff6e9c', glow: 'rgba(255,110,156,0.35)' },
  ];

  for (const s of signs) {
    ctx.save();
    ctx.shadowColor = s.glow;
    ctx.shadowBlur = 55;
    ctx.fillStyle = s.col;
    ctx.fillRect(s.x, s.y, s.sw, s.sh);
    ctx.fillStyle = '#fff9f2';
    ctx.fillRect(s.x + 12, s.y + 12, s.sw - 24, s.sh - 24);
    ctx.fillStyle = s.col;
    ctx.fillRect(s.x + 22, s.y + 24, s.sw - 44, s.sh * 0.18);
    ctx.fillRect(s.x + 22, s.y + s.sh * 0.54, s.sw - 44, s.sh * 0.18);
    ctx.restore();
  }

  // Glowing streetlamp core
  const lamp = ctx.createRadialGradient(w * 0.5, h * 0.34, 8, w * 0.5, h * 0.34, 150);
  lamp.addColorStop(0, '#ffffff');
  lamp.addColorStop(0.2, 'rgba(255, 240, 210, 0.85)');
  lamp.addColorStop(1, 'rgba(255, 200, 140, 0)');
  ctx.fillStyle = lamp;
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.34, 150, 0, Math.PI * 2);
  ctx.fill();

  // Wet rain asphalt reflections
  const road = ctx.createLinearGradient(0, h * 0.64, 0, h);
  road.addColorStop(0, '#18212b');
  road.addColorStop(1, '#0c1016');
  ctx.fillStyle = road;
  ctx.fillRect(0, h * 0.64, w, h * 0.36);

  const reflections = [
    { x: w * 0.22, col: 'rgba(255, 86, 62, 0.42)' },
    { x: w * 0.50, col: 'rgba(255, 232, 184, 0.35)' },
    { x: w * 0.78, col: 'rgba(66, 238, 224, 0.38)' },
  ];
  for (const r of reflections) {
    for (let i = 0; i < 24; i++) {
      const y = h * 0.66 + i * 16;
      ctx.fillStyle = r.col;
      ctx.fillRect(r.x - 42 + Math.sin(i * 1.7) * 18, y, 84 + i * 2, 6);
    }
  }

  // Pedestrian silhouette with umbrella
  ctx.fillStyle = '#090c10';
  ctx.beginPath();
  ctx.arc(w * 0.5, h * 0.63, 46, Math.PI, 0);
  ctx.fill();
  ctx.fillRect(w * 0.486, h * 0.63, 28, 125);

  return {
    canvas: c,
    exif: {
      hasExif: true,
      camera: 'iPhone 16 Pro',
      focalLength: '24mm',
      fNumber: 'f/1.8',
      exposureTime: '1/60s',
      iso: 'ISO 800',
      displayDate: '2026.11.29',
      stampDate: "'26 11 29",
      summaryLine: '24mm  f/1.8  1/60s  ISO 800',
    },
  };
}

function drawCafePortraitLight() {
  const w = 960;
  const h = 1200;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Warm afternoon cafe interior wall
  const wall = ctx.createLinearGradient(0, 0, w, h);
  wall.addColorStop(0, '#c8b6a2');
  wall.addColorStop(0.55, '#9d8875');
  wall.addColorStop(1, '#58483c');
  ctx.fillStyle = wall;
  ctx.fillRect(0, 0, w, h);

  // Diagonal window sunlight beam
  ctx.save();
  ctx.fillStyle = 'rgba(255, 240, 214, 0.45)';
  ctx.beginPath();
  ctx.moveTo(w * 0.14, 0);
  ctx.lineTo(w * 0.86, 0);
  ctx.lineTo(w * 0.62, h * 0.78);
  ctx.lineTo(0, h * 0.56);
  ctx.closePath();
  ctx.fill();
  ctx.restore();

  // Warm wooden table foreground
  const table = ctx.createLinearGradient(0, h * 0.68, 0, h);
  table.addColorStop(0, '#7d563c');
  table.addColorStop(1, '#3f281a');
  ctx.fillStyle = table;
  ctx.fillRect(0, h * 0.68, w, h * 0.32);

  // Soft portrait-tone ceramic vase + green eucalyptus leaves + coffee cup
  ctx.fillStyle = '#e5c6ab';
  ctx.beginPath();
  ctx.ellipse(w * 0.46, h * 0.54, 108, 138, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#d3a889';
  ctx.beginPath();
  ctx.ellipse(w * 0.49, h * 0.56, 78, 105, 0.1, 0, Math.PI * 2);
  ctx.fill();

  // Soft botanical green leaves
  const leaves = [
    [w * 0.38, h * 0.31, -0.5], [w * 0.52, h * 0.26, 0.4],
    [w * 0.62, h * 0.35, 0.8], [w * 0.30, h * 0.39, -0.9],
  ];
  ctx.fillStyle = '#4f6d5a';
  for (const [lx, ly, ang] of leaves) {
    ctx.save();
    ctx.translate(lx, ly);
    ctx.rotate(ang);
    ctx.beginPath();
    ctx.ellipse(0, 0, 26, 72, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.restore();
  }

  // Cream coffee cup on table
  ctx.fillStyle = '#f2ede4';
  ctx.fillRect(w * 0.62, h * 0.67, 132, 98);
  ctx.fillStyle = '#4a2e1d';
  ctx.beginPath();
  ctx.ellipse(w * 0.62 + 66, h * 0.67, 66, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  return {
    canvas: c,
    exif: {
      hasExif: true,
      camera: 'LEICA Q3',
      focalLength: '28mm',
      fNumber: 'f/1.7',
      exposureTime: '1/250s',
      iso: 'ISO 200',
      displayDate: '2026.12.01',
      stampDate: "'26 12 01",
      summaryLine: '28mm  f/1.7  1/250s  ISO 200',
    },
  };
}

function drawStreetGeometry() {
  const w = 960;
  const h = 1200;
  const c = makeCanvas(w, h);
  const ctx = c.getContext('2d');

  // Crisp sky + concrete building diagonal shadow (ideal for Classic Chrome & GR B&W)
  ctx.fillStyle = '#9db7ce';
  ctx.fillRect(0, 0, w, h * 0.45);

  ctx.fillStyle = '#d8d4cc';
  ctx.fillRect(0, h * 0.30, w, h * 0.70);

  // Hard sunlight shadow triangle
  ctx.fillStyle = '#383d45';
  ctx.beginPath();
  ctx.moveTo(0, h * 0.48);
  ctx.lineTo(w, h * 0.76);
  ctx.lineTo(w, h);
  ctx.lineTo(0, h);
  ctx.closePath();
  ctx.fill();

  // Architectural window grid
  ctx.fillStyle = '#252a32';
  for (let r = 0; r < 3; r++) {
    for (let col = 0; col < 4; col++) {
      ctx.fillRect(w * 0.1 + col * 210, h * 0.35 + r * 140, 120, 86);
    }
  }

  // Red street sign accent pop (great for Classic Neg red pop!)
  ctx.fillStyle = '#c83c2b';
  ctx.beginPath();
  ctx.arc(w * 0.76, h * 0.68, 56, 0, Math.PI * 2);
  ctx.fill();
  ctx.fillStyle = '#f4f2ee';
  ctx.fillRect(w * 0.76 - 34, h * 0.68 - 9, 68, 18);

  return {
    canvas: c,
    exif: {
      hasExif: true,
      camera: 'RICOH GR IIIx',
      focalLength: '40mm',
      fNumber: 'f/5.6',
      exposureTime: '1/500s',
      iso: 'ISO 400',
      displayDate: '2026.12.02',
      stampDate: "'26 12 02",
      summaryLine: '40mm  f/5.6  1/500s  ISO 400',
    },
  };
}

export function createSamplePhotos() {
  return [
    drawLandscapeSunset(),
    drawNeonStreetNight(),
    drawCafePortraitLight(),
    drawStreetGeometry(),
  ];
}
