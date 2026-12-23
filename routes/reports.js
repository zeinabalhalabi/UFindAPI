import express from "express";
import * as z from "zod";
import validate from "../middleware/validation.js";
import prisma from "../lib/prismaClient.js";

const router = express.Router();

const fields = {
    name: z.string().trim().min(1, "Enter an item name.").max(100),
    type: z.enum(["Lost", "Found"]),
    category: z.enum(["Electronics", "Keys", "Bags", "Books", "IDs", "Clothing", "Bottles", "Other"]),
    location: z.string().trim().min(1, "Enter a location.").max(200),
    description: z.string().trim().max(1000),
    image: z.string().max(1400000, "Photo is too large.")
        .regex(/^data:image\/jpeg;base64,\/9j\/[A-Za-z0-9+/]*={0,2}$/, "Invalid photo format.")
        .nullable()
}

const createSchema = z.strictObject({
    ...fields,
    description: fields.description.default(""),
    image: fields.image.default(null)
})

const updateSchema = z.strictObject(fields).partial().refine((data) => {
    return Object.keys(data).length > 0;
}, { message: "Send at least one field to update" });


router.get("/", async (req, res) => {
    const reports = await prisma.report.findMany({
        orderBy: { id: "desc" }
    });
    res.json(reports);
})

router.get("/:id", async (req, res) => {

    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        return res.status(400).json({
            error: "Invalid report ID."
        });
    }

    const report = await prisma.report.findUnique({
        where: { id }
    });

    if (!report) {
        return res.status(404).json({
            error: "Report not found"
        });
    }

    res.json(report);
})

router.post("/", validate(createSchema), async (req, res) => {

    const report = await prisma.report.create({
        data: {
            ...req.body,
            userId: req.user.id
        }
    })

    res.status(201).json(report);
});

router.patch("/:id", validate(updateSchema), async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        return res.status(400).json({
            error: "Invalid report ID."
        });
    }
    try {
        const report = await prisma.report.update({
            where: { 
                id: id, 
                userId: req.user.id },
            data: req.body
        });

        res.json(report);
    } catch (error) {
        //P2025: Prisma found no report with this ID
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Report not found or not owned by you."
            });
        }
        throw error;
    }
});

router.delete("/:id", async (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1 || id > 2147483647) {
        return res.status(400).json({
            error: "Invalid report ID."
        });
    }

    try {
        await prisma.report.delete({
            where: { id: id, userId: req.user.id }
        });

        res.status(204).end();
    } catch (error) {
        //P2025: Prisma found no report with this ID
        if (error.code === "P2025") {
            return res.status(404).json({
                error: "Report not found or not owned by you."
            });
        }
        throw error;
    }
})

export default router;