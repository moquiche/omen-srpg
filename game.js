import { renderCalendar, updateResources } from './ui/ui_calendar.js';
import { renderCharacters, renderCastle } from './ui/ui_castle.js';
import { advanceTime, processMonthlyEconomy } from './engine/calendar.js';
import { assignWorker } from './engine/castle.js';
import { saveGame, loadGame } from './engine/save.js';

const defaultData = {
    "castle": { "silver": 5000, "food": 2000, "currentMonth": 4, "currentYear": 1132, "baseSilverProduction": 500, "baseFoodProduction": 200, "foodConsumption": 300 },
    "characters": [
        { "id": "char_001", "name": "Eddard", "title": "The Quiet Wolf", "age": 45, "level": 15, "class": "Claymore Warrior", "status": "Idle", "potential": { "STR": "S", "VIT": "B", "DEX": "C", "PER": "E", "AGI": "A", "WIL": "C" }, "stats": { "STR": 145, "VIT": 95, "DEX": 45, "PER": 12, "AGI": 130, "WIL": 30 }, "caps": { "STR": 200, "VIT": 110, "DEX": 80, "PER": 30, "AGI": 150, "WIL": 80 } },
        { "id": "char_002", "name": "Robb", "title": "The Young Wolf", "age": 16, "level": 5, "class": "Novice Rider", "status": "Idle", "potential": { "STR": "A", "VIT": "C", "DEX": "B", "PER": "B", "AGI": "A", "WIL": "D" }, "stats": { "STR": 50, "VIT": 40, "DEX": 35, "PER": 25, "AGI": 60, "WIL": 15 }, "caps": { "STR": 150, "VIT": 80, "DEX": 110, "PER": 110, "AGI": 150, "WIL": 50 } }
    ]
};

let gameData = defaultData;
let selectedWorkerId = null;

async function initGame() {
    try {
        const savedData = await loadGame();
        if (savedData) gameData = savedData;
    } catch (e) { console.error("Erro load:", e); }

    document.getElementById('top-calendar').classList.add('map-hud');
    document.querySelector('.left-side').classList.add('map-hud');
    document.querySelector('.right-side').classList.add('map-hud');
    document.querySelector('.bottom-left-panel').classList.add('map-hud');
    document.querySelector('.bottom-right-panel').classList.add('map-hud');

    createSecondaryScreens();
    updateUI();
    
    document.getElementById('btn-next-month').addEventListener('click', handleNextMonth);
    setupNavigation();
    setupMapDrag();
}

function updateUI() {
    renderCalendar(gameData);
    document.getElementById('silver-display').innerText = gameData.castle.silver;
    renderCharacters(gameData);
    renderCastle(gameData, selectedWorkerId, handleWorkerClick);
}

async function handleNextMonth() {
    gameData = advanceTime(gameData);
    const result = processMonthlyEconomy(gameData);
    gameData = result.gameState;
    if (result.eventLogs.length > 0) {
        result.eventLogs.forEach(log => { if (log.includes("STARVATION")) alert(log); });
    }
    updateUI();
    await saveGame(gameData);
}

function handleWorkerClick(charId) {
    selectedWorkerId = charId;
    renderCastle(gameData, selectedWorkerId, handleWorkerClick);
    let char = gameData.characters.find(c => c.id === selectedWorkerId);
    if (!char) return;
    var action = prompt("Para onde enviar " + char.name + "?\n1: Fazenda, 2: Treino, 3: Descansar");
    if (action === "1") assignWorker(gameData, selectedWorkerId, "Farm");
    else if (action === "2") assignWorker(gameData, selectedWorkerId, "Train");
    else if (action === "3") assignWorker(gameData, selectedWorkerId, "Idle");
    selectedWorkerId = null;
    updateUI();
    saveGame(gameData);
}

function setupMapDrag() {
    const mapContent = document.getElementById('map-content');
    let isDragging = false, startX, startY, currentX = 0, currentY = 0;
    mapContent.addEventListener('touchstart', (e) => { isDragging = true; startX = e.touches[0].clientX - currentX; startY = e.touches[0].clientY - currentY; });
    mapContent.addEventListener('touchmove', (e) => { if (!isDragging) return; currentX = e.touches[0].clientX - startX; currentY = e.touches[0].clientY - startY; mapContent.style.transform = `translate(${currentX}px, ${currentY}px)`; });
    mapContent.addEventListener('touchend', () => { isDragging = false; });
    mapContent.addEventListener('mousedown', (e) => { isDragging = true; startX = e.clientX - currentX; startY = e.clientY - currentY; });
    window.addEventListener('mousemove', (e) => { if (!isDragging) return; currentX = e.clientX - startX; currentY = e.clientY - startY; mapContent.style.transform = `translate(${currentX}px, ${currentY}px)`; });
    window.addEventListener('mouseup', () => { isDragging = false; });
}

function createSecondaryScreens() {
    const main = document.getElementById('ui-layer');
    const screenChar = document.createElement('div');
    screenChar.id = 'screen-character'; screenChar.className = 'screen';
    screenChar.innerHTML = '<div class="section-title"><h2>Membros da Casa</h2></div><div id="character-cards" class="card-grid"></div>';
    
    const screenCastle = document.createElement('div');
    screenCastle.id = 'screen-castle'; screenCastle.className = 'screen';
    screenCastle.innerHTML = '<div class="section-title"><h2>Gestão do Castelo</h2></div><div id="worker-list" style="display:flex; flex-direction:column;"></div>';

    main.appendChild(screenChar);
    main.appendChild(screenCastle);
}

function setupNavigation() {
    var navBtns = document.querySelectorAll('.nav-btn');
    var screens = document.querySelectorAll('.screen');
    var uiLayer = document.getElementById('ui-layer');
    var mapViewport = document.getElementById('map-viewport');

    for (var i = 0; i < navBtns.length; i++) {
        navBtns[i].addEventListener('click', function() {
            for (var j = 0; j < navBtns.length; j++) navBtns[j].classList.remove('active');
            for (var k = 0; k < screens.length; k++) screens[k].classList.remove('active');

            this.classList.add('active');
            var target = this.getAttribute('data-target');
            
            if (target === 'map') {
                uiLayer.classList.remove('menu-open');
                mapViewport.classList.remove('blurred');
            } else {
                uiLayer.classList.add('menu-open');
                mapViewport.classList.add('blurred');
                var targetScreen = document.getElementById('screen-' + target);
                if (targetScreen) targetScreen.classList.add('active');
            }
        });
    }
}

window.onload = initGame;
