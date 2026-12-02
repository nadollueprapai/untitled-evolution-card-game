// ==================================================
// POWER CALCULATION
// ==================================================
const powerCalculationStack = new Set();

function getScaleCount(effect, card, owner) {
    switch (effect.scaleType) {
        case "target_count": {
            const targets = selectTargets(
                effect.countTargets,
                {
                    owner,
                    opponent: getOpponent(owner)
                }
            );
            return targets.filter(target =>
                !effect.excludeSelf ||
                target.instanceId !== card.instanceId
            ).length;
        }
        case "target_power": {
            const targetConfig = effect.excludeSelf
                ? {
                    ...effect.countTargets,
                    excludeInstanceId: card.instanceId
                }
                : effect.countTargets;
            const targets = selectTargets(
                targetConfig,
                {
                    owner,
                    opponent: getOpponent(owner)
                }
            );

            return targets.reduce(
                (total, target) =>
                    total + getPower(target, target.owner),
                0
            );
        }
        case "stat_count": {
            const stat = state.stats[effect.stat];
            if (typeof stat !== "number") {
                console.warn(
                    "Unknown scaling statistic:",
                    effect.stat
                );
                return 0;
            }

            return stat;
        }
        default:
            console.warn(
                "Unknown scaling type:",
                effect.scaleType
            );
            return 0;
    }
}

function getBaseCalculatedPower(card) {
    let power = card.basePower + card.powerModifier;
    power += card.powerBoost;

    return Math.max(0, power);
}

function getPower(card, owner) {
    if (powerCalculationStack.has(card.instanceId)) {
        return Math.max(
            0,
            card.basePower + card.powerModifier + card.powerBoost
        );
    }

    powerCalculationStack.add(card.instanceId);

    try {
        let power = getBaseCalculatedPower(card);

        for (const effect of card.effects) {
            if (
                effect.trigger === "ongoing" &&
                effect.type === "scale_power"
            ) {
                const count = getScaleCount(effect, card, owner);
                power += effect.amount * count;
            }
        }

        return power;
    } finally {
        powerCalculationStack.delete(card.instanceId);
    }
}

function getTotalPower(owner) {

    return owner.activeCards.reduce(
        (total, card) => total + getPower(card, owner),
        0
    );

}


// ==================================================
// PROTECTION CHECKS
// ==================================================

function isProtectedByEffect(card, protectionType) {
    for (const protectionSource of card.owner.activeCards) {
        for (const effect of protectionSource.effects) {
            if (
                effect.trigger !== "ongoing" ||
                effect.type !== protectionType
            ) {
                continue;
            }

            const protectedCards = effect.target === "self"
                ? [protectionSource]
                : selectTargets(effect.target, {
                    owner: card.owner,
                    opponent: getOpponent(card.owner)
                }).filter(target =>
                    !effect.excludeSelf ||
                    target.instanceId !== protectionSource.instanceId
                );

            if (!protectedCards.includes(card)) continue;

            const chance = effect.chance ?? 100;
            if (!Number.isFinite(chance) || chance < 0 || chance > 100) {
                console.warn(`Invalid ${protectionType} chance:`, chance);
                continue;
            }

            const result = rollDie(100);
            const protectedByRoll = result <= chance;
            showRollResult(result, 100, protectionSource.name, protectedByRoll);
            log(
                `${protectionSource.name} rolled ${result} on a d100 for ${card.name}'s ${protectionType.replace("_", " ")}.`
            );

            if (protectedByRoll) return true;
        }
    }

    return false;
}

function isProtectedFromReduction(card) {
    return isProtectedByEffect(card, "power_protection");
}

function isProtectedFromDestruction(card) {
    return isProtectedByEffect(card, "destruction_protection");
}




// ==================================================
// TARGET SELECTION
// ==================================================

function randomItem(array) {

    if (array.length === 0) {
        return null;
    }

    return array[Math.floor(Math.random() * array.length)];

}

// ==================================================
// EFFECT EXECUTION
// ==================================================

function removeActiveCard(owner, target) {

    const index = owner.activeCards.findIndex(
        card => card.instanceId === target.instanceId
    );

    if (index === -1) {
        return false;
    }


    moveTarget(target, "destroyed", "destroy");


    return true;

}




