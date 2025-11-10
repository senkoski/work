import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/cargos
router.get('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const cargos = await prisma.cargo.findMany({
    where: { id_empresa },
    include: {
      departamentoRel: true
    },
    orderBy: { nome_cargo: 'asc' }
  });

  return res.json({
    success: true,
    data: cargos
  });
});

// GET /api/cargos/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const cargo = await prisma.cargo.findFirst({
    where: {
      id_cargo: Number(id),
      id_empresa
    },
    include: {
      departamentoRel: true,
      _count: {
        select: { usuarios: true }
      }
    }
  });

  if (!cargo) {
    return res.status(404).json({
      success: false,
      error: 'Cargo não encontrado'
    });
  }

  return res.json({
    success: true,
    data: cargo
  });
});

// POST /api/cargos
router.post('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const cargo = await prisma.cargo.create({
    data: {
      ...req.body,
      id_empresa
    },
    include: {
      departamentoRel: true
    }
  });

  return res.status(201).json({
    success: true,
    data: cargo,
    message: 'Cargo criado com sucesso'
  });
});

// PUT /api/cargos/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const cargo = await prisma.cargo.findFirst({
    where: {
      id_cargo: Number(id),
      id_empresa
    }
  });

  if (!cargo) {
    return res.status(404).json({
      success: false,
      error: 'Cargo não encontrado'
    });
  }

  const cargoAtualizado = await prisma.cargo.update({
    where: { id_cargo: Number(id) },
    data: req.body,
    include: {
      departamentoRel: true
    }
  });

  return res.json({
    success: true,
    data: cargoAtualizado,
    message: 'Cargo atualizado com sucesso'
  });
});

// DELETE /api/cargos/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const cargo = await prisma.cargo.findFirst({
    where: {
      id_cargo: Number(id),
      id_empresa
    }
  });

  if (!cargo) {
    return res.status(404).json({
      success: false,
      error: 'Cargo não encontrado'
    });
  }

  await prisma.cargo.delete({
    where: { id_cargo: Number(id) }
  });

  return res.json({
    success: true,
    message: 'Cargo excluído com sucesso'
  });
});

export default router;
