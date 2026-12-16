import * as THREE from 'three';

export interface ShrineTextures {
  liyawelaMural: THREE.CanvasTexture;
  sandalwoodDoors: THREE.CanvasTexture;
  sandalwoodDoorBump: THREE.CanvasTexture;
  terracottaTiles: THREE.CanvasTexture;
  terracottaBump: THREE.CanvasTexture;
  lacquerSpindle: THREE.CanvasTexture;
  brassValanceMap: THREE.CanvasTexture;
  brassValanceAlpha: THREE.CanvasTexture;
  courtyardStone: THREE.CanvasTexture;
  courtyardStoneBump: THREE.CanvasTexture;
  greenLatticeMap: THREE.CanvasTexture;
  greenLatticeAlpha: THREE.CanvasTexture;
  contactShadow: THREE.CanvasTexture;
  softGlowSprite: THREE.CanvasTexture;
  sanctuaryCurtain: THREE.CanvasTexture;
  pekadaPainted: THREE.CanvasTexture;
  dwarpalaPilaster: THREE.CanvasTexture;
  buddhistFlag: THREE.CanvasTexture;
  sandakadaPahanaMap: THREE.CanvasTexture;
  sandakadaPahanaAlpha: THREE.CanvasTexture;
  lanternGlass: THREE.CanvasTexture;
  flameSprite: THREE.CanvasTexture;
  smokeWisp: THREE.CanvasTexture;
  dispose: () => void;
}

function makeCanvas(w: number, h: number): [HTMLCanvasElement, CanvasRenderingContext2D] {
  const canvas = document.createElement('canvas');
  canvas.width = w;
  canvas.height = h;
  const ctx = canvas.getContext('2d')!;
  return [canvas, ctx];
}

