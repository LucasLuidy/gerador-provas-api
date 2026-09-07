import express from "express";
import * as questionController from "../controllers/questionController.js";

const router = express.Router();

/**
 * Rotas de questões
 * Endereço base: /questions
 */

// Criar uma questão
router.post("/", questionController.create);

// Listar todas as questões
router.get("/", questionController.getAll);

// Buscar uma questão pelo ID
router.get("/:id", questionController.getById);

export default router;
