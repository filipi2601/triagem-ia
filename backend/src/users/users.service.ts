import {
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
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

  async atualizar(id: number, data: any, usuarioLogado: any) {
    const idNum = Number(id);
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: idNum },
    });

    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado');
    }
    if (usuarioLogado.role !== 'ADMIN') {
      throw new ForbiddenException('Sem permissão');
    }

    let senhaHash;
    if (data.password && data.password.trim() !== '') {
      const salt = await bcrypt.genSalt();
      senhaHash = await bcrypt.hash(data.password, salt);
    }

    let role = data.role;
    if (data.role && usuarioLogado.role !== 'ADMIN') {
      role = undefined;
    }

    return this.prisma.usuario.update({
      where: { id: idNum },
      data: {
        nome: data.name,
        email: data.email,
        ...(senhaHash && { senha: senhaHash }),
        ...(role && { role }),
      },
    });
  }

  async deletar(id: number) {
    const idNum = Number(id);
    const usuario = await this.prisma.usuario.findUnique({
      where: { id: idNum },
    });
    if (!usuario) {
      throw new NotFoundException('Usuário não encontrado');
    }
    return this.prisma.usuario.delete({
      where: { id: idNum },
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
