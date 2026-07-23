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
  let selectedMatrix = 'a';
  let cachedGridA = null;
  let cachedGridB = null;

  const emptyTemplate = document.createElement('template');
  emptyTemplate.innerHTML = `<div class="result-empty-state"><div class="empty-icon">=</div><span>Esperando calculo</span><small>Selecciona una operacion y presiona Calcular</small></div>`;

  const gridA = document.querySelectorAll('.matrix-grid')[0];
  const gridB = document.querySelectorAll('.matrix-grid')[1];
  const resultGrid = document.querySelector('.result-grid');
  const opButtons = document.querySelectorAll('.operation');
  const actionButtons = document.querySelectorAll('.actions button');
  const matrixCards = document.querySelectorAll('.matrix-card');
  const matrixSelector = document.getElementById('matrixSelector');

  function init() {
    renderGrid(gridA, sizeA);
    renderGrid(gridB, sizeB);
    setupOperationButtons();
    setupToolbarButtons();
    setupActionButtons();
    setupMatrixSelector();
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

      const rect = toggle.getBoundingClientRect();
      const x = rect.left + rect.width / 2;
      const y = rect.top + rect.height / 2;

      const clone = document.body.cloneNode(true);
      clone.className = 'theme-clone';
      clone.setAttribute('data-theme', current);
      clone.style.setProperty('--tx', x + 'px');
      clone.style.setProperty('--ty', y + 'px');

      if (next === 'dark') {
        document.body.appendChild(clone);
        html.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        void clone.offsetWidth;
        clone.style.setProperty('--theme-radius', '150vmax');
      } else {
        clone.classList.add('contract');
        clone.style.setProperty('--theme-radius', '150vmax');
        document.body.appendChild(clone);
        html.setAttribute('data-theme', next);
        localStorage.setItem('theme', next);
        void clone.offsetWidth;
        clone.style.setProperty('--theme-radius', '0px');
      }

      clone.addEventListener('transitionend', () => {
        clone.remove();
      }, { once: true });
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

  function fillRandom(grid, size) {
    for (let row = 0; row < size; row++) {
      for (let col = 0; col < size; col++) {
        const input = grid.querySelector(`input[data-row="${row}"][data-col="${col}"]`);
        if (input) input.value = Math.floor(Math.random() * 19) - 9;
      }
    }
  }

  /* ========== MATRIX SELECTOR ========== */

  function setupMatrixSelector() {
    const buttons = matrixSelector.querySelectorAll('button');
    buttons.forEach(btn => {
      btn.addEventListener('click', () => {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        selectedMatrix = btn.dataset.matrix;
        updateMatrixLayout();
      });
    });
  }

  function updateMatrixLayout() {
    const isSingle = SINGLE_MATRIX.includes(currentOp);
    const isScalar = currentOp === 'scalar';
    const needsSelector = isSingle || isScalar;

    matrixCards[0].querySelector('.matrix-toolbar').style.display = '';
    matrixCards[1].querySelector('.matrix-toolbar').style.display = '';

    if (!needsSelector) {
      matrixSelector.classList.remove('visible');
      matrixCards[0].style.opacity = '';
      matrixCards[0].style.pointerEvents = '';
      matrixCards[1].style.opacity = '';
      matrixCards[1].style.pointerEvents = '';

      if (!gridA.querySelector('input[data-row]')) {
        renderGrid(gridA, sizeA);
        if (cachedGridA) { writeGrid(gridA, cachedGridA, sizeA); cachedGridA = null; }
      }
      if (!gridB.querySelector('input[data-row]')) {
        renderGrid(gridB, sizeB);
        if (cachedGridB) { writeGrid(gridB, cachedGridB, sizeB); cachedGridB = null; }
      }
      return;
    }

    matrixSelector.classList.add('visible');

    if (isSingle) {
      const inactive = selectedMatrix === 'a' ? 1 : 0;
      matrixCards[selectedMatrix === 'a' ? 0 : 1].style.opacity = '1';
      matrixCards[selectedMatrix === 'a' ? 0 : 1].style.pointerEvents = 'auto';
      matrixCards[inactive].style.opacity = '0.3';
      matrixCards[inactive].style.pointerEvents = 'none';
      const activeGrid = selectedMatrix === 'a' ? gridA : gridB;
      const activeSize = selectedMatrix === 'a' ? sizeA : sizeB;
      if (!activeGrid.querySelector('input[data-row]')) {
        renderGrid(activeGrid, activeSize);
        const cache = selectedMatrix === 'a' ? cachedGridA : cachedGridB;
        if (cache) { writeGrid(activeGrid, cache, activeSize); }
      }
    } else if (isScalar) {
      matrixCards[0].style.opacity = '1';
      matrixCards[0].style.pointerEvents = 'auto';
      matrixCards[1].style.opacity = '1';
      matrixCards[1].style.pointerEvents = 'auto';
      renderScalarInput();
    }
  }

  function setupOperationButtons() {
    opButtons.forEach(button => {
      button.addEventListener('click', () => {
        opButtons.forEach(b => b.classList.remove('active'));
        button.classList.add('active');
        currentOp = OPERATIONS[button.querySelector('small').textContent];
        selectedMatrix = 'a';
        matrixSelector.querySelectorAll('button').forEach(b => {
          b.classList.toggle('active', b.dataset.matrix === 'a');
        });
        updateMatrixLayout();
        showEmptyResult();
      });
    });
  }

  function renderScalarInput() {
    const scalarCard = selectedMatrix === 'a' ? gridB : gridA;
    const scalarSize = selectedMatrix === 'a' ? sizeB : sizeA;
    const matrixCard = selectedMatrix === 'a' ? matrixCards[1] : matrixCards[0];

    if (scalarCard.querySelector('input[data-row]')) {
      const saved = readGrid(scalarCard, scalarSize);
      if (selectedMatrix === 'a') cachedGridB = saved;
      else cachedGridA = saved;
    }

    matrixCard.querySelector('.matrix-toolbar').style.display = 'none';

    scalarCard.innerHTML = '';
    scalarCard.style.gridTemplateColumns = '1fr';

    const input = document.createElement('input');
    input.type = 'number';
    input.value = '1';
    input.style.width = '120px';
    input.style.height = 'var(--cell)';
    input.style.margin = '0 auto';
    input.style.display = 'block';
    scalarCard.appendChild(input);

    const otherGrid = selectedMatrix === 'a' ? gridA : gridB;
    const otherSize = selectedMatrix === 'a' ? sizeA : sizeB;
    const otherCard = selectedMatrix === 'a' ? matrixCards[0] : matrixCards[1];
    otherCard.querySelector('.matrix-toolbar').style.display = '';
    if (!otherGrid.querySelector('input[data-row]')) {
      renderGrid(otherGrid, otherSize);
      const otherCache = selectedMatrix === 'a' ? cachedGridA : cachedGridB;
      if (otherCache) { writeGrid(otherGrid, otherCache, otherSize); }
    }
  }

  /* ========== TOOLBAR ========== */

  function setupToolbarButtons() {
    matrixCards.forEach((card, cardIndex) => {
      const buttons = card.querySelectorAll('.matrix-toolbar button');

      buttons[0].addEventListener('click', () => {
        if (currentOp === 'scalar') {
          const scalarCard = selectedMatrix === 'a' ? 1 : 0;
          if (cardIndex === scalarCard) return;
        }
        changeSize(cardIndex, -1);
      });

      buttons[1].addEventListener('click', () => {
        if (currentOp === 'scalar') {
          const scalarCard = selectedMatrix === 'a' ? 1 : 0;
          if (cardIndex === scalarCard) return;
        }
        changeSize(cardIndex, 1);
      });

      buttons[2].addEventListener('click', () => {
        if (currentOp === 'scalar') {
          const scalarCard = selectedMatrix === 'a' ? 1 : 0;
          if (cardIndex === scalarCard) return;
        }
        const grid = cardIndex === 0 ? gridA : gridB;
        const size = cardIndex === 0 ? sizeA : sizeB;
        fillRandom(grid, size);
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
      const matrixGrid = selectedMatrix === 'a' ? gridA : gridB;
      const matrixSize = selectedMatrix === 'a' ? sizeA : sizeB;
      const a = readGrid(matrixGrid, matrixSize);
      const body = { operation: currentOp, a };

      if (currentOp === 'scalar') {
        const scalarGrid = selectedMatrix === 'a' ? gridB : gridA;
        const scalarInput = scalarGrid.querySelector('input');
        body.b = scalarInput ? (parseFloat(scalarInput.value) || 0) : 0;
      } else if (!SINGLE_MATRIX.includes(currentOp)) {
        const otherGrid = selectedMatrix === 'a' ? gridB : gridA;
        const otherSize = selectedMatrix === 'a' ? sizeB : sizeA;
        body.b = readGrid(otherGrid, otherSize);
      }

      resultGrid.style.gridTemplateColumns = '1fr';
      const loadingDiv = document.createElement('div');
      loadingDiv.className = 'result-loading';
      loadingDiv.style.cssText = 'grid-column:1/-1;text-align:center;color:var(--text-tertiary);padding:40px 0;font-size:.85rem';
      loadingDiv.textContent = 'Calculando...';
      resultGrid.replaceChildren(loadingDiv);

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
    resultGrid.style.gridTemplateColumns = '1fr';
    resultGrid.replaceChildren(emptyTemplate.content.cloneNode(true));
  }

  function showResult(result) {
    const frag = document.createDocumentFragment();

    if (Array.isArray(result)) {
      const rows = result.length;
      const cols = result[0].length;
      resultGrid.style.gridTemplateColumns = `repeat(${cols}, var(--cell))`;

      result.forEach(row => {
        row.forEach(value => {
          const cell = document.createElement('div');
          cell.textContent = Number.isInteger(value) ? value : parseFloat(value.toFixed(6));
          frag.appendChild(cell);
        });
      });
    } else {
      resultGrid.style.gridTemplateColumns = '1fr';
      const cell = document.createElement('div');
      cell.textContent = result;
      frag.appendChild(cell);
    }

    resultGrid.replaceChildren(frag);
  }

  function showError(message) {
    resultGrid.style.gridTemplateColumns = '1fr';
    const errorDiv = document.createElement('div');
    errorDiv.style.cssText = 'grid-column:1/-1;text-align:center;color:var(--error-color);padding:40px 0;font-size:.85rem';
    errorDiv.textContent = message;
    resultGrid.replaceChildren(errorDiv);
  }

  function swapMatrices() {
    if (SINGLE_MATRIX.includes(currentOp) || currentOp === 'scalar') return;

    const matrixA = readGrid(gridA, sizeA);
    const matrixB = readGrid(gridB, sizeB);

    [sizeA, sizeB] = [sizeB, sizeA];

    renderGrid(gridA, sizeA);
    renderGrid(gridB, sizeB);

    writeGrid(gridA, matrixB, sizeA);
    writeGrid(gridB, matrixA, sizeB);
  }

  function clearAll() {
    cachedGridA = null;
    cachedGridB = null;
    gridA.querySelectorAll('input').forEach(input => input.value = '0');
    gridB.querySelectorAll('input').forEach(input => input.value = '0');
    showEmptyResult();
  }

  init();
})();
