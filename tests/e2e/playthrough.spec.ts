import { expect, test } from '@playwright/test';
import { CH1, CH2, Driver, MAIN_PATH } from './driver';

test.describe.configure({ mode: 'serial' });

test('partie complète jusqu’à une fin, sans erreur JS', async ({ page }, info) => {
  test.setTimeout(600_000);
  const d = new Driver(page, info.project.name === 'mobile');
  await d.open();
  await d.newGame();
  let p = await d.run(MAIN_PATH);
  expect(p.ending).toBe(false);
  const s = await d.state();
  expect(s.room).toBe('hall');
  expect(s.flags.exitValidated).toBe(true);
  d.choiceQueue = ['Ignorer'];
  await page.evaluate(() => void (window as any).__EFE__.use('gates'));
  p = await d.settle();
  expect(p.ending).toBe(true);
  await expect(page.locator('.ending-panel h2')).toContainText('liberté', { ignoreCase: true });
  const endings = await page.evaluate(() => (window as any).__EFE__.endings());
  expect(endings).toContain('freedom');
  // Certificat PNG téléchargeable
  const [download] = await Promise.all([page.waitForEvent('download'), page.locator('#end-certificate').click()]);
  expect(download.suggestedFilename()).toMatch(/\.png$/);
  // Rejouer conserve les succès
  const before = await page.evaluate(() => (window as any).__EFE__.achievements());
  expect(before.length).toBeGreaterThan(5);
  await page.locator('#end-restart').click();
  await page.waitForTimeout(300);
  await page.reload();
  await page.waitForSelector('html[data-ready]');
  const after = await page.evaluate(() => (window as any).__EFE__.achievements());
  expect(after).toEqual(expect.arrayContaining(before));
  expect(d.pageErrors).toEqual([]);
});

test('reprise après rechargement', async ({ page }, info) => {
  const d = new Driver(page, info.project.name === 'mobile');
  await d.open();
  await page.evaluate(() => localStorage.clear());
  await d.open();
  await d.newGame();
  await d.run([...CH1, ...CH2.slice(0, 4)]);
  const s1 = await d.state();
  await page.reload();
  await page.waitForSelector('html[data-ready]');
  await expect(page.locator('#menu-continue')).toBeEnabled();
  await page.locator('#menu-continue').click();
  await d.settle();
  const s2 = await d.state();
  expect(s2.room).toBe(s1.room);
  expect(s2.inventory).toEqual(s1.inventory);
  expect(s2.flags).toEqual(s1.flags);
  // La partie continue après la reprise
  await d.run(CH2.slice(4, 6));
  expect((await d.state()).inventory).toContain('form_blank');
  expect(d.pageErrors).toEqual([]);
});

test('mauvaise combinaison : pas de blocage', async ({ page }, info) => {
  const d = new Driver(page, info.project.name === 'mobile');
  await d.open();
  await d.newGame();
  await d.run([{ op: 'use', id: 'kit' }, { op: 'use', id: 'postit' }]);
  const inv = (await d.state()).inventory;
  await d.run([{ op: 'combine', a: 'badge_off', b: 'postit' }]);
  expect((await d.state()).inventory).toEqual(inv);
  await d.run([{ op: 'use', id: 'mug' }, { op: 'use', id: 'phone' }]);
  expect((await d.state()).flags.doorBureauOpen).toBe(true);
  expect(d.pageErrors).toEqual([]);
});

test('vrai clic/tap sur le canvas : Éric marche et ramasse le kit', async ({ page }, info) => {
  const touch = info.project.name === 'mobile';
  const d = new Driver(page, touch);
  await d.open();
  await d.newGame();
  const c = await page.evaluate(() => (window as any).__EFE__.hotspotCenter('kit'));
  const box = (await page.locator('#stage canvas').boundingBox())!;
  const x = box.x + (c.x / 1920) * box.width;
  const y = box.y + (c.y / 1080) * box.height;
  if (touch) {
    // Sur écran tactile, un tap ouvre le menu d'actions contextuel.
    await page.touchscreen.tap(x, y);
    await page.locator('#action-popup button.primary').first().tap();
  } else {
    await page.mouse.click(x, y);
  }
  await d.settle();
  expect((await d.state()).inventory).toContain('badge_off');
  expect(d.pageErrors).toEqual([]);
});
