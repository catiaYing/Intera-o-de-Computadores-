// Função para mudar de ecrã
function showScreen(screenId) {
  const screens = document.querySelectorAll('.screen');
  screens.forEach(screen => {
    screen.classList.remove('active');
  });

  const erroPassword = document.getElementById('erro-password');
  if (erroPassword) {
    erroPassword.hidden = true;
  }

  const targetScreen = document.getElementById(screenId);
  if (targetScreen) {
    targetScreen.classList.add('active');
  } else {
    console.error("Ecrã inválido:", screenId);
  }
}

// Login
function handleLogin(event) {
  event.preventDefault();
  document.getElementById('login-formulario').reset();

  // Mudar para ecrã principal (abre com o perfil predefinido da Ana Santos)
  window.location.href = '../home.html';
}

// Criar conta
function handleRegister(event) {
  event.preventDefault();

  const nome = document.getElementById('nome-utilizador').value.trim();
  const handleBruto = document.getElementById('handle-utilizador').value.trim();
  const password = document.getElementById('password-utilizador').value;
  const confirmarPassword = document.getElementById('confirmar-password').value;
  const erroPassword = document.getElementById('erro-password');

  if (password !== confirmarPassword) {
    erroPassword.textContent = "As palavras-passe não coincidem.";
    erroPassword.hidden = false;
    document.getElementById('confirmar-password').focus();
    return;
  }

  erroPassword.hidden = true;

  const handle = handleBruto.replace(/^@/, '');
  document.getElementById('mensagem-sucesso').innerText =
    `${nome} (@${handle}), a tua conta foi criada com sucesso`;

  showScreen('ecra-sucesso');
  document.getElementById('registo-formulario').reset();
}

// Recuperar password
function handleRecovery(event) {
  event.preventDefault();
  const email = document.getElementById('email-recuperacao').value;
  alert(`Enviámos as instruções para ${email}.`);
  showScreen('ecra-login');
  document.getElementById('recuperacao-formulario').reset();
}