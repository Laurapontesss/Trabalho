 const usuarios = [
  { u: 'mimmarcelo', p: 'Teste123' },
  { u: 'paciente01', p: '123' },
  { u: 'paciente02', p: '123' },
  { u: 'paciente03', p: '123' },
  { u: 'paciente04', p: '123' },
  { u: 'paciente05', p: '123' }
];
 
const chatsIniciais = {
  'Recepcao': [
    { autor: 'Atendente Fabiana', texto: 'Bom dia a todos!' },
    { autor: 'Atendente Fabiana', texto: 'Vocês serão chamados para as respectivas consultas no chat de médicos.' },
    { autor: 'Atendente Fabiana', texto: 'Qualquer dúvida entrem no canal de dúvidas.' },
    { autor: 'Paciente João',     texto: 'Ok! No aguardo.' }
  ],
  'Medicos': [
    { autor: 'Médico Diego', texto: 'Bom dia!' },
    { autor: 'Médico Diego', texto: 'O próximo paciente a ser atendido é João Marques Costa.' },
    { autor: 'Médico Diego', texto: 'Se dirija ao consultório 3.' }
  ],
  'Duvidas': [
    { autor: 'Paciente Maria', texto: 'Olá, antes de ir para a consulta, preciso disponibilizar meu CPF na recepção?' },
    { autor: 'Atendente Flor',  texto: 'Olá, precisa sim! Mais alguma dúvida?' },
    { autor: 'Paciente Maria', texto: 'Não, obrigada!' }
  ]
};
 
const nomesChat = {
  'Recepcao': 'Recepção',
  'Medicos':  'Plantão Médico',
  'Duvidas':  'Dúvidas'
};
 
function autenticar(login, senha) {
  return new Promise((resolve, reject) => {
    const usuario = usuarios.find(i => i.u === login && i.p === senha);
    if (usuario) {
      resolve(usuario);
    } else {
      reject('Usuário não cadastrado, tente novamente.');
    }
  });
}
 
async function entrar() {
  const login = document.getElementById('user').value.trim();
  const senha  = document.getElementById('pass').value;
  const erro   = document.getElementById('erro-login');
 
  if (erro) erro.style.display = 'none';
 
  try {
    const usuario = await autenticar(login, senha);
    // Promise resolvida: salva sessão e redireciona
    localStorage.setItem('auth', 'true');
    localStorage.setItem('usuarioAtivo', usuario.u);
    window.location.href = 'chat.html';
  } catch (mensagemErro) {
    // Promise rejeitada: exibe mensagem na tela
    if (erro) {
      erro.textContent = mensagemErro;
      erro.style.display = 'block';
    }
  }
}
 
function verificar() {
  const status = localStorage.getItem('auth');
  if (status !== 'true') {
    window.location.href = 'index.html';
  } else {
    const user = localStorage.getItem('usuarioAtivo');
    const el   = document.getElementById('usuario-nome');
    if (el) el.textContent = user;
  }
}
 
function sair() {
  localStorage.removeItem('auth');
  localStorage.removeItem('usuarioAtivo');
  window.location.href = 'index.html';
}
 
function carregarMensagens(chaveChat) {
  return new Promise((resolve, reject) => {
    const mensagens = chatsIniciais[chaveChat];
    if (mensagens) {
      setTimeout(() => resolve(mensagens), 300);
    } else {
      reject('Canal não encontrado.');
    }
  });
}
 
function renderizarMensagem(box, mensagem, classe) {
  const div = document.createElement('div');
  div.classList.add('msg', classe);
  div.innerHTML = `<span class="msg-autor">${mensagem.autor}</span>
      <span class="msg-texto">${mensagem.texto}</span>`;
  box.appendChild(div);
}
 
async function trocarChat(chaveChat) {
  const box         = document.getElementById('box');
  const nomeExibido = nomesChat[chaveChat] || chaveChat;
 
  box.innerHTML = `<p class="chat-placeholder">Carregando ${nomeExibido}...</p>`;
 
  document.querySelectorAll('.chat-btn').forEach(btn => {
    btn.classList.toggle('ativo', btn.dataset.chat === chaveChat);
  });
 
  try {
    const mensagens = await carregarMensagens(chaveChat);
 
    box.innerHTML = `<div class="chat-label">${nomeExibido}</div>`;
 
    mensagens.forEach(m => renderizarMensagem(box, m, 'msg-historico'));
 
    box.scrollTop = box.scrollHeight;
 
  } catch (erro) {
    box.innerHTML = `<p class="chat-placeholder">Erro: ${erro}</p>`;
  }
}
 
function enviar() {
  const campo = document.getElementById('msg');
  const texto = campo.value.trim();
  const box   = document.getElementById('box');
  const user  = localStorage.getItem('usuarioAtivo') || 'Usuário';
 
  if (texto !== '') {
    renderizarMensagem(box, { autor: user, texto: texto }, 'msg-propria');
    campo.value = '';
    box.scrollTop = box.scrollHeight;
  }
}
 
 
function toggleSenha() {
  const campo    = document.getElementById('pass');
  const iconShow = document.getElementById('olho-icon-show');
  const iconHide = document.getElementById('olho-icon-hide');
 
  if (campo.type === 'password') {
    campo.type = 'text';
    if (iconShow) iconShow.style.display = 'none';
    if (iconHide) iconHide.style.display = 'inline';
  } else {
    campo.type = 'password';
    if (iconShow) iconShow.style.display = 'inline';
    if (iconHide) iconHide.style.display = 'none';
  }
}
 
document.addEventListener('DOMContentLoaded', () => {
  const msgInput = document.getElementById('msg');
  if (msgInput) {
    msgInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') enviar();
    });
  }
 
  const passInput = document.getElementById('pass');
  if (passInput) {
    passInput.addEventListener('keydown', e => {
      if (e.key === 'Enter') entrar();
    });
  }
});