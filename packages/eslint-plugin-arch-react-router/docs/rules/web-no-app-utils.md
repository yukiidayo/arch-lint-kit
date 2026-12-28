# web-no-app-utils

app/utils禁止。lib/configに二分せよ。

## 直し方

`app/utils/` を削除し、技術共通は `app/features/shared/`、環境値は `app/config/env.ts`、その他は `app/lib/` の許可名へ移す。参照パスも書き換える。
