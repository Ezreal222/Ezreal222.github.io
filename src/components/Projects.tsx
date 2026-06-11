import { useEffect, useRef, useState, type MouseEvent } from 'react'
import { useInView } from 'react-intersection-observer'
import {
  motion,
  useMotionValue,
  useScroll,
  useSpring,
  useTransform,
} from 'framer-motion'
import { FiGithub, FiArrowUpRight, FiExternalLink, FiArrowRight } from 'react-icons/fi'
import { projects, personalInfo, type Project } from '../data/portfolioData'
import { fadeUp, stagger, revealUp, useMagneticHover } from '../hooks/animations'
import SplitText from './SplitText'

/* ---------- Desktop rail card with spring 3D tilt ---------- */

function RailCard({ project, index }: { project: Project; index: number }) {
  const rotX = useMotionValue(0)
  const rotY = useMotionValue(0)
  const springRotX = useSpring(rotX, { stiffness: 160, damping: 18 })
  const springRotY = useSpring(rotY, { stiffness: 160, damping: 18 })

  const onMouseMove = (e: MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - rect.left) / rect.width - 0.5
    const py = (e.clientY - rect.top) / rect.height - 0.5
    rotX.set(-py * 8)
    rotY.set(px * 10)
  }
  const onMouseLeave = () => {
    rotX.set(0)
    rotY.set(0)
  }

  const num = String(index + 1).padStart(2, '0')

  return (
    <motion.div
      onMouseMove={onMouseMove}
      onMouseLeave={onMouseLeave}
      style={{
        rotateX: springRotX,
        rotateY: springRotY,
        transformPerspective: 1000,
      }}
      className="card group relative flex flex-col shrink-0 w-[min(460px,82vw)] min-h-[480px] p-8 will-change-transform"
      data-cursor="hover"
    >
      {/* Oversized ghost numeral */}
      <span
        aria-hidden="true"
        className="absolute -top-7 right-4 ghost-word text-outline text-[5.5rem] opacity-60 group-hover:opacity-100 transition-opacity duration-500"
      >
        {num}
      </span>

      <div className="flex items-center gap-3 mb-5">
        {project.liveDemo && (
          <a
            href={project.liveDemo}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted hover:text-teal transition-colors"
            aria-label="Live demo"
            title="Live demo"
          >
            <FiExternalLink size={17} />
          </a>
        )}
        {project.github && (
          <a
            href={project.github}
            target="_blank"
            rel="noopener noreferrer"
            className="text-text-muted hover:text-teal transition-colors"
            aria-label="GitHub repo"
            title="GitHub repo"
          >
            <FiGithub size={17} />
          </a>
        )}
        <span className="mono-meta text-text-muted/60 ml-auto">{project.date}</span>
      </div>

      <h3 className="font-display font-bold text-[1.6rem] leading-tight text-text-primary group-hover:text-accent transition-colors">
        {project.name}
      </h3>

      <p className="text-text-muted text-sm leading-relaxed mt-4 flex-grow">
        {project.description}
      </p>

      <div className="flex flex-wrap gap-1.5 mt-6 pt-5 border-t border-white/5">
        {project.tech.slice(0, 8).map(t => (
          <span key={t} className="skill-badge">
            {t}
          </span>
        ))}
        {project.tech.length > 8 && (
          <span className="skill-badge">+{project.tech.length - 8}</span>
        )}
      </div>
    </motion.div>
  )
}

/* ---------- Mobile fallback card (vertical grid) ---------- */

function MobileCard({ project, index }: { project: Project; index: number }) {
  const magnetic = useMagneticHover(10)
  const num = String(index + 1).padStart(2, '0')

  return (
    <motion.div
      variants={fadeUp}
      transition={{ delay: index * 0.08 }}
      style={{ x: magnetic.x, y: magnetic.y }}
      onMouseMove={magnetic.onMouseMove}
      onMouseLeave={magnetic.onMouseLeave}
      className="card group flex flex-col relative will-change-transform"
    >
      <div className="flex items-start justify-between mb-4">
        <span className="font-serif italic text-amber/80 text-lg">{num}</span>
        <div className="flex items-center gap-3">
          {project.liveDemo && (
            <a
              href={project.liveDemo}
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-muted hover:text-teal transition-colors"
              aria-label="Live demo"
            >
              <FiExternalLink size={16} />
            </a>
          )}
          {project.github && (
            <a
              href={project.github}
              target="_blank"
              rel="noopener noreferrer"
              className="text-text-muted hover:text-teal transition-colors"
              aria-label="GitHub repo"
            >
              <FiGithub size={16} />
            </a>
          )}
        </div>
      </div>
      <h3 className="font-serif italic text-2xl text-text-primary leading-tight">
        {project.name}
      </h3>
      <span className="mono-meta text-text-muted/60 mt-1">{project.date}</span>
      <p className="text-text-muted text-sm leading-relaxed mt-4 flex-grow">
        {project.description}
      </p>
      <div className="flex flex-wrap gap-1.5 mt-5 pt-5 border-t border-white/5">
        {project.tech.map(t => (
          <span key={t} className="skill-badge">
            {t}
          </span>
        ))}
      </div>
    </motion.div>
  )
}

