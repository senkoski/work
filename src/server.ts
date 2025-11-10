import express from 'express';
import cors from 'cors';
import helmet from 'helmet';
import rateLimit from 'express-rate-limit';
import 'express-async-errors';
import 'dotenv/config';

// Routes
import authRoutes from './routes/auth.routes';
import usuariosRoutes from './routes/usuarios.routes';
import empresasRoutes from './routes/empresas.routes';
import permissoesRoutes from './routes/permissoes.routes';
import departamentosRoutes from './routes/departamentos.routes';
import cargosRoutes from './routes/cargos.routes';
import categoriasRoutes from './routes/categorias.routes';
import produtosRoutes from './routes/produtos.routes';
import movimentacoesEstoqueRoutes from './routes/movimentacoes-estoque.routes';
import bensRoutes from './routes/bens.routes';
import movimentacoesBensRoutes from './routes/movimentacoes-bens.routes';
import notasFiscaisRoutes from './routes/notas-fiscais.routes';
import ticketsRoutes from './routes/tickets.routes';
import relatoriosRoutes from './routes/relatorios.routes';
import logsRoutes from './routes/logs.routes';
import dashboardRoutes from './routes/dashboard.routes';

// Middlewares
import { errorHandler } from './middlewares/errorHandler';

const app = express();
const PORT = process.env.PORT || 3001;

// Security Middlewares
app.use(helmet());
app.use(cors({
  origin: process.env.CORS_ORIGIN || 'http://localhost:3000',
  credentials: true
}));

// Rate Limiting
const limiter = rateLimit({
  windowMs: parseInt(process.env.RATE_LIMIT_WINDOW_MS || '900000'),
  max: parseInt(process.env.RATE_LIMIT_MAX_REQUESTS || '100')
});
app.use('/api/', limiter);

// Body Parser
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Health Check
app.get('/health', (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    environment: process.env.NODE_ENV 
  });
});

// API Routes
app.use('/api/auth', authRoutes);
app.use('/api/usuarios', usuariosRoutes);
app.use('/api/empresas', empresasRoutes);
app.use('/api/permissoes', permissoesRoutes);
app.use('/api/departamentos', departamentosRoutes);
app.use('/api/cargos', cargosRoutes);
app.use('/api/categorias', categoriasRoutes);
app.use('/api/produtos', produtosRoutes);
app.use('/api/movimentacoes-estoque', movimentacoesEstoqueRoutes);
app.use('/api/bens-patrimoniais', bensRoutes);
app.use('/api/movimentacoes-bens', movimentacoesBensRoutes);
app.use('/api/notas-fiscais', notasFiscaisRoutes);
app.use('/api/tickets', ticketsRoutes);
app.use('/api/relatorios', relatoriosRoutes);
app.use('/api/logs-auditoria', logsRoutes);
app.use('/api/dashboard', dashboardRoutes);

// 404 Handler
app.use('*', (req, res) => {
  res.status(404).json({
    success: false,
    error: 'Endpoint não encontrado'
  });
});

// Error Handler
app.use(errorHandler);

// Start Server
app.listen(PORT, () => {
  console.log(`🚀 Servidor rodando na porta ${PORT}`);
  console.log(`📍 Ambiente: ${process.env.NODE_ENV}`);
  console.log(`🔗 API: http://localhost:${PORT}/api`);
  console.log(`🏥 Health: http://localhost:${PORT}/health`);
});