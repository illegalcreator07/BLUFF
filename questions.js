/*
=========================================================
 BLUFF — questions.js
 QUESTION DATABASE
=========================================================

CORE RULE:

There is NO predefined correct answer.

A player receives a question and writes THEIR answer.

Other players then try to predict what that player
actually answered.

Therefore:

question
   ↓
player answers
   ↓
other players predict
   ↓
real answer revealed
   ↓
BLUFF scoring

This file ONLY contains question content and question
database helpers.

Game logic belongs in app.js.
=========================================================
*/


/* =====================================================
   CATEGORY DEFINITIONS
===================================================== */

const QUESTION_CATEGORIES = {

    random: {
        id: "random",
        name: "Random",
        emoji: "🎲",
        premium: false,
        description: "Unexpected questions that reveal how people think."
    },

    funny: {
        id: "funny",
        name: "Funny",
        emoji: "😂",
        premium: false,
        description: "Ridiculous questions designed for chaos and laughs."
    },

    embarrassing: {
        id: "embarrassing",
        name: "Embarrassing",
        emoji: "😳",
        premium: false,
        description: "Awkward questions that can expose hilarious moments."
    },

    secrets: {
        id: "secrets",
        name: "Secrets & Lies",
        emoji: "🤫",
        premium: false,
        description: "Questions where honesty and deception collide."
    },

    bold: {
        id: "bold",
        name: "Bold",
        emoji: "🔥",
        premium: false,
        description: "Mature, daring and slightly naughty questions."
    },

    savage: {
        id: "savage",
        name: "Savage",
        emoji: "😈",
        premium: false,
        description: "Brutal, funny and roast-worthy questions."
    },

    couple: {
        id: "couple",
        name: "Couple",
        emoji: "💞",
        premium: false,
        description: "Relationship questions designed to test how well people know each other."
    },

    desire: {
        id: "desire",
        name: "Desire",
        emoji: "🔥",
        premium: true,
        description: "Premium mature romance and fantasy questions."
    }

};


/* =====================================================
   RANDOM
===================================================== */

const QUESTIONS_RANDOM = [

    {
        id: "random_001",
        text: "If you could instantly master one skill, what would it be?"
    },

    {
        id: "random_002",
        text: "If you became invisible for one day, what would you do first?"
    },

    {
        id: "random_003",
        text: "What is something you would never want to live without?"
    },

    {
        id: "random_004",
        text: "If you suddenly became extremely rich, what would you buy first?"
    },

    {
        id: "random_005",
        text: "Where would you disappear for a week if nobody could contact you?"
    },

    {
        id: "random_006",
        text: "If your life became a movie, what genre would it be?"
    },

    {
        id: "random_007",
        text: "Which superpower would you secretly choose?"
    },

    {
        id: "random_008",
        text: "What would be hardest for you to give up for a month?"
    },

    {
        id: "random_009",
        text: "If you could relive one day of your life, which day would you choose?"
    },

    {
        id: "random_010",
        text: "What would you spend your last ₹500 on?"
    },

    {
        id: "random_011",
        text: "Which fictional world would you most want to live in?"
    },

    {
        id: "random_012",
        text: "If you could know one thing about your future, what would you ask?"
    },

    {
        id: "random_013",
        text: "What is one thing you would change about your daily life?"
    },

    {
        id: "random_014",
        text: "If you had to move to another country tomorrow, where would you go?"
    },

    {
        id: "random_015",
        text: "What would you do if you had an entire day with absolutely no responsibilities?"
    },

    {
        id: "random_016",
        text: "What is one decision you would make differently if you could?"
    },

    {
        id: "random_017",
        text: "If you could meet anyone from history, who would you choose?"
    },

    {
        id: "random_018",
        text: "What would you choose if you could pause time for one hour?"
    },

    {
        id: "random_019",
        text: "What is something you think you would be surprisingly good at?"
    },

    {
        id: "random_020",
        text: "If you had to change your name, what would you choose?"
    }

];


/* =====================================================
   FUNNY
===================================================== */

