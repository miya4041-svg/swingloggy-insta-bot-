# SwingLoggy Instagram 自動投稿ボット

[SwingLoggy](https://swingloggy.com/) の各ツールを Playwright で自動操作・撮影し、Instagram（`@swingloggy`）用のカルーセル画像＆キャプションを生成して定期投稿するプロジェクトです。

## ローカルでのテスト実行

```bash
npm install
npx playwright install chromium
npm run run
```

実行後、`output/<tool-id>/` に以下が生成されます：
- `raw-*.png`: SwingLoggy の実画面スクリーンショット
- `slide-*.png`: Instagram カルーセル用画像（1080×1350px）
- `caption.txt`: 投稿用キャプション＆ハッシュタグ

## GitHub Actions での完全自動運用（無料）

1. このフォルダを GitHub リポジトリに push します。
2. リポジトリの **Settings > Pages** で `gh-pages` ブランチを公開設定にします。
3. **Settings > Secrets and variables > Actions** に以下を登録します：
   - `IG_USER_ID`: Instagram ビジネス/クリエイターアカウントのID
   - `IG_ACCESS_TOKEN`: Meta Graph API の長期アクセストークン
4. 毎週火曜・金曜 19:00（JST）に自動投稿されます（Actions タブから手動テストも可能）。
