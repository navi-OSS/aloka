import * as THREE from 'three';
import type { ShrineMaterials } from './materials';

/**
 * Helper: builds a carved Kandyan stone/timber column with stepped lotus base and Pekada capital
 */
function createKandyanPillar(
  height: number,
  mats: ShrineMaterials,
): THREE.Group {
  const g = new THREE.Group();

  // Stepped stone plinth
  const base1 = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.14, 0.42), mats.carvedGranite);
  base1.position.y = 0.07;
  base1.castShadow = true;
  base1.receiveShadow = true;
  g.add(base1);

  const base2 = new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.12, 0.32), mats.carvedGranite);
  base2.position.y = 0.2;
  base2.castShadow = true;
  g.add(base2);

  // Chamfered octagonal shaft
  const shaftH = height - 0.62;
  const shaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.135, 0.15, shaftH, 8),
    mats.carvedGranite,
  );
  shaft.position.y = 0.26 + shaftH / 2;
  shaft.castShadow = true;
  shaft.receiveShadow = true;
  g.add(shaft);

  // Carved timber Pekada (four-way lotus bracket capital)
  const capY = 0.26 + shaftH;
  const neck = new THREE.Mesh(new THREE.CylinderGeometry(0.17, 0.135, 0.1, 8), mats.darkEbonyWood);
  neck.position.y = capY + 0.05;
  g.add(neck);

  const bracket1 = new THREE.Mesh(new THREE.BoxGeometry(0.56, 0.14, 0.26), mats.sandalwood);
  bracket1.position.y = capY + 0.18;
  bracket1.castShadow = true;
  g.add(bracket1);

  const bracket2 = new THREE.Mesh(new THREE.BoxGeometry(0.26, 0.14, 0.56), mats.sandalwood);
  bracket2.position.y = capY + 0.18;
  bracket2.castShadow = true;
  g.add(bracket2);

  const abacus = new THREE.Mesh(new THREE.BoxGeometry(0.48, 0.1, 0.48), mats.darkEbonyWood);
  abacus.position.y = capY + 0.3;
  g.add(abacus);

  return g;
}

/**
 * Builds a pitched Kandyan roof tier with exposed underside rafters & pierced brass valance
 */
function createKandyanRoofTier(
  width: number,
  depth: number,
  rise: number,
  mats: ShrineMaterials,
  hasValance: boolean,
): THREE.Group {
  const g = new THREE.Group();

  // Four mitered trapezoidal roof planes forming a seamless hipped Kandyan roof
  const halfW = width / 2;
  const halfD = depth / 2;
  const innerInset = Math.min(1.15, Math.min(halfW, halfD) * 0.65);
  const topHalfW = Math.max(0.2, halfW - innerInset);
  const topHalfD = Math.max(0.15, halfD - innerInset);
  const slopeFront = Math.hypot(innerInset, rise);
  const angleFront = Math.atan2(rise, innerInset);

  // Outer eave corners (y = 0) and top ridge corners (y = rise)
  const bl = [-halfW, 0, halfD];
  const br = [halfW, 0, halfD];
  const tr = [halfW, 0, -halfD];
  const tl = [-halfW, 0, -halfD];
  const ubl = [-topHalfW, rise, topHalfD];
  const ubr = [topHalfW, rise, topHalfD];
  const utr = [topHalfW, rise, -topHalfD];
  const utl = [-topHalfW, rise, -topHalfD];

  const hipVerts = new Float32Array([
    // Front face
    ...bl, ...br, ...ubr, ...bl, ...ubr, ...ubl,
    // Back face
    ...tr, ...tl, ...utl, ...tr, ...utl, ...utr,
    // Left face
    ...tl, ...bl, ...ubl, ...tl, ...ubl, ...utl,
    // Right face
    ...br, ...tr, ...utr, ...br, ...utr, ...ubr,
  ]);

  const hipUvs = new Float32Array([
    0, 0, width / 2, 0, (width - innerInset) / 2, slopeFront / 2,
    0, 0, (width - innerInset) / 2, slopeFront / 2, innerInset / 2, slopeFront / 2,
    0, 0, width / 2, 0, (width - innerInset) / 2, slopeFront / 2,
    0, 0, (width - innerInset) / 2, slopeFront / 2, innerInset / 2, slopeFront / 2,
    0, 0, depth / 2, 0, (depth - innerInset) / 2, slopeFront / 2,
    0, 0, (depth - innerInset) / 2, slopeFront / 2, innerInset / 2, slopeFront / 2,
    0, 0, depth / 2, 0, (depth - innerInset) / 2, slopeFront / 2,
    0, 0, (depth - innerInset) / 2, slopeFront / 2, innerInset / 2, slopeFront / 2,
  ]);

  const hipGeo = new THREE.BufferGeometry();
  hipGeo.setAttribute('position', new THREE.BufferAttribute(hipVerts, 3));
  hipGeo.setAttribute('uv', new THREE.BufferAttribute(hipUvs, 2));
  hipGeo.computeVertexNormals();

  const hipRoof = new THREE.Mesh(hipGeo, mats.terracottaTile);
  hipRoof.castShadow = true;
  hipRoof.receiveShadow = true;
  g.add(hipRoof);

  // Underside dark timber soffit (slightly inset below the terracotta tiles)
  const soffitGeo = hipGeo.clone();
  const soffitMat = mats.darkEbonyWood.clone();
  soffitMat.side = THREE.BackSide;
  const soffitMesh = new THREE.Mesh(soffitGeo, soffitMat);
  soffitMesh.position.y = -0.04;
  g.add(soffitMesh);

  // Exposed underside timber rafters (Parala) along front eaves — crucial for upward view!
  const rafterCount = Math.floor(width / 0.36);
  const rafterGeo = new THREE.BoxGeometry(0.065, 0.085, slopeFront + 0.06);
  const rafters = new THREE.InstancedMesh(rafterGeo, mats.sandalwood, rafterCount * 2);
  const dummy = new THREE.Object3D();
  let rIdx = 0;

  for (let i = 0; i < rafterCount; i++) {
    const rx = -halfW + 0.25 + (i / (rafterCount - 1)) * (width - 0.5);
    // Front rafters
    dummy.position.set(rx, rise / 2 - 0.075, halfD - innerInset / 2);
    dummy.rotation.set(angleFront, 0, 0);
    dummy.updateMatrix();
    rafters.setMatrixAt(rIdx++, dummy.matrix);

    // Back rafters
    dummy.position.set(rx, rise / 2 - 0.075, -(halfD - innerInset / 2));
    dummy.rotation.set(-angleFront, 0, 0);
    dummy.updateMatrix();
    rafters.setMatrixAt(rIdx++, dummy.matrix);
  }
  rafters.instanceMatrix.needsUpdate = true;
  rafters.computeBoundingSphere();
  g.add(rafters);

  // Dark fascia board along perimeter
  const fasciaF = new THREE.Mesh(new THREE.BoxGeometry(width + 0.04, 0.1, 0.06), mats.darkEbonyWood);
  fasciaF.position.set(0, 0, halfD);
  g.add(fasciaF);

  const fasciaB = fasciaF.clone();
  fasciaB.position.set(0, 0, -halfD);
  g.add(fasciaB);

  const fasciaL = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.1, depth + 0.04), mats.darkEbonyWood);
  fasciaL.position.set(-halfW, 0, 0);
  g.add(fasciaL);

  const fasciaR = fasciaL.clone();
  fasciaR.position.set(halfW, 0, 0);
  g.add(fasciaR);

  // Pierced gilded brass filigree eave valance hanging below the fascia
  if (hasValance) {
    const valH = 0.25;
    const valF = new THREE.Mesh(new THREE.PlaneGeometry(width, valH), mats.brassValance);
    valF.position.set(0, -valH / 2 - 0.02, halfD + 0.01);
    g.add(valF);

    const valB = new THREE.Mesh(new THREE.PlaneGeometry(width, valH), mats.brassValance);
    valB.position.set(0, -valH / 2 - 0.02, -halfD - 0.01);
    valB.rotation.y = Math.PI;
    g.add(valB);

    const valL = new THREE.Mesh(new THREE.PlaneGeometry(depth, valH), mats.brassValance);
    valL.position.set(-halfW - 0.01, -valH / 2 - 0.02, 0);
    valL.rotation.y = -Math.PI / 2;
    g.add(valL);

    const valR = new THREE.Mesh(new THREE.PlaneGeometry(depth, valH), mats.brassValance);
    valR.position.set(halfW + 0.01, -valH / 2 - 0.02, 0);
    valR.rotation.y = Math.PI / 2;
    g.add(valR);
  }

  // Gilded brass ridge cap & Kotha finials along the roof crest
  const ridgeLen = Math.max(0.8, width - innerInset * 2);
  const ridgeCap = new THREE.Mesh(
    new THREE.BoxGeometry(ridgeLen, 0.09, 0.14),
    mats.agedBrass,
  );
  ridgeCap.position.set(0, rise + 0.04, 0);
  g.add(ridgeCap);

  [-ridgeLen / 2, ridgeLen / 2].forEach((kx) => {
    const kothaBase = new THREE.Mesh(
      new THREE.CylinderGeometry(0.06, 0.09, 0.1, 10),
      mats.agedBrass,
    );
    kothaBase.position.set(kx, rise + 0.12, 0);
    g.add(kothaBase);

    const kothaSpire = new THREE.Mesh(
      new THREE.ConeGeometry(0.055, 0.28, 10),
      mats.brushedGold,
    );
    kothaSpire.position.set(kx, rise + 0.31, 0);
    g.add(kothaSpire);
  });

  return g;
}

