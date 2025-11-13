import { FastifyError, FastifyRequest, FastifyReply } from 'fastify';
import { ZodError } from 'zod';

export const errorHandler = (
  error: FastifyError,
  request: FastifyRequest,
  reply: FastifyReply
): void => {
  // Erro de validação Zod
  if (error.validation || error instanceof ZodError) {
    reply.status(400).send({
      error: 'Erro de validação',
      details: error.validation || error.errors,
    });
    return;
  }

  // Erro do Prisma
  if (error.code === 'P2002') {
    reply.status(409).send({
      error: 'Conflito: registro já existe',
      details: error.message,
    });
    return;
  }

  if (error.code === 'P2025') {
    reply.status(404).send({
      error: 'Registro não encontrado',
    });
    return;
  }

  // Erro padrão
  const statusCode = error.statusCode || 500;
  reply.status(statusCode).send({
    error: error.message || 'Erro interno do servidor',
    ...(process.env.NODE_ENV === 'development' && { stack: error.stack }),
  });
};

