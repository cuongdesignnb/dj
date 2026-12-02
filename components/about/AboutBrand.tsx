'use client';

import Image from 'next/image';
import { motion, useReducedMotion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Container from '@/components/ui/Container';
import SectionTitle from '@/components/home/SectionTitle';
import RichText from '@/components/shared/RichText';
import { NavigationLink } from '@/components/shared/NavigationFeedback';
import { fadeUp, staggerContainer } from '@/lib/animations';
import type { AboutChapter, AboutPhoto, AboutView } from '@/lib/about/content';

const primaryButton = 'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full bg-rave-red px-7 font-heading text-xs font-bold uppercase tracking-[0.16em] text-white transition-colors hover:bg-rave-red2';
const secondaryButton = 'inline-flex min-h-[48px] items-center justify-center gap-2 rounded-full border border-white/[0.16] px-7 font-heading text-xs font-semibold uppercase tracking-[0.16em] text-white transition-colors hover:border-rave-red hover:bg-rave-red/10';

/** Full-bleed event photo, toned like the homepage hero: monochrome, navy wash, dark edges. */
function HeroBackdrop({ photo }: { photo: AboutPhoto | null }) {
  const reduced = useReducedMotion();
  return (
    <div aria-hidden className="absolute inset-0">
      {photo && (
        <div data-about-hero-photo="" className="absolute inset-0 [filter:grayscale(1)_brightness(0.5)_contrast(1.08)]">
          <motion.div
            className="absolute inset-0 bg-cover bg-center will-change-transform"
            style={{ backgroundImage: `url(${photo.src})` }}
            animate={reduced ? undefined : { scale: [1, 1.03, 1] }}
            transition={{ duration: 14, repeat: Infinity, ease: 'easeInOut' }}
          />
        </div>
      )}
      <div className="absolute inset-0 mix-blend-color" style={{ background: 'rgb(var(--rave-hero-tint-rgb))' }} />
      <div className="absolute inset-0 bg-gradient-to-r from-rave-black via-rave-black/80 to-rave-black/30" />
      <div className="absolute inset-0 bg-gradient-to-b from-rave-black/70 via-transparent to-rave-black" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 50% 45% at 20% 55%, rgb(var(--rave-accent-rgb)/0.08) 0%, transparent 70%)' }} />
    </div>
  );
}

export function AboutHero({ hero, stats }: { hero: AboutView['hero']; stats: AboutView['stats'] }) {
  return (
    <section data-about-section="hero" className="relative flex min-h-[78vh] items-end overflow-hidden bg-rave-black pb-16 pt-32 md:min-h-[86vh] md:pb-24">
      <HeroBackdrop photo={hero.photo} />
      <Container className="relative z-10">
        <motion.div variants={staggerContainer} initial="hidden" animate="visible" className="max-w-3xl">
          <motion.p variants={fadeUp} className="font-heading text-xs font-semibold uppercase tracking-[0.3em] text-rave-red sm:text-sm">{hero.eyebrow}</motion.p>
          <motion.h1 variants={fadeUp} className="rave-chrome-title mt-4 font-heading text-[2.6rem] font-black uppercase leading-[1.02] text-white sm:text-6xl lg:text-[5.25rem]">
            {hero.titleLines.map((line, index) => <span key={index} className="block">{line}</span>)}
          </motion.h1>
          {hero.description && (
            <motion.div variants={fadeUp} className="mt-6 max-w-xl text-base leading-relaxed text-white/80 md:text-lg">
              <RichText text={hero.description} />
            </motion.div>
          )}
          <motion.div variants={fadeUp} className="mt-9 flex flex-wrap gap-3">
            <NavigationLink href="/events" className={primaryButton}>Explore events <ArrowRight aria-hidden className="h-4 w-4" /></NavigationLink>
            <a href="#who-we-are" className={secondaryButton}>Who we are</a>
          </motion.div>
          {stats.length > 0 && (
            <motion.dl variants={fadeUp} className="mt-12 flex flex-wrap gap-x-10 gap-y-4 border-t border-white/[0.1] pt-6">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dd className="font-heading text-3xl font-black text-white md:text-4xl">{stat.value}</dd>
                  <dt className="mt-1 font-heading text-[11px] uppercase tracking-[0.22em] text-rave-muted">{stat.label}</dt>
                </div>
              ))}
            </motion.dl>
          )}
        </motion.div>
      </Container>
    </section>
  );
}

function ChapterPhoto({ photo, tall }: { photo: AboutPhoto; tall?: boolean }) {
  return (
    <motion.figure variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-80px' }} className={`group relative overflow-hidden rounded-[22px] border border-white/[0.08] bg-rave-deep ${tall ? 'aspect-[4/5]' : 'aspect-[4/3]'}`}>
      <Image src={photo.src} alt={photo.alt} fill sizes="(max-width: 1024px) 100vw, 50vw" className="object-cover grayscale-[25%] transition duration-700 group-hover:scale-[1.03] group-hover:grayscale-0" />
      <div className="absolute inset-0 bg-gradient-to-tr from-rave-black/60 via-transparent to-transparent" />
      <div aria-hidden className="absolute inset-0 rounded-[22px] ring-1 ring-inset ring-rave-red/10" />
    </motion.figure>
  );
}

