import { afterEach, describe, expect, it } from "vitest";
import request from "supertest";
import app from "../src/app.js";
import prisma from "../src/config/database.js";

const createdQuestionIds = [];
const createdSubjectIds = [];
const createdUserIds = [];

function uniqueEmail(label) {
  return `aula05-${label}-${Date.now()}-${Math.random()}@example.com`;
}

async function createUser(overrides = {}) {
  const response = await request(app)
    .post("/users")
    .send({
      nome: "Professor de teste",
      email: uniqueEmail("user"),
      ...overrides,
    });

  if (response.status === 201) {
    createdUserIds.push(response.body.data.id);
  }

  return response;
}

async function createSubject(professorId, overrides = {}) {
  const response = await request(app)
    .post("/subjects")
    .send({
      nome: "Matéria de teste",
      professorId,
      ...overrides,
    });

  if (response.status === 201) {
    createdSubjectIds.push(response.body.data.id);
  }

  return response;
}

async function createQuestion(subjectId, authorId, overrides = {}) {
  const response = await request(app)
    .post("/questions")
    .send({
      enunciado: "Qual é a resposta da questão de teste?",
      dificuldade: 2,
      respostaCorreta: "Resposta de teste",
      subjectId,
      authorId,
      ...overrides,
    });

  if (response.status === 201) {
    createdQuestionIds.push(response.body.data.id);
  }

  return response;
}

afterEach(async () => {
  if (createdQuestionIds.length > 0) {
    await prisma.question.deleteMany({
      where: { id: { in: createdQuestionIds.splice(0) } },
    });
  }

  if (createdSubjectIds.length > 0) {
    await prisma.subject.deleteMany({
      where: { id: { in: createdSubjectIds.splice(0) } },
    });
  }

  if (createdUserIds.length > 0) {
    await prisma.user.deleteMany({
      where: { id: { in: createdUserIds.splice(0) } },
    });
  }
});

describe("Subject API", () => {
  it("cria, lista e busca uma matéria", async () => {
    const user = await createUser();
    expect(user.status).toBe(201);

    const created = await createSubject(user.body.data.id);
    expect(created.status).toBe(201);
    expect(created.body.success).toBe(true);
    expect(created.body.data.nome).toBe("Matéria de teste");
    expect(created.body.data.professor.id).toBe(user.body.data.id);

    const listed = await request(app).get("/subjects");
    expect(listed.status).toBe(200);
    expect(listed.body.success).toBe(true);
    expect(Array.isArray(listed.body.data)).toBe(true);
    expect(
      listed.body.data.some((subject) => subject.id === created.body.data.id),
    ).toBe(true);

    const found = await request(app).get(`/subjects/${created.body.data.id}`);
    expect(found.status).toBe(200);
    expect(found.body.data.id).toBe(created.body.data.id);
  });

  it("atualiza somente os campos enviados da matéria", async () => {
    const user = await createUser();
    const created = await createSubject(user.body.data.id, {
      nome: "Nome original",
    });
    const subjectId = created.body.data.id;

    const response = await request(app)
      .patch(`/subjects/${subjectId}`)
      .send({ nome: "Nome atualizado", ativa: false });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.nome).toBe("Nome atualizado");
    expect(response.body.data.ativa).toBe(false);
    expect(response.body.data.professor.id).toBe(user.body.data.id);
  });

  it("valida os dados enviados para a matéria", async () => {
    const user = await createUser();
    const created = await createSubject(user.body.data.id);

    const emptyPatch = await request(app)
      .patch(`/subjects/${created.body.data.id}`)
      .send({});

    const invalidProfessor = await request(app)
      .patch(`/subjects/${created.body.data.id}`)
      .send({ professorId: "abc" });

    const invalidId = await request(app)
      .patch("/subjects/abc")
      .send({ nome: "Outro nome" });

    expect(emptyPatch.status).toBe(400);
    expect(invalidProfessor.status).toBe(400);
    expect(invalidId.status).toBe(400);
  });
});

