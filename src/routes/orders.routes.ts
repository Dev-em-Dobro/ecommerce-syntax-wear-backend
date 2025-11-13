import { FastifyInstance } from 'fastify';
import {
  listOrders,
  getOrder,
  create,
  updateStatus,
  cancel,
} from '../controllers/orders.controller';
import { authenticate, requireAdmin } from '../middlewares/auth.middleware';

export default async function ordersRoutes(fastify: FastifyInstance) {
  fastify.addHook('onRequest', authenticate);

  fastify.get('/', {
    schema: {
      tags: ['orders'],
      description: 'Listar pedidos (cliente vê apenas seus pedidos, admin vê todos)',
      security: [{ bearerAuth: [] }],
      querystring: {
        type: 'object',
        properties: {
          page: { type: 'integer', minimum: 1, default: 1, description: 'Número da página' },
          limit: { type: 'integer', minimum: 1, maximum: 100, default: 10, description: 'Itens por página' },
          status: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'], description: 'Filtrar por status' },
          startDate: { type: 'string', format: 'date', description: 'Data inicial (YYYY-MM-DD)' },
          endDate: { type: 'string', format: 'date', description: 'Data final (YYYY-MM-DD)' },
        },
      },
      response: {
        200: {
          description: 'Lista paginada de pedidos',
          type: 'object',
          properties: {
            orders: {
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
        401: {
          description: 'Não autenticado',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
      },
    },
  }, listOrders);

  fastify.get('/:id', {
    schema: {
      tags: ['orders'],
      description: 'Buscar pedido por ID (cliente pode ver apenas seus pedidos)',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID do pedido' },
        },
        required: ['id'],
      },
      response: {
        200: {
          description: 'Dados do pedido',
          type: 'object',
          properties: {
            id: { type: 'string' },
            userId: { type: 'string' },
            status: { type: 'string', enum: ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'] },
            total: { type: 'number' },
            items: { type: 'array', items: { type: 'object' } },
            shippingAddress: { type: 'object' },
            paymentMethod: { type: 'string' },
            shipping: { type: 'number' },
            discount: { type: 'number' },
          },
        },
        404: {
          description: 'Pedido não encontrado ou acesso negado',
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
  }, getOrder);

  fastify.post('/', {
    schema: {
      tags: ['orders'],
      description: 'Criar novo pedido',
      security: [{ bearerAuth: [] }],
      body: {
        type: 'object',
        required: ['items', 'shippingAddress'],
        properties: {
          items: {
            type: 'array',
            items: {
              type: 'object',
              required: ['productId', 'quantity'],
              properties: {
                productId: { type: 'string', description: 'ID do produto' },
                quantity: { type: 'integer', minimum: 1, description: 'Quantidade' },
              },
            },
            description: 'Lista de itens do pedido',
          },
          shippingAddress: {
            type: 'object',
            required: ['street', 'number', 'neighborhood', 'city', 'state', 'zipCode'],
            properties: {
              street: { type: 'string', description: 'Rua' },
              number: { type: 'string', description: 'Número' },
              complement: { type: 'string', description: 'Complemento (opcional)' },
              neighborhood: { type: 'string', description: 'Bairro' },
              city: { type: 'string', description: 'Cidade' },
              state: { type: 'string', description: 'Estado' },
              zipCode: { type: 'string', description: 'CEP' },
            },
          },
          paymentMethod: { type: 'string', description: 'Método de pagamento' },
          shipping: { type: 'number', default: 0, description: 'Valor do frete' },
          discount: { type: 'number', default: 0, description: 'Desconto aplicado' },
        },
      },
      response: {
        201: {
          description: 'Pedido criado com sucesso',
          type: 'object',
          properties: {
            id: { type: 'string' },
            userId: { type: 'string' },
            status: { type: 'string' },
            total: { type: 'number' },
            items: { type: 'array' },
            shippingAddress: { type: 'object' },
          },
        },
        400: {
          description: 'Erro de validação ou produto indisponível',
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
      },
    },
  }, create);

  fastify.put('/:id/status', {
    schema: {
      tags: ['orders'],
      description: 'Atualizar status do pedido (apenas admin)',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID do pedido' },
        },
        required: ['id'],
      },
      body: {
        type: 'object',
        required: ['status'],
        properties: {
          status: {
            type: 'string',
            enum: ['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED'],
            description: 'Novo status do pedido',
          },
        },
      },
      response: {
        200: {
          description: 'Status atualizado com sucesso',
          type: 'object',
          properties: {
            id: { type: 'string' },
            status: { type: 'string' },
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
          description: 'Pedido não encontrado',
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
    preHandler: [requireAdmin],
  }, updateStatus);

  fastify.post('/:id/cancel', {
    schema: {
      tags: ['orders'],
      description: 'Cancelar pedido (cliente pode cancelar apenas seus pedidos pendentes)',
      security: [{ bearerAuth: [] }],
      params: {
        type: 'object',
        properties: {
          id: { type: 'string', description: 'ID do pedido' },
        },
        required: ['id'],
      },
      response: {
        200: {
          description: 'Pedido cancelado com sucesso',
          type: 'object',
          properties: {
            id: { type: 'string' },
            status: { type: 'string', enum: ['CANCELLED'] },
          },
        },
        400: {
          description: 'Erro ao cancelar (ex: pedido já foi enviado)',
          type: 'object',
          properties: {
            error: { type: 'string' },
          },
        },
        404: {
          description: 'Pedido não encontrado ou acesso negado',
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
  }, cancel);
}