const QUESTIONS_FUNNY = [

    {
        id: "funny_001",
        text: "What is the stupidest thing you would do for ₹10,000?"
    },

    {
        id: "funny_002",
        text: "If your phone exposed one embarrassing habit, what would it reveal?"
    },

    {
        id: "funny_003",
        text: "Which animal would make the funniest roommate?"
    },

    {
        id: "funny_004",
        text: "If you accidentally walked into the wrong wedding, what would you do?"
    },

    {
        id: "funny_005",
        text: "If your search history became a movie title, what would it be?"
    },

    {
        id: "funny_006",
        text: "What ridiculous talent would you proudly put on your CV?"
    },

    {
        id: "funny_007",
        text: "What would defeat you first in a zombie apocalypse?"
    },

    {
        id: "funny_008",
        text: "If you had to fight one food, which food would be your hardest opponent?"
    },

    {
        id: "funny_009",
        text: "What excuse would you use after being caught doing something stupid?"
    },

    {
        id: "funny_010",
        text: "If everyone here became animals, which animal would you be?"
    },

    {
        id: "funny_011",
        text: "Which ridiculous competition would you probably win?"
    },

    {
        id: "funny_012",
        text: "What would be your first mistake if you became famous tomorrow?"
    },

    {
        id: "funny_013",
        text: "What is the weirdest thing you would do if nobody could see you?"
    },

    {
        id: "funny_014",
        text: "If you had to survive using only one app, which app would you choose?"
    },

    {
        id: "funny_015",
        text: "What would you probably name a pet that absolutely did not deserve that name?"
    },

    {
        id: "funny_016",
        text: "If you became a villain, what would your ridiculous evil plan be?"
    },

    {
        id: "funny_017",
        text: "What is the funniest excuse you could give for being late?"
    },

    {
        id: "funny_018",
        text: "If your brain had a loading screen, what message would it show?"
    },

    {
        id: "funny_019",
        text: "What would you do if you woke up famous but had no idea why?"
    },

    {
        id: "funny_020",
        text: "Which useless superpower would you actually enjoy having?"
    }

];


/* =====================================================
   EMBARRASSING
===================================================== */

const QUESTIONS_EMBARRASSING = [

    {
        id: "embarrassing_001",
        text: "What are you most likely to do after sending a message to the wrong person?"
    },

    {
        id: "embarrassing_002",
        text: "If you trip in public, what is your first reaction?"
    },

    {
        id: "embarrassing_003",
        text: "What usually makes you accidentally embarrass yourself?"
    },

    {
        id: "embarrassing_004",
        text: "If someone catches you looking at their profile, what would you do?"
    },

    {
        id: "embarrassing_005",
        text: "What would embarrass you more than almost anything?"
    },

    {
        id: "embarrassing_006",
        text: "What kind of conversation do you rehearse in your head before having it?"
    },

    {
        id: "embarrassing_007",
        text: "If you accidentally wave at a stranger who wasn't waving at you, what would you do?"
    },

    {
        id: "embarrassing_008",
        text: "Which situation would make you want to disappear instantly?"
    },

    {
        id: "embarrassing_009",
        text: "What do you usually overthink after a conversation?"
    },

    {
        id: "embarrassing_010",
        text: "If you laugh at the wrong moment, how would you recover?"
    },

    {
        id: "embarrassing_011",
        text: "What would make you most nervous on a first meeting?"
    },

    {
        id: "embarrassing_012",
        text: "What usually gives away that you are nervous?"
    },

    {
        id: "embarrassing_013",
        text: "What is the most awkward thing that can happen during a conversation?"
    },

    {
        id: "embarrassing_014",
        text: "If you forgot someone's name immediately after meeting them, what would you do?"
    },

    {
        id: "embarrassing_015",
        text: "What embarrassing thing would you hope nobody ever finds in your phone?"
    },

    {
        id: "embarrassing_016",
        text: "What is something you pretend not to care about but actually do?"
    },

    {
        id: "embarrassing_017",
        text: "What would make you blush instantly?"
    },

    {
        id: "embarrassing_018",
        text: "What is the most awkward thing to say after an uncomfortable silence?"
    },

    {
        id: "embarrassing_019",
        text: "If someone caught you talking to yourself, what excuse would you give?"
    },

    {
        id: "embarrassing_020",
        text: "What is something you have done that you would never want replayed publicly?"
    }

];


/* =====================================================
   SECRETS & LIES
===================================================== */

