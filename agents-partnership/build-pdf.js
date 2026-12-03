// מייצא את המסמך ל-PDF (עמוד 1 ו-3 לאורך, עמוד 2 לרוחב)
// שימוש:  node agents-partnership/build-pdf.js [output.pdf]
const path = require('path');
const { chromium } = require('playwright');

(async () => {
  const out = process.argv[2] || path.join(__dirname, 'shirel-prager-agents-partnership.pdf');
  const browser = await chromium.launch();
  const page = await browser.newPage();
  await page.goto('file://' + path.join(__dirname, 'index.html'), { waitUntil: 'networkidle' });
  await page.evaluate(() => document.fonts.ready);
  await page.pdf({ path: out, printBackground: true, preferCSSPageSize: true });
  await browser.close();
  console.log('PDF saved:', out);
})();
