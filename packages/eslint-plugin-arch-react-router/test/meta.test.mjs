import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import plugin from '../src/index.js';

const PACKAGE_DIR = 'eslint-plugin-arch-react-router';
const pkgRoot = join(dirname(fileURLToPath(import.meta.url)), '..');
const { rules } = plugin;

describe('ルールのメタ情報とdoc', () => {
  for (const [name, rule] of Object.entries(rules)) {
    it(`${name} はエラー文に解決策を含み、doc URLを持つ`, () => {
      const solution = rule.meta?.docs?.solution;
      assert.ok(solution?.trim(), `${name}: meta.docs.solution が無い`);
      assert.ok(!solution.includes('docs/rules/'), `${name}: 解決策に相対パスが残っている`);

      const messages = rule.meta?.messages ?? {};
      assert.ok(Object.keys(messages).length > 0, `${name}: messages が無い`);
      for (const [messageId, template] of Object.entries(messages)) {
        assert.ok(
          template.includes(solution),
          `${name}.${messageId}: エラー文に解決策が含まれない`,
        );
        assert.ok(
          !template.includes('docs/rules/'),
          `${name}.${messageId}: エラー文に相対パスが残っている`,
        );
      }

      const expectedUrl = `https://github.com/yukiidayo/arch-lint-kit/blob/main/packages/${PACKAGE_DIR}/docs/rules/${name}.md`;
      assert.equal(rule.meta?.docs?.url, expectedUrl, `${name}: meta.docs.url が期待値と違う`);

      const docPath = join(pkgRoot, 'docs', 'rules', `${name}.md`);
      assert.ok(existsSync(docPath), `${name}: docs/rules/${name}.md が無い`);
      assert.ok(
        readFileSync(docPath, 'utf8').includes('## 直し方'),
        `${name}: doc に ## 直し方 が無い`,
      );
    });
  }
});
