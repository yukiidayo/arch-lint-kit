// helper: 対象ファイルの判定と import source の検査
import { existsSync } from 'node:fs';
import { dirname, join, posix, relative, sep } from 'node:path';

// 判定は「アプリのルートからの相対パス」で行う。
// 絶対パスの部分一致だと、親ディレクトリ名が app のときに別アプリへ誤爆するため。
const cache = new Map();

function findRoot(file) {
  let dir = dirname(file);
  while (true) {
    if (existsSync(join(dir, 'package.json'))) return dir;
    const parent = dirname(dir);
    if (parent === dir) break;
    dir = parent;
  }
  // package.json を持たない仮想パス (テスト等) は src/ か app/ の手前をルートとみなす
  const anchor = Math.max(file.lastIndexOf('/src/'), file.lastIndexOf('/app/'));
  return anchor === -1 ? dirname(file) : file.slice(0, anchor);
}

export function relPath(context) {
  const file = context.filename.replace(/\\/g, '/');
  const cached = cache.get(file);
  if (cached) return cached;
  const rel = relative(findRoot(file), file).split(sep).join('/');
  cache.set(file, rel);
  return rel;
}

export function isIn(path, part) {
  const needle = part.replace(/^\/+/, '');
  return path === needle || path.startsWith(needle) || path.includes('/' + needle);
}

export function isInDir(path, dir) {
  const needle = dir.replace(/\/+$/, '');
  return path === needle || path.startsWith(`${needle}/`);
}

/** `~/*` alias または相対 import をアプリルート基準のパスへ解決する。外部パッケージは null */
export function resolveFromRoot(relFile, source) {
  if (source.startsWith('~/')) return posix.normalize(`app/${source.slice(2)}`);
  if (!source.startsWith('.')) return null;
  const base = posix.dirname(`/${relFile}`);
  return posix.normalize(posix.join(base, source)).replace(/^\/+/, '');
}

export function reportOnImport(context, node, pattern, messageId, data) {
  const source = node.source && node.source.value;
  if (typeof source !== 'string') return;
  if (pattern.test(source)) {
    context.report({ node: node.source, messageId, data: { source, ...data } });
  }
}

const DOCS_BASE_URL =
  'https://github.com/yukiidayo/arch-lint-kit/blob/main/packages/eslint-plugin-arch-react-router/docs/rules';

export function docsUrl(ruleName) {
  return `${DOCS_BASE_URL}/${ruleName}.md`;
}
