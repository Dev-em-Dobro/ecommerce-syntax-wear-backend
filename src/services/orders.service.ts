import prisma from '../utils/prisma';
import { OrderStatus, PaymentStatus } from '@prisma/client';
import { CreateOrderRequest, OrderFilters, ShippingAddress } from '../types';

const generateOrderNumber = (): string => {
  const timestamp = Date.now();
  const random = Math.floor(Math.random() * 10000).toString().padStart(4, '0');
  return `ORD-${timestamp}-${random}`;
};

export const getAllOrders = async (
  filters: OrderFilters,
  userId: string,
  userRole: string
) => {
  const { page = 1, limit = 10, status, startDate, endDate } = filters;
  const skip = (page - 1) * limit;

  const where: any = {};

  // Cliente vê apenas seus pedidos, admin vê todos
  if (userRole !== 'ADMIN') {
    where.userId = userId;
  }

  if (status) {
    where.status = status;
  }

  if (startDate || endDate) {
    where.createdAt = {};
    if (startDate) {
      where.createdAt.gte = new Date(startDate);
    }
    if (endDate) {
      where.createdAt.lte = new Date(endDate);
    }
  }

  const [orders, total] = await Promise.all([
    prisma.order.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            email: true,
            firstName: true,
            lastName: true,
          },
        },
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                images: true,
              },
            },
          },
        },
      },
      skip,
      take: limit,
      orderBy: {
        createdAt: 'desc',
      },
    }),
    prisma.order.count({ where }),
  ]);

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      totalPages: Math.ceil(total / limit),
    },
  };
};

export const getOrderById = async (id: string, userId: string, userRole: string) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      user: {
        select: {
          id: true,
          email: true,
          firstName: true,
          lastName: true,
        },
      },
      orderItems: {
        include: {
          product: {
            select: {
              id: true,
              name: true,
              description: true,
              sku: true,
              images: true,
              price: true,
            },
          },
        },
      },
    },
  });

  if (!order) {
    throw new Error('Pedido não encontrado');
  }

  // Cliente só pode ver seus próprios pedidos
  if (userRole !== 'ADMIN' && order.userId !== userId) {
    throw new Error('Acesso negado');
  }

  return order;
};

export const createOrder = async (data: CreateOrderRequest, userId: string) => {
  // Validar produtos e estoque
  const productIds = data.items.map((item) => item.productId);
  const products = await prisma.product.findMany({
    where: {
      id: { in: productIds },
      status: 'ACTIVE',
    },
  });

  if (products.length !== productIds.length) {
    throw new Error('Um ou mais produtos não foram encontrados ou estão inativos');
  }

  // Validar estoque e calcular subtotal
  let subtotal = 0;
  const orderItemsData: Array<{
    productId: string;
    quantity: number;
    unitPrice: number;
    subtotal: number;
  }> = [];

  for (const item of data.items) {
    const product = products.find((p) => p.id === item.productId);
    if (!product) {
      throw new Error(`Produto ${item.productId} não encontrado`);
    }

    if (product.stock < item.quantity) {
      throw new Error(
        `Estoque insuficiente para o produto ${product.name}. Disponível: ${product.stock}, Solicitado: ${item.quantity}`
      );
    }

    const itemSubtotal = product.price * item.quantity;
    subtotal += itemSubtotal;

    orderItemsData.push({
      productId: product.id,
      quantity: item.quantity,
      unitPrice: product.price,
      subtotal: itemSubtotal,
    });
  }

  // Calcular total
  const shipping = data.shipping || 0;
  const discount = data.discount || 0;
  const total = subtotal + shipping - discount;

  // Gerar número único do pedido
  let orderNumber = generateOrderNumber();
  let orderNumberExists = true;

  // Garantir que o número seja único
  while (orderNumberExists) {
    const existing = await prisma.order.findUnique({
      where: { orderNumber },
    });
    if (!existing) {
      orderNumberExists = false;
    } else {
      orderNumber = generateOrderNumber();
    }
  }

  // Criar pedido e itens em transação
  const order = await prisma.$transaction(async (tx) => {
    // Criar pedido
    const newOrder = await tx.order.create({
      data: {
        userId,
        orderNumber,
        status: OrderStatus.PENDING,
        subtotal,
        shipping,
        discount,
        total,
        shippingAddress: data.shippingAddress as any,
        paymentMethod: data.paymentMethod || null,
        paymentStatus: PaymentStatus.PENDING,
        orderItems: {
          create: orderItemsData,
        },
      },
      include: {
        orderItems: {
          include: {
            product: {
              select: {
                id: true,
                name: true,
                sku: true,
                images: true,
              },
            },
          },
        },
      },
    });

    // Atualizar estoque
    for (const item of orderItemsData) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: {
            decrement: item.quantity,
          },
        },
      });
    }

    return newOrder;
  });

  return order;
};

export const updateOrderStatus = async (
  id: string,
  status: OrderStatus,
  userId: string,
  userRole: string
) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      orderItems: true,
    },
  });

  if (!order) {
    throw new Error('Pedido não encontrado');
  }

  // Apenas admin pode atualizar status
  if (userRole !== 'ADMIN') {
    throw new Error('Acesso negado. Apenas administradores podem atualizar status.');
  }

  // Se cancelando, liberar estoque
  if (status === OrderStatus.CANCELLED && order.status !== OrderStatus.CANCELLED) {
    await prisma.$transaction(async (tx) => {
      for (const item of order.orderItems) {
        await tx.product.update({
          where: { id: item.productId },
          data: {
            stock: {
              increment: item.quantity,
            },
          },
        });
      }

      await tx.order.update({
        where: { id },
        data: {
          status,
          paymentStatus: PaymentStatus.REFUNDED,
        },
      });
    });
  } else {
    await prisma.order.update({
      where: { id },
      data: { status },
    });
  }

  return await getOrderById(id, userId, userRole);
};

export const cancelOrder = async (id: string, userId: string, userRole: string) => {
  const order = await prisma.order.findUnique({
    where: { id },
    include: {
      orderItems: true,
    },
  });

  if (!order) {
    throw new Error('Pedido não encontrado');
  }

  // Cliente só pode cancelar seus próprios pedidos
  if (userRole !== 'ADMIN' && order.userId !== userId) {
    throw new Error('Acesso negado');
  }

  // Só pode cancelar pedidos pendentes ou confirmados
  if (
    order.status !== OrderStatus.PENDING &&
    order.status !== OrderStatus.CONFIRMED
  ) {
    throw new Error('Não é possível cancelar pedido neste status');
  }

  // Liberar estoque e cancelar pedido
  await prisma.$transaction(async (tx) => {
    for (const item of order.orderItems) {
      await tx.product.update({
        where: { id: item.productId },
        data: {
          stock: {
            increment: item.quantity,
          },
        },
      });
    }

    await tx.order.update({
      where: { id },
      data: {
        status: OrderStatus.CANCELLED,
        paymentStatus: PaymentStatus.REFUNDED,
      },
    });
  });

  return await getOrderById(id, userId, userRole);
};

