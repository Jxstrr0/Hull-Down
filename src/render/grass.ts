// Tufts of grass on the open ground round the tank. One drawing call holds
// them all, and the square they stand in moves with the tank a tuft at a time.
import { Color, InstancedBufferAttribute, InstancedBufferGeometry, Float32BufferAttribute, Mesh, MeshLambertMaterial, type Vector3 } from 'three'
import { DAYLIGHT } from '../data/daylight'
import type { TierId } from '../data/graphics'
import { unit } from '../sim/rng'

export interface Grass {
  mesh: Mesh
  follow(at: Vector3): void
  setTier(tier: TierId): void
  dispose(): void
}

/** `clearM` is how far each side of the middle line is kept bare, for a lane; 0 leaves none. */
export function openGrass(tier: TierId, clearM: number, groundY = 0): Grass {
  const g = DAYLIGHT.grass
  const most = g.count.high
  const geometry = new InstancedBufferGeometry()
  // Three blades leaning out from one foot. The third number of `blade` is how far up the blade a corner is.
  const corners: number[] = []
  const up: number[] = []
  for (let i = 0; i < 3; i++) {
    const turn = (i / 3) * 2 * Math.PI
    const x = Math.cos(turn), z = Math.sin(turn)
    corners.push(-z * 0.13, 0, x * 0.13, z * 0.13, 0, -x * 0.13, x * 0.5, 1, z * 0.5)
    up.push(0, 0, 1)
  }
  geometry.setAttribute('position', new Float32BufferAttribute(corners, 3))
  // Lit as the ground is, whichever way a blade faces.
  geometry.setAttribute('normal', new Float32BufferAttribute(Array.from({ length: 9 }, () => [0, 1, 0]).flat(), 3))
  geometry.setAttribute('up', new Float32BufferAttribute(up, 1))
  const spots = new Float32Array(most * 4)
  for (let i = 0; i < most; i++) {
    spots[i * 4] = unit(g.seed, i, 0) * g.spanM
    spots[i * 4 + 1] = unit(g.seed, i, 1) * g.spanM
    spots[i * 4 + 2] = 1 - g.spread * unit(g.seed, i, 2)
    spots[i * 4 + 3] = unit(g.seed, i, 3) * 2 * Math.PI
  }
  geometry.setAttribute('spot', new InstancedBufferAttribute(spots, 4))

  const middle = { value: { x: 0, y: 0 } }
  const material = new MeshLambertMaterial({ color: new Color('#ffffff'), side: 2 })
  material.onBeforeCompile = (shader) => {
    shader.uniforms.middle = middle
    shader.uniforms.foot = { value: new Color(g.foot) }
    shader.uniforms.tip = { value: new Color(g.tip) }
    shader.vertexShader = `attribute float up;\nattribute vec4 spot;\nuniform vec2 middle;\nvarying float vUp;\n${shader.vertexShader}`.replace(
      '#include <begin_vertex>',
      `vUp = up;
      vec2 stand = spot.xy + floor((middle - spot.xy) / ${g.spanM.toFixed(1)} + 0.5) * ${g.spanM.toFixed(1)};
      float size = spot.z * (1.0 - smoothstep(0.6, 1.0, length(stand - middle) / ${(g.spanM / 2).toFixed(1)}));
      size *= step(${clearM.toFixed(2)}, abs(stand.y));
      float c = cos(spot.w), s = sin(spot.w);
      vec3 transformed = vec3(
        stand.x + (c * position.x - s * position.z) * size * ${g.wideM.toFixed(2)},
        ${groundY.toFixed(3)} + position.y * size * ${g.highM.toFixed(2)},
        stand.y + (s * position.x + c * position.z) * size * ${g.wideM.toFixed(2)});`,
    )
    shader.fragmentShader = `varying float vUp;\nuniform vec3 foot;\nuniform vec3 tip;\n${shader.fragmentShader}`.replace(
      '#include <color_fragment>',
      '#include <color_fragment>\ndiffuseColor.rgb = mix(foot, tip, vUp);',
    ).replace(
      '#include <normal_fragment_begin>',
      '#include <normal_fragment_begin>\nnormal = normalize(vNormal);',
    )
  }
  const mesh = new Mesh(geometry, material)
  mesh.frustumCulled = false
  mesh.receiveShadow = true

  function setTier(next: TierId): void {
    geometry.instanceCount = g.count[next]
    mesh.visible = g.count[next] > 0
  }
  setTier(tier)
  return {
    mesh,
    follow(at) {
      middle.value.x = at.x
      middle.value.y = at.z
    },
    setTier,
    dispose() {
      geometry.dispose()
      material.dispose()
    },
  }
}
