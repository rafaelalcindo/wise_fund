import { Router } from "express";
import { autenticar } from "../../shared/middlewares/autenticar";
import { validarBody } from "../../shared/middlewares/validar";
import { UsuariosController } from "./usuarios.controller";
import { atualizarMeSchema } from "./usuarios.schemas";
import { UsuariosService } from "./usuarios.service";

const controller = new UsuariosController(new UsuariosService());

export const usuariosRoutes = Router();

usuariosRoutes.use(autenticar);
usuariosRoutes.get("/me", controller.me);
usuariosRoutes.patch("/me", validarBody(atualizarMeSchema), controller.atualizarMe);