function configureColorTex(
  canvas: HTMLCanvasElement,
  maxAniso: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function configureDataTex(
  canvas: HTMLCanvasElement,
  maxAniso: number,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture {
  const tex = new THREE.CanvasTexture(canvas);
  tex.anisotropy = maxAniso;
  if (repeatX !== 1 || repeatY !== 1) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

/**
 * Traditional Kandyan Liyawela & Punkalasa wall mural on aged lime plaster.
 * Matches the upper chamber facade visible in the reference photographs.
 */
function drawLiyawelaMural(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(1024, 512);

  // Warm cream lime plaster background
  const bg = ctx.createLinearGradient(0, 0, 0, 512);
  bg.addColorStop(0, '#ebe2cf');
  bg.addColorStop(0.5, '#f2ead9');
  bg.addColorStop(1, '#e1d6be');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, 1024, 512);

  // Subtle plaster grain
  for (let i = 0; i < 4500; i++) {
    const x = (Math.sin(i * 12.9898) * 43758.5453) % 1;
    const y = (Math.sin(i * 78.233) * 29431.123) % 1;
    const px = Math.abs(x) * 1024;
    const py = Math.abs(y) * 512;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(130, 112, 85, 0.05)' : 'rgba(255, 252, 244, 0.08)';
    ctx.fillRect(px, py, 2, 2);
  }

  // Framing crimson-rust & dark green outer border lines
  ctx.strokeStyle = '#7e2a1b';
  ctx.lineWidth = 6;
  ctx.strokeRect(14, 14, 996, 484);

  ctx.strokeStyle = '#2d4732';
  ctx.lineWidth = 3;
  ctx.strokeRect(24, 24, 976, 464);

  // Helper to draw scrolling Kandyan Liyawela vine motif
  const drawScroll = (cx: number, cy: number, radius: number, flip: number) => {
    ctx.save();
    ctx.translate(cx, cy);
    ctx.scale(flip, 1);

    // Outer deep forest green stem
    ctx.strokeStyle = '#243c29';
    ctx.lineWidth = 8;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.arc(0, 0, radius, 0.15 * Math.PI, 1.75 * Math.PI);
    ctx.stroke();

    // Inner ochre-gold highlight vine
    ctx.strokeStyle = '#c4963c';
    ctx.lineWidth = 3.5;
    ctx.beginPath();
    ctx.arc(0, 0, radius - 4, 0.2 * Math.PI, 1.7 * Math.PI);
    ctx.stroke();

    // Stylized Kandyan leaves curling outward
    for (let a = 0.25; a < 1.75; a += 0.45) {
      const lx = Math.cos(a * Math.PI) * radius;
      const ly = Math.sin(a * Math.PI) * radius;
      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(a * Math.PI + 0.6);
      ctx.fillStyle = '#335238';
      ctx.beginPath();
      ctx.moveTo(0, 0);
      ctx.quadraticCurveTo(18, -14, 34, -2);
      ctx.quadraticCurveTo(16, 10, 0, 0);
      ctx.fill();
      ctx.strokeStyle = '#d3a951';
      ctx.lineWidth = 1.5;
      ctx.stroke();
      ctx.restore();
    }

    // Center lotus bud
    ctx.fillStyle = '#a34828';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.26, 0, Math.PI * 2);
    ctx.fill();
    ctx.fillStyle = '#d9b15c';
    ctx.beginPath();
    ctx.arc(0, 0, radius * 0.13, 0, Math.PI * 2);
    ctx.fill();

    ctx.restore();
  };

  // Helper to draw Punkalasa (Auspicious Vase / Lotus Medallion) along the top frieze
  const drawPunkalasa = (cx: number, cy: number) => {
    ctx.save();
    ctx.translate(cx, cy);

    // Slate-blue & gold lotus canopy arch
    ctx.fillStyle = '#4c6d82';
    ctx.beginPath();
    ctx.ellipse(0, 12, 48, 42, 0, Math.PI, Math.PI * 2);
    ctx.fill();

    ctx.strokeStyle = '#c89b3c';
    ctx.lineWidth = 3;
    ctx.stroke();

    // Brass / ochre pot body
    ctx.fillStyle = '#c49337';
    ctx.beginPath();
    ctx.ellipse(0, 26, 26, 22, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#3a2c16';
    ctx.lineWidth = 2;
    ctx.stroke();

    // Lotus petals blooming from pot
    for (let i = -2; i <= 2; i++) {
      ctx.save();
      ctx.translate(i * 11, -6);
      ctx.rotate(i * 0.22);
      ctx.fillStyle = i % 2 === 0 ? '#d8b058' : '#a84b2c';
      ctx.beginPath();
      ctx.moveTo(0, 14);
      ctx.quadraticCurveTo(-9, -6, 0, -22);
      ctx.quadraticCurveTo(9, -6, 0, 14);
      ctx.fill();
      ctx.restore();
    }

    ctx.restore();
  };

  // Top horizontal frieze across full width (mirrors the top scrollwork band in photo 1 & 4)
  const friezeY = 92;
  const punkPositions = [210, 512, 814];
  punkPositions.forEach((px) => drawPunkalasa(px, friezeY - 4));

  const scrollPositions = [105, 315, 415, 610, 710, 915];
  scrollPositions.forEach((sx, idx) => drawScroll(sx, friezeY + 12, 42, idx % 2 === 0 ? 1 : -1));

  // Side vertical vine borders descending on left & right flanks
  for (let y = 175; y <= 430; y += 85) {
    drawScroll(78, y, 36, 1);
    drawScroll(946, y, 36, -1);
  }

  // Inner cream plaster panel border line
  ctx.strokeStyle = '#9c7838';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(138, 155, 748, 305);

  return configureColorTex(c, maxAniso);
}

/**
 * Sandalwood & Ivory-inlaid Coffered Sanctuary Doors (Handun Doratuwa)
 */
function drawSandalwoodDoors(maxAniso: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(512, 768);
  const [bc, bctx] = makeCanvas(512, 768);

  // Rich aged sandalwood & dark teak frame
  ctx.fillStyle = '#3d2817';
  ctx.fillRect(0, 0, 512, 768);
  bctx.fillStyle = '#808080';
  bctx.fillRect(0, 0, 512, 768);

  // Wood grain streaks
  for (let i = 0; i < 600; i++) {
    const x = (i * 17.3) % 512;
    ctx.fillStyle = i % 3 === 0 ? 'rgba(25, 14, 6, 0.25)' : 'rgba(110, 76, 42, 0.12)';
    ctx.fillRect(x, 0, 2, 768);
  }

  // Two vertical door leaves with central meeting stile
  const cols = 2;
  const rows = 4;
  const marginX = 36;
  const marginY = 40;
  const gapX = 28;
  const gapY = 22;
  const panelW = (512 - marginX * 2 - gapX) / cols;
  const panelH = (768 - marginY * 2 - gapY * (rows - 1)) / rows;

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const px = marginX + col * (panelW + gapX);
      const py = marginY + r * (panelH + gapY);

      // Outer gilded brass trim frame around coffer
      ctx.fillStyle = '#9a7a3a';
      ctx.fillRect(px - 6, py - 6, panelW + 12, panelH + 12);
      bctx.fillStyle = '#c8c8c8';
      bctx.fillRect(px - 6, py - 6, panelW + 12, panelH + 12);

      // Warm honey-sandalwood recessed panel
      const grad = ctx.createLinearGradient(px, py, px + panelW, py + panelH);
      grad.addColorStop(0, '#6a4b2d');
      grad.addColorStop(0.5, '#825f3a');
      grad.addColorStop(1, '#553a22');
      ctx.fillStyle = grad;
      ctx.fillRect(px, py, panelW, panelH);

      bctx.fillStyle = '#505050';
      bctx.fillRect(px, py, panelW, panelH);

      // Carved ivory & brass corner studs
      const studPts = [
        [px + 12, py + 12],
        [px + panelW - 12, py + 12],
        [px + 12, py + panelH - 12],
        [px + panelW - 12, py + panelH - 12],
      ];
      studPts.forEach(([sx, sy]) => {
        ctx.fillStyle = '#d9c598';
        ctx.beginPath();
        ctx.arc(sx, sy, 5, 0, Math.PI * 2);
        ctx.fill();
      });

      // Central circular golden lotus medallion inside each coffer
      const cx = px + panelW / 2;
      const cy = py + panelH / 2;
      const rad = Math.min(panelW, panelH) * 0.34;

      ctx.fillStyle = '#c79a40';
      ctx.beginPath();
      ctx.arc(cx, cy, rad, 0, Math.PI * 2);
      ctx.fill();

      ctx.strokeStyle = '#e7c675';
      ctx.lineWidth = 3;
      ctx.stroke();

      // 8-petal lotus engraving
      ctx.fillStyle = '#9e7122';
      for (let p = 0; p < 8; p++) {
        const ang = (p * Math.PI) / 4;
        ctx.save();
        ctx.translate(cx, cy);
        ctx.rotate(ang);
        ctx.beginPath();
        ctx.ellipse(0, -rad * 0.52, rad * 0.18, rad * 0.34, 0, 0, Math.PI * 2);
        ctx.fill();
        ctx.restore();
      }

      ctx.fillStyle = '#f0d387';
      ctx.beginPath();
      ctx.arc(cx, cy, rad * 0.24, 0, Math.PI * 2);
      ctx.fill();

      bctx.fillStyle = '#ffffff';
      bctx.beginPath();
      bctx.arc(cx, cy, rad, 0, Math.PI * 2);
      bctx.fill();
    }
  }

  // Vertical center seam & brass door-pull rings
  ctx.fillStyle = '#1b1108';
  ctx.fillRect(254, 0, 4, 768);

  [234, 278].forEach((rx) => {
    ctx.strokeStyle = '#e4be63';
    ctx.lineWidth = 5;
    ctx.beginPath();
    ctx.arc(rx, 420, 13, 0, Math.PI * 2);
    ctx.stroke();
  });

  return {
    map: configureColorTex(c, maxAniso),
    bump: configureDataTex(bctx ? bc : bc, maxAniso),
  };
}

