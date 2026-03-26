import jwt from "jsonwebtoken";

const JWT_SECRET = process.env.JWT_SECRET || "access_secret";
const REFRESH_SECRET = process.env.REFRESH_SECRET || "refresh_secret";

export function authMiddleware(req, res, next) { // Добавляем export
    const header = req.headers.authorization || "";
    const [scheme, token] = header.split(" ");

    if (scheme !== "Bearer" || !token) {
        return res.status(401).json({
            error: "auth_header_missing",
            message: "Нужен заголовок Authorization: Bearer <token>",
        });
    }

    try {
        const payload = jwt.verify(token, JWT_SECRET);
        req.user = payload;
        next();
    } catch (err) {
        return res.status(401).json({
            error: "token_invalid",
            message: "Токен недействителен или срок действия истёк",
        });
    }
}

export { JWT_SECRET, REFRESH_SECRET};