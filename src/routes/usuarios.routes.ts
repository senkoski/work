import { Router } from 'express';
import { usuariosController } from '../controllers/usuariosController';
import { auth } from '../middlewares/auth';
import { checkPermission } from '../middlewares/permissions';

const router = Router();

router.use(auth);

router.get('/', usuariosController.getAll);
router.get('/:id', usuariosController.getById);
router.post('/', checkPermission('pode_gerenciar_usuarios'), usuariosController.create);
router.put('/:id', checkPermission('pode_gerenciar_usuarios'), usuariosController.update);
router.delete('/:id', checkPermission('pode_gerenciar_usuarios'), usuariosController.delete);
router.patch('/:id/status', checkPermission('pode_gerenciar_usuarios'), usuariosController.toggleStatus);

export default router;