/**
 * Kandyan Pethi-Ulu Terracotta Roof Tiles
 */
function drawTerracottaTiles(maxAniso: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);

  ctx.fillStyle = '#6f3220';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#404040';
  bctx.fillRect(0, 0, 512, 512);

  const cols = 12;
  const rows = 10;
  const tw = 512 / cols;
  const th = 512 / rows;

  const palette = ['#7f3a25', '#8c422a', '#6d301e', '#763824', '#5c3b29', '#944a2f'];

  for (let r = 0; r < rows; r++) {
    for (let col = 0; col < cols; col++) {
      const x = col * tw;
      const y = r * th;
      const color = palette[(r * 7 + col * 3) % palette.length];

      // Tile body
      ctx.fillStyle = color;
      ctx.fillRect(x + 1, y + 1, tw - 2, th - 3);

      // Subtle dark moss/weathering on lower courses
      if ((r + col) % 5 === 0) {
        ctx.fillStyle = 'rgba(42, 56, 32, 0.25)';
        ctx.fillRect(x + 1, y + th * 0.4, tw - 2, th * 0.55);
      }

      // Highlight ridge
      ctx.fillStyle = 'rgba(220, 150, 110, 0.14)';
      ctx.fillRect(x + 3, y + 2, tw * 0.35, th - 6);

      // Shadow overlap lip at bottom of tile
      ctx.fillStyle = 'rgba(20, 8, 4, 0.45)';
      ctx.fillRect(x, y + th - 4, tw, 4);

      // Bump gradient per tile
      const bg = bctx.createLinearGradient(x, y, x, y + th);
      bg.addColorStop(0, '#5a5a5a');
      bg.addColorStop(0.85, '#dcdcdc');
      bg.addColorStop(1, '#202020');
      bctx.fillStyle = bg;
      bctx.fillRect(x + 1, y + 1, tw - 2, th - 1);
    }
  }

  return {
    map: configureColorTex(c, maxAniso, 4, 2),
    bump: configureDataTex(bc, maxAniso, 4, 2),
  };
}

