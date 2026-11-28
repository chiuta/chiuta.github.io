import fs from 'node:fs'; import path from 'node:path';
export default {
  async run(page, { sleep, mark, root }) {
    const f = path.join(root, 'scenarios', 'erata-page.html');
    await page.goto('file://' + f); await sleep(3800); mark();                       // 1 — pagina goală
    await page.click('#t'); await page.keyboard.type('Their going to the meeting tomorow, and me and him has prepared the the slides. ', { delay: 55 });
    await sleep(2500); mark();                                                      // 2 — subliniere
    const box = await page.locator('#t').boundingBox();
    await page.mouse.click(box.x + box.width - 16, box.y + box.height - 14); await sleep(4200); mark(); // 3 — meniul
    await page.screenshot({path:'/tmp/work/rec/dbg.png'}); await page.mouse.click(833, 152); await sleep(2200); mark();          // 4 — corectare
    await page.keyboard.press('Escape'); await page.click('#r'); await page.keyboard.type('Am mers la scoala si am cumparat paine. ', { delay: 55 });
    await sleep(2200);
    const rb = await page.locator('#r').boundingBox();
    await page.mouse.click(rb.x + rb.width - 16, rb.y + rb.height - 14); await sleep(1800);
    await page.mouse.click(1000, 180); await sleep(500); await page.keyboard.type('Rom'); await page.keyboard.press('Enter'); await sleep(1200);
    await sleep(1200); await page.mouse.click(833, 213); await sleep(3200); mark();   // 5 — limba română, diacritice restaurate
    await sleep(1500);
  },
};
