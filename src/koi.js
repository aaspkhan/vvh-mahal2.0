// A small living koi pond: fish wander, follow the pointer, and ripple when tapped.
export function koi(canvas, still) {
  const x = canvas.getContext('2d')
  let w, h, raf, vis = false, target = null
  const ripples = [], N = innerWidth < 700 ? 7 : 12
  const skins = [['#fff4e6', '#ff5a1f'], ['#ff7a2b', '#fff0dc'], ['#fdf8ee', '#e02f2f'], ['#ffc24a', '#fff6df'], ['#f5efe4', '#20263a']]
  const fish = Array.from({ length: N }, (_, i) => ({ x: Math.random(), y: Math.random(), a: Math.random() * 6.28, s: 0.75 + Math.random() * 0.6, p: Math.random() * 9, skin: skins[i % 5], seg: [] }))
  const pads = Array.from({ length: 9 }, (_, i) => ({ x: (i * 0.37 + 0.05) % 1, y: i % 2 ? 0.84 + (i % 3) * 0.06 : 0.04 + (i % 4) * 0.04, r: 34 + (i * 23) % 46, a: i * 1.3 }))
  function size() {
    const d = Math.min(devicePixelRatio, 2)
    const nw = canvas.clientWidth, nh = canvas.clientHeight
    fish.forEach((f) => { f.x = w ? f.x / w * nw : f.x * nw; f.y = h ? f.y / h * nh : f.y * nh; f.seg = [] })
    w = nw; h = nh; canvas.width = w * d; canvas.height = h * d; x.setTransform(d, 0, 0, d, 0, 0)
  }
  function drawFish(f, t) {
    const len = 13, gap = 8 * f.s
    if (!f.seg.length) for (let i = 0; i < len; i++) f.seg.push([f.x - Math.cos(f.a) * gap * i, f.y - Math.sin(f.a) * gap * i])
    f.seg[0] = [f.x, f.y]
    for (let i = 1; i < len; i++) {
      const p = f.seg[i - 1], q = f.seg[i], a = Math.atan2(q[1] - p[1], q[0] - p[0])
      f.seg[i] = [p[0] + Math.cos(a) * gap, p[1] + Math.sin(a) * gap]
    }
    const wd = [7, 12, 14.5, 15, 14, 12, 10, 8, 6, 4.5, 3, 4, 2]
    const pt = f.seg.map((p, i) => {
      const n = f.seg[Math.min(i + 1, len - 1)], m = f.seg[Math.max(i - 1, 0)]
      const a = Math.atan2(n[1] - m[1], n[0] - m[0]), k = Math.sin(t * 5 + f.p - i * 0.55) * i * 0.28 * f.s
      return [p[0] - Math.sin(a) * k, p[1] + Math.cos(a) * k, a]
    })
    const body = (ox, oy) => {
      x.beginPath()
      pt.forEach(([px, py, a], i) => { const r = wd[i] * f.s; x[i ? 'lineTo' : 'moveTo'](px + Math.sin(a) * r + ox, py - Math.cos(a) * r + oy) })
      for (let i = len - 1; i >= 0; i--) { const [px, py, a] = pt[i], r = wd[i] * f.s; x.lineTo(px - Math.sin(a) * r + ox, py + Math.cos(a) * r + oy) }
      x.closePath()
    }
    x.lineJoin = 'round'
    x.fillStyle = 'rgba(0,14,26,.35)'; body(14, 22); x.fill()
    x.fillStyle = f.skin[0]; x.globalAlpha = 0.6
    ;[1, -1].forEach((d) => { const [px, py, a] = pt[3]; x.beginPath(); x.ellipse(px - Math.sin(a) * 18 * f.s * d, py + Math.cos(a) * 18 * f.s * d, 15 * f.s, 6 * f.s, a - d * 0.75 + Math.sin(t * 3 + f.p) * 0.15, 0, 7); x.fill() })
    const [ex, ey, ea] = pt[len - 1]
    ;[0.42, -0.42].forEach((d) => { x.beginPath(); x.ellipse(ex + Math.cos(ea + d) * 13 * f.s, ey + Math.sin(ea + d) * 13 * f.s, 17 * f.s, 5 * f.s, ea + d, 0, 7); x.fill() })
    x.globalAlpha = 1
    x.strokeStyle = x.fillStyle; x.lineWidth = 5 * f.s; body(0, 0); x.fill(); x.stroke()
    x.save(); body(0, 0); x.clip(); x.fillStyle = f.skin[1]
    ;[[1, 10], [4, 14], [8, 9]].forEach(([i, r], k) => { x.beginPath(); x.ellipse(pt[i][0] + (k - 1) * 3, pt[i][1] + 3, r * f.s * 1.2, r * f.s, pt[i][2], 0, 7); x.fill() })
    x.restore()
    x.fillStyle = '#10141f'
    ;[1, -1].forEach((d) => { const [px, py, a] = pt[0]; x.beginPath(); x.arc(px - Math.sin(a) * 6 * f.s * d, py + Math.cos(a) * 6 * f.s * d, 1.7 * f.s, 0, 7); x.fill() })
  }
  function draw(ms) {
    raf = vis && !still ? requestAnimationFrame(draw) : 0
    const t = ms / 1000
    const g = x.createRadialGradient(w * 0.6, h * 0.4, 0, w * 0.5, h * 0.5, Math.max(w, h) * 0.75)
    g.addColorStop(0, '#12707a'); g.addColorStop(0.55, '#0a4557'); g.addColorStop(1, '#06203c')
    x.fillStyle = g; x.fillRect(0, 0, w, h)
    fish.forEach((f, i) => {
      let want = f.a + Math.sin(t * 0.6 + f.p * 3) * 0.5
      if (target) { const dx = target[0] - f.x, dy = target[1] - f.y; if (Math.hypot(dx, dy) > 60 + i * 12) want = Math.atan2(dy, dx) }
      if (f.x < 60 || f.x > w - 60 || f.y < 60 || f.y > h - 60) want = Math.atan2(h / 2 - f.y, w / 2 - f.x)
      const da = Math.atan2(Math.sin(want - f.a), Math.cos(want - f.a))
      f.a += da * 0.022
      const v = (target ? 1.5 : 0.9) * f.s
      f.x += Math.cos(f.a) * v; f.y += Math.sin(f.a) * v
      drawFish(f, t)
    })
    x.globalCompositeOperation = 'screen'
    for (let i = 0; i < 7; i++) {
      x.beginPath(); x.strokeStyle = 'rgba(140,230,225,.07)'; x.lineWidth = 16
      for (let px = -20; px <= w + 20; px += 30) x.lineTo(px, h * (i + 0.5) / 7 + Math.sin(px * 0.008 + t * 0.6 + i * 2) * 34 + Math.sin(px * 0.021 - t) * 12)
      x.stroke()
    }
    x.globalCompositeOperation = 'source-over'
    for (let i = ripples.length - 1; i >= 0; i--) {
      const r = ripples[i], k = (ms - r[2]) / 2200
      if (k > 1) { ripples.splice(i, 1); continue }
      for (let j = 0; j < 3; j++) { const rr = k * 190 - j * 26; if (rr > 0) { x.beginPath(); x.ellipse(r[0], r[1], rr, rr * 0.8, 0, 0, 7); x.strokeStyle = `rgba(220,255,250,${0.5 * (1 - k)})`; x.lineWidth = 1.5; x.stroke() } }
    }
    pads.forEach((p) => {
      const px = p.x * w, py = p.y * h + Math.sin(t * 0.8 + p.a) * 4, a = p.a + Math.sin(t * 0.3 + p.a) * 0.08
      x.fillStyle = 'rgba(0,14,26,.35)'; x.beginPath(); x.arc(px + 10, py + 14, p.r, 0, 7); x.fill()
      x.fillStyle = '#2f7a4c'; x.beginPath(); x.moveTo(px, py); x.arc(px, py, p.r, a, a + 5.8); x.fill()
      x.strokeStyle = 'rgba(190,235,170,.3)'; x.lineWidth = 1
      for (let k = 0; k < 7; k++) { x.beginPath(); x.moveTo(px, py); x.lineTo(px + Math.cos(a + 0.4 + k * 0.83) * p.r * 0.9, py + Math.sin(a + 0.4 + k * 0.83) * p.r * 0.9); x.stroke() }
      if (p.r > 60) for (let ring = 0; ring < 2; ring++) for (let k = 0; k < 8; k++) {
        const b = k * Math.PI / 4 + ring * 0.4, rr = p.r * (ring ? 0.2 : 0.36)
        x.fillStyle = ring ? '#ffd3de' : '#ee6f94'; x.beginPath(); x.ellipse(px + Math.cos(b) * rr, py + Math.sin(b) * rr, p.r * 0.27, p.r * 0.12, b, 0, 7); x.fill()
      }
    })
  }
  const io = new IntersectionObserver(([e]) => { vis = e.isIntersecting; if (vis && !raf) raf = requestAnimationFrame(draw) })
  size(); io.observe(canvas)
  const local = (e) => { const r = canvas.getBoundingClientRect(); return [e.clientX - r.left, e.clientY - r.top] }
  const mv = (e) => { target = local(e) }, lv = () => { target = null }
  const dn = (e) => { const p = local(e); ripples.push([p[0], p[1], performance.now()]); target = p }
  canvas.addEventListener('pointermove', mv); canvas.addEventListener('pointerleave', lv); canvas.addEventListener('pointerdown', dn); addEventListener('resize', size)
  return () => { io.disconnect(); cancelAnimationFrame(raf); removeEventListener('resize', size) }
}
