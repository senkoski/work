import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';
import { checkPermission } from '../middlewares/permissions';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/notas-fiscais
router.get('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;
  const { page = 1, limit = 10, tipo_nf } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: any = { id_empresa };

  if (tipo_nf) where.tipo_nf = String(tipo_nf);

  const [notasFiscais, total] = await Promise.all([
    prisma.notaFiscal.findMany({
      where,
      skip,
      take: Number(limit),
      orderBy: { data_criacao: 'desc' }
    }),
    prisma.notaFiscal.count({ where })
  ]);

  return res.json({
    success: true,
    data: notasFiscais,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit))
    }
  });
});

// GET /api/notas-fiscais/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const notaFiscal = await prisma.notaFiscal.findFirst({
    where: {
      id_nf: Number(id),
      id_empresa
    }
  });

  if (!notaFiscal) {
    return res.status(404).json({
      success: false,
      error: 'Nota fiscal não encontrada'
    });
  }

  return res.json({
    success: true,
    data: notaFiscal
  });
});

// POST /api/notas-fiscais
router.post('/', checkPermission('pode_gerenciar_fiscal'), async (req: AuthRequest, res: Response) => {
  const { id_empresa, id_usuario } = req.user!;

  const notaFiscal = await prisma.notaFiscal.create({
    data: {
      ...req.body,
      id_empresa
    }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Notas Fiscais',
      acao: 'Criação',
      descricao: `Nota fiscal criada: ${notaFiscal.numero_nf}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_novos: notaFiscal
    }
  });

  return res.status(201).json({
    success: true,
    data: notaFiscal,
    message: 'Nota fiscal criada com sucesso'
  });
});

// PUT /api/notas-fiscais/:id
router.put('/:id', checkPermission('pode_gerenciar_fiscal'), async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa, id_usuario } = req.user!;

  const notaAnterior = await prisma.notaFiscal.findFirst({
    where: {
      id_nf: Number(id),
      id_empresa
    }
  });

  if (!notaAnterior) {
    return res.status(404).json({
      success: false,
      error: 'Nota fiscal não encontrada'
    });
  }

  const notaFiscal = await prisma.notaFiscal.update({
    where: { id_nf: Number(id) },
    data: {
      ...req.body,
      data_atualizacao: new Date()
    }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Notas Fiscais',
      acao: 'Atualização',
      descricao: `Nota fiscal atualizada: ${notaFiscal.numero_nf}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_anteriores: notaAnterior,
      dados_novos: notaFiscal
    }
  });

  return res.json({
    success: true,
    data: notaFiscal,
    message: 'Nota fiscal atualizada com sucesso'
  });
});

// DELETE /api/notas-fiscais/:id
router.delete('/:id', checkPermission('pode_gerenciar_fiscal'), async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa, id_usuario } = req.user!;

  const notaFiscal = await prisma.notaFiscal.findFirst({
    where: {
      id_nf: Number(id),
      id_empresa
    }
  });

  if (!notaFiscal) {
    return res.status(404).json({
      success: false,
      error: 'Nota fiscal não encontrada'
    });
  }

  await prisma.notaFiscal.delete({
    where: { id_nf: Number(id) }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Notas Fiscais',
      acao: 'Exclusão',
      descricao: `Nota fiscal excluída: ${notaFiscal.numero_nf}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_anteriores: notaFiscal
    }
  });

  return res.json({
    success: true,
    message: 'Nota fiscal excluída com sucesso'
  });
});

// POST /api/notas-fiscais/processar-xml
router.post('/processar-xml', checkPermission('pode_gerenciar_fiscal'), async (req: AuthRequest, res: Response) => {
  const { id_empresa, id_usuario } = req.user!;
  const { xml } = req.body;

  if (!xml) {
    return res.status(400).json({
      success: false,
      error: 'XML não fornecido'
    });
  }

  // TODO: Implementar parser de XML real
  // Por enquanto, apenas salvar o XML
  const notaFiscal = await prisma.notaFiscal.create({
    data: {
      id_empresa,
      numero_nf: 'PROCESSAR',
      tipo_nf: 'Entrada',
      xml,
      observacoes: 'Nota fiscal importada via XML'
    }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Notas Fiscais',
      acao: 'Importação XML',
      descricao: 'XML de nota fiscal processado',
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    }
  });

  return res.status(201).json({
    success: true,
    data: notaFiscal,
    message: 'XML processado com sucesso. Revise os dados da nota fiscal.'
  });
});

export default router;