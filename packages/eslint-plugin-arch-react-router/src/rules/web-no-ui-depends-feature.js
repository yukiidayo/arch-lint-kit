import { docsUrl, relPath, resolveFromRoot } from './_helper.js';

const SOLUTION =
  '共有UIは domain なし primitives にし、domain や表示データは props で受け取れ。自分が属する feature 以外を import / re-export するな。';

/** 解決後の import 先がどの feature に属するか。feature 外なら null */
function targetFeature(filename, source) {
  const resolved = resolveFromRoot(filename, source);
  const match = resolved?.match(/^app\/features\/([^/]+)(?:\/|$)/);
  return match ? match[1] : null;
}

/** ファイルが属する feature。app/features/<feature>/ の外なら null */
function currentFeature(filename) {
  const match = filename.match(/^app\/features\/([^/]+)(?:\/|$)/);
  return match ? match[1] : null;
}

/**
 * web-no-ui-depends-feature: 共有UIから他featureへの依存禁止。
 * 適用範囲はルート設定の files で決める（ルール側でUI置き場の名前を固定しない）。
 */
export default {
  meta: {
    type: 'problem',
    docs: {
      description: '共有UIから他feature参照禁止',
      url: docsUrl('web-no-ui-depends-feature'),
      solution: SOLUTION,
    },
    messages: {
      violation: `共有UIからfeature "{{source}}" 参照禁止。${SOLUTION}`,
    },
    schema: [],
  },
  create(context) {
    const filename = relPath(context);
    const ownFeature = currentFeature(filename);

    const checkSource = node => {
      const source = node.source && node.source.value;
      if (typeof source !== 'string') return;
      const feature = targetFeature(filename, source);
      if (!feature || feature === ownFeature) return;
      context.report({ node: node.source, messageId: 'violation', data: { source } });
    };

    return {
      ImportDeclaration: checkSource,
      ExportNamedDeclaration: checkSource,
      ExportAllDeclaration: checkSource,
      ImportExpression: checkSource,
    };
  },
};
