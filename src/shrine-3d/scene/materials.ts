import * as THREE from 'three';
import type { ShrineTextures } from './textures';

export interface ShrineMaterials {
  courtyardStone: THREE.MeshStandardMaterial;
  courtyardStoneFade: THREE.MeshStandardMaterial;
  carvedGranite: THREE.MeshStandardMaterial;
  darkEbonyWood: THREE.MeshStandardMaterial;
  sandalwood: THREE.MeshStandardMaterial;
  sandalwoodDoor: THREE.MeshStandardMaterial;
  teakCoffer: THREE.MeshStandardMaterial;
  limePlaster: THREE.MeshStandardMaterial;
  liyawelaMural: THREE.MeshStandardMaterial;
  terracottaTile: THREE.MeshStandardMaterial;
  lacquerSpindle: THREE.MeshPhysicalMaterial;
  ebonyRail: THREE.MeshPhysicalMaterial;
  brushedGold: THREE.MeshPhysicalMaterial;
  trussGold: THREE.MeshStandardMaterial;
  brassValance: THREE.MeshStandardMaterial;
  agedBrass: THREE.MeshPhysicalMaterial;
  greenLattice: THREE.MeshStandardMaterial;
  foliageLeaf: THREE.MeshStandardMaterial;
  palmTrunk: THREE.MeshStandardMaterial;
  whiteLotus: THREE.MeshPhysicalMaterial;
  pinkLotus: THREE.MeshPhysicalMaterial;
  jasminePetal: THREE.MeshPhysicalMaterial;
  lotusLeaf: THREE.MeshStandardMaterial;
  coconutOil: THREE.MeshPhysicalMaterial;
  incenseAsh: THREE.MeshStandardMaterial;
  charcoalEmber: THREE.MeshStandardMaterial;
  contactShadow: THREE.MeshBasicMaterial;
  sanctuaryCurtain: THREE.MeshPhysicalMaterial;
  pekadaPainted: THREE.MeshStandardMaterial;
  dwarpalaPilaster: THREE.MeshStandardMaterial;
  buddhistFlag: THREE.MeshStandardMaterial;
  ivoryTusk: THREE.MeshPhysicalMaterial;
  sandakadaPahana: THREE.MeshStandardMaterial;
  lanternGlass: THREE.MeshStandardMaterial;
  prayerCarpet: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function createShrineMaterials(tex: ShrineTextures): ShrineMaterials {
  const courtyardStone = new THREE.MeshStandardMaterial({
    map: tex.courtyardStone,
    bumpMap: tex.courtyardStoneBump,
    bumpScale: 0.03,
    roughness: 0.86,
    metalness: 0.04,
  });

  const courtyardStoneFade = new THREE.MeshStandardMaterial({
    map: tex.courtyardStone,
    bumpMap: tex.courtyardStoneBump,
    bumpScale: 0.03,
    roughness: 0.86,
    metalness: 0.04,
    transparent: true,
    depthWrite: false,
  });
  courtyardStoneFade.onBeforeCompile = (shader) => {
    shader.vertexShader = shader.vertexShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vFloorWorldPos;',
      )
      .replace(
        '#include <begin_vertex>',
        '#include <begin_vertex>\nvFloorWorldPos = (modelMatrix * vec4(transformed, 1.0)).xyz;',
      );
    shader.fragmentShader = shader.fragmentShader
      .replace(
        '#include <common>',
        '#include <common>\nvarying vec3 vFloorWorldPos;',
      )
      .replace(
        '#include <map_fragment>',
        `#include <map_fragment>
        float radialDist = length(vFloorWorldPos.xz - vec2(0.0, 1.6));
        diffuseColor.a *= smoothstep(31.0, 11.4, radialDist);`,
      );
  };

  const carvedGranite = new THREE.MeshStandardMaterial({
    color: 0x6f675d,
    bumpMap: tex.courtyardStoneBump,
    bumpScale: 0.025,
    roughness: 0.84,
    metalness: 0.05,
  });

  const darkEbonyWood = new THREE.MeshStandardMaterial({
    color: 0x2a1d14,
    roughness: 0.68,
    metalness: 0.06,
  });

  const sandalwood = new THREE.MeshStandardMaterial({
    color: 0x8b6239,
    roughness: 0.56,
    metalness: 0.05,
  });

  const sandalwoodDoor = new THREE.MeshStandardMaterial({
    map: tex.sandalwoodDoors,
    bumpMap: tex.sandalwoodDoorBump,
    bumpScale: 0.04,
    roughness: 0.48,
    metalness: 0.14,
  });

