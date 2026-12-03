import {
  Controller,
  Get,
  Param,
  Delete,
  Patch,
  Body,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CandidatoService } from './candidato.service';

@Controller('candidatos')
@UseGuards(AuthGuard('jwt'))
export class CandidatoController {
  constructor(private readonly candidatoService: CandidatoService) {}

  @Get()
  async listar() {
    return this.candidatoService.listarCandidatos();
  }

  @Patch(':id/status')
  atualizarStatus(
    @Param('id') id: string,
    @Body('status') status: 'Aprovado' | 'Rejeitado',
  ) {
    return this.candidatoService.atualizarStatus(Number(id), status);
  }

  @Delete(':id')
  async deletar(@Param('id') id: string) {
    return this.candidatoService.deletar(Number(id));
  }
}
