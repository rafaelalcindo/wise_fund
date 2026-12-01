import { z } from "zod";
import { emailSchema, nomeSchema } from "../usuarios/usuarios.schemas";

export const cadastroSchema = z.object({
  nome: nomeSchema,
  email: emailSchema,
  senha: z
    .string({ error: "Senha é obrigatória" })
    .min(8, "A senha deve ter no mínimo 8 caracteres")
    // bcrypt ignora o que passa de 72 bytes
    .max(72, "A senha deve ter no máximo 72 caracteres"),
});

export const loginSchema = z.object({
  email: z.string({ error: "Email é obrigatório" }).trim().toLowerCase().min(1, "Email é obrigatório"),
  senha: z.string({ error: "Senha é obrigatória" }).min(1, "Senha é obrigatória"),
});

export type CadastroInput = z.infer<typeof cadastroSchema>;
export type LoginInput = z.infer<typeof loginSchema>;
