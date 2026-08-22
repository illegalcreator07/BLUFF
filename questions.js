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
        text: "If you could instantly master one skill, what would it be?",
        decoys: ["Cooking, honestly","Reading people instantly"]
    },

    {
        id: "random_002",
        text: "If you became invisible for one day, what would you do first?",
        decoys: ["Sneak into a movie for free","Listen in on a conversation"]
    },

    {
        id: "random_003",
        text: "What is something you would never want to live without?",
        decoys: ["My phone","My morning coffee"]
    },

    {
        id: "random_004",
        text: "If you suddenly became extremely rich, what would you buy first?",
        decoys: ["A house for my family","I'd just save it all"]
    },

    {
        id: "random_005",
        text: "Where would you disappear for a week if nobody could contact you?",
        decoys: ["A cabin in the mountains","Somewhere with no wifi at all"]
    },

    {
        id: "random_006",
        text: "If your life became a movie, what genre would it be?",
        decoys: ["A slow-burn drama","A chaotic comedy"]
    },

    {
        id: "random_007",
        text: "Which superpower would you secretly choose?",
        decoys: ["Reading minds","Teleportation"]
    },

    {
        id: "random_008",
        text: "What would be hardest for you to give up for a month?",
        decoys: ["My phone","Sleeping in"]
    },

    {
        id: "random_009",
        text: "If you could relive one day of your life, which day would you choose?",
        decoys: ["My graduation day","A random ordinary Sunday"]
    },

    {
        id: "random_010",
        text: "What would you spend your last ₹500 on?",
        decoys: ["Street food","Saving it for later"]
    },

    {
        id: "random_011",
        text: "Which fictional world would you most want to live in?",
        decoys: ["A magical school like Hogwarts","A quiet fantasy village"]
    },

    {
        id: "random_012",
        text: "If you could know one thing about your future, what would you ask?",
        decoys: ["Who I'll marry","How long I'll live"]
    },

    {
        id: "random_013",
        text: "What is one thing you would change about your daily life?",
        decoys: ["My sleep schedule","How much I check my phone"]
    },

    {
        id: "random_014",
        text: "If you had to move to another country tomorrow, where would you go?",
        decoys: ["Japan","Somewhere in Europe"]
    },

    {
        id: "random_015",
        text: "What would you do if you had an entire day with absolutely no responsibilities?",
        decoys: ["Sleep the whole day","Go for a long drive alone"]
    },

    {
        id: "random_016",
        text: "What is one decision you would make differently if you could?",
        decoys: ["Speaking up sooner","Not overthinking so much"]
    },

    {
        id: "random_017",
        text: "If you could meet anyone from history, who would you choose?",
        decoys: ["Einstein","My own grandparents, younger"]
    },

    {
        id: "random_018",
        text: "What would you choose if you could pause time for one hour?",
        decoys: ["Take a nap","Finally finish something I've been putting off"]
    },

    {
        id: "random_019",
        text: "What is something you think you would be surprisingly good at?",
        decoys: ["Teaching","Public speaking"]
    },

    {
        id: "random_020",
        text: "If you had to change your name, what would you choose?",
        decoys: ["Something totally random","My childhood nickname"]
    }

];


/* =====================================================
   FUNNY
===================================================== */

const QUESTIONS_FUNNY = [

    {
        id: "funny_001",
        text: "What is the stupidest thing you would do for ₹10,000?",
        decoys: ["Eat something disgusting on camera","Wear a ridiculous outfit in public"]
    },

    {
        id: "funny_002",
        text: "If your phone exposed one embarrassing habit, what would it reveal?",
        decoys: ["How much I talk to myself","How often I rewatch the same show"]
    },

    {
        id: "funny_003",
        text: "Which animal would make the funniest roommate?",
        decoys: ["A cat, obviously","A very judgmental parrot"]
    },

    {
        id: "funny_004",
        text: "If you accidentally walked into the wrong wedding, what would you do?",
        decoys: ["Sit down and pretend I belong","Grab food and quietly leave"]
    },

    {
        id: "funny_005",
        text: "If your search history became a movie title, what would it be?",
        decoys: ["A pure horror movie","A very confusing documentary"]
    },

    {
        id: "funny_006",
        text: "What ridiculous talent would you proudly put on your CV?",
        decoys: ["Professional overthinker","Expert nap taker"]
    },

    {
        id: "funny_007",
        text: "What would defeat you first in a zombie apocalypse?",
        decoys: ["My own screaming","Running out of snacks"]
    },

    {
        id: "funny_008",
        text: "If you had to fight one food, which food would be your hardest opponent?",
        decoys: ["Spicy noodles","A whole pineapple"]
    },

    {
        id: "funny_009",
        text: "What excuse would you use after being caught doing something stupid?",
        decoys: ["I was sleepwalking","It wasn't even me"]
    },

    {
        id: "funny_010",
        text: "If everyone here became animals, which animal would you be?",
        decoys: ["A lazy cat","A confused golden retriever"]
    },

    {
        id: "funny_011",
        text: "Which ridiculous competition would you probably win?",
        decoys: ["Overthinking, easily","Falling asleep anywhere"]
    },

    {
        id: "funny_012",
        text: "What would be your first mistake if you became famous tomorrow?",
        decoys: ["Forget to turn my mic off","Trip in front of everyone"]
    },

    {
        id: "funny_013",
        text: "What is the weirdest thing you would do if nobody could see you?",
        decoys: ["Talk to myself in the mirror","Dance badly on purpose"]
    },

    {
        id: "funny_014",
        text: "If you had to survive using only one app, which app would you choose?",
        decoys: ["Just my notes app","Only a maps app"]
    },

    {
        id: "funny_015",
        text: "What would you probably name a pet that absolutely did not deserve that name?",
        decoys: ["Chaos","Mr. Whiskers, regardless of species"]
    },

    {
        id: "funny_016",
        text: "If you became a villain, what would your ridiculous evil plan be?",
        decoys: ["Steal everyone's wifi","Rearrange furniture at night"]
    },

    {
        id: "funny_017",
        text: "What is the funniest excuse you could give for being late?",
        decoys: ["My alarm betrayed me","A very aggressive squirrel"]
    },

    {
        id: "funny_018",
        text: "If your brain had a loading screen, what message would it show?",
        decoys: ["Please wait, thinking snacks","Buffering, try again later"]
    },

    {
        id: "funny_019",
        text: "What would you do if you woke up famous but had no idea why?",
        decoys: ["Panic quietly","Just go along with it"]
    },

    {
        id: "funny_020",
        text: "Which useless superpower would you actually enjoy having?",
        decoys: ["Talking to plants","Perfectly folding fitted sheets"]
    }

];


/* =====================================================
   EMBARRASSING
===================================================== */

const QUESTIONS_EMBARRASSING = [

    {
        id: "embarrassing_001",
        text: "What are you most likely to do after sending a message to the wrong person?",
        decoys: ["Panic and delete it instantly","Pretend my phone glitched"]
    },

    {
        id: "embarrassing_002",
        text: "If you trip in public, what is your first reaction?",
        decoys: ["Laugh it off immediately","Act like it was on purpose"]
    },

    {
        id: "embarrassing_003",
        text: "What usually makes you accidentally embarrass yourself?",
        decoys: ["Talking too fast","Zoning out mid-sentence"]
    },

    {
        id: "embarrassing_004",
        text: "If someone catches you looking at their profile, what would you do?",
        decoys: ["Close the tab instantly","Panic and mute my phone"]
    },

    {
        id: "embarrassing_005",
        text: "What would embarrass you more than almost anything?",
        decoys: ["Being laughed at publicly","Forgetting someone's name mid-chat"]
    },

    {
        id: "embarrassing_006",
        text: "What kind of conversation do you rehearse in your head before having it?",
        decoys: ["Asking for a raise","Confronting a friend"]
    },

    {
        id: "embarrassing_007",
        text: "If you accidentally wave at a stranger who wasn't waving at you, what would you do?",
        decoys: ["Pretend I was stretching","Just keep walking fast"]
    },

    {
        id: "embarrassing_008",
        text: "Which situation would make you want to disappear instantly?",
        decoys: ["Tripping in front of a crowd","Calling someone the wrong name"]
    },

    {
        id: "embarrassing_009",
        text: "What do you usually overthink after a conversation?",
        decoys: ["Every awkward pause","Whether I talked too much"]
    },

    {
        id: "embarrassing_010",
        text: "If you laugh at the wrong moment, how would you recover?",
        decoys: ["Cough to cover it up","Blame the room's acoustics"]
    },

    {
        id: "embarrassing_011",
        text: "What would make you most nervous on a first meeting?",
        decoys: ["Running out of things to say","Forgetting their name instantly"]
    },

    {
        id: "embarrassing_012",
        text: "What usually gives away that you are nervous?",
        decoys: ["I talk way too fast","I avoid eye contact"]
    },

    {
        id: "embarrassing_013",
        text: "What is the most awkward thing that can happen during a conversation?",
        decoys: ["A long awkward silence","Two people saying the same thing"]
    },

    {
        id: "embarrassing_014",
        text: "If you forgot someone's name immediately after meeting them, what would you do?",
        decoys: ["Ask someone else quietly","Avoid saying any name at all"]
    },

    {
        id: "embarrassing_015",
        text: "What embarrassing thing would you hope nobody ever finds in your phone?",
        decoys: ["My search history","Old screenshots I forgot about"]
    },

    {
        id: "embarrassing_016",
        text: "What is something you pretend not to care about but actually do?",
        decoys: ["My phone's battery percentage","What people think of me"]
    },

    {
        id: "embarrassing_017",
        text: "What would make you blush instantly?",
        decoys: ["An unexpected compliment","Being caught staring"]
    },

    {
        id: "embarrassing_018",
        text: "What is the most awkward thing to say after an uncomfortable silence?",
        decoys: ["So... anyway","Well, this is awkward"]
    },

    {
        id: "embarrassing_019",
        text: "If someone caught you talking to yourself, what excuse would you give?",
        decoys: ["Say I was practicing a speech","Claim I was on a call"]
    },

    {
        id: "embarrassing_020",
        text: "What is something you have done that you would never want replayed publicly?",
        decoys: ["An old voice message","A really bad photo"]
    }

];


