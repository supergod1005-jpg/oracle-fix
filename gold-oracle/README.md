# GOLD ORACLE — XAUUSD AI分析ツール

XAUUSDのチャート画像をアップロードするだけで、AIがエントリー・利確・損切りを即提示します。

## Vercelへのデプロイ手順

### 1. GitHubにアップロード

1. [github.com](https://github.com) でアカウント作成（無料）
2. 「New repository」→ 名前を `gold-oracle` にして作成
3. このフォルダの中身を全部アップロード

### 2. Vercelにデプロイ

1. [vercel.com](https://vercel.com) でGitHubアカウントでログイン
2. 「Add New Project」→ `gold-oracle` を選択
3. 「Deploy」ボタンを押す

### 3. APIキーを設定（重要）

1. Vercelのダッシュボード → プロジェクト → **Settings** → **Environment Variables**
2. 以下を追加：
   - Name: `ANTHROPIC_API_KEY`
   - Value: `sk-ant-xxxxxxxx...`（Anthropicのコンソールから取得）
3. **Redeploy** する

### APIキーの取得方法

1. [console.anthropic.com](https://console.anthropic.com) にアクセス
2. サインアップ → 「API Keys」→ 「Create Key」
3. 表示されたキーをコピー（一度しか表示されません）

## ローカルでの動作確認

```bash
# .env.localファイルを作成
echo "ANTHROPIC_API_KEY=sk-ant-あなたのキー" > .env.local

# 起動
npm install
npm run dev

# http://localhost:3000 で開く
```

## 技術スタック

- Next.js 14 (App Router)
- Claude claude-opus-4-5 API（画像分析）
- Vercel Edge Functions（API Route）
