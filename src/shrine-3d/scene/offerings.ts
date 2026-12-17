import * as THREE from 'three';
import type { ShrineMaterials } from './materials';
import type { ShrineTextures } from './textures';
import type { HoverTargetInfo } from '../types/shrine';

export interface ShrineOfferingsSystem {
  group: THREE.Group;
  interactables: THREE.Object3D[];
  update: (
    elapsed: number,
    delta: number,
    lampsLit: boolean,
    incenseLit: boolean,
    flowersOffered: number,
  ) => void;
  dispose: () => void;
}

interface FlameHandle {
  flame: THREE.Sprite;
  halo: THREE.Sprite;
  baseX: number;
  baseY: number;
  baseZ: number;
  baseScale: number;
  phase: number;
}

/**
 * Builds a boat-cupped, gracefully arched lotus petal BufferGeometry with soft vertex-color gradient
 */
function createLotusPetalGeometry(
  length: number,
  width: number,
  cupDepth: number,
  arch: number,
  baseHex: number,
  midHex: number,
  tipHex: number,
): THREE.BufferGeometry {
  const uSegs = 6;
  const vSegs = 9;
  const positions: number[] = [];
  const colors: number[] = [];
  const uvs: number[] = [];
  const indices: number[] = [];

  const cBase = new THREE.Color(baseHex);
  const cMid = new THREE.Color(midHex);
  const cTip = new THREE.Color(tipHex);
  const cTmp = new THREE.Color();

  for (let iv = 0; iv <= vSegs; iv++) {
    const v = iv / vSegs; // 0 = base, 1 = tip
    // Natural lotus petal profile: narrow base -> full belly at v=0.52 -> pointed tip
    const profile = Math.sin(Math.pow(v, 0.72) * Math.PI) * (0.28 + 0.72 * Math.sin(v * Math.PI * 0.85));
    const halfW = width * 0.5 * Math.max(0.06, profile);
    const y = v * length;
    const archZ = Math.sin(v * Math.PI * 0.75) * arch - v * v * arch * 0.45;

    if (v < 0.55) {
      cTmp.copy(cBase).lerp(cMid, v / 0.55);
    } else {
      cTmp.copy(cMid).lerp(cTip, (v - 0.55) / 0.45);
    }

    for (let iu = 0; iu <= uSegs; iu++) {
      const u = (iu / uSegs) * 2 - 1; // -1..1 across petal width
      const x = u * halfW;
      const cup = (1 - u * u) * cupDepth * Math.sin(v * Math.PI);
      const z = archZ - cup;

      positions.push(x, y, z);
      colors.push(cTmp.r, cTmp.g, cTmp.b);
      uvs.push(iu / uSegs, v);
    }
  }

  for (let iv = 0; iv < vSegs; iv++) {
    for (let iu = 0; iu < uSegs; iu++) {
      const a = iv * (uSegs + 1) + iu;
      const b = a + 1;
      const c = (iv + 1) * (uSegs + 1) + iu;
      const d = c + 1;
      indices.push(a, b, d, a, d, c);
    }
  }

  const geo = new THREE.BufferGeometry();
  geo.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geo.setAttribute('color', new THREE.Float32BufferAttribute(colors, 3));
  geo.setAttribute('uv', new THREE.Float32BufferAttribute(uvs, 2));
  geo.setIndex(indices);
  geo.computeVertexNormals();
  return geo;
}

/**
 * Shared sculpted geometries created once and disposed cleanly
 */
function createSharedOfferingGeometries() {
  const pinkPetalGeo = createLotusPetalGeometry(
    0.088,
    0.044,
    0.013,
    0.018,
    0xfaf0d7,
    0xf4b6c6,
    0xd45b7f,
  );
  const whitePetalGeo = createLotusPetalGeometry(
    0.088,
    0.044,
    0.013,
    0.018,
    0xeef3d8,
    0xfbf9f0,
    0xffffff,
  );
  const sepalGeo = createLotusPetalGeometry(
    0.056,
    0.026,
    0.006,
    0.01,
    0x2c4a28,
    0x3a6432,
    0x4e7a3d,
  );
  const jasminePetalGeo = new THREE.ConeGeometry(0.007, 0.022, 4);
  jasminePetalGeo.scale(1, 1, 0.35);
  jasminePetalGeo.translate(0, 0.011, 0);

  const podGeo = new THREE.LatheGeometry(
    [
      new THREE.Vector2(0, 0),
      new THREE.Vector2(0.009, 0.005),
      new THREE.Vector2(0.018, 0.026),
      new THREE.Vector2(0.016, 0.029),
      new THREE.Vector2(0, 0.028),
    ],
    14,
  );

  const stamenGeo = new THREE.SphereGeometry(0.0032, 6, 5);
  const loosePetalGeo = createLotusPetalGeometry(
    0.038,
    0.022,
    0.006,
    0.008,
    0xfbf0db,
    0xf2a9bc,
    0xd45b7f,
  );

  // Tapered pinched brass wick spout for oil lamps
  const spoutGeo = new THREE.CylinderGeometry(0.008, 0.022, 0.055, 10);
  spoutGeo.rotateX(Math.PI / 2);

  // Carved Kandyan brass rooster/crest finial (Kukula) silhouette
  const crestShape = new THREE.Shape();
  crestShape.moveTo(0, 0);
  crestShape.quadraticCurveTo(0.028, 0.02, 0.032, 0.055);
  crestShape.quadraticCurveTo(0.044, 0.088, 0.022, 0.112);
  crestShape.quadraticCurveTo(0.045, 0.125, 0.028, 0.138);
  crestShape.quadraticCurveTo(0.008, 0.155, -0.004, 0.132);
  crestShape.quadraticCurveTo(-0.024, 0.128, -0.022, 0.105);
  crestShape.quadraticCurveTo(-0.045, 0.092, -0.028, 0.058);
  crestShape.quadraticCurveTo(-0.022, 0.022, 0, 0);

  const crestGeo = new THREE.ExtrudeGeometry(crestShape, {
    depth: 0.014,
    bevelEnabled: true,
    bevelThickness: 0.004,
    bevelSize: 0.004,
    bevelSegments: 2,
  });
  crestGeo.center();

  return {
    pinkPetalGeo,
    whitePetalGeo,
    sepalGeo,
    jasminePetalGeo,
    podGeo,
    stamenGeo,
    loosePetalGeo,
    spoutGeo,
    crestGeo,
    dispose: () => {
      pinkPetalGeo.dispose();
      whitePetalGeo.dispose();
      sepalGeo.dispose();
      jasminePetalGeo.dispose();
      podGeo.dispose();
      stamenGeo.dispose();
      loosePetalGeo.dispose();
      spoutGeo.dispose();
      crestGeo.dispose();
    },
  };
}

