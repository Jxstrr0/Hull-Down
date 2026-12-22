// The sky, the sun and its shadows, shared by the range and the battle, and
// the grain that keeps open ground from looking like one flat sheet.
import {
  BackSide, Color, DirectionalLight, Fog, HemisphereLight, Mesh, PCFSoftShadowMap, ShaderMaterial, SphereGeometry,
  type Material, type Object3D, type PerspectiveCamera, type Scene, type Vector3, type WebGLRenderer,
} from 'three'
import { DAYLIGHT } from '../data/daylight'
import type { TierId } from '../data/graphics'

const NOISE = `
float lightHash(vec2 c) { return fract(sin(dot(c, vec2(12.9898, 78.233))) * 43758.5453); }
float lightNoise(vec2 p) {
  vec2 i = floor(p);
  vec2 f = fract(p);
  f = f * f * (3.0 - 2.0 * f);
  return mix(mix(lightHash(i), lightHash(i + vec2(1, 0)), f.x), mix(lightHash(i + vec2(0, 1)), lightHash(i + vec2(1, 1)), f.x), f.y);
}`

/** Give a flat ground colour patches and grit. They are fixed to the ground, so it is seen to go by. */
export function grained(material: Material): Material {
  const g = DAYLIGHT.grain
  material.onBeforeCompile = (shader) => {
    shader.uniforms.grainWarm = { value: new Color(g.warm) }
    shader.vertexShader = `varying vec2 vGrain;\n${shader.vertexShader}`.replace(
      '#include <project_vertex>',
      '#include <project_vertex>\nvGrain = (modelMatrix * vec4(transformed, 1.0)).xz;',
    )
    shader.fragmentShader = `varying vec2 vGrain;\nuniform vec3 grainWarm;\n${NOISE}\n${shader.fragmentShader}`.replace(
      '#include <color_fragment>',
      // The grit fades out with distance, where it would only shimmer.
      `#include <color_fragment>
      {
        float patches = lightNoise(vGrain / ${g.patchM.toFixed(2)}) * 0.6 + lightNoise(vGrain / ${(g.patchM / 3.1).toFixed(2)}) * 0.4;
        vec2 fine = vGrain / ${g.gritM.toFixed(2)};
        float near = 1.0 - smoothstep(0.15, 0.7, max(fwidth(fine.x), fwidth(fine.y)));
        float grit = (lightNoise(fine) * 0.5 + lightNoise(fine * 3.7) * 0.5 - 0.5) * near;
        diffuseColor.rgb = mix(diffuseColor.rgb, diffuseColor.rgb * grainWarm * 3.0, patches * ${g.warmShare.toFixed(2)});
        diffuseColor.rgb *= 1.0 + (patches - 0.5) * 2.0 * ${g.patchShare.toFixed(2)} + grit * 2.0 * ${g.gritShare.toFixed(2)};
      }`,
    )
  }
  material.customProgramCacheKey = () => 'grained'
  return material
}

export interface Daylight {
  /** Keep the sky round the camera and the shadows round what it looks at. Call before every picture. */
  follow(camera: PerspectiveCamera, at: Vector3): void
  setTier(tier: TierId): void
  dispose(): void
}

/** Light a scene. `haze` is where the distance starts to fade and where it is gone, metres. */
export function openDaylight(scene: Scene, renderer: WebGLRenderer, dark: boolean, tier: TierId, haze: { nearM: number; farM: number }): Daylight {
  const w = dark ? DAYLIGHT.night : DAYLIGHT.day
  const s = DAYLIGHT.shadow
  scene.background = new Color(w.low)
  scene.fog = new Fog(new Color(w.low), haze.nearM, haze.farM)
  scene.add(new HemisphereLight(new Color(w.sky), new Color(w.ground), w.skyStrength))

  const sun = new DirectionalLight(new Color(w.sun), w.sunStrength)
  sun.shadow.camera.left = sun.shadow.camera.bottom = -s.reachM
  sun.shadow.camera.right = sun.shadow.camera.top = s.reachM
  sun.shadow.camera.far = s.farM
  sun.shadow.bias = s.bias
  sun.shadow.normalBias = s.normalBias
  scene.add(sun, sun.target)
  renderer.shadowMap.type = PCFSoftShadowMap

  const dome = new Mesh(
    new SphereGeometry(1, 24, 16),
    new ShaderMaterial({
      side: BackSide, depthTest: false, depthWrite: false, fog: false,
      uniforms: {
        high: { value: new Color(w.high) }, low: { value: new Color(w.low) }, cloud: { value: new Color(w.cloud) },
        sun: { value: new Color(w.sun) }, sunWay: { value: sun.position.clone().set(w.from.x, w.from.y, w.from.z).normalize() },
      },
      vertexShader: 'varying vec3 vWay;\nvoid main() { vWay = position; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
      fragmentShader: `varying vec3 vWay;
      uniform vec3 high, low, cloud, sun, sunWay;
      ${NOISE}
      void main() {
        vec3 way = normalize(vWay);
        float up = max(way.y, 0.0);
        vec3 colour = mix(low, high, 1.0 - exp(-up * 4.5));
        colour += sun * ${dark ? '0.03' : '0.16'} * pow(max(dot(way, sunWay), 0.0), 6.0);
        // Thin cloud on a flat sheet overhead, so it draws out into streaks near the skyline.
        vec2 sheet = way.xz / (up + 0.12) * vec2(0.9, 1.7);
        float puff = lightNoise(sheet) * 0.5 + lightNoise(sheet * 2.3 + 5.0) * 0.3 + lightNoise(sheet * 5.1) * 0.2;
        colour = mix(colour, cloud, smoothstep(0.48, 0.8, puff) * smoothstep(0.02, 0.16, up) * ${w.cloudShare.toFixed(2)});
        gl_FragColor = vec4(colour, 1.0);
        #include <colorspace_fragment>
      }`,
    }),
  )
  dome.renderOrder = -1
  dome.frustumCulled = false
  scene.add(dome)

  function setTier(next: TierId): void {
    const px = s.px[next]
    const on = px > 0
    // Whether there are shadows is built into every material, so all of them are made again.
    if (renderer.shadowMap.enabled !== on) {
      scene.traverse((thing) => {
        const material = (thing as Mesh).material as Material | undefined
        if (material) material.needsUpdate = true
      })
    }
    renderer.shadowMap.enabled = on
    sun.castShadow = on
    if (on && sun.shadow.mapSize.x !== px) {
      sun.shadow.mapSize.set(px, px)
      sun.shadow.map?.dispose()
      sun.shadow.map = null
    }
  }
  setTier(tier)

  return {
    follow(camera, at) {
      dome.position.copy(camera.position)
      dome.scale.setScalar(camera.near * 4)
      sun.target.position.copy(at)
      sun.position.set(at.x + w.from.x, at.y + w.from.y, at.z + w.from.z)
    },
    setTier,
    dispose() {
      dome.geometry.dispose()
      dome.material.dispose()
      sun.shadow.map?.dispose()
    },
  }
}

/** Let a thing throw shadows and take them. Smoke, dust and light do neither: they are see-through or glow. Nor does the sky. */
export function shaded(thing: Object3D): void {
  thing.traverse((part) => {
    const mesh = part as Mesh
    if (!mesh.isMesh) return
    const material = mesh.material as Material & { isMeshBasicMaterial?: boolean }
    if (material.transparent || !material.depthWrite || material.isMeshBasicMaterial) return
    mesh.castShadow = true
    mesh.receiveShadow = true
  })
}
