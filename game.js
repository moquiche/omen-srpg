// Game State - MVP Initialization
var gameData = {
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

var selectedWorkerId = null;

function drawCalendar() {
    var monthsContainer = document.getElementById('months-container');
    monthsContainer.innerHTML = '';
    
    document.getElementById('year-val').innerText = gameData.castle.currentYear;
    document.getElementById('silver-display').innerText = 'Prata: ' + gameData.castle.silver;
    document.getElementById('food-display').innerText = 'Comida: ' + gameData.castle.food;

    var cx = 180, cy = 180, radius = 145;
    var startAngle = -155, endAngle = -25;
    var step = (endAngle - startAngle) / 11;

    for (var i = 1; i <= 12; i++) {
        var marker = document.createElement('div');
        marker.className = 'month-marker';
        if (i === gameData.castle.currentMonth) marker.className += ' active';
        marker.innerText = i;
        
        var angle = startAngle + ((i - 1) * step);
        var radian = angle * (Math.PI / 180);
        var x = cx + (radius * Math.cos(radian));
        var y = cy + (radius * Math.sin(radian));
        
        marker.style.left = x + 'px';
        marker.style.top = y + 'px';
        monthsContainer.appendChild(marker);
    }
}

function nextMonth() {
    gameData.castle.currentMonth++;
    if (gameData.castle.currentMonth > 12) {
        gameData.castle.currentMonth = 1;
        gameData.castle.currentYear++;
    }

    var currentSilverProd = gameData.castle.baseSilverProduction;
    var currentFoodProd = gameData.castle.baseFoodProduction;

    for (var i = 0; i < gameData.characters.length; i++) {
        var char = gameData.characters[i];
        if (char.status === "Farm") {
            currentFoodProd += 150;
        }
    }

    gameData.castle.silver += currentSilverProd;
    gameData.castle.food += currentFoodProd;
    gameData.castle.food -= gameData.castle.foodConsumption;

    if (gameData.castle.food < 0) {
        gameData.castle.food = 0;
        alert("O CASTELO PASSOU FOME! O moral das tropas caiu drasticamente.");
    }

    drawCalendar();
    renderCastle();
}

function initGame() {
    drawCalendar();
    renderCharacters();
    renderCastle();
    document.getElementById('btn-next-month').addEventListener('click', nextMonth);
    setupNavigation();
}

function renderCharacters() {
    var container = document.getElementById('character-cards');
    container.innerHTML = '';

    for (var i = 0; i < gameData.characters.length; i++) {
        var char = gameData.characters[i];
        var card = document.createElement('div');
        card.className = 'character-card';
        
        var html = '';
        html += '<div class="char-header">';
        html += '  <div><div class="char-name">' + char.name + ' <span style="font-size:10px; color:#666;">(' + char.age + ')</span></div>';
        html += '  <div class="char-title">' + char.title + ' | ' + char.status + '</div></div>';
        html += '  <div class="char-class">Lv. ' + char.level + '<span>' + char.class + '</span></div>';
        html += '</div>';
        
        html += '<div class="char-body">';
        var statsList = ['STR', 'VIT', 'DEX', 'PER', 'AGI', 'WIL'];
        for (var j = 0; j < statsList.length; j++) {
            var sName = statsList[j], val = char.stats[sName], cap = char.caps[sName], pot = char.potential[sName];
            var percent = (val / cap) * 100;
            if (percent > 100) percent = 100;
            
            html += '<div class="stat-row">';
            html += '  <div class="stat-name">' + sName + '</div>';
            html += '  <div class="stat-bar-container"><div class="stat-bar" style="width:' + percent + '%"></div></div>';
            html += '  <div class="stat-values"><span class="stat-val">' + val + '</span> / <span class="pot-' + pot + '">' + pot + '</span></div>';
            html += '</div>';
        }
        html += '</div>';
        
        card.innerHTML = html;
        card.addEventListener('click', function() { this.querySelector('.char-body').classList.toggle('active'); });
        container.appendChild(card);
    }
}

function renderCastle() {
    var farmSlot = document.getElementById('farm-slots');
    var trainSlot = document.getElementById('training-slots');
    farmSlot.innerHTML = '';
    trainSlot.innerHTML = '';

    for (var i = 0; i < gameData.characters.length; i++) {
        var char = gameData.characters[i];
        if (char.status === "Farm") {
            farmSlot.innerHTML += '<div class="worker-token">' + char.name + '</div>';
        } else if (char.status === "Train") {
            trainSlot.innerHTML += '<div class="worker-token">' + char.name + '</div>';
        }
    }

    if (farmSlot.innerHTML === '') farmSlot.innerHTML = '<span style="color:#555; font-size:12px; padding:5px;">Vazio</span>';
    if (trainSlot.innerHTML === '') trainSlot.innerHTML = '<span style="color:#555; font-size:12px; padding:5px;">Vazio</span>';

    var workerList = document.getElementById('worker-list');
    workerList.innerHTML = '';

    for (var k = 0; k < gameData.characters.length; k++) {
        var c = gameData.characters[k];
        var btn = document.createElement('button');
        btn.className = 'worker-btn';
        if (selectedWorkerId === c.id) btn.className += ' selected';
        
        var statusText = c.status === "Idle" ? "Disponível" : c.status;
        btn.innerHTML = '<b>' + c.name + '</b> - ' + statusText;
        
        btn.onclick = (function(charId) {
            return function() {
                selectedWorkerId = charId;
                renderCastle();
                checkAssignment();
            };
        })(c.id);
        
        workerList.appendChild(btn);
    }
}

function checkAssignment() {
    if (!selectedWorkerId) return;
    var char = gameData.characters.find(function(c) { return c.id === selectedWorkerId; });
    if (!char) return;

    var action = prompt("Para onde enviar " + char.name + "?\nDigite: 1 para Fazenda, 2 para Treino, 3 para Descansar (Idle)");
    
    if (action === "1") char.status = "Farm";
    else if (action === "2") char.status = "Train";
    else if (action === "3") char.status = "Idle";
    
    selectedWorkerId = null;
    renderCastle();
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
