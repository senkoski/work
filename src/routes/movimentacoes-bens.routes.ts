import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/movimentacoes-bens
router.get('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;
  const { id_bem } = req.query;

  const where: any = {
    bem: { id_empresa }
  };

  if (id_bem) {
    where.id_bem = Number(id_bem);
  }

  const movimentacoes = await prisma.movimentacaoBem.findMany({
    where,
    include: {
      bem: {
        select: {
          id_bem: true,
          descricao: true,
          numero_serie: true
        }
      },
      usuario: {
        select: {
          id_usuario: true,
          nome: true,
          email: true
        }
      }
    },
    orderBy: { data_movimentacao: 'desc' }
  });

  return res.json({
    success: true,
    data: movimentacoes
  });
});

// POST /api/movimentacoes-bens
router.post('/', async (req: AuthRequest, res: Response) => {
  const { id_usuario, id_empresa } = req.user!;

  const movimentacao = await prisma.movimentacaoBem.create({
    data: {
      ...req.body,
      id_usuario
    },
    include: {
      bem: true,
      usuario: {
        select: {
          nome: true,
          email: true
        }
      }
    }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Movimentação de Bens',
      acao: movimentacao.tipo_movimentacao,
      descricao: `Movimentação de bem: ${movimentacao.bem.descricao}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_novos: movimentacao
    }
  });

  return res.status(201).json({
    success: true,
    data: movimentacao,
    message: 'Movimentação registrada com sucesso'
  });
});

export default router;