type OfferingGeoPack = ReturnType<typeof createSharedOfferingGeometries>;

/**
 * Creates a sculpted multi-whorl 3D lotus blossom (Nelum Mal) with sepals, curved petals & golden seed pod
 */
function createLotusBlossom(
  isPink: boolean,
  mats: ShrineMaterials,
  geos: OfferingGeoPack,
  scale = 1,
  openness = 1,
): THREE.Group {
  const lotus = new THREE.Group();
  const petalGeo = isPink ? geos.pinkPetalGeo : geos.whitePetalGeo;
  const petalMat = isPink ? mats.pinkLotus : mats.whiteLotus;

  // Outer green sepals
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.3;
    const s = new THREE.Mesh(geos.sepalGeo, mats.lotusLeaf);
    s.position.set(Math.cos(ang) * 0.018, 0.004, Math.sin(ang) * 0.018);
    s.rotation.order = 'YXZ';
    s.rotation.y = -ang + Math.PI / 2;
    s.rotation.x = 1.15;
    lotus.add(s);
  }

  // Outer whorl (8 cupped petals)
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.position.set(Math.cos(ang) * 0.018, 0.01, Math.sin(ang) * 0.018);
    p.rotation.order = 'YXZ';
    p.rotation.y = -ang + Math.PI / 2;
    p.rotation.x = 0.62 + openness * 0.42;
    lotus.add(p);
  }

  // Middle whorl (7 upturned petals)
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2 + 0.28;
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.scale.setScalar(0.84);
    p.position.set(Math.cos(ang) * 0.014, 0.016, Math.sin(ang) * 0.014);
    p.rotation.order = 'YXZ';
    p.rotation.y = -ang + Math.PI / 2;
    p.rotation.x = 0.38 + openness * 0.24;
    lotus.add(p);
  }

  // Inner bud whorl (5 cradling petals)
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.12;
    const p = new THREE.Mesh(petalGeo, petalMat);
    p.scale.setScalar(0.66);
    p.position.set(Math.cos(ang) * 0.009, 0.022, Math.sin(ang) * 0.009);
    p.rotation.order = 'YXZ';
    p.rotation.y = -ang + Math.PI / 2;
    p.rotation.x = 0.18 + openness * 0.14;
    lotus.add(p);
  }

  // Sculpted golden lotus seed pod (Padma Karnika) + stamen crown
  const pod = new THREE.Mesh(geos.podGeo, mats.brushedGold);
  pod.position.y = 0.016;
  lotus.add(pod);

  for (let i = 0; i < 10; i++) {
    const ang = (i / 10) * Math.PI * 2;
    const st = new THREE.Mesh(geos.stamenGeo, mats.brushedGold);
    st.position.set(Math.cos(ang) * 0.018, 0.043, Math.sin(ang) * 0.018);
    lotus.add(st);
  }

  lotus.scale.setScalar(scale);
  return lotus;
}

/**
 * Tiny 5-petal star jasmine flower (Pichcha Mal)
 */
function createJasmineBlossom(
  mats: ShrineMaterials,
  geos: OfferingGeoPack,
  scale = 1,
): THREE.Group {
  const j = new THREE.Group();
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2;
    const petal = new THREE.Mesh(geos.jasminePetalGeo, mats.jasminePetal);
    petal.rotation.order = 'YXZ';
    petal.rotation.y = -ang + Math.PI / 2;
    petal.rotation.x = 1.28;
    j.add(petal);
  }
  const core = new THREE.Mesh(geos.stamenGeo, mats.brushedGold);
  core.position.y = 0.004;
  j.add(core);
  j.scale.setScalar(scale);
  return j;
}

/**
 * Carved repousse brass lotus offering tray (Mal Wattiya) with emerald lotus-leaf liner
 */
function createBrassOfferingTray(
  radius: number,
  mats: ShrineMaterials,
): THREE.Group {
  const g = new THREE.Group();
  const trayPts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(radius * 0.56, 0),
    new THREE.Vector2(radius * 0.52, 0.014),
    new THREE.Vector2(radius * 0.65, 0.022),
    new THREE.Vector2(radius * 0.96, 0.044),
    new THREE.Vector2(radius * 1.03, 0.052),
    new THREE.Vector2(radius * 0.94, 0.056),
    new THREE.Vector2(radius * 0.72, 0.026),
    new THREE.Vector2(0, 0.022),
  ];
  const tray = new THREE.Mesh(new THREE.LatheGeometry(trayPts, 28), mats.agedBrass);
  tray.castShadow = true;
  tray.receiveShadow = true;
  g.add(tray);

  // Fresh green lotus leaf liner inside tray
  const leaf = new THREE.Mesh(
    new THREE.CircleGeometry(radius * 0.86, 22),
    mats.lotusLeaf,
  );
  leaf.rotation.x = -Math.PI / 2;
  leaf.position.y = 0.025;
  leaf.receiveShadow = true;
  g.add(leaf);

  return g;
}

