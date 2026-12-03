import {
  Controller,
  Post,
  UploadedFile,
  UseGuards,
  UseInterceptors,
  Body,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { FileInterceptor } from '@nestjs/platform-express';
import { CurriculoService } from './curriculo.service';
import type { Express } from 'express';
import { diskStorage } from 'multer';
import { extname } from 'path';

@Controller('curriculo')
@UseGuards(AuthGuard('jwt'))
export class CurriculoController {
  constructor(private service: CurriculoService) {}

  @Post('upload')
  @UseInterceptors(
    FileInterceptor('file', {
      storage: diskStorage({
        destination: './uploads',
        filename: (req, file, cb) => {
          const uniqueSuffix =
            Date.now() + '-' + Math.round(Math.random() * 1e9);
          cb(null, `${uniqueSuffix}${extname(file.originalname)}`);
        },
      }),
    }),
  )
  upload(
    @UploadedFile() file: Express.Multer.File,
    @Body()
    body: {
      nome: string;
      email: string;
      telefone: string;
      cargo_pretendido: string;
    },
  ) {
    return this.service.processar(file, body);
  }
}
