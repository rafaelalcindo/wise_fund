# Serviço de usuários (WiseFund)

Responsável por cadastro, login, emissão de JWT e dados do perfil do usuário. É o único serviço dono da tabela de usuários.

## Stack

- Node.js 20+ com TypeScript
- Express
- Prisma ORM + PostgreSQL (schema `usuarios`)
- Zod para validação
- bcrypt para hash de senha
- JWT (access token)
- Vitest + Supertest para testes

## Banco de dados

- Usar o schema `usuarios` do PostgreSQL (configurar no `datasource` do Prisma com `schemas = ["usuarios"]` ou via `?schema=usuarios` na connection string).
- Model `Usuario` → tabela `usuarios`: id (uuid), nome, email (único), senha_hash, criado_em, atualizado_em.
- Models em PascalCase singular, tabelas e colunas em snake_case com `@@map` / `@map`.

## Endpoints

- `POST /auth/cadastro` — nome, email, senha → cria usuário com senha em hash
- `POST /auth/login` — email, senha → retorna JWT
- `GET /usuarios/me` — dados do usuário logado
- `PATCH /usuarios/me` — atualiza nome e email

## Regras

- Nunca retornar `senha_hash` em nenhuma resposta.
- Senha com no mínimo 8 caracteres; email válido e único.
- O JWT carrega o id do usuário no `sub`. O segredo (`JWT_SECRET`) vem do `.env` e é o mesmo usado pelo gateway para validar o token.
- Por enquanto as rotas protegidas validam o JWT aqui mesmo; quando o gateway existir, ele passa a validar e repassar `X-Usuario-Id`.
- Erros tratados por middleware central, no formato `{ "erro": "mensagem" }`.
- Estrutura em `src/modules/<modulo>/` com routes, controller, service e schemas (Zod).

## Futuro (não implementar agora)

- Publicar o evento `usuario.cadastrado` no RabbitMQ após o cadastro (o financeiro usa para criar categorias padrão e as notificações para o e-mail de boas-vindas). Deixar o service de cadastro preparado para isso, mas sem conectar no RabbitMQ ainda.

## Comandos

- `npm run dev`, `npm run build`, `npm start`, `npm test`
- `npx prisma migrate dev`