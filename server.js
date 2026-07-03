const express = require("express");
const http = require("http");
const { Server } = require("socket.io");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

app.use(express.static(__dirname));

const users = {};

function updateUsers(){
    io.emit("users-list", Object.keys(users));
}

io.on("connection", (socket) => {

    console.log("Connected:", socket.id);

    // REGISTER
    socket.on("register-user", (username) => {
        if(!username) return;

        users[username] = socket.id;

        console.log("Registered:", username);

        updateUsers();
    });

    // CALL
    socket.on("call-user", (data) => {
        const target = users[data.to];

        if(target){
            io.to(target).emit("incoming-call", data);
        } else {
            socket.emit("user-offline");
        }
    });

    // CHAT MESSAGE (FIXED)
    socket.on("send-message", (data) => {

        const target = users[data.to];

        if(target){
            io.to(target).emit("receive-message", {
                from: data.from,
                message: data.message
            });
        }
    });

    // DISCONNECT
    socket.on("disconnect", () => {

        for(let u in users){
            if(users[u] === socket.id){
                delete users[u];
                break;
            }
        }

        updateUsers();
        console.log("Disconnected:", socket.id);
    });

});

server.listen(3000, () => {
    console.log("Server running on http://localhost:3000");
});