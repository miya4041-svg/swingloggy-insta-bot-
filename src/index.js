import path from 'node:path';
import { TOOLS } from './tools.js';
import { captureToolVideo } from './capture.js';
import { renderReelAndCaption } from './render-video.js';
import { postReelToInstagram } from './post-instagram.js';

/**
 * 日付ベースでローテーションするツールを選択（--tool=<id> で指定も可能）
 */
function selectTool() {
  const arg = process.argv.find((a) => a.startsWith('--tool='));
  if (arg) {
    const id = arg.split('=')[1];
    const found = TOOLS.find((t) => t.id === id);
    if (!found) throw new Error(`Unknown tool: ${id}`);
    return found;
  }
  const dayIndex = Math.floor(Date.now() / (1000 * 60 * 60 * 24));
  return TOOLS[dayIndex % TOOLS.length];
}

async function main() {
  const shouldPost = process.argv.includes('--post');
  const tool = selectTool();
  console.log(`=== 対象ツール: ${tool.name} (${tool.id}) ===`);

  const rawWebmPath = await captureToolVideo(tool);
  const { mp4Path, captionText } = await renderReelAndCaption(tool, rawWebmPath);

  console.log('\n--- 生成されたキャプション ---');
  console.log(captionText);
  console.log('------------------------------\n');

  if (shouldPost) {
    const baseUrl = process.env.MEDIA_BASE_URL || process.env.IMAGE_BASE_URL;
    if (!baseUrl) {
      throw new Error('--post を使う場合は環境変数 MEDIA_BASE_URL を設定してください。');
    }
    const videoUrl = `${baseUrl.replace(/\/$/, '')}/${tool.id}/${path.basename(mp4Path)}`;
    await postReelToInstagram({ videoUrl, caption: captionText });
  } else {
    console.log('※ ドライランモードのためInstagramへの投稿はスキップしました（投稿するには --post を付けて実行）。');
  }
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
