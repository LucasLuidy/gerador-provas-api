import prisma from "../config/database.js";

/**
 * Controller de matérias
 * Responsável por criar, listar e buscar matérias.
 */

// CREATE - Criar uma matéria
export const create = async (req, res) => {
  try {
    const { nome, professorId } = req.body;

    if (!nome || professorId === undefined) {
      return res.status(400).json({
        success: false,
        message: "Nome e professorId são obrigatórios",
      });
    }

    const professorIdNumber = Number(professorId);

    if (!Number.isInteger(professorIdNumber) || professorIdNumber <= 0) {
      return res.status(400).json({
        success: false,
        message: "professorId deve ser um número inteiro positivo",
      });
    }

    const professor = await prisma.user.findUnique({
      where: {
        id: professorIdNumber,
      },
    });

    if (!professor) {
      return res.status(404).json({
        success: false,
        message: `Professor com ID ${professorIdNumber} não encontrado`,
      });
    }

    const novaMateria = await prisma.subject.create({
      data: {
        nome,
        professorId: professorIdNumber,
      },
      select: {
        id: true,
        nome: true,
        ativa: true,
        createdAt: true,
        professor: {
          select: {
            id: true,
            nome: true,
            email: true,
            papel: true,
            foto: true,
          },
        },
      },
    });

    return res.status(201).json({
      success: true,
      message: "Matéria criada com sucesso",
      data: novaMateria,
    });
  } catch (error) {
    console.error("Erro ao criar matéria:", error);

    return res.status(500).json({
      success: false,
      message: "Erro ao criar matéria",
    });
  }
};

// READ - Listar todas as matérias
export const getAll = async (req, res) => {
  try {
    const materias = await prisma.subject.findMany({
      select: {
        id: true,
        nome: true,
        ativa: true,
        createdAt: true,
        professor: {
          select: {
            id: true,
            nome: true,
            email: true,
            papel: true,
            foto: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return res.status(200).json({
      success: true,
      data: materias,
      total: materias.length,
    });
  } catch (error) {
    console.error("Erro ao listar matérias:", error);

    return res.status(500).json({
      success: false,
      message: "Erro ao listar matérias",
    });
  }
};

// READ - Buscar uma matéria pelo ID
export const getById = async (req, res) => {
  try {
    const subjectId = Number(req.params.id);

    if (!Number.isInteger(subjectId) || subjectId <= 0) {
      return res.status(400).json({
        success: false,
        message: "ID inválido. Deve ser um número inteiro positivo",
      });
    }

    const materia = await prisma.subject.findUnique({
      where: {
        id: subjectId,
      },
      select: {
        id: true,
        nome: true,
        ativa: true,
        createdAt: true,
        professor: {
          select: {
            id: true,
            nome: true,
            email: true,
            papel: true,
            foto: true,
          },
        },
      },
    });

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
    console.error("Erro ao buscar matéria:", error);

    return res.status(500).json({
      success: false,
      message: "Erro ao buscar matéria",
    });
  }
};
