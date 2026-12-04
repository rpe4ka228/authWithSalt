const express = require("express");
const router = express.Router();
const crypto = require("crypto");
const bcrypt = require("bcrypt");
const { dbGet, dbRun } = require("../database");

router.post("/register", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Пропущено одно или более полей формы!" });
    }

    const checkUser = await dbGet(
      "SELECT username FROM users WHERE username = $1",
      [username.trim()]
    );

    if (checkUser) {
      return res.status(409).json({ error: "Такой пользователь уже существует!" });
    }

    const user_id = crypto.randomUUID();
    const salt = crypto.randomBytes(16).toString("hex");
    const saltedPassword = password.trim() + salt;
    const password_hash = await bcrypt.hash(saltedPassword, 10);

    await dbRun(
      "INSERT INTO users (id, username, password_hash, salt) VALUES ($1, $2, $3, $4)",
      [user_id, username.trim(), password_hash, salt]
    );

    res.json({ message: "Регистрация прошла успешно!" });
  } catch (e) {
    console.error("Ошибка регистрации", e.message);
    return res.status(500).json({ error: "Ошибка на сервере" });
  }
});

router.post("/login", async (req, res) => {
  try {
    const { username, password } = req.body;

    if (!username || !password) {
      return res.status(400).json({ error: "Заполните все поля" });
    }

    const user = await dbGet(
      "SELECT id, username, password_hash, salt FROM users WHERE username = $1",
      [username.trim()]
    );

    if (!user) {
      return res.status(401).json({ error: "Неверный логин или пароль" });
    }

    const isMatch = await bcrypt.compare(
      password.trim() + user.salt,
      user.password_hash
    );

    if (!isMatch) {
      return res.status(401).json({ error: "Неверный логин или пароль" });
    }

    res.json({ message: "Успешный вход", user_id: user.id });
  } catch (e) {
    console.error("Ошибка авторизации", e.message);
    return res.status(500).json({ error: "Ошибка на сервере" });
  }
});

module.exports = router;