'use client';

import { useState, useEffect, useRef } from 'react';
import { motion, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import { CalendarDays } from 'lucide-react';
import Image from 'next/image';
import NeonButton from './NeonButton';
import Container from '../ui/Container';
import { fadeUp, staggerContainer } from '@/lib/animations';
import AudioBars from '../ui/AudioBars';
import DESTINYShatter from '../ui/DESTINYShatter';
import { stableUnit, stableSigned } from '@/lib/stable-visual';
import type { HomeHeroContent, HomeMedia } from './types';
import RichText from '@/components/shared/RichText';
import { PartnerLogo, useSponsors } from '@/components/shared/Sponsors';
import { useSitePalette } from '@/components/shared/SiteBranding';
import { hex } from '@/lib/site-theme';

interface Particle {
  width: number;
  height: number;
  left: string;
  top: string;
  background: string;
  yMove: number;
  xMove: number;
  duration: number;
  delay: number;
}

/** A few slow motes of light (accent and silver only) — atmosphere, not decoration. */
function FloatingParticles() {
  const [particles, setParticles] = useState<Particle[]>([]);

  useEffect(() => {
    const list: Particle[] = Array.from({ length: 10 }).map((_, index) => ({
      width: stableUnit(index + 1) * 2.5 + 1,
      height: stableUnit(index + 31) * 2.5 + 1,
      left: `${stableUnit(index + 61) * 100}%`,
      top: `${stableUnit(index + 91) * 100}%`,
      background: [
        'rgb(var(--rave-accent-rgb)/0.45)',
        'rgb(var(--rave-silver-rgb)/0.4)',
      ][Math.floor(stableUnit(index + 121) * 2)],
      yMove: -30 - stableUnit(index + 151) * 40,
      xMove: stableSigned(index + 181, 10),
      duration: 4 + stableUnit(index + 211) * 4,
      delay: stableUnit(index + 241) * 3,
    }));

    const timer = setTimeout(() => {
      setParticles(list);
    }, 50);

    return () => clearTimeout(timer);
  }, []);


  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none">
      {particles.map((p, i) => (
        <motion.div
          key={i}
          className="absolute rounded-full will-change-[transform,opacity]"
          style={{
            width: p.width,
            height: p.height,
            left: p.left,
            top: p.top,
            background: p.background,
          }}
          animate={{
            y: [0, p.yMove, 0],
            x: [0, p.xMove, 0],
            opacity: [0.1, 0.45, 0.1],
          }}
          transition={{
            duration: p.duration,
            repeat: Infinity,
            ease: 'easeInOut',
            delay: p.delay,
          }}
        />
      ))}
    </div>
  );
}

/** Two faint electric-blue beams from above: they frame the wordmark without crossing it. */
function EnhancedLaserBeams() {
  return (
    <div className="absolute inset-0 overflow-hidden pointer-events-none z-[3]">
      <motion.div
        className="absolute top-0 left-[22%] w-px h-[140%] bg-gradient-to-b from-rave-red/70 via-rave-red/15 to-transparent origin-top will-change-[transform,opacity]"
        animate={{ rotate: [-22, -12, -22], opacity: [0.12, 0.28, 0.12] }}
        transition={{ duration: 11, repeat: Infinity, ease: 'easeInOut' }}
      />
      <motion.div
        className="absolute top-0 right-[22%] w-px h-[140%] bg-gradient-to-b from-rave-red/70 via-rave-red/15 to-transparent origin-top will-change-[transform,opacity]"
        animate={{ rotate: [22, 12, 22], opacity: [0.12, 0.28, 0.12] }}
        transition={{ duration: 13, repeat: Infinity, ease: 'easeInOut', delay: 1.5 }}
      />
    </div>
  );
}

