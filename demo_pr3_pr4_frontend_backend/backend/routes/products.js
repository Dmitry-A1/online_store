import express from "express";
import multer from "multer";
import path from "path";

const router = express.Router();

let products = [];
let idCounter = 1;

/* ---------- upload config ---------- */

const storage = multer.diskStorage({
    destination: (req, file, cb) => {
        cb(null, "uploads/");
    },
    filename: (req, file, cb) => {
        cb(null, Date.now() + path.extname(file.originalname));
    },
});

const upload = multer({ storage });

/* ---------- GET all products ---------- */

router.get("/", (req, res) => {
    res.json(products);
});

/* ---------- GET product by id ---------- */

router.get("/:id", (req, res) => {
    const id = Number(req.params.id);
    const product = products.find((p) => p.id === id);

    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }

    res.json(product);
});

/* ---------- CREATE product ---------- */

router.post("/", upload.single("image"), (req, res) => {
    const { title, price, description, stock, category } = req.body;

    const newProduct = {
        id: idCounter++,
        title,
        price: Number(price),
        description,
        stock: Number(stock),
        category,
        imageUrl: req.file ? `/uploads/${req.file.filename}` : "",
    };

    products.push(newProduct);

    res.status(201).json(newProduct);
});

/* ---------- UPDATE product ---------- */

router.patch("/:id", (req, res) => {
    const id = Number(req.params.id);

    const product = products.find((p) => p.id === id);

    if (!product) {
        return res.status(404).json({ error: "Product not found" });
    }

    const { title, price, description, stock, category } = req.body;

    if (title !== undefined) product.title = title;
    if (price !== undefined) product.price = Number(price);
    if (description !== undefined) product.description = description;
    if (stock !== undefined) product.stock = Number(stock);
    if (category !== undefined) product.category = category;

    res.json(product);
});

/* ---------- DELETE product ---------- */

router.delete("/:id", (req, res) => {
    const id = Number(req.params.id);

    const index = products.findIndex((p) => p.id === id);

    if (index === -1) {
        return res.status(404).json({ error: "Product not found" });
    }

    products.splice(index, 1);

    res.json({ success: true });
});

export default router;