# common-no-as-any

`as any` と `as unknown as` の二重断言で型を潰さない。`as const` や既知の型への断言は許可する。

```ts
// NG
const todo = input as any;
const bad = input as unknown as Todo;

// OK
const todo = toTodo(input as TodoDto);
const raw = input as unknown;
```

## 直し方

外部から来る値は `unknown` で受けて型ガードか mapper で変換する。`unknown` を経由した二重断言は境界を消すのと同じなので、型ガードを書くか、受け取る型の定義を直す。どうしても断言が要るなら、なぜ安全かを型で表す。
