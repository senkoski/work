import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/dashboard/stats
router.get('/stats', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const [
    totalUsuarios,
    totalProdutos,
    totalBens,
    totalTicketsAbertos,
    produtosEstoqueBaixo,
    totalNotasFiscais
  ] = await Promise.all([
    prisma.usuario.count({ where: { id_empresa, status_ativo: true } }),
    prisma.estoqueProduto.count({ where: { id_empresa, status_ativo: true } }),
    prisma.bemPatrimonial.count({ where: { id_empresa } }),
    prisma.ticket.count({
      where: {
        id_empresa,
        status_ticket: { in: ['Aberto', 'Em Andamento'] }
      }
    }),
    prisma.estoqueProduto.count({
      where: {
        id_empresa,
        status_ativo: true,
        quantidade_estoque: {
          lte: prisma.estoqueProduto.fields.estoque_minimo
        }
      }
    }),
    prisma.notaFiscal.count({ where: { id_empresa } })
  ]);

  return res.json({
    success: true,
    data: {
      total_usuarios: totalUsuarios,
      total_produtos: totalProdutos,
      total_bens: totalBens,
      total_tickets_abertos: totalTicketsAbertos,
      produtos_estoque_baixo: produtosEstoqueBaixo,
      total_notas_fiscais: totalNotasFiscais
    }
  });
});

// GET /api/dashboard/resumo
router.get('/resumo', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const [
    totalUsuarios,
    totalProdutos,
    totalBens,
    totalTicketsAbertos,
    produtosEstoqueBaixo,
    movimentacoesRecentes
  ] = await Promise.all([
    prisma.usuario.count({ where: { id_empresa, status_ativo: true } }),
    prisma.estoqueProduto.count({ where: { id_empresa, status_ativo: true } }),
    prisma.bemPatrimonial.count({ where: { id_empresa } }),
    prisma.ticket.count({
      where: {
        id_empresa,
        status_ticket: { in: ['Aberto', 'Em Andamento'] }
      }
    }),
    prisma.estoqueProduto.count({
      where: {
        id_empresa,
        status_ativo: true,
        quantidade_estoque: {
          lte: prisma.estoqueProduto.fields.estoque_minimo
        }
      }
    }),
    prisma.movimentacaoEstoque.findMany({
      where: {
        produto: { id_empresa }
      },
      take: 5,
      orderBy: { data_mov: 'desc' },
      include: {
        produto: {
          select: {
            descricao: true,
            codigo: true
          }
        },
        usuario: {
          select: {
            nome: true
          }
        }
      }
    })
  ]);

  return res.json({
    success: true,
    data: {
      total_usuarios: totalUsuarios,
      total_produtos: totalProdutos,
      total_bens: totalBens,
      total_tickets_abertos: totalTicketsAbertos,
      produtos_estoque_baixo: produtosEstoqueBaixo,
      movimentacoes_recentes: movimentacoesRecentes
    }
  });
});

// GET /api/dashboard/stock-alert
router.get('/stock-alert', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const produtos = await prisma.estoqueProduto.findMany({
    where: {
      id_empresa,
      status_ativo: true,
      quantidade_estoque: {
        lte: prisma.estoqueProduto.fields.estoque_minimo
      }
    },
    include: {
      categoria: true
    },
    orderBy: { quantidade_estoque: 'asc' }
  });

  return res.json({
    success: true,
    data: produtos
  });
});

// GET /api/dashboard/estoque-baixo
router.get('/estoque-baixo', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const produtos = await prisma.estoqueProduto.findMany({
    where: {
      id_empresa,
      status_ativo: true,
      quantidade_estoque: {
        lte: prisma.estoqueProduto.fields.estoque_minimo
      }
    },
    include: {
      categoria: true
    },
    orderBy: { quantidade_estoque: 'asc' }
  });

  return res.json({
    success: true,
    data: produtos
  });
});

// GET /api/dashboard/recent-activities
router.get('/recent-activities', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const movimentacoes = await prisma.movimentacaoEstoque.findMany({
    where: {
      produto: { id_empresa }
    },
    take: 4,
    orderBy: { data_mov: 'desc' },
    include: {
      produto: {
        select: {
          descricao: true,
          codigo: true
        }
      },
      usuario: {
        select: {
          nome: true
        }
      }
    }
  });

  const activities = movimentacoes.map(mov => ({
    id: mov.id_mov_estoque,
    descricao: `${mov.tipo_mov} de ${mov.quantidade} unidade(s)`,
    tipo: mov.tipo_mov,
    createdAt: mov.data_mov,
    produto: mov.produto,
    usuario: mov.usuario
  }));

  return res.json({
    success: true,
    data: activities
  });
});

// GET /api/dashboard/tickets-pendentes
router.get('/tickets-pendentes', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const tickets = await prisma.ticket.findMany({
    where: {
      id_empresa,
      status_ticket: { in: ['Aberto', 'Em Andamento'] }
    },
    include: {
      usuarioSolicitante: {
        select: {
          nome: true,
          email: true
        }
      }
    },
    orderBy: { data_abertura: 'desc' },
    take: 10
  });

  return res.json({
    success: true,
    data: tickets
  });
});

export default router;
