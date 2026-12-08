// 1. CAPTURA DOS ELEMENTOS DO DOM
const form = document.getElementById('formulario-endereco');
const campoCep = document.getElementById('campo-cep');
const botaoBuscar = document.getElementById('botao-buscar');
const botaoConcluir = document.querySelector('.botao-sucesso');
const mensagemStatus = document.getElementById('mensagem-status');
const campoLogradouro = document.getElementById('campo-logradouro');
const campoBairro = document.getElementById('campo-bairro');
const campoCidade = document.getElementById('campo-cidade');
const campoEstado = document.getElementById('campo-estado');
const campoNumero = document.getElementById('campo-numero');
const campoComplemento = document.getElementById('campo-complemento');

// DESAFIO 1: Máscara automática de CEP (coloca o hífen 00000-000 enquanto digita)
campoCep.addEventListener('input', (evento) => {
  let valor = evento.target.value.replace(/\D/g, '');
  if (valor.length > 5) {
    valor = valor.replace(/^(\d{5})(\d)/, '$1-$2');
  }
  evento.target.value = valor;
});

// 2. ESCUTA DO EVENTO DE SUBMISSÃO (BUSCAR CEP)
form.addEventListener('submit', async (evento) => {
  evento.preventDefault();
  mensagemStatus.textContent = '';
  mensagemStatus.className = 'mensagem';

  const cepLimpo = campoCep.value.replace(/\D/g, '');

  if (cepLimpo.length !== 8) {
    exibirMensagem('O CEP informado deve conter exatamente 8 dígitos.', 'erro');
    limparCamposEndereco();
    return;
  }

  const url = `https://viacep.com.br/ws/${cepLimpo}/json/`;

  // DESAFIO 2: Desativa o botão enquanto busca para evitar cliques duplos
  botaoBuscar.disabled = true;

  try {
    exibirMensagem('Consultando CEP nos servidores...', 'carregando');
    const resposta = await fetch(url);
    if (!resposta.ok) throw new Error(`HTTP ${resposta.status}`);
    const dados = await resposta.json();

    if (dados.erro) {
      exibirMensagem('CEP não encontrado na base de dados nacional.', 'erro');
      limparCamposEndereco();
      return;
    }

    campoLogradouro.value = dados.logradouro;
    campoBairro.value = dados.bairro;
    campoCidade.value = dados.localidade;
    campoEstado.value = dados.uf;
    mensagemStatus.textContent = '';
    campoNumero.focus();
  } catch (erro) {
    console.error('Falha de conexão com a API:', erro);
    exibirMensagem('Não foi possível consultar o CEP. Verifique sua conexão e tente novamente.', 'erro');
    limparCamposEndereco();
  } finally {
    // Reativa o botão quando a busca termina (dando certo ou errado)
    botaoBuscar.disabled = false;
  }
});

// DESAFIO 3: Faz o botão verde "Concluir Cadastro" funcionar
botaoConcluir.addEventListener('click', () => {
  if (!campoLogradouro.value || !campoNumero.value.trim()) {
    exibirMensagem('Busque um CEP válido e preencha o número antes de concluir.', 'erro');
    return;
  }

  const comp = campoComplemento.value.trim() ? ` - ${campoComplemento.value.trim()}` : '';
  alert(
    `Cadastro concluído!\nEndereço: ${campoLogradouro.value}, nº ${campoNumero.value}${comp}\n${campoBairro.value} - ${campoCidade.value}/${campoEstado.value}`
  );
});

function limparCamposEndereco() {
  campoLogradouro.value = '';
  campoBairro.value = '';
  campoCidade.value = '';
  campoEstado.value = '';
}

function exibirMensagem(texto, tipo) {
  mensagemStatus.textContent = texto;
  mensagemStatus.className = `mensagem ${tipo}`;
}