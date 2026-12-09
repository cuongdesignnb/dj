'use client';

import { useEffect, useState } from 'react';
import type { FormEvent, ReactNode } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight } from 'lucide-react';
import Container from '../ui/Container';
import PublicMenuLinks from '@/components/shared/PublicMenuLinks';
import type { HomeEvent, HomeFooterData } from './types';
import { homeEventDate, homeEventSchedule, homeEventVenue } from './event-labels';
import { fadeUp, staggerContainer } from '@/lib/animations';
import RichText from '@/components/shared/RichText';
import { useToast } from '@/components/shared/toast/ToastProvider';
import { SiteLogo, useSitePalette } from '@/components/shared/SiteBranding';
import { rgba } from '@/lib/site-theme';
import { PartnerLogo, useSponsors } from '@/components/shared/Sponsors';
import type { Sponsor } from '@/lib/sponsors';

function FacebookIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M18 2h-3a5 5 0 0 0-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 0 1 1-1h3z"/>
    </svg>
  );
}

function InstagramIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <rect x="2" y="2" width="20" height="20" rx="5" ry="5"/>
      <path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"/>
      <line x1="17.5" y1="6.5" x2="17.51" y2="6.5"/>
    </svg>
  );
}

function YoutubeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <path d="M22.54 6.42a2.78 2.78 0 0 0-1.94-2C18.88 4 12 4 12 4s-6.88 0-8.6.46a2.78 2.78 0 0 0-1.94 2A29 29 0 0 0 1 11.75a29 29 0 0 0 .46 5.33A2.78 2.78 0 0 0 3.4 19c1.72.46 8.6.46 8.6.46s6.88 0 8.6-.46a2.78 2.78 0 0 0 1.94-2 29 29 0 0 0 .46-5.25 29 29 0 0 0-.46-5.33z"/>
      <polygon points="9.75 15.02 15.5 11.75 9.75 8.48 9.75 15.02"/>
    </svg>
  );
}

function TikTokIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="currentColor">
      <path d="M19.59 6.69a4.83 4.83 0 01-3.77-4.25V2h-3.45v13.67a2.89 2.89 0 01-2.88 2.5 2.89 2.89 0 01-2.88-2.89 2.89 2.89 0 012.88-2.89c.28 0 .56.04.82.11v-3.5a6.37 6.37 0 00-.82-.05A6.34 6.34 0 003.15 15.2a6.34 6.34 0 006.34 6.34 6.34 6.34 0 006.34-6.34V8.73a8.19 8.19 0 004.76 1.52V6.78a4.84 4.84 0 01-1-.09z" />
    </svg>
  );
}

const socialIconMap = {
  facebook: FacebookIcon,
  instagram: InstagramIcon,
  tiktok: TikTokIcon,
  youtube: YoutubeIcon,
};

interface MarqueeItem { id: string; label: string; logo: Sponsor['logo'] | null }

/**
 * Seamless partner marquee. The track holds two identical halves and slides by
 * exactly one half (-50% of the track's own width), so the loop never jumps.
 * Each half repeats the partners until it is wider than any screen.
 */
function MarqueeStrip({ items }: { items: MarqueeItem[] }) {
  const source: MarqueeItem[] = items.length ? items : [{ id: 'pending', label: 'Partners to be announced', logo: null }];
  const perHalf = Math.max(1, Math.ceil(10 / source.length));
  const half = Array.from({ length: perHalf }, () => source).flat();
  // Constant speed: roughly 3.5 s per entry, whatever the number of partners.
  const duration = `${Math.max(20, half.length * 3.5)}s`;

  const renderHalf = (copy: number) => (
    <ul className="flex shrink-0 items-center" aria-hidden={copy === 1 || undefined}>
      {half.map((item, i) => (
        <li key={`${copy}-${item.id}-${i}`} className="flex h-16 shrink-0 items-center px-8 md:px-12">
          {item.logo
            ? <PartnerLogo logo={item.logo} name={item.label} className="h-12 w-auto max-w-[150px] object-contain opacity-80 transition-opacity duration-300 hover:opacity-100" />
            : <span className="whitespace-nowrap font-heading text-sm tracking-wider text-white/50">{item.label}</span>}
        </li>
      ))}
    </ul>
  );

  return (
    <div data-partner-marquee="" className="relative overflow-hidden bg-rave-panel/30 py-4">
      {/* Fade edges */}
      <div className="pointer-events-none absolute inset-y-0 left-0 z-10 w-20 bg-gradient-to-r from-rave-deep to-transparent" />
      <div className="pointer-events-none absolute inset-y-0 right-0 z-10 w-20 bg-gradient-to-l from-rave-deep to-transparent" />
      <div className="partner-marquee-track flex w-max" style={{ animationDuration: duration }}>
        {renderHalf(0)}
        {renderHalf(1)}
      </div>
    </div>
  );
}

