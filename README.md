# Compass Waitlist

**Next.js + Google スプレッドシート（GAS）+ Resend** によるウェイトリストページです。

## アーキテクチャ

```
ユーザー登録
  → POST /api/waitlist（Next.js API Route）
      ├─ Google Apps Script 経由でスプレッドシートに保存
      └─ Resend で確認メール送信
```

---

## セットアップ手順

### STEP 1 — Google スプレッドシート + GAS

1. Google スプレッドシートを新規作成
2. 「拡張機能」→「Apps Script」を開く
3. `gas/webhook.gs` の内容を貼り付けて保存
4. 「デプロイ」→「新しいデプロイ」
   - 種類: **ウェブアプリ**
   - 実行ユーザー: **自分**
   - アクセスできるユーザー: **全員**
5. 「デプロイ」を押して発行された URL をコピー（`GAS_WEBHOOK_URL` に使用）

---

### STEP 2 — Resend（確認メール）

1. [resend.com](https://resend.com) で無料アカウント作成
2. 「API Keys」→「Create API Key」
3. 発行されたキーをコピー（`RESEND_API_KEY` に使用）

> 無料プランでは `onboarding@resend.dev` からの送信のみ可能です。
> カスタムドメインを使う場合はドメイン認証後、`app/api/waitlist/route.ts` の `from` を変更してください。

---

### STEP 3 — 環境変数の設定

```bash
cp .env.local.example .env.local
```

`.env.local` を編集：

```
RESEND_API_KEY=re_xxxxxxxxxxxxxxxxxxxx
GAS_WEBHOOK_URL=https://script.google.com/macros/s/xxxxxxxx/exec
```

---

### STEP 4 — ローカル起動

```bash
npm install
npm run dev
```

http://localhost:3000 で確認

---

### STEP 5 — Vercel デプロイ

1. GitHub にリポジトリを作成して push
2. [vercel.com](https://vercel.com) で「Import Project」
3. **Environment Variables** に以下を追加：
   - `RESEND_API_KEY`
   - `GAS_WEBHOOK_URL`
4. 「Deploy」

---

## ファイル構成

```
compass-waitlist/
├── app/
│   ├── layout.tsx            # HTMLヘッド・フォント設定
│   ├── page.tsx              # メインページ（ウェイトリストLP）
│   └── api/
│       └── waitlist/
│           └── route.ts      # GAS書き込み + Resendメール送信
├── gas/
│   └── webhook.gs            # Apps Scriptに貼るコード
├── .env.local.example        # 環境変数のテンプレート
└── README.md
```
