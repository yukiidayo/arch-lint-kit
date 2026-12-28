import test, { describe, it } from 'node:test';
import { RuleTester } from 'eslint';
import tsParser from '@typescript-eslint/parser';
import plugin from '../src/index.js';

RuleTester.describe = describe;
RuleTester.it = it;

const tester = new RuleTester({
  languageOptions: {
    parser: tsParser,
    parserOptions: { ecmaVersion: 2022, sourceType: 'module', ecmaFeatures: { jsx: true } },
  },
});

const { rules } = plugin;

tester.run('api-no-domain-depends-infra', rules['api-no-domain-depends-infra'], {
  valid: [
    {
      code: "import type { Todo } from './Todo';",
      filename: '/repo/src/domain/interfaces/ITodoRepository.ts',
    },
    {
      code: "import { rule } from './my-application-helper';",
      filename: '/repo/src/domain/entities/Todo.ts',
    },
  ],
  invalid: [
    {
      code: "import type { Context } from 'hono';",
      filename: '/repo/src/domain/entities/Todo.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import type { TodoDTO } from '../../application/dto/TodoDTO';",
      filename: '/repo/src/domain/entities/Todo.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
});

tester.run(
  'api-no-application-depends-infra-impl',
  rules['api-no-application-depends-infra-impl'],
  {
    valid: [
      {
        code: "import type { ITodoRepository } from '../../domain/interfaces/ITodoRepository';",
        filename: '/repo/src/application/services/TodoService.ts',
      },
    ],
    invalid: [
      {
        code: "import { repo } from '../../infrastructure/repositories/InMemoryTodoRepository';",
        filename: '/repo/src/application/services/TodoService.ts',
        errors: [{ messageId: 'violation' }],
      },
    ],
  },
);

tester.run('api-no-dto-in-repository', rules['api-no-dto-in-repository'], {
  valid: [
    {
      code: "import type { Todo } from '../entities/Todo';",
      filename: '/repo/src/domain/interfaces/ITodoRepository.ts',
    },
  ],
  invalid: [
    {
      code: "import type { TodoCreateRequestDTO } from '../../application/dto/TodoDTO';",
      filename: '/repo/src/domain/interfaces/ITodoRepository.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import type { TodoDTO } from '../../application/dto/TodoDTO';",
      filename: '/repo/src/infrastructure/repositories/InMemoryTodoRepository.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
});

tester.run('api-controller-only-valid', rules['api-controller-only-valid'], {
  valid: [
    {
      code: "const body = c.req.valid('json');",
      filename: '/repo/src/presentation/controllers/TodoController.ts',
    },
  ],
  invalid: [
    {
      code: 'const r = schema.safeParse(raw);',
      filename: '/repo/src/presentation/controllers/TodoController.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: 'const q = c.req.query("id");',
      filename: '/repo/src/presentation/controllers/TodoController.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: 'const s = z.object({ id: z.string() });',
      filename: '/repo/src/presentation/controllers/TodoController.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
});

tester.run('api-no-string-error-match', rules['api-no-string-error-match'], {
  valid: [
    {
      code: 'if (e instanceof TodoNotFoundError) {}',
      filename: '/repo/src/presentation/controllers/TodoController.ts',
    },
    {
      code: "expect(err.message === 'ok').toBe(true);",
      filename: '/repo/test/todo.test.ts',
    },
  ],
  invalid: [
    {
      code: "if (e.message === 'not found') {}",
      filename: '/repo/src/presentation/controllers/TodoController.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "if (e.message.includes('UNIQUE')) {}",
      filename: '/repo/src/infrastructure/repositories/TodoRepo.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
});

tester.run('api-no-direct-db-in-presentation', rules['api-no-direct-db-in-presentation'], {
  valid: [
    {
      code: "import type { TodoId1DTO } from '../../application/dto/TodoId1DTO';",
      filename: '/repo/src/presentation/controllers/TodoController.ts',
    },
  ],
  invalid: [
    {
      code: "import { drizzle } from 'drizzle-orm/d1';",
      filename: '/repo/src/presentation/controllers/TodoController.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import { getDb } from '../../infrastructure/db/getDb';",
      filename: '/repo/src/presentation/routes/todos.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
});

tester.run('common-no-as-any', rules['common-no-as-any'], {
  valid: [
    { code: "const x = ['a'] as const;" },
    { code: 'const y = value as string;' },
    { code: 'const unknownValue = value as unknown;' },
  ],
  invalid: [
    {
      code: 'const z = value as any;',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: 'const z = value as unknown as string;',
      errors: [{ messageId: 'doubleAssertion' }],
    },
    {
      code: 'const z = value as unknown as string as number;',
      errors: [{ messageId: 'doubleAssertion' }],
    },
  ],
});

tester.run('common-no-deep-relative', rules['common-no-deep-relative'], {
  valid: [
    {
      code: "import type { Todo } from '~/features/todos/model/todo';",
      filename: '/repo/app/features/todos/pages/TodoListPage.tsx',
    },
    {
      code: "import type { Todo } from '../../domain/entities/Todo';",
      filename: '/repo/src/application/services/TodoService.ts',
    },
  ],
  invalid: [
    {
      code: "import type { Todo } from '../../model/todo';",
      filename: '/repo/app/features/todos/pages/TodoListPage.tsx',
      errors: [{ messageId: 'violation' }],
    },
  ],
});

tester.run('common-require-import-type', rules['common-require-import-type'], {
  valid: [
    {
      code: "import type { TodoDTO } from '../../application/dto/TodoDTO';",
      filename: '/repo/src/presentation/openapi/todos.ts',
    },
    {
      code: "import { createTodo } from './TodoService';",
      filename: '/repo/src/index.ts',
    },
  ],
  invalid: [
    {
      code: "import { TodoDTO } from '../../application/dto/TodoDTO';",
      filename: '/repo/src/presentation/openapi/todos.ts',
      errors: [{ messageId: 'violation' }],
    },
    {
      code: "import { type Todo } from '../model/todo';",
      filename: '/repo/app/features/todos/hooks/useTodoList.ts',
      errors: [{ messageId: 'violation' }],
    },
  ],
});

test('all rules are registered in configs.recommended', () => {
  const configured = Object.keys(plugin.configs.recommended.rules).filter(key =>
    key.startsWith('arch/'),
  );
  const ruleNames = Object.keys(rules);
  if (configured.length !== ruleNames.length) {
    throw new Error(`Expected ${ruleNames.length} rules, got ${configured.length}`);
  }
  for (const name of ruleNames) {
    if (plugin.configs.recommended.rules[`arch/${name}`] !== 'error') {
      throw new Error(`Missing recommended rule config for arch/${name}`);
    }
  }
});

test('recommended はサイズ上限も配る', () => {
  const rules = plugin.configs.recommended.rules;
  if (!rules['max-lines'] || !rules['max-lines-per-function'] || !rules.complexity) {
    throw new Error('max-lines / max-lines-per-function / complexity が recommended に無い');
  }
});
