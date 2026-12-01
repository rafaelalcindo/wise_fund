import type { Usuario } from "@prisma/client";

export type UsuarioResposta = {
  id: string;
  nome: string;
  email: string;
  criado_em: Date;
  atualizado_em: Date;
};

/** Única forma de expor um usuário na API: nunca inclui senha_hash. */
export function paraResposta(usuario: Usuario): UsuarioResposta {
  return {
    id: usuario.id,
    nome: usuario.nome,
    email: usuario.email,
    criado_em: usuario.criadoEm,
    atualizado_em: usuario.atualizadoEm,
  };
}
