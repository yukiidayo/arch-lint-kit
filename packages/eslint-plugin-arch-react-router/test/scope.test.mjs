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
const WEB_PAGE = '/repo/app/features/todos/pages/TodoListPage.tsx';
const WEB_HOOK = '/repo/app/features/todos/hooks/useTodoList.ts';
const WEB_MODEL = '/repo/app/features/todos/model/todo.ts';
const WEB_COMPONENT = '/repo/app/features/todos/components/TodoList.tsx';
const WEB_UI = '/repo/app/components/ui/Button.tsx';
const WEB_CONTRACT = '/repo/app/features/todos/api/contracts/todo-query-api.ts';
const WEB_ROUTE = '/repo/app/routes/main/index.tsx';
const WEB_COMPONENT_TS = '/repo/app/components/ui/helpers.ts';
const WEB_APP_HOOKS = '/repo/app/hooks/useThing.ts';
const WEB_APP_TYPES = '/repo/app/types/shared.ts';
const WEB_APP_UTILS = '/repo/app/utils/format.ts';
const WEB_APP_LIB = '/repo/app/lib/api-client.ts';
const WEB_APP_CONFIG = '/repo/app/config/env.ts';

// in: 検査対象になるパス / out: 対象外になるパス (visitorを常に返すルールは out を省略)
const SCOPE = {
  'web-no-pages-direct-http': { in: [WEB_PAGE, WEB_COMPONENT], out: [WEB_HOOK] },
  'web-no-hooks-direct-http': { in: [WEB_HOOK], out: [WEB_PAGE] },
  'web-no-model-react-import': { in: [WEB_MODEL], out: [WEB_PAGE] },
  'web-no-cross-feature-internal': { in: [WEB_PAGE, WEB_HOOK], out: [WEB_UI] },
  'web-hooks-file-naming': { in: [WEB_HOOK], out: [WEB_PAGE] },
  'web-mappers-pure': {
    in: ['/repo/app/features/todos/api/mappers/todo-mappers.ts'],
    out: [WEB_HOOK],
  },
  'web-no-dto-outside-mappers': {
    in: [WEB_PAGE, WEB_HOOK],
    out: ['/repo/app/features/todos/api/mappers/todo-mappers.ts'],
  },
  'web-no-routes-logic': { in: [WEB_ROUTE], out: [WEB_PAGE] },
  'web-components-tsx-only': { in: [WEB_COMPONENT_TS], out: [WEB_COMPONENT] },
  'web-components-ui-only': {
    in: ['/repo/app/components/Button.tsx'],
    out: [WEB_UI, '/repo/app/components/index.ts'],
  },
  'web-no-barrel-file': {
    in: ['/repo/app/components/ui/index.ts', '/repo/app/features/todos/model/index.ts'],
    out: ['/repo/app/routes/main/index.tsx', WEB_COMPONENT, WEB_UI],
  },
  // Tailwind はアプリ側の関心なので、web アプリの app/ 配下だけを見る
  'web-no-arbitrary-spacing': {
    in: [WEB_PAGE, WEB_COMPONENT],
    out: [API_SERVICE, '/repo/src/components/Card.tsx'],
  },
  'web-no-feature-root-code': {
    in: ['/repo/app/features/todos/index.ts'],
    out: [WEB_HOOK, WEB_PAGE, WEB_MODEL],
  },
  'web-no-direct-mock-in-page': { in: [WEB_PAGE, WEB_HOOK], out: [WEB_CONTRACT] },
  'web-no-ui-depends-feature': { in: [WEB_UI, WEB_COMPONENT] },
  'web-no-app-hooks': { in: [WEB_APP_HOOKS] },
  'web-no-app-types': { in: [WEB_APP_TYPES], out: [WEB_MODEL] },
  'web-no-app-utils': { in: [WEB_APP_UTILS] },
  'web-no-lib-bloat': { in: [WEB_APP_LIB] },
  'web-no-config-bloat': { in: [WEB_APP_CONFIG] },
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

  it('親ディレクトリ名が app でも web ルールを誤爆させない', () => {
    assert.equal(
      inScope('common-no-deep-relative', '/home/u/app/apps/api/src/domain/entities/Todo.ts'),
      false,
    );
    assert.equal(
      inScope('web-no-model-react-import', '/home/u/app/apps/api/src/domain/entities/Todo.ts'),
      false,
    );
  });

  // 実在するディレクトリでは最寄りの package.json をルートにする
  // templates/ や apps/ を持たないリポジトリへ複製しても通るよう、一時ディレクトリに自前で用意する
  it('実パスではアプリの package.json を基準に判定する', () => {
    const root = mkdtempSync(join(tmpdir(), 'eslint-plugin-arch-react-router-scope-'));
    try {
      writeFileSync(join(root, 'package.json'), '{"type":"module"}\n');
      const webFixture = join(root, 'app', 'features', 'todos', 'hooks', 'useTodoList.ts');
      mkdirSync(dirname(webFixture), { recursive: true });

      assert.equal(inScope('web-no-hooks-direct-http', webFixture), true);
      assert.equal(inScope('common-no-deep-relative', webFixture), true);
    } finally {
      rmSync(root, { recursive: true, force: true });
    }
  });

  it('package.json を持たない仮想パスでも src/ と app/ の手前をルートにする', () => {
    assert.equal(inScope('web-no-model-react-import', '/virtual/app/features/a/model/b.ts'), true);
    assert.equal(
      inScope('web-no-model-react-import', '/virtual/src/domain/entities/Todo.ts'),
      false,
    );
  });
});
