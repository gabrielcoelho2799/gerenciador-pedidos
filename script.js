let itens = [];
let proximoId = 1;
let filtroCategoria = "Todos";
let filtroStatus = "Todos";
let idNovo = null;
let idAlterado = null;
const TEMPO_SAIDA = 280;


const formulario = document.getElementById("form-item");
const campoNome = document.getElementById("nome-item");
const campoCategoria = document.getElementById("categoria-item");
const mensagemErro = document.getElementById("mensagem-erro");

const lista = document.getElementById("lista");
const mensagemVazia = document.getElementById("vazio");

const contTotal = document.getElementById("cont-total");
const contPendentes = document.getElementById("cont-pendentes");
const contConcluidos = document.getElementById("cont-concluidos");

const botoesCategoria = document.querySelectorAll("[data-categoria]");
const botoesStatus = document.querySelectorAll("[data-status]");

const btnDesfazer = document.getElementById("btn-desfazer");
const btnLimpar = document.getElementById("btn-limpar");

function obterItensFiltrados() {
  return itens.filter((item) => {
    const passaCategoria = filtroCategoria === "Todos" || item.categoria === filtroCategoria;
    const passaStatus = filtroStatus === "Todos" || item.status === filtroStatus;
    return passaCategoria && passaStatus;
  });
}

function calcularTotais() {
  return {
    total: itens.length,
    pendentes: itens.filter((item) => item.status === "Pendente").length,
    concluidos: itens.filter((item) => item.status === "Concluído").length,
  };
}

function atualizarContadores() {
  const totais = calcularTotais();
  contTotal.textContent = totais.total;
  contPendentes.textContent = totais.pendentes;
  contConcluidos.textContent = totais.concluidos;
}

function criarElementoItem(item, animacoes) {
  const li = document.createElement("li");
  li.className = "item cat-" + item.categoria.toLowerCase();
  li.dataset.id = item.id; // vira data-id="..." no HTML

  const concluido = item.status === "Concluído";

  if (item.id === idNovo) {
    li.classList.add("novo");
    animacoes.push(() => li.classList.remove("novo"));
  }

  if (item.id === idAlterado) {
    li.classList.toggle("concluido", !concluido);
    animacoes.push(() => li.classList.toggle("concluido", concluido));
  } else {
    li.classList.toggle("concluido", concluido);
  }

  const info = document.createElement("div");
  info.className = "item-info";

  const nome = document.createElement("span");
  nome.className = "item-nome";
  nome.textContent = item.nome;

  const categoria = document.createElement("span");
  categoria.className = "item-categoria";
  categoria.textContent = item.categoria;

  info.append(nome, categoria);

  const btnStatus = document.createElement("button");
  btnStatus.type = "button";
  btnStatus.className = "btn-status";
  btnStatus.dataset.acao = "alternar";
  btnStatus.textContent = item.status;
  btnStatus.title = "Clique para alternar o status";

  // Botão de remover
  const btnRemover = document.createElement("button");
  btnRemover.type = "button";
  btnRemover.className = "btn-remover";
  btnRemover.dataset.acao = "remover";
  btnRemover.textContent = "×";
  btnRemover.setAttribute("aria-label", "Remover " + item.nome);

  li.append(info, btnStatus, btnRemover);
  return li;
}

function render() {
  const visiveis = obterItensFiltrados();
  const animacoes = [];

  lista.innerHTML = ""; 


  visiveis.forEach((item) => {
    lista.appendChild(criarElementoItem(item, animacoes));
  });


  void lista.offsetWidth;

  animacoes.forEach((executar) => executar());
  idNovo = null;
  idAlterado = null;


  if (itens.length === 0) {
    mensagemVazia.textContent = "Nenhum item ainda. Adicione o primeiro pedido acima.";
    mensagemVazia.hidden = false;
  } else if (visiveis.length === 0) {
    mensagemVazia.textContent = "Nenhum item encontrado com esses filtros.";
    mensagemVazia.hidden = false;
  } else {
    mensagemVazia.hidden = true;
  }

  atualizarContadores();
}


function atualizarBotoesFiltro() {
  botoesCategoria.forEach((botao) => {
    botao.classList.toggle("ativo", botao.dataset.categoria === filtroCategoria);
  });
  botoesStatus.forEach((botao) => {
    botao.classList.toggle("ativo", botao.dataset.status === filtroStatus);
  });
}


function adicionarItem(nome, categoria) {
  const novoItem = {
    id: proximoId++, 
    nome: nome,
    categoria: categoria,
    status: "Pendente",
  };

  itens.push(novoItem); 
  idNovo = novoItem.id;

  const escondido = !obterItensFiltrados().some((item) => item.id === novoItem.id);
  if (escondido) {
    filtroCategoria = "Todos";
    filtroStatus = "Todos";
    atualizarBotoesFiltro();
  }

  render();
}


function alternarStatus(id) {
  itens = itens.map((item) => {
    if (item.id === id) {
      const novoStatus = item.status === "Pendente" ? "Concluído" : "Pendente";
      return { ...item, status: novoStatus }; 
    }
    return item;
  });
  idAlterado = id;
  render();
}


function removerItem(id, elementoLi) {
  elementoLi.classList.add("saindo");

  setTimeout(() => {
    itens = itens.filter((item) => item.id !== id);
    render();
  }, TEMPO_SAIDA);
}


function mostrarErro(mostrar) {
  mensagemErro.hidden = !mostrar;
}

formulario.addEventListener("submit", (evento) => {
  evento.preventDefault(); 

  const nome = campoNome.value.trim(); 

  if (nome === "") {
    mostrarErro(true);
    campoNome.focus();
    return; 
  }

  mostrarErro(false);
  adicionarItem(nome, campoCategoria.value);

  campoNome.value = ""; 
  campoNome.focus(); 
});


campoNome.addEventListener("keydown", (evento) => {
  if (evento.key === "Escape") {
    campoNome.value = "";
    mostrarErro(false);
  }
});


campoNome.addEventListener("input", () => mostrarErro(false));


botoesCategoria.forEach((botao) => {
  botao.addEventListener("click", () => {
    filtroCategoria = botao.dataset.categoria;
    atualizarBotoesFiltro();
    render();
  });
});

botoesStatus.forEach((botao) => {
  botao.addEventListener("click", () => {
    filtroStatus = botao.dataset.status;
    atualizarBotoesFiltro();
    render();
  });
});


lista.addEventListener("click", (evento) => {
  const botao = evento.target.closest("button[data-acao]");
  if (!botao) return;
  const li = botao.closest("li");
  const id = Number(li.dataset.id); 

  if (botao.dataset.acao === "alternar") {
    alternarStatus(id);
  } else if (botao.dataset.acao === "remover") {
    removerItem(id, li);
  }
});


btnDesfazer.addEventListener("click", () => {
  itens.pop(); 
  render();
});


btnLimpar.addEventListener("click", () => {
  itens = itens.filter((item) => item.status !== "Concluído");
  render();
});

render();
