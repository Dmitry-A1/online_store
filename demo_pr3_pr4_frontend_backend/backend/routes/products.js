import express from "express"
import multer from "multer"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"

import { readProducts, writeProducts } from "../utils/fileStorage.js"

const router = express.Router()

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const uploadsPath = path.join(__dirname, "../uploads")

/* upload config */

const storage = multer.diskStorage({

    destination: (req, file, cb) => {
        cb(null, uploadsPath)
    },

    filename: (req, file, cb) => {
        const name = Date.now() + path.extname(file.originalname)
        cb(null, name)
    }

})

const upload = multer({ storage })

/* ================= GET ALL PRODUCTS ================= */

router.get("/", (req, res) => {

    const products = readProducts()

    res.json(products)

})

/* ================= CREATE PRODUCT ================= */

router.post("/", upload.single("image"), (req, res) => {

    const products = readProducts()

    const newProduct = {

        id: Date.now(),

        title: req.body.title,

        price: Number(req.body.price),

        description: req.body.description,

        stock: Number(req.body.stock),

        category: req.body.category,

        imageUrl: req.file
            ? `/uploads/${req.file.filename}`
            : null

    }

    products.push(newProduct)

    writeProducts(products)

    res.status(201).json(newProduct)

})

/* ================= UPDATE PRODUCT ================= */

router.patch("/:id", (req, res) => {

    const products = readProducts()

    const id = Number(req.params.id)

    const product = products.find(p => p.id === id)

    if (!product) {

        return res.status(404).json({
            error: "Product not found"
        })

    }

    Object.assign(product, req.body)

    writeProducts(products)

    res.json(product)

})

/* ================= DELETE PRODUCT ================= */

router.delete("/:id", (req, res) => {

    const products = readProducts()

    const id = Number(req.params.id)

    const product = products.find(p => p.id === id)

    if (!product) {

        return res.status(404).json({
            error: "Product not found"
        })

    }

    if (product.imageUrl) {

        const filePath = path.join(
            uploadsPath,
            path.basename(product.imageUrl)
        )

        if (fs.existsSync(filePath)) {
            fs.unlinkSync(filePath)
        }

    }

    const updated = products.filter(
        p => p.id !== id
    )

    writeProducts(updated)

    res.json({ success: true })

})

/* =====================================================
   NEW API: CATEGORY STATISTICS
   ===================================================== */

router.get("/category-stats", (req, res) => {

    const products = readProducts()

    const stats = {}

    products.forEach(product => {

        const category = product.category || "other"

        if (!stats[category]) {

            stats[category] = {
                category: category,
                productCount: 0,
                totalPrice: 0
            }

        }

        stats[category].productCount += 1
        stats[category].totalPrice += Number(product.price)

    })

    res.json(Object.values(stats))

})

export default router