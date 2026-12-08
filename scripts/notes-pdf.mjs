import { chromium } from '@playwright/test';

const browser = await chromium.launch({
  executablePath: process.env.CHROMIUM_PATH || '/usr/bin/chromium',
  headless: true,
  args: ['--no-sandbox'],
});
try {
  const page = await browser.newPage();
  const url = process.env.PDF_NOTES_URL || 'http://localhost:3000/notes/';
  const response = await page.goto(url, { waitUntil: 'networkidle' });
  if (!response?.ok() || !await page.locator('.notes-article').count()) {
    throw new Error(`The study notes are unavailable at ${url}`);
  }
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({
    path: 'public/Sparse_Matrix_and_its_Representations_Using_Arrays.pdf',
    format: 'A4',
    printBackground: true,
    displayHeaderFooter: true,
    headerTemplate: '<span></span>',
    footerTemplate: '<div style="margin:0 16mm;width:100%;font:9px sans-serif;color:#514b60;display:flex;justify-content:space-between"><span>BEYOND ZERO · STUDY NOTES</span><span><span class="pageNumber"></span> / <span class="totalPages"></span></span></div>',
    margin: { top: '15mm', bottom: '16mm', left: '16mm', right: '16mm' },
    tagged: true,
  });
} finally {
  await browser.close();
}
