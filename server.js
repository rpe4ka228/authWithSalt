const express = require("express");
const app = express();
const cors = require("cors");
const { initDb } = require("./database");

app.use(express.json());
app.use(express.urlencoded({ extended: true }));
app.use(cors());

const authRouter = require("./routes/auth");
app.use("/api/users", authRouter);

const PORT = 3000;

// Обернуть запуск в async-функцию, чтобы дождаться initDb
async function start() {
  await initDb();
  app.listen(PORT, () => {
    console.log(`Сервер успешно запущен на порту ${PORT}!`);
  });
}

start(); // ← ЗАМЕНИТЬ app.listen(...) на вызов start()