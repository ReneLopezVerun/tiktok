const socket = io();
const rankingDiv = document.getElementById("ranking");
const liveCommentsDiv = document.getElementById("liveComments");

socket.on("connect", () => {
  console.log("🟢 Conectado a socket");
});

socket.on("rankingUpdate", ranking => {
  console.log("📥 Ranking recibido:", ranking.length);
  renderRanking(ranking);
});

socket.on("newComment", data => {
  showLiveComment(data);
});

function renderRanking(ranking) {
  rankingDiv.innerHTML = "";

  if (ranking.length === 0) {
    rankingDiv.innerHTML = "<p>No hay usuarios todavía...</p>";
    return;
  }

  ranking.forEach((user, index) => {
    const div = document.createElement("div");
    div.className = "user";

    if (index === 0) {
      div.classList.add("position-1");
    }

    div.innerHTML = `
      <span>#${index + 1}</span>
      <img src="${user.picture}" />
      <div class="user-content">
          <strong>${user.name}</strong>
          <div class="comment">
            💬 ${user.lastComment || ""}
          </div>
      </div>
      <span>${user.points} pts</span>
    `;

    rankingDiv.appendChild(div);
  });
}

function showLiveComment(data) {
  const div = document.createElement("div");
  div.className = "live-comment";

  div.innerHTML = `
    <img src="${data.picture}" />
    <div>
      <strong>${data.name}</strong><br/>
      ${data.comment}
    </div>
  `;

  liveCommentsDiv.prepend(div);

  if (liveCommentsDiv.children.length > 20) {
    liveCommentsDiv.removeChild(liveCommentsDiv.lastChild);
  }
}