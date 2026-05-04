import { Module } from '@nestjs/common';
import { join } from 'path';
import { ServeStaticModule } from '@nestjs/serve-static';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { CurriculoService } from './curriculo/curriculo.service';
import { CurriculoController } from './curriculo/curriculo.controller';
import { CandidatoService } from './candidato/candidato.service';
import { CandidatoController } from './candidato/candidato.controller';
import { UsersService } from './users/users.service';
import { UsersController } from './users/users.controller';
import { AuthService } from './auth/auth.service';
import { AuthController } from './auth/auth.controller';
import { UsersModule } from './users/users.module';
import { JwtModule } from '@nestjs/jwt';
import { JwtStrategy } from './auth/jwt.strategy';

@Module({
  imports: [
    PrismaModule,
    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),
    UsersModule,
    JwtModule.register({
      secret: process.env.JWT_SECRET || '',
      signOptions: { expiresIn: '1d' },
    }),
  ],
  controllers: [
    AppController,
    CurriculoController,
    CandidatoController,
    UsersController,
    AuthController,
  ],
  providers: [
    AppService,
    PrismaService,
    CurriculoService,
    CandidatoService,
    UsersService,
    AuthService,
    JwtStrategy,
  ],
})
export class AppModule {}
