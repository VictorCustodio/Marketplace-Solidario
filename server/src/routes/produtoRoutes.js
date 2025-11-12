import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { atualizarProduto, criarProduto, deletarProduto, listarProdutos, obterProduto } from '../controllers/produtoController.js';

const router = Router();

// Público
router.get('/', listarProdutos); // RF03 + RF04 via query
router.get('/:id', obterProduto);

// Autenticado
router.post('/', requireAuth, criarProduto); // RF02
router.put('/:id', requireAuth, atualizarProduto);
router.delete('/:id', requireAuth, deletarProduto);

export default router;
