import * as THREE from 'three'

// One canvas, two acts.
// Act 1: the dusk exterior. Lamps switch on and the name rises behind the roofline.
// Act 2: the hall rebuilt as 3D geometry. The picture is projected back on to it
//        from the viewpoint it was made from, so the camera can walk down the aisle.
const W = 1800, H = 1273, VX = 905, VY = 660, F = 1000

const extFrag = `
varying vec2 vUv; uniform sampler2D map, title; uniform vec2 res; uniform float on, rise, zoom, fade, time;
float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}
void main(){
  float asp = res.x/res.y, split = asp>1. ? .47 : .56, band = 1.-split;
  vec2 c = vec2(.5, asp>1.?.47:.40);
  vec2 s = c + (vUv-c)/(1.+zoom*zoom*3.4);
  // Photo fills the lower band; only open sky above the roof is stretched.
  float y = s.y<band ? s.y/band*.735 : .735+(s.y-band)/split*.265;
  float w = asp/band*.735/2.207;
  float x = asp>1. ? .455+(s.x-.5)*min(w,.91) : .415+(s.x-.5)*w;
  vec3 col = texture2D(map, vec2(x,y)).rgb;
  float sky = smoothstep(.13,.27,col.b-col.r)*smoothstep(.47,.52,y);
  float warm = smoothstep(.04,.3,col.r-col.b)*smoothstep(.45,.8,col.r);
  float d = distance(vec2(x*2.2,y),vec2(.9,.5));
  float lit = smoothstep(0.,.35,on*2.1-d);
  vec3 night = col*vec3(.2,.25,.42);
  vec3 c2 = mix(night,col,lit);
  c2 += col*warm*lit*(.3+.06*sin(time*2.+x*40.));
  c2 += vec3(1.,.72,.34)*exp(-abs(on*2.1-d-.12)*9.)*warm*.9;
  c2 = mix(c2, c2*vec3(.62,.66,.82), sky*smoothstep(.7,1.,vUv.y));
  vec2 g = vUv*vec2(asp,1.)*70.; vec2 id=floor(g);
  float star = step(.985,hash(id))*smoothstep(.22,.0,length(fract(g)-.5))*(.5+.5*sin(time*1.5+hash(id+3.)*40.));
  c2 += star*sky*smoothstep(.55,.95,vUv.y)*.6;
  vec4 t = texture2D(title, vec2(s.x, s.y+(1.-rise)*.32));
  c2 = mix(c2, t.rgb, t.a*sky*min(1.,rise*1.6));
  c2 += vec3(1.,.82,.5)*smoothstep(.55,1.,zoom)*1.15;
  gl_FragColor = vec4(c2, fade);
}`
const hallVert = `varying vec3 vP; void main(){ vP=position; gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);} `
const hallFrag = `
varying vec3 vP; uniform sampler2D map; uniform float lights, reveal;
void main(){
  vec2 px = vec2(${VX}.,${VY}.) + vec2(vP.x,-vP.y)/max(-vP.z,.01)*${F}.;
  vec2 uv = vec2(px.x/${W}., 1.-px.y/${H}.);
  vec3 c = texture2D(map,clamp(uv,.002,.998)).rgb;
  // lamps come on row by row, from the doors to the stage
  float e = lights*46.+vP.z;
  float l = smoothstep(0.,14.,e);
  float front = exp(-abs(e-5.)*.3)*smoothstep(1.,.75,lights);
  vec3 dark = c*vec3(.16,.2,.36);
  c = mix(dark, c*1.06, l) + c*vec3(1.,.7,.35)*front*.45;
  gl_FragColor = vec4(c, reveal);
}`

function quad(a, b, c, d, n = 1) {
  const g = new THREE.BufferGeometry()
  const pos = [], idx = []
  const A = new THREE.Vector3(...a), B = new THREE.Vector3(...b), C = new THREE.Vector3(...c), D = new THREE.Vector3(...d)
  for (let i = 0; i <= n; i++) {
    const p = A.clone().lerp(D, i / n), q = B.clone().lerp(C, i / n)
    pos.push(...p.toArray(), ...q.toArray())
    if (i < n) { const k = i * 2; idx.push(k, k + 1, k + 2, k + 1, k + 3, k + 2) }
  }
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setIndex(idx)
  return g
}

