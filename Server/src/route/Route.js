import { Router } from 'express';
import { MatrixOperations } from '../controller/MatrixOperations.js';

const router = Router();

router.post('/calculate', (req, res) => {
  const { operation, a, b } = req.body;
  console.log(`[${new Date().toISOString()}] POST /calculate | operation: ${operation}`);

  try {
    if (!operation || typeof operation !== 'string') {
      console.log('  -> 400 | reason: operation is required');
      return res.status(400).json({ error: 'operation is required' });
    }

    if (!Array.isArray(a)) {
      console.log('  -> 400 | reason: a must be an array');
      return res.status(400).json({ error: 'a must be an array' });
    }

    const matrixA = new MatrixOperations(a);
    const method = matrixA[operation];

    if (typeof method !== 'function') {
      console.log(`  -> 400 | reason: Operation '${operation}' is not supported`);
      return res.status(400).json({ error: `Operation '${operation}' is not supported` });
    }

    const args = typeof b !== 'undefined'
      ? operation === 'scalar'
        ? [b]
        : [new MatrixOperations(b)]
      : [];

    const result = method.apply(matrixA, args);
    const data = result instanceof MatrixOperations ? result.data : result;

    console.log(`  -> 200 | result: ${JSON.stringify(data)}`);
    return res.json({ result: data });
  } catch (err) {
    console.log(`  -> 400 | error: ${err.message}`);
    return res.status(400).json({ error: err.message });
  }
});

export default router;
