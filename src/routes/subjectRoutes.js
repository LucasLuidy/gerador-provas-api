import express from "express";
import * as subjectController from "../controllers/subjectController.js";

const router = express.Router();

/**
 * Rotas de matérias
 * Endereço base: /subjects
 */

// Criar uma matéria
router.post("/", subjectController.create);

// Listar todas as matérias
router.get("/", subjectController.getAll);

// Buscar uma matéria pelo ID
router.get("/:id", subjectController.getById);

export default router;
