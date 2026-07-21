export class MatrixOperations {
  #data;
  #size;

  constructor(data) {
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Matrix must be a non-empty array');
    }

    const size = data.length;

    const isValid = data.every(
      (row) =>
        Array.isArray(row) &&
        row.length === size &&
        row.every((v) => typeof v === 'number' && !Number.isNaN(v))
    );

    if (!isValid) {
      throw new Error('Matrix must be square (NxN) with valid numbers');
    }

    this.#data = data;
    this.#size = size;
  }

  get rows() {
    return this.#size;
  }

  get cols() {
    return this.#size;
  }

  get data() {
    return this.#data;
  }

  #validateSameSize(other) {
    if (!(other instanceof MatrixOperations)) {
      throw new Error('Argument must be a MatrixOperations instance');
    }
    if (other.rows !== this.#size) {
      throw new Error('Matrices must have the same size');
    }
  }

  add(other) {
    this.#validateSameSize(other);

    const result = this.#data.map((row, i) =>
      row.map((val, j) => val + other.data[i][j])
    );

    return new MatrixOperations(result);
  }

  subtract(other) {
    this.#validateSameSize(other);

    const result = this.#data.map((row, i) =>
      row.map((val, j) => val - other.data[i][j])
    );

    return new MatrixOperations(result);
  }

  multiply(other) {
    this.#validateSameSize(other);

    const result = this.#data.map((row, i) =>
      Array.from({ length: this.#size }, (_, j) =>
        row.reduce((sum, val, k) => sum + val * other.data[k][j], 0)
      )
    );

    return new MatrixOperations(result);
  }

  dot(other) {
    this.#validateSameSize(other);

    return this.#data.reduce(
      (sum, row, i) => sum + row.reduce((s, val, j) => s + val * other.data[i][j], 0),
      0
    );
  }

  cross(other) {
    this.#validateSameSize(other);

    const result = this.#data.map((row, i) =>
      row.map((val, j) => val * other.data[i][j])
    );

    return new MatrixOperations(result);
  }

  scalar(k) {
    if (typeof k !== 'number' || Number.isNaN(k)) {
      throw new Error('Scalar must be a number');
    }

    const result = this.#data.map((row) => row.map((val) => val * k));

    return new MatrixOperations(result);
  }

  transpose() {
    const result = Array.from({ length: this.#size }, (_, j) =>
      this.#data.map((row) => row[j])
    );

    return new MatrixOperations(result);
  }

  inverse() {
    if (this.#size === 1) {
      if (this.#data[0][0] === 0) {
        throw new Error('Matrix is singular and cannot be inverted');
      }
      return new MatrixOperations([[1 / this.#data[0][0]]]);
    }

    const n = this.#size;
    const augmented = this.#data.map((row, i) => [
      ...row,
      ...Array.from({ length: n }, (_, j) => (i === j ? 1 : 0)),
    ]);

    for (let col = 0; col < n; col++) {
      let maxRow = col;
      for (let row = col + 1; row < n; row++) {
        if (Math.abs(augmented[row][col]) > Math.abs(augmented[maxRow][col])) {
          maxRow = row;
        }
      }
      [augmented[col], augmented[maxRow]] = [augmented[maxRow], augmented[col]];

      if (Math.abs(augmented[col][col]) < 1e-10) {
        throw new Error('Matrix is singular and cannot be inverted');
      }

      const pivot = augmented[col][col];
      augmented[col] = augmented[col].map((val) => val / pivot);

      for (let row = 0; row < n; row++) {
        if (row !== col) {
          const factor = augmented[row][col];
          augmented[row] = augmented[row].map((val, j) => val - factor * augmented[col][j]);
        }
      }
    }

    const result = augmented.map((row) => row.slice(n));
    return new MatrixOperations(result);
  }
}
