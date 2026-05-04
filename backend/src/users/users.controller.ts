import {
  Controller,
  Post,
  Get,
  Body,
  Param,
  Patch,
  Req,
  UseGuards,
  Delete,
} from '@nestjs/common';
import { UsersService } from './users.service';
import { AuthGuard } from '@nestjs/passport';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @UseGuards(AuthGuard('jwt'))
  @Post('create')
  async criar(@Body() data: any) {
    return this.usersService.criar(data);
  }

  @UseGuards(AuthGuard('jwt'))
  @Patch(':id')
  async atualizar(@Param('id') id: number, @Body() data: any, @Req() req) {
    return this.usersService.atualizar(id, data, req.user);
  }

  @UseGuards(AuthGuard('jwt'))
  @Delete(':id')
  async deletar(@Param('id') id: number) {
    return this.usersService.deletar(id);
  }

  @UseGuards(AuthGuard('jwt'))
  @Get()
  async listar() {
    return this.usersService.listarTodos();
  }
}
