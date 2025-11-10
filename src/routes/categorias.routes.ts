import { Router } from 'express';
import { Response } from 'express';
import { PrismaClient } from '@prisma/client';
import { auth, AuthRequest } from '../middlewares/auth';

const router = Router();
const prisma = new PrismaClient();

router.use(auth);

// GET /api/categorias
router.get('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const categorias = await prisma.categoriaProduto.findMany({
    where: { id_empresa },
    orderBy: { nome_categoria: 'asc' }
  });

  return res.json({
    success: true,
    data: categorias
  });
});

// GET /api/categorias/:id
router.get('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const categoria = await prisma.categoriaProduto.findFirst({
    where: {
      id_categoria: Number(id),
      id_empresa
    },
    include: {
      _count: {
        select: {
          produtos: true,
          bens: true
        }
      }
    }
  });

  if (!categoria) {
    return res.status(404).json({
      success: false,
      error: 'Categoria não encontrada'
    });
  }

  return res.json({
    success: true,
    data: categoria
  });
});

// POST /api/categorias
router.post('/', async (req: AuthRequest, res: Response) => {
  const { id_empresa } = req.user!;

  const categoria = await prisma.categoriaProduto.create({
    data: {
      ...req.body,
      id_empresa
    }
  });

  return res.status(201).json({
    success: true,
    data: categoria,
    message: 'Categoria criada com sucesso'
  });
});

// PUT /api/categorias/:id
router.put('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const categoria = await prisma.categoriaProduto.findFirst({
    where: {
      id_categoria: Number(id),
      id_empresa
    }
  });

  if (!categoria) {
    return res.status(404).json({
      success: false,
      error: 'Categoria não encontrada'
    });
  }

  const categoriaAtualizada = await prisma.categoriaProduto.update({
    where: { id_categoria: Number(id) },
    data: req.body
  });

  return res.json({
    success: true,
    data: categoriaAtualizada,
    message: 'Categoria atualizada com sucesso'
  });
});

// DELETE /api/categorias/:id
router.delete('/:id', async (req: AuthRequest, res: Response) => {
  const { id } = req.params;
  const { id_empresa } = req.user!;

  const categoria = await prisma.categoriaProduto.findFirst({
    where: {
      id_categoria: Number(id),
      id_empresa
    }
  });

  if (!categoria) {
    return res.status(404).json({
      success: false,
      error: 'Categoria não encontrada'
    });
  }

  await prisma.categoriaProduto.delete({
    where: { id_categoria: Number(id) }
  });

  return res.json({
    success: true,
    message: 'Categoria excluída com sucesso'
  });
});

export default router;