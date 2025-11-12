import { Router } from 'express';
import { requireAdmin, requireAuth } from '../middleware/auth.js';
import { criarCategoria, deletarCategoria, listarCategorias, atualizarCategoria } from '../controllers/categoriaController.js';

const router = Router();

router.get('/', listarCategorias);
router.post('/', requireAuth, requireAdmin, criarCategoria);
router.put('/:id', requireAuth, requireAdmin, atualizarCategoria);
router.delete('/:id', requireAuth, requireAdmin, deletarCategoria);

export default router;
