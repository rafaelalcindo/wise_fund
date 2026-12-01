import { z } from "zod";

export const nomeSchema = z
  .string({ error: "Nome é obrigatório" })
  .trim()
  .min(1, "Nome é obrigatório")
  .max(100, "Nome deve ter no máximo 100 caracteres");

export const emailSchema = z
  .string({ error: "Email é obrigatório" })
  .trim()
  .toLowerCase()
  .pipe(z.email({ error: "Email inválido" }));

export const atualizarMeSchema = z
  .strictObject(
    {
      nome: nomeSchema.optional(),
      email: emailSchema.optional(),
    },
    { error: "Apenas nome e email podem ser atualizados" },
  )
  .refine((dados) => dados.nome !== undefined || dados.email !== undefined, {
    error: "Informe nome ou email para atualizar",
  });

export type AtualizarMeInput = z.infer<typeof atualizarMeSchema>;