/**
 * Kandyan Laksha Lacquered Turned Spindle Texture (vertical stripes of red, ochre-gold, black)
 */
function drawLacquerSpindle(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(64, 512);

  // Base warm crimson-vermilion lacquer
  ctx.fillStyle = '#9c2718';
  ctx.fillRect(0, 0, 64, 512);

  const bands: Array<[number, number, string]> = [
    [0, 48, '#1b1613'],
    [48, 16, '#d9a438'],
    [64, 54, '#a22919'],
    [118, 18, '#1b1613'],
    [136, 16, '#e2b54d'],
    [152, 56, '#9c2718'],
    [208, 22, '#d9a438'],
    [230, 52, '#1b1613'],
    [282, 22, '#d9a438'],
    [304, 56, '#9c2718'],
    [360, 16, '#e2b54d'],
    [376, 18, '#1b1613'],
    [394, 54, '#a22919'],
    [448, 16, '#d9a438'],
    [464, 48, '#1b1613'],
  ];

  bands.forEach(([y, h, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, y, 64, h);
  });

  return configureColorTex(c, maxAniso);
}

/**
 * Pierced Gilded Brass Eave Valance (Bo-leaf / Kandyan filigree lace border)
 */
function drawBrassValance(maxAniso: number): {
  map: THREE.CanvasTexture;
  alpha: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(512, 128);
  const [ac, actx] = makeCanvas(512, 128);

  ctx.fillStyle = '#d7ad47';
  ctx.fillRect(0, 0, 512, 128);

  actx.fillStyle = '#000000';
  actx.fillRect(0, 0, 512, 128);

  // Top solid brass band
  actx.fillStyle = '#ffffff';
  actx.fillRect(0, 0, 512, 26);

  // Decorative pierced repeat motifs
  const repeats = 8;
  const step = 512 / repeats;

  for (let i = 0; i < repeats; i++) {
    const cx = i * step + step / 2;

    // Scalloped hanging bo-leaf / lotus drop
    actx.fillStyle = '#ffffff';
    actx.beginPath();
    actx.moveTo(i * step + 2, 24);
    actx.quadraticCurveTo(cx - step * 0.25, 92, cx, 118);
    actx.quadraticCurveTo(cx + step * 0.25, 92, (i + 1) * step - 2, 24);
    actx.closePath();
    actx.fill();

    // Inner pierced teardrop cutout
    actx.fillStyle = '#000000';
    actx.beginPath();
    actx.ellipse(cx, 58, step * 0.14, 22, 0, 0, Math.PI * 2);
    actx.fill();

    // Side diamond cutouts
    actx.beginPath();
    actx.arc(i * step + 9, 44, 6, 0, Math.PI * 2);
    actx.arc((i + 1) * step - 9, 44, 6, 0, Math.PI * 2);
    actx.fill();

    // Brass surface shading on color map
    const grad = ctx.createLinearGradient(0, 0, 0, 128);
    grad.addColorStop(0, '#f3d173');
    grad.addColorStop(0.5, '#cca03c');
    grad.addColorStop(1, '#8f691b');
    ctx.fillStyle = grad;
    ctx.fillRect(i * step, 0, step, 128);

    // Highlight rim
    ctx.strokeStyle = '#fae196';
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.moveTo(i * step + 2, 24);
    ctx.quadraticCurveTo(cx - step * 0.25, 92, cx, 118);
    ctx.quadraticCurveTo(cx + step * 0.25, 92, (i + 1) * step - 2, 24);
    ctx.stroke();
  }

  return {
    map: configureColorTex(c, maxAniso, 12, 1),
    alpha: configureDataTex(ac, maxAniso, 12, 1),
  };
}

/**
 * Warm Kandyan Granite Courtyard Flagstones
 */
