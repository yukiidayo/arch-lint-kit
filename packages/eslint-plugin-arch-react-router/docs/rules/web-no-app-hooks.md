# web-no-app-hooks

app/hooks禁止。feature hooksに寄せよ。

## 直し方

feature固有のhookは `app/features/<feature>/hooks/` へ、汎用primitivesは `app/components/ui/` へ移す。`app/hooks/` への参照は移設先に書き換える。
