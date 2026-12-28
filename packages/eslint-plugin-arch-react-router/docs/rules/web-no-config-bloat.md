# web-no-config-bloat

configはenvのみ許可。案件固有は持ち込むな。

## 直し方

`app/config/` は `env.ts` のみ許可する。案件固有の設定は削除するか利用側の設定へ移し、参照箇所を書き換える。
