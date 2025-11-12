# Marketplace Solidário de Corguinho (MVP)

Vitrine digital para conectar artesãos e prestadores de serviço locais com clientes. Foco em simplicidade, leveza, geração de renda (ODS 8) e inclusão digital local, sem intermediação de pagamentos.

## 1. Stack Escolhida

### Front-end
- **Vite + Vue 3 (Composition API)**: rápido em desenvolvimento, baixo bundle inicial, curva suave.
- `vue-router` para navegação SPA.
- Estado de autenticação simples via store reativa própria (`stores/auth.js`).

### Back-end
- **Node.js + Express + Prisma (PostgreSQL)**: ORM moderno, tipado, migrações consistentes.
- Segurança: `helmet`, CORS configurável, rate limit em endpoints sensíveis, JWT (7 dias).
- Upload local de imagens com `multer` (posteriormente pode migrar para armazenamentos externos).

## 2. Modelo de Dados (Prisma)
Vide `server/prisma/schema.prisma` com as entidades: `Usuario`, `Categoria`, `ProdutoServico`, `Avaliacao` e constraints (único de email e de uma avaliação por usuário/produto).

## 3. Principais Requisitos Atendidos
- RF01 Autenticação: Registro, Login, /auth/me + JWT.
- RF02 Produtos: CRUD com restrição (dono ou admin) + edição inline na página de detalhe.
- RF03 / RF04: Listagem paginada + filtro por categoria + filtro por usuário (carousel "Veja também").
- RF05 WhatsApp: Link gerado dinamicamente (wa.me) com mensagem padrão.
- RF06 Avaliações: regras (uma por usuário/produto, não avalia próprio item) + listagem ordenada.
- Upload de Imagem: rota `/upload` protegida por JWT -> retorna URL absoluta.
- Dashboard Autônomo: criação, edição, remoção (com confirmação) e upload rápido.
- Carousel de outros produtos do mesmo usuário com rolagem continua.
- Perfil do usuário autenticado (`/perfil`) + Logout no header.
- RNF09 Mobile-first.
- RNF11 Privacidade: hash de senha nunca retorna; token armazenado local.
- RNF14 Segurança: JWT + Helmet + Rate Limit básico + validações de entrada (mínimas, expandir depois).

## 4. Estrutura de Pastas
```
server/
  docker-compose.yml (PostgreSQL local)
  uploads/ (arquivos enviados)
  prisma/schema.prisma
  src/
    server.js
    routes/* (auth, produtos, categorias, avaliações, upload)
    controllers/*
    middleware/auth.js
client/
  src/
    components/ (cards, header, filtros, carousel)
    pages/ (Home, Produto, Login, Registro, Dashboard, Perfil)
    stores/auth.js
    styles.css (paleta e helpers)
```

## 5. Variáveis de Ambiente
Copiar `server/.env.example` para `server/.env`.
```
DATABASE_URL=postgresql://postgres:postgres@localhost:5432/marketplace_solidario?schema=public
JWT_SECRET=troque_esta_chave
PORT=4000
CLIENT_ORIGIN=http://localhost:5173
RATE_LIMIT_POINTS=50
RATE_LIMIT_DURATION=60
API_BASE_URL=http://localhost:4000
```
No client, defina (em `client/.env`):
```
VITE_API_URL=http://localhost:4000
```

## 6. Banco (Docker) + Instalação

Subir PostgreSQL via Docker Compose:
```powershell
cd server
npm run db:up
```
Verificar:
```powershell
docker compose ps
```
Aplicar migrações:
```powershell
npm run prisma:migrate
```

### Backend
```powershell
cd server
npm install
npm run dev
```

### Frontend
```powershell
cd client
npm install
npm run dev
```
Build produção:
```powershell
npm run build
```

### Backend
```powershell
cd server
npm install
npm run prisma:migrate
npm run dev
```

### Frontend
```powershell
cd client
npm install
npm run dev
```
Acesse: http://localhost:5173

### Fluxo Básico de Teste
1. Registrar usuário em POST /auth/register.
2. Usar token para criar produto em POST /produtos.
3. Listar produtos em GET /produtos.
4. Criar avaliação (outro usuário) em POST /avaliacoes.
5. Ver detalhes em GET /produtos/:id.

