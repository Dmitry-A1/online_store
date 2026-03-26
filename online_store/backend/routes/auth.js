import express from "express";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import { nanoid } from "nanoid";
import { authMiddleware, JWT_SECRET, REFRESH_SECRET} from "../middleware/authJwt.js";

const router = express.Router();

const users = [];


const generateTokens = (user) => {
    const accessToken = jwt.sign(
        {sub: user.id, email: user.email},
        JWT_SECRET,
        {expiresIn: "15m"} //время жизни Access
    );
    const refreshToken = jwt.sign(
        {sub: user.id},
        REFRESH_SECRET,
        {expiresIn: "7d"} //время жизни Refresh
    );
    return {accessToken, refreshToken};
}




/**
 * @swagger
 * tags:
 *   - name: Auth
 *     description: Регистрация и вход (практики 7–8)
 */

/**
 * @swagger
 * /api/auth/register:
 *   post:
 *     summary: Регистрация пользователя
 *     description: Создаёт пользователя и сохраняет пароль в виде bcrypt-хеша.
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, first_name, last_name, password]
 *             properties:
 *               email: { type: string, example: "ivan@mail.ru" }
 *               first_name: { type: string, example: "Иван" }
 *               last_name: { type: string, example: "Иванов" }
 *               password: { type: string, example: "qwerty123" }
 *     responses:
 *       201:
 *         description: Пользователь создан
 *       400:
 *         description: Некорректные данные
 */
router.post("/register", async (req, res) => {

    const { email, first_name, last_name, password } = req.body;

    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailRegex.test(email)) {
        return res.status(400).json({error: "validation_error", message: "Некорректная форма email"});
    }

    if (!password || password.length < 6) {
        return res.status(400).json({ error: "validation_error", message: "Пароль должен быть минимум 6 символов" });
    }
    if (!first_name || !last_name) {
        return res.status(400).json({ error: "validation_error", message: "Имя и фамилия обязательны" });
    }

    if (!email || !first_name || !last_name || !password) {
        return res.status(400).json({
            error: "validation_error",
            message: "Нужны поля: email, first_name, last_name, password",
        });
    }

    const normalizedEmail = String(email).toLowerCase();
    const exists = users.find((u) => u.email === normalizedEmail);
    if (exists) {
        return res.status(400).json({
            error: "user_exists",
            message: "Пользователь с таким email уже зарегистрирован",
        });
    }

    const passwordHash = await bcrypt.hash(String(password), 10); //10 - стандартное вычисления хэша

    const user = {
        id: nanoid(8),
        email: normalizedEmail,
        first_name: String(first_name),
        last_name: String(last_name),
        passwordHash, // ВАЖНО: храним только хеш, не пароль
        refreshToken: null,
    };

    users.push(user);

    return res.status(201).json({
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
    });
});

/**
 * @swagger
 * /api/auth/login:
 *   post:
 *     summary: Вход в систему
 *     description: Проверяет пароль и возвращает accessToken (JWT).
 *     tags: [Auth]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required: [email, password]
 *             properties:
 *               email: { type: string, example: "ivan@mail.ru" }
 *               password: { type: string, example: "qwerty123" }
 *     responses:
 *       200:
 *         description: Успешный вход (JWT выдан)
 *       401:
 *         description: Неверные учётные данные
 */
router.post("/login", async (req, res) => {
    const { email, password } = req.body;


    if (!email || !password) {
        return res.status(400).json({
            error: "validation_error",
            message: "Нужны поля: email, password",
        });
    }

    const normalizedEmail = String(email).toLowerCase();
    const user = users.find((u) => u.email === normalizedEmail);
    if (!user) {

        return res.status(401).json({
            error: "invalid_credentials",
            message: "Неверный email или пароль",
        });
    }

    const { accessToken, refreshToken } = generateTokens(user);

    user.refreshToken = refreshToken;
    return res.status(200).json({accessToken, refreshToken});
});

/**
 * @swagger
 * /api/auth/refresh:
 * post:
 * summary: Обновление Access Token через Refresh Token
 * tags: [Auth]
 * requestBody:
 * required: true
 * content:
 * application/json:
 * schema:
 * type: object
 * properties:
 * refreshToken: { type: string }
 */
router.post("/refresh", async (req, res) => {
    const {refreshToken} = req.body;

    if (!refreshToken) {
        return res.status(401).json({error:"refresh_token_missing", message: "Нужен refresh токен"});
    }
    try {

        const payload = jwt.verify(refreshToken,REFRESH_SECRET);
        const user = users.find(u => u.id === payload.sub && u.refreshToken === refreshToken);

        if (!user) {
            throw new Error("User not found");
        }

        const tokens = generateTokens(user);
        user.refreshToken = refreshToken;

        return res.json(tokens);
    } catch(err) {
        return res.status(403).json({error: "refresh_token_invalid", message: "Токен обновления не действителен"});
    }
});


/**
 * @swagger
 * /api/auth/me:
 *   get:
 *     summary: Возвращает текущего пользователя (по JWT)
 *     tags: [Auth]
 *     security:
 *       - bearerAuth: []
 *     responses:
 *       200:
 *         description: Пользователь
 *       401:
 *         description: Нет токена или токен невалиден
 */
router.get("/me", authMiddleware, (req, res) => {
    // authMiddleware уже проверил JWT и положил payload в req.user
    // req.user = { sub, email, iat, exp }
    const userId = req.user.sub;

    // В учебной версии ищем пользователя в памяти
    const user = users.find((u) => u.id === userId);
    if (!user) {
        return res.status(404).json({
            error: "user_not_found",
            message: "Пользователь не найден",
        });
    }

    // Возвращаем “профиль”
    return res.json({
        id: user.id,
        email: user.email,
        first_name: user.first_name,
        last_name: user.last_name,
    });
});

export default router;