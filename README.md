# darwinists
A evolution themed card game.

The browser game is organized into `cards.js` for card definitions,
`effects.js` for effect resolution, `roll.js` for dice rolls, and `game.js` for
gameplay and rendering.

Effects can include a `condition`. Supported comparison operators are `gt`,
`gte`, `lt`, `lte`, `eq`, and `neq`. For example, an end-of-turn effect that
reduces up to three random enemy cards by 2 power while its owner has energy:

```js
{
    trigger: "on_turn_end",
    type: "reduce_power",
    amount: 2,
    condition: { type: "unspent_energy" },
    target: {
        owner: "enemy",
        zones: ["active"],
        selection: "random",
        count: 3
    }
}
```

Roll conditions show the result briefly and log it. This draws a card on a
d20 result greater than 10:

```js
{
    trigger: "on_play",
    type: "draw_cards",
    amount: 1,
    condition: {
        type: "roll",
        sides: 20,
        operator: "gt",
        value: 10
    }
}
```

Use `multiple` to run multiple effects from a single activation.
Nested effects use the same condition and effect formats:

```js
{
    trigger: "on_play",
    type: "multiple",
    condition: {
        type: "roll",
        sides: 20,
        operator: "lt",
        value: 15
    },
    effects: [
        { type: "add_power", amount: 20, target: "self" },
        {
            type: "reduce_power",
            amount: 10,
            excludeSelf: true,
            target: {
                owner: "both",
                zones: ["active"],
                selection: "all"
            }
        }
    ]
}
```
