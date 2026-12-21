import "dotenv/config";

import express from "express";
import tasks from "./routes/tasks.js";
import categories from "./routes/categories.js";
import users from "./routes/users.js";
import auth from "./routes/auth.js";

import errorHandler from "./middleware/errorHandler.js";
import requireAuth from "./middleware/auth.js";

const app = express();

//Configure express
app.use(express.json());

//register the route
app.use("/tasks", requireAuth, tasks);
app.use("/categories", categories);
app.use("/users", users);
app.use("/auth", auth);

app.get("/", (req, res) => {
    res.status(200).json({
        message: "MyTasks API is running!"
    })
})

app.use(errorHandler);

app.listen(3000, () => {
    console.log("Server is Running on port ", 3000)
})
