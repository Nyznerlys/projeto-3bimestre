// src/index.js
import express from "express";
import cors from "cors";
import dotenv from "dotenv";
import prisma from "./db.js";

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Healthcheck
app.get("/", (_req, res) => res.json({ ok: true, service: "API 3º Bimestre" }));

/* =========================================================
   USERS (auxiliar para vincular Store)
   ========================================================= */
app.post("/users", async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const user = await prisma.user.create({ data: { name, email, password } });
    res.status(201).json(user);
  } catch (e) {
    if (e.code === "P2002") return res.status(409).json({ error: "E-mail já cadastrado" });
    res.status(400).json({ error: e.message });
  }
});

app.get("/users", async (_req, res) => {
  try {
    const users = await prisma.user.findMany({ include: { store: true } });
    res.json(users);
  } catch {
    res.status(500).json({ error: "Erro ao listar usuários" });
  }
});

/* =========================================================
   STORES (1–1 com User)
   - POST /stores (name, userId)
   - GET /stores/:id (include user + products)
   - PUT /stores/:id
   - DELETE /stores/:id
   ========================================================= */
app.post("/stores", async (req, res) => {
  try {
    const { name, userId } = req.body;
    const store = await prisma.store.create({
      data: { name, userId: Number(userId) }
    });
    res.status(201).json(store);
  } catch (e) {
    if (e.code === "P2002") return res.status(409).json({ error: "Este usuário já possui uma loja" });
    res.status(400).json({ error: e.message });
  }
});

app.get("/stores/:id", async (req, res) => {
  try {
    const store = await prisma.store.findUnique({
      where: { id: Number(req.params.id) },
      include: { user: true, products: true } // include exigido
    });
    if (!store) return res.status(404).json({ error: "Loja não encontrada" });
    res.json(store);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put("/stores/:id", async (req, res) => {
  try {
    const store = await prisma.store.update({
      where: { id: Number(req.params.id) },
      data: req.body
    });
    res.json(store);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.delete("/stores/:id", async (req, res) => {
  try {
    await prisma.store.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/* =========================================================
   PRODUCTS (1–N com Store)
   - POST /products (name, price, storeId)
   - GET /products (include store + user)
   - GET /products/:id (include store + user)
   - PUT /products/:id
   - DELETE /products/:id
   ========================================================= */
app.post("/products", async (req, res) => {
  try {
    const { name, price, storeId } = req.body;
    const product = await prisma.product.create({
      data: { name, price: Number(price), storeId: Number(storeId) }
    });
    res.status(201).json(product);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get("/products", async (_req, res) => {
  try {
    const products = await prisma.product.findMany({
      include: { store: { include: { user: true } } } // include exigido
    });
    res.json(products);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.get("/products/:id", async (req, res) => {
  try {
    const product = await prisma.product.findUnique({
      where: { id: Number(req.params.id) },
      include: { store: { include: { user: true } } }
    });
    if (!product) return res.status(404).json({ error: "Produto não encontrado" });
    res.json(product);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.put("/products/:id", async (req, res) => {
  try {
    const product = await prisma.product.update({
      where: { id: Number(req.params.id) },
      data: req.body
    });
    res.json(product);
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

app.delete("/products/:id", async (req, res) => {
  try {
    await prisma.product.delete({ where: { id: Number(req.params.id) } });
    res.status(204).send();
  } catch (e) {
    res.status(400).json({ error: e.message });
  }
});

/* =========================================================
   SERVER
   ========================================================= */
const PORT = process.env.PORT || 3000;
app.listen(PORT, () => console.log(`🚀 http://localhost:${PORT}`));

// rota de status opcional
app.get("/status", (_req, res) => res.json({ message: "API Online" }));