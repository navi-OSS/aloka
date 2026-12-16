import * as THREE from 'three';
import type { TimeOfDay } from '../types/shrine';

export interface SkyAndLightingRig {
  update: (elapsed: number, delta: number, preset: TimeOfDay) => void;
  dispose: () => void;
}

interface PresetValues {
  zenith: THREE.Color;
  horizon: THREE.Color;
  nadir: THREE.Color;
  fog: THREE.Color;
  sunColor: THREE.Color;
  sunIntensity: number;
  sunPos: THREE.Vector3;
  hemiSky: THREE.Color;
  hemiGround: THREE.Color;
  hemiIntensity: number;
  uplightColor: THREE.Color;
  uplightIntensity: number;
  canopyGlowIntensity: number;
  cloudOpacity: number;
  starOpacity: number;
  exposure: number;
}

const PRESETS: Record<TimeOfDay, PresetValues> = {
  dawn: {
    zenith: new THREE.Color('#273b66'),
    horizon: new THREE.Color('#e8a67d'),
    nadir: new THREE.Color('#75575b'),
    fog: new THREE.Color('#df9e78'),
    sunColor: new THREE.Color('#ffbe86'),
    sunIntensity: 1.55,
    sunPos: new THREE.Vector3(-12, 9, 10),
    hemiSky: new THREE.Color('#b6c2e8'),
    hemiGround: new THREE.Color('#664b35'),
    hemiIntensity: 0.72,
    uplightColor: new THREE.Color('#ffae4d'),
    uplightIntensity: 1.8,
    canopyGlowIntensity: 2.2,
    cloudOpacity: 0.48,
    starOpacity: 0.25,
    exposure: 1.05,
  },
  day: {
    zenith: new THREE.Color('#1964b8'),
    horizon: new THREE.Color('#9bd0f7'),
    nadir: new THREE.Color('#72a8d8'),
    fog: new THREE.Color('#97ccf4'),
    sunColor: new THREE.Color('#fff4df'),
    sunIntensity: 2.6,
    sunPos: new THREE.Vector3(9, 20, 11),
    hemiSky: new THREE.Color('#9ad0ff'),
    hemiGround: new THREE.Color('#7a654a'),
    hemiIntensity: 0.92,
    uplightColor: new THREE.Color('#ffc975'),
    uplightIntensity: 0.65,
    canopyGlowIntensity: 1.2,
    cloudOpacity: 0.82,
    starOpacity: 0.0,
    exposure: 1.08,
  },
  dusk: {
    zenith: new THREE.Color('#0f2357'),
    horizon: new THREE.Color('#2c529e'),
    nadir: new THREE.Color('#132247'),
    fog: new THREE.Color('#274a8f'),
    sunColor: new THREE.Color('#90a6df'),
    sunIntensity: 0.72,
    sunPos: new THREE.Vector3(-10, 12, 12),
    hemiSky: new THREE.Color('#3958a1'),
    hemiGround: new THREE.Color('#3b2817'),
    hemiIntensity: 0.56,
    uplightColor: new THREE.Color('#ffb347'),
    uplightIntensity: 3.4,
    canopyGlowIntensity: 4.5,
    cloudOpacity: 0.2,
    starOpacity: 0.6,
    exposure: 1.12,
  },
  night: {
    zenith: new THREE.Color('#030612'),
    horizon: new THREE.Color('#0d162c'),
    nadir: new THREE.Color('#050914'),
    fog: new THREE.Color('#0c1529'),
    sunColor: new THREE.Color('#7b94c7'),
    sunIntensity: 0.42,
    sunPos: new THREE.Vector3(6, 18, 9),
    hemiSky: new THREE.Color('#1e2c4f'),
    hemiGround: new THREE.Color('#2e1c0e'),
    hemiIntensity: 0.36,
    uplightColor: new THREE.Color('#ffad3b'),
    uplightIntensity: 4.4,
    canopyGlowIntensity: 5.8,
    cloudOpacity: 0.0,
    starOpacity: 1.0,
    exposure: 1.16,
  },
};

