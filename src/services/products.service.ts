import prisma from '../utils/prisma';
import { ProductFilters, ProductStatus } from '../types';

export const getAllProducts = async (filters: ProductFilters) => {
  const {
    page = 1,
    limit = 10,
    category,
    color,
    minPrice,
    maxPrice,
    status = 'ACTIVE',
    search,
    sortBy = 'createdAt',
    sortOrder = 'desc',
  } = filters;

  const skip = (page - 1) * limit;

  const where: any = {};

  // Filtro de status
  if (status) {
    where.status = status;
  }

  // Filtro de categoria
  if (category) {
    where.categoryId = category;
  }

  // Filtro de cor
  if (color) {
    where.color = color;
  }

  // Filtro de preço
  if (minPrice !== undefined || maxPrice !== undefined) {
    where.price = {};
    if (minPrice !== undefined) {
      where.price.gte = minPrice;
    }
    if (maxPrice !== undefined) {
      where.price.lte = maxPrice;
    }
  }

  // Busca por nome/descrição
  if (search) {
    where.OR = [
      { name: { contains: search, mode: 'insensitive' } },
      { description: { contains: search, mode: 'insensitive' } },
      { sku: { contains: search, mode: 'insensitive' } },
    ];
  }

  // Ordenação
  const orderBy: any = {};
  if (sortBy === 'price') {
    orderBy.price = sortOrder;
  } else if (sortBy === 'name') {
    orderBy.name = sortOrder;
  } else {
    orderBy.createdAt = sortOrder;
  }

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where,
      include: {
        category: true,
      },
      skip,
      take: limit,
      orderBy,
    }),
    prisma.product.count({ where }),
  ]);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getProductById = async (id: string) => {
  const product = await prisma.product.findUnique({
    where: { id },
    include: {
      category: {
        include: {
          parent: true,
        },
      },
    },
  });

  if (!product) {
    throw new Error('Produto não encontrado');
  }

  return product;
};

export const createProduct = async (data: {
  name: string;
  description?: string;
  price: number;
  images: string[];
  color?: string;
  categoryId: string;
  stock: number;
  sku: string;
  tags: string[];
}) => {
  // Verificar se SKU já existe
  const existingProduct = await prisma.product.findUnique({
    where: { sku: data.sku },
  });

  if (existingProduct) {
    throw new Error('SKU já existe');
  }

  // Verificar se categoria existe
  const category = await prisma.category.findUnique({
    where: { id: data.categoryId },
  });

  if (!category) {
    throw new Error('Categoria não encontrada');
  }

  const product = await prisma.product.create({
    data: {
      name: data.name,
      description: data.description || null,
      price: data.price,
      images: data.images,
      color: data.color || null,
      categoryId: data.categoryId,
      stock: data.stock,
      sku: data.sku,
      tags: data.tags || [],
      status: 'ACTIVE',
    },
    include: {
      category: true,
    },
  });

  return product;
};

export const updateProduct = async (
  id: string,
  data: {
    name?: string;
    description?: string;
    price?: number;
    images?: string[];
    color?: string;
    categoryId?: string;
    stock?: number;
    sku?: string;
    status?: ProductStatus;
    tags?: string[];
  }
) => {
  // Verificar se produto existe
  const existingProduct = await prisma.product.findUnique({
    where: { id },
  });

  if (!existingProduct) {
    throw new Error('Produto não encontrado');
  }

  // Verificar se SKU já existe (se fornecido e diferente do atual)
  if (data.sku && data.sku !== existingProduct.sku) {
    const existingSku = await prisma.product.findUnique({
      where: { sku: data.sku },
    });

    if (existingSku) {
      throw new Error('SKU já existe');
    }
  }

  // Verificar se categoria existe (se fornecido)
  if (data.categoryId) {
    const category = await prisma.category.findUnique({
      where: { id: data.categoryId },
    });

    if (!category) {
      throw new Error('Categoria não encontrada');
    }
  }

  const product = await prisma.product.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.description !== undefined && { description: data.description || null }),
      ...(data.price && { price: data.price }),
      ...(data.images && { images: data.images }),
      ...(data.color !== undefined && { color: data.color || null }),
      ...(data.categoryId && { categoryId: data.categoryId }),
      ...(data.stock !== undefined && { stock: data.stock }),
      ...(data.sku && { sku: data.sku }),
      ...(data.status && { status: data.status }),
      ...(data.tags && { tags: data.tags }),
    },
    include: {
      category: true,
    },
  });

  return product;
};

export const deleteProduct = async (id: string) => {
  // Verificar se produto existe
  const existingProduct = await prisma.product.findUnique({
    where: { id },
    include: {
      orderItems: {
        include: {
          order: true,
        },
      },
    },
  });

  if (!existingProduct) {
    throw new Error('Produto não encontrado');
  }

  // Verificar se produto está em pedidos ativos
  const activeOrders = existingProduct.orderItems.filter(
    (item) =>
      item.order.status !== 'DELIVERED' &&
      item.order.status !== 'CANCELLED'
  );

  if (activeOrders.length > 0) {
    throw new Error('Não é possível deletar produto com pedidos ativos');
  }

  // Soft delete - marcar como INACTIVE
  await prisma.product.update({
    where: { id },
    data: { status: 'INACTIVE' },
  });

  return { message: 'Produto deletado (marcado como inativo) com sucesso' };
};

