export class MatrixOperations {
  constructor(data) {
    if (!Array.isArray(data) || data.length === 0) {
      throw new Error('Matrix must be a non-empty array');
    }

    const size = data.length;

    for (const row of data) {
      if (!Array.isArray(row) || row.length !== size) {
        throw new Error('Matrix must be square (NxN)');
      }
      for (const value of row) {
        if (typeof value !== 'number' || Number.isNaN(value)) {
          throw new Error('All elements must be numbers');
        }
      }
    }

    this.data = data;
    this.size = size;
  }

  get rows() {
    return this.size;
  }

  get cols() {
    return this.size;
  }

  add(other) {
    if (!(other instanceof MatrixOperations)) {
      throw new Error('Argument must be a MatrixOperations instance');
    }
    if (other.size !== this.size) {
      throw new Error('Matrices must have the same size');
    }

    const result = [];
    for (let i = 0; i < this.size; i++) {
      const row = [];
      for (let j = 0; j < this.size; j++) {
        row.push(this.data[i][j] + other.data[i][j]);
      }
      result.push(row);
    }
    return new MatrixOperations(result);
  }

  transpose() {
    const result = [];
    for (let j = 0; j < this.size; j++) {
      const row = [];
      for (let i = 0; i < this.size; i++) {
        row.push(this.data[i][j]);
      }
      result.push(row);
    }
    return new MatrixOperations(result);
  }

  subtract(other) {
    if (!(other instanceof MatrixOperations)) {
      throw new Error('Argument must be a MatrixOperations instance');
    }
    if (other.size !== this.size) {
      throw new Error('Matrices must have the same size');
    }

    const result = [];
    for (let i = 0; i < this.size; i++) {
      const row = [];
      for (let j = 0; j < this.size; j++) {
        row.push(this.data[i][j] - other.data[i][j]);
      }
      result.push(row);
    }
    return new MatrixOperations(result);
  }
}
