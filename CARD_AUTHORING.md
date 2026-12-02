# Card Authoring Guide

This guide explains how to add cards and compose effects in [`cards.js`](./cards.js).
Card definitions are data: `game.js` creates card instances from them, while
[`effects.js`](./effects.js) and [`targeting.js`](./targeting.js) resolve their
effects.

## Add a card

Add a uniquely named entry to the `CARDS` object. Use the same value for the
entry key and `id`:

```js
new_card: {
    id: "new_card",
    name: "New Card",
    cost: 2,
    power: 3,
    quote: "Optional flavor text.",
    description: "Optional rules text.",
    effects: []
},
```

Required fields are `id`, `name`, `cost`, and `power`. The card's starting
power becomes its instance property `basePower`. `quote`, `description`, and
`effects` are optional; missing quote and description display as empty quote
and "No description." respectively. Keep the JavaScript object syntax valid,
including commas between card entries.

An effect has a trigger and an effect type, with additional fields depending on
the type:

```js
{
    trigger: "on_play",
    type: "draw_cards",
    amount: 1
}
```

Put each effect in the card's `effects` array. Multiple effects on one card
can have different triggers.

## Triggers

| Trigger | When it runs |
| --- | --- |
| `on_play` | When the card is played from pending into play. |
| `on_draw` | When the card is drawn into its owner's hand. |
| `on_destroy` | When the card moves from play to the destroyed zone. |
| `on_turn_end` | At turn resolution, for cards still active. |
| `on_turn_start` | At the start of the turn, after its event resolves. |
| `on_card_played` | When another card is played; a card does not get this trigger for its own play. |
| `ongoing` | Not a one-time event. Used for `scale_power`, `power_protection`, and `destruction_protection` effects while the source card is active. |

For example, this card draws one card when drawn:

```js
{
    id: "curious",
    name: "Curious",
    cost: 1,
    power: 1,
    description: "When drawn: Draw another card.",
    effects: [
        { trigger: "on_draw", type: "draw_cards", amount: 1 }
    ]
}
```

And this one has an effect when destroyed:

```js
{
    id: "last_gasp",
    name: "Last Gasp",
    cost: 2,
    power: 2,
    description: "When destroyed: Draw a card.",
    effects: [
        { trigger: "on_destroy", type: "draw_cards", amount: 1 }
    ]
}
```

`on_draw` and `on_destroy` depend on the card being moved with the game's draw
and destroy actions. Moving a card by another route does not necessarily fire
those triggers. `on_turn_end` effects run before the next turn's cards are
drawn.

## Targeting cards

Effects that act on cards use a `target` configuration:

```js
target: {
    owner: "enemy",
    zones: ["active"],
    selection: "random",
    count: 1
}
```

Target options:

| Field | Values and behavior |
| --- | --- |
| `owner` | `self`, `enemy`, or `both`. Defaults to `enemy`. |
| `zones` | Any combination of `hand`, `active`, `deck`, and `destroyed`. Defaults to `["active"]`. |
| `selection` | `all`, `random`, `highest_power`, `lowest_power`, `top`, or `bottom`. Defaults to `random`. |
| `count` | Number selected for non-`all` selections. Defaults to 1. Random selection picks unique cards; power selection ranks current power and randomizes ties. `top` and `bottom` choose one card from the first or last position in the candidate list. |
| `filter` | Optional numeric-property filter, described below. |

For example, reduce up to two random enemy cards in play:

```js
{
    trigger: "on_play",
    type: "reduce_power",
    amount: 2,
    target: {
        owner: "enemy",
        zones: ["active"],
        selection: "random",
        count: 2
    }
}
```

`all` ignores `count`. For `destroy_card` and `transfer_power`, the handler
acts on the first selected card, so use a single-target selection for those
effect types.

### Filter target cards

Filters compare numeric card properties. Card instances expose numeric
properties including `cost`, `basePower`, `powerModifier`, and `powerBoost`.
Write a leaf filter as:

```js
filter: {
    property: "basePower",
    operator: "gte",
    value: 3
}
```

Supported comparison operators are:

| Operator | Meaning |
| --- | --- |
| `gt` | Greater than |
| `gte` | Greater than or equal to |
| `lt` | Less than |
| `lte` | Less than or equal to |
| `eq` | Equal to |
| `neq` | Not equal to |

Combine leaf filters with `and` or `or`. Conditions can be nested:

```js
filter: {
    operator: "and",
    conditions: [
        { property: "cost", operator: "gte", value: 4 },
        {
            operator: "or",
            conditions: [
                { property: "basePower", operator: "gte", value: 3 },
                { property: "powerModifier", operator: "gt", value: 0 }
            ]
        }
    ]
}
```

This selects cards costing at least 4 **and** either having base power at
least 3 **or** a positive power modifier. The same filters work for counting
cards in an amount, not just for selecting effect targets.

## Effect amounts that count cards

Most amount-based effects accept either a number or a target count:

```js
amount: {
    type: "target_count",
    target: {
        owner: "self",
        zones: ["hand"],
        filter: {
            property: "cost",
            operator: "gte",
            value: 4
        }
    }
}
```

At the moment the effect resolves, this counts cards matching the target
configuration. The count target uses the same `owner`, `zones`, and `filter`
options as ordinary targeting; it counts all matches regardless of `selection`
or `count`.

This complete example gives each of your cards in play power equal to the
number of cards in your hand that cost 4 or more **or** have base power 3 or
more:

```js
{
    id: "hand_insight",
    name: "Hand Insight",
    cost: 3,
    power: 2,
    description: "End of turn: Give your cards in play power equal to the number of cards in your hand that cost 4 or more or have 3 or more base power.",
    effects: [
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
    ]
}
```

Change `operator: "or"` to `operator: "and"` if cards must satisfy both
conditions. A filter on the effect's `target` instead controls which cards
receive the effect:

```js
{
    trigger: "on_turn_end",
    type: "add_power",
    amount: 1,
    target: {
        owner: "self",
        zones: ["active"],
        selection: "all",
        filter: { property: "basePower", operator: "gte", value: 3 }
    }
}
```

## Conditions and random rolls

Add a `condition` to an effect to run it only when the condition is true.
Conditions supported by the game:

```js
condition: {
    type: "unspent_energy",
    operator: "gte",
    value: 2
}
```

`unspent_energy` compares the effect owner's current energy. It defaults to
`operator: "gt"` and `value: 0`.

`hand_count` compares the owner's current hand size, and `active_card_count`
compares the number of that owner's cards in play. Both default to `gte` and
zero.

Roll conditions use a die with at least two sides. The default die is a d20;
the operator defaults to `gt`:

```js
condition: {
    type: "roll",
    sides: 20,
    operator: "gte",
    value: 15
}
```

For example, destroy one random enemy card on a d20 roll of 15 or more:

```js
{
    trigger: "on_turn_end",
    type: "destroy_card",
    condition: {
        type: "roll",
        sides: 20,
        operator: "gte",
        value: 15
    },
    target: {
        owner: "enemy",
        zones: ["active"],
        selection: "random",
        count: 1
    }
}
```

## Supported effect types

| Type | Fields and behavior |
| --- | --- |
| `draw_cards` | `amount`; draws that many cards, stopping when the deck is empty. |
| `modify_energy` | `amount` and `duration` (`this_turn`, `permanent`, or `next_turn`); changes energy now, future turn energy, or next turn's energy respectively. `{ type: "unspent_energy" }` uses the owner's remaining energy as the amount. |
| `add_power` | `amount`, `target`; adds power. `target: "self"` applies to the source card. |
| `boost_power` | `amount`, `target`, optional `excludeSelf`; adds power to selected cards. It currently uses the same stored power modifier as `add_power` and does not expire automatically. |
| `reduce_power` | `amount`, `target`, optional `excludeSelf`; reduces selected cards, capped at their current power. Power protection is checked first. |
| `transfer_power` | `amount`, `target`; steals up to that much power from the first selected card and gives it to the source. Power protection is checked first. |
| `heal_power` | `amount`, `target`; restores lost power up to each target's base power. |
| `destroy_card` | `target`; destroys the first selected active card unless destruction protection succeeds. |
| `add_cards` | `target`; moves selected cards into play. This is not the same as playing a card and does not itself run `on_play`. |
| `summon_cards` | `source: "specific"` and `cards: ["card_id", ...]`; creates listed cards in play and runs their on-play effects. |
| `multiple` | `effects`; runs a list of nested effects, each of which can have its own `condition`. |
| `scale_power` | `trigger: "ongoing"`, `amount`, and scaling fields; adds calculated power while the source is active. See below. |
| `power_protection` | `trigger: "ongoing"`, optional `chance` from 0 to 100, and `target`; chance to resist power reduction. |
| `destruction_protection` | `trigger: "ongoing"`, optional `chance` from 0 to 100, and `target`; chance to resist destruction. |