/**
 * Builds the signature Kandyan Lacquered Balustrade with LatheGeometry turned spindles
 */
function createLacqueredBalustrade(width: number, mats: ShrineMaterials): THREE.Group {
  const g = new THREE.Group();

  // Bottom & top ebony frame rails
  const botRail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.09, 0.14), mats.ebonyRail);
  botRail.position.y = 0.045;
  botRail.castShadow = true;
  g.add(botRail);

  const topRail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.1, 0.16), mats.ebonyRail);
  topRail.position.y = 0.96;
  topRail.castShadow = true;
  g.add(topRail);

  // Vertical ebony divider stiles (left, center, right)
  [-width / 2 + 0.06, 0, width / 2 - 0.06].forEach((sx) => {
    const stile = new THREE.Mesh(new THREE.BoxGeometry(0.11, 0.98, 0.15), mats.ebonyRail);
    stile.position.set(sx, 0.5, 0);
    g.add(stile);
  });

  // Lathe profile for authentic turned Kandyan balustrade spindle (beaded silhouette!)
  const pts: THREE.Vector2[] = [
    new THREE.Vector2(0.028, 0.0),
    new THREE.Vector2(0.038, 0.06),
    new THREE.Vector2(0.02, 0.12),
    new THREE.Vector2(0.042, 0.2),
    new THREE.Vector2(0.018, 0.28),
    new THREE.Vector2(0.045, 0.42),
    new THREE.Vector2(0.022, 0.52),
    new THREE.Vector2(0.045, 0.62),
    new THREE.Vector2(0.018, 0.72),
    new THREE.Vector2(0.04, 0.8),
    new THREE.Vector2(0.028, 0.88),
  ];
  const spindleGeo = new THREE.LatheGeometry(pts, 14);

  const bayHalf = (width - 0.36) / 2;
  const perBay = 26;
  const totalSpindles = perBay * 2;
  const spindles = new THREE.InstancedMesh(spindleGeo, mats.lacquerSpindle, totalSpindles);
  spindles.castShadow = true;

  const dummy = new THREE.Object3D();
  let idx = 0;

  // Left bay & right bay
  [-1, 1].forEach((side) => {
    const startX = side < 0 ? -width / 2 + 0.22 : 0.14;
    const span = bayHalf - 0.1;
    for (let i = 0; i < perBay; i++) {
      const x = startX + (i / (perBay - 1)) * span;
      dummy.position.set(x, 0.08, 0);
      dummy.rotation.set(0, (i * 0.4) % (Math.PI * 2), 0);
      dummy.updateMatrix();
      spindles.setMatrixAt(idx++, dummy.matrix);
    }
  });

  spindles.instanceMatrix.needsUpdate = true;
  spindles.computeBoundingSphere();
  g.add(spindles);

  return g;
}

/**
 * Builds the Elevated Golden Canopy (Ran Viyana) with 6x4 wooden coffer grid
 * and sculpted 3D golden lotus rosettes facing downward toward the worshipper.
 */
