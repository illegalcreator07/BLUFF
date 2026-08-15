/* =========================================================
   BLUFF
   APP.JS — FINAL STABLE MASTER CONTROLLER
   =========================================================

   FRIENDS
   • 2–6 players
   • Category selection
   • Category emojis from questions.js
   • Room creation / join screen
   • No accidental Online mode

   ONLINE
   • 2 or 4 players only
   • No category selection
   • No room code
   • No fake players
   • Supabase Realtime matchmaking
   • Real player count

   GAME
   • Answer
   • Predict
   • Reveal
   • Score
   • Reactions
   • Multiple rounds

   QUESTIONS
   • questions.js remains the source
   • config.js remains untouched
========================================================= */


/* =========================================================
   GLOBAL STATE
========================================================= */

const BLUFF = {

    mode: null,

    nickname: "",

    category: "random",

    playerCount: 2,

    rounds: 5,

    currentRound: 1,

    currentQuestion: null,

    currentTarget: null,

    currentAnswer: null,

    currentPrediction: null,

    players: [],

    scores: {},

    reactions: {},

    usedQuestionIds: [],

    roundAnswers: {},
    roundPredictions: {},

    timer: null,
    timerSeconds: 30,

    predictionTimer: null,
    predictionSeconds: 15,

    predictionStartedAt: null,

    roomCode: null,
    isHost: false,

    onlineChannel: null,
    onlinePlayerId: null,
    onlineMatchId: null,

    waitingForOnlineMatch: false,

    gameStarted: false,

    onlineMatchStarted: false,

    roundStarted: false,

    revealShown: false,

    stats: {
        games: 0,
        wins: 0,
        points: 0
    }

};


/* =========================================================
   DOM HELPERS
========================================================= */

function $(id) {

    return document.getElementById(id);

}


function show(id) {

    const element = $(id);

    if (element) {

        element.classList.remove("hidden");

    }

}


function hide(id) {

    const element = $(id);

    if (element) {

        element.classList.add("hidden");

    }

}


function setText(id, value) {

    const element = $(id);

    if (element) {

        element.textContent =
            value === undefined ||
            value === null
                ? ""
                : String(value);

    }

}


/* =========================================================
   SCREEN MANAGEMENT
========================================================= */

function goToScreen(id) {

    const target = $(id);

    if (!target) {

        console.error(
            "BLUFF: Screen not found:",
            id
        );

        return false;

    }

    document
        .querySelectorAll(".screen")
        .forEach(screen => {

            screen.classList.remove("active");

        });

    target.classList.add("active");

    window.scrollTo(0, 0);

    return true;

}


/* =========================================================
   MODALS
========================================================= */

function showMessage(
    title,
    message,
    icon = "💬"
) {

    setText(
        "messageModalTitle",
        title
    );

    setText(
        "messageModalText",
        message
    );

    setText(
        "messageModalIcon",
        icon
    );

    show("messageModal");

}


function closeMessage() {

    hide("messageModal");

}


/* =========================================================
   RESET GAME STATE
========================================================= */

function resetGameState() {

    stopAllTimers();

    BLUFF.currentRound = 1;

    BLUFF.currentQuestion = null;

    BLUFF.currentTarget = null;

    BLUFF.currentAnswer = null;

    BLUFF.currentPrediction = null;

    BLUFF.players = [];

    BLUFF.scores = {};

    BLUFF.reactions = {};

    BLUFF.usedQuestionIds = [];

    BLUFF.roundAnswers = {};

    BLUFF.roundPredictions = {};

    BLUFF.predictionStartedAt = null;

    BLUFF.roomCode = null;

    BLUFF.isHost = false;

    BLUFF.gameStarted = false;

    BLUFF.onlineMatchStarted = false;

    BLUFF.roundStarted = false;

    BLUFF.revealShown = false;

}


/* =========================================================
   HOME
========================================================= */

function setupHome() {

    $("onlineModeButton")?.addEventListener(
        "click",
        () => {

            startSetup("online");

        }
    );


    $("friendsModeButton")?.addEventListener(
        "click",
        () => {

            startSetup("friends");

        }
    );


    $("profileButton")?.addEventListener(
        "click",
        () => {

            loadProfile();

            goToScreen("profileScreen");

        }
    );


    $("scoringInfoButton")?.addEventListener(
        "click",
        () => {

            show("scoringModal");

        }
    );


    $("closeScoringModal")?.addEventListener(
        "click",
        () => {

            hide("scoringModal");

        }
    );


    $("closeMessageModal")?.addEventListener(
        "click",
        closeMessage
    );


    $("messageModalButton")?.addEventListener(
        "click",
        closeMessage
    );

}


/* =========================================================
   SETUP
========================================================= */

function startSetup(mode) {

    leaveOnlineMatchmaking();

    resetGameState();

    BLUFF.mode = mode;

    BLUFF.nickname =
        localStorage.getItem(
            "bluffNickname"
        ) || "";

    BLUFF.playerCount = 2;

    BLUFF.rounds = 5;

    BLUFF.category = "random";

    renderSetup();

    goToScreen("setupScreen");

}


function renderSetup() {

    const online =
        BLUFF.mode === "online";


    const icon =
        document.querySelector(
            "#setupScreen .setup-icon"
        );


    if (icon) {

        icon.textContent =
            online
                ? "🌐"
                : "🎮";

    }


    const eyebrow =
        document.querySelector(
            "#setupScreen .eyebrow"
        );


    if (eyebrow) {

        eyebrow.textContent =
            online
                ? "ONLINE BLUFF"
                : "GAME SETUP";

    }


    const title =
        document.querySelector(
            "#setupScreen h1"
        );


    if (title) {

        title.textContent =
            online
                ? "Play Online"
                : "Build Your Game";

    }


    const subtitle =
        document.querySelector(
            "#setupScreen .screen-subtitle"
        );


    if (subtitle) {

        subtitle.textContent =
            online
                ? "Choose your players and enter the bluff."
                : "Choose your nickname, category and game settings.";

    }


    const nickname =
        $("nicknameInput");


    if (nickname) {

        nickname.value =
            BLUFF.nickname;

        nickname.placeholder =
            "Enter nickname";

    }


    renderCategories();

    renderPlayerCounts();

    renderRounds();


    const categorySection =
        $("categoryGrid")?.closest(
            ".setup-section"
        );


    if (categorySection) {

        categorySection.style.display =
            online
                ? "none"
                : "";

    }


    const customButton =
        $("customQuestionsButton");


    if (customButton) {

        customButton.style.display =
            online
                ? "none"
                : "";

    }


    const continueButton =
        $("continueSetupButton");


    if (continueButton) {

        continueButton.textContent =
            online
                ? "FIND PLAYERS"
                : "CONTINUE";

    }


    setText(
        "setupMessage",
        ""
    );

}


/* =========================================================
   CATEGORIES
========================================================= */

function getCategoryList() {

    if (
        typeof QUESTION_CATEGORIES ===
        "undefined" ||
        !QUESTION_CATEGORIES
    ) {

        return [];

    }


    if (
        Array.isArray(
            QUESTION_CATEGORIES
        )
    ) {

        return QUESTION_CATEGORIES;

    }


    if (
        typeof QUESTION_CATEGORIES ===
        "object"
    ) {

        return Object.entries(
            QUESTION_CATEGORIES
        ).map(
            ([key, value]) => {

                if (
                    value &&
                    typeof value ===
                        "object"
                ) {

                    return {

                        ...value,

                        id:
                            value.id ||
                            key

                    };

                }

                return {

                    id: key,

                    name: String(value)

                };

            }
        );

    }


    return [];

}


function renderCategories() {

    const grid =
        $("categoryGrid");


    if (!grid) return;


    grid.innerHTML = "";


    const categories =
        getCategoryList();


    categories.forEach(
        category => {

            const card =
                document.createElement(
                    "button"
                );


            card.type = "button";

            card.className =
                "category-card";


            card.innerHTML = `

                <div class="category-emoji">
                    ${escapeHTML(
                        category.emoji ||
                        "🎲"
                    )}
                </div>

                <div class="category-name">
                    ${escapeHTML(
                        category.name ||
                        category.title ||
                        category.id ||
                        "Category"
                    )}
                </div>

                <div class="category-description">
                    ${escapeHTML(
                        category.description ||
                        ""
                    )}
                </div>

            `;


            card.addEventListener(
                "click",
                () => {

                    BLUFF.category =
                        category.id;


                    document
                        .querySelectorAll(
                            ".category-card"
                        )
                        .forEach(
                            c =>
                                c.classList.remove(
                                    "selected"
                                )
                        );


                    card.classList.add(
                        "selected"
                    );


                    console.log(
                        "BLUFF category selected:",
                        BLUFF.category
                    );

                }
            );


            if (
                category.id ===
                BLUFF.category
            ) {

                card.classList.add(
                    "selected"
                );

            }


            grid.appendChild(
                card
            );

        }
    );

}