/**
 * Woven jasmine garland (Mal Dama) draped gracefully across the offering altar front
 */
function createJasmineGarland(
  mats: ShrineMaterials,
  geos: OfferingGeoPack,
): THREE.Group {
  const g = new THREE.Group();
  const curve = new THREE.CatmullRomCurve3([
    new THREE.Vector3(-0.74, 0.76, 0.42),
    new THREE.Vector3(-0.38, 0.71, 0.49),
    new THREE.Vector3(0.0, 0.67, 0.51),
    new THREE.Vector3(0.38, 0.71, 0.49),
    new THREE.Vector3(0.74, 0.76, 0.42),
  ]);

  const cord = new THREE.Mesh(
    new THREE.TubeGeometry(curve, 28, 0.009, 8, false),
    mats.jasminePetal,
  );
  g.add(cord);

  // Dense row of star jasmine blossoms along the garland
  for (let i = 0; i <= 18; i++) {
    const t = i / 18;
    const pt = curve.getPointAt(t);
    const flower = createJasmineBlossom(mats, geos, 0.95 + (i % 2) * 0.16);
    flower.position.copy(pt);
    flower.rotation.set(0.95, t * 2.4, (i % 3 - 1) * 0.2);
    g.add(flower);
  }

  // Pink lotus bud tassels at left, center & right drape points
  [-0.74, 0, 0.74].forEach((tx, idx) => {
    const tassel = createLotusBlossom(idx !== 1, mats, geos, 0.55, 0.25);
    tassel.position.set(tx, idx === 1 ? 0.64 : 0.73, idx === 1 ? 0.51 : 0.43);
    tassel.rotation.x = 0.85;
    g.add(tassel);
  });

  return g;
}

/**
 * Helper to create a dual-layer flame (crisp teardrop sprite + warm soft halo)
 */
