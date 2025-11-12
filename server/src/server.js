import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import morgan from 'morgan';
import { PrismaClient } from '@prisma/client';
import { RateLimiterMemory } from 'rate-limiter-flexible';
import authRoutes from './routes/authRoutes.js';
import produtoRoutes from './routes/produtoRoutes.js';
import categoriaRoutes from './routes/categoriaRoutes.js';
import avaliacaoRoutes from './routes/avaliacaoRoutes.js';
import uploadRoutes from './routes/uploadRoutes.js';
import path from 'path';

const app = express();
export const prisma = new PrismaClient();

app.use(helmet());
app.use(cors({ origin: process.env.CLIENT_ORIGIN || '*'}));
app.use(express.json({ limit: '1mb' }));
app.use(morgan('tiny'));
// Servir arquivos enviados
app.use('/uploads', express.static(path.resolve(process.cwd(), 'uploads')));

// Rate limit (básico) para endpoints sensíveis
const rateLimiter = new RateLimiterMemory({
  points: Number(process.env.RATE_LIMIT_POINTS || 50),
  duration: Number(process.env.RATE_LIMIT_DURATION || 60)
});
app.use(['/auth/login','/auth/register'], async (req, res, next) => {
  try {
    const key = req.ip || req.headers['x-forwarded-for'] || 'global';
    await rateLimiter.consume(key.toString());
    next();
  } catch {
    return res.status(429).json({ error: 'Muitas requisições, tente novamente em instantes.' });
  }
});

app.get('/health', (_req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

app.use('/auth', authRoutes);
app.use('/produtos', produtoRoutes);
app.use('/categorias', categoriaRoutes);
app.use('/avaliacoes', avaliacaoRoutes);
app.use('/upload', uploadRoutes);

// 404 handler
app.use((req, res) => {
  res.status(404).json({ error: 'Rota não encontrada', path: req.path });
});

// Error handler
app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Erro interno' });
});

const port = process.env.PORT || 4000;
app.listen(port, () => {
  console.log(`API Marketplace Solidário rodando na porta ${port}`);
});
