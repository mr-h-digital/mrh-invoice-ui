import { expect, test } from '@playwright/test';

const request = (index: number) => ({
  id: `req-${index}`,
  requestNumber: `REQ-2026-${String(index).padStart(3, '0')}`,
  title: `Website update ${index}`,
  description: `Request details ${index}`,
  status: 'SUBMITTED',
  serviceType: 'WEBSITE_DEVELOPMENT',
  clientName: 'Example Client',
  hasQuote: false,
  estimatedBudget: 1200,
  createdAt: `2026-12-${String(Math.max(1, 23 - index)).padStart(2, '0')}T08:00:00.000Z`,
  updatedAt: '2026-12-23T08:00:00.000Z',
  viewCount: 0,
  attachments: [],
});

test.beforeEach(async ({ page }) => {
  await page.route('**/api/service-requests**', async (route) => {
    const url = new URL(route.request().url());
    const path = url.pathname;
    let data: unknown;

    if (path.endsWith('/search')) {
      data = {
        content: [request(21)],
        totalElements: 1,
        totalPages: 1,
        currentPage: Number(url.searchParams.get('page') ?? '0'),
        pageSize: 20,
      };
    } else if (path === '/api/service-requests') {
      const pageIndex = Number(url.searchParams.get('page') ?? '0');
      data = {
        content: pageIndex === 0
          ? Array.from({ length: 20 }, (_, index) => request(index + 1))
          : [request(21)],
        totalElements: 21,
        totalPages: 2,
        currentPage: pageIndex,
        pageSize: 20,
      };
    } else {
      const id = path.split('/').at(-1) ?? 'req-1';
      data = { ...request(Number(id.replace('req-', '')) || 1), id, title: 'Request details' };
    }

    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data, message: null, timestamp: new Date().toISOString() }),
    });
  });
  await page.route('**/api/clients', async (route) => {
    const data = [{
      id: 'client-e2e',
      companyName: 'Example Client Ltd',
      contactName: 'A. Client',
      email: 'client@example.test',
      phone: '+27 21 555 0100',
      address: 'Cape Town',
      createdAt: '2026-12-01T08:00:00.000Z',
      updatedAt: '2026-12-01T08:00:00.000Z',
    }];
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data, message: null, timestamp: new Date().toISOString() }),
    });
  });
  await page.route('**/api/invoices**', async (route) => {
    const data = {
      content: [{
        id: 'invoice-e2e',
        invoiceNumber: 'INV-2026-001',
        status: 'SENT',
        issueDate: '2026-12-01',
        dueDate: '2026-12-31',
        clientId: 'client-e2e',
        clientSnapshot: { companyName: 'Example Client Ltd', contactName: 'A. Client', email: 'client@example.test', phone: '', address: 'Cape Town' },
        lineItems: [],
        subtotal: 100,
        discountAmount: 0,
        vatEnabled: false,
        vatRate: 0.15,
        vatAmount: 0,
        total: 100,
        notes: '',
        paymentDetails: {},
        createdAt: '2026-12-01T08:00:00.000Z',
        updatedAt: '2026-12-01T08:00:00.000Z',
      }],
      totalElements: 1,
      totalPages: 1,
      currentPage: 0,
      pageSize: 200,
    };
    await route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data, message: null, timestamp: new Date().toISOString() }),
    });
  });

  await page.goto('/');
  await page.evaluate(() => {
    localStorage.setItem('mrh_auth', JSON.stringify({
      email: 'admin@example.test',
      role: 'ADMIN',
      clientId: null,
      token: 'e2e-test-token',
    }));
  });
  await page.reload();
});

test('supports keyboard navigation from a request card to its detail page', async ({ page }) => {
  await page.goto('/#/admin/requests');

  const search = page.getByRole('textbox', { name: 'Search service requests' });
  await expect(search).toBeVisible();
  await expect(page.getByRole('button', { name: 'All', exact: true })).toHaveAttribute('aria-pressed', 'true');

  const firstRequest = page.getByRole('button', { name: /Open request REQ-2026-001/ });
  await expect(firstRequest).toBeVisible();
  await firstRequest.focus();
  await page.keyboard.press('Enter');

  await expect(page).toHaveURL(/#\/admin\/requests\/req-1$/);
  await expect(page.getByRole('heading', { name: 'Request details', exact: true })).toBeVisible();
});

test('paginates the server-backed request list', async ({ page }) => {
  await page.goto('/#/admin/requests');
  await expect(page.getByRole('button', { name: /Open request REQ-2026-001/ })).toBeVisible();
  await expect(page.getByText('Showing 1–20 of 21')).toBeVisible();

  await page.getByRole('button', { name: 'Next' }).click();

  await expect(page.getByRole('button', { name: /Open request REQ-2026-021/ })).toBeVisible();
  await expect(page.getByText('Showing 21–21 of 21')).toBeVisible();
  await expect(page.getByRole('button', { name: 'Next' })).toBeDisabled();
});

test('searches beyond the currently loaded page and announces the result count', async ({ page }) => {
  await page.goto('/#/admin/requests');
  await page.getByRole('textbox', { name: 'Search service requests' }).fill('needle');

  await expect(page.getByRole('button', { name: /Open request REQ-2026-021/ })).toBeVisible();
  await expect(page.getByText('Showing 1–1 of 1')).toBeVisible();
});

test('exposes client-card actions by name and opens edit with the keyboard', async ({ page }) => {
  await page.goto('/#/clients');
  const editButton = page.getByRole('button', { name: /^Edit .+/ }).first();
  await expect(editButton).toBeVisible();
  await editButton.focus();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'Edit Client' })).toBeVisible();
});

test('closes invoice actions with Escape and restores focus', async ({ page }) => {
  await page.goto('/#/invoices');
  const actions = page.getByRole('button', { name: 'Actions for invoice INV-2026-001' });
  await expect(actions).toBeVisible();
  await actions.click();
  await expect(page.getByRole('group', { name: 'Actions for invoice INV-2026-001' })).toBeVisible();
  await page.keyboard.press('Escape');
  await expect(page.getByRole('group', { name: 'Actions for invoice INV-2026-001' })).toHaveCount(0);
  await expect(actions).toBeFocused();
});
