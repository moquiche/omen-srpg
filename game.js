import { renderCalendar, updateResources } from './ui/ui_calendar.js';
import { renderCharacters, renderCastle } from './ui/ui_castle.js';
import { advanceTime, processMonthlyEconomy } from './engine/calendar.js';
import { assignWorker } from './engine/castle.js';
import { saveGame, loadGame } from './engine/save.js';

let gameData = {
    "castle": { "silver": 1000, "food": 1000, "currentMonth": 1, "currentYear": 0, "baseSilverProduction": 500, "baseFoodProduction": 200, "foodConsumption": 300 },
    "characters": []
};

let selectedWorkerId = null;

function initGame() {
    document.getElementById('btn-new-game').addEventListener('click', () => {
        document.getElementById('screen-start').classList.remove('active');
        document.getElementById('screen-creation').classList.add('active');
    });

    document.getElementById('btn-create').addEventListener('click', createCharacter);
}

function createCharacter() {
    const name = document.getElementById('char-name').value || "Guerreiro";
    const bloodline = document.getElementById('char-bloodline').value;

    const newChar = {
        id: "char_001",
        name: name,
        title: "The Nameless",
        age: 15,
        level: 1,
        class: "Novice Rider",
        status: "Idle",
        potential: { "STR": "C", "VIT": "C", "DEX": "C", "PER": "C", "AGI": "C", "WIL": "C" },
        stats: { "STR": 10, "VIT": 10, "DEX": 10, "PER": 10, "AGI": 10, "WIL": 10 },
        caps: { "STR": 80, "VIT": 80, "DEX": 80, "PER": 80, "AGI": 80, "WIL": 80 },
        bloodline: {
            galtian: 90,   // 90% Plebeu sempre
            noble: bloodline, // 10% da casa escolhida
            noblePercent: 10
        }
    };

    gameData.characters.push(newChar);
    document.getElementById('screen-creation').classList.remove('active');
    document.getElementById('game-container').style.display = 'block';

    startGameEngine();
}

async function startGameEngine() {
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
    saveGame(gameData);
}

function updateUI() {
    renderCalendar(gameData);
    document.getElementById('silver-display').innerText = gameData.castle.silver;
    renderCharacters(gameData, openAttributeScreen); // Passa a função de abrir tela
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

// Placeholder para a futura tela de atributos igual a do KoA
function openAttributeScreen(charId) {
    const char = gameData.characters.find(c => c.id === charId);
    if(!char) return;
    alert("Abrindo tela de atributos de: " + char.name + "\n\nSangue: 90% Galtian, 10% " + char.bloodline.noble);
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
