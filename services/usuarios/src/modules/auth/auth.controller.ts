import type { Request, Response } from "express";
import type { AuthService } from "./auth.service";

export class AuthController {
  constructor(private readonly service: AuthService) {}

  cadastrar = async (req: Request, res: Response) => {
    const usuario = await this.service.cadastrar(req.body);
    res.status(201).json(usuario);
  };

  login = async (req: Request, res: Response) => {
    const resultado = await this.service.login(req.body);
    res.json(resultado);
  };
}