const QUESTIONS_SECRETS = [

    {
        id: "secrets_001",
        text: "What kind of secret would be hardest for you to keep?"
    },

    {
        id: "secrets_002",
        text: "What kind of lie are you most likely to tell?"
    },

    {
        id: "secrets_003",
        text: "If you knew a friend's secret that could cause drama, what would you do?"
    },

    {
        id: "secrets_004",
        text: "Which emotion is hardest for you to hide?"
    },

    {
        id: "secrets_005",
        text: "If someone asked whether you had a crush, what would you probably say?"
    },

    {
        id: "secrets_006",
        text: "What usually gives away that you are lying?"
    },

    {
        id: "secrets_007",
        text: "If you could know one secret about another player, what would you choose?"
    },

    {
        id: "secrets_008",
        text: "What would you hide longest from someone you just met?"
    },

    {
        id: "secrets_009",
        text: "If you got caught lying, what would you do?"
    },

    {
        id: "secrets_010",
        text: "Which secret would be hardest for you to confess?"
    },

    {
        id: "secrets_011",
        text: "Would you rather know someone's biggest secret or have them know yours?"
    },

    {
        id: "secrets_012",
        text: "What makes a lie easiest to believe?"
    },

    {
        id: "secrets_013",
        text: "What is something people would probably never guess about you?"
    },

    {
        id: "secrets_014",
        text: "What kind of secret would you keep even from your closest friend?"
    },

    {
        id: "secrets_015",
        text: "Have you ever pretended to know something you actually didn't?"
    },

    {
        id: "secrets_016",
        text: "What is easier for you: lying or hiding the truth?"
    },

    {
        id: "secrets_017",
        text: "What is one thing you would never admit immediately?"
    },

    {
        id: "secrets_018",
        text: "If someone here could read your mind for ten seconds, what would you worry they might discover?"
    },

    {
        id: "secrets_019",
        text: "What kind of lie is hardest for you to forgive?"
    },

    {
        id: "secrets_020",
        text: "If you had to keep one secret forever, what kind of secret would you choose?"
    }

];


/* =====================================================
   BOLD
===================================================== */

const QUESTIONS_BOLD = [

    {
        id: "bold_001",
        text: "What makes you notice someone immediately?"
    },

    {
        id: "bold_002",
        text: "What do you find most attractive in someone's personality?"
    },

    {
        id: "bold_003",
        text: "Would you make the first move if you really liked someone?"
    },

    {
        id: "bold_004",
        text: "What kind of flirting would work best on you?"
    },

    {
        id: "bold_005",
        text: "What would make you jealous fastest?"
    },

    {
        id: "bold_006",
        text: "What would you choose for a risky date?"
    },

    {
        id: "bold_007",
        text: "What is more dangerous: eye contact or late-night texting?"
    },

    {
        id: "bold_008",
        text: "If someone you liked texted 'we need to talk', what would you assume?"
    },

    {
        id: "bold_009",
        text: "What would you be most likely to do for someone you really liked?"
    },

    {
        id: "bold_010",
        text: "What creates the strongest chemistry between two people?"
    },

    {
        id: "bold_011",
        text: "What would make a first date unforgettable?"
    },

    {
        id: "bold_012",
        text: "Would you rather receive a daring compliment or a mysterious message?"
    },

    {
        id: "bold_013",
        text: "What is more attractive: confidence or mystery?"
    },

    {
        id: "bold_014",
        text: "Would you flirt with someone you just met if the chemistry was obvious?"
    },

    {
        id: "bold_015",
        text: "What is your biggest weakness when you find someone attractive?"
    },

    {
        id: "bold_016",
        text: "What kind of compliment would stay in your head all day?"
    },

    {
        id: "bold_017",
        text: "Would you rather make the first move or be approached?"
    },

    {
        id: "bold_018",
        text: "What makes someone instantly more interesting to you?"
    },

    {
        id: "bold_019",
        text: "What would make you secretly want someone to notice you?"
    },

    {
        id: "bold_020",
        text: "How quickly can you tell when there is chemistry with someone?"
    }

];


/* =====================================================
   SAVAGE
===================================================== */

