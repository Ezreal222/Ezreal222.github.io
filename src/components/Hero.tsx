import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { FiGithub, FiLinkedin, FiDownload, FiMail } from 'react-icons/fi'
import { useEffect, useRef, useState, type ReactNode } from 'react'
import { personalInfo } from '../data/portfolioData'
import { useMagneticHover } from '../hooks/animations'
import { scrollToId } from '../lib/scroll'
import SplitText from './SplitText'

/** Cycles roles with a vertical clip wipe — replaces the old typewriter. */
function RoleRotator({ roles }: { roles: string[] }) {
  const [idx, setIdx] = useState(0)
  useEffect(() => {
    const t = setInterval(() => setIdx(i => (i + 1) % roles.length), 2600)
    return () => clearInterval(t)
  }, [roles.length])

  return (
    <span className="inline-block overflow-hidden align-bottom">
      <AnimatePresence mode="wait">
        <motion.span
          key={idx}
          initial={{ y: '110%', rotate: 3, opacity: 0 }}
          animate={{ y: '0%', rotate: 0, opacity: 1 }}
          exit={{ y: '-110%', rotate: -3, opacity: 0 }}
          transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
          className="inline-block will-change-transform"
        >
          {roles[idx]}
        </motion.span>
      </AnimatePresence>
    </span>
  )
}

