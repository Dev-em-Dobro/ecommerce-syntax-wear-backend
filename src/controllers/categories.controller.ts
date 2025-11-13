import { FastifyRequest, FastifyReply } from 'fastify';
import {
  getAllCategories,
  getCategoryById,
  getCategoryProducts,
  createCategory,
  updateCategory,
  deleteCategory,
} from '../services/categories.service';
import { createCategorySchema, updateCategorySchema } from '../utils/validators';

export const listCategories = async (request: FastifyRequest, reply: FastifyReply) => {
  try {
    const categories = await getAllCategories();
    reply.send(categories);
  } catch (error: any) {
    reply.status(500).send({ error: error.message });
  }
};

export const getCategory = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  try {
    const category = await getCategoryById(request.params.id);
    reply.send(category);
  } catch (error: any) {
    reply.status(404).send({ error: error.message });
  }
};

export const getProducts = async (
  request: FastifyRequest<{ Params: { id: string }; Querystring: { page?: string; limit?: string } }>,
  reply: FastifyReply
) => {
  try {
    const page = parseInt(request.query.page || '1', 10);
    const limit = parseInt(request.query.limit || '10', 10);
    const result = await getCategoryProducts(request.params.id, page, limit);
    reply.send(result);
  } catch (error: any) {
    reply.status(404).send({ error: error.message });
  }
};

export const create = async (
  request: FastifyRequest<{ Body: any }>,
  reply: FastifyReply
) => {
  try {
    const validatedData = createCategorySchema.parse(request.body);
    const category = await createCategory(validatedData);
    reply.status(201).send(category);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      reply.status(400).send({ error: 'Erro de validação', details: error.errors });
      return;
    }
    reply.status(400).send({ error: error.message });
  }
};

export const update = async (
  request: FastifyRequest<{ Params: { id: string }; Body: any }>,
  reply: FastifyReply
) => {
  try {
    const validatedData = updateCategorySchema.parse(request.body);
    const category = await updateCategory(request.params.id, validatedData);
    reply.send(category);
  } catch (error: any) {
    if (error.name === 'ZodError') {
      reply.status(400).send({ error: 'Erro de validação', details: error.errors });
      return;
    }
    const statusCode = error.message === 'Categoria não encontrada' ? 404 : 400;
    reply.status(statusCode).send({ error: error.message });
  }
};

export const remove = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  try {
    const result = await deleteCategory(request.params.id);
    reply.send(result);
  } catch (error: any) {
    const statusCode = error.message === 'Categoria não encontrada' ? 404 : 400;
    reply.status(statusCode).send({ error: error.message });
  }
};

