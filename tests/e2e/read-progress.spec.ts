import { test, expect } from '@playwright/test';

/**
 * 真实文章 DOM 的阅读进度契约：
 * 仅在 src/content/posts 有文章时运行（当前仓库 posts 为空，故默认 skip；
 * 临时放入测试 .mdx 后即可用本文件验证 0% / 50% / 100% 与 100% 不截断）。
 */
test.describe('Read progress on real article DOM', () => {
  test('short (non-scrollable) and long articles agree on bar, ring and three-digit roll', async ({
    page,
  }, testInfo) => {
    test.skip(testInfo.project.name !== 'desktop-chromium', 'desktop only');
    await page.goto('/blog/');
    const links = await page
      .locator('main a[href^="/blog/"]')
      .evaluateAll((els) =>
        els.map((el) => el.getAttribute('href')).filter((href): href is string => !!href),
      );
    test.skip(links.length === 0, 'no posts in src/content/posts');

    const readState = () =>
      page.evaluate(() => {
        const root = document.querySelector<HTMLElement>('[data-read-progress]');
        const percent = document.querySelector<HTMLElement>('[data-read-percent]');
        const fill = document.querySelector<SVGElement>('.read-progress__ring-fill');
        const cols = ['hundreds', 'tens', 'ones'].map((key) => {
          const el = percent?.querySelector<HTMLElement>(`[data-digit="${key}"]`);
          const strip = el?.querySelector<HTMLElement>('.digit-roll__strip');
          const digit = Number(el?.style.getPropertyValue('--digit') || '0');
          const rows = (strip?.textContent ?? '').split('\n');
          return {
            digit,
            char: (rows[digit] ?? '').trim(),
            width: Number.parseFloat(el ? getComputedStyle(el).width : '0'),
          };
        });
        return {
          ariaNow: root?.getAttribute('aria-valuenow'),
          progress: root?.style.getPropertyValue('--progress'),
          ringOffset: fill ? Number.parseFloat(getComputedStyle(fill).strokeDashoffset) : NaN,
          cols,
          rendered:
            cols.map((c, i) => (i === 0 && c.width === 0 ? '' : c.char)).join('') +
            (percent?.querySelector('.read-percent__unit')?.textContent ?? ''),
        };
      });

    const verify = async (expectedValue: number, expectedRendered: string) => {
      await expect
        .poll(() => readState().then((s) => s.ariaNow), { timeout: 5000 })
        .toBe(String(expectedValue));
      await expect
        .poll(() => readState().then((s) => s.rendered), { timeout: 3000 })
        .toBe(expectedRendered);
      const state = await readState();
      expect(state.progress).toBe((expectedValue / 100).toFixed(4));
      expect(state.cols[0].digit, JSON.stringify(state)).toBe(expectedValue === 100 ? 1 : 0);
      if (expectedValue === 100) {
        expect(state.cols[0].width).toBeGreaterThan(0);
      } else {
        expect(state.cols[0].width).toBe(0);
      }
      // 进度环与进度条严格一致（周长 119.3805）
      await expect
        .poll(() => readState().then((s) => s.ringOffset), { timeout: 3000 })
        .toBeCloseTo(119.3805 * (1 - expectedValue / 100), 1);
    };

    for (const href of links) {
      await page.goto(href);
      await page.waitForFunction(
        () =>
          !!document
            .querySelector<HTMLElement>('[data-read-progress]')
            ?.style.getPropertyValue('--progress'),
      );
      const scrollable = await page.evaluate(
        () => document.documentElement.scrollHeight - window.innerHeight,
      );

      if (scrollable <= 0) {
        // 短文无需滚动：按 readProgress 契约显示 100%，不是 0% 或 10%
        await verify(100, '100%');
        continue;
      }

      // 顶部 0%（aria-valuenow=0，两位滚轮补零显示 00%，百位列折叠无空白）
      await page.evaluate(() => window.scrollTo(0, 0));
      await verify(0, '00%');

      // 中部 50%
      await page.evaluate(() =>
        window.scrollTo(0, (document.documentElement.scrollHeight - window.innerHeight) / 2),
      );
      await verify(50, '50%');

      // 底部 100%（三位完整显示，不截断为 10%）
      await page.evaluate(() =>
        window.scrollTo(0, document.documentElement.scrollHeight - window.innerHeight),
      );
      await verify(100, '100%');
    }
  });
});
