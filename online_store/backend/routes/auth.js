import express from "express";
import {verifyPassword, hashPassword} from "../utils/hash.js";

const router = express.Router();

const users = [];

// Регистрация

router.post("/register", async (req, res) => {
    try {
        const {id, email, first_name, last_name, password} = req.body;

        const hashedPassword = await hashPassword(password);

        users.push({id, email, first_name, last_name, password : hashedPassword});
        res.json({message: "User registered successfully"});
    } catch (err) {
        res.status(500).json({error: err.message});
    }
})

// Авторизация
router.post("/login", async (req, res) => {
    try{
        const {id, password} = req.body;

        const user = users.find(u => u.id === id);

        if (!user) {
            res.status(400).json({error: "User not found"});
        }

        const isValid = await verifyPassword(password, user.password);

        if (!isValid) {
            res.status(400).json({error: "Invaild password"});
        } else {
            res.status(200).json({message: "logint successfully"});
        }

    } catch (err) {
        res.status(500).json({error: err.message});
    }

})

export default router;