function createFlameWick(
  x: number,
  y: number,
  z: number,
  scale: number,
  phase: number,
  tex: ShrineTextures,
  parent: THREE.Group,
): FlameHandle {
  const flameMat = new THREE.SpriteMaterial({
    map: tex.flameSprite,
    color: 0xffffff,
    transparent: true,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const flame = new THREE.Sprite(flameMat);
  flame.center.set(0.5, 0.16);
  flame.position.set(x, y, z);
  flame.scale.set(0.085 * scale, 0.165 * scale, 1);
  parent.add(flame);

  const haloMat = new THREE.SpriteMaterial({
    map: tex.softGlowSprite,
    color: 0xffa638,
    transparent: true,
    opacity: 0.42,
    blending: THREE.AdditiveBlending,
    depthWrite: false,
  });
  const halo = new THREE.Sprite(haloMat);
  halo.position.set(x, y + 0.04 * scale, z);
  halo.scale.set(0.24 * scale, 0.24 * scale, 1);
  parent.add(halo);

  return {
    flame,
    halo,
    baseX: x,
    baseY: y,
    baseZ: z,
    baseScale: scale,
    phase,
  };
}

/**
 * Ornate Multi-Tier Kandyan Brass Oil Lamp (Dolosmahe Pahana) with 12 spouts, coconut oil & finial crest
 */
function createStandingBrassLamp(
  mats: ShrineMaterials,
  tex: ShrineTextures,
  geos: OfferingGeoPack,
): {
  group: THREE.Group;
  flames: FlameHandle[];
  lowerLight: THREE.PointLight;
  upperLight: THREE.PointLight;
} {
  const g = new THREE.Group();

  const lathePts: THREE.Vector2[] = [
    new THREE.Vector2(0.0, 0.0),
    new THREE.Vector2(0.27, 0.0),
    new THREE.Vector2(0.25, 0.04),
    new THREE.Vector2(0.18, 0.075),
    new THREE.Vector2(0.085, 0.13),
    new THREE.Vector2(0.056, 0.34),
    new THREE.Vector2(0.095, 0.42), // decorative turned collar 1
    new THREE.Vector2(0.052, 0.5),
    new THREE.Vector2(0.048, 0.66),
    new THREE.Vector2(0.088, 0.72), // decorative turned collar 2
    new THREE.Vector2(0.048, 0.78),
    new THREE.Vector2(0.065, 0.85),
    new THREE.Vector2(0.24, 0.91), // main 7-wick oil reservoir lip
    new THREE.Vector2(0.22, 0.95),
    new THREE.Vector2(0.055, 0.92),
    new THREE.Vector2(0.042, 1.09),
    new THREE.Vector2(0.072, 1.13),
    new THREE.Vector2(0.145, 1.2), // upper 5-wick oil reservoir lip
    new THREE.Vector2(0.132, 1.225),
    new THREE.Vector2(0.036, 1.21),
    new THREE.Vector2(0.026, 1.38),
    new THREE.Vector2(0.062, 1.43), // lotus finial shoulder
    new THREE.Vector2(0.018, 1.49),
    new THREE.Vector2(0.0, 1.52),
  ];

  const lampBody = new THREE.Mesh(
    new THREE.LatheGeometry(lathePts, 28),
    mats.agedBrass,
  );
  lampBody.castShadow = true;
  lampBody.receiveShadow = true;
  g.add(lampBody);

  // Iconic Kandyan Rooster / Crest Finial (Kukula) atop the brass spire
  const finialCrest = new THREE.Mesh(geos.crestGeo, mats.brushedGold);
  finialCrest.position.set(0, 1.58, 0);
  finialCrest.castShadow = true;
  g.add(finialCrest);

  // Glistening dark-golden coconut oil discs inside both oil basins
  const lowerOil = new THREE.Mesh(
    new THREE.CircleGeometry(0.21, 24),
    mats.coconutOil,
  );
  lowerOil.rotation.x = -Math.PI / 2;
  lowerOil.position.y = 0.935;
  g.add(lowerOil);

  const upperOil = new THREE.Mesh(
    new THREE.CircleGeometry(0.125, 20),
    mats.coconutOil,
  );
  upperOil.rotation.x = -Math.PI / 2;
  upperOil.position.y = 1.215;
  g.add(upperOil);

  // Contact shadow disc grounded under lamp
  const shadowPlane = new THREE.Mesh(
    new THREE.PlaneGeometry(0.76, 0.76),
    mats.contactShadow,
  );
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = 0.005;
  g.add(shadowPlane);

  const flames: FlameHandle[] = [];
  const wickGeo = new THREE.CylinderGeometry(0.004, 0.005, 0.028, 6);

  // 7 pinched brass wick spouts + cotton wicks + flames around main oil bowl
  for (let i = 0; i < 7; i++) {
    const ang = (i / 7) * Math.PI * 2;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);

    const spout = new THREE.Mesh(geos.spoutGeo, mats.agedBrass);
    spout.position.set(cos * 0.235, 0.945, sin * 0.235);
    spout.rotation.y = -ang + Math.PI / 2;
    g.add(spout);

    const wick = new THREE.Mesh(wickGeo, mats.jasminePetal);
    wick.position.set(cos * 0.256, 0.956, sin * 0.256);
    wick.rotation.z = -cos * 0.35;
    wick.rotation.x = sin * 0.35;
    g.add(wick);

    flames.push(
      createFlameWick(
        cos * 0.262,
        0.962,
        sin * 0.262,
        1.0,
        i * 1.15,
        tex,
        g,
      ),
    );
  }

  // 5 pinched brass wick spouts + cotton wicks + flames around upper oil tier
  for (let i = 0; i < 5; i++) {
    const ang = (i / 5) * Math.PI * 2 + 0.3;
    const cos = Math.cos(ang);
    const sin = Math.sin(ang);

    const spout = new THREE.Mesh(geos.spoutGeo, mats.agedBrass);
    spout.scale.setScalar(0.8);
    spout.position.set(cos * 0.142, 1.222, sin * 0.142);
    spout.rotation.y = -ang + Math.PI / 2;
    g.add(spout);

    const wick = new THREE.Mesh(wickGeo, mats.jasminePetal);
    wick.position.set(cos * 0.158, 1.23, sin * 0.158);
    g.add(wick);

    flames.push(
      createFlameWick(
        cos * 0.162,
        1.236,
        sin * 0.162,
        0.82,
        i * 1.45 + 2.2,
        tex,
        g,
      ),
    );
  }

  // Warm flickering point lights at lower and upper tiers
  const lowerLight = new THREE.PointLight(0xffa73b, 2.3, 8.5, 1.7);
  lowerLight.position.set(0, 1.06, 0);
  g.add(lowerLight);

  const upperLight = new THREE.PointLight(0xffb84d, 1.4, 6.0, 1.8);
  upperLight.position.set(0, 1.36, 0);
  g.add(upperLight);

  return { group: g, flames, lowerLight, upperLight };
}

/**
 * Small tabletop brass lotus oil lamp (Pahana) placed on the front corners of the Mal Asuna
 */
function createTableBrassLamp(
  mats: ShrineMaterials,
  tex: ShrineTextures,
  geos: OfferingGeoPack,
): {
  group: THREE.Group;
  flame: FlameHandle;
  light: THREE.PointLight;
} {
  const g = new THREE.Group();
  const bowlPts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0),
    new THREE.Vector2(0.055, 0),
    new THREE.Vector2(0.042, 0.014),
    new THREE.Vector2(0.018, 0.032),
    new THREE.Vector2(0.068, 0.056),
    new THREE.Vector2(0.064, 0.064),
    new THREE.Vector2(0.045, 0.042),
    new THREE.Vector2(0, 0.038),
  ];
  const body = new THREE.Mesh(new THREE.LatheGeometry(bowlPts, 20), mats.agedBrass);
  body.castShadow = true;
  g.add(body);

  const oil = new THREE.Mesh(new THREE.CircleGeometry(0.056, 16), mats.coconutOil);
  oil.rotation.x = -Math.PI / 2;
  oil.position.y = 0.054;
  g.add(oil);

  const spout = new THREE.Mesh(geos.spoutGeo, mats.agedBrass);
  spout.scale.setScalar(0.65);
  spout.position.set(0, 0.058, 0.066);
  g.add(spout);

  const wick = new THREE.Mesh(
    new THREE.CylinderGeometry(0.003, 0.004, 0.022, 6),
    mats.jasminePetal,
  );
  wick.position.set(0, 0.065, 0.078);
  wick.rotation.x = 0.35;
  g.add(wick);

  const flame = createFlameWick(0, 0.072, 0.082, 0.72, 0.8, tex, g);
  const light = new THREE.PointLight(0xffa940, 0.65, 2.8, 2.0);
  light.position.set(0, 0.14, 0.08);
  g.add(light);

  return { group: g, flame, light };
}

