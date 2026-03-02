const express = require("express");
const http = require("http");
const { Server } = require("socket.io");
const { WebcastPushConnection } = require("tiktok-live-connector");

const app = express();
const server = http.createServer(app);
const io = new Server(server);

const PORT = 3000;
const TIKTOK_USERNAME = "onlyjosuesy";

app.use(express.static("public"));

const tiktok = new WebcastPushConnection(TIKTOK_USERNAME);

let users = {};

const POINTS = {
  comment: 1,
  like: 1,
  gift: 5
};

function updateRanking() {
  const ranking = Object.values(users)
    .sort((a, b) => b.points - a.points);

  console.log("📤 Enviando ranking:", ranking.length);

  io.emit("rankingUpdate", ranking);
}

// 🔥 Conexión simple
tiktok.connect()
  .then(() => console.log("✅ Conectado al Live"))
  .catch(err => console.error("❌ Error conectando:", err));

tiktok.on("chat", data => {
  console.log("💬", data.comment);

  addPoints(
    data.uniqueId,
    data.profilePictureUrl,
    POINTS.comment,
    data.comment
  );

  io.emit("newComment", {
    name: data.uniqueId,
    picture: data.profilePictureUrl,
    comment: data.comment
  });
});

tiktok.on("like", data => {
  addPoints(
    data.uniqueId,
    data.profilePictureUrl,
    POINTS.like
  );
});

tiktok.on("gift", data => {
  addPoints(
    data.uniqueId,
    data.profilePictureUrl,
    POINTS.gift
  );
});

function addPoints(id, picture, amount, comment = null) {
  if (!users[id]) {
    users[id] = {
      name: id,
      picture: picture,
      points: 0,
      lastComment: ""
    };
  }

  users[id].points += amount;

  if (comment) {
    users[id].lastComment = comment;
  }

  updateRanking();
}

server.listen(PORT, () => {
  console.log(`🚀 Servidor en http://localhost:${PORT}`);
});