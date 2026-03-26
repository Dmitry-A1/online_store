import express from "express"
import multer from "multer"
import path from "path"
import fs from "fs"
import { fileURLToPath } from "url"

import { readProducts, writeProducts } from "../utils/fileStorage.js"
import {authMiddleware} from "../middleware/authJwt.js";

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

/**
 * @swagger
 * /api/products:
 *   get:
 *     summary: Get all products
 *     description: Returns list of products
 *     responses:
 *       200:
 *         description: List of products
 */

/*GET ALL PRODUCTS */

router.get("/", authMiddleware, (req, res) => {

    const products = readProducts()

    res.json(products)

})

/**
 * @swagger
 * /api/products:
 *   post:
 *     summary: Create new product
 *     description: Creates a new product with optional image
 *     requestBody:
 *       required: true
 *       content:
 *         multipart/form-data:
 *           schema:
 *             type: object
 *             properties:
 *               title:
 *                 type: string
 *               price:
 *                 type: number
 *               description:
 *                 type: string
 *               stock:
 *                 type: number
 *               category:
 *                 type: string
 *               image:
 *                 type: string
 *                 format: binary
 *     responses:
 *       201:
 *         description: Product created
 */

/* CREATE PRODUCT */

router.post("/",authMiddleware, upload.single("image"), (req, res) => {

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

/**
 * @swagger
 * /api/products/{id}:
 *   patch:
 *     summary: Update product
 *     description: Update product by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Product updated
 *       404:
 *         description: Product not found
 */

/*PATCH PRODUCT*/

router.patch("/:id", authMiddleware, (req, res) => {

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

/**
 * @swagger
 * /api/products/{id}:
 *   delete:
 *     summary: Delete product
 *     description: Delete product by id
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: number
 *     responses:
 *       200:
 *         description: Product deleted
 *       404:
 *         description: Product not found
 */

/*DELETE PRODUCT*/

router.delete("/:id", authMiddleware, (req, res) => {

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

/**
 * @swagger
 * /api/products/category-stats:
 *   get:
 *     summary: Get category statistics
 *     description: Returns statistics grouped by category
 *     responses:
 *       200:
 *         description: Category statistics
 */

/*CATEGORY*/

router.get("/category-stats", authMiddleware, (req, res) => {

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