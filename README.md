# TriagemIA

Sistema de triagem de currículos com IA. O recrutador envia o currículo de um candidato (PDF ou DOCX) junto com a vaga pretendida, o backend extrai o texto e pede a um modelo de linguagem (via [Groq](https://groq.com)) uma avaliação de compatibilidade. O resultado fica salvo e pode ser consultado, filtrado e aprovado ou rejeitado pelo painel.

## Funcionalidades

- **Análise de currículo**: upload de PDF ou DOCX com nome, e-mail, telefone e cargo pretendido. A IA devolve uma pontuação de 0 a 100, um resumo do perfil, pontos fortes, pontos fracos em relação à vaga e a formação acadêmica mais relevante. Reenviar um currículo com um e-mail já cadastrado atualiza os dados do candidato e substitui a análise anterior.
- **Dashboard**: total de candidatos, pendentes, aprovados, score médio e os envios mais recentes.
- **Candidatos**: busca, filtro por status, ordenação (mais recentes, maior/menor score, nome), detalhes da análise, link para o arquivo original, aprovação/rejeição e exclusão (que também apaga o arquivo enviado).
- **Usuários**: login com JWT e cadastro, edição e exclusão de usuários com papéis `USER` e `ADMIN`.

## Stack

| Camada | Tecnologias |
|--------|-------------|
| Frontend | React 19, Vite 8, React Router 7, Tailwind CSS 4, shadcn/ui (Radix), Motion, Sonner |
| Backend | NestJS 11, Prisma 7 (adapter MariaDB), Passport JWT, bcrypt, Multer |
| Leitura de arquivos | `pdfjs-dist` (PDF) e `mammoth` (DOCX) |
| IA | `groq-sdk`, modelo `openai/gpt-oss-120b` |
| Banco de dados | MySQL 8.4 |
| Infra | Docker e Docker Compose |

## Estrutura do repositório

```
triagem-ia/
├── docker-compose.yml        # frontend, backend e MySQL
├── .env.example              # variáveis do container MySQL
├── backend/
│   ├── prisma/
│   │   ├── schema.prisma     # modelos Usuario, Candidato, Curriculo e Analise
│   │   ├── migrations/       # migrations versionadas do banco
│   │   └── seed.ts           # cria o usuário admin
│   ├── src/
│   │   ├── auth/             # login, estratégia JWT e guard de papéis (@Roles)
│   │   ├── candidato/        # listagem, status e exclusão de candidatos
│   │   ├── curriculo/        # upload, extração de texto e análise com IA
│   │   ├── users/            # CRUD de usuários
│   │   └── prisma/           # PrismaService
│   ├── test/                 # testes e2e (inclui as permissões de cada rota)
│   ├── uploads/              # currículos enviados (criada em tempo de execução)
│   └── API_DOCUMENTACAO.md   # payloads e respostas de cada rota
└── frontend/
    ├── .env.example          # VITE_API_URL
    └── src/
        ├── pages/            # Login, Dashboard, AnalyzeResume, Candidates, Users
        ├── components/       # layout, cards, modais e componentes shadcn/ui
        ├── context/          # AuthContext (sessão no localStorage)
        └── lib/api.js        # URL da API e fetch autenticado
```

## Como a análise funciona

1. O frontend envia um `multipart/form-data` autenticado para `POST /curriculo/upload`.
2. O Multer grava o arquivo em `backend/uploads/` com um nome único.
3. O texto é extraído com `pdfjs-dist` (PDF) ou `mammoth` (DOCX). Outros formatos são recusados com `400`.
4. O texto completo vai para o modelo junto com o cargo pretendido, e a resposta vem em JSON. Só textos acima de `IA_LIMITE_CARACTERES` (padrão 30.000, bem mais que um currículo comum) são cortados, e nesse caso o modelo é avisado.
5. Numa única transação, o `Candidato` é criado ou atualizado. Se ele já tinha currículo, o currículo e a análise anteriores são apagados. Em seguida são gravados o novo `Curriculo` (status `Pendente`) e a `Analise`.
6. O arquivo do currículo anterior é removido do disco, e a resposta traz candidato, currículo, análise e `reanalise: true|false`.

Se a extração, a IA ou a gravação falharem, o arquivo recém-enviado é apagado e o banco não muda.

## Pré-requisitos

- [Docker](https://docs.docker.com/get-docker/) com Docker Compose, **ou** Node.js 22 e um MySQL 8 local
- Uma chave de API da Groq, que pode ser criada em [console.groq.com/keys](https://console.groq.com/keys)

## Rodando com Docker

1. Crie os arquivos de ambiente a partir dos exemplos:

   ```bash
   cp .env.example .env
   cp backend/.env.example backend/.env
   ```

2. Em `backend/.env`, preencha `GROQ_API_KEY` e `JWT_SECRET` (qualquer string longa e aleatória).

3. Suba os containers:

   ```bash
   docker compose up --build
   ```

4. Com o MySQL já pronto para conexões, aplique as migrations e crie o usuário administrador:

   ```bash
   docker compose exec backend npx prisma migrate deploy
   docker compose exec backend npx prisma db seed
   ```

5. Acesse:
   - Frontend: http://localhost:5173
   - API: http://localhost:3000

As pastas `backend/` e `frontend/` são montadas como volumes, então os arquivos enviados ficam em `backend/uploads/` na sua máquina e os dados do MySQL ficam no volume `mysql_data`.

> **Banco criado antes das migrations.** Se as tabelas foram criadas com `prisma db push`, o `migrate deploy` vai recusar o banco por não estar vazio. Marque a migration inicial como já aplicada (só uma vez) e siga normalmente:
>
> ```bash
> docker compose exec backend npx prisma migrate resolve --applied 20261203000000_init
> ```

## Rodando sem Docker

Você ainda precisa de um MySQL. Uma opção é subir só o banco pelo Compose com `docker compose up db`.

**Backend**

```bash
cd backend
npm install
cp .env.example .env
```

No `.env`, troque o host `db` por `localhost` em `DATABASE_URL` e em `DATABASE_HOST`, e preencha `GROQ_API_KEY` e `JWT_SECRET`. Depois:

```bash
npx prisma generate
npx prisma migrate deploy
npx prisma db seed
npm run start:dev
```

**Frontend**

```bash
cd frontend
npm install
npm run dev
```

Se a API não estiver em `http://localhost:3000`, copie `frontend/.env.example` para `frontend/.env` e ajuste `VITE_API_URL`.

## Alterando o banco

Depois de editar `backend/prisma/schema.prisma`, gere uma migration nova com o banco de desenvolvimento rodando:

```bash
cd backend
npx prisma migrate dev --name descricao_da_mudanca
```

Faça commit da pasta criada em `prisma/migrations/`. Nos outros ambientes, `npx prisma migrate deploy` aplica o que estiver pendente.

## Variáveis de ambiente

**`.env` (raiz)**: lido pelo Docker Compose para configurar o container MySQL.

| Variável | Descrição |
|----------|-----------|
| `MYSQL_ROOT_PASSWORD` | Senha do usuário `root` do MySQL |
| `MYSQL_DATABASE` | Banco criado na inicialização do container |

**`backend/.env`**

| Variável | Descrição |
|----------|-----------|
| `DATABASE_URL` | String de conexão usada pelo Prisma CLI (`migrate`) |
| `DATABASE_HOST`, `DATABASE_PORT`, `DATABASE_USER`, `DATABASE_PASSWORD`, `DATABASE_NAME` | Conexão usada pela aplicação e pelo seed. Devem apontar para o mesmo banco que `DATABASE_URL` |
| `GROQ_API_KEY` | Chave da API da Groq. Sem ela o upload falha |
| `IA_LIMITE_CARACTERES` | Máximo de caracteres do currículo enviados à IA (opcional, padrão `30000`). Reduza se o seu plano da Groq tiver limite de tokens por minuto baixo |
| `JWT_SECRET` | Segredo para assinar os tokens. Obrigatório para o login funcionar |
| `PORT` | Porta da API (opcional, padrão `3000`) |

**`frontend/.env`** (opcional)

| Variável | Descrição |
|----------|-----------|
| `VITE_API_URL` | Endereço da API usado pelo navegador (padrão `http://localhost:3000`). É lido quando o Vite inicia ou no build |

## Acesso inicial

O seed cria um administrador:

| E-mail | Senha |
|--------|-------|
| `admin@triagem.com.br` | `admin123` |

Troque essa senha pela tela de Usuários depois do primeiro acesso.

## API

Resumo das rotas. Exemplos de requisição e resposta estão em [backend/API_DOCUMENTACAO.md](backend/API_DOCUMENTACAO.md).

| Método | Rota | Autenticação | Descrição |
|--------|------|--------------|-----------|
| `GET` | `/` | — | Health check |
| `POST` | `/auth/login` | — | Recebe `email` e `password`, devolve `access_token` e dados do usuário |
| `POST` | `/curriculo/upload` | JWT | Upload (`file`, `nome`, `email`, `telefone`, `cargo_pretendido`) e análise. Com e-mail já cadastrado, substitui a análise anterior |
| `GET` | `/candidatos` | JWT | Lista candidatos com a análise de cada um |
| `PATCH` | `/candidatos/:id/status` | JWT | Atualiza o status do currículo (`Aprovado` ou `Rejeitado`) |
| `DELETE` | `/candidatos/:id` | JWT | Remove candidato, currículo, análise e arquivo |
| `GET` | `/users` | JWT | Lista usuários |
| `POST` | `/users/create` | JWT + `ADMIN` | Cria usuário (`name`, `email`, `password`, `role`) |
| `PATCH` | `/users/:id` | JWT + `ADMIN` | Atualiza usuário (senha só é alterada se enviada) |
| `DELETE` | `/users/:id` | JWT + `ADMIN` | Remove usuário |
| `GET` | `/uploads/<arquivo>` | — | Serve os currículos enviados |

Nas rotas com JWT, envie o header `Authorization: Bearer <token>`. O token expira em 1 dia. Sem token válido a API responde `401`, e o frontend volta para a tela de login. Com papel insuficiente, responde `403`. As rotas de usuários nunca devolvem o hash da senha.

## Scripts

**Backend** (`backend/`)

| Comando | O que faz |
|---------|-----------|
| `npm run start:dev` | API em modo watch |
| `npm run build` / `npm run start:prod` | Build e execução de produção |
| `npm test` | Testes unitários (Jest) |
| `npm run test:e2e` | Testes end-to-end, incluindo as permissões de cada rota (não precisam de banco) |
| `npm run lint` / `npm run format` | ESLint e Prettier |

**Frontend** (`frontend/`)

| Comando | O que faz |
|---------|-----------|
| `npm run dev` | Servidor de desenvolvimento do Vite |
| `npm run build` | Build de produção em `dist/` |
| `npm run preview` | Serve o build localmente |
| `npm run lint` | ESLint |