function createGoldenCanopy(mats: ShrineMaterials): THREE.Group {
  const g = new THREE.Group();

  const canopyW = 6.6;
  const canopyD = 4.6;
  const cols = 6;
  const rows = 4;

  // Top protective outer roof over the golden canopy
  const outerRoof = new THREE.Mesh(
    new THREE.BoxGeometry(canopyW + 0.9, 0.16, canopyD + 0.9),
    mats.trussGold,
  );
  outerRoof.position.y = 0.42;
  outerRoof.castShadow = true;
  g.add(outerRoof);

  const canopyCap = new THREE.Mesh(
    new THREE.CylinderGeometry(0.1, 3.6, 0.55, 4),
    mats.terracottaTile,
  );
  canopyCap.rotation.y = Math.PI / 4;
  canopyCap.scale.set(1.15, 1, 0.85);
  canopyCap.position.y = 0.72;
  g.add(canopyCap);

  // Solid reddish-teak backing board above the coffers
  const backing = new THREE.Mesh(
    new THREE.BoxGeometry(canopyW, 0.08, canopyD),
    mats.teakCoffer,
  );
  backing.position.y = 0.22;
  g.add(backing);

  // Coffered timber grid ribs facing downward
  const ribH = 0.24;
  const ribThick = 0.11;

  for (let c = 0; c <= cols; c++) {
    const x = -canopyW / 2 + (c / cols) * canopyW;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(ribThick, ribH, canopyD + ribThick),
      mats.teakCoffer,
    );
    rib.position.set(x, 0.08, 0);
    g.add(rib);
  }

  for (let r = 0; r <= rows; r++) {
    const z = -canopyD / 2 + (r / rows) * canopyD;
    const rib = new THREE.Mesh(
      new THREE.BoxGeometry(canopyW + ribThick, ribH, ribThick),
      mats.teakCoffer,
    );
    rib.position.set(0, 0.08, z);
    g.add(rib);
  }

  // Sculpted 3D Golden Lotus Rosettes inside all 24 coffers (InstancedMesh)
  const cellW = canopyW / cols;
  const cellD = canopyD / rows;
  const totalCoffers = cols * rows;

  // Outer multi-petal lotus flower shape (ExtrudeGeometry)
  const petalShape = new THREE.Shape();
  const numPetals = 12;
  const outerR = 0.36;
  const innerR = 0.21;
  for (let i = 0; i < numPetals * 2; i++) {
    const ang = (i * Math.PI) / numPetals;
    const rad = i % 2 === 0 ? outerR : innerR;
    const px = Math.cos(ang) * rad;
    const py = Math.sin(ang) * rad;
    if (i === 0) petalShape.moveTo(px, py);
    else petalShape.lineTo(px, py);
  }
  petalShape.closePath();

  const rosetteGeo = new THREE.ExtrudeGeometry(petalShape, {
    depth: 0.055,
    bevelEnabled: true,
    bevelThickness: 0.02,
    bevelSize: 0.02,
    bevelSegments: 2,
  });
  rosetteGeo.rotateX(Math.PI / 2); // face downward

  const rosettes = new THREE.InstancedMesh(rosetteGeo, mats.brushedGold, totalCoffers);

  // Inner embossed gold dome boss in each lotus center
  const bossGeo = new THREE.SphereGeometry(0.14, 16, 12, 0, Math.PI * 2, 0, Math.PI / 2);
  bossGeo.rotateX(Math.PI); // face downward
  const bosses = new THREE.InstancedMesh(bossGeo, mats.brushedGold, totalCoffers);

  const dummy = new THREE.Object3D();
  let idx = 0;
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      const cx = -canopyW / 2 + (c + 0.5) * cellW;
      const cz = -canopyD / 2 + (r + 0.5) * cellD;

      dummy.position.set(cx, 0.16, cz);
      dummy.rotation.set(0, ((r + c) % 2) * (Math.PI / 12), 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      rosettes.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(cx, 0.12, cz);
      dummy.rotation.set(0, 0, 0);
      dummy.updateMatrix();
      bosses.setMatrixAt(idx, dummy.matrix);

      idx++;
    }
  }
  rosettes.instanceMatrix.needsUpdate = true;
  rosettes.computeBoundingSphere();
  bosses.instanceMatrix.needsUpdate = true;
  bosses.computeBoundingSphere();

  g.add(rosettes);
  g.add(bosses);

  // Outer gilded brass eaves fringe around the elevated canopy
  const trimF = new THREE.Mesh(
    new THREE.PlaneGeometry(canopyW + 0.86, 0.2),
    mats.brassValance,
  );
  trimF.position.set(0, 0.25, canopyD / 2 + 0.44);
  g.add(trimF);

  const trimB = trimF.clone();
  trimB.position.set(0, 0.25, -(canopyD / 2 + 0.44));
  trimB.rotation.y = Math.PI;
  g.add(trimB);

  return g;
}

/**
 * Helper to create a diagonal golden structural beam between two 3D points
 */
function createGoldenBeam(
  p1: THREE.Vector3,
  p2: THREE.Vector3,
  thickness: number,
  mat: THREE.Material,
): THREE.Mesh {
  const dir = new THREE.Vector3().subVectors(p2, p1);
  const len = dir.length();
  const beam = new THREE.Mesh(
    new THREE.BoxGeometry(thickness, thickness, len),
    mat,
  );
  beam.position.copy(p1).addScaledVector(dir, 0.5);
  beam.lookAt(p2);
  beam.castShadow = true;
  return beam;
}

/**
 * Tropical courtyard planter with stylized multi-frond Areca palms & ferns
 */
function createCourtyardPlanter(
  width: number,
  depth: number,
  mats: ShrineMaterials,
  seed: number,
): THREE.Group {
  const g = new THREE.Group();

  // Stone planter curb
  const curb = new THREE.Mesh(
    new THREE.BoxGeometry(width, 0.36, depth),
    mats.carvedGranite,
  );
  curb.position.y = 0.18;
  curb.receiveShadow = true;
  curb.castShadow = true;
  g.add(curb);

  const soil = new THREE.Mesh(
    new THREE.BoxGeometry(width - 0.18, 0.06, depth - 0.18),
    mats.darkEbonyWood,
  );
  soil.position.y = 0.35;
  g.add(soil);

  // Slender palm trunks & curved leaf fronds
  const palmCount = 3;
  for (let p = 0; p < palmCount; p++) {
    const px = ((p - 1) * width) * 0.28 + Math.sin(seed + p) * 0.12;
    const pz = Math.cos(seed * 2 + p) * 0.35;
    const trunkH = 1.15 + (p % 2) * 0.45;

    const trunk = new THREE.Mesh(
      new THREE.CylinderGeometry(0.032, 0.052, trunkH, 7),
      mats.palmTrunk,
    );
    trunk.position.set(px, 0.36 + trunkH / 2, pz);
    trunk.rotation.z = (p - 1) * 0.08;
    g.add(trunk);

    const crownY = 0.36 + trunkH;
    const frondCount = 7;
    for (let f = 0; f < frondCount; f++) {
      const ang = (f / frondCount) * Math.PI * 2 + seed + p;
      const frond = new THREE.Mesh(
        new THREE.ConeGeometry(0.22, 0.95, 4),
        mats.foliageLeaf,
      );
      frond.scale.set(0.35, 1, 1.3);
      frond.position.set(
        px + Math.cos(ang) * 0.38,
        crownY + 0.14,
        pz + Math.sin(ang) * 0.38,
      );
      frond.rotation.order = 'YXZ';
      frond.rotation.y = -ang + Math.PI / 2;
      frond.rotation.x = 1.05;
      g.add(frond);
    }
  }

  return g;
}

