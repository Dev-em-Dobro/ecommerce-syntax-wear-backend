import prisma from '../utils/prisma';
import { hashPassword, comparePassword } from '../utils/bcrypt.util';
import { RegisterRequest, AuthRequest } from '../types';
import { UserRole } from '@prisma/client';

export const registerUser = async (data: RegisterRequest) => {
  // Verificar se email já existe
  const existingUser = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (existingUser) {
    throw new Error('Email já cadastrado');
  }

  // Verificar se CPF já existe (se fornecido)
  if (data.cpf) {
    const existingCpf = await prisma.user.findUnique({
      where: { cpf: data.cpf },
    });

    if (existingCpf) {
      throw new Error('CPF já cadastrado');
    }
  }

  // Hash da senha
  const hashedPassword = await hashPassword(data.password);

  // Criar usuário
  const user = await prisma.user.create({
    data: {
      email: data.email,
      password: hashedPassword,
      firstName: data.firstName,
      lastName: data.lastName,
      cpf: data.cpf,
      dateBirth: data.dateBirth ? new Date(data.dateBirth) : null,
      cellphone: data.cellphone,
      role: UserRole.USER,
    },
    select: {
      id: true,
      email: true,
      firstName: true,
      lastName: true,
      role: true,
      createdAt: true,
    },
  });

  return user;
};

export const loginUser = async (data: AuthRequest) => {
  // Buscar usuário
  const user = await prisma.user.findUnique({
    where: { email: data.email },
  });

  if (!user) {
    throw new Error('Email ou senha inválidos');
  }

  // Verificar senha
  const isValidPassword = await comparePassword(data.password, user.password);

  if (!isValidPassword) {
    throw new Error('Email ou senha inválidos');
  }

  return {
    id: user.id,
    email: user.email,
    firstName: user.firstName,
    lastName: user.lastName,
    role: user.role,
  };
};

