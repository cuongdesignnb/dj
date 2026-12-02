import { describe, expect, it } from 'vitest';
import { buildAboutView, galleryPhotos } from '@/lib/about/content';
import { aboutContentDefinition } from '@/lib/admin/content/definitions';

const pic = (id: string, alt = `photo ${id}`) => ({ src: `/api/v1/media/${id}`, alt });
const albums = [
  { title: 'ECHO', cover: pic('e0', 'ECHO cover'), media: [{ type: 'photo', image: pic('e1') }, { type: 'photo', featured: true, image: pic('e2') }, { type: 'video', image: pic('ev') }] },
  { title: 'DESTINY', cover: pic('d0', 'DESTINY cover'), media: [{ type: 'photo', image: pic('d1') }, { type: 'photo', image: pic('d0') }, { type: 'photo', image: pic('d2') }] },
];
const base = { about: {}, homeAbout: { title: 'Sound Meets Soul', description: 'Uniting music, energy and people.' }, albums, pastEvents: 2, artists: 9 };

describe('About page content', () => {
  it('takes gallery photos album by album, featured first, without repeats or videos', () => {
    expect(galleryPhotos(albums).map((item) => item.src.split('/').pop())).toEqual(['e0', 'd0', 'e2', 'd1', 'e1', 'd2']);
  });

  it('shows Who We Are from the homepage copy and hides Story and Vision until they have text', () => {
    const view = buildAboutView(base);
    expect(view.chapters.map((chapter) => chapter.id)).toEqual(['who-we-are']);
    expect(view.chapters[0]).toMatchObject({ eyebrow: 'Who We Are', title: 'Sound Meets Soul', body: 'Uniting music, energy and people.' });
    expect(view.hero).toMatchObject({ eyebrow: 'About Connection', titleLines: ['Music, People,', 'Connection'], description: '' });
    expect(view.stats).toEqual([{ value: 2, label: 'Events hosted' }, { value: 9, label: 'Artists' }]);
  });

  it('uses Admin copy and gives every section a different real photo', () => {
    const view = buildAboutView({
      ...base,
      about: {
        hero: { titleLines: ['Sound', 'Meets Soul'] },
        whoWeAre: { body: { en: 'We are Connection.' } },
        story: { title: { en: 'How it started' }, body: { en: 'First night.' }, quote: { en: 'Music first.' }, image: pic('chosen') },
        vision: { body: 'Where we go next.' },
      },
    });
    expect(view.hero.titleLines).toEqual(['Sound', 'Meets Soul']);
    expect(view.chapters.map((chapter) => [chapter.id, chapter.photo?.src.split('/').pop()])).toEqual([
      ['who-we-are', 'd0'],
      ['our-story', 'chosen'],
      ['our-vision', 'e2'],
    ]);
    expect(view.hero.photo?.src).toBe('/api/v1/media/e0');
    expect(view.chapters[1].quote).toBe('Music first.');
    const all = [view.hero.photo, ...view.chapters.map((chapter) => chapter.photo), ...view.moments.photos].map((item) => item?.src);
    expect(new Set(all).size).toBe(all.length);
    expect(view.moments.photos.map((item) => item.src.split('/').pop())).toEqual(['d1', 'e1', 'd2']);
  });

  it('keeps an untitled chapter untitled once it has its own text, and shows the Vision quote', () => {
    const view = buildAboutView({ ...base, about: { whoWeAre: { body: { en: 'Connection Land is a music platform.' } }, vision: { body: 'Vision text.', quote: { en: 'One connection.' } } } });
    expect(view.chapters[0]).toMatchObject({ eyebrow: 'Who We Are', title: '', body: 'Connection Land is a music platform.' });
    expect(view.chapters[1]).toMatchObject({ id: 'our-vision', quote: 'One connection.' });
  });

  it('prefers photos chosen in Admin for the photo grid, and hides the grid when switched off or empty', () => {
    expect(buildAboutView({ ...base, about: { moments: { photos: [{ image: pic('x') }, { image: null }] } } }).moments.photos).toEqual([pic('x')]);
    expect(buildAboutView({ ...base, about: { moments: { enabled: false } } }).moments.enabled).toBe(false);
    expect(buildAboutView({ ...base, albums: [] }).moments.enabled).toBe(false);
  });

  it('ignores unsafe links and image sources', () => {
    const view = buildAboutView({ ...base, about: { finalCta: { ctaHref: 'javascript:alert(1)' }, hero: { image: { src: '//evil.test/x.jpg' } } } });
    expect(view.finalCta.primary.href).toBe('/events');
    expect(view.hero.photo?.src).toBe('/api/v1/media/e0');
  });

  it('has Admin tabs for the three chapters and the photos', () => {
    expect(aboutContentDefinition.form.tabs).toEqual(['Hero', 'Who We Are', 'Our Story', 'Our Vision', 'Event Photos', 'Final CTA']);
    expect(Object.keys(aboutContentDefinition.seed())).toEqual(['hero', 'whoWeAre', 'story', 'vision', 'moments', 'finalCta']);
  });
});