  const teakCoffer = new THREE.MeshStandardMaterial({
    color: 0x6b2f1b,
    roughness: 0.52,
    metalness: 0.08,
  });

  const limePlaster = new THREE.MeshStandardMaterial({
    color: 0xe9e1cf,
    roughness: 0.92,
    metalness: 0.0,
  });

  const liyawelaMural = new THREE.MeshStandardMaterial({
    map: tex.liyawelaMural,
    roughness: 0.85,
    metalness: 0.04,
  });

  const terracottaTile = new THREE.MeshStandardMaterial({
    map: tex.terracottaTiles,
    bumpMap: tex.terracottaBump,
    bumpScale: 0.05,
    roughness: 0.78,
    metalness: 0.04,
  });

  const lacquerSpindle = new THREE.MeshPhysicalMaterial({
    map: tex.lacquerSpindle,
    roughness: 0.28,
    metalness: 0.08,
    clearcoat: 0.85,
    clearcoatRoughness: 0.18,
  });

  const ebonyRail = new THREE.MeshPhysicalMaterial({
    color: 0x1d261f,
    roughness: 0.34,
    metalness: 0.08,
    clearcoat: 0.6,
    clearcoatRoughness: 0.25,
  });

  const brushedGold = new THREE.MeshPhysicalMaterial({
    color: 0xf2c24f,
    roughness: 0.22,
    metalness: 0.92,
    anisotropy: 0.75,
    clearcoat: 0.35,
    clearcoatRoughness: 0.2,
    emissive: new THREE.Color(0x3a2404),
    emissiveIntensity: 0.35,
  });

  const trussGold = new THREE.MeshStandardMaterial({
    color: 0xe6b532,
    roughness: 0.32,
    metalness: 0.72,
    emissive: new THREE.Color(0x281902),
    emissiveIntensity: 0.2,
  });

  const brassValance = new THREE.MeshStandardMaterial({
    map: tex.brassValanceMap,
    alphaMap: tex.brassValanceAlpha,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.28,
    metalness: 0.86,
  });

  const agedBrass = new THREE.MeshPhysicalMaterial({
    color: 0xd9a742,
    roughness: 0.24,
    metalness: 0.9,
    clearcoat: 0.25,
  });

  const greenLattice = new THREE.MeshStandardMaterial({
    map: tex.greenLatticeMap,
    alphaMap: tex.greenLatticeAlpha,
    alphaTest: 0.45,
    side: THREE.DoubleSide,
    roughness: 0.7,
    metalness: 0.1,
  });

  const foliageLeaf = new THREE.MeshStandardMaterial({
    color: 0x2f5e2c,
    roughness: 0.62,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const palmTrunk = new THREE.MeshStandardMaterial({
    color: 0x625a46,
    roughness: 0.88,
    metalness: 0.0,
  });

  const whiteLotus = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.38,
    metalness: 0.0,
    sheen: 0.72,
    sheenRoughness: 0.42,
    sheenColor: new THREE.Color(0xfff4d9),
    emissive: new THREE.Color(0x282117),
    emissiveIntensity: 0.16,
    side: THREE.DoubleSide,
  });

  const pinkLotus = new THREE.MeshPhysicalMaterial({
    color: 0xffffff,
    vertexColors: true,
    roughness: 0.4,
    metalness: 0.0,
    sheen: 0.75,
    sheenRoughness: 0.4,
    sheenColor: new THREE.Color(0xffcadb),
    emissive: new THREE.Color(0x30141f),
    emissiveIntensity: 0.18,
    side: THREE.DoubleSide,
  });

  const jasminePetal = new THREE.MeshPhysicalMaterial({
    color: 0xfefcf5,
    roughness: 0.36,
    metalness: 0.0,
    sheen: 0.65,
    sheenRoughness: 0.35,
    sheenColor: new THREE.Color(0xfff9e6),
    emissive: new THREE.Color(0x262216),
    emissiveIntensity: 0.14,
    side: THREE.DoubleSide,
  });

  const lotusLeaf = new THREE.MeshStandardMaterial({
    color: 0x355c31,
    roughness: 0.52,
    metalness: 0.04,
    side: THREE.DoubleSide,
  });

