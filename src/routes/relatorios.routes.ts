import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';
import { checkPermission } from '../middlewares/permissions';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/relatorios
router.get('/', checkPermission('pode_gerar_relatorios'), async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;
  const { page = 1, limit = 10, tipo_relatorio } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: any = { id_empresa };

  if (tipo_relatorio) where.tipo_relatorio = String(tipo_relatorio);

  const [relatorios, total] = await Promise.all([
    prisma.relatorio.findMany({
      where,
      include: {
        usuario: {
          select: {
            id_usuario: true,
            nome: true,
            email: true
          }
        }
      },
      skip,
      take: Number(limit),
      orderBy: { data_geracao: 'desc' }
    }),
    prisma.relatorio.count({ where })
  ]);

  return res.json({
    success: true,
    data: relatorios,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit))
    }
  });
});

// GET /api/relatorios/:id
router.get('/:id', checkPermission('pode_gerar_relatorios'), async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const relatorio = await prisma.relatorio.findFirst({
    where: {
      id_relatorio: Number(id),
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

  if (!relatorio) {
    return res.status(404).json({
      success: false,
      error: 'Relatório não encontrado'
    });
  }

  return res.json({
    success: true,
    data: relatorio
  });
});

// POST /api/relatorios/gerar
router.post('/gerar', checkPermission('pode_gerar_relatorios'), async (req: AuthRequest, res: Response) => {
  const { id_empresa, id_usuario } = req.user!;
  const { tipo_relatorio, nome_relatorio, parametros } = req.body;

  if (!tipo_relatorio || !nome_relatorio) {
    return res.status(400).json({
      success: false,
      error: 'tipo_relatorio e nome_relatorio são obrigatórios'
    });
  }

  // Gerar relatório
  let dados: any = {};

  switch (tipo_relatorio) {
    case 'estoque_geral':
      dados = await prisma.estoqueProduto.findMany({
        where: { id_empresa },
        include: { categoria: true }
      });
      break;

    case 'movimentacoes_estoque':
      const { data_inicio, data_fim } = parametros || {};
      const where: any = { produto: { id_empresa } };
      
      if (data_inicio && data_fim) {
        where.data_mov = {
          gte: new Date(data_inicio),
          lte: new Date(data_fim)
        };
      }
      
      dados = await prisma.movimentacaoEstoque.findMany({
        where,
        include: {
          produto: true,
          usuario: { select: { nome: true } }
        }
      });
      break;

    case 'bens_patrimoniais':
      dados = await prisma.bemPatrimonial.findMany({
        where: { id_empresa },
        include: {
          categoria: true,
          departamento: true
        }
      });
      break;

    case 'usuarios_ativos':
      dados = await prisma.usuario.findMany({
        where: { id_empresa, status_ativo: true },
        include: {
          permissao: true,
          cargo: true
        },
        select: {
          id_usuario: true,
          nome: true,
          email: true,
          telefone: true,
          data_criacao: true,
          ultimo_login: true,
          permissao: true,
          cargo: true
        }
      });
      break;

    default:
      return res.status(400).json({
        success: false,
        error: 'Tipo de relatório inválido'
      });
  }

  // Salvar registro do relatório
  const relatorio = await prisma.relatorio.create({
    data: {
      id_empresa,
      id_usuario_gerador: id_usuario,
      tipo_relatorio,
      nome_relatorio,
      parametros: parametros || {},
      status_geracao: 'Concluído'
    }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Relatórios',
      acao: 'Geração',
      descricao: `Relatório gerado: ${nome_relatorio}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_novos: { tipo_relatorio, nome_relatorio }
    }
  });

  return res.json({
    success: true,
    data: {
      relatorio,
      dados
    },
    message: 'Relatório gerado com sucesso'
  });
});

// GET /api/relatorios/download/:id
router.get('/download/:id', checkPermission('pode_gerar_relatorios'), async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const relatorio = await prisma.relatorio.findFirst({
    where: {
      id_relatorio: Number(id),
      id_empresa
    }
  });

  if (!relatorio) {
    return res.status(404).json({
      success: false,
      error: 'Relatório não encontrado'
    });
  }

  // TODO: Implementar geração de arquivo PDF/Excel
  // Por enquanto, retornar JSON

  return res.json({
    success: true,
    message: 'Download de relatórios será implementado em breve',
    data: relatorio
  });
});

export default router;