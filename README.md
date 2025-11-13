# E-commerce Syntax Wear Backend

Backend RESTful para gerenciar todas as operações do e-commerce Syntax Wear, incluindo gestão de produtos, vendas, usuários e demais funcionalidades necessárias para operação completa da plataforma.

## 🚀 Tecnologias

- **Node.js** + **Fastify** - Framework web rápido e eficiente
- **TypeScript** - Tipagem estática
- **Prisma** - ORM moderno para banco de dados
- **Supabase (PostgreSQL)** - Banco de dados
- **JWT** - Autenticação
- **Bcrypt** - Hash de senhas
- **Zod** - Validação de dados
- **Vitest** - Framework de testes

## 📋 Pré-requisitos

- Node.js 18+ instalado
- PostgreSQL (via Supabase ou local)
- npm ou yarn

## 🔧 Instalação

1. Clone o repositório:
```bash
git clone <repository-url>
cd ecommerce-syntax-wear-backend
```

2. Instale as dependências:
```bash
npm install
```

3. Configure as variáveis de ambiente:
```bash
cp .env.example .env
```

Edite o arquivo `.env` com suas configurações:
```env
DATABASE_URL="postgresql://user:password@localhost:5432/ecommerce_syntax_wear?schema=public"
JWT_SECRET="your-super-secret-jwt-key-change-in-production"
PORT=3000
NODE_ENV=development
UPLOAD_DIR="./uploads"
```

4. Configure o banco de dados:
```bash
# Gerar Prisma Client
npm run prisma:generate

# Executar migrations
npm run prisma:migrate
```

## 🏃 Executando o Projeto

### Desenvolvimento
```bash
npm run dev
```

### Produção
```bash
npm run build
npm start
```

O servidor estará rodando em `http://localhost:3000`

## 📚 Estrutura de Endpoints

### Autenticação

