const express = require("express");
const http = require("http");
const path = require("path");
const socketIO = require("socket.io");


const admin = require("firebase-admin");
const serviceAccount = require("./serviceAccountKey.json"); 

admin.initializeApp({
  credential: admin.credential.cert(serviceAccount)
});

const db = admin.firestore();

const app = express();
const server = http.createServer(app);
const io = socketIO(server);


app.use(express.static(path.join(__dirname, "public")));

app.get("/", (req, res) => {
    res.sendFile(path.join(__dirname, "public/index.html"));
});


io.on("connection", async (socket) => {
    console.log("🟢 Usuário conectado:", socket.id);

    
    const snapshot = await db.collection("posts").orderBy("timestamp", "asc").get();
    snapshot.forEach(doc => {
        socket.emit("receivedMessage", doc.data());
    });

   
    socket.on("sendMessage", async (data) => {
       
        await db.collection("posts").add(data);

        
        io.emit("receivedMessage", data);
    });
});

server.listen(3000, () => {
    console.log("🟢 Servidor rodando em http://localhost:3000");
});