## 7. Paleta de Cores
| Nome | Hex | Uso |
|------|-----|-----|
| Verde Esperança | `#2F6C60` | Header, elementos de identidade, destaques secundários |
| Laranja Terra | `#E87A4F` | Botões e CTAs (ações principais) |
| Bege Aconchego | `#FBF7F4` | Fundo geral da aplicação |
| Branco Cartão | `#FFFFFF` | Cards, superfícies elevadas, modais |
| Cinza Grafite | `#333333` | Texto principal para alto contraste |

Motivações: natureza local, calor humano, confiança, acessibilidade (contraste AA), hierarquia clara (CTA quente isolado).

## 8. Endpoints Principais
| Método | Endpoint | Descrição |
|--------|----------|-----------|
| POST | /auth/register | Cria usuário e retorna JWT |
| POST | /auth/login | Autentica e retorna JWT |
| GET | /auth/me | Retorna perfil do usuário autenticado |
| GET | /produtos | Lista produtos (page, limit, categoriaId, usuarioId) |
| GET | /produtos/:id | Detalhe do produto (inclui avaliações) |
| POST | /produtos | Cria produto (auth) |
| PUT | /produtos/:id | Atualiza produto (dono/admin) |
| DELETE | /produtos/:id | Remove produto (dono/admin) |
| POST | /avaliacoes | Cria avaliação (não do próprio produto) |
| GET | /avaliacoes/produto/:id | Lista avaliações de um produto |
| GET | /categorias | Lista categorias |
| POST/PUT/DELETE | /categorias | Admin somente |
| POST | /upload | Upload de imagem (form-data: file) |

## 9. Funcionalidades Implementadas
- Autenticação com persistência de token e carregamento de perfil automático.
- Header dinâmico (login/register vs perfil/meus produtos + logout).
- Dashboard de autônomo com criação, edição, exclusão e upload de imagem.
- Página de detalhe com modo edição para o dono + exclusão.
- Carousel "Veja também" (produtos do mesmo usuário) com rolagem contínua.
- Grid responsivo de produtos com overlay de nome/preço/localização.
- Upload local (multer) com URL absoluta servida pelo Express.
- Paleta de cores harmonizada e centralizada em CSS variables.
- Filtro por categoria e por usuário.
- Avaliações com regra de unicidade e proteção.

## 10. Segurança e LGPD
- Upload de imagens (ex: S3 ou Cloudinary) em vez de URL manual.
- Cache de listagem (Redis) e paginação cursor-based.
- Internacionalização simples (pt-BR -> es). 
- Painel admin para gerenciar categorias e usuários.
- Validação adicional: limitar tamanho de textos e sanitizar HTML (se permitido futuramente).
- Testes automatizados (Jest + Supertest / Vitest no front).

*(mesmo conteúdo, reorganizado)*
- Senhas: hash com bcrypt (sal rounds=10).
- JWT expira em 7 dias; renovar via login.
- Dados sensíveis não expostos (hash, admin boolean somente retornado para o próprio usuário).
- Para produção: adicionar HTTPS (via proxy/Nginx), secure cookies (se migrar para refresh tokens), e políticas de privacidade.

## 11. Performance
- Front minimalista (< poucos componentes). Pré-carregamento moderado.
- Imagens carregadas com `loading="lazy"`.
- Possível substituição futura por SSR estaticamente gerado (ex: Nuxt/Astro) se precisar SEO maior.

## 12. Justificativa de Stack (Resumo)
- Vue + Vite: menor complexidade para formular UI para usuários com baixa alfabetização digital tecnológica.
- Express + Prisma: curva rápida, código claro, fácil manutenção e refatoração para crescer sem reescrever.

## 13. Scripts Úteis
Backend:
```powershell
npm run db:up      # sobe Postgres via docker-compose
npm run db:down    # derruba
npm run prisma:migrate
npm run prisma:generate
npm run prisma:studio
npm run dev
```
Frontend:
```powershell
npm run dev
npm run build
```

## 14. Próximos Passos (Evoluções Sugeridas)
- CDN/Cloud para imagens (S3 / Cloudinary).
- Search avançada (texto + ranking por nota/peso de avaliações).
- Paginação cursor-based e caching Redis.
- Modo offline PWA para visualização básica.
- Testes (unit + integração + e2e).
- Métricas (API /health mais detalhada, logs estruturados).
- Acessibilidade: foco visível aprimorado, ARIA nos principais componentes.
- Admin dashboard completo.

---
MVP pronto para iteração com comunidade local.
