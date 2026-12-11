# Type Alias: OptionalKeys\<T\>

> **OptionalKeys**\<`T`\> = `{ [K in keyof T]-?: object extends Pick<T, K> ? K : never }`\[keyof `T`\]

Defined in: [packages/core/src/types.ts:14](https://github.com/laruss/react-text-game/blob/377f8c7244e10dbbed55f714ec153db5596758d0/packages/core/src/types.ts#L14)

## Type Parameters

### T

`T`
