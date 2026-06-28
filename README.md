# Trabalho Pratico - Docker, MySQL, Nginx e Wireshark

Infraestrutura simples com API de cadastro/listagem de usuarios, banco MySQL,
front-end web e Nginx como proxy reverso, tudo orquestrado via Docker Compose.

## Arquitetura

```
Navegador --> Nginx (porta 80) --+--> / -> arquivos estaticos (frontend/)
                                  +--> /api/ -> API Backend (Node.js, porta 3000 interna)
                                                  |
                                                  +--> MySQL (porta 3306 interna)
```

## Estrutura de pastas

```
.
├── docker-compose.yml
├── backend/         -> API Node.js + Express + mysql2
│   ├── Dockerfile
│   ├── package.json
│   └── server.js
├── frontend/        -> HTML + CSS + JS puro
│   ├── index.html
│   ├── style.css
│   └── app.js
├── nginx/
│   └── default.conf -> configuracao do proxy reverso
└── mysql/
    └── init.sql     -> script de criacao da tabela "users"
```

## Como executar

Pre-requisitos: Docker e Docker Compose instalados.

```bash
# 1. Na raiz do projeto, suba todos os containers
docker-compose up -d --build

# 2. Acompanhe os logs (opcional)
docker-compose logs -f

# 3. Acesse a aplicacao no navegador
http://localhost
```

## Testando a API diretamente (sem o front-end)

```bash
# Listar usuarios
curl http://localhost/api/users

# Cadastrar usuario
curl -X POST http://localhost/api/users \
  -H "Content-Type: application/json" \
  -d '{"name": "Ana Souza", "email": "ana.souza@example.com"}'
```

## Parando o ambiente

```bash
docker-compose down          # mantem os dados do MySQL (volume)
docker-compose down -v       # remove tambem o volume de dados do MySQL
```

## Variaveis de ambiente (definidas no docker-compose.yml)

| Variavel | Servico | Descricao |
|---|---|---|
| MYSQL_ROOT_PASSWORD | mysql | Senha do usuario root |
| MYSQL_DATABASE | mysql | Nome do banco criado automaticamente |
| MYSQL_USER / MYSQL_PASSWORD | mysql | Usuario de aplicacao |
| DB_HOST, DB_PORT, DB_USER, DB_PASSWORD, DB_NAME | api | Credenciais usadas pela API para conectar ao MySQL |

## Rotas da API

| Metodo | Rota | Descricao |
|---|---|---|
| GET | /api/users | Lista todos os usuarios cadastrados |
| POST | /api/users | Cadastra um novo usuario (`{ "name": "...", "email": "..." }`) |
| GET | /api/health | Health-check da API |
