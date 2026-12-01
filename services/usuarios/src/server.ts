import { env } from "./config/env";
import { criarApp } from "./app";

const app = criarApp();

app.listen(env.PORT, () => {
  console.log(`Serviço de usuários rodando na porta ${env.PORT}`);
});
