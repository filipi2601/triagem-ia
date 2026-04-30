import { Controller, Post, Get, Body } from '@nestjs/common';
import { UsersService } from './users.service';

@Controller('users')
export class UsersController {
  constructor(private readonly usersService: UsersService) {}

  @Post('create')
  async criar(@Body() data: any) {
    return this.usersService.criar(data);
  }

  @Get()
  async listar() {
    return this.usersService.listarTodos();
  }
}
