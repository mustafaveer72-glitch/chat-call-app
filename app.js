const socket = io();
const continueBtn = document.getElementById("continueBtn");

continueBtn.addEventListener("click", () => {

    const username = document.getElementById("username").value.trim();

    if(username === ""){
        alert("Please enter a username.");
        return;
    }

    localStorage.setItem("username", username);
socket.emit("register-user", username);
   document.querySelector(".container").innerHTML = `
    <h2>Waiting for calls...</h2>
    <p id="status">Connected as ${username}</p>
`;

});socket.on("connected", (id) => {
    console.log("Connected to server:", id);
});socket.on("incoming-call", (data) => {
    document.querySelector(".container").innerHTML = `
        <h2>📞 Incoming Call</h2>
        <p>${data.from} is calling you</p>

        <button id="acceptBtn">Accept</button>
        <button id="declineBtn">Decline</button>

        <p id="status"></p>
    `;

    document.getElementById("acceptBtn").onclick = () => {
        socket.emit("accept-call", { to: data.from });
        document.getElementById("status").innerText = "Accepted ✅";
    };

    document.getElementById("declineBtn").onclick = () => {
        socket.emit("decline-call", { to: data.from });
        document.getElementById("status").innerText = "Declined ❌";
    };
});