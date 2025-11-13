import { FastifyRequest, FastifyReply } from 'fastify';
import { registerUser, loginUser } from '../services/auth.service';
import { generateToken } from '../utils/jwt.util';
import { RegisterRequest, AuthRequest } from '../types';

export const register = async (
  request: FastifyRequest<{ Body: RegisterRequest }>,
  reply: FastifyReply
) => {
  try {
    const user = await registerUser(request.body);

    const token = generateToken(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      request.server
    );

    reply.status(201).send({
      user,
      token,
    });
  } catch (error: any) {
    reply.status(400).send({ error: error.message });
  }
};

export const login = async (
  request: FastifyRequest<{ Body: AuthRequest }>,
  reply: FastifyReply
) => {
  try {
    const user = await loginUser(request.body);

    const token = generateToken(
      {
        userId: user.id,
        email: user.email,
        role: user.role,
      },
      request.server
    );

    reply.send({
      user,
      token,
    });
  } catch (error: any) {
    reply.status(401).send({ error: error.message });
  }
};