Protection defaults to a 100% chance when `chance` is omitted. Use
`target: "self"` to protect only the source card; a target configuration can
protect multiple cards. Add `excludeSelf: true` to exclude the source from
that target set. Protection is rolled when a card would be harmed, not once
per turn.

### Compose multiple effects

`multiple` is useful when one condition should gate several effects. Nested
effects use the same types and may also have their own conditions:

```js
{
    trigger: "on_turn_end",
    type: "multiple",
    condition: {
        type: "roll",
        sides: 20,
        operator: "gt",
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

This is the pattern used by Gamma: one successful roll gates both nested
effects. The source card is excluded from the reduction while other active
cards on both sides are affected.

Events can use the same structure. Asteroid uses one roll condition to gate
two independent `destroy_card` effects, selecting the highest-power active
card from each side:

```js
{
    type: "multiple",
    condition: {
        type: "roll",
        sides: 100,
        operator: "lte",
        value: 50
    },
    effects: [
        {
            type: "destroy_card",
            target: {
                owner: "self",
                zones: ["active"],
                selection: "highest_power",
                count: 1
            }
        },
        {
            type: "destroy_card",
            target: {
                owner: "enemy",
                zones: ["active"],
                selection: "highest_power",
                count: 1
            }
        }
    ]
}
```

### Summon cards

Use the card's `id` in the `cards` list. Each summoned card is created in play,
gets added to play order, and runs its `on_play` effects:

```js
{
    trigger: "on_play",
    type: "summon_cards",
    source: "specific",
    cards: ["bipedalism", "carnivory", "claws"]
}
```

Theropod uses this pattern.

## Ongoing power scaling

An ongoing `scale_power` effect changes the card's calculated power without
changing its base power. Its `amount` is the multiplier for the scale value:

```js
{
    trigger: "ongoing",
    type: "scale_power",
    amount: 1,
    scaleType: "target_count",
    countTargets: {
        owner: "both",
        zones: ["hand"],
        selection: "all"
    }
}
```

Supported `scaleType` values:

| `scaleType` | Additional fields | Calculated scale value |
| --- | --- | --- |
| `target_count` | `countTargets`, optional `excludeSelf` | Number of selected cards. Set `countTargets.selection` to `all` to count every match; it accepts target filters. |
| `target_power` | `countTargets`, optional `excludeSelf` | Sum of current power for matching cards. |
| `stat_count` | `stat` | Numeric game statistic, currently `totalCardsPlayed`, `playerCardsPlayed`, `enemyCardsPlayed`, `playerCardsDrawn`, and `enemyCardsDrawn`. |

For example, Intestines gains 1 power for each other friendly card in play:

```js
{
    trigger: "ongoing",
    type: "scale_power",
    amount: 1,
    scaleType: "target_count",
    countTargets: {
        owner: "self",
        zones: ["active"],
        selection: "all"
    },
    excludeSelf: true
}
```

Tubular counts cards in both hands; Apex uses `scaleType: "stat_count"` with
`stat: "totalCardsPlayed"`; Mimic uses `scaleType: "target_power"` and
`selection: "highest_power"`.

## Tips and limitations

- Keep the `description` consistent with the effect fields. It is display
  text; the game does not generate it from the effect data.
- Conditions support `roll`, `unspent_energy`, `hand_count`, and
  `active_card_count`. Numeric comparisons on conditions use the same six
  operators as filters.
- A `target_count` amount is calculated once when the effect resolves, before
  its target cards are modified.
- Current power includes base power, modifiers, boosts, and ongoing scaling.
  `basePower` filters always compare against the printed/base power.
- Search existing entries in `cards.js` for a close pattern before composing
  a new effect. The effect registry in `effects.js` is the definitive list of
  implemented effect types.
- Events are defined separately in `events.js`. Event effects resolve in order
  and support the same `condition` and `multiple` composition as card effects.
  Event-specific handlers in `game.js` support `draw_cards`, `modify_turn`,
  `destroy_random_card`, `destroy_chance`, and `set_hand_size`; other effect
  types use the shared effect registry in `effects.js`. In event targets,
  `self` is the player and `enemy` is the opponent. `modify_turn` accepts
  `energy`, `drawCost`, `cardCost`, and `drawBonus` modifiers for the current
  turn. Events begin every three turns and last for those three turns;
  one-shot effects resolve when the event begins, while `modify_turn` effects
  are reapplied at the start of each remaining event turn. Both sides gain one
  permanent energy after turns 3, 6, and 9.
- After editing, run `node --check cards.js`, `node --check events.js`, and
  `node --check effects.js`, then test the card in a game to confirm its
  trigger and targets.
