import type { FastifyError, FastifyReply, FastifyRequest } from "fastify";
import { ZodError } from "zod";

export const errorHandler = (
  error: FastifyError | Error,
  request: FastifyRequest,
  reply: FastifyReply,
) => {
  request.log.error(error);

  if (error instanceof ZodError) {
    return reply.status(400).send({
      message: "Validation failed",
      issues: error.flatten(),
    });
  }

  const statusCode = "statusCode" in error && typeof error.statusCode === "number" ? error.statusCode : 500;

  return reply.status(statusCode).send({
    message: statusCode >= 500 ? "Internal server error" : error.message,
  });
};

