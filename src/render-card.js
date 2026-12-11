import { chromium } from 'playwright';
import fs from 'node:fs/promises';
import path from 'node:path';

const OUTPUT_DIR = path.resolve('output');

/**
 * 撮影したスクリーンショットを1080x1350のInstagramカルーセル画像に整形し、
 * キャプションテキストも生成する
 */
export async function renderCarouselAndCaption(tool, rawScreenshotPaths) {
  const toolDir = path.join(OUTPUT_DIR, tool.id);
  await fs.mkdir(toolDir, { recursive: true });

  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({
    viewport: { width: 1080, height: 1350 },
    deviceScaleFactor: 1,
  });

  const slidePaths = [];

  try {
    for (let i = 0; i < rawScreenshotPaths.length; i++) {
      const rawPath = rawScreenshotPaths[i];
      const step = tool.steps[i] || { title: tool.name, caption: tool.tagline };
      const imgBase64 = (await fs.readFile(rawPath)).toString('base64');

      const html = `<!DOCTYPE html>
<html lang="ja">
<head>
<meta charset="utf-8" />
<style>
  * { box-sizing: border-box; margin: 0; padding: 0; }
  body {
    width: 1080px;
    height: 1350px;
    font-family: "Hiragino Kaku Gothic ProN", "Yu Gothic", "Meiryo", sans-serif;
    background: linear-gradient(155deg, #0b3d2e 0%, #14634b 55%, #1e8765 100%);
    color: #ffffff;
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: space-between;
    padding: 56px 64px 48px;
  }
  .header {
    width: 100%;
    text-align: center;
  }
  .badge {
    display: inline-block;
    background: rgba(255, 255, 255, 0.16);
    border: 1px solid rgba(255, 255, 255, 0.35);
    border-radius: 999px;
    padding: 10px 26px;
    font-size: 24px;
    font-weight: 700;
    letter-spacing: 0.06em;
    margin-bottom: 20px;
  }
  .title {
    font-size: 46px;
    font-weight: 800;
    line-height: 1.25;
    margin-bottom: 14px;
    text-shadow: 0 4px 16px rgba(0, 0, 0, 0.25);
  }
  .subtitle {
    font-size: 28px;
    font-weight: 500;
    color: #d9f5ea;
    line-height: 1.4;
  }
  .phone-frame {
    width: 430px;
    height: 860px;
    background: #111827;
    border-radius: 48px;
    padding: 16px;
    box-shadow: 0 28px 60px rgba(0, 0, 0, 0.45), inset 0 0 0 2px rgba(255,255,255,0.15);
    display: flex;
    align-items: center;
    justify-content: center;
    overflow: hidden;
  }
  .phone-screen {
    width: 100%;
    height: 100%;
    border-radius: 34px;
    overflow: hidden;
    background: #fff;
  }
  .phone-screen img {
    width: 100%;
    height: 100%;
    object-fit: cover;
    object-position: top center;
  }
  .footer {
    width: 100%;
    display: flex;
    justify-content: space-between;
    align-items: center;
    font-size: 24px;
    color: rgba(255, 255, 255, 0.85);
    font-weight: 600;
  }
  .slide-num {
    background: rgba(0, 0, 0, 0.25);
    padding: 8px 20px;
    border-radius: 999px;
  }
</style>
</head>
<body>
  <div class="header">
    <div class="badge">SwingLoggy｜${tool.name}</div>
    <div class="title">${step.title}</div>
    <div class="subtitle">${step.caption}</div>
  </div>
  <div class="phone-frame">
    <div class="phone-screen">
      <img src="data:image/png;base64,${imgBase64}" />
    </div>
  </div>
  <div class="footer">
    <span>登録不要・無料で使える ▶ swingloggy.com</span>
    <span class="slide-num">${i + 1} / ${rawScreenshotPaths.length}</span>
  </div>
</body>
</html>`;

      await page.setContent(html, { waitUntil: 'load' });
      const slidePath = path.join(toolDir, `slide-${i + 1}.png`);
      await page.screenshot({ path: slidePath });
      slidePaths.push(slidePath);
      console.log(`[Render] カルーセル画像生成: ${slidePath}`);
    }
  } finally {
    await browser.close();
  }

  const captionText = [
    `【${tool.name}】${tool.tagline}`,
    '',
    tool.description,
    '',
    '✅ アプリのインストール不要',
    '✅ 面倒な会員登録・ログイン不要',
    '✅ ブラウザから完全無料で使えます！',
    '',
    '👉 プロフィールのリンク（swingloggy.com）から今すぐチェック！',
    '',
    tool.hashtags.join(' '),
  ].join('\n');

  const captionPath = path.join(toolDir, 'caption.txt');
  await fs.writeFile(captionPath, captionText, 'utf-8');
  console.log(`[Render] キャプション生成: ${captionPath}`);

  return { slidePaths, captionPath, captionText };
}
