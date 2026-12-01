export type EventosUsuario = {
  "usuario.cadastrado": { id: string; nome: string; email: string };
};

export interface PublicadorEventos {
  publicar<E extends keyof EventosUsuario>(evento: E, dados: EventosUsuario[E]): Promise<void>;
}

/**
 * Implementação vazia usada enquanto o RabbitMQ não está conectado.
 * Futuro: trocar por um publicador que envia para o exchange do RabbitMQ.
 */
export class NoopPublicador implements PublicadorEventos {
  async publicar(): Promise<void> {}
}
