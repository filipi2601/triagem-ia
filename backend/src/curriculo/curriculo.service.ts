import {
  Injectable,
  ConflictException,
  InternalServerErrorException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import * as mammoth from 'mammoth';
import * as path from 'path';
import * as fs from 'fs';
import Groq from 'groq-sdk';

interface AnaliseInterface {
  pontuacao: number;
  resumo: string;
  pontos_fortes: string;
  pontos_fracos: string;
  educacao: string;
}

@Injectable()
export class CurriculoService {
  private groq: Groq;

  constructor(private prisma: PrismaService) {
    this.groq = new Groq({
      apiKey: process.env.GROQ_API_KEY,
    });
  }

  async processar(
    file: Express.Multer.File,
    body: {
      nome: string;
      email: string;
      telefone: string;
      cargo_pretendido: string;
    },
  ) {
    const { nome, email, telefone, cargo_pretendido } = body;

    try {
      const textoExtraido = await this.extrairTexto(file.path);

      const checkEmail = await this.prisma.candidato.findUnique({
        where: { email },
      });

      if (checkEmail) {
        throw new ConflictException(
          'O email já foi utilizado para outro currículo.',
        );
      }

      const candidato = await this.prisma.candidato.upsert({
        where: { email },
        update: { nome, telefone, cargo_pretendido },
        create: { nome, email, telefone, cargo_pretendido },
      });

      const curriculo = await this.prisma.curriculo.create({
        data: {
          caminho_arquivo: file.path,
          candidato_id: candidato.id,
        },
      });

      const analiseIA = await this.analisarIA(textoExtraido, cargo_pretendido);

      const analise = await this.prisma.analise.create({
        data: {
          pontuacao: analiseIA.pontuacao,
          resumo: analiseIA.resumo,
          pontos_fortes: analiseIA.pontos_fortes,
          pontos_fracos: analiseIA.pontos_fracos,
          educacao: analiseIA.educacao,
          curriculo_id: curriculo.id,
        },
      });

      return {
        candidato,
        curriculo,
        analise,
      };
    } catch (e) {
      console.error('Erro ao processar currículo:', e);
      if (e instanceof ConflictException) {
        throw e;
      }

      throw new InternalServerErrorException('Erro ao processar currículo');
    }
  }

  private async analisarIA(
    texto: string,
    cargo: string,
  ): Promise<AnaliseInterface> {
    const prompt = `
      Você é um especialista em RH. Analise o currículo abaixo para a vaga de "${cargo}".
      Retorne APENAS um objeto JSON com os seguintes campos:
      - pontuacao: (número de 0 a 100 baseado na compatibilidade)
      - resumo: (uma breve descrição do perfil)
      - pontos_fortes: (string com os principais pontos positivos)
      - pontos_fracos: (string com o que falta para a vaga)
      - educacao: (Identifique a formação acadêmica mais relevante. Use o formato: "Curso - Instituição". Se não houver curso superior, indique o nível de escolaridade encontrado. Caso não haja, deixe como null).

      Currículo:
      ${texto.substring(0, 5000)} 
    `;

    const completion = await this.groq.chat.completions.create({
      messages: [{ role: 'user', content: prompt }],
      model: 'openai/gpt-oss-120b',
      response_format: { type: 'json_object' },
    });

    const content = completion.choices[0]?.message?.content;

    if (!content) {
      throw new Error('A IA retornou um conteúdo vazio.');
    }

    const resultado = JSON.parse(content) as AnaliseInterface;
    return resultado;
  }

  private async extrairTexto(filePath: string): Promise<string> {
    const extensao = path.extname(filePath).toLowerCase();

    if (extensao === '.pdf') {
      return this.extrairTextoPdf(filePath);
    } else if (extensao === '.docx') {
      return this.extrairTextoDocx(filePath);
    } else {
      throw new Error('Formato de arquivo não suportado. Use PDF ou DOCX.');
    }
  }

  private async extrairTextoDocx(filePath: string): Promise<string> {
    try {
      const result = await mammoth.extractRawText({ path: filePath });
      return this.limparTexto(result.value);
    } catch (error) {
      console.error('Erro Mammoth:', error);
      throw new Error('Falha ao extrair texto do DOCX');
    }
  }

  private async extrairTextoPdf(filePath: string): Promise<string> {
    const buffer = fs.readFileSync(filePath);
    const uint8Array = new Uint8Array(buffer);

    const pdfjsLib = await import('pdfjs-dist/legacy/build/pdf.mjs');
    const pdf = await pdfjsLib.getDocument({ data: uint8Array }).promise;

    let texto = '';
    for (let i = 1; i <= pdf.numPages; i++) {
      const page = await pdf.getPage(i);
      const content = await page.getTextContent();
      const strings = content.items.map((item: any) => item.str);
      texto += strings.join(' ') + '\n\n';
    }

    return this.limparTexto(texto);
  }

  private limparTexto(texto: string): string {
    return texto
      .replace(/\n{3,}/g, '\n\n')
      .replace(/\s+/g, ' ')
      .trim();
  }
}
