import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as fs from 'fs';

@Injectable()
export class CandidatoService {
  constructor(private prisma: PrismaService) {}

  async listarCandidatos() {
    const candidatos = await this.prisma.candidato.findMany({
      include: {
        curriculo: {
          include: {
            analise: true,
          },
        },
      },
    });

    return candidatos.map((u) => {
      const analise = u.curriculo?.analise;

      return {
        id: u.id,
        nome: u.nome,
        email: u.email,
        telefone: u.telefone,
        cargo_pretendido: u.cargo_pretendido,

        pontuacao: analise?.pontuacao ?? null,
        resumo: analise?.resumo ?? '',
        pontos_fortes: analise?.pontos_fortes ?? '',
        pontos_fracos: analise?.pontos_fracos ?? '',
        educacao: analise?.educacao ?? '',

        status: u.curriculo?.status ?? 'Pendente',
        curriculoUrl: u.curriculo?.caminho_arquivo,
        created_curriculo: u.curriculo?.created_at ?? null,
      };
    });
  }

  async atualizarStatus(id: number, status: 'Aprovado' | 'Rejeitado') {
    const candidato = await this.prisma.candidato.findUnique({
      where: { id },
      include: { curriculo: true },
    });

    if (!candidato?.curriculo) {
      throw new Error('Currículo não encontrado');
    }

    return this.prisma.curriculo.update({
      where: { id: candidato.curriculo.id },
      data: { status },
    });
  }

  async deletar(id: number) {
    const candidato = await this.prisma.candidato.findUnique({
      where: { id },
      include: {
        curriculo: {
          include: {
            analise: true,
          },
        },
      },
    });

    if (!candidato) {
      throw new Error('Candidato não encontrado');
    }

    const caminho = candidato.curriculo?.caminho_arquivo;

    if (caminho && fs.existsSync(caminho)) {
      fs.unlinkSync(caminho);
    }

    if (candidato.curriculo?.analise) {
      await this.prisma.analise.delete({
        where: { curriculo_id: candidato.curriculo.id },
      });
    }

    if (candidato.curriculo) {
      await this.prisma.curriculo.delete({
        where: { id: candidato.curriculo.id },
      });
    }

    await this.prisma.candidato.delete({
      where: { id },
    });

    return { message: 'Candidato deletado com sucesso' };
  }
}