/**
 * Multi-tiered polychrome painted Kandyan Pekada bracket capital (seen overhead in photo 2)
 */
function createPaintedPekadaCapital(mats: ShrineMaterials): THREE.Group {
  const g = new THREE.Group();
  const tiers: Array<[number, number, number, number]> = [
    [0.44, 0.12, 0.44, 0],
    [0.58, 0.13, 0.56, 0.12],
    [0.74, 0.14, 0.68, 0.25],
    [0.92, 0.14, 0.78, 0.39],
  ];
  tiers.forEach(([w, h, d, y]) => {
    const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mats.pekadaPainted);
    m.position.y = y;
    m.castShadow = true;
    g.add(m);
  });
  return g;
}

/**
 * Curved ceremonial ivory elephant tusk (Ath Dath) on a turned ebony pedestal
 */
function createCurvedElephantTusk(
  curveDirX: number,
  curveDirZ: number,
  scale: number,
  mats: ShrineMaterials,
): THREE.Group {
  const g = new THREE.Group();

  // Turned ebony pedestal stand
  const standPts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.16, 0),
    new THREE.Vector2(0.15, 0.08),
    new THREE.Vector2(0.11, 0.14),
    new THREE.Vector2(0.12, 0.26),
    new THREE.Vector2(0.08, 0.38),
    new THREE.Vector2(0.095, 0.48),
    new THREE.Vector2(0.065, 0.56),
    new THREE.Vector2(0.0, 0.58),
  ];
  const stand = new THREE.Mesh(new THREE.LatheGeometry(standPts, 16), mats.darkEbonyWood);
  stand.castShadow = true;
  stand.receiveShadow = true;
  g.add(stand);

  // Brass collar socket
  const collar = new THREE.Mesh(new THREE.CylinderGeometry(0.072, 0.078, 0.06, 16), mats.agedBrass);
  collar.position.y = 0.56;
  g.add(collar);

  // Sweeping tapered ivory tusk along a CatmullRomCurve3
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(0, 0.56, 0),
    new THREE.Vector3(curveDirX * 0.06, 1.02, curveDirZ * 0.08),
    new THREE.Vector3(curveDirX * 0.28, 1.44, curveDirZ * 0.24),
    new THREE.Vector3(curveDirX * 0.64, 1.66, curveDirZ * 0.38),
    new THREE.Vector3(curveDirX * 0.96, 1.56, curveDirZ * 0.44),
  ]);

  const tubularSegs = 28;
  const radialSegs = 12;
  const tubeGeo = new THREE.TubeGeometry(curve, tubularSegs, 0.056, radialSegs, false);

  // Taper radius smoothly from base to tip
  const posAttr = tubeGeo.attributes.position;
  const v = new THREE.Vector3();
  const cPt = new THREE.Vector3();
  for (let i = 0; i <= tubularSegs; i++) {
    const t = i / tubularSegs;
    curve.getPointAt(t, cPt);
    const taper = 1 - Math.pow(t, 1.35) * 0.88;
    for (let j = 0; j <= radialSegs; j++) {
      const idx = i * (radialSegs + 1) + j;
      if (idx < posAttr.count) {
        v.fromBufferAttribute(posAttr, idx);
        v.sub(cPt).multiplyScalar(taper).add(cPt);
        posAttr.setXYZ(idx, v.x, v.y, v.z);
      }
    }
  }
  tubeGeo.computeVertexNormals();

  const tusk = new THREE.Mesh(tubeGeo, mats.ivoryTusk);
  tusk.castShadow = true;
  g.add(tusk);

  g.scale.setScalar(scale);
  return g;
}

/**
 * Gilded Brass Sanctuary Fence (Ran Weta) with spear-finial bars
 */
function createBrassFence(width: number, mats: ShrineMaterials): THREE.Group {
  const g = new THREE.Group();
  const height = 0.72;

  // Bottom & top horizontal brass rails
  [0.14, height - 0.14].forEach((ry) => {
    const rail = new THREE.Mesh(new THREE.BoxGeometry(width, 0.032, 0.032), mats.agedBrass);
    rail.position.y = ry;
    g.add(rail);
  });

  // Vertical round bars with pointed lotus finials via InstancedMesh
  const barCount = Math.floor(width / 0.16);
  const barGeo = new THREE.CylinderGeometry(0.013, 0.015, height, 8);
  const finialGeo = new THREE.ConeGeometry(0.024, 0.08, 8);

  const bars = new THREE.InstancedMesh(barGeo, mats.agedBrass, barCount);
  const finials = new THREE.InstancedMesh(finialGeo, mats.brushedGold, barCount);

  const dummy = new THREE.Object3D();
  for (let i = 0; i < barCount; i++) {
    const bx = -width / 2 + 0.08 + (i / (barCount - 1)) * (width - 0.16);
    dummy.position.set(bx, height / 2, 0);
    dummy.rotation.set(0, 0, 0);
    dummy.updateMatrix();
    bars.setMatrixAt(i, dummy.matrix);

    dummy.position.set(bx, height + 0.04, 0);
    dummy.updateMatrix();
    finials.setMatrixAt(i, dummy.matrix);
  }
  bars.instanceMatrix.needsUpdate = true;
  bars.computeBoundingSphere();
  finials.instanceMatrix.needsUpdate = true;
  finials.computeBoundingSphere();

  g.add(bars, finials);
  return g;
}

/**
 * Hanging Hexagonal Brass & Amber-Glass Sanctuary Lantern (seen in both lower-story photos)
 */
