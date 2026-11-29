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
// Variáveis globais para controlar o arrasto
let currentX = 0, currentY = 0; 

function initGame() {
    document.getElementById('btn-new-game').addEventListener('click', () => {
        document.getElementById('screen-start').classList.remove('active');
        document.getElementById('screen-creation').classList.add('active');
    });

    document.getElementById('btn-create').addEventListener('click', createCharacter);
    document.getElementById('btn-close-modal').addEventListener('click', closeModal);
}

function createCharacter() {
    const name = document.getElementById('char-name').value || "Guerreiro";
    const bloodline = document.getElementById('char-bloodline').value;

    const newChar = {
        id: "char_001", name: name, title: "The Nameless", age: 15, level: 1, class: "Novice Rider", status: "Idle",
        potential: { "STR": "C", "VIT": "C", "DEX": "C", "PER": "C", "AGI": "C", "WIL": "C" },
        stats: { "STR": 10, "VIT": 10, "DEX": 10, "PER": 10, "AGI": 10, "WIL": 10 },
        caps: { "STR": 80, "VIT": 80, "DEX": 80, "PER": 80, "AGI": 80, "WIL": 80 },
        bloodline: { galtian: 90, noble: bloodline, noblePercent: 10 }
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
    document.querySelector('.top-right-settings').classList.add('map-hud');

    createSecondaryScreens();
    updateUI();
    
    document.getElementById('btn-next-month').addEventListener('click', handleNextMonth);
    document.getElementById('btn-center-map').addEventListener('click', centerMap); // Botão de centralizar
    setupNavigation();
    setupMapDrag();
    setupModals();
    saveGame(gameData);
}

// NOVA FUNÇÃO: Centralizar o mapa no jogador
function centerMap() {
    currentX = 0;
    currentY = 0;
    const mapContent = document.getElementById('map-content');
    mapContent.style.transition = 'transform 0.3s ease-out'; // Animação suave ao voltar
    mapContent.style.transform = 'translate(0px, 0px)';
    
    // Remove a transição depois para não atrapalhar o arrasto
    setTimeout(() => {
        mapContent.style.transition = 'transform 0.1s ease-out';
    }, 300);
}

function updateUI() {
    renderCalendar(gameData);
    document.getElementById('silver-display').innerText = gameData.castle.silver;
    renderCharacters(gameData, openAttributeScreen); 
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

function openAttributeScreen(charId) {
    const char = gameData.characters.find(c => c.id === charId);
    if(!char) return;
    alert("Abrindo tela de atributos de: " + char.name);
}

function setupMapDrag() {
    const mapContent = document.getElementById('map-content');
    let isDragging = false, startX, startY;
    
    mapContent.addEventListener('touchstart', (e) => { 
        isDragging = true; 
        startX = e.touches[0].clientX - currentX; 
        startY = e.touches[0].clientY - currentY; 
        mapContent.style.transition = 'none'; // Desativa transição ao arrastar
    });
    
    mapContent.addEventListener('touchmove', (e) => { 
        if (!isDragging) return; 
        currentX = e.touches[0].clientX - startX; 
        currentY = e.touches[0].clientY - startY; 
        mapContent.style.transform = `translate(${currentX}px, ${currentY}px)`; 
    });
    
    mapContent.addEventListener('touchend', () => { 
        isDragging = false; 
        mapContent.style.transition = 'transform 0.1s ease-out'; // Restaura transição
    });
    
    mapContent.addEventListener('mousedown', (e) => { 
        isDragging = true; 
        startX = e.clientX - currentX; 
        startY = e.clientY - currentY; 
        mapContent.style.transition = 'none';
    });
    
    window.addEventListener('mousemove', (e) => { 
        if (!isDragging) return; 
        currentX = e.clientX - startX; 
        currentY = e.clientY - startY; 
        mapContent.style.transform = `translate(${currentX}px, ${currentY}px)`; 
    });
    
    window.addEventListener('mouseup', () => { 
        isDragging = false; 
        mapContent.style.transition = 'transform 0.1s ease-out';
    });
}

// (Mantenha as funções setupModals, closeModal, createSecondaryScreens e setupNavigation exatamente como estão)
function setupModals() {
    const modalOverlay = document.getElementById('modal-overlay');
    const modalTitle = document.getElementById('modal-title');
    const modalBody = document.getElementById('modal-body');

    const openModal = (title, htmlContent) => {
        modalTitle.innerText = title;
        modalBody.innerHTML = htmlContent;
        modalOverlay.classList.add('active');
    };

    document.getElementById('btn-open-settings').addEventListener('click', () => {
        let html = `<div style="text-align:center; margin-bottom: 20px;"><p>ID: 16503797</p><p style="color:#8c6d31; margin-top:5px;">Language: English (US)</p></div><div style="display:flex; justify-content:space-between; margin-bottom: 10px;"><span>Music</span> <span>🔊 ▬▬▬▬</span></div><div style="display:flex; justify-content:space-between; margin-bottom: 10px;"><span>Sound Effects</span> <span>🔊 ▬▬▬▬</span></div><button class="main-btn" style="width:100%; margin-top:20px; background:#8c2a2a; border-color:#ff5722;">Log Out</button>`;
        openModal("System Settings", html);
    });

    document.getElementById('btn-open-info').addEventListener('click', () => {
        let html = `<div style="background:#252220; padding:10px; border-radius:5px; margin-bottom:10px; border-left:3px solid #4caf50;"><p style="font-size:10px; color:#888;">12/1132</p><p>Adair's children Kelly has grown up and can join battle.</p></div><div style="background:#252220; padding:10px; border-radius:5px; margin-bottom:10px; border-left:3px solid #4caf50;"><p style="font-size:10px; color:#888;">11/1132</p><p>Ken's wife Mackenzie is pregnant!</p></div>`;
        openModal("Info", html);
    });

    document.getElementById('btn-open-mail').addEventListener('click', () => {
        let html = `<div style="background:#252220; padding:15px; border-radius:5px; border:1px solid #4a3e31; display:flex; justify-content:space-between;"><div><p style="color:#ff9800; font-weight:bold;">Data migration compensation!</p><p style="font-size:12px; color:#888;">2024-06-07</p></div><div style="font-size:24px;">📦</div></div>`;
        openModal("Mail", html);
    });

    document.getElementById('btn-open-events').addEventListener('click', () => {
        let html = `<div style="background:#2a1a10; padding:15px; border-radius:5px; margin-bottom:10px; border:1px solid #ff9800;"><p style="color:#ff9800; font-weight:bold; font-size:16px;">Psalms of the Gods - Chapter 43</p><p style="font-size:12px; margin-top:5px;">Kreene, the God of Dance...</p><p style="font-size:10px; color:#ff9800; margin-top:10px;">Active Date: 2026/11/16 ~ 2026/12/12</p></div><div style="background:#1a1a1a; padding:15px; border-radius:5px; border:1px solid #333;"><p style="color:#d4c4a8; font-weight:bold; font-size:16px;">Barbarian Sequel</p><p style="font-size:12px; margin-top:5px;">There seems to be sporadic barbarian attacks...</p></div>`;
        openModal("Events", html);
    });

    document.getElementById('btn-open-market').addEventListener('click', () => {
        let html = `<div style="text-align:center; margin-bottom:15px; color:#ff9800; font-size:16px;">Today's special offer: goods come from Fordrassil.</div><div style="display:flex; justify-content:space-around; margin-bottom:15px;"><div style="text-align:center; background:#252220; padding:10px; border-radius:5px; width:30%;"><p style="font-size:24px;">🥩</p><p style="font-size:10px; color:#8c6d31;">Sold Out</p></div><div style="text-align:center; background:#252220; padding:10px; border-radius:5px; width:30%;"><p style="font-size:24px;">🍄</p><p style="font-size:10px; color:#ff9800;">1</p><p style="font-size:10px; color:#2196f3;">💎 14</p></div><div style="text-align:center; background:#252220; padding:10px; border-radius:5px; width:30%;"><p style="font-size:24px;">🪙</p><p style="font-size:10px; color:#ff9800;">1000</p><p style="font-size:10px; color:#2196f3;">💎 8</p></div></div><p style="text-align:center; font-size:12px; color:#888;">Monthly Refresh after: 02 days</p>`;
        openModal("Daily Market", html);
    });
}

function closeModal() {
    document.getElementById('modal-overlay').classList.remove('active');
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
