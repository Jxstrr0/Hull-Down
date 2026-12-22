// The grey-box 3D range. It only plays back a run the sim has already
// finished: nothing here decides a result. This file and three.js are loaded
// when the player first asks to watch a run, never before.
import {
  BoxGeometry, BufferGeometry, Color, DataTexture, ExtrudeGeometry, Float32BufferAttribute,
  Group, InstancedMesh, LinearFilter, LinearMipmapLinearFilter, Matrix4, Mesh, MeshBasicMaterial, MeshLambertMaterial, OctahedronGeometry, PerspectiveCamera, PlaneGeometry, Quaternion, RepeatWrapping, ShaderMaterial,
  Scene, Shape, SphereGeometry, SRGBColorSpace, Vector3, Vector4, WebGLRenderer, type Material, type Texture,
} from 'three'
import { grained, openDaylight, shaded } from './daylight'
import { openGrass } from './grass'
import { GUNNERY } from '../data/gunnery'
import { RANGE, type GunneryTestId } from '../data/range'
import { RENDER } from '../data/render'
import { TIERS, type TierId } from '../data/graphics'
import type { PaintId } from '../data/paint'
import type { Fire } from '../sim/gunnery/fire'
import type { Geometry, VehicleSpec } from '../sim/vehicle'
import type { EnduranceRun, GunneryRun } from '../sim/trials'
import { shotAt, type RangeTest, type Scene as Where, type ViewId } from './director'
import { courseOutline, coursePath, mudPatch, trenchPit, poseAt, stripPath, type Path, type Point, type Pose } from './path'
import { frameAt, lengthS, type RunRecord } from './playback'
import { reelOf, type ReelFrame } from './shootReel'
import type { Camo } from './camo'
import { createFrameMeter } from './frameMeter'
import { rangeScenery } from './scenery'
import { buildSolids, buildTank, rollTracks, setMud, setRecoil, setWear, tonesOf } from './tankModel'
import { recoilAt } from './recoil'
import { DustTrail, blastRing, dustAt, justFired, type DustKind, type PuffLook } from './dust'
import { markAt } from './marks'
import { sparkAt, type SparkFlight } from './sparks'
import { courseMud, enduranceMud, enduranceWear, trialWear } from './mud'
import { trackLinkPixels } from './trackLinks'
import { tankShapeOf, type TankShape } from './tankShape'
import { legGround, placeOnLeg, type LegGround } from './terrain'
import { puffAt, timelapseOf, type LapseFrame } from './timelapse'

export type { RangeTest, ViewId }

/**
 * The run to play: a recorded drive down the strip or over the course, the
 * endurance run as a time-lapse, or a firing test target by target. `fire`
 * is the tank as it shot, without any part that failed before the shoot.
 */
export type RunSource =
  | { test: 'acceleration' | 'obstacles'; record: RunRecord }
  | { test: 'endurance'; run: EnduranceRun }
  | { test: GunneryTestId; run: GunneryRun; fire: Fire }

export interface ViewFrame {
  /** Seconds into the run. For the endurance run, seconds into the time-lapse. */
  timeS: number
  speedKmh: number
  /** Metres from the start. */
  distanceM: number
  /** Where the endurance run has got to. Only set for that run. */
  lapse?: LapseFrame
  /** Where a firing test has got to. Only set for a shoot. */
  shoot?: ReelFrame
}

export interface RangeViewArgs {
  /** The box the picture fills. */
  host: HTMLElement
  /** What a screen reader says the picture is. */
  label: string
  source: RunSource
  view: ViewId
  spec: VehicleSpec
  geometry: Geometry
  /** The paint the tank wears. */
  paint: PaintId
  /** How finely to draw. */
  quality: TierId
  /** Called once the view has timed its frames, with the frame rate, frames a second. */
  onMeasured(fps: number): void
  /** Called with every picture drawn. */
  onFrame(frame: ViewFrame): void
  /** Called when the run starts playing, is paused, or reaches its end. */
  onState(state: ViewState): void
}

export interface ViewState {
  playing: boolean
  /** True when the run has played to its end. */
  ended: boolean
}

export interface RangeView {
  /** Seconds the run lasts. */
  readonly lengthS: number
  /** Play on from here, or from the start when the run has ended. */
  play(): void
  pause(): void
  /** Show the run at this many seconds in. Playing carries on from there. */
  seek(timeS: number): void
  setView(view: ViewId): void
  /** Draw more or less finely from now on. The frames are timed again. */
  setQuality(tier: TierId): void
  /** Stop and give back everything the picture was holding. */
  dispose(): void
}

/** Colours only the ground is made of. */
const GROUND_COLOURS: ReadonlySet<string> = new Set([
  RENDER.colours.ground, RENDER.colours.earth, RENDER.colours.rut, RENDER.colours.mud, RENDER.colours.concrete, RENDER.scenery.hills.colour,
])

/** Everything made for the scene, so it can all be given back. */
export class Kit {
  private readonly geometries: BufferGeometry[] = []
  private readonly materials = new Map<string, Material>()
  private readonly textures: Texture[] = []

  /** A flat colour. `opacity` under 1 makes it see-through, for smoke. */
  paint(colour: string, opacity = 1): Material {
    const key = `${colour}/${opacity}`
    let material = this.materials.get(key)
    if (!material) {
      material = new MeshLambertMaterial({
        color: new Color(colour), flatShading: true, transparent: opacity < 1, opacity, depthWrite: opacity === 1,
      })
      if (opacity === 1 && GROUND_COLOURS.has(colour)) material = grained(material)
      this.materials.set(key, material)
    }
    return material
  }

  mesh(geometry: BufferGeometry, colour: string, opacity = 1): Mesh {
    this.geometries.push(geometry)
    return new Mesh(geometry, this.paint(colour, opacity))
  }

  private links: Texture | null = null
  private trackCount = 0

  /**
   * A tank's tracks: bare steel with the links painted on. The shape says where on the links each corner
   * falls. Each tank gets its own copy of the picture, so its links run round at its own pace.
   */
  tracked(geometry: BufferGeometry): Mesh {
    this.geometries.push(geometry)
    const k = RENDER.tank.trackLinks
    if (!this.links) {
      const texture = new DataTexture(trackLinkPixels(), k.alongPx, k.acrossPx)
      texture.wrapS = RepeatWrapping
      texture.wrapT = RepeatWrapping
      texture.colorSpace = SRGBColorSpace
      texture.generateMipmaps = true
      texture.needsUpdate = true
      this.textures.push(texture)
      this.links = texture
    }
    const texture = this.links.clone()
    texture.needsUpdate = true
    this.textures.push(texture)
    const material = new MeshLambertMaterial({ map: texture, color: new Color(k.steel), flatShading: true })
    this.materials.set(`track/${this.trackCount++}`, material)
    return new Mesh(geometry, material)
  }

  private wheelCount = 0

