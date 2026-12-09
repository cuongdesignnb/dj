import { describe, expect, it } from 'vitest';
import { DEFAULT_TITLE, brandTitle, siteTitle } from '@/lib/seo/config';
import { buildMetadata } from '@/lib/seo/metadata';

describe('page titles name the site exactly once', () => {
  it.each([
    ['DESTINY Tickets | Connection Land', 'DESTINY Tickets | Connection Land'],
    ['Events | Connection Land', 'Events | Connection Land'],
    ['About Connection Land | Sound Meets Soul', 'About Connection Land | Sound Meets Soul'],
    ['DESTINY | Connection Land — Perth', 'DESTINY | Connection Land — Perth'],
    ['HI-LAND PERTH', 'HI-LAND PERTH | Connection Land'],
    ['  Ticket Verification  ', 'Ticket Verification | Connection Land'],
    ['connection land lineup', 'connection land lineup'],
    ['Events | Connection Rave', 'Events | Connection Land'],
    ['', DEFAULT_TITLE],
    [null, DEFAULT_TITLE],
  ])('%s → %s', (raw, expected) => {
    expect(brandTitle(raw)).toBe(expected);
  });

  it('bypasses the root template so it cannot be appended again', () => {
    expect(siteTitle('Secure Checkout')).toEqual({ absolute: 'Secure Checkout | Connection Land' });
    const metadata = buildMetadata({ title: 'Gallery | Connection Land', path: '/gallery' });
    expect(metadata.title).toEqual({ absolute: 'Gallery | Connection Land' });
    expect(metadata.openGraph?.title).toBe('Gallery | Connection Land');
    expect((metadata.twitter as { title?: string }).title).toBe('Gallery | Connection Land');
    expect(buildMetadata({ title: 'HI-LAND PERTH', path: '/events/hi-land-perth' }).title).toEqual({ absolute: 'HI-LAND PERTH | Connection Land' });
  });

  it('shows the current site name in descriptions saved with the old one', () => {
    const meta = buildMetadata({ title: 'RYAL', description: 'RYAL is part of the lineup by Connection Rave.', path: '/lineup/ryal' });
    expect(meta.description).toBe('RYAL is part of the lineup by Connection Land.');
  });
});