function attachHitProxy(
  parent: THREE.Object3D,
  size: [number, number, number],
  offset: [number, number, number],
  info: HoverTargetInfo,
  interactables: THREE.Object3D[],
) {
  const proxy = new THREE.Mesh(
    new THREE.BoxGeometry(...size),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  proxy.position.set(...offset);
  proxy.layers.set(1);
  proxy.userData.hoverInfo = info;
  parent.add(proxy);
  interactables.push(proxy);
}

export function createShrineOfferings(
  mats: ShrineMaterials,
  tex: ShrineTextures,
): ShrineOfferingsSystem {
  const group = new THREE.Group();
  const interactables: THREE.Object3D[] = [];
  const geos = createSharedOfferingGeometries();

  // 1. ANICONIC OFFERING TABLE (Mal Asuna) — clean open ebony & sandalwood threshold
  const altarGroup = new THREE.Group();
  altarGroup.position.set(0, 0, 2.65);

  const altarShadow = new THREE.Mesh(
    new THREE.PlaneGeometry(3.2, 1.55),
    mats.contactShadow,
  );
  altarShadow.rotation.x = -Math.PI / 2;
  altarShadow.position.y = 0.006;
  altarGroup.add(altarShadow);

  const altarBase = new THREE.Mesh(
    new THREE.BoxGeometry(2.55, 0.2, 1.05),
    mats.carvedGranite,
  );
  altarBase.position.y = 0.1;
  altarBase.castShadow = true;
  altarBase.receiveShadow = true;
  altarGroup.add(altarBase);

  const altarPedestal = new THREE.Mesh(
    new THREE.BoxGeometry(2.2, 0.44, 0.82),
    mats.sandalwood,
  );
  altarPedestal.position.y = 0.42;
  altarPedestal.castShadow = true;
  altarPedestal.receiveShadow = true;
  altarGroup.add(altarPedestal);

  const altarTop = new THREE.Mesh(
    new THREE.BoxGeometry(2.5, 0.1, 1.0),
    mats.darkEbonyWood,
  );
  altarTop.position.y = 0.69;
  altarTop.castShadow = true;
  altarTop.receiveShadow = true;
  altarGroup.add(altarTop);

  // Ornate brass molding rim around the Mal Asuna tabletop
  const altarBrassRim = new THREE.Mesh(
    new THREE.BoxGeometry(2.54, 0.025, 1.04),
    mats.agedBrass,
  );
  altarBrassRim.position.y = 0.65;
  altarGroup.add(altarBrassRim);

  // Ceremonial crimson altar runner cloth draped over the center
  const altarRunner = new THREE.Mesh(
    new THREE.BoxGeometry(1.18, 0.012, 1.06),
    mats.sanctuaryCurtain,
  );
  altarRunner.position.y = 0.746;
  altarRunner.receiveShadow = true;
  altarGroup.add(altarRunner);

  // Carved brass corner pilasters on the altar pedestal
  [-1.08, 1.08].forEach((cx) => {
    [-0.39, 0.39].forEach((cz) => {
      const cornerPost = new THREE.Mesh(
        new THREE.CylinderGeometry(0.032, 0.04, 0.46, 10),
        mats.agedBrass,
      );
      cornerPost.position.set(cx, 0.42, cz);
      cornerPost.castShadow = true;
      altarGroup.add(cornerPost);
    });
  });

  attachHitProxy(
    altarGroup,
    [2.6, 0.92, 1.1],
    [0, 0.48, 0],
    {
      id: 'altar',
      title: 'Mal Asuna · Aniconic Offering Table',
      hint: 'Click to offer lotus trays, jasmine garlands & petals upon the threshold',
    },
    interactables,
  );

  // 2. CEREMONIAL LOTUS TRAYS, JASMINE GARLANDS & LOOSE PETALS (3 progressive batches)
  const flowerBatches: THREE.Group[] = [];

  // Batch 1: Central repousse brass Mal Wattiya tray crowned with sculpted pink & white lotuses
  const batch1 = new THREE.Group();
  const centerTray = createBrassOfferingTray(0.32, mats);
  centerTray.position.set(0, 0.74, 0.06);
  batch1.add(centerTray);

  const centerLotusSpec: Array<[number, number, number, boolean, number, number]> = [
    [0, 0.77, 0.05, true, 1.28, 1.0],
    [-0.14, 0.77, 0.14, false, 1.08, 0.85],
    [0.14, 0.77, 0.14, false, 1.05, 0.88],
    [-0.12, 0.77, -0.06, false, 1.02, 0.65],
    [0.13, 0.77, -0.05, true, 1.04, 0.7],
  ];
  centerLotusSpec.forEach(([lx, ly, lz, isPink, sc, open]) => {
    const lotus = createLotusBlossom(isPink, mats, geos, sc, open);
    lotus.position.set(lx, ly, lz);
    lotus.rotation.set((lz - 0.05) * 0.8, lx * 2.5, -lx * 0.7);
    batch1.add(lotus);
  });

  // Ring of fresh jasmine blossoms tucked around the central tray
  for (let i = 0; i < 8; i++) {
    const ang = (i / 8) * Math.PI * 2;
    const j = createJasmineBlossom(mats, geos, 1.15);
    j.position.set(Math.cos(ang) * 0.24, 0.775, 0.06 + Math.sin(ang) * 0.24);
    j.rotation.set(Math.sin(ang) * 0.25, ang, -Math.cos(ang) * 0.25);
    batch1.add(j);
  }
  altarGroup.add(batch1);
  flowerBatches.push(batch1);

  // Batch 2: Flanking twin brass lotus trays + woven Mal Dama jasmine garland along the front edge
  const batch2 = new THREE.Group();
  [-0.56, 0.56].forEach((tx, sideIdx) => {
    const sideTray = createBrassOfferingTray(0.21, mats);
    sideTray.position.set(tx, 0.74, 0.14);
    batch2.add(sideTray);

    const mainFlower = createLotusBlossom(sideIdx === 0, mats, geos, 1.12, 0.92);
    mainFlower.position.set(tx, 0.77, 0.13);
    batch2.add(mainFlower);

    const budA = createLotusBlossom(sideIdx !== 0, mats, geos, 0.86, 0.42);
    budA.position.set(tx - 0.09, 0.768, 0.2);
    budA.rotation.x = 0.22;
    batch2.add(budA);

    const budB = createLotusBlossom(sideIdx === 0, mats, geos, 0.82, 0.55);
    budB.position.set(tx + 0.09, 0.768, 0.08);
    budB.rotation.z = -0.18;
    batch2.add(budB);
  });
  batch2.add(createJasmineGarland(mats, geos));
  altarGroup.add(batch2);
  flowerBatches.push(batch2);

  // Batch 3: Full Puja Abundance — outer jasmine & lotus clusters + scattered loose petals via InstancedMesh
  const batch3 = new THREE.Group();
  const extraFlowers: Array<[number, number, boolean, number, number]> = [
    [-0.84, -0.08, true, 1.05, 0.85],
    [-0.78, 0.25, false, 0.95, 0.72],
    [0.74, -0.12, false, 1.02, 0.82],
    [0.68, 0.28, true, 0.92, 0.78],
    [-0.3, 0.31, true, 0.88, 0.95],
    [0.3, 0.31, false, 0.88, 0.95],
  ];
  extraFlowers.forEach(([fx, fz, isPink, sc, open]) => {
    const lotus = createLotusBlossom(isPink, mats, geos, sc, open);
    lotus.position.set(fx, 0.742, fz);
    lotus.rotation.y = fx * 2.1;
    batch3.add(lotus);
  });

  // Scattered loose lotus petals across the dark ebony tabletop (InstancedMesh)
  const petalCount = 34;
  const scatteredPetals = new THREE.InstancedMesh(
    geos.loosePetalGeo,
    mats.pinkLotus,
    petalCount,
  );
  const dummy = new THREE.Object3D();
  for (let i = 0; i < petalCount; i++) {
    const px = Math.sin(i * 17.3) * 0.92;
    const pz = Math.cos(i * 9.7) * 0.34 + 0.05;
    dummy.position.set(px, 0.744 + (i % 3) * 0.001, pz);
    dummy.rotation.set(Math.PI / 2 - 0.12, i * 1.9, (i % 4) * 0.2);
    dummy.scale.setScalar(0.85 + (i % 5) * 0.08);
    dummy.updateMatrix();
    scatteredPetals.setMatrixAt(i, dummy.matrix);
  }
  scatteredPetals.instanceMatrix.needsUpdate = true;
  scatteredPetals.computeBoundingSphere();
  batch3.add(scatteredPetals);

  altarGroup.add(batch3);
  flowerBatches.push(batch3);

  flowerBatches.forEach((b) => {
    b.scale.setScalar(0.001);
    b.visible = false;
  });

  // 3. ORNATE BRASS INCENSE CENSER (Suwanda Dum Kabala) & CURLING SMOKE RIBBONS
  const censerGroup = new THREE.Group();
  censerGroup.position.set(1.02, 0.74, 0.06);

  // Brass saucer tray beneath the censer + sandalwood stick rest
  const saucer = new THREE.Mesh(
    new THREE.LatheGeometry(
      [
        new THREE.Vector2(0, 0),
        new THREE.Vector2(0.16, 0),
        new THREE.Vector2(0.18, 0.016),
        new THREE.Vector2(0.14, 0.018),
        new THREE.Vector2(0, 0.01),
      ],
      24,
    ),
    mats.agedBrass,
  );
  saucer.receiveShadow = true;
  censerGroup.add(saucer);

  // Carved Kandyan multi-ring brass incense burner body
  const censerPts: THREE.Vector2[] = [
    new THREE.Vector2(0, 0.01),
    new THREE.Vector2(0.095, 0.01),
    new THREE.Vector2(0.082, 0.032),
    new THREE.Vector2(0.042, 0.065),
    new THREE.Vector2(0.062, 0.085), // waist ring
    new THREE.Vector2(0.046, 0.102),
    new THREE.Vector2(0.128, 0.148), // gadrooned ash bowl
    new THREE.Vector2(0.145, 0.182), // flared rim
    new THREE.Vector2(0.125, 0.19),
    new THREE.Vector2(0.105, 0.16),
    new THREE.Vector2(0, 0.148),
  ];
  const censerBody = new THREE.Mesh(
    new THREE.LatheGeometry(censerPts, 24),
    mats.agedBrass,
  );
  censerBody.castShadow = true;
  censerBody.receiveShadow = true;
  censerGroup.add(censerBody);

  // Twin side brass ring handles on the censer
  [-1, 1].forEach((side) => {
    const handle = new THREE.Mesh(
      new THREE.TorusGeometry(0.026, 0.0055, 8, 16),
      mats.brushedGold,
    );
    handle.position.set(side * 0.135, 0.158, 0);
    handle.rotation.y = Math.PI / 2;
    censerGroup.add(handle);
  });

  // Bed of pale sandalwood ash + glowing charcoal coal inside bowl
  const ashMound = new THREE.Mesh(
    new THREE.SphereGeometry(0.105, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.45),
    mats.incenseAsh,
  );
  ashMound.scale.set(1, 0.42, 1);
  ashMound.position.y = 0.148;
  censerGroup.add(ashMound);

  const coalMesh = new THREE.Mesh(
    new THREE.DodecahedronGeometry(0.026, 0),
    mats.charcoalEmber,
  );
  coalMesh.position.set(0, 0.188, 0);
  censerGroup.add(coalMesh);

  // 7 Sandalwood incense sticks with ash collars and glowing orange embers
  const emberMat = new THREE.MeshBasicMaterial({ color: 0xff621a });
  const embers: THREE.Mesh[] = [];
  const emberPositions: Array<[number, number, number]> = [];
  for (let s = 0; s < 7; s++) {
    const ang = (s / 7) * Math.PI * 2 + 0.2;
    const tilt = 0.16 + (s % 2) * 0.08;
    const stickHolder = new THREE.Group();
    stickHolder.position.set(Math.cos(ang) * 0.025, 0.175, Math.sin(ang) * 0.025);
    stickHolder.rotation.order = 'YXZ';
    stickHolder.rotation.y = ang;
    stickHolder.rotation.x = tilt;

    const stick = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0038, 0.0042, 0.28, 6),
      mats.sandalwood,
    );
    stick.position.y = 0.14;
    stickHolder.add(stick);

    const ashTip = new THREE.Mesh(
      new THREE.CylinderGeometry(0.0036, 0.0038, 0.028, 6),
      mats.incenseAsh,
    );
    ashTip.position.y = 0.284;
    stickHolder.add(ashTip);

    const ember = new THREE.Mesh(new THREE.SphereGeometry(0.0062, 8, 8), emberMat);
    ember.position.y = 0.298;
    stickHolder.add(ember);
    embers.push(ember);

    censerGroup.add(stickHolder);

    // Record approximate local tip position inside censerGroup for smoke emission
    emberPositions.push([
      Math.cos(ang) * 0.025 + Math.sin(ang) * Math.sin(tilt) * 0.3,
      0.175 + Math.cos(tilt) * 0.3,
      Math.sin(ang) * 0.025 + Math.cos(ang) * Math.sin(tilt) * 0.3,
    ]);
  }

  // Soft warm ember light pulsing on the censer
  const censerLight = new THREE.PointLight(0xff6b24, 0.45, 2.2, 2.0);
  censerLight.position.set(0, 0.32, 0);
  censerGroup.add(censerLight);

  // Silky curling smoke ribbons (36 rotating wisps using procedural smokeWisp texture)
  const smokeCount = 36;
  const smokeSprites: THREE.Sprite[] = [];
  const smokeMeta: Array<{
    phase: number;
    speed: number;
    drift: number;
    spin: number;
    originIdx: number;
  }> = [];
  const smokeMatBase = new THREE.SpriteMaterial({
    map: tex.smokeWisp,
    color: 0xe8ece8,
    transparent: true,
    opacity: 0.26,
    depthWrite: false,
  });

  for (let i = 0; i < smokeCount; i++) {
    const sp = new THREE.Sprite(smokeMatBase.clone());
    sp.position.set(0, 0.45, 0);
    sp.scale.set(0.06, 0.06, 1);
    censerGroup.add(sp);
    smokeSprites.push(sp);
    smokeMeta.push({
      phase: i / smokeCount,
      speed: 0.16 + (i % 5) * 0.022,
      drift: i * 1.15,
      spin: (i % 2 === 0 ? 1 : -1) * (0.35 + (i % 3) * 0.15),
      originIdx: i % emberPositions.length,
    });
  }

  attachHitProxy(
    censerGroup,
    [0.46, 0.62, 0.46],
    [0, 0.28, 0],
    {
      id: 'censer',
      title: 'Suwanda Dum · Sandalwood Incense',
      hint: 'Click to kindle or extinguish fragrant sandalwood incense',
    },
    interactables,
  );

  altarGroup.add(censerGroup);

  // 4. TWIN TABLETOP BRASS OIL LAMPS (at front left & right corners of Mal Asuna)
  const tableLampLeft = createTableBrassLamp(mats, tex, geos);
  tableLampLeft.group.position.set(-1.08, 0.74, 0.32);
  altarGroup.add(tableLampLeft.group);

  const tableLampRight = createTableBrassLamp(mats, tex, geos);
  tableLampRight.group.position.set(1.08, 0.74, 0.32);
  altarGroup.add(tableLampRight.group);

  [tableLampLeft.group, tableLampRight.group].forEach((tl) => {
    attachHitProxy(
      tl,
      [0.24, 0.26, 0.24],
      [0, 0.12, 0],
      {
        id: 'lamps',
        title: 'Pahana · Ceremonial Coconut-Oil Lamp',
        hint: 'Click to light or dim the sanctuary oil lamps',
      },
      interactables,
    );
  });

  group.add(altarGroup);

  // 5. TWIN STANDING BRASS OIL LAMPS (Dolosmahe Pahan — 12 flames each!)
  const leftLamp = createStandingBrassLamp(mats, tex, geos);
  leftLamp.group.position.set(-2.12, 0, 2.42);
  group.add(leftLamp.group);

  const rightLamp = createStandingBrassLamp(mats, tex, geos);
  rightLamp.group.position.set(2.12, 0, 2.42);
  group.add(rightLamp.group);

  [leftLamp.group, rightLamp.group].forEach((lg) => {
    attachHitProxy(
      lg,
      [0.72, 1.68, 0.72],
      [0, 0.84, 0],
      {
        id: 'lamps',
        title: 'Dolosmahe Pahan · Standing Brass Oil Lamps',
        hint: 'Click to light or dim the twin 12-wick ceremonial oil lamps',
      },
      interactables,
    );
  });

  // 6. RAYCAST PROXIES FOR SANCTUM PORTAL & GOLDEN CANOPY
  const doorsProxy = new THREE.Mesh(
    new THREE.BoxGeometry(2.8, 2.5, 0.4),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  doorsProxy.position.set(0, 1.74, -0.7);
  doorsProxy.layers.set(1);
  doorsProxy.userData.hoverInfo = {
    id: 'doors',
    title: 'Handun Mandapaya · Embroidered Sanctuary Veil & Tusks',
    hint: 'Crimson brocade Karanduwa tapestry framed by ivory tusks, brass fence, and painted Pekada brackets',
  } satisfies HoverTargetInfo;
  group.add(doorsProxy);
  interactables.push(doorsProxy);

  const canopyProxy = new THREE.Mesh(
    new THREE.BoxGeometry(6.6, 0.5, 4.6),
    new THREE.MeshBasicMaterial({ visible: false }),
  );
  canopyProxy.position.set(0, 9.85, -1.25);
  canopyProxy.layers.set(1);
  canopyProxy.userData.hoverInfo = {
    id: 'canopy',
    title: 'Ran Viyana · Elevated Golden Canopy',
    hint: 'Twenty-four gilded lotus coffers suspended beneath the open sky',
  } satisfies HoverTargetInfo;
  group.add(canopyProxy);
  interactables.push(canopyProxy);

  // Runtime animation state
  let lampIntensity = 1;
  let incenseOpacity = 1;

  const animateFlameGroup = (
    flames: FlameHandle[],
    elapsed: number,
    intensity: number,
    breezeOffset: number,
  ) => {
    flames.forEach((fh) => {
      const active = intensity > 0.02;
      fh.flame.visible = active;
      fh.halo.visible = active;
      if (!active) return;

      const wave =
        Math.sin(elapsed * 8.5 + fh.phase + breezeOffset) * 0.11 +
        Math.cos(elapsed * 14.3 + fh.phase * 1.7) * 0.06;
      const swayX = Math.sin(elapsed * 4.2 + fh.phase) * 0.004;
      const stretchY = 1 + wave * 1.15;
      const widthX = 1 - wave * 0.35;

      fh.flame.position.set(fh.baseX + swayX, fh.baseY, fh.baseZ);
      fh.flame.scale.set(
        0.085 * fh.baseScale * intensity * widthX,
        0.165 * fh.baseScale * intensity * stretchY,
        1,
      );
      (fh.flame.material as THREE.SpriteMaterial).rotation = -swayX * 18;

      const haloPulse = 0.92 + wave * 0.6;
      fh.halo.scale.setScalar(0.24 * fh.baseScale * intensity * haloPulse);
      (fh.halo.material as THREE.SpriteMaterial).opacity = 0.4 * intensity;
    });
  };

  return {
    group,
    interactables,
    update: (elapsed, delta, lampsLit, incenseLit, flowersOffered) => {
      const targetLamp = lampsLit ? 1 : 0;
      lampIntensity = THREE.MathUtils.damp(lampIntensity, targetLamp, 5, delta);

      const flickerA = 0.88 + Math.sin(elapsed * 7.3) * 0.08 + Math.cos(elapsed * 13.1) * 0.05;
      const flickerB = 0.9 + Math.cos(elapsed * 6.8 + 1.2) * 0.08 + Math.sin(elapsed * 11.7) * 0.05;

      leftLamp.lowerLight.intensity = lampIntensity * 2.35 * flickerA;
      leftLamp.upperLight.intensity = lampIntensity * 1.45 * flickerA;
      rightLamp.lowerLight.intensity = lampIntensity * 2.35 * flickerB;
      rightLamp.upperLight.intensity = lampIntensity * 1.45 * flickerB;

      tableLampLeft.light.intensity = lampIntensity * 0.72 * flickerA;
      tableLampRight.light.intensity = lampIntensity * 0.72 * flickerB;

      animateFlameGroup(leftLamp.flames, elapsed, lampIntensity, 0);
      animateFlameGroup(rightLamp.flames, elapsed, lampIntensity, 1.9);
      animateFlameGroup(
        [tableLampLeft.flame, tableLampRight.flame],
        elapsed,
        lampIntensity,
        0.7,
      );

      // Incense embers, coal pulse & silky curling smoke ribbons
      incenseOpacity = THREE.MathUtils.damp(incenseOpacity, incenseLit ? 1 : 0, 4, delta);
      const emberPulse = 0.85 + Math.sin(elapsed * 5.2) * 0.15;
      embers.forEach((e) => {
        e.visible = incenseOpacity > 0.05;
        e.scale.setScalar(emberPulse);
      });
      censerLight.intensity = incenseOpacity * 0.42 * emberPulse;
      mats.charcoalEmber.emissiveIntensity = incenseOpacity * 1.45 * emberPulse;

      smokeSprites.forEach((sp, idx) => {
        const meta = smokeMeta[idx];
        const age = (elapsed * meta.speed + meta.phase) % 1;
        const origin = emberPositions[meta.originIdx];

        // Tight laminar trail right off the stick tip, curling gracefully into wider fragrant plumes
        const curlEnvelope = Math.pow(age, 1.35);
        const height = origin[1] + age * 2.65;
        const swayX =
          origin[0] +
          Math.sin(elapsed * 1.05 + meta.drift + age * 5.2) * (0.015 + curlEnvelope * 0.24);
        const swayZ =
          origin[2] +
          Math.cos(elapsed * 0.82 + meta.drift + age * 4.1) * (0.012 + curlEnvelope * 0.18);

        sp.position.set(swayX, height, swayZ);
        const size = 0.032 + Math.pow(age, 0.85) * 0.36;
        sp.scale.set(size, size * 1.35, 1);

        const mat = sp.material as THREE.SpriteMaterial;
        mat.rotation = meta.drift + elapsed * meta.spin + age * 1.6;
        mat.opacity = incenseOpacity * Math.sin(Math.pow(age, 0.72) * Math.PI) * 0.34;
        sp.visible = mat.opacity > 0.005;
      });

      // Smoothly bloom offered flower trays, garlands & loose petals
      flowerBatches.forEach((batch, idx) => {
        const active = idx < flowersOffered;
        if (active) batch.visible = true;
        const cur = batch.scale.x;
        const next = THREE.MathUtils.damp(cur, active ? 1 : 0.001, 6, delta);
        batch.scale.setScalar(next);
        if (!active && next < 0.01) batch.visible = false;
      });
    },
    dispose: () => {
      geos.dispose();
      emberMat.dispose();
      smokeMatBase.dispose();
      smokeSprites.forEach((s) => (s.material as THREE.Material).dispose());
      [
        ...leftLamp.flames,
        ...rightLamp.flames,
        tableLampLeft.flame,
        tableLampRight.flame,
      ].forEach((fh) => {
        (fh.flame.material as THREE.Material).dispose();
        (fh.halo.material as THREE.Material).dispose();
      });
    },
  };
}
