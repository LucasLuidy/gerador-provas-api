import * as questionService from "../services/questionService.js";

function toPositiveInt(value) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
}

function internalError(res, operation, error) {
  console.error(`Erro ao ${operation} questão:`, error);

  return res.status(500).json({
    success: false,
    message: `Erro ao ${operation} questão`,
  });
}

export const create = async (req, res) => {
  try {
    const {
      enunciado,
      dificuldade,
      respostaCorreta,
      subjectId,
      authorId,
      ativa,
    } = req.body;

    const subjectIdNumber = toPositiveInt(subjectId);
    const authorIdNumber = toPositiveInt(authorId);
    const difficultyNumber = Number(dificuldade);

    if (
      typeof enunciado !== "string" ||
      !enunciado.trim() ||
      !subjectIdNumber ||
      !authorIdNumber ||
      !Number.isInteger(difficultyNumber) ||
      difficultyNumber < 1 ||
      difficultyNumber > 3
    ) {
      return res.status(400).json({
        success: false,
        message:
          "Enunciado, dificuldade entre 1 e 3, subjectId e authorId válidos são obrigatórios",
      });
    }

    if (
      respostaCorreta !== undefined &&
      respostaCorreta !== null &&
      typeof respostaCorreta !== "string"
    ) {
      return res.status(400).json({
        success: false,
        message: "respostaCorreta deve ser um texto ou nulo",
      });
    }

    if (ativa !== undefined && typeof ativa !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "O campo ativa deve ser booleano",
      });
    }

    const result = await questionService.createQuestion({
      enunciado: enunciado.trim(),
      dificuldade: difficultyNumber,
      respostaCorreta:
        typeof respostaCorreta === "string"
          ? respostaCorreta.trim() || null
          : null,
      subjectId: subjectIdNumber,
      authorId: authorIdNumber,
      ativa: ativa ?? true,
    });

    if (!result.ok && result.reason === "SUBJECT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: `Matéria com ID ${subjectIdNumber} não encontrada`,
      });
    }

    if (!result.ok && result.reason === "AUTHOR_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: `Autor com ID ${authorIdNumber} não encontrado`,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Questão criada com sucesso",
      data: result.data,
    });
  } catch (error) {
    return internalError(res, "criar", error);
  }
};

export const getAll = async (_req, res) => {
  try {
    const questoes = await questionService.getAllQuestions();

    return res.status(200).json({
      success: true,
      data: questoes,
      total: questoes.length,
    });
  } catch (error) {
    return internalError(res, "listar", error);
  }
};

export const getById = async (req, res) => {
  try {
    const questionId = toPositiveInt(req.params.id);

    if (!questionId) {
      return res.status(400).json({
        success: false,
        message: "ID inválido. Deve ser um número inteiro positivo",
      });
    }

    const questao = await questionService.getQuestionById(questionId);

    if (!questao) {
      return res.status(404).json({
        success: false,
        message: `Questão com ID ${questionId} não encontrada`,
      });
    }

    return res.status(200).json({
      success: true,
      data: questao,
    });
  } catch (error) {
    return internalError(res, "buscar", error);
  }
};

export const update = async (req, res) => {
  try {
    const questionId = toPositiveInt(req.params.id);

    if (!questionId) {
      return res.status(400).json({
        success: false,
        message: "ID inválido. Deve ser um número inteiro positivo",
      });
    }

    const allowedFields = [
      "enunciado",
      "dificuldade",
      "respostaCorreta",
      "subjectId",
      "authorId",
      "ativa",
    ];

    const receivedFields = Object.keys(req.body);
    const hasAllowedField = receivedFields.some((field) =>
      allowedFields.includes(field),
    );
    const hasUnknownField = receivedFields.some(
      (field) => !allowedFields.includes(field),
    );

    if (!hasAllowedField || hasUnknownField) {
      return res.status(400).json({
        success: false,
        message:
          "Informe pelo menos um campo válido da questão para atualização",
      });
    }

    const data = {};

    if (Object.hasOwn(req.body, "enunciado")) {
      if (
        typeof req.body.enunciado !== "string" ||
        !req.body.enunciado.trim()
      ) {
        return res.status(400).json({
          success: false,
          message: "Enunciado deve ser um texto não vazio",
        });
      }

      data.enunciado = req.body.enunciado.trim();
    }

    if (Object.hasOwn(req.body, "dificuldade")) {
      const difficultyNumber = Number(req.body.dificuldade);

      if (
        !Number.isInteger(difficultyNumber) ||
        difficultyNumber < 1 ||
        difficultyNumber > 3
      ) {
        return res.status(400).json({
          success: false,
          message: "Dificuldade deve ser um número inteiro entre 1 e 3",
        });
      }

      data.dificuldade = difficultyNumber;
    }

    if (Object.hasOwn(req.body, "respostaCorreta")) {
      if (
        req.body.respostaCorreta !== null &&
        typeof req.body.respostaCorreta !== "string"
      ) {
        return res.status(400).json({
          success: false,
          message: "respostaCorreta deve ser um texto ou nulo",
        });
      }

      data.respostaCorreta =
        typeof req.body.respostaCorreta === "string"
          ? req.body.respostaCorreta.trim() || null
          : null;
    }

    if (Object.hasOwn(req.body, "subjectId")) {
      const subjectIdNumber = toPositiveInt(req.body.subjectId);

      if (!subjectIdNumber) {
        return res.status(400).json({
          success: false,
          message: "subjectId deve ser um número inteiro positivo",
        });
      }

      data.subjectId = subjectIdNumber;
    }

    if (Object.hasOwn(req.body, "authorId")) {
      const authorIdNumber = toPositiveInt(req.body.authorId);

      if (!authorIdNumber) {
        return res.status(400).json({
          success: false,
          message: "authorId deve ser um número inteiro positivo",
        });
      }

      data.authorId = authorIdNumber;
    }

    if (Object.hasOwn(req.body, "ativa")) {
      if (typeof req.body.ativa !== "boolean") {
        return res.status(400).json({
          success: false,
          message: "O campo ativa deve ser booleano",
        });
      }

      data.ativa = req.body.ativa;
    }

    const result = await questionService.updateQuestion(questionId, data);

    if (!result.ok && result.reason === "NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: `Questão com ID ${questionId} não encontrada`,
      });
    }

    if (!result.ok && result.reason === "SUBJECT_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: `Matéria com ID ${data.subjectId} não encontrada`,
      });
    }

    if (!result.ok && result.reason === "AUTHOR_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: `Autor com ID ${data.authorId} não encontrado`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Questão atualizada com sucesso",
      data: result.data,
    });
  } catch (error) {
    return internalError(res, "atualizar", error);
  }
};

export const remove = async (req, res) => {
  try {
    const questionId = toPositiveInt(req.params.id);

    if (!questionId) {
      return res.status(400).json({
        success: false,
        message: "ID inválido. Deve ser um número inteiro positivo",
      });
    }

    const result = await questionService.deleteQuestion(questionId);

    if (!result.ok && result.reason === "NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: `Questão com ID ${questionId} não encontrada`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Questão removida com sucesso",
      data: result.data,
    });
  } catch (error) {
    return internalError(res, "remover", error);
  }
};
