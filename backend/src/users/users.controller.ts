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
import { Roles } from '../auth/roles.decorator';
import { RolesGuard } from '../auth/roles.guard';

@Controller('users')
@UseGuards(AuthGuard('jwt'), RolesGuard)
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Roles('ADMIN')
  @Post('create')
  async criar(@Body() data: any) {
    return this.usersService.criar(data);
  }

  @Patch(':id')
  async atualizar(@Param('id') id: number, @Body() data: any, @Req() req) {
    return this.usersService.atualizar(id, data, req.user);
  }

  @Roles('ADMIN')
  @Delete(':id')
  async deletar(@Param('id') id: number) {
    return this.usersService.deletar(id);
  }

  @Get()
  async listar() {
    return this.usersService.listarTodos();
  }
}
