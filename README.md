# Desafio Kanban API

API REST para a plataforma **Project Manager**, que gerencia usuários e tarefas de um quadro Kanban com três colunas: To Do, In Progress e Done.

Desenvolvida como Desafio 01 da Formação AWS TS + FullStack.

> **Status:** concluído.

## Tecnologias

- Node.js 24
- NestJS 12 (ES Modules)
- MongoDB 8 com Mongoose
- class-validator e class-transformer
- Docker e Docker Compose

## Como executar

### Pré-requisitos

- Docker e Docker Compose
- Node.js 24 (apenas para desenvolvimento local)

### Com Docker (API e banco)

```bash
docker compose up --build
```

A API fica disponível em `http://localhost:3000`.

### Em desenvolvimento (API local, banco no Docker)

```bash
cp .env.example .env
npm install
docker compose up -d mongo
npm run start:dev
```

Não rode os dois modos ao mesmo tempo: ambos usam a porta 3000.

## Variáveis de ambiente

| Variável    | Descrição                       | Exemplo                                |
| ----------- | ------------------------------- | -------------------------------------- |
| `MONGO_URI` | String de conexão com o MongoDB | `mongodb://localhost:27018/kanban-api` |

Dentro do Docker Compose, a API usa `mongodb://mongo:27017/kanban-api`, definida no próprio `docker-compose.yml`.

## Portas

| Serviço | Porta na máquina | Porta no container |
| ------- | ---------------- | ------------------ |
| API     | 3000             | 3000               |
| MongoDB | 27018            | 27017              |

A porta 27018 permite acessar o banco por ferramentas como o MongoDB Compass sem conflitar com uma instalação local do MongoDB.

## Arquitetura

Cada recurso é um módulo do NestJS organizado em camadas:

- **Controller:** recebe a requisição HTTP e valida a entrada com DTOs.
- **Service:** aplica as regras de negócio.
- **Repository:** classe abstrata que define o acesso a dados. A implementação com MongoDB fica em uma classe separada, e o service depende apenas da abstração.
- **Schema e entidade:** o schema descreve o documento no banco; a entidade descreve o objeto usado pela aplicação. O repositório converte um no outro.

A validação é global (`ValidationPipe`), com `whitelist`, `forbidNonWhitelisted` e `transform`: campos que não estão no DTO são recusados.

## Rotas

### Usuários

| Método | Rota         | Descrição               |
| ------ | ------------ | ----------------------- |
| POST   | `/users`     | Cadastra um usuário     |
| GET    | `/users`     | Lista todos os usuários |
| GET    | `/users/:id` | Consulta um usuário     |
| PATCH  | `/users/:id` | Atualiza um usuário     |

Exemplo de criação:

```json
{
  "firstName": "Ana",
  "lastName": "Souza",
  "email": "ana@example.com",
  "jobPosition": "Project Manager",
  "picture": "https://example.com/ana.jpg" // opcional
}
```

Respostas de erro:

| Situação                               | Status |
| -------------------------------------- | ------ |
| Dados inválidos ou campo não permitido | 400    |
| ID em formato inválido                 | 400    |
| Usuário não encontrado                 | 404    |
| E-mail já cadastrado                   | 409    |

### Tarefas

| Método | Rota                      | Descrição                                      |
| ------ | ------------------------- | ---------------------------------------------- |
| POST   | `/tasks`                  | Cria uma tarefa                                |
| GET    | `/tasks`                  | Lista as tarefas                               |
| GET    | `/tasks/:id`              | Consulta uma tarefa                            |
| PATCH  | `/tasks/:id`              | Atualiza título, descrição, prioridade e datas |
| DELETE | `/tasks/:id`              | Remove uma tarefa                              |
| PATCH  | `/tasks/:id/status`       | Altera o status                                |
| PATCH  | `/tasks/:id/progress`     | Atualiza o progresso                           |
| POST   | `/tasks/:id/participants` | Associa usuários à tarefa                      |

Exemplo de criação:

```json
{
  "title": "Tarefa 1",
  "description": "Primeira tarefa", // opcional
  "priority": "HIGH",
  "createdBy": "000000000000000000000001",
  "startDate": "2024-12-23T00:00:00+00:00",
  "endDate": "2024-12-27T00:00:00+00:00",
  "participants": ["000000000000000000000002"] // opcional
}
```

Respostas de erro:

| Situação                                  | Status |
| ----------------------------------------- | ------ |
| Dados inválidos ou campo não permitido    | 400    |
| ID em formato inválido                    | 400    |
| Data de término anterior à data de início | 400    |
| Lista vazia ao associar participantes     | 400    |
| Tarefa não encontrada                     | 404    |
| Criador ou participante não encontrado    | 404    |

## Modelo de dados

### Usuário

| Campo                    | Tipo   | Regras                                  |
| ------------------------ | ------ | --------------------------------------- |
| `firstName`              | string | Obrigatório, até 50 caracteres          |
| `lastName`               | string | Obrigatório, até 50 caracteres          |
| `email`                  | string | Obrigatório, único, salvo em minúsculas |
| `jobPosition`            | string | Obrigatório, até 100 caracteres         |
| `picture`                | string | Opcional, URL                           |
| `createdAt`, `updatedAt` | data   | Gerados pelo sistema                    |

### Tarefa

| Campo                    | Tipo            | Regras                                                   |
| ------------------------ | --------------- | -------------------------------------------------------- |
| `title`                  | string          | Obrigatório, até 100 caracteres                          |
| `description`            | string          | Opcional, até 500 caracteres                             |
| `status`                 | enum            | `TODO`, `IN_PROGRESS` ou `DONE`; sempre começa em `TODO` |
| `priority`               | enum            | `LOW`, `MID` ou `HIGH`; obrigatório                      |
| `progress`               | número          | De 0 a 100; começa em 0                                  |
| `createdBy`              | ID de usuário   | Obrigatório                                              |
| `participants`           | IDs de usuários | Opcional, sem repetição                                  |
| `startDate`, `endDate`   | data            | Obrigatórios                                             |
| `createdAt`, `updatedAt` | data            | Gerados pelo sistema                                     |

Nas consultas, `createdBy` e `participants` são retornados com nome e foto do usuário.

## Decisões

- **Sem autenticação nem senha.** O desafio dispensa autenticação e pede apenas o cadastro de usuários pela API. A senha fica para uma etapa futura, para não guardar um dado sensível sem uso.
- **Participantes e criador guardados por ID.** Se um usuário mudar a foto ou o nome, todas as tarefas exibem os dados atualizados.
- **Toda tarefa começa em To Do**, conforme orientação do instrutor. O status só muda pela rota própria.
- **O progresso começa em 0** e é atualizado manualmente, sem vínculo automático com o status.
- **Status, progresso e participantes têm rotas próprias.** Cada regra fica em um único lugar, e o `PATCH /tasks/:id` não altera esses campos.
- **Nome e sobrenome separados**, como no protótipo.
- **E-mail repetido retorna 409 (Conflict)**, porque a requisição é válida, mas conflita com um registro existente.
- **Regra das datas**, com 400 quando o término vem antes do início.
- **Status da rota de participantes** responde 200, pois a rota atualiza a tarefa sem criar um recurso novo.

## Limitações conhecidas

Sem autenticação, qualquer cliente pode alterar dados de qualquer usuário ou criar tarefas em nome de outra pessoa. Isso é o esperado neste desafio.
