require("dotenv").config();
const express = require("express");
const cors = require("cors");
const { MongoClient, ObjectId } = require("mongodb");

const app = express();
app.use(cors());
app.use(express.json());

const uri = process.env.MONGO_URI;
const dbName = process.env.DB_NAME;
const client = new MongoClient(uri);
let db;

client.connect()
  .then(() => {
    db = client.db(dbName);
    console.log("✅ Conectado ao MongoDB Atlas");
  })
  .catch(err => {
    console.error("❌ Erro ao conectar ao MongoDB:", err);
  });

/* ---------------- CLIENTES ---------------- */
app.post("/clientes", async (req, res) => {
  try {
    const result = await db.collection("clientes").insertOne(req.body);
    res.json({ insertedId: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/clientes", async (req, res) => {
  try {
    const clientes = await db.collection("clientes").find().toArray();
    res.json(clientes);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------------- PRODUTOS ---------------- */
app.post("/produtos", async (req, res) => {
  try {
    const result = await db.collection("produtos").insertOne(req.body);

    // Movimento de entrada inicial
    await db.collection("estoque_movimentos").insertOne({
      produto_id: result.insertedId,
      tipo: "entrada",
      quantidade: req.body.estoque,
      data: new Date(),
      descricao: "Cadastro inicial de produto"
    });

    res.json({ insertedId: result.insertedId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/produtos", async (req, res) => {
  try {
    const produtos = await db.collection("produtos").find().toArray();
    res.json(produtos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------------- ENTRADA MANUAL DE ESTOQUE ---------------- */
app.post("/entradaEstoque", async (req, res) => {
  try {
    const { produto_id, quantidade } = req.body;

    // Atualizar estoque
    await db.collection("produtos").updateOne(
      { _id: new ObjectId(produto_id) },
      { $inc: { estoque: quantidade } }
    );

    // Registrar movimento
    await db.collection("estoque_movimentos").insertOne({
      produto_id: new ObjectId(produto_id),
      tipo: "entrada",
      quantidade,
      data: new Date(),
      descricao: "Entrada manual de estoque"
    });

    res.json({ message: "Estoque atualizado com sucesso!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------------- PEDIDOS ---------------- */
app.post("/pedidos", async (req, res) => {
  try {
    const { cliente_id, produto_id, quantidade } = req.body;

    const produto = await db.collection("produtos").findOne({ _id: new ObjectId(produto_id) });
    if (!produto) return res.status(400).json({ error: "Produto não encontrado" });
    if (produto.estoque < quantidade) return res.status(400).json({ error: "Estoque insuficiente" });

    const pedido = {
      cliente_id,
      produto_id,
      quantidade,
      data_pedido: new Date(),
      status: "Novo"
    };
    const result = await db.collection("pedidos").insertOne(pedido);

    // Atualizar estoque
    await db.collection("produtos").updateOne(
      { _id: new ObjectId(produto_id) },
      { $inc: { estoque: -quantidade } }
    );

    // Registrar movimento de saída
    await db.collection("estoque_movimentos").insertOne({
      produto_id: new ObjectId(produto_id),
      tipo: "saida",
      quantidade,
      data: new Date(),
      descricao: `Venda vinculada ao pedido ${result.insertedId}`
    });

    res.json({ insertedId: result.insertedId, message: "Pedido criado, estoque atualizado e movimento registrado!" });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/pedidos", async (req, res) => {
  try {
    const pedidos = await db.collection("pedidos").find().toArray();
    const clientes = await db.collection("clientes").find().toArray();
    const produtos = await db.collection("produtos").find().toArray();

    const pedidosCompletos = pedidos.map(p => {
      const cliente = clientes.find(c => c._id.toString() === p.cliente_id);
      const produto = produtos.find(pr => pr._id.toString() === p.produto_id);
      return {
        ...p,
        cliente_nome: cliente ? cliente.nome : "Cliente não encontrado",
        produto_nome: produto ? produto.nome : "Produto não encontrado"
      };
    });

    res.json(pedidosCompletos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------------- MOVIMENTOS DE ESTOQUE ---------------- */
app.get("/movimentos", async (req, res) => {
  try {
    const movimentos = await db.collection("estoque_movimentos").find().sort({ data: -1 }).toArray();
    res.json(movimentos);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

/* ---------------- INICIALIZAÇÃO DO SERVIDOR ---------------- */
const PORT = 3000;
app.listen(PORT, () => console.log(`🚀 Servidor rodando em http://localhost:${PORT}`));


/* ---------------- PRODUTOS ---------------- */
app.post("/produtos", async (req, res) => {
    try {
      const result = await db.collection("produtos").insertOne(req.body);
  
      // Movimento de entrada inicial
      await db.collection("estoque_movimentos").insertOne({
        produto_id: result.insertedId,
        tipo: "entrada",
        quantidade: req.body.estoque,
        data: new Date(),
        descricao: "Cadastro inicial de produto"
      });
  
      res.json({ insertedId: result.insertedId });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  app.get("/produtos", async (req, res) => {
    try {
      const produtos = await db.collection("produtos").find().toArray();
      res.json(produtos);
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });
  
  /* ---------------- ENTRADA MANUAL DE ESTOQUE ---------------- */
  app.post("/entradaEstoque", async (req, res) => {
    try {
      const { produto_id, quantidade } = req.body;
  
      // Atualizar estoque
      await db.collection("produtos").updateOne(
        { _id: new ObjectId(produto_id) },
        { $inc: { estoque: quantidade } }
      );
  
      // Registrar movimento
      await db.collection("estoque_movimentos").insertOne({
        produto_id: new ObjectId(produto_id),
        tipo: "entrada",
        quantidade,
        data: new Date(),
        descricao: "Entrada manual de estoque"
      });
  
      res.json({ message: "Estoque atualizado com sucesso!" });
    } catch (err) {
      res.status(500).json({ error: err.message });
    }
  });