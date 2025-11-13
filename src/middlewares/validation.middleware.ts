import { FastifyRequest, FastifyReply } from 'fastify';
import { ZodSchema } from 'zod';

export const validate = (schema: ZodSchema) => {
  return async (request: FastifyRequest, reply: FastifyReply) => {
    try {
      const validated = schema.parse(request.body);
      request.body = validated;
    } catch (error: any) {
      if (error.name === 'ZodError') {
        reply.status(400).send({
          error: 'Erro de validação',
          details: error.errors,
        });
        return;
      }
      throw error;
    }
  };
};

