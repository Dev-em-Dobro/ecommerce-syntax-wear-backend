import prisma from '../utils/prisma';

export const getAllCategories = async () => {
  const categories = await prisma.category.findMany({
    include: {
      parent: true,
      children: true,
      _count: {
        select: {
          products: true,
        },
      },
    },
    orderBy: {
      name: 'asc',
    },
  });

  return categories;
};

export const getCategoryById = async (id: string) => {
  const category = await prisma.category.findUnique({
    where: { id },
    include: {
      parent: true,
      children: true,
      _count: {
        select: {
          products: true,
        },
      },
    },
  });

  if (!category) {
    throw new Error('Categoria não encontrada');
  }

  return category;
};

export const getCategoryProducts = async (id: string, page: number = 1, limit: number = 10) => {
  const category = await prisma.category.findUnique({
    where: { id },
  });

  if (!category) {
    throw new Error('Categoria não encontrada');
  }

  const skip = (page - 1) * limit;

  const [products, total] = await Promise.all([
    prisma.product.findMany({
      where: { categoryId: id, status: 'ACTIVE' },
      include: {
        category: true,
      },
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.product.count({
      where: { categoryId: id, status: 'ACTIVE' },
    }),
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

export const createCategory = async (data: {
  name: string;
  slug: string;
  parentId?: string | null;
  image?: string;
}) => {
  // Verificar se slug já existe
  const existingCategory = await prisma.category.findUnique({
    where: { slug: data.slug },
  });

  if (existingCategory) {
    throw new Error('Slug já existe');
  }

  // Verificar se parentId existe (se fornecido)
  if (data.parentId) {
    const parent = await prisma.category.findUnique({
      where: { id: data.parentId },
    });

    if (!parent) {
      throw new Error('Categoria pai não encontrada');
    }
  }

  const category = await prisma.category.create({
    data: {
      name: data.name,
      slug: data.slug,
      parentId: data.parentId || null,
      image: data.image || null,
    },
    include: {
      parent: true,
      children: true,
    },
  });

  return category;
};

export const updateCategory = async (
  id: string,
  data: {
    name?: string;
    slug?: string;
    parentId?: string | null;
    image?: string;
  }
) => {
  // Verificar se categoria existe
  const existingCategory = await prisma.category.findUnique({
    where: { id },
  });

  if (!existingCategory) {
    throw new Error('Categoria não encontrada');
  }

  // Verificar se slug já existe (se fornecido e diferente do atual)
  if (data.slug && data.slug !== existingCategory.slug) {
    const existingSlug = await prisma.category.findUnique({
      where: { slug: data.slug },
    });

    if (existingSlug) {
      throw new Error('Slug já existe');
    }
  }

  // Verificar se parentId existe (se fornecido)
  if (data.parentId) {
    if (data.parentId === id) {
      throw new Error('Categoria não pode ser pai de si mesma');
    }

    const parent = await prisma.category.findUnique({
      where: { id: data.parentId },
    });

    if (!parent) {
      throw new Error('Categoria pai não encontrada');
    }
  }

  const category = await prisma.category.update({
    where: { id },
    data: {
      ...(data.name && { name: data.name }),
      ...(data.slug && { slug: data.slug }),
      ...(data.parentId !== undefined && { parentId: data.parentId || null }),
      ...(data.image !== undefined && { image: data.image || null }),
    },
    include: {
      parent: true,
      children: true,
    },
  });

  return category;
};

export const deleteCategory = async (id: string) => {
  // Verificar se categoria existe
  const existingCategory = await prisma.category.findUnique({
    where: { id },
    include: {
      products: true,
      children: true,
    },
  });

  if (!existingCategory) {
    throw new Error('Categoria não encontrada');
  }

  // Verificar se tem produtos
  if (existingCategory.products.length > 0) {
    throw new Error('Não é possível deletar categoria com produtos associados');
  }

  // Verificar se tem categorias filhas
  if (existingCategory.children.length > 0) {
    throw new Error('Não é possível deletar categoria com subcategorias');
  }

  await prisma.category.delete({
    where: { id },
  });

  return { message: 'Categoria deletada com sucesso' };
};