describe("Question API", () => {
  it("cria, lista e busca uma questão", async () => {
    const user = await createUser();
    expect(user.status).toBe(201);

    const subject = await createSubject(user.body.data.id);
    expect(subject.status).toBe(201);

    const created = await createQuestion(
      subject.body.data.id,
      user.body.data.id,
    );

    expect(created.status).toBe(201);
    expect(created.body.success).toBe(true);
    expect(created.body.data.subject.id).toBe(subject.body.data.id);
    expect(created.body.data.author.id).toBe(user.body.data.id);

    const listed = await request(app).get("/questions");
    expect(listed.status).toBe(200);
    expect(listed.body.success).toBe(true);
    expect(Array.isArray(listed.body.data)).toBe(true);
    expect(
      listed.body.data.some((question) => question.id === created.body.data.id),
    ).toBe(true);

    const found = await request(app).get(`/questions/${created.body.data.id}`);
    expect(found.status).toBe(200);
    expect(found.body.data.id).toBe(created.body.data.id);
  });

  it("atualiza somente os campos enviados da questão", async () => {
    const user = await createUser();
    const subject = await createSubject(user.body.data.id);
    const created = await createQuestion(
      subject.body.data.id,
      user.body.data.id,
    );
    const questionId = created.body.data.id;

    const response = await request(app).patch(`/questions/${questionId}`).send({
      enunciado: "Enunciado atualizado",
      dificuldade: 3,
      respostaCorreta: null,
    });

    expect(response.status).toBe(200);
    expect(response.body.success).toBe(true);
    expect(response.body.data.enunciado).toBe("Enunciado atualizado");
    expect(response.body.data.dificuldade).toBe(3);
    expect(response.body.data.respostaCorreta).toBeNull();
    expect(response.body.data.subject.id).toBe(subject.body.data.id);
  });

  it("valida os dados enviados para a questão", async () => {
    const user = await createUser();
    const subject = await createSubject(user.body.data.id);
    const created = await createQuestion(
      subject.body.data.id,
      user.body.data.id,
    );

    const emptyPatch = await request(app)
      .patch(`/questions/${created.body.data.id}`)
      .send({});

    const invalidDifficulty = await request(app)
      .patch(`/questions/${created.body.data.id}`)
      .send({ dificuldade: 4 });

    const invalidSubject = await request(app)
      .patch(`/questions/${created.body.data.id}`)
      .send({ subjectId: "abc" });

    expect(emptyPatch.status).toBe(400);
    expect(invalidDifficulty.status).toBe(400);
    expect(invalidSubject.status).toBe(400);
  });

  it("remove uma questão", async () => {
    const user = await createUser();
    const subject = await createSubject(user.body.data.id);
    const created = await createQuestion(
      subject.body.data.id,
      user.body.data.id,
    );
    const questionId = created.body.data.id;

    const removed = await request(app).delete(`/questions/${questionId}`);
    const found = await request(app).get(`/questions/${questionId}`);

    expect(removed.status).toBe(200);
    expect(removed.body.data.id).toBe(questionId);
    expect(found.status).toBe(404);
  });

  it("impede remover matéria que possui questão vinculada", async () => {
    const user = await createUser();
    const subject = await createSubject(user.body.data.id);
    const question = await createQuestion(
      subject.body.data.id,
      user.body.data.id,
    );

    const blocked = await request(app).delete(
      `/subjects/${subject.body.data.id}`,
    );

    expect(blocked.status).toBe(409);
    expect(blocked.body.success).toBe(false);
    expect(blocked.body.message).toContain("questões vinculadas");

    const removedQuestion = await request(app).delete(
      `/questions/${question.body.data.id}`,
    );
    expect(removedQuestion.status).toBe(200);

    const removedSubject = await request(app).delete(
      `/subjects/${subject.body.data.id}`,
    );
    expect(removedSubject.status).toBe(200);
  });
});
