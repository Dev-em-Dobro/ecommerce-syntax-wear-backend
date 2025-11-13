import { FastifyInstance } from 'fastify';
import { JWTPayload } from '../types';

export const generateToken = (payload: JWTPayload, fastify: FastifyInstance): string => {
  return fastify.jwt.sign(payload);
};

export const verifyToken = (token: string, fastify: FastifyInstance): JWTPayload => {
  return fastify.jwt.verify(token) as JWTPayload;
};

