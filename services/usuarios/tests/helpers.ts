import request from "supertest";
import { criarApp } from "../src/app";

export const app = criarApp();

export const dadosValidos = {
  nome: "Maria Silva",
  email: "maria@exemplo.com",
  senha: "senhaForte123",
};

export async function cadastrarELogar(dados = dadosValidos) {
  const cadastro = await request(app).post("/auth/cadastro").send(dados);
  const login = await request(app)
    .post("/auth/login")
    .send({ email: dados.email, senha: dados.senha });
  return { usuario: cadastro.body, token: login.body.token as string };
}
