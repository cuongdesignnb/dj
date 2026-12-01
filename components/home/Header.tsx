'use client';

import { useState, useEffect, useCallback } from 'react';
import { NavigationLink as Link } from '@/components/shared/NavigationFeedback';
import { usePathname } from 'next/navigation';
import { motion, AnimatePresence } from 'framer-motion';
import { Menu, X } from 'lucide-react';
import { SiteLogo } from '@/components/shared/SiteBranding';

type PublicMenuItem = { id: string; labelEn: string; labelVi?: string | null; href: string | null; target?: string; children?: PublicMenuItem[] };

interface HeaderProps {
  ctaHref?: string;
  ctaLabel?: string;
}

function normalize(path: string): string {
  if (!path || path === '/') return '/';
  // Strip trailing slash for stable matching
  if (path.length > 1 && path.endsWith('/')) return path.slice(0, -1);
  return path;
}

/** The header CTA can point at another site (the ticket seller): open it in a new tab. */
function CtaLink({ href, className, onClick, children }: { href: string; className?: string; onClick?: () => void; children: React.ReactNode }) {
  if (/^https?:\/\//i.test(href)) return <a href={href} target="_blank" rel="noopener noreferrer" className={className} onClick={onClick} data-header-cta="">{children}</a>;
  return <Link href={href} className={className} onClick={onClick} data-header-cta="">{children}</Link>;
}

export default function Header({ ctaHref, ctaLabel }: HeaderProps = {}) {
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [primaryItems, setPrimaryItems] = useState<PublicMenuItem[]>([]);
  const [mobileItems, setMobileItems] = useState<PublicMenuItem[]>([]);
  const [ctaItem, setCtaItem] = useState<PublicMenuItem | null>(null);
  const pathnameRaw = usePathname();
  const pathname = normalize(pathnameRaw ?? '/');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/api/v1/navigation/HEADER_PRIMARY').then((response) => response.json()),
      fetch('/api/v1/navigation/MOBILE_PRIMARY').then((response) => response.json()),
      fetch('/api/v1/navigation/HEADER_CTA').then((response) => response.json()),
    ]).then(([primary, mobile, cta]) => {
      if (cancelled) return;
      const primaryRows = (primary?.data?.items ?? []) as PublicMenuItem[];
      const mobileRows = (mobile?.data?.items ?? []) as PublicMenuItem[];
      setPrimaryItems(primaryRows);
      setMobileItems(mobileRows.length ? mobileRows : primaryRows);
      setCtaItem(((cta?.data?.items ?? [])[0] as PublicMenuItem | undefined) ?? null);
    }).catch(() => undefined);
    return () => { cancelled = true; };
  }, []);

  useEffect(() => {
    const handleScroll = () => setScrolled(window.scrollY > 40);
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleKeyDown = useCallback((e: KeyboardEvent) => {
    if (e.key === 'Escape') setMobileOpen(false);
  }, []);

  useEffect(() => {
    if (mobileOpen) {
      document.addEventListener('keydown', handleKeyDown);
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = '';
    }
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      document.body.style.overflow = '';
    };
  }, [mobileOpen, handleKeyDown]);

  // Determine which nav item is active based on the current pathname.
  // The homepage is matched exactly; other items match their own root path.
  // Spec: `/event` and `/events` both highlight the Event nav item.
  const isActive = (href: string | null | undefined): boolean => {
    if (!href) return false;
    const norm = normalize(href);
    if (norm === '/') return pathname === '/';
    if (pathname === norm) return true;
    if (pathname.startsWith(norm + '/')) return true;
    // Alias: /events/* also activates /event so the nav lights up on the
    // upcoming-events listing page (which is a future /event detail migration).
    if (norm === '/event' && (pathname === '/events' || pathname.startsWith('/events/'))) {
      return true;
    }
    return false;
  };

  const resolvedCtaHref = ctaHref ?? ctaItem?.href;
  const resolvedCtaLabel = ctaLabel ?? ctaItem?.labelEn;

  return (
    <>
      <motion.header
        initial={{ y: -12, opacity: 0 }}
        animate={{ y: 0, opacity: 1 }}
        transition={{ duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`fixed top-0 left-0 right-0 z-50 h-[84px] flex items-center transition-all duration-500 ${
          scrolled
            ? 'bg-rave-black/85 backdrop-blur-xl border-b border-white/[0.08] shadow-lg shadow-black/20'
            : 'bg-transparent'
        }`}
      >
        <div className="mx-auto w-full max-w-[1280px] px-4 sm:px-6 lg:px-8 flex items-center justify-between">
          {/* Logo with glow animation */}
          <Link href="/" className="flex items-center group -ml-2 select-none" aria-label="Connection Rave Home">
            <motion.div
              whileHover={{ scale: 1.05 }}
              transition={{ type: 'spring', stiffness: 300 }}
              className="relative"
            >
              <motion.div
                className="absolute inset-0 bg-rave-red/20 rounded-lg blur-md opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                style={{ margin: '-10px' }}
              />
              <SiteLogo priority className={`${scrolled ? 'h-[58px] sm:h-[64px]' : 'h-[64px] sm:h-[74px] lg:h-[80px]'} w-auto max-w-[240px] object-contain relative z-10 transition-[height] duration-500`} />
            </motion.div>
          </Link>

          {/* Desktop Nav */}
          <nav className="hidden lg:flex items-center gap-1" aria-label="Primary">
            {primaryItems.map((item, index) => {
              const active = isActive(item.href);
              return (
                <motion.div
                  key={item.id}
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: index * 0.05 }}
                >
                  {item.href && <Link
                    key={item.href}
                    href={item.href}
                    aria-current={active ? 'page' : undefined}
                    className={`font-heading uppercase tracking-[0.15em] text-[17px] font-bold px-4 py-2 rounded-lg transition-all duration-300 relative overflow-hidden group ${
                      active ? 'text-white' : 'text-rave-muted hover:text-white'
                    }`}
                  >
                    <motion.div
                      className="absolute inset-0 bg-rave-red/10 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity duration-300"
                      initial={{ scale: 0.8 }}
                      whileHover={{ scale: 1 }}
                    />
                    <span className="relative z-10 inline-block">{item.labelEn}</span>
                    {active ? (
                      <>
                        <motion.span
                          layoutId="nav-underline"
                          className="absolute bottom-1 left-4 right-4 h-[2px] bg-rave-red rounded-full shadow-[0_0_8px_var(--color-rave-red)]"
                          initial={{ scaleX: 1 }}
                        />
                        <span
                          aria-hidden
                          className="absolute inset-0 rounded-lg animate-border-glow"
                        />
                      </>
                    ) : (
                      <motion.span
                        className="absolute bottom-1 left-4 right-4 h-[2px] bg-rave-red/50 rounded-full origin-left scale-x-0 group-hover:scale-x-100 transition-transform duration-300"
                        style={{ transformOrigin: 'left' }}
                      />
                    )}
                  </Link>}
                  {item.children?.length ? <div className="invisible absolute left-0 top-full z-20 min-w-48 rounded-xl border border-white/10 bg-rave-deep p-2 opacity-0 transition group-hover:visible group-hover:opacity-100">{item.children.map((child) => child.href && <Link key={child.id} href={child.href} className="block rounded px-3 py-2 text-sm text-white hover:bg-white/5">{child.labelEn}</Link>)}</div> : null}
                </motion.div>
              );
            })}
          </nav>

          {/* CTA */}
          <div className="hidden lg:flex items-center">
            <motion.div
              whileHover={{ scale: 1.04, y: -2 }}
              whileTap={{ scale: 0.97 }}
              transition={{ type: 'spring', stiffness: 280, damping: 22 }}
              className="relative"
            >
              {resolvedCtaHref && resolvedCtaLabel && <CtaLink
                href={resolvedCtaHref}
                className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full bg-gradient-to-r from-rave-red to-rave-red2 text-white font-heading uppercase tracking-wider text-sm font-bold border border-white/15 hover:border-rave-red shadow-[0_0_24px_rgb(var(--rave-accent-rgb)/0.45)] hover:shadow-[0_0_36px_rgb(var(--rave-accent-rgb)/0.65)] transition-all"
              >
                <span>{resolvedCtaLabel}</span>
                <span aria-hidden>»</span>
              </CtaLink>}
            </motion.div>
          </div>

          {/* Mobile Toggle */}
          <div className="flex items-center gap-3 lg:hidden">
            {resolvedCtaHref && resolvedCtaLabel && <CtaLink
              href={resolvedCtaHref}
              className="hidden sm:inline-flex items-center gap-1.5 px-3.5 py-2 rounded-full bg-rave-red text-white font-heading uppercase tracking-wider text-xs font-bold"
            >
              {resolvedCtaLabel} »
            </CtaLink>}
            <motion.button
              className="w-10 h-10 flex items-center justify-center text-white hover:text-rave-red transition-colors rounded-lg hover:bg-rave-red/10"
              onClick={() => setMobileOpen(true)}
              aria-label="Open menu"
              aria-expanded={mobileOpen}
              aria-controls="primary-mobile-menu"
              whileHover={{ scale: 1.1 }}
              whileTap={{ scale: 0.95 }}
            >
              <Menu className="w-6 h-6" />
            </motion.button>
          </div>
        </div>
      </motion.header>

      {/* Mobile Menu */}
      <AnimatePresence>
        {mobileOpen && (
          <>
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.3 }}
              className="fixed inset-0 bg-black/70 backdrop-blur-sm z-[60]"
              onClick={() => setMobileOpen(false)}
            />
            <motion.div
              id="primary-mobile-menu"
              role="dialog"
              aria-modal="true"
              aria-label="Mobile menu"
              initial={{ x: '100%', opacity: 0 }}
              animate={{ x: 0, opacity: 1 }}
              exit={{ x: '100%', opacity: 0 }}
              transition={{ type: 'spring', damping: 30, stiffness: 300 }}
              className="fixed top-0 right-0 bottom-0 w-[300px] sm:w-[360px] bg-rave-deep z-[70] flex flex-col shadow-2xl"
            >
              <motion.div
                className="flex items-center justify-between p-6 border-b border-white/[0.08]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.1 }}
              >
                <span className="font-heading text-lg font-bold tracking-wider text-white">MENU</span>
                <motion.button
                  onClick={() => setMobileOpen(false)}
                  className="w-10 h-10 flex items-center justify-center text-white hover:text-rave-red transition-colors rounded-lg hover:bg-rave-red/10"
                  aria-label="Close menu"
                  whileHover={{ scale: 1.1, rotate: 90 }}
                  whileTap={{ scale: 0.95 }}
                >
                  <X className="w-6 h-6" />
                </motion.button>
              </motion.div>

              <nav className="flex-1 flex flex-col p-6 gap-2" aria-label="Mobile primary">
                {mobileItems.map((item, i) => {
                  const active = isActive(item.href);
                  return (
                    <motion.div
                      key={item.id}
                      initial={{ opacity: 0, x: 30 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.15 + i * 0.05, type: 'spring', stiffness: 300, damping: 25 }}
                    >
                      {item.href && <Link
                        href={item.href}
                        onClick={() => setMobileOpen(false)}
                        aria-current={active ? 'page' : undefined}
                        className={`block font-heading uppercase tracking-[0.2em] text-lg py-3 px-4 rounded-xl transition-all duration-300 ${
                          active
                            ? 'text-rave-red bg-rave-red/10 border-l-2 border-rave-red shadow-[0_0_15px_rgb(var(--rave-accent-rgb)/0.3)]'
                            : 'text-white/70 hover:text-white hover:bg-white/5'
                        }`}
                      >
                        {item.labelEn}
                      </Link>}
                    </motion.div>
                  );
                })}
              </nav>

              <motion.div
                className="p-6 border-t border-white/[0.08]"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.4 }}
              >
                {resolvedCtaHref && resolvedCtaLabel && <CtaLink
                  href={resolvedCtaHref}
                  onClick={() => setMobileOpen(false)}
                  className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-full bg-rave-red text-white font-heading uppercase tracking-wider text-sm font-bold"
                >
                  {resolvedCtaLabel} »
                </CtaLink>}
                <div className="flex items-center justify-center gap-4 mt-4">
                  {[...Array(5)].map((_, i) => (
                    <motion.div
                      key={i}
                      className="w-1.5 h-1.5 rounded-full bg-rave-red/50"
                      animate={{ opacity: [0.3, 1, 0.3], scale: [1, 1.3, 1] }}
                      transition={{ duration: 1.5, repeat: Infinity, delay: i * 0.2 }}
                    />
                  ))}
                </div>
              </motion.div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </>
  );
}
