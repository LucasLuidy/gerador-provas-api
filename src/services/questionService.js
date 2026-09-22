import prisma from "../config/database.js";

const publicUserSelect = {
  id: true,
  nome: true,
  email: true,
  papel: true,
  foto: true,
};

const publicSubjectSelect = {
  id: true,
  nome: true,
  ativa: true,
};

const publicQuestionSelect = {
  id: true,
  enunciado: true,
  dificuldade: true,
  respostaCorreta: true,
  ativa: true,
  createdAt: true,
  subject: { select: publicSubjectSelect },
  author: { select: publicUserSelect },
};

export async function getAllQuestions() {
  return prisma.question.findMany({
    select: publicQuestionSelect,
    orderBy: { createdAt: "desc" },
  });
}

export async function getQuestionById(id) {
  return prisma.question.findUnique({
    where: { id },
    select: publicQuestionSelect,
  });
}

export async function createQuestion(data) {
  const subject = await prisma.subject.findUnique({
    where: { id: data.subjectId },
    select: { id: true },
  });

  if (!subject) {
    return {
      ok: false,
      reason: "SUBJECT_NOT_FOUND",
    };
  }

  const author = await prisma.user.findUnique({
    where: { id: data.authorId },
    select: { id: true },
  });

  if (!author) {
    return {
      ok: false,
      reason: "AUTHOR_NOT_FOUND",
    };
  }

  const question = await prisma.question.create({
    data,
    select: publicQuestionSelect,
  });

  return {
    ok: true,
    data: question,
  };
}

export async function updateQuestion(id, changes) {
  const existingQuestion = await prisma.question.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingQuestion) {
    return {
      ok: false,
      reason: "NOT_FOUND",
    };
  }

  if (Object.hasOwn(changes, "subjectId")) {
    const subject = await prisma.subject.findUnique({
      where: { id: changes.subjectId },
      select: { id: true },
    });

    if (!subject) {
      return {
        ok: false,
        reason: "SUBJECT_NOT_FOUND",
      };
    }
  }

  if (Object.hasOwn(changes, "authorId")) {
    const author = await prisma.user.findUnique({
      where: { id: changes.authorId },
      select: { id: true },
    });

    if (!author) {
      return {
        ok: false,
        reason: "AUTHOR_NOT_FOUND",
      };
    }
  }

  const question = await prisma.question.update({
    where: { id },
    data: changes,
    select: publicQuestionSelect,
  });

  return {
    ok: true,
    data: question,
  };
}

export async function deleteQuestion(id) {
  const existingQuestion = await prisma.question.findUnique({
    where: { id },
    select: { id: true },
  });

  if (!existingQuestion) {
    return {
      ok: false,
      reason: "NOT_FOUND",
    };
  }

  const question = await prisma.question.delete({
    where: { id },
    select: publicQuestionSelect,
  });

  return {
    ok: true,
    data: question,
  };
}
