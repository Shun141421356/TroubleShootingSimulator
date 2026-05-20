# TroubleShootingGame

ISP事業者のフィールドエンジニア向けトラブルシューティング練習ゲーム
構成: Vite + React → Vercel / Neon (PostgreSQL)

## デプロイ手順

### 1. Neon でデータベースを作る（3分）

1. https://console.neon.tech にサインアップ（GitHub連携でOK）
2. New Project → プロジェクト名を入力して作成
3. SQL Editor タブを開き、neon_migration.sql の内容を貼り付けて Run をクリック
4. Dashboard → Connection Details → Connection string の
   「Pooled connection」をコピー（postgresql://... から始まる文字列）

### 2. GitHub にプッシュ

git init
git add .
git commit -m "Initial commit"
git remote add origin https://github.com/your-name/troubleshooting-game.git
git push -u origin main

### 3. Vercel にデプロイ（5分）

1. https://vercel.com → New Project → GitHub リポジトリをインポート
2. Environment Variables に追加:
   DATABASE_URL = postgresql://... (Neon の Pooled connection string)
3. Deploy → 完了！

### ローカル開発

cp .env.example .env.local
# .env.local の DATABASE_URL に Neon の接続文字列を記入

npm install

# フロントのみ
npm run dev  →  http://localhost:5173

# フロント + API 両方動かす場合
npm install -g vercel
vercel dev   →  http://localhost:3000

## アーキテクチャ

Browser (React)
  /api/scenarios → api/scenarios.js (Vercel Function) → Neon PostgreSQL
  /api/scores    → api/scores.js    (Vercel Function) → Neon PostgreSQL

組み込みシナリオ(8件)は src/data/builtinScenarios.js に YAML で定義
→ DB不要・オフラインでも動作
