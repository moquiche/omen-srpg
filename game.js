// game.js - Main Entry Point and Game Loop
import { renderCalendar, updateResources } from './ui/ui_calendar.js';
import { renderCharacters, renderCastle } from './ui/ui_castle.js';
import { advanceTime, processMonthlyEconomy } from './engine/calendar.js';
import { assignWorker } from './engine/castle.js';
import { saveGame, loadGame } from './engine/save.js';

// Default state if no save exists
const defaultData = {
    "castle": {
        "silver": 5000, "food": 2000, "currentMonth": 4, "currentYear": 1132,
        "baseSilverProduction": 500, "baseFoodProduction": 200, "foodConsumption": 300
    },
    "characters": [
        {
            "id": "char_001", "name": "Eddard", "title": "The Quiet Wolf", "age": 45, "level": 15, "class": "Claymore Warrior",
            "status": "Idle",
            "potential": { "STR": "S", "VIT": "B", "DEX": "C", "PER": "E", "AGI": "A", "WIL": "C" },
            "stats": { "STR": 145, "VIT": 95, "DEX": 45, "PER": 12, "AGI": 130, "WIL": 30 },
            "caps": { "STR": 200, "VIT": 110, "DEX": 80, "PER": 30, "AGI": 150, "WIL": 80 }
        },
        {
            "id": "char_002", "name": "Robb", "title": "The Young Wolf", "age": 16, "level": 5, "class": "Novice Rider",
            "status": "Idle",
            "potential": { "STR": "A", "VIT": "C", "DEX": "B", "PER": "B", "AGI": "A", "WIL": "D" },
            "stats": { "STR": 50, "VIT": 40, "DEX": 35, "PER": 25, "AGI": 60, "WIL": 15 },
            "caps": { "STR": 150, "VIT": 80, "DEX": 110, "PER": 110, "AGI": 150, "WIL": 50 }
        }
    ]
};

let gameData = defaultData;
let selectedWorkerId = null;

async function initGame() {
    // 1. Try to load save from IndexedDB
    try {
        const savedData = await loadGame();
        if (savedData) {
            gameData = savedData;
            console.log("Save data loaded successfully.");
        }
    } catch (e) {
        console.error("Failed to load save. Starting fresh.", e);
    }

    // 2. Initial Render
    updateUI();

    // 3. Setup Event Listeners
    document.getElementById('btn-next-month').addEventListener('click', handleNextMonth);
    setupNavigation();
}

function updateUI() {
    renderCalendar(gameData);
    updateResources(gameData);
    renderCharacters(gameData);
    renderCastle(gameData, selectedWorkerId, handleWorkerClick);
}

async function handleNextMonth() {
    // 1. Advance Time
    gameData = advanceTime(gameData);
    
    // 2. Economy & Events
    const result = processMonthlyEconomy(gameData);
    gameData = result.gameState;
    
    if (result.eventLogs.length > 0) {
        for (let i = 0; i < result.eventLogs.length; i++) {
            if (result.eventLogs[i].includes("STARVATION")) {
                alert(result.eventLogs[i]);
            } else {
                console.log(result.eventLogs[i]);
            }
        }
    }

    // 3. Update UI and Auto-Save
    updateUI();
    await saveGame(gameData);
}

function handleWorkerClick(charId) {
    selectedWorkerId = charId;
    renderCastle(gameData, selectedWorkerId, handleWorkerClick);
    checkAssignment();
}

function checkAssignment() {
    if (!selectedWorkerId) return;
    let char = gameData.characters.find(c => c.id === selectedWorkerId);
    if (!char) return;

    var action = prompt("Para onde enviar " + char.name + "?\nDigite: 1 para Fazenda, 2 para Treino, 3 para Descansar (Idle)");
    
    let jobType = null;
    if (action === "1") jobType = "Farm";
    else if (action === "2") jobType = "Train";
    else if (action === "3") jobType = "Idle";
    
    if (jobType) {
        assignWorker(gameData, selectedWorkerId, jobType);
        saveGame(gameData); 
    }
    
    selectedWorkerId = null;
    updateUI();
}

function setupNavigation() {
    var navBtns = document.querySelectorAll('.nav-btn');
    var screens = document.querySelectorAll('.screen');

    for (var i = 0; i < navBtns.length; i++) {
        navBtns[i].addEventListener('click', function() {
            for (var j = 0; j < navBtns.length; j++) navBtns[j].classList.remove('active');
            for (var k = 0; k < screens.length; k++) screens[k].classList.remove('active');

            this.classList.add('active');
            var targetScreen = document.getElementById('screen-' + this.getAttribute('data-target'));
            if (targetScreen) targetScreen.classList.add('active');
        });
    }
}

window.onload = initGame;
