import { PrismaClient } from '@prisma/client';
import bcrypt from 'bcrypt';

const SALT_ROUNDS = 10;
const hashPassword = async (password: string): Promise<string> => {
  return bcrypt.hash(password, SALT_ROUNDS);
};

const prisma = new PrismaClient();

async function main() {
  console.log('🌱 Iniciando seed...');

  // Limpar dados existentes (opcional - descomente se quiser limpar antes de popular)
  // console.log('🗑️  Limpando dados existentes...');
  // await prisma.orderItem.deleteMany();
  // await prisma.order.deleteMany();
  // await prisma.product.deleteMany();
  // await prisma.category.deleteMany();
  // await prisma.user.deleteMany();

  // Criar usuário admin
  console.log('👤 Criando usuário admin...');
  const adminPassword = await hashPassword('admin123');
  const admin = await prisma.user.upsert({
    where: { email: 'admin@syntaxwear.com' },
    update: {},
    create: {
      email: 'admin@syntaxwear.com',
      password: adminPassword,
      firstName: 'Admin',
      lastName: 'Syntax Wear',
      role: 'ADMIN',
    },
  });
  console.log('✅ Usuário admin criado:', admin.email);

  // Criar usuário comum
  console.log('👤 Criando usuário comum...');
  const userPassword = await hashPassword('user123');
  const user = await prisma.user.upsert({
    where: { email: 'user@syntaxwear.com' },
    update: {},
    create: {
      email: 'user@syntaxwear.com',
      password: userPassword,
      firstName: 'João',
      lastName: 'Silva',
      cpf: '12345678900',
      cellphone: '11999999999',
    },
  });
  console.log('✅ Usuário comum criado:', user.email);

  // Criar categorias principais
  console.log('📁 Criando categorias...');
  
  const categoriaRoupas = await prisma.category.upsert({
    where: { slug: 'roupas' },
    update: {},
    create: {
      name: 'Roupas',
      slug: 'roupas',
    },
  });
  console.log('✅ Categoria criada: Roupas');

  const categoriaAcessorios = await prisma.category.upsert({
    where: { slug: 'acessorios' },
    update: {},
    create: {
      name: 'Acessórios',
      slug: 'acessorios',
    },
  });
  console.log('✅ Categoria criada: Acessórios');

  const categoriaCalcados = await prisma.category.upsert({
    where: { slug: 'calcados' },
    update: {},
    create: {
      name: 'Calçados',
      slug: 'calcados',
    },
  });
  console.log('✅ Categoria criada: Calçados');

  // Criar subcategorias
  const categoriaCamisetas = await prisma.category.upsert({
    where: { slug: 'camisetas' },
    update: {},
    create: {
      name: 'Camisetas',
      slug: 'camisetas',
      parentId: categoriaRoupas.id,
    },
  });
  console.log('✅ Subcategoria criada: Camisetas');

  const categoriaCalcas = await prisma.category.upsert({
    where: { slug: 'calcas' },
    update: {},
    create: {
      name: 'Calças',
      slug: 'calcas',
      parentId: categoriaRoupas.id,
    },
  });
  console.log('✅ Subcategoria criada: Calças');

  // Criar produtos
  console.log('🛍️  Criando produtos...');

  const produtos = [
    // Camisetas
    {
      name: 'Camiseta Básica Preta',
      description: 'Camiseta básica de algodão, confortável e versátil. Perfeita para o dia a dia.',
      price: 49.90,
      images: ['/uploads/products/camiseta-preta-1.jpg'],
      color: 'Preta',
      categoryId: categoriaCamisetas.id,
      stock: 50,
      sku: 'CAM-001-PRETA',
      tags: ['básica', 'algodão', 'preta'],
    },
    {
      name: 'Camiseta Básica Branca',
      description: 'Camiseta básica de algodão, confortável e versátil. Perfeita para o dia a dia.',
      price: 49.90,
      images: ['/uploads/products/camiseta-branca-1.jpg'],
      color: 'Branca',
      categoryId: categoriaCamisetas.id,
      stock: 45,
      sku: 'CAM-002-BRANCA',
      tags: ['básica', 'algodão', 'branca'],
    },
    {
      name: 'Camiseta Estampada',
      description: 'Camiseta com estampa exclusiva Syntax Wear. Design moderno e único.',
      price: 79.90,
      images: ['/uploads/products/camiseta-estampada-1.jpg'],
      color: 'Azul',
      categoryId: categoriaCamisetas.id,
      stock: 30,
      sku: 'CAM-003-AZUL',
      tags: ['estampada', 'exclusiva', 'azul'],
    },
    // Calças
    {
      name: 'Calça Jeans Skinny',
      description: 'Calça jeans skinny, modelagem ajustada. Confortável e estilosa.',
      price: 149.90,
      images: ['/uploads/products/calca-jeans-1.jpg'],
      color: 'Azul',
      categoryId: categoriaCalcas.id,
      stock: 25,
      sku: 'CAL-001-AZUL',
      tags: ['jeans', 'skinny', 'azul'],
    },
    {
      name: 'Calça Cargo',
      description: 'Calça cargo com múltiplos bolsos. Prática e moderna.',
      price: 179.90,
      images: ['/uploads/products/calca-cargo-1.jpg'],
      color: 'Verde',
      categoryId: categoriaCalcas.id,
      stock: 20,
      sku: 'CAL-002-VERDE',
      tags: ['cargo', 'bolsos', 'verde'],
    },
    // Acessórios
    {
      name: 'Boné Syntax Wear',
      description: 'Boné ajustável com logo Syntax Wear. Proteção e estilo.',
      price: 89.90,
      images: ['/uploads/products/bone-1.jpg'],
      color: 'Preto',
      categoryId: categoriaAcessorios.id,
      stock: 40,
      sku: 'ACC-001-PRETO',
      tags: ['boné', 'ajustável', 'preto'],
    },
    {
      name: 'Mochila Syntax Wear',
      description: 'Mochila resistente e espaçosa. Ideal para o dia a dia.',
      price: 199.90,
      images: ['/uploads/products/mochila-1.jpg'],
      color: 'Preto',
      categoryId: categoriaAcessorios.id,
      stock: 15,
      sku: 'ACC-002-PRETO',
      tags: ['mochila', 'resistent', 'preto'],
    },
    // Calçados
    {
      name: 'Tênis Casual',
      description: 'Tênis casual confortável. Perfeito para caminhadas e uso diário.',
      price: 249.90,
      images: ['/uploads/products/tenis-casual-1.jpg'],
      color: 'Branco',
      categoryId: categoriaCalcados.id,
      stock: 35,
      sku: 'CAL-001-BRANCO',
      tags: ['tênis', 'casual', 'branco'],
    },
    {
      name: 'Sneaker Premium',
      description: 'Sneaker premium com design exclusivo. Conforto e estilo.',
      price: 399.90,
      images: ['/uploads/products/sneaker-premium-1.jpg'],
      color: 'Preto',
      categoryId: categoriaCalcados.id,
      stock: 18,
      sku: 'CAL-002-PRETO',
      tags: ['sneaker', 'premium', 'preto'],
    },
  ];

  for (const produto of produtos) {
    await prisma.product.upsert({
      where: { sku: produto.sku },
      update: {},
      create: produto,
    });
    console.log(`✅ Produto criado: ${produto.name} (${produto.sku})`);
  }

  console.log('🎉 Seed concluído com sucesso!');
  console.log('\n📊 Resumo:');
  console.log(`   - ${await prisma.user.count()} usuários`);
  console.log(`   - ${await prisma.category.count()} categorias`);
  console.log(`   - ${await prisma.product.count()} produtos`);
  console.log('\n🔑 Credenciais:');
  console.log('   Admin: admin@syntaxwear.com / admin123');
  console.log('   User:  user@syntaxwear.com / user123');
}

main()
  .catch((e) => {
    console.error('❌ Erro ao executar seed:', e);
    process.exit(1);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });

