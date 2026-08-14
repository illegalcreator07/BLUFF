const supabaseClient = window.supabase.createClient(
    SUPABASE_URL,
    SUPABASE_KEY
);


/* =========================
   PLAYER
========================= */

let playerId =
    localStorage.getItem("bluff_player_id");

if (!playerId) {

    playerId = crypto.randomUUID();

    localStorage.setItem(
        "bluff_player_id",
        playerId
    );
}


/* =========================
   GAME STATE
========================= */

let currentRoom = null;
let realtimeChannel = null;
let isHost = false;


/* =========================
   PROMPTS
========================= */

const prompts = [

    "What's something you've done that nobody would guess?",

    "What's the weirdest thing you've ever eaten?",

    "What's one thing you would never tell your parents?",

    "What's the most embarrassing thing you've done in public?",

    "What's a skill you secretly wish you had?",

    "What's the biggest lie you've told to get out of something?",

    "What's something you've pretended to understand?",

    "What's one thing you would do if nobody could judge you?",

    "What's your most useless talent?",

    "What's something you have never admitted to anyone?"

];


/* =========================
   SCREEN
========================= */

function showScreen(screenId) {

    document
        .querySelectorAll(".screen")
        .forEach(screen => {

            screen.classList.remove("active");

        });


    const screen =
        document.getElementById(screenId);

    if (!screen) {

        console.error(
            "Screen not found:",
            screenId
        );

        return;
    }


    screen.classList.add("active");

    window.scrollTo(0, 0);
}


/* =========================
   HOME
========================= */

document
    .getElementById("friendsButton")
    .addEventListener("click", function () {

        showScreen("friendsScreen");

    });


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
    .addEventListener(
        "click",
        createRoom
    );


async function createRoom() {

    const button =
        document.getElementById(
            "createRoomButton"
        );


    button.disabled = true;

    button.textContent =
        "CREATING ROOM...";


    const roomCode =
        Math.random()
            .toString(36)
            .substring(2, 8)
            .toUpperCase();


    const {
        data,
        error
    } =
        await supabaseClient
            .from("rooms")
            .insert({

                code: roomCode,

                host_id: playerId,

                status: "waiting",

                player_count: 1,

                guest_id: null,

                phase: "lobby",

                round_number: 0,

                prompt: null,

                host_answer: null,

                guest_answer: null,

                host_submitted: false,

                guest_submitted: false

            })
            .select()
            .single();


    if (error) {

        console.error(error);

        button.disabled = false;

        button.textContent =
            "CREATE ROOM";


        alert(
            "Could not create room.\n\n" +
            error.message
        );

        return;
    }


    currentRoom = data;

    isHost = true;


    button.disabled = false;

    button.textContent =
        "ROOM CREATED ✓";


    document
        .getElementById(
            "roomCodeDisplay"
        )
        .textContent =
        data.code;


    document
        .getElementById(
            "roomCreated"
        )
        .style.display =
        "block";


    document
        .getElementById(
            "roomStatus"
        )
        .textContent =
        "Waiting for your friend to join...";

openLobby(data, true);
}


/* =========================
   COPY
========================= */

document
    .getElementById("copyCodeButton")
    .addEventListener(
        "click",
        async function () {

            if (!currentRoom) return;


            try {

                await navigator.clipboard.writeText(
                    currentRoom.code
                );


                this.textContent =
                    "COPIED ✓";


                setTimeout(() => {

                    this.textContent =
                        "📋 COPY CODE";

                }, 1500);


            } catch {

                alert(
                    "Room code: " +
                    currentRoom.code
                );

            }

        }
    );


/* =========================
   SHARE
========================= */

document
    .getElementById("shareCodeButton")
    .addEventListener(
        "click",
        async function () {

            if (!currentRoom) return;


            const text =
                "Join my BLUFF game!\n\n" +
                "Room Code: " +
                currentRoom.code;


            if (navigator.share) {

                try {

                    await navigator.share({

                        title: "BLUFF",

                        text: text

                    });

                } catch {}

            } else {

                try {

                    await navigator
                        .clipboard
                        .writeText(text);


                    this.textContent =
                        "COPIED ✓";


                    setTimeout(() => {

                        this.textContent =
                            "↗ SHARE";

                    }, 1500);


                } catch {

                    alert(text);

                }

            }

        }
    );


