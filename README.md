# arch-lint-kit

Hono + React Router のテンプレートキット。境界ルールはフレームワーク別の `eslint-plugin-arch-*` で機械的に検証する。

## 使う

```bash
npx degit yukiidayo/arch-lint-kit my-app
node scripts/create.mjs --kind api --name my-api
node scripts/create.mjs --kind web --name my-web
```

ルール・検証手順は [AGENTS.md](./AGENTS.md)、設計は [docs/](./docs/) を参照。

## 構成

```text
templates/api/                         # Hono + zod-openapi 最小テンプレート
templates/web/                         # RR7 最小 Feature テンプレート
packages/eslint-plugin-arch-hono/      # Hono API 層の境界検証 ESLint プラグイン (1ルール1ファイル)
packages/eslint-plugin-arch-react-router/     # React Router Feature の境界検証 ESLint プラグイン (1ルール1ファイル)
skills/                                # AI 向け入口 skill + principles
scripts/create.mjs                     # テンプレート複製スクリプト
```
