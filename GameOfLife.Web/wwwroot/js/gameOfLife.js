window.gameOfLife = (function () {
    let canvas, ctx;
    let grid;
    let gridSizeX, gridSizeY;
    let squareSize;
    let animationId;
    let gameSpeed;
    let isRunning = false;
    let cols, rows;
    let backgroundColor, gridLineColor, filledSquareColor;

    function init(newGridSizeX, newGridSizeY, newSquareSize, speed, bgColor, gridColor, filledColor) {
        pauseGame();
        gridSizeX = newGridSizeX;
        gridSizeY = newGridSizeY;
        squareSize = newSquareSize;
        gameSpeed = speed;
        backgroundColor = bgColor;
        gridLineColor = gridColor;
        filledSquareColor = filledColor;

        canvas = document.getElementById('gameCanvas');
        ctx = canvas.getContext('2d');

        canvas.width = gridSizeX * squareSize;
        canvas.height = gridSizeY * squareSize;

        cols = gridSizeX;
        rows = gridSizeY;

        grid = Array.from({ length: cols }, () => Array(rows).fill(0));

        canvas.addEventListener('mousedown', toggleCell);
        draw();
    }

    function toggleCell(event) {
        const rect = canvas.getBoundingClientRect();
        const mouseX = event.clientX - rect.left;
        const mouseY = event.clientY - rect.top;
        const x = Math.floor(mouseX / squareSize);
        const y = Math.floor(mouseY / squareSize);

        if (x >= 0 && x < cols && y >= 0 && y < rows) {
            grid[x][y] = grid[x][y] === 1 ? 0 : 1;
            draw();
        }
    }

    function animate() {
        if (!isRunning) return;
        grid = nextGeneration(grid);
        draw();
        animationId = setTimeout(animate, gameSpeed);
    }

    function draw() {
        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, canvas.width, canvas.height);

        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                const x = i * squareSize;
                const y = j * squareSize;
                if (grid[i][j] === 1) {
                    ctx.fillStyle = filledSquareColor;
                    ctx.fillRect(x, y, squareSize, squareSize);
                }
                ctx.strokeStyle = gridLineColor;
                ctx.strokeRect(x, y, squareSize, squareSize);
            }
        }
    }

    function nextGeneration(grid) {
        return grid.map((arr, i) => arr.map((cell, j) => {
            const neighbors = countNeighbors(grid, i, j);
            if (cell === 0 && neighbors === 3) return 1;
            if (cell === 1 && (neighbors < 2 || neighbors > 3)) return 0;
            return cell;
        }));
    }

    function countNeighbors(grid, x, y) {
        let sum = 0;
        for (let i = -1; i < 2; i++) {
            for (let j = -1; j < 2; j++) {
                const col = (x + i + cols) % cols;
                const row = (y + j + rows) % rows;
                sum += grid[col][row];
            }
        }
        return sum - grid[x][y];
    }

    function updateParameters(newGridSizeX, newGridSizeY, newSquareSize, speed, bgColor, gridColor, filledColor) {
        init(newGridSizeX, newGridSizeY, newSquareSize, speed, bgColor, gridColor, filledColor);
    }

    function updateColorsAndSpeed(speed, bgColor, gridColor, filledColor) {
        gameSpeed = speed;
        backgroundColor = bgColor;
        gridLineColor = gridColor;
        filledSquareColor = filledColor;
        draw();
    }

    function playGame() {
        if (!isRunning) {
            isRunning = true;
            animate();
        }
    }

    function pauseGame() {
        isRunning = false;
        clearTimeout(animationId);
    }

    function stepGame() {
        if (!isRunning) {
            grid = nextGeneration(grid);
            draw();
        }
    }

    function clearBoard() {
        pauseGame();
        grid = grid.map(row => row.fill(0));
        draw();
    }

    function randomizeBoard(density) {
        pauseGame();
        grid = grid.map(row => row.map(() => Math.random() < (density / 100) ? 1 : 0));
        draw();
    }

    return {
        updateParameters,
        updateColorsAndSpeed,
        playGame,
        pauseGame,
        stepGame,
        clearBoard,
        randomizeBoard
    };
})();

// S toggles the settings panel.
document.addEventListener('keydown', function (event) {
    if (event.key === 's' || event.key === 'S') {
        const settingsPanel = document.getElementById('settingsPanel');
        if (!settingsPanel) return;
        settingsPanel.style.display = settingsPanel.style.display === 'none' ? 'block' : 'none';
    }
});
