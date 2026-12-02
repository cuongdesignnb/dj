// The About page: Who We Are, Our Story and Our Vision, with photos from past events.
// Copy comes from Admin › Content › About. A chapter without text is hidden, so the
// page never shows placeholder copy. Photos the editor did not choose are taken from
// the published gallery albums, so every picture is a real Connection night.

export interface AboutPhoto {
  src: string;
  alt: string;
}

export interface AboutChapter {
  id: 'who-we-are' | 'our-story' | 'our-vision';
  eyebrow: string;
  title: string;
  body: string;
  quote: string;
  photo: AboutPhoto | null;
}

export interface AboutView {
  hero: { eyebrow: string; titleLines: string[]; description: string; photo: AboutPhoto | null };
  stats: Array<{ value: number; label: string }>;
  chapters: AboutChapter[];
  moments: { enabled: boolean; eyebrow: string; title: string; photos: AboutPhoto[] };
  finalCta: { title: string; primary: { label: string; href: string }; secondary: { label: string; href: string } };
}

type AnyRecord = Record<string, unknown>;

export interface AboutSources {
  /** Saved Admin › Content › About (may be empty or hold older keys). */
  about: unknown;
  /** Homepage "About Connection" copy, used when Who We Are has no text of its own. */
  homeAbout: { title: string; description: string };
  /** Published gallery albums, newest first, with their photos. */
  albums: unknown;
  pastEvents: number;
  artists: number;
}

export const MOMENTS_LIMIT = 5;

function record(value: unknown): AnyRecord {
  return value && typeof value === 'object' && !Array.isArray(value) ? (value as AnyRecord) : {};
}

/** Admin copy is `{ en: '…' }` or a plain string. */
function copy(value: unknown): string {
  const raw = typeof value === 'string' ? value : record(value).en;
  return typeof raw === 'string' ? raw.trim() : '';
}

function safeSrc(value: unknown): string | null {
  return typeof value === 'string' && (/^\/(?!\/)/.test(value) || /^https:\/\//i.test(value)) ? value : null;
}

function photo(value: unknown, fallbackAlt = ''): AboutPhoto | null {
  const raw = record(value);
  const src = safeSrc(raw.src);
  if (!src) return null;
  return { src, alt: typeof raw.alt === 'string' && raw.alt.trim() ? raw.alt.trim() : fallbackAlt };
}

function safeLink(value: unknown, fallback: string) {
  const raw = typeof value === 'string' ? value.trim() : '';
  return raw && (/^\/(?!\/)/.test(raw) || raw.startsWith('#') || /^https:\/\//.test(raw)) ? raw : fallback;
}

/**
 * Photos from the gallery, taking one from each album in turn so a run of pictures
 * mixes nights. Featured photos come first within an album; covers come before the rest.
 */
export function galleryPhotos(albums: unknown): AboutPhoto[] {
  const lists = (Array.isArray(albums) ? albums : []).map((row) => {
    const album = record(row);
    const title = typeof album.title === 'string' ? album.title : '';
    const items = (Array.isArray(album.media) ? album.media : [])
      .map(record)
      .filter((item) => item.type === undefined || item.type === 'photo')
      .sort((a, b) => Number(b.featured === true) - Number(a.featured === true));
    const photos = [photo(album.cover, title), ...items.map((item) => photo(item.image, typeof item.caption === 'string' ? item.caption : title))];
    return photos.filter((item): item is AboutPhoto => item !== null);
  });
  const seen = new Set<string>();
  const out: AboutPhoto[] = [];
  for (let round = 0; lists.some((list) => round < list.length); round += 1) {
    for (const list of lists) {
      const item = list[round];
      if (item && !seen.has(item.src)) {
        seen.add(item.src);
        out.push(item);
      }
    }
  }
  return out;
}

export function buildAboutView(sources: AboutSources): AboutView {
  const about = record(sources.about);
  const hero = record(about.hero);
  const who = record(about.whoWeAre);
  const story = record(about.story);
  const vision = record(about.vision);
  const moments = record(about.moments);
  const cta = record(about.finalCta);

  const pool = galleryPhotos(sources.albums);
  const used = new Set<string>();
  const take = (chosen: AboutPhoto | null): AboutPhoto | null => {
    const pick = chosen ?? pool.find((item) => !used.has(item.src)) ?? null;
    if (pick) used.add(pick.src);
    return pick;
  };

  const titleLines = (Array.isArray(hero.titleLines) ? hero.titleLines : []).filter((line): line is string => typeof line === 'string' && line.trim() !== '').map((line) => line.trim());
  const heroView = {
    eyebrow: copy(hero.eyebrow) || 'About Connection',
    titleLines: titleLines.length ? titleLines : ['Music, People,', 'Connection'],
    description: copy(hero.description),
    photo: take(photo(hero.image)),
  };

  const chapterDrafts: Array<Omit<AboutChapter, 'photo'> & { chosen: AboutPhoto | null }> = [
    {
      id: 'who-we-are',
      eyebrow: copy(who.eyebrow) || 'Who We Are',
      // Until Who We Are has its own text it borrows the homepage's About Connection copy.
      title: copy(who.body) ? copy(who.title) : copy(who.title) || sources.homeAbout.title.trim(),
      body: copy(who.body) || sources.homeAbout.description.trim(),
      quote: '',
      chosen: photo(who.image),
    },
    {
      id: 'our-story',
      eyebrow: copy(story.eyebrow) || 'Our Story',
      title: copy(story.title),
      body: copy(story.body),
      quote: copy(story.quote),
      chosen: photo(story.image),
    },
    {
      id: 'our-vision',
      eyebrow: copy(vision.eyebrow) || 'Our Vision',
      title: copy(vision.title),
      body: copy(vision.body),
      quote: copy(vision.quote),
      chosen: photo(vision.image),
    },
  ];
  // Chosen photos are reserved first so an automatic pick never repeats one of them.
  for (const draft of chapterDrafts) if (draft.chosen) used.add(draft.chosen.src);
  const chapters = chapterDrafts
    .filter((draft) => draft.body !== '')
    .map(({ chosen, ...draft }) => ({ ...draft, photo: take(chosen) }));

  const chosenMoments = (Array.isArray(moments.photos) ? moments.photos : [])
    .map((row) => photo(record(row).image))
    .filter((item): item is AboutPhoto => item !== null);
  const momentPhotos = chosenMoments.length
    ? chosenMoments.slice(0, 12)
    : pool.filter((item) => !used.has(item.src)).slice(0, MOMENTS_LIMIT);

  return {
    hero: heroView,
    stats: [
      { value: sources.pastEvents, label: sources.pastEvents === 1 ? 'Event hosted' : 'Events hosted' },
      { value: sources.artists, label: sources.artists === 1 ? 'Artist' : 'Artists' },
    ].filter((stat) => stat.value > 0),
    chapters,
    moments: {
      enabled: moments.enabled !== false && momentPhotos.length > 0,
      eyebrow: copy(moments.eyebrow) || 'From our nights',
      title: copy(moments.title) || 'Moments that connect us',
      photos: momentPhotos,
    },
    finalCta: {
      title: copy(cta.title) || 'Find your connection',
      primary: { label: (typeof cta.ctaLabel === 'string' && cta.ctaLabel.trim()) || 'Explore events', href: safeLink(cta.ctaHref, '/events') },
      secondary: { label: 'Contact us', href: '/contact' },
    },
  };
}
