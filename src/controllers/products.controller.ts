import { FastifyRequest, FastifyReply } from 'fastify';
import {
  getAllProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
} from '../services/products.service';
import { saveProductImages, deleteProductImages } from '../services/upload.service';
import { createProductSchema, updateProductSchema } from '../utils/validators';
import { ProductFilters } from '../types';

export const listProducts = async (
  request: FastifyRequest<{ Querystring: any }>,
  reply: FastifyReply
) => {
  try {
    const filters: ProductFilters = {
      page: request.query.page ? parseInt(request.query.page, 10) : undefined,
      limit: request.query.limit ? parseInt(request.query.limit, 10) : undefined,
      category: request.query.category,
      color: request.query.color,
      minPrice: request.query.minPrice ? parseFloat(request.query.minPrice) : undefined,
      maxPrice: request.query.maxPrice ? parseFloat(request.query.maxPrice) : undefined,
      status: request.query.status,
      search: request.query.search,
      sortBy: request.query.sortBy,
      sortOrder: request.query.sortOrder,
    };

    const result = await getAllProducts(filters);
    reply.send(result);
  } catch (error: any) {
    reply.status(500).send({ error: error.message });
  }
};

export const getProduct = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  try {
    const product = await getProductById(request.params.id);
    reply.send(product);
  } catch (error: any) {
    reply.status(404).send({ error: error.message });
  }
};

export const create = async (request: FastifyRequest, reply: FastifyReply) => {
  let imagePaths: string[] = [];

  try {
    // Processar upload de imagens
    imagePaths = await saveProductImages(request);

    // Buscar dados do formulário (multipart)
    const body = request.body as any;
    
    const productData = {
      name: body.name,
      description: body.description || undefined,
      price: parseFloat(body.price),
      images: imagePaths,
      color: body.color || undefined,
      categoryId: body.categoryId,
      stock: parseInt(body.stock || '0', 10),
      sku: body.sku,
      tags: body.tags ? (Array.isArray(body.tags) ? body.tags : JSON.parse(body.tags)) : [],
    };

    const validatedData = createProductSchema.parse(productData);
    const product = await createProduct(validatedData);
    reply.status(201).send(product);
  } catch (error: any) {
    // Deletar imagens em caso de erro
    if (imagePaths.length > 0) {
      await deleteProductImages(imagePaths).catch(() => {});
    }

    if (error.name === 'ZodError') {
      reply.status(400).send({ error: 'Erro de validação', details: error.errors });
      return;
    }
    reply.status(400).send({ error: error.message });
  }
};

export const update = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  let newImagePaths: string[] = [];

  try {
    const body = request.body as any;
    const updateData: any = {};

    // Processar upload de novas imagens (se houver)
    newImagePaths = await saveProductImages(request);
    if (newImagePaths.length > 0) {
      updateData.images = newImagePaths;
    }

    // Atualizar outros campos
    if (body.name) updateData.name = body.name;
    if (body.description !== undefined) updateData.description = body.description;
    if (body.price) updateData.price = parseFloat(body.price);
    if (body.color !== undefined) updateData.color = body.color;
    if (body.categoryId) updateData.categoryId = body.categoryId;
    if (body.stock !== undefined) updateData.stock = parseInt(body.stock, 10);
    if (body.sku) updateData.sku = body.sku;
    if (body.status) updateData.status = body.status;
    if (body.tags) {
      updateData.tags = Array.isArray(body.tags) ? body.tags : JSON.parse(body.tags);
    }

    const validatedData = updateProductSchema.parse(updateData);
    const product = await updateProduct(request.params.id, validatedData);
    reply.send(product);
  } catch (error: any) {
    // Deletar imagens em caso de erro
    if (newImagePaths.length > 0) {
      await deleteProductImages(newImagePaths).catch(() => {});
    }

    if (error.name === 'ZodError') {
      reply.status(400).send({ error: 'Erro de validação', details: error.errors });
      return;
    }
    const statusCode = error.message === 'Produto não encontrado' ? 404 : 400;
    reply.status(statusCode).send({ error: error.message });
  }
};

export const remove = async (
  request: FastifyRequest<{ Params: { id: string } }>,
  reply: FastifyReply
) => {
  try {
    const result = await deleteProduct(request.params.id);
    reply.send(result);
  } catch (error: any) {
    const statusCode = error.message === 'Produto não encontrado' ? 404 : 400;
    reply.status(statusCode).send({ error: error.message });
  }
};

