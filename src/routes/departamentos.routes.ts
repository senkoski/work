import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/departamentos
router.get('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const departamentos = await prisma.departamento.findMany({
    where: { id_empresa },
    orderBy: { nome_departamento: 'asc' }
  });

  return res.json({
    success: true,
    data: departamentos
  });
});

// GET /api/departamentos/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const departamento = await prisma.departamento.findFirst({
    where: {
      id_departamento: Number(id),
      id_empresa
    },
    include: {
      _count: {
        select: {
          cargos: true,
          bens: true
        }
      }
    }
  });

  if (!departamento) {
    return res.status(404).json({
      success: false,
      error: 'Departamento não encontrado'
    });
  }

  return res.json({
    success: true,
    data: departamento
  });
});

// POST /api/departamentos
router.post('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const departamento = await prisma.departamento.create({
    data: {
      ...req.body,
      id_empresa
    }
  });

  return res.status(201).json({
    success: true,
    data: departamento,
    message: 'Departamento criado com sucesso'
  });
});

// PUT /api/departamentos/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const departamento = await prisma.departamento.findFirst({
    where: {
      id_departamento: Number(id),
      id_empresa
    }
  });

  if (!departamento) {
    return res.status(404).json({
      success: false,
      error: 'Departamento não encontrado'
    });
  }

  const departamentoAtualizado = await prisma.departamento.update({
    where: { id_departamento: Number(id) },
    data: req.body
  });

  return res.json({
    success: true,
    data: departamentoAtualizado,
    message: 'Departamento atualizado com sucesso'
  });
});

// DELETE /api/departamentos/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const departamento = await prisma.departamento.findFirst({
    where: {
      id_departamento: Number(id),
      id_empresa
    }
  });

  if (!departamento) {
    return res.status(404).json({
      success: false,
      error: 'Departamento não encontrado'
    });
  }

  await prisma.departamento.delete({
    where: { id_departamento: Number(id) }
  });

  return res.json({
    success: true,
    message: 'Departamento excluído com sucesso'
  });
});

export default router;