function HeroBackground({ image, video }: { image: string; video: string | null }) {
  const ref = useRef<HTMLDivElement>(null);
  const reduced = useReducedMotion();
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start start', 'end start'],
  });

  const scale = useTransform(scrollYProgress, [0, 1], [1, 1.15]);
  const opacity = useTransform(scrollYProgress, [0, 0.5], [1, 0]);

  return (
    <motion.div
      ref={ref}
      className="absolute inset-0"
      style={{ scale, opacity }}
    >
      {/* Photo / video, desaturated and dimmed so the stage lights (often purple) never tint the page. */}
      <div data-hero-photo="" className="absolute inset-0 [filter:grayscale(1)_brightness(0.5)_contrast(1.08)]">
        <motion.div
          className="absolute inset-0 bg-cover bg-center will-change-transform"
          style={{ backgroundImage: `url(${image})` }}
          animate={{ scale: [1, 1.02, 1] }}
          transition={{ duration: 10, repeat: Infinity, ease: 'easeInOut' }}
        />

        {/* Optional background video from Admin › Content › Homepage › Hero. The image above
            stays as the poster and is all that reduced-motion visitors see. */}
        {video && !reduced && (
          <video
            key={video}
            src={video}
            poster={image}
            autoPlay
            muted
            loop
            playsInline
            preload="auto"
            aria-hidden
            tabIndex={-1}
            data-hero-video=""
            className="absolute inset-0 h-full w-full object-cover"
          />
        )}
      </div>

      {/* Deep navy wash over the monochrome photo (theme colour), then darken towards the edges. */}
      <div className="absolute inset-0 mix-blend-color" style={{ background: 'rgb(var(--rave-hero-tint-rgb))' }} />
      <div className="absolute inset-0 bg-gradient-to-b from-rave-black/85 via-rave-black/65 to-rave-black" />
      <div className="absolute inset-0" style={{ background: 'radial-gradient(ellipse at center, transparent 35%, rgb(var(--rave-black-rgb)/0.75) 100%)' }} />

      {/* One soft electric-blue glow behind the wordmark. */}
      <motion.div
        className="absolute inset-0 will-change-[opacity]"
        style={{ background: 'radial-gradient(ellipse 55% 35% at 50% 45%, rgb(var(--rave-accent-rgb)/0.08) 0%, transparent 70%)' }}
        animate={{ opacity: [0.6, 1, 0.6] }}
        transition={{ duration: 6, repeat: Infinity, ease: 'easeInOut' }}
      />

      <div className="absolute bottom-0 left-0 right-0 h-40 bg-gradient-to-t from-rave-black to-transparent" />
    </motion.div>
  );
}

function DestinyTitle({ text, animation }: { text: string; animation: HomeMedia | null }) {
  return (
    <motion.div
      variants={fadeUp}
      className="relative flex items-center justify-center py-2 my-0 select-none"
    >
      <h1 className="sr-only">{text}</h1>

      {/* The CMS-selected SVG takes over when present; the canvas effect remains the safe fallback. */}
      {animation?.src ? (
        <div className="relative left-1/2 z-10 -mt-8 flex h-[clamp(280px,48vw,720px)] w-screen max-w-none -translate-x-1/2 items-center justify-center overflow-visible sm:-mt-12 sm:-mb-10 lg:-mt-40 lg:-mb-36">
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.35, ease: 'easeOut' }}
            className="relative h-full w-full transform-gpu"
            style={{ backfaceVisibility: 'hidden', willChange: 'opacity' }}
          >
            <Image
              src={animation.src}
              alt=""
              fill
              sizes="100vw"
              unoptimized
              priority
              className="object-contain object-center"
            />
          </motion.div>
        </div>
      ) : (
        <DESTINYShatter
          text={text}
          fontSize={200}
          className="font-heading text-[80px] sm:text-[120px] md:text-[160px] lg:text-[200px] font-black uppercase leading-[0.8] tracking-wider text-white italic"
        />
      )}
    </motion.div>
  );
}

function AudioVisualizer() {
  const palette = useSitePalette();
  return (
    <motion.div
      initial={{ opacity: 0, scaleY: 0 }}
      animate={{ opacity: 1, scaleY: 1 }}
      transition={{ delay: 0.8, duration: 0.5 }}
      className="flex items-center justify-center gap-2 mt-4 opacity-80"
    >
      <AudioBars
        count={7}
        width={4}
        height={36}
        gap={4}
        colors={[hex(palette.accent), hex(palette.silver), hex(palette.accent2), hex(palette.silver), hex(palette.accent)]}
        minHeight={0.25}
        maxHeight={1}
      />
    </motion.div>
  );
}

