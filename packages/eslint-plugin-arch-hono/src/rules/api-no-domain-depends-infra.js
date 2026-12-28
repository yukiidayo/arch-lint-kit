import { docsUrl, relPath, isIn, reportOnImport } from './_helper.js';

const SOLUTION = 'domainから他層importを消し、契約は domain/interfaces に定義してDIで注入せよ。';

/**
 * api-no-domain-depends-infra
 * domainは他層・FWに依存しない。
 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'domainはapplication/infrastructure/presentation/hono/drizzleに依存禁止',
      url: docsUrl('api-no-domain-depends-infra'),
      solution: SOLUTION,
    },
    messages: {
      violation: `domain層から "{{source}}" をimport禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context);
    if (!isIn(filename, 'src/domain/')) return {};
    return {
      ImportDeclaration(node) {
        reportOnImport(
          context,
          node,
          /(^|\/)(application|infrastructure|presentation)(\/|$)|^hono(\/|$)|^@hono\/|^drizzle(-orm)?(\/|$)/,
          'violation',
        );
      },
    };
  },
};