/* =====================================================
   SECRETS & LIES
===================================================== */

const QUESTIONS_SECRETS = [

    {
        id: "secrets_001",
        text: "What kind of secret would be hardest for you to keep?",
        decoys: ["A surprise party","Someone's crush on me"]
    },

    {
        id: "secrets_002",
        text: "What kind of lie are you most likely to tell?",
        decoys: ["Saying I'm busy","Saying I'm fine"]
    },

    {
        id: "secrets_003",
        text: "If you knew a friend's secret that could cause drama, what would you do?",
        decoys: ["Stay completely out of it","Talk to them privately first"]
    },

    {
        id: "secrets_004",
        text: "Which emotion is hardest for you to hide?",
        decoys: ["Frustration","Nervousness"]
    },

    {
        id: "secrets_005",
        text: "If someone asked whether you had a crush, what would you probably say?",
        decoys: ["Deny it immediately","Change the subject fast"]
    },

    {
        id: "secrets_006",
        text: "What usually gives away that you are lying?",
        decoys: ["I avoid eye contact","I talk too fast"]
    },

    {
        id: "secrets_007",
        text: "If you could know one secret about another player, what would you choose?",
        decoys: ["What they really think of me","Their biggest regret"]
    },

    {
        id: "secrets_008",
        text: "What would you hide longest from someone you just met?",
        decoys: ["My real opinion of them","Something embarrassing from my past"]
    },

    {
        id: "secrets_009",
        text: "If you got caught lying, what would you do?",
        decoys: ["Own up right away","Try to laugh it off"]
    },

    {
        id: "secrets_010",
        text: "Which secret would be hardest for you to confess?",
        decoys: ["A past mistake","Something I regret doing"]
    },

    {
        id: "secrets_011",
        text: "Would you rather know someone's biggest secret or have them know yours?",
        decoys: ["Know theirs","Have them know mine"]
    },

    {
        id: "secrets_012",
        text: "What makes a lie easiest to believe?",
        decoys: ["Confidence","Just enough detail"]
    },

    {
        id: "secrets_013",
        text: "What is something people would probably never guess about you?",
        decoys: ["How much I overthink","How sentimental I actually am"]
    },

    {
        id: "secrets_014",
        text: "What kind of secret would you keep even from your closest friend?",
        decoys: ["An old grudge","A past mistake"]
    },

    {
        id: "secrets_015",
        text: "Have you ever pretended to know something you actually didn't?",
        decoys: ["Yes, more than once","Constantly, honestly"]
    },

    {
        id: "secrets_016",
        text: "What is easier for you: lying or hiding the truth?",
        decoys: ["Hiding the truth","Lying outright"]
    },

    {
        id: "secrets_017",
        text: "What is one thing you would never admit immediately?",
        decoys: ["A mistake I made","How I really feel"]
    },

    {
        id: "secrets_018",
        text: "If someone here could read your mind for ten seconds, what would you worry they might discover?",
        decoys: ["My actual opinion of them","How anxious I really am"]
    },

    {
        id: "secrets_019",
        text: "What kind of lie is hardest for you to forgive?",
        decoys: ["A lie to protect themselves","A lie that hurt someone else"]
    },

    {
        id: "secrets_020",
        text: "If you had to keep one secret forever, what kind of secret would you choose?",
        decoys: ["Something about my past","Something about someone I love"]
    }

];


