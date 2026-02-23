import { test, expect } from '@playwright/test';

// ---------------------------------------------------------------------------
// Auth & API mocking helpers
// ---------------------------------------------------------------------------

/**
 * Bootstrap Auth0 SDK with a fake authenticated session.
 * Mirrors the approach in auth-flow.spec.ts.
 */
async function setupAuthenticatedSession(page: import('@playwright/test').Page) {
  // OIDC discovery
  await page.route('**/.well-known/openid-configuration', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        issuer: 'https://fake.auth0.com/',
        authorization_endpoint: 'https://fake.auth0.com/authorize',
        token_endpoint: 'https://fake.auth0.com/oauth/token',
        userinfo_endpoint: 'https://fake.auth0.com/userinfo',
        jwks_uri: 'https://fake.auth0.com/.well-known/jwks.json',
      }),
    }),
  );

  await page.route('**/userinfo', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        sub: 'auth0|test-user-123',
        email: 'test@example.com',
        name: 'Test User',
      }),
    }),
  );

  await page.route('**/oauth/token', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        access_token: 'fake-access-token',
        id_token: 'fake-id-token',
        token_type: 'Bearer',
        expires_in: 86400,
      }),
    }),
  );

  // Pre-seed Auth0 cache
  await page.addInitScript(() => {
    const cacheKey = '@@auth0spajs@@::::::openid profile email';
    const cacheEntry = {
      body: {
        access_token: 'fake-access-token',
        id_token: 'fake-id-token',
        token_type: 'Bearer',
        expires_in: 86400,
        decodedToken: {
          claims: {
            sub: 'auth0|test-user-123',
            email: 'test@example.com',
            name: 'Test User',
            exp: Math.floor(Date.now() / 1000) + 86400,
            iat: Math.floor(Date.now() / 1000),
          },
          user: {
            sub: 'auth0|test-user-123',
            email: 'test@example.com',
            name: 'Test User',
          },
        },
      },
      expiresAt: Math.floor(Date.now() / 1000) + 86400,
    };
    localStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
  });
}

/** Mock credits balance so CreditGuard and header render correctly */
function mockCreditsBalance(page: import('@playwright/test').Page, credits = 500) {
  return page.route('**/api/credits/balance', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: { credits } }),
    }),
  );
}

// ===========================================================================
// Tests: AITools page loading
// ===========================================================================

test.describe('AITools page', () => {
  test.beforeEach(async ({ page }) => {
    await setupAuthenticatedSession(page);
    await mockCreditsBalance(page);
  });

  test('loads and shows sidebar with tool selection', async ({ page }) => {
    await page.goto('/aitools');

    // Sidebar should list all 15 tools
    const sidebarLinks = page.locator('aside nav a');
    await expect(sidebarLinks).toHaveCount(15);

    // Spot-check a few tool names in the sidebar
    await expect(page.locator('aside').getByText('GIF Animation')).toBeVisible();
    await expect(page.locator('aside').getByText('E-Commerce')).toBeVisible();
    await expect(page.locator('aside').getByText('AI PBR Material')).toBeVisible();
  });

  test('default tool loads when no ?tool param is given', async ({ page }) => {
    await page.goto('/aitools');

    // Default is the first tool: gif -> "GIF Animation"
    // The header area above the tool shows the tool name
    await expect(page.locator('h1').filter({ hasText: 'GIF Animation' })).toBeVisible({
      timeout: 10_000,
    });
  });
});

// ===========================================================================
// Tests: URL param driven tool loading
// ===========================================================================

test.describe('Tool loading via URL param', () => {
  test.beforeEach(async ({ page }) => {
    await setupAuthenticatedSession(page);
    await mockCreditsBalance(page);
  });

  test('?tool=gif loads the GIF Animation tool', async ({ page }) => {
    await page.goto('/aitools?tool=gif');

    // Tool header visible
    await expect(page.locator('h1').filter({ hasText: 'GIF Animation' })).toBeVisible({
      timeout: 10_000,
    });

    // ToolShell should show description text
    await expect(page.getByText('Generate sprite sheet animations from text prompts')).toBeVisible();

    // Input fields specific to GIF tool
    await expect(page.getByText('Text Prompt')).toBeVisible();
    await expect(page.getByText('Animation Description')).toBeVisible();
    await expect(page.getByText('Frame Count')).toBeVisible();
    await expect(page.getByText('Frame Duration')).toBeVisible();
  });

  test('?tool=ecommerce loads the E-Commerce tool', async ({ page }) => {
    await page.goto('/aitools?tool=ecommerce');

    await expect(page.locator('h1').filter({ hasText: 'E-Commerce' })).toBeVisible({
      timeout: 10_000,
    });
  });

  test('invalid tool param shows "Tool not found"', async ({ page }) => {
    await page.goto('/aitools?tool=nonexistent');

    await expect(page.getByText('Tool not found')).toBeVisible({ timeout: 10_000 });
  });
});

// ===========================================================================
// Tests: Image upload interaction
// ===========================================================================

