/**
 * Enquiry types offered in the contact form, edited in Admin › Content › Contact
 * (stored as `enquiryTypes: [{ label }]` on the contact content page). The chosen
 * label is saved with the message and shown in the team's email.
 */

export const DEFAULT_ENQUIRY_TYPES = [
  'General Enquiry',
  'Artist Booking',
  'Event & Private Booking',
  'Partnership & Sponsorship',
  'Media & Press',
  'Other Enquiries',
] as const;

/** Matches the API limit on a contact message's enquiry type. */
export const ENQUIRY_TYPE_MAX = 80;

/** Clean labels from saved content; falls back to the defaults when none are usable. */
export function enquiryTypeLabels(value: unknown): string[] {
  const rows = Array.isArray(value) ? value : [];
  const seen = new Set<string>();
  const labels: string[] = [];
  for (const row of rows) {
    const raw = typeof row === 'string' ? row : row && typeof row === 'object' ? (row as { label?: unknown }).label : null;
    const label = typeof raw === 'string' ? raw.replace(/\s+/g, ' ').trim().slice(0, ENQUIRY_TYPE_MAX) : '';
    if (!label || seen.has(label.toLowerCase())) continue;
    seen.add(label.toLowerCase());
    labels.push(label);
  }
  return labels.length ? labels : [...DEFAULT_ENQUIRY_TYPES];
}
