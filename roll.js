function rollDie(sides = 20) {
    if (!Number.isInteger(sides) || sides < 2) {
        throw new RangeError("A die must have at least two sides.");
    }

    return Math.floor(Math.random() * sides) + 1;
}

