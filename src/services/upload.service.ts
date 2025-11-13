import { FastifyRequest } from 'fastify';
import { mkdirSync, existsSync } from 'fs';
import { join } from 'path';
import { randomUUID } from 'crypto';

const UPLOAD_DIR = process.env.UPLOAD_DIR || './uploads';
const PRODUCTS_UPLOAD_DIR = join(UPLOAD_DIR, 'products');

// Garantir que o diretório existe
if (!existsSync(PRODUCTS_UPLOAD_DIR)) {
  mkdirSync(PRODUCTS_UPLOAD_DIR, { recursive: true });
}

export const saveProductImages = async (
  request: FastifyRequest
): Promise<string[]> => {
  const imagePaths: string[] = [];
  
  try {
    const data = await request.saveRequestFiles();
    
    for (const file of data) {
      // Validar tipo de arquivo
      if (!file.mimetype?.startsWith('image/')) {
        // Limpar arquivo temporário
        const { unlink } = await import('fs/promises');
        await unlink(file.filepath).catch(() => {});
        throw new Error(`Arquivo ${file.filename} não é uma imagem`);
      }

      // Validar tamanho (max 5MB)
      const maxSize = 5 * 1024 * 1024; // 5MB
      const stats = await import('fs/promises').then(fs => fs.stat(file.filepath));
      if (stats.size > maxSize) {
        // Limpar arquivo temporário
        const { unlink } = await import('fs/promises');
        await unlink(file.filepath).catch(() => {});
        throw new Error(`Arquivo ${file.filename} excede o tamanho máximo de 5MB`);
      }

      // Gerar nome único
      const fileExtension = file.filename?.split('.').pop() || 'jpg';
      const fileName = `${randomUUID()}.${fileExtension}`;
      const filePath = join(PRODUCTS_UPLOAD_DIR, fileName);

      // Mover arquivo do temp para o diretório final
      const { rename } = await import('fs/promises');
      await rename(file.filepath, filePath);

      // Retornar caminho relativo para salvar no banco
      imagePaths.push(`/uploads/products/${fileName}`);
    }
  } catch (error: any) {
    // Se não houver arquivos, retorna array vazio
    if (error.code === 'FST_REQ_FILE_NOT_FOUND' || error.message?.includes('multipart')) {
      return [];
    }
    throw error;
  }

  return imagePaths;
};

export const deleteProductImage = async (imagePath: string): Promise<void> => {
  const { unlink } = await import('fs/promises');
  const fullPath = join(process.cwd(), imagePath);
  
  try {
    await unlink(fullPath);
  } catch (error: any) {
    // Ignorar erro se arquivo não existir
    if (error.code !== 'ENOENT') {
      throw error;
    }
  }
};

export const deleteProductImages = async (imagePaths: string[]): Promise<void> => {
  await Promise.all(imagePaths.map(path => deleteProductImage(path)));
};

