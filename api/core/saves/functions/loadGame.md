# Function: loadGame()

> **loadGame**(`slot`): `Promise`\<[`GameSave`](../interfaces/GameSave.md) \| `undefined`\>

Defined in: [packages/core/src/saves/db.ts:279](https://github.com/laruss/react-text-game/blob/a0a4e4cccc9f5ba034fb31772883550cc657ba05/packages/core/src/saves/db.ts#L279)

Load the save occupying a slot

## Parameters

### slot

Slot to read, *not* [GameSave.id](../interfaces/GameSave.md#id)

`string` | `number`

## Returns

`Promise`\<[`GameSave`](../interfaces/GameSave.md) \| `undefined`\>

Promise<GameSave | undefined> - The save data or undefined if the slot is empty