/* =========================================================
   PLAYER COUNT
========================================================= */

function renderPlayerCounts() {

    const validCounts =
        BLUFF.mode === "online"
            ? [2, 4]
            : [2, 3, 4, 5, 6];


    document
        .querySelectorAll(
            "[data-player-count]"
        )
        .forEach(button => {

            const count =
                Number(
                    button.dataset.playerCount
                );


            button.style.display =
                validCounts.includes(count)
                    ? ""
                    : "none";


            button.classList.toggle(
                "selected",
                count ===
                    BLUFF.playerCount
            );

        });


    if (
        !validCounts.includes(
            BLUFF.playerCount
        )
    ) {

        BLUFF.playerCount =
            validCounts[0];

    }


    document
        .querySelectorAll(
            "[data-player-count]"
        )
        .forEach(button => {

            button.classList.toggle(
                "selected",
                Number(
                    button.dataset.playerCount
                ) ===
                    BLUFF.playerCount
            );

        });

}


/* =========================================================
   ROUNDS
========================================================= */

function renderRounds() {

    document
        .querySelectorAll(
            "[data-rounds]"
        )
        .forEach(button => {

            button.classList.toggle(
                "selected",
                Number(
                    button.dataset.rounds
                ) ===
                    BLUFF.rounds
            );

        });

}


/* =========================================================
   SETUP EVENTS
========================================================= */

function setupSetupScreen() {

    document
        .querySelectorAll(
            "[data-player-count]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const count =
                        Number(
                            button.dataset.playerCount
                        );


                    const allowed =
                        BLUFF.mode ===
                            "online"
                            ? [2, 4]
                            : [2, 3, 4, 5, 6];


                    if (
                        !allowed.includes(
                            count
                        )
                    ) {

                        return;

                    }


                    BLUFF.playerCount =
                        count;


                    renderPlayerCounts();

                }
            );

        });


    document
        .querySelectorAll(
            "[data-rounds]"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    BLUFF.rounds =
                        Number(
                            button.dataset.rounds
                        );


                    renderRounds();

                }
            );

        });


    $("continueSetupButton")?.addEventListener(
        "click",
        continueSetup
    );


    $("setupBackButton")?.addEventListener(
        "click",
        () => {

            stopAllTimers();

            leaveOnlineMatchmaking();

            goToScreen(
                "homeScreen"
            );

        }
    );


    $("customQuestionsButton")?.addEventListener(
        "click",
        () => {

            renderCustomQuestions();

            goToScreen(
                "customQuestionsScreen"
            );

        }
    );

}


/* =========================================================
   CONTINUE SETUP
========================================================= */

function continueSetup() {

    const input =
        $("nicknameInput");


    const nickname =
        input?.value.trim() || "";


    if (!nickname) {

        setText(
            "setupMessage",
            "Enter a nickname to continue."
        );

        input?.focus();

        return;

    }


    if (nickname.length < 2) {

        setText(
            "setupMessage",
            "Nickname must be at least 2 characters."
        );

        input?.focus();

        return;

    }


    BLUFF.nickname =
        nickname.substring(
            0,
            20
        );


    localStorage.setItem(
        "bluffNickname",
        BLUFF.nickname
    );


    setText(
        "setupMessage",
        ""
    );


    if (
        BLUFF.mode ===
        "online"
    ) {

        startOnlineMatchmaking();

    } else {

        goToScreen(
            "roomScreen"
        );

    }

}


/* =========================================================
   FRIEND ROOM SCREEN
========================================================= */

function setupRoomScreen() {

    $("roomBackButton")?.addEventListener(
        "click",
        () => {

            goToScreen(
                "setupScreen"
            );

        }
    );


    $("createRoomButton")?.addEventListener(
        "click",
        createFriendRoom
    );


    $("joinRoomButton")?.addEventListener(
        "click",
        () => {

            joinFriendRoom(
                $("joinCodeInput")?.value
            );

        }
    );

}


/* =========================================================
   CREATE FRIEND ROOM
========================================================= */

function createFriendRoom() {

    BLUFF.mode =
        "friends";


    BLUFF.isHost =
        true;


    BLUFF.roomCode =
        generateRoomCode();


    BLUFF.players = [

        {

            id:
                "local",

            name:
                BLUFF.nickname,

            avatar:
                getInitial(
                    BLUFF.nickname
                ),

            connected:
                true

        }

    ];


    BLUFF.scores = {

        local: 0

    };


    updateLobby();


    goToScreen(
        "lobbyScreen"
    );

}


/* =========================================================
   JOIN FRIEND ROOM
========================================================= */

function joinFriendRoom(code) {

    const clean =
        String(
            code || ""
        )
        .trim()
        .toUpperCase();


    if (
        !/^[A-Z0-9]{6}$/.test(
            clean
        )
    ) {

        setText(
            "joinRoomMessage",
            "Enter a valid 6-character room code."
        );

        return;

    }


    setText(
        "joinRoomMessage",
        ""
    );


    showMessage(
        "ROOM JOINING",
        "The room code is valid. Friend-room networking requires the multiplayer backend.",
        "🏠"
    );

}


/* =========================================================
   LOBBY
========================================================= */

function updateLobby() {

    const online =
        BLUFF.mode ===
        "online";


    setText(
        "lobbyRoomCode",
        online
            ? "ONLINE"
            : BLUFF.roomCode ||
              "------"
    );


    setText(
        "lobbyCategory",
        online
            ? "RANDOM"
            : getCategoryName(
                BLUFF.category
            )
    );


    setText(
        "lobbyPlayerCount",
        BLUFF.playerCount
    );


    setText(
        "lobbyRounds",
        BLUFF.rounds
    );


    renderPlayersList();


    const start =
        $("startGameButton");


    if (!start) return;


    if (online) {

        start.disabled =
            true;

        start.textContent =
            "WAITING FOR PLAYERS";

        return;

    }


    if (
        BLUFF.isHost &&
        BLUFF.players.length >= 2
    ) {

        start.disabled =
            false;

        start.textContent =
            "START BLUFF";

    } else {

        start.disabled =
            true;

        start.textContent =
            "WAITING FOR PLAYERS";

    }


    setText(
        "lobbyStatus",
        `${BLUFF.players.length}/${BLUFF.playerCount} players ready`
    );

}


/* =========================================================
   PLAYER LIST
========================================================= */

function renderPlayersList() {

    const list =
        $("playersList");


    if (!list) return;


    list.innerHTML =
        "";


    BLUFF.players.forEach(
        (player, index) => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "player-list-item";


            item.innerHTML = `

                <div class="player-avatar">
                    ${escapeHTML(
                        player.avatar ||
                        getInitial(
                            player.name
                        )
                    )}
                </div>

                <div class="player-list-name">

                    ${escapeHTML(
                        player.name
                    )}

                    ${
                        index === 0
                            ? '<span class="host-label">HOST</span>'
                            : ''
                    }

                </div>

            `;


            list.appendChild(
                item
            );

        }
    );

}


/* =========================================================
   LOBBY EVENTS
========================================================= */

function setupLobbyScreen() {

    $("leaveLobbyButton")?.addEventListener(
        "click",
        () => {

            stopAllTimers();

            leaveOnlineMatchmaking();

            BLUFF.players = [];

            BLUFF.gameStarted =
                false;

            goToScreen(
                BLUFF.mode === "online"
                    ? "setupScreen"
                    : "roomScreen"
            );

        }
    );


    $("copyLobbyCodeButton")?.addEventListener(
        "click",
        async () => {

            if (
                BLUFF.mode ===
                "online"
            ) {

                return;

            }


            const code =
                BLUFF.roomCode;


            if (!code) return;


            try {

                await navigator.clipboard.writeText(
                    code
                );


                showMessage(
                    "COPIED",
                    "Room code copied.",
                    "📋"
                );

            } catch {

                showMessage(
                    "ROOM CODE",
                    code,
                    "🏠"
                );

            }

        }
    );


    $("startGameButton")?.addEventListener(
        "click",
        () => {

            if (
                BLUFF.mode !==
                "friends"
            ) {

                return;

            }


            if (!BLUFF.isHost) {

                return;

            }


            if (
                BLUFF.players.length <
                2
            ) {

                showMessage(
                    "NOT ENOUGH PLAYERS",
                    "At least 2 players are required.",
                    "👥"
                );

                return;

            }


            startGame();

        }
    );

}


/* =========================================================
   ONLINE MATCHMAKING
========================================================= */

