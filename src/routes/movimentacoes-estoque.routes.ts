import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/movimentacoes-estoque
router.get('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;
  const { page = 1, limit = 20, id_produto } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: any = {};

  if (id_produto) {
    where.id_produto = Number(id_produto);
    where.produto = { id_empresa };
  } else {
    where.produto = { id_empresa };
  }

  const [movimentacoes, total] = await Promise.all([
    prisma.movimentacaoEstoque.findMany({
      where,
      include: {
        produto: {
          select: {
            id_produto: true,
            codigo: true,
            descricao: true
          }
        },
        usuario: {
          select: {
            id_usuario: true,
            nome: true,
            email: true
          }
        },
        departamento: {
          select: {
            id_departamento: true,
            nome_departamento: true
          }
        }
      },
      skip,
      take: Number(limit),
      orderBy: { data_mov: 'desc' }
    }),
    prisma.movimentacaoEstoque.count({ where })
  ]);

  return res.json({
    success: true,
    data: movimentacoes,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit))
    }
  });
});

// GET /api/movimentacoes-estoque/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const movimentacao = await prisma.movimentacaoEstoque.findFirst({
    where: {
      id_mov_estoque: Number(id),
      produto: { id_empresa }
    },
    include: {
      produto: true,
      usuario: {
        select: {
          id_usuario: true,
          nome: true,
          email: true
        }
      },
      departamento: true
    }
  });

  if (!movimentacao) {
    return res.status(404).json({
      success: false,
      error: 'Movimentação não encontrada'
    });
  }

  return res.json({
    success: true,
    data: movimentacao
  });
});

// POST /api/movimentacoes-estoque
router.post('/', async (req: AuthRequest, res: Response) => {
  const { id_usuario, id_empresa } = req.user!;
  const { id_produto, tipo_mov, quantidade, motivo, observacoes, id_departamento } = req.body;

  // Buscar produto atual
  const produto = await prisma.estoqueProduto.findFirst({
    where: {
      id_produto: Number(id_produto),
      id_empresa
    }
  });

  if (!produto) {
    return res.status(404).json({
      success: false,
      error: 'Produto não encontrado'
    });
  }

  const saldo_anterior = produto.quantidade_estoque;
  let saldo_atual = saldo_anterior;

  // Calcular novo saldo
  if (tipo_mov === 'Entrada' || tipo_mov === 'Devolução') {
    saldo_atual = saldo_anterior + Number(quantidade);
  } else if (tipo_mov === 'Saída' || tipo_mov === 'Transferência') {
    saldo_atual = saldo_anterior - Number(quantidade);
  }

  // Verificar estoque negativo
  if (saldo_atual < 0) {
    return res.status(400).json({
      success: false,
      error: 'Estoque insuficiente para esta movimentação'
    });
  }

  // Criar movimentação e atualizar estoque em transação
  const [movimentacao] = await prisma.$transaction([
    prisma.movimentacaoEstoque.create({
      data: {
        id_produto: Number(id_produto),
        id_usuario,
        id_departamento: id_departamento ? Number(id_departamento) : null,
        tipo_mov,
        quantidade: Number(quantidade),
        motivo,
        observacoes,
        saldo_anterior,
        saldo_atual
      },
      include: {
        produto: true,
        usuario: {
          select: {
            nome: true,
            email: true
          }
        }
      }
    }),
    prisma.estoqueProduto.update({
      where: { id_produto: Number(id_produto) },
      data: { quantidade_estoque: saldo_atual }
    })
  ]);

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Movimentação de Estoque',
      acao: tipo_mov,
      descricao: `${tipo_mov} de ${quantidade} unidades - ${produto.descricao}`,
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

// GET /api/movimentacoes-estoque/relatorio
router.get('/relatorio/geral', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;
  const { data_inicio, data_fim } = req.query;

  const where: any = {
    produto: { id_empresa }
  };

  if (data_inicio && data_fim) {
    where.data_mov = {
      gte: new Date(String(data_inicio)),
      lte: new Date(String(data_fim))
    };
  }

  const movimentacoes = await prisma.movimentacaoEstoque.findMany({
    where,
    include: {
      produto: true,
      usuario: {
        select: {
          nome: true
        }
      }
    },
    orderBy: { data_mov: 'desc' }
  });

  const totalEntradas = movimentacoes
    .filter(m => m.tipo_mov === 'Entrada' || m.tipo_mov === 'Devolução')
    .reduce((acc, m) => acc + m.quantidade, 0);

  const totalSaidas = movimentacoes
    .filter(m => m.tipo_mov === 'Saída' || m.tipo_mov === 'Transferência')
    .reduce((acc, m) => acc + m.quantidade, 0);

  return res.json({
    success: true,
    data: {
      movimentacoes,
      resumo: {
        total_movimentacoes: movimentacoes.length,
        total_entradas: totalEntradas,
        total_saidas: totalSaidas,
        saldo: totalEntradas - totalSaidas
      }
    }
  });
});

export default router;
