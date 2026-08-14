const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


/* =========================
   BLUFF PLAYER ID
========================= */

let playerId = localStorage.getItem("bluff_player_id");

if (!playerId) {
    playerId = crypto.randomUUID();
    localStorage.setItem("bluff_player_id", playerId);
}


/* =========================
   CURRENT ROOM
========================= */

let currentRoom = null;
let realtimeChannel = null;


/* =========================
   SCREEN CONTROL
========================= */

function showScreen(screenId) {

    document.querySelectorAll(".screen")
        .forEach(screen => {
            screen.classList.remove("active");
        });

    document.getElementById(screenId)
        .classList.add("active");

    window.scrollTo(0, 0);
}


/* =========================
   HOME → FRIENDS
========================= */

document
    .getElementById("friendsButton")
    .addEventListener("click", function () {

        showScreen("friendsScreen");

    });


/* =========================
   BACK HOME
========================= */

document
    .getElementById("backHomeButton")
    .addEventListener("click", function () {

        showScreen("homeScreen");

    });


/* =========================
   CREATE ROOM
========================= */

document
    .getElementById("createRoomButton")
    .addEventListener("click", createRoom);


async function createRoom() {

    const button =
        document.getElementById("createRoomButton");

    button.disabled = true;
    button.textContent = "CREATING ROOM...";


    const roomCode = Math.random()
        .toString(36)
        .substring(2, 8)
        .toUpperCase();


    const { data, error } =
        await supabaseClient
            .from("rooms")
            .insert({
                code: roomCode,
                host_id: playerId,
                status: "waiting",
                player_count: 1,
                guest_id: null
            })
            .select()
            .single();


    if (error) {

        console.error(error);

        button.disabled = false;
        button.textContent = "CREATE ROOM";

        alert(
            "Could not create room.\n\n" +
            error.message
        );

        return;
    }


    currentRoom = data;


    button.disabled = false;
    button.textContent = "ROOM CREATED ✓";


    document.getElementById("roomCodeDisplay")
        .textContent = data.code;

    document.getElementById("roomCreated")
        .style.display = "block";


    document.getElementById("roomStatus")
        .textContent =
        "Waiting for your friend to join...";


    subscribeToRoom(data.code);

}


/* =========================
   COPY CODE
========================= */

document
    .getElementById("copyCodeButton")
    .addEventListener("click", async function () {

        if (!currentRoom) return;

        const code = currentRoom.code;

        try {

            await navigator.clipboard.writeText(code);

            this.textContent = "COPIED ✓";

            setTimeout(() => {
                this.textContent = "📋 COPY CODE";
            }, 1500);

        } catch {

            alert(
                "Copy failed.\n\nRoom code: " +
                code
            );

        }

    });


/* =========================
   SHARE CODE
========================= */

document
    .getElementById("shareCodeButton")
    .addEventListener("click", async function () {

        if (!currentRoom) return;

        const code = currentRoom.code;

        const shareText =
            "Join my BLUFF game!\n\n" +
            "Room Code: " +
            code;


        if (navigator.share) {

            try {

                await navigator.share({
                    title: "BLUFF",
                    text: shareText
                });

            } catch {
                /* User cancelled share */
            }

        } else {

            try {

                await navigator.clipboard.writeText(shareText);

                this.textContent = "COPIED ✓";

                setTimeout(() => {
                    this.textContent = "↗ SHARE";
                }, 1500);

            } catch {

                alert(shareText);

            }

        }

    });


/* =========================
   JOIN ROOM
========================= */

document
    .getElementById("joinButton")
    .addEventListener("click", joinRoom);


async function joinRoom() {

    const input =
        document.getElementById("joinCodeInput");

    const message =
        document.getElementById("joinMessage");

    const button =
        document.getElementById("joinButton");


    const code =
        input.value
            .trim()
            .toUpperCase();


    if (code.length !== 6) {

        message.textContent =
            "Enter the 6-character room code.";

        return;
    }


    button.disabled = true;
    button.textContent = "JOINING...";
    message.textContent = "";


    const { data, error } =
        await supabaseClient
            .from("rooms")
            .update({
                guest_id: playerId,
                player_count: 2,
                status: "ready",
                updated_at: new Date().toISOString()
            })
            .eq("code", code)
            .eq("status", "waiting")
            .is("guest_id", null)
            .select()
            .single();


    if (error || !data) {

        console.error(error);

        button.disabled = false;
        button.textContent = "JOIN ROOM";

        message.textContent =
            "Room not found or the room is already full.";

        return;
    }


    currentRoom = data;

    button.disabled = false;
    button.textContent = "JOINED ✓";


    openLobby(data, false);

}


/* =========================
   REALTIME ROOM
========================= */

function subscribeToRoom(code) {

    if (realtimeChannel) {

        supabaseClient
            .removeChannel(realtimeChannel);

    }


    realtimeChannel =
        supabaseClient
            .channel("room-" + code)

            .on(
                "postgres_changes",
                {
                    event: "UPDATE",
                    schema: "public",
                    table: "rooms",
                    filter: "code=eq." + code
                },

                payload => {

                    currentRoom = payload.new;

                    updateRoomState(payload.new);

                }
            )

            .subscribe();

}


/* =========================
   ROOM STATE
========================= */

function updateRoomState(room) {

    if (!room) return;


    if (room.player_count >= 2) {

        document.getElementById("roomStatus")
            .textContent =
            "Your friend joined! 🎉";

        openLobby(room, true);

    }

}


/* =========================
   OPEN LOBBY
========================= */

function openLobby(room, isHost) {

    currentRoom = room;

    document.getElementById("lobbyRoomCode")
        .textContent = room.code;


    if (room.player_count >= 2) {

        document.getElementById("lobbyStatus")
            .textContent =
            "Both players are ready. 🎉";

        document.getElementById("friendStatus")
            .textContent =
            "Connected";

        document.getElementById("friendCheck")
            .classList.remove("hidden");

        const startButton =
            document.getElementById("startGameButton");

        startButton.disabled = false;
        startButton.textContent = "START GAME";

    } else {

        document.getElementById("lobbyStatus")
            .textContent =
            "Waiting for your friend...";

        document.getElementById("friendStatus")
            .textContent =
            "Waiting...";

    }


    showScreen("lobbyScreen");


    subscribeToRoom(room.code);

}


/* =========================
   LEAVE LOBBY
========================= */

document
    .getElementById("leaveLobbyButton")
    .addEventListener("click", async function () {

        if (realtimeChannel) {

            await supabaseClient
                .removeChannel(realtimeChannel);

            realtimeChannel = null;

        }


        currentRoom = null;

        showScreen("homeScreen");

    });


/* =========================
   START GAME
========================= */

document
    .getElementById("startGameButton")
    .addEventListener("click", function () {

        alert(
            "GAME ENGINE COMING NEXT.\n\n" +
            "The multiplayer room is ready."
        );

    });


/* =========================
   OTHER MODES
========================= */

document
    .getElementById("matchButton")
    .addEventListener("click", function () {

        alert("BLIND DATE MODE — COMING NEXT.");

    });


document
    .getElementById("desireButton")
    .addEventListener("click", function () {

        alert("UNLOCK DESIRE MODE — COMING NEXT.");

    });