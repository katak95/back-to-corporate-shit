import { expect, test } from '@playwright/test';
import { Driver } from './driver';

// Téléphone tenu en portrait : le jeu doit rester jouable (rien d'essentiel hors écran).
test.use({ viewport: { width: 412, height: 839 } });

test('portrait : menu visible, partie lançable et jouable', async ({ page }, info) => {
  const touch = info.project.name === 'mobile';
  const d = new Driver(page, touch);
  await d.open();
  const vp = page.viewportSize()!;
  const inScreen = async (sel: string) => {
    const b = (await page.locator(sel).boundingBox())!;
    expect(b, sel).not.toBeNull();
    expect(b.y + b.height, `${sel} dans l'écran`).toBeLessThanOrEqual(vp.height);
    expect(b.x + b.width, `${sel} dans l'écran`).toBeLessThanOrEqual(vp.width + 1);
  };
  for (const id of ['#menu-new', '#menu-settings', '#menu-credits', '#menu-quit']) await inScreen(id);
  await d.newGame();
  await inScreen('#inventory');
  await inScreen('#btn-menu');
  await d.run([{ op: 'use', id: 'kit' }, { op: 'use', id: 'postit' }]);
  expect((await d.state()).inventory).toEqual(expect.arrayContaining(['badge_off', 'postit']));
  await inScreen('#inventory .slot[data-item="postit"]');
  expect(d.pageErrors).toEqual([]);
});
