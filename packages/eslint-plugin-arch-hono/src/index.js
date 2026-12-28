import apiNoDomainDependsInfra from './rules/api-no-domain-depends-infra.js';
import apiNoApplicationDependsInfraImpl from './rules/api-no-application-depends-infra-impl.js';
import apiNoDtoInRepository from './rules/api-no-dto-in-repository.js';
import apiControllerOnlyValid from './rules/api-controller-only-valid.js';
import apiNoStringErrorMatch from './rules/api-no-string-error-match.js';
import apiNoDirectDbInPresentation from './rules/api-no-direct-db-in-presentation.js';
import commonNoDeepRelative from './rules/common-no-deep-relative.js';
import commonRequireImportType from './rules/common-require-import-type.js';
import commonNoAsAny from './rules/common-no-as-any.js';

export const rules = {
  'api-no-domain-depends-infra': apiNoDomainDependsInfra,
  'api-no-application-depends-infra-impl': apiNoApplicationDependsInfraImpl,
  'api-no-dto-in-repository': apiNoDtoInRepository,
  'api-controller-only-valid': apiControllerOnlyValid,
  'api-no-string-error-match': apiNoStringErrorMatch,
  'api-no-direct-db-in-presentation': apiNoDirectDbInPresentation,
  'common-no-deep-relative': commonNoDeepRelative,
  'common-require-import-type': commonRequireImportType,
  'common-no-as-any': commonNoAsAny,
};

const plugin = { rules, configs: {} };

const recommendedRules = Object.fromEntries(
  Object.keys(rules).map(name => [`arch/${name}`, 'error']),
);

// 肥大化はAIが最も増やしやすい負債。ルール本体ではなく recommended で標準の上限を配る
const sizeLimits = {
  'max-lines': ['error', { max: 200, skipBlankLines: true, skipComments: true }],
  'max-lines-per-function': ['error', { max: 80, skipBlankLines: true, skipComments: true }],
  complexity: ['error', 10],
};

plugin.configs.recommended = {
  plugins: { arch: plugin },
  rules: { ...recommendedRules, ...sizeLimits },
};

export const configs = plugin.configs;
export default plugin;