// ==================================================
// EFFECT HANDLERS
// ==================================================

function resolveEffectAmount(effect, context) {
    if (Number.isFinite(effect.amount)) {
        return effect.amount;
    }

    if (effect.amount?.type === "target_count" && effect.amount.target) {
        return selectTargets(
            {
                ...effect.amount.target,
                selection: "all"
            },
            context
        ).length;
    }

    if (effect.amount?.type === "unspent_energy") {
        return context.owner.energy;
    }

    if (effect.amount?.type === "previous_target_power") {
        const previousEffect = context.previousEffect;
        const targetPower = previousEffect?.result?.targetPower;
        const bonus = effect.amount.bonus ?? 0;
        if (
            previousEffect?.result?.success === true &&
            Number.isFinite(targetPower) &&
            Number.isFinite(bonus)
        ) {
            return targetPower + bonus;
        }
    }

    console.warn("Invalid effect amount:", effect.amount);
    return null;
}

const powerModifierTriggerStack = new Set();

function changePowerModifier(card, amount) {
    if (amount === 0) return;

    card.powerModifier += amount;
    markCardPowerChange(card, amount);

    if (
        amount < 0 ||
        card.zone !== "active" ||
        powerModifierTriggerStack.has(card.instanceId)
    ) {
        return;
    }

    powerModifierTriggerStack.add(card.instanceId);
    try {
        runCardEffects(card, "on_power_modifier", {
            owner: card.owner,
            opponent: getOpponent(card.owner),
            sourceCard: card,
            amount
        });
    } finally {
        powerModifierTriggerStack.delete(card.instanceId);
    }
}


// ------------------------------------------
// DRAW CARDS
// ------------------------------------------

function effectDrawCards(effect, sourceCard, context) {

    const { owner } = context;
    const amount = resolveEffectAmount(effect, context);
    if (amount === null) return;

    drawCards(owner, amount);

}

function effectModifyEnergy(effect, sourceCard, context) {
    const amount = resolveEffectAmount(effect, context);
    if (amount === null) return;

    switch (effect.duration) {
        case "permanent":
            if (!gainPermanentEnergy(context.owner, amount)) {
                log(`${context.owner.name} cannot gain permanent energy outside turns 3, 6, and 9 from ${sourceCard.name}.`);
                return;
            }
            context.owner.energy = Math.max(0, context.owner.energy + amount);
            break;
        case "next_turn":
            context.owner.nextTurnEnergy += amount;
            break;
        case "this_turn": {
            context.owner.energy = Math.max(0, context.owner.energy + amount);
            const side = context.owner === state.player ? "player" : "enemy";
            state.turnModifiers.energy[side] += amount;
            break;
        }
        default:
            console.warn("Unknown energy effect duration:", effect.duration);
            return;
    }

    log(`${context.owner.name} gained ${amount} ${effect.duration.replace("_", " ")} energy from ${sourceCard.name}.`);
}


// ------------------------------------------
// REDUCE POWER
// ------------------------------------------

function effectReducePower(effect, sourceCard, context) {
    const amount = resolveEffectAmount(effect, context);
    if (amount === null) return;

    const targets = selectTargets(effect.target, context).filter(
        target => !effect.excludeSelf || target.instanceId !== sourceCard.instanceId
    );

    for (const target of targets) {

        if (isProtectedFromReduction(target)) {
            log(`${target.name} resisted the power reduction.`);
            continue;
        } else {
            log(`${target.name} does not have power reduction protection.`)
        }

        const reducedAmount = Math.min(
            amount,
            getPower(target, target.owner)
        );

        changePowerModifier(target, -reducedAmount);

        log(`${target.name} lost ${reducedAmount} power because of ${sourceCard.name}.`);
    }
}

// ------------------------------------------
// TRANSFER POWER
// ------------------------------------------

