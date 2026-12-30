# Variable: mapHelpers

> `const` **mapHelpers**: [`MapHelpers`](../type-aliases/MapHelpers.md)

Defined in: [packages/core/src/passages/interactiveMap/helpers.ts:228](https://github.com/laruss/react-text-game/blob/e8b15ab24f58b1c554d8485204391aea96e3a3b1/packages/core/src/passages/interactiveMap/helpers.ts#L228)

Interactive map hotspot builders.

Normally received as the first argument of a [defineInteractiveMap](../functions/defineInteractiveMap.md)
content callback. Import it directly when a map is split across several files
and the helpers are needed outside of the callback body.

## Example

```typescript
import { defineInteractiveMap, mapHelpers } from '@react-text-game/core';

const townHotspots = () => [
  mapHelpers.label('Inn', {
    position: { x: 20, y: 30 },
    action: mapHelpers.jump('inn')
  })
];

defineInteractiveMap('world', () => townHotspots(), { image: '/world.jpg' });
```
