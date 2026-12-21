import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import prisma from "../lib/prismaClient.js";
import bcrypt from "bcryptjs";
const router = express.Router();

const createSchema = z.strictObject({
    name: z.string().trim().min(3).max(100),
    email: z.string().trim().toLowerCase().pipe(z.email()),
    password: z.string().min(8, "Password needs to be bigger than 8 characters").max(80)
})

router.post("/", validate(createSchema), async (req, res) => {
    const { name, email, password } = req.body;

    const passwordHash = await bcrypt.hash(password, 10);

    const user = await prisma.user.create({
        data: {
            name, email, passwordHash
        },
        select: { id: true, name: true, email: true }
    })

    res.status(201).json(user)
})

export default router;