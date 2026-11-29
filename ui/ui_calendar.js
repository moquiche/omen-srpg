export function renderCalendar(gameState) {
    var monthsContainer = document.getElementById('months-container');
    if (!monthsContainer) return;
    monthsContainer.innerHTML = '';
    document.getElementById('year-val').innerText = gameState.castle.currentYear;

    // Centro do círculo no topo
    var cx = 200, cy = 0; 
    var radius = 180; 
    
    // De 180 graus (esquerda) a 0 graus (direita)
    var startAngle = 180;
    var endAngle = 0;
    var step = (endAngle - startAngle) / 11; 

    for (var i = 1; i <= 12; i++) {
        var marker = document.createElement('div');
        marker.className = 'month-marker';
        if (i === gameState.castle.currentMonth) marker.className += ' active';
        marker.innerText = i;
        
        var angle = startAngle + ((i - 1) * step);
        var radian = angle * (Math.PI / 180);
        
        // Cálculo trigonométrico para achar X e Y no arco inferior
        var x = cx + (radius * Math.cos(radian));
        var y = cy + (radius * Math.sin(radian));
        
        // Adiciona a borda do container para posicionar corretamente
        marker.style.left = (x + 20) + 'px'; 
        marker.style.top = (y + 20) + 'px';
        
        monthsContainer.appendChild(marker);
    }
}

export function updateResources(gameState) {
    // Função vazia, recursos atualizados direto no game.js
}
