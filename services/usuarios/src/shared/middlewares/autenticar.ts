import type { RequestHandler } from "express";
import { verificarToken } from "../../lib/jwt";
import { AppError } from "../errors/AppError";

/**
 * Valida o JWT do header Authorization e preenche `req.usuarioId`.
 * Quando o gateway existir, este middleware passa a ler o header `X-Usuario-Id`.
 */
export const autenticar: RequestHandler = (req, _res, next) => {
  const [tipo, token] = req.headers.authorization?.split(" ") ?? [];

  if (tipo !== "Bearer" || !token) {
    throw new AppError("Token não informado", 401);
  }

  try {
    req.usuarioId = verificarToken(token);
  } catch {
    throw new AppError("Token inválido ou expirado", 401);
  }

  next();
};
