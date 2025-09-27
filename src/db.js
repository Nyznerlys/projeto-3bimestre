// src/db.js
import { PrismaClient } from "@prisma/client";

const prisma = new PrismaClient();

prisma.$connect()
  .then(() => console.log("✅ Conectado ao banco de dados!"))
  .catch((e) => console.error("❌ Erro ao conectar:", e.message));

export default prisma;