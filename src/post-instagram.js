/**
 * Instagram Graph API (v21.0) を使ってリール（REELS）またはカルーセル投稿を行う
 * 必要な環境変数:
 *   - IG_USER_ID: Instagramビジネス/クリエイターアカウントのID
 *   - IG_ACCESS_TOKEN: 長期アクセストークン
 *   - MEDIA_BASE_URL (または IMAGE_BASE_URL): 生成ファイルが公開されているベースURL
 */
const GRAPH_API_BASE = 'https://graph.facebook.com/v21.0';

async function graphPost(endpoint, params) {
  const url = new URL(`${GRAPH_API_BASE}/${endpoint}`);
  const body = new URLSearchParams(params);
  const res = await fetch(url, { method: 'POST', body });
  const data = await res.json();
  if (!res.ok || data.error) {
    throw new Error(`Instagram API Error: ${JSON.stringify(data)}`);
  }
  return data;
}

async function waitForContainerReady(containerId, accessToken, maxWaitMs = 120000) {
  const start = Date.now();
  while (Date.now() - start < maxWaitMs) {
    const url = `${GRAPH_API_BASE}/${containerId}?fields=status_code,status&access_token=${encodeURIComponent(accessToken)}`;
    const res = await fetch(url);
    const data = await res.json();
    if (data.status_code === 'FINISHED') return;
    if (data.status_code === 'ERROR') {
      throw new Error(`Instagram media processing failed: ${JSON.stringify(data)}`);
    }
    await new Promise((r) => setTimeout(r, 4000));
  }
  throw new Error('Instagram media processing timed out.');
}

export async function postReelToInstagram({ videoUrl, caption }) {
  const igUserId = process.env.IG_USER_ID;
  const accessToken = process.env.IG_ACCESS_TOKEN;

  if (!igUserId || !accessToken) {
    throw new Error('環境変数 IG_USER_ID と IG_ACCESS_TOKEN を設定してください。');
  }

  console.log(`[IG] リールコンテナを作成中 (${videoUrl})...`);
  const container = await graphPost(`${igUserId}/media`, {
    media_type: 'REELS',
    video_url: videoUrl,
    caption,
    share_to_feed: 'true',
    access_token: accessToken,
  });

  console.log(`[IG] 動画の処理完了を待機中 (Container ID: ${container.id})...`);
  await waitForContainerReady(container.id, accessToken);

  console.log('[IG] リールを公開中...');
  const published = await graphPost(`${igUserId}/media_publish`, {
    creation_id: container.id,
    access_token: accessToken,
  });

  console.log(`[IG] リール投稿完了！ Media ID: ${published.id}`);
  return published;
}
