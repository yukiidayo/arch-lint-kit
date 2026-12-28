import { docsUrl, relPath, isIn, reportOnImport } from './_helper.js';

const SOLUTION = 'Repositoryの入出力はdomain型にし、DTO⇔domain変換は application service で行え。';

/** api-no-dto-in-repository: RepositoryはDTOを受け取らない */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: 'RepositoryはDTOを受け取らない',
      url: docsUrl('api-no-dto-in-repository'),
      solution: SOLUTION,
    },
    messages: {
      violation: `RepositoryでDTO "{{source}}" をimport禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context);
    const isRepo =
      isIn(filename, 'domain/interfaces/') || isIn(filename, 'infrastructure/repositories/');
    if (!isRepo) return {};
    return {
      ImportDeclaration(node) {
        reportOnImport(context, node, /(^|\/)(application\/)?dto(\/|$)/, 'violation');
      },
    };
  },
};
