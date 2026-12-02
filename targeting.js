function getTargetCollection(card) {
    const collections = {
        hand: card.owner.hand,
        pending: card.owner.pendingCards,
        active: card.owner.activeCards,
        deck: card.owner.deck,
        destroyed: card.owner.destroyedCards
    };

    const collection = collections[card.zone];

    if (!collection) {
        console.warn("Unknown card zone:", card.zone);
        return null;
    }

    return collection;
}

function removeTarget(card) {
    const collection = getTargetCollection(card);

    if (!collection) return false;

    const index = collection.findIndex(
        existingCard => existingCard.instanceId === card.instanceId
    );

    if (index === -1) return false;

    collection.splice(index, 1);

    return true;
}

function moveTarget(card, destination, reason = null) {

    const sourceCollection = getTargetCollection(card);

    if (!sourceCollection) return false;

    const destinations = {
        hand: card.owner.hand,
        pending: card.owner.pendingCards,
        active: card.owner.activeCards,
        deck: card.owner.deck,
        destroyed: card.owner.destroyedCards
    };

    const destinationCollection = destinations[destination];

    if (!destinationCollection) {
        console.warn("Unknown destination zone:", destination);
        return false;
    }

    if (card.zone === destination) return false;

    const index = sourceCollection.findIndex(
        existingCard => existingCard.instanceId === card.instanceId
    );

    if (index === -1) return false;

    // Move card.
    const sourceZone = card.zone;
    const [movedCard] = sourceCollection.splice(index, 1);

    destinationCollection.push(movedCard);

    // Update zone.
    movedCard.zone = destination;

    // Prepare effect context.
    const context = {
        owner: movedCard.owner,
        opponent: getOpponent(movedCard.owner),
        sourceCard: movedCard
    };

    // Trigger destination-related effects.
    if (destination === "hand" && reason === "draw") {
        markCardAnimation(movedCard, "drawn");
        runCardEffects(movedCard, "on_draw", context);
    }

    if (destination === "active" && reason === "play") {
        markCardAnimation(movedCard, "played");
    }

    if (
        destination === "destroyed" &&
        (
            (sourceZone === "active" && reason === "destroy") ||
            sourceZone === "hand"
        )
    ) {
        movedCard.destroying = true;
        movedCard.destroyedFromHand = sourceZone === "hand";
        markCardAnimation(movedCard, "destroyed");

        setTimeout(() => {
            movedCard.destroying = false;
            delete movedCard.destroyedFromHand;
            if (state?.player === movedCard.owner || state?.enemy === movedCard.owner) {
                render();
            }
        }, 600);
    }

    if (destination === "active" && reason === "play") {
        runCardEffects(movedCard, "on_play", context);
    }

    if (destination === "destroyed" && reason === "destroy") {
        runCardEffects(movedCard, "on_destroy", context);
    }

    return true;
}

function compareNumericValues(actual, operator, expected) {
    if (!Number.isFinite(actual) || !Number.isFinite(expected)) {
        console.warn("Comparison values must be finite numbers.");
        return false;
    }

    switch (operator) {
        case "gt":
            return actual > expected;
        case "gte":
            return actual >= expected;
        case "lt":
            return actual < expected;
        case "lte":
            return actual <= expected;
        case "eq":
            return actual === expected;
        case "neq":
            return actual !== expected;
        default:
            console.warn("Unknown comparison operator:", operator);
            return false;
    }
}

function targetMatchesFilter(card, filter) {
    if (!filter || typeof filter !== "object" || Array.isArray(filter)) {
        console.warn("Invalid target filter:", filter);
        return false;
    }

    if (filter.operator === "and" || filter.operator === "or") {
        if (!Array.isArray(filter.conditions) || filter.conditions.length === 0) {
            console.warn("Logical target filters require conditions.");
            return false;
        }

        const matches = filter.conditions.map(condition =>
            targetMatchesFilter(card, condition)
        );

        return filter.operator === "and"
            ? matches.every(Boolean)
            : matches.some(Boolean);
    }

    if (
        typeof filter.property !== "string" ||
        !Object.prototype.hasOwnProperty.call(card, filter.property)
    ) {
        console.warn("Unknown target filter property:", filter.property);
        return false;
    }

    return compareNumericValues(
        card[filter.property],
        filter.operator,
        filter.value
    );
}

