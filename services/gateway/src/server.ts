import { env } from "./config/env";
import { criarApp } from "./app";

const app = criarApp();

app.listen(env.PORT, () => {
  console.log(`API Gateway rodando na porta ${env.PORT}`);
});
