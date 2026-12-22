// The picture on the start screen and the link preview: the game's own tank,
// light and ground, posed hull down behind a ridge. Not part of the game;
// art/pictures/make.mjs opens it. The camera and the pose come from the address.
import { Mesh, PerspectiveCamera, PlaneGeometry, Scene, SphereGeometry, Vector3, WebGLRenderer } from 'three'
import { BASELINE_SPEC } from '../../src/data/baseline'
import { RENDER } from '../../src/data/render'
import { openDaylight, shaded } from '../../src/render/daylight'
import { openGrass } from '../../src/render/grass'
import { loadTankKit } from '../../src/render/kitPieces'
import { Kit } from '../../src/render/rangeScene'
import { rangeScenery } from '../../src/render/scenery'
import { buildSolids, buildTank, setMud, setWear, tonesOf, TURRET } from '../../src/render/tankModel'
import { tankShapeOf } from '../../src/render/tankShape'
import { geometryOf } from '../../src/sim/vehicle'

const asked = new URLSearchParams(location.search)
const n = (key: string, usual: number): number => Number(asked.get(key) ?? usual)
const RIDGE = { x: -8.5, long: 5, high: n('ridge', 1.4), deep: 24 }

await loadTankKit('/')
const renderer = new WebGLRenderer({ antialias: true, preserveDrawingBuffer: true })
renderer.setPixelRatio(window.devicePixelRatio)
renderer.setSize(innerWidth, innerHeight)
document.body.append(renderer.domElement)
const scene = new Scene()
const kit = new Kit()
const daylight = openDaylight(scene, renderer, false, 'high', { nearM: 90, farM: 420 })

const tank = buildTank(kit, tankShapeOf(BASELINE_SPEC, geometryOf(BASELINE_SPEC)), tonesOf('threeColour'))
setMud(tank, 0.55)
setWear(tank, 0.12)
tank.rotation.y = Math.PI
tank.getObjectByName(TURRET)!.rotation.y = n('turret', -0.05)
scene.add(tank)

const ground = kit.mesh(new PlaneGeometry(1400, 1400), RENDER.colours.ground)
ground.rotation.x = -Math.PI / 2
const ridge = kit.mesh(new SphereGeometry(1, 48, 16), RENDER.colours.ground)
ridge.scale.set(RIDGE.long, RIDGE.high, RIDGE.deep)
ridge.position.x = RIDGE.x
// Only the far woods: those on the camera's side would throw shadows across the ridge.
const woods = rangeScenery({ fromX: -260, toX: 260, laneHalfM: 10 }).filter(
  ({ solid }) => solid.kind === 'loft' && Math.max(...solid.rings[0]!.corners.map((c) => c.z)) < 40,
)
scene.add(ground, ridge, buildSolids(kit, woods))
shaded(scene)
ridge.castShadow = false

// Grass on the ridge as well: each tuft is lifted to its surface.
const grass = openGrass('high', 0)
grass.follow(new Vector3(-6, 0, 0))
const material = (grass.mesh as Mesh).material as import('three').MeshLambertMaterial
const before = material.onBeforeCompile
material.onBeforeCompile = (shader, r) => {
  before.call(material, shader, r)
  shader.vertexShader = shader.vertexShader.replace(
    /(vec3 transformed = vec3\([\s\S]*?\);)/,
    `$1
    vec2 onRidge = vec2((stand.x - (${RIDGE.x.toFixed(2)})) / ${RIDGE.long.toFixed(2)}, stand.y / ${RIDGE.deep.toFixed(2)});
    transformed.y += sqrt(max(0.0, 1.0 - dot(onRidge, onRidge))) * ${RIDGE.high.toFixed(2)};`,
  )
}
scene.add(grass.mesh)

const camera = new PerspectiveCamera(n('fov', 41), innerWidth / innerHeight, 0.5, 900)
camera.position.set(n('cx', -15), n('cy', 1.75), n('cz', 8.5))
camera.lookAt(n('lx', -2.3), n('ly', -0.9), n('lz', 0))
daylight.follow(camera, tank.position)
renderer.render(scene, camera)
document.title = 'drawn'