function createHangingBrassLantern(mats: ShrineMaterials): THREE.Group {
  const g = new THREE.Group();

  // Suspension chain rod
  const chain = new THREE.Mesh(new THREE.CylinderGeometry(0.01, 0.01, 0.65, 6), mats.agedBrass);
  chain.position.y = 0.62;
  g.add(chain);

  // Hexagonal dome cap
  const roof = new THREE.Mesh(new THREE.ConeGeometry(0.24, 0.22, 6), mats.agedBrass);
  roof.position.y = 0.26;
  g.add(roof);

  // Glowing faceted amber lantern body
  const glass = new THREE.Mesh(new THREE.CylinderGeometry(0.18, 0.16, 0.44, 6), mats.lanternGlass);
  glass.position.y = -0.05;
  g.add(glass);

  // Bottom brass bowl & lotus drop
  const bottom = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.14, 6), mats.agedBrass);
  bottom.rotation.x = Math.PI;
  bottom.position.y = -0.34;
  g.add(bottom);

  // Warm local point light illuminating lower pillars, curtain & brackets
  const light = new THREE.PointLight(0xffb44c, 2.1, 7.5, 1.5);
  light.position.y = -0.05;
  g.add(light);

  return g;
}

/**
 * Seated Stone Guardian Lion (Simha) flanking the sanctum steps
 */
function createGuardianLion(side: number, mats: ShrineMaterials): THREE.Group {
  const g = new THREE.Group();

  const plinth = new THREE.Mesh(new THREE.BoxGeometry(0.38, 0.12, 0.48), mats.carvedGranite);
  plinth.position.y = 0.06;
  g.add(plinth);

  const haunch = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.26, 0.34), mats.carvedGranite);
  haunch.position.set(0, 0.25, -0.03);
  g.add(haunch);

  const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.17, 0.32, 10), mats.carvedGranite);
  chest.position.set(0, 0.44, 0.05);
  chest.rotation.x = 0.22;
  g.add(chest);

  const head = new THREE.Mesh(new THREE.DodecahedronGeometry(0.14, 1), mats.carvedGranite);
  head.position.set(0, 0.62, 0.12);
  g.add(head);

  // Forelegs
  [-0.09, 0.09].forEach((lx) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.04, 0.045, 0.34, 8), mats.carvedGranite);
    leg.position.set(lx, 0.28, 0.15);
    g.add(leg);
  });

  g.rotation.y = side * -0.18;
  return g;
}

/**
 * Stylized Gilded Bronze Ceremonial Elephant on outer terrace wing
 */
function createGildedElephant(side: number, mats: ShrineMaterials): THREE.Group {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.42, 0.1, 0.56), mats.darkEbonyWood);
  base.position.y = 0.05;
  g.add(base);

  const body = new THREE.Mesh(new THREE.SphereGeometry(0.22, 14, 12), mats.agedBrass);
  body.scale.set(0.85, 0.92, 1.28);
  body.position.set(0, 0.42, -0.02);
  g.add(body);

  const head = new THREE.Mesh(new THREE.SphereGeometry(0.15, 12, 10), mats.agedBrass);
  head.position.set(0, 0.52, 0.24);
  g.add(head);

  const trunk = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.02, 0.32, 8), mats.agedBrass);
  trunk.position.set(0, 0.36, 0.36);
  trunk.rotation.x = -0.28;
  g.add(trunk);

  [
    [-0.1, 0.14],
    [0.1, 0.14],
    [-0.1, -0.14],
    [0.1, -0.14],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.056, 0.26, 8), mats.agedBrass);
    leg.position.set(lx, 0.22, lz);
    g.add(leg);
  });

  g.rotation.y = side * -0.25;
  return g;
}

/**
 * Prominent Foreground Carved Granite Pillar with Brass Collar Bands & Buddhist Flag
 */
function createForegroundGranitePillar(
  height: number,
  mats: ShrineMaterials,
  flagSide: number,
): THREE.Group {
  const g = new THREE.Group();

  const base = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.24, 0.54), mats.carvedGranite);
  base.position.y = 0.12;
  base.castShadow = true;
  base.receiveShadow = true;
  g.add(base);

  // Square lower shaft + chamfered mid shaft + brass collar bands (seen in photo 1!)
  const lowerShaft = new THREE.Mesh(new THREE.BoxGeometry(0.38, 1.05, 0.38), mats.carvedGranite);
  lowerShaft.position.y = 0.76;
  lowerShaft.castShadow = true;
  g.add(lowerShaft);

  const collar1 = new THREE.Mesh(new THREE.BoxGeometry(0.41, 0.045, 0.41), mats.agedBrass);
  collar1.position.y = 1.24;
  g.add(collar1);

  const upperH = height - 1.55;
  const upperShaft = new THREE.Mesh(
    new THREE.CylinderGeometry(0.18, 0.2, upperH, 8),
    mats.carvedGranite,
  );
  upperShaft.position.y = 1.26 + upperH / 2;
  upperShaft.castShadow = true;
  g.add(upperShaft);

  // Carved stone relief cap
  const cap = createPaintedPekadaCapital(mats);
  cap.scale.setScalar(0.76);
  cap.position.y = height - 0.36;
  g.add(cap);

  // Hanging six-stripe Buddhist flag (Bauddha Kodiya)
  if (flagSide !== 0) {
    const flag = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.72), mats.buddhistFlag);
    flag.position.set(flagSide * 0.42, height - 0.76, 0.08);
    flag.rotation.y = flagSide * 0.12;
    g.add(flag);
  }

  return g;
}