test.describe('Image upload', () => {
  test.beforeEach(async ({ page }) => {
    await setupAuthenticatedSession(page);
    await mockCreditsBalance(page);
  });

  test('image uploader opens file chooser on click', async ({ page }) => {
    await page.goto('/aitools?tool=gif');

    // Wait for the tool to render
    await expect(page.getByText('Reference Image (optional)')).toBeVisible({ timeout: 10_000 });

    // The upload zone has role="button" with aria-label="Upload images"
    const uploadZone = page.getByRole('button', { name: 'Upload images' });
    await expect(uploadZone).toBeVisible();

    // Set up a file chooser listener before clicking
    const fileChooserPromise = page.waitForEvent('filechooser');
    await uploadZone.click();
    const fileChooser = await fileChooserPromise;

    // Verify the file chooser accepts images
    expect(fileChooser.isMultiple()).toBe(true);
  });
});

// ===========================================================================
// Tests: Generate button triggers API call
// ===========================================================================

test.describe('Generate flow', () => {
  test.beforeEach(async ({ page }) => {
    await setupAuthenticatedSession(page);
    await mockCreditsBalance(page);
  });

  test('clicking Generate GIF triggers POST to /api/aitools/gif/generate', async ({ page }) => {
    // Track whether the generate API was called
    let generateRequestBody: Record<string, unknown> | null = null;

    await page.route('**/api/aitools/gif/generate', (route) => {
      const request = route.request();
      try {
        generateRequestBody = JSON.parse(request.postData() ?? '{}');
      } catch {
        generateRequestBody = {};
      }

      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { taskId: 'mock-task-123' },
        }),
      });
    });

    // Mock the task polling endpoint so the app doesn't hang
    await page.route('**/api/aitools/tasks/mock-task-123', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: {
            status: 'completed',
            result: { url: 'https://example.com/generated.gif' },
          },
        }),
      }),
    );

    await page.goto('/aitools?tool=gif');

    // Wait for tool to render
    await expect(page.getByText('Text Prompt')).toBeVisible({ timeout: 10_000 });

    // Fill in the required prompt field
    const promptTextarea = page.locator('textarea').first();
    await promptTextarea.fill('A cute cartoon cat walking');

    // Click the generate button
    const generateButton = page.getByRole('button', { name: /Generate GIF/i });
    await expect(generateButton).toBeVisible();
    await generateButton.click();

    // Wait for the API call to complete
    await page.waitForTimeout(2_000);

    // Verify the generate API was called with the correct payload
    expect(generateRequestBody).not.toBeNull();
    expect(generateRequestBody).toMatchObject({
      userInput: 'A cute cartoon cat walking',
      settings: expect.objectContaining({
        prompt: 'A cute cartoon cat walking',
      }),
    });
  });

  test('generate button shows submitting state', async ({ page }) => {
    // Delay the API response to observe the submitting state
    await page.route('**/api/aitools/gif/generate', async (route) => {
      await new Promise((resolve) => setTimeout(resolve, 1_500));
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { taskId: 'mock-task-456' },
        }),
      });
    });

    await page.route('**/api/aitools/tasks/mock-task-456', (route) =>
      route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({
          success: true,
          data: { status: 'processing' },
        }),
      }),
    );

    await page.goto('/aitools?tool=gif');
    await expect(page.getByText('Text Prompt')).toBeVisible({ timeout: 10_000 });

    // Fill in prompt
    await page.locator('textarea').first().fill('A bouncing ball');

    // Click generate
    await page.getByRole('button', { name: /Generate GIF/i }).click();

    // The button should show a submitting/processing state
    await expect(page.getByRole('button', { name: /Submitting/i })).toBeVisible({ timeout: 3_000 });
  });

  test('API error is displayed in the ToolShell error banner', async ({ page }) => {
    await page.route('**/api/aitools/gif/generate', (route) =>
      route.fulfill({
        status: 500,
        contentType: 'application/json',
        body: JSON.stringify({ error: 'Internal server error' }),
      }),
    );

    await page.goto('/aitools?tool=gif');
    await expect(page.getByText('Text Prompt')).toBeVisible({ timeout: 10_000 });

    // Fill in prompt and submit
    await page.locator('textarea').first().fill('Test prompt for error');
    await page.getByRole('button', { name: /Generate GIF/i }).click();

    // Error message should appear in the ToolShell error banner
    await expect(page.getByText(/Internal server error|Generation failed/i)).toBeVisible({
      timeout: 5_000,
    });
  });
});

// ===========================================================================
// Tests: Sidebar navigation between tools
// ===========================================================================

test.describe('Sidebar tool switching', () => {
  test.beforeEach(async ({ page }) => {
    await setupAuthenticatedSession(page);
    await mockCreditsBalance(page);
  });

  test('clicking a different tool in the sidebar loads that tool', async ({ page }) => {
    await page.goto('/aitools?tool=gif');

    // Wait for initial tool
    await expect(page.locator('h1').filter({ hasText: 'GIF Animation' })).toBeVisible({
      timeout: 10_000,
    });

    // Click on E-Commerce in the sidebar
    await page.locator('aside').getByText('E-Commerce').click();

    // URL should update
    await expect(page).toHaveURL(/tool=ecommerce/);

    // Header should reflect the new tool
    await expect(page.locator('h1').filter({ hasText: 'E-Commerce' })).toBeVisible({
      timeout: 10_000,
    });
  });
});
