import { docsUrl } from './_helper.js';

const SOLUTION =
  'as any / as unknown as で境界を潰すな。外部形式は unknown で受け、型ガードか mapper で変換せよ。';

/** unknown を経由した二重断言を検出する */
function hasUnknownAssertion(node) {
  let current = node.expression;
  while (current?.type === 'TSAsExpression') {
    if (current.typeAnnotation?.type === 'TSUnknownKeyword') return true;
    current = current.expression;
  }
  return false;
}

/** common-no-as-any: as any と as unknown as 禁止。as const など必要な断言は許可 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'as any と as unknown as の二重断言禁止',
      url: docsUrl('common-no-as-any'),
      solution: SOLUTION,
    },
    messages: {
      violation: `as any 禁止。${SOLUTION}`,
      doubleAssertion: `as unknown as による二重断言禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    return {
      TSAsExpression(node) {
        if (node.typeAnnotation?.type === 'TSAnyKeyword') {
          context.report({ node, messageId: 'violation' });
          return;
        }
        // unknown を経由した二重断言は as any と同じく境界を潰す。
        // 連続した断言では最も外側だけで1回報告する
        if (node.parent?.type === 'TSAsExpression') return;
        if (hasUnknownAssertion(node)) {
          context.report({ node, messageId: 'doubleAssertion' });
        }
      },
    };
  },
};
