# untitled-evolution-card-game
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

Target configurations can filter cards by numeric properties using `gt`,
`gte`, `lt`, `lte`, `eq`, and `neq`. Combine filters with `and` or `or`.
Effect amounts can count the filtered cards. This gives each friendly card in
play power equal to the number of cards in your hand that cost at least 4 or
have base power at least 3:

```js
{
    trigger: "on_turn_end",
    type: "add_power",
    amount: {
        type: "target_count",
        target: {
            owner: "self",
            zones: ["hand"],
            filter: {
                operator: "or",
                conditions: [
                    { property: "cost", operator: "gte", value: 4 },
                    { property: "basePower", operator: "gte", value: 3 }
                ]
            }
        }
    },
    target: {
        owner: "self",
        zones: ["active"],
        selection: "all"
    }
}
```

Use `operator: "and"` to require every condition to match. The same filter
format works when selecting effect targets directly, for example to give power
to friendly cards with base power at least 3:

```js
{
    trigger: "on_turn_end",
    type: "add_power",
    amount: 1,
    target: {
        owner: "self",
        zones: ["active"],
        selection: "all",
        filter: {
            property: "basePower",
            operator: "gte",
            value: 3
        }
    }
}
```