export function createSkyAndLighting(
  scene: THREE.Scene,
  renderer: THREE.WebGLRenderer,
  isSoftwareGl: boolean,
): SkyAndLightingRig {
  const init = PRESETS.dusk;
  scene.fog = new THREE.FogExp2(init.fog.getHex(), 0.015);

  // 1. Custom 360-degree Atmospheric Sky Dome (gradient + horizon clouds + stars)
  const skyUniforms = {
    uTopColor: { value: init.zenith.clone() },
    uBottomColor: { value: init.horizon.clone() },
    uNadirColor: { value: init.nadir.clone() },
    uTime: { value: 0 },
    uCloudOpacity: { value: init.cloudOpacity },
    uStarOpacity: { value: init.starOpacity },
  };

  const skyMat = new THREE.ShaderMaterial({
    uniforms: skyUniforms,
    side: THREE.BackSide,
    depthWrite: false,
    vertexShader: `
      varying vec3 vWorldPos;
      void main() {
        vec4 wp = modelMatrix * vec4(position, 1.0);
        vWorldPos = wp.xyz;
        gl_Position = projectionMatrix * viewMatrix * wp;
      }
    `,
    fragmentShader: `
      uniform vec3 uTopColor;
      uniform vec3 uBottomColor;
      uniform vec3 uNadirColor;
      uniform float uTime;
      uniform float uCloudOpacity;
      uniform float uStarOpacity;
      varying vec3 vWorldPos;

      float hash(vec2 p) {
        return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
      }

      float noise(vec2 p) {
        vec2 i = floor(p);
        vec2 f = fract(p);
        vec2 u = f * f * (3.0 - 2.0 * f);
        return mix(
          mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
          mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
          u.y
        );
      }

      float fbm(vec2 p) {
        float v = 0.0;
        float a = 0.5;
        for (int i = 0; i < 4; i++) {
          v += a * noise(p);
          p *= 2.04;
          a *= 0.5;
        }
        return v;
      }

      void main() {
        vec3 dir = normalize(vWorldPos);
        vec3 col;
        if (dir.y >= 0.0) {
          col = mix(uBottomColor, uTopColor, pow(clamp(dir.y, 0.0, 1.0), 0.58));
        } else {
          col = mix(uBottomColor, uNadirColor, pow(clamp(-dir.y, 0.0, 1.0), 0.65));
        }

        // Soft drifting upper & horizon cloud-sea layers
        if (uCloudOpacity > 0.01) {
          float absY = abs(dir.y);
          vec2 uv = dir.xz / (absY + 0.32) * 1.35 + vec2(uTime * 0.013, uTime * 0.007);
          float c = fbm(uv);
          float upperMask = smoothstep(0.45, 0.78, c) * smoothstep(0.02, 0.28, dir.y);
          float mistMask = smoothstep(0.38, 0.76, c) * exp(-absY * 4.5) * 0.45;
          float lowerSea = smoothstep(0.42, 0.78, c) * smoothstep(-0.02, -0.35, dir.y) * 0.55;
          float totalCloud = clamp(upperMask + mistMask + lowerSea, 0.0, 1.0);
          col = mix(col, mix(uBottomColor * 1.18, vec3(0.98, 0.98, 1.0), 0.75), totalCloud * uCloudOpacity * 0.85);
        }

        // Crisp subtle stars extending down toward the limitless horizon
        if (dir.y > -0.05 && uStarOpacity > 0.01) {
          vec2 suv = floor(dir.xz / (abs(dir.y) + 0.25) * 135.0);
          float s = hash(suv);
          if (s > 0.9942) {
            float horizonFade = smoothstep(-0.05, 0.14, dir.y);
            float twinkle = 0.6 + 0.4 * sin(uTime * 2.1 + s * 100.0);
            col += vec3(0.86, 0.91, 1.0) * uStarOpacity * twinkle * horizonFade * 0.78;
          }
        }

        gl_FragColor = vec4(col, 1.0);
      }
    `,
  });

  const skyDome = new THREE.Mesh(new THREE.SphereGeometry(150, 36, 28), skyMat);
  scene.add(skyDome);

  // 2. Primary Key Light (Sun / Moon) with calibrated soft shadow frustum
  const keyLight = new THREE.DirectionalLight(init.sunColor, init.sunIntensity);
  keyLight.position.copy(init.sunPos);
  if (!isSoftwareGl) {
    keyLight.castShadow = true;
    keyLight.shadow.mapSize.set(2048, 2048);
    keyLight.shadow.camera.near = 1;
    keyLight.shadow.camera.far = 45;
    keyLight.shadow.camera.left = -12;
    keyLight.shadow.camera.right = 12;
    keyLight.shadow.camera.top = 12;
    keyLight.shadow.camera.bottom = -12;
    keyLight.shadow.bias = -0.0005;
    keyLight.shadow.normalBias = 0.02;
  }
  scene.add(keyLight);

  // 3. Hemisphere Fill (Sky / Warm Stone Courtyard Bounce)
  const hemiLight = new THREE.HemisphereLight(
    init.hemiSky,
    init.hemiGround,
    init.hemiIntensity,
  );
  scene.add(hemiLight);

  // 4. Architectural Uplights (illuminating the carved brackets, Liyawela murals, & Ran Viyana!)
  const facadeUpLeft = new THREE.SpotLight(init.uplightColor, init.uplightIntensity, 18, Math.PI / 3.1, 0.65, 1.4);
  facadeUpLeft.position.set(-2.9, 0.65, 2.25);
  facadeUpLeft.target.position.set(-1.4, 6.2, -0.6);
  scene.add(facadeUpLeft, facadeUpLeft.target);

  const facadeUpRight = new THREE.SpotLight(init.uplightColor, init.uplightIntensity, 18, Math.PI / 3.1, 0.65, 1.4);
  facadeUpRight.position.set(2.9, 0.65, 2.25);
  facadeUpRight.target.position.set(1.4, 6.2, -0.6);
  scene.add(facadeUpRight, facadeUpRight.target);

  // Dedicated Golden Canopy (Ran Viyana) uplights mounted on the upper balcony eaves
  const canopyUpLeft = new THREE.SpotLight(0xffb84d, init.canopyGlowIntensity, 12, Math.PI / 2.6, 0.7, 1.2);
  canopyUpLeft.position.set(-2.3, 7.6, 0.45);
  canopyUpLeft.target.position.set(-0.6, 10.0, -1.25);
  scene.add(canopyUpLeft, canopyUpLeft.target);

  const canopyUpRight = new THREE.SpotLight(0xffb84d, init.canopyGlowIntensity, 12, Math.PI / 2.6, 0.7, 1.2);
  canopyUpRight.position.set(2.3, 7.6, 0.45);
  canopyUpRight.target.position.set(0.6, 10.0, -1.25);
  scene.add(canopyUpRight, canopyUpRight.target);

  // Subtle warm fill directly under the Golden Canopy underside
  const canopyWarmBounce = new THREE.PointLight(0xffc166, init.canopyGlowIntensity * 0.45, 9, 1.4);
  canopyWarmBounce.position.set(0, 8.7, -1.2);
  scene.add(canopyWarmBounce);

  // Lower colonnade warm sanctum glow behind the pillars
  const porchGlow = new THREE.PointLight(0xffaa44, 1.4, 7, 1.6);
  porchGlow.position.set(0, 2.6, -0.15);
  scene.add(porchGlow);

  return {
    update: (elapsed, delta, preset) => {
      const target = PRESETS[preset];
      const dampLambda = 2.6;
      const alpha = 1 - Math.exp(-dampLambda * Math.min(delta, 0.1));

      skyUniforms.uTime.value = elapsed;
      skyUniforms.uTopColor.value.lerp(target.zenith, alpha);
      skyUniforms.uBottomColor.value.lerp(target.horizon, alpha);
      skyUniforms.uNadirColor.value.lerp(target.nadir, alpha);
      skyUniforms.uCloudOpacity.value = THREE.MathUtils.damp(
        skyUniforms.uCloudOpacity.value,
        target.cloudOpacity,
        dampLambda,
        delta,
      );
      skyUniforms.uStarOpacity.value = THREE.MathUtils.damp(
        skyUniforms.uStarOpacity.value,
        target.starOpacity,
        dampLambda,
        delta,
      );

      if (scene.fog instanceof THREE.FogExp2) {
        scene.fog.color.lerp(target.fog, alpha);
      }

      keyLight.color.lerp(target.sunColor, alpha);
      keyLight.intensity = THREE.MathUtils.damp(keyLight.intensity, target.sunIntensity, dampLambda, delta);
      keyLight.position.lerp(target.sunPos, alpha);

      hemiLight.color.lerp(target.hemiSky, alpha);
      hemiLight.groundColor.lerp(target.hemiGround, alpha);
      hemiLight.intensity = THREE.MathUtils.damp(hemiLight.intensity, target.hemiIntensity, dampLambda, delta);

      facadeUpLeft.color.lerp(target.uplightColor, alpha);
      facadeUpRight.color.lerp(target.uplightColor, alpha);
      const upVal = THREE.MathUtils.damp(facadeUpLeft.intensity, target.uplightIntensity, dampLambda, delta);
      facadeUpLeft.intensity = upVal;
      facadeUpRight.intensity = upVal;

      const cVal = THREE.MathUtils.damp(canopyUpLeft.intensity, target.canopyGlowIntensity, dampLambda, delta);
      canopyUpLeft.intensity = cVal;
      canopyUpRight.intensity = cVal;
      canopyWarmBounce.intensity = cVal * 0.42;

      porchGlow.intensity = THREE.MathUtils.damp(
        porchGlow.intensity,
        preset === 'day' ? 0.45 : 1.7,
        dampLambda,
        delta,
      );

      renderer.toneMappingExposure = THREE.MathUtils.damp(
        renderer.toneMappingExposure,
        target.exposure,
        dampLambda,
        delta,
      );
    },
    dispose: () => {
      skyDome.geometry.dispose();
      skyMat.dispose();
    },
  };
}