/* =====================================================
   BOLD
===================================================== */

const QUESTIONS_BOLD = [

    {
        id: "bold_001",
        text: "What makes you notice someone immediately?",
        decoys: ["Their laugh","The way they carry themselves"]
    },

    {
        id: "bold_002",
        text: "What do you find most attractive in someone's personality?",
        decoys: ["Their sense of humor","How they treat other people"]
    },

    {
        id: "bold_003",
        text: "Would you make the first move if you really liked someone?",
        decoys: ["Probably, if I felt brave","No, I'd wait for a sign"]
    },

    {
        id: "bold_004",
        text: "What kind of flirting would work best on you?",
        decoys: ["Playful teasing","Genuine compliments"]
    },

    {
        id: "bold_005",
        text: "What would make you jealous fastest?",
        decoys: ["Being ignored","Them not replying for hours"]
    },

    {
        id: "bold_006",
        text: "What would you choose for a risky date?",
        decoys: ["A late-night drive","Something completely spontaneous"]
    },

    {
        id: "bold_007",
        text: "What is more dangerous: eye contact or late-night texting?",
        decoys: ["Eye contact, definitely","Late-night texting, easily"]
    },

    {
        id: "bold_008",
        text: "If someone you liked texted 'we need to talk', what would you assume?",
        decoys: ["They're about to end things","Something serious happened"]
    },

    {
        id: "bold_009",
        text: "What would you be most likely to do for someone you really liked?",
        decoys: ["Drop everything to help them","Change my whole schedule"]
    },

    {
        id: "bold_010",
        text: "What creates the strongest chemistry between two people?",
        decoys: ["Shared humor","Comfortable silence"]
    },

    {
        id: "bold_011",
        text: "What would make a first date unforgettable?",
        decoys: ["A spontaneous plan","Deep, honest conversation"]
    },

    {
        id: "bold_012",
        text: "Would you rather receive a daring compliment or a mysterious message?",
        decoys: ["A daring compliment","A mysterious message"]
    },

    {
        id: "bold_013",
        text: "What is more attractive: confidence or mystery?",
        decoys: ["Confidence, easily","Mystery, every time"]
    },

    {
        id: "bold_014",
        text: "Would you flirt with someone you just met if the chemistry was obvious?",
        decoys: ["Yes, without hesitation","Only if they made the first move"]
    },

    {
        id: "bold_015",
        text: "What is your biggest weakness when you find someone attractive?",
        decoys: ["I overthink everything","I get way too nervous"]
    },

    {
        id: "bold_016",
        text: "What kind of compliment would stay in your head all day?",
        decoys: ["Something about my eyes","Something about my energy"]
    },

    {
        id: "bold_017",
        text: "Would you rather make the first move or be approached?",
        decoys: ["Make the first move","Wait to be approached"]
    },

    {
        id: "bold_018",
        text: "What makes someone instantly more interesting to you?",
        decoys: ["Their confidence","How mysterious they are"]
    },

    {
        id: "bold_019",
        text: "What would make you secretly want someone to notice you?",
        decoys: ["A subtle compliment","Someone remembering small details"]
    },

    {
        id: "bold_020",
        text: "How quickly can you tell when there is chemistry with someone?",
        decoys: ["Almost instantly","It takes a while to notice"]
    }

];


/* =====================================================
   SAVAGE
===================================================== */

