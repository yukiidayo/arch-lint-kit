# web-no-app-types

app/typesダンプ禁止。model同居が原則。

## 直し方

型は使うfeatureの `model/` に置く。複数featureで共有する型は `app/features/shared/` へ移し、参照パスを書き換える。
