import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/logs-auditoria
router.get('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;
  const { page = 1, limit = 50, modulo, acao } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: any = { id_empresa };

  if (modulo) where.modulo = String(modulo);
  if (acao) where.acao = String(acao);

  const [logs, total] = await Promise.all([
    prisma.logAuditoria.findMany({
      where,
      include: {
        usuario: {
          select: {
            nome: true,
            email: true
          }
        }
      },
      skip,
      take: Number(limit),
      orderBy: { data_hora: 'desc' }
    }),
    prisma.logAuditoria.count({ where })
  ]);

  return res.json({
    success: true,
    data: logs,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit))
    }
  });
});

// GET /api/logs-auditoria/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const log = await prisma.logAuditoria.findFirst({
    where: {
      id_log: Number(id),
      id_empresa
    },
    include: {
      usuario: {
        select: {
          nome: true,
          email: true
        }
      }
    }
  });

  if (!log) {
    return res.status(404).json({
      success: false,
      error: 'Log não encontrado'
    });
  }

  return res.json({
    success: true,
    data: log
  });
});

export default router;