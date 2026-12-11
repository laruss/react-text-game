# Function: describeKind()

> **describeKind**(`value`): `string`

Defined in: [schema.ts:27](https://github.com/laruss/react-text-game/blob/377f8c7244e10dbbed55f714ec153db5596758d0/packages/devtools/src/schema.ts#L27)

Describes a value's kind without recording the value itself.

## Parameters

### value

`unknown`

Any value found in save state

## Returns

`string`

The kind string, e.g. `"number"`, `"object"`, `"array<string>"`

## Example

```typescript
describeKind(7);              // "number"
describeKind(null);           // "null"
describeKind([]);             // "array<unknown>"
describeKind(["a", "b"]);     // "array<string>"
describeKind([1, "a"]);       // "array<mixed>"
```
