import bcrypt from "bcrypt";
import { prisma } from "../../lib/prisma";
import { gerarToken } from "../../lib/jwt";
import { AppError } from "../../shared/errors/AppError";
import { isViolacaoUnica } from "../../shared/errors/prisma";
import { NoopPublicador, type PublicadorEventos } from "../../shared/events/publicador";
import { paraResposta, type UsuarioResposta } from "../usuarios/usuario.mapper";
import type { CadastroInput, LoginInput } from "./auth.schemas";

const CUSTO_BCRYPT = 10;
const MSG_EMAIL_EM_USO = "Email já cadastrado";
const MSG_CREDENCIAIS = "Email ou senha inválidos";

// Usado quando o email não existe, para o login levar o mesmo tempo nos dois casos.
const HASH_FICTICIO = bcrypt.hashSync("senha-ficticia-para-tempo-constante", CUSTO_BCRYPT);

export class AuthService {
  constructor(private readonly publicador: PublicadorEventos = new NoopPublicador()) {}

  async cadastrar({ nome, email, senha }: CadastroInput): Promise<UsuarioResposta> {
    const existente = await prisma.usuario.findUnique({ where: { email }, select: { id: true } });
    if (existente) throw new AppError(MSG_EMAIL_EM_USO, 409);

    const senhaHash = await bcrypt.hash(senha, CUSTO_BCRYPT);

    let usuario;
    try {
      usuario = await prisma.usuario.create({ data: { nome, email, senhaHash } });
    } catch (err) {
      // Dois cadastros simultâneos com o mesmo email
      if (isViolacaoUnica(err)) throw new AppError(MSG_EMAIL_EM_USO, 409);
      throw err;
    }

    try {
      await this.publicador.publicar("usuario.cadastrado", {
        id: usuario.id,
        nome: usuario.nome,
        email: usuario.email,
      });
    } catch (err) {
      // O usuário já foi criado; falha no evento não deve desfazer o cadastro.
      console.error("Falha ao publicar usuario.cadastrado", err);
    }

    return paraResposta(usuario);
  }

  async login({ email, senha }: LoginInput): Promise<{ token: string }> {
    const usuario = await prisma.usuario.findUnique({ where: { email } });

    const senhaConfere = await bcrypt.compare(senha, usuario?.senhaHash ?? HASH_FICTICIO);
    if (!usuario || !senhaConfere) throw new AppError(MSG_CREDENCIAIS, 401);

    return { token: gerarToken(usuario.id) };
  }
}