function drawCourtyardStone(maxAniso: number): {
  map: THREE.CanvasTexture;
  bump: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(512, 512);
  const [bc, bctx] = makeCanvas(512, 512);

  ctx.fillStyle = '#3a342e';
  ctx.fillRect(0, 0, 512, 512);
  bctx.fillStyle = '#202020';
  bctx.fillRect(0, 0, 512, 512);

  const rows = 4;
  const cols = 4;
  const sw = 512 / cols;
  const sh = 512 / rows;

  const stoneColors = ['#4d453d', '#544b42', '#473f38', '#5b5147', '#423b34'];

  for (let r = 0; r < rows; r++) {
    const offset = (r % 2) * (sw * 0.5);
    for (let col = -1; col <= cols; col++) {
      const x = col * sw + offset;
      const y = r * sh;
      ctx.fillStyle = stoneColors[(r * 3 + col + 4) % stoneColors.length];
      ctx.fillRect(x + 3, y + 3, sw - 6, sh - 6);

      bctx.fillStyle = '#9c9c9c';
      bctx.fillRect(x + 3, y + 3, sw - 6, sh - 6);

      // Subtle mineral speckles
      for (let s = 0; s < 40; s++) {
        const sx = x + 6 + ((s * 23 + r * 11) % (sw - 12));
        const sy = y + 6 + ((s * 37 + col * 19) % (sh - 12));
        ctx.fillStyle = s % 2 === 0 ? 'rgba(255,245,230,0.05)' : 'rgba(15,12,10,0.12)';
        ctx.fillRect(sx, sy, 3, 3);
      }
    }
  }

  return {
    map: configureColorTex(c, maxAniso, 6, 6),
    bump: configureDataTex(bc, maxAniso, 6, 6),
  };
}

/**
 * Green Protective Mesh / Lattice behind the upper balustrade (seen in image 2)
 */
function drawGreenLattice(maxAniso: number): {
  map: THREE.CanvasTexture;
  alpha: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(128, 128);
  const [ac, actx] = makeCanvas(128, 128);

  ctx.fillStyle = '#1f3b2c';
  ctx.fillRect(0, 0, 128, 128);

  actx.fillStyle = '#000000';
  actx.fillRect(0, 0, 128, 128);

  actx.strokeStyle = '#ffffff';
  actx.lineWidth = 7;

  for (let i = -128; i <= 256; i += 32) {
    actx.beginPath();
    actx.moveTo(i, 0);
    actx.lineTo(i + 128, 128);
    actx.stroke();

    actx.beginPath();
    actx.moveTo(i + 128, 0);
    actx.lineTo(i, 128);
    actx.stroke();
  }

  return {
    map: configureColorTex(c, maxAniso, 14, 6),
    alpha: configureDataTex(ac, maxAniso, 14, 6),
  };
}

function drawContactShadow(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 256);
  const grad = ctx.createRadialGradient(128, 128, 12, 128, 128, 124);
  grad.addColorStop(0, 'rgba(6, 4, 2, 0.72)');
  grad.addColorStop(0.55, 'rgba(6, 4, 2, 0.28)');
  grad.addColorStop(1, 'rgba(6, 4, 2, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return configureColorTex(c, maxAniso);
}

function drawSoftGlowSprite(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 128);
  const grad = ctx.createRadialGradient(64, 64, 2, 64, 64, 62);
  grad.addColorStop(0, 'rgba(255, 240, 195, 1)');
  grad.addColorStop(0.35, 'rgba(255, 195, 95, 0.55)');
  grad.addColorStop(1, 'rgba(255, 160, 40, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 128, 128);
  return configureColorTex(c, maxAniso);
}

function drawSanctuaryCurtain(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(768, 960);

  // Instant crimson brocade base while the actual tapestry photo decodes
  const baseGrad = ctx.createLinearGradient(0, 0, 768, 0);
  baseGrad.addColorStop(0, '#7a1208');
  baseGrad.addColorStop(0.5, '#b82412');
  baseGrad.addColorStop(1, '#7a1208');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, 768, 960);

  const tex = configureColorTex(c, maxAniso);

  const img = new Image();
  img.onload = () => {
    ctx.drawImage(img, 0, 0, c.width, c.height);
    tex.needsUpdate = true;
  };
  img.src = '/assets/aistudio/Screenshot_2026-12-15_at_22.46.49_37202e8d.png';

  return tex;
}

/**
 * Rich Polychrome Painted Kandyan Pekada Brackets & Carved Lintel Pattern
 */
