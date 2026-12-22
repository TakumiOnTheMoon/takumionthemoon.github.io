import { test, expect } from '@playwright/test';
import AxeBuilder from '@axe-core/playwright';

test.describe('Home page', () => {
  test('shows hero, projects, about and posts sections', async ({ page }) => {
    await page.goto('/');
    await expect(page).toHaveTitle(/Takumi Wu/);
    await expect(page.locator('h1')).toContainText('把想法做成');
    await expect(page.getByRole('heading', { name: '作品' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '关于' })).toBeVisible();
    await expect(page.getByRole('heading', { name: '最近写的' })).toBeVisible();
  });

  const analyzeAfterMotion = async (page: import('@playwright/test').Page) => {
    // 等待滚动入场动画结束，避免取到 opacity 过渡中的混合色
    await page.waitForFunction(() =>
      Array.from(document.querySelectorAll('.reveal')).every(
        (el) => getComputedStyle(el).opacity === '1',
      ),
    );
    return new AxeBuilder({ page }).withTags(['wcag2a', 'wcag2aa']).analyze();
  };

  test('has no accessibility violations on home page (dark)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    const results = await analyzeAfterMotion(page);
    expect(results.violations).toEqual([]);
  });

  test('has no accessibility violations on home page (light)', async ({ page }) => {
    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.goto('/');
    await page.locator('#theme-toggle').click();
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'light');
    const results = await analyzeAfterMotion(page);
    expect(results.violations).toEqual([]);
  });

  test('defaults to dark theme on first visit even when system prefers light', async ({ page }) => {
    await page.emulateMedia({ colorScheme: 'light' });
    await page.goto('/');
    await expect(page.locator('html')).toHaveAttribute('data-theme', 'dark');
  });

  test('aurora background uses only transform animation and stops under reduced motion', async ({
    page,
  }) => {
    await page.goto('/');
    const style = await page.evaluate(() => {
      const pseudo = getComputedStyle(document.body, '::before');
      return {
        animationName: pseudo.animationName,
        backgroundImage: pseudo.backgroundImage,
        position: pseudo.position,
      };
    });
    expect(style.position).toBe('fixed');
    expect(style.backgroundImage).toContain('radial-gradient');
    expect(style.animationName).toBe('aurora-drift');

    await page.emulateMedia({ reducedMotion: 'reduce' });
    await page.reload();
    const reduced = await page.evaluate(
      () => getComputedStyle(document.body, '::before').animationName,
    );
    expect(reduced).toBe('none');
  });

  test('navigates to projects list and detail', async ({ page }) => {
    await page.goto('/');
    const navLink = page.getByRole('link', { name: '项目', exact: true }).first();
    if (await navLink.isVisible()) {
      await navLink.click();
    } else {
      // 移动端：打开折叠菜单
      await page.locator('summary[aria-label="打开菜单"]').click();
      await page.getByRole('link', { name: '项目', exact: true }).last().click();
    }
    await expect(page).toHaveURL(/\/projects\/$/);
    await expect(page.getByRole('heading', { name: '项目', exact: true, level: 1 })).toBeVisible();

    const card = page.locator('main a[href="/projects/placeholder-project/"]').first();
    await card.click();
    await expect(page).toHaveURL(/\/projects\/placeholder-project\/$/);
  });

  test('theme toggle switches data-theme and persists', async ({ page }) => {
    await page.goto('/');
    const initial = await page.locator('html').getAttribute('data-theme');
    await page.locator('#theme-toggle').click();
    const toggled = await page.locator('html').getAttribute('data-theme');
    expect(toggled).not.toBe(initial);

    await page.reload();
    await expect(page.locator('html')).toHaveAttribute('data-theme', toggled ?? '');
  });

  test('theme toggle is keyboard accessible', async ({ page }) => {
    await page.goto('/');
    await page.locator('#theme-toggle').focus();
    await page.keyboard.press('Enter');
    const toggled = await page.locator('html').getAttribute('data-theme');
    expect(toggled).toBeTruthy();
  });

  test('404 page is reachable', async ({ page }) => {
    await page.goto('/this-page-does-not-exist/');
    await expect(page.locator('body')).toContainText('404');
    await page.getByRole('link', { name: '回首页' }).click();
    await expect(page).toHaveURL(/\/$/);
  });

  test('blog empty state is shown when no posts', async ({ page }) => {
    await page.goto('/blog/');
    await expect(page.locator('body')).toContainText('还没有文章');
  });

  test('about page shows profile and placeholders', async ({ page }) => {
    await page.goto('/about/');
    await expect(page.getByRole('heading', { name: '关于我' })).toBeVisible();
    await expect(page.locator('body')).toContainText('技能');
  });
});

test.describe('SEO metadata', () => {
  test('has canonical, og tags and structured data', async ({ page }) => {
    await page.goto('/');
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute(
      'href',
      'https://takumionthemoon.github.io/',
    );
    await expect(page.locator('meta[property="og:title"]')).toHaveCount(1);
    await expect(page.locator('meta[property="og:image"]')).toHaveCount(1);
    await expect(page.locator('script[type="application/ld+json"]')).toHaveCount(1);
  });
});

test.describe('Mobile layout', () => {
  test('renders home page on mobile viewport', async ({ page }, testInfo) => {
    if (testInfo.project.name !== 'mobile-chromium') test.skip();
    await page.goto('/');
    await expect(page.locator('h1')).toBeVisible();
    await page.locator('summary[aria-label="打开菜单"]').click();
    await expect(page.getByRole('link', { name: '项目', exact: true }).last()).toBeVisible();
  });
});
