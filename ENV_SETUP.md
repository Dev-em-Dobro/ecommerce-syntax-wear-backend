# Configuração do Arquivo .env

Este documento explica todas as variáveis de ambiente necessárias para o projeto.

## 📋 Variáveis Obrigatórias

### `DATABASE_URL`
**Descrição:** URL de conexão com o banco de dados PostgreSQL (usado pelo Prisma)

**Formato:**
```
postgresql://[usuário]:[senha]@[host]:[porta]/[nome_do_banco]?schema=public
```

**Exemplos:**

**Supabase:**
```env
DATABASE_URL="postgresql://postgres.xxxxxxxxxxxxx:senha@aws-0-sa-east-1.pooler.supabase.com:6543/postgres?pgbouncer=true&connection_limit=1"
```

**PostgreSQL Local:**
```env
DATABASE_URL="postgresql://postgres:senha123@localhost:5432/ecommerce_syntax_wear?schema=public"
```

**PostgreSQL com Docker:**
```env
DATABASE_URL="postgresql://postgres:senha123@localhost:5432/ecommerce_syntax_wear?schema=public"
```

### `JWT_SECRET`
**Descrição:** Chave secreta usada para assinar e verificar tokens JWT. **IMPORTANTE:** Use uma string longa e aleatória em produção.

**Exemplo:**
```env
JWT_SECRET="sua-chave-super-secreta-aqui-mude-em-producao-123456789"
```

**Como gerar uma chave segura:**
```bash
# No terminal (Linux/Mac)
openssl rand -base64 32

# Ou use um gerador online de chaves aleatórias
```

## 📋 Variáveis Opcionais (com valores padrão)

### `PORT`
**Descrição:** Porta onde o servidor irá rodar

**Padrão:** `3000`

**Exemplo:**
```env
PORT=3000
```

### `HOST`
**Descrição:** Host onde o servidor irá escutar

**Padrão:** `0.0.0.0` (aceita conexões de qualquer IP)

**Exemplo:**
```env
HOST=0.0.0.0
```

### `NODE_ENV`
**Descrição:** Ambiente de execução da aplicação

**Valores possíveis:** `development`, `production`, `test`

**Padrão:** `development`

**Exemplo:**
```env
NODE_ENV=development
```

**Impacto:**
- `development`: Mostra stack traces completos em erros
- `production`: Oculta detalhes sensíveis dos erros
- `test`: Usado durante testes

### `UPLOAD_DIR`
**Descrição:** Diretório onde as imagens de produtos serão armazenadas

**Padrão:** `./uploads`

**Exemplo:**
```env
UPLOAD_DIR="./uploads"
```

## 📝 Arquivo .env Completo de Exemplo

```env
# ============================================
# CONFIGURAÇÃO DO BANCO DE DADOS
# ============================================
# URL de conexão PostgreSQL (Supabase ou local)
DATABASE_URL="postgresql://usuario:senha@localhost:5432/ecommerce_syntax_wear?schema=public"

# ============================================
# SEGURANÇA
# ============================================
# Chave secreta para JWT (GERE UMA NOVA EM PRODUÇÃO!)
JWT_SECRET="sua-chave-super-secreta-aqui-mude-em-producao-123456789"

# ============================================
# SERVIDOR
# ============================================
# Porta do servidor
PORT=3000

# Host do servidor
HOST=0.0.0.0

# Ambiente (development, production, test)
NODE_ENV=development

# ============================================
# UPLOADS
# ============================================
# Diretório para armazenar imagens
UPLOAD_DIR="./uploads"
```

## 🔧 Como Configurar

1. **Copie o arquivo de exemplo:**
   ```bash
   cp .env.example .env
   ```

2. **Edite o arquivo `.env`** com suas configurações reais

3. **Para Supabase:**
   - Acesse seu projeto no Supabase
   - Vá em Settings > Database
   - Copie a "Connection string" (URI)
   - Use a string de conexão no formato: `postgresql://postgres.[ref]:[password]@aws-0-[region].pooler.supabase.com:6543/postgres`

4. **Para PostgreSQL local:**
   - Certifique-se de que o PostgreSQL está rodando
   - Crie um banco de dados: `CREATE DATABASE ecommerce_syntax_wear;`
   - Use a string de conexão: `postgresql://usuario:senha@localhost:5432/ecommerce_syntax_wear?schema=public`

## ⚠️ Importante

- **NUNCA** commite o arquivo `.env` no Git (já está no `.gitignore`)
- **SEMPRE** use uma `JWT_SECRET` diferente em produção
- **PROTEJA** suas credenciais de banco de dados
- Em produção, use variáveis de ambiente do sistema ou serviços de gerenciamento de secrets (AWS Secrets Manager, Azure Key Vault, etc.)

## 🚀 Próximos Passos

Após configurar o `.env`:

1. Instale as dependências: `npm install`
2. Gere o Prisma Client: `npm run prisma:generate`
3. Execute as migrations: `npm run prisma:migrate`
4. Inicie o servidor: `npm run dev`

