import type { RequestHandler } from "express";
import type { ZodType } from "zod";

/** Valida e normaliza o body com o schema Zod; erros seguem para o error handler. */
export const validarBody =
  (schema: ZodType): RequestHandler =>
  (req, _res, next) => {
    req.body = schema.parse(req.body ?? {});
    next();
  };
