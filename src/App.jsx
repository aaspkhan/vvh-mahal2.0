import { useEffect, useRef, useState } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Lenis from 'lenis'
import { createScene } from './scene.js'
import { koi } from './koi.js'
import { day, directions, img, instagram, mapEmbed, phones, reviews, rooms, whatsapp } from './venue.js'

gsap.registerPlugin(ScrollTrigger)
const still = matchMedia('(prefers-reduced-motion: reduce)').matches

// Threshold kolam: one unbroken line woven round a ring of dots.
const kolam = (() => {
  const line = (R, A, n) => Array.from({ length: 721 }, (_, i) => {
    const t = i / 720 * Math.PI * 2, r = R + A * Math.cos(n * t)
    return `${i ? 'L' : 'M'}${(100 + r * Math.cos(t + 0.28 * Math.sin(n * t))).toFixed(2)} ${(100 + r * Math.sin(t + 0.28 * Math.sin(n * t))).toFixed(2)}`
  }).join('') + 'Z'
  const dots = [[0, 1], [34, 8], [64, 8], [86, 16]].flatMap(([r, n]) => Array.from({ length: n }, (_, i) => {
    const a = (i + (r === 64 ? 0.5 : 0)) / n * Math.PI * 2
    return [100 + r * Math.cos(a), 100 + r * Math.sin(a)]
  }))
  return { paths: [line(24, 12, 8), line(52, 22, 8), line(66, -18, 8), line(80, 13, 16)], dots }
})()

const Kolam = (p) => (
  <svg viewBox="0 0 200 200" aria-hidden="true" {...p}>
    {kolam.dots.map(([x, y], i) => <circle key={i} cx={x} cy={y} r="1.5" />)}
    {kolam.paths.map((d, i) => <path key={i} d={d} pathLength="1" />)}
  </svg>
)
const Words = ({ children }) => children.split(' ').map((w, i) => <span className="w" key={i}>{w} </span>)

function Enquiry() {
  const [f, setF] = useState({ name: '', kind: 'Wedding', date: '', guests: '' })
  const set = (k) => (e) => setF({ ...f, [k]: e.target.value })
  const [today] = useState(() => new Date().toLocaleDateString('sv'))
  const send = (e) => {
    e.preventDefault()
    const date = f.date.split('-').reverse().join('-')
    const msg = `Vanakkam VVH Mahal. I am ${f.name}. I would like to check the hall for a ${f.kind.toLowerCase()} on ${date}${f.guests ? `, about ${f.guests} guests` : ''}.`
    open(`https://wa.me/${whatsapp}?text=${encodeURIComponent(msg)}`, '_blank', 'noopener')
  }
  return (
    <form className="form" onSubmit={send}>
      <label>Your name<input required autoComplete="name" value={f.name} onChange={set('name')} /></label>
      <label>Function
        <select value={f.kind} onChange={set('kind')}>{['Wedding', 'Reception', 'Engagement', 'Family function', 'Other event'].map((k) => <option key={k}>{k}</option>)}</select>
      </label>
      <label>Date<input required type="date" min={today} value={f.date} onChange={set('date')} /></label>
      <label>Guests, roughly<input type="number" min="1" inputMode="numeric" value={f.guests} onChange={set('guests')} /></label>
      <button className="btn">Check this date on WhatsApp</button>
    </form>
  )
}

