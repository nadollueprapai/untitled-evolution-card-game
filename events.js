const EVENTS = {
    fungal_spores: {
        id: "fungal_spores",
        name: "Fungal Spores",
        description: "All players draw a card and destroy a random card in hand.",
        effects: [
            {
                type: "draw_cards",
                amount: 1
            },
            {
                type: "destroy_random_card",
                amount: 1,
                zone: "hand"
            }
        ]
    },

    global_warming: {
        id: "global_warming",
        name: "Global Warming",
        description: "All cards in play have a 10% chance to be destroyed.",
        effects: [
            {
                type: "destroy_chance",
                chance: 10
            }
        ]
    },

    showers: {
        id: "showers",
        name: "Showers",
        description: "Players gain 1 energy this turn.",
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
        description: "Drawing costs 1 more energy this turn.",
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
        description: "Players lose 1 energy this turn.",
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
        description: "Players randomly draw or destroy cards until they have 5 cards in hand.",
        effects: [
            {
                type: "set_hand_size",
                handSize: 5
            }
        ]
    }
};
