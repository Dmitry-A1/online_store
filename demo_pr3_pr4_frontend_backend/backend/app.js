import express from "express";
import cors from "cors";
import productsRouter from "./routes/products.js";
import path from "path";
import { fileURLToPath } from "url";

const app = express();

const PORT = 3000;

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

app.use(cors());
app.use(express.json());

app.use("/uploads", express.static(path.join(__dirname, "uploads")));

app.use("/api/products", productsRouter);

app.get("/", (req, res) => {
    res.send("API is running");
});

app.listen(PORT, () => {
    console.log(`Server started on http://localhost:${PORT}`);
});