function paintTitle(canvas, w, h) {
  canvas.width = w; canvas.height = h
  const x = canvas.getContext('2d'), wide = w > h
  x.clearRect(0, 0, w, h)
  x.textAlign = 'center'; x.textBaseline = 'alphabetic'
  const lines = wide ? ['VVH MAHAL'] : ['VVH', 'MAHAL']
  let size = 100
  x.font = `${size}px "Rozha One"`
  const widest = Math.max(...lines.map((l) => x.measureText(l).width))
  size = Math.min(size * (w * (wide ? 0.8 : 0.9)) / widest, wide ? h * 0.4 : h * 0.2)
  x.font = `${size}px "Rozha One"`
  const grad = x.createLinearGradient(0, h * 0.1, 0, h * 0.4)
  grad.addColorStop(0, '#fff6e2'); grad.addColorStop(1, '#ffc15a')
  x.fillStyle = grad
  // Tall letters whose feet stand behind the roofline.
  const tall = wide ? 1.5 : 1.55, foot = wide ? h * 0.545 : h * 0.6
  x.setTransform(1, 0, 0, tall, 0, 0)
  lines.forEach((l, i) => x.fillText(l, w / 2, foot / tall - (lines.length - 1 - i) * size * 0.84))
}

export async function createScene(canvas, still) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' })
  renderer.outputColorSpace = THREE.LinearSRGBColorSpace
  renderer.setPixelRatio(Math.min(devicePixelRatio, 1.75))
  renderer.autoClear = false
  const load = (u) => new THREE.TextureLoader().loadAsync(u)
  const [ext, hall] = await Promise.all([load(canvas.dataset.exterior), load(canvas.dataset.hall),
    document.fonts.load('100px "Rozha One"', 'VVH MAHAL')])
  hall.anisotropy = renderer.capabilities.getMaxAnisotropy()
  // Act 1
  const tc = document.createElement('canvas'), title = new THREE.CanvasTexture(tc)
  title.generateMipmaps = false; title.minFilter = THREE.LinearFilter
  const eu = { map: { value: ext }, title: { value: title }, res: { value: new THREE.Vector2(1, 1) }, on: { value: 0 }, rise: { value: 0 }, zoom: { value: 0 }, fade: { value: 1 }, time: { value: 0 } }
  const eScene = new THREE.Scene(), eCam = new THREE.OrthographicCamera(-1, 1, 1, -1, 0, 1)
  eScene.add(new THREE.Mesh(new THREE.PlaneGeometry(2, 2), new THREE.ShaderMaterial({
    uniforms: eu, fragmentShader: extFrag, transparent: true, depthTest: false,
    vertexShader: 'varying vec2 vUv; void main(){vUv=uv; gl_Position=vec4(position.xy,0.,1.);}' })))
  // Act 2
  const hu = { map: { value: hall }, lights: { value: 0 }, reveal: { value: 1 } }
  const hMat = new THREE.ShaderMaterial({ uniforms: hu, vertexShader: hallVert, fragmentShader: hallFrag, side: THREE.DoubleSide })
  const hScene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(60, 1, 0.05, 80)
  const X = 11.85, B = -2.4, T = 4.8, D = -30, N = -0.3
  const O = 8.4, cy = -1.5, cz = -4.6, ce = -21.5, L = -1.75, R = 2.05
  ;[
    quad([-X, B, N], [X, B, N], [X, B, D], [-X, B, D], 30), // floor
    quad([-X, T, N], [X, T, N], [X, T, D], [-X, T, D], 30), // ceiling
    quad([-X, B, N], [-X, T, N], [-X, T, D], [-X, B, D], 30),
    quad([X, B, N], [X, T, N], [X, T, D], [X, B, D], 30),
    quad([-X, B, D], [X, B, D], [X, T, D], [-X, T, D]), // stage wall
    quad([-O, cy, cz], [L, cy, cz], [L, cy, ce], [-O, cy, ce], 20), // seat blocks
    quad([L, B, cz], [L, cy, cz], [L, cy, ce], [L, B, ce], 20),
    quad([-O, B, cz], [L, B, cz], [L, cy, cz], [-O, cy, cz]),
    quad([R, cy, cz], [O, cy, cz], [O, cy, ce], [R, cy, ce], 20),
    quad([R, B, cz], [R, cy, cz], [R, cy, ce], [R, B, ce], 20),
    quad([R, B, cz], [O, B, cz], [O, cy, cz], [R, cy, cz]),
  ].forEach((g) => { const m = new THREE.Mesh(g, hMat); m.frustumCulled = false; hScene.add(m) })
  // Falling petals: jasmine, marigold, rose
  const COUNT = innerWidth < 700 ? 90 : 190
  const petal = new THREE.PlaneGeometry(0.11, 0.17, 2, 4), pp = petal.attributes.position
  for (let i = 0; i < pp.count; i++) {
    const v = pp.getY(i) / 0.085
    pp.setX(i, pp.getX(i) * (1 - v * v * 0.75)); pp.setZ(i, v * v * 0.035)
  }
  const petals = new THREE.InstancedMesh(petal, new THREE.MeshBasicMaterial({ side: THREE.DoubleSide }), COUNT)
  petals.frustumCulled = false
  const cols = ['#fff7e6', '#ffb02e', '#ff8c1a', '#d8284f', '#fff1cf'].map((c) => new THREE.Color().setStyle(c, THREE.LinearSRGBColorSpace))
  const seeds = Array.from({ length: COUNT }, (_, i) => {
    petals.setColorAt(i, cols[i % cols.length])
    return [(Math.random() - 0.5) * 9, Math.random() * 7, -9.5 - Math.random() * 12, 0.25 + Math.random() * 0.4, Math.random() * 6.28]
  })
  hScene.add(petals)
  const o = new THREE.Object3D()
  const state = { on: 0, rise: 0, enter: 0, fade: 1, lights: 0, walk: 0, petals: 0, visible: true }
  let mx = 0, my = 0, tx = 0, ty = 0
  const move = (e) => { tx = e.clientX / innerWidth - 0.5; ty = e.clientY / innerHeight - 0.5 }
  addEventListener('pointermove', move)
  let lw = 0
  function size() {
    const w = canvas.clientWidth, h = canvas.clientHeight
    renderer.setSize(w, h, false); eu.res.value.set(w, h)
    const a = w / h
    cam.aspect = a
    cam.fov = 2 * Math.atan(Math.min(0.6, 0.88 / a)) * 180 / Math.PI
    cam.updateProjectionMatrix()
    if (w !== lw) { lw = w }
    title.dispose(); paintTitle(tc, Math.min(2048, w * 1.5) | 0, (Math.min(2048, w * 1.5) * h / w) | 0); title.needsUpdate = true
  }
  size(); addEventListener('resize', size)
  function frame(ms) {
    if (!state.visible) return
    const t = ms / 1000
    mx += (tx - mx) * 0.05; my += (ty - my) * 0.05
    eu.on.value = state.on; eu.rise.value = state.rise; eu.zoom.value = state.enter; eu.fade.value = state.fade; eu.time.value = t
    hu.lights.value = state.lights
    renderer.clear()
    if (state.fade < 1) {
      cam.position.set(mx * 0.5, -my * 0.25, -0.7 - state.walk * 5)
      cam.rotation.set(-my * 0.02, -mx * 0.05, 0)
      petals.visible = state.petals > 0.01
      if (petals.visible) {
        for (let i = 0; i < COUNT; i++) {
          const [x, y, z, s, r] = seeds[i]
          const yy = 4.6 - ((y + t * s) % 7)
          o.position.set(x + Math.sin(t * 0.7 + r) * 0.4, yy + (1 - state.petals) * 7, z)
          o.rotation.set(t * s * 2 + r, t * s + r, r); o.updateMatrix(); petals.setMatrixAt(i, o.matrix)
        }
        petals.instanceMatrix.needsUpdate = true
      }
      renderer.render(hScene, cam)
      renderer.clearDepth()
    }
    if (state.fade > 0) renderer.render(eScene, eCam)
  }
  renderer.setAnimationLoop(frame)
  if (still) { state.on = 1; state.rise = 1 }
  return { state, destroy() { renderer.setAnimationLoop(null); removeEventListener('pointermove', move); removeEventListener('resize', size); renderer.dispose() } }
}
