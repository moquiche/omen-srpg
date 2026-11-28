// Engine/Calendar.js - Time and Economy Module

export function advanceTime(gameState) {
    gameState.castle.currentMonth++;
    if (gameState.castle.currentMonth > 12) {
        gameState.castle.currentMonth = 1;
        gameState.castle.currentYear++;
    }
    return gameState;
}

export function processMonthlyEconomy(gameState) {
    let currentSilverProd = gameState.castle.baseSilverProduction;
    let currentFoodProd = gameState.castle.baseFoodProduction;
    let eventLogs = [];

    // Check worker assignments
    for (let i = 0; i < gameState.characters.length; i++) {
        let char = gameState.characters[i];
        
        if (char.status === "Farm") {
            currentFoodProd += 150; 
        } else if (char.status === "Train") {
            eventLogs.push(char.name + " trained and gained EXP.");
        }
    }

    // Apply economy
    gameState.castle.silver += currentSilverProd;
    gameState.castle.food += currentFoodProd;
    gameState.castle.food -= gameState.castle.foodConsumption;

    // Check starvation
    if (gameState.castle.food < 0) {
        gameState.castle.food = 0;
        eventLogs.push("STARVATION! The castle ran out of food.");
    }

    return { gameState, eventLogs };
}
