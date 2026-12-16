# Rastreio de Brincos

Sistema para rastrear bovinos individualmente por meio do número do brinco. Permite cadastrar animais, consultar seus dados e lotes, registrar pesagens e acompanhar o ganho de peso desde a primeira pesagem.

## Tecnologias

- **Frontend:** React e Vite
- **Backend:** Node.js e Express
- **Banco de dados:** PostgreSQL

## Estrutura do projeto

```text
rastreio-brincos/
├── backend/
│   ├── package.json
│   └── server.js
├── database/
│   └── schema.sql
└── frontend/
    ├── package.json
    ├── index.html
    ├── vite.config.js
    └── src/
        ├── App.jsx
        ├── App.css
        ├── index.css
        └── main.jsx
```

## Como executar localmente

Pré-requisitos: Node.js, npm e PostgreSQL instalados e disponíveis no terminal.

### 1. Criar o banco de dados

Crie o banco e aplique o esquema:

```bash
createdb rastreio_brincos
psql -d rastreio_brincos -f database/schema.sql
```

O backend se conecta ao PostgreSQL usando a configuração local padrão do `pg` para o banco `rastreio_brincos`. Se sua instalação exigir usuário, senha ou host específicos, configure as variáveis de ambiente reconhecidas pelo `pg` (por exemplo, `PGUSER`, `PGPASSWORD` e `PGHOST`) antes de iniciar o servidor.

### 2. Iniciar o backend

Em um terminal, a partir da raiz do projeto:

```bash
cd backend
npm install
node server.js
```

A API ficará disponível em `http://localhost:3000`.

### 3. Iniciar o frontend

Em outro terminal, a partir da raiz do projeto:

```bash
cd frontend
npm install
npm run dev
```

Abra no navegador o endereço local exibido pelo Vite, normalmente `http://localhost:5173`.

## Rotas da API

As rotas recebem e retornam JSON. Para requisições com corpo, envie o cabeçalho `Content-Type: application/json`.

| Método | Rota | Descrição | Corpo da requisição |
|---|---|---|---|
| `GET` | `/animais` | Lista animais, incluindo o nome do lote quando disponível. | — |
| `POST` | `/animais` | Cadastra um animal. | `{ "brinco": "A001", "raca": "Nelore", "sexo": "M", "lote_id": 1 }` |
| `GET` | `/animais/:id/pesagens` | Lista o histórico de pesagens do animal, em ordem cronológica. | — |
| `POST` | `/animais/:id/pesagens` | Registra uma pesagem para o animal. | `{ "peso_kg": 350.5 }` |

A rota de cadastro de animal retorna erro caso o brinco já esteja cadastrado. A rota de pesagem exige um valor numérico maior que zero e retorna erro se o animal não for encontrado.

## Desenvolvimento

Este projeto foi desenvolvido com auxílio de ferramentas de inteligência artificial, incluindo **GitHub Copilot** e **Claude**.