async function startOnlineMatchmaking() {

    stopAllTimers();

    leaveOnlineMatchmaking();

    BLUFF.mode =
        "online";

    BLUFF.waitingForOnlineMatch =
        true;

    BLUFF.onlinePlayerId =
        getPersistentPlayerId();

    BLUFF.onlineMatchStarted =
        false;

    BLUFF.onlineMatchId =
        null;


    prepareOnlineWaitingScreen();


    goToScreen(
        "lobbyScreen"
    );


    const client =
        getSupabaseClient();


    if (!client) {

        showOnlineConnectionError();

        return;

    }


    try {

        await connectToOnlineQueue(
            client
        );

    } catch (error) {

        console.error(
            "BLUFF matchmaking error:",
            error
        );


        showOnlineConnectionError();

    }

}


/* =========================================================
   ONLINE WAITING UI
========================================================= */

function prepareOnlineWaitingScreen() {

    setText(
        "lobbyRoomCode",
        "ONLINE"
    );


    setText(
        "lobbyCategory",
        "RANDOM"
    );


    setText(
        "lobbyPlayerCount",
        BLUFF.playerCount
    );


    setText(
        "lobbyRounds",
        BLUFF.rounds
    );


    setText(
        "lobbyStatus",
        `0/${BLUFF.playerCount} players found`
    );


    const start =
        $("startGameButton");


    if (start) {

        start.disabled =
            true;

        start.textContent =
            "WAITING FOR PLAYERS";

    }


    const codeCard =
        document.querySelector(
            "#lobbyScreen .room-code-card"
        );


    if (codeCard) {

        const label =
            codeCard.querySelector(
                ".room-code-label"
            );


        const help =
            codeCard.querySelector(
                ".room-code-help"
            );


        if (label) {

            label.textContent =
                "ONLINE";

        }


        if (help) {

            help.textContent =
                "Waiting for real players.";

        }

    }


    const list =
        $("playersList");


    if (list) {

        list.innerHTML =
            "";

    }


    addOnlineWaitingPlayer(
        BLUFF.nickname
    );

}


/* =========================================================
   ONLINE WAITING PLAYER
========================================================= */

function addOnlineWaitingPlayer(
    name
) {

    const list =
        $("playersList");


    if (!list) return;


    list.innerHTML =
        "";


    const item =
        document.createElement(
            "div"
        );


    item.className =
        "player-list-item";


    item.innerHTML = `

        <div class="player-avatar">
            ${escapeHTML(
                getInitial(name)
            )}
        </div>

        <div class="player-list-name">
            ${escapeHTML(name)}
        </div>

    `;


    list.appendChild(
        item
    );

}


/* =========================================================
   SUPABASE CONNECTION
========================================================= */

async function connectToOnlineQueue(
    client
) {

    const queue =
        BLUFF.playerCount === 4
            ? "bluff-online-4"
            : "bluff-online-2";


    const channel =
        client.channel(
            queue,
            {
                config: {

                    presence: {

                        key:
                            BLUFF.onlinePlayerId

                    }

                }

            }
        );


    BLUFF.onlineChannel =
        channel;


    channel.on(
        "presence",
        {
            event: "sync"
        },
        processOnlinePresence
    );


    channel.on(
        "presence",
        {
            event: "join"
        },
        processOnlinePresence
    );


    channel.on(
        "presence",
        {
            event: "leave"
        },
        processOnlinePresence
    );


    channel.on(
        "broadcast",
        {
            event: "bluff-game"
        },
        event => {

            handleOnlineBroadcast(
                event?.payload
            );

        }
    );


    await new Promise(
        (resolve, reject) => {

            let settled =
                false;


            const finish =
                (callback, value) => {

                    if (settled) return;

                    settled =
                        true;

                    callback(value);

                };


            channel.subscribe(
                async status => {

                    if (
                        status ===
                        "SUBSCRIBED"
                    ) {

                        try {

                            await channel.track({

                                id:
                                    BLUFF.onlinePlayerId,

                                name:
                                    BLUFF.nickname,

                                desiredPlayers:
                                    BLUFF.playerCount

                            });


                            processOnlinePresence();


                            finish(
                                resolve
                            );

                        } catch (
                            error
                        ) {

                            finish(
                                reject,
                                error
                            );

                        }

                    }


                    if (
                        status ===
                        "CHANNEL_ERROR" ||
                        status ===
                        "TIMED_OUT" ||
                        status ===
                        "CLOSED"
                    ) {

                        finish(
                            reject,
                            new Error(
                                "Supabase channel " +
                                status
                            )
                        );

                    }

                }
            );

        }
    );

}


/* =========================================================
   ONLINE PRESENCE
========================================================= */

function processOnlinePresence() {

    if (
        !BLUFF.waitingForOnlineMatch ||
        !BLUFF.onlineChannel ||
        BLUFF.onlineMatchStarted
    ) {

        return;

    }


    const state =
        BLUFF.onlineChannel.presenceState();


    const playersById =
        new Map();


    Object
        .values(state)
        .flat()
        .forEach(entry => {

            if (!entry?.id) return;


            if (
                Number(
                    entry.desiredPlayers
                ) !==
                    BLUFF.playerCount
            ) {

                return;

            }


            playersById.set(
                entry.id,
                {

                    id:
                        entry.id,

                    name:
                        String(
                            entry.name ||
                            "PLAYER"
                        ).substring(
                            0,
                            20
                        ),

                    desiredPlayers:
                        Number(
                            entry.desiredPlayers
                        )

                }
            );

        });


    const players =
        [...playersById.values()]
            .sort(
                (a, b) =>
                    a.id.localeCompare(
                        b.id
                    )
            );


    const required =
        BLUFF.playerCount;


    if (
        players.length <
        required
    ) {

        updateOnlineWaitingPlayers(
            players.length,
            players
        );

        return;

    }


    const group =
        players.slice(
            0,
            required
        );


    const belongs =
        group.some(
            player =>
                player.id ===
                BLUFF.onlinePlayerId
        );


    if (!belongs) {

        return;

    }


    const matchId =
        "match-" +
        group
            .map(
                player =>
                    player.id
            )
            .join("-");


    startOnlineMatch(
        matchId,
        group,
        group[0].id ===
            BLUFF.onlinePlayerId
    );

}


/* =========================================================
   ONLINE WAITING PLAYERS
========================================================= */

function updateOnlineWaitingPlayers(
    count,
    players
) {

    setText(
        "lobbyStatus",
        `${count}/${BLUFF.playerCount} players found`
    );


    const list =
        $("playersList");


    if (!list) return;


    list.innerHTML =
        "";


    players.forEach(
        player => {

            const item =
                document.createElement(
                    "div"
                );


            item.className =
                "player-list-item";


            item.innerHTML = `

                <div class="player-avatar">
                    ${escapeHTML(
                        getInitial(
                            player.name
                        )
                    )}
                </div>

                <div class="player-list-name">
                    ${escapeHTML(
                        player.name
                    )}
                </div>

            `;


            list.appendChild(
                item
            );

        }
    );

}


/* =========================================================
   START ONLINE MATCH
========================================================= */

function startOnlineMatch(
    matchId,
    group,
    isHost
) {

    if (
        !BLUFF.waitingForOnlineMatch ||
        BLUFF.onlineMatchStarted
    ) {

        return;

    }


    BLUFF.waitingForOnlineMatch =
        false;

    BLUFF.onlineMatchStarted =
        true;

    BLUFF.onlineMatchId =
        matchId;

    BLUFF.isHost =
        isHost;


    BLUFF.players =
        group.map(
            player => ({

                id:
                    player.id,

                name:
                    player.name,

                avatar:
                    getInitial(
                        player.name
                    ),

                connected:
                    true

            })
        );


    BLUFF.scores =
        {};


    BLUFF.players.forEach(
        player => {

            BLUFF.scores[
                player.id
            ] = 0;

        }
    );


    updateLobby();


    if (isHost) {

        broadcastOnline({

            type:
                "GAME_START",

            matchId,

            players:
                BLUFF.players,

            rounds:
                BLUFF.rounds

        });


        setTimeout(
            () => {

                if (
                    BLUFF.onlineMatchStarted &&
                    !BLUFF.gameStarted
                ) {

                    startGame(
                        false
                    );

                }

            },
            700
        );

    }

}


/* =========================================================
   ONLINE BROADCAST
========================================================= */

function broadcastOnline(
    data
) {

    if (
        !BLUFF.onlineChannel
    ) {

        return;

    }


    try {

        BLUFF.onlineChannel.send({

            type:
                "broadcast",

            event:
                "bluff-game",

            payload:
                data

        });

    } catch (error) {

        console.error(
            "BLUFF broadcast error:",
            error
        );

    }

}


