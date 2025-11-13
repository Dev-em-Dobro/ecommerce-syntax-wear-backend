import { FastifyInstance } from 'fastify';
import {
  listCategories,
  getCategory,
  getProducts,
  create,
  update,
  remove,
} from '../controllers/categories.controller';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware';

export default async function categoriesRoutes(fastify: FastifyInstance) {
  // Rotas públicas
  fastify.get('/', {
    schema: {
      tags: ['categories'],
      description: 'Listar todas as categorias',
      response: {
        200: {
          description: 'Lista de categorias',
          type: 'array',
          items: {
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              slug: { type: 'string' },
              parentId: { type: 'string', nullable: true },
              image: { type: 'string', nullable: true },
            },
          },
        },
      },
    },
  }, listCategories);

  fastify.get('/:id', {
    schema: {
      tags: ['categories'],
      description: 'Buscar categoria por ID',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID da categoria' },
        },
        required: ['id'],
      },
      response: {
        200: {
          description: 'Dados da categoria',
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            slug: { type: 'string' },
            parentId: { type: 'string', nullable: true },
            image: { type: 'string', nullable: true },
          },
        },
        404: {
          description: 'Categoria não encontrada',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, getCategory);

  fastify.get('/:id/products', {
    schema: {
      tags: ['categories'],
      description: 'Listar produtos de uma categoria',
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID da categoria' },
        },
        required: ['id'],
      },
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1, description: 'Número da página' },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 10, description: 'Itens por página' },
        },
      },
      response: {
        200: {
          description: 'Lista paginada de produtos',
          type: 'object',
          properties: {
            products: {
              type: 'array',
              items: { type: 'object' },
            },
            pagination: {
              type: 'object',
              properties: {
                page: { type: 'integer' },
                limit: { type: 'integer' },
                total: { type: 'integer' },
                totalPages: { type: 'integer' },
              },
            },
          },
        },
        404: {
          description: 'Categoria não encontrada',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, getProducts);

  // Rotas protegidas (admin)
  fastify.post('/', {
    schema: {
      tags: ['categories'],
      description: 'Criar nova categoria (apenas admin)',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['name', 'slug'],
        properties: {
          name: { type: 'string', description: 'Nome da categoria' },
          slug: { type: 'string', description: 'Slug único da categoria' },
          parentId: { type: 'string', nullable: true, description: 'ID da categoria pai (para subcategorias)' },
          image: { type: 'string', nullable: true, description: 'URL da imagem da categoria' },
        },
      },
      response: {
        201: {
          description: 'Categoria criada com sucesso',
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            slug: { type: 'string' },
            parentId: { type: 'string', nullable: true },
            image: { type: 'string', nullable: true },
          },
        },
        400: {
          description: 'Erro de validação ou categoria já existe',
          type: 'object',
          properties: {
            error: { type: 'string' },
            details: { type: 'array', nullable: true },
          },
        },
        401: {
          description: 'Não autenticado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        403: {
          description: 'Acesso negado (apenas admin)',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
    preHandler: [authenticate, requireAdmin],
  }, create);

  fastify.put('/:id', {
    schema: {
      tags: ['categories'],
      description: 'Atualizar categoria (apenas admin)',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID da categoria' },
        },
        required: ['id'],
      },
      body: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          slug: { type: 'string' },
          parentId: { type: 'string', nullable: true },
          image: { type: 'string', nullable: true },
        },
      },
      response: {
        200: {
          description: 'Categoria atualizada',
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            slug: { type: 'string' },
            parentId: { type: 'string', nullable: true },
            image: { type: 'string', nullable: true },
          },
        },
        400: {
          description: 'Erro de validação',
          type: 'object',
          properties: {
            error: { type: 'string' },
            details: { type: 'array', nullable: true },
          },
        },
        404: {
          description: 'Categoria não encontrada',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        401: {
          description: 'Não autenticado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        403: {
          description: 'Acesso negado (apenas admin)',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
    preHandler: [authenticate, requireAdmin],
  }, update);

  fastify.delete('/:id', {
    schema: {
      tags: ['categories'],
      description: 'Deletar categoria (apenas admin)',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID da categoria' },
        },
        required: ['id'],
      },
      response: {
        200: {
          description: 'Categoria deletada com sucesso',
          type: 'object',
          properties: {
            message: { type: 'string' },
          },
        },
        404: {
          description: 'Categoria não encontrada',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        400: {
          description: 'Erro ao deletar (ex: categoria possui produtos)',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        401: {
          description: 'Não autenticado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        403: {
          description: 'Acesso negado (apenas admin)',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
    preHandler: [authenticate, requireAdmin],
  }, remove);
}

