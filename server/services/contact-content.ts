import 'server-only';

import { db } from '@/server/db/client';
import { DEFAULT_ENQUIRY_TYPES, enquiryTypeLabels } from '@/lib/contact/enquiry-types';

/** Enquiry types from Admin › Content › Contact; the defaults when unset or unreadable. */
export async function contactEnquiryTypes(): Promise<string[]> {
  if (!process.env.DATABASE_URL) return [...DEFAULT_ENQUIRY_TYPES];
  try {
    const page = await db.contentPage.findUnique({ where: { slug: 'contact' }, select: { translations: { select: { locale: true, contentJson: true } } } });
    const translation = page?.translations.find((row) => row.locale === 'en') ?? page?.translations[0];
    const content = translation?.contentJson;
    const saved = content && typeof content === 'object' && !Array.isArray(content) ? (content as Record<string, unknown>).enquiryTypes : undefined;
    return enquiryTypeLabels(saved);
  } catch {
    return [...DEFAULT_ENQUIRY_TYPES];
  }
}
