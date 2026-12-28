---
name: arch-local-rule
description: プロジェクト固有のESLintルールを既存のarch-lint-kitと同じ形式（1ルール1ファイル、エラーに解決策、docs、テスト）で追加・変更するとき
---

# 追加先

```text
tools/eslint/
  local-plugin.js
  rules/<rule>.js
  test/<rule>.test.mjs
  docs/<rule>.md
```

# 手順

1. 先にキットの既存ルールを確認し、上書きや設定で足りるなら新規ルールを作らない。汎用化できるなら本体（`packages/eslint-plugin-arch-*`）へ、案件固有ならローカルへ置く。
2. `rules/<rule>.js` は標準の ESLint ルール形式で書く。`meta.messages.violation` に「問題 → 解決策」を直接入れ、違反時に解決策が必ず読めるようにする。`meta.docs.url` にはドキュメントのURLを設定し、エラー文に相対パスを書かない。
3. 安全に機械修正できるなら `meta.fixable: 'code'` + `fix`、挙動が変わる・複数案があるなら `meta.hasSuggestions: true` + `suggest`（`messageId` で具体的な修正内容を示す）。
4. `docs/<rule>.md` に意図・NG/OK例・`## 直し方` を書く。
5. `test/<rule>.test.mjs` を `RuleTester` で追加し、解決策を含むエラー文と `fix`/`suggest` を検証する。
6. `tools/eslint/local-plugin.js` の `rules` に登録する。
7. ルートの `eslint.config.js` で `local/<rule>` を有効にし、適用範囲を `files` で最小限にする。

対象パスはアプリのルート相対で判定する。キットと同じ挙動にしたい場合は `packages/eslint-plugin-arch-react-router/src/rules/_helper.js` / `packages/eslint-plugin-arch-hono/src/rules/_helper.js` の `relPath` と同方式に揃える。

# やらないこと

- `node_modules` のキットルールを直接書き換えない
- 既存ルールをコピーして別ファイルを作らない
- 案件固有ルールのために新しい npm パッケージ・プラグインを作らない
- ルールを緩める場合は新規ルールではなく、ルート設定で対象ルールを上書き/off にする
