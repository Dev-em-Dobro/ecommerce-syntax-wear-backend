import { z } from 'zod';

export const registerSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(6, 'Senha deve ter no mínimo 6 caracteres'),
  firstName: z.string().min(1, 'Nome é obrigatório'),
  lastName: z.string().min(1, 'Sobrenome é obrigatório'),
  cpf: z.string().optional(),
  dateBirth: z.string().optional(),
  cellphone: z.string().optional(),
});

export const loginSchema = z.object({
  email: z.string().email('Email inválido'),
  password: z.string().min(1, 'Senha é obrigatória'),
});

export const updateUserSchema = z.object({
  firstName: z.string().min(1).optional(),
  lastName: z.string().min(1).optional(),
  cpf: z.string().optional(),
  dateBirth: z.string().optional(),
  cellphone: z.string().optional(),
});

export const createCategorySchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  slug: z.string().min(1, 'Slug é obrigatório'),
  parentId: z.string().uuid().optional().nullable(),
  image: z.string().optional(),
});

export const updateCategorySchema = z.object({
  name: z.string().min(1).optional(),
  slug: z.string().min(1).optional(),
  parentId: z.string().uuid().optional().nullable(),
  image: z.string().optional(),
});

export const createProductSchema = z.object({
  name: z.string().min(1, 'Nome é obrigatório'),
  description: z.string().optional(),
  price: z.number().positive('Preço deve ser positivo'),
  color: z.string().optional(),
  categoryId: z.string().uuid('Categoria inválida'),
  stock: z.number().int().min(0, 'Estoque não pode ser negativo').default(0),
  sku: z.string().min(1, 'SKU é obrigatório'),
  tags: z.array(z.string()).default([]),
});

export const updateProductSchema = z.object({
  name: z.string().min(1).optional(),
  description: z.string().optional(),
  price: z.number().positive().optional(),
  color: z.string().optional(),
  categoryId: z.string().uuid().optional(),
  stock: z.number().int().min(0).optional(),
  sku: z.string().min(1).optional(),
  status: z.enum(['ACTIVE', 'INACTIVE']).optional(),
  tags: z.array(z.string()).optional(),
});

export const createOrderSchema = z.object({
  items: z.array(
    z.object({
      productId: z.string().uuid('ID do produto inválido'),
      quantity: z.number().int().positive('Quantidade deve ser positiva'),
    })
  ).min(1, 'Pedido deve ter pelo menos um item'),
  shippingAddress: z.object({
    street: z.string().min(1, 'Rua é obrigatória'),
    number: z.string().min(1, 'Número é obrigatório'),
    complement: z.string().optional(),
    neighborhood: z.string().min(1, 'Bairro é obrigatório'),
    city: z.string().min(1, 'Cidade é obrigatória'),
    state: z.string().min(2, 'Estado é obrigatório'),
    zipCode: z.string().min(8, 'CEP inválido'),
  }),
  paymentMethod: z.string().optional(),
  shipping: z.number().min(0).default(0),
  discount: z.number().min(0).default(0),
});

export const updateOrderStatusSchema = z.object({
  status: z.enum(['PENDING', 'CONFIRMED', 'PREPARING', 'SHIPPED', 'DELIVERED', 'CANCELLED']),
});

