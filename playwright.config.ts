import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  testDir: './tests/e2e',
  fullyParallel: true,
  // 玻璃组件在 headless 里走 SwiftShader 软件 WebGL，CPU 很重；多 worker 并行会抢 CPU 导致超时，
  // 所以固定单 worker（本地 34 个测试约 40s，CI 也能稳定通过）
  workers: 1,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 0,
  reporter: [['list'], ['html', { open: 'never' }]],
  use: {
    baseURL: 'http://localhost:4321',
    trace: 'on-first-retry',
    colorScheme: 'dark',
  },
  webServer: {
    command: 'npm run build && npm run preview -- --port 4321',
    url: 'http://localhost:4321',
    reuseExistingServer: !process.env.CI,
    timeout: 120_000,
  },
  projects: [
    { name: 'desktop-chromium', use: { ...devices['Desktop Chrome'] } },
    {
      name: 'mobile-chromium',
      use: {
        ...devices['Pixel 7'],
        // headless 用 SwiftShader 软件渲染，DPR 2 时玻璃画布像素是 4 倍、会拖垮主线程；
        // 这里降到 1 只为让 E2E 在 CI 上跑得动，真实手机的 DPR 与 GPU 不受影响
        deviceScaleFactor: 1,
      },
    },
  ],
});
