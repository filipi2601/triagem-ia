import 'dotenv/config';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '@prisma/client';
import * as bcrypt from 'bcrypt';

const adapter = new PrismaMariaDb({
  host: process.env.DATABASE_HOST,
  port: Number(process.env.DATABASE_PORT),
  user: process.env.DATABASE_USER,
  password: process.env.DATABASE_PASSWORD,
  database: process.env.DATABASE_NAME,
  connectionLimit: 5,
});

const prisma = new PrismaClient({ adapter });

async function main() {
  const email = 'admin@triagem.com.br';

  const usuarioExiste = await prisma.usuario.findUnique({
    where: { email },
  });

  if (usuarioExiste) {
    console.log('Usuário já existe');
    return;
  }

  const salt = await bcrypt.genSalt();
  const senhaHash = await bcrypt.hash('admin123', salt);

  await prisma.usuario.create({
    data: {
      nome: 'Admin',
      email,
      senha: senhaHash,
      role: 'ADMIN',
    },
  });

  console.log('Usuário admin criado com sucesso');
}

main()
  .catch((e) => {
    console.error(e);
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
