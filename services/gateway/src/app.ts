import express from "express";

export function criarApp() {
  const app = express();

  app.disable("x-powered-by");

  // Rota própria do gateway (healthcheck do Docker/deploy) — não é repassada
  app.get("/saude", (_req, res) => {
    res.json({ status: "ok" });
  });

  return app;
}
