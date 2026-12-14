/**
 * SwingLoggy（https://swingloggy.com/）の各ツール定義と撮影ステップ
 */
export const TOOLS = [
  {
    id: 'green-slope',
    name: 'グリーン傾斜メーター',
    url: 'https://swingloggy.com/green/',
    tagline: 'スマホを置くだけでパットの傾斜をデジタル計測！',
    description:
      'グリーン上にスマホを置くだけで、傾斜角度（°）や勾配（%）、パットの狙い目・タッチの目安がひと目で分かります。',
    hashtags: [
      '#SwingLoggy',
      '#スイングロギー',
      '#ゴルフ',
      '#パター練習',
      '#グリーン傾斜',
      '#ゴルフ初心者',
      '#ゴルフ上達',
      '#無料ゴルフアプリ',
    ],
    // トップページから該当ツールへ遷移するためのリンクテキスト候補
    linkTextCandidates: ['グリーン傾斜', '傾斜メーター'],
    steps: [
      {
        title: '1. 傾きセンサーを開始',
        caption: '「傾きセンサーを開始する」をタップして計測スタート',
        action: async (page) => {
          const startBtn = page.locator('button, a', { hasText: '傾きセンサーを開始する' }).first();
          await startBtn.scrollIntoViewIfNeeded();
          await startBtn.click();
          console.log('[Action] 傾きセンサーを開始する をクリックしました');
          await page.waitForTimeout(3000);
        },
      },
      {
        title: '2. いまの値を固定',
        caption: '3秒後に「いまの値を固定」をタップして傾斜を確定',
        action: async (page) => {
          const lockBtn = page.locator('button, a', { hasText: 'いまの値を固定' }).first();
          await lockBtn.scrollIntoViewIfNeeded();
          await lockBtn.click();
          console.log('[Action] いまの値を固定 をクリックしました');
          await page.waitForTimeout(2000);
        },
      },
    ],
  },
  {
    id: 'gps-distance',
    name: 'GPS実飛距離計測 ＆ マイ飛距離帳',
    url: 'https://swingloggy.com/gps/',
    tagline: 'コースでのリアルな飛距離をボタンひとつで記録！',
    description:
      '打った地点とボール地点でボタンを押すだけ。番手ごとの平均・最大飛距離のグラフも自動で作成されます。',
    hashtags: [
      '#SwingLoggy',
      '#スイングロギー',
      '#ゴルフ',
      '#飛距離計測',
      '#GPSゴルフ',
      '#マイ飛距離帳',
      '#ゴルフ好きな人と繋がりたい',
    ],
    linkTextCandidates: ['GPS実飛距離', '飛距離計測', 'マイ飛距離帳'],
    steps: [
      {
        title: '1. ブラウザですぐに計測開始',
        caption: 'アプリ不要・登録不要でコースでも練習場でもすぐ使える',
        action: null,
      },
      {
        title: '2. 番手ごとの飛距離を可視化',
        caption: '平均・最大飛距離がグラフ化され、クラブ選択に迷わない',
        action: async (page) => {
          await page.waitForTimeout(1500);
        },
      },
    ],
  },
  {
    id: 'rangefinder',
    name: 'カメラ距離計',
    url: 'https://swingloggy.com/rangefinder/',
    tagline: 'スマホのカメラをかざすだけでピンまでの距離を計測！',
    description:
      '専用のレーザー距離計がなくても、スマホのカメラでピンを捉えるだけで簡単に距離の目安が分かります。',
    hashtags: [
      '#SwingLoggy',
      '#スイングロギー',
      '#ゴルフ',
      '#距離計',
      '#カメラ距離計',
      '#ゴルフギア',
      '#無料ゴルフアプリ',
    ],
    linkTextCandidates: ['カメラ距離計'],
    steps: [
      {
        title: '1. ブラウザでカメラ距離計を起動',
        caption: 'アプリ不要ですぐに使える',
        action: null,
      },
    ],
  },
  {
    id: 'compe-organizer',
    name: 'ゴルフコンペ幹事ツール',
    url: 'https://swingloggy.com/compe/',
    tagline: 'スコアカードを撮るだけでAIが新ペリア順位を自動計算！',
    description:
      '記入済みのスコアカードをスマホで撮影するだけでAIが打数を読み取り、数秒で順位算出。組分けや会費計算も1ページで完結！',
    hashtags: [
      '#SwingLoggy',
      '#スイングロギー',
      '#ゴルフコンペ',
      '#コンペ幹事',
      '#新ペリア',
      '#ゴルフ',
      '#スコア集計',
    ],
    linkTextCandidates: ['コンペ幹事', '幹事ツール'],
    steps: [
      {
        title: '1. 組分けから予算計算まで1ページで',
        caption: '面倒なコンペ準備をブラウザだけでサクッと管理',
        action: null,
      },
      {
        title: '2. AIがスコアカードを瞬時に読取',
        caption: '写真を撮るだけで新ペリア順位を自動算出',
        action: async (page) => {
          await page.waitForTimeout(1500);
        },
      },
    ],
  },
  {
    id: 'golf-game-3d',
    name: '3Dオンラインゴルフゲーム',
    url: 'https://swingloggy.com/game/',
    tagline: '風と高低差を読んでカップを狙う本格3Dゴルフ！',
    description:
      '1人練習はもちろん、招待コードで最大4人までのオンライン対戦や、スーパーショットの「あと撮り動画保存」も楽しめます。',
    hashtags: [
      '#SwingLoggy',
      '#スイングロギー',
      '#ゴルフゲーム',
      '#3Dゴルフ',
      '#オンライン対戦',
      '#ゴルフ',
    ],
    linkTextCandidates: ['3Dオンラインゴルフ', 'ゴルフゲーム', '3D'],
    steps: [
      {
        title: '1. ブラウザで本格3Dゴルフ',
        caption: 'インストール不要で今すぐプレイ可能',
        action: null,
      },
      {
        title: '2. 招待コードで最大4人対戦',
        caption: 'スーパーショットはあと撮り動画保存もできる！',
        action: async (page) => {
          await page.waitForTimeout(1500);
        },
      },
    ],
  },
];
