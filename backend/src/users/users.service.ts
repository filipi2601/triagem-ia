import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private prisma: PrismaService) {}

  async criar(data: any) {
    const salt = await bcrypt.genSalt();
    const senhaHash = await bcrypt.hash(data.password, salt);

    return this.prisma.usuario.create({
      data: {
        nome: data.name,
        email: data.email,
        senha: senhaHash,
        role: data.role,
      },
    });
  }

  async buscarPorEmail(email: string) {
    return this.prisma.usuario.findUnique({
      where: { email },
    });
  }

  async listarTodos() {
    return this.prisma.usuario.findMany();
  }
}