  /**
   * Many copies of a flat shape lying on the ground, see-through, each placed and coloured on its own. They
   * are pulled towards the camera a little, so the ground they lie on never shows through them.
   */
  decals(geometry: BufferGeometry, opacity: number, count: number): InstancedMesh {
    this.geometries.push(geometry)
    const material = new MeshLambertMaterial({
      color: new Color('#ffffff'), transparent: true, opacity, depthWrite: false,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    })
    this.materials.set(`decal/${this.decalCount++}`, material)
    return new InstancedMesh(geometry, material, count)
  }
  private decalCount = 0

  /** Many copies of a soft shape, shaded smooth rather than faceted, so a few triangles read as a cloud. */
  cloud(geometry: BufferGeometry, opacity: number, count: number): InstancedMesh {
    this.geometries.push(geometry)
    const key = `cloud/${opacity}`
    let material = this.materials.get(key)
    if (!material) {
      material = new MeshLambertMaterial({ color: new Color('#ffffff'), transparent: true, opacity, depthWrite: false })
      // Its edges fade out, so it has no outline.
      material.onBeforeCompile = (shader) => {
        shader.fragmentShader = shader.fragmentShader.replace(
          '#include <opaque_fragment>',
          'diffuseColor.a *= 1.5 * smoothstep(0.05, 0.85, abs(dot(normalize(normal), normalize(vViewPosition))));\n#include <opaque_fragment>',
        )
      }
      material.customProgramCacheKey = () => 'cloud'
      this.materials.set(key, material)
    }
    return new InstancedMesh(geometry, material, count)
  }
  private mudCount = 0

  /**
   * A copy of `material` that takes mud: `mud.share` of the way to the mud colour up to `lineM` from the
   * tank's floor, fading out over `fadeM` above. The tank's parts share one `mud`, so one number dirties them all.
   * With `take.wear`, its paint also rubs through to bare steel in patches as `mud.wear` goes up, the faces looking up first.
   */
  muddy(
    material: Material,
    mud: { share: { value: number }; lineM: { value: number }; wear: { value: number }; recoilM: { value: number }; scorchHull?: { value: Vector4[] }; scorchTurret?: { value: Vector4[] } },
    take: { mud: boolean; wear: boolean; recoil?: boolean; scorch?: 'hull' | 'turret' } = { mud: true, wear: true },
  ): Material {
    const copy = material.clone()
    const before = material.onBeforeCompile.bind(material)
    const key = material.customProgramCacheKey()
    copy.userData = { ...material.userData }
    const k = RENDER.tank.mud
    const w = RENDER.tank.wear
    copy.onBeforeCompile = (shader, renderer) => {
      before(shader, renderer)
      shader.uniforms.wearShare = mud.wear
      shader.uniforms.wearColour = { value: new Color(w.colour) }
      // Strike marks go on last, over the mud and the wear; they use the wear's place on the part.
      const spots = take.scorch === 'turret' ? mud.scorchTurret : take.scorch === 'hull' ? mud.scorchHull : undefined
      if (take.wear && spots) {
        const s = RENDER.tank.scorch
        shader.uniforms.scorchAt = spots
        shader.uniforms.scorchSoot = { value: new Color(s.soot) }
        shader.uniforms.scorchGouge = { value: new Color(s.gouge) }
        shader.uniforms.scorchHole = { value: new Color(s.hole) }
        shader.fragmentShader = `uniform vec4 scorchAt[${s.most}];\nuniform vec3 scorchSoot;\nuniform vec3 scorchGouge;\nuniform vec3 scorchHole;\n${shader.fragmentShader}`.replace(
          '#include <color_fragment>',
          `#include <color_fragment>
          for (int i = 0; i < ${s.most}; i++) {
            vec4 spot = scorchAt[i];
            float r = abs(spot.w);
            if (r <= 0.0) continue;
            float d = distance(vWearP, spot.xyz);
            diffuseColor.rgb = mix(diffuseColor.rgb, scorchSoot, ${s.sootShare.toFixed(3)} * (1.0 - smoothstep(r * 0.2, r, d)));
            float core = 1.0 - smoothstep(r * ${(s.coreShare * 0.6).toFixed(3)}, r * ${s.coreShare.toFixed(3)}, d);
            diffuseColor.rgb = mix(diffuseColor.rgb, spot.w > 0.0 ? scorchGouge : scorchHole, core);
          }`,
        )
      }
      if (take.recoil) {
        // The barrel's corners slide back along the turret by however far the gun has kicked.
        shader.uniforms.recoilM = mud.recoilM
        shader.vertexShader = `attribute float recoil;\nuniform float recoilM;\n${shader.vertexShader}`.replace(
          '#include <begin_vertex>',
          '#include <begin_vertex>\ntransformed.x -= recoil * recoilM;',
        )
      }
      if (take.mud) {
        shader.uniforms.mudShare = mud.share
        shader.uniforms.mudLineM = mud.lineM
        shader.uniforms.mudFadeM = { value: k.fadeM }
        shader.uniforms.mudColour = { value: new Color(k.colour) }
        shader.vertexShader = `varying float vMudY;\n${shader.vertexShader}`.replace(
          '#include <project_vertex>',
          'vMudY = transformed.y;\n#include <project_vertex>',
        )
        shader.fragmentShader = `varying float vMudY;\nuniform float mudShare;\nuniform float mudLineM;\nuniform float mudFadeM;\nuniform vec3 mudColour;\n${shader.fragmentShader}`.replace(
          '#include <color_fragment>',
          // A painted picture (the links, the camouflage) still shows faintly through: its dark parts take darker mud.
          `#include <color_fragment>
          vec3 dirt = mudColour;
          #ifdef USE_MAP
            dirt *= mix(${k.underShade.toFixed(3)}, 1.0, sampledDiffuseColor.g);
          #endif
          diffuseColor.rgb = mix(diffuseColor.rgb, dirt, mudShare * clamp(1.0 - (vMudY - mudLineM) / mudFadeM, 0.0, 1.0));`,
        )
      }
      // Each patch goes in just after the paint is read, so the last laid runs first: wear, then mud over it.
      if (take.wear) {
        shader.vertexShader = `varying vec3 vWearP;\nvarying vec3 vWearN;\n${shader.vertexShader}`.replace(
          '#include <project_vertex>',
          'vWearP = transformed;\nvWearN = objectNormal;\n#include <project_vertex>',
        )
        shader.fragmentShader = `varying vec3 vWearP;
        varying vec3 vWearN;
        uniform float wearShare;
        uniform vec3 wearColour;
        float wearHash(vec3 c) { return fract(sin(dot(c, vec3(12.9898, 78.233, 37.719))) * 43758.5453); }
        float wearNoise(vec3 p) {
          vec3 i = floor(p);
          vec3 f = fract(p);
          f = f * f * (3.0 - 2.0 * f);
          return mix(
            mix(mix(wearHash(i), wearHash(i + vec3(1, 0, 0)), f.x), mix(wearHash(i + vec3(0, 1, 0)), wearHash(i + vec3(1, 1, 0)), f.x), f.y),
            mix(mix(wearHash(i + vec3(0, 0, 1)), wearHash(i + vec3(1, 0, 1)), f.x), mix(wearHash(i + vec3(0, 1, 1)), wearHash(i + vec3(1, 1, 1)), f.x), f.y),
            f.z);
        }
        ${shader.fragmentShader}`.replace(
          '#include <color_fragment>',
          // Bare steel where the noise tops what is left of the paint: more of it on faces looking up.
          `#include <color_fragment>
          {
            vec3 at = vWearP * ${w.scale.toFixed(3)};
            float rub = wearNoise(at) * 0.65 + wearNoise(at * 2.7 + 11.0) * 0.35;
            float face = mix(${w.sideShare.toFixed(3)}, 1.0, clamp(normalize(vWearN).y, 0.0, 1.0));
            float paint = 1.0 - wearShare * face;
            diffuseColor.rgb = mix(diffuseColor.rgb, wearColour, smoothstep(paint, paint + ${w.edgeShare.toFixed(3)}, rub));
          }`,
        )
      }
    }
    copy.customProgramCacheKey = () => `${key}${take.mud ? '+mud' : ''}${take.wear ? '+wear' : ''}${take.recoil ? '+recoil' : ''}${take.wear && take.scorch ? `+scorch-${take.scorch}` : ''}`
    this.materials.set(`mud/${this.mudCount++}`, copy)
    return copy
  }

