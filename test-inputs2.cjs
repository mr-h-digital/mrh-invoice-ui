const { chromium } = require('@playwright/test');

(async () => {
  const browser = await chromium.launch({ headless: false, slowMo: 0 }); // headless:false to see
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  await context.addInitScript(() => {
    localStorage.setItem('mrh_auth', JSON.stringify({ email: 'admin@mrhdigital.co.za', role: 'admin' }));
  });

  const page = await context.newPage();
  await page.goto('http://localhost:5173/#/invoices/new');
  await page.waitForTimeout(4500);

  // Count duplicate registrations
  const allInputNames = await page.$$eval('input', els => els.map(e => ({ name: e.name, visible: e.offsetParent !== null })));
  console.log('All inputs with visibility:', JSON.stringify(allInputNames, null, 2));

  // Check specifically for covering elements
  const lineItem = await page.$('input[name="lineItems.0.name"]:visible');
  if (lineItem) {
    const box = await lineItem.boundingBox();
    const cx = box.x + box.width/2;
    const cy = box.y + box.height/2;

    // Get ALL elements at this point using elementsFromPoint
    const stack = await page.evaluate(({x, y}) => {
      return document.elementsFromPoint(x, y).map(el => ({
        tag: el.tagName,
        id: el.id,
        name: el.getAttribute('name'),
        class: el.className?.substring(0, 80),
        zIndex: window.getComputedStyle(el).zIndex,
        pointerEvents: window.getComputedStyle(el).pointerEvents,
        position: window.getComputedStyle(el).position,
      }));
    }, { x: cx, y: cy });
    
    console.log('\nFull element stack at line item input:');
    stack.forEach((e, i) => console.log(`  [${i}]`, JSON.stringify(e)));
  }

  await browser.close();
})();
