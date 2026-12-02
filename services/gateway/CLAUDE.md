# API Gateway (WiseFund)

Porta de entrada única da API. O front (Next.js) só conversa com o gateway, nunca direto com os serviços.
O gateway NÃO tem regra de negócio e NÃO acessa banco de dados: ele autentica, protege e repassa.

## Stack

- Node.js 20+ com TypeScript
- Express
- http-proxy-middleware (repasse para os serviços)
- jsonwebtoken (validação do JWT)
- helmet, cors, express-rate-limit
- pino (logs)
- Vitest + Supertest para testes

## Responsabilidades

1. Receber todas as requisições do front (porta 3000 por padrão, via `PORT`).
2. Validar o JWT (header `Authorization: Bearer <token>`) com o mesmo `JWT_SECRET` do serviço de usuários. O id do usuário está no campo `sub`.
3. Repassar a requisição para o serviço certo, adicionando o header `X-Usuario-Id`.
4. Gerar um `X-Request-Id` (uuid) quando não vier um, repassar para o serviço e devolver na resposta, para rastrear a requisição nos logs.

## Tabela de rotas

Configurar num arquivo único (ex.: `src/config/rotas.ts`), com as URLs dos serviços vindas do `.env`:

| Prefixo       | Serviço        | Variável de ambiente | Exige token |
|---------------|----------------|----------------------|-------------|
| `/auth`       | usuarios       | `USUARIOS_URL`       | não         |
| `/usuarios`   | usuarios       | `USUARIOS_URL`       | sim         |

Rotas futuras (não implementar agora, mas a tabela deve permitir adicionar só com uma linha nova):
`/contas`, `/categorias`, `/transacoes`, `/cartoes`, `/faturas`, `/relatorios` → financeiro;
`/ativos` → investimentos; `/ia` → ia.

## Regras de segurança

- SEMPRE remover qualquer `X-Usuario-Id` que venha do cliente antes de repassar. Só o gateway pode definir esse header.
- Token ausente, inválido ou expirado → `401 { "erro": "..." }`, sem repassar.
- Rota que não existe na tabela → `404 { "erro": "Rota não encontrada" }`.
- Serviço fora do ar ou timeout → `502 { "erro": "Serviço indisponível" }`.
- Rate limit global (ex.: 100 req/min por IP) e mais rígido em `/auth/login` (ex.: 5 req/min por IP). Por enquanto em memória; depois vai para o Redis.
- CORS liberado só para a origem do front (`FRONT_URL` no `.env`).
- Não logar senha, token nem corpo de requisições de `/auth`.

## Detalhes técnicos importantes

- NÃO usar `express.json()` antes do proxy: o body parser consome o corpo da requisição e o proxy repassa vazio. O gateway não precisa ler o body.
- Timeout de repasse configurável (ex.: 10s).
- Rota própria `GET /saude` que responde `{ "status": "ok" }` (usada por Docker e deploy).

## Estrutura sugerida

```
src/
├── config/        # env e tabela de rotas
├── middlewares/   # autenticacao, requestId, erros, rateLimit
├── proxy/         # criação dos proxies a partir da tabela
├── app.ts         # monta o express (exportado para os testes)
└── server.ts      # sobe o servidor
```

## Testes

Nos testes, subir um servidor Express "falso" numa porta aleatória fazendo papel do serviço de usuários, e verificar que:
- `/auth/login` passa sem token
- `/usuarios/me` sem token → 401; com token válido → chega no serviço com `X-Usuario-Id` correto
- `X-Usuario-Id` enviado pelo cliente é ignorado/sobrescrito
- serviço desligado → 502
- rota desconhecida → 404

## Comandos

- `npm run dev`, `npm run build`, `npm start`, `npm test`