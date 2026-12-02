import { describe, expect, it } from 'vitest';
import { DEFAULT_ENQUIRY_TYPES, enquiryTypeLabels } from '@/lib/contact/enquiry-types';
import { contactContentDefinition } from '@/lib/admin/content/definitions';

describe('contact enquiry types', () => {
  it('starts with the six owner-approved types, in order', () => {
    expect([...DEFAULT_ENQUIRY_TYPES]).toEqual(['General Enquiry', 'Artist Booking', 'Event & Private Booking', 'Partnership & Sponsorship', 'Media & Press', 'Other Enquiries']);
    expect(contactContentDefinition.seed().enquiryTypes).toEqual(DEFAULT_ENQUIRY_TYPES.map((label) => ({ label })));
  });

  it('keeps saved labels in order, trimmed, without blanks or duplicates', () => {
    expect(enquiryTypeLabels([{ label: '  VIP   Tables ' }, { label: '' }, { label: 'vip tables' }, { label: 'Artist Booking' }, null, 7])).toEqual(['VIP Tables', 'Artist Booking']);
  });

  it('falls back to the defaults when nothing usable is saved', () => {
    expect(enquiryTypeLabels(undefined)).toEqual([...DEFAULT_ENQUIRY_TYPES]);
    expect(enquiryTypeLabels([{ label: '   ' }])).toEqual([...DEFAULT_ENQUIRY_TYPES]);
  });

  it('caps a label at the API limit', () => {
    expect(enquiryTypeLabels([{ label: 'x'.repeat(200) }])[0]).toHaveLength(80);
  });
});
