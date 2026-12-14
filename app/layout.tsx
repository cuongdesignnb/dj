import type { Metadata } from "next";
import { Inter, Oswald } from "next/font/google";
import { Suspense } from 'react';
import NavigationFeedback from '@/components/shared/NavigationFeedback';
import { ToastProvider } from '@/components/shared/toast/ToastProvider';
import { SiteBrandingProvider } from '@/components/shared/SiteBranding';
import { getSiteBranding } from '@/server/services/branding';
import { SponsorsProvider } from '@/components/shared/Sponsors';
import { getSponsors } from '@/server/services/sponsors';
import "./globals.css";
import MouseGlow from "@/components/ui/MouseGlow";
import { canonicalUrl } from '@/lib/seo/canonical';
import { DEFAULT_OG_IMAGE } from '@/lib/seo/metadata';
import { DEFAULT_DESCRIPTION, DEFAULT_TITLE, robotsFor, siteUrl } from '@/lib/seo/config';
import { jsonLd, organizationSchema, websiteSchema } from '@/lib/seo/structured-data';

// Fonts loaded via next/font so they're self-hosted, never blocked by
// network and never cause a flash of unstyled text.
const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  display: "swap",
});

const oswald = Oswald({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-oswald",
  display: "swap",
});

/** Bundled Connection emblem; ?v= busts the browser's long-lived favicon cache. */
const DEFAULT_ICONS: Metadata['icons'] = {
  icon: [
    { url: '/favicon.ico?v=2', sizes: 'any' },
    { url: '/icon-192.png?v=2', type: 'image/png', sizes: '192x192' },
  ],
  apple: '/apple-touch-icon.png?v=2',
};

const baseMetadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: { default: DEFAULT_TITLE, template: '%s | Connection Land' },
  description: DEFAULT_DESCRIPTION,
  applicationName: 'Connection Land',
  alternates: { canonical: canonicalUrl('/') },
  icons: DEFAULT_ICONS,
  openGraph: {
    type: 'website',
    siteName: 'Connection Land',
    title: DEFAULT_TITLE,
    description: DEFAULT_DESCRIPTION,
    url: canonicalUrl('/'),
    images: [{ url: canonicalUrl(DEFAULT_OG_IMAGE), width: 1200, height: 630, alt: 'Connection logo' }],
  },
  twitter: { card: 'summary_large_image', title: DEFAULT_TITLE, description: DEFAULT_DESCRIPTION, images: [canonicalUrl(DEFAULT_OG_IMAGE)] },
  robots: robotsFor(),
};

/** Favicon from Admin › Settings › Site, falling back to the bundled icon. */
export async function generateMetadata(): Promise<Metadata> {
  const branding = await getSiteBranding();
  return { ...baseMetadata, icons: branding.favicon ? { icon: branding.favicon, apple: '/apple-touch-icon.png?v=2' } : DEFAULT_ICONS };
}

export default async function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  const [branding, sponsors] = await Promise.all([getSiteBranding(), getSponsors()]);
  return (
    <html
      lang="en"
      data-theme={branding.theme}
      className={`${inter.variable} ${oswald.variable} h-full scroll-smooth`}
    >
      <body className="min-h-full flex flex-col bg-rave-black text-white antialiased font-body">
        <MouseGlow />
        <Suspense fallback={null}><NavigationFeedback /></Suspense>
        {[organizationSchema(branding.logo.src), websiteSchema()].map((schema, index) => (
          <script key={index} type="application/ld+json" dangerouslySetInnerHTML={{ __html: jsonLd(schema) ?? '' }} />
        ))}
        {/* Site-wide toasts; the admin shell nests its own themed provider. */}
        <SiteBrandingProvider value={branding}>
          <SponsorsProvider value={sponsors}>
            <ToastProvider variant="site">{children}</ToastProvider>
          </SponsorsProvider>
        </SiteBrandingProvider>
      </body>
    </html>
  );
}
