import { describe, it } from 'node:test';
import assert from 'node:assert/strict';
import { mkdirSync, mkdtempSync, rmSync, writeFileSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join } from 'node:path';
import plugin from '../src/index.js';

const { rules } = plugin;

/** ルールがそのファイルを検査対象にしているか (create() が空のvisitorを返さないか) */
const inScope = (ruleName, filename) =>
  Object.keys(rules[ruleName].create({ filename, report: () => {} })).length > 0;

const API_SERVICE = '/repo/src/application/services/TodoService.ts';
const API_DOMAIN = '/repo/src/domain/entities/Todo.ts';
const API_CONTROLLER = '/repo/src/presentation/controllers/TodoController.ts';
const API_REPOSITORY = '/repo/src/infrastructure/repositories/InMemoryTodoRepository.ts';
const API_ROUTE = '/repo/src/presentation/routes/todos.ts';
const API_TEST = '/repo/test/todo.test.ts';
const WEB_PAGE = '/repo/app/features/todos/pages/TodoListPage.tsx';

// in: 検査対象になるパス / out: 対象外になるパス (visitorを常に返すルールは out を省略)
const SCOPE = {
  'api-no-domain-depends-infra': { in: [API_DOMAIN], out: [API_SERVICE] },
  'api-no-application-depends-infra-impl': { in: [API_SERVICE], out: [API_DOMAIN] },
  'api-no-dto-in-repository': { in: [API_REPOSITORY], out: [API_SERVICE] },
  'api-controller-only-valid': { in: [API_CONTROLLER], out: [API_ROUTE] },
  'api-no-string-error-match': { in: [API_SERVICE], out: [API_TEST] },
  'api-no-direct-db-in-presentation': { in: [API_CONTROLLER], out: [API_SERVICE] },
  'common-no-deep-relative': {
    in: [WEB_PAGE],
    out: [API_SERVICE],
  },
  'common-require-import-type': { in: [API_SERVICE, WEB_PAGE] },
  'common-no-as-any': { in: [API_SERVICE, WEB_PAGE] },
};

describe('スコープ判定', () => {
  for (const [ruleName, { in: inside, out = [] }] of Object.entries(SCOPE)) {
    it(`${ruleName} の対象範囲`, () => {
      for (const filename of inside) {
        assert.equal(inScope(ruleName, filename), true, `${filename} は対象にすべき`);
      }
      for (const filename of out) {
        assert.equal(inScope(ruleName, filename), false, `${filename} は対象にすべきでない`);
      }
    });
  }

  it('全ルールがスコープ表に載っている', () => {
    assert.deepEqual(Object.keys(rules).sort(), Object.keys(SCOPE).sort());
  });

  // 親ディレクトリ名が app でも api ルールの判定が壊れない
  it('親ディレクトリ名が app でも api のファイルを正しく判定する', () => {
    const apiFile = '/home/u/app/apps/api/src/presentation/controllers/TodoController.ts';
    assert.equal(inScope('common-no-deep-relative', apiFile), false);
    assert.equal(inScope('api-controller-only-valid', apiFile), true);
    assert.equal(inScope('api-no-string-error-match', apiFile), true);
  });

  // 実在するディレクトリでは最寄りの package.json をルートにする
  // templates/ や apps/ を持たないリポジトリへ複製しても通るよう、一時ディレクトリに自前で用意する
  it('実パスではアプリの package.json を基準に判定する', () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-plugin-arch-hono-scope-'));
    try {
      writeFileSync(join(root, 'package.json'), '{"type":"module"}\n');
      const apiFixture = join(root, 'src', 'application', 'services', 'TodoService.ts');
      mkdirSync(dirname(apiFixture), { recursive: true });

      assert.equal(inScope('api-no-application-depends-infra-impl', apiFixture), true);
      assert.equal(inScope('common-no-deep-relative', apiFixture), false);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('package.json を持たない仮想パスでも src/ の手前をルートにする', () => {
    assert.equal(
      inScope('api-no-domain-depends-infra', '/virtual/src/domain/entities/Todo.ts'),
      true,
    );
    assert.equal(
      inScope('api-no-domain-depends-infra', '/virtual/app/features/a/model/b.ts'),
      false,
    );
  });
});
