// ui/ui_castle.js - Visual Module for Castle and Characters

export function renderCharacters(gameState) {
    var container = document.getElementById('character-cards');
    if (!container) return;
    container.innerHTML = '';

    for (var i = 0; i < gameState.characters.length; i++) {
        var char = gameState.characters[i];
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

export function renderCastle(gameState, selectedWorkerId, onWorkerClick) {
    var farmSlot = document.getElementById('farm-slots');
    var trainSlot = document.getElementById('training-slots');
    var workerList = document.getElementById('worker-list');
    
    if (!farmSlot || !trainSlot || !workerList) return;

    farmSlot.innerHTML = '';
    trainSlot.innerHTML = '';

    for (var i = 0; i < gameState.characters.length; i++) {
        var char = gameState.characters[i];
        if (char.status === "Farm") {
            farmSlot.innerHTML += '<div class="worker-token">' + char.name + '</div>';
        } else if (char.status === "Train") {
            trainSlot.innerHTML += '<div class="worker-token">' + char.name + '</div>';
        }
    }

    if (farmSlot.innerHTML === '') farmSlot.innerHTML = '<span style="color:#555; font-size:12px; padding:5px;">Vazio</span>';
    if (trainSlot.innerHTML === '') trainSlot.innerHTML = '<span style="color:#555; font-size:12px; padding:5px;">Vazio</span>';

    workerList.innerHTML = '';

    for (var k = 0; k < gameState.characters.length; k++) {
        var c = gameState.characters[k];
        var btn = document.createElement('button');
        btn.className = 'worker-btn';
        if (selectedWorkerId === c.id) btn.className += ' selected';
        
        var statusText = c.status === "Idle" ? "Disponível" : c.status;
        btn.innerHTML = '<b>' + c.name + '</b> - ' + statusText;
        
        (function(charId) {
            btn.onclick = function() { onWorkerClick(charId); };
        })(c.id);
        
        workerList.appendChild(btn);
    }
}
