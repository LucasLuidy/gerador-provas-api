import * as subjectService from "../services/subjectService.js";

function toPositiveInt(value) {
  const number = Number(value);
  return Number.isInteger(number) && number > 0 ? number : null;
}

function internalError(res, operation, error) {
  console.error(`Erro ao ${operation} matéria:`, error);

  return res.status(500).json({
    success: false,
    message: `Erro ao ${operation} matéria`,
  });
}

export const create = async (req, res) => {
  try {
    const { nome, professorId, ativa } = req.body;
    const professorIdNumber = toPositiveInt(professorId);

    if (typeof nome !== "string" || !nome.trim() || !professorIdNumber) {
      return res.status(400).json({
        success: false,
        message: "Nome e professorId válido são obrigatórios",
      });
    }

    if (ativa !== undefined && typeof ativa !== "boolean") {
      return res.status(400).json({
        success: false,
        message: "O campo ativa deve ser booleano",
      });
    }

    const result = await subjectService.createSubject({
      nome: nome.trim(),
      professorId: professorIdNumber,
      ativa: ativa ?? true,
    });

    if (!result.ok && result.reason === "PROFESSOR_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: `Professor com ID ${professorIdNumber} não encontrado`,
      });
    }

    return res.status(201).json({
      success: true,
      message: "Matéria criada com sucesso",
      data: result.data,
    });
  } catch (error) {
    return internalError(res, "criar", error);
  }
};

export const getAll = async (_req, res) => {
  try {
    const materias = await subjectService.getAllSubjects();

    return res.status(200).json({
      success: true,
      data: materias,
      total: materias.length,
    });
  } catch (error) {
    return internalError(res, "listar", error);
  }
};

export const getById = async (req, res) => {
  try {
    const subjectId = toPositiveInt(req.params.id);

    if (!subjectId) {
      return res.status(400).json({
        success: false,
        message: "ID inválido. Deve ser um número inteiro positivo",
      });
    }

    const materia = await subjectService.getSubjectById(subjectId);

    if (!materia) {
      return res.status(404).json({
        success: false,
        message: `Matéria com ID ${subjectId} não encontrada`,
      });
    }

    return res.status(200).json({
      success: true,
      data: materia,
    });
  } catch (error) {
    return internalError(res, "buscar", error);
  }
};

export const update = async (req, res) => {
  try {
    const subjectId = toPositiveInt(req.params.id);

    if (!subjectId) {
      return res.status(400).json({
        success: false,
        message: "ID inválido. Deve ser um número inteiro positivo",
      });
    }

    const allowedFields = ["nome", "professorId", "ativa"];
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
          "Informe pelo menos um campo válido: nome, professorId ou ativa",
      });
    }

    const data = {};

    if (Object.hasOwn(req.body, "nome")) {
      if (typeof req.body.nome !== "string" || !req.body.nome.trim()) {
        return res.status(400).json({
          success: false,
          message: "Nome deve ser um texto não vazio",
        });
      }

      data.nome = req.body.nome.trim();
    }

    if (Object.hasOwn(req.body, "professorId")) {
      const professorIdNumber = toPositiveInt(req.body.professorId);

      if (!professorIdNumber) {
        return res.status(400).json({
          success: false,
          message: "professorId deve ser um número inteiro positivo",
        });
      }

      data.professorId = professorIdNumber;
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

    const result = await subjectService.updateSubject(subjectId, data);

    if (!result.ok && result.reason === "NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: `Matéria com ID ${subjectId} não encontrada`,
      });
    }

    if (!result.ok && result.reason === "PROFESSOR_NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: `Professor com ID ${data.professorId} não encontrado`,
      });
    }

    return res.status(200).json({
      success: true,
      message: "Matéria atualizada com sucesso",
      data: result.data,
    });
  } catch (error) {
    return internalError(res, "atualizar", error);
  }
};

export const remove = async (req, res) => {
  try {
    const subjectId = toPositiveInt(req.params.id);

    if (!subjectId) {
      return res.status(400).json({
        success: false,
        message: "ID inválido. Deve ser um número inteiro positivo",
      });
    }

    const result = await subjectService.deleteSubject(subjectId);

    if (!result.ok && result.reason === "NOT_FOUND") {
      return res.status(404).json({
        success: false,
        message: `Matéria com ID ${subjectId} não encontrada`,
      });
    }

    if (!result.ok && result.reason === "SUBJECT_IN_USE") {
      return res.status(409).json({
        success: false,
        message: "Não é possível remover uma matéria com questões vinculadas",
      });
    }

    return res.status(200).json({
      success: true,
      message: "Matéria removida com sucesso",
      data: result.data,
    });
  } catch (error) {
    return internalError(res, "remover", error);
  }
};