function selectTargets(config, context) {
    const { owner, opponent } = context;

    const {
        owner: ownerSelector = "enemy",
        zones = ["active"],
        selection = "random",
        count = 1,
        excludeInstanceId,
        filter
    } = config;

    // ==============================================
    // DETERMINE WHICH OWNERS TO SEARCH
    // ==============================================

    let owners = [];

    switch (ownerSelector) {

        case "self":
            owners = [owner];
            break;

        case "enemy":
            owners = [opponent];
            break;

        case "both":
            owners = [owner, opponent];
            break;

        default:
            console.warn("Unknown target owner:", ownerSelector);
            return [];

    }


    // ==============================================
    // COLLECT CANDIDATES FROM EACH ZONE
    // ==============================================

    const candidates = [];

    for (const side of owners) {

        for (const zone of zones) {

            let zoneCards;

            switch (zone) {

                case "hand":
                    zoneCards = side.hand;
                    break;

                case "active":
                    zoneCards = side.activeCards;
                    break;

                case "deck":
                    zoneCards = side.deck;
                    break;

                case "destroyed":
                    zoneCards = side.destroyedCards;
                    break;

                default:
                    console.warn("Unknown target zone:", zone);
                    continue;

            }

            for (const card of zoneCards) {

                if (card.instanceId === excludeInstanceId) {
                    continue;
                }

                candidates.push(card);

            }

        }

    }


    const filteredCandidates = filter
        ? candidates.filter(card => targetMatchesFilter(card, filter))
        : candidates;

    // ==============================================
    // HANDLE SELECTION
    // ==============================================

    if (selection === "all") {
        return filteredCandidates;
    }

    const targetCount = Math.max(
        1,
        Number.isInteger(count) ? count : 1
    );


    // Select random unique candidates.
    function selectRandom(items, amount) {

        const available = [...items];
        const selected = [];

        while (selected.length < amount && available.length > 0) {

            const index = Math.floor(
                Math.random() * available.length
            );

            selected.push(
                available.splice(index, 1)[0]
            );

        }

        return selected;

    }


    if (selection === "random") {
        return selectRandom(filteredCandidates, targetCount);
    }


    // ==============================================
    // HANDLE POWER-BASED SELECTION
    // ==============================================

    if (
        selection === "highest_power" ||
        selection === "lowest_power"
    ) {

        const groups = new Map();

        for (const candidate of filteredCandidates) {

            const power = getPower(
                candidate,
                candidate.owner
            );

            if (!groups.has(power)) {
                groups.set(power, []);
            }

            groups.get(power).push(candidate);

        }

        const powers = [...groups.keys()].sort(
            (a, b) => selection === "highest_power"
                ? b - a
                : a - b
        );

        const selected = [];

        for (const power of powers) {

            const group = groups.get(power);

            const remaining = targetCount - selected.length;

            if (group.length <= remaining) {

                selected.push(...group);

            } else {

                selected.push(
                    ...selectRandom(group, remaining)
                );

            }

            if (selected.length >= targetCount) {
                break;
            }

        }
        console.log("Selected targets based on power:", selected);
        return selected;

    }

    if (selection === "top") {
        const target = filteredCandidates.slice(0, targetCount).at(0);
        return target ? [target] : [];

    }

    else if (selection === "bottom") {

        const target = filteredCandidates.slice(-targetCount).reverse().at(0);
        return target ? [target] : [];

    }


    console.warn("Unknown target selection:", selection);
    return [];

}