import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import { prisma } from '../server.js';

function sanitizeUser(u) {
  return {
    id: u.id,
    nome: u.nome,
    email: u.email,
    whatsapp: u.whatsapp,
    biografia: u.biografia,
    fotoPerfilUrl: u.fotoPerfilUrl,
    isAdmin: u.isAdmin,
    dataCadastro: u.dataCadastro,
  };
}

export async function register(req, res) {
  try {
    const { nome, email, senha, whatsapp, biografia, fotoPerfilUrl } = req.body;
    if (!nome || !email || !senha || !whatsapp) {
      return res.status(400).json({ error: 'Campos obrigatórios faltando' });
    }
    if (senha.length < 6) {
      return res.status(400).json({ error: 'Senha deve ter pelo menos 6 caracteres' });
    }
    const existing = await prisma.usuario.findUnique({ where: { email } });
    if (existing) return res.status(409).json({ error: 'Email já cadastrado' });

    const salt = await bcrypt.genSalt(10);
    const senhaHash = await bcrypt.hash(senha, salt);
    const user = await prisma.usuario.create({
      data: { nome, email, senhaHash, whatsapp, biografia, fotoPerfilUrl },
    });

    const token = jwt.sign(
      { id: user.id, email: user.email, isAdmin: user.isAdmin },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.status(201).json({ user: sanitizeUser(user), token });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao registrar' });
  }
}

export async function login(req, res) {
  try {
    const { email, senha } = req.body;
    if (!email || !senha) return res.status(400).json({ error: 'Credenciais inválidas' });

    const user = await prisma.usuario.findUnique({ where: { email } });
    if (!user) return res.status(401).json({ error: 'Email ou senha incorretos' });

    const ok = await bcrypt.compare(senha, user.senhaHash);
    if (!ok) return res.status(401).json({ error: 'Email ou senha incorretos' });

    const token = jwt.sign(
      { id: user.id, email: user.email, isAdmin: user.isAdmin },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    return res.json({ user: sanitizeUser(user), token });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao autenticar' });
  }
}

export async function me(req, res) {
  try {
    const user = await prisma.usuario.findUnique({ where: { id: req.user.id } });
    if (!user) return res.status(404).json({ error: 'Usuário não encontrado' });
    return res.json({ user: sanitizeUser(user) });
  } catch (e) {
    console.error(e);
    return res.status(500).json({ error: 'Erro ao buscar perfil' });
  }
}
