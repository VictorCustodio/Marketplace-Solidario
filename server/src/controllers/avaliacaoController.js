import { prisma } from '../server.js';

export async function criarAvaliacao(req, res) {
  try {
    const { produtoServicoId, nota, comentario } = req.body;
    const pid = Number(produtoServicoId);
    if (!pid || !nota) return res.status(400).json({ error: 'Dados inválidos' });
    if (nota < 1 || nota > 5) return res.status(400).json({ error: 'Nota deve ser entre 1 e 5' });

    const produto = await prisma.produtoServico.findUnique({ where: { id: pid } });
    if (!produto || !produto.ativo) return res.status(404).json({ error: 'Produto não encontrado' });
    if (produto.usuarioId === req.user.id) return res.status(400).json({ error: 'Você não pode avaliar seu próprio produto' });

    const jaAvaliou = await prisma.avaliacao.findUnique({ where: { usuario_produto_unico: { usuarioId: req.user.id, produtoServicoId: pid } } });
    if (jaAvaliou) return res.status(400).json({ error: 'Você já avaliou este produto' });

    const aval = await prisma.avaliacao.create({ data: { usuarioId: req.user.id, produtoServicoId: pid, nota, comentario } });
    return res.status(201).json({ avaliacao: aval });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao criar avaliação' });
  }
}

export async function listarAvaliacoesDoProduto(req, res) {
  try {
    const pid = Number(req.params.id);
    const avals = await prisma.avaliacao.findMany({ where: { produtoServicoId: pid }, orderBy: { dataAvaliacao: 'desc' } });
    return res.json({ avaliacoes: avals });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao listar avaliações' });
  }
}
