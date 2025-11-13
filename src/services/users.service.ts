import prisma from '../utils/prisma';
import { UserRole } from '@prisma/client';

export const getAllUsers = async (isAdmin: boolean) => {
  if (!isAdmin) {
    throw new Error('Acesso negado. Apenas administradores.');
  }

  const users = await prisma.user.findMany({
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      cpf: true,
      dateBirth: true,
      cellphone: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
    orderBy: {
      createdAt: 'desc',
    },
  });

  return users;
};

export const getUserById = async (id: string, requesterId: string, requesterRole: UserRole) => {
  // Usuário pode ver seu próprio perfil, admin pode ver qualquer perfil
  if (id !== requesterId && requesterRole !== UserRole.ADMIN) {
    throw new Error('Acesso negado');
  }

  const user = await prisma.user.findUnique({
    where: { id },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      cpf: true,
      dateBirth: true,
      cellphone: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  if (!user) {
    throw new Error('Usuário não encontrado');
  }

  return user;
};

export const updateUser = async (
  id: string,
  data: {
    firstName?: string;
    lastName?: string;
    cpf?: string;
    dateBirth?: string;
    cellphone?: string;
  },
  requesterId: string,
  requesterRole: UserRole
) => {
  // Usuário pode atualizar seu próprio perfil, admin pode atualizar qualquer perfil
  if (id !== requesterId && requesterRole !== UserRole.ADMIN) {
    throw new Error('Acesso negado');
  }

  // Verificar se usuário existe
  const existingUser = await prisma.user.findUnique({
    where: { id },
  });

  if (!existingUser) {
    throw new Error('Usuário não encontrado');
  }

  // Verificar se CPF já existe (se fornecido e diferente do atual)
  if (data.cpf && data.cpf !== existingUser.cpf) {
    const existingCpf = await prisma.user.findUnique({
      where: { cpf: data.cpf },
    });

    if (existingCpf) {
      throw new Error('CPF já cadastrado');
    }
  }

  const updateData: any = {};
  if (data.firstName) updateData.firstName = data.firstName;
  if (data.lastName) updateData.lastName = data.lastName;
  if (data.cpf !== undefined) updateData.cpf = data.cpf || null;
  if (data.dateBirth) updateData.dateBirth = new Date(data.dateBirth);
  if (data.cellphone !== undefined) updateData.cellphone = data.cellphone || null;

  const user = await prisma.user.update({
    where: { id },
    data: updateData,
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      cpf: true,
      dateBirth: true,
      cellphone: true,
      role: true,
      createdAt: true,
      updatedAt: true,
    },
  });

  return user;
};

export const deleteUser = async (id: string, requesterId: string, requesterRole: UserRole) => {
  // Usuário pode deletar sua própria conta, admin pode deletar qualquer conta
  if (id !== requesterId && requesterRole !== UserRole.ADMIN) {
    throw new Error('Acesso negado');
  }

  // Verificar se usuário existe
  const existingUser = await prisma.user.findUnique({
    where: { id },
  });

  if (!existingUser) {
    throw new Error('Usuário não encontrado');
  }

  // Verificar se usuário tem pedidos
  const ordersCount = await prisma.order.count({
    where: { userId: id },
  });

  if (ordersCount > 0) {
    throw new Error('Não é possível deletar usuário com pedidos associados');
  }

  await prisma.user.delete({
    where: { id },
  });

  return { message: 'Usuário deletado com sucesso' };
};