export default function App() {
  const root = useRef(), gl = useRef(), pond = useRef()
  const [noGl, setNoGl] = useState(false)

  useEffect(() => {
    let scene, dead = false, tick
    const lenis = still ? null : new Lenis({ lerp: 0.09, anchors: true })
    if (lenis) {
      lenis.on('scroll', ScrollTrigger.update)
      tick = (t) => lenis.raf(t * 1000)
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
      lenis.stop()
    }
    const stopPond = koi(pond.current, still)
    const ctx = gsap.context(() => {}, root)

    const intro = () => {
      const s = scene?.state ?? {}
      const tl = gsap.timeline({ onComplete: () => { if (root.current) root.current.dataset.ready = '1' } })
      if (!still) {
        tl.from('.loader circle', { scale: 0, transformOrigin: 'center', stagger: 0.012, duration: 0.3 })
          .fromTo('.loader path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, duration: 1.5, stagger: 0.16, ease: 'power2.inOut' }, 0.25)
          .to('.loader svg', { scale: 5, opacity: 0, duration: 1.1, ease: 'power3.in' }, 2.1)
      }
      tl.to('.loader', { autoAlpha: 0, duration: 0.6, onStart: () => lenis?.start() }, still ? 0 : 2.8)
        .to(s, { on: 1, duration: still ? 0 : 2.6, ease: 'power1.inOut' }, still ? 0 : 2.9)
        .to(s, { rise: 1, duration: still ? 0 : 2, ease: 'power3.out' }, still ? 0 : 3.5)
        .from('.hero > *, .nav', { y: still ? 0 : 24, opacity: 0, stagger: 0.09, duration: 0.9, ease: 'power3.out', clearProps: 'transform,opacity' }, still ? 0 : 4.2)
    }

    const build = () => ctx.add(() => {
      const s = scene?.state ?? {}
      // Scene: walk from the drive, through the doors, down the aisle
      const tl = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.walk', start: 'top top', end: 'bottom bottom', scrub: still ? true : 0.8 } })
      tl.fromTo('.hero', { autoAlpha: 1 }, { autoAlpha: 0, duration: 0.8, immediateRender: false }, 0)
        .fromTo(s, { enter: 0 }, { enter: 1, duration: 3, ease: 'power1.in' }, 0)
        .fromTo(s, { fade: 1 }, { fade: 0, duration: 0.9 }, 2.6)
        .fromTo(s, { lights: 0.2 }, { lights: 1, duration: 3.6 }, 3)
        .fromTo('.walk .credit', { autoAlpha: 0 }, { autoAlpha: 0.75, duration: 0.4 }, 3.4)
        .fromTo(s, { walk: 0 }, { walk: 1, duration: 6, ease: 'sine.inOut' }, 2.8)
        .fromTo(s, { petals: 0 }, { petals: 1, duration: 1.6 }, 5.6)
      gsap.utils.toArray('.line').forEach((el, i) => {
        const at = 3.4 + i * 2
        tl.fromTo(el, { autoAlpha: 0, y: 70 }, { autoAlpha: 1, y: 0, duration: 0.6 }, at)
        if (i < 2) tl.to(el, { autoAlpha: 0, y: -70, duration: 0.5 }, at + 1.4)
      })
      tl.to({}, { duration: 0.8 })
      ScrollTrigger.create({ trigger: '.about', start: 'top 70px', end: 'max', toggleClass: { targets: '.nav', className: 'solid' } })
      ScrollTrigger.create({ trigger: '.walk', start: 'top bottom', end: 'bottom top', onToggle: (t) => { s.visible = t.isActive } })

      gsap.from('.about .w', { opacity: 0.14, stagger: 0.1, ease: 'none', scrollTrigger: { trigger: '.about h2', start: 'top 78%', end: 'bottom 45%', scrub: true } })
      gsap.utils.toArray('[data-n]').forEach((el) => {
        const n = +el.dataset.n, o = { v: 0 }, dp = n % 1 ? 1 : 0
        gsap.to(o, { v: n, duration: still ? 0 : 2, ease: 'power3.out', onUpdate: () => { el.textContent = o.v.toLocaleString('en-IN', { minimumFractionDigits: dp, maximumFractionDigits: dp }) }, scrollTrigger: { trigger: el, start: 'top 88%', once: true } })
      })

      // One day, five places: each opens through a temple arch
      const st = gsap.utils.toArray('.stop')
      const dt = gsap.timeline({ defaults: { ease: 'none' }, scrollTrigger: { trigger: '.day', start: 'top top', end: 'bottom bottom', scrub: still ? true : 0.6, onUpdate: (t) => {
        const k = Math.min(4, Math.floor(t.progress * 4 + 0.45))
        root.current.querySelectorAll('.dial a').forEach((a, i) => a.classList.toggle('on', i === k))
      } } })
      st.forEach((el, i) => {
        if (i) {
          dt.fromTo(el, { '--h': '-70vmax' }, { '--h': '160vmax', duration: 1, ease: 'power2.in' }, i - 1)
            .to(st[i - 1].querySelector('.txt'), { autoAlpha: 0, y: -60, duration: 0.35 }, i - 1 + 0.15)
            .fromTo(el.querySelector('img'), { scale: 1.35 }, { scale: 1, duration: 1.3, ease: 'power1.out' }, i - 1)
            .fromTo(el.querySelector('.txt'), { autoAlpha: 0, y: 60 }, { autoAlpha: 1, y: 0, duration: 0.3 }, i - 0.35)
        }
      })
      dt.to({}, { duration: 0.35 })

      const strip = root.current.querySelector('.strip')
      const mm = gsap.matchMedia()
      mm.add('(min-width: 900px) and (prefers-reduced-motion: no-preference)', () => {
        const dist = () => strip.scrollWidth - innerWidth
        gsap.to(strip, { x: () => -dist(), ease: 'none', scrollTrigger: { trigger: '.rooms', start: 'top top', end: () => `+=${dist()}`, pin: true, scrub: 0.6, invalidateOnRefresh: true } })
      })
      gsap.utils.toArray('.rv').forEach((el) => gsap.from(el, { y: still ? 0 : 60, opacity: 0, duration: 1, ease: 'power3.out', scrollTrigger: { trigger: el, start: 'top 86%' } }))
      gsap.fromTo('.enq .kolam path', { strokeDashoffset: 1 }, { strokeDashoffset: 0, stagger: 0.15, ease: 'none', scrollTrigger: { trigger: '.enq', start: 'top 80%', end: 'center center', scrub: true } })
      ScrollTrigger.refresh()
    })

    createScene(gl.current, still).then((r) => { if (dead) r.destroy(); else scene = r })
      .catch(() => { if (!dead) setNoGl(true) })
      .finally(() => { if (!dead) { build(); intro() } })
    return () => { dead = true; scene?.destroy(); stopPond(); ctx.revert(); lenis?.destroy(); gsap.ticker.remove(tick) }
  }, [])

  const tilt = (e) => {
    if (still || e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    e.currentTarget.style.setProperty('--x', ((e.clientX - r.left) / r.width - 0.5).toFixed(3))
    e.currentTarget.style.setProperty('--y', ((e.clientY - r.top) / r.height - 0.5).toFixed(3))
  }
  // scroll position that lands on stop i of the pinned day
  const goto = (i) => (e) => {
    e.preventDefault()
    const el = root.current.querySelector('.day'), run = el.offsetHeight - innerHeight
    const top = el.getBoundingClientRect().top + scrollY + run * i / 4.35 + (i ? 2 : 0)
    scrollTo({ top, behavior: still ? 'auto' : 'smooth' })
  }

  return (
    <div ref={root} className={noGl ? 'nogl' : ''}>
      <div className="loader"><Kolam /></div>
      <header className="nav">
        <a href="#top" className="brand">VVH Mahal <span lang="ta">விவிஎச் மஹால்</span></a>
        <nav><a href="#day">The day</a><a href="#rooms">Rooms</a><a href="#visit">Find us</a></nav>
        <a className="btn sm" href="#enquire">Check a date</a>
      </header>

      <main id="top">
        <section className="walk">
          <div className="pin">
            <canvas ref={gl} className="gl" data-exterior={img('exterior')} data-hall={img('hall')} aria-hidden="true" />
            <h1 className="sr">VVH Mahal, wedding and event venue in Kadampuliyur, Cuddalore district</h1>
            <div className="hero">
              <p>Weddings, engagements and family functions<br />on a grand scale in Kadampuliyur.</p>
              <div className="cta"><a className="btn" href="#enquire">Check a date</a><a className="btn ghost" href={`tel:${phones[0][1]}`}>Call {phones[0][0]}</a></div>
              <span className="hint">Scroll to walk in</span>
            </div>
            <p className="line">The doors open.</p>
            <p className="line">Row by row,<br />the hall lights.</p>
            <p className="line">The aisle is yours.</p>
            <small className="credit">Hall: architect’s visualisation, Sundar Sundaram Architects</small>
          </div>
        </section>

        <section className="about">
          <h2><Words>A whole celebration under one roof. The vows, the feast, the families and the rest after it, each with a place of its own.</Words></h2>
          <div className="facts">
            <div className="big"><b><span data-n="100000">1,00,000</span></b><p>square feet, approximately, for your celebration</p></div>
            <div><b><span data-n="4.7">4.7</span></b><p>out of 5 on Google, from 19 reviews</p></div>
            <ul>{['Double-height main hall', 'Dining and buffet halls', 'Guest rooms', 'Spacious grounds', 'Parking on site', 'Koi pond', 'Sri Karpagar Ganesha altar'].map((x) => <li key={x}>{x}</li>)}</ul>
          </div>
        </section>

        <section className="day" id="day">
          <div className="pin">
            {day.map((d, i) => (
              <article className={`stop ${d.img}`} key={d.t} style={{ zIndex: i }}>
                <img src={img(d.img)} alt={`${d.t}: ${d.real ? 'the Ganesha altar at night' : `${d.img.replace('-', ' ')} of VVH Mahal`}`} loading="lazy" />
                <div className="txt"><span lang="ta">{d.ta}</span><h2>{d.t}</h2><p>{d.p}</p></div>
                <small className="credit">{d.real ? 'Photo from Google Maps' : 'Architect’s visualisation'}</small>
              </article>
            ))}
            <nav className="dial" aria-label="The day">{day.map((d, i) => <a key={d.t} href="#day" onClick={goto(i)} className={i ? '' : 'on'}>{d.t}</a>)}</nav>
          </div>
        </section>

        <section className="pond">
          <canvas ref={pond} aria-hidden="true" />
          <div className="ptxt"><h2>The koi come<br />to meet you.</h2><p>The pond in the grounds is where the children will be. Touch the water.</p></div>
        </section>

        <section className="rooms" id="rooms">
          <div className="strip">
            <div className="rh"><h2>Where both families stay</h2><p>Guest rooms and lounges in partnership with Naadi Hotels, and more halls for the gatherings around the wedding.</p><small>Images are architect’s visualisations.</small></div>
            {rooms.map(([n, t]) => <figure key={n} onPointerMove={tilt} onPointerLeave={(e) => e.currentTarget.removeAttribute('style')}><div><img src={img(n)} alt={t} loading="lazy" width="1800" height="1273" /></div><figcaption>{t}</figcaption></figure>)}
          </div>
        </section>

        <section className="reviews">
          <h2 className="sr">What guests say on Google</h2>
          {reviews.map(([q, n], i) => <blockquote className={`rv r${i}`} key={n}><p>“{q}”</p><cite>{n}, Google review</cite></blockquote>)}
        </section>

        <section className="enq" id="enquire">
          <Kolam className="kolam" />
          <div className="rv"><h2>Is your muhurtham date free?</h2><p>Tell us the day. Or call and speak to the mahal.</p>
            {phones.map(([a, b]) => <a className="tel" key={b} href={`tel:${b}`}>{a}</a>)}</div>
          <div className="rv"><Enquiry /></div>
        </section>

        <section className="visit" id="visit">
          <div className="rv">
            <h2>Find us on the Neyveli–Panruti road</h2>
            <address>No. 49, Kumbakonam Main Road (NH36)<br />Kadampuliyur, Tamil Nadu 607103<br />Plus code PH72+779</address>
            <div className="cta"><a className="btn" href={directions} target="_blank" rel="noreferrer">Get directions</a><a className="btn ghost" href={instagram} target="_blank" rel="noreferrer">@vvhmahal</a></div>
          </div>
          <iframe title="Map to VVH Mahal" src={mapEmbed} loading="lazy" referrerPolicy="no-referrer-when-downgrade" />
        </section>
      </main>
      <footer><b lang="ta">விவிஎச் மஹால்</b><p>V.V.H Mahal, Kadampuliyur, Cuddalore district. Architecture and interior visualisations by Sundar Sundaram Architects.</p></footer>
      <div className="bar"><a href={`tel:${phones[0][1]}`}>Call</a><a href="#enquire">Check a date</a><a href={directions} target="_blank" rel="noreferrer">Directions</a></div>
    </div>
  )
}
