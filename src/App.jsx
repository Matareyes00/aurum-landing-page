import { useEffect } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import Nav from './components/Nav'
import StickyCTA from './components/StickyCTA'
import { useLang } from './i18n'
import Hero from './components/Hero'
import Marquee from './components/Marquee'
import Mechanism from './components/Mechanism'
import Process from './components/Process'
import PromiseScene from './components/Promise'
import Apply from './components/Apply'
import Footer from './components/Footer'

gsap.registerPlugin(ScrollTrigger)

const prefersReduced =
  typeof window !== 'undefined' &&
  window.matchMedia('(prefers-reduced-motion: reduce)').matches

/* Sistema de diseño v0.2: sin intro, letterbox, dust, light sweep, cursor,
   scramble, HUD ni smooth-scroll de cine. El scroll es nativo; las escenas
   se reescriben en la Fase 3. */

const SEO = {
  es: {
    title: 'AURUM — Evaluación experta de video generativo',
    description:
      'Cineastas convierten su criterio en datos que mejoran modelos de video. Trabajo remoto, formación gratuita y proyectos pagos en dólares.',
  },
  en: {
    title: 'AURUM — Expert generative-video evaluation',
    description:
      'Filmmakers turn their judgment into data that improves video models. Remote work, free training and projects paid in dollars.',
  },
}

export default function App() {
  const lang = useLang()

  useEffect(() => {
    document.fonts?.ready.then(() => ScrollTrigger.refresh())
  }, [])

  useEffect(() => {
    if (prefersReduced) return
    // Text length changes between languages; recompute pin/scroll distances.
    const id = requestAnimationFrame(() => ScrollTrigger.refresh())
    return () => cancelAnimationFrame(id)
  }, [lang])

  useEffect(() => {
    const seo = SEO[lang] ?? SEO.es
    document.title = seo.title
    document
      .querySelector('meta[name="description"]')
      ?.setAttribute('content', seo.description)
  }, [lang])

  return (
    <div className="page">
      <Nav visible />
      <StickyCTA />
      <main>
        <Hero started reduced={prefersReduced} />
        <Marquee />
        <Mechanism reduced={prefersReduced} />
        <PromiseScene reduced={prefersReduced} />
        <Process reduced={prefersReduced} />
        <Apply reduced={prefersReduced} />
      </main>
      <Footer />
    </div>
  )
}
