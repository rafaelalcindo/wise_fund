import { execSync } from "node:child_process";
import { readFileSync } from "node:fs";
import { parse } from "dotenv";

/** Aplica as migrations no banco de teste antes de rodar a suíte. */
export default function setup() {
  const envTeste = parse(readFileSync(".env.test"));
  execSync("npx prisma migrate deploy", {
    stdio: "inherit",
    env: { ...process.env, ...envTeste },
  });
}
