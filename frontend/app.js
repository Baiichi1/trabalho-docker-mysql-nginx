// Todas as chamadas vao para /api/... , que o Nginx redireciona (proxy_pass)
// para o container da API backend. O front-end NUNCA fala direto com a API.
const API_URL = '/api/users';

const form = document.getElementById('form-usuario');
const mensagem = document.getElementById('mensagem');
const tabelaCorpo = document.getElementById('tabela-corpo');

async function carregarUsuarios() {
  try {
    const resposta = await fetch(API_URL);
    const usuarios = await resposta.json();

    tabelaCorpo.innerHTML = '';
    usuarios.forEach((usuario) => {
      const linha = document.createElement('tr');
      linha.innerHTML = `
        <td>${usuario.id}</td>
        <td>${usuario.name}</td>
        <td>${usuario.email}</td>
        <td>${new Date(usuario.created_at).toLocaleString('pt-BR')}</td>
      `;
      tabelaCorpo.appendChild(linha);
    });
  } catch (erro) {
    mensagem.textContent = 'Erro ao carregar usuarios. Verifique se a API esta no ar.';
    mensagem.style.color = 'red';
  }
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();

  const name = document.getElementById('name').value.trim();
  const email = document.getElementById('email').value.trim();

  try {
    const resposta = await fetch(API_URL, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name, email }),
    });

    const dados = await resposta.json();

    if (resposta.ok) {
      mensagem.style.color = 'green';
      mensagem.textContent = `Usuario "${dados.name}" cadastrado com sucesso!`;
      form.reset();
      carregarUsuarios();
    } else {
      mensagem.style.color = 'red';
      mensagem.textContent = dados.error || 'Erro ao cadastrar usuario.';
    }
  } catch (erro) {
    mensagem.style.color = 'red';
    mensagem.textContent = 'Erro de conexao com a API.';
  }
});

// Carrega a lista de usuarios ao abrir a pagina
carregarUsuarios();