const QUESTIONS_SAVAGE = [

    {
        id: "savage_001",
        text: "What hurts more: being ignored, rejected, replaced or exposed?"
    },

    {
        id: "savage_002",
        text: "If someone insulted you as a joke, how would you react?"
    },

    {
        id: "savage_003",
        text: "What is the biggest red flag in a person?"
    },

    {
        id: "savage_004",
        text: "What is the most savage response to 'I'm fine'?"
    },

    {
        id: "savage_005",
        text: "What would make you instantly lose respect for someone?"
    },

    {
        id: "savage_006",
        text: "Which is more savage: leaving someone on read or replying 'K'?"
    },

    {
        id: "savage_007",
        text: "If you had to roast yourself, what would you attack first?"
    },

    {
        id: "savage_008",
        text: "Would you rather hear brutal honesty or a comforting lie?"
    },

    {
        id: "savage_009",
        text: "What phrase is most dangerous during an argument?"
    },

    {
        id: "savage_010",
        text: "Who usually wins an argument: the logical person or the stubborn person?"
    },

    {
        id: "savage_011",
        text: "What is the biggest sign someone is pretending to be confident?"
    },

    {
        id: "savage_012",
        text: "What is the ultimate social power move?"
    },

    {
        id: "savage_013",
        text: "What kind of person is easiest to roast?"
    },

    {
        id: "savage_014",
        text: "What is worse: a fake friend or an honest enemy?"
    },

    {
        id: "savage_015",
        text: "What is one sentence that can instantly end an argument?"
    },

    {
        id: "savage_016",
        text: "What is more embarrassing: being rejected or being caught trying too hard?"
    },

    {
        id: "savage_017",
        text: "What is the biggest sign someone needs attention?"
    },

    {
        id: "savage_018",
        text: "What kind of person should never be trusted with a secret?"
    },

    {
        id: "savage_019",
        text: "What is the most dangerous thing someone can say while smiling?"
    },

    {
        id: "savage_020",
        text: "If you had to expose one harmless truth about yourself, what would it be?"
    }

];


/* =====================================================
   COUPLE
===================================================== */

const QUESTIONS_COUPLE = [

    {
        id: "couple_001",
        text: "What matters most in a relationship?"
    },

    {
        id: "couple_002",
        text: "What would make you feel most loved?"
    },

    {
        id: "couple_003",
        text: "How can someone tell when you are upset?"
    },

    {
        id: "couple_004",
        text: "What matters most during an argument?"
    },

    {
        id: "couple_005",
        text: "What is your ideal date?"
    },

    {
        id: "couple_006",
        text: "What makes you trust someone faster?"
    },

    {
        id: "couple_007",
        text: "What is hardest for you to forgive?"
    },

    {
        id: "couple_008",
        text: "What kind of surprise would make you happiest?"
    },

    {
        id: "couple_009",
        text: "What keeps a relationship exciting?"
    },

    {
        id: "couple_010",
        text: "What would you most want your partner to understand about you?"
    },

    {
        id: "couple_011",
        text: "What is the strongest sign of a healthy relationship?"
    },

    {
        id: "couple_012",
        text: "What would make you fall for someone faster?"
    },

    {
        id: "couple_013",
        text: "Would you rather spend a quiet night together or go on an adventure?"
    },

    {
        id: "couple_014",
        text: "What makes you feel safest with someone?"
    },

    {
        id: "couple_015",
        text: "What kind of communication matters most to you?"
    },

    {
        id: "couple_016",
        text: "What is something small that can make a relationship feel special?"
    },

    {
        id: "couple_017",
        text: "What would make you jealous in a relationship?"
    },

    {
        id: "couple_018",
        text: "Would you rather receive affection privately or publicly?"
    },

    {
        id: "couple_019",
        text: "What makes someone feel emotionally attractive to you?"
    },

    {
        id: "couple_020",
        text: "What is one thing you think every strong relationship needs?"
    }

];


/* =====================================================
   DESIRE — PREMIUM
=====================================================

Mature/flirty baseline.

We will keep the question system configurable so the
premium pack can later be expanded independently.

Age-gating, premium access, moderation and store-policy
requirements should be implemented before publishing
mature content.
===================================================== */

const QUESTIONS_DESIRE = [

    {
        id: "desire_001",
        text: "What creates the strongest romantic tension?"
    },

    {
        id: "desire_002",
        text: "What kind of romantic moment feels most exciting?"
    },

    {
        id: "desire_003",
        text: "What makes flirting irresistible to you?"
    },

    {
        id: "desire_004",
        text: "Which setting feels most romantic?"
    },

    {
        id: "desire_005",
        text: "What would make a romantic night unforgettable?"
    },

    {
        id: "desire_006",
        text: "Which kind of attraction is hardest to ignore?"
    },

    {
        id: "desire_007",
        text: "What is more tempting: mystery, chemistry or confidence?"
    },

    {
        id: "desire_008",
        text: "What would your fantasy date most likely involve?"
    },

    {
        id: "desire_009",
        text: "What makes someone especially seductive?"
    },

    {
        id: "desire_010",
        text: "What is more powerful: a look, a message or a touch?"
    },

    {
        id: "desire_011",
        text: "What would make you most curious about someone?"
    },

    {
        id: "desire_012",
        text: "What makes a romantic connection feel intense?"
    },

    {
        id: "desire_013",
        text: "Would you rather have a mysterious first date or a completely spontaneous one?"
    },

    {
        id: "desire_014",
        text: "What kind of compliment can create instant tension?"
    },

    {
        id: "desire_015",
        text: "What makes anticipation more exciting?"
    },

    {
        id: "desire_016",
        text: "What kind of romantic surprise would be hardest to forget?"
    },

    {
        id: "desire_017",
        text: "What matters more for strong chemistry: trust or mystery?"
    },

    {
        id: "desire_018",
        text: "What kind of person would be hardest for you to resist?"
    },

    {
        id: "desire_019",
        text: "What makes a private romantic moment feel special?"
    },

    {
        id: "desire_020",
        text: "What is more attractive: confidence, vulnerability or mystery?"
    }

];


