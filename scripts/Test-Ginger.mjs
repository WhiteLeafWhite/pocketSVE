import assert from 'node:assert/strict';
import fs from 'node:fs';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const { chromium } = createRequire(path.join(root, '.tools/rea/package.json'))('playwright-core');
const output = path.join(root, 'analysis/ginger');
fs.mkdirSync(output, { recursive: true });
const browser = await chromium.launch({ channel: 'msedge', headless: true, args: ['--mute-audio'] });
try {
  const page = await browser.newPage({ viewport: { width: 412, height: 915 }, reducedMotion: 'no-preference' });
  page.setDefaultTimeout(6000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  page.on('console', message => { if (message.type() === 'error') errors.push(message.text()); });
  const click = name => page.getByRole('button', { name, exact: true }).click();
  const screenshot = name => page.screenshot({ path: path.join(output, name + '.png') });
  await page.goto(pathToFileURL(path.join(root, 'app/src/main/assets/index.html')).href);
  await click('菜单');
  await page.getByRole('button', { name: '主战者收藏' }).click();
  for (const query of ['洋荷', 'Ginger', 'BP18-SL12', 'BP18-T04', 'BP04-038', 'BP04-039']) {
    await page.getByRole('searchbox').fill(query);
    assert.equal(await page.locator('.leader-option').getAttribute('aria-label'), '选择言灵使·洋荷', query);
  }
  await page.locator('#modal-close').click();

  // Only the simulated Android NFC bridge may select the leader in this test.
  await page.evaluate(() => {
    let scanning = false;
    window.PocketNfc = {
      startScan() { scanning = true; },
      stopScan() { scanning = false; },
      getStatus: () => JSON.stringify({ available: true, enabled: true, scanning }),
    };
  });
  await click('读取卡牌');
  await page.locator('.pocket-selection-nfc').waitFor();
  await page.evaluate(() => {
    if (!JSON.parse(window.PocketNfc.getStatus()).scanning) throw new Error('NFC scan did not start');
    const text = new TextEncoder().encode('pocketsve:leader/bp18-sl12');
    window.dispatchEvent(new CustomEvent('pocket:nfc', { detail: {
      format: 'pocketsve-ndef', id: 'TEST', ndefMessage: [{ tnf: 1, type: [84], payload: [2, 101, 110, ...text] }],
    } }));
  });
  assert.equal(await page.locator('.pocket-selection-nfc').count(), 0);
  async function checkSelection() {
    const entry = await page.evaluate(() => {
      const id = JSON.parse(localStorage.getItem('pocketsve.match.v1')).players.you.leaderId;
      return window.POCKET_CATALOG.leaders.find(item => item.id === id);
    });
    assert.equal(entry.id, 'bp18-sl12');
    assert.equal(entry.classId, '3');
    const thumbnail = page.locator('.ps-own .ps-custom-thumbnail');
    await thumbnail.evaluate(img => img.decode());
    assert.ok(await thumbnail.isVisible());
    assert.equal(await thumbnail.getAttribute('alt'), '言灵使·洋荷');
    assert.equal(await thumbnail.getAttribute('src'), entry.thumbnail);
  }
  await checkSelection();
  await page.reload();
  await checkSelection();
  await page.evaluate(() => document.fonts.ready);
  await screenshot('selection');
  assert.equal(await page.locator('.ps-own > img.ps-custom-thumbnail').count(), 1);
  await page.locator('.ps-own .ps-custom-thumbnail').click();
  assert.ok(await page.locator('#modal').isHidden());

  const counter = page.locator('#turn-count');
  for (const [button, turn] of [['开始', 0], ['回合开始', 1], ['回合结束', 1]]) {
    await click(button);
    if (button === '回合开始') {
      const firstPulse = await page.evaluate(() => document.getAnimations()
        .filter(a => a.animationName?.startsWith('pp-')).map(a => a.animationName).sort());
      assert.deepEqual(firstPulse, ['pp-digits', 'pp-digits', 'pp-glow', 'pp-ring']);
    }
    assert.ok(await page.locator('#emote-button').isHidden());
    assert.ok(await page.locator('#battle-message').isHidden());
    assert.ok(await counter.isVisible());
    assert.equal(await counter.innerText(), '第' + turn + '回合', button);
  }
  await page.waitForFunction(() => !document.getAnimations().some(a => a.animationName?.startsWith('pp-')));
  await click('回合开始');
  const effects = await page.evaluate(() => {
    const animations = document.getAnimations().filter(a => a.animationName?.startsWith('pp-'));
    for (const a of animations) {
      a.pause();
      a.currentTime = 100;
    }
    return animations.map(a => [a.animationName, a.effect.getTiming().duration, a.effect.getTiming().iterations]);
  });
  assert.deepEqual(effects.map(([name]) => name).sort(), ['pp-digits', 'pp-digits', 'pp-glow', 'pp-glow', 'pp-ring']);
  assert.ok(effects.every(([, duration, iterations]) => duration === 500 && iterations === 1));
  assert.equal(await page.locator('.pp-peak').textContent(), '2');
  assert.equal(await counter.innerText(), '第2回合');
  await screenshot('pp-flash');
  await page.evaluate(async () => {
    const animations = document.getAnimations().filter(a => a.animationName?.startsWith('pp-'));
    for (const a of animations) a.play();
    await Promise.all(animations.map(a => a.finished));
  });
  await screenshot('pp-rest');
  for (const [width, height] of [[360, 800], [412, 915], [540, 960]]) {
    await page.setViewportSize({ width, height });
    await page.evaluate(() => new Promise(resolve => requestAnimationFrame(() => requestAnimationFrame(resolve))));
    const placement = await page.locator('#battle-background').evaluate(bg => {
      const [w, h] = bg.style.backgroundSize.split(' ').map(parseFloat);
      const [left, top] = bg.style.backgroundPosition.split(' ').map(parseFloat);
      const rect = bg.getBoundingClientRect();
      return { src: bg.style.backgroundImage, w, left, eyes: rect.y + (top + h * .222) * rect.width / 750,
        panelEnd: document.querySelector('.life-panel.you').getBoundingClientRect().bottom };
    });
    assert.ok(placement.src.includes('custom/ginger/leader.png') && placement.eyes > placement.panelEnd);
    assert.equal(placement.left, 0);
    assert.equal(placement.w, 750);
    await screenshot('battle-' + width);
  }
  await click('打开对战菜单');
  await page.getByRole('button', { name: '对战记录' }).click();
  assert.ok(await page.getByText('开始我方第 1 回合', { exact: true }).isVisible());
  assert.ok(await page.getByText('开始我方第 2 回合', { exact: true }).isVisible());
  await page.locator('#modal-close').click();
  await page.locator('#reset-button').click();
  assert.equal(await counter.innerText(), '第0回合');
  assert.deepEqual(errors, []);
  console.log('Ginger aliases, simulated NDEF selection, reload, turn counter, repeated 500 ms PP flashes and three screen sizes passed.');
} finally { await browser.close(); }
