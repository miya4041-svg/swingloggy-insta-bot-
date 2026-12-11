import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';
import { TOOLS } from './tools.js';

const BASE_URL = 'https://swingloggy.com/';
const OUTPUT_DIR = path.resolve('output');

/**
 * 指定されたツールを自動操作しながら動画（.webm）を録画し、
 * output/<toolId>/raw.webm として保存する
 */
export async function captureToolVideo(tool) {
  const toolDir = path.join(OUTPUT_DIR, tool.id);
  const videoTmpDir = path.join(toolDir, 'tmp-video');
  await fs.mkdir(videoTmpDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const context = await browser.newContext({
    viewport: { width: 540, height: 960 },
    deviceScaleFactor: 2,
    locale: 'ja-JP',
    recordVideo: {
      dir: videoTmpDir,
      size: { width: 1080, height: 1920 },
    },
  });

  const page = await context.newPage();

  try {
    const targetUrl = tool.url || BASE_URL;
    console.log(`[Capture] ${tool.name} (${targetUrl}) にアクセス中...`);
    await page.goto(targetUrl, { waitUntil: 'networkidle', timeout: 30000 });
    await page.waitForTimeout(1500);

    // 直接URLが指定されていない場合のみトップページからリンクを探してクリック
    if (!tool.url) {
      let navigated = false;
      for (const candidate of tool.linkTextCandidates) {
        const locator = page.locator(`a:visible, button:visible`, { hasText: candidate }).first();
        if ((await locator.count()) > 0) {
          console.log(`[Capture] "${candidate}" をクリックして遷移します`);
          await locator.click();
          await page.waitForLoadState('networkidle').catch(() => {});
          await page.waitForTimeout(1500);
          navigated = true;
          break;
        }
      }

      if (!navigated) {
        console.warn(`[Capture] ツールリンクが見つかりませんでした。トップページを録画します。`);
      }
    }

    // 各ステップの操作を実行しつつ少しスクロールして動きを見せる
    for (const step of tool.steps) {
      if (step.action) {
        await step.action(page);
      }
      await page.mouse.wheel(0, 220);
      await page.waitForTimeout(1500);
    }
    await page.mouse.wheel(0, -220);
    await page.waitForTimeout(1000);
  } finally {
    const video = page.video();
    await context.close();
    await browser.close();

    if (video) {
      const recordedPath = await video.path();
      const destPath = path.join(toolDir, 'raw.webm');
      await fs.rename(recordedPath, destPath);
      await fs.rm(videoTmpDir, { recursive: true, force: true });
      console.log(`[Capture] 動画録画完了: ${destPath}`);
      return destPath;
    }
  }

  throw new Error('動画の録画に失敗しました。');
}

// CLI直接実行時
if (import.meta.url === `file://${process.argv[1]?.replace(/\\/g, '/')}`) {
  const targetId = process.argv[2];
  const tool = targetId ? TOOLS.find((t) => t.id === targetId) : TOOLS[0];
  if (!tool) {
    console.error(`Unknown tool id: ${targetId}`);
    process.exit(1);
  }
  await captureToolVideo(tool);
}
