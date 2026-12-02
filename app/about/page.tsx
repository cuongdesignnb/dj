import type { Metadata } from 'next';
import Header from '@/components/home/Header';
import PartnersFooter from '@/components/home/PartnersFooter';
import type { HomeFooterData } from '@/components/home/types';
import { AboutChapterSection, AboutFinalCta, AboutHero, AboutMoments } from '@/components/about/AboutBrand';
import { buildAboutView } from '@/lib/about/content';
import { HOME_SECTION_DEFAULTS } from '@/lib/admin/content/definitions';
import { publicApi } from '@/lib/api/public';
import { getContentSeo } from '@/lib/seo/content';
import { buildMetadata } from '@/lib/seo/metadata';

export const dynamic = 'force-dynamic';

type ApiRecord = Record<string, any>;

export async function generateMetadata(): Promise<Metadata> {
  const seo = await getContentSeo('about', { title: 'About Connection Rave', description: 'Who Connection is, our story and our vision: music, energy and people coming together.' });
  return buildMetadata({ ...seo, path: '/about' });
}

async function readPublic<T>(path: string): Promise<T | null> {
  const result = await publicApi<T>(path, { timeoutMs: 5000 });
  return result.ok ? result.data : null;
}

function record(value: unknown): ApiRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? value as ApiRecord : {};
}

function text(value: unknown) {
  return typeof value === 'string' ? value.trim() : '';
}

function copyText(value: unknown, fallback: string) {
  return (typeof value === 'string' ? value.trim() : text(record(value).en)) || fallback;
}

function safeExternalUrl(value: unknown) {
  return typeof value === 'string' && /^https:\/\//.test(value) ? value : null;
}

async function loadAbout() {
  const [bootstrap, albums, pastRows, artistRows, partnerRows] = await Promise.all([
    readPublic<ApiRecord>('/site/bootstrap'),
    readPublic<ApiRecord[]>('/gallery'),
    readPublic<ApiRecord[]>('/events/past'),
    readPublic<ApiRecord[]>('/artists'),
    readPublic<ApiRecord[]>('/partners'),
  ]);
  const pages: ApiRecord[] = Array.isArray(bootstrap?.pages) ? bootstrap.pages : [];
  const homeContent = record(pages.find((page) => page.slug === 'home')?.content);
  const aboutContent = record(pages.find((page) => page.slug === 'about')?.content);
  const homeAbout = record(homeContent.about);
  const homePartners = record(homeContent.partners);

  const view = buildAboutView({
    about: aboutContent,
    homeAbout: {
      title: copyText(homeAbout.title, HOME_SECTION_DEFAULTS.about.title.en),
      description: copyText(homeAbout.description, HOME_SECTION_DEFAULTS.about.description.en),
    },
    albums,
    pastEvents: Array.isArray(pastRows) ? pastRows.length : 0,
    artists: Array.isArray(artistRows) ? artistRows.length : 0,
  });

  const settings = record(bootstrap?.settings);
  const footer: HomeFooterData = {
    partners: (Array.isArray(partnerRows) ? partnerRows : []).map((row) => ({ id: text(row.id) || text(row.slug), label: text(row.name) || text(row.slug) || 'Partner', href: safeExternalUrl(row.websiteUrl) })),
    socials: (['facebook', 'instagram', 'tiktok', 'youtube'] as const).flatMap((platform) => {
      const href = safeExternalUrl(settings[`social.${platform}`]);
      return href ? [{ platform, href }] : [];
    }),
    email: text(settings['contact.email']) || null,
    phone: text(settings['contact.phone']) || null,
    address: text(settings['contact.address']) || null,
  };
  const partnersCopy = {
    eyebrow: copyText(homePartners.eyebrow, HOME_SECTION_DEFAULTS.partners.eyebrow.en),
    title: copyText(homePartners.title, HOME_SECTION_DEFAULTS.partners.title.en),
  };
  return { view, footer, partnersCopy };
}

/** Who Connection is: the brand story, told with photos from our own nights. */
export default async function AboutPage() {
  const { view, footer, partnersCopy } = await loadAbout();
  return (
    <main className="relative min-h-screen bg-rave-black text-white noise-overlay">
      <Header />
      <AboutHero hero={view.hero} stats={view.stats} />
      {view.chapters.map((chapter, index) => <AboutChapterSection key={chapter.id} chapter={chapter} index={index} />)}
      <AboutMoments moments={view.moments} />
      <AboutFinalCta cta={view.finalCta} />
      <PartnersFooter footer={footer} brand copy={partnersCopy} />
    </main>
  );
}
