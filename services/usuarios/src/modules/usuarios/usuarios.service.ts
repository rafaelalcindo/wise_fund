import { prisma } from "../../lib/prisma";
import { AppError } from "../../shared/errors/AppError";
import { isViolacaoUnica } from "../../shared/errors/prisma";
import { paraResposta, type UsuarioResposta } from "./usuario.mapper";
import type { AtualizarMeInput } from "./usuarios.schemas";

const MSG_NAO_ENCONTRADO = "Usuário não encontrado";

export class UsuariosService {
  async buscarPorId(id: string): Promise<UsuarioResposta> {
    const usuario = await prisma.usuario.findUnique({ where: { id } });
    if (!usuario) throw new AppError(MSG_NAO_ENCONTRADO, 404);
    return paraResposta(usuario);
  }

  async atualizar(id: string, dados: AtualizarMeInput): Promise<UsuarioResposta> {
    if (dados.email) {
      const dono = await prisma.usuario.findUnique({ where: { email: dados.email }, select: { id: true } });
      if (dono && dono.id !== id) throw new AppError("Email já cadastrado", 409);
    }

    try {
      const usuario = await prisma.usuario.update({ where: { id }, data: dados });
      return paraResposta(usuario);
    } catch (err) {
      if (isViolacaoUnica(err)) throw new AppError("Email já cadastrado", 409);
      // P2025: o usuário do token não existe mais
      if ((err as { code?: string }).code === "P2025") throw new AppError(MSG_NAO_ENCONTRADO, 404);
      throw err;
    }
  }
}
