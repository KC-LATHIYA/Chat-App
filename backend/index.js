import connectDB from "./db/db.js";
import dotenv from "dotenv";
import app from "./app.js";
import { createSocketServer } from "./socket/socket.js";

dotenv.config();
const PORT = process.env.PORT || 3000;

const { server } = createSocketServer(app);

connectDB().then(() => {
    server.listen(PORT, () => {
        console.log("Server Listen To Port 3000");
    })
}).catch((err) => {
    console.log("Server Not Listen");
});