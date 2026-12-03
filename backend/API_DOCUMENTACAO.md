# Documentação da API - TriagemIA

## Índice
1. [Visão Geral](#visão-geral)
2. [Requisitos](#requisitos)
3. [Instalação e Execução](#instalação-e-execução)
4. [Autenticação](#autenticação)
5. [Modelos de Dados](#modelos-de-dados)
6. [Endpoints](#endpoints)

---

## Visão Geral

A API TriagemIA é uma aplicação backend desenvolvida com NestJS que fornece endpoints para gerenciar candidatos, currículos e análises automatizadas de perfis. A aplicação utiliza Prisma como ORM, MySQL como banco de dados e integra-se com a API Groq para análise com IA de currículos.

### Principais Funcionalidades
- Autenticação via JWT
- Upload e processamento de currículos (PDF e DOCX)
- Análise automática de currículos usando IA
- Gerenciamento de candidatos
- Gerenciamento de usuários (administração)
- Sistema de pontuação e avaliação

---

## Requisitos

### Dependências Principais
- **Node.js**: v18+ 
- **npm**: v10+
- **MySQL**: v8+
- **Groq API Key**: Necessária para análise com IA

### Dependências do Projeto
- `@nestjs/core` v11.0.1 - Core do framework
- `@nestjs/jwt` v11.0.2 - Autenticação JWT
- `@nestjs/passport` v11.0.5 - Integração com Passport
- `@nestjs/platform-express` v11.0.1 - Express adapter
- `@prisma/client` v7.8.0 - ORM
- `bcrypt` v6.0.0 - Hash de senhas
- `groq-sdk` v1.1.2 - API Groq
- `mammoth` v1.12.0 - Extração de texto DOCX
- `pdf-parse` v2.4.5 - Extração de texto PDF
- `multer` v2.1.1 - Upload de arquivos

---

## Instalação e Execução

### 1. Clone e Configure o Repositório
```bash
cd backend
npm install
```

### 2. Configure Variáveis de Ambiente
Crie um arquivo `.env` baseado no arquivo `.env.example`.

### 3. Configure o Banco de Dados
```bash
# Gere o Prisma Client
npx prisma generate

# Execute as migrations
npx prisma migrate deploy

# (Opcional) Visualize o banco com Prisma Studio
npx prisma studio
```

### 4. Execute a Aplicação

#### Desenvolvimento (com hot-reload)
```bash
npm run start:dev
```

#### Produção
```bash
npm run build
npm run start:prod
```

A API estará disponível em `http://localhost:3000`

---

## Autenticação

A API utiliza JWT (JSON Web Token) para autenticação. Endpoints protegidos requerem um token válido no header `Authorization`.

### Login
**POST** `/auth/login`

Realiza o login de um usuário e retorna um token JWT.

**Request Body:**
```json
{
  "email": "usuario@example.com",
  "password": "senha123"
}
```

**Response (200 OK):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "nome": "João Silva",
    "email": "usuario@example.com",
    "role": "ADMIN"
  }
}
```

**Response (401 Unauthorized):**
```json
{
  "statusCode": 401,
  "message": "E-mail ou senha inválidos"
}
```

### Usando o Token
Inclua o token em todas as requisições protegidas:

```bash
curl -H "Authorization: Bearer seu_token_aqui" \
  http://localhost:3000/users
```

### Roles
- **USER**: Usuário comum
- **ADMIN**: Acesso total à administração

---

## Modelos de Dados

### Usuario
Representa um usuário do sistema com credenciais.

```prisma
model Usuario {
  id        Int      @id @default(autoincrement())
  email     String   @unique
  senha     String   (hashed com bcrypt)
  nome      String
  role      Role     @default(USER)
  createdAt DateTime @default(now())
}

enum Role {
  USER
  ADMIN
}
```

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | Int | ID único (auto-incremento) |
| `email` | String | Email único do usuário |
| `senha` | String | Senha com hash bcrypt |
| `nome` | String | Nome completo |
| `role` | Enum | Papel: USER ou ADMIN |
| `createdAt` | DateTime | Data de criação |

---

### Candidato
Representa um candidato que enviou currículo.

```prisma
model Candidato {
  id Int @id @default(autoincrement())
  email String @unique
  nome String?
  telefone String?
  cargo_pretendido String?
  curriculo Curriculo?
}
```

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | Int | ID único (auto-incremento) |
| `email` | String | Email único |
| `nome` | String | Nome do candidato |
| `telefone` | String | Contato telefônico |
| `cargo_pretendido` | String | Cargo desejado |
| `curriculo` | Relationship | Currículo associado |

---

### Curriculo
Representa um documento de currículo enviado.

```prisma
model Curriculo {
  id Int @id @default(autoincrement())
  caminho_arquivo String
  candidato_id Int @unique
  candidato Candidato @relation(fields: [candidato_id])
  status String @default("Pendente")
  analise Analise?
  created_at DateTime @default(now())
}
```

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | Int | ID único |
| `caminho_arquivo` | String | Caminho do arquivo (PDF/DOCX) |
| `candidato_id` | Int | ID do candidato |
| `status` | String | Status: 'Pendente', 'Aprovado' ou 'Rejeitado' |
| `analise` | Relationship | Análise IA associada |
| `created_at` | DateTime | Data de upload |

---

### Analise
Resultado da análise automática do currículo via IA.

```prisma
model Analise {
  id Int @id @default(autoincrement())
  pontuacao Float
  resumo String @db.Text
  pontos_fortes String @db.Text
  pontos_fracos String @db.Text
  educacao String?
  curriculo_id Int @unique
  curriculo Curriculo @relation(fields: [curriculo_id])
  created_at DateTime @default(now())
}
```

| Campo | Tipo | Descrição |
|-------|------|-----------|
| `id` | Int | ID único |
| `pontuacao` | Float | Nota de 0 a 100 |
| `resumo` | String | Resumo do perfil do candidato |
| `pontos_fortes` | String | Competências principais |
| `pontos_fracos` | String | Áreas a desenvolver |
| `educacao` | String | Formação acadêmica |
| `curriculo_id` | Int | ID do currículo |
| `created_at` | DateTime | Data da análise |

---

## Endpoints

### 1. Autenticação

#### Login
```
POST /auth/login
```

**Descrição:** Autentica um usuário e retorna um token JWT.

**Headers:** Nenhum requerido

**Body:**
```json
{
  "email": "usuario@example.com",
  "password": "senha123"
}
```

**Response (200):**
```json
{
  "access_token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "nome": "João Silva",
    "email": "usuario@example.com",
    "role": "ADMIN"
  }
}
```

**Erros:**
- `401 Unauthorized`: E-mail ou senha inválidos

---

### 2. Currículos

#### Upload e Análise de Currículo
```
POST /curriculo/upload
```

**Descrição:** Faz upload de um currículo, extrai o texto, cria o candidato e realiza análise automática com IA. Se já existir um candidato com o mesmo e-mail, os dados dele são atualizados e o currículo e a análise anteriores são substituídos (`reanalise: true`). O texto completo do currículo é enviado à IA. Apenas textos acima de `IA_LIMITE_CARACTERES` (padrão 30.000) são cortados.

**Headers:**
```
Authorization: Bearer seu_token_jwt
```

**Body (multipart/form-data):**
- `file`: Arquivo PDF ou DOCX
- `nome`: Nome do candidato
- `email`: Email (identifica o candidato)
- `telefone`: Telefone de contato
- `cargo_pretendido`: Vaga pretendida

**Example cURL:**
```bash
curl -X POST http://localhost:3000/curriculo/upload \
  -H "Authorization: Bearer seu_token_jwt" \
  -F "file=@curriculo.pdf" \
  -F "nome=Maria Silva" \
  -F "email=maria@example.com" \
  -F "telefone=11999999999" \
  -F "cargo_pretendido=Desenvolvedora Backend"
```

**Response (201 Created):**
```json
{
  "candidato": {
    "id": 1,
    "email": "maria@example.com",
    "nome": "Maria Silva",
    "telefone": "11999999999",
    "cargo_pretendido": "Desenvolvedora Backend"
  },
  "curriculo": {
    "id": 1,
    "caminho_arquivo": "./uploads/1234567890-abc123.pdf",
    "candidato_id": 1,
    "status": "Pendente",
    "created_at": "2026-05-04T10:30:00Z"
  },
  "analise": {
    "id": 1,
    "pontuacao": 85,
    "resumo": "Desenvolvedora com 5 anos de experiência em backend...",
    "pontos_fortes": "Conhecimento profundo de Node.js, Typescript, Banco de dados...",
    "pontos_fracos": "Experiência limitada com DevOps e infraestrutura...",
    "educacao": "Bacharel em Engenharia de Software - USP",
    "curriculo_id": 1,
    "created_at": "2026-05-04T10:30:05Z"
  },
  "reanalise": false
}
```

**Erros:**
- `400 Bad Request`: Arquivo ausente ou formato diferente de PDF/DOCX
- `401 Unauthorized`: Token ausente ou inválido
- `500 Internal Server Error`: Erro ao processar currículo (o arquivo enviado é descartado e nada é gravado)

---

### 3. Candidatos

#### Listar Todos os Candidatos
```
GET /candidatos
```

**Descrição:** Retorna lista de todos os candidatos com análises de currículos.

**Headers:**
```
Authorization: Bearer seu_token_jwt
```

**Query Parameters:** Nenhum

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "nome": "Maria Silva",
    "email": "maria@example.com",
    "telefone": "11999999999",
    "cargo_pretendido": "Desenvolvedora Backend",
    "pontuacao": 85,
    "resumo": "Desenvolvedora com 5 anos de experiência...",
    "pontos_fortes": "Node.js, Typescript, Banco de dados...",
    "pontos_fracos": "Experiência limitada com DevOps...",
    "educacao": "Bacharel em Engenharia de Software - USP",
    "status": "Pendente",
    "curriculoUrl": "./uploads/1234567890-abc123.pdf",
    "created_curriculo": "2026-05-04T10:30:00Z"
  }
]
```

**Erros:**
- `401 Unauthorized`: Token ausente ou inválido

---

#### Atualizar Status do Candidato
```
PATCH /candidatos/:id/status
```

**Descrição:** Atualiza o status do currículo de um candidato.

**Headers:**
```
Authorization: Bearer seu_token_jwt
```

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `id` | Int | ID do candidato |

**Body:**
```json
{
  "status": "Aprovado"
}
```

**Status Aceitos:**
- `Aprovado`
- `Rejeitado`
- `Pendente` (padrão)

**Response (200 OK):**
```json
{
  "id": 1,
  "status": "Aprovado",
  "candidato_id": 1,
  "caminho_arquivo": "./uploads/1234567890-abc123.pdf",
  "created_at": "2026-05-04T10:30:00Z"
}
```

**Erros:**
- `400 Bad Request`: Status inválido
- `401 Unauthorized`: Token ausente ou inválido
- `404 Not Found`: Candidato não encontrado

---

#### Deletar Candidato
```
DELETE /candidatos/:id
```

**Descrição:** Deleta um candidato, seu currículo e análise associados. Remove o arquivo físico.

**Headers:**
```
Authorization: Bearer seu_token_jwt
```

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `id` | Int | ID do candidato |

**Response (200 OK):**
```json
{
  "message": "Candidato deletado com sucesso"
}
```

**Erros:**
- `401 Unauthorized`: Token ausente ou inválido
- `404 Not Found`: Candidato não encontrado

---

### 4. Usuários

Nenhuma rota de usuários devolve o campo `senha`.

#### Criar Novo Usuário
```
POST /users/create
```

**Descrição:** Cria um novo usuário (requer autenticação e role ADMIN).

**Headers:** 
```
Authorization: Bearer seu_token_jwt
```

**Body:**
```json
{
  "name": "João Silva",
  "email": "joao@example.com",
  "password": "senha123",
  "role": "ADMIN"
}
```

**Response (201 Created):**
```json
{
  "id": 2,
  "nome": "João Silva",
  "email": "joao@example.com",
  "role": "ADMIN",
  "createdAt": "2026-05-04T10:30:00Z"
}
```

**Erros:**
- `401 Unauthorized`: Token ausente ou inválido
- `403 Forbidden`: Sem permissão (não é ADMIN)
- `409 Conflict`: Email já existe

---

#### Listar Todos os Usuários
```
GET /users
```

**Descrição:** Lista todos os usuários do sistema (requer autenticação).

**Headers:** 
```
Authorization: Bearer seu_token_jwt
```

**Response (200 OK):**
```json
[
  {
    "id": 1,
    "nome": "Administrador",
    "email": "admin@example.com",
    "role": "ADMIN",
    "createdAt": "2026-01-01T00:00:00Z"
  },
  {
    "id": 2,
    "nome": "João Silva",
    "email": "joao@example.com",
    "role": "USER",
    "createdAt": "2026-05-04T10:30:00Z"
  }
]
```

**Erros:**
- `401 Unauthorized`: Token ausente ou inválido

---

#### Atualizar Usuário
```
PATCH /users/:id
```

**Descrição:** Atualiza dados de um usuário (requer autenticação ADMIN).

**Headers:** 
```
Authorization: Bearer seu_token_jwt
```

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `id` | Int | ID do usuário |

**Body:**
```json
{
  "name": "João Silva Atualizado",
  "email": "joao.novo@example.com",
  "password": "novaSenha123",
  "role": "ADMIN"
}
```

**Response (200 OK):**
```json
{
  "id": 2,
  "nome": "João Silva Atualizado",
  "email": "joao.novo@example.com",
  "role": "ADMIN",
  "createdAt": "2026-05-04T10:30:00Z"
}
```

**Erros:**
- `401 Unauthorized`: Token ausente ou inválido
- `403 Forbidden`: Sem permissão (não é ADMIN)
- `404 Not Found`: Usuário não encontrado

---

#### Deletar Usuário
```
DELETE /users/:id
```

**Descrição:** Deleta um usuário do sistema (requer autenticação ADMIN).

**Headers:** 
```
Authorization: Bearer seu_token_jwt
```

**Path Parameters:**
| Parâmetro | Tipo | Descrição |
|-----------|------|-----------|
| `id` | Int | ID do usuário |

**Response (200 OK):**
```json
{
  "id": 2,
  "nome": "João Silva",
  "email": "joao@example.com",
  "role": "USER",
  "createdAt": "2026-05-04T10:30:00Z"
}
```

**Erros:**
- `401 Unauthorized`: Token ausente ou inválido
- `403 Forbidden`: Sem permissão (não é ADMIN)
- `404 Not Found`: Usuário não encontrado

---

### 5. Root

#### Health Check
```
GET /
```

**Descrição:** Verifica se a API está online.

**Response (200 OK):**
```json
"Hello World!"
```

---