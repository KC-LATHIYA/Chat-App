import e from "express";
import {
    registerUser,
    loginUser,
    getMyProfile,
    logoutUser,
    refreshAccessToken,
    getOtherUsers
} from "../controller/userController.js";
import verifyUser from "../middleware/authMiddleware.js";

const routes = e.Router();

routes.post("/register", registerUser);
routes.post("/login", loginUser);

routes.get("/getusers", verifyUser, getOtherUsers);
routes.get("/my-profile", verifyUser, getMyProfile);
routes.post("/logout", verifyUser, logoutUser);
routes.post("/refresh-access", verifyUser, refreshAccessToken);

export const userRoutes = routes;