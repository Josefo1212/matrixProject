import express from 'express';
import cors from 'cors';
import operationsRouter from './route/Route.js';

const app = express();

app.use(cors());
app.use(express.json());
app.use('/', operationsRouter);

export default app;