import { z } from "zod";

const envSchema = z.object({
  NODE_ENV: z.enum(["development", "test", "production"]).default("development"),
  PORT: z.coerce.number().int().positive().default(3000),
  LOG_LEVEL: z.enum(["fatal", "error", "warn", "info", "debug", "trace", "silent"]).default("info"),

  // Mesmo segredo do serviço de usuários (quem emite o token)
  JWT_SECRET: z.string().min(32, "JWT_SECRET deve ter pelo menos 32 caracteres"),

  // Única origem liberada no CORS
  FRONT_URL: z.url("FRONT_URL deve ser uma URL válida"),

  // Tempo máximo esperando a resposta de um serviço antes de devolver 502
  PROXY_TIMEOUT_MS: z.coerce.number().int().positive().default(10_000),

  // URLs dos serviços
  USUARIOS_URL: z.url("USUARIOS_URL deve ser uma URL válida"),
});

const resultado = envSchema.safeParse(process.env);

if (!resultado.success) {
  const detalhes = resultado.error.issues
    .map((issue) => `${issue.path.join(".")}: ${issue.message}`)
    .join("\n");
  throw new Error(`Variáveis de ambiente inválidas:\n${detalhes}`);
}

export const env = resultado.data;
export type Env = typeof env;
