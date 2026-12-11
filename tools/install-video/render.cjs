/**
 * Renders scene.html to an MP4, frame by frame (deterministic).
 * Usage: node render.cjs <baseUrl> <ffmpegPath> <outFile>
 *   baseUrl: server rooted at the Marks repo, e.g. http://localhost:8765
 * Requires playwright-core (resolved via NODE_PATH) and Google Chrome.
 */
const { chromium } = require('playwright-core');
const { execFileSync } = require('node:child_process');
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');

const [baseUrl, ffmpeg, outFile] = process.argv.slice(2);
const FPS = 30;
const DURATION = 19.2;

(async () => {
  const framesDir = fs.mkdtempSync(path.join(os.tmpdir(), 'marks-frames-'));
  const browser = await chromium.launch({ channel: 'chrome' });
  const page = await browser.newPage({ viewport: { width: 1080, height: 1920 }, deviceScaleFactor: 1 });
  const errors = [];
  page.on('pageerror', (e) => errors.push(String(e)));
  await page.goto(`${baseUrl}/tools/install-video/scene.html`, { waitUntil: 'networkidle' });
  await page.waitForFunction(() => window.sceneReady === true, null, { timeout: 15000 });
  if (errors.length) throw new Error(errors.join('\n'));

  const total = Math.round(DURATION * FPS);
  for (let i = 0; i < total; i++) {
    await page.evaluate((t) => window.seek(t), i / FPS);
    await page.screenshot({ path: path.join(framesDir, `${String(i).padStart(4, '0')}.jpg`), type: 'jpeg', quality: 92 });
    if (i % 60 === 0) process.stdout.write(`frame ${i}/${total}\n`);
  }
  await browser.close();

  execFileSync(ffmpeg, ['-y', '-loglevel', 'error', '-framerate', String(FPS), '-i', path.join(framesDir, '%04d.jpg'),
    '-vf', 'scale=in_range=pc:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'slow', '-crf', '18', '-pix_fmt', 'yuv420p', '-movflags', '+faststart', outFile]);
  fs.rmSync(framesDir, { recursive: true, force: true });
  console.log(`✓ ${outFile}`);
})().catch((e) => { console.error(e); process.exit(1); });
