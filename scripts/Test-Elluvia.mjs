import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(root, '.tools/rea/package.json'))('playwright-core');
const output = path.join(root, 'analysis/elluvia');
fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] });
try {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 } });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const click = name => page.getByRole('button', { name, exact: true }).click();
  const screenshot = name => page.screenshot({ path: path.join(output, name + '.png') });
  await page.goto(pathToFileURL(path.join(root, 'app/src/main/assets/index.html')).href);
  await click('菜单');
  await page.getByRole('button', { name: '主战者收藏' }).click();
  for (const query of ['BP21-U06', '耶伦毕菈', 'Elluvia', '耶伦毕拉']) {
    await page.getByRole('searchbox').fill(query);
    assert.equal(await page.locator('.leader-option').count(), 1);
  }
  await page.locator('.leader-option img').evaluate(img => img.decode());
  await screenshot('catalog');
  await click('选择华丽淑女·耶伦毕拉');
  await page.reload();
  const thumb = page.locator('.ps-custom-thumbnail');
  await thumb.evaluate(img => img.decode());
  assert.equal(await thumb.getAttribute('src'), 'custom/elluvia/ur.png');
  const entry = await page.evaluate(() => {
    const id = JSON.parse(localStorage.getItem('pocketsve.match.v1')).players.you.leaderId;
    const leader = window.POCKET_CATALOG.leaders.find(item => item.id === id);
    const { scan, emotes } = window.POCKET_AUDIO.leaders[id];
    return { id, classId: leader.classId, scan, emotes };
  });
  assert.deepEqual(entry, { id: 'bp21-u06', classId: '6', scan: '', emotes: {} });
  await screenshot('selection');

  for (const [button, clip, caption] of [
    ['开始', 'vo_128741020_1.mp3', '华丽，优美，尽显淑女仪态。'],
    ['回合开始', 'elluvia-ai-start.wav', '轮到我了。'],
    ['回合结束', 'elluvia-ai-end.wav', '接下来，轮到您了。'],
  ]) {
    await click(button);
    await page.waitForFunction(path => {
      const { voice } = window.PocketAudio.getState();
      return voice.path === path && !voice.paused && !voice.error && voice.currentTime > .05 && voice.duration > 0;
    }, 'audio/' + clip);
    const voice = await page.evaluate(() => window.PocketAudio.getState().voice);
    console.log(button, voice.path, voice.duration);
    assert.ok(await page.locator('#emote-button').isHidden());
    assert.ok(await page.locator('#battle-message').isVisible());
    assert.equal(await page.locator('#battle-message').innerText(), caption);
  }
  assert.ok(await page.locator('#leader-art').isHidden());
  for (const [width, height] of [[412, 915], [360, 800], [540, 960]]) {
    await page.setViewportSize({ width, height });
    await page.waitForTimeout(120);
    const face = await page.evaluate(() => {
      const bg = document.getElementById('battle-background');
      const [w, h] = bg.style.backgroundSize.split(' ').map(parseFloat);
      const [left, top] = bg.style.backgroundPosition.split(' ').map(parseFloat);
      const box = bg.getBoundingClientRect();
      const scale = box.width / 750;
      const x = box.x + (left + w * .58) * scale;
      const y = box.y + (top + h * .248) * scale;
      const above = document.querySelector('.life-panel.you').getBoundingClientRect();
      const pp = document.querySelector('.pp-number-panel').getBoundingClientRect();
      return { src: bg.style.backgroundImage, clear: y - h * .12 * scale > above.bottom && x - w * .08 * scale > pp.right };
    });
    assert.ok(face.src.includes('custom/elluvia/ur.png') && face.clear, JSON.stringify(face));
    await screenshot('battle-' + width);
  }
  await page.reload();
  await click('重置');
  await click('开始');
  assert.ok(await page.locator('#emote-button').isVisible(), 'switching leaders restores emotes');
  assert.deepEqual(errors, []);
  console.log('Elluvia selection, restored UR art, three voice events and three screen sizes passed.');
} finally { await browser.close(); }
