/* =========================================================
   BLUFF
   APP.JS — DEBUGGED MASTER CONTROLLER
   =========================================================
   FRIENDS
   • 2–6 players
   • Category selection
   • Category emojis from questions.js
   • Room creation / join screen

   ONLINE
   • 2 or 4 players only
   • No category selection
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
    onlineMatchStarted: false,

    gameStarted: false,
    roundStarted: false,
    revealShown: false,

    mutualSubTargetIndex: 0,
    roundBluffRewarded: false,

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

    if (!element) {
        return;
    }

    element.textContent =
        value === undefined || value === null
            ? ""
            : String(value);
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

    BLUFF.mutualSubTargetIndex = 0;
    BLUFF.roundBluffRewarded = false;
}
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

    if (mode === "friends") {
        /*
         * Friends mode: room-first. You decide whether
         * you're hosting or joining before anything else.
         * Category/players/rounds only matter to the host,
         * so they're chosen AFTER "Create Room" is tapped.
         * A guest just needs a name and a code.
         */
        renderRoomScreen();
        goToScreen("roomScreen");
        return;
    }

    renderSetup();

    goToScreen("setupScreen");
}


/*
 * Prepares the Room screen (Friends mode entry point):
 * pre-fills the nickname field and clears any leftover
 * join-code state from a previous attempt.
 */