/* =========================================================
   ONLINE BROADCAST HANDLER
========================================================= */

function handleOnlineBroadcast(
    data
) {

    if (!data) return;


    if (
        data.matchId &&
        BLUFF.onlineMatchId &&
        data.matchId !==
            BLUFF.onlineMatchId
    ) {

        return;

    }


    switch (
        data.type
    ) {

        case "GAME_START":

            handleRemoteGameStart(
                data
            );

            break;


        case "ROUND":

            handleRemoteRound(
                data
            );

            break;


        case "ANSWER":

            handleRemoteAnswer(
                data
            );

            break;


        case "ROUND_TARGET":

            handleRemoteTarget(
                data
            );

            break;


        case "PREDICTION":

            handleRemotePrediction(
                data
            );

            break;


        case "REVEAL":

            handleRemoteReveal(
                data
            );

            break;


        case "REACTION":

            handleRemoteReaction(
                data
            );

            break;


        case "GAME_END":

            handleRemoteGameEnd(
                data
            );

            break;

    }

}


/* =========================================================
   REMOTE GAME START
========================================================= */

function handleRemoteGameStart(
    data
) {

    if (
        !data.matchId
    ) {

        return;

    }


    if (
        BLUFF.onlineMatchId &&
        data.matchId !==
            BLUFF.onlineMatchId
    ) {

        return;

    }


    BLUFF.waitingForOnlineMatch =
        false;

    BLUFF.onlineMatchStarted =
        true;

    BLUFF.onlineMatchId =
        data.matchId;


    if (
        Array.isArray(
            data.players
        )
    ) {

        BLUFF.players =
            data.players.map(
                player => ({

                    id:
                        player.id,

                    name:
                        player.name,

                    avatar:
                        player.avatar ||
                        getInitial(
                            player.name
                        ),

                    connected:
                        true

                })
            );

    }


    if (
        data.rounds !==
        undefined
    ) {

        BLUFF.rounds =
            Number(
                data.rounds
            ) || 5;

    }


    BLUFF.scores =
        {};


    BLUFF.players.forEach(
        player => {

            BLUFF.scores[
                player.id
            ] = 0;

        }
    );


    if (
        !BLUFF.gameStarted
    ) {

        startGame(
            false
        );

    }

}


/* =========================================================
   GAME START
========================================================= */

function startGame(
    announce = true
) {

    stopAllTimers();


    if (
        BLUFF.mode ===
        "friends"
    ) {

        if (
            BLUFF.players.length <
            2
        ) {

            showMessage(
                "NOT ENOUGH PLAYERS",
                "At least 2 players are required to start.",
                "👥"
            );

            return;

        }

    }


    if (
        BLUFF.mode ===
        "online"
    ) {

        if (
            BLUFF.players.length !==
                BLUFF.playerCount
        ) {

            return;

        }

    }


    BLUFF.gameStarted =
        true;

    BLUFF.currentRound =
        1;

    BLUFF.usedQuestionIds =
        [];

    BLUFF.roundAnswers =
        {};

    BLUFF.roundPredictions =
        {};

    BLUFF.reactions =
        {};

    BLUFF.revealShown =
        false;


    BLUFF.scores =
        BLUFF.scores || {};


    BLUFF.players.forEach(
        player => {

            if (
                BLUFF.scores[
                    player.id
                ] === undefined
            ) {

                BLUFF.scores[
                    player.id
                ] = 0;

            }

        }
    );


    if (
        BLUFF.mode ===
        "online" &&
        announce &&
        BLUFF.isHost
    ) {

        broadcastOnline({

            type:
                "GAME_START",

            matchId:
                BLUFF.onlineMatchId,

            players:
                BLUFF.players,

            rounds:
                BLUFF.rounds

        });

    }


    startRound();

}


/* =========================================================
   START ROUND
========================================================= */

function startRound() {

    stopAllTimers();


    if (!BLUFF.gameStarted) {

        return;

    }


    BLUFF.roundAnswers =
        {};

    BLUFF.roundPredictions =
        {};

    BLUFF.currentTarget =
        null;

    BLUFF.currentAnswer =
        null;

    BLUFF.currentPrediction =
        null;

    BLUFF.predictionStartedAt =
        null;

    BLUFF.revealShown =
        false;

    BLUFF.roundStarted =
        true;


    const question =
        getNextQuestion();


    if (!question) {

        showMessage(
            "NO QUESTIONS",
            "No questions are available in questions.js.",
            "❓"
        );

        return;

    }


    BLUFF.currentQuestion =
        question;


    if (
        BLUFF.mode ===
        "online" &&
        BLUFF.isHost
    ) {

        broadcastOnline({

            type:
                "ROUND",

            matchId:
                BLUFF.onlineMatchId,

            round:
                BLUFF.currentRound,

            question

        });

    }


    renderGameQuestion();


    goToScreen(
        "gameScreen"
    );


    startAnswerTimer();

}


/* =========================================================
   REMOTE ROUND
========================================================= */

function handleRemoteRound(
    data
) {

    if (
        !data.question ||
        !data.round
    ) {

        return;

    }


    const round =
        Number(
            data.round
        );


    if (
        !Number.isFinite(round)
    ) {

        return;

    }


    if (
        round !==
        BLUFF.currentRound
    ) {

        return;

    }


    BLUFF.currentQuestion =
        data.question;

    BLUFF.roundAnswers =
        {};

    BLUFF.roundPredictions =
        {};

    BLUFF.currentTarget =
        null;

    BLUFF.currentPrediction =
        null;

    BLUFF.revealShown =
        false;

    BLUFF.roundStarted =
        true;


    renderGameQuestion();


    goToScreen(
        "gameScreen"
    );


    startAnswerTimer();

}


/* =========================================================
   QUESTION SELECTION
========================================================= */

function getNextQuestion() {

    const category =
        BLUFF.mode ===
            "online"
            ? "random"
            : BLUFF.category;


    if (
        typeof getRandomQuestion ===
        "function"
    ) {

        try {

            const question =
                getRandomQuestion(
                    category,
                    BLUFF.usedQuestionIds
                );


            if (question) {

                if (
                    question.id !==
                    undefined
                ) {

                    if (
                        !BLUFF.usedQuestionIds.includes(
                            question.id
                        )
                    ) {

                        BLUFF.usedQuestionIds.push(
                            question.id
                        );

                    }

                }


                return question;

            }

        } catch (error) {

            console.error(
                "BLUFF getRandomQuestion error:",
                error
            );

        }

    }


    let bank =
        typeof QUESTION_BANK !==
        "undefined"
            ? QUESTION_BANK
            : null;


    if (!bank) {

        return null;

    }


    let questions =
        [];


    if (
        Array.isArray(bank)
    ) {

        questions =
            [...bank];

    } else if (
        typeof bank ===
        "object"
    ) {

        Object
            .values(bank)
            .forEach(list => {

                if (
                    Array.isArray(list)
                ) {

                    questions.push(
                        ...list
                    );

                }

            });

    }


    if (
        category !==
        "random"
    ) {

        const filtered =
            questions.filter(
                question =>
                    question.category ===
                    category
            );


        if (
            filtered.length
        ) {

            questions =
                filtered;

        }

    }


    let available =
        questions.filter(
            question =>
                question.id ===
                    undefined ||
                !BLUFF.usedQuestionIds.includes(
                    question.id
                )
        );


    if (
        !available.length
    ) {

        BLUFF.usedQuestionIds =
            [];


        available =
            questions;

    }


    if (
        !available.length
    ) {

        return null;

    }


    const question =
        available[
            Math.floor(
                Math.random() *
                available.length
            )
        ];


    if (
        question.id !==
        undefined
    ) {

        BLUFF.usedQuestionIds.push(
            question.id
        );

    }


    return question;

}


/* =========================================================
   GAME QUESTION UI
========================================================= */

function renderGameQuestion() {

    const question =
        BLUFF.currentQuestion;


    if (!question) return;


    setText(
        "roundNumber",
        BLUFF.currentRound
    );


    setText(
        "gameQuestion",
        question.text ||
        question.question ||
        ""
    );


    const category =
        question.category ||
        (
            BLUFF.mode ===
            "online"
                ? "random"
                : BLUFF.category
        );


    setText(
        "gameCategoryName",
        getCategoryName(
            category
        )
    );


    setText(
        "gameCategoryEmoji",
        getCategoryEmoji(
            category
        )
    );


    setText(
        "gameRoomCode",
        BLUFF.mode ===
            "online"
            ? "ONLINE"
            : BLUFF.roomCode ||
              "------"
    );


    setText(
        "gameTitle",
        "Everyone answers."
    );


    const input =
        $("answerInput");


    if (input) {

        input.value =
            "";

    }


    setText(
        "characterCount",
        "0"
    );


    show(
        "answerSection"
    );


    hide(
        "answerWaitingSection"
    );


    updateProgress();

}


