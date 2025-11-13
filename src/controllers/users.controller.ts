import { FastifyRequest, FastifyReply } from 'fastify';
import { getAllUsers, getUserById, updateUser, deleteUser } from '../services/users.service';
import { updateUserSchema } from '../utils/validators';

export const listUsers = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const isAdmin = request.user?.role === 'ADMIN';
    const users = await getAllUsers(isAdmin);
    reply.send(users);
  } catch (error: any) {
    reply.status(403).send({ error: error.message });
  }
};

export const getUser = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  try {
    if (!request.user) {
      reply.status(401).send({ error: 'Não autenticado' });
      return;
    }

    const user = await getUserById(
      request.params.id,
      request.user.userId,
      request.user.role
    );
    reply.send(user);
  } catch (error: any) {
    const statusCode = error.message === 'Usuário não encontrado' ? 404 : 403;
    reply.status(statusCode).send({ error: error.message });
  }
};

export const update = async (
  request: FastifyRequest<{ Params: { id: string }; Body: any }>,
  reply: FastifyReply
) => {
  try {
    if (!request.user) {
      reply.status(401).send({ error: 'Não autenticado' });
      return;
    }

    const validatedData = updateUserSchema.parse(request.body);
    const user = await updateUser(
      request.params.id,
      validatedData,
      request.user.userId,
      request.user.role
    );
    reply.send(user);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      reply.status(400).send({ error: 'Erro de validação', details: error.errors });
      return;
    }
    const statusCode = error.message === 'Usuário não encontrado' ? 404 : 403;
    reply.status(statusCode).send({ error: error.message });
  }
};

export const remove = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  try {
    if (!request.user) {
      reply.status(401).send({ error: 'Não autenticado' });
      return;
    }

    const result = await deleteUser(
      request.params.id,
      request.user.userId,
      request.user.role
    );
    reply.send(result);
  } catch (error: any) {
    const statusCode = error.message === 'Usuário não encontrado' ? 404 : 403;
    reply.status(statusCode).send({ error: error.message });
  }
};

