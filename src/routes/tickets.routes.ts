import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/tickets
router.get('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;
  const { status_ticket, prioridade, page = 1, limit = 10 } = req.query;

  const skip = (Number(page) - 1) * Number(limit);
  const where: any = { id_empresa };

  if (status_ticket) where.status_ticket = String(status_ticket);
  if (prioridade) where.prioridade = String(prioridade);

  const [tickets, total] = await Promise.all([
    prisma.ticket.findMany({
      where,
      include: {
        usuarioSolicitante: {
          select: {
            id_usuario: true,
            nome: true,
            email: true,
            telefone: true
          }
        },
        setorSolicitante: {
          select: {
            id_departamento: true,
            nome_departamento: true
          }
        },
        usuarioResponsavel: {
          select: {
            id_usuario: true,
            nome: true,
            email: true
          }
        }
      },
      skip,
      take: Number(limit),
      orderBy: { data_abertura: 'desc' }
    }),
    prisma.ticket.count({ where })
  ]);

  return res.json({
    success: true,
    data: tickets,
    pagination: {
      page: Number(page),
      limit: Number(limit),
      total,
      totalPages: Math.ceil(total / Number(limit))
    }
  });
});

// GET /api/tickets/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const ticket = await prisma.ticket.findFirst({
    where: {
      id_ticket: Number(id),
      id_empresa
    },
    include: {
      usuarioSolicitante: {
        select: {
          id_usuario: true,
          nome: true,
          email: true,
          telefone: true
        }
      },
      setorSolicitante: true,
      usuarioResponsavel: {
        select: {
          id_usuario: true,
          nome: true,
          email: true
        }
      }
    }
  });

  if (!ticket) {
    return res.status(404).json({
      success: false,
      error: 'Ticket não encontrado'
    });
  }

  return res.json({
    success: true,
    data: ticket
  });
});

// POST /api/tickets
router.post('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa, id_usuario } = req.user!;

  const ticket = await prisma.ticket.create({
    data: {
      ...req.body,
      id_empresa,
      id_usuario_solicitante: id_usuario,
      status_ticket: 'Aberto'
    },
    include: {
      usuarioSolicitante: {
        select: {
          nome: true,
          email: true
        }
      },
      setorSolicitante: true
    }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Tickets',
      acao: 'Criação',
      descricao: `Ticket criado: ${ticket.titulo}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_novos: ticket
    }
  });

  return res.status(201).json({
    success: true,
    data: ticket,
    message: 'Ticket criado com sucesso'
  });
});

// PUT /api/tickets/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa, id_usuario } = req.user!;

  const ticketAnterior = await prisma.ticket.findFirst({
    where: {
      id_ticket: Number(id),
      id_empresa
    }
  });

  if (!ticketAnterior) {
    return res.status(404).json({
      success: false,
      error: 'Ticket não encontrado'
    });
  }

  const ticket = await prisma.ticket.update({
    where: { id_ticket: Number(id) },
    data: req.body,
    include: {
      usuarioSolicitante: {
        select: {
          nome: true,
          email: true
        }
      },
      usuarioResponsavel: {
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
      modulo: 'Tickets',
      acao: 'Atualização',
      descricao: `Ticket atualizado: ${ticket.titulo}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_anteriores: ticketAnterior,
      dados_novos: ticket
    }
  });

  return res.json({
    success: true,
    data: ticket,
    message: 'Ticket atualizado com sucesso'
  });
});

// PATCH /api/tickets/:id/status
router.patch('/:id/status', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa, id_usuario } = req.user!;
  const { status_ticket, observacoes_resolucao } = req.body;

  const ticket = await prisma.ticket.findFirst({
    where: {
      id_ticket: Number(id),
      id_empresa
    }
  });

  if (!ticket) {
    return res.status(404).json({
      success: false,
      error: 'Ticket não encontrado'
    });
  }

  const dataUpdate: any = { status_ticket };

  if (status_ticket === 'Concluído' || status_ticket === 'Fechado') {
    dataUpdate.data_conclusao = new Date();
    if (observacoes_resolucao) {
      dataUpdate.observacoes_resolucao = observacoes_resolucao;
    }
  }

  const ticketAtualizado = await prisma.ticket.update({
    where: { id_ticket: Number(id) },
    data: dataUpdate
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Tickets',
      acao: 'Alteração de Status',
      descricao: `Status do ticket "${ticket.titulo}" alterado para ${status_ticket}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent')
    }
  });

  return res.json({
    success: true,
    data: ticketAtualizado,
    message: 'Status do ticket atualizado com sucesso'
  });
});

// DELETE /api/tickets/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa, id_usuario } = req.user!;

  const ticket = await prisma.ticket.findFirst({
    where: {
      id_ticket: Number(id),
      id_empresa
    }
  });

  if (!ticket) {
    return res.status(404).json({
      success: false,
      error: 'Ticket não encontrado'
    });
  }

  await prisma.ticket.delete({
    where: { id_ticket: Number(id) }
  });

  // Log de auditoria
  await prisma.logAuditoria.create({
    data: {
      id_empresa,
      id_usuario,
      modulo: 'Tickets',
      acao: 'Exclusão',
      descricao: `Ticket excluído: ${ticket.titulo}`,
      ip_address: req.ip,
      user_agent: req.get('user-agent'),
      dados_anteriores: ticket
    }
  });

  return res.json({
    success: true,
    message: 'Ticket excluído com sucesso'
  });
});

export default router;