function MagneticButton({
  children,
  className,
  onClick,
}: {
  children: ReactNode
  className: string
  onClick?: () => void
}) {
  const magnetic = useMagneticHover(26)
  return (
    <motion.button
      style={{ x: magnetic.x, y: magnetic.y }}
      onMouseMove={magnetic.onMouseMove}
      onMouseLeave={magnetic.onMouseLeave}
      onClick={onClick}
      className={`${className} will-change-transform`}
      data-cursor="hover"
    >
      {children}
    </motion.button>
  )
}

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null)
  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end start'],
  })

  // Layers leave at different, non-uniform rates — depth through divergence
  const photoY = useTransform(scrollYProgress, [0, 1], [0, 120])
  const photoRotate = useTransform(scrollYProgress, [0, 1], [0, -4])
  const textY = useTransform(scrollYProgress, [0, 1], [0, 40])
  const titleX = useTransform(scrollYProgress, [0, 1], [0, -60])
  const fade = useTransform(scrollYProgress, [0, 0.7], [1, 0])

  return (
    <section
      ref={sectionRef}
      id="hero"
      className="relative min-h-screen flex items-center justify-center px-6 pt-28 pb-16 overflow-hidden"
    >
      {/* Hero-local atmosphere */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          background:
            'radial-gradient(ellipse 80% 60% at 30% 40%, rgba(168,85,247,0.22), transparent 60%), radial-gradient(ellipse 70% 50% at 75% 70%, rgba(94,234,212,0.18), transparent 60%)',
        }}
      />

      {/* Faint grid shimmer */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 opacity-[0.04]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.5) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.5) 1px, transparent 1px)',
          backgroundSize: '80px 80px',
          maskImage: 'radial-gradient(ellipse at center, black 30%, transparent 70%)',
          WebkitMaskImage:
            'radial-gradient(ellipse at center, black 30%, transparent 70%)',
        }}
      />

      <motion.div
        style={{ opacity: fade }}
        className="relative max-w-6xl w-full mx-auto"
      >
        <div className="grid md:grid-cols-[1.25fr_1fr] gap-12 lg:gap-16 items-center">
          {/* Left: oversized editorial stack */}
          <motion.div style={{ y: textY }} className="flex flex-col gap-7">
            {/* Eyebrow */}
            <motion.div
              initial={{ opacity: 0, x: -24 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, delay: 0.15, ease: 'easeOut' }}
              className="flex items-center gap-3"
            >
              <span className="h-px w-8 bg-teal/50" />
              <p className="mono-meta text-teal/80">
                Currently · NYU Tandon · 2026
              </p>
            </motion.div>

            {/* Giant overlapping display name — solid line + outlined line */}
            <motion.div style={{ x: titleX }} className="relative z-20">
              <h1 className="font-display font-extrabold uppercase leading-[0.82] tracking-tight">
                <SplitText
                  text="YANG"
                  immediate
                  delay={0.25}
                  className="block text-[clamp(4.2rem,12vw,9.5rem)] text-text-primary"
                />
                <SplitText
                  text="ZHENG."
                  immediate
                  delay={0.45}
                  className="block text-[clamp(4.2rem,12vw,9.5rem)] text-outline-accent -mt-[0.06em] md:whitespace-nowrap md:-mr-40"
                />
              </h1>

              {/* Vertical Chinese name — editorial accent */}
              <motion.span
                lang="zh-Hans"
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.9, delay: 1.1, ease: 'easeOut' }}
                className="hidden lg:block absolute -right-2 top-1 font-serif text-2xl text-text-muted/60 tracking-[0.4em]"
                style={{ writingMode: 'vertical-rl' }}
              >
                郑洋
              </motion.span>
            </motion.div>

            {/* Rotating role */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.0 }}
              className="flex items-baseline gap-2"
            >
              <span className="font-serif italic text-2xl md:text-3xl text-teal">/</span>
              <span className="font-serif italic text-2xl md:text-3xl text-text-primary">
                <RoleRotator roles={personalInfo.titles} />
              </span>
              <span className="font-serif italic text-2xl md:text-3xl text-teal">/</span>
            </motion.div>

            {/* Bio */}
            <motion.p
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.2, ease: 'easeOut' }}
              className="text-text-muted leading-relaxed max-w-lg text-[15px]"
            >
              {personalInfo.bio}
            </motion.p>

            {/* Magnetic CTAs */}
            <motion.div
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ duration: 0.8, delay: 1.35, ease: 'easeOut' }}
              className="flex flex-wrap gap-3 mt-1"
            >
              <a href={personalInfo.resumeUrl} target="_blank" rel="noopener noreferrer">
                <MagneticButton className="btn-primary flex items-center gap-2">
                  <FiDownload size={16} />
                  Resume
                </MagneticButton>
              </a>
              <MagneticButton
                className="btn-outline flex items-center gap-2"
                onClick={() => scrollToId('contact')}
              >
                <FiMail size={16} />
                Get in touch
              </MagneticButton>
            </motion.div>

            {/* Social row */}
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.8, delay: 1.5 }}
              className="flex items-center gap-5 mt-1"
            >
              <a
                href={personalInfo.github}
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-muted hover:text-teal transition-colors"
                aria-label="GitHub"
              >
                <FiGithub size={20} />
              </a>
              <a
                href={personalInfo.linkedin}
                target="_blank"
                rel="noopener noreferrer"
                className="text-text-muted hover:text-teal transition-colors"
                aria-label="LinkedIn"
              >
                <FiLinkedin size={20} />
              </a>
              <span className="mono-meta text-text-muted/50">{personalInfo.email}</span>
            </motion.div>
          </motion.div>

          {/* Right: photo with divergent parallax + slow tilt */}
          <motion.div
            style={{ y: photoY, rotate: photoRotate }}
            initial={{ opacity: 0, scale: 0.92 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 1.0, delay: 0.6, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-10 flex flex-col items-center md:items-end gap-4 will-change-transform"
          >
            <div className="relative group" data-cursor="hover">
              <div
                className="absolute inset-0 rounded-[2rem] border border-teal/30 translate-x-3 translate-y-3"
                aria-hidden="true"
              />
              <div
                className="absolute inset-0 rounded-[2rem] animate-teal-glow"
                aria-hidden="true"
              />
              <img
                src={personalInfo.profilePhoto}
                alt="Yang Zheng"
                className="relative z-10 w-64 h-72 md:w-72 md:h-80 lg:w-80 lg:h-[22rem] rounded-[2rem] object-cover border border-white/10 grayscale-[0.35] group-hover:grayscale-0 transition-[filter] duration-700"
              />
            </div>
            <p className="mono-meta text-text-muted/70 pr-1">
              — Yang Zheng · New York · 2026
            </p>
          </motion.div>
        </div>
      </motion.div>

      {/* Scroll indicator */}
      <button
        onClick={() => scrollToId('about')}
        className="absolute bottom-8 left-1/2 -translate-x-1/2 cursor-pointer group bg-transparent border-none"
        aria-label="Scroll to about"
      >
        <div className="flex flex-col items-center gap-2">
          <span className="mono-meta text-text-muted/50 group-hover:text-teal transition-colors">
            scroll
          </span>
          <div className="relative h-10 w-px bg-gradient-to-b from-teal/60 to-transparent">
            <motion.span
              className="absolute left-1/2 -translate-x-1/2 h-1.5 w-1.5 rounded-full bg-teal"
              animate={{ y: [0, 28, 0], opacity: [1, 0.3, 1] }}
              transition={{ repeat: Infinity, duration: 2, ease: 'easeInOut' }}
            />
          </div>
        </div>
      </button>
    </section>
  )
}
