import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';
import { checkPermission } from '../middlewares/permissions';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/permissoes
router.get('/', async (req: AuthRequest, res: Response) => {
  const permissoes = await prisma.permissao.findMany({
    orderBy: { nivel_acesso: 'asc' }
  });

  return res.json({
    success: true,
    data: permissoes
  });
});

// GET /api/permissoes/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const permissao = await prisma.permissao.findUnique({
    where: { id_permissao: Number(id) },
    include: {
      _count: {
        select: { usuarios: true }
      }
    }
  });

  if (!permissao) {
    return res.status(404).json({
      success: false,
      error: 'Permissão não encontrada'
    });
  }

  return res.json({
    success: true,
    data: permissao
  });
});

// POST /api/permissoes
router.post('/', checkPermission('pode_gerenciar_usuarios'), async (req: AuthRequest, res: Response) => {
  const permissao = await prisma.permissao.create({
    data: req.body
  });

  return res.status(201).json({
    success: true,
    data: permissao,
    message: 'Permissão criada com sucesso'
  });
});

// PUT /api/permissoes/:id
router.put('/:id', checkPermission('pode_gerenciar_usuarios'), async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  const permissao = await prisma.permissao.update({
    where: { id_permissao: Number(id) },
    data: req.body
  });

  return res.json({
    success: true,
    data: permissao,
    message: 'Permissão atualizada com sucesso'
  });
});

// DELETE /api/permissoes/:id
router.delete('/:id', checkPermission('pode_gerenciar_usuarios'), async (req: AuthRequest, res: Response) => {
  const { id } = req.params;

  await prisma.permissao.delete({
    where: { id_permissao: Number(id) }
  });

  return res.json({
    success: true,
    message: 'Permissão excluída com sucesso'
  });
});

export default router;
