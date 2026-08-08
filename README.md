# 家計簿共有アプリケーション

PayPay・西日本銀行・福岡銀行の CSV 明細を取り込み、月別収支サマリーと PayPay 取引先マップ、QR コードによるパートナー共有を提供するモバイルファーストの家計簿アプリです。

## 技術スタック

- **モノレポ**: PNPM
- **フロントエンド**: Nuxt 4 / Nuxt UI / Pinia / Zod
- **バックエンド**: NestJS / TypeORM / Zod
- **DB / Auth**: Supabase (PostgreSQL + OAuth)
- **デプロイ**: Vercel (Frontend / Backend API)

## プロジェクト構成

```
apps/frontend/     Nuxt 4 フロントエンド
apps/backend/      NestJS REST API
packages/shared/   共通 Zod スキーマ・CSV パーサ
supabase/          DB マイグレーション
```

## セットアップ

### 1. 依存関係のインストール

```bash
pnpm install
```

### 2. 環境変数

`.env.example` を参考に各アプリの環境変数を設定してください。

### 3. Supabase

1. [Supabase Dashboard](https://supabase.com/dashboard) でプロジェクトを作成
2. Authentication > Providers で Google / Apple OAuth を有効化
3. Redirect URL に `http://localhost:3000/auth/callback` を追加
4. マイグレーションを適用:

```bash
supabase link --project-ref <your-project-ref>
supabase db push
```

5. Database Settings から **Connection Pooler (Transaction mode)** の接続文字列を `DATABASE_URL` に設定

### 4. 開発サーバー起動

```bash
# shared ビルド
pnpm --filter @app/shared build

# バックエンド (port 3001)
pnpm --filter @app/backend dev

# フロントエンド (port 3000)
pnpm --filter @app/frontend dev
```

## 主な機能

| 機能 | 説明 |
|------|------|
| CSV インポート | PayPay / 西日本シティ銀行 / 福岡銀行の CSV を取り込み、取引番号等で重複排除 |
| 収支サマリー | 月別・カテゴリ別のリスト形式表示 |
| マップ連携 | PayPay 取引先から Geocoding し、詳細画面に Google Maps を表示 |
| QR 共有 | 招待 QR / URL 生成、スキャン、承認フローでパートナーと明細共有 |

## API エンドポイント

| Method | Path | 説明 |
|--------|------|------|
| POST | `/transactions/import` | CSV インポート |
| GET | `/transactions` | 明細一覧 |
| GET | `/transactions/summaries` | 月別サマリー |
| GET | `/transactions/:id` | 明細詳細 |
| PATCH | `/transactions/:id/category` | カテゴリ更新 |
| POST | `/sharing/invites` | 招待 QR 生成 |
| POST | `/sharing/accept` | 共有承認 |
| GET | `/sharing/partners` | 共有パートナー一覧 |

## CI/CD

- **PR / push**: GitHub Actions で型チェック・ビルド・テスト（パス差分検知）
- **main マージ**: Supabase マイグレーション + Vercel Production デプロイ

## ライセンス

Private
