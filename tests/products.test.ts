import { describe, it, expect, beforeAll, afterAll, beforeEach } from 'vitest';
import app from '../src/app';
import prisma from '../src/utils/prisma';
import { hashPassword } from '../src/utils/bcrypt.util';

let authToken: string;
let categoryId: string;
let productId: string;

describe('Products API', () => {
  beforeAll(async () => {
    await app.ready();

    // Criar usuário admin para testes
    const admin = await prisma.user.create({
      data: {
        email: 'admin@test.com',
        password: await hashPassword('password123'),
        firstName: 'Admin',
        lastName: 'Test',
        role: 'ADMIN',
      },
    });

    // Fazer login para obter token
    const loginResponse = await app.inject({
      method: 'POST',
      url: '/auth/login',
      payload: {
        email: 'admin@test.com',
        password: 'password123',
      },
    });

    const loginBody = JSON.parse(loginResponse.body);
    authToken = loginBody.token;

    // Criar categoria para testes
    const category = await prisma.category.create({
      data: {
        name: 'Test Category',
        slug: 'test-category',
      },
    });
    categoryId = category.id;
  });

  afterAll(async () => {
    // Limpar dados de teste
    await prisma.orderItem.deleteMany({
      where: {
        product: {
          name: {
            contains: 'Test Product',
          },
        },
      },
    });
    await prisma.product.deleteMany({
      where: {
        name: {
          contains: 'Test Product',
        },
      },
    });
    await prisma.category.deleteMany({
      where: {
        name: {
          contains: 'Test',
        },
      },
    });
    await prisma.user.deleteMany({
      where: {
        email: {
          contains: '@test.com',
        },
      },
    });
    await app.close();
  });

  describe('GET /products', () => {
    it('deve listar produtos sem autenticação', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/products',
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('products');
      expect(body).toHaveProperty('pagination');
    });

    it('deve filtrar produtos por categoria', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/products?category=${categoryId}`,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body).toHaveProperty('products');
    });
  });

  describe('POST /products', () => {
    it('deve criar produto com autenticação admin', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/products',
        headers: {
          authorization: `Bearer ${authToken}`,
        },
        payload: {
          name: 'Test Product',
          description: 'Test Description',
          price: 99.99,
          categoryId: categoryId,
          stock: 10,
          sku: 'TEST-SKU-001',
          tags: JSON.stringify(['test', 'product']),
        },
      });

      expect(response.statusCode).toBe(201);
      const body = JSON.parse(response.body);
      expect(body.name).toBe('Test Product');
      expect(body.price).toBe(99.99);
      productId = body.id;
    });

    it('deve retornar erro sem autenticação', async () => {
      const response = await app.inject({
        method: 'POST',
        url: '/products',
        payload: {
          name: 'Test Product 2',
          price: 50,
          categoryId: categoryId,
          stock: 5,
          sku: 'TEST-SKU-002',
        },
      });

      expect(response.statusCode).toBe(401);
    });
  });

  describe('GET /products/:id', () => {
    it('deve buscar produto por ID', async () => {
      const response = await app.inject({
        method: 'GET',
        url: `/products/${productId}`,
      });

      expect(response.statusCode).toBe(200);
      const body = JSON.parse(response.body);
      expect(body.id).toBe(productId);
      expect(body.name).toBe('Test Product');
    });

    it('deve retornar 404 para produto inexistente', async () => {
      const response = await app.inject({
        method: 'GET',
        url: '/products/00000000-0000-0000-0000-000000000000',
      });

      expect(response.statusCode).toBe(404);
    });
  });
});

