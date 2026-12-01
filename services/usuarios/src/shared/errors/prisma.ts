import { Prisma } from "@prisma/client";

export function isViolacaoUnica(err: unknown): boolean {
  return err instanceof Prisma.PrismaClientKnownRequestError && err.code === "P2002";
}
