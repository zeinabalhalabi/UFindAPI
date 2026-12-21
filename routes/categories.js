import express from "express";

const router = express.Router();

const categories = [
    { id: 1, label: "Study" },
    { id: 2, label: "Personal" },
    { id: 3, label: "Arts" }
]

router.get("/", (req, res) => {
    res.json(categories);
})

router.get("/:id", (req, res) => {
    const id = Number(req.params.id);
    if (!Number.isInteger(id) || id < 1) {
        return res.status(400).json({
            error: "Invalid category ID."
        });
    }
    const selectedCategory = categories.find((item) => item.id === id);
    if (!selectedCategory) {
        return res.status(404).json({
            error: "Category not found."
        });
    }

    res.json(selectedCategory);
})

export default router;