import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/bens-patrimoniais
router.get('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;
  const { page = 1, limit = 10, status } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: any = { id_empresa };

  if (status) {
    where.status = String(status);
  }

  const [bens, total] = await Promise.all([
    prisma.bemPatrimonial.findMany({
      where,
      include: {
        categoria: true,
        departamento: true
      },
      skip,
      take: Number(limit),
      orderBy: { data_criacao: 'desc' }
    }),
    prisma.bemPatrimonial.count({ where })
  ]);

  return res.json({
    success: true,
    data: bens,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit))
    }
  });
});

// GET /api/bens-patrimoniais/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const bem = await prisma.bemPatrimonial.findFirst({
    where: {
      id_bem: Number(id),
      id_empresa
    },
    include: {
      categoria: true,
      departamento: true,
      movimentacoes: {
        take: 10,
        orderBy: { data_movimentacao: 'desc' },
        include: {
          usuario: {
            select: {
              nome: true,
              email: true
            }
          }
        }
      },
      depreciacoes: {
        take: 12,
        orderBy: { mes_ano_referencia: 'desc' }
      }
    }
  });

  if (!bem) {
    return res.status(404).json({
      success: false,
      error: 'Bem patrimonial não encontrado'
    });
  }

  return res.json({
    success: true,
    data: bem
  });
});

// POST /api/bens-patrimoniais
router.post('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa, id_usuario } = req.user!;

  const bem = await prisma.bemPatrimonial.create({
    data: {
      ...req.body,
      id_empresa
    },
    include: {
      categoria: true,
      departamento: true
    }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Patrimônio',
      acao: 'Criação',
      descricao: `Bem patrimonial criado: ${bem.descricao}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_novos: bem
    }
  });

  return res.status(201).json({
    success: true,
    data: bem,
    message: 'Bem patrimonial criado com sucesso'
  });
});

// PUT /api/bens-patrimoniais/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa, id_usuario } = req.user!;

  const bemAnterior = await prisma.bemPatrimonial.findFirst({
    where: {
      id_bem: Number(id),
      id_empresa
    }
  });

  if (!bemAnterior) {
    return res.status(404).json({
      success: false,
      error: 'Bem patrimonial não encontrado'
    });
  }

  const bem = await prisma.bemPatrimonial.update({
    where: { id_bem: Number(id) },
    data: req.body,
    include: {
      categoria: true,
      departamento: true
    }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Patrimônio',
      acao: 'Atualização',
      descricao: `Bem patrimonial atualizado: ${bem.descricao}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_anteriores: bemAnterior,
      dados_novos: bem
    }
  });

  return res.json({
    success: true,
    data: bem,
    message: 'Bem patrimonial atualizado com sucesso'
  });
});

// DELETE /api/bens-patrimoniais/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa, id_usuario } = req.user!;

  const bem = await prisma.bemPatrimonial.findFirst({
    where: {
      id_bem: Number(id),
      id_empresa
    }
  });

  if (!bem) {
    return res.status(404).json({
      success: false,
      error: 'Bem patrimonial não encontrado'
    });
  }

  await prisma.bemPatrimonial.delete({
    where: { id_bem: Number(id) }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Patrimônio',
      acao: 'Exclusão',
      descricao: `Bem patrimonial excluído: ${bem.descricao}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_anteriores: bem
    }
  });

  return res.json({
    success: true,
    message: 'Bem patrimonial excluído com sucesso'
  });
});

export default router;
