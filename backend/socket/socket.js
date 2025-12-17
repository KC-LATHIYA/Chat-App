import e from "express";
import { Server } from "socket.io"
import { createServer } from "http"
import Message from "../model/message.js";
import Conversation from "../model/conversation.js";

export const createSocketServer = (app) => {
    const server = new createServer(app);
    const io = new Server(server, {
        cors: {
            origin: "http://localhost:5173",
            credentials: true,
            methods: ["GET", "POST"],
        }
    });

    let onlineUser = new Map();

    io.on("connection", (socket) => {
        console.log("User Connected", socket.id);

        socket.on("join-user", (userId) => {
            onlineUser.set(userId, socket.id);
            io.emit("online-users", Array.from(onlineUser.keys()));
        });

        socket.on("send-message", async ({ message, senderId, reciverId }) => {

            try {

                const msg = await Message.create({
                    message,
                    senderId,
                    reciverId
                });

                const con = await Conversation.findOne({
                    participants: { $all: [senderId, reciverId] }
                });

                con.messages.push(msg?._id);
                await con.save({ validateBeforeSave: false });

                const msgReciverId = onlineUser.get(reciverId);

                if (msgReciverId) {
                    io.to(msgReciverId).emit("recive-msg", msg);
                }

                socket.emit("message-send", msg);
            } catch (error) {
                console.error(error);
            }

        })

        socket.on("disconnect", () => {
            for (let [key, value] of onlineUser.entries()) {
                if (value === socket.id) {
                    onlineUser.delete(key);
                }
                io.emit("online-users", Array.from(onlineUser.keys()));
                console.log("User disconnected!", socket.id);
            }
        });
    });

    return {
        io,
        server
    }

}