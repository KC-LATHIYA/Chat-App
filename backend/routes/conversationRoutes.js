import e from "express";
import { getMessages } from "../controller/conversationController.js";
import verifyUser from "../middleware/authMiddleware.js";

const routes = e.Router();

routes.get("/get/:reciverId", verifyUser, getMessages);

export const conversationRoutes = routes;