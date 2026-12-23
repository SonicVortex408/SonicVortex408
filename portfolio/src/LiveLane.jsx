import { useRef, useState } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { motion, AnimatePresence } from 'motion/react'
import { Links, MOTION_OK } from './links'

const ROAD = 'M-80 640 C180 600 250 420 470 400 S760 430 860 280 S1060 90 1300 60'
const CARS = [0.2, 0.31, 0.45, 0.56, 0.68, 0.8]
const HAZARD = 0.63
const grid = [...Array(15)].map((_, i) => `M-20 ${i * 74 - 60}L1240 ${i * 74 - 330}`).join('') + [...Array(18)].map((_, i) => `M${i * 84 - 220} -20L${i * 84 - 20} 720`).join('')

export default function LiveLane() {
  const root = useRef(null), road = useRef(null)
  const [alert, setAlert] = useState(0)
  useGSAP(() => {
    const path = road.current, len = path.getTotalLength(), at = t => path.getPointAtLength(len * t)
    const amb = root.current.querySelector('.amb'), cars = [...root.current.querySelectorAll('.car')]
    const hz = root.current.querySelector('.hz')
    const h = at(HAZARD); gsap.set(hz, { x: h.x, y: h.y })
    const place = t => {
      const p = at(t); gsap.set(amb, { x: p.x, y: p.y })
      cars.forEach((c, i) => {
        const base = CARS[i] + t * 0.06, a = at(base), b = at(base + 0.004)
        const n = Math.hypot(b.x - a.x, b.y - a.y) || 1
        // drivers inside the bubble pull over to the left
        const pull = Math.max(0, 1 - Math.abs(base - t - 0.03) / 0.11), k = Math.min(1, pull * 1.8) * 34
        gsap.set(c, { x: a.x + (b.y - a.y) / n * k, y: a.y - (b.x - a.x) / n * k, fill: pull > 0.15 ? '#C0A6E8' : '#A9B8FF' })
      })
      const live = t > 0.24 && t < 0.72
      gsap.to(hz, { scale: live ? 1 : 0, opacity: live ? 1 : 0, duration: 0.5, ease: live ? 'back.out(2)' : 'power2.in', overwrite: 'auto' })
      setAlert(t < 0.12 ? 0 : t < 0.36 ? 1 : t < 0.72 ? 2 : 3)
    }
    place(0.4)
    const mm = gsap.matchMedia()
    mm.add(MOTION_OK, () => {
      const o = { t: 0.03 }; place(o.t)
      gsap.to(o, { t: 0.93, ease: 'none', onUpdate: () => place(o.t), scrollTrigger: { trigger: '.ll-stage', start: 'top top', end: '+=220%', scrub: 0.5, pin: true } })
    })
  }, { scope: root })
  const text = ['Siren on. A geofence forms around the ambulance.', 'Ambulance 300 m behind, move left.', 'Three vehicles braked hard. Hazard ahead.', 'Traffic flows again, so the hazard heals itself.'][alert]
  return (
    <section className="livelane" ref={root}>
      <div className="ll-stage">
        <svg viewBox="0 0 1200 700" preserveAspectRatio="xMidYMid slice" role="img" aria-label="An ambulance drives through a city map while other vehicles pull over">
          <path d={grid} stroke="#4257B5" strokeOpacity=".32" strokeWidth="2" />
          <path d="M700 -20C720 160 820 240 860 280S900 560 1010 720" stroke="#22317A" strokeWidth="26" fill="none" />
          <path ref={road} d={ROAD} stroke="#3850B8" strokeWidth="58" fill="none" />
          <path d={ROAD} stroke="#A9B8FF" strokeWidth="2.5" strokeDasharray="18 16" fill="none" />
          <g className="hz"><circle className="ring" r="74" /><circle r="42" /><path d="M0 -20V5M0 19V20" /></g>
          {CARS.map(c => <circle key={c} className="car" r="13" />)}
          <g className="amb"><circle className="bubble" r="112" /><circle r="27" fill="#F2F4FA" /><path d="M0 -14V14M-14 0H14" stroke="#E5484D" strokeWidth="9" /></g>
        </svg>
        <div className="ll-copy">
          <h2>LiveLane</h2>
          <p>Real-time road intelligence for Mumbai. Live vehicle data streams over Kafka and draws the geofences itself.</p>
          <Links code="LiveLane" />
        </div>
        <div className="ll-alert">
          <AnimatePresence mode="wait" initial={false}>
            <motion.p key={text} className={alert === 2 ? 'hot' : ''} initial={{ opacity: 0, y: 26, scale: 0.94 }} animate={{ opacity: 1, y: 0, scale: 1 }} exit={{ opacity: 0, y: -18 }} transition={{ type: 'spring', stiffness: 380, damping: 30 }}>{text}</motion.p>
          </AnimatePresence>
        </div>
      </div>
    </section>
  )
}
