import express from "express";
import cors from "cors";
import path from "path";
import fs from "fs";
import { fileURLToPath } from "url";


import productsRouter from "./routes/products.js";
import authRouter from "./routes/auth.js";

const app = express();
const PORT = 3000;

import swaggerUi from "swagger-ui-express";
import swaggerSpec from "./swagger.js";

app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));
app.use("/api/auth", authRouter);

/*paths  */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/* ensure folders*/

const uploadsPath = path.join(__dirname, "uploads");

if (!fs.existsSync(uploadsPath)) {
    fs.mkdirSync(uploadsPath);
}

/*middleware */

app.use(cors());
app.use(express.json());

/*static files*/

app.use(
    "/uploads",
    express.static(uploadsPath)
);

/* routes */

app.use(
    "/api/products",
    productsRouter
);

/*health check*/

app.get("/", (req, res) => {
    res.send("Products API running");
});

/* start server*/

app.listen(PORT, () => {
    console.log(`Server running at http://localhost:${PORT}`);
});