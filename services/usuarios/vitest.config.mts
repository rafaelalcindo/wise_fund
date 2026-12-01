import { readFileSync } from "node:fs";
import { parse } from "dotenv";
import { defineConfig } from "vitest/config";

// Testes usam um banco separado (.env.test) porque limpam a tabela a cada teste.
const envTeste = parse(readFileSync(".env.test"));

export default defineConfig({
  test: {
    environment: "node",
    env: envTeste,
    globalSetup: ["tests/global-setup.ts"],
    setupFiles: ["tests/setup.ts"],
    // Os arquivos compartilham o mesmo banco
    fileParallelism: false,
  },
});
