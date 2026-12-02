const EVENTS = {
    fungal_spores: {
        id: "fungal_spores",
        name: "Fungal Spores",
        quote: "placeholder",
        description: "When this event begins, each player draws 2 cards and destroys a random card in hand.",
        effects: [
            {
                type: "draw_cards",
                amount: 2
            },
            {
                type: "destroy_random_card",
                amount: 1,
                zone: "hand"
            }
        ]
    },

    age_of_dragons: {
        id: "age_of_dragons",
        name: "Age Of Dragons",
        quote: "placeholder",
        description: "When this event begins, each player draws 3 cards.",
        effects: [
            {
                type: "draw_cards",
                amount: 3
            },
        ]
    },

    global_warming: {
        id: "global_warming",
        name: "Global Warming",
        quote: "placeholder",
        description: "When this event begins, each card in play has a 10% chance of being destroyed.",
        effects: [
            {
                type: "destroy_chance",
                chance: 10
            }
        ]
    },

    glacial_shift: {
        id: "glacial_shift",
        name: "Glacial Shift",
        quote: "placeholder",
        description: "Cards cost 1 more DNA to play while this event is in play.",
        effects: [
            {
                type: "modify_turn",
                cardCost: 1
            }
        ]
    },

    showers: {
        id: "showers",
        name: "Showers",
        quote: "placeholder",
        description: "Players gain 1 energy at the start of each turn while this event is in play.",
        effects: [
            {
                type: "modify_turn",
                energy: 1
            }
        ]
    },

    caverns: {
        id: "caverns",
        name: "Caverns",
        quote: "placeholder",
        description: "Drawing costs 1 more energy while this event is in play.",
        effects: [
            {
                type: "modify_turn",
                drawCost: 1
            }
        ]
    },

    depression: {
        id: "depression",
        name: "Depression",
        quote: "placeholder",
        description: "Players lose 1 energy at the start of each turn while this event is in play.",
        effects: [
            {
                type: "modify_turn",
                energy: -1
            }
        ]
    },

    volcanic_eruption: {
        id: "volcanic_eruption",
        name: "Volcanic Eruption",
        quote: "placeholder",
        description: "When this event begins, players draw or destroy random cards until each has 5 cards in hand.",
        effects: [
            {
                type: "set_hand_size",
                handSize: 5
            }
        ]
    },

    prosperity: {
        id: "prosperity",
        name: "Prosperity",
        quote: "placeholder",
        description: "Placeholder event.",
        effects: []
    },

    lunar_eclipse: {
        id: "lunar_eclipse",
        name: "Lunar Eclipse",
        quote: "placeholder",
        description: "Placeholder event.",
        effects: []
    },

    lunar_retreat: {
        id: "lunar_retreat",
        name: "Lunar Retreat",
        quote: "placeholder",
        description: "Placeholder event.",
        effects: []
    },

    enlightenment: {
        id: "enlightenment",
        name: "Enlightenment",
        quote: "placeholder",
        description: "Players draw an additional card whenever they draw while this event is in play.",
        effects: [
            {
                type: "modify_turn",
                drawBonus: 1
            }
        ]
    },

    asteroid: {
        id: "asteroid",
        name: "Asteroid",
        quote: "placeholder",
        description: "When this event begins, there is a 50% chance to destroy the highest-power card on each side.",
        effects: [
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
        ]
    },

    overpopulation: {
        id: "overpopulation",
        name: "Overpopulation",
        quote: "placeholder",
        description: "Placeholder event.",
        effects: []
    }
};