function drawPekadaPainted(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(512, 512);

  ctx.fillStyle = '#7a2216';
  ctx.fillRect(0, 0, 512, 512);

  // Horizontal stepped Kandyan color bands (crimson, ochre-gold, dark green, ivory)
  const bands: Array<[number, number, string]> = [
    [0, 56, '#c7932f'],
    [56, 28, '#1e3522'],
    [84, 52, '#f0e2c2'],
    [136, 76, '#9c2519'],
    [212, 34, '#e5b84b'],
    [246, 68, '#233b27'],
    [314, 60, '#d8a63c'],
    [374, 72, '#8b2116'],
    [446, 66, '#e5b84b'],
  ];

  bands.forEach(([y, h, col]) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, y, 512, h);

    // Repeating lotus-petal tooth trim along each band
    ctx.fillStyle = 'rgba(28, 14, 8, 0.35)';
    for (let x = 0; x < 512; x += 32) {
      ctx.beginPath();
      ctx.moveTo(x, y + h);
      ctx.lineTo(x + 16, y + h * 0.45);
      ctx.lineTo(x + 32, y + h);
      ctx.fill();
    }
  });

  // Fine gold outline stripes
  ctx.strokeStyle = '#f5d277';
  ctx.lineWidth = 3;
  [56, 136, 212, 314, 446].forEach((y) => {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(512, y);
    ctx.stroke();
  });

  return configureColorTex(c, maxAniso, 1, 1);
}

/**
 * Carved Stone Pilaster with Top Painted Floral / Guardian (Dwarpala) Niche
 */
function drawDwarpalaPilaster(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 1024);

  // Warm Kandyan sandstone base
  ctx.fillStyle = '#7b7162';
  ctx.fillRect(0, 0, 256, 1024);

  // Vertical recessed shaft panels
  ctx.strokeStyle = '#4c4338';
  ctx.lineWidth = 6;
  ctx.strokeRect(20, 240, 216, 740);

  // Carved stone lotus medallions down the shaft
  for (let y = 330; y <= 880; y += 145) {
    ctx.fillStyle = '#63594b';
    ctx.fillRect(38, y - 50, 180, 100);
    ctx.strokeStyle = '#978b78';
    ctx.lineWidth = 3;
    ctx.strokeRect(42, y - 46, 172, 92);

    ctx.fillStyle = '#8d806e';
    ctx.beginPath();
    ctx.arc(128, y, 32, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#b4a68e';
    ctx.beginPath();
    ctx.arc(128, y, 18, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Top painted polychrome niche (matching the upper pillar paintings in photo 2!)
  ctx.fillStyle = '#ece2cd';
  ctx.fillRect(22, 24, 212, 195);
  ctx.strokeStyle = '#8b2416';
  ctx.lineWidth = 6;
  ctx.strokeRect(22, 24, 212, 195);

  // Stylized lotus & Punkalasa crest inside top niche
  ctx.fillStyle = '#b82d1b';
  ctx.beginPath();
  ctx.arc(128, 86, 56, Math.PI, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#d9a438';
  ctx.beginPath();
  ctx.ellipse(128, 138, 36, 48, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#25422a';
  ctx.beginPath();
  ctx.arc(128, 110, 20, 0, Math.PI * 2);
  ctx.fill();

  return configureColorTex(c, maxAniso);
}

/**
 * Authentic Six-Stripe Buddhist Ceremonial Flag (Bauddha Kodiya)
 */
function drawBuddhistFlag(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 384);
  // Vertical hanging orientation: 5 main stripes + 6th combined band at bottom
  const stripes = ['#10359a', '#f2c324', '#c5221a', '#f5f4ef', '#e36e1c'];
  const bandH = 384 / 6;

  stripes.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(0, i * bandH, 256, bandH + 1);
  });

  // 6th combined Prabhassara stripe (subdivided vertical bands)
  const subW = 256 / 5;
  stripes.forEach((col, i) => {
    ctx.fillStyle = col;
    ctx.fillRect(i * subW, 5 * bandH, subW + 1, bandH);
  });

  // Subtle silk weave shadow
  const grad = ctx.createLinearGradient(0, 0, 256, 0);
  grad.addColorStop(0, 'rgba(0,0,0,0.16)');
  grad.addColorStop(0.5, 'rgba(255,255,255,0.06)');
  grad.addColorStop(1, 'rgba(0,0,0,0.2)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 384);

  return configureColorTex(c, maxAniso);
}

/**
 * Semi-Circular Carved Granite Moonstone (Sandakada Pahana)
 */
function drawSandakadaPahana(maxAniso: number): {
  map: THREE.CanvasTexture;
  alpha: THREE.CanvasTexture;
} {
  const [c, ctx] = makeCanvas(512, 256);
  const [ac, actx] = makeCanvas(512, 256);

  ctx.fillStyle = '#5a5146';
  ctx.fillRect(0, 0, 512, 256);
  actx.fillStyle = '#000000';
  actx.fillRect(0, 0, 512, 256);

  const cx = 256;
  const cy = 250;

  // Semicircle alpha cutout
  actx.fillStyle = '#ffffff';
  actx.beginPath();
  actx.arc(cx, cy, 242, Math.PI, Math.PI * 2);
  actx.closePath();
  actx.fill();

  // Concentric carved granite rings
  const rings: Array<[number, string]> = [
    [240, '#6a6054'],
    [214, '#4e463d'],
    [186, '#71675b'],
    [152, '#554d43'],
    [118, '#6e6458'],
    [80, '#85796a'],
  ];

  rings.forEach(([r, col]) => {
    ctx.fillStyle = col;
    ctx.beginPath();
    ctx.arc(cx, cy, r, Math.PI, Math.PI * 2);
    ctx.closePath();
    ctx.fill();

    ctx.strokeStyle = '#39322b';
    ctx.lineWidth = 3;
    ctx.stroke();
  });

  // Radial lotus petals in the inner semicircle
  for (let i = 0; i < 12; i++) {
    const a = Math.PI + ((i + 0.5) / 12) * Math.PI;
    ctx.strokeStyle = '#3f372e';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(cx + Math.cos(a) * 18, cy + Math.sin(a) * 18);
    ctx.lineTo(cx + Math.cos(a) * 80, cy + Math.sin(a) * 80);
    ctx.stroke();
  }

  return {
    map: configureColorTex(c, maxAniso),
    alpha: configureDataTex(ac, maxAniso),
  };
}

/**
 * Warm Glowing Faceted Glass & Brass Filigree for Hanging Sanctuary Lanterns
 */
function drawLanternGlass(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(256, 384);

  const glow = ctx.createRadialGradient(128, 192, 16, 128, 192, 175);
  glow.addColorStop(0, '#fff7dc');
  glow.addColorStop(0.45, '#ffd276');
  glow.addColorStop(1, '#c77c24');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, 256, 384);

  // Brass lattice bars
  ctx.strokeStyle = '#4c3512';
  ctx.lineWidth = 7;
  for (let x = 0; x <= 256; x += 64) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, 384);
    ctx.stroke();
  }
  for (let y = 0; y <= 384; y += 96) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(256, y);
    ctx.stroke();
  }

  // Arched filigree top inside each pane
  ctx.lineWidth = 4;
  for (let x = 0; x < 256; x += 64) {
    ctx.beginPath();
    ctx.arc(x + 32, 96, 26, Math.PI, Math.PI * 2);
    ctx.stroke();
  }

  return configureColorTex(c, maxAniso);
}

