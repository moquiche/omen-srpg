// ui/ui_calendar.js - Visual Module for Time and Resources

export function renderCalendar(gameState) {
    var monthsContainer = document.getElementById('months-container');
    if (!monthsContainer) return;
    
    monthsContainer.innerHTML = '';
    document.getElementById('year-val').innerText = gameState.castle.currentYear;

    var cx = 180, cy = 180, radius = 145;
    var startAngle = -155, endAngle = -25;
    var step = (endAngle - startAngle) / 11;

    for (var i = 1; i <= 12; i++) {
        var marker = document.createElement('div');
        marker.className = 'month-marker';
        if (i === gameState.castle.currentMonth) marker.className += ' active';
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

export function updateResources(gameState) {
    var silverDisplay = document.getElementById('silver-display');
    var foodDisplay = document.getElementById('food-display');
    
    if (silverDisplay) silverDisplay.innerText = 'Prata: ' + gameState.castle.silver;
    if (foodDisplay) foodDisplay.innerText = 'Comida: ' + gameState.castle.food;
}
