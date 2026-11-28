// engine/castle.js - Castle Logic Module

export function assignWorker(gameState, charId, jobType) {
    let char = gameState.characters.find(c => c.id === charId);
    if (!char) return false;

    const validJobs = ["Idle", "Farm", "Train"];
    if (!validJobs.includes(jobType)) return false;

    char.status = jobType;
    return true;
}

export function getCastleStats(gameState) {
    let silverProd = gameState.castle.baseSilverProduction;
    let foodProd = gameState.castle.baseFoodProduction;
    
    for (let i = 0; i < gameState.characters.length; i++) {
        let char = gameState.characters[i];
        if (char.status === "Farm") {
            foodProd += 150; 
        }
    }

    return {
        silverProduction: silverProd,
        foodProduction: foodProd,
        foodConsumption: gameState.castle.foodConsumption
    };
}