function drawFlameSprite(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(128, 256);

  // Outer warm orange-gold glow halo
  const halo = ctx.createRadialGradient(64, 152, 4, 64, 152, 62);
  halo.addColorStop(0, 'rgba(255, 195, 70, 0.72)');
  halo.addColorStop(0.55, 'rgba(255, 125, 25, 0.25)');
  halo.addColorStop(1, 'rgba(255, 90, 10, 0)');
  ctx.fillStyle = halo;
  ctx.fillRect(0, 40, 128, 210);

  // Outer teardrop flame body
  const drawTeardrop = (cx: number, bottomY: number, tipY: number, halfW: number) => {
    ctx.beginPath();
    ctx.moveTo(cx, tipY);
    ctx.bezierCurveTo(
      cx + halfW * 0.42,
      tipY + (bottomY - tipY) * 0.34,
      cx + halfW * 1.15,
      bottomY - (bottomY - tipY) * 0.24,
      cx,
      bottomY,
    );
    ctx.bezierCurveTo(
      cx - halfW * 1.15,
      bottomY - (bottomY - tipY) * 0.24,
      cx - halfW * 0.42,
      tipY + (bottomY - tipY) * 0.34,
      cx,
      tipY,
    );
    ctx.closePath();
  };

  ctx.save();
  ctx.filter = 'blur(3px)';
  const outerGrad = ctx.createLinearGradient(64, 34, 64, 212);
  outerGrad.addColorStop(0, 'rgba(255, 110, 18, 0.85)');
  outerGrad.addColorStop(0.45, 'rgba(255, 188, 52, 0.96)');
  outerGrad.addColorStop(0.85, 'rgba(255, 224, 120, 0.95)');
  outerGrad.addColorStop(1, 'rgba(130, 175, 255, 0.55)');
  ctx.fillStyle = outerGrad;
  drawTeardrop(64, 212, 34, 32);
  ctx.fill();
  ctx.restore();

  // Crisp inner white-gold flame core
  ctx.save();
  ctx.filter = 'blur(1.5px)';
  const coreGrad = ctx.createLinearGradient(64, 92, 64, 206);
  coreGrad.addColorStop(0, 'rgba(255, 232, 130, 0.92)');
  coreGrad.addColorStop(0.45, 'rgba(255, 250, 218, 1)');
  coreGrad.addColorStop(1, 'rgba(180, 212, 255, 0.65)');
  ctx.fillStyle = coreGrad;
  drawTeardrop(64, 206, 88, 16);
  ctx.fill();
  ctx.restore();

  return configureColorTex(c, maxAniso);
}

