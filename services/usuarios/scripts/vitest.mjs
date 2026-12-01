// No Windows, um cwd com drive minúsculo ("c:\...", comum no terminal do VS Code)
// faz o Vitest carregar o próprio runner duas vezes e nenhum teste roda
// ("Vitest failed to find the runner"). Este launcher normaliza o drive antes.
import { spawnSync } from "node:child_process";

const cwd = process.cwd().replace(/^[a-z]:/, (drive) => drive.toUpperCase());
const vitestBin = `${cwd}/node_modules/vitest/vitest.mjs`;

const { status } = spawnSync(process.execPath, [vitestBin, ...process.argv.slice(2)], {
  cwd,
  stdio: "inherit",
});

process.exit(status ?? 1);