const QUESTIONS_SAVAGE = [

    {
        id: "savage_001",
        text: "What hurts more: being ignored, rejected, replaced or exposed?",
        decoys: ["Being replaced, easily","Being exposed publicly"]
    },

    {
        id: "savage_002",
        text: "If someone insulted you as a joke, how would you react?",
        decoys: ["Laugh along anyway","Give it right back"]
    },

    {
        id: "savage_003",
        text: "What is the biggest red flag in a person?",
        decoys: ["Constant excuses","Never taking accountability"]
    },

    {
        id: "savage_004",
        text: "What is the most savage response to 'I'm fine'?",
        decoys: ["Sure you are","That's a lie and we both know it"]
    },

    {
        id: "savage_005",
        text: "What would make you instantly lose respect for someone?",
        decoys: ["Being disrespectful to others","Constant excuses"]
    },

    {
        id: "savage_006",
        text: "Which is more savage: leaving someone on read or replying 'K'?",
        decoys: ["Leaving on read, easily","Replying 'K', worse honestly"]
    },

    {
        id: "savage_007",
        text: "If you had to roast yourself, what would you attack first?",
        decoys: ["My overthinking","My terrible timing"]
    },

    {
        id: "savage_008",
        text: "Would you rather hear brutal honesty or a comforting lie?",
        decoys: ["Brutal honesty, always","A comforting lie, honestly"]
    },

    {
        id: "savage_009",
        text: "What phrase is most dangerous during an argument?",
        decoys: ["You always do this","Whatever, forget it"]
    },

    {
        id: "savage_010",
        text: "Who usually wins an argument: the logical person or the stubborn person?",
        decoys: ["The stubborn one, usually","The logical one, eventually"]
    },

    {
        id: "savage_011",
        text: "What is the biggest sign someone is pretending to be confident?",
        decoys: ["Talking too loud","Name-dropping constantly"]
    },

    {
        id: "savage_012",
        text: "What is the ultimate social power move?",
        decoys: ["Staying quiet at the right time","Walking away first"]
    },

    {
        id: "savage_013",
        text: "What kind of person is easiest to roast?",
        decoys: ["Someone who overreacts","Someone who brags too much"]
    },

    {
        id: "savage_014",
        text: "What is worse: a fake friend or an honest enemy?",
        decoys: ["A fake friend, definitely","An honest enemy, surprisingly"]
    },

    {
        id: "savage_015",
        text: "What is one sentence that can instantly end an argument?",
        decoys: ["I'm done talking about this","You're right, I'm wrong"]
    },

    {
        id: "savage_016",
        text: "What is more embarrassing: being rejected or being caught trying too hard?",
        decoys: ["Being caught trying too hard","Being rejected outright"]
    },

    {
        id: "savage_017",
        text: "What is the biggest sign someone needs attention?",
        decoys: ["Posting constantly","Always fishing for compliments"]
    },

    {
        id: "savage_018",
        text: "What kind of person should never be trusted with a secret?",
        decoys: ["Someone who overshares","Someone who gossips easily"]
    },

    {
        id: "savage_019",
        text: "What is the most dangerous thing someone can say while smiling?",
        decoys: ["I'm not even mad","No offense, but..."]
    },

    {
        id: "savage_020",
        text: "If you had to expose one harmless truth about yourself, what would it be?",
        decoys: ["Something petty I still think about","A habit I pretend I don't have"]
    }

];


/* =====================================================
   COUPLE
===================================================== */

