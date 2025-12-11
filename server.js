const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const rateLimitMessage = require("./Ratelimitter/rateLimitMessage");


const app = express();
const server = http.createServer(app);
const io = new Server(server);

io.on("connection", (socket) => {

    socket.on("send-message", async ({ userId, message }) => {

        const allowed = await rateLimitMessage(userId);

        if (!allowed) {
            socket.emit("rate-limit", {
                error: "Too many messages, slow down!"
            });
            return;
        }

        // message allowed → broadcast
        io.emit("message", { userId, message });
    });

});

server.listen(5000, () => {
    console.log("Server running on :5000");
});