/* =========================================================
   ANSWER INPUT
========================================================= */

function setupAnswerInput() {

    $("answerInput")?.addEventListener(
        "input",
        () => {

            setText(
                "characterCount",
                $("answerInput")
                    ?.value.length ||
                0
            );

        }
    );


    $("submitAnswerButton")?.addEventListener(
        "click",
        () => {

            submitAnswer(false);

        }
    );

}


/* =========================================================
   ANSWER TIMER
========================================================= */

function startAnswerTimer() {

    stopAnswerTimer();


    BLUFF.timerSeconds =
        30;


    updateAnswerTimer();


    BLUFF.timer =
        setInterval(
            () => {

                BLUFF.timerSeconds--;

                updateAnswerTimer();


                if (
                    BLUFF.timerSeconds <=
                    0
                ) {

                    stopAnswerTimer();

                    submitAnswer(
                        true
                    );

                }

            },
            1000
        );

}


function updateAnswerTimer() {

    setText(
        "timerNumber",
        Math.max(
            0,
            BLUFF.timerSeconds
        )
    );

}


function stopAnswerTimer() {

    if (
        BLUFF.timer
    ) {

        clearInterval(
            BLUFF.timer
        );

        BLUFF.timer =
            null;

    }

}


/* =========================================================
   SUBMIT ANSWER
========================================================= */

function submitAnswer(
    autoSubmit = false
) {

    if (
        !BLUFF.currentQuestion ||
        !BLUFF.gameStarted
    ) {

        return;

    }


    const input =
        $("answerInput");


    let answer =
        input?.value.trim() ||
        "";


    if (
        !answer &&
        !autoSubmit
    ) {

        setText(
            "gameTitle",
            "Give them something to predict 😈"
        );

        input?.focus();

        return;

    }


    if (!answer) {

        answer =
            "I ran out of time.";

    }


    stopAnswerTimer();


    const playerId =
        getCurrentPlayerId();


    if (
        BLUFF.roundAnswers[
            playerId
        ] !== undefined
    ) {

        return;

    }


    BLUFF.currentAnswer =
        answer;


    BLUFF.roundAnswers[
        playerId
    ] =
        answer;


    showAnswerLocked();


    if (
        BLUFF.mode ===
        "online"
    ) {

        broadcastOnline({

            type:
                "ANSWER",

            matchId:
                BLUFF.onlineMatchId,

            round:
                BLUFF.currentRound,

            playerId,

            answer

        });


        checkOnlineAnswers();

    } else {

        /*
          Friends/local MVP:
          once the local player submits,
          move to prediction.
        */

        setTimeout(
            () => {

                if (
                    BLUFF.gameStarted
                ) {

                    startPredictionPhase();

                }

            },
            400
        );

    }

}


/* =========================================================
   ANSWER LOCKED
========================================================= */

function showAnswerLocked() {

    hide(
        "answerSection"
    );

    show(
        "answerWaitingSection"
    );

}


/* =========================================================
   REMOTE ANSWER
========================================================= */

function handleRemoteAnswer(
    data
) {

    if (
        !data.playerId ||
        data.round !==
            BLUFF.currentRound
    ) {

        return;

    }


    if (
        !BLUFF.players.some(
            player =>
                player.id ===
                data.playerId
        )
    ) {

        return;

    }


    if (
        BLUFF.roundAnswers[
            data.playerId
        ] !== undefined
    ) {

        return;

    }


    BLUFF.roundAnswers[
        data.playerId
    ] =
        String(
            data.answer ||
            ""
        );


    checkOnlineAnswers();

}


/* =========================================================
   ONLINE ANSWER CHECK
========================================================= */

function checkOnlineAnswers() {

    if (
        BLUFF.mode !==
        "online" ||
        !BLUFF.gameStarted
    ) {

        return;

    }


    const required =
        BLUFF.players.length;


    const answered =
        Object.keys(
            BLUFF.roundAnswers
        ).length;


    if (
        answered <
        required
    ) {

        return;

    }


    if (
        BLUFF.isHost
    ) {

        startPredictionPhase();

    }

}


/* =========================================================
   PREDICTION PHASE
========================================================= */

function startPredictionPhase() {

    stopAllTimers();


    if (
        BLUFF.mode ===
        "online"
    ) {

        if (
            !BLUFF.isHost
        ) {

            return;

        }

    }


    const target =
        selectTargetPlayer();


    if (!target) {

        showMessage(
            "NOT ENOUGH PLAYERS",
            "A target player could not be selected.",
            "👥"
        );

        return;

    }


    BLUFF.currentTarget =
        target;


    if (
        BLUFF.mode ===
        "online"
    ) {

        broadcastOnline({

            type:
                "ROUND_TARGET",

            matchId:
                BLUFF.onlineMatchId,

            round:
                BLUFF.currentRound,

            targetId:
                target.id

        });

    }


    renderPrediction(
        target
    );


    goToScreen(
        "predictionScreen"
    );


    startPredictionTimer();

}


/* =========================================================
   REMOTE TARGET
========================================================= */

function handleRemoteTarget(
    data
) {

    if (
        data.round !==
        BLUFF.currentRound
    ) {

        return;

    }


    const target =
        BLUFF.players.find(
            player =>
                player.id ===
                data.targetId
        );


    if (!target) {

        return;

    }


    BLUFF.currentTarget =
        target;


    renderPrediction(
        target
    );


    goToScreen(
        "predictionScreen"
    );


    startPredictionTimer();

}


/* =========================================================
   TARGET SELECTION
========================================================= */

function selectTargetPlayer() {

    const currentId =
        getCurrentPlayerId();


    const available =
        BLUFF.players.filter(
            player =>

                player.id !==
                    currentId &&

                BLUFF.roundAnswers[
                    player.id
                ] !== undefined

        );


    if (!available.length) {

        return null;

    }


    return available[
        (BLUFF.currentRound - 1) %
        available.length
    ];

}


/* =========================================================
   PREDICTION UI
========================================================= */

function renderPrediction(
    target
) {

    if (!target) return;


    setText(
        "predictionRoomCode",
        BLUFF.mode ===
            "online"
            ? "ONLINE"
            : BLUFF.roomCode ||
              "------"
    );


    setText(
        "targetPlayerAvatar",
        getInitial(
            target.name
        )
    );


    setText(
        "targetPlayerName",
        target.name
    );


    setText(
        "predictionQuestion",
        BLUFF.currentQuestion?.text ||
        BLUFF.currentQuestion?.question ||
        ""
    );


    buildPredictionOptions(
        target
    );


    hide(
        "predictionWaiting"
    );

}


/* =========================================================
   PREDICTION OPTIONS
========================================================= */

function buildPredictionOptions(
    target
) {

    const container =
        $("predictionOptions");


    if (!container) return;


    container.innerHTML =
        "";


    const targetAnswer =
        BLUFF.roundAnswers[
            target.id
        ];


    if (
        targetAnswer ===
        undefined
    ) {

        return;

    }


    const entries =
        Object.entries(
            BLUFF.roundAnswers
        );


    const options =
        [];


    entries.forEach(
        ([playerId, answer]) => {

            if (
                !options.some(
                    option =>
                        option.answer ===
                        answer
                )
            ) {

                options.push({

                    answer,

                    playerId

                });

            }

        }
    );


    if (
        !options.some(
            option =>
                option.playerId ===
                target.id
        )
    ) {

        options.push({

            answer:
                targetAnswer,

            playerId:
                target.id

        });

    }


    shuffle(
        options
    );


    options.forEach(
        (option, index) => {

            const button =
                document.createElement(
                    "button"
                );


            button.type =
                "button";


            button.className =
                "prediction-option";


            button.innerHTML = `

                <span class="prediction-option-letter">
                    ${String.fromCharCode(
                        65 + index
                    )}
                </span>

                <span class="prediction-option-text">
                    ${escapeHTML(
                        option.answer
                    )}
                </span>

            `;


            button.addEventListener(
                "click",
                () => {

                    submitPrediction(
                        option,
                        button,
                        false
                    );

                }
            );


            container.appendChild(
                button
            );

        }
    );

}


/* =========================================================
   PREDICTION TIMER
========================================================= */

