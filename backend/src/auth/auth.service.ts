import { Injectable, UnauthorizedException } from '@nestjs/common';
import { UsersService } from '../users/users.service';
import { JwtService } from '@nestjs/jwt';
import * as bcrypt from 'bcrypt';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
  ) {}

  async login(email: string, senhaPassada: string) {
    const user = await this.usersService.buscarPorEmail(email);

    if (user && (await bcrypt.compare(senhaPassada, user.senha))) {
      const payload = { sub: user.id, email: user.email, role: user.role };

      return {
        access_token: this.jwtService.sign(payload),
        user: {
          nome: user.nome,
          email: user.email,
          role: user.role,
        },
      };
    }

    throw new UnauthorizedException('E-mail ou senha inválidos');
  }
}
