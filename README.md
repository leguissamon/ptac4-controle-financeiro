# Controle financeiro — front-end

![Tela principal](docs/tela.png)

Front-end em React para uma API de controle financeiro pessoal. O usuário cadastra, lista, edita,
exclui e busca **lançamentos** (receitas e despesas), acompanhando para onde o dinheiro está indo.

- **Autores:** Kauã Leguissamon, Raul Babeto e João Gabriel.
- **Disciplina:** PTAC4 — IFMS
- **Tema:** controle financeiro pessoal (mesmo tema da API do PTAS3)
- **Opção de API:** **A** — API Express do meu trabalho do PTAS3 (MongoDB, arquitetura MVC), com a
  coleção do tema (`/lancamentos`), rotas em `/api/v1`, listas no envelope `{ data, meta }` e erros em
  `{ type, message }`. Repositório da API: https://github.com/leguissamon/ControlePessoal
- **Base URL da API:** `http://localhost:3000/api/v1`
- **Escopo:** o CRUD completo é do recurso **lançamentos**. Usuários, contas e categorias existem na
  API e são usados como apoio (seletor de usuário e nomes de conta e categoria), mas são cadastrados
  diretamente pela API (por exemplo, no Postman).

## Como rodar

### 1. API (back-end)

Em outra pasta:

```bash
git clone https://github.com/leguissamon/ControlePessoal.git
cd ControlePessoal
cp .env.example .env
npm install
```

Depois, suba a API de uma destas formas:

- **Com Docker:** `npm run dev`. O script `predev` sobe o contêiner do MongoDB sozinho.
- **Com MongoDB instalado na máquina (sem Docker):** `npm run dev:local`. O `.env` deve apontar para
  `mongodb://localhost:27017/controle_pessoal`.

A API sobe em `http://localhost:3000/api/v1` e libera o CORS para `http://localhost:5173`.

Para usar o front é preciso ter ao menos **um usuário, uma conta e uma categoria** cadastrados
(`POST /usuarios`, `POST /contas` e `POST /categorias`, por exemplo no Postman).

### 2. Cliente (este projeto)

```bash
npm install
npm run dev
```

Abra `http://localhost:5173` (é a porta liberada no CORS da API).

### 3. Testes e build

```bash
npm test          # Vitest + React Testing Library (não precisa da API rodando)
npm run build     # gera a pasta dist
```

## Funcionalidades

| Requisito | Onde está |
|---|---|
| RF01 — listar com carregando, erro e vazio, usando `useEffect` e `AbortController` | `src/App.jsx`, `src/components/ListaLancamentos.jsx` |
| RF02 — cadastrar (`POST`), limpar o formulário e atualizar a lista sem novo `GET` | `src/components/FormLancamento.jsx`, `src/App.jsx` |
| RF03 — editar (`PUT`) com botão "Cancelar" | `src/components/FormLancamento.jsx`, `src/App.jsx` |
| RF04 — excluir (`DELETE`) | `src/App.jsx` |
| RF05 — busca no cliente por função pura | `src/utils/filtrar.js` |
| RF06 — validação sem chamar a API | `src/utils/validar.js` |
| RF07 — `fetch` em um único lugar | `src/api.js` |
| RF08 — testes de funções (inclui `toThrow`) | `src/utils/*.test.js` |
| RF09 — testes de componente que não chamam a API | `src/components/*.test.jsx` |
| RF10 — explicação NoSQL vs SQL | seção abaixo |

## Estrutura

```
src/
├── api.js                  # único lugar com fetch (apiGet, apiPost, apiPut, apiDelete)
├── App.jsx                 # estados e carregamento dos dados
├── index.css               # tema e estilos (CSS puro)
├── components/             # Cabecalho, Busca, FormLancamento, ListaLancamentos, CartaoLancamento
└── utils/                  # formatar, filtrar e validar (funções puras, com testes)
```

## Campos do lançamento

| Campo | Tipo | Observação |
|---|---|---|
| `_id` | string (24 hex) | gerado pelo MongoDB |
| `usuarioId` | string | `_id` do usuário dono do lançamento |
| `contaId` | string | `_id` da conta |
| `categoriaId` | string | `_id` da categoria |
| `tipo` | `"receita"` ou `"despesa"` | |
| `valor` | inteiro | em **centavos** (`150000` = R$ 1.500,00) |
| `data` | string | formato `AAAA-MM-DD` |
| `descricao` | string | opcional |

## Rotas usadas

Base: `http://localhost:3000/api/v1`

| Método | Rota | Uso |
|---|---|---|
| GET | `/lancamentos?usuarioId=` | listar os lançamentos do usuário |
| POST | `/lancamentos` | cadastrar |
| PUT | `/lancamentos/:id` | editar (corpo completo) |
| DELETE | `/lancamentos/:id` | excluir |
| GET | `/usuarios` | escolher o usuário |
| GET | `/contas?usuarioId=` | preencher a lista de contas |
| GET | `/categorias?usuarioId=` | preencher a lista de categorias |

As listas chegam no envelope `{ "data": [...], "meta": { "total": 3 } }`; o `src/api.js` entrega só
o `data` aos componentes. Os erros chegam como `{ "type": "...", "message": "..." }` e a `message`
é mostrada ao usuário (por exemplo, `422` quando a despesa deixaria o saldo negativo).

## Como os dados ficam no MongoDB (NoSQL vs SQL)

Um lançamento real, como devolvido pela API (`GET /lancamentos?usuarioId=...`), guardado na coleção
`lancamentos`:

```json
{
  "_id": "6b00d2012a6544a9e74f8b14",
  "usuarioId": "6b00af8f3f7ce6e9f0c91da9",
  "contaId": "6b00b1d83f7ce6e9f0c91dac",
  "categoriaId": "6b00afd43f7ce6e9f0c91daa",
  "tipo": "despesa",
  "valor": 150000,
  "data": "2026-11-10",
  "descricao": "Mercado"
}
```

**Documento e coleção.** No MongoDB, cada registro é um **documento** (um objeto parecido com JSON)
e os documentos do mesmo tipo ficam agrupados em uma **coleção**. Em um banco SQL, o equivalente seria
uma **linha** dentro de uma **tabela**. A diferença é que a coleção não obriga todos os documentos a
ter exatamente as mesmas colunas: o esquema é flexível e a validação fica por conta da aplicação (aqui,
no back-end e também no front).

**Identificador.** Todo documento tem um `_id`, um `ObjectId` de **24 caracteres hexadecimais**
(como `6b00d2012a6544a9e74f8b14`), gerado pelo próprio MongoDB. No SQL, a chave primária costuma ser
um **número** que cresce de 1 em 1 (`id = 1, 2, 3...`). Por isso, no front, os ids são tratados como
**texto**, nunca como número.

**Relacionamentos.** No SQL, `contaId` seria uma chave estrangeira garantida pelo banco. No MongoDB,
`usuarioId`, `contaId` e `categoriaId` são apenas **strings** com o `_id` do outro documento. Quem
garante que a conta existe, e que não dá para apagar uma conta que já tem lançamentos (resposta `409`),
é a regra de negócio do back-end, e não o banco.

**Valores em centavos.** O `valor` é um inteiro em centavos (`150000` = R$ 1.500,00) para evitar erros
de arredondamento de números decimais.

## Tecnologias

- Vite + React 18 (componentes de função, apenas `useState` e `useEffect`)
- CSS puro
- Vitest, React Testing Library, jest-dom e jsdom (testes)
