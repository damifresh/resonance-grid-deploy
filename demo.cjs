/* Playwright demo‑automation for Resonance Grid */
const { chromium } = require('playwright');
const path = require('path');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({ recordVideo: { dir: path.resolve(__dirname, 'videos') } });
  const page = await context.newPage();
  await page.goto('http://127.0.0.1:8088');
  await page.waitForSelector('button');
  const cells = await page.$$('button');
  for (let i = 0; i < Math.min(3, cells.length); i++) {
    await cells[i].click();
    await page.waitForTimeout(300);
  }
  const solveBtn = await page.$('text=Solve');
  if (solveBtn) { await solveBtn.click(); await page.waitForTimeout(1500); }
  await browser.close();
  const fs = require('fs');
  const os = require('os');
  const videosDir = path.resolve(__dirname, 'videos');
  const files = fs.readdirSync(videosDir).filter(f => f.endsWith('.webm')).map(f => ({ name: f, time: fs.statSync(path.join(videosDir, f)).mtimeMs })).sort((a,b)=>b.time-a.time);
  if (files.length===0) { console.error('No video found'); process.exit(1); }
  const src = path.join(videosDir, files[0].name);
  const dest = path.join(os.homedir(), 'Desktop', 'ResonanceGridDemo.webm');
  fs.copyFileSync(src, dest);
  console.log('Demo video saved to:', dest);
})();
