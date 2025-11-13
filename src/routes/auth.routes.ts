import { FastifyInstance } from 'fastify';
import { register, login } from '../controllers/auth.controller';

export default async function authRoutes(fastify: FastifyInstance) {
  fastify.post(
    '/register',
    {
      schema: {
        tags: ['auth'],
        description: 'Registrar novo usuário',
        body: {
          type: 'object',
          required: ['email', 'password', 'firstName', 'lastName'],
          properties: {
            email: { type: 'string', format: 'email', description: 'Email do usuário' },
            password: { type: 'string', minLength: 6, description: 'Senha do usuário (mínimo 6 caracteres)' },
            firstName: { type: 'string', description: 'Primeiro nome' },
            lastName: { type: 'string', description: 'Sobrenome' },
            cpf: { type: 'string', description: 'CPF do usuário (opcional)' },
            dateBirth: { type: 'string', format: 'date', description: 'Data de nascimento (opcional)' },
            cellphone: { type: 'string', description: 'Telefone celular (opcional)' },
          },
        },
        response: {
          201: {
            description: 'Usuário criado com sucesso',
            type: 'object',
            properties: {
              user: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  email: { type: 'string' },
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  role: { type: 'string', enum: ['USER', 'ADMIN'] },
                },
              },
              token: { type: 'string', description: 'Token JWT para autenticação' },
            },
          },
          400: {
            description: 'Erro na validação ou usuário já existe',
            type: 'object',
            properties: {
              error: { type: 'string' },
            },
          },
        },
      },
    },
    register
  );

  fastify.post(
    '/login',
    {
      schema: {
        tags: ['auth'],
        description: 'Fazer login e obter token JWT',
        body: {
          type: 'object',
          required: ['email', 'password'],
          properties: {
            email: { type: 'string', format: 'email', description: 'Email do usuário' },
            password: { type: 'string', description: 'Senha do usuário' },
          },
        },
        response: {
          200: {
            description: 'Login realizado com sucesso',
            type: 'object',
            properties: {
              user: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  email: { type: 'string' },
                  firstName: { type: 'string' },
                  lastName: { type: 'string' },
                  role: { type: 'string', enum: ['USER', 'ADMIN'] },
                },
              },
              token: { type: 'string', description: 'Token JWT para autenticação' },
            },
          },
          401: {
            description: 'Credenciais inválidas',
            type: 'object',
            properties: {
              error: { type: 'string' },
            },
          },
        },
      },
    },
    login
  );
}

