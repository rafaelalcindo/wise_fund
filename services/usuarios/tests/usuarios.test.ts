import jwt from "jsonwebtoken";
import request from "supertest";
import { describe, expect, it } from "vitest";
import { app, cadastrarELogar, dadosValidos } from "./helpers";

describe("GET /usuarios/me", () => {
  it("retorna os dados do usuário logado sem senha_hash", async () => {
    const { usuario, token } = await cadastrarELogar();
    const res = await request(app).get("/usuarios/me").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(200);
    expect(res.body).toEqual(usuario);
    expect(JSON.stringify(res.body)).not.toMatch(/senha/i);
  });

  it("retorna 401 sem token", async () => {
    const res = await request(app).get("/usuarios/me");

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ erro: "Token não informado" });
  });

  it("retorna 401 com token assinado por outro segredo", async () => {
    const { usuario } = await cadastrarELogar();
    const falso = jwt.sign({ sub: usuario.id }, "outro-segredo-qualquer-com-32-caracteres");
    const res = await request(app).get("/usuarios/me").set("Authorization", `Bearer ${falso}`);

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ erro: "Token inválido ou expirado" });
  });

  it("retorna 401 com token expirado", async () => {
    const { usuario } = await cadastrarELogar();
    const exp = Math.floor(Date.now() / 1000) - 60;
    const expirado = jwt.sign({ sub: usuario.id, exp }, process.env.JWT_SECRET!);
    const res = await request(app).get("/usuarios/me").set("Authorization", `Bearer ${expirado}`);

    expect(res.status).toBe(401);
    expect(res.body).toEqual({ erro: "Token inválido ou expirado" });
  });

  it("retorna 404 se o usuário do token não existe mais", async () => {
    const token = jwt.sign({}, process.env.JWT_SECRET!, {
      subject: "00000000-0000-4000-8000-000000000000",
    });
    const res = await request(app).get("/usuarios/me").set("Authorization", `Bearer ${token}`);

    expect(res.status).toBe(404);
    expect(res.body).toEqual({ erro: "Usuário não encontrado" });
  });
});

describe("PATCH /usuarios/me", () => {
  it("atualiza nome e email", async () => {
    const { token } = await cadastrarELogar();
    const res = await request(app)
      .patch("/usuarios/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ nome: "Maria Souza", email: "Maria.Souza@Exemplo.com" });

    expect(res.status).toBe(200);
    expect(res.body.nome).toBe("Maria Souza");
    expect(res.body.email).toBe("maria.souza@exemplo.com");
    expect(JSON.stringify(res.body)).not.toMatch(/senha/i);

    const me = await request(app).get("/usuarios/me").set("Authorization", `Bearer ${token}`);
    expect(me.body.email).toBe("maria.souza@exemplo.com");
  });

  it("permite reenviar o próprio email", async () => {
    const { token } = await cadastrarELogar();
    const res = await request(app)
      .patch("/usuarios/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ email: dadosValidos.email });

    expect(res.status).toBe(200);
  });

  it("retorna 409 se o email pertence a outro usuário", async () => {
    await cadastrarELogar({ ...dadosValidos, email: "outro@exemplo.com" });
    const { token } = await cadastrarELogar();
    const res = await request(app)
      .patch("/usuarios/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ email: "outro@exemplo.com" });

    expect(res.status).toBe(409);
    expect(res.body).toEqual({ erro: "Email já cadastrado" });
  });

  it("retorna 400 quando o body está vazio", async () => {
    const { token } = await cadastrarELogar();
    const res = await request(app).patch("/usuarios/me").set("Authorization", `Bearer ${token}`).send({});

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ erro: "Informe nome ou email para atualizar" });
  });

  it("não permite alterar a senha por aqui", async () => {
    const { token } = await cadastrarELogar();
    const res = await request(app)
      .patch("/usuarios/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ senha: "novaSenha123" });

    expect(res.status).toBe(400);
  });

  it("retorna 400 para email inválido", async () => {
    const { token } = await cadastrarELogar();
    const res = await request(app)
      .patch("/usuarios/me")
      .set("Authorization", `Bearer ${token}`)
      .send({ email: "invalido" });

    expect(res.status).toBe(400);
    expect(res.body).toEqual({ erro: "Email inválido" });
  });

  it("retorna 401 sem token", async () => {
    const res = await request(app).patch("/usuarios/me").send({ nome: "X" });
    expect(res.status).toBe(401);
  });
});
