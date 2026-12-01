import type { Request, Response } from "express";
import type { UsuariosService } from "./usuarios.service";

export class UsuariosController {
  constructor(private readonly service: UsuariosService) {}

  me = async (req: Request, res: Response) => {
    const usuario = await this.service.buscarPorId(req.usuarioId!);
    res.json(usuario);
  };

  atualizarMe = async (req: Request, res: Response) => {
    const usuario = await this.service.atualizar(req.usuarioId!, req.body);
    res.json(usuario);
  };
}