function effectTransferPower(effect, sourceCard, context) {
    const effectAmount = resolveEffectAmount(effect, context);
    if (effectAmount === null) return;

    const targets = selectTargets(effect.target, context);

    const target = targets[0];

    if (!target) {
        log(`${sourceCard.name} had no valid card to steal power from.`);
        return;
    }

    if (isProtectedFromReduction(target)) {
        log(`${target.name} resisted the power steal.`);
        return;
    }

    const amount = Math.min(
        effectAmount,
        getPower(target, target.owner)
    );

    changePowerModifier(target, -amount);
    changePowerModifier(sourceCard, amount);
    log(`${sourceCard.name} stole ${amount} power from ${target.name}.`);
}


// ------------------------------------------
// DESTROY CARD
// ------------------------------------------

function effectDestroyCard(effect, sourceCard, context) {

    const targetConfig = effect.excludeSelf
        ? {
            ...effect.target,
            excludeInstanceId: sourceCard.instanceId
        }
        : effect.target;
    const targets = selectTargets(targetConfig, context);

    const target = targets[0];

    if (!target) {
        log(`${sourceCard.name} had no valid card to destroy.`);
        return { success: false };
    }

    if (target.zone !== "active") {
        log(`${target.name} cannot be destroyed from this zone yet.`);
        return { success: false };
    }

    if (isProtectedFromDestruction(target)) {
        log(`${target.name} cannot be destroyed.`);
        return { success: false };
    }

    const targetPower = getPower(target, target.owner);

    moveTarget(target, "destroyed", "destroy");

    log(`${target.name} was destroyed.`);

    return { success: true, targetPower };
}

// ------------------------------------------
// HEAL POWER
// ------------------------------------------

function effectHealPower(effect, sourceCard, context) {
    const amount = resolveEffectAmount(effect, context);
    if (amount === null) return;

    const targets = selectTargets(effect.target, context);

    for (const target of targets) {

        const currentPower = getPower(target, target.owner);

        const missingPower = Math.max(
            0,
            target.basePower - currentPower
        );

        const healed = Math.min(
            amount,
            missingPower
        );

        if (healed <= 0) {
            log(`${target.name} has no power to restore.`);
            continue;
        }

        changePowerModifier(target, healed);

        log(`${target.name} recovered ${healed} power.`);
    }
}

function effectAddCards(effect, sourceCard, context) {

    const targets = selectTargets(
        effect.target,
        context
    );

    for (const target of targets) {

        moveTarget(target, "active", "added");

    }

}

function effectSummonCards(effect, sourceCard, context) {

    function summonCard(cardId, owner) {

        const definition = CARDS[cardId];

        if (!definition) {
            console.warn("Unknown card ID:", cardId);
            return false;
        }

        const card = createCardInstance(definition, owner, "active");

        owner.activeCards.push(card);

        state.playOrder.push({
            card,
            owner
        });

        log(`${card.name} was summoned.`);


        // Trigger on-play effects.
        runCardEffects(card, "on_play", {
            owner,
            opponent: getOpponent(owner),
            sourceCard: card
        });

        notifyCardPlayed(card, owner);

        return true;

    }


    const { owner } = context;


    if (effect.source === "specific") {

        for (const cardId of effect.cards || []) {

            summonCard(cardId, owner);

        }

    }


    else if (effect.source === "target") {

        const targets = selectTargets(
            effect.target,
            context
        );

        for (const target of targets) {

            summonCard(target.card.id, target.owner);

        }

    }

}

function effectAddPower(effect, sourceCard, context) {
    const amount = resolveEffectAmount(effect, context);
    if (amount === null) return;

    const targets = effect.target === "self"
        ? [sourceCard]
        : selectTargets(effect.target, context);

    for (const target of targets) {

        changePowerModifier(target, amount);

        log(`${target.name} gained ${amount} power.`);

    }

}

function effectBoostPower(effect, sourceCard, context) {
    const amount = resolveEffectAmount(effect, context);
    if (amount === null) return;

    const targets = selectTargets(
        effect.target,
        context
    );

    for (const target of targets) {

        if (
            effect.excludeSelf &&
            target.instanceId === sourceCard.instanceId
        ) {
            continue;
        }

        target.powerBoost += amount;
        if (amount !== 0) {
            markCardPowerChange(target, amount);
        }

        log(`${target.name} gained ${amount} temporary power.`);

    }

}

