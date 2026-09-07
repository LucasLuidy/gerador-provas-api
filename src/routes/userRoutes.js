import express from "express";
import * as userController from "../controllers/userController.js";

const router = express.Router();

/**
 * Rotas de usuários
 * Endereço base: /users
 */

// Criar um usuário
router.post("/", userController.create);

// Listar todos os usuários
router.get("/", userController.getAll);

// Buscar um usuário pelo ID
router.get("/:id", userController.getById);

export default router;