  /**
   * A tank's wheels in one flat colour, each turned about its own hub as the tank rolls on. Every corner of
   * the shape carries its wheel's hub (x, y) and one over its radius; the material's `rollM` says how far
   * the tank has rolled, and each wheel turns that far round its rim. Each tank has its own material.
   */
  wheels(geometry: BufferGeometry, paint: string | Camo): Mesh {
    this.geometries.push(geometry)
    const rollM = { value: 0 }
    // A camouflaged tank's wheels carry the pattern too, and it turns with them.
    const material = typeof paint === 'string'
      ? new MeshLambertMaterial({ color: new Color(paint), flatShading: true })
      : new MeshLambertMaterial({ map: this.camoTexture(paint), flatShading: true })
    material.userData.rollM = rollM
    material.onBeforeCompile = (shader) => {
      shader.uniforms.rollM = rollM
      shader.vertexShader = `attribute vec3 hub;\nuniform float rollM;\n${shader.vertexShader}`.replace(
        '#include <begin_vertex>',
        `#include <begin_vertex>
        {
          float turn = -rollM * hub.z;
          vec2 arm = transformed.xy - hub.xy;
          transformed.xy = hub.xy + vec2(cos(turn) * arm.x - sin(turn) * arm.y, sin(turn) * arm.x + cos(turn) * arm.y);
        }`,
      )
    }
    material.customProgramCacheKey = () => 'wheels'
    this.materials.set(`wheels/${this.wheelCount++}`, material)
    const mesh = new Mesh(geometry, material)
    // Turned wheels stay inside their own rims, but the bounds are worked out from them standing still.
    mesh.frustumCulled = false
    return mesh
  }

  /** A shape painted with a pattern that repeats over it. The shape says where on the pattern each corner falls. */
  patterned(geometry: BufferGeometry, camo: Camo): Mesh {
    this.geometries.push(geometry)
    const key = `camo/${camo.key}`
    let material = this.materials.get(key)
    if (!material) {
      material = new MeshLambertMaterial({ map: this.camoTexture(camo), flatShading: true })
      this.materials.set(key, material)
    }
    return new Mesh(geometry, material)
  }

  private readonly camoTextures = new Map<string, Texture>()

  /** A pattern's picture, made once and shared by everything painted with it. */
  private camoTexture(camo: Camo): Texture {
    let texture = this.camoTextures.get(camo.key)
    if (!texture) {
      texture = new DataTexture(camo.pixels, camo.sizePx, camo.sizePx)
      texture.magFilter = LinearFilter
      texture.minFilter = LinearMipmapLinearFilter
      texture.wrapS = RepeatWrapping
      texture.wrapT = RepeatWrapping
      texture.colorSpace = SRGBColorSpace
      texture.generateMipmaps = true
      texture.needsUpdate = true
      this.textures.push(texture)
      this.camoTextures.set(camo.key, texture)
    }
    return texture
  }

  /** A shape that shines by itself, whatever the light: a round in the air, the flash at the muzzle. */
  /** `count` copies of one shape that glow without light, each in its own colour. */
  glowing(geometry: BufferGeometry, count: number): InstancedMesh {
    this.geometries.push(geometry)
    const key = 'glowing'
    let material = this.materials.get(key)
    if (!material) {
      material = new MeshBasicMaterial({ color: new Color('#ffffff'), fog: false })
      this.materials.set(key, material)
    }
    return new InstancedMesh(geometry, material, count)
  }

  glow(geometry: BufferGeometry, colour: string): Mesh {
    this.geometries.push(geometry)
    const key = `glow/${colour}`
    let material = this.materials.get(key)
    if (!material) {
      material = new MeshBasicMaterial({ color: new Color(colour), fog: false })
      this.materials.set(key, material)
    }
    return new Mesh(geometry, material)
  }

  /** A burst of fire: white hot in the middle, `colour` further out, and gone at the edge. For round shapes. */
  fireball(geometry: BufferGeometry, colour: string): Mesh {
    this.geometries.push(geometry)
    const key = `fireball/${colour}`
    let material = this.materials.get(key)
    if (!material) {
      material = new ShaderMaterial({
        transparent: true, depthWrite: false, fog: false,
        uniforms: { colour: { value: new Color(colour) }, edge: { value: new Color(RENDER.colours.flashEdge) } },
        vertexShader: `varying vec3 vN, vV;
        void main() {
          vec4 at = modelViewMatrix * vec4(position, 1.0);
          vN = normalMatrix * normal;
          vV = -at.xyz;
          gl_Position = projectionMatrix * at;
        }`,
        fragmentShader: `varying vec3 vN, vV;
        uniform vec3 colour, edge;
        void main() {
          float facing = abs(dot(normalize(vN), normalize(vV)));
          vec3 fire = mix(edge, mix(colour, vec3(1.0), smoothstep(0.7, 1.0, facing)), smoothstep(0.2, 0.75, facing));
          gl_FragColor = vec4(fire, smoothstep(0.0, 0.6, facing));
          #include <colorspace_fragment>
        }`,
      })
      this.materials.set(key, material)
    }
    return new Mesh(geometry, material)
  }