function startPredictionTimer() {

    stopPredictionTimer();


    BLUFF.predictionSeconds =
        15;


    BLUFF.predictionStartedAt =
        Date.now();


    updatePredictionTimer();


    BLUFF.predictionTimer =
        setInterval(
            () => {

                BLUFF.predictionSeconds--;

                updatePredictionTimer();


                if (
                    BLUFF.predictionSeconds <=
                    0
                ) {

                    stopPredictionTimer();

                    submitPrediction(
                        null,
                        null,
                        true
                    );

                }

            },
            1000
        );

}


function updatePredictionTimer() {

    setText(
        "predictionTimer",
        Math.max(
            0,
            BLUFF.predictionSeconds
        )
    );

}


function stopPredictionTimer() {

    if (
        BLUFF.predictionTimer
    ) {

        clearInterval(
            BLUFF.predictionTimer
        );

        BLUFF.predictionTimer =
            null;

    }

}


/* =========================================================
   SUBMIT PREDICTION
========================================================= */

function submitPrediction(
    option,
    button,
    timedOut = false
) {

    if (
        !BLUFF.gameStarted ||
        !BLUFF.currentTarget
    ) {

        return;

    }


    const playerId =
        getCurrentPlayerId();


    if (
        BLUFF.roundPredictions[
            playerId
        ]
    ) {

        return;

    }


    stopPredictionTimer();


    const elapsed =
        BLUFF.predictionStartedAt
            ? Math.max(
                0,
                Math.floor(
                    (
                        Date.now() -
                        BLUFF.predictionStartedAt
                    ) / 1000
                )
            )
            : 15;


    const prediction = {

        playerId,

        selectedAnswer:
            option?.answer ||
            "",

        selectedPlayerId:
            option?.playerId ||
            null,

        targetId:
            BLUFF.currentTarget?.id ||
            null,

        timedOut,

        timeTaken:
            Math.min(
                15,
                elapsed
            )

    };


    BLUFF.currentPrediction =
        prediction;


    BLUFF.roundPredictions[
        playerId
    ] =
        prediction;


    if (button) {

        document
            .querySelectorAll(
                ".prediction-option"
            )
            .forEach(
                element => {

                    element.disabled =
                        true;

                }
            );


        button.classList.add(
            "selected"
        );

    }


    showPredictionLocked();


    if (
        BLUFF.mode ===
        "online"
    ) {

        broadcastOnline({

            type:
                "PREDICTION",

            matchId:
                BLUFF.onlineMatchId,

            round:
                BLUFF.currentRound,

            playerId,

            targetId:
                prediction.targetId,

            selectedAnswer:
                prediction.selectedAnswer,

            selectedPlayerId:
                prediction.selectedPlayerId,

            timedOut,

            timeTaken:
                prediction.timeTaken

        });


        checkOnlinePredictions();

    } else {

        setTimeout(
            () => {

                showReveal();

            },
            500
        );

    }

}


/* =========================================================
   PREDICTION LOCKED
========================================================= */

function showPredictionLocked() {

    $("predictionOptions")
        ?.querySelectorAll(
            "button"
        )
        .forEach(
            button => {

                button.disabled =
                    true;

            }
        );


    show(
        "predictionWaiting"
    );

}


/* =========================================================
   REMOTE PREDICTION
========================================================= */

function handleRemotePrediction(
    data
) {

    if (
        !data.playerId ||
        data.round !==
            BLUFF.currentRound
    ) {

        return;

    }


    if (
        !BLUFF.players.some(
            player =>
                player.id ===
                data.playerId
        )
    ) {

        return;

    }


    if (
        BLUFF.roundPredictions[
            data.playerId
        ]
    ) {

        return;

    }


    BLUFF.roundPredictions[
        data.playerId
    ] = {

        playerId:
            data.playerId,

        selectedAnswer:
            data.selectedAnswer ||
            "",

        selectedPlayerId:
            data.selectedPlayerId ||
            null,

        targetId:
            data.targetId ||
            null,

        timedOut:
            Boolean(
                data.timedOut
            ),

        timeTaken:
            Number(
                data.timeTaken
            ) || 15

    };


    checkOnlinePredictions();

}


/* =========================================================
   ONLINE PREDICTION CHECK
========================================================= */

function checkOnlinePredictions() {

    if (
        BLUFF.mode !==
        "online" ||
        !BLUFF.gameStarted
    ) {

        return;

    }


    const required =
        BLUFF.players.length;


    const count =
        Object.keys(
            BLUFF.roundPredictions
        ).length;


    if (
        count <
        required
    ) {

        return;

    }


    if (
        BLUFF.isHost &&
        !BLUFF.revealShown
    ) {

        broadcastOnline({

            type:
                "REVEAL",

            matchId:
                BLUFF.onlineMatchId,

            round:
                BLUFF.currentRound

        });


        showReveal();

    }

}


/* =========================================================
   REVEAL
========================================================= */

function showReveal() {

    if (
        BLUFF.revealShown
    ) {

        return;

    }


    stopAllTimers();


    const target =
        BLUFF.currentTarget;


    if (!target) {

        return;

    }


    BLUFF.revealShown =
        true;


    const realAnswer =
        BLUFF.roundAnswers[
            target.id
        ];


    setText(
        "revealTargetAvatar",
        getInitial(
            target.name
        )
    );


    setText(
        "revealTargetName",
        target.name
    );


    setText(
        "revealQuestion",
        BLUFF.currentQuestion?.text ||
        BLUFF.currentQuestion?.question ||
        ""
    );


    setText(
        "realAnswer",
        realAnswer ||
        "No answer"
    );


    renderPredictionResults();

    calculateRoundScores();


    goToScreen(
        "revealScreen"
    );

}


/* =========================================================
   REMOTE REVEAL
========================================================= */

function handleRemoteReveal(
    data
) {

    if (
        data.round !==
        BLUFF.currentRound
    ) {

        return;

    }


    showReveal();

}


/* =========================================================
   PREDICTION RESULTS
========================================================= */

function renderPredictionResults() {

    const container =
        $("predictionResults");


    if (!container) return;


    container.innerHTML =
        "";


    const target =
        BLUFF.currentTarget;


    Object
        .values(
            BLUFF.roundPredictions
        )
        .forEach(
            prediction => {

                const player =
                    BLUFF.players.find(
                        p =>
                            p.id ===
                            prediction.playerId
                    );


                if (!player) return;


                const correct =
                    prediction.selectedPlayerId ===
                    target?.id;


                const item =
                    document.createElement(
                        "div"
                    );


                item.className =
                    "prediction-result-item";


                item.innerHTML = `

                    <div class="prediction-result-name">
                        ${escapeHTML(
                            player.name
                        )}
                    </div>

                    <div class="prediction-result-answer">
                        ${escapeHTML(
                            prediction.selectedAnswer ||
                            "No prediction"
                        )}
                    </div>

                    <div class="prediction-result-status">
                        ${
                            correct
                                ? "✓ CORRECT"
                                : "✕ WRONG"
                        }
                    </div>

                `;


                container.appendChild(
                    item
                );

            }
        );

}


/* =========================================================
   SCORING
========================================================= */

function calculateRoundScores() {

    const results =
        $("roundScoreResults");


    if (results) {

        results.innerHTML =
            "";

    }


    const target =
        BLUFF.currentTarget;


    Object
        .values(
            BLUFF.roundPredictions
        )
        .forEach(
            prediction => {

                const playerId =
                    prediction.playerId;


                const correct =
                    prediction.selectedPlayerId ===
                    target?.id;


                let points =
                    0;


                if (correct) {

                    points =
                        100;


                    const timeTaken =
                        Number(
                            prediction.timeTaken
                        );


                    if (
                        Number.isFinite(
                            timeTaken
                        ) &&
                        timeTaken <= 5
                    ) {

                        points +=
                            25;

                    } else if (
                        Number.isFinite(
                            timeTaken
                        ) &&
                        timeTaken <= 10
                    ) {

                        points +=
                            10;

                    }

                }


                if (
                    BLUFF.scores[
                        playerId
                    ] === undefined
                ) {

                    BLUFF.scores[
                        playerId
                    ] = 0;

                }


                if (
                    !prediction._scored
                ) {

                    BLUFF.scores[
                        playerId
                    ] +=
                        points;


                    prediction._scored =
                        true;

                }


                if (results) {

                    const player =
                        BLUFF.players.find(
                            p =>
                                p.id ===
                                playerId
                        );


                    const row =
                        document.createElement(
                            "div"
                        );


                    row.className =
                        "round-score-row";


                    row.innerHTML = `

                        <span>
                            ${escapeHTML(
                                player?.name ||
                                "PLAYER"
                            )}
                        </span>

                        <strong>
                            +${points}
                        </strong>

                    `;


                    results.appendChild(
                        row
                    );

                }

            }
        );


    updateProgress();

}