/**
 * Sponsors strip + site footer. `brand` (the homepage) drops the per-event info and
 * the newsletter column, which have their own sections; `children` render between
 * the sponsors and the footer.
 */
export default function PartnersFooter({ footer, event = null, brand = false, copy = null, showPartners = true, children }: { footer: HomeFooterData; event?: HomeEvent | null; brand?: boolean; copy?: { eyebrow: string; title: string } | null; showPartners?: boolean; children?: ReactNode }) {
  const [email, setEmail] = useState('');
  const [newsletterState, setNewsletterState] = useState<'idle' | 'sending' | 'success' | 'error'>('idle');
  const toast = useToast();
  const sponsors = useSponsors();
  const palette = useSitePalette();
  const sponsorNames = new Set(sponsors.map((sponsor) => sponsor.name.toLowerCase()));
  const textPartners = footer.partners.filter((partner) => !sponsorNames.has(partner.label.toLowerCase()));
  // Sponsors with a logo first, then partners known only by name.
  const marqueeItems: MarqueeItem[] = [
    ...sponsors.map((sponsor) => ({ id: sponsor.id, label: sponsor.name, logo: sponsor.logo })),
    ...textPartners.map((partner) => ({ id: partner.id, label: partner.label, logo: null })),
  ];
  const [global, setGlobal] = useState<{ tagline?: string; footerDescription?: string; copyright?: string }>({});

  useEffect(() => {
    fetch('/api/v1/page-content/global-content')
      .then((response) => response.json())
      .then((payload) => setGlobal(payload?.data?.data ?? {}))
      .catch(() => undefined);
  }, []);

  const submitNewsletter = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setNewsletterState('sending');
    try {
      const response = await fetch('/api/v1/newsletter/subscribe', {
        method: 'POST',
        headers: { 'content-type': 'application/json', accept: 'application/json' },
        body: JSON.stringify({ email }),
      });
      setNewsletterState(response.ok ? 'success' : 'error');
      toast(response.ok ? 'success' : 'error', response.ok ? 'You’re subscribed.' : 'Could not subscribe. Please try again.');
      if (response.ok) setEmail('');
    } catch {
      setNewsletterState('error');
      toast('error', 'Could not subscribe. Please try again.');
    }
  };

  return (
    <footer className="relative overflow-hidden">
      {showPartners && (<>
      {/* Partner Strip with Marquee */}
      <div id="partners" data-home-section="partners" className="relative scroll-mt-24 border-t border-white/[0.06] bg-rave-deep">
        {brand && copy?.title && (
          <Container>
            <div className="pt-14 text-center md:pt-20">
              {copy.eyebrow && <p className="font-heading text-xs font-semibold uppercase tracking-[0.25em] text-rave-red sm:text-sm">{copy.eyebrow}</p>}
              <h2 className="mt-2 font-heading text-3xl font-black uppercase text-white md:text-4xl">{copy.title}</h2>
            </div>
          </Container>
        )}
        <MarqueeStrip items={marqueeItems} />

        <Container>
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="py-10 md:py-14"
          >
            <div data-sponsor-slot="home-footer" className="flex flex-wrap items-center justify-center gap-8 md:gap-12 lg:gap-16">
              {sponsors.map((sponsor, index) => (
                <div key={sponsor.id} className="flex items-center gap-8 md:gap-12 lg:gap-16">
                  {index > 0 && (
                    <motion.div
                      aria-hidden
                      className="w-px h-10 bg-white/10 hidden md:block"
                      initial={{ scaleY: 0 }}
                      whileInView={{ scaleY: 1 }}
                      viewport={{ once: true }}
                      transition={{ duration: 0.5, delay: index * 0.05 }}
                    />
                  )}
                  <motion.div variants={fadeUp} className="flex flex-col items-center gap-2 group">
                    <span className="text-[10px] tracking-[0.35em] uppercase text-rave-muted font-heading font-medium group-hover:text-white transition-colors">
                      {sponsor.role ?? 'Official Partner'}
                    </span>
                    <motion.div className="h-16 flex items-center select-none" whileHover={{ scale: 1.1 }}>
                      {sponsor.href ? (
                        <a href={sponsor.href} target="_blank" rel="noopener noreferrer" aria-label={sponsor.name} className="h-full flex items-center">
                          <PartnerLogo logo={sponsor.logo} name={sponsor.name} className="h-full w-auto max-w-[180px] object-contain opacity-85 group-hover:opacity-100 transition-opacity" />
                        </a>
                      ) : (
                        <PartnerLogo logo={sponsor.logo} name={sponsor.name} className="h-full w-auto max-w-[180px] object-contain opacity-85 group-hover:opacity-100 transition-opacity" />
                      )}
                    </motion.div>
                  </motion.div>
                </div>
              ))}

              {/* Partners without a logo yet are still listed by name. */}
              {(textPartners.length > 0 || sponsors.length === 0) && (
                <motion.div variants={fadeUp} className="flex flex-col items-center gap-2">
                  <span className="text-[10px] tracking-[0.35em] uppercase text-rave-muted font-heading">Official Partners</span>
                  <div className="flex items-center gap-4 md:gap-6">
                    {(textPartners.length ? textPartners : [{ id: 'pending', label: 'Partners to be announced', href: null }]).map((p) => (
                      <motion.span
                        key={p.id}
                        className="font-heading text-sm tracking-wider text-white/60 hover:text-white transition-colors uppercase cursor-default"
                        whileHover={{ scale: 1.1, color: 'var(--color-rave-red)' }}
                        transition={{ type: 'spring', stiffness: 400 }}
                      >
                        {p.label}
                      </motion.span>
                    ))}
                  </div>
                </motion.div>
              )}
            </div>
          </motion.div>
        </Container>
      </div>
      </>)}

      {children}

      {/* Main Footer */}
      <div className="relative border-t border-white/[0.06] bg-rave-black">
        <div className="absolute inset-0 bg-rave-grid opacity-10" />

        <Container className="relative z-10">
          <div className="py-12 md:py-16">
            <div className={`grid grid-cols-1 sm:grid-cols-2 gap-10 lg:gap-8 ${brand ? 'lg:grid-cols-3' : 'lg:grid-cols-5'}`}>
              {/* Column 1 - Brand */}
              <motion.div
                className="lg:col-span-1"
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.1 }}
              >
                <div className="mb-4 flex flex-col items-start gap-2">
                  <SiteLogo className="h-10 w-auto max-w-[180px] object-contain" />
                  <span className="text-[9px] uppercase tracking-[0.3em] text-rave-muted">{global.tagline}</span>
                </div>
                <div className="text-sm text-rave-muted leading-relaxed mb-5">
                  <RichText text={global.footerDescription} />
                </div>
                <div className="flex items-center gap-3">
                  {footer.socials.map((social, i) => {
                    const Icon = socialIconMap[social.platform];
                    return (
                    <motion.a
                      key={social.platform}
                      href={social.href}
                      target="_blank"
                      rel="noreferrer"
                      aria-label={social.platform}
                      className="w-9 h-9 rounded-xl bg-white/5 border border-white/[0.08] flex items-center justify-center text-rave-muted hover:text-rave-red hover:border-rave-red/30 hover:bg-rave-red/10 transition-all duration-300"
                      whileHover={{ scale: 1.15, rotate: 5 }}
                      whileTap={{ scale: 0.95 }}
                      initial={{ opacity: 0, y: 10 }}
                      whileInView={{ opacity: 1, y: 0 }}
                      viewport={{ once: true }}
                      transition={{ delay: 0.2 + i * 0.05 }}
                    >
                      <Icon className="w-4 h-4" />
                    </motion.a>
                    );
                  })}
                </div>
              </motion.div>

              {/* Column 2 - Quick Links */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.2 }}
              >
                <h4 className="font-heading text-sm uppercase tracking-[0.2em] text-white font-semibold mb-4">Quick Links</h4>
                <PublicMenuLinks
                  location="FOOTER_QUICK"
                  listClassName="flex flex-col gap-2.5"
                  linkClassName="text-sm text-rave-muted hover:text-white transition-all duration-300 inline-block"
                />
              </motion.div>

              {/* Column 3 - Event Info */}
              {!brand && <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.3 }}
              >
                <h4 className="font-heading text-sm uppercase tracking-[0.2em] text-white font-semibold mb-4">Event Info</h4>
                <ul className="flex flex-col gap-2.5 text-sm text-rave-muted">
                  <motion.li whileHover={{ x: 4, color: '#fff' }} transition={{ type: 'spring', stiffness: 400 }}>
                    {homeEventDate(event) ?? 'Date to be announced'}
                  </motion.li>
                  <motion.li whileHover={{ x: 4, color: '#fff' }} transition={{ type: 'spring', stiffness: 400 }}>
                    {homeEventVenue(event) ?? 'Venue details to be confirmed'}
                  </motion.li>
                  <motion.li whileHover={{ x: 4, color: '#fff' }} transition={{ type: 'spring', stiffness: 400 }}>
                    {event?.title || 'Event details to be confirmed'}
                  </motion.li>
                  <motion.li whileHover={{ x: 4, color: '#fff' }} transition={{ type: 'spring', stiffness: 400 }}>
                    {homeEventSchedule(event) ?? 'Schedule to be confirmed'}
                  </motion.li>
                </ul>
              </motion.div>}

              {/* Column 4 - Contact */}
              <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.4 }}
              >
                <h4 className="font-heading text-sm uppercase tracking-[0.2em] text-white font-semibold mb-4">Contact</h4>
                <ul className="flex flex-col gap-2.5 text-sm text-rave-muted">
                  {footer.address && (
                    <motion.li whileHover={{ x: 4, color: '#fff' }} transition={{ type: 'spring', stiffness: 400 }}>
                      {footer.address}
                    </motion.li>
                  )}
                  {footer.email ? <li><a href={`mailto:${footer.email}`} className="hover:text-white transition-colors">{footer.email}</a></li> : <li><a href="/contact" className="hover:text-white transition-colors">Send us a message</a></li>}
                  {footer.phone && <li><a href={`tel:${footer.phone}`} className="hover:text-white transition-colors">{footer.phone}</a></li>}
                </ul>
              </motion.div>

              {/* Column 5 - Newsletter */}
              {!brand && <motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ delay: 0.5 }}
              >
                <h4 className="font-heading text-sm uppercase tracking-[0.2em] text-white font-semibold mb-4">Newsletter</h4>
                <p className="text-sm text-rave-muted mb-4">Stay updated on events & exclusive offers.</p>
                <form className="flex" onSubmit={submitNewsletter}>
                  <motion.input
                    type="email"
                    placeholder="Enter your email"
                    required
                    value={email}
                    onChange={(event) => setEmail(event.target.value)}
                    className="flex-1 min-w-0 bg-rave-panel border border-white/[0.08] rounded-l-xl px-4 py-2.5 text-sm text-white placeholder:text-rave-muted/50 focus:outline-none transition-colors"
                    aria-label="Email for newsletter"
                    whileFocus={{
                      borderColor: rgba(palette.accent, 0.5),
                      boxShadow: `0 0 15px ${rgba(palette.accent, 0.2)}`,
                    }}
                  />
                  <motion.button
                    type="submit"
                    disabled={newsletterState === 'sending'}
                    className="px-4 py-2.5 bg-rave-red hover:bg-rave-red2 rounded-r-xl transition-colors flex items-center justify-center"
                    aria-label="Subscribe to newsletter"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                  >
                    <ArrowRight className="w-4 h-4 text-white" />
                  </motion.button>
                </form>
                {newsletterState === 'success' && <p role="status" className="mt-2 text-xs text-emerald-300">You&apos;re subscribed.</p>}
                {newsletterState === 'error' && <p role="alert" className="mt-2 text-xs text-rave-red">Could not subscribe. Please try again.</p>}
              </motion.div>}
            </div>
          </div>

          {/* Bottom bar */}
          <motion.div
            className="border-t border-white/[0.06] py-6 flex flex-col sm:flex-row items-center justify-between gap-3"
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            transition={{ delay: 0.6 }}
          >
            <p className="text-xs text-rave-muted/60">
              {global.copyright}
            </p>
            <PublicMenuLinks
              location="FOOTER_LEGAL"
              listClassName="flex items-center gap-4"
              linkClassName="text-xs text-rave-muted/60 hover:text-white transition-colors"
            />
          </motion.div>
        </Container>
      </div>
    </footer>
  );
}
