import jwt, { type SignOptions } from "jsonwebtoken";
import { env } from "../config/env";

const ALGORITMO = "HS256";

export function gerarToken(usuarioId: string): string {
  return jwt.sign({}, env.JWT_SECRET, {
    subject: usuarioId,
    algorithm: ALGORITMO,
    expiresIn: env.JWT_EXPIRES_IN as SignOptions["expiresIn"],
  });
}

/** Retorna o id do usuário (`sub`) ou lança erro se o token for inválido/expirado. */
export function verificarToken(token: string): string {
  const payload = jwt.verify(token, env.JWT_SECRET, { algorithms: [ALGORITMO] });

  if (typeof payload === "string" || typeof payload.sub !== "string") {
    throw new Error("Token sem subject");
  }

  return payload.sub;
}