  /** A strip of ground that follows a line seen from the side, this wide across the range. */
  ribbon(line: Point[], widthM: number, liftM: number, colour: string): Mesh {
    const places: number[] = []
    const corners: number[] = []
    line.forEach((point, index) => {
      places.push(point.x, point.y + liftM, -widthM / 2, point.x, point.y + liftM, widthM / 2)
      if (index === 0) return
      const a = 2 * (index - 1)
      // Two triangles to each piece, wound so they face up.
      corners.push(a, a + 1, a + 2, a + 1, a + 3, a + 2)
    })
    const geometry = new BufferGeometry()
    geometry.setAttribute('position', new Float32BufferAttribute(places, 3))
    geometry.setIndex(corners)
    geometry.computeVertexNormals()
    return this.mesh(geometry, colour)
  }

  /** A shape seen from the side, given depth across the range and centred on the line. */
  slab(outline: Point[], widthM: number, colour: string): Mesh {
    const shape = new Shape()
    outline.forEach((point, index) => (index === 0 ? shape.moveTo(point.x, point.y) : shape.lineTo(point.x, point.y)))
    shape.closePath()
    const geometry = new ExtrudeGeometry(shape, { depth: widthM, bevelEnabled: false })
    geometry.translate(0, 0, -widthM / 2)
    return this.mesh(geometry, colour)
  }

  box(sizeX: number, sizeY: number, sizeZ: number, colour: string): Mesh {
    return this.mesh(new BoxGeometry(sizeX, sizeY, sizeZ), colour)
  }

  dispose(): void {
    for (const geometry of this.geometries) geometry.dispose()
    for (const material of this.materials.values()) material.dispose()
    for (const texture of this.textures) texture.dispose()
  }
}

/** Open ground from `nearZ` to `farZ` across the range. */
function flatGround(kit: Kit, y: number, centreX: number, nearZ: number, farZ: number): Mesh {
  const ground = kit.mesh(new PlaneGeometry(RENDER.ground.sizeM * 2, nearZ - farZ, RENDER.ground.pieces, RENDER.ground.pieces), RENDER.colours.ground)
  ground.rotation.x = -Math.PI / 2
  ground.position.set(centreX, y, (nearZ + farZ) / 2)
  return ground
}

function buildStrip(kit: Kit, scene: Scene, density: number): void {
  const s = RENDER.strip
  const long = RANGE.acceleration.stripM
  const reach = RENDER.ground.sizeM / 2
  // The ground stops at the strip on both sides: laid under it, the two could fight over a pixel.
  scene.add(flatGround(kit, 0, long / 2, reach, s.widthM / 2), flatGround(kit, 0, long / 2, -s.widthM / 2, -reach))
  const strip = kit.box(long + 2 * RENDER.course.leadM, s.thickM, s.widthM, RENDER.colours.concrete)
  strip.position.set(long / 2, 0, 0)
  scene.add(strip)
  scene.add(buildSolids(kit, rangeScenery({ fromX: -RENDER.course.leadM, toX: long + RENDER.course.leadM, laneHalfM: s.widthM / 2, density })))
  for (let x = 0; x <= long; x += s.postEveryM) {
    for (const side of [-1, 1]) {
      const post = kit.box(s.postWidthM, s.postHeightM, s.postWidthM, RENDER.colours.post)
      post.position.set(x, s.postHeightM / 2, side * (s.widthM / 2 + s.postOffM))
      scene.add(post)
    }
  }
}

function buildCourse(kit: Kit, scene: Scene, path: Path, density: number): void {
  const c = RENDER.course
  // The open ground stops at the lane on both sides, so the trench stays an open cut.
  const reach = RENDER.ground.sizeM / 2
  const edge = c.widthM / 2
  scene.add(flatGround(kit, -RENDER.ground.underM, path.lengthM / 2, reach, edge))
  scene.add(flatGround(kit, -RENDER.ground.underM, path.lengthM / 2, -edge, -reach))
  scene.add(kit.slab(courseOutline(), c.widthM, RENDER.colours.earth))
  scene.add(buildSolids(kit, rangeScenery({ fromX: 0, toX: path.lengthM, laneHalfM: edge, density })))
  const mud = mudPatch()
  const pit = kit.box(mud.toX - mud.fromX, c.mudThickM, c.widthM - c.mudInsetM, RENDER.colours.mud)
  pit.position.set((mud.fromX + mud.toX) / 2, mud.y, 0)
  scene.add(pit)
  const trench = trenchPit()
  const wide = trench.toX - trench.fromX
  const floor = kit.box(wide, c.mudThickM, c.widthM, RENDER.colours.pit)
  floor.position.set((trench.fromX + trench.toX) / 2, trench.floorY, 0)
  scene.add(floor)
  const wall = kit.box(wide, c.trenchDepthM, c.pitWallM, RENDER.colours.pit)
  wall.position.set((trench.fromX + trench.toX) / 2, trench.floorY + c.trenchDepthM / 2, -edge)
  scene.add(wall)
}

/** The ground of one leg of the endurance run: open country, the lane the tank keeps to, and marker posts. */
function buildLeg(kit: Kit, ground: LegGround): Group {
  const e = RENDER.endurance
  const leg = e.legs[ground.id]
  const post = RENDER.strip
  const group = new Group()
  const line = ground.path.points
  group.add(kit.ribbon(line, RENDER.ground.sizeM, 0, RENDER.colours.ground))
  group.add(kit.ribbon(line, e.laneWidthM, RENDER.ground.underM, RENDER.colours[leg.lane]))
  for (const x of ground.postsX) {
    const y = line.find((point) => point.x >= x)?.y ?? 0
    for (const side of [-1, 1]) {
      const mark = kit.box(post.postWidthM, post.postHeightM, post.postWidthM, RENDER.colours.post)
      mark.position.set(x, y + post.postHeightM / 2, side * (e.laneWidthM / 2 + post.postOffM))
      group.add(mark)
    }
  }
  return group
}

/** What a run puts on the range at one moment. */
interface Moment {
  pose: Pose
  sinkM: number
  /** How muddy the tank is by now, nought to one. */
  mudShare: number
  /** How worn its paint is by now, nought to one. */
  wearShare: number
  /** Seconds of the run since the gun last fired, or null. */
  firedS: number | null
  /** What the tracks throw up behind it, if anything. */
  dust: DustKind | null
  where: Where
  frame: Omit<ViewFrame, 'timeS'>
  done: boolean
}

/** A run laid out for watching: how long it lasts, and where everything is at each moment. */
interface Show {
  lengthS: number
  /** Seconds of the run played for each second watched. */
  rate: number
  at(timeS: number): Moment
}