function drawSmokeWisp(maxAniso: number): THREE.CanvasTexture {
  const [c, ctx] = makeCanvas(192, 192);

  // Overlapping soft displaced puffs forming a delicate curling smoke tendril
  const puffs: Array<[number, number, number, number]> = [
    [96, 96, 46, 0.28],
    [80, 74, 38, 0.24],
    [114, 116, 40, 0.22],
    [112, 66, 32, 0.2],
    [76, 122, 34, 0.18],
    [96, 48, 28, 0.16],
    [94, 142, 28, 0.14],
  ];

  puffs.forEach(([x, y, r, alpha]) => {
    const g = ctx.createRadialGradient(x, y, 2, x, y, r);
    g.addColorStop(0, `rgba(242, 240, 236, ${alpha})`);
    g.addColorStop(0.5, `rgba(222, 224, 226, ${alpha * 0.45})`);
    g.addColorStop(1, 'rgba(210, 214, 218, 0)');
    ctx.fillStyle = g;
    ctx.fillRect(x - r, y - r, r * 2, r * 2);
  });

  // Fine curled filament accent inside wisp
  ctx.save();
  ctx.filter = 'blur(5px)';
  ctx.strokeStyle = 'rgba(250, 247, 242, 0.22)';
  ctx.lineWidth = 10;
  ctx.lineCap = 'round';
  ctx.beginPath();
  ctx.moveTo(86, 152);
  ctx.bezierCurveTo(64, 116, 128, 82, 92, 38);
  ctx.stroke();
  ctx.restore();

  return configureColorTex(c, maxAniso);
}

export function createShrineTextures(renderer: THREE.WebGLRenderer): ShrineTextures {
  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  const liyawelaMural = drawLiyawelaMural(maxAniso);
  const doors = drawSandalwoodDoors(maxAniso);
  const tiles = drawTerracottaTiles(maxAniso);
  const lacquerSpindle = drawLacquerSpindle(maxAniso);
  const valance = drawBrassValance(maxAniso);
  const stone = drawCourtyardStone(maxAniso);
  const lattice = drawGreenLattice(maxAniso);
  const contactShadow = drawContactShadow(maxAniso);
  const softGlowSprite = drawSoftGlowSprite(maxAniso);
  const sanctuaryCurtain = drawSanctuaryCurtain(maxAniso);
  const pekadaPainted = drawPekadaPainted(maxAniso);
  const dwarpalaPilaster = drawDwarpalaPilaster(maxAniso);
  const buddhistFlag = drawBuddhistFlag(maxAniso);
  const moonstone = drawSandakadaPahana(maxAniso);
  const lanternGlass = drawLanternGlass(maxAniso);
  const flameSprite = drawFlameSprite(maxAniso);
  const smokeWisp = drawSmokeWisp(maxAniso);

  return {
    liyawelaMural,
    sandalwoodDoors: doors.map,
    sandalwoodDoorBump: doors.bump,
    terracottaTiles: tiles.map,
    terracottaBump: tiles.bump,
    lacquerSpindle,
    brassValanceMap: valance.map,
    brassValanceAlpha: valance.alpha,
    courtyardStone: stone.map,
    courtyardStoneBump: stone.bump,
    greenLatticeMap: lattice.map,
    greenLatticeAlpha: lattice.alpha,
    contactShadow,
    softGlowSprite,
    sanctuaryCurtain,
    pekadaPainted,
    dwarpalaPilaster,
    buddhistFlag,
    sandakadaPahanaMap: moonstone.map,
    sandakadaPahanaAlpha: moonstone.alpha,
    lanternGlass,
    flameSprite,
    smokeWisp,
    dispose: () => {
      [
        liyawelaMural,
        doors.map,
        doors.bump,
        tiles.map,
        tiles.bump,
        lacquerSpindle,
        valance.map,
        valance.alpha,
        stone.map,
        stone.bump,
        lattice.map,
        lattice.alpha,
        contactShadow,
        softGlowSprite,
        sanctuaryCurtain,
        pekadaPainted,
        dwarpalaPilaster,
        buddhistFlag,
        moonstone.map,
        moonstone.alpha,
        lanternGlass,
        flameSprite,
        smokeWisp,
      ].forEach((t) => t.dispose());
    },
  };
}
