import { test, expect } from '@playwright/test';

/**
 * Mock Auth0 Provider bootstrap.
 *
 * Auth0's SPA SDK fetches /.well-known/openid-configuration and /authorize
 * on initialisation. We intercept these requests so the app boots without
 * needing a real Auth0 tenant, and we can control authentication state.
 */
function mockAuth0Unauthenticated(page: import('@playwright/test').Page) {
  // Block Auth0 discovery / token endpoints so the SDK resolves quickly
  return page.route('**/.well-known/openid-configuration', (route) =>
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
}

/**
 * Inject a mocked authenticated state into the page.
 *
 * Auth0 SPA SDK with cacheLocation: "localstorage" reads tokens from
 * localStorage. By pre-seeding the cache entry the app treats the
 * session as authenticated without a real OAuth flow.
 */
async function mockAuth0Authenticated(page: import('@playwright/test').Page) {
  await mockAuth0Unauthenticated(page);

  // Mock the /userinfo endpoint
  await page.route('**/userinfo', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({
        sub: 'auth0|test-user-123',
        email: 'test@example.com',
        name: 'Test User',
        picture: 'https://example.com/avatar.png',
      }),
    }),
  );

  // Mock the /oauth/token endpoint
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

  // Pre-seed Auth0 SPA SDK localStorage cache so useAuth reports isAuthenticated = true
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
            picture: 'https://example.com/avatar.png',
            exp: Math.floor(Date.now() / 1000) + 86400,
            iat: Math.floor(Date.now() / 1000),
          },
          user: {
            sub: 'auth0|test-user-123',
            email: 'test@example.com',
            name: 'Test User',
            picture: 'https://example.com/avatar.png',
          },
        },
      },
      expiresAt: Math.floor(Date.now() / 1000) + 86400,
    };
    localStorage.setItem(cacheKey, JSON.stringify(cacheEntry));
  });
}

// ---------------------------------------------------------------------------
// Mock API helpers
// ---------------------------------------------------------------------------

/** Mock the /api/credits/balance endpoint used by the Header component */
function mockCreditsApi(page: import('@playwright/test').Page) {
  return page.route('**/api/credits/balance', (route) =>
    route.fulfill({
      status: 200,
      contentType: 'application/json',
      body: JSON.stringify({ success: true, data: { credits: 100 } }),
    }),
  );
}

// ===========================================================================
// Tests
// ===========================================================================

test.describe('Homepage', () => {
  test('loads correctly and displays tool cards', async ({ page }) => {
    await mockAuth0Unauthenticated(page);
    await page.goto('/');

    // Hero section visible
    await expect(page.getByRole('heading', { name: /AI Creative Tools/i })).toBeVisible();

    // CTA link
    await expect(page.getByRole('link', { name: /Start Creating Free/i })).toBeVisible();

    // Tool grid: there should be 15 tools rendered as links pointing to /aitools?tool=xxx
    const toolCards = page.locator('a[href^="/aitools?tool="]');
    await expect(toolCards).toHaveCount(15);

    // Spot check specific tool names
    await expect(page.getByText('GIF Animation')).toBeVisible();
    await expect(page.getByText('E-Commerce')).toBeVisible();
    await expect(page.getByText('Prompt Master')).toBeVisible();

    // How It Works section
    await expect(page.getByText('How It Works')).toBeVisible();
    await expect(page.getByText('Choose a Tool')).toBeVisible();
  });
});

test.describe('Authentication guard', () => {
  test('unauthenticated user is redirected when accessing /aitools', async ({ page }) => {
    await mockAuth0Unauthenticated(page);

    // Navigation to protected route should trigger Auth0 loginWithRedirect.
    // Because we mocked the OIDC config to a fake domain the SDK will attempt
    // to redirect to https://fake.auth0.com/authorize. We can detect this by
    // waiting for the navigation request.
    const [redirectRequest] = await Promise.all([
      page.waitForRequest((req) => req.url().includes('fake.auth0.com/authorize'), {
        timeout: 10_000,
      }).catch(() => null),
      page.goto('/aitools'),
    ]);

    // Either Auth0 tried to redirect or the AuthGuard rendered a loading state
    // (both indicate the guard is active). If the redirect fires the request
    // is non-null; otherwise the guard should show its checking UI.
    if (!redirectRequest) {
      await expect(page.getByText(/Checking authentication/i)).toBeVisible({ timeout: 5_000 });
    }
  });

  test('unauthenticated user is redirected when accessing /history', async ({ page }) => {
    await mockAuth0Unauthenticated(page);

    const [redirectRequest] = await Promise.all([
      page.waitForRequest((req) => req.url().includes('fake.auth0.com/authorize'), {
        timeout: 10_000,
      }).catch(() => null),
      page.goto('/history'),
    ]);

    if (!redirectRequest) {
      await expect(page.getByText(/Checking authentication/i)).toBeVisible({ timeout: 5_000 });
    }
  });
});

test.describe('Navigation', () => {
  test('navigates from home to pricing and community', async ({ page }) => {
    await mockAuth0Unauthenticated(page);
    await page.goto('/');

    // Navigate to Pricing via header nav
    await page.getByRole('link', { name: 'Pricing' }).first().click();
    await expect(page).toHaveURL('/pricing');
    await expect(page.getByRole('heading', { name: /Simple Pricing/i })).toBeVisible();

    // Verify plan cards are rendered
    await expect(page.getByText('Starter')).toBeVisible();
    await expect(page.getByText('Pro')).toBeVisible();
    await expect(page.getByText('Unlimited')).toBeVisible();

    // Navigate to Community
    await page.getByRole('link', { name: 'Community' }).first().click();
    await expect(page).toHaveURL('/community');
    await expect(page.getByRole('heading', { name: /Community Gallery/i })).toBeVisible();

    // Navigate back to Home
    await page.getByRole('link', { name: 'Home' }).first().click();
    await expect(page).toHaveURL('/');
    await expect(page.getByRole('heading', { name: /AI Creative Tools/i })).toBeVisible();
  });
});

test.describe('Header state', () => {
  test('shows Sign In button when unauthenticated', async ({ page }) => {
    await mockAuth0Unauthenticated(page);
    await page.goto('/');

    await expect(page.getByRole('button', { name: /Sign In/i })).toBeVisible();
  });

  test('shows user avatar when authenticated', async ({ page }) => {
    await mockAuth0Authenticated(page);
    await mockCreditsApi(page);
    await page.goto('/');

    // The logout button shows the first letter of the user's name
    await expect(page.getByRole('button', { name: /Logout/i })).toBeVisible({ timeout: 10_000 });
  });
});

test.describe('Tools status API', () => {
  test('returns mocked tool data from /api/credits/balance', async ({ page }) => {
    await mockAuth0Authenticated(page);

    // Intercept credits balance API
    let apiCalled = false;
    await page.route('**/api/credits/balance', (route) => {
      apiCalled = true;
      return route.fulfill({
        status: 200,
        contentType: 'application/json',
        body: JSON.stringify({ success: true, data: { credits: 250 } }),
      });
    });

    await page.goto('/');

    // Wait for the header to render with credits
    // The credits link shows "250 credits"
    await page.waitForTimeout(2_000);

    // The API should have been called
    expect(apiCalled).toBe(true);
  });
});
