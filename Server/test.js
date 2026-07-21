import assert from 'node:assert/strict';
import { MatrixOperations } from './src/controller/MatrixOperations.js';

const A = new MatrixOperations([
  [1, 2],
  [3, 4],
]);

const B = new MatrixOperations([
  [5, 6],
  [7, 8],
]);

let passed = 0;
let failed = 0;

const EPSILON = 1e-9;

const test = (name, fn) => {
  try {
    fn();
    console.log(`  ✓ ${name}`);
    passed++;
  } catch (e) {
    console.log(`  ✗ ${name}`);
    console.log(`    ${e.message}`);
    failed++;
  }
};

const approxEqual = (a, b) => Math.abs(a - b) < EPSILON;

const assertMatrixApprox = (actual, expected) => {
  assert.equal(actual.length, expected.length, 'row count mismatch');
  actual.forEach((row, i) => {
    assert.equal(row.length, expected[i].length, `col count mismatch at row ${i}`);
    row.forEach((val, j) => {
      assert.ok(
        approxEqual(val, expected[i][j]),
        `[${i}][${j}] expected ${expected[i][j]} got ${val}`
      );
    });
  });
};

console.log('\n=== add ===');
test('suma 2x2', () => {
  const r = A.add(B);
  assert.deepEqual(r.data, [[6, 8], [10, 12]]);
});

test('suma identidad', () => {
  const I = new MatrixOperations([[1, 0], [0, 1]]);
  assert.deepEqual(A.add(I).data, [[2, 2], [3, 5]]);
});

console.log('\n=== subtract ===');
test('resta 2x2', () => {
  const r = B.subtract(A);
  assert.deepEqual(r.data, [[4, 4], [4, 4]]);
});

test('resta consigo mismo = ceros', () => {
  assert.deepEqual(A.subtract(A).data, [[0, 0], [0, 0]]);
});

console.log('\n=== multiply ===');
test('producto matricial 2x2', () => {
  const r = A.multiply(B);
  assert.deepEqual(r.data, [[19, 22], [43, 50]]);
});

test('producto con identidad = original', () => {
  const I = new MatrixOperations([[1, 0], [0, 1]]);
  assert.deepEqual(A.multiply(I).data, [[1, 2], [3, 4]]);
});

test('producto 3x3', () => {
  const C = new MatrixOperations([
    [1, 2, 3],
    [4, 5, 6],
    [7, 8, 9],
  ]);
  const D = new MatrixOperations([
    [9, 8, 7],
    [6, 5, 4],
    [3, 2, 1],
  ]);
  const r = C.multiply(D);
  assert.deepEqual(r.data, [
    [30, 24, 18],
    [84, 69, 54],
    [138, 114, 90],
  ]);
});

console.log('\n=== dot ===');
test('producto punto 2x2', () => {
  assert.equal(A.dot(B), 70);
});

test('producto punto consigo mismo', () => {
  assert.equal(A.dot(A), 30);
});

console.log('\n=== cross ===');
test('producto cruz 2x2', () => {
  const r = A.cross(B);
  assert.deepEqual(r.data, [[5, 12], [21, 32]]);
});

console.log('\n=== scalar ===');
test('escalar por 3', () => {
  const r = A.scalar(3);
  assert.deepEqual(r.data, [[3, 6], [9, 12]]);
});

test('escalar por 0', () => {
  const r = A.scalar(0);
  assert.deepEqual(r.data, [[0, 0], [0, 0]]);
});

test('escalar por -1', () => {
  const r = A.scalar(-1);
  assert.deepEqual(r.data, [[-1, -2], [-3, -4]]);
});

console.log('\n=== transpose ===');
test('transpuesta 2x2', () => {
  const r = A.transpose();
  assert.deepEqual(r.data, [[1, 3], [2, 4]]);
});

test('transpuesta de simétrica', () => {
  const S = new MatrixOperations([[1, 2], [2, 5]]);
  assert.deepEqual(S.transpose().data, [[1, 2], [2, 5]]);
});

test('doble transpuesta = original', () => {
  assert.deepEqual(A.transpose().transpose().data, A.data);
});

console.log('\n=== inverse ===');
test('inversa 2x2', () => {
  const r = A.inverse();
  assertMatrixApprox(r.data, [[-2, 1], [1.5, -0.5]]);
});

test('inversa 1x1', () => {
  const m = new MatrixOperations([[5]]);
  assert.deepEqual(m.inverse().data, [[0.2]]);
});

test('inversa de identidad = identidad', () => {
  const I = new MatrixOperations([[1, 0], [0, 1]]);
  assert.deepEqual(I.inverse().data, [[1, 0], [0, 1]]);
});

test('A * A⁻¹ = I (aprox)', () => {
  const I = A.multiply(A.inverse());
  assertMatrixApprox(I.data, [[1, 0], [0, 1]]);
});

test('inversa 3x3', () => {
  const C = new MatrixOperations([
    [2, 1, 1],
    [1, 3, 2],
    [1, 0, 0],
  ]);
  const inv = C.inverse();
  const product = C.multiply(inv);
  product.data.forEach((row, i) =>
    row.forEach((val, j) => {
      assert.ok(Math.abs(val - (i === j ? 1 : 0)) < 1e-9, `A*A⁻¹ [${i}][${j}] = ${val}`);
    })
  );
});

console.log('\n=== errores ===');
test('matriz no cuadrada lanza error', () => {
  assert.throws(() => new MatrixOperations([[1, 2, 3], [4, 5, 6]]));
});

test('matriz con no-numéricos lanza error', () => {
  assert.throws(() => new MatrixOperations([[1, 'a'], [3, 4]]));
});

test('tamaños distintos lanza error', () => {
  const C = new MatrixOperations([[1, 2, 3], [4, 5, 6], [7, 8, 9]]);
  assert.throws(() => A.add(C));
});

test('matriz singular lanza error en inversa', () => {
  const singular = new MatrixOperations([[1, 2], [2, 4]]);
  assert.throws(() => singular.inverse());
});

test('scalar con no-número lanza error', () => {
  assert.throws(() => A.scalar('x'));
});

console.log(`\n=== Resultado: ${passed} pasaron, ${failed} fallaron ===\n`);
process.exit(failed > 0 ? 1 : 0);