function effectMultiple(effect, sourceCard, context) {
    if (!Array.isArray(effect.effects)) {
        console.warn("Multiple effect requires an effects array.");
        return;
    }

    const nestedContext = {
        ...context,
        previousEffect: null
    };

    for (const nestedEffect of effect.effects) {
        if (!nestedEffect) {
            nestedContext.previousEffect = null;
            continue;
        }

        if (!effectConditionMet(nestedEffect.condition, sourceCard, nestedContext)) {
            nestedContext.previousEffect = null;
            continue;
        }

        nestedContext.previousEffect = {
            type: nestedEffect.type,
            result: runEffect(nestedEffect, sourceCard, nestedContext)
        };
    }
}


// ==================================================
// EFFECT REGISTRY
// ==================================================

const EFFECT_HANDLERS = {

    draw_cards: effectDrawCards,
    modify_energy: effectModifyEnergy,
    reduce_power: effectReducePower,
    transfer_power: effectTransferPower,
    destroy_card: effectDestroyCard,
    heal_power: effectHealPower,
    add_cards: effectAddCards,
    summon_cards: effectSummonCards,
    add_power: effectAddPower,
    boost_power: effectBoostPower,
    multiple: effectMultiple
};


// ==================================================
// EFFECT DISPATCHER
// ==================================================

function runEffect(effect, sourceCard, context) {

    const handler = EFFECT_HANDLERS[effect.type];

    if (!handler) {
        console.warn("Unknown effect type:", effect.type);
        return;
    }

    return handler(effect, sourceCard, context);

}

function effectConditionMet(condition, sourceCard, context) {
    if (!condition) return true;

    switch (condition.type) {
        case "unspent_energy":
            return compareNumericValues(
                context.owner.energy,
                condition.operator || "gt",
                condition.value ?? 0
            );
        case "hand_count":
            return compareNumericValues(
                context.owner.hand.length,
                condition.operator || "gte",
                condition.value ?? 0
            );
        case "active_card_count":
            return compareNumericValues(
                context.owner.activeCards.length,
                condition.operator || "gte",
                condition.value ?? 0
            );
        case "previous_effect_succeeded":
            return (
                context.previousEffect?.type === condition.effectType &&
                context.previousEffect.result?.success === true
            );
        case "roll": {
            const sides = condition.sides ?? 20;
            if (!Number.isInteger(sides) || sides < 2) {
                console.warn("Invalid die size for effect condition:", sides);
                return false;
            }

            const result = rollDie(sides);
            const conditionMet = compareNumericValues(
                result,
                condition.operator || "gt",
                condition.value
            );
            showRollResult(result, sides, sourceCard.name, conditionMet);
            log(`${sourceCard.name} rolled ${result} on a d${sides}.`);

            return conditionMet;
        }
        default:
            console.warn("Unknown effect condition:", condition.type);
            return false;
    }
}



// ==================================================
// EFFECT EXECUTION
// ==================================================

function runCardEffects(card, trigger, context) {

    for (const effect of card.effects) {

        if (
            effect.trigger === trigger &&
            effectConditionMet(effect.condition, card, context)
        ) {

            runEffect(effect, card, context);

        }

    }

}

function runActiveTrigger(trigger) {

    const cardsAtStart = [...state.playOrder];

    for (const entry of cardsAtStart) {

        const { card, owner } = entry;

        // Destroyed cards cannot trigger effects.
        if (
            !owner.activeCards.some(
                active => active.instanceId === card.instanceId
            )
        ) {
            continue;
        }

        const opponent = getOpponent(owner);

        runCardEffects(card, trigger, {
            owner,
            opponent,
            sourceCard: card
        });

    }

}

function notifyCardPlayed(playedCard, playedBy) {

    for (const owner of [state.player, state.enemy]) {

        const opponent = getOpponent(owner);

        const cardsAtStart = [...owner.activeCards];

        for (const card of cardsAtStart) {

            // A card does not trigger on its own play notification.
            if (card.instanceId === playedCard.instanceId) {
                continue;
            }

            if (
                !owner.activeCards.some(
                    active => active.instanceId === card.instanceId
                )
            ) {
                continue;
            }

            runCardEffects(card, "on_card_played", {

                owner,
                opponent,

                sourceCard: card,

                playedCard,
                playedBy

            });

        }

    }

}