/* =========================
   JOIN
========================= */

document
    .getElementById("joinButton")
    .addEventListener(
        "click",
        joinRoom
    );


async function joinRoom() {

    const input =
        document.getElementById(
            "joinCodeInput"
        );

    const message =
        document.getElementById(
            "joinMessage"
        );

    const button =
        document.getElementById(
            "joinButton"
        );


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

    button.textContent =
        "CHECKING ROOM...";

    message.textContent = "";


    /* FIND ROOM */

    const {
        data: room,
        error: findError
    } =
        await supabaseClient
            .from("rooms")
            .select("*")
            .eq("code", code)
            .maybeSingle();


    if (findError) {

        console.error(findError);

        button.disabled = false;

        button.textContent =
            "JOIN ROOM";

        message.textContent =
            "Could not check the room.";

        return;
    }


    /* ROOM DOES NOT EXIST */

    if (!room) {

        button.disabled = false;

        button.textContent =
            "JOIN ROOM";

        message.textContent =
            "Room not found.";

        return;
    }


    /* ROOM IS FULL */

    if (
        room.guest_id !== null ||
        Number(room.player_count) >= 2
    ) {

        button.disabled = false;

        button.textContent =
            "JOIN ROOM";

        message.textContent =
            "This room is already full.";

        return;
    }


    /* JOIN ROOM */

    button.textContent =
        "JOINING...";


    const {
        data: updatedRoom,
        error: joinError
    } =
        await supabaseClient
            .from("rooms")
            .update({

                guest_id: playerId,

                player_count: 2,

                status: "ready",

                updated_at:
                    new Date().toISOString()

            })
            .eq(
                "code",
                code
            )
            .is(
                "guest_id",
                null
            )
            .eq(
                "player_count",
                1
            )
            .select()
            .maybeSingle();


    if (joinError) {

        console.error(joinError);

        button.disabled = false;

        button.textContent =
            "JOIN ROOM";

        message.textContent =
            "Could not join the room.";

        return;
    }


    /* SOMEONE ELSE JOINED FIRST */

    if (!updatedRoom) {

        button.disabled = false;

        button.textContent =
            "JOIN ROOM";

        message.textContent =
            "This room was just taken. Try another room.";

        return;
    }


    /* SUCCESS */

    currentRoom =
        updatedRoom;

    isHost = false;


    button.disabled = false;

    button.textContent =
        "JOINED ✓";


    message.textContent =
        "Room joined successfully.";


    openLobby(
        updatedRoom,
        false
    );
}


/* =========================
   REALTIME
========================= */

function subscribeToRoom(code) {

    if (realtimeChannel) {

        supabaseClient
            .removeChannel(
                realtimeChannel
            );

    }


    realtimeChannel =
        supabaseClient
            .channel(
                "room-" + code
            )

            .on(

                "postgres_changes",

                {
                    event: "UPDATE",

                    schema: "public",

                    table: "rooms",

                    filter:
                        "code=eq." + code

                },

                payload => {

                    currentRoom =
                        payload.new;


                    handleRoomUpdate(
                        payload.new
                    );

                }

            )

            .subscribe();
}


/* =========================
   ROOM UPDATE
========================= */

function handleRoomUpdate(room) {

    if (!room) return;


    updateLobby(room);


    if (
        room.phase === "question"
    ) {

        showGameScreen(room);

    }


    if (
        room.phase === "reveal"
    ) {

        showReveal(room);

    }

}


/* =========================
   LOBBY
========================= */

function openLobby(
    room,
    host
) {

    currentRoom = room;

    isHost = host;


    document
        .getElementById(
            "lobbyRoomCode"
        )
        .textContent =
        room.code;


    updateLobby(room);


    showScreen(
        "lobbyScreen"
    );


    subscribeToRoom(
        room.code
    );
}