/* =====================================================
   MAIN QUESTION BANK
===================================================== */

const QUESTION_BANK = {

    random: QUESTIONS_RANDOM,

    funny: QUESTIONS_FUNNY,

    embarrassing: QUESTIONS_EMBARRASSING,

    secrets: QUESTIONS_SECRETS,

    bold: QUESTIONS_BOLD,

    savage: QUESTIONS_SAVAGE,

    couple: QUESTIONS_COUPLE,

    desire: QUESTIONS_DESIRE

};


/* =====================================================
   QUESTION HELPERS
===================================================== */


/*
Return all questions from one category.
*/
function getQuestionsByCategory(categoryId) {

    return QUESTION_BANK[categoryId] || [];

}


/*
Return one random question.

`usedIds` prevents repetition during the current game.
*/
function getRandomQuestion(categoryId, usedIds = []) {

    const questions = getQuestionsByCategory(categoryId);

    if (!questions.length) {
        return null;
    }

    let available = questions.filter(
        question => !usedIds.includes(question.id)
    );

    /*
    If every question has already been used,
    restart the category pool.

    This means the game will not get stuck if the
    number of rounds eventually exceeds the number
    of questions in a category.
    */

    if (!available.length) {
        available = questions;
    }

    const randomIndex = Math.floor(
        Math.random() * available.length
    );

    return available[randomIndex];

}


/*
Return category information.
*/
function getCategoryInfo(categoryId) {

    return QUESTION_CATEGORIES[categoryId] || null;

}


/*
Return every category ID.
*/
function getCategoryIds() {

    return Object.keys(QUESTION_CATEGORIES);

}


/*
Return question count for one category.
*/
function getQuestionCount(categoryId) {

    return getQuestionsByCategory(categoryId).length;

}


/*
Return total question count.
*/
function getTotalQuestionCount() {

    return Object.values(QUESTION_BANK)
        .reduce(
            (total, questions) => total + questions.length,
            0
        );

}


/* =====================================================
   CUSTOM QUESTION STORAGE
===================================================== */

const CUSTOM_QUESTIONS_STORAGE_KEY =
    "bluff_custom_questions_v1";


/*
Load custom questions saved on this device.
*/
function loadCustomQuestions() {

    try {

        const saved =
            localStorage.getItem(
                CUSTOM_QUESTIONS_STORAGE_KEY
            );

        if (!saved) {
            return [];
        }

        const questions =
            JSON.parse(saved);

        return Array.isArray(questions)
            ? questions
            : [];

    } catch (error) {

        console.error(
            "BLUFF: Could not load custom questions.",
            error
        );

        return [];

    }

}


/*
Save custom questions locally.

Later we can connect this to the user's account
and cloud database.
*/
function saveCustomQuestions(questions) {

    try {

        localStorage.setItem(
            CUSTOM_QUESTIONS_STORAGE_KEY,
            JSON.stringify(questions)
        );

        return true;

    } catch (error) {

        console.error(
            "BLUFF: Could not save custom questions.",
            error
        );

        return false;

    }

}


/*
Create a clean custom question object.
*/
function createCustomQuestion(text) {

    return {

        id:
            "custom_" +
            Date.now() +
            "_" +
            Math.random()
                .toString(36)
                .substring(2, 8),

        text:
            String(text || "").trim(),

        custom:
            true

    };

}


/* =====================================================
   DEBUG
===================================================== */

console.log(
    "BLUFF question database loaded:",
    getTotalQuestionCount(),
    "questions"
);