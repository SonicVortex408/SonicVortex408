import { useRef } from 'react'
import gsap from 'gsap'
import { useGSAP } from '@gsap/react'
import { Links, MOTION_OK } from './links'
import blueprint from './img/keystone.webp'
import garden from './img/garden.webp'

export default function Keystone() {
  const root = useRef(null)
  useGSAP(() => {
    gsap.matchMedia().add(MOTION_OK, () => {
      gsap.timeline({ scrollTrigger: { trigger: '.ks-stage', start: 'top 95%', end: 'center 48%', scrub: 0.6 } })
        .from('.ks-front', { rotateX: 52, y: 160, scale: 0.82, ease: 'none' }, 0)
        .from('.ks-back', { rotateX: 52, y: 320, scale: 0.7, ease: 'none' }, 0)
      gsap.to('.ks-back', { yPercent: -14, ease: 'none', scrollTrigger: { trigger: '.ks-stage', start: 'center 48%', end: 'bottom top', scrub: 0.6 } })
    })
  }, { scope: root })
  return (
    <section className="keystone wrap" ref={root}>
      <div className="split">
        <h2>Keystone AI</h2>
        <div>
          <p>An AI career co-pilot. It reads evidence from your GitHub and Codeforces work, measures the gap to the role you want, and plans the road there with Gemini.</p>
          <Links demo="https://keystone-ai-nine.vercel.app" code="KeystoneAI" />
        </div>
      </div>
      <div className="ks-stage">
        <img className="ks-back" src={garden} alt="" loading="lazy" />
        <img className="ks-front" src={blueprint} alt="Keystone AI showing the road to Machine Learning Engineer as a web of connected skills" />
      </div>
    </section>
  )
}
