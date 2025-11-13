import { FastifyRequest, FastifyReply } from 'fastify';
import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  cancelOrder,
} from '../services/orders.service';
import { createOrderSchema, updateOrderStatusSchema } from '../utils/validators';
import { OrderFilters } from '../types';

export const listOrders = async (
  request: FastifyRequest<{ Querystring: any }>,
  reply: FastifyReply
) => {
  try {
    if (!request.user) {
      reply.status(401).send({ error: 'Não autenticado' });
      return;
    }

    const filters: OrderFilters = {
      page: request.query.page ? parseInt(request.query.page, 10) : undefined,
      limit: request.query.limit ? parseInt(request.query.limit, 10) : undefined,
      status: request.query.status,
      startDate: request.query.startDate,
      endDate: request.query.endDate,
    };

    const result = await getAllOrders(filters, request.user.userId, request.user.role);
    reply.send(result);
  } catch (error: any) {
    reply.status(500).send({ error: error.message });
  }
};

export const getOrder = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  try {
    if (!request.user) {
      reply.status(401).send({ error: 'Não autenticado' });
      return;
    }

    const order = await getOrderById(
      request.params.id,
      request.user.userId,
      request.user.role
    );
    reply.send(order);
  } catch (error: any) {
    const statusCode =
      error.message === 'Pedido não encontrado' || error.message === 'Acesso negado'
        ? 404
        : 403;
    reply.status(statusCode).send({ error: error.message });
  }
};

export const create = async (
  request: FastifyRequest<{ Body: any }>,
  reply: FastifyReply
) => {
  try {
    if (!request.user) {
      reply.status(401).send({ error: 'Não autenticado' });
      return;
    }

    const validatedData = createOrderSchema.parse(request.body);
    const order = await createOrder(validatedData, request.user.userId);
    reply.status(201).send(order);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      reply.status(400).send({ error: 'Erro de validação', details: error.errors });
      return;
    }
    reply.status(400).send({ error: error.message });
  }
};

export const updateStatus = async (
  request: FastifyRequest<{ Params: { id: string }; Body: any }>,
  reply: FastifyReply
) => {
  try {
    if (!request.user) {
      reply.status(401).send({ error: 'Não autenticado' });
      return;
    }

    const validatedData = updateOrderStatusSchema.parse(request.body);
    const order = await updateOrderStatus(
      request.params.id,
      validatedData.status,
      request.user.userId,
      request.user.role
    );
    reply.send(order);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      reply.status(400).send({ error: 'Erro de validação', details: error.errors });
      return;
    }
    const statusCode = error.message === 'Pedido não encontrado' ? 404 : 403;
    reply.status(statusCode).send({ error: error.message });
  }
};

export const cancel = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  try {
    if (!request.user) {
      reply.status(401).send({ error: 'Não autenticado' });
      return;
    }

    const order = await cancelOrder(
      request.params.id,
      request.user.userId,
      request.user.role
    );
    reply.send(order);
  } catch (error: any) {
    const statusCode =
      error.message === 'Pedido não encontrado' || error.message === 'Acesso negado'
        ? 404
        : 400;
    reply.status(statusCode).send({ error: error.message });
  }
};

