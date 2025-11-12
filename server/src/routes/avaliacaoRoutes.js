import { Router } from 'express';
import { requireAuth } from '../middleware/auth.js';
import { criarAvaliacao, listarAvaliacoesDoProduto } from '../controllers/avaliacaoController.js';

const router = Router();

router.get('/produto/:id', listarAvaliacoesDoProduto); // RF06 list
router.post('/', requireAuth, criarAvaliacao); // RF06 create

export default router;
