import { execFile } from 'node:child_process';
import { promisify } from 'node:util';
import fs from 'node:fs/promises';
import os from 'node:os';
import path from 'node:path';

const execFileAsync = promisify(execFile);
const OUTPUT_DIR = path.resolve('output');

/**
 * システムの ffmpeg または Playwright 同梱の ffmpeg 実行パスを解決する
 */
async function resolveFfmpegPath() {
  // 1. まず PATH 上の標準 ffmpeg を優先して確認
  try {
    await execFileAsync('ffmpeg', ['-version']);
    return 'ffmpeg';
  } catch {
    // ignore
  }

  // 2. フォールバックとして Playwright 同梱の ffmpeg を探す
  const localAppData = process.env.LOCALAPPDATA || path.join(os.homedir(), 'AppData', 'Local');
  const cacheDirs = [
    path.join(localAppData, 'ms-playwright'),
    path.join(os.homedir(), '.cache', 'ms-playwright'),
  ];

  for (const base of cacheDirs) {
    try {
      const entries = await fs.readdir(base);
      const ffmpegDir = entries.find((e) => e.startsWith('ffmpeg-'));
      if (ffmpegDir) {
        const binName = process.platform === 'win32' ? 'ffmpeg.exe' : 'ffmpeg-linux';
        const candidate = path.join(base, ffmpegDir, binName);
        await fs.access(candidate);
        return candidate;
      }
    } catch {
      // ignore
    }
  }

  // 2. フォールバックとして PATH 上の ffmpeg を使用
  return 'ffmpeg';
}

/**
 * raw.webm を Instagram リール用 MP4 (1080x1920, H.264/AAC互換) に変換し、
 * キャプションテキストも生成する
 */
export async function renderReelAndCaption(tool, rawWebmPath) {
  const toolDir = path.join(OUTPUT_DIR, tool.id);
  await fs.mkdir(toolDir, { recursive: true });

  const mp4Path = path.join(toolDir, 'reel.mp4');
  const ffmpeg = await resolveFfmpegPath();

  console.log(`[Render] FFmpeg (${ffmpeg}) でリール用MP4に変換中...`);

  // 1080x1920 の濃いグリーン背景を作成し、録画したスマホ画面を高さ1800pxで中央にピッタリ配置
  const filterComplex = [
    'color=c=#0b3d2e:s=1080x1920[bg]',
    '[0:v]scale=-2:1800:flags=lanczos[fg]',
    '[bg][fg]overlay=(W-w)/2:(H-h)/2:shortest=1[out]',
  ].join(';');

  await execFileAsync(ffmpeg, [
    '-y',
    '-i',
    rawWebmPath,
    '-f',
    'lavfi',
    '-i',
    'anullsrc=channel_layout=stereo:sample_rate=44100',
    '-filter_complex',
    filterComplex,
    '-map',
    '[out]',
    '-map',
    '1:a',
    '-c:v',
    'libx264',
    '-preset',
    'medium',
    '-crf',
    '23',
    '-pix_fmt',
    'yuv420p',
    '-c:a',
    'aac',
    '-b:a',
    '128k',
    '-shortest',
    '-movflags',
    '+faststart',
    '-r',
    '30',
    mp4Path,
  ]);

  console.log(`[Render] リール動画生成完了: ${mp4Path}`);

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
  console.log(`[Render] キャプション生成完了: ${captionPath}`);

  return { mp4Path, captionPath, captionText };
}