function updateLobby(room) {

    if (!room) return;


    document
        .getElementById(
            "lobbyRoomCode"
        )
        .textContent =
        room.code;


    const friendStatus =
        document.getElementById(
            "friendStatus"
        );


    const friendCheck =
        document.getElementById(
            "friendCheck"
        );


    const startButton =
        document.getElementById(
            "startGameButton"
        );


    if (
        Number(room.player_count) >= 2
    ) {

        document
            .getElementById(
                "lobbyStatus"
            )
            .textContent =
            "Both players are ready. 🎉";


        friendStatus.textContent =
            "Connected";


        friendCheck
            .classList
            .remove("hidden");


        if (isHost) {

            startButton.disabled =
                false;

            startButton.textContent =
                "START GAME";

        } else {

            startButton.disabled =
                true;

            startButton.textContent =
                "WAITING FOR HOST";

        }


    } else {

        document
            .getElementById(
                "lobbyStatus"
            )
            .textContent =
            "Waiting for your friend...";


        friendStatus.textContent =
            "Waiting...";


        friendCheck
            .classList
            .add("hidden");


        startButton.disabled =
            true;


        startButton.textContent =
            "WAITING FOR FRIEND";

    }
}


/* =========================
   START GAME
========================= */

document
    .getElementById(
        "startGameButton"
    )
    .addEventListener(
        "click",
        startGame
    );


async function startGame() {

    if (!isHost) return;

    if (!currentRoom) return;


    const randomPrompt =
        prompts[
            Math.floor(
                Math.random() *
                prompts.length
            )
        ];


    const {
        data,
        error
    } =
        await supabaseClient
            .from("rooms")
            .update({

                phase: "question",

                round_number: 1,

                prompt: randomPrompt,

                host_answer: null,

                guest_answer: null,

                host_submitted: false,

                guest_submitted: false,

                updated_at:
                    new Date().toISOString()

            })
            .eq(
                "code",
                currentRoom.code
            )
            .select()
            .single();


    if (error) {

        console.error(error);

        alert(
            "Could not start game.\n\n" +
            error.message
        );

        return;
    }


    currentRoom = data;

    showGameScreen(data);
}


/* =========================
   GAME SCREEN
========================= */

function showGameScreen(room) {

    currentRoom = room;


    document
        .getElementById(
            "gameRoomCode"
        )
        .textContent =
        room.code;


    document
        .getElementById(
            "roundNumber"
        )
        .textContent =
        room.round_number;


    document
        .getElementById(
            "gamePrompt"
        )
        .textContent =
        room.prompt;


    document
        .getElementById(
            "answerInput"
        )
        .value = "";


    document
        .getElementById(
            "characterCount"
        )
        .textContent =
        "0";


    document
        .getElementById(
            "answerArea"
        )
        .style.display =
        "block";


    document
        .getElementById(
            "waitingArea"
        )
        .style.display =
        "none";


    document
        .getElementById(
            "revealArea"
        )
        .style.display =
        "none";


    showScreen(
        "gameScreen"
    );


    checkSubmissionState(room);
}


/* =========================
   CHARACTER COUNT
========================= */

document
    .getElementById(
        "answerInput"
    )
    .addEventListener(
        "input",
        function () {

            document
                .getElementById(
                    "characterCount"
                )
                .textContent =
                this.value.length;

        }
    );


/* =========================
   SUBMIT ANSWER
========================= */

document
    .getElementById(
        "submitAnswerButton"
    )
    .addEventListener(
        "click",
        submitAnswer
    );


async function submitAnswer() {

    if (!currentRoom) return;


    const input =
        document.getElementById(
            "answerInput"
        );


    const answer =
        input.value.trim();


    if (!answer) {

        alert(
            "Write an answer first."
        );

        return;
    }


    if (answer.length > 180) {

        alert(
            "Keep your answer under 180 characters."
        );

        return;
    }


    const updates = {};


    if (isHost) {

        updates.host_answer =
            answer;

        updates.host_submitted =
            true;

    } else {

        updates.guest_answer =
            answer;

        updates.guest_submitted =
            true;

    }


    updates.updated_at =
        new Date().toISOString();


    const {
        data,
        error
    } =
        await supabaseClient
            .from("rooms")
            .update(updates)
            .eq(
                "code",
                currentRoom.code
            )
            .select()
            .single();


    if (error) {

        console.error(error);

        alert(
            "Could not submit answer.\n\n" +
            error.message
        );

        return;
    }


    currentRoom = data;

    checkSubmissionState(data);
}


