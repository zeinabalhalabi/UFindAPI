import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import prisma from "../lib/prismaClient.js";

const router = express.Router();

const createSchema = z.strictObject({
    title: z.string().trim().min(4).max(200),
    completed: z.boolean().default(false)
})

const updateSchema = z.strictObject({
    title: z.string().trim().min(1).max(200).optional(),
    completed: z.boolean().optional()
}).refine((data) => {
    return Object.keys(data).length > 0;
}, { message: "Send at least one field to update" });


router.get("/", async (req, res) => {
    const tasks = await prisma.task.findMany({
        where: { userId: req.user.id },
        orderBy: { id: "desc" }
    });
    res.json(tasks);
})

router.get("/:id", async (req, res) => {

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid task ID."
        });
    }

    const task = await prisma.task.findUnique({
        where: { id: id, userId: req.user.id }
    });

    if (!task) {
        return res.status(404).json({
            error: "Task not found"
        });
    }

    res.json(task);
})

router.post("/", validate(createSchema), async (req, res) => {

    const task = await prisma.task.create({
        data: {
            title: req.body.title,
            completed: req.body.completed,
            userId: req.user.id
        }
    })

    res.status(201).json(task);
});

router.patch("/:id", validate(updateSchema), async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid task ID."
        });
    }
    try {
        const task = await prisma.task.update({
            where: { id: id, userId: req.user.id },
            data: req.body
        });

        res.json(task);
    } catch (error) {
        //P2025: Prisma found no task with this ID
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Task not found"
            });
        }
        throw error;
    }
});

router.delete("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid task ID."
        });
    }

    try {
        await prisma.task.delete({
            where: { id: id, userId: req.user.id }
        });

        res.status(204).end();
    } catch (error) {
        //P2025: Prisma found no task with this ID
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Task not found"
            });
        }
        throw error;
    }
})

export default router;