/** A recorded drive down the strip or over the obstacle course. */
function driveShow(kit: Kit, scene: Scene, test: 'acceleration' | 'obstacles', record: RunRecord, shape: TankShape, density: number): Show {
  const path = test === 'acceleration' ? stripPath() : coursePath()
  const pit = test === 'obstacles' ? mudPatch() : null
  if (test === 'acceleration') buildStrip(kit, scene, density)
  else buildCourse(kit, scene, path, density)
  return {
    lengthS: lengthS(record),
    rate: RENDER.playRate[test],
    at(timeS) {
      const frame = frameAt(record, timeS)
      const pose = poseAt(path, frame.s, shape.footprintM)
      return {
        pose,
        sinkM: frame.sinkM,
        // The strip is concrete; the course is earth, and the pit leaves its mark.
        mudShare: pit ? courseMud(pose.x, pit) : 0,
        wearShare: trialWear(),
        firedS: null,
        // Concrete dust on the strip, earth on the course, and mud flung up in the pit.
        dust: test === 'acceleration' ? 'concrete' : pit && pose.x >= pit.fromX && pose.x <= pit.toX ? 'mud' : 'earth',
        where: test === 'acceleration' ? { test, s: frame.s } : { test, s: frame.s, path },
        frame: { speedKmh: frame.vMs * 3.6, distanceM: frame.s },
        done: frame.done,
      }
    },
  }
}

/** The endurance run as a time-lapse: each leg has its own ground, and smoke rises when the powerpack is wrecked. */
function enduranceShow(kit: Kit, scene: Scene, run: EnduranceRun, shape: TankShape, engineAt: 'rear' | 'front'): Show {
  const k = RENDER.endurance.smoke
  const lapse = timelapseOf(run)
  const grounds = run.legs.map((leg) => legGround(leg.id))
  const legs = grounds.map((ground) => {
    const group = buildLeg(kit, ground)
    group.visible = false
    scene.add(group)
    return group
  })
  const ball = new SphereGeometry(1, k.sides, k.sides)
  const puffs = Array.from({ length: k.puffs }, () => {
    const puff = kit.mesh(ball, RENDER.colours.smoke, k.opacity)
    puff.visible = false
    scene.add(puff)
    return puff
  })
  const deckX = (engineAt === 'front' ? 1 : -1) * shape.lengthM * k.deckShare

  return {
    lengthS: lapse.lengthS,
    rate: RENDER.playRate.endurance,
    at(timeS) {
      const frame = lapse.at(timeS)
      const ground = grounds[frame.legIndex]!
      legs.forEach((group, index) => (group.visible = index === frame.legIndex))
      const pose = poseAt(ground.path, placeOnLeg(ground, frame.legM), shape.footprintM)
      const wrecked = frame.event?.ended === true
      puffs.forEach((puff, index) => {
        const at = wrecked ? puffAt(index, frame.heldS) : null
        puff.visible = at !== null
        if (!at) return
        puff.position.set(pose.x + deckX - at.driftM, pose.y + shape.turret.baseM + at.upM, 0)
        puff.scale.setScalar(at.sizeM)
      })
      return {
        pose,
        sinkM: 0,
        mudShare: enduranceMud(frame.km),
        wearShare: enduranceWear(frame.km),
        firedS: null,
        // A lap is hours long: puffs would be gone before they were seen.
        dust: null,
        where: { test: 'endurance', leg: ground.id },
        frame: { speedKmh: frame.speedKmh, distanceM: frame.km * 1000, lapse: frame },
        done: frame.done,
      }
    },
  }
}

/**
 * A firing test, target by target: the board comes up down the range, each
 * round is seen to leave the gun and land, and a board that is hit goes down.
 */
function shootShow(kit: Kit, scene: Scene, run: GunneryRun, fire: Fire, shape: TankShape, density: number): Show {
  const k = RENDER.shoot
  const c = RENDER.colours
  const reel = reelOf(run, fire)
  // The range is long: it is laid in short pieces, so no one piece reaches from behind a camera to far ahead of it.
  const line: Point[] = []
  for (let x = k.fromM; x <= k.toM; x += k.pieceM) line.push({ x, y: 0 })
  scene.add(
    kit.ribbon(line, RENDER.ground.sizeM, -RENDER.ground.underM, c.ground),
    kit.ribbon(line.filter((point) => point.x <= k.laneToM), k.laneWidthM, 0, run.moving ? c.earth : c.concrete),
  )

  scene.add(buildSolids(kit, rangeScenery({ fromX: k.sceneryFromM, toX: k.sceneryToM, laneHalfM: k.laneWidthM / 2, density })))

  // The posts keep pace with the tank a step at a time, so there are always some beside it to show it moving.
  const posts = new Group()
  const post = RENDER.strip
  for (let n = -k.postsEachWay; n <= k.postsEachWay; n++) {
    for (const side of [-1, 1]) {
      const mark = kit.box(post.postWidthM, post.postHeightM, post.postWidthM, c.post)
      mark.position.set(n * k.postEveryM, post.postHeightM / 2, side * (k.laneWidthM / 2 + post.postOffM))
      posts.add(mark)
    }
  }
  scene.add(posts)

  const wide = GUNNERY.target.widthM
  const high = GUNNERY.target.heightM
  const centreY = k.boardFootM + high / 2
  // The board turns about its foot, so it can be laid on its back when it is hit.
  const board = new Group()
  const face = kit.box(k.boardThickM, high, wide, c.board)
  face.position.set(0, high / 2, 0)
  const middle = kit.box(k.boardThickM, k.boardMarkM, k.boardMarkM, c.boardMark)
  middle.position.set(-k.boardThickM / 2, high / 2, 0)
  board.add(face, middle)
  scene.add(board)
  const dot = new SphereGeometry(k.markM, 8, 8)
  const marks = Array.from({ length: RANGE.gunnery.shotsPerTarget }, () => ({
    hit: kit.mesh(dot, c.strikeHit),
    miss: kit.mesh(dot, c.strikeMiss),
  }))
  for (const mark of marks) scene.add(mark.hit, mark.miss)
  const tracer = kit.glow(new BoxGeometry(k.tracerLongM, k.tracerThickM, k.tracerThickM), c.tracer)
  const flash = kit.fireball(new SphereGeometry(1, 16, 12), c.flash)
  scene.add(tracer, flash)

  const reach = RANGE.gunnery.plotM
  const clamp = (m: number): number => Math.max(-reach, Math.min(reach, m))
  const muzzleX = shape.gun.rootXM + shape.gun.lengthM

  return {
    lengthS: reel.lengthS,
    rate: RENDER.playRate.shoot,
    at(timeS) {
      const frame = reel.at(timeS)
      const target = run.targets[frame.targetIndex]
      posts.position.x = Math.round(frame.tankM / k.postEveryM) * k.postEveryM

      board.position.set(frame.boardM, frame.fallen ? k.boardThickM : k.boardFootM, 0)
      board.rotation.z = frame.fallen ? -Math.PI / 2 : 0
      board.visible = target !== undefined

      // Where each round that has landed went. One that fell short is a mark on the ground in front of the board.
      const place = (index: number): { x: number; y: number; z: number } => {
        const shot = target?.shots[index]
        return {
          x: frame.boardM - k.boardThickM,
          y: Math.max(k.markFloorM, centreY + clamp(shot?.upM ?? 0)),
          z: clamp(shot?.acrossM ?? 0),
        }
      }
      marks.forEach((mark, index) => {
        const shot = target?.shots[index]
        const shown = shot !== undefined && index < frame.landed
        // The mark of a hit goes down with the board.
        mark.hit.visible = shown && shot.hit && !frame.fallen
        mark.miss.visible = shown && !shot.hit
        const at = place(index)
        mark.hit.position.set(at.x, at.y, at.z)
        mark.miss.position.set(at.x, at.y, at.z)
      })

      const muzzle = { x: frame.tankM + muzzleX, y: shape.gun.yM, z: 0 }
      tracer.visible = frame.flightShare !== null
      if (frame.flightShare !== null) {
        const to = place(frame.shotIndex)
        const share = frame.flightShare
        tracer.position.set(muzzle.x + (to.x - muzzle.x) * share, muzzle.y + (to.y - muzzle.y) * share, muzzle.z + (to.z - muzzle.z) * share)
      }
      const fresh = frame.sinceFiredS !== null && frame.sinceFiredS < k.flashS
      flash.visible = fresh
      if (fresh) {
        flash.position.set(muzzle.x, muzzle.y, muzzle.z)
        flash.scale.setScalar(k.flashM * (1 - frame.sinceFiredS! / k.flashS) + 0.01)
      }

      const cut = RENDER.camera.director.shoot.cutShare
      return {
        pose: { x: frame.tankM, y: 0, pitchRad: 0 },
        sinkM: 0,
        mudShare: 0,
        wearShare: trialWear(),
        firedS: frame.sinceFiredS,
        dust: 'earth',
        where: {
          test: 'shoot',
          board: { x: frame.boardM, y: centreY, z: 0 },
          onTarget: frame.phase === 'strike' || (frame.flightShare !== null && frame.flightShare >= cut),
        },
        frame: { speedKmh: frame.speedKmh, distanceM: frame.tankM, shoot: frame },
        done: frame.done,
      }
    },
  }
}

