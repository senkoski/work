import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { AuthRequest } from '../middlewares/auth';

const prisma = new PrismaClient();

export const produtosController = {
  // GET /api/produtos
  async getAll(req: AuthRequest, res: Response) {
    const { id_empresa } = req.user!;
    const { page = 1, limit = 10, search } = req.query;

    const skip = (Number(page) - 1) * Number(limit);

    const where: any = { id_empresa };

    if (search) {
      where.OR = [
        { codigo: { contains: String(search), mode: 'insensitive' } },
        { descricao: { contains: String(search), mode: 'insensitive' } }
      ];
    }

    const [produtos, total] = await Promise.all([
      prisma.estoqueProduto.findMany({
        where,
        include: {
          categoria: true
        },
        skip,
        take: Number(limit),
        orderBy: { data_criacao: 'desc' }
      }),
      prisma.estoqueProduto.count({ where })
    ]);

    return res.json({
      success: true,
      data: produtos,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        totalPages: Math.ceil(total / Number(limit))
      }
    });
  },

  // GET /api/produtos/:id
  async getById(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { id_empresa } = req.user!;

    const produto = await prisma.estoqueProduto.findFirst({
      where: {
        id_produto: Number(id),
        id_empresa
      },
      include: {
        categoria: true,
        movimentacoes: {
          take: 10,
          orderBy: { data_mov: 'desc' },
          include: {
            usuario: {
              select: { nome: true, email: true }
            }
          }
        }
      }
    });

    if (!produto) {
      return res.status(404).json({
        success: false,
        error: 'Produto não encontrado'
      });
    }

    return res.json({
      success: true,
      data: produto
    });
  },

  // POST /api/produtos
  async create(req: AuthRequest, res: Response) {
    const { id_empresa, id_usuario } = req.user!;
    const data = { ...req.body, id_empresa };

    const produto = await prisma.estoqueProduto.create({
      data,
      include: { categoria: true }
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa,
        id_usuario,
        modulo: 'Estoque',
        acao: 'Criação',
        descricao: `Produto criado: ${produto.descricao}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
        dados_novos: produto
      }
    });

    return res.status(201).json({
      success: true,
      data: produto,
      message: 'Produto criado com sucesso'
    });
  },

  // PUT /api/produtos/:id
  async update(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { id_empresa, id_usuario } = req.user!;

    const produtoAnterior = await prisma.estoqueProduto.findFirst({
      where: {
        id_produto: Number(id),
        id_empresa
      }
    });

    if (!produtoAnterior) {
      return res.status(404).json({
        success: false,
        error: 'Produto não encontrado'
      });
    }

    const produto = await prisma.estoqueProduto.update({
      where: { id_produto: Number(id) },
      data: req.body,
      include: { categoria: true }
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa,
        id_usuario,
        modulo: 'Estoque',
        acao: 'Atualização',
        descricao: `Produto atualizado: ${produto.descricao}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
        dados_anteriores: produtoAnterior,
        dados_novos: produto
      }
    });

    return res.json({
      success: true,
      data: produto,
      message: 'Produto atualizado com sucesso'
    });
  },

  // DELETE /api/produtos/:id
  async delete(req: AuthRequest, res: Response) {
    const { id } = req.params;
    const { id_empresa, id_usuario } = req.user!;

    const produto = await prisma.estoqueProduto.findFirst({
      where: {
        id_produto: Number(id),
        id_empresa
      }
    });

    if (!produto) {
      return res.status(404).json({
        success: false,
        error: 'Produto não encontrado'
      });
    }

    await prisma.estoqueProduto.delete({
      where: { id_produto: Number(id) }
    });

    // Log de auditoria
    await prisma.logAuditoria.create({
      data: {
        id_empresa,
        id_usuario,
        modulo: 'Estoque',
        acao: 'Exclusão',
        descricao: `Produto excluído: ${produto.descricao}`,
        ip_address: req.ip,
        user_agent: req.get('user-agent'),
        dados_anteriores: produto
      }
    });

    return res.json({
      success: true,
      message: 'Produto excluído com sucesso'
    });
  },

  // GET /api/produtos/alertas-estoque
  async getAlertasEstoque(req: AuthRequest, res: Response) {
    const { id_empresa } = req.user!;

    const produtosCriticos = await prisma.estoqueProduto.findMany({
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

    const alertas = produtosCriticos.map(p => ({
      ...p,
      nivel_alerta: p.quantidade_estoque <= (p.estoque_minimo * 0.5) 
        ? 'CRÍTICO' 
        : 'BAIXO'
    }));

    return res.json({
      success: true,
      data: alertas
    });
  }
};
