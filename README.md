# Cow Deliver（牛個体情報・出力管理システム）

牛の個体基本情報を登録・管理し、出力条件に基づいて帳票（PDF）を生成するための Web アプリケーションです。
フロントエンド（React）とバックエンド（Express + MongoDB）で構成されています。

---

## 主な機能

- **個体基本情報の入力** — 牛の個体情報を登録・編集・削除します
- **出力条件の入力** — 出力条件を指定して帳票を生成します
- **配送情報の管理** — 個体ごとの配送（delivery）情報を扱います
- **レポート出力** — `pdfkit` を用いた PDF 帳票の生成
- **ユーザー認証** — JWT によるログイン認証と保護されたルート
- **多言語対応** — `i18next` による国際化（i18n）対応

---

## 技術スタック

### フロントエンド（`client/`）

| 項目 | 内容 |
| --- | --- |
| フレームワーク | React 18 |
| ルーティング | React Router DOM v6 |
| 状態管理 | Redux / Redux-Saga |
| UI | Reactstrap / Bootstrap 5 / SCSS |
| HTTP 通信 | Axios |
| フォーム | Formik / Yup |
| 国際化 | i18next / react-i18next |

### バックエンド（`server/`）

| 項目 | 内容 |
| --- | --- |
| ランタイム | Node.js + Express 4 |
| データベース | MongoDB（Mongoose） |
| 認証 | JSON Web Token（jsonwebtoken）/ bcryptjs |
| PDF 生成 | pdfkit |

---

## ディレクトリ構成

```
Cow_deliver/
├── client/                # フロントエンド（React）
│   ├── public/
│   └── src/
│       ├── assets/        # 画像・フォント・SCSS
│       ├── layouts/       # 共通レイアウト（サイドバー等）
│       ├── pages/         # 各画面（入力・出力・設定・認証）
│       └── routes/        # ルーティング定義
│
└── server/                # バックエンド（Express）
    ├── config/            # DB 接続設定
    ├── controllers/       # ビジネスロジック
    ├── middleware/        # 認証ミドルウェア
    ├── models/            # Mongoose モデル
    └── routes/            # API ルート定義
```

---

## セットアップ手順

### 前提条件

- Node.js（推奨: v18 以降）
- MongoDB（ローカルまたは MongoDB Atlas）

### 1. リポジトリのクローン

```bash
git clone https://github.com/0xtecasinoa/Cow_deliver.git
cd Cow_deliver
```

### 2. バックエンドのセットアップ

```bash
cd server
npm install
```

`server/` ディレクトリに `.env` ファイルを作成し、以下の環境変数を設定します。

```env
PORT=8000
MONGODB_URI=mongodb://localhost:27017/cow_deliver
JWT_SECRET=任意のシークレットキー
```

サーバーの起動:

```bash
# 開発用（nodemon による自動再起動）
npm run dev

# 本番用
npm start
```

### 3. フロントエンドのセットアップ

別のターミナルを開きます。

```bash
cd client
npm install
npm start
```

ブラウザで `http://localhost:3000` を開くとアプリケーションが表示されます。

---

## API エンドポイント

すべての `/api` ルートは、認証（JWT）が必要なものを含みます。

| メソッド | エンドポイント | 説明 |
| --- | --- | --- |
| `*` | `/api/users` | ユーザー登録・ログイン・認証 |
| `*` | `/api/items` | アイテム情報の管理 |
| `*` | `/api/cows` | 牛の個体情報の管理（保護） |
| `*` | `/api/cows/:id/delivery` | 個体ごとの配送情報 |
| `*` | `/api/reports` | レポート・PDF 帳票の生成 |

---

## 開発用スクリプト

### クライアント（`client/`）

| コマンド | 説明 |
| --- | --- |
| `npm start` | 開発サーバーを起動 |
| `npm run build` | 本番用ビルドを生成 |
| `npm test` | テストを実行 |

### サーバー（`server/`）

| コマンド | 説明 |
| --- | --- |
| `npm run dev` | nodemon で開発サーバーを起動 |
| `npm start` | 本番用にサーバーを起動 |

---

## ライセンス

ISC