/**
 * Opens the 3D view in `host` and starts playing. Throws when the device
 * cannot give it a 3D drawing surface.
 */
export function openRangeView(args: RangeViewArgs): RangeView {
  let tier = args.quality
  const renderer = new WebGLRenderer({ antialias: TIERS[tier].antialias, powerPreference: 'low-power' })
  const kit = new Kit()
  const scene = new Scene()
  const source = args.source
  const density = TIERS[tier].scenery
  // The night shoot is lit by what little there is.
  const dark = source.test === 'night'
  const daylight = openDaylight(scene, renderer, dark, tier, RENDER.fog)

  const shape = tankShapeOf(args.spec, args.geometry)
  const tank = buildTank(kit, shape, tonesOf(args.paint))
  scene.add(tank)
  const show = source.test === 'endurance'
    ? enduranceShow(kit, scene, source.run, shape, args.spec.hull.engineAt)
    : 'record' in source
      ? driveShow(kit, scene, source.test, source.record, shape, density)
      : shootShow(kit, scene, source.run, source.fire, shape, density)

  shaded(scene)
  // Grass stands only where the ground is flat; it would float over the hills of the other runs.
  const flat = source.test === 'acceleration' || source.test === 'obstacles'
  const grass = flat ? openGrass(tier, RENDER.course.widthM / 2 + 0.4, -RENDER.ground.underM) : null
  if (grass) scene.add(grass.mesh)

  const cam = RENDER.camera
  let view = args.view
  const camera = new PerspectiveCamera(cam.fovDeg, 1, cam.nearM, cam.farM)

  const canvas = renderer.domElement
  canvas.setAttribute('role', 'img')
  canvas.setAttribute('aria-label', args.label)
  args.host.append(canvas)

  const resize = (): void => {
    const width = args.host.clientWidth
    const height = args.host.clientHeight
    if (width === 0 || height === 0) return
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, TIERS[tier].pixelRatio))
    renderer.setSize(width, height, false)
    camera.aspect = width / height
    camera.updateProjectionMatrix()
  }
  const watcher = new ResizeObserver(() => {
    resize()
    draw()
  })

  const endS = show.lengthS
  let timeS = 0
  let lastMs = 0
  let ticking = 0
  let playing = false
  let disposed = false
  let meter = createFrameMeter()

  let lastDistanceM: number | null = null
  const dust = new Dust(kit, RENDER.dust.trials)
  scene.add(dust.mesh)
  const marks = new Marks(kit, RENDER.marks.trials)
  scene.add(marks.mesh)
  const ruts = new DustTrail()
  let firedBefore: number | null = null
  const trail = new DustTrail()
  const fumes = new DustTrail()
  const working = new Working()
  const deckX = exhaustDeckX(shape, args.spec.hull.engineAt)
  let pipes = 0

  /** Put the tank and the camera where the run has them at `timeS`, and draw. */
  function draw(): boolean {
    const now = show.at(timeS)
    if (lastDistanceM !== null) rollTracks(tank, now.frame.distanceM - lastDistanceM)
    lastDistanceM = now.frame.distanceM
    setMud(tank, now.mudShare)
    setWear(tank, now.wearShare)
    // Puffs at the back of both tracks, aged in watched seconds so a sped-up run does not blink them away.
    const watchedS = timeS / show.rate
    const ground = now.dust ? RENDER.dust.kinds[now.dust] : null
    const puffs = ground ? trail.due(now.frame.distanceM, ground.everyM) : 0
    for (let i = 0; i < puffs; i++) {
      for (const side of [-1, 1]) {
        dust.kick(now.pose.x - shape.lengthM / 2 - RENDER.dust.behindM, now.pose.y - now.sinkM, side * shape.track.centreZM, ground!, watchedS)
      }
    }
    // Exhaust off the engine deck, thick and dark while it pulls away or climbs.
    if (now.dust) {
      const speedMs = now.frame.speedKmh / 3.6
      const hard = working.at(timeS, speedMs, now.pose.pitchRad)
      const ex = RENDER.dust.exhaust
      const look = hard ? ex.hard : ex.light
      const due = fumes.due(watchedS, hard ? ex.hardEveryS : ex.everyS)
      for (let i = 0; i < due; i++) {
        const pipe = (pipes++ % 2 === 0 ? 1 : -1) * shape.track.centreZM * ex.pipeShare
        dust.kick(now.pose.x + deckX, now.pose.y - now.sinkM + shape.turret.baseM + ex.upM, pipe, look, watchedS, { x: -ex.driftM, z: 0 })
      }
    }
    // Dust blown off the ground under the muzzle when the gun fires.
    if (justFired(now.firedS, firedBefore)) {
      const muzzleX = now.pose.x + shape.gun.rootXM + shape.gun.lengthM
      for (const puff of blastRing()) {
        dust.kick(muzzleX + puff.x, now.pose.y - now.sinkM, puff.z, RENDER.dust.blast.look, watchedS, { x: puff.driftX, z: puff.driftZ })
      }
    }
    firedBefore = now.firedS
    dust.show(watchedS)
    // Ruts under the back of both tracks, tipped as the ground is.
    const laid = now.dust ? ruts.due(now.frame.distanceM, RENDER.marks.everyM) : 0
    for (let i = 0; i < laid; i++) {
      const backM = -shape.track.lengthM / 2 + RENDER.marks.longM / 2
      const y = now.pose.y - now.sinkM + Math.sin(now.pose.pitchRad) * backM
      for (const side of [-1, 1]) {
        marks.lay(now.pose.x + backM, y, side * shape.track.centreZM, 0, now.pose.pitchRad, shape.track.widthM * RENDER.marks.widthShare, RENDER.marks.colours[now.dust!], watchedS)
      }
    }
    marks.show(watchedS)
    tank.position.set(now.pose.x, now.pose.y - now.sinkM, 0)
    // The gun kicks back when it fires, and the tank rocks with it.
    const rock = setRecoil(tank, recoilAt(now.firedS === null ? null : now.firedS / show.rate))
    tank.rotation.z = now.pose.pitchRad + rock
    const shot = shotAt(view, now.where, now.pose)
    camera.position.set(shot.from.x, shot.from.y, shot.from.z)
    camera.lookAt(shot.to.x, shot.to.y, shot.to.z)
    daylight.follow(camera, tank.position)
    grass?.follow(tank.position)
    renderer.render(scene, camera)
    args.onFrame({ timeS, ...now.frame })
    return now.done
  }

  function stop(): void {
    if (ticking !== 0) cancelAnimationFrame(ticking)
    ticking = 0
    playing = false
  }

  function tick(nowMs: number): void {
    ticking = 0
    if (disposed) return
    // The screen it was on has gone: stop, and give everything back.
    if (!args.host.isConnected) {
      dispose()
      return
    }
    const passedS = lastMs === 0 ? 0 : Math.min((nowMs - lastMs) / 1000, RENDER.maxFrameS)
    const fps = lastMs === 0 ? null : meter.add(nowMs - lastMs)
    lastMs = nowMs
    timeS = Math.min(timeS + passedS * show.rate, endS)
    if (fps !== null) args.onMeasured(fps)
    if (disposed) return
    if (draw()) {
      stop()
      args.onState({ playing: false, ended: true })
    } else {
      ticking = requestAnimationFrame(tick)
    }
  }

  function play(): void {
    if (disposed || playing) return
    if (timeS >= endS) timeS = 0
    lastMs = 0
    playing = true
    ticking = requestAnimationFrame(tick)
    args.onState({ playing: true, ended: false })
  }

  function pause(): void {
    if (disposed || !playing) return
    stop()
    args.onState({ playing: false, ended: false })
  }

  function seek(toS: number): void {
    if (disposed) return
    timeS = Math.min(Math.max(toS, 0), endS)
    // While it plays, the next picture is drawn from here anyway.
    if (!playing) draw()
  }

  function setView(next: ViewId): void {
    if (disposed) return
    view = next
    if (!playing) draw()
  }

  function setQuality(next: TierId): void {
    if (disposed || next === tier) return
    tier = next
    daylight.setTier(tier)
    grass?.setTier(tier)
    meter = createFrameMeter()
    resize()
    if (!playing) draw()
  }

  function dispose(): void {
    if (disposed) return
    disposed = true
    stop()
    watcher.disconnect()
    daylight.dispose()
    grass?.dispose()
    kit.dispose()
    renderer.dispose()
    canvas.remove()
  }

  resize()
  watcher.observe(args.host)
  play()
  return { lengthS: endS, play, pause, seek, setView, setQuality, dispose }
}

