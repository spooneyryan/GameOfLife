// Conway's Game of Life: the simulation and the canvas drawing.
// The Razor component owns the settings and calls in through window.gameOfLife.
window.gameOfLife = (function () {
    let canvas, ctx;
    let grid = [];
    let cols = 0, rows = 0;
    let squareSize = 10;
    let gameSpeed = 100;
    let backgroundColor = '#000000', gridLineColor = '#333333', filledSquareColor = '#ffffff';
    let timer;
    let isRunning = false;
    let generation = 0;

    function emptyGrid(c, r) {
        return Array.from({ length: c }, () => new Uint8Array(r));
    }

    // Size the backing store to the device pixel ratio so cells and grid
    // lines stay sharp, while the CSS size stays in layout pixels.
    function sizeCanvas() {
        const dpr = window.devicePixelRatio || 1;
        const width = cols * squareSize;
        const height = rows * squareSize;
        canvas.width = Math.round(width * dpr);
        canvas.height = Math.round(height * dpr);
        canvas.style.width = width + 'px';
        canvas.style.aspectRatio = width + ' / ' + height;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    }

    function attach() {
        const el = document.getElementById('gameCanvas');
        if (el === canvas) return;
        canvas = el;
        ctx = canvas.getContext('2d');
        canvas.addEventListener('mousedown', toggleCell);
    }

    function init(newCols, newRows, newSquareSize, speed, bgColor, gridColor, filledColor) {
        pauseGame();
        attach();
        cols = newCols;
        rows = newRows;
        squareSize = newSquareSize;
        gameSpeed = speed;
        backgroundColor = bgColor;
        gridLineColor = gridColor;
        filledSquareColor = filledColor;
        grid = emptyGrid(cols, rows);
        generation = 0;
        sizeCanvas();
        draw();
    }

    // Change the board's size without losing it: live cells that still fit
    // are kept, and a running simulation keeps running.
    function resize(newCols, newRows, newSquareSize) {
        const next = emptyGrid(newCols, newRows);
        for (let i = 0; i < Math.min(cols, newCols); i++) {
            for (let j = 0; j < Math.min(rows, newRows); j++) {
                next[i][j] = grid[i][j];
            }
        }
        grid = next;
        cols = newCols;
        rows = newRows;
        squareSize = newSquareSize;
        sizeCanvas();
        draw();
    }

    function toggleCell(event) {
        // The canvas can be scaled down by CSS on narrow screens, so map the
        // click through its displayed size rather than squareSize.
        const rect = canvas.getBoundingClientRect();
        const x = Math.floor((event.clientX - rect.left) * cols / rect.width);
        const y = Math.floor((event.clientY - rect.top) * rows / rect.height);

        if (x >= 0 && x < cols && y >= 0 && y < rows) {
            grid[x][y] = grid[x][y] ? 0 : 1;
            draw();
        }
    }

    function animate() {
        if (!isRunning) return;
        advance();
        timer = setTimeout(animate, gameSpeed);
    }

    function advance() {
        grid = nextGeneration(grid);
        generation++;
        draw();
    }

    function draw() {
        const width = cols * squareSize;
        const height = rows * squareSize;
        let population = 0;

        ctx.fillStyle = backgroundColor;
        ctx.fillRect(0, 0, width, height);

        ctx.fillStyle = filledSquareColor;
        for (let i = 0; i < cols; i++) {
            const column = grid[i];
            for (let j = 0; j < rows; j++) {
                if (column[j]) {
                    ctx.fillRect(i * squareSize, j * squareSize, squareSize, squareSize);
                    population++;
                }
            }
        }

        // One path for every grid line, each a single device pixel wide and
        // offset by half a pixel so it lands on the pixel grid.
        const dpr = window.devicePixelRatio || 1;
        const half = 0.5 / dpr;
        ctx.strokeStyle = gridLineColor;
        ctx.lineWidth = 1 / dpr;
        ctx.beginPath();
        for (let i = 0; i <= cols; i++) {
            const x = i === cols ? width - half : i * squareSize + half;
            ctx.moveTo(x, 0);
            ctx.lineTo(x, height);
        }
        for (let j = 0; j <= rows; j++) {
            const y = j === rows ? height - half : j * squareSize + half;
            ctx.moveTo(0, y);
            ctx.lineTo(width, y);
        }
        ctx.stroke();

        report(population);
    }

    // The component renders these elements empty and never writes to them,
    // so updating them here does not fight Blazor's rendering.
    function report(population) {
        const gen = document.getElementById('golGeneration');
        const pop = document.getElementById('golPopulation');
        if (gen) gen.textContent = generation.toLocaleString();
        if (pop) pop.textContent = population.toLocaleString();
    }

    function nextGeneration(current) {
        const next = emptyGrid(cols, rows);
        for (let i = 0; i < cols; i++) {
            for (let j = 0; j < rows; j++) {
                const neighbors = countNeighbors(current, i, j);
                next[i][j] = (neighbors === 3 || (current[i][j] && neighbors === 2)) ? 1 : 0;
            }
        }
        return next;
    }

    // The board wraps at the edges.
    function countNeighbors(current, x, y) {
        let sum = 0;
        for (let i = -1; i < 2; i++) {
            for (let j = -1; j < 2; j++) {
                const col = (x + i + cols) % cols;
                const row = (y + j + rows) % rows;
                sum += current[col][row];
            }
        }
        return sum - current[x][y];
    }

    function updateParameters(newCols, newRows, newSquareSize, speed, bgColor, gridColor, filledColor) {
        init(newCols, newRows, newSquareSize, speed, bgColor, gridColor, filledColor);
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
        clearTimeout(timer);
    }

    function stepGame() {
        if (!isRunning) advance();
    }

    function clearBoard() {
        pauseGame();
        grid = emptyGrid(cols, rows);
        generation = 0;
        draw();
    }

    function randomizeBoard(density) {
        pauseGame();
        const p = density / 100;
        grid = grid.map(column => column.map(() => Math.random() < p ? 1 : 0));
        generation = 0;
        draw();
    }

    return {
        updateParameters,
        resize,
        updateColorsAndSpeed,
        playGame,
        pauseGame,
        stepGame,
        clearBoard,
        randomizeBoard
    };
})();

// S collapses or expands the settings window, unless a field has focus.
document.addEventListener('keydown', function (event) {
    if (event.key !== 's' && event.key !== 'S') return;
    if (event.ctrlKey || event.metaKey || event.altKey) return;
    const target = event.target;
    if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA' || target.isContentEditable)) return;
    const toggle = document.getElementById('settingsToggle');
    if (toggle) toggle.click();
});