/** Who We Are / Our Story / Our Vision: text beside a photo, alternating sides. */
export function AboutChapterSection({ chapter, index }: { chapter: AboutChapter; index: number }) {
  const flip = index % 2 === 1;
  const tone = index % 2 === 1 ? 'bg-rave-deep' : 'bg-rave-black';
  // Long text: the photo stays in view (sticky) while the text scrolls past it.
  const long = chapter.body.length > 700;
  return (
    <section id={chapter.id} data-about-section={chapter.id} className={`relative scroll-mt-24 overflow-clip py-20 md:py-28 ${tone}`}>
      <Container>
        <div className={`grid grid-cols-1 gap-10 lg:gap-16 ${long ? 'items-start' : 'items-center'} ${chapter.photo ? 'lg:grid-cols-2' : ''}`}>
          {chapter.photo && (
            <div className={`${flip ? 'lg:order-2' : ''} ${long ? 'lg:sticky lg:top-28' : ''}`}>
              <ChapterPhoto photo={chapter.photo} tall={chapter.id === 'our-story'} />
            </div>
          )}
          <div className={chapter.photo ? '' : 'mx-auto max-w-3xl text-center'}>
            <SectionTitle eyebrow={chapter.title ? chapter.eyebrow : undefined} title={chapter.title || chapter.eyebrow} align={chapter.photo ? 'left' : 'center'} />
            <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="-mt-4 space-y-4 text-base leading-relaxed text-white/85 md:text-lg">
              <RichText text={chapter.body} />
            </motion.div>
            {chapter.quote && (
              <motion.blockquote variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-8 border-l-2 border-rave-red pl-5 font-heading text-xl font-semibold uppercase leading-snug tracking-wide text-white md:text-2xl">
                “{chapter.quote}”
              </motion.blockquote>
            )}
          </div>
        </div>
      </Container>
    </section>
  );
}

/** A mosaic of real photos from past events, linking to the full gallery. */
export function AboutMoments({ moments }: { moments: AboutView['moments'] }) {
  if (!moments.enabled) return null;
  const [lead, ...rest] = moments.photos;
  return (
    <section id="moments" data-about-section="moments" className="relative scroll-mt-24 overflow-hidden bg-rave-black py-20 md:py-28">
      <Container>
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <SectionTitle eyebrow={moments.eyebrow} title={moments.title} align="left" />
          <NavigationLink href="/gallery" className="mb-10 inline-flex items-center gap-2 font-heading text-xs font-bold uppercase tracking-[0.18em] text-rave-red transition-colors hover:text-white md:mb-14">
            Full gallery <ArrowRight aria-hidden className="h-4 w-4" />
          </NavigationLink>
        </div>
        <motion.ul variants={staggerContainer} initial="hidden" whileInView="visible" viewport={{ once: true, margin: '-60px' }} className="grid grid-cols-2 gap-3 md:grid-cols-4 md:gap-4">
          {[lead, ...rest].map((item, index) => (
            <motion.li key={item.src} variants={fadeUp} className={`group relative overflow-hidden rounded-2xl border border-white/[0.08] bg-rave-deep ${index === 0 ? 'col-span-2 row-span-2 aspect-square md:aspect-auto' : 'aspect-square'}`}>
              <Image src={item.src} alt={item.alt} fill sizes={index === 0 ? '(max-width: 768px) 100vw, 50vw' : '(max-width: 768px) 50vw, 25vw'} className="object-cover grayscale-[30%] transition duration-500 group-hover:scale-[1.04] group-hover:grayscale-0" />
              <span aria-hidden className="absolute inset-0 bg-gradient-to-t from-rave-black/55 via-transparent to-transparent" />
            </motion.li>
          ))}
        </motion.ul>
      </Container>
    </section>
  );
}

export function AboutFinalCta({ cta }: { cta: AboutView['finalCta'] }) {
  return (
    <section data-about-section="cta" className="relative overflow-hidden border-t border-white/[0.06] bg-rave-deep py-20 md:py-28">
      <div aria-hidden className="absolute inset-0" style={{ background: 'radial-gradient(ellipse 60% 70% at 50% 100%, rgb(var(--rave-accent-rgb)/0.1) 0%, transparent 70%)' }} />
      <Container className="relative text-center">
        <motion.h2 variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="rave-chrome-title font-heading text-4xl font-black uppercase leading-[1.05] text-white sm:text-5xl md:text-6xl">
          {cta.title}
        </motion.h2>
        <motion.div variants={fadeUp} initial="hidden" whileInView="visible" viewport={{ once: true }} className="mt-9 flex flex-wrap justify-center gap-3">
          <NavigationLink href={cta.primary.href} className={primaryButton}>{cta.primary.label} <ArrowRight aria-hidden className="h-4 w-4" /></NavigationLink>
          <NavigationLink href={cta.secondary.href} className={secondaryButton}>{cta.secondary.label}</NavigationLink>
        </motion.div>
      </Container>
    </section>
  );
}
