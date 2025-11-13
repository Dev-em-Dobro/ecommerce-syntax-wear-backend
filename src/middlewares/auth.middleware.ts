import { FastifyRequest, FastifyReply } from 'fastify';
import { JWTPayload } from '../types';

declare module 'fastify' {
  interface FastifyRequest {
    user?: JWTPayload;
  }
}

export const authenticate = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  try {
    await request.jwtVerify();
  } catch (err) {
    reply.status(401).send({ error: 'Token inválido ou expirado' });
  }
};

export const requireAdmin = async (
  request: FastifyRequest,
  reply: FastifyReply
): Promise<void> => {
  if (!request.user || request.user.role !== 'ADMIN') {
    reply.status(403).send({ error: 'Acesso negado. Apenas administradores.' });
    return;
  }
};