export function buildSandalwoodShrineArchitecture(
  mats: ShrineMaterials,
): THREE.Group {
  const root = new THREE.Group();

  // 1. BOUNDLESS COURTYARD TERRACE (Meda Midula dissolving seamlessly into open sky)
  const applyPlanarFloorUvs = (geo: THREE.BufferGeometry, centerZ: number) => {
    const pos = geo.attributes.position;
    const uv = geo.attributes.uv;
    for (let i = 0; i < pos.count; i++) {
      const px = pos.getX(i);
      const py = pos.getY(i);
      uv.setXY(i, px / 36 + 0.5, (py + centerZ) / 36 + 0.5);
    }
    uv.needsUpdate = true;
  };

  const innerFloorGeo = new THREE.CircleGeometry(11.6, 72);
  applyPlanarFloorUvs(innerFloorGeo, 1.6);
  const floor = new THREE.Mesh(innerFloorGeo, mats.courtyardStone);
  floor.rotation.x = -Math.PI / 2;
  floor.position.set(0, 0, 1.6);
  floor.receiveShadow = true;
  root.add(floor);

  const outerFloorGeo = new THREE.RingGeometry(11.55, 32, 96, 8);
  applyPlanarFloorUvs(outerFloorGeo, 1.6);
  const outerFloor = new THREE.Mesh(outerFloorGeo, mats.courtyardStoneFade);
  outerFloor.rotation.x = -Math.PI / 2;
  outerFloor.position.set(0, -0.002, 1.6);
  outerFloor.receiveShadow = true;
  root.add(outerFloor);

  // Raised stone sanctum terrace plinth (z centered at -1.9)
  const plinth = new THREE.Mesh(
    new THREE.BoxGeometry(9.6, 0.42, 6.0),
    mats.carvedGranite,
  );
  plinth.position.set(0, 0.21, -1.9);
  plinth.receiveShadow = true;
  plinth.castShadow = true;
  root.add(plinth);

  // Stepped central stone sanctuary stairs leading up to the brass fence
  [0, 1].forEach((s) => {
    const step = new THREE.Mesh(
      new THREE.BoxGeometry(3.6 - s * 0.4, 0.18, 0.65),
      mats.carvedGranite,
    );
    step.position.set(0, 0.09 + s * 0.14, 1.15 - s * 0.28);
    step.receiveShadow = true;
    root.add(step);
  });

  // Carved Moonstone (Sandakada Pahana) inlaid on courtyard floor at step threshold
  const moonstone = new THREE.Mesh(
    new THREE.PlaneGeometry(1.85, 0.92),
    mats.sandakadaPahana,
  );
  moonstone.rotation.x = -Math.PI / 2;
  moonstone.position.set(0, 0.012, 1.72);
  root.add(moonstone);

  // Ceremonial crimson prayer carpets flanking the Moonstone (as seen in photo 1)
  [-1.78, 1.78].forEach((cx) => {
    const mat = new THREE.Mesh(
      new THREE.BoxGeometry(1.55, 0.018, 0.85),
      mats.prayerCarpet,
    );
    mat.position.set(cx, 0.01, 1.75);
    mat.receiveShadow = true;
    root.add(mat);
  });

  // 2. LOWER SANCTUM CHAMBER (Palle Maluwa / Crimson Tapestry, Tusks, Brass Fence & Painted Pekada)
  const lowerBody = new THREE.Mesh(
    new THREE.BoxGeometry(8.2, 3.15, 3.6),
    mats.carvedGranite,
  );
  lowerBody.position.set(0, 0.42 + 3.15 / 2, -2.75);
  lowerBody.castShadow = true;
  lowerBody.receiveShadow = true;
  root.add(lowerBody);

  // Recessed dark sanctum portal backing behind the crimson embroidered curtain
  const sanctumRecess = new THREE.Mesh(
    new THREE.BoxGeometry(3.2, 2.75, 0.16),
    mats.darkEbonyWood,
  );
  sanctumRecess.position.set(0, 0.42 + 1.38, -0.92);
  root.add(sanctumRecess);

  // Subtle carved sandalwood door edges visible behind the tapestry valance
  const doors = new THREE.Mesh(
    new THREE.PlaneGeometry(2.6, 2.5),
    mats.sandalwoodDoor,
  );
  doors.position.set(0, 0.42 + 1.32, -0.83);
  root.add(doors);

  // Hero Focal Center: Actual Embroidered Crimson & Gold Sanctuary Tapestry (where worshippers cannot enter)
  const curtainGeo = new THREE.PlaneGeometry(2.14, 2.54, 24, 1);
  const cPos = curtainGeo.attributes.position;
  for (let i = 0; i < cPos.count; i++) {
    const x = cPos.getX(i);
    cPos.setZ(i, Math.sin(x * 7.5) * 0.018);
  }
  curtainGeo.computeVertexNormals();

  const tapestryTex = new THREE.TextureLoader().load('/shrine-center.jpg');
  tapestryTex.colorSpace = THREE.SRGBColorSpace;
  const tapestryMat = mats.sanctuaryCurtain.clone();
  tapestryMat.map = tapestryTex;
  tapestryMat.needsUpdate = true;

  const curtain = new THREE.Mesh(curtainGeo, tapestryMat);
  curtain.position.set(0, 0.42 + 1.32, -0.74);
  root.add(curtain);

  // Gilded brass suspension rod above the tapestry
  const curtainRod = new THREE.Mesh(
    new THREE.CylinderGeometry(0.025, 0.025, 2.38, 10),
    mats.agedBrass,
  );
  curtainRod.rotation.z = Math.PI / 2;
  curtainRod.position.set(0, 0.42 + 2.61, -0.72);
  root.add(curtainRod);

  // Warm spotlight washing the crimson tapestry & gold embroidery
  const curtainWash = new THREE.PointLight(0xffb454, 1.85, 5.5, 1.4);
  curtainWash.position.set(0, 2.25, -0.05);
  root.add(curtainWash);

  // Hanging Brass Temple Lanterns flanking the central bay (as in the Dalada Maligawa ground story)
  [-1.95, 1.95].forEach((lx) => {
    const lanternGroup = new THREE.Group();
    const chain = new THREE.Mesh(
      new THREE.CylinderGeometry(0.012, 0.012, 0.55, 6),
      mats.agedBrass,
    );
    chain.position.y = 0.42;
    lanternGroup.add(chain);

    const cap = new THREE.Mesh(
      new THREE.ConeGeometry(0.16, 0.14, 8),
      mats.agedBrass,
    );
    cap.position.y = 0.16;
    lanternGroup.add(cap);

    const glass = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.1, 0.28, 8),
      new THREE.MeshStandardMaterial({
        color: 0xffe4a0,
        emissive: 0xffaa33,
        emissiveIntensity: 1.4,
        roughness: 0.2,
      }),
    );
    glass.position.y = -0.04;
    lanternGroup.add(glass);

    const bottom = new THREE.Mesh(
      new THREE.ConeGeometry(0.12, 0.1, 8),
      mats.agedBrass,
    );
    bottom.rotation.x = Math.PI;
    bottom.position.y = -0.22;
    lanternGroup.add(bottom);

    const lanternLight = new THREE.PointLight(0xffc266, 0.9, 4.5, 1.6);
    lanternLight.position.y = -0.04;
    lanternGroup.add(lanternLight);

    lanternGroup.position.set(lx, 2.85, 1.35);
    root.add(lanternGroup);
  });

  // Ceremonial Brass Punkalas (Vases of Plenty) flanking the sanctum terrace
  [-3.25, 3.25].forEach((vx) => {
    const vase = new THREE.Group();
    const base = new THREE.Mesh(
      new THREE.CylinderGeometry(0.12, 0.16, 0.14, 12),
      mats.agedBrass,
    );
    base.position.y = 0.07;
    vase.add(base);

    const belly = new THREE.Mesh(
      new THREE.SphereGeometry(0.22, 14, 12),
      mats.agedBrass,
    );
    belly.scale.y = 1.25;
    belly.position.y = 0.34;
    vase.add(belly);

    const neck = new THREE.Mesh(
      new THREE.CylinderGeometry(0.13, 0.09, 0.16, 12),
      mats.agedBrass,
    );
    neck.position.y = 0.62;
    vase.add(neck);

    vase.position.set(vx, 0.42, 0.55);
    root.add(vase);
  });

  // Carved & Painted Dwarpala Guardian Pilasters framing the curtain & side bays
  [-1.34, 1.34, -2.52, 2.52].forEach((px) => {
    const pilaster = new THREE.Mesh(
      new THREE.BoxGeometry(0.42, 2.95, 0.34),
      mats.dwarpalaPilaster,
    );
    pilaster.position.set(px, 0.42 + 1.48, -0.68);
    pilaster.castShadow = true;
    root.add(pilaster);
  });

  // Ornate Polychrome Painted Lintel & Stepped Pekada Brackets across the lower sanctum porch
  const ornateLintel = new THREE.Mesh(
    new THREE.BoxGeometry(6.8, 0.44, 0.36),
    mats.pekadaPainted,
  );
  ornateLintel.position.set(0, 3.24, -0.62);
  root.add(ornateLintel);

  [-2.52, -1.34, 0, 1.34, 2.52].forEach((bx) => {
    const pekada = createPaintedPekadaCapital(mats);
    pekada.position.set(bx, 2.95, -0.45);
    root.add(pekada);
  });

  // Porch interior painted ceiling soffit & crossbeams (visible when looking up into the porch!)
  const porchCeiling = new THREE.Mesh(
    new THREE.PlaneGeometry(8.4, 2.1),
    mats.pekadaPainted,
  );
  porchCeiling.rotation.x = Math.PI / 2;
  porchCeiling.position.set(0, 3.48, 0.05);
  root.add(porchCeiling);

  // Three Pairs of Sweeping Curved Ivory Elephant Tusks (Ath Dath) on Ebony Stands
  [
    [-1.12, 0.25, 0.98, 1.0, 0.25],
    [1.12, 0.25, -0.98, 1.0, 0.25],
    [-1.78, -0.18, 0.85, 0.9, 0.35],
    [1.78, -0.18, -0.85, 0.9, 0.35],
    [-2.55, 0.06, 0.78, 0.86, 0.22],
    [2.55, 0.06, -0.78, 0.86, 0.22],
  ].forEach(([tx, tz, dirX, sc, dirZ]) => {
    const tusk = createCurvedElephantTusk(dirX, dirZ, sc, mats);
    tusk.position.set(tx, 0.42, tz);
    root.add(tusk);
  });

  // Seated Stone Guardian Lions (Simha) & Gilded Bronze Elephants flanking the steps
  [-1, 1].forEach((side) => {
    const lion = createGuardianLion(side, mats);
    lion.position.set(side * 1.48, 0.42, -0.18);
    root.add(lion);

    const elephant = createGildedElephant(side, mats);
    elephant.position.set(side * 3.15, 0.42, -0.12);
    root.add(elephant);
  });

  // Gilded Brass Sanctuary Fence (Ran Weta) across the raised stone terrace
  const fence = createBrassFence(6.9, mats);
  fence.position.set(0, 0.42, 0.68);
  root.add(fence);

  // Twin Hanging Hexagonal Brass & Amber-Glass Lanterns inside the porch
  [-1.88, 1.88].forEach((lx) => {
    const lantern = createHangingBrassLantern(mats);
    lantern.position.set(lx, 2.55, 0.48);
    root.add(lantern);
  });

  // Inner Porch Colonnade Pillars (z = +0.55)
  [-3.8, -1.85, 1.85, 3.8].forEach((px) => {
    const pillar = createKandyanPillar(3.1, mats);
    pillar.position.set(px, 0.42, 0.52);
    root.add(pillar);
  });

  // Prominent Foreground Granite Colonnade Pillars with Brass Collars & Buddhist Flags (z = +1.35)
  [-2.75, 2.75].forEach((px, idx) => {
    const fgPillar = createForegroundGranitePillar(3.45, mats, idx === 0 ? 1 : -1);
    fgPillar.position.set(px, 0, 1.38);
    root.add(fgPillar);
  });

  // Long Carved Timber Side Offering Table on right courtyard wing (visible in photo 1)
  const sideTable = new THREE.Mesh(
    new THREE.BoxGeometry(1.7, 0.08, 0.72),
    mats.sandalwood,
  );
  sideTable.position.set(3.75, 0.74, 1.55);
  sideTable.castShadow = true;
  root.add(sideTable);

  [
    [3.05, 1.26],
    [4.45, 1.26],
    [3.05, 1.84],
    [4.45, 1.84],
  ].forEach(([lx, lz]) => {
    const leg = new THREE.Mesh(
      new THREE.CylinderGeometry(0.04, 0.03, 0.72, 8),
      mats.darkEbonyWood,
    );
    leg.position.set(lx, 0.36, lz);
    root.add(leg);
  });

  // Carved sandstone/timber Pekada cornice brackets under the first floor edge (seen in night photo!)
  const bracketXs = [-3.65, -2.7, -1.75, -0.6, 0.6, 1.75, 2.7, 3.65];
  bracketXs.forEach((bx) => {
    const corbel = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.32, 0.56),
      mats.pekadaPainted,
    );
    corbel.position.set(bx, 3.45, 0.48);
    corbel.castShadow = true;
    root.add(corbel);
  });

  // Lower horizontal entablature beam
  const lowerBeam = new THREE.Mesh(
    new THREE.BoxGeometry(8.8, 0.28, 5.2),
    mats.darkEbonyWood,
  );
  lowerBeam.position.set(0, 3.65, -1.75);
  lowerBeam.castShadow = true;
  root.add(lowerBeam);

  // 3. LOWER ROOF EAVES & PIERCED BRASS VALANCE
  const lowerRoof = createKandyanRoofTier(10.2, 6.2, 1.05, mats, true);
  lowerRoof.position.set(0, 3.55, -1.75);
  root.add(lowerRoof);

  // 4. UPPER CHAMBER (Vedasitina Maligawa — Lacquered Balustrade & Liyawela Mural Walls)
  // Upper floor base plinth above lower roof ridge
  const upperPlinth = new THREE.Mesh(
    new THREE.BoxGeometry(7.7, 0.52, 4.3),
    mats.limePlaster,
  );
  upperPlinth.position.set(0, 4.62, -1.9);
  upperPlinth.castShadow = true;
  upperPlinth.receiveShadow = true;
  root.add(upperPlinth);

  // Upper chamber rear/interior enclosure with Liyawela mural front face (z = -0.35)
  const upperWallBox = new THREE.Mesh(
    new THREE.BoxGeometry(7.1, 2.45, 3.15),
    mats.limePlaster,
  );
  upperWallBox.position.set(0, 4.88 + 2.45 / 2, -2.05);
  upperWallBox.castShadow = true;
  upperWallBox.receiveShadow = true;
  root.add(upperWallBox);

  // Front Liyawela Mural Facade Panel (clearly visible above balustrade in photos 1, 3, 4!)
  const muralPanel = new THREE.Mesh(
    new THREE.PlaneGeometry(6.96, 2.38),
    mats.liyawelaMural,
  );
  muralPanel.position.set(0, 4.92 + 2.38 / 2, -0.46);
  root.add(muralPanel);

  // Side & rear mural panels (no bare white rear facade from wide courtyard angles)
  [-1, 1].forEach((side) => {
    const sideMural = new THREE.Mesh(
      new THREE.PlaneGeometry(3.05, 2.38),
      mats.liyawelaMural,
    );
    sideMural.position.set(side * 3.56, 4.92 + 2.38 / 2, -2.05);
    sideMural.rotation.y = side * (Math.PI / 2);
    root.add(sideMural);
  });

  const rearMural = new THREE.Mesh(
    new THREE.PlaneGeometry(6.96, 2.38),
    mats.liyawelaMural,
  );
  rearMural.position.set(0, 4.92 + 2.38 / 2, -3.64);
  rearMural.rotation.y = Math.PI;
  root.add(rearMural);

  // Protective green diamond mesh behind balustrade (seen in image 2)
  const latticeF = new THREE.Mesh(
    new THREE.PlaneGeometry(7.35, 1.4),
    mats.greenLattice,
  );
  latticeF.position.set(0, 5.65, 0.02);
  root.add(latticeF);

  // Signature Kandyan Lacquered Balustrade along front & sides of upper terrace
  const frontBalustrade = createLacqueredBalustrade(7.5, mats);
  frontBalustrade.position.set(0, 4.88, 0.16);
  root.add(frontBalustrade);

  [-1, 1].forEach((side) => {
    const sideBal = createLacqueredBalustrade(4.1, mats);
    sideBal.rotation.y = Math.PI / 2;
    sideBal.position.set(side * 3.74, 4.88, -1.88);
    root.add(sideBal);
  });

  // Turned lacquered upper gallery colonnettes (front left, center, right)
  [-3.68, 0, 3.68].forEach((cx) => {
    const colMesh = new THREE.Mesh(
      new THREE.CylinderGeometry(0.065, 0.08, 1.52, 12),
      mats.lacquerSpindle,
    );
    colMesh.position.set(cx, 5.86 + 1.52 / 2, 0.16);
    colMesh.castShadow = true;
    root.add(colMesh);
  });

  // 5. UPPER TIER ROOF & SECOND BRASS FILIGREE VALANCE
  const upperRoof = createKandyanRoofTier(9.6, 5.8, 1.05, mats, true);
  upperRoof.position.set(0, 7.28, -1.75);
  root.add(upperRoof);

  // 6. THE ELEVATED GOLDEN CANOPY (RAN VIYANA) & GOLDEN STRUCTURAL TRUSSES
  // Suspended high above the upper chamber so worshippers see it against the open sky!
  const canopy = createGoldenCanopy(mats);
  canopy.position.set(0, 9.75, -1.25);
  root.add(canopy);

  // Bright golden structural trusses & diagonal struts framed cleanly against open sky
  const trussGroup = new THREE.Group();

  const leftAnchor = new THREE.Vector3(-3.3, 9.88, -1.25);
  const rightAnchor = new THREE.Vector3(3.3, 9.88, -1.25);
  const frontLeftNode = new THREE.Vector3(-2.65, 9.82, 1.15);
  const frontRightNode = new THREE.Vector3(2.65, 9.82, 1.15);
  const skyReachLeft = new THREE.Vector3(-2.35, 9.8, 2.25);
  const skyReachRight = new THREE.Vector3(2.35, 9.8, 2.25);
  const roofBraceLeft = new THREE.Vector3(-3.35, 8.15, -0.55);
  const roofBraceRight = new THREE.Vector3(3.35, 8.15, -0.55);
  const eaveBraceLeft = new THREE.Vector3(-2.95, 8.18, 0.72);
  const eaveBraceRight = new THREE.Vector3(2.95, 8.18, 0.72);

  // Cross-tie beam & longitudinal canopy beams cleanly framing the canopy
  trussGroup.add(createGoldenBeam(frontLeftNode, frontRightNode, 0.14, mats.trussGold));
  trussGroup.add(createGoldenBeam(leftAnchor, frontLeftNode, 0.14, mats.trussGold));
  trussGroup.add(createGoldenBeam(rightAnchor, frontRightNode, 0.14, mats.trussGold));

  // Diagonal golden knee-braces anchoring the canopy frame back to the upper roof eaves
  trussGroup.add(createGoldenBeam(roofBraceLeft, frontLeftNode, 0.12, mats.trussGold));
  trussGroup.add(createGoldenBeam(roofBraceRight, frontRightNode, 0.12, mats.trussGold));

  // Vertical golden corner hangers supporting the coffered canopy frame
  [
    [-3.1, -3.3],
    [3.1, -3.3],
    [-3.1, 0.85],
    [3.1, 0.85],
  ].forEach(([hx, hz]) => {
    const hanger = createGoldenBeam(
      new THREE.Vector3(hx, 8.15, hz),
      new THREE.Vector3(hx, 9.85, hz),
      0.12,
      mats.trussGold,
    );
    trussGroup.add(hanger);
  });

  // Ornate golden bracket gussets at truss junctions
  [frontLeftNode, frontRightNode, skyReachLeft, skyReachRight].forEach((node) => {
    const gusset = new THREE.Mesh(
      new THREE.BoxGeometry(0.32, 0.24, 0.32),
      mats.brushedGold,
    );
    gusset.position.copy(node);
    trussGroup.add(gusset);
  });

  root.add(trussGroup);

  // 8. LUSH TROPICAL COURTYARD PLANTERS (Flanking the Lower Sanctum)
  [-4.95, 4.95].forEach((px, idx) => {
    const planter = createCourtyardPlanter(1.65, 3.2, mats, idx * 3.1 + 1.2);
    planter.position.set(px, 0, 1.9);
    root.add(planter);
  });

  return root;
}
