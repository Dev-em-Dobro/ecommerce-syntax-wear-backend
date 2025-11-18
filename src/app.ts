import Fastify from 'fastify';
import cors from '@fastify/cors';
import helmet from '@fastify/helmet';
import jwt from '@fastify/jwt';
import multipart from '@fastify/multipart';
import swagger from '@fastify/swagger';
import scalar from '@scalar/fastify-api-reference';
import { errorHandler } from './middlewares/error.middleware';

// Importar rotas
import authRoutes from './routes/auth.routes';
import usersRoutes from './routes/users.routes';
import categoriesRoutes from './routes/categories.routes';
import productsRoutes from './routes/products.routes';
import ordersRoutes from './routes/orders.routes';

const PORT = parseInt(process.env.PORT || '3000', 10);

const app = Fastify({
  logger: true,
});

// Registrar plugins
app.register(cors, {
  origin: true,
  credentials: true,
});

app.register(helmet, {
  contentSecurityPolicy: false,
});

app.register(jwt, {
  secret: process.env.JWT_SECRET || 'your-super-secret-jwt-key-change-in-production',
});

app.register(multipart, {
  limits: {
    fileSize: 5 * 1024 * 1024, // 5MB
  },
});

// Configurar Swagger
app.register(swagger, {
  openapi: {
    openapi: '3.0.0',
    info: {
      title: 'E-commerce Syntax Wear API',
      description: 'API RESTful para o e-commerce Syntax Wear',
      version: '1.0.0',
    },
    servers: [
      {
        url: 'http://localhost:3000',
        description: 'Servidor de desenvolvimento',
      },
    ],
    components: {
      securitySchemes: {
        bearerAuth: {
          type: 'http',
          scheme: 'bearer',
          bearerFormat: 'JWT',
          description: 'Token JWT obtido através do endpoint /auth/login',
        },
      },
    },
    tags: [
      { name: 'auth', description: 'Autenticação' },
      { name: 'users', description: 'Usuários' },
      { name: 'categories', description: 'Categorias' },
      { name: 'products', description: 'Produtos' },
      { name: 'orders', description: 'Pedidos' },
    ],
  },
});

// Configurar Scalar API Reference
app.register(scalar, {
  routePrefix: '/api-docs',
  configuration: {
    theme: 'default',
  },
});

// Registrar rotas
app.register(authRoutes, { prefix: '/auth' });
app.register(usersRoutes, { prefix: '/users' });
app.register(categoriesRoutes, { prefix: '/categories' });
app.register(productsRoutes, { prefix: '/products' });
app.register(ordersRoutes, { prefix: '/orders' });

// Rota raiz
app.get('/', async () => {
  return {
    message: 'E-commerce Syntax Wear API',
    version: '1.0.0',
    status: 'running',
    endpoints: {
      health: '/health',
      auth: {
        register: 'POST /auth/register',
        login: 'POST /auth/login',
      },
      users: {
        list: 'GET /users',
        get: 'GET /users/:id',
        update: 'PUT /users/:id',
        delete: 'DELETE /users/:id',
      },
      categories: {
        list: 'GET /categories',
        get: 'GET /categories/:id',
        products: 'GET /categories/:id/products',
        create: 'POST /categories (admin)',
        update: 'PUT /categories/:id (admin)',
        delete: 'DELETE /categories/:id (admin)',
      },
      products: {
        list: 'GET /products',
        get: 'GET /products/:id',
        create: 'POST /products (admin)',
        update: 'PUT /products/:id (admin)',
        delete: 'DELETE /products/:id (admin)',
      },
      orders: {
        list: 'GET /orders',
        get: 'GET /orders/:id',
        create: 'POST /orders',
        updateStatus: 'PUT /orders/:id/status (admin)',
        cancel: 'POST /orders/:id/cancel',
      },
    },
    documentation: {
      scalar: '/api-docs',
      readme: 'See README.md for more details',
    },
  };
});

// Rota de teste para produtos
app.get('/test/products', async () => {
  const prisma = (await import('./utils/prisma')).default;
  const count = await prisma.product.count();
  const products = await prisma.product.findMany({
    take: 5,
    include: { category: true },
  });
  return {
    total: count,
    showing: products.length,
    products: products.map(p => ({
      id: p.id,
      name: p.name,
      price: p.price,
      category: p.category.name,
    })),
  };
});

// Rota de health check
app.get('/health', async () => {
  return { status: 'ok', timestamp: new Date().toISOString() };
});

// Tratamento de erros global
app.setErrorHandler(errorHandler);

// Hook para servir arquivos estáticos (uploads)
app.get('/uploads/*', async (request, reply) => {
  const { readFile } = await import('fs/promises');
  const { join } = await import('path');
  const filePath = join(process.cwd(), request.url);
  
  try {
    const file = await readFile(filePath);
    const ext = filePath.split('.').pop()?.toLowerCase();
    const contentType = ext === 'jpg' || ext === 'jpeg' 
      ? 'image/jpeg' 
      : ext === 'png' 
      ? 'image/png' 
      : ext === 'gif'
      ? 'image/gif'
      : 'application/octet-stream';
    
    reply.type(contentType).send(file);
  } catch (error) {
    reply.status(404).send({ error: 'Arquivo não encontrado' });
  }
});

app.listen({ port: PORT }, function (err, address) {
  if (err) {
    app.log.error(err)
    process.exit(1)
  }
  // Server is now listening on ${address}
})