interface Puff {
  x: number
  y: number
  z: number
  bornS: number
  look: PuffLook
  /** How much bigger or smaller than the rest, and which way it drifts off the track. */
  scale: number
  driftX: number
  driftZ: number
}

/** A pool of dust puffs, every one a copy of one mesh so a cloud is one thing to draw; the oldest given up for the newest. Times are seconds of watching. */
export class Dust {
  readonly mesh: InstancedMesh
  private readonly puffs: (Puff | null)[]
  private next = 0
  private lastS: number | null = null
  private thrown = 0
  private readonly matrix = new Matrix4()
  private readonly colour = new Color()

  constructor(kit: Kit, capacity: number) {
    this.mesh = kit.cloud(new SphereGeometry(0.5, RENDER.dust.sides, RENDER.dust.rings), RENDER.dust.opacity, capacity)
    this.puffs = Array.from({ length: capacity }, () => null)
    const white = new Color('#ffffff')
    for (let i = 0; i < capacity; i++) {
      this.mesh.setColorAt(i, white)
      this.mesh.setMatrixAt(i, this.matrix.makeScale(0, 0, 0))
    }
    this.mesh.frustumCulled = false
  }

  /**
   * Leave a puff here, now. It is spread a little about the spot, the same way
   * every time, and drifts the way `drift` points (metres over its life), or
   * else out from the tank's middle line.
   */
  kick(x: number, y: number, z: number, look: PuffLook, nowS: number, drift?: { x: number; z: number }): void {
    const k = RENDER.dust
    const n = this.thrown++
    // A number from -1 to 1 for each puff and each use, the same every time.
    const jitter = (seed: number): number => (((Math.sin((n + 1) * 12.9898 + seed * 78.233) * 43758.5453) % 1) + 1) % 1 * 2 - 1
    const out = Math.sign(z) || 1
    this.puffs[this.next] = {
      x: x + jitter(1) * k.spreadM * (drift ? 0.3 : 1), y, z: z + jitter(2) * k.spreadM * (drift ? 0.15 : 0.5), bornS: nowS, look,
      scale: 1 + jitter(3) * k.sizeSpread,
      driftX: drift ? drift.x * (1 + 0.3 * jitter(4)) : jitter(4) * k.driftM * 0.5,
      driftZ: drift ? drift.z * (1 + 0.3 * jitter(5)) : out * (0.5 + 0.5 * Math.abs(jitter(5))) * k.driftM,
    }
    this.mesh.setColorAt(this.next, this.colour.set(look.colour))
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
    this.next = (this.next + 1) % this.puffs.length
  }

  /** Swell, lift and shrink every puff to how it is at `nowS`. Going back in time clears the air. */
  show(nowS: number): void {
    if (this.lastS !== null && nowS < this.lastS) this.puffs.fill(null)
    this.lastS = nowS
    this.puffs.forEach((puff, i) => {
      const at = puff ? dustAt(nowS - puff.bornS, puff.look) : null
      if (!puff || !at) {
        this.puffs[i] = null
        this.mesh.setMatrixAt(i, this.matrix.makeScale(0, 0, 0))
        return
      }
      const size = at.sizeM * puff.scale
      const life = (nowS - puff.bornS) / RENDER.dust.lifeS
      this.matrix.makeScale(size, size * 0.8, size).setPosition(puff.x + puff.driftX * life, puff.y + size * 0.35 + at.riseM, puff.z + puff.driftZ * life)
      this.mesh.setMatrixAt(i, this.matrix)
    })
    this.mesh.instanceMatrix.needsUpdate = true
  }