/* =========================================================
   REACTIONS
========================================================= */

function setupReactions() {

    document
        .querySelectorAll(
            ".reaction-button"
        )
        .forEach(button => {

            button.addEventListener(
                "click",
                () => {

                    const reaction =
                        button.dataset.reaction;


                    const playerId =
                        getCurrentPlayerId();


                    if (
                        BLUFF.reactions[
                            playerId
                        ]
                    ) {

                        return;

                    }


                    BLUFF.reactions[
                        playerId
                    ] =
                        reaction;


                    document
                        .querySelectorAll(
                            ".reaction-button"
                        )
                        .forEach(
                            item => {

                                item.disabled =
                                    true;

                            }
                        );


                    button.classList.add(
                        "selected"
                    );


                    if (
                        BLUFF.mode ===
                        "online"
                    ) {

                        broadcastOnline({

                            type:
                                "REACTION",

                            matchId:
                                BLUFF.onlineMatchId,

                            round:
                                BLUFF.currentRound,

                            playerId,

                            reaction

                        });

                    }

                }
            );

        });

}


/* =========================================================
   REMOTE REACTION
========================================================= */

function handleRemoteReaction(
    data
) {

    if (
        !data.playerId
    ) {

        return;

    }


    BLUFF.reactions[
        data.playerId
    ] =
        data.reaction;

}


/* =========================================================
   NEXT ROUND
========================================================= */

function setupNextRound() {

    $("nextRoundButton")?.addEventListener(
        "click",
        () => {

            if (
                !BLUFF.gameStarted
            ) {

                return;

            }


            if (
                BLUFF.currentRound >=
                BLUFF.rounds
            ) {

                finishGame();

                return;

            }


            BLUFF.currentRound++;


            BLUFF.roundAnswers =
                {};

            BLUFF.roundPredictions =
                {};

            BLUFF.reactions =
                {};

            BLUFF.currentTarget =
                null;

            BLUFF.currentPrediction =
                null;

            BLUFF.revealShown =
                false;


            if (
                BLUFF.mode ===
                "online"
            ) {

                if (
                    BLUFF.isHost
                ) {

                    startRound();

                }

            } else {

                startRound();

            }

        }
    );

}


/* =========================================================
   FINISH GAME
========================================================= */

function finishGame() {

    if (
        !BLUFF.gameStarted
    ) {

        return;

    }


    stopAllTimers();


    BLUFF.gameStarted =
        false;


    BLUFF.roundStarted =
        false;


    if (
        BLUFF.mode ===
        "online" &&
        BLUFF.isHost
    ) {

        broadcastOnline({

            type:
                "GAME_END",

            matchId:
                BLUFF.onlineMatchId

        });

    }


    renderResults();

    updateStats();


    goToScreen(
        "resultsScreen"
    );

}


/* =========================================================
   REMOTE GAME END
========================================================= */

function handleRemoteGameEnd() {

    stopAllTimers();


    if (
        !BLUFF.gameStarted
    ) {

        return;

    }


    BLUFF.gameStarted =
        false;


    BLUFF.roundStarted =
        false;


    renderResults();

    updateStats();


    goToScreen(
        "resultsScreen"
    );

}


/* =========================================================
   RESULTS
========================================================= */

function renderResults() {

    const ranking =
        [...BLUFF.players]
            .sort(
                (a, b) =>
                    (
                        BLUFF.scores[
                            b.id
                        ] || 0
                    ) -
                    (
                        BLUFF.scores[
                            a.id
                        ] || 0
                    )
            );


    const winner =
        ranking[0];


    if (winner) {

        setText(
            "winnerName",
            winner.name
        );


        setText(
            "winnerScore",
            BLUFF.scores[
                winner.id
            ] || 0
        );

    }


    const leaderboard =
        $("finalLeaderboard");


    if (leaderboard) {

        leaderboard.innerHTML =
            "";


        ranking.forEach(
            (player, index) => {

                const row =
                    document.createElement(
                        "div"
                    );


                row.className =
                    "leaderboard-row";


                row.innerHTML = `

                    <div class="leaderboard-rank">
                        ${index + 1}
                    </div>

                    <div class="leaderboard-name">
                        ${escapeHTML(
                            player.name
                        )}
                    </div>

                    <div class="leaderboard-score">
                        ${
                            BLUFF.scores[
                                player.id
                            ] || 0
                        }
                    </div>

                `;


                leaderboard.appendChild(
                    row
                );

            }
        );

    }


    const stats =
        $("gameStats");


    if (stats) {

        stats.innerHTML = `

            <div class="stat-card">

                <strong>
                    ${BLUFF.rounds}
                </strong>

                <span>
                    ROUNDS
                </span>

            </div>

            <div class="stat-card">

                <strong>
                    ${BLUFF.players.length}
                </strong>

                <span>
                    PLAYERS
                </span>

            </div>

            <div class="stat-card">

                <strong>
                    ${
                        BLUFF.scores[
                            getCurrentPlayerId()
                        ] || 0
                    }
                </strong>

                <span>
                    YOUR POINTS
                </span>

            </div>

        `;

    }

}


/* =========================================================
   RESULTS EVENTS
========================================================= */

function setupResults() {

    $("playAgainButton")?.addEventListener(
        "click",
        () => {

            stopAllTimers();

            leaveOnlineMatchmaking();

            startSetup(
                BLUFF.mode ||
                "friends"
            );

        }
    );


    $("resultsHomeButton")?.addEventListener(
        "click",
        () => {

            stopAllTimers();

            leaveOnlineMatchmaking();

            resetGameState();

            goToScreen(
                "homeScreen"
            );

        }
    );


    $("saveGameButton")?.addEventListener(
        "click",
        () => {

            const data = {

                date:
                    new Date()
                        .toISOString(),

                mode:
                    BLUFF.mode,

                rounds:
                    BLUFF.rounds,

                players:
                    BLUFF.players,

                scores:
                    BLUFF.scores

            };


            localStorage.setItem(
                "bluffLastGame",
                JSON.stringify(
                    data
                )
            );


            showMessage(
                "GAME SAVED",
                "Your latest game has been saved on this device.",
                "💾"
            );

        }
    );


    $("addFriendsButton")?.addEventListener(
        "click",
        () => {

            showMessage(
                "FRIENDS",
                "Player friend requests will be connected to the online account system.",
                "👥"
            );

        }
    );

}


/* =========================================================
   CUSTOM QUESTIONS
========================================================= */

function renderCustomQuestions() {

    const list =
        $("customQuestionList");


    if (!list) return;


    list.innerHTML =
        "";


    let saved =
        [];


    try {

        saved =
            JSON.parse(
                localStorage.getItem(
                    "bluffCustomQuestions"
                ) ||
                "[]"
            );

    } catch {

        saved =
            [];

    }


    if (
        !Array.isArray(saved) ||
        !saved.length
    ) {

        addCustomQuestionRow();

        return;

    }


    saved.forEach(
        question => {

            addCustomQuestionRow(
                question
            );

        }
    );

}


function addCustomQuestionRow(
    value = ""
) {

    const list =
        $("customQuestionList");


    if (!list) return;


    const row =
        document.createElement(
            "div"
        );


    row.className =
        "custom-question-row";


    row.innerHTML = `

        <input
            class="text-input custom-question-input"
            type="text"
            maxlength="180"
            placeholder="Write your question..."
            value="${escapeAttribute(
                value
            )}"
        >

        <button
            type="button"
            class="secondary-action-button remove-custom-question"
        >
            ✕
        </button>

    `;


    row
        .querySelector(
            ".remove-custom-question"
        )
        ?.addEventListener(
            "click",
            () => {

                row.remove();

            }
        );


    list.appendChild(
        row
    );

}


function setupCustomQuestions() {

    $("addCustomQuestionButton")?.addEventListener(
        "click",
        () => {

            addCustomQuestionRow();

        }
    );


    $("saveCustomPackButton")?.addEventListener(
        "click",
        () => {

            const questions =
                [
                    ...document.querySelectorAll(
                        ".custom-question-input"
                    )
                ]
                .map(
                    input =>
                        input.value.trim()
                )
                .filter(Boolean);


            if (
                !questions.length
            ) {

                showMessage(
                    "EMPTY PACK",
                    "Add at least one question.",
                    "✍️"
                );

                return;

            }


            localStorage.setItem(
                "bluffCustomQuestions",
                JSON.stringify(
                    questions
                )
            );


            showMessage(
                "PACK SAVED",
                `${questions.length} questions saved.`,
                "✅"
            );

        }
    );


    $("customBackButton")?.addEventListener(
        "click",
        () => {

            goToScreen(
                "setupScreen"
            );

        }
    );

}


/* =========================================================
   PROFILE
========================================================= */

