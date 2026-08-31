import express from "express";

const app = express();
const PORT = 3000;

app.use(express.json());

app.get("/health", (req, res) => {
  res.status(200).json({
    status: "OK",
    message: "API do Gerador de Provas",
    timestamp: new Date().toISOString(),
  });
});

app.get("/users", (req, res) => {
  const usuarios = [
    {
      id: 1,
      nome: "Prof. Maria Silva",
      email: "maria@escola.com",
      papel: "PROFESSOR",
      dataCriacao: "2024-01-15T10:00:00Z",
    },
    {
      id: 2,
      nome: "Admin João",
      email: "joao@escola.com",
      papel: "ADMIN",
      dataCriacao: "2024-01-10T08:30:00Z",
    },
  ];

  res.status(200).json({
    success: true,
    data: usuarios,
    total: usuarios.length,
  });
});

app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Rota ${req.method} ${req.originalUrl} não encontrada`,
  });
});

app.listen(PORT, () => {
  console.log(`Servidor rodando na porta ${PORT}`);
  console.log(`Health check: http://localhost:${PORT}/health`);
  console.log(`Usuários: http://localhost:${PORT}/users`);
});
