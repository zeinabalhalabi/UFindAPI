import "dotenv/config";

import express from "express";
import reports from "./routes/reports.js";
import categories from "./routes/categories.js";
import users from "./routes/users.js";
import auth from "./routes/auth.js";

import errorHandler from "./middleware/errorHandler.js";
import requireAuth from "./middleware/auth.js";

const app = express();
app.use((req, res, next) => {
    console.log(req.method, req.path);
    next();
});

//Configure express
app.use(express.json({ limit: "2mb" }));

//register the route
app.use("/reports", requireAuth, reports);
app.use("/users", users);
app.use("/auth", auth);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "UFind API is running!"
    })
})

app.use(errorHandler);

app.listen(3000, () => {
    console.log("Server is Running on port ", 3000)
})
