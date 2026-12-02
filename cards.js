
const CARDS = {
    scutes: {
        id: "scutes",
        name: "Scutes",
        cost: 1,
        power: 2,
        quote: "Maybe one day I'll have a shell, but for now this will have to do."
    },

    bipedalism: {
        id: "bipedalism",
        name: "Bipedalism",
        cost: 1,
        power: 2,
        quote: "A simple locomotion trait."
    },

    carnivory: {
        id: "carnivory",
        name: "Carnivory",
        cost: 1,
        power: 2,
        quote: "I'll stick with this hamburger."
    },

    claws: {
        id: "claws",
        name: "Claws",
        cost: 1,
        power: 3,
        quote: "Sharp!",
        description: "On play: Reduce a random enemy card's power by 1.",
        effects: [
            {
                trigger: "on_play",
                type: "reduce_power",
                amount: 1,
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "random",
                    count: 1
                }
            }
        ]
    },

    talons: {
        id: "talons",
        name: "Talons",
        cost: 1,
        power: 2,
        quote: "Claws but for birds.",
        description: "On play: Reduce a random enemy card's power by 2.",
        effects: [
            {
                trigger: "on_play",
                type: "reduce_power",
                amount: 2,
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "random",
                    count: 1
                }
            }
        ]
    },

    feathers: {
        id: "feathers",
        name: "Feathers",
        cost: 2,
        power: 2,
        quote: "Good for warmth and potentially flight.",

        effects: [
            {
                trigger: "on_play",
                type: "draw_cards",
                amount: 1
            }
        ]
    },

    fangs: {
        id: "fangs",
        name: "Fangs",
        cost: 2,
        power: 4,
        quote: "Fit for a hunter.",
    },

    thick_hide: {
        id: "thick_hide",
        name: "Thick Hide",
        cost: 2,
        power: 3,
        quote: "This might make those claws hurt less.",
        description: "Your cards in play have a 10% chance to resist power reduction.",

        effects: [
            {
                trigger: "ongoing",
                type: "power_protection",
                chance: 10,
                target: {
                    owner: "self",
                    zones: ["active"],
                    selection: "all"
                }
            }
        ]
    },

    galvanized: {
        id: "galvanized",
        name: "Galvanized",
        cost: 4,
        power: 4,
        quote: "Scratch-resistant.",
        description: "Your cards in play have a 50% chance to resist power reduction.",
        effects: [
            {
                trigger: "ongoing",
                type: "power_protection",
                chance: 50,
                target: {
                    owner: "self",
                    zones: ["active"],
                    selection: "all"
                }
            }
        ]
    },

    osteoderms: {
        id: "osteoderms",
        name: "Osteoderms",
        cost: 2,
        power: 3,
        quote: "",
        description: "Your other cards in play have a 10% chance to resist destruction.",
        effects: [
            {
                trigger: "ongoing",
                type: "destruction_protection",
                chance: 10,
                excludeSelf: true,
                target: {
                    owner: "self",
                    zones: ["active"],
                    selection: "all"
                }
            }
        ]
    },

    carapace: {
        id: "carapace",
        name: "Carapace",
        cost: 4,
        power: 4,
        quote: "",
        description: "Your other cards in play have a 50% chance to resist destruction.",
        effects: [
            {
                trigger: "ongoing",
                type: "destruction_protection",
                chance: 50,
                excludeSelf: true,
                target: {
                    owner: "self",
                    zones: ["active"],
                    selection: "all"
                }
            }
        ]
    },

    regeneration: {
        id: "regeneration",
        name: "Regeneration",
        cost: 5,
        power: 3,
        quote: "",
        description: "End of turn: Restore 1 lost power to all your cards in play.",

        effects: [
            {
                trigger: "on_turn_end",
                type: "heal_power",
                target: {
                    owner: "self",
                    zones: ["active"],
                    selection: "all"
                },
                amount: 1
            }
        ]
    },

    hazardous: {
        id: "hazardous",
        name: "Hazardous",
        cost: 5,
        power: 1,
        quote: "",
        description: "End of turn: Reduce your opponent's cards power by 1.",

        effects: [
            {
                trigger: "on_turn_end",
                type: "reduce_power",
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "all"
                },
                amount: 1
            }
        ]
    },

    murmuration: {
        id: "murmuration",
        name: "Murmuration",
        cost: 3,
        power: 2,
        quote: "We came to buy the latest release.",
        description: "End of turn: Give all your cards in play power equal to the number of cards in your hand that cost 4 or more or have 3 or more base power.",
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
                                {
                                    property: "cost",
                                    operator: "gte",
                                    value: 4
                                },
                                {
                                    property: "basePower",
                                    operator: "gte",
                                    value: 3
                                }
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
    },

    stinger: {
        id: "stinger",
        name: "Stinger",
        cost: 2,
        power: 3,
        quote: "This is just sharp if you don't have venom.",
        description: "On play: Reduce the highest enemy card's power by 2.",

        effects: [
            {
                trigger: "on_play",
                type: "reduce_power",
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "highest_power",
                    count: 1
                },
                amount: 2
            }
        ]
    },

    thagomizer: {
        id: "thagomizer",
        name: "Thagomizer",
        cost: 3,
        power: 4,
        quote: "These osteoderms are found on some stegosuarians.",
        description: "On play: Steal 2 power from the highest enemy card.",

        effects: [
            {
                trigger: "on_play",
                type: "transfer_power",
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "highest_power",
                    count: 1
                },
                amount: 2
            }
        ]
    },

    intestines: {
        id: "intestines",
        name: "Intestines",
        cost: 1,
        power: 0,
        quote: "",
        description: "Ongoing: Gain 1 power for each other card you played.",

        effects: [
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
        ]
    },

    rocklike: {
        id: "rocklike",
        name: "Rocklike",
        cost: 3,
        power: 4,
        quote: "",
        description: "This card cannot be destroyed.",

        effects: [
            {
                trigger: "ongoing",
                type: "destruction_protection",
                target: "self"
            }
        ]
    },

    catapult: {
        id: "catapult",
        name: "Catapult",
        cost: 4,
        power: 3,
        quote: "",
        description: "End of turn: Roll a d20. On a roll of 15 or higher, destroy a random enemy card.",

        effects: [
            {
                trigger: "on_turn_end",
                type: "condition",
                condition: {
                    type: "roll",
                    sides: 20,
                    operator: "gte",
                    value: 15
                },
                type: "destroy_card",
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "random",
                    count: 1
                }
            }
        ]
    },

    relinquished: {
        id: "relinquished",
        name: "Relinquished",
        cost: 3,
        power: 2,
        quote: "",
        description: "On play: Destroy a random other friendly card. If destroyed, this card gains power equal to that card's power plus 1.",
        effects: [
            {
                trigger: "on_play",
                type: "multiple",
                effects: [
                    {
                        type: "destroy_card",
                        excludeSelf: true,
                        target: {
                            owner: "self",
                            zones: ["active"],
                            selection: "random",
                            count: 1
                        }
                    },
                    {
                        type: "add_power",
                        amount: {
                            type: "previous_target_power",
                            bonus: 1
                        },
                        condition: {
                            type: "previous_effect_succeeded",
                            effectType: "destroy_card"
                        },
                        target: "self"
                    }
                ]
            }
        ]
    },

    galleon: {
        id: "galleon",
        name: "Galleon",
        cost: 3,
        power: 3,
        quote: "It is an eternal ship.",
        description: "Whenever this card gains power from a modifier, it gains 1 additional power. Power boosts do not trigger this effect.",
        effects: [
            {
                trigger: "on_power_modifier",
                type: "add_power",
                amount: 1,
                target: "self"
            }
        ]
    },

    theropod: {
        id: "theropod",
        name: "Theropod",
        cost: 4,
        power: 7,
        quote: "A bundle deal of traits including bipedalism, carnivory, and claws.",
        description: "On play: Summon Bipedalism, Carnivory, and Claws.",
        effects: [
            {
                trigger: "on_play",
                type: "summon_cards",
                source: "specific",
                cards: ["bipedalism", "carnivory", "claws"],

            },
        ]
    },

    mystical: {
        id: "mystical",
        name: "Mystical",
        cost: 4,
        power: 4,
        quote: "",
        description: "On play: Draw 2 cards when played.",

        effects: [
            {
                trigger: "on_play",
                type: "draw_cards",
                amount: 2
            }
        ]
    },

    tubular: {
        id: "tubular",
        name: "Tubular",
        cost: 1,
        power: 0,
        quote: "",
        description: "Ongoing: Has power equal to the number of cards in both hands.",

        effects: [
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
        ]
    },

    apex: {
        id: "apex",
        name: "Apex",
        cost: 5,
        power: 0,
        quote: "",
        description: "Ongoing: Gains 1 power for each card that has been played this game.",
        effects: [
            {
                trigger: "ongoing",
                type: "scale_power",
                amount: 1,

                scaleType: "stat_count",
                stat: "totalCardsPlayed"
            }
        ]
    },
    
    mimic: {
        id: "mimic",
        name: "Mimic",
        cost: 4,
        power: 0,
        quote: "",
        description: "Ongoing: Has power equal to the highest power of all cards in play.",
        effects: [
            {
                trigger: "ongoing",
                type: "scale_power",
                amount: 1,
                scaleType: "target_power",
                countTargets: {
                    owner: "both",
                    zones: ["active"],
                    selection: "highest_power",
                },
                excludeSelf: true
            }
        ]
    },

    telescopic: {
        id: "telescopic",
        name: "Telescopic",
        cost: 3,
        power: 1,
        quote: "",
        description: "End of turn: If you have unspent energy, reduce the highest power enemy card by 5 power.",
        effects: [
            {
                trigger: "on_turn_end",
                type: "reduce_power",
                amount: 5,
                condition: { type: "unspent_energy" },
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "highest_power",
                    count: 1
                }
            }
        ]
    },

    looker: {
        id: "looker",
        name: "Looker",
        cost: 2,
        power: 5,
        quote: "",
        description: "On play: Roll a d20. If you roll higher than 10, draw a card.",
        effects: [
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
        ]
    },

    cleaver: {
        id: "cleaver",
        name: "Cleaver",
        cost: 5,
        power: 7,
        quote: "",
        description: "On play: Roll a d20. On a roll of 5 or more, reduce a random enemy card's power by 3.",
        effects: [
            {
                trigger: "on_play",
                type: "reduce_power",
                amount: 3,
                condition: {
                    type: "roll",
                    sides: 20,
                    operator: "gte",
                    value: 5
                },
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "random",
                    count: 1
                }
            }
        ]
    },

    engineer: {
        id: "engineer",
        name: "Engineer",
        cost: 3,
        power: 2,
        quote: "Let's see what we can do here...",
        description: "End of turn: If you have at least 2 unspent energy, give 3 power to 2 of your cards.",
        effects: [
            {
                trigger: "on_turn_end",
                type: "add_power",
                amount: 3,
                condition: {
                    type: "unspent_energy",
                    operator: "gte",
                    value: 2
                },
                target: {
                    owner: "self",
                    zones: ["active"],
                    selection: "random",
                    count: 2
                }
            }
        ]
    },

    medici: {
        id: "medici",
        name: "Medici",
        cost: 3,
        power: 3,
        quote: "Party time!",
        description: "On play: Roll a d20. On a roll of 5 or higher, give a 10 random friendly cards 2 power.",
        effects: [
            {
                trigger: "on_play",
                type: "add_power",
                amount: 2,
                condition: {
                    type: "roll",
                    sides: 20,
                    operator: "gte",
                    value: 5
                },
                target: {
                    owner: "self",
                    zones: ["active"],
                    selection: "random",
                    count: 10
                }
            }
        ]
    },

    gamma: {
        id: "gamma",
        name: "Gamma",
        cost: 8,
        power: 0,
        quote: "Ionizing radiation is quite a potent.",
        description: "End of turn: Roll a d20. If you roll more than 15, give this card 20 power and reduce all other cards' power by 10.",
        effects: [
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
                    {
                        type: "add_power",
                        amount: 20,
                        target: "self"
                    },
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
        ]
    },

    spherical: {
        id: "spherical",
        name: "Spherical",
        cost: 1,
        power: 2,
        quote: "Round and smooth."
    },

    helical: {
        id: "helical",
        name: "Helical",
        cost: 2,
        power: 3,
        quote: "Coiled and spiraling."
    },

    plush: {
        id: "plush",
        name: "Plush",
        cost: 2,
        power: 3,
        quote: "Soft and cuddly."
    },

    cacao: {
        id: "cacao",
        name: "Cacao",
        cost: 1,
        power: 2,
        quote: "Native to the deep tropical regions of Central and South America."
    },

    chocolate: {
        id: "chocolate",
        name: "Chocolate",
        cost: 2,
        power: 4,
        quote: "Sweet and rich, though it is only chocolate if it contains at least 10% cacao.",
    },

    banana: {
        id: "banana",
        name: "Banana",
        cost: 1,
        power: 2,
        quote: "Potassium."
    },

    bovine: {
        id: "bovine",
        name: "Bovine",
        cost: 4,
        power: 7,
        quote: ""
    },

    equestrian: {
        id: "equestrian",
        name: "Equestrian",
        cost: 3,
        power: 5,
        quote: "Cavalry has arrived."
    },

    quadrapedal: {
        id: "quadrapedal",
        name: "Quadrapedal",
        cost: 1,
        power: 3,
        quote: "Better than bipedalism, right?"
    },

    striped: {
        id: "striped",
        name: "Striped",
        cost: 2,
        power: 3,
        quote: "Striped like a tiger or maybe a zebra."
    },

    streamlined: {
        id: "streamlined",
        name: "Streamlined",
        cost: 3,
        power: 5,
        quote: "Sleek fins."
    },

    aerodynamic: {
        id: "aerodynamic",
        name: "Aerodynamic",
        cost: 3,
        power: 5,
        quote: "Angled wings."
    },

    big: {
        id: "big",
        name: "Big",
        cost: 4,
        power: 7,
        quote: ""
    },

    small: {
        id: "small",
        name: "Small",
        cost: 1,
        power: 2,
        quote: ""
    },

    huge: {
        id: "huge",
        name: "Huge",
        cost: 6,
        power: 11,
        quote: ""
    },

    giant: {
        id: "giant",
        name: "Giant",
        cost: 8,
        power: 15,
        quote: ""
    },

    medium: {
        id: "medium",
        name: "Medium",
        cost: 2,
        power: 4,
        quote: ""
    },

    plastic: {
        id: "plastic",
        name: "Plastic",
        cost: 2,
        power: 3,
        quote: "Made from synthetic materials."
    },

    oily: {
        id: "oily",
        name: "Oily",
        cost: 2,
        power: 3,
        quote: "What a wasteful way to use oil."
    },

    chewy: {
        id: "chewy",
        name: "Chewy",
        cost: 1,
        power: 1,
        quote: "",
        description: "On play: This card gains 1 power.",
        effects: [
            {
                trigger: "on_play",
                type: "add_power",
                amount: 1,
                target: "self"
            }
        ]
    },

    crunchy: {
        id: "crunchy",
        name: "Crunchy",
        cost: 1,
        power: 1,
        quote: "This might break your teeth.",
        description: "On play: Reduce a random enemy card's power by 1.",
        effects: [
            {
                trigger: "on_play",
                type: "reduce_power",
                amount: 1,
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "random",
                    count: 1
                }
            }
        ]
    },

    tender: {
        id: "tender",
        name: "Tender",
        cost: 2,
        power: 2,
        quote: "",
        description: "On play: Restore 1 lost power to your cards in play.",
        effects: [
            {
                trigger: "on_play",
                type: "heal_power",
                amount: 1,
                target: {
                    owner: "self",
                    zones: ["active"],
                    selection: "all"
                }
            }
        ]
    },

    tough: {
        id: "tough",
        name: "Tough",
        cost: 2,
        power: 2,
        quote: "",
        description: "This card has a 25% chance to resist power reduction.",
        effects: [
            {
                trigger: "ongoing",
                type: "power_protection",
                chance: 25,
                target: "self"
            }
        ]
    },

    juicy: {
        id: "juicy",
        name: "Juicy",
        cost: 2,
        power: 2,
        quote: "",
        description: "On play: Draw a card.",
        effects: [
            {
                trigger: "on_play",
                type: "draw_cards",
                amount: 1
            }
        ]
    },

    bitter: {
        id: "bitter",
        name: "Bitter",
        cost: 2,
        power: 3,
        quote: "",
        description: "On play: Reduce the highest power enemy card by 1.",
        effects: [
            {
                trigger: "on_play",
                type: "reduce_power",
                amount: 1,
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "highest_power",
                    count: 1
                }
            }
        ]
    },

    sweet: {
        id: "sweet",
        name: "Sweet",
        cost: 2,
        power: 1,
        quote: "",
        description: "On play: Give all your cards in play 1 power.",
        effects: [
            {
                trigger: "on_play",
                type: "add_power",
                amount: 1,
                target: {
                    owner: "self",
                    zones: ["active"],
                    selection: "all"
                }
            }
        ]
    },

    sour: {
        id: "sour",
        name: "Sour",
        cost: 2,
        power: 2,
        quote: "",
        description: "End of turn: Reduce a random enemy card's power by 1.",
        effects: [
            {
                trigger: "on_turn_end",
                type: "reduce_power",
                amount: 1,
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "random",
                    count: 1
                }
            }
        ]
    },

    salty: {
        id: "salty",
        name: "Salty",
        cost: 2,
        power: 2,
        quote: "",
        description: "When destroyed: Draw a card.",
        effects: [
            {
                trigger: "on_destroy",
                type: "draw_cards",
                amount: 1
            }
        ]
    },

    savory: {
        id: "savory",
        name: "Savory",
        cost: 3,
        power: 2,
        quote: "",
        description: "End of turn: Restore 1 lost power to your cards in play.",
        effects: [
            {
                trigger: "on_turn_end",
                type: "heal_power",
                amount: 1,
                target: {
                    owner: "self",
                    zones: ["active"],
                    selection: "all"
                }
            }
        ]
    },

    spicy: {
        id: "spicy",
        name: "Spicy",
        cost: 3,
        power: 2,
        quote: "Hot, hot, hot!",
        description: "On play: Reduce all enemy cards' power by 1.",
        effects: [
            {
                trigger: "on_play",
                type: "reduce_power",
                amount: 1,
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "all"
                }
            }
        ]
    },

    bland: {
        id: "bland",
        name: "Bland",
        cost: 1,
        power: 2,
        quote: "Nothing to see here.",
        description: "On play: This card gains 1 power.",
        effects: [
            {
                trigger: "on_play",
                type: "add_power",
                amount: 1,
                target: "self"
            }
        ]
    },

    rancid: {
        id: "rancid",
        name: "Rancid",
        cost: 3,
        power: 3,
        quote: "",
        description: "When destroyed: Reduce all enemy cards' power by 1.",
        effects: [
            {
                trigger: "on_destroy",
                type: "reduce_power",
                amount: 1,
                target: {
                    owner: "enemy",
                    zones: ["active"],
                    selection: "all"
                }
            }
        ]
    },

    fresh: {
        id: "fresh",
        name: "Fresh",
        cost: 2,
        power: 2,
        quote: "When does this expire?",
        description: "When drawn: This card gains 1 power.",
        effects: [
            {
                trigger: "on_draw",
                type: "add_power",
                amount: 1,
                target: "self"
            }
        ]
    },

    efficient_metabolism: {
        id: "efficient_metabolism",
        name: "Efficient Metabolism",
        cost: 2,
        power: 2,
        quote: "",
        description: "Start of turn: If you have at least 5 cards in play, gain 1 energy for this turn.",
        effects: [
            {
                trigger: "on_turn_start",
                type: "modify_energy",
                amount: 1,
                duration: "this_turn",
                condition: {
                    type: "active_card_count",
                    operator: "gte",
                    value: 5
                }
            }
        ]
    },

    adaptive_metabolism: {
        id: "adaptive_metabolism",
        name: "Adaptive Metabolism",
        cost: 2,
        power: 2,
        quote: "",
        description: "On reveal during a 3-turn interval: If you have at least 3 cards in your hand, gain 1 energy permanently.",
        effects: [
            {
                trigger: "on_play",
                type: "modify_energy",
                amount: 1,
                duration: "permanent",
                condition: {
                    type: "hand_count",
                    operator: "gte",
                    value: 3
                }
            }
        ]
    },

    energy_reserves: {
        id: "energy_reserves",
        name: "Energy Reserves",
        cost: 3,
        power: 3,
        quote: "",
        description: "End of turn: Gain energy next turn equal to your unspent energy this turn.",
        effects: [
            {
                trigger: "on_turn_end",
                type: "modify_energy",
                amount: { type: "unspent_energy" },
                duration: "next_turn"
            }
        ]
    },
};