function setupProfile() {

    $("profileBackButton")?.addEventListener(
        "click",
        () => {

            goToScreen(
                "homeScreen"
            );

        }
    );


    $("loginButton")?.addEventListener(
        "click",
        () => {

            showMessage(
                "ACCOUNT",
                "Account sign-in will be connected through Supabase authentication.",
                "🔐"
            );

        }
    );


    $("friendsListButton")?.addEventListener(
        "click",
        () => {

            showMessage(
                "FRIENDS",
                "Your friends and requests will appear here.",
                "👥"
            );

        }
    );

}


/* =========================================================
   PROFILE DATA
========================================================= */

function loadProfile() {

    const nickname =
        localStorage.getItem(
            "bluffNickname"
        ) ||
        "PLAYER";


    setText(
        "profileName",
        nickname
    );


    setText(
        "profileGames",
        BLUFF.stats.games
    );


    setText(
        "profileWins",
        BLUFF.stats.wins
    );


    setText(
        "profilePoints",
        BLUFF.stats.points
    );

}


/* =========================================================
   STATS
========================================================= */

function updateStats() {

    const playerId =
        getCurrentPlayerId();


    const score =
        BLUFF.scores[
            playerId
        ] || 0;


    BLUFF.stats.games++;


    BLUFF.stats.points +=
        score;


    const highest =
        Math.max(
            0,
            ...Object.values(
                BLUFF.scores
            )
        );


    if (
        score === highest &&
        score > 0
    ) {

        BLUFF.stats.wins++;

    }


    localStorage.setItem(
        "bluffStats",
        JSON.stringify(
            BLUFF.stats
        )
    );

}


/* =========================================================
   ONLINE LEAVE
========================================================= */

function leaveOnlineMatchmaking() {

    BLUFF.waitingForOnlineMatch =
        false;

    BLUFF.onlineMatchStarted =
        false;

    BLUFF.onlineMatchId =
        null;


    if (
        BLUFF.onlineChannel
    ) {

        try {

            BLUFF.onlineChannel.untrack();

        } catch (error) {

            console.warn(
                "BLUFF untrack error:",
                error
            );

        }


        try {

            BLUFF.onlineChannel.unsubscribe();

        } catch (error) {

            console.warn(
                "BLUFF unsubscribe error:",
                error
            );

        }

    }


    BLUFF.onlineChannel =
        null;

}


/* =========================================================
   ONLINE ERROR
========================================================= */

function showOnlineConnectionError() {

    setText(
        "lobbyStatus",
        "Online matchmaking is unavailable."
    );


    showMessage(
        "ONLINE UNAVAILABLE",
        "BLUFF could not connect to the multiplayer server.",
        "⚠️"
    );

}


/* =========================================================
   TIMERS
========================================================= */

function stopAllTimers() {

    stopAnswerTimer();

    stopPredictionTimer();

}


/* =========================================================
   CURRENT PLAYER
========================================================= */

function getCurrentPlayerId() {

    if (
        BLUFF.mode ===
        "online"
    ) {

        return (
            BLUFF.onlinePlayerId ||
            "online-local"
        );

    }


    return "local";

}


/* =========================================================
   PLAYER ID
========================================================= */

function getPersistentPlayerId() {

    let id =
        localStorage.getItem(
            "bluffPlayerId"
        );


    if (!id) {

        id =
            "p-" +
            Date.now().toString(36) +
            "-" +
            Math.random()
                .toString(36)
                .slice(2, 8);


        localStorage.setItem(
            "bluffPlayerId",
            id
        );

    }


    return id;

}


/* =========================================================
   ROOM CODE
========================================================= */

function generateRoomCode() {

    const chars =
        "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";


    let code =
        "";


    for (
        let i = 0;
        i < 6;
        i++
    ) {

        code +=
            chars[
                Math.floor(
                    Math.random() *
                    chars.length
                )
            ];

    }


    return code;

}


/* =========================================================
   CATEGORY HELPERS
========================================================= */

function getCategory(
    id
) {

    const categories =
        getCategoryList();


    return categories.find(
        category =>
            category.id ===
            id
    ) || null;

}


function getCategoryName(
    id
) {

    if (
        id === "random"
    ) {

        return "Random";

    }


    const category =
        getCategory(id);


    return (
        category?.name ||
        category?.title ||
        String(
            id ||
            "Random"
        )
    );

}


function getCategoryEmoji(
    id
) {

    if (
        id === "random"
    ) {

        return "🎲";

    }


    const category =
        getCategory(id);


    return (
        category?.emoji ||
        "🎲"
    );

}


/* =========================================================
   SUPABASE CLIENT
========================================================= */

function getSupabaseClient() {

    if (
        window.supabaseClient
    ) {

        return window.supabaseClient;

    }


    if (
        !window.supabase ||
        typeof window.supabase.createClient !==
            "function"
    ) {

        return null;

    }


    const config =
        window.SUPABASE_CONFIG ||
        {};


    const url =
        window.SUPABASE_URL ||
        window.supabaseUrl ||
        config.url;


    const key =
        window.SUPABASE_ANON_KEY ||
        window.supabaseAnonKey ||
        config.anonKey;


    if (
        !url ||
        !key
    ) {

        return null;

    }


    try {

        window.supabaseClient =
            window.supabase.createClient(
                url,
                key
            );


        return window.supabaseClient;

    } catch (error) {

        console.error(
            "Supabase initialization error:",
            error
        );


        return null;

    }

}


/* =========================================================
   PROGRESS
========================================================= */

function updateProgress() {

    const bar =
        $("gameProgressBar");


    if (!bar) return;


    const percentage =
        BLUFF.rounds > 0
            ? (
                BLUFF.currentRound /
                BLUFF.rounds
            ) * 100
            : 0;


    bar.style.width =
        `${Math.min(
            100,
            percentage
        )}%`;

}


/* =========================================================
   UTILITIES
========================================================= */

function getInitial(
    name
) {

    return (
        String(
            name ||
            "?"
        )
        .trim()
        .charAt(0)
        .toUpperCase()
        ||
        "?"
    );

}


function shuffle(
    array
) {

    for (
        let i =
            array.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() *
                (i + 1)
            );


        [
            array[i],
            array[j]
        ] =
        [
            array[j],
            array[i]
        ];

    }


    return array;

}


function escapeHTML(
    value
) {

    return String(
        value ?? ""
    )
    .replace(
        /&/g,
        "&amp;"
    )
    .replace(
        /</g,
        "&lt;"
    )
    .replace(
        />/g,
        "&gt;"
    )
    .replace(
        /"/g,
        "&quot;"
    )
    .replace(
        /'/g,
        "&#039;"
    );

}


function escapeAttribute(
    value
) {

    return escapeHTML(
        value
    );

}


/* =========================================================
   LOAD SAVED DATA
========================================================= */

function loadSavedData() {

    const nickname =
        localStorage.getItem(
            "bluffNickname"
        );


    if (nickname) {

        BLUFF.nickname =
            nickname;

    }


    try {

        const savedStats =
            JSON.parse(
                localStorage.getItem(
                    "bluffStats"
                ) ||
                "null"
            );


        if (
            savedStats &&
            typeof savedStats ===
                "object"
        ) {

            BLUFF.stats = {

                games:
                    Number(
                        savedStats.games
                    ) || 0,

                wins:
                    Number(
                        savedStats.wins
                    ) || 0,

                points:
                    Number(
                        savedStats.points
                    ) || 0

            };

        }

    } catch {

        /*
          Keep default stats.
        */

    }

}


/* =========================================================
   INITIALIZATION
========================================================= */

function initBLUFF() {

    try {

        loadSavedData();


        setupHome();

        setupSetupScreen();

        setupRoomScreen();

        setupLobbyScreen();

        setupAnswerInput();

        setupReactions();

        setupNextRound();

        setupCustomQuestions();

        setupResults();

        setupProfile();


        BLUFF.mode =
            null;

        BLUFF.category =
            "random";

        BLUFF.playerCount =
            2;

        BLUFF.rounds =
            5;


        goToScreen(
            "homeScreen"
        );


        console.log(
            "BLUFF initialized successfully."
        );


    } catch (error) {

        console.error(
            "BLUFF initialization failed:",
            error
        );


        const home =
            $("homeScreen");


        if (home) {

            document
                .querySelectorAll(
                    ".screen"
                )
                .forEach(
                    screen =>
                        screen.classList.remove(
                            "active"
                        )
                );


            home.classList.add(
                "active"
            );

        }

    }

}


/* =========================================================
   BOOT
========================================================= */

if (
    document.readyState ===
    "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initBLUFF
    );

} else {

    initBLUFF();

}