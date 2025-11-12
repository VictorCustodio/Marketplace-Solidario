import { prisma } from '../server.js';

export async function criarCategoria(req, res) {
  try {
    const { nome, descricao } = req.body;
    if (!nome) return res.status(400).json({ error: 'Nome é obrigatório' });
    const existing = await prisma.categoria.findUnique({ where: { nome } });
    if (existing) return res.status(409).json({ error: 'Categoria já existe' });
    const categoria = await prisma.categoria.create({ data: { nome, descricao } });
    return res.status(201).json({ categoria });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao criar categoria' });
  }
}

export async function listarCategorias(_req, res) {
  try {
    const categorias = await prisma.categoria.findMany({ orderBy: { nome: 'asc' } });
    return res.json({ categorias });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao listar categorias' });
  }
}

export async function atualizarCategoria(req, res) {
  try {
    const id = Number(req.params.id);
    const { nome, descricao } = req.body;
    const categoria = await prisma.categoria.update({ where: { id }, data: { nome, descricao } });
    return res.json({ categoria });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao atualizar categoria' });
  }
}

export async function deletarCategoria(req, res) {
  try {
    const id = Number(req.params.id);
    const produtos = await prisma.produtoServico.count({ where: { categoriaId: id } });
    if (produtos) return res.status(400).json({ error: 'Categoria possui produtos vinculados' });
    await prisma.categoria.delete({ where: { id } });
    return res.json({ ok: true });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao deletar categoria' });
  }
}
