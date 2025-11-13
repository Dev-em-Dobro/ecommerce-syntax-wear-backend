import { FastifyInstance } from 'fastify';
import { listProducts, getProduct, create, update, remove } from '../controllers/products.controller';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware';

export default async function productsRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', authenticate);

  fastify.get('/', {
    schema: {
      tags: ['products'],
      security: [{ bearerAuth: [] }],
      description: 'Listar produtos com filtros e paginação',
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1, description: 'Número da página' },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 10, description: 'Itens por página' },
          category: { type: 'string', description: 'ID da categoria' },
          color: { type: 'string', description: 'Filtrar por cor' },
          minPrice: { type: 'number', description: 'Preço mínimo' },
          maxPrice: { type: 'number', description: 'Preço máximo' },
          status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'OUT_OF_STOCK'], description: 'Status do produto' },
          search: { type: 'string', description: 'Buscar por nome ou descrição' },
          sortBy: { type: 'string', enum: ['price', 'name', 'createdAt'], description: 'Campo para ordenação' },
          sortOrder: { type: 'string', enum: ['asc', 'desc'], default: 'desc', description: 'Ordem de classificação' },
        },
      },
      response: {
        200: {
          description: 'Lista paginada de produtos',
          type: 'object',
          properties: {
            products: {
              type: 'array',
              items: {
                type: 'object',
                properties: {
                  id: { type: 'string' },
                  name: { type: 'string' },
                  description: { type: 'string', nullable: true },
                  price: { type: 'number' },
                  images: { type: 'array', items: { type: 'string' } },
                  color: { type: 'string', nullable: true },
                  category: { type: 'object' },
                  stock: { type: 'integer' },
                  sku: { type: 'string' },
                  status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'OUT_OF_STOCK'] },
                  tags: { type: 'array', items: { type: 'string' } },
                },
              },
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
        401: {
          description: 'Não autenticado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, listProducts);

  fastify.get('/:id', {
    schema: {
      tags: ['products'],
      description: 'Buscar produto por ID',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID do produto' },
        },
        required: ['id'],
      },
      response: {
        200: {
          description: 'Dados do produto',
          type: 'object',
          properties: {
            id: { type: 'string' },
            name: { type: 'string' },
            description: { type: 'string', nullable: true },
            price: { type: 'number' },
            images: { type: 'array', items: { type: 'string' } },
            color: { type: 'string', nullable: true },
            category: { type: 'object' },
            stock: { type: 'integer' },
            sku: { type: 'string' },
            status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'OUT_OF_STOCK'] },
            tags: { type: 'array', items: { type: 'string' } },
          },
        },
        404: {
          description: 'Produto não encontrado',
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
      },
    },
  }, getProduct);

  // Rotas protegidas (admin apenas)
  fastify.post(
    '/',
    {
      schema: {
        tags: ['products'],
        description: 'Criar novo produto (apenas admin). Use multipart/form-data para upload de imagens.',
        security: [{ bearerAuth: [] }],
        consumes: ['multipart/form-data'],
        body: {
          type: 'object',
          required: ['name', 'price', 'categoryId', 'stock', 'sku'],
          properties: {
            name: { type: 'string', description: 'Nome do produto' },
            description: { type: 'string', description: 'Descrição do produto' },
            price: { type: 'number', description: 'Preço do produto' },
            color: { type: 'string', description: 'Cor do produto' },
            categoryId: { type: 'string', description: 'ID da categoria' },
            stock: { type: 'integer', description: 'Quantidade em estoque' },
            sku: { type: 'string', description: 'SKU único do produto' },
            tags: { type: 'array', items: { type: 'string' }, description: 'Tags do produto' },
            images: { type: 'array', items: { type: 'string', format: 'binary' }, description: 'Imagens do produto' },
          },
        },
        response: {
          201: {
            description: 'Produto criado com sucesso',
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              description: { type: 'string', nullable: true },
              price: { type: 'number' },
              images: { type: 'array', items: { type: 'string' } },
              color: { type: 'string', nullable: true },
              category: { type: 'object' },
              stock: { type: 'integer' },
              sku: { type: 'string' },
              status: { type: 'string' },
              tags: { type: 'array', items: { type: 'string' } },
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
    },
    create
  );

  fastify.put(
    '/:id',
    {
      schema: {
        tags: ['products'],
        description: 'Atualizar produto (apenas admin). Use multipart/form-data para upload de novas imagens.',
        security: [{ bearerAuth: [] }],
        consumes: ['multipart/form-data'],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'ID do produto' },
          },
          required: ['id'],
        },
        body: {
          type: 'object',
          properties: {
            name: { type: 'string' },
            description: { type: 'string' },
            price: { type: 'number' },
            color: { type: 'string' },
            categoryId: { type: 'string' },
            stock: { type: 'integer' },
            sku: { type: 'string' },
            status: { type: 'string', enum: ['ACTIVE', 'INACTIVE', 'OUT_OF_STOCK'] },
            tags: { type: 'array', items: { type: 'string' } },
            images: { type: 'array', items: { type: 'string', format: 'binary' }, description: 'Novas imagens do produto' },
          },
        },
        response: {
          200: {
            description: 'Produto atualizado',
            type: 'object',
            properties: {
              id: { type: 'string' },
              name: { type: 'string' },
              description: { type: 'string', nullable: true },
              price: { type: 'number' },
              images: { type: 'array', items: { type: 'string' } },
              color: { type: 'string', nullable: true },
              category: { type: 'object' },
              stock: { type: 'integer' },
              sku: { type: 'string' },
              status: { type: 'string' },
              tags: { type: 'array', items: { type: 'string' } },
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
            description: 'Produto não encontrado',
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
    },
    update
  );

  fastify.delete(
    '/:id',
    {
      schema: {
        tags: ['products'],
        description: 'Deletar produto (soft delete, apenas admin)',
        security: [{ bearerAuth: [] }],
        params: {
          type: 'object',
          properties: {
            id: { type: 'string', description: 'ID do produto' },
          },
          required: ['id'],
        },
        response: {
          200: {
            description: 'Produto deletado com sucesso',
            type: 'object',
            properties: {
              message: { type: 'string' },
            },
          },
          404: {
            description: 'Produto não encontrado',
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
    },
    remove
  );
}

