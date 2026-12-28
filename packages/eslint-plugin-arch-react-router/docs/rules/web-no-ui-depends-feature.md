# web-no-ui-depends-feature

## なぜ落とすか

共有UIが他featureを知ると汎用でなくなる。逆流禁止。

このルールは共有UIの置き場所をハードコードしない。ルート設定の `files` で適用対象を決める。既定の `configs.recommended` では `app/components/ui/**/*.{ts,tsx}` に限定して有効になる。

## 悪い例

`app/components/ui` やルート設定で指定した共有UIディレクトリから他featureをimport / re-exportする。

```ts
// app/components/ui/QuotaMark.tsx
import type { QuotaProviderId } from '~/features/shell/model/quota/quotaTypes';
```

```ts
// app/features/design-system/components/QuotaMark.tsx
export { TodoList } from '~/features/todos/components/TodoList';
```

## 良い例

共有UIはprimitivesのみ。feature固有の型やdomain値はpropsで受け取る。自分が属するfeature内の参照は許可する。

```ts
export function QuotaMark({ id }: { id: string }) {}
```

## 直し方

feature固有の依存を共有UIから消し、features側へ戻す。値はpropsで受け取り、他featureの型・store・componentをimport / re-exportしない。

## 独自の共有UI置き場を使う場合

ルール本体はfeature相対で判定するだけなので、ルート設定で対象ファイルにルールを追加する。

```js
{
  files: ['app/features/design-system/**/*.{ts,tsx}'],
  rules: { 'arch/web-no-ui-depends-feature': 'error' },
}
```