#### POST /auth/register
Registrar novo usuário

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe",
  "cpf": "12345678900",
  "dateBirth": "1990-01-01",
  "cellphone": "11999999999"
}
```

#### POST /auth/login
Fazer login

**Body:**
```json
{
  "email": "user@example.com",
  "password": "password123"
}
```

**Response:**
```json
{
  "user": {
    "id": "...",
    "email": "user@example.com",
    "firstName": "John",
    "lastName": "Doe",
    "role": "USER"
  },
  "token": "jwt-token-here"
}
```

### Usuários (Requer autenticação)

- `GET /users` - Listar usuários (admin) ou próprio perfil
- `GET /users/:id` - Buscar usuário por ID
- `PUT /users/:id` - Atualizar usuário
- `DELETE /users/:id` - Deletar usuário

### Categorias

#### Públicas (GET)
- `GET /categories` - Listar todas as categorias
- `GET /categories/:id` - Buscar categoria por ID
- `GET /categories/:id/products` - Listar produtos da categoria

#### Protegidas (Admin)
- `POST /categories` - Criar categoria
- `PUT /categories/:id` - Atualizar categoria
- `DELETE /categories/:id` - Deletar categoria

**Body (POST/PUT):**
```json
{
  "name": "Roupas",
  "slug": "roupas",
  "parentId": null,
  "image": "url-da-imagem"
}
```

### Produtos

#### Públicas (GET)
- `GET /products` - Listar produtos com filtros
  - Query params: `page`, `limit`, `category`, `color`, `minPrice`, `maxPrice`, `status`, `search`, `sortBy`, `sortOrder`
- `GET /products/:id` - Buscar produto por ID

#### Protegidas (Admin)
- `POST /products` - Criar produto (multipart/form-data)
- `PUT /products/:id` - Atualizar produto
- `DELETE /products/:id` - Deletar produto (soft delete)

**Exemplo POST /products (multipart/form-data):**
```
name: "Camiseta"
description: "Camiseta básica"
price: 49.99
color: "Azul"
categoryId: "uuid-da-categoria"
stock: 100
sku: "CAM-001"
tags: ["camiseta", "basica"]
images: [arquivo1.jpg, arquivo2.jpg]
```

### Pedidos (Requer autenticação)

- `GET /orders` - Listar pedidos (cliente vê só os seus, admin vê todos)
  - Query params: `page`, `limit`, `status`, `startDate`, `endDate`
- `GET /orders/:id` - Buscar pedido por ID
- `POST /orders` - Criar pedido
- `PUT /orders/:id/status` - Atualizar status (admin)
- `POST /orders/:id/cancel` - Cancelar pedido

**Body (POST /orders):**
```json
{
  "items": [
    {
      "productId": "uuid-do-produto",
      "quantity": 2
    }
  ],
  "shippingAddress": {
    "street": "Rua Exemplo",
    "number": "123",
    "complement": "Apto 45",
    "neighborhood": "Centro",
    "city": "São Paulo",
    "state": "SP",
    "zipCode": "01234567"
  },
  "paymentMethod": "credit_card",
  "shipping": 10.00,
  "discount": 0
}
```

**Status do pedido:**
- `PENDING` - Pendente
- `CONFIRMED` - Confirmado
- `PREPARING` - Em preparação
- `SHIPPED` - Enviado
- `DELIVERED` - Entregue
- `CANCELLED` - Cancelado

## 🔐 Autenticação

A maioria dos endpoints requer autenticação via JWT. Inclua o token no header:

```
Authorization: Bearer <token>
```

## 🧪 Testes

Executar testes:
```bash
npm test
```

Executar testes com coverage:
```bash
npm run test:coverage
```

## 📁 Estrutura do Projeto

```
ecommerce-syntax-wear-backend/
├── src/
│   ├── routes/          # Definição de rotas
│   ├── controllers/     # Handlers HTTP
│   ├── services/        # Lógica de negócio
│   ├── middlewares/     # Middlewares (auth, error, validation)
│   ├── utils/           # Utilitários (JWT, bcrypt, validators)
│   ├── types/           # Tipos TypeScript
│   ├── app.ts           # Configuração do Fastify
│   └── server.ts        # Inicialização do servidor
├── prisma/
│   ├── schema.prisma    # Schema do banco de dados
│   └── migrations/      # Migrations do Prisma
├── uploads/             # Arquivos de upload (imagens)
├── tests/               # Testes
└── README.md
```

## 🗄️ Banco de Dados

### Modelos Principais

- **User** - Usuários do sistema (USER/ADMIN)
- **Product** - Produtos do e-commerce
- **Category** - Categorias (com hierarquia)
- **Order** - Pedidos
- **OrderItem** - Itens do pedido

### Prisma Studio

Visualizar e editar dados do banco:
```bash
npm run prisma:studio
```

## 📝 Variáveis de Ambiente

| Variável | Descrição | Padrão |
|----------|-----------|--------|
| `DATABASE_URL` | URL de conexão do PostgreSQL | - |
| `JWT_SECRET` | Chave secreta para JWT | - |
| `PORT` | Porta do servidor | 3000 |
| `NODE_ENV` | Ambiente (development/production) | development |
| `UPLOAD_DIR` | Diretório de uploads | ./uploads |

## 🚧 Funcionalidades Implementadas (MVP)

- ✅ Autenticação (registro/login) com JWT
- ✅ CRUD de usuários
- ✅ CRUD de categorias (com hierarquia)
- ✅ CRUD de produtos (com upload de imagens, filtros, busca, paginação)
- ✅ CRUD de pedidos (com validação de estoque, cálculo de totais)
- ✅ Upload de imagens (armazenamento local)
- ✅ Validação de dados com Zod
- ✅ Tratamento de erros
- ✅ Testes básicos

## 🔄 Próximos Passos (Fase 2)

- Dashboard admin
- Relatórios de vendas
- Busca otimizada
- Cache e performance
- Integração com gateway de pagamento

## 📄 Licença

ISC

