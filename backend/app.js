import e from "express";
import cors from "cors";
import cookieParser from "cookie-parser"
import { userRoutes } from "./routes/userRoutes.js";
import verifyUser from "./middleware/authMiddleware.js";
import { conversationRoutes } from "./routes/conversationRoutes.js";

const app = e();

app.use(cors({ origin: "http://localhost:5173", credentials: true, }));
app.use(cookieParser());
app.use(e.json({ limit: "5mb" }));
app.use(e.urlencoded({ extended: true, limit: "5mb" }));
app.use(e.static("public"));

app.get("/", (req, res) => {
    res.send("Hello");
});

app.use("/auth", userRoutes);
app.use("/msg", conversationRoutes);

export default app