function renderRoomScreen() {

    const nicknameInput =
        $("roomNicknameInput");

    if (nicknameInput) {
        nicknameInput.value =
            BLUFF.nickname || "";
    }

    const joinInput =
        $("joinCodeInput");

    if (joinInput) {
        joinInput.value = "";
    }

    setText("joinRoomMessage", "");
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
            online ? "🌐" : "🎮";
    }

    const eyebrow =
        document.querySelector(
            "#setupScreen .eyebrow"
        );

    if (eyebrow) {
        eyebrow.textContent =
            online
                ? "ONLINE BLUFF"
                : "HOSTING A ROOM";
    }

    const title =
        document.querySelector(
            "#setupScreen h1"
        );

    if (title) {
        title.textContent =
            online
                ? "Play Online"
                : "Set Up Your Room";
    }

    const subtitle =
        document.querySelector(
            "#setupScreen .screen-subtitle"
        );

    if (subtitle) {
        subtitle.textContent =
            online
                ? "Choose your players and enter the bluff."
                : "Pick a category and game settings for your room.";
    }

    /*
     * Friends mode reaches this screen AFTER the Room
     * screen, where the nickname was already captured —
     * so it's hidden here rather than asked twice.
     * Online mode still asks for it here, since it has
     * no Room screen step of its own.
     */
    const nicknameSection =
        $("nicknameInput")?.closest(
            ".setup-section"
        );

    if (nicknameSection) {
        nicknameSection.style.display =
            online ? "" : "none";
    }

    const nickname =
        $("nicknameInput");

    if (nickname) {
        nickname.value = BLUFF.nickname;
        nickname.placeholder = "Enter nickname";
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
            online ? "none" : "";
    }

    const customButton =
        $("customQuestionsButton");

    if (customButton) {
        customButton.style.display =
            online ? "none" : "";
    }

    const playerCountSection =
        document
            .querySelectorAll(
                "[data-player-count]"
            )[0]
            ?.closest(".setup-section");

    if (playerCountSection) {
        playerCountSection.style.display =
            online ? "none" : "";
    }

    const continueButton =
        $("continueSetupButton");

    if (continueButton) {
        continueButton.textContent =
            online
                ? "FIND PLAYERS"
                : "CREATE ROOM";
    }

    setText(
        "setupMessage",
        ""
    );
}
function getCategoryList() {

    if (
        typeof QUESTION_CATEGORIES === "undefined" ||
        !QUESTION_CATEGORIES
    ) {
        return [];
    }

    if (Array.isArray(QUESTION_CATEGORIES)) {
        return QUESTION_CATEGORIES;
    }

    if (
        typeof QUESTION_CATEGORIES === "object"
    ) {
        return Object.entries(
            QUESTION_CATEGORIES
        ).map(
            ([key, value]) => {

                if (
                    value &&
                    typeof value === "object"
                ) {
                    return {
                        ...value,
                        id: value.id || key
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

    if (!grid) {
        return;
    }

    grid.innerHTML = "";

    const categories =
        getCategoryList();

    categories.forEach(category => {

        const card =
            document.createElement("button");

        card.type = "button";
        card.className = "category-card";

        card.innerHTML = `
            <div class="category-emoji">
                ${escapeHTML(
                    category.emoji || "🎲"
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
                    category.description || ""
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
                        c => {
                            c.classList.remove(
                                "selected"
                            );
                        }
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

        grid.appendChild(card);
    });
}


/* =========================================================
   PLAYER COUNT
   ========================================================= */

function renderPlayerCounts() {

    const validCounts =
        BLUFF.mode === "online"
            ? [2]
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
                count === BLUFF.playerCount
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
                ) === BLUFF.playerCount
            );
        });
}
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
                ) === BLUFF.rounds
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
                        BLUFF.mode === "online"
                            ? [2]
                            : [2, 3, 4, 5, 6];

                    if (
                        !allowed.includes(count)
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

                    const rounds =
                        Number(
                            button.dataset.rounds
                        );

                    if (
                        !Number.isFinite(rounds) ||
                        rounds <= 0
                    ) {
                        return;
                    }

                    BLUFF.rounds =
                        rounds;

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
                BLUFF.mode === "friends"
                    ? "roomScreen"
                    : "homeScreen"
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
function continueSetup() {

    if (BLUFF.mode === "friends") {
        /*
         * Nickname was already captured and validated
         * on the Room screen before we ever got here.
         */
        createFriendsRoomAsHost();
        return;
    }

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
        nickname.substring(0, 20);

    localStorage.setItem(
        "bluffNickname",
        BLUFF.nickname
    );

    setText(
        "setupMessage",
        ""
    );

    startOnlineMatchmaking();
}


/*
 * Creates the room as host: generates a code, connects
 * the Supabase channel, and moves straight to the lobby.
 * This is the "Create Room" path's actual room creation —
 * it now happens AFTER category/players/rounds are chosen,
 * not before.
 */
async function createFriendsRoomAsHost() {

    const code = generateRoomCode();

    BLUFF.roomCode = code;
    BLUFF.isHost = true;
    BLUFF.onlinePlayerId = getPersistentPlayerId();

    const connected =
        await connectFriendsChannel(code, true);

    if (!connected) {
        showOnlineConnectionError();
        return;
    }

    BLUFF.players = [{
        id: BLUFF.onlinePlayerId,
        name: BLUFF.nickname,
        avatar: getInitial(BLUFF.nickname),
        connected: true
    }];

    BLUFF.scores[BLUFF.onlinePlayerId] = 0;

    goToScreen("lobbyScreen");
    updateLobby();
}

/* =========================================================
ANSWER TIMER
========================================================= */

function startAnswerTimer() {
    stopAnswerTimer();

    BLUFF.timerSeconds = 30;
    updateAnswerTimer();

    BLUFF.timer = setInterval(() => {
        if (!BLUFF.gameStarted || !BLUFF.roundStarted) {
            stopAnswerTimer();
            return;
        }

        BLUFF.timerSeconds--;
        updateAnswerTimer();

        if (BLUFF.timerSeconds <= 0) {
            stopAnswerTimer();
            submitAnswer(true);
        }
    }, 1000);
}

function updateAnswerTimer() {
    setText(
        "timerNumber",
        Math.max(0, Number(BLUFF.timerSeconds) || 0)
    );
}

function stopAnswerTimer() {
    if (BLUFF.timer !== null) {
        clearInterval(BLUFF.timer);
        BLUFF.timer = null;
    }
}
function submitAnswer(autoSubmit = false) {
    if (
        !BLUFF.currentQuestion ||
        !BLUFF.gameStarted ||
        !BLUFF.roundStarted
    ) {
        return;
    }

    const input = $("answerInput");

    let answer = input?.value.trim() || "";

    if (!answer && !autoSubmit) {
        setText(
            "gameTitle",
            "Give them something to predict 😈"
        );

        input?.focus();
        return;
    }

    if (!answer) {
        answer = "I ran out of time.";
    }

    stopAnswerTimer();

    const playerId = getCurrentPlayerId();

    if (
        BLUFF.roundAnswers[playerId] !== undefined
    ) {
        return;
    }

    BLUFF.currentAnswer = answer;

    BLUFF.roundAnswers[playerId] = answer;

    showAnswerLocked();

    if (isNetworkedMode()) {
        broadcastOnline({
            type: "ANSWER",
            matchId: BLUFF.onlineMatchId,
            round: BLUFF.currentRound,
            playerId,
            answer
        });

        checkOnlineAnswers();
    } else {
        setTimeout(() => {
            if (
                BLUFF.gameStarted &&
                BLUFF.roundStarted &&
                !BLUFF.currentTarget
            ) {
                startPredictionPhase();
            }
        }, 400);
    }
}


/* =========================================================
ANSWER LOCKED
========================================================= */

function showAnswerLocked() {
    hide("answerSection");
    show("answerWaitingSection");
}


/* =========================================================
REMOTE ANSWER
========================================================= */

function handleRemoteAnswer(data) {
    if (!data || !data.playerId) {
        return;
    }

    if (
        Number(data.round) !==
        Number(BLUFF.currentRound)
    ) {
        return;
    }

    if (
        !BLUFF.players.some(
            player => player.id === data.playerId
        )
    ) {
        return;
    }

    if (
        BLUFF.roundAnswers[data.playerId] !== undefined
    ) {
        return;
    }

    BLUFF.roundAnswers[data.playerId] =
        String(data.answer || "");

    checkOnlineAnswers();
}


/* =========================================================
ONLINE ANSWER CHECK
========================================================= */

function checkOnlineAnswers() {
    if (
        !isNetworkedMode() ||
        !BLUFF.gameStarted
    ) {
        return;
    }

    const required = BLUFF.players.length;

    const answered =
        Object.keys(BLUFF.roundAnswers).length;

    if (answered < required) {
        return;
    }

    if (
        BLUFF.isHost &&
        !BLUFF.revealShown
    ) {
        startPredictionPhase();
    }
}
function renderPrediction(target) {
    if (!target) {
        return;
    }

    setText(
        "predictionRoomCode",
        BLUFF.mode === "online"
            ? "ONLINE"
            : BLUFF.roomCode || "------"
    );

    setText(
        "targetPlayerAvatar",
        getInitial(target.name)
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

    const isTargetHere =
        String(getCurrentPlayerId()) ===
        String(target.id);

    if (isTargetHere) {
        /*
         * You're the one being predicted about this
         * phase - there's nothing to tap, just wait
         * for everyone else's guesses.
         */
        const container = $("predictionOptions");

        if (container) {
            container.innerHTML = "";
        }

        setText(
            "predictionWaitingTitle",
            "THEY'RE READING YOU"
        );

        setText(
            "predictionWaitingText",
            "Everyone else is guessing your answer..."
        );

        show("predictionWaiting");
    } else {
        buildPredictionOptions(target);
        hide("predictionWaiting");
    }
}


/* =========================================================
PREDICTION TIMER
========================================================= */

function startPredictionTimer() {
    stopPredictionTimer();

    BLUFF.predictionSeconds = 15;

    BLUFF.predictionStartedAt = Date.now();

    updatePredictionTimer();

    BLUFF.predictionTimer = setInterval(() => {
        BLUFF.predictionSeconds--;

        updatePredictionTimer();

        if (BLUFF.predictionSeconds <= 0) {
            stopPredictionTimer();

            submitPrediction(true);
        }
    }, 1000);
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
    if (BLUFF.predictionTimer) {
        clearInterval(BLUFF.predictionTimer);
        BLUFF.predictionTimer = null;
    }
}
function buildPredictionOptions(target) {
    const container = $("predictionOptions");

    if (!container || !target) {
        return;
    }

    container.innerHTML = "";

    const targetAnswer =
        BLUFF.roundAnswers[target.id];

    const myId = getCurrentPlayerId();

    const otherAnswers = BLUFF.players
        .filter(
            player =>
                player.id !== target.id &&
                /*
                 * Never use the viewer's OWN answer as a
                 * decoy - they wrote it, so they'd
                 * instantly recognize and rule it out,
                 * making the guess trivially easier.
                 */
                String(player.id) !== String(myId) &&
                BLUFF.roundAnswers[player.id] !== undefined
        )
        .map(
            player =>
                BLUFF.roundAnswers[player.id]
        )
        .filter(Boolean);

    const options = [];

    if (targetAnswer) {
        options.push({
            answer: targetAnswer,
            playerId: target.id
        });
    }

    otherAnswers.forEach(answer => {
        if (
            !options.some(
                option => option.answer === answer
            )
        ) {
            options.push({
                answer: answer,
                playerId: null
            });
        }
    });

    /*
     * Fill any remaining slots with contextual decoys
     * written for this specific question, so a small
     * game doesn't fall back to a generic, obviously-fake
     * placeholder every round.
     */
    const decoyPool =
        Array.isArray(BLUFF.currentQuestion?.decoys)
            ? shuffle([...BLUFF.currentQuestion.decoys])
            : [];

    while (
        options.length < 3 &&
        decoyPool.length
    ) {
        const decoy = decoyPool.shift();

        if (
            !options.some(
                option => option.answer === decoy
            )
        ) {
            options.push({
                answer: decoy,
                playerId: null
            });
        }
    }

    while (options.length < 3) {
        options.push({
            answer: "Something completely unexpected",
            playerId: null
        });
    }

    shuffle(options);

    options.slice(0, 4).forEach(option => {
        const button =
            document.createElement("button");

        button.type = "button";
        button.className =
            "prediction-option";

        button.textContent = option.answer;

        button.dataset.playerId =
            option.playerId || "";

        button.addEventListener(
            "click",
            () => {
                /*
                 * IMPORTANT: submitPrediction expects
                 * (option, buttonElement, timedOut) —
                 * passing arguments out of order here
                 * previously sent the option object into
                 * the "button" slot, which crashed on
                 * button.classList.add(...) since a plain
                 * data object has no .classList.
                 */
                submitPrediction(
                    option,
                    button,
                    false
                );
            }
        );

        container.appendChild(button);
    });
}
function showReveal() {
    if (BLUFF.revealShown) {
        return;
    }

    stopAllTimers();

    const target = BLUFF.currentTarget;

    if (!target) {
        return;
    }

    BLUFF.revealShown = true;

    const realAnswer =
        BLUFF.roundAnswers[target.id] ||
        "No answer";

    setText(
        "revealTargetAvatar",
        getInitial(target.name)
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
        realAnswer
    );

    renderPredictionResults();
    calculateRoundScores();

    const nextButton = $("nextRoundButton");

    if (nextButton) {
        if (isNetworkedMode() && !BLUFF.isHost) {
            nextButton.disabled = true;
            nextButton.textContent = "WAITING FOR HOST";
        } else {
            nextButton.disabled = false;
            nextButton.textContent =
                BLUFF.players.length === 2 &&
                BLUFF.mutualSubTargetIndex === 0
                    ? "SEE THE OTHER SIDE"
                    : (
                        BLUFF.currentRound >= BLUFF.rounds
                            ? "SEE RESULTS"
                            : "NEXT ROUND"
                    );
        }
    }

    goToScreen("revealScreen");
}


/* =========================================================
REMOTE REVEAL
========================================================= */

function handleRemoteReveal(data) {
    if (!data) {
        return;
    }

    const round =
        Number(data.round);

    if (
        !Number.isFinite(round) ||
        round !== BLUFF.currentRound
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

    if (!container) {
        return;
    }

    container.innerHTML = "";

    const target =
        BLUFF.currentTarget;

    if (!target) {
        return;
    }

    Object
        .values(BLUFF.roundPredictions)
        .forEach(prediction => {

            const player =
                BLUFF.players.find(
                    p =>
                        String(p.id) ===
                        String(prediction.playerId)
                );

            if (!player) {
                return;
            }

            const correct =
                String(
                    prediction.selectedPlayerId
                ) ===
                String(target.id);

            const item =
                document.createElement("div");

            item.className =
                "prediction-result-row";

            item.innerHTML = `
                <div class="prediction-result-name">
                    ${escapeHTML(
                        player.name || "PLAYER"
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

            container.appendChild(item);
        });
}


/* =========================================================
SCORING
========================================================= */

function calculateRoundScores() {
    const results =
        $("roundScoreResults");

    if (results) {
        results.innerHTML = "";
    }

    const target =
        BLUFF.currentTarget;

    if (!target) {
        return;
    }

    const predictions =
        Object.values(
            BLUFF.roundPredictions
        );

    let targetCorrectlyPredicted = 0;

    predictions.forEach(
        prediction => {

            const playerId =
                prediction.playerId;

            const correct =
                String(
                    prediction.selectedPlayerId
                ) ===
                String(target.id);

            let points = 0;

            if (correct) {
                points = 100;

                const timeTaken =
                    Number(
                        prediction.timeTaken
                    );

                if (
                    Number.isFinite(timeTaken) &&
                    timeTaken <= 5
                ) {
                    points += 25;
                } else if (
                    Number.isFinite(timeTaken) &&
                    timeTaken <= 10
                ) {
                    points += 10;
                }

                targetCorrectlyPredicted++;
            }

            if (
                BLUFF.scores[playerId] ===
                undefined
            ) {
                BLUFF.scores[playerId] = 0;
            }

            /*
             * Prevent the same prediction
             * from being scored twice.
             */
            if (!prediction._scored) {

                BLUFF.scores[playerId] +=
                    points;

                prediction._scored = true;
            }

            if (results) {

                const player =
                    BLUFF.players.find(
                        p =>
                            String(p.id) ===
                            String(playerId)
                    );

                const row =
                    document.createElement("div");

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

                results.appendChild(row);
            }
        }
    );

    /*
     * BLUFF reward:
     * If nobody correctly predicts
     * the target, the target fooled
     * everyone and receives a bonus.
     */
    if (
        targetCorrectlyPredicted === 0 &&
        predictions.length > 0
    ) {
        const targetId =
            target.id;

        if (
            BLUFF.scores[targetId] ===
            undefined
        ) {
            BLUFF.scores[targetId] = 0;
        }

        if (
            !BLUFF.roundBluffRewarded
        ) {
            BLUFF.scores[targetId] +=
                50;

            BLUFF.roundBluffRewarded =
                true;

            if (results) {

                const row =
                    document.createElement("div");

                row.className =
                    "round-score-row";

                row.innerHTML = `
                    <span>
                        ${escapeHTML(
                            target.name ||
                            "PLAYER"
                        )}
                        • BLUFF BONUS
                    </span>

                    <strong>
                        +50
                    </strong>
                `;

                results.appendChild(row);
            }
        }
    }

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

                    if (!reaction) {
                        return;
                    }

                    const playerId =
                        getCurrentPlayerId();

                    if (
                        BLUFF.reactions[playerId]
                    ) {
                        return;
                    }

                    BLUFF.reactions[playerId] =
                        reaction;

                    document
                        .querySelectorAll(
                            ".reaction-button"
                        )
                        .forEach(item => {
                            item.disabled = true;
                        });

                    button.classList.add(
                        "selected"
                    );

                    if (
                        isNetworkedMode()
                    ) {
                        broadcastOnline({
                            type: "REACTION",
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

function handleRemoteReaction(data) {
    if (
        !data ||
        !data.playerId ||
        !data.reaction
    ) {
        return;
    }

    if (
        data.round !== undefined &&
        Number(data.round) !==
        Number(BLUFF.currentRound)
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

    BLUFF.reactions[data.playerId] =
        data.reaction;
}


/* =========================================================
NEXT ROUND
========================================================= */

function setupNextRound() {
    $("nextRoundButton")?.addEventListener(
        "click",
        () => {

            if (!BLUFF.gameStarted) {
                return;
            }

            /*
             * Only the host advances a networked game.
             * A guest's tap here used to bump their own
             * local round counter as a side effect, which
             * then made every future round broadcast look
             * "already seen" and get silently ignored -
             * guests now just wait for the host instead.
             */
            if (isNetworkedMode() && !BLUFF.isHost) {
                return;
            }

            /*
             * Two-player games: both players should get
             * predicted about every round, not just
             * whoever the rotation lands on. Run a second
             * prediction pass with the target swapped,
             * reusing the SAME answers already collected,
             * before moving on to a new question.
             */
            if (
                BLUFF.players.length === 2 &&
                BLUFF.mutualSubTargetIndex === 0
            ) {
                BLUFF.mutualSubTargetIndex = 1;

                BLUFF.roundPredictions = {};
                BLUFF.currentPrediction = null;
                BLUFF.revealShown = false;
                BLUFF.roundBluffRewarded = false;

                stopAllTimers();

                startPredictionPhase();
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

            BLUFF.mutualSubTargetIndex = 0;

            BLUFF.roundBluffRewarded = false;

            BLUFF.roundAnswers = {};

            BLUFF.roundPredictions = {};

            BLUFF.reactions = {};

            BLUFF.currentTarget = null;

            BLUFF.currentAnswer = null;

            BLUFF.currentPrediction = null;

            BLUFF.predictionStartedAt = null;

            BLUFF.revealShown = false;

            stopAllTimers();

            startRound();
        }
    );
}


/* =========================================================
FINISH GAME
========================================================= */

function finishGame() {
    if (!BLUFF.gameStarted) {
        return;
    }

    stopAllTimers();

    BLUFF.gameStarted = false;

    BLUFF.roundStarted = false;

    if (
        isNetworkedMode() &&
        BLUFF.isHost
    ) {
        broadcastOnline({
            type: "GAME_END",
            matchId:
                BLUFF.onlineMatchId
        });
    }

    renderResults();

    updateStats();

    goToScreen("resultsScreen");
}


/* =========================================================
REMOTE GAME END
========================================================= */

function handleRemoteGameEnd() {
    stopAllTimers();

    if (!BLUFF.gameStarted) {
        return;
    }

    BLUFF.gameStarted = false;

    BLUFF.roundStarted = false;

    renderResults();

    updateStats();

    goToScreen("resultsScreen");
}


/* =========================================================
RESULTS
========================================================= */

function renderResults() {
    const ranking =
        [...BLUFF.players].sort(
            (a, b) =>
                (
                    BLUFF.scores[b.id] || 0
                ) -
                (
                    BLUFF.scores[a.id] || 0
                )
        );

    const winner = ranking[0];

    if (winner) {
        setText(
            "winnerName",
            winner.name
        );

        setText(
            "winnerScore",
            BLUFF.scores[winner.id] || 0
        );
    }

    const leaderboard =
        $("finalLeaderboard");

    if (leaderboard) {
        leaderboard.innerHTML = "";

        ranking.forEach(
            (player, index) => {

                const row =
                    document.createElement("div");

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

                leaderboard.appendChild(row);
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

    $("addFriendsButton")?.addEventListener(
        "click",
        () => {
            showMessage(
                "FRIENDS",
                "Adding friends after a game will be available soon.",
                "👥"
            );
        }
    );

    $("playAgainButton")?.addEventListener(
        "click",
        () => {
            stopAllTimers();
            leaveOnlineMatchmaking();

            const mode =
                BLUFF.mode || "friends";

            startSetup(mode);
        }
    );

    $("resultsHomeButton")?.addEventListener(
        "click",
        () => {
            stopAllTimers();
            leaveOnlineMatchmaking();
            resetGameState();

            goToScreen("homeScreen");
        }
    );

    $("saveGameButton")?.addEventListener(
        "click",
        () => {

            const data = {
                date: new Date().toISOString(),
                mode: BLUFF.mode,
                rounds: BLUFF.rounds,
                players: BLUFF.players,
                scores: BLUFF.scores
            };

            try {
                localStorage.setItem(
                    "bluffLastGame",
                    JSON.stringify(data)
                );

                showMessage(
                    "GAME SAVED",
                    "Your latest game has been saved on this device.",
                    "💾"
                );

            } catch (error) {
                console.error(
                    "BLUFF save game error:",
                    error
                );

                showMessage(
                    "SAVE FAILED",
                    "Could not save the game on this device.",
                    "⚠️"
                );
            }
        }
    );
}
function generateRoomCode() {

    const chars =
        "ABCDEFGHJKLMNPQRSTUVWXYZ23456789";

    let code = "";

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

function getCategory(id) {

    const categories =
        getCategoryList();

    return (
        categories.find(
            category =>
                category.id === id
        ) || null
    );
}


function getCategoryName(id) {

    if (id === "random") {
        return "Random";
    }

    const category =
        getCategory(id);

    return (
        category?.name ||
        category?.title ||
        String(id || "Random")
    );
}


function getCategoryEmoji(id) {

    if (id === "random") {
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
        window.supabaseClient &&
        typeof window.supabaseClient === "object"
    ) {
        return window.supabaseClient;
    }

    if (
        !window.supabase ||
        typeof window.supabase.createClient !== "function"
    ) {
        console.error(
            "BLUFF: Supabase library is not available."
        );

        return null;
    }

    const config =
        window.SUPABASE_CONFIG || {};

    const url =
        window.SUPABASE_URL ||
        window.supabaseUrl ||
        config.url;

    const key =
        window.SUPABASE_ANON_KEY ||
        window.supabaseAnonKey ||
        config.anonKey;

    if (!url || !key) {

        console.error(
            "BLUFF: Supabase URL or anonymous key is missing."
        );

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
            "BLUFF: Supabase initialization error:",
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

    if (!bar) {
        return;
    }

    const totalRounds =
        Number(BLUFF.rounds) || 0;

    const currentRound =
        Number(BLUFF.currentRound) || 0;

    const percentage =
        totalRounds > 0
            ? (currentRound / totalRounds) * 100
            : 0;

    bar.style.width =
        `${Math.max(
            0,
            Math.min(
                100,
                percentage
            )
        )}%`;
}


/* =========================================================
UTILITIES
========================================================= */

function getInitial(name) {

    const value =
        String(name || "?")
            .trim();

    return (
        value.charAt(0).toUpperCase() ||
        "?"
    );
}


function shuffle(array) {

    if (!Array.isArray(array)) {
        return [];
    }

    for (
        let i = array.length - 1;
        i > 0;
        i--
    ) {

        const j =
            Math.floor(
                Math.random() * (i + 1)
            );

        [
            array[i],
            array[j]
        ] = [
            array[j],
            array[i]
        ];
    }

    return array;
}


function escapeHTML(value) {

    return String(value ?? "")
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");
}
function escapeAttribute(value) {

    return escapeHTML(value);
}


/* =========================================================
LOAD SAVED DATA
========================================================= */

function loadSavedData() {

    try {

        const nickname =
            localStorage.getItem(
                "bluffNickname"
            );

        if (nickname) {

            BLUFF.nickname =
                String(nickname)
                    .trim()
                    .substring(0, 20);
        }

    } catch (error) {

        console.warn(
            "BLUFF nickname load error:",
            error
        );
    }


    try {

        const savedStats =
            JSON.parse(
                localStorage.getItem(
                    "bluffStats"
                ) || "null"
            );

        if (
            savedStats &&
            typeof savedStats === "object"
        ) {

            BLUFF.stats = {

                games:
                    Math.max(
                        0,
                        Number(
                            savedStats.games
                        ) || 0
                    ),

                wins:
                    Math.max(
                        0,
                        Number(
                            savedStats.wins
                        ) || 0
                    ),

                points:
                    Math.max(
                        0,
                        Number(
                            savedStats.points
                        ) || 0
                    )
            };
        }

    } catch (error) {

        console.warn(
            "BLUFF stats load error:",
            error
        );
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


        BLUFF.mode = null;

        BLUFF.category = "random";

        BLUFF.playerCount = 2;

        BLUFF.rounds = 5;

        BLUFF.currentRound = 1;

        BLUFF.gameStarted = false;

        BLUFF.onlineMatchStarted = false;

        BLUFF.waitingForOnlineMatch = false;

        goToScreen("homeScreen");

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
                .querySelectorAll(".screen")
                .forEach(
                    screen =>
                        screen.classList.remove(
                            "active"
                        )
                );

            home.classList.add("active");
        }
    }
}


/* =========================================================
   ROOM SCREEN (FRIENDS MODE — CREATE / JOIN BY CODE)
   ========================================================= */

function setupRoomScreen() {

    $("roomBackButton")?.addEventListener(
        "click",
        () => {
            goToScreen("homeScreen");
        }
    );

    $("createRoomButton")?.addEventListener(
        "click",
        () => {

            const nickname =
                readRoomNickname();

            if (!nickname) {
                return;
            }

            BLUFF.nickname = nickname;

            renderSetup();
            goToScreen("setupScreen");
        }
    );

    $("joinRoomButton")?.addEventListener(
        "click",
        async () => {

            const nickname =
                readRoomNickname();

            if (!nickname) {
                return;
            }

            const input = $("joinCodeInput");

            const code =
                String(input?.value || "")
                    .trim()
                    .toUpperCase();

            if (code.length !== 6) {
                setText(
                    "joinRoomMessage",
                    "Enter the 6-character room code."
                );
                return;
            }

            BLUFF.nickname = nickname;
            setText("joinRoomMessage", "");

            BLUFF.roomCode = code;
            BLUFF.isHost = false;
            BLUFF.onlinePlayerId = getPersistentPlayerId();

            const connected =
                await connectFriendsChannel(code, false);

            if (!connected) {
                setText(
                    "joinRoomMessage",
                    "Could not join that room. Check the code and try again."
                );
                return;
            }

            goToScreen("lobbyScreen");
            updateLobby();
        }
    );
}


/*
 * Validates the Room screen's nickname field and, if
 * valid, saves it and returns the cleaned value.
 * Returns "" (falsy) and shows a message if invalid.
 */
function readRoomNickname() {

    const input = $("roomNicknameInput");

    const nickname =
        input?.value.trim() || "";

    if (!nickname || nickname.length < 2) {
        setText(
            "joinRoomMessage",
            "Enter a nickname (at least 2 characters) first."
        );
        input?.focus();
        return "";
    }

    const cleaned = nickname.substring(0, 20);

    localStorage.setItem(
        "bluffNickname",
        cleaned
    );

    return cleaned;
}


/*
 * Connects to (or creates) a Supabase Realtime channel
 * keyed by the room code, using Presence to track who is
 * in the room and Broadcast to carry all game events —
 * the same "bluff-game" broadcast event and message
 * shapes used by handleOnlineBroadcast() elsewhere, so
 * Friends mode reuses the exact same round/answer/
 * prediction/reveal sync as Online mode.
 */
function connectFriendsChannel(code, isHost) {

    const supabase = getSupabaseClient();

    if (!supabase) {
        return Promise.resolve(false);
    }

    leaveOnlineMatchmaking();

    BLUFF.mode = "friends";

    return new Promise(resolve => {

        let settled = false;

        const channel = supabase.channel(
            `bluff-room-${code}`,
            {
                config: {
                    presence: {
                        key: BLUFF.onlinePlayerId
                    }
                }
            }
        );

        BLUFF.onlineChannel = channel;
        BLUFF.onlineMatchId = `room-${code}`;

        channel.on(
            "broadcast",
            { event: "bluff-game" },
            ({ payload }) => {
                handleOnlineBroadcast(payload);
            }
        );

        channel.on(
            "presence",
            { event: "sync" },
            () => {
                syncFriendsPresence();
            }
        );

        channel.subscribe(status => {

            if (status === "SUBSCRIBED") {

                /*
                 * Re-track on every successful
                 * (re)subscribe, not just the first -
                 * if the websocket ever drops and
                 * reconnects, presence needs to be
                 * re-announced or this device silently
                 * disappears from the other player's
                 * room even though the app looks fine.
                 */
                channel.track({
                    id: BLUFF.onlinePlayerId,
                    name: BLUFF.nickname,
                    isHost,
                    category: isHost ? BLUFF.category : undefined,
                    playerCount: isHost ? BLUFF.playerCount : undefined,
                    rounds: isHost ? BLUFF.rounds : undefined
                });

                syncFriendsPresence();

                if (!settled) {
                    settled = true;
                    resolve(true);
                }

            } else if (
                status === "CHANNEL_ERROR" ||
                status === "TIMED_OUT" ||
                status === "CLOSED"
            ) {

                if (!settled) {
                    settled = true;
                    resolve(false);
                }
                /*
                 * No error message on later blips - the
                 * realtime client reconnects automatically,
                 * and surfacing every transient hiccup as a
                 * permanent "unavailable" banner made a
                 * perfectly working room look broken.
                 */
            }
        });

        startPresenceHeartbeat(syncFriendsPresence);
    });
}


/*
 * Safety net: re-reads the current presence state every
 * few seconds while waiting, in case a "sync" event was
 * ever missed. Works for both Friends rooms and Online
 * matchmaking. Stops once the game starts or is left.
 */
function startPresenceHeartbeat(syncFn) {

    if (BLUFF.presenceHeartbeat) {
        clearInterval(BLUFF.presenceHeartbeat);
    }

    BLUFF.presenceHeartbeat = setInterval(() => {

        if (
            !BLUFF.onlineChannel ||
            BLUFF.gameStarted
        ) {
            clearInterval(BLUFF.presenceHeartbeat);
            BLUFF.presenceHeartbeat = null;
            return;
        }

        syncFn();

    }, 2000);
}


/*
 * Rebuilds BLUFF.players from the room's current
 * Presence state. Guests also pick up the category,
 * player count and rounds that the host chose back on
 * the setup screen, since only the host had those in
 * the first place.
 */
function syncFriendsPresence() {

    if (!BLUFF.onlineChannel) {
        return;
    }

    let state;

    try {
        state = BLUFF.onlineChannel.presenceState();
    } catch (error) {
        console.error(
            "BLUFF friends presence error:",
            error
        );
        return;
    }

    const entries =
        Object.values(state || {}).flat();

    const hostEntry =
        entries.find(entry => entry?.isHost);

    if (hostEntry && !BLUFF.isHost) {

        if (hostEntry.category) {
            BLUFF.category = hostEntry.category;
        }

        if (hostEntry.playerCount) {
            BLUFF.playerCount =
                Number(hostEntry.playerCount) ||
                BLUFF.playerCount;
        }

        if (hostEntry.rounds) {
            BLUFF.rounds =
                Number(hostEntry.rounds) ||
                BLUFF.rounds;
        }
    }

    BLUFF.players = entries
        .filter(entry => entry?.id)
        .map(entry => ({
            id: String(entry.id),
            name:
                String(entry.name || "PLAYER")
                    .trim()
                    .substring(0, 20),
            avatar: getInitial(entry.name),
            connected: true
        }));

    BLUFF.players.forEach(player => {
        if (BLUFF.scores[player.id] === undefined) {
            BLUFF.scores[player.id] = 0;
        }
    });

    if (!BLUFF.gameStarted) {
        updateLobby();
    }
}


/* =========================================================
   LOBBY SCREEN
   ========================================================= */

function setupLobbyScreen() {

    $("leaveLobbyButton")?.addEventListener(
        "click",
        () => {
            stopAllTimers();
            leaveOnlineMatchmaking();
            resetGameState();
            goToScreen(
                BLUFF.mode === "online"
                    ? "setupScreen"
                    : "roomScreen"
            );
        }
    );

    $("copyLobbyCodeButton")?.addEventListener(
        "click",
        () => {

            const code = BLUFF.roomCode;

            if (!code) {
                return;
            }

            if (
                navigator.clipboard &&
                navigator.clipboard.writeText
            ) {
                navigator.clipboard
                    .writeText(code)
                    .then(() => {
                        showMessage(
                            "COPIED",
                            "Room code copied to your clipboard.",
                            "📋"
                        );
                    })
                    .catch(() => {
                        showMessage("ROOM CODE", code, "📋");
                    });
            } else {
                showMessage("ROOM CODE", code, "📋");
            }
        }
    );

    $("startGameButton")?.addEventListener(
        "click",
        () => {

            if (!BLUFF.isHost) {
                return;
            }

            if (
                BLUFF.players.length <
                BLUFF.playerCount
            ) {
                return;
            }

            startGame(true);
        }
    );
}


/*
 * Renders the lobby: room code, chosen settings,
 * live player list and Start Game button state.
 * Shared by both Friends rooms and Online matchmaking
 * once a group has come together.
 */
function updateLobby() {

    const isOnline = BLUFF.mode === "online";

    setText(
        "lobbyRoomCode",
        isOnline
            ? "ONLINE"
            : BLUFF.roomCode || "------"
    );

    setText(
        "lobbyRoomCodeLabel",
        isOnline ? "MATCHMAKING" : "ROOM CODE"
    );

    setText(
        "lobbyRoomCodeHelp",
        isOnline
            ? "Matching you with another player..."
            : "Share this code with your friends."
    );

    const copyButton = $("copyLobbyCodeButton");

    if (copyButton) {
        copyButton.style.display =
            isOnline ? "none" : "";
    }

    setText(
        "lobbyCategory",
        isOnline
            ? "🎲 Random"
            : `${getCategoryEmoji(BLUFF.category)} ${getCategoryName(BLUFF.category)}`
    );

    setText(
        "lobbyPlayerCount",
        `${BLUFF.players.length}/${BLUFF.playerCount}`
    );

    setText("lobbyRounds", BLUFF.rounds);

    const list = $("playersList");

    if (list) {

        list.innerHTML = "";

        BLUFF.players.forEach(player => {

            const row =
                document.createElement("div");

            row.className = "player-row";

            row.innerHTML = `
                <div class="player-avatar">
                    ${escapeHTML(getInitial(player.name))}
                </div>
                <div class="player-name">
                    ${escapeHTML(player.name)}
                </div>
            `;

            list.appendChild(row);
        });
    }

    const ready =
        BLUFF.players.length >= BLUFF.playerCount;

    const startButton = $("startGameButton");

    if (startButton) {

        if (!BLUFF.isHost) {
            startButton.disabled = true;
            startButton.textContent =
                "WAITING FOR HOST";
        } else if (!ready) {
            startButton.disabled = true;
            startButton.textContent =
                "WAITING FOR PLAYERS";
        } else {
            startButton.disabled = false;
            startButton.textContent =
                "START GAME";
        }
    }

    setText(
        "lobbyStatus",
        ready
            ? (
                BLUFF.isHost
                    ? "Everyone is here — start whenever you're ready."
                    : "Waiting for the host to start..."
            )
            : `${BLUFF.players.length}/${BLUFF.playerCount} players joined`
    );
}


/* =========================================================
   ANSWER INPUT (CHARACTER COUNTER + SUBMIT)
   ========================================================= */

function setupAnswerInput() {

    const input = $("answerInput");

    if (input) {
        input.addEventListener(
            "input",
            () => {
                setText(
                    "characterCount",
                    input.value.length
                );
            }
        );
    }

    $("submitAnswerButton")?.addEventListener(
        "click",
        () => {
            submitAnswer(false);
        }
    );
}


/* =========================================================
   ONLINE MATCHMAKING ENTRY POINT
   ========================================================= */

function startOnlineMatchmaking() {

    BLUFF.mode = "online";

    const supabase = getSupabaseClient();

    if (!supabase) {
        showOnlineConnectionError();
        return;
    }

    leaveOnlineMatchmaking();

    BLUFF.onlinePlayerId = getPersistentPlayerId();
    BLUFF.waitingForOnlineMatch = true;
    BLUFF.onlineMatchStarted = false;

    const channel = supabase.channel(
        "bluff-online-matchmaking",
        {
            config: {
                presence: {
                    key: BLUFF.onlinePlayerId
                }
            }
        }
    );

    BLUFF.onlineChannel = channel;

    let hadFirstConnection = false;

    channel.on(
        "broadcast",
        { event: "bluff-game" },
        ({ payload }) => {
            handleOnlineBroadcast(payload);
        }
    );

    channel.on(
        "presence",
        { event: "sync" },
        () => {
            processOnlinePresence();
        }
    );

    goToScreen("lobbyScreen");

    updateLobby();

    setText("lobbyStatus", "Looking for players...");

    const startButton = $("startGameButton");

    if (startButton) {
        startButton.disabled = true;
        startButton.textContent = "MATCHING...";
    }

    channel.subscribe(status => {

        if (status === "SUBSCRIBED") {

            channel.track({
                id: BLUFF.onlinePlayerId,
                name: BLUFF.nickname,
                desiredPlayers: BLUFF.playerCount
            });

            processOnlinePresence();

        } else if (
            status === "CHANNEL_ERROR" ||
            status === "TIMED_OUT" ||
            status === "CLOSED"
        ) {

            if (
                BLUFF.waitingForOnlineMatch &&
                !BLUFF.onlineMatchStarted &&
                !hadFirstConnection
            ) {
                showOnlineConnectionError();
            }
        }

        if (status === "SUBSCRIBED") {
            hadFirstConnection = true;
        }
    });

    startPresenceHeartbeat(processOnlinePresence);
}


/* =========================================================
   START GAME (ROUND 1 KICKOFF)
   ========================================================= */

function startGame(shouldBroadcast = true) {

    if (!BLUFF.players.length) {
        return;
    }

    BLUFF.gameStarted = true;
    BLUFF.currentRound = 1;
    BLUFF.roundStarted = false;
    BLUFF.revealShown = false;

    BLUFF.players.forEach(player => {
        if (BLUFF.scores[player.id] === undefined) {
            BLUFF.scores[player.id] = 0;
        }
    });

    if (
        shouldBroadcast &&
        isNetworkedMode() &&
        BLUFF.onlineChannel
    ) {
        broadcastOnline({
            type: "GAME_START",
            matchId: BLUFF.onlineMatchId,
            players: BLUFF.players,
            rounds: BLUFF.rounds
        });
    }

    goToScreen("gameScreen");

    startRound();
}


function processOnlinePresence() {

    if (
        !BLUFF.waitingForOnlineMatch ||
        !BLUFF.onlineChannel ||
        BLUFF.onlineMatchStarted
    ) {
        return;
    }

    let state;

    try {
        state =
            BLUFF.onlineChannel.presenceState();
    } catch (error) {
        console.error(
            "BLUFF presence state error:",
            error
        );
        return;
    }

    const playersById =
        new Map();

    Object.values(state || {})
        .flat()
        .forEach(entry => {

            if (!entry?.id) {
                return;
            }

            const desiredPlayers =
                Number(
                    entry.desiredPlayers
                );

            if (
                desiredPlayers !==
                Number(BLUFF.playerCount)
            ) {
                return;
            }

            playersById.set(
                String(entry.id),
                {
                    id: String(entry.id),

                    name:
                        String(
                            entry.name ||
                            "PLAYER"
                        )
                        .trim()
                        .substring(0, 20),

                    desiredPlayers
                }
            );
        });

    const players =
        [...playersById.values()]
            .sort(
                (a, b) =>
                    a.id.localeCompare(b.id)
            );

    const required =
        Number(BLUFF.playerCount);

    updateOnlineWaitingPlayers(
        Math.min(
            players.length,
            required
        ),
        players.slice(0, required)
    );

    if (
        players.length <
        required
    ) {
        return;
    }

    /*
     * The sorted player list gives every client
     * the same deterministic group.
     */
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

    /*
     * The first player alphabetically becomes
     * the deterministic host.
     *
     * This prevents every player from independently
     * becoming host.
     */
    const hostId =
        group[0].id;

    const isHost =
        BLUFF.onlinePlayerId ===
        hostId;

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
        isHost
    );
}


/* =========================================================
ONLINE WAITING PLAYERS
========================================================= */

function updateOnlineWaitingPlayers(
    count,
    players = []
) {

    setText(
        "lobbyStatus",
        `${count}/${BLUFF.playerCount} players found`
    );

    const list =
        $("playersList");

    if (!list) {
        return;
    }

    list.innerHTML = "";

    players.forEach(
        player => {

            const item =
                document.createElement(
                    "div"
                );

            item.className =
                "player-row";

            item.innerHTML = `
                <div class="player-avatar">
                    ${escapeHTML(
                        getInitial(
                            player.name
                        )
                    )}
                </div>

                <div class="player-name">
                    ${escapeHTML(
                        player.name
                    )}
                </div>
            `;

            list.appendChild(item);
        }
    );

    /*
     * Always keep the current player visible
     * while matchmaking is active.
     */
    if (
        players.length === 0 &&
        BLUFF.nickname
    ) {
        const selfItem =
            document.createElement("div");

        selfItem.className = "player-row";

        selfItem.innerHTML = `
            <div class="player-avatar">
                ${escapeHTML(getInitial(BLUFF.nickname))}
            </div>
            <div class="player-name">
                ${escapeHTML(BLUFF.nickname)}
            </div>
        `;

        list.appendChild(selfItem);
    }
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

    if (
        !matchId ||
        !Array.isArray(group)
    ) {
        return;
    }

    const required =
        Number(BLUFF.playerCount);

    if (
        group.length !== required
    ) {
        return;
    }

    if (
        !group.some(
            player =>
                player.id ===
                BLUFF.onlinePlayerId
        )
    ) {
        return;
    }

    /*
     * Lock matchmaking locally before broadcasting.
     * This prevents presence events from starting
     * the same match repeatedly.
     */
    BLUFF.waitingForOnlineMatch =
        false;

    BLUFF.onlineMatchStarted =
        true;

    BLUFF.onlineMatchId =
        matchId;

    BLUFF.isHost =
        Boolean(isHost);

    BLUFF.players =
        group.map(
            player => ({
                id:
                    String(player.id),

                name:
                    String(
                        player.name ||
                        "PLAYER"
                    )
                    .trim()
                    .substring(0, 20),

                avatar:
                    player.avatar ||
                    getInitial(
                        player.name
                    ),

                connected:
                    true
            })
        );

    BLUFF.scores = {};

    BLUFF.players.forEach(
        player => {

            BLUFF.scores[
                player.id
            ] = 0;
        }
    );

    BLUFF.roundAnswers = {};
    BLUFF.roundPredictions = {};
    BLUFF.reactions = {};

    updateLobby();

    /*
     * Only the deterministic host announces
     * GAME_START.
     */
    if (BLUFF.isHost) {

        broadcastOnline({
            type:
                "GAME_START",

            matchId,

            players:
                BLUFF.players,

            rounds:
                BLUFF.rounds
        });

        /*
         * Small delay gives the other clients time
         * to receive GAME_START before the first
         * ROUND broadcast is sent.
         */
        setTimeout(
            () => {

                if (
                    BLUFF.onlineMatchStarted &&
                    !BLUFF.gameStarted &&
                    BLUFF.isHost
                ) {
                    startGame(false);
                }

            },
            500
        );
    }
}
function broadcastOnline(data) {

    if (
        !BLUFF.onlineChannel ||
        !data ||
        typeof data !== "object"
    ) {
        return false;
    }

    try {

        const result =
            BLUFF.onlineChannel.send({
                type:
                    "broadcast",

                event:
                    "bluff-game",

                payload:
                    data
            });

        /*
         * Supabase normally returns a promise.
         * Handle rejected sends without crashing
         * the game.
         */
        if (
            result &&
            typeof result.catch ===
                "function"
        ) {
            result.catch(
                error => {

                    console.error(
                        "BLUFF broadcast error:",
                        error
                    );
                }
            );
        }

        return true;

    } catch (error) {

        console.error(
            "BLUFF broadcast error:",
            error
        );

        return false;
    }
}


/* =========================================================
ONLINE BROADCAST HANDLER
========================================================= */

function handleOnlineBroadcast(
    data
) {

    if (
        !data ||
        typeof data !== "object"
    ) {
        return;
    }

    /*
     * Ignore messages from another match.
     */
    if (
        data.matchId &&
        BLUFF.onlineMatchId &&
        String(data.matchId) !==
            String(BLUFF.onlineMatchId)
    ) {
        return;
    }

    switch (data.type) {

        case "GAME_START":
            handleRemoteGameStart(data);
            break;

        case "ROUND":
            handleRemoteRound(data);
            break;

        case "ANSWER":
            handleRemoteAnswer(data);
            break;

        case "ROUND_TARGET":
            handleRemoteTarget(data);
            break;

        case "PREDICTION":
            handleRemotePrediction(data);
            break;

        case "REVEAL":
            handleRemoteReveal(data);
            break;

        case "REACTION":
            handleRemoteReaction(data);
            break;

        case "GAME_END":
            handleRemoteGameEnd(data);
            break;

        default:
            break;
    }
}

/* =========================================================
REMOTE GAME START
========================================================= */

function handleRemoteGameStart(data) {

    if (!data) {
        return;
    }

    if (
        data.matchId &&
        BLUFF.onlineMatchId &&
        String(data.matchId) !==
            String(BLUFF.onlineMatchId)
    ) {
        return;
    }

    if (Array.isArray(data.players)) {

        BLUFF.players =
            data.players.map(player => ({
                id: String(player.id),
                name: String(
                    player.name || "PLAYER"
                )
                    .trim()
                    .substring(0, 20),
                avatar:
                    player.avatar ||
                    getInitial(player.name),
                connected: true
            }));
    }

    BLUFF.rounds =
        Math.max(
            1,
            Number(data.rounds) || 5
        );

    BLUFF.currentRound = 1;

    BLUFF.gameStarted = true;

    BLUFF.roundStarted = false;

    BLUFF.revealShown = false;

    BLUFF.mutualSubTargetIndex = 0;

    BLUFF.roundBluffRewarded = false;

    BLUFF.roundAnswers = {};

    BLUFF.roundPredictions = {};

    BLUFF.reactions = {};

    BLUFF.scores = {};

    BLUFF.players.forEach(player => {
        BLUFF.scores[player.id] = 0;
    });

    updateLobby();

    /*
     * The host will send the first ROUND message.
     * Guests must NOT start their own round here.
     */
    goToScreen("gameScreen");
}


/* =========================================================
START ROUND
========================================================= */

function startRound() {

    if (!BLUFF.gameStarted) {
        return;
    }

    if (
        BLUFF.currentRound >
        Number(BLUFF.rounds)
    ) {
        finishGame();
        return;
    }

    stopAllTimers();

    BLUFF.roundStarted = true;

    BLUFF.revealShown = false;

    BLUFF.roundAnswers = {};

    BLUFF.roundPredictions = {};

    BLUFF.reactions = {};

    BLUFF.currentTarget = null;

    BLUFF.currentAnswer = null;

    BLUFF.currentPrediction = null;

    BLUFF.predictionStartedAt = null;

    BLUFF.mutualSubTargetIndex = 0;

    BLUFF.roundBluffRewarded = false;

    /*
     * The host chooses the question and target.
     * Guests only receive the synchronized data.
     */
    if (
        isNetworkedMode() &&
        !BLUFF.isHost
    ) {
        return;
    }

    const question =
        getNextQuestion();

    if (!question) {

        console.error(
            "BLUFF: No question available."
        );

        showMessage(
            "NO QUESTION",
            "No question could be selected for this round.",
            "⚠️"
        );

        return;
    }

    const target =
        chooseRoundTarget();

    if (!target) {

        console.error(
            "BLUFF: No target available."
        );

        return;
    }

    BLUFF.currentQuestion =
        question;

    BLUFF.currentTarget =
        target;

    renderRound();

    if (
        isNetworkedMode()
    ) {

        broadcastOnline({
            type: "ROUND",

            matchId:
                BLUFF.onlineMatchId,

            round:
                BLUFF.currentRound,

            question,

            targetId:
                target.id
        });
    }

    startAnswerTimer();
}


/* =========================================================
REMOTE ROUND
========================================================= */

function handleRemoteRound(data) {

    if (!data) {
        return;
    }

    if (!data.question) {
        return;
    }

    const round = Number(data.round);

    if (!Number.isFinite(round)) {
        return;
    }

    const target =
        BLUFF.players.find(
            player =>
                String(player.id) ===
                String(data.targetId)
        );

    if (!target) {

        console.error(
            "BLUFF: Remote target not found.",
            data.targetId
        );

        return;
    }

    /*
     * The host is authoritative for round numbers.
     * A guest's own currentRound is only ever a local
     * guess (bumped by tapping Next Round) - trusting it
     * before accepting an update meant a guest who never
     * clicked Next Round would silently reject every
     * following round forever.
     */
    BLUFF.currentRound = round;

    BLUFF.currentQuestion =
        data.question;

    BLUFF.currentTarget =
        target;

    BLUFF.roundStarted = true;

    BLUFF.revealShown = false;

    BLUFF.roundAnswers = {};

    BLUFF.roundPredictions = {};

    BLUFF.reactions = {};

    BLUFF.currentAnswer = null;

    BLUFF.currentPrediction = null;

    BLUFF.predictionStartedAt = null;

    renderRound();

    goToScreen("gameScreen");

    startAnswerTimer();
}


/* =========================================================
QUESTION SELECTION
========================================================= */

function getNextQuestion() {

    const categoryId =
        BLUFF.category || "random";

    let pool =
        getQuestionsForCategory(
            categoryId
        );

    if (
        !Array.isArray(pool) ||
        pool.length === 0
    ) {
        pool =
            getQuestionsForCategory(
                "random"
            );
    }

    if (
        !Array.isArray(pool) ||
        pool.length === 0
    ) {
        return null;
    }

    /*
     * Avoid repeating the same question
     * immediately when possible.
     */
    const previousId =
        BLUFF.previousQuestionId;

    let available =
        pool.filter(
            question =>
                question.id !==
                previousId
        );

    if (available.length === 0) {
        available = pool;
    }

    const question =
        available[
            Math.floor(
                Math.random() *
                available.length
            )
        ];

    BLUFF.previousQuestionId =
        question.id;

    return question;
}


/* =========================================================
QUESTIONS FOR CATEGORY
========================================================= */

function getQuestionsForCategory(
    categoryId
) {

    if (
        categoryId === "random"
    ) {

        return Object.values(
            QUESTION_BANK || {}
        )
            .flat()
            .filter(Boolean);
    }

    const bank =
        QUESTION_BANK || {};

    const questions =
        bank[categoryId];

    if (
        Array.isArray(questions)
    ) {
        return questions.filter(Boolean);
    }

    /*
     * Support category objects in case the
     * question bank uses { questions: [] }.
     */
    if (
        questions &&
        Array.isArray(
            questions.questions
        )
    ) {
        return questions.questions
            .filter(Boolean);
    }

    return [];
}


/* =========================================================
ROUND TARGET
========================================================= */

function chooseRoundTarget() {

    const players =
        Array.isArray(BLUFF.players)
            ? BLUFF.players
            : [];

    if (players.length === 0) {
        return null;
    }

    const currentId =
        getCurrentPlayerId();

    const candidates =
        players.filter(
            player =>
                String(player.id) !==
                String(currentId)
        );

    const pool =
        candidates.length
            ? candidates
            : players;

    return pool[
        Math.floor(
            Math.random() *
            pool.length
        )
    ];
}


/* =========================================================
ROUND RENDER
========================================================= */

function renderRound() {

    const question =
        BLUFF.currentQuestion;

    if (!question) {
        return;
    }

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

    setText(
        "gameCategoryEmoji",
        getCategoryEmoji(BLUFF.category)
    );

    setText(
        "gameCategoryName",
        getCategoryName(BLUFF.category)
    );

    setText(
        "gameRoomCode",
        BLUFF.mode === "online"
            ? "ONLINE"
            : BLUFF.roomCode || "------"
    );

    const answerInput =
        $("answerInput");

    if (answerInput) {

        answerInput.value = "";

        answerInput.disabled = false;
    }

    setText("characterCount", 0);

    const submitButton =
        $("submitAnswerButton");

    if (submitButton) {
        submitButton.disabled = false;
    }

    hide("answerWaitingSection");
    show("answerSection");

    updateProgress();
}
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

    /*
     * The target does not predict themselves.
     */
    if (
        String(playerId) ===
        String(BLUFF.currentTarget.id)
    ) {
        return;
    }

    /*
     * Prevent duplicate submissions.
     */
    if (
        BLUFF.roundPredictions[playerId]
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
        playerId:
            playerId,

        selectedAnswer:
            option?.answer || "",

        selectedPlayerId:
            option?.playerId || null,

        targetId:
            BLUFF.currentTarget.id,

        timedOut:
            Boolean(timedOut),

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
    ] = prediction;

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
        isNetworkedMode()
    ) {
        broadcastOnline({
            type:
                "PREDICTION",

            matchId:
                BLUFF.onlineMatchId,

            round:
                BLUFF.currentRound,

            playerId:
                playerId,

            targetId:
                prediction.targetId,

            selectedAnswer:
                prediction.selectedAnswer,

            selectedPlayerId:
                prediction.selectedPlayerId,

            timedOut:
                prediction.timedOut,

            timeTaken:
                prediction.timeTaken
        });

        checkOnlinePredictions();

    } else {

        setTimeout(
            () => {
                if (
                    BLUFF.gameStarted &&
                    !BLUFF.revealShown
                ) {
                    showReveal();
                }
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

    setText(
        "predictionWaitingTitle",
        "PREDICTION LOCKED"
    );

    setText(
        "predictionWaitingText",
        "Waiting for the others..."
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
        !data ||
        !data.playerId ||
        data.round !==
            BLUFF.currentRound
    ) {
        return;
    }

    if (
        !BLUFF.gameStarted ||
        !BLUFF.currentTarget
    ) {
        return;
    }

    /*
     * Target cannot submit a prediction.
     */
    if (
        String(data.playerId) ===
        String(BLUFF.currentTarget.id)
    ) {
        return;
    }

    /*
     * Only players in this game
     * can submit predictions.
     */
    if (
        !BLUFF.players.some(
            player =>
                String(player.id) ===
                String(data.playerId)
        )
    ) {
        return;
    }

    /*
     * Ignore predictions belonging
     * to another target.
     */
    if (
        data.targetId &&
        String(data.targetId) !==
            String(
                BLUFF.currentTarget.id
            )
    ) {
        return;
    }

    /*
     * Prevent duplicate predictions.
     */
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
            BLUFF.currentTarget.id,

        timedOut:
            Boolean(
                data.timedOut
            ),

        timeTaken:
            Number.isFinite(
                Number(
                    data.timeTaken
                )
            )
                ? Math.min(
                    15,
                    Math.max(
                        0,
                        Number(
                            data.timeTaken
                        )
                    )
                )
                : 15
    };

    checkOnlinePredictions();
}


/* =========================================================
ONLINE PREDICTION CHECK
========================================================= */

function checkOnlinePredictions() {
    if (
        !isNetworkedMode() ||
        !BLUFF.gameStarted ||
        !BLUFF.currentTarget
    ) {
        return;
    }

    /*
     * Everyone except the target must predict.
     */
    const required =
        BLUFF.players.filter(
            player =>
                String(player.id) !==
                String(
                    BLUFF.currentTarget.id
                )
        ).length;

    const count =
        Object.keys(
            BLUFF.roundPredictions
        ).filter(
            playerId =>
                String(playerId) !==
                String(
                    BLUFF.currentTarget.id
                )
        ).length;

    if (
        count <
        required
    ) {
        return;
    }

    /*
     * Only the host controls the reveal.
     */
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
function renderCustomQuestions() {
    const list = $("customQuestionList");
    if (!list) return;

    list.innerHTML = "";

    let saved = [];

    try {
        saved = JSON.parse(
            localStorage.getItem("bluffCustomQuestions") || "[]"
        );
    } catch {
        saved = [];
    }

    if (!Array.isArray(saved) || !saved.length) {
        addCustomQuestionRow();
        return;
    }

    saved.forEach(question => {
        addCustomQuestionRow(question);
    });
}

function addCustomQuestionRow(value = "") {
    const list = $("customQuestionList");
    if (!list) return;

    const row = document.createElement("div");
    row.className = "custom-question-item";

    row.innerHTML = `
        <input
            class="text-input custom-question-input"
            type="text"
            maxlength="180"
            placeholder="Write your question..."
            value="${escapeAttribute(value)}"
        >

        <button
            type="button"
            class="secondary-action-button remove-custom-question"
        >
            ✕
        </button>
    `;

    row
        .querySelector(".remove-custom-question")
        ?.addEventListener("click", () => {
            row.remove();
        });

    list.appendChild(row);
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
            const questions = [
                ...document.querySelectorAll(
                    ".custom-question-input"
                )
            ]
                .map(input => input.value.trim())
                .filter(Boolean);

            if (!questions.length) {
                showMessage(
                    "EMPTY PACK",
                    "Add at least one question.",
                    "✍️"
                );
                return;
            }

            try {
                localStorage.setItem(
                    "bluffCustomQuestions",
                    JSON.stringify(questions)
                );

                showMessage(
                    "PACK SAVED",
                    `${questions.length} questions saved.`,
                    "✅"
                );
            } catch (error) {
                console.error(
                    "BLUFF custom pack save error:",
                    error
                );

                showMessage(
                    "SAVE FAILED",
                    "Could not save the question pack.",
                    "⚠️"
                );
            }
        }
    );

    $("customBackButton")?.addEventListener(
        "click",
        () => {
            goToScreen("setupScreen");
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
            goToScreen("homeScreen");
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
        localStorage.getItem("bluffNickname") ||
        "PLAYER";

    setText("profileName", nickname);
    setText("profileGames", BLUFF.stats.games);
    setText("profileWins", BLUFF.stats.wins);
    setText("profilePoints", BLUFF.stats.points);
}

/* =========================================================
STATS
========================================================= */

function updateStats() {
    const playerId = getCurrentPlayerId();

    const score =
        BLUFF.scores[playerId] || 0;

    BLUFF.stats.games++;
    BLUFF.stats.points += score;

    const highest = Math.max(
        0,
        ...Object.values(BLUFF.scores)
    );

    if (
        score === highest &&
        score > 0
    ) {
        BLUFF.stats.wins++;
    }

    try {
        localStorage.setItem(
            "bluffStats",
            JSON.stringify(BLUFF.stats)
        );
    } catch (error) {
        console.warn(
            "BLUFF stats save error:",
            error
        );
    }
}
function leaveOnlineMatchmaking() {
    BLUFF.waitingForOnlineMatch = false;
    BLUFF.onlineMatchStarted = false;
    BLUFF.onlineMatchId = null;

    if (BLUFF.presenceHeartbeat) {
        clearInterval(BLUFF.presenceHeartbeat);
        BLUFF.presenceHeartbeat = null;
    }

    if (BLUFF.onlineChannel) {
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

    BLUFF.onlineChannel = null;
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

function isNetworkedMode() {
    /*
     * Both Online and Friends modes are real
     * cross-device multiplayer over a Supabase
     * Realtime channel (Online auto-matches
     * strangers, Friends joins by room code) —
     * both need the same synchronization rules.
     */
    return (
        BLUFF.mode === "online" ||
        BLUFF.mode === "friends"
    );
}

function getCurrentPlayerId() {
    if (isNetworkedMode()) {
        return (
            BLUFF.onlinePlayerId ||
            getPersistentPlayerId()
        );
    }

    return "local";
}

/* =========================================================
PLAYER ID
========================================================= */

function getPersistentPlayerId() {
    let id =
        localStorage.getItem("bluffPlayerId");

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
function goToScreen(screenId) {
    if (!screenId) {
        return;
    }

    const target =
        $(screenId);

    if (!target) {
        console.warn(
            "BLUFF: screen not found:",
            screenId
        );

        return;
    }

    document
        .querySelectorAll(".screen")
        .forEach(screen => {
            screen.classList.remove(
                "active"
            );
        });

    target.classList.add(
        "active"
    );

    window.scrollTo({
        top: 0,
        behavior: "instant"
    });
}
function startPredictionPhase() {
    stopAllTimers();

    if (!BLUFF.gameStarted) {
        return;
    }

    if (isNetworkedMode() && !BLUFF.isHost) {
        return;
    }

    /*
     * Every player must have submitted an answer
     * before the prediction phase can begin.
     */
    const requiredPlayers =
        BLUFF.players.length;

    const answeredPlayers =
        Object.keys(
            BLUFF.roundAnswers
        ).length;

    if (
        answeredPlayers <
        requiredPlayers
    ) {
        return;
    }

    const target =
        selectTargetPlayer();

    if (!target) {
        showMessage(
            "TARGET ERROR",
            "A prediction target could not be selected.",
            "⚠️"
        );
        return;
    }

    BLUFF.currentTarget =
        target;

    BLUFF.roundPredictions = {};
    BLUFF.currentPrediction = null;
    BLUFF.revealShown = false;

    if (isNetworkedMode()) {
        broadcastOnline({
            type: "ROUND_TARGET",
            matchId:
                BLUFF.onlineMatchId,
            round:
                BLUFF.currentRound,
            targetId:
                target.id
        });
    }

    renderPrediction(target);

    goToScreen(
        "predictionScreen"
    );

    startPredictionTimer();
}


/* =========================================================
REMOTE TARGET
========================================================= */

function handleRemoteTarget(data) {

    if (
        !data ||
        !BLUFF.gameStarted
    ) {
        return;
    }

    const round =
        Number(data.round);

    if (
        !Number.isFinite(round) ||
        round !==
        Number(BLUFF.currentRound)
    ) {
        return;
    }

    const targetId =
        String(
            data.targetId || ""
        );

    if (!targetId) {
        return;
    }

    const target =
        BLUFF.players.find(
            player =>
                String(player.id) ===
                targetId
        );

    if (!target) {
        return;
    }

    /*
     * Skip an exact duplicate re-delivery of the target
     * we're already actively showing (e.g. a network
     * retry) - but always accept a genuinely new target,
     * including a second same-round sub-phase target in
     * 2-player games. Blocking on revealShown alone used
     * to reject that second target forever once the first
     * sub-phase's reveal had been shown.
     */
    if (
        BLUFF.currentTarget &&
        String(BLUFF.currentTarget.id) === targetId &&
        !BLUFF.revealShown
    ) {
        return;
    }

    BLUFF.currentTarget =
        target;

    BLUFF.roundPredictions = {};
    BLUFF.currentPrediction =
        null;

    BLUFF.revealShown = false;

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

    if (
        !Array.isArray(
            BLUFF.players
        ) ||
        BLUFF.players.length < 2
    ) {
        return null;
    }

    /*
     * Only players who actually answered
     * can become the target.
     */
    const available =
        BLUFF.players.filter(
            player =>
                BLUFF.roundAnswers[
                    player.id
                ] !== undefined
        );

    if (
        available.length < 2
    ) {
        return null;
    }

    /*
     * Two-player games: alternate within the SAME round
     * (see setupNextRound's mutual sub-phase) rather than
     * across rounds, so both players get predicted about
     * every round instead of every other round.
     */
    if (available.length === 2) {
        const subIndex =
            BLUFF.mutualSubTargetIndex === 1
                ? 1
                : 0;

        return available[subIndex];
    }

    /*
     * Deterministic rotation:
     *
     * Round 1 → player 1
     * Round 2 → player 2
     * Round 3 → player 3
     * ...
     *
     * This keeps target participation
     * reasonably balanced and, importantly,
     * produces the SAME target on every client
     * when the player order is identical.
     */
    const index =
        (
            Number(
                BLUFF.currentRound
            ) - 1
        ) %
        available.length;

    return available[index];
}


/* =========================================================
   GLOBAL ESCAPE HANDLER
   ========================================================= */

document.addEventListener(
    "keydown",
    event => {
        if (
            event.key !== "Escape"
        ) {
            return;
        }

        hide("scoringModal");
        hide("messageModal");
    }
);


/* =========================================================
   BOOT
   ========================================================= */

if (
    document.readyState === "loading"
) {

    document.addEventListener(
        "DOMContentLoaded",
        initBLUFF,
        {
            once: true
        }
    );

} else {

    initBLUFF();
}