const QUESTIONS_COUPLE = [

    {
        id: "couple_001",
        text: "What matters most in a relationship?",
        decoys: ["Trust","Honest communication"]
    },

    {
        id: "couple_002",
        text: "What would make you feel most loved?",
        decoys: ["Small thoughtful gestures","Being fully listened to"]
    },

    {
        id: "couple_003",
        text: "How can someone tell when you are upset?",
        decoys: ["I go quiet","I get more sarcastic"]
    },

    {
        id: "couple_004",
        text: "What matters most during an argument?",
        decoys: ["Staying calm","Actually listening"]
    },

    {
        id: "couple_005",
        text: "What is your ideal date?",
        decoys: ["A quiet dinner at home","A spontaneous road trip"]
    },

    {
        id: "couple_006",
        text: "What makes you trust someone faster?",
        decoys: ["Consistency","Honesty from the start"]
    },

    {
        id: "couple_007",
        text: "What is hardest for you to forgive?",
        decoys: ["Being lied to","Being ignored"]
    },

    {
        id: "couple_008",
        text: "What kind of surprise would make you happiest?",
        decoys: ["A handwritten note","A spontaneous trip"]
    },

    {
        id: "couple_009",
        text: "What keeps a relationship exciting?",
        decoys: ["Trying new things together","Regular honest conversations"]
    },

    {
        id: "couple_010",
        text: "What would you most want your partner to understand about you?",
        decoys: ["How I show love differently","How much I need reassurance"]
    },

    {
        id: "couple_011",
        text: "What is the strongest sign of a healthy relationship?",
        decoys: ["Trust","Open communication"]
    },

    {
        id: "couple_012",
        text: "What would make you fall for someone faster?",
        decoys: ["A great sense of humor","Genuine kindness"]
    },

    {
        id: "couple_013",
        text: "Would you rather spend a quiet night together or go on an adventure?",
        decoys: ["A quiet night together","A spontaneous adventure"]
    },

    {
        id: "couple_014",
        text: "What makes you feel safest with someone?",
        decoys: ["Consistency","Honesty"]
    },

    {
        id: "couple_015",
        text: "What kind of communication matters most to you?",
        decoys: ["Honesty","Consistency"]
    },

    {
        id: "couple_016",
        text: "What is something small that can make a relationship feel special?",
        decoys: ["A random good morning text","Remembering small preferences"]
    },

    {
        id: "couple_017",
        text: "What would make you jealous in a relationship?",
        decoys: ["Being ignored","Secrecy"]
    },

    {
        id: "couple_018",
        text: "Would you rather receive affection privately or publicly?",
        decoys: ["Privately, always","Publicly, honestly"]
    },

    {
        id: "couple_019",
        text: "What makes someone feel emotionally attractive to you?",
        decoys: ["Confidence","Vulnerability"]
    },

    {
        id: "couple_020",
        text: "What is one thing you think every strong relationship needs?",
        decoys: ["Patience","Honest communication"]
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
        text: "What creates the strongest romantic tension?",
        decoys: ["Unspoken eye contact","A slow, teasing conversation"]
    },

    {
        id: "desire_002",
        text: "What kind of romantic moment feels most exciting?",
        decoys: ["An unexpected late-night text","A slow dance nobody planned"]
    },

    {
        id: "desire_003",
        text: "What makes flirting irresistible to you?",
        decoys: ["Confidence without trying","A little bit of mystery"]
    },

    {
        id: "desire_004",
        text: "Which setting feels most romantic?",
        decoys: ["A quiet rooftop at night","A candlelit dinner"]
    },

    {
        id: "desire_005",
        text: "What would make a romantic night unforgettable?",
        decoys: ["A spontaneous escape somewhere","A slow, unplanned evening"]
    },

    {
        id: "desire_006",
        text: "Which kind of attraction is hardest to ignore?",
        decoys: ["Emotional, not physical","The kind that builds slowly"]
    },

    {
        id: "desire_007",
        text: "What is more tempting: mystery, chemistry or confidence?",
        decoys: ["Mystery, every time","Confidence, honestly"]
    },

    {
        id: "desire_008",
        text: "What would your fantasy date most likely involve?",
        decoys: ["A quiet weekend away","Something spontaneous and unplanned"]
    },

    {
        id: "desire_009",
        text: "What makes someone especially seductive?",
        decoys: ["Quiet confidence","A little unpredictability"]
    },

    {
        id: "desire_010",
        text: "What is more powerful: a look, a message or a touch?",
        decoys: ["A look, honestly","A touch, definitely"]
    },

    {
        id: "desire_011",
        text: "What would make you most curious about someone?",
        decoys: ["Their sense of mystery","The way they carry themselves"]
    },

    {
        id: "desire_012",
        text: "What makes a romantic connection feel intense?",
        decoys: ["Vulnerability","Unspoken tension"]
    },

    {
        id: "desire_013",
        text: "Would you rather have a mysterious first date or a completely spontaneous one?",
        decoys: ["Mysterious, definitely","Spontaneous, every time"]
    },

    {
        id: "desire_014",
        text: "What kind of compliment can create instant tension?",
        decoys: ["Something unexpected and specific","Something whispered, not said"]
    },

    {
        id: "desire_015",
        text: "What makes anticipation more exciting?",
        decoys: ["Silence before it happens","Slowly building it up"]
    },

    {
        id: "desire_016",
        text: "What kind of romantic surprise would be hardest to forget?",
        decoys: ["A handwritten note left behind","A spontaneous late-night visit"]
    },

    {
        id: "desire_017",
        text: "What matters more for strong chemistry: trust or mystery?",
        decoys: ["Trust, honestly","Mystery, every time"]
    },

    {
        id: "desire_018",
        text: "What kind of person would be hardest for you to resist?",
        decoys: ["Quiet confidence","A bit of danger"]
    },

    {
        id: "desire_019",
        text: "What makes a private romantic moment feel special?",
        decoys: ["Complete privacy","No rush at all"]
    },

    {
        id: "desire_020",
        text: "What is more attractive: confidence, vulnerability or mystery?",
        decoys: ["Vulnerability, honestly","Confidence, every time"]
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