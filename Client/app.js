(() => {
  'use strict';

  const API_URL = 'http://localhost:3000/calculate';

  const OPERATIONS = {
    Suma: 'add',
    Resta: 'subtract',
    Producto: 'multiply',
    Punto: 'dot',
    Cruz: 'cross',
    Escalar: 'scalar',
    Inversa: 'inverse',
    Transpuesta: 'transpose'
  };

  const SINGLE_MATRIX = ['inverse', 'transpose'];

  let currentOp = 'add';
  let sizeA = 3;
  let sizeB = 3;

  const gridA = document.querySelectorAll('.matrix-grid')[0];
  const gridB = document.querySelectorAll('.matrix-grid')[1];
  const resultGrid = document.querySelector('.result-grid');
  const opButtons = document.querySelectorAll('.operation');
  const actionButtons = document.querySelectorAll('.actions button');
  const matrixCards = document.querySelectorAll('.matrix-card');

  function init() {
    renderGrid(gridA, sizeA);
    renderGrid(gridB, sizeB);
    setupOperationButtons();
    setupToolbarButtons();
    setupActionButtons();
    setupThemeToggle();
    showEmptyResult();
  }

  /* ========== THEME TOGGLE ========== */

  function setupThemeToggle() {
    const toggle = document.getElementById('themeToggle');
    const html = document.documentElement;

    const saved = localStorage.getItem('theme');
    if (saved) {
      html.setAttribute('data-theme', saved);
    }

    toggle.addEventListener('click', () => {
      const current = html.getAttribute('data-theme');
      const next = current === 'dark' ? 'light' : 'dark';
      html.setAttribute('data-theme', next);
      localStorage.setItem('theme', next);
    });
  }

  /* ========== GRID ========== */

  function renderGrid(grid, size) {
    grid.innerHTML = '';
    grid.style.gridTemplateColumns = `repeat(${size}, var(--cell))`;

    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const input = document.createElement('input');
        input.type = 'number';
        input.value = '0';
        input.dataset.row = row;
        input.dataset.col = col;
        grid.appendChild(input);
      }
    }
  }

  function readGrid(grid, size) {
    const matrix = [];
    for (let row = 0; row < size; row++) {
      const rowData = [];
      for (let col = 0; col < size; col++) {
        const input = grid.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
        rowData.push(input ? (parseFloat(input.value) || 0) : 0);
      }
      matrix.push(rowData);
    }
    return matrix;
  }

  function writeGrid(grid, matrix, size) {
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const input = grid.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
        if (input) input.value = matrix[row][col];
      }
    }
  }

  /* ========== OPERATIONS ========== */

  function setupOperationButtons() {
    opButtons.forEach(button => {
      button.addEventListener('click', () => {
        opButtons.forEach(b => b.classList.remove('active'));
        button.classList.add('active');
        currentOp = OPERATIONS[button.querySelector('small').textContent];
        updateMatrixB();
        showEmptyResult();
      });
    });
  }

  function updateMatrixB() {
    const cardB = matrixCards[1];

    if (SINGLE_MATRIX.includes(currentOp)) {
      cardB.style.opacity = '0.3';
      cardB.style.pointerEvents = 'none';
    } else if (currentOp === 'scalar') {
      cardB.style.opacity = '1';
      cardB.style.pointerEvents = 'auto';
      renderScalarInput();
    } else {
      cardB.style.opacity = '1';
      cardB.style.pointerEvents = 'auto';
      renderGrid(gridB, sizeB);
    }
  }

  function renderScalarInput() {
    gridB.innerHTML = '';
    gridB.style.gridTemplateColumns = '1fr';

    const input = document.createElement('input');
    input.type = 'number';
    input.value = '1';
    input.style.width = '120px';
    input.style.height = 'var(--cell)';
    input.style.margin = '0 auto';
    input.style.display = 'block';
    gridB.appendChild(input);
  }

  /* ========== TOOLBAR ========== */

  function setupToolbarButtons() {
    matrixCards.forEach((card, cardIndex) => {
      const buttons = card.querySelectorAll('.matrix-toolbar button');

      buttons.forEach((button, btnIndex) => {
        button.addEventListener('click', () => {
          if (cardIndex === 1 && currentOp === 'scalar') return;
          const delta = btnIndex % 2 === 0 ? -1 : 1;
          changeSize(cardIndex, delta);
        });
      });
    });
  }

  function changeSize(cardIndex, delta) {
    const currentSize = cardIndex === 0 ? sizeA : sizeB;
    const newSize = Math.max(1, Math.min(8, currentSize + delta));
    if (newSize === currentSize) return;

    if (cardIndex === 0) sizeA = newSize;
    else sizeB = newSize;

    renderGrid(cardIndex === 0 ? gridA : gridB, newSize);
  }

  /* ========== ACTIONS ========== */

  function setupActionButtons() {
    actionButtons[0].addEventListener('click', calculate);
    actionButtons[1].addEventListener('click', swapMatrices);
    actionButtons[2].addEventListener('click', clearAll);
  }

  async function calculate() {
    try {
      const a = readGrid(gridA, sizeA);
      const body = { operation: currentOp, a };

      if (!SINGLE_MATRIX.includes(currentOp)) {
        if (currentOp === 'scalar') {
          const scalarInput = gridB.querySelector('input');
          body.b = scalarInput ? (parseFloat(scalarInput.value) || 0) : 0;
        } else {
          body.b = readGrid(gridB, sizeB);
        }
      }

      resultGrid.innerHTML = '';
      resultGrid.style.gridTemplateColumns = '1fr';
      const loadingDiv = document.createElement('div');
      loadingDiv.className = 'result-loading';
      loadingDiv.style.cssText = 'grid-column:1/-1;text-align:center;color:var(--text-tertiary);padding:40px 0;font-size:.85rem';
      loadingDiv.textContent = 'Calculando...';
      resultGrid.appendChild(loadingDiv);

      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(body)
      });

      const data = await response.json();

      if (!response.ok) {
        showError(data.error);
        return;
      }

      showResult(data.result);
    } catch {
      showError('Error de conexion con el servidor');
    }
  }

  function showEmptyResult() {
    resultGrid.innerHTML = '';
    resultGrid.style.gridTemplateColumns = '1fr';

    const emptyState = document.createElement('div');
    emptyState.className = 'result-empty-state';
    emptyState.innerHTML = `
      <div class="empty-icon">=</div>
      <span>Esperando calculo</span>
      <small>Selecciona una operacion y presiona Calcular</small>
    `;
    resultGrid.appendChild(emptyState);
  }

  function showResult(result) {
    resultGrid.innerHTML = '';

    if (Array.isArray(result)) {
      const rows = result.length;
      const cols = result[0].length;
      resultGrid.style.gridTemplateColumns = `repeat(${cols}, var(--cell))`;

      result.forEach(row => {
        row.forEach(value => {
          const cell = document.createElement('div');
          cell.textContent = Number.isInteger(value) ? value : parseFloat(value.toFixed(6));
          resultGrid.appendChild(cell);
        });
      });
    } else {
      resultGrid.style.gridTemplateColumns = '1fr';
      const cell = document.createElement('div');
      cell.textContent = result;
      resultGrid.appendChild(cell);
    }
  }

  function showError(message) {
    resultGrid.innerHTML = '';
    resultGrid.style.gridTemplateColumns = '1fr';

    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = 'grid-column:1/-1;text-align:center;color:var(--error-color);padding:40px 0;font-size:.85rem';
    errorDiv.textContent = message;
    resultGrid.appendChild(errorDiv);
  }

  function swapMatrices() {
    if (currentOp === 'scalar') return;

    const matrixA = readGrid(gridA, sizeA);
    const matrixB = readGrid(gridB, sizeB);

    [sizeA, sizeB] = [sizeB, sizeA];

    renderGrid(gridA, sizeA);
    renderGrid(gridB, sizeB);

    writeGrid(gridA, matrixB, sizeA);
    writeGrid(gridB, matrixA, sizeB);
  }

  function clearAll() {
    gridA.querySelectorAll('input').forEach(input => input.value = '0');

    if (currentOp !== 'scalar') {
      gridB.querySelectorAll('input').forEach(input => input.value = '0');
    } else {
      const scalarInput = gridB.querySelector('input');
      if (scalarInput) scalarInput.value = '1';
    }

    showEmptyResult();
  }

  init();
})();
