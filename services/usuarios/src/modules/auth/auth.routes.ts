import { Router } from "express";
import { validarBody } from "../../shared/middlewares/validar";
import { AuthController } from "./auth.controller";
import { cadastroSchema, loginSchema } from "./auth.schemas";
import { AuthService } from "./auth.service";

const controller = new AuthController(new AuthService());

export const authRoutes = Router();

authRoutes.post("/cadastro", validarBody(cadastroSchema), controller.cadastrar);
authRoutes.post("/login", validarBody(loginSchema), controller.login);