  /** How many puffs are in the air. */
  get showing(): number {
    return this.puffs.filter((puff) => puff !== null).length
  }
}

/** A pool of sparks that glow without light, drawn afresh each frame from the strikes still throwing them. */
export class Sparks {
  readonly mesh: InstancedMesh
  private used = 0
  private readonly matrix = new Matrix4()
  private readonly colour = new Color()
  private readonly hot = new Color(RENDER.sparks.hot)
  private readonly cool = new Color(RENDER.sparks.cool)

  constructor(kit: Kit, capacity: number) {
    this.mesh = kit.glowing(new OctahedronGeometry(0.5, 0), capacity)
    for (let i = 0; i < capacity; i++) {
      this.mesh.setColorAt(i, this.hot)
      this.mesh.setMatrixAt(i, this.matrix.makeScale(0, 0, 0))
    }
    this.mesh.frustumCulled = false
  }

  /** Start a new frame with no sparks. */
  clear(): void {
    this.used = 0
  }

  /**
   * The sparks of one strike at `at`, `ageS` watched seconds after it, thrown
   * back along `out` (a level-or-not unit line off the plate). Past the pool's
   * size the rest wait.
   */
  throw(at: Vector3, out: Vector3, flights: readonly SparkFlight[], ageS: number): void {
    const across = new Vector3(-out.z, 0, out.x)
    if (across.lengthSq() < 1e-9) across.set(1, 0, 0)
    across.normalize()
    for (const flight of flights) {
      if (this.used >= this.mesh.instanceMatrix.count) return
      const now = sparkAt(flight, ageS)
      if (!now) continue
      this.matrix.makeScale(now.sizeM, now.sizeM, now.sizeM).setPosition(
        at.x + out.x * now.outM + across.x * now.acrossM,
        Math.max(now.sizeM / 2, at.y + out.y * now.outM + now.upM),
        at.z + out.z * now.outM + across.z * now.acrossM,
      )
      this.mesh.setMatrixAt(this.used, this.matrix)
      this.mesh.setColorAt(this.used, this.colour.copy(this.hot).lerp(this.cool, now.cooled))
      this.used++
    }
  }

  /** Show what this frame threw. */
  show(): void {
    this.mesh.count = this.used
    this.mesh.instanceMatrix.needsUpdate = true
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
  }

  /** How many sparks are in the air. */
  get showing(): number {
    return this.used
  }
}

/** Where the exhaust leaves the engine deck, along the tank from its middle. */
export function exhaustDeckX(shape: TankShape, engineAt: 'rear' | 'front'): number {
  return (engineAt === 'front' ? 1 : -1) * shape.lengthM * RENDER.dust.exhaust.deckShare
}

/** Whether the engine is working hard: speeding up fast, or climbing. Times are seconds of the run. */
export class Working {
  private lastS: number | null = null
  private lastMs = 0
  private pulling = false

  at(timeS: number, speedMs: number, pitchRad: number): boolean {
    const ex = RENDER.dust.exhaust
    const passedS = this.lastS === null ? 0 : timeS - this.lastS
    // The same moment again (a redraw) keeps its answer; going back starts afresh.
    if (passedS !== 0 || this.lastS === null) {
      this.pulling = passedS > 0 && (speedMs - this.lastMs) / passedS > ex.hardAccelMs2
      this.lastS = timeS
      this.lastMs = speedMs
    }
    return this.pulling || pitchRad > ex.climbRad
  }
}

interface Mark {
  bornS: number
  matrix: Matrix4
  widthM: number
}

/** A pool of track marks lying on the ground, the oldest given up for the newest. Times are seconds of watching. */
export class Marks {
  readonly mesh: InstancedMesh
  private readonly marks: (Mark | null)[]
  private next = 0
  private lastS: number | null = null
  private readonly matrix = new Matrix4()
  private readonly colour = new Color()
  private readonly spin = new Quaternion()
  private readonly axisY = new Vector3(0, 1, 0)
  private readonly axisZ = new Vector3(0, 0, 1)
  private readonly tilt = new Quaternion()
  private readonly at = new Vector3()
  private readonly size = new Vector3()

  constructor(kit: Kit, capacity: number) {
    // A strip one metre square lying flat; each copy is stretched to the mark.
    const strip = new PlaneGeometry(1, 1)
    strip.rotateX(-Math.PI / 2)
    this.mesh = kit.decals(strip, RENDER.marks.opacity, capacity)
    this.marks = Array.from({ length: capacity }, () => null)
    for (let i = 0; i < capacity; i++) {
      this.mesh.setColorAt(i, this.colour.set('#000000'))
      this.mesh.setMatrixAt(i, this.matrix.makeScale(0, 0, 0))
    }
    this.mesh.frustumCulled = false
  }

  /**
   * Lay a mark centred here, now: `widthM` across, running the way the tank
   * faces (`turnRad` about the upright, nought along x) and tipped `pitchRad`
   * nose up, as the ground is under it.
   */
  lay(x: number, y: number, z: number, turnRad: number, pitchRad: number, widthM: number, colour: string, nowS: number): void {
    this.spin.setFromAxisAngle(this.axisY, turnRad).multiply(this.tilt.setFromAxisAngle(this.axisZ, pitchRad))
    const matrix = new Matrix4().compose(this.at.set(x, y + RENDER.marks.liftM, z), this.spin, this.size.set(1, 1, 1))
    this.marks[this.next] = { bornS: nowS, matrix, widthM }
    this.mesh.setColorAt(this.next, this.colour.set(colour))
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true
    this.next = (this.next + 1) % this.marks.length
  }

  /** Narrow every mark to how it is at `nowS`. Going back in time wipes the ground clean. */
  show(nowS: number): void {
    if (this.lastS !== null && nowS < this.lastS) this.marks.fill(null)
    this.lastS = nowS
    this.marks.forEach((mark, i) => {
      const share = mark ? markAt(nowS - mark.bornS) : null
      if (!mark || share === null) {
        this.marks[i] = null
        this.mesh.setMatrixAt(i, this.matrix.makeScale(0, 0, 0))
        return
      }
      this.matrix.makeScale(RENDER.marks.longM, 1, mark.widthM * share).premultiply(mark.matrix)
      this.mesh.setMatrixAt(i, this.matrix)
    })
    this.mesh.instanceMatrix.needsUpdate = true
  }

  /** How many marks are on the ground. */
  get showing(): number {
    return this.marks.filter((mark) => mark !== null).length
  }
}
