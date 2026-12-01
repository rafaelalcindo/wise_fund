import express from "express";
import { authRoutes } from "./modules/auth/auth.routes";
import { usuariosRoutes } from "./modules/usuarios/usuarios.routes";
import { errorHandler, rotaNaoEncontrada } from "./shared/middlewares/error-handler";

export function criarApp() {
  const app = express();

  app.disable("x-powered-by");
  app.use(express.json());

  app.get("/health", (_req, res) => {
    res.json({ status: "ok" });
  });

  app.use("/auth", authRoutes);
  app.use("/usuarios", usuariosRoutes);

  app.use(rotaNaoEncontrada);
  app.use(errorHandler);

  return app;
}
