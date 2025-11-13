import { FastifyInstance } from 'fastify';
import { listUsers, getUser, update, remove } from '../controllers/users.controller';
import { authenticate } from '../middlewares/auth.middleware';

export default async function usersRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', authenticate);

  fastify.get('/', {
    schema: {
      tags: ['users'],
      description: 'Listar usuários (admin vê todos, usuário comum vê apenas seu perfil)',
      security: [{ bearerAuth: [] }],
      response: {
        200: {
          description: 'Lista de usuários',
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              email: { type: 'string' },
              firstName: { type: 'string' },
              lastName: { type: 'string' },
              role: { type: 'string', enum: ['USER', 'ADMIN'] },
            },
          },
        },
        403: {
          description: 'Acesso negado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, listUsers);

  fastify.get('/:id', {
    schema: {
      tags: ['users'],
      description: 'Buscar usuário por ID',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID do usuário' },
        },
        required: ['id'],
      },
      response: {
        200: {
          description: 'Dados do usuário',
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            role: { type: 'string', enum: ['USER', 'ADMIN'] },
            cpf: { type: 'string', nullable: true },
            cellphone: { type: 'string', nullable: true },
            dateBirth: { type: 'string', nullable: true },
          },
        },
        404: {
          description: 'Usuário não encontrado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        403: {
          description: 'Acesso negado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, getUser);

  fastify.put('/:id', {
    schema: {
      tags: ['users'],
      description: 'Atualizar usuário (usuário pode atualizar apenas seu perfil, admin pode atualizar qualquer usuário)',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID do usuário' },
        },
        required: ['id'],
      },
      body: {
        type: 'object',
        properties: {
          firstName: { type: 'string' },
          lastName: { type: 'string' },
          cpf: { type: 'string' },
          cellphone: { type: 'string' },
          dateBirth: { type: 'string', format: 'date' },
        },
      },
      response: {
        200: {
          description: 'Usuário atualizado',
          type: 'object',
          properties: {
            id: { type: 'string' },
            email: { type: 'string' },
            firstName: { type: 'string' },
            lastName: { type: 'string' },
            role: { type: 'string', enum: ['USER', 'ADMIN'] },
          },
        },
        400: {
          description: 'Erro de validação',
          type: 'object',
          properties: {
            error: { type: 'string' },
            details: { type: 'array' },
          },
        },
        404: {
          description: 'Usuário não encontrado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        403: {
          description: 'Acesso negado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, update);

  fastify.delete('/:id', {
    schema: {
      tags: ['users'],
      description: 'Deletar usuário (usuário pode deletar apenas sua conta, admin pode deletar qualquer usuário)',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID do usuário' },
        },
        required: ['id'],
      },
      response: {
        200: {
          description: 'Usuário deletado com sucesso',
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
        404: {
          description: 'Usuário não encontrado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        403: {
          description: 'Acesso negado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, remove);
}

