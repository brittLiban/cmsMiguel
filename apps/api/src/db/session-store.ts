import type { FastifyInstance } from "fastify";

type SessionStore = {
  findUnique(args: unknown): Promise<any>;
  update(args: unknown): Promise<any>;
  create(args: unknown): Promise<any>;
  deleteMany(args: unknown): Promise<any>;
};

export const getSessionStore = (app: FastifyInstance) =>
  (app.db as typeof app.db & { session: SessionStore }).session;

