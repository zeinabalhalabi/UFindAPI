import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import prisma from "../lib/prismaClient.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";


const router = express.Router();

const schema = z.strictObject({
    email: z.email().toLowerCase(),
    password: z.string().min(8, "Password needs to be bigger than 8 characters").max(80)
})

router.post("/", validate(schema), async (req, res) => {
    const { email, password } = req.body;

    const user = await prisma.user.findUnique({
        where: { email }
    });

    if (!user) {
        return res.status(401).json({ error: "Invalid email or password." });
    }

    const matches = await bcrypt.compare(password, user.passwordHash);
    if (!matches) {
        return res.status(401).json({ error: "Invalid email or password." });
    }

    //Sign this user with a secret and generate a token with one hour lifetime
    const token = jwt.sign(
        { id: user.id, name: user.name, email: user.email },
        process.env.JWT_SECRET, { algorithm: "HS256", expiresIn: "1h" }
    )

    res.json({
        token,
        user: {
            id: user.id,
            name: user.name,
            email: user.email
        }
    })
})

export default router;