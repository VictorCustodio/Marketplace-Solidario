import { prisma } from '../server.js';

function mapProduto(p) {
  return {
    id: p.id,
    nome: p.nome,
    descricao: p.descricao,
    precoInfo: p.precoInfo,
    localizacaoInfo: p.localizacaoInfo,
    tipoExecucao: p.tipoExecucao,
    fotoPrincipalUrl: p.fotoPrincipalUrl,
    ativo: p.ativo,
    dataPostagem: p.dataPostagem,
    categoria: p.categoria ? { id: p.categoria.id, nome: p.categoria.nome } : null,
    usuario: p.usuario ? { id: p.usuario.id, nome: p.usuario.nome, whatsapp: p.usuario.whatsapp, fotoPerfilUrl: p.usuario.fotoPerfilUrl } : null,
    mediaNota: p._avg?.nota ?? null,
    totalAvaliacoes: p._count?.avaliacoes ?? 0,
  };
}

export async function criarProduto(req, res) {
  try {
    const { nome, descricao, precoInfo, localizacaoInfo, tipoExecucao, fotoPrincipalUrl, categoriaId } = req.body;
    if (!nome || !descricao || !precoInfo || !localizacaoInfo || !tipoExecucao || !fotoPrincipalUrl || !categoriaId) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }
    const categoria = await prisma.categoria.findUnique({ where: { id: Number(categoriaId) } });
    if (!categoria) return res.status(400).json({ error: 'Categoria inválida' });

    const produto = await prisma.produtoServico.create({
      data: {
        nome, descricao, precoInfo, localizacaoInfo, tipoExecucao, fotoPrincipalUrl,
        categoriaId: Number(categoriaId), usuarioId: req.user.id,
      },
      include: { categoria: true, usuario: true }
    });
    return res.status(201).json({ produto: mapProduto(produto) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao criar produto' });
  }
}

export async function listarProdutos(req, res) {
  try {
    const { page = 1, limit = 12, categoriaId, usuarioId } = req.query;
    const skip = (Number(page) - 1) * Number(limit);
    const where = { ativo: true };
    if (categoriaId) where.categoriaId = Number(categoriaId);
    if (usuarioId) where.usuarioId = Number(usuarioId);

    const [total, itens] = await Promise.all([
      prisma.produtoServico.count({ where }),
      prisma.produtoServico.findMany({
        where,
        skip,
        take: Number(limit),
        orderBy: { dataPostagem: 'desc' },
        include: { categoria: true, usuario: true, avaliacoes: true },
      })
    ]);

    const produtos = itens.map(p => ({ ...mapProduto(p), mediaNota: p.avaliacoes.length ? p.avaliacoes.reduce((acc, a) => acc + a.nota, 0)/p.avaliacoes.length : null, totalAvaliacoes: p.avaliacoes.length }));

    return res.json({ page: Number(page), totalPages: Math.ceil(total / Number(limit)), total, produtos });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao listar produtos' });
  }
}

export async function obterProduto(req, res) {
  try {
    const id = Number(req.params.id);
    const produto = await prisma.produtoServico.findUnique({
      where: { id },
      include: { categoria: true, usuario: true, avaliacoes: true }
    });
    if (!produto || !produto.ativo) return res.status(404).json({ error: 'Produto não encontrado' });

    const mapped = { ...mapProduto(produto), avaliacoes: produto.avaliacoes.map(a => ({ id: a.id, nota: a.nota, comentario: a.comentario, dataAvaliacao: a.dataAvaliacao, usuarioId: a.usuarioId })) };
    return res.json({ produto: mapped });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao obter produto' });
  }
}

export async function atualizarProduto(req, res) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.produtoServico.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Produto não encontrado' });
    if (existing.usuarioId !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ error: 'Sem permissão para atualizar' });
    }

    const { nome, descricao, precoInfo, localizacaoInfo, tipoExecucao, fotoPrincipalUrl, ativo, categoriaId } = req.body;

    const produto = await prisma.produtoServico.update({
      where: { id },
      data: {
        nome, descricao, precoInfo, localizacaoInfo, tipoExecucao, fotoPrincipalUrl,
        ativo, categoriaId: categoriaId ? Number(categoriaId) : existing.categoriaId
      },
      include: { categoria: true, usuario: true, avaliacoes: true }
    });

    return res.json({ produto: mapProduto(produto) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao atualizar produto' });
  }
}

export async function deletarProduto(req, res) {
  try {
    const id = Number(req.params.id);
    const existing = await prisma.produtoServico.findUnique({ where: { id } });
    if (!existing) return res.status(404).json({ error: 'Produto não encontrado' });
    if (existing.usuarioId !== req.user.id && !req.user.isAdmin) {
      return res.status(403).json({ error: 'Sem permissão para deletar' });
    }
    await prisma.avaliacao.deleteMany({ where: { produtoServicoId: id } });
    await prisma.produtoServico.delete({ where: { id } });
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao deletar produto' });
  }
}
