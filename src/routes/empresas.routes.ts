import { Router } from 'express';
import { empresasController } from '../controllers/empresasController';
import { auth } from '../middlewares/auth';
import { checkPermission } from '../middlewares/permissions';

const router = Router();

router.use(auth);

router.get('/', empresasController.getAll);
router.get('/:id', empresasController.getById);
router.post('/', checkPermission('pode_gerenciar_empresas'), empresasController.create);
router.put('/:id', checkPermission('pode_gerenciar_empresas'), empresasController.update);
router.delete('/:id', checkPermission('pode_gerenciar_empresas'), empresasController.delete);

export default router;