import { Router } from 'express';
import { produtosController } from '../controllers/produtosController';
import { auth } from '../middlewares/auth';
import { checkPermission } from '../middlewares/permissions';

const router = Router();

router.use(auth);

router.get('/', produtosController.getAll);
router.get('/alertas-estoque', produtosController.getAlertasEstoque);
router.get('/:id', produtosController.getById);
router.post('/', checkPermission('pode_gerenciar_estoque'), produtosController.create);
router.put('/:id', checkPermission('pode_gerenciar_estoque'), produtosController.update);
router.delete('/:id', checkPermission('pode_gerenciar_estoque'), produtosController.delete);

export default router;
