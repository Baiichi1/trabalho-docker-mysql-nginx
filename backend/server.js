/**
 * API Backend - Cadastro e listagem de usuarios
 * Trabalho: Docker, MySQL, Nginx e Wireshark
 */

const express = require('express');
const mysql = require('mysql2/promise');
const cors = require('cors');

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 3000;

// Configuracao de conexao com o MySQL (lida via variaveis de ambiente do docker-compose)
const dbConfig = {
  host: process.env.DB_HOST || 'mysql',
  port: process.env.DB_PORT || 3306,
  user: process.env.DB_USER || 'app_user',
  password: process.env.DB_PASSWORD || 'app_password',
  database: process.env.DB_NAME || 'usuarios_db',
};

let pool;

// O container do MySQL pode demorar alguns segundos para aceitar conexoes.
// Esta funcao tenta conectar repetidamente antes de desistir.
async function connectWithRetry(retries = 15, delayMs = 3000) {
  for (let attempt = 1; attempt <= retries; attempt++) {
    try {
      pool = mysql.createPool({
        ...dbConfig,
        waitForConnections: true,
        connectionLimit: 10,
      });
      // testa a conexao
      const conn = await pool.getConnection();
      await conn.ping();
      conn.release();
      console.log(`[DB] Conectado ao MySQL com sucesso (tentativa ${attempt}).`);

      // garante que a tabela existe (redundante com init.sql, mas seguro)
      await pool.query(`
        CREATE TABLE IF NOT EXISTS users (
          id INT AUTO_INCREMENT PRIMARY KEY,
          name VARCHAR(255) NOT NULL,
          email VARCHAR(255) NOT NULL UNIQUE,
          created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
        )
      `);
      return;
    } catch (err) {
      console.log(`[DB] Tentativa ${attempt}/${retries} falhou: ${err.message}`);
      if (attempt === retries) {
        console.error('[DB] Nao foi possivel conectar ao MySQL. Encerrando.');
        process.exit(1);
      }
      await new Promise((res) => setTimeout(res, delayMs));
    }
  }
}

// Rota de health-check (util para depender de "service healthy" e para testes)
app.get('/health', (req, res) => {
  res.json({ status: 'ok' });
});

// R1 - GET /users : lista todos os usuarios cadastrados
app.get('/users', async (req, res) => {
  try {
    const [rows] = await pool.query(
      'SELECT id, name, email, created_at FROM users ORDER BY id DESC'
    );
    res.status(200).json(rows);
  } catch (err) {
    console.error('Erro ao listar usuarios:', err.message);
    res.status(500).json({ error: 'Erro interno ao listar usuarios.' });
  }
});

// R1 - POST /users : cadastra um novo usuario
app.post('/users', async (req, res) => {
  const { name, email } = req.body;

  if (!name || !email) {
    return res.status(400).json({ error: 'Os campos "name" e "email" sao obrigatorios.' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO users (name, email) VALUES (?, ?)',
      [name, email]
    );
    res.status(201).json({ id: result.insertId, name, email });
  } catch (err) {
    if (err.code === 'ER_DUP_ENTRY') {
      return res.status(409).json({ error: 'Este e-mail ja esta cadastrado.' });
    }
    console.error('Erro ao cadastrar usuario:', err.message);
    res.status(500).json({ error: 'Erro interno ao cadastrar usuario.' });
  }
});

// Inicializa o servidor somente depois de garantir a conexao com o banco
connectWithRetry().then(() => {
  app.listen(PORT, () => {
    console.log(`[API] Servidor rodando na porta ${PORT}`);
  });
});
