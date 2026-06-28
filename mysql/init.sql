-- Script de inicializacao do banco de dados
-- Executado automaticamente pelo container MySQL na primeira inicializacao
-- (montado em /docker-entrypoint-initdb.d)

CREATE TABLE IF NOT EXISTS users (
  id INT AUTO_INCREMENT PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Usuarios de exemplo (opcional, remova se nao quiser dados pre-carregados)
INSERT INTO users (name, email) VALUES
  ('Maria Silva', 'maria.silva@example.com'),
  ('Joao Pereira', 'joao.pereira@example.com')
ON DUPLICATE KEY UPDATE name = name;
