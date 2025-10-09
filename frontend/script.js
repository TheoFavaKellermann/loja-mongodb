const API_URL = "http://localhost:3000";

/* ---------------- CLIENTES ---------------- */
async function carregarClientes() {
  const res = await fetch(`${API_URL}/clientes`);
  const clientes = await res.json();
  const lista = document.getElementById("listaClientes");
  const select = document.getElementById("clientePedido");
  lista.innerHTML = "";
  select.innerHTML = "<option value=''>Selecione um cliente</option>";
  clientes.forEach(c => {
    lista.innerHTML += <li>${c.nome} - ${c.email}</li>;
    select.innerHTML += <option value="${c._id}">${c.nome}</option>;
  });
}

document.getElementById("formCliente").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nome = document.getElementById("nomeCliente").value;
  const email = document.getElementById("emailCliente").value;
  const telefone = document.getElementById("telCliente").value;
  await fetch(`${API_URL}/clientes`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome, email, telefone, data_cadastro: new Date(), ativo: true })
  });
  e.target.reset();
  carregarClientes();
});

/* ---------------- PRODUTOS ---------------- */
async function carregarProdutos() {
  const res = await fetch(`${API_URL}/produtos`);
  const produtos = await res.json();
  const lista = document.getElementById("listaProdutos");
  const selectPedido = document.getElementById("produtoPedido");
  const selectEntrada = document.getElementById("produtoEntrada");
  lista.innerHTML = "";
  selectPedido.innerHTML = "<option value=''>Selecione um produto</option>";
  selectEntrada.innerHTML = "<option value=''>Selecione um produto</option>";
  produtos.forEach(p => {
    lista.innerHTML += <li>${p.nome} - R$${p.preco.toFixed(2)} (Estoque: ${p.estoque})</li>;
    selectPedido.innerHTML += <option value="${p._id}">${p.nome}</option>;
    selectEntrada.innerHTML += <option value="${p._id}">${p.nome}</option>;
  });
}

document.getElementById("formProduto").addEventListener("submit", async (e) => {
  e.preventDefault();
  const nome = document.getElementById("nomeProduto").value;
  const preco = parseFloat(document.getElementById("precoProduto").value);
  const estoque = parseInt(document.getElementById("estoqueProduto").value);
  await fetch(`${API_URL}/produtos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ nome, preco, estoque, data_cadastro: new Date(), ativo: true })
  });
  e.target.reset();
  carregarProdutos();
});

/* ---------------- ENTRADA MANUAL DE ESTOQUE ---------------- */
document.getElementById("formEntradaEstoque").addEventListener("submit", async (e) => {
  e.preventDefault();
  const produto_id = document.getElementById("produtoEntrada").value;
  const quantidade = parseInt(document.getElementById("quantidadeEntrada").value);
  const res = await fetch(`${API_URL}/entradaEstoque`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ produto_id, quantidade })
  });
  const data = await res.json();
  if (res.ok) {
    alert(data.message);
    e.target.reset();
    carregarProdutos();
    carregarMovimentos();
  } else {
    alert("Erro: " + data.error);
  }
});

/* ---------------- PEDIDOS ---------------- */
document.getElementById("formPedido").addEventListener("submit", async (e) => {
  e.preventDefault();
  const cliente_id = document.getElementById("clientePedido").value;
  const produto_id = document.getElementById("produtoPedido").value;
  const quantidade = parseInt(document.getElementById("qtdPedido").value);
  const res = await fetch(`${API_URL}/pedidos`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ cliente_id, produto_id, quantidade })
  });
  const data = await res.json();
  if (res.ok) {
    alert(data.message);
    e.target.reset();
    carregarPedidos();
    carregarProdutos();
    carregarMovimentos();
  } else {
    alert("Erro: " + data.error);
  }
});

/* ---------------- CONSULTA DE PEDIDOS ---------------- */
async function carregarPedidos() {
  const res = await fetch(`${API_URL}/pedidos`);
  const pedidos = await res.json();
  const lista = document.getElementById("listaPedidos");
  lista.innerHTML = "";
  pedidos.forEach(p => {
    const dataPedido = new Date(p.data_pedido);
    lista.innerHTML += <li>${dataPedido.toLocaleString()} - ${p.cliente_nome} comprou ${p.quantidade}x ${p.produto_nome}</li>;
  });
}

/* ---------------- MOVIMENTOS DE ESTOQUE ---------------- */
async function carregarMovimentos() {
  const res = await fetch(`${API_URL}/movimentos`);
  const movimentos = await res.json();
  const lista = document.getElementById("listaMovimentos");
  lista.innerHTML = "";
  movimentos.forEach(m => {
    const data = new Date(m.data);
    lista.innerHTML += <li>[${data.toLocaleString()}] ${m.tipo.toUpperCase()} - ${m.quantidade} (Produto ${m.produto_id}) → ${m.descricao}</li>;
  });
}

/* ---------------- INICIALIZAÇÃO ---------------- */
carregarClientes();
carregarProdutos();
carregarPedidos();
carregarMovimentos();