/* ---------- Section: pinned horizontal scroll on desktop ---------- */

export default function Projects() {
  const sectionRef = useRef<HTMLDivElement>(null)
  const trackRef = useRef<HTMLDivElement>(null)
  const [distance, setDistance] = useState(0)

  useEffect(() => {
    const measure = () => {
      if (window.matchMedia('(min-width: 768px)').matches && trackRef.current) {
        setDistance(Math.max(0, trackRef.current.scrollWidth - window.innerWidth))
      } else {
        setDistance(0)
      }
    }
    measure()
    window.addEventListener('resize', measure)
    return () => window.removeEventListener('resize', measure)
  }, [])

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  })
  // Spring on the scrub → the rail eases after the wheel stops (non-linear)
  const rawX = useTransform(scrollYProgress, [0, 1], [0, -distance])
  const x = useSpring(rawX, { stiffness: 110, damping: 26, mass: 0.4 })
  const progressScaleX = useSpring(scrollYProgress, { stiffness: 140, damping: 30 })

  const { ref: mobileRef, inView: mobileInView } = useInView({
    triggerOnce: true,
    threshold: 0.05,
  })

  return (
    <section id="projects" className="relative">
      {/* ---------- Desktop: pinned rail ---------- */}
      <div
        ref={sectionRef}
        className="hidden md:block"
        style={{ height: distance ? `calc(100vh + ${distance}px)` : undefined }}
      >
        <div className="sticky top-0 h-screen overflow-hidden flex flex-col justify-center">
          {/* Header */}
          <div className="max-w-6xl mx-auto w-full px-6 mb-10">
            <p className="section-eyebrow">— 04 / selected work</p>
            <div className="flex items-end justify-between gap-8 mt-3">
              <h2 className="section-title">
                <SplitText text="What I've" className="inline-block mr-3" />
                <SplitText
                  text="built."
                  className="inline-block text-accent"
                  delay={0.25}
                />
              </h2>
              <div className="hidden lg:flex items-center gap-3 mono-meta text-text-muted/60 shrink-0 pb-2">
                scroll
                <FiArrowRight />
              </div>
            </div>
            {/* Scrub progress bar */}
            <div className="mt-6 h-px w-full bg-white/10 overflow-hidden">
              <motion.div
                style={{ scaleX: progressScaleX }}
                className="h-full w-full origin-left bg-gradient-to-r from-accent to-teal"
              />
            </div>
          </div>

          {/* The rail */}
          <motion.div
            ref={trackRef}
            style={{ x }}
            className="flex items-stretch gap-6 pl-[max(calc((100vw-72rem)/2+1.5rem),1.5rem)] pr-[8vw] will-change-transform"
          >
            {projects.map((project, i) => (
              <RailCard key={project.name} project={project} index={i} />
            ))}

            {/* End cap */}
            <div className="flex flex-col items-center justify-center shrink-0 w-[420px] gap-6">
              <span className="ghost-word text-outline-teal text-6xl">FIN ✦</span>
              <a
                href={personalInfo.github}
                target="_blank"
                rel="noopener noreferrer"
                className="btn-outline flex items-center gap-2"
                data-cursor="hover"
              >
                <FiGithub size={16} />
                More on GitHub
                <FiArrowUpRight size={16} />
              </a>
            </div>
          </motion.div>
        </div>
      </div>

      {/* ---------- Mobile: vertical grid ---------- */}
      <div className="md:hidden py-28 px-6">
        <motion.div
          ref={mobileRef}
          initial="hidden"
          animate={mobileInView ? 'visible' : 'hidden'}
          variants={stagger}
        >
          <div className="mb-14">
            <motion.p variants={fadeUp} className="section-eyebrow">
              — 04 / selected work
            </motion.p>
            <motion.h2 variants={revealUp} className="section-title mt-3">
              What I've <span className="text-accent">built.</span>
            </motion.h2>
          </div>
          <div className="grid gap-5">
            {projects.map((project, i) => (
              <MobileCard key={project.name} project={project} index={i} />
            ))}
          </div>
        </motion.div>
      </div>
    </section>
  )
}
