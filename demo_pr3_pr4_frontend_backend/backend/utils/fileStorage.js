import fs from "fs"
import path from "path"
import { fileURLToPath } from "url"

const __filename = fileURLToPath(import.meta.url)
const __dirname = path.dirname(__filename)

const dataPath = path.join(__dirname, "../data/products.json")

export function readProducts() {

    if (!fs.existsSync(dataPath)) {
        fs.writeFileSync(dataPath, "[]")
    }

    const data = fs.readFileSync(dataPath, "utf8")

    return JSON.parse(data)

}

export function writeProducts(products) {

    fs.writeFileSync(
        dataPath,
        JSON.stringify(products, null, 2),
        "utf8"
    )

}