/** Partners from Admin › Partners, small and below the call to action: Connection is seen first. */
function HeroSponsors() {
  const sponsors = useSponsors();
  if (!sponsors.length) return null;
  return (
    <motion.div variants={fadeUp} data-sponsor-slot="hero" className="mt-10 sm:mt-14 w-full max-w-3xl border-t border-white/[0.08] pt-6">
      <div className="flex flex-wrap items-end justify-center gap-x-10 gap-y-5 sm:gap-x-14">
        {sponsors.map((sponsor) => (
          <div key={sponsor.id} className="flex flex-col items-center gap-2 opacity-90 transition-opacity duration-300 hover:opacity-100">
            {sponsor.role && (
              <span className="text-[9px] tracking-[0.3em] uppercase text-rave-muted font-heading font-semibold">{sponsor.role}</span>
            )}
            <div className="h-[46px] sm:h-[56px] flex items-center select-none">
              <PartnerLogo logo={sponsor.logo} name={sponsor.name} eager className="h-full w-auto max-w-[130px] object-contain" />
            </div>
            <span className="sr-only"> {sponsor.name}</span>
          </div>
        ))}
      </div>
    </motion.div>
  );
}

/** The brand banner: Connection itself, not a single event. Events are chosen in the section below. */
export default function HeroSection({ content, animation = null, background = { image: null, video: null } }: { content: HomeHeroContent; animation?: HomeMedia | null; background?: { image: string | null; video: string | null } }) {
  return (
    <section data-home-hero="" className="relative min-h-screen flex items-center justify-center overflow-hidden pt-[84px]">
      {/* Background layers */}
      <HeroBackground image={background.image || '/assets/hero-crowd.jpg'} video={background.video} />

      {/* Lasers */}
      <EnhancedLaserBeams />

      {/* Particles */}
      <FloatingParticles />

      {/* Content */}
      <Container className="relative z-10 py-16 md:py-24">
        <motion.div
          variants={staggerContainer}
          initial="hidden"
          animate="visible"
          className="flex flex-col items-center text-center gap-4"
        >
          {/* Tagline */}
          {content.eyebrow && (
            <motion.p
              variants={fadeUp}
              className="font-heading uppercase tracking-[0.25em] text-xs sm:text-sm text-white/90 font-medium mb-1"
            >
              {content.eyebrow}
            </motion.p>
          )}

          {/* CONNECTION wordmark */}
          <DestinyTitle text={content.title} animation={animation} />

          {/* Audio Visualizer */}
          <AudioVisualizer />

          {content.description && (
            <motion.div variants={fadeUp} className="max-w-2xl mt-2 flex flex-col gap-1">
              <div className="text-sm sm:text-base md:text-lg text-white/90 leading-relaxed font-body font-medium">
                <RichText text={content.description} />
              </div>
            </motion.div>
          )}

          <motion.div variants={fadeUp} className="mt-6 flex flex-col items-center gap-3 sm:flex-row">
            <NeonButton
              href={content.primary.href}
              variant="primary"
              intense={true}
              icon={<CalendarDays className="w-5 h-5 text-white -ml-1" />}
              rightIcon={
                <span className="text-white font-extrabold tracking-tighter ml-1 text-xl sm:text-2xl transition-transform duration-300 group-hover:translate-x-1 inline-block">
                  »
                </span>
              }
              className="!px-10 !py-4.5 !rounded-full !text-base sm:!text-lg border border-white/15 hover:border-rave-red shadow-[0_0_22px_rgb(var(--rave-accent-rgb)/0.35)] hover:shadow-[0_0_32px_rgb(var(--rave-accent-rgb)/0.55)]"
            >
              {content.primary.label}
            </NeonButton>
            {content.secondary && (
              <NeonButton href={content.secondary.href} variant="ghost" className="!px-8 !py-4 !rounded-full !text-sm sm:!text-base">
                {content.secondary.label}
              </NeonButton>
            )}
          </motion.div>

          <HeroSponsors />
        </motion.div>
      </Container>

      {/* Bottom fade */}
      <div className="absolute bottom-0 left-0 right-0 h-32 bg-gradient-to-t from-rave-black to-transparent z-10" />
    </section>
  );
}
