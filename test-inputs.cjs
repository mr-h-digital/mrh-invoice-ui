const { chromium } = require('@playwright/test');
(async () => {
  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext();
  await context.addInitScript(() => {
    localStorage.setItem('mrh_auth', JSON.stringify({ email: 'admin@mrhdigital.co.za', role: 'admin' }));
  });
  const page = await context.newPage();
  await page.goto('http://localhost:5173/#/invoices/new');
  await page.waitForTimeout(4500);

  // QTY: clear then type multi-digit
  const qtyInput = await page.$('input[name="lineItems.0.quantity"]');
  await qtyInput.fill('');
  await qtyInput.type('25');
  console.log('QTY 25:', await qtyInput.inputValue());

  await qtyInput.fill('');
  await qtyInput.type('150');
  console.log('QTY 150:', await qtyInput.inputValue());

  // Unit price: clear then type
  const priceInput = await page.$('input[name="lineItems.0.unitPrice"]');
  await priceInput.fill('');
  await priceInput.type('1500');
  console.log('Price 1500:', await priceInput.inputValue());

  await priceInput.fill('');
  await priceInput.type('99');
  console.log('Price 99:', await priceInput.inputValue());

  await browser.close();
})();
