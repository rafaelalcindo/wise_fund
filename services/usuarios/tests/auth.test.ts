import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it, vi } from "vitest";
import { prisma } from "../src/lib/prisma";
import { AuthService } from "../src/modules/auth/auth.service";
import { app, dadosValidos } from "./helpers";

describe("POST /auth/cadastro", () => {
  it("cria o usuário e não retorna senha_hash", async () => {
    const res = await request(app).post("/auth/cadastro").send(dadosValidos);

    expect(res.status).toBe(201);
    expect(res.body).toEqual({
      id: expect.any(String),
      nome: dadosValidos.nome,
      email: dadosValidos.email,
      criado_em: expect.any(String),
      atualizado_em: expect.any(String),
    });
    expect(JSON.stringify(res.body)).not.toMatch(/senha/i);
  });

  it("salva a senha com hash bcrypt", async () => {
    await request(app).post("/auth/cadastro").send(dadosValidos);

    const usuario = await prisma.usuario.findUniqueOrThrow({ where: { email: dadosValidos.email } });
    expect(usuario.senhaHash).not.toBe(dadosValidos.senha);
    expect(await bcrypt.compare(dadosValidos.senha, usuario.senhaHash)).toBe(true);
  });

  it("normaliza o email (trim + minúsculas)", async () => {
    const res = await request(app)
      .post("/auth/cadastro")
      .send({ ...dadosValidos, email: "  Maria@Exemplo.COM " });

    expect(res.status).toBe(201);
    expect(res.body.email).toBe("maria@exemplo.com");
  });

  it("retorna 409 para email já cadastrado, mesmo com outra caixa", async () => {
    await request(app).post("/auth/cadastro").send(dadosValidos);
    const res = await request(app)
      .post("/auth/cadastro")
      .send({ ...dadosValidos, email: "MARIA@exemplo.com" });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ erro: "Email já cadastrado" });
  });

  it("retorna 400 para senha com menos de 8 caracteres", async () => {
    const res = await request(app).post("/auth/cadastro").send({ ...dadosValidos, senha: "1234567" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ erro: "A senha deve ter no mínimo 8 caracteres" });
  });

  it("retorna 400 para email inválido", async () => {
    const res = await request(app).post("/auth/cadastro").send({ ...dadosValidos, email: "nao-e-email" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ erro: "Email inválido" });
  });

  it("retorna 400 quando falta o nome", async () => {
    const { nome: _nome, ...semNome } = dadosValidos;
    const res = await request(app).post("/auth/cadastro").send(semNome);

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ erro: "Nome é obrigatório" });
  });

  it("retorna 400 para JSON malformado", async () => {
    const res = await request(app)
      .post("/auth/cadastro")
      .set("Content-Type", "application/json")
      .send("{ invalido");

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ erro: "JSON inválido" });
  });
});

describe("AuthService.cadastrar e o evento usuario.cadastrado", () => {
  it("publica usuario.cadastrado com id, nome e email", async () => {
    const publicador = { publicar: vi.fn().mockResolvedValue(undefined) };
    const usuario = await new AuthService(publicador).cadastrar(dadosValidos);

    expect(publicador.publicar).toHaveBeenCalledWith("usuario.cadastrado", {
      id: usuario.id,
      nome: dadosValidos.nome,
      email: dadosValidos.email,
    });
  });

  it("mantém o cadastro mesmo se a publicação falhar", async () => {
    const erro = vi.spyOn(console, "error").mockImplementation(() => {});
    const publicador = { publicar: vi.fn().mockRejectedValue(new Error("broker fora")) };

    const usuario = await new AuthService(publicador).cadastrar(dadosValidos);

    expect(await prisma.usuario.findUnique({ where: { id: usuario.id } })).not.toBeNull();
    erro.mockRestore();
  });
});

describe("POST /auth/login", () => {
  it("retorna um JWT com o id do usuário no sub", async () => {
    const cadastro = await request(app).post("/auth/cadastro").send(dadosValidos);
    const res = await request(app)
      .post("/auth/login")
      .send({ email: dadosValidos.email, senha: dadosValidos.senha });

    expect(res.status).toBe(200);
    expect(res.body).toEqual({ token: expect.any(String) });

    const payload = jwt.verify(res.body.token, process.env.JWT_SECRET!) as jwt.JwtPayload;
    expect(payload.sub).toBe(cadastro.body.id);
    expect(payload.exp).toBeDefined();
  });

  it("aceita o email com caixa diferente", async () => {
    await request(app).post("/auth/cadastro").send(dadosValidos);
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "MARIA@Exemplo.com", senha: dadosValidos.senha });

    expect(res.status).toBe(200);
  });

  it("retorna 401 para senha errada", async () => {
    await request(app).post("/auth/cadastro").send(dadosValidos);
    const res = await request(app)
      .post("/auth/login")
      .send({ email: dadosValidos.email, senha: "senhaErrada99" });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ erro: "Email ou senha inválidos" });
  });

  it("retorna a mesma resposta 401 para email inexistente", async () => {
    const res = await request(app)
      .post("/auth/login")
      .send({ email: "ninguem@exemplo.com", senha: "qualquer123" });

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ erro: "Email ou senha inválidos" });
  });

  it("retorna 400 quando falta a senha", async () => {
    const res = await request(app).post("/auth/login").send({ email: dadosValidos.email });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ erro: "Senha é obrigatória" });
  });
});
