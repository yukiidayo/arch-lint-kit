# @yukiidayo/eslint-plugin-arch-hono

Hono API の層と依存方向を検査する ESLint プラグイン。ルール一覧は `src/index.js`、各ルールの意図と直し方は `docs/rules/*.md`。共通ルール（`common-*`）も同梱する。エラー文には解決策を直接含み、詳細は `meta.docs.url` のドキュメントを参照する。

## スコープ判定

ルールは「**アプリのルートからの相対パス**」で対象を決める。アプリのルートは、そのファイルから上へ辿って最初に見つかる `package.json` を持つディレクトリ。

- `apps/api/src/application/...` は `src/application/...` として判定する
- リポジトリのルートが `app` のような名前でも、web のファイルに誤爆しない
- `package.json` を持たない仮想パス (RuleTester の `/repo/src/...` など) は、`/src/` の手前をルートとみなす

パス判定は `src/rules/_helper.js` の `relPath(context)` に集約している。ルールを追加するときは `context.filename` を直接読まず `relPath(context)` を使う。

## サイズ上限

`configs.recommended` はルールのほかに `max-lines` 200・`max-lines-per-function` 80・`complexity` 10 も配る。案件で緩めるときはこの3つだけ上書きする。

## 検証

```bash
npm test       # ルール単体 + スコープ判定 + メタ情報 + templates/api が自分のルールを満たすこと（templates/ や apps/ が無くても動作）
npm run check  # format:check + lint + typecheck
```

`test/scope.test.mjs` はルールごとの対象範囲を、`test/templates.test.mjs` は `templates/api` の実ファイルを実際に lint して違反0件を検証する。ルールの対象範囲を変えたら前者の表も更新する。
