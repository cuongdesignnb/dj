import { execFileSync } from 'node:child_process';
import { test, expect, request as requestFactory } from '@playwright/test';
import type { APIRequestContext } from '@playwright/test';

test.skip(process.env.GALLERY_QA !== '1', 'Dedicated QA DB/Redis opt-in required.');
test.describe.configure({ mode: 'serial' });
test.setTimeout(120_000);
test.use({ actionTimeout: 15_000 });

const DEFAULTS = ['General Enquiry', 'Artist Booking', 'Event & Private Booking', 'Partnership & Sponsorship', 'Media & Press', 'Other Enquiries'];
const sql = (query: string) => execFileSync('docker', ['exec', 'destiny-gallery-qa-postgres-1', 'psql', '-U', 'gallery_qa', '-d', 'destiny_gallery_qa', '-Atc', query], { encoding: 'utf8' }).trim();
const options = (page: import('@playwright/test').Page) => page.locator('select[name="enquiryType"] option').allTextContents();

let editor: APIRequestContext;
let editorState: Awaited<ReturnType<APIRequestContext['storageState']>>;
let original: Record<string, unknown>;
const stamp = `qa-enquiry-${Date.now()}@example.test`;

test.beforeAll(async ({ baseURL }) => {
  const target = new URL(baseURL!);
  if (!['localhost', '127.0.0.1'].includes(target.hostname) || target.port !== '43291') throw new Error('Contact tests only target loopback:43291.');
  const client = await requestFactory.newContext({ baseURL });
  expect((await client.post('/api/v1/auth/login', { data: { email: 'qa-editor@example.test', password: 'Gallery-QA-Only-2026!' } })).status()).toBe(200);
  editorState = await client.storageState();
  await client.dispose();
  const token = editorState.cookies.find((cookie) => cookie.name === 'destiny_csrf')!.value;
  editor = await requestFactory.newContext({ baseURL, storageState: editorState, extraHTTPHeaders: { 'x-csrf-token': token } });
  original = (await (await editor.get('/api/v1/admin/content/contact')).json()).data;
});
test.afterAll(async () => {
  if (original) expect((await editor.put('/api/v1/admin/content/contact', { data: original })).status()).toBe(200);
  sql(`delete from contact_messages where email = '${stamp}'`);
  await editor?.dispose();
});

test('the contact form offers the six enquiry types by default', async ({ page }) => {
  expect((await editor.put('/api/v1/admin/content/contact', { data: { ...original, enquiryTypes: DEFAULTS.map((label) => ({ label })) } })).status()).toBe(200);
  await page.goto('/contact');
  expect(await options(page)).toEqual(DEFAULTS);
  await expect(page.locator('select[name="enquiryType"]')).toHaveValue('General Enquiry');
});

test('an editor adds, reorders and removes types in Admin › Contact Content', async ({ browser }) => {
  const page = await (await browser.newContext({ storageState: editorState })).newPage();
  await page.goto('/admin/content/contact');
  const field = page.getByText('Enquiry types', { exact: true }).last().locator('xpath=ancestor::*[.//button[contains(., "Add enquiry type")]][1]');
  await expect(field.getByText('Enquiry type 1: General Enquiry')).toBeVisible();
  await expect(field.getByText('Enquiry type 6: Other Enquiries')).toBeVisible();
  await field.getByRole('button', { name: 'Add enquiry type' }).click();
  await field.getByLabel('Name').last().fill('VIP Tables');
  await field.getByRole('button', { name: 'Move Enquiry type 7: VIP Tables up' }).click();
  await field.getByRole('button', { name: 'Remove Enquiry type 5: Media & Press' }).click();
  await page.getByRole('dialog').getByRole('button', { name: /remove|delete|confirm/i }).click();
  await page.getByRole('button', { name: 'Save Changes', exact: true }).click();
  const expected = ['General Enquiry', 'Artist Booking', 'Event & Private Booking', 'Partnership & Sponsorship', 'VIP Tables', 'Other Enquiries'];
  await expect.poll(async () => ((await (await editor.get('/api/v1/admin/content/contact')).json()).data.enquiryTypes as Array<{ label: string }>).map((row) => row.label)).toEqual(expected);
  await page.reload();
  await expect(field.getByText('Enquiry type 5: VIP Tables')).toBeVisible();
  await page.context().close();

  const visitor = await browser.newPage();
  await visitor.goto('/contact');
  expect(await options(visitor)).toEqual(expected);
  await visitor.close();
});

test('the chosen type is saved with the message', async ({ page }) => {
  await page.goto('/contact');
  await page.getByLabel('Name').fill('QA Enquiry');
  await page.getByLabel('Email').fill(stamp);
  await page.getByLabel('Enquiry type').selectOption('Artist Booking');
  await page.getByLabel('Message').fill('Testing the enquiry type list.');
  await page.getByRole('button', { name: 'Send message' }).click();
  await expect(page.getByText('your message has been received')).toBeVisible();
  expect(sql(`select enquiry_type from contact_messages where email = '${stamp}'`)).toBe('Artist Booking');
});