/* =========================
   SUBMISSION STATE
========================= */

function checkSubmissionState(room) {

    if (!room) return;


    const mySubmitted =
        isHost
            ? room.host_submitted
            : room.guest_submitted;


    const bothSubmitted =
        room.host_submitted &&
        room.guest_submitted;


    if (bothSubmitted) {

        showReveal(room);

        return;
    }


    if (mySubmitted) {

        document
            .getElementById(
                "answerArea"
            )
            .style.display =
            "none";


        document
            .getElementById(
                "waitingArea"
            )
            .style.display =
            "block";

    }

}


/* =========================
   REVEAL
========================= */

function showReveal(room) {

    currentRoom = room;


    document
        .getElementById(
            "hostAnswerReveal"
        )
        .textContent =
        room.host_answer ||
        "—";


    document
        .getElementById(
            "guestAnswerReveal"
        )
        .textContent =
        room.guest_answer ||
        "—";


    document
        .getElementById(
            "answerArea"
        )
        .style.display =
        "none";


    document
        .getElementById(
            "waitingArea"
        )
        .style.display =
        "none";


    document
        .getElementById(
            "revealArea"
        )
        .style.display =
        "block";


    showScreen(
        "gameScreen"
    );
}


/* =========================
   NEXT ROUND
========================= */

document
    .getElementById(
        "nextRoundButton"
    )
    .addEventListener(
        "click",
        startNextRound
    );


async function startNextRound() {

    if (!isHost) {

        alert(
            "Only the host can start the next round."
        );

        return;
    }


    if (!currentRoom) return;


    const nextRound =
        currentRoom.round_number + 1;


    const randomPrompt =
        prompts[
            Math.floor(
                Math.random() *
                prompts.length
            )
        ];


    const {
        data,
        error
    } =
        await supabaseClient
            .from("rooms")
            .update({

                phase: "question",

                round_number:
                    nextRound,

                prompt:
                    randomPrompt,

                host_answer:
                    null,

                guest_answer:
                    null,

                host_submitted:
                    false,

                guest_submitted:
                    false,

                updated_at:
                    new Date().toISOString()

            })
            .eq(
                "code",
                currentRoom.code
            )
            .select()
            .single();


    if (error) {

        console.error(error);

        alert(
            "Could not start next round."
        );

        return;
    }


    currentRoom = data;

    showGameScreen(data);
}


/* =========================
   LEAVE
========================= */

document
    .getElementById(
        "leaveLobbyButton"
    )
    .addEventListener(
        "click",
        leaveRoom
    );


async function leaveRoom() {

    if (realtimeChannel) {

        await supabaseClient
            .removeChannel(
                realtimeChannel
            );

        realtimeChannel = null;
    }


    currentRoom = null;

    isHost = false;


    showScreen(
        "homeScreen"
    );
}


/* =========================
   OTHER MODES
========================= */

document
    .getElementById(
        "matchButton"
    )
    .addEventListener(
        "click",
        function () {

            alert(
                "BLIND DATE MODE — COMING NEXT."
            );

        }
    );


document
    .getElementById(
        "desireButton"
    )
    .addEventListener(
        "click",
        function () {

            alert(
                "UNLOCK DESIRE MODE — COMING NEXT."
            );

        }
    );

/* =========================
   LOBBY COPY BUTTON
========================= */

document
    .getElementById("copyLobbyCodeButton")
    .addEventListener("click", async function () {

        if (!currentRoom) {
            return;
        }

        const code = currentRoom.code;

        try {

            await navigator.clipboard.writeText(code);

            this.textContent = "COPIED ✓";

            setTimeout(() => {
                this.textContent = "📋 COPY";
            }, 1500);

        } catch (error) {

            alert("Room Code: " + code);

        }

    });