  const coconutOil = new THREE.MeshPhysicalMaterial({
    color: 0x5c340b,
    roughness: 0.06,
    metalness: 0.08,
    clearcoat: 1.0,
    clearcoatRoughness: 0.05,
    emissive: new THREE.Color(0x3d1e04),
    emissiveIntensity: 0.32,
  });

  const incenseAsh = new THREE.MeshStandardMaterial({
    color: 0xa69f95,
    roughness: 0.96,
    metalness: 0.0,
  });

  const charcoalEmber = new THREE.MeshStandardMaterial({
    color: 0x261c17,
    roughness: 0.85,
    metalness: 0.05,
    emissive: new THREE.Color(0xff4c0a),
    emissiveIntensity: 1.4,
  });

  const contactShadow = new THREE.MeshBasicMaterial({
    map: tex.contactShadow,
    transparent: true,
    depthWrite: false,
    opacity: 0.65,
  });

  const sanctuaryCurtain = new THREE.MeshPhysicalMaterial({
    map: tex.sanctuaryCurtain,
    roughness: 0.74,
    metalness: 0.05,
    sheen: 0.6,
    sheenRoughness: 0.5,
    sheenColor: new THREE.Color(0xf2ba57),
  });

  const pekadaPainted = new THREE.MeshStandardMaterial({
    map: tex.pekadaPainted,
    roughness: 0.54,
    metalness: 0.12,
  });

  const dwarpalaPilaster = new THREE.MeshStandardMaterial({
    map: tex.dwarpalaPilaster,
    roughness: 0.78,
    metalness: 0.05,
  });

  const buddhistFlag = new THREE.MeshStandardMaterial({
    map: tex.buddhistFlag,
    roughness: 0.74,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });

  const ivoryTusk = new THREE.MeshPhysicalMaterial({
    color: 0xf4ebd3,
    roughness: 0.24,
    metalness: 0.02,
    clearcoat: 0.75,
    clearcoatRoughness: 0.18,
  });

  const sandakadaPahana = new THREE.MeshStandardMaterial({
    map: tex.sandakadaPahanaMap,
    alphaMap: tex.sandakadaPahanaAlpha,
    alphaTest: 0.45,
    roughness: 0.82,
    metalness: 0.04,
    polygonOffset: true,
    polygonOffsetFactor: -1,
    polygonOffsetUnits: -1,
  });

  const lanternGlass = new THREE.MeshStandardMaterial({
    map: tex.lanternGlass,
    emissiveMap: tex.lanternGlass,
    emissive: new THREE.Color(0xffbd52),
    emissiveIntensity: 1.55,
    roughness: 0.28,
    metalness: 0.12,
  });

  const prayerCarpet = new THREE.MeshStandardMaterial({
    color: 0xa11e14,
    roughness: 0.9,
    metalness: 0.02,
  });

  const all = [
    courtyardStone,
    courtyardStoneFade,
    carvedGranite,
    darkEbonyWood,
    sandalwood,
    sandalwoodDoor,
    teakCoffer,
    limePlaster,
    liyawelaMural,
    terracottaTile,
    lacquerSpindle,
    ebonyRail,
    brushedGold,
    trussGold,
    brassValance,
    agedBrass,
    greenLattice,
    foliageLeaf,
    palmTrunk,
    whiteLotus,
    pinkLotus,
    jasminePetal,
    lotusLeaf,
    coconutOil,
    incenseAsh,
    charcoalEmber,
    contactShadow,
    sanctuaryCurtain,
    pekadaPainted,
    dwarpalaPilaster,
    buddhistFlag,
    ivoryTusk,
    sandakadaPahana,
    lanternGlass,
    prayerCarpet,
  ];

  return {
    courtyardStone,
    courtyardStoneFade,
    carvedGranite,
    darkEbonyWood,
    sandalwood,
    sandalwoodDoor,
    teakCoffer,
    limePlaster,
    liyawelaMural,
    terracottaTile,
    lacquerSpindle,
    ebonyRail,
    brushedGold,
    trussGold,
    brassValance,
    agedBrass,
    greenLattice,
    foliageLeaf,
    palmTrunk,
    whiteLotus,
    pinkLotus,
    jasminePetal,
    lotusLeaf,
    coconutOil,
    incenseAsh,
    charcoalEmber,
    contactShadow,
    sanctuaryCurtain,
    pekadaPainted,
    dwarpalaPilaster,
    buddhistFlag,
    ivoryTusk,
    sandakadaPahana,
    lanternGlass,
    prayerCarpet,
    dispose: () => all.forEach((m) => m